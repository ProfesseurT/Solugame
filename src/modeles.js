// Modèles 3D « low poly » construits en code : formes simples, couleurs par sommet,
// facettes visibles. Aucun fichier externe, tout est original.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CHATEAU } from './relief.js';

// Direction du soleil (vers le soleil), bas sur l'horizon : l'heure dorée
// l'exposition de l'image (main.js, rendu.js ; la nuit s'y ajoute : CustomToneMapping, plus bas)
export const EXPOSITION = 1.06;
export const SOLEIL = new THREE.Vector3(-0.75, 0.42, 0.55).normalize();

/* ---------------------------------------------------------------- textures procédurales
   Pas d'images : la carte graphique dessine les matières à partir de la position dans le monde
   (pierre en assises, ardoises, asphalte, pavés, gravier, herbe, terre, bois, feuillage) et fait
   refléter le ciel aux vitres et à l'eau. Le type de matière vient de la couleur (table TYPES). */
// carrosserie : peinture vernie des véhicules (reflet du ciel, éclat du soleil), appliquée à toute couleur par
// teinter(g, couleur, T.carrosserie) : elle n'a pas de couleur réservée dans TYPES.
export const T = { lisse: 0, pierre: 1, ardoise: 2, asphalte: 3, herbe: 4, gravier: 5, terre: 6, bois: 7, feuillage: 8, vitre: 9, paves: 10, eau: 11, peinture: 12, champ: 13, lampe: 14, allumee: 15, carrosserie: 16, moellon: 17, enduit: 18, petitsPaves: 19, enrobe: 20 };
// Les bureaux de Solumatic (solumatic.js ; 21 à 27, cl_bureaux) : peinture murale blanche, moquette en dalles, carrelage
// de 30 cm, faux plafond en dalles de 60 cm et son ossature, parquet en lames, tissu (cloisonnettes, panneaux acoustiques,
// assises), grès de 60 cm (couloirs, entrée)
T.roche = 44; // (la roche taillée au pic des Caves du domaine : cl_roche, souterrain.js)
Object.assign(T, { murBureau: 21, moquette: 22, carrelage: 23, fauxPlafond: 24, parquet: 25, tissu: 26, gres: 27 });
const TYPES = new Map(Object.entries({
'#eef1f3': T.pierre, // (les maisons blanches : blancs.js ; les trois autres plus bas, T.enduitNeuf)
  '#ebe0c6': T.pierre, '#b9a98b': T.pierre, '#d9cdb2': T.pierre, '#efe6d3': T.pierre, '#a99a82': T.pierre,
  '#cfc3a8': T.pierre, '#e3dac6': T.pierre, '#cbbf9f': T.pierre, '#d8cbb0': T.pierre,
  '#5d626e': T.ardoise, '#686d78': T.ardoise, '#62666f': T.ardoise,
  '#55575f': T.asphalte, '#ece6d4': T.peinture,
  '#c9b993': T.gravier, '#cfc1a0': T.gravier,
  '#cdb998': T.paves, '#bdb19b': T.paves,
  '#7a5c3f': T.terre, '#6f5238': T.terre,
  '#8a9a4c': T.herbe, '#7f9046': T.herbe,
  '#6e5a44': T.bois, '#5e4a36': T.bois,
  '#5b3a2a': T.bois, '#7a4a2a': T.bois, '#6b4a30': T.bois, '#9a7b55': T.bois, '#4a3324': T.bois, '#3e4f63': T.bois, '#6e1f2e': T.bois,
  '#5a3f2b': T.bois, '#8d7c66': T.bois, '#7d6b55': T.bois,
  '#2f3c4f': T.vitre, '#3a5068': T.vitre, '#3d5f8e': T.vitre, '#2d3846': T.vitre,
  '#4f93b8': T.eau, '#ffe1a0': T.lampe, '#4a3a2a': T.allumee,
  // vieilles bâtisses : murs en moellons, enduits à la chaux ; petits pavés des rues, vieille chaussée du bourg
  '#cdbf9f': T.moellon, '#c7b593': T.moellon, '#d3c4a3': T.moellon,
  '#e6d4b0': T.enduit, '#ead9bb': T.enduit, '#dfcaa4': T.enduit, '#e9d2a8': T.enduit,
  '#a89c88': T.petitsPaves, '#b1a58f': T.petitsPaves, '#78736b': T.asphalte,
  '#a3aab2': T.carrosserie, '#757c85': T.carrosserie, // inox des cuves et du pressoir : il brille
  '#8f8a80': T.asphalte, // béton du chai
  '#4f5158': T.enrobe, // l'enrobé neuf de la route du château : sans plaques de reprise
  '#6e4227': T.bois, // douelles plus sombres des barriques (parvis du chai)
  '#8f877a': T.eau, // les flaques du parvis : elles reflètent le ciel
  '#eef0f2': T.lampe, // les néons de l'entrepôt de l'imprimeur (mission 3)
  // les bureaux de Solumatic (solumatic.js : leurs couleurs réservées)
  '#f1efea': T.murBureau, '#e9e7e1': T.murBureau,
  '#5b6573': T.moquette, '#4c5563': T.moquette, '#6b6f78': T.moquette, '#6a7f8f': T.moquette, '#56606b': T.moquette,
  '#d8d9d4': T.carrelage, '#e3e5e3': T.carrelage, '#dcdad3': T.carrelage,
  '#f2f1ec': T.fauxPlafond,
  '#a98a62': T.parquet, '#b08d63': T.parquet, '#8a6d5a': T.parquet,
  '#4f6a7a': T.tissu, '#8f9a82': T.tissu, '#c96f3b': T.tissu, '#3d4652': T.tissu, '#b9b4aa': T.tissu, '#7d8a99': T.tissu, '#e8e6df': T.tissu,
  '#cfd1cf': T.gres, '#c9cbc7': T.gres,
}));
/* -- Solumatic, dehors (types 28 et 29, leurs couleurs réservées ; monde.js : zoneActivites). crepi : l'enduit blanc des
   murs, taloché fin, sali en pied de mur et coulé sous la couvertine ; translucide : dans les vitres traversées du regard
   (MAT_VITRINE), debout le grillage des panneaux rigides de la clôture, couché le polyester ondulé du porche et de l'abri
   à vélos (laiteux, le jour passe au travers). Le trottoir autour du bâtiment : des pavés gris. */
T.crepi = 28; T.translucide = 29;
for (const [c, t] of [['#e9ecef', T.crepi], ['#cdd0d3', T.crepi], ['#aaa69e', T.crepi], ['#3c3f45', T.translucide], ['#efe6cc', T.translucide], ['#b4b0a7', T.paves]]) TYPES.set(c, t);
/* -- Solumatic d'après les photos de Teddy (18/12/2026). Dehors : l'enduit crème et son socle (crepi), la terre du massif
   et les feuilles mortes (terre). Dedans : le stratifié gris clair façon bois du plateau téléphonique (parquet), le grès gris
   foncé de Soleil (gres, 60 cm), le carrelage gris clair du couloir et de l'entrée (carrelage, 30 cm), le papier peint blanc
   gaufré à chevrons du couloir et de l'entrée (type 47, papierPeint : cl_bureaux). */
T.papierPeint = 47;
for (const [c, t] of [['#ecebe5', T.crepi], ['#e0ded7', T.crepi], ['#d5d3cc', T.pierre], ['#5b4636', T.terre], ['#7a3f2e', T.terre], ['#b0b2b2', T.parquet], ['#55575a', T.gres], ['#d8d9d5', T.carrelage], ['#eeede8', T.papierPeint]]) TYPES.set(c, t);
/* -- La maison du domaine (maison.js ; types 45 et 46, posés par teinter, pas de couleur réservée) : papierAncien, le papier
   peint d'une vieille maison (des rayures de 9 cm, l'une un peu plus claire, et dans la claire un semis de petits bouquets
   en quinconce, un peu passés) ; tomette, les tomettes hexagonales de terre cuite (16 cm), chacune sa teinte, le joint de
   chaux, l'usure plus claire au milieu des carreaux. */
T.papierAncien = 45; T.tomette = 46;
// (le quartier des Varennes, quartier.js : l'enduit clair des immeubles, le bardage de bois du supermarché)
T.enduitNeuf = 30;
for (const [c, t] of [['#e9f0f8', T.enduitNeuf], ['#eef3f8', T.enduitNeuf], ['#e4ebf3', T.enduitNeuf], ['#efe7d6', T.enduitNeuf], ['#ece2cc', T.enduitNeuf], ['#f1ebdf', T.enduitNeuf], ['#a97b4f', T.bois], ['#9c6f45', T.bois]]) TYPES.set(c, t);
// (l'écorce des troncs et des branches, type 40 : posée par monde.js sur les arbres, teinter ; 31 à 39 : l'église)
T.ecorce = 40;
// (les chariots du supermarché des Varennes, chariots.js : le grillage du panier, dessiné dans le shader de MAT_GRILLE ; 41 : un
// panneau couché, ses fils le long de z tous les 3,2 cm et en travers tous les 11 cm ; 42 : un côté, ses fils debout ; 43 :
// l'avant, l'arrière, le rabat ; le type dit les axes du panneau dans le repère du chariot : les normales, recalculées en
// moyennes par indexer, ne le diraient pas)
T.grille = 41;
/* Les chemins de gravier : leurs deux traces de roues, le gravier tassé et la bande d'herbe suivent le chemin, quel que soit
   son sens (droit, de biais, en coude). Le type de matière d'un sommet porte sa distance (signée, en mètres) à l'axe du
   chemin : allee + k d (sans herbe : l'allée du domaine) ou champs + k d (un chemin des champs, la bande d'herbe au milieu),
   d de -2,5 à 2,5 m ; la carte graphique l'interpole d'un sommet à l'autre (cl_detail : lat). Rien de plus à envoyer : c'est
   l'octet du type (aMat), aucun programme de plus. */
export const CHEMIN = { allee: 100, champs: 200, k: 20, min: 49 };
// Les sommets d'une géométrie de chemin (déjà teintée) : leur distance à l'axe pts ([[x, z], ...]) dans leur type
export function cheminTrace(g, pts, herbe = false) {
  const p = g.attributes.position.array, t = g.attributes.aMat.array, base = herbe ? CHEMIN.champs : CHEMIN.allee;
  for (let i = 0; i < t.length; i++) {
    const x = p[i * 3], z = p[i * 3 + 2];
    let best = Infinity, signe = 1;
    for (let j = 1; j < pts.length; j++) {
      const [ax, az] = pts[j - 1], [bx, bz] = pts[j], ux = bx - ax, uz = bz - az, l2 = ux * ux + uz * uz || 1;
      const s = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / l2)), dx = x - ax - ux * s, dz = z - az - uz * s, d = dx * dx + dz * dz;
      if (d < best) { best = d; signe = ux * (z - az) - uz * (x - ax) >= 0 ? 1 : -1; }
    }
    t[i] = Math.round(base + CHEMIN.k * signe * Math.min(2.45, Math.sqrt(best)));
  }
  return g;
}
// (l'église Saint-Vincent, eglise.js : types 31 à 39, leurs couleurs réservées ; cl_eglise, plus bas) le granit gris du pays,
// le tuffeau sculpté, le dallage, la dorure, la voûte bleue étoilée d'or du chœur, le marbre, le chêne ciré, l'enduit
// intérieur à faux joints, le vitrail vu du dehors
Object.assign(T, { granit: 31, tuffeauS: 32, dallage: 33, dorure: 34, etoiles: 35, marbre: 36, chene: 37, fauxJoints: 38, vitrail: 39 });
for (const [c, t] of [['#8f9094', T.granit], ['#9b9a97', T.granit], ['#7f8185', T.granit], ['#ddd1b6', T.tuffeauS], ['#cfc2a4', T.tuffeauS], ['#d6ccb8', T.dallage],
  ['#3e4045', T.dallage], ['#2f3034', T.dallage], ['#e2dccd', T.dallage], ['#c9a24a', T.dorure], ['#b38a36', T.dorure], ['#2b4a8c', T.etoiles], ['#e9e6df', T.marbre],
  ['#8e3b36', T.marbre], ['#2a2b2e', T.marbre], ['#5a3a22', T.chene], ['#6b4628', T.chene], ['#e8dfcc', T.fauxJoints], ['#2a3440', T.vitrail]]) TYPES.set(c, t);

// (28/12/2026) L'intérieur du chai (chai-interieur.js, cl_chai et cl_chaiEmis plus bas) : l'inox brossé, le béton quartzé, le
// tuffeau chaulé, le chêne ciré, le cuivre, la vitre d'une fenêtre vue de dedans ; laque : la peinture émaillée, le
// caoutchouc, le plastique, le verre des bouteilles (un vernis, le même partout). Les types de 51 à 249 disent la distance à
// l'axe d'un chemin (CHEMIN) : une matière neuve se prend sous 50 ou au-dessus de 249, jamais entre les deux. Ces types
// n'ont pas de couleur réservée : on les donne à teinter(g, couleur, T.inox). Ils n'existent que dedans.
Object.assign(T, { laque: 48, inox: 250, quartz: 251, chaule: 252, cire: 253, cuivre: 254, fenetreChai: 255 });

// Uniformes partagés par toutes les matières du décor : le temps (vent, eau) et la distance
// au-delà de laquelle le détail procédural passe en version allégée (réglée par la qualité).
// uNuit : 0 en plein jour (la lumière dorée), 1 en pleine nuit (main.js, d'après l'heure ; monde.js : nuit)
// uLampes : les lampes d'un intérieur qui en dépend (definirInterieur : allumage), de 0 (éteintes, des veilleuses dans
// les couloirs) à 1 ; chez Solumatic, éteintes quand le bureau est vide (solumatic.js : lumieres)
// uDore : la lumière du jour, de 0 (un jour clair de décembre, le soleil bas mais blanc, le ciel bleu pâle) à 1 (l'heure
// dorée, le matin et à la fin de l'après-midi) ; uCielH, uCielZ : le ciel que reflètent vitres, eau et carrosseries (son
// horizon, son zénith), d'après l'heure (monde.js : nuit)
// uHerbe : jusqu'où l'on voit les herbes hautes et les cailloux de la cour (le palier) ; ils rapetissent jusqu'à rien avant
// (detailler : fondu), au lieu d'apparaître d'un coup par cases de 48 m
// uFin : le palier (0 faible, 1 moyen, 2 haut ; qualite.js) : au palier faible, le relief simulé le plus coûteux (les pentes
// calculées d'un pixel à l'autre, cl_gradH) est laissé de côté ; un uniforme, pas une variante : rien à recompiler quand la
// sonde change de palier
// uNeige, uGivre : la météo d'hiver (meteo.js), de 0 à 1 : la couche de neige posée (cl_hiver : elle gagne par plaques
// l'herbe, les toits, la terre des rangs, le dessus des murets ; la chaussée reste dégagée) et le givre du matin (un voile
// blanc sur ce qui regarde le ciel) ; des uniformes : rien à recompiler quand le temps change
export const UNI = { uTemps: { value: 0 }, uLoin: { value: 140 }, uNuit: { value: 0 }, uLampes: { value: 1 }, uDore: { value: 1 }, uHerbe: { value: 58 }, uFin: { value: 2 },
  uCielH: { value: new THREE.Color(1.0, 0.7, 0.48) }, uCielZ: { value: new THREE.Color(0.3, 0.4, 0.7) }, uNeige: { value: 0 }, uGivre: { value: 0 },
  tCiel: { value: null }, uPano: { value: 0 } }; // (tCiel : le panorama du ciel, ciel.js ; uPano : 1 quand il est là)
// L'anticrénelage du contexte (main.js le note à la création du rendu, avant de construire le monde). Les matières
// découpées (alphaTest : les lettres des enseignes, du van) passent alors leur bord par la couverture des échantillons
// (alpha-to-coverage) : le MSAA n'adoucit que les arêtes des triangles, le bord d'une lettre découpée restait en marches
// et scintillait (banc crenelage, 09/12/2026). Sans anticrénelage, rien ne change (la même découpe à 0,5).
export const RENDU = { aa: false };

// Bruit tuilable 128 x 128 : R grain fin, G grandes taches, B mouchetis, A plaques
function bruitTuilable() {
  const N = 128, d = new Uint8Array(N * N * 4);
  const couche = (L, graine) => {
    const v = new Float32Array(L * L);
    for (let i = 0; i < v.length; i++) { const s = Math.sin(i * 12.9898 + graine * 78.233) * 43758.5453; v[i] = s - Math.floor(s); }
    return (x, y) => {
      const fx = x / N * L, fy = y / N * L, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
      const u = tx * tx * (3 - 2 * tx), w = ty * ty * (3 - 2 * ty);
      const a = v[(iy % L) * L + ix % L], b = v[(iy % L) * L + (ix + 1) % L], c = v[((iy + 1) % L) * L + ix % L], e = v[((iy + 1) % L) * L + (ix + 1) % L];
      return (a + (b - a) * u) * (1 - w) + (c + (e - c) * u) * w;
    };
  };
  const fin = [couche(32, 1), couche(64, 2)], gros = [couche(4, 3), couche(8, 4)], plaques = couche(16, 5);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4, s = Math.sin((x * 7 + y * 131) * 12.9898) * 43758.5453;
    d[i] = 255 * (fin[0](x, y) * 0.65 + fin[1](x, y) * 0.35);
    d[i + 1] = 255 * (gros[0](x, y) * 0.6 + gros[1](x, y) * 0.4);
    d[i + 2] = 255 * (s - Math.floor(s));
    d[i + 3] = 255 * plaques(x, y);
  }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}
export const BRUIT = bruitTuilable();

// Cailloux tuilables, 256 x 256 pour 0,9 m de sol : des galets ronds de 2 à 6 cm, de taille et de teinte variées, semés
// au hasard (un par case d'une grille, décalé), entre eux des gravillons plus petits et du sable. R : relief (0 au sable,
// bombé au milieu des galets), G : teinte, B et A : la pente (normale en x et z, de 0 à 1), pour éclairer chaque galet de
// biais dans le shader sans autre lecture.
function caillouxTuilables() {
  const N = 256, d = new Uint8Array(N * N * 4), h = new Float32Array(N * N), ton = new Float32Array(N * N);
  const ha = (i, j, k) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
  // Une couche de cailloux : cases de C pixels (C divise N : la texture se raccorde), un caillou par case (sauf une sur
  // « vide »), rayon de r0 à r1 cases. Chaque caillou est tiré une fois, puis peint sur les pixels qu'il couvre.
  const couche = (C, r0, r1, vide, haut, graine) => {
    const NC = N / C;
    for (let my = 0; my < NC; my++) for (let mx = 0; mx < NC; mx++) {
      if (ha(mx, my, graine) < vide) continue;
      const px = (mx + 0.5 + 0.5 * (ha(mx, my, graine + 1) - 0.5)) * C, py = (my + 0.5 + 0.5 * (ha(mx, my, graine + 2) - 0.5)) * C;
      const a = ha(mx, my, graine + 3) * Math.PI, ca = Math.cos(a), sa = Math.sin(a), e = 0.65 + 0.35 * ha(mx, my, graine + 4);
      const r = C * (r0 + (r1 - r0) * ha(mx, my, graine + 5)), zh = haut * (0.75 + 0.25 * ha(mx, my, graine + 6)), tc = ha(mx, my, graine + 7);
      for (let y = Math.floor(py - r) - 1; y <= py + r + 1; y++) for (let x = Math.floor(px - r) - 1; x <= px + r + 1; x++) {
        const dx = x + 0.5 - px, dy = y + 0.5 - py, u = (dx * ca + dy * sa) / r, v = (-dx * sa + dy * ca) / (r * e), q = 1 - u * u - v * v;
        if (q <= 0) continue;
        const i = ((y + N) % N) * N + (x + N) % N, z = Math.sqrt(q) * zh; // un dôme ; de l'autre côté du bord, il revient (tuile)
        if (z > h[i]) { h[i] = z; ton[i] = tc; }
      }
    }
  };
  ton.fill(0.35); // le sable
  couche(8, 0.3, 0.55, 0.15, 0.55, 20);   // gravillons
  couche(16, 0.32, 0.62, 0.3, 1, 10);     // galets
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, gx = h[y * N + (x + 1) % N] - h[y * N + (x + N - 1) % N], gz = h[((y + 1) % N) * N + x] - h[((y + N - 1) % N) * N + x];
    d[i * 4] = 255 * h[i]; d[i * 4 + 1] = 255 * ton[i];
    d[i * 4 + 2] = 255 * Math.min(1, Math.max(0, 0.5 - gx * 1.2)); d[i * 4 + 3] = 255 * Math.min(1, Math.max(0, 0.5 - gz * 1.2));
  }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}
export const CAILLOUX = caillouxTuilables();

// Le grain des matières (27/12/2026), tuilable, 256 x 256 : un vrai bruit de Perlin (des pentes tirées au sort, pas des
// valeurs : ni carrés ni taches rondes) à cinq octaves. R : la hauteur, G et B : sa pente (la carte de normales, 0,5 à plat :
// filtrée au loin, elle retombe d'elle-même à plat), A : la rugosité (des cellules, usées ou non, et un grain fin).
// Lu en déformant ses coordonnées par lui-même (cl_detail) : la répétition ne se voit pas.
function grainTuilable() {
  const N = 256, h = new Float32Array(N * N), d = new Uint8Array(N * N * 4);
  const ha = (i, j, k) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
  for (let o = 0, L = 8, a = 1; o < 5; o++, L *= 2, a *= 0.52) {
    const gx = new Float32Array(L * L), gy = new Float32Array(L * L), pas = N / L;
    for (let i = 0; i < L * L; i++) { const t = ha(i % L, Math.floor(i / L), o + 3) * Math.PI * 2; gx[i] = Math.cos(t); gy[i] = Math.sin(t); }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const fx = (x + 0.5) / pas, fy = (y + 0.5) / pas, ix = Math.floor(fx), iy = Math.floor(fy), u = fx - ix, v = fy - iy;
      const c = (i, j) => { const q = ((iy + j) % L) * L + (ix + i) % L; return gx[q] * (u - i) + gy[q] * (v - j); };
      const su = u * u * u * (u * (u * 6 - 15) + 10), sv = v * v * v * (v * (v * 6 - 15) + 10);
      const p = c(0, 0), q = c(0, 1); h[y * N + x] += a * ((p + (c(1, 0) - p) * su) * (1 - sv) + (q + (c(1, 1) - q) * su) * sv);
    }
  }
  const C = 16, octet = v => Math.round(255 * Math.min(1, Math.max(0, v)));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, cx = x / N * C, cy = y / N * C; let m = 9;
    for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) {
      const a = Math.floor(cx) + k, b = Math.floor(cy) + j, ax = (a + C) % C, by = (b + C) % C, e = (a + ha(ax, by, 41) - cx) ** 2 + (b + ha(ax, by, 43) - cy) ** 2;
      if (e < m) m = e;
    }
    d[i * 4] = octet(0.5 + h[i] * 0.62);
    d[i * 4 + 1] = octet(0.5 + (h[y * N + (x + 1) % N] - h[y * N + (x + N - 1) % N]) * 2.2);
    d[i * 4 + 2] = octet(0.5 + (h[((y + 1) % N) * N + x] - h[((y + N - 1) % N) * N + x]) * 2.2);
    d[i * 4 + 3] = octet(Math.sqrt(m) * 0.62 + h[i] * 0.35 + 0.2);
  }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}
export const GRAIN = grainTuilable();

// Une texture peinte en code (un canevas), sans copie gardée : une fois envoyée à la carte graphique (la première fois
// qu'un objet qui la porte est dessiné), le canevas est rendu (largeur nulle : sa mémoire est libérée) ; s'il fallait la
// renvoyer (contexte WebGL perdu puis rendu), elle serait repeinte. peindre(c, l, h) ; quand : 'tot' (peinte tout de suite :
// le navigateur la dessine pendant que le jeu se construit, l'envoi n'attend rien), 'repos' (quand le navigateur n'a rien à
// faire, après le démarrage), sinon au moment de l'envoi. userData.octets : ce qu'elle occupe sur la carte graphique,
// mipmaps comprises (main.js : memoire ; ne pas lire .image, qui la repeindrait).
export function texturePeinte(l, h, peindre, quand) {
  const t = new THREE.Texture();
  let cv = null;
  const canevas = () => { if (!cv) { cv = document.createElement('canvas'); cv.width = l; cv.height = h; peindre(cv.getContext('2d'), l, h); t.userData.peintes = (t.userData.peintes || 0) + 1; } return cv; };
  t.userData.gardee = () => !!cv && !!t.userData.envoyee; // (les bancs : peinte combien de fois, son canevas gardé après l'envoi ; 01/01/2027)
  Object.defineProperty(t.source, 'data', { get: canevas, set() {}, configurable: true });
  t.onUpdate = () => { if (cv) { cv.width = cv.height = 0; cv = null; } t.userData.envoyee = true; };
  // ce qu'elle montre a changé (le nom du domaine : outils.js) : peinte de nouveau au prochain envoi à la carte graphique
  t.userData.repeindre = () => { if (cv) { cv.width = cv.height = 0; cv = null; } t.needsUpdate = true; };
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  t.userData.octets = Math.round(l * h * 4 * 4 / 3);
  t.needsUpdate = true;
  if (quand === 'tot') canevas();
  // (peinte par petits bouts, par l'appelant : le chargement rend la main entre deux ; monde.js, Atlas)
  else if (quand === 'pas') { cv = document.createElement('canvas'); cv.width = l; cv.height = h; t.userData.ctx = cv.getContext('2d'); }
  else if (quand === 'repos') {
    const plusTard = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 8000 }) : f => setTimeout(f, 3000);
    setTimeout(() => plusTard(() => { if (!t.userData.envoyee) canevas(); }), 1500);
  }
  return t;
}

const V3 = v => `vec3(${v.x.toFixed(4)}, ${v.y.toFixed(4)}, ${v.z.toFixed(4)})`;
// une couleur écrite en hexadécimal (sRGB), en constante GLSL dans l'espace linéaire où l'on calcule (comme les couleurs
// des sommets)
const LIN = h => { const c = new THREE.Color(h); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
const V2 = v => { const l = Math.hypot(v.x, v.z); return `vec2(${(v.x / l).toFixed(4)}, ${(v.z / l).toFixed(4)})`; };

/* ---------------------------------------------------------------- ambiance commune à toutes les matières
   Brume qui s'éclaire du côté du soleil et s'allège en hauteur, étalonnage des couleurs dans la
   conversion finale, ombres filtrées à 4 lectures au lieu de 17 (palier moyen). Tout est fait dans
   les shaders existants : aucune passe plein écran en plus. */
// k : cosinus entre la direction regardée et le soleil. Puissances par multiplications (moins chères que pow).
// (26/12/2026) En hauteur, la brume n'est pleine qu'à BRUME_PLEINE fois sa fin (1,6 avant) : la brume repoussée d'un quart, la
// caméra s'arrête au même endroit qu'avant (qualite.js boutDeVue) : on voit plus loin sans rien dessiner de plus.
export const BRUME_PLEINE = 1.4;
export const GLSL_BRUME = `
const vec3 SOLEIL_DIR = ${V3(SOLEIL)};
// le jour, d'après la couleur de la brume (claire le jour, bleu nuit la nuit) : la lueur du soleil s'éteint avec lui
float cl_jour(vec3 base) { return smoothstep(0.12, 0.55, max(base.r, max(base.g, base.b))); }
// la lueur du soleil dans la brume, d'après la brume elle aussi : orangée à l'heure dorée (la brume est chaude), d'un blanc
// chaud par un jour clair de décembre (la brume est d'un gris bleuté)
vec3 cl_lueur(vec3 base) { return mix(vec3(1.0, 0.84, 0.64), vec3(1.0, 0.62, 0.3), smoothstep(0.05, 0.5, base.r - base.b)); }
vec3 cl_brumeLarge(vec3 base, float k) {
  float s = max(k, 0.0), s2 = s * s, s4 = s2 * s2;
  return base * mix(vec3(0.87, 0.87, 0.98), vec3(1.0), smoothstep(-0.7, 0.2, k)) + cl_lueur(base) * (s4 * s * 0.42 * cl_jour(base));
}
float cl_halo(float k) {
  float s = max(k, 0.0), s2 = s * s, s4 = s2 * s2, s8 = s4 * s4, s16 = s8 * s8;
  return s16 * s8 * s4 * 0.55;
}
vec3 cl_brume(vec3 base, vec3 d) {
  float k = dot(d, SOLEIL_DIR);
  return cl_brumeLarge(base, k) + cl_lueur(base) * cl_halo(k) * cl_jour(base);
}`;
{
  const C = THREE.ShaderChunk;
  // (31/12/2026 ; les maillages à peau : la position par la matrice déjà faite pour la normale, le même calcul une fois au lieu de
  // deux ; la compilation en prenait un tiers de plus)
  { const l = THREE.ShaderLib.lambert, a = '#include <skinning_vertex>'; if (!l.vertexShader.includes(a)) throw new Error('lambert : skinning_vertex'); l.vertexShader = l.vertexShader.replace(a, '#ifdef USE_SKINNING\ntransformed = ( skinMatrix * vec4( transformed, 1.0 ) ).xyz;\n#endif'); }
  // le décalage caméra vers point est passé dans le repère du monde dès le sommet (interpolation exacte)
  C.fog_pars_vertex = '#ifdef USE_FOG\n varying float vFogDepth;\n varying vec3 vFogMonde;\n#endif';
  C.fog_vertex = '#ifdef USE_FOG\n vFogDepth = - mvPosition.z;\n vFogMonde = mvPosition.xyz * mat3( viewMatrix );\n#endif';
  C.fog_pars_fragment = `#ifdef USE_FOG
 uniform vec3 fogColor;
 varying float vFogDepth;
 varying vec3 vFogMonde;
 #ifdef FOG_EXP2
  uniform float fogDensity;
 #else
  uniform float fogNear;
  uniform float fogFar;
 #endif
 ${GLSL_BRUME}
#endif`;
  C.fog_fragment = `#ifdef USE_FOG
 #ifdef FOG_EXP2
  float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
  float fogLoin = 1e9;
 #else
  float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
  float fogLoin = fogFar;
 #endif
 // rien à faire en deçà du début de la brume (la plupart des pixels)
 if ( fogFactor > 0.0 ) {
  // plus légère en hauteur : les crêtes des collines se détachent ; pleine au très loin
  fogFactor *= 1.0 - 0.38 * smoothstep( 5.0, 42.0, cameraPosition.y + vFogMonde.y ) * ( 1.0 - smoothstep( fogLoin, fogLoin * ${BRUME_PLEINE.toFixed(2)}, vFogDepth ) );
  gl_FragColor.rgb = mix( gl_FragColor.rgb, cl_brume( fogColor, normalize( vFogMonde ) ), fogFactor );
 }
#endif`;
  // Étalonnage : tons neutres, ombres un peu bleutées, hautes lumières dorées, saturation légère.
  // La nuit (24/12/2026 : le décor au clair de lune sortait bleu roi, presque fluo, l'herbe vert vif). La cause : la courbe
  // « neutre » retire aux trois composantes une même part de la plus faible ; dans le noir (la nuit entière est sous 0,08),
  // l'écart entre elles s'en trouve multiplié par cinq, et la teinte bleue des ombres, ajoutée telle quelle, doublait encore
  // le bleu. La nuit, le pied de la courbe assombrit donc sans toucher aux rapports (la couleur multipliée, d'après sa
  // luminance), la teinte des ombres s'efface et la saturation baisse (au clair de lune l'œil ne voit guère les couleurs :
  // un décor bleu gris, sur lequel les fenêtres et les réverbères ressortent). Le jour, l'image d'avant, au bit près.
  // (27/12/2026 : le jour aussi, aux trois quarts, dans les ombres profondes : au pied de la falaise, à l'ombre toute la
  // journée, la chaussée sortait bleu roi à midi. La luminance ne change pas, seulement la teinte ; dedans, rien.)
  // La nuit arrive ici par l'exposition : toneMappingExposure est le seul uniforme que three.js donne à toutes les matières
  // et rafraîchit à chaque image ; il vaut EXPOSITION + uNuit (rendu.js le pose avant chaque rendu), et l'exposition vraie
  // reste EXPOSITION. Aucun uniforme de plus, aucune matière à brancher.
  // Dans une pièce éclairée par ses lampes (definirInterieur pose cl_ton : 1 dehors, 0 dedans), l'image du jour, à toute
  // heure ; la nuit reste aux fenêtres.
  C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `float cl_ton = 1.0, cl_froid = 1.0;
vec3 CustomToneMapping( vec3 color ) {
  float cl_nuit = clamp( toneMappingExposure - ${EXPOSITION.toFixed(2)}, 0.0, 1.0 ) * cl_ton;
  vec3 cl_e = color * ${EXPOSITION.toFixed(2)};
  color = NeutralToneMapping( color * ( ${EXPOSITION.toFixed(2)} / toneMappingExposure ) );
  float cl_pied = max( cl_nuit, 0.75 * cl_ton );
  if ( cl_pied > 0.0 ) {
    float cl_l0 = dot( cl_e, vec3( 0.2126, 0.7152, 0.0722 ) );
    if ( cl_l0 < 0.2 && cl_l0 > 0.0 ) {
      float cl_x = min( cl_e.r, min( cl_e.g, cl_e.b ) );
      color = mix( color, cl_e * ( 1.0 - ( cl_x < 0.08 ? cl_x - 6.25 * cl_x * cl_x : 0.04 ) / cl_l0 ), cl_pied * ( 1.0 - smoothstep( 0.05, 0.2, cl_l0 ) ) );
    }
  }
  float l = dot( color, vec3( 0.2126, 0.7152, 0.0722 ) );
  color = mix( vec3( l ), color, 1.08 - 0.14 * cl_nuit );
  color += vec3( 0.026, 0.011, -0.024 ) * smoothstep( 0.4, 1.0, l );
  color += vec3( -0.004, -0.001, 0.007 ) * ( ( 1.0 - smoothstep( 0.02, 0.42, l ) ) * ( 1.0 - cl_nuit ) * cl_froid * mix( 1.0, smoothstep( 0.0, 0.14, l ), cl_ton ) ); // (cl_froid : 0 au fond des Caves, le ciel n'y bleuit pas les noirs)
  return saturate( color );
}`);
  // PCF à 4 lectures, interpolées (bord d'ombre adouci sur un texel) au lieu des 17 lectures d'origine
  C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace(/#if defined\( SHADOWMAP_TYPE_PCF \)\n[\s\S]*?(?=#elif defined\( SHADOWMAP_TYPE_PCF_SOFT \))/, `#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			vec2 st = shadowCoord.xy * shadowMapSize - 0.5;
			vec2 f = fract( st );
			vec2 uv = ( floor( st ) + 0.5 ) * texelSize;
			shadow = mix(
				mix( texture2DCompare( shadowMap, uv, shadowCoord.z ), texture2DCompare( shadowMap, uv + vec2( texelSize.x, 0.0 ), shadowCoord.z ), f.x ),
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, texelSize.y ), shadowCoord.z ), texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ), f.x ),
				f.y );
		`);
  // (27/12/2026) Les ombres douces (ordinateur) : la pénombre s'élargit avec la distance entre ce qui fait l'ombre et ce qui
  // la reçoit, comme au soleil : nette au pied d'un poteau, floue au bout de son ombre. Huit lectures cherchent ce qui
  // cache le soleil autour du point et à quelle distance ; personne : le plein soleil, tout de suite (le plus souvent) ;
  // caché de partout : l'ombre, tout de suite ; entre les deux, seize lectures en spirale, sur la largeur trouvée, tournées
  // d'un pixel à l'autre. Avant : seize lectures partout, la même largeur partout. cl_plan : la pente de la surface vue du
  // soleil (prise hors de tout test, au début de l'éclairage) : une lecture à 15 cm de là, sur un sol que le soleil rase,
  // est comparée à la hauteur du sol à cet endroit (sinon il se croirait à l'ombre de lui-même). shadowRadius : 1 / la
  // largeur du cadre d'ombre (qualite.js).
  C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace(/#elif defined\( SHADOWMAP_TYPE_PCF_SOFT \)\n[\s\S]*?(?=#elif defined\( SHADOWMAP_TYPE_VSM \))/, `#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			if ( shadowRadius < 0.0 ) {
				// (31/12/2026 ; le palier moyen, sur ordinateur : quatre lectures, un réglage et plus un autre type d'ombre. Descendre
				// de haut à moyen refaisait 67 programmes, un gel de 10 à 15 s en pleine partie ; cl_epais : rien ne passe au travers)
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize, st = shadowCoord.xy * shadowMapSize - 0.5, f = fract( st ), uv = ( floor( st ) + 0.5 ) * texelSize;
				cl_epais = 1e3;
				shadow = mix(
					mix( texture2DCompare( shadowMap, uv, shadowCoord.z ), texture2DCompare( shadowMap, uv + vec2( texelSize.x, 0.0 ), shadowCoord.z ), f.x ),
					mix( texture2DCompare( shadowMap, uv + vec2( 0.0, texelSize.y ), shadowCoord.z ), texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ), f.x ),
					f.y );
			} else {
			float cadre = 1.0 / shadowRadius;
			vec2 metre = vec2( shadowRadius, 1.0 / ( cadre * ${SOLEIL.y.toFixed(4)} + 6.0 ) );
			float tour = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) * 6.2831853;
			vec2 e = metre * 0.15;
			float nb = 0.0, zb = 0.0;
			for ( int i = 0; i < 8; i ++ ) {
				float fi = float( i ) + 0.5, a = fi * 2.3999632 + tour;
				vec2 q = vec2( cos( a ), sin( a ) ) * sqrt( fi * 0.125 ) * e;
				float z = shadowCoord.z + dot( cl_plan, q ), b = unpackRGBAToDepth( texture2D( shadowMap, shadowCoord.xy + q ) );
				if ( b < z ) { nb += 1.0; zb += z - b; }
			}
			cl_epais = nb > 0.5 ? zb / nb * 219.0 : 0.0; // (en mètres : ce que la lumière a traversé, pour les feuilles et la peau)
			if ( nb > 7.5 ) shadow = 0.0;
			else if ( nb > 0.5 ) {
				// (la carte va de 1 à 220 m ; cinq millimètres et demi de pénombre par mètre, à peine plus que le vrai soleil, jamais moins qu'un texel ni plus que la recherche)
				float larg = clamp( zb / nb * 219.0 * 0.0055, max( 1.3 * cadre / shadowMapSize.x, 0.035 ), 0.15 );
				shadow = 0.0;
				for ( int i = 0; i < 16; i ++ ) {
					float fi = float( i ) + 0.5, a = fi * 2.3999632 + tour;
					vec2 q = vec2( cos( a ), sin( a ) ) * sqrt( fi * 0.0625 ) * larg * metre;
					shadow += texture2DCompare( shadowMap, shadowCoord.xy + q, shadowCoord.z + dot( cl_plan, q ) );
				}
				shadow *= 0.0625;
			}
			}
		`).replace('float getShadow(', 'vec2 cl_plan = vec2( 0.0 ); float cl_epais = 0.0;\n\tfloat getShadow(');
  // La carte d'ombre n'est lue que là où le soleil compte : à 4 lectures (16 en ombres douces) par pixel, c'est le plus
  // gros de l'éclairage. Lambert ne garde du soleil que max(n.l, 0) : une face du décor tournée à l'opposé n'en reçoit rien,
  // ombre ou pas (CL_LU, posé par les matières du décor, detailler : la face elle-même, à facettes ; vide ailleurs, la
  // peau des personnages reçoit aussi un peu du soleil de dos, perso.js) ; dedans, le soleil est coupé (definirInterieur).
  // Même image au bit près : on ne saute que des lectures multipliées par zéro.
  C.lights_fragment_begin = C.lights_fragment_begin
    .replace('IncidentLight directLight;', `IncidentLight directLight;
#if defined( USE_SHADOWMAP ) && defined( SHADOWMAP_TYPE_PCF_SOFT ) && NUM_DIR_LIGHT_SHADOWS > 0
{
  vec3 ox = dFdx( vDirectionalShadowCoord[ 0 ].xyz ), oy = dFdy( vDirectionalShadowCoord[ 0 ].xyz );
  float od = ox.x * oy.y - ox.y * oy.x;
  if ( abs( od ) > 1e-14 ) cl_plan = clamp( vec2( ox.z * oy.y - oy.z * ox.y, oy.z * ox.x - ox.z * oy.x ) / od, -1.2, 1.2 );
}
#endif` + '\n#ifndef CL_LU\n#define CL_LU\n#endif')
    .replace('( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap', '( directLight.visible && receiveShadow CL_LU ) ? getShadow( directionalShadowMap') + `
#if defined( RE_IndirectDiffuse )
{
  // La lumière du ciel n'est pas la même de tous les côtés (24/12/2026 : à l'ombre, l'image restait plate, toutes les faces
  // debout recevaient la même). Du côté du soleil, le sol éclairé renvoie une lumière chaude ; à l'opposé, il ne reste que
  // le bleu du ciel, un peu moins fort. Les faces à plat (le sol, les toits peu pentus) ne changent pas.
  vec3 cl_nw = ( vec4( geometryNormal, 0.0 ) * viewMatrix ).xyz;
  irradiance *= mix( vec3( 0.87, 0.93, 1.05 ), vec3( 1.13, 1.06, 0.94 ), 0.5 + 0.5 * dot( cl_nw.xz, vec2( ${(SOLEIL.x / Math.hypot(SOLEIL.x, SOLEIL.z)).toFixed(4)}, ${(SOLEIL.z / Math.hypot(SOLEIL.x, SOLEIL.z)).toFixed(4)} ) ) );
}
#endif`;
  // l'ombre s'efface en douceur au bord de la zone couverte par la carte (pas de coupure nette au loin)
  C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace('\t\treturn mix( 1.0, shadow, shadowIntensity );', `\t\tvec2 bordOmbre = abs( shadowCoord.xy * 2.0 - 1.0 );
		shadow = mix( shadow, 1.0, smoothstep( 0.78, 1.0, max( bordOmbre.x, bordOmbre.y ) ) );
		return mix( 1.0, shadow, shadowIntensity );`);
}

// L'église Saint-Vincent (eglise.js ; types 31 à 39). Inséré dans GLSL, avant cl_detail (h21, cl_fw, cl_trait, cl_motif).
// Le granit gris du pays en moyen appareil (assises de 42 cm) : chaque bloc son ton, ses arêtes, le joint de mortier clair ;
// son grain (feldspath rosé, biotite noire, les paillettes du mica, de près) ; les lichens jaunes et gris-vert, plus haut et
// sur ce qui regarde le ciel, le lichen orange par petites plaques ; les coulures sombres sous les larmiers ; le pied du mur
// verdi. Le tuffeau sculpté, sans joints, sa patine grise dans les creux. Le dallage de pierre en rangs décalés (le marbre
// noir, poli). La dorure. La voûte du chœur, bleue, semée d'étoiles d'or à cinq branches. Le marbre veiné. Le chêne ciré.
// L'enduit intérieur à faux joints rouges, le salpêtre au pied, la suie des cierges en haut. Le vitrail vu du dehors : des
// losanges sertis de plomb, de verre sombre teinté (il reflète le ciel : cl_egliseEmis).
const GLSL_EGLISE = `
vec3 cl_eglise(vec3 col, vec2 uv, int m, float g, bool sol) {
  float dist = distance(vPosM, cameraPosition);
  float pied = sol ? 1.0 : mix(m == 31 ? 0.74 : 0.84, 1.0, smoothstep(0.0, 1.3, vPosM.y));
  vec3 loin = col * (m == 39 ? 0.75 : m == 31 ? 0.97 : 0.95) * (0.93 + 0.14 * g) * pied;
  if (dist > uLoin) return loin;
  vec2 dUV = fwidth(uv);
  cl_fw = max(dUV.x, dUV.y);
  float f = texture(tBruit, uv * 0.73).r, k = 1.0;
  if (m == 31) {
    if (!sol) {
      float hr = 0.42, r = floor(uv.y / hr), L = 0.55 + 0.4 * h21(vec2(r, 3.0)), x = uv.x / L + h21(vec2(r, 8.0)) * 5.0;
      vec2 c = vec2(floor(x), r), fr = vec2(fract(x), fract(uv.y / hr));
      float dx = min(fr.x, 1.0 - fr.x) * L, dy = min(fr.y, 1.0 - fr.y) * hr, t = h21(c), mo = cl_motif(hr);
      k = 0.9 + mo * 0.18 * (t - 0.5);
      col *= mix(vec3(1.0), t > 0.6 ? vec3(1.05, 1.02, 0.96) : vec3(0.96, 0.98, 1.03), mo);
      k *= 1.0 + mo * (fr.y > 0.5 ? 0.06 : -0.07) * (1.0 - smoothstep(0.005, 0.03, dy));
      k = mix(k, 1.1, max(cl_trait(dx, 0.008, L), cl_trait(dy, 0.008, hr)));
    }
    float gr = texture(tBruit, uv * 6.1).b, gr2 = texture(tBruit, uv * 13.7 + 0.3).b, mg = cl_motif(0.03);
    k *= 1.0 + mg * (0.1 * (gr - 0.5) - 0.2 * smoothstep(0.92, 0.98, gr2));
    col = mix(col, col * vec3(1.08, 1.03, 0.95), mg * smoothstep(0.65, 0.85, gr) * 0.5);
    k += mg * 0.4 * smoothstep(0.984, 0.995, texture(tBruit, uv * 21.3 + 0.7).b);
    float li = texture(tBruit, uv * 0.53 + 0.17).a * 0.7 + texture(tBruit, uv * 2.1).g * 0.3;
    float zl = smoothstep(0.7, 0.8, li) * (sol ? 1.0 : 0.3 + 0.7 * smoothstep(2.0, 14.0, vPosM.y));
    col = mix(col, vec3(0.6, 0.6, 0.42) * (0.85 + 0.3 * f), zl * 0.32);
    col = mix(col, vec3(0.8, 0.58, 0.22), smoothstep(0.82, 0.86, texture(tBruit, uv * 0.9 + 0.61).a) * 0.3 * cl_motif(0.1));
    if (!sol) {
      float cou = smoothstep(0.56, 0.82, texture(tBruit, vec2(uv.x * 0.9, uv.y * 0.04) + 0.29).r) * smoothstep(0.3, 0.75, g);
      col *= 1.0 - cou * vec3(0.24, 0.24, 0.2);
      col = mix(col, col * vec3(0.76, 0.86, 0.64), (1.0 - smoothstep(0.1, 0.9 + 0.5 * f, vPosM.y)) * 0.55);
    }
    k *= 0.92 + 0.14 * g;
  } else if (m == 32) {
    float s = texture(tBruit, uv * 3.7).b, n2 = texture(tBruit, uv * 0.37 + 0.41).g;
    k = 0.95 + 0.08 * f + 0.06 * (s - 0.5) * cl_motif(0.05);
    col *= mix(vec3(1.0), vec3(1.05, 1.0, 0.88), n2 * 0.7);
    float pat = smoothstep(0.6, 0.85, texture(tBruit, vec2(uv.x * 0.7, uv.y * 0.12) + 0.83).r) * (sol ? 0.3 : 1.0);
    col = mix(col, col * vec3(0.64, 0.64, 0.62), pat * 0.3);
    k *= 1.0 - 0.16 * smoothstep(0.94, 0.99, texture(tBruit, uv * 5.1).b) * cl_motif(0.04);
  } else if (m == 33) {
    float lum = dot(col, vec3(0.33));
    if (lum < 0.2) { k = 0.9 + 0.12 * f + 0.06 * texture(tBruit, uv * 4.1).b; }
    else {
      vec2 p = uv / 0.7;
      float rr = floor(p.y);
      vec2 q = vec2(p.x + mod(rr, 2.0) * 0.5, p.y), c = floor(q), fr = fract(q), ed = min(fr, 1.0 - fr) * 0.7;
      float mo = cl_motif(0.7), t = h21(c);
      k = (0.92 + 0.14 * mo * (t - 0.5)) * (0.95 + 0.08 * f);
      col *= mix(vec3(1.0), t > 0.55 ? vec3(1.03, 1.0, 0.93) : vec3(0.96, 0.98, 1.02), mo);
      k = mix(k, 0.7, max(cl_trait(ed.x, 0.004, 0.7), cl_trait(ed.y, 0.004, 0.7)));
      k *= 1.0 - 0.09 * smoothstep(0.7, 0.9, texture(tBruit, uv * 0.6).g);
    }
  } else if (m == 34) {
    k = 0.82 + 0.34 * texture(tBruit, uv * 2.3).b * cl_motif(0.05) + 0.06 * f;
  } else if (m == 35) {
    vec2 p = uv / 0.55, c = floor(p), o = vec2(h21(c), h21(c + 7.0)) * 0.6 + 0.2, d = (fract(p) - o) * 0.55;
    float r = length(d), a = atan(d.y, d.x) + h21(c + 2.0) * 6.28, e = 0.026 + 0.03 * pow(abs(cos(2.5 * a)), 4.0);
    float st = (1.0 - smoothstep(e - cl_fw, e + cl_fw, r)) * step(0.3, h21(c + 3.0)), mo = cl_motif(0.06);
    col = mix(col * (0.9 + 0.12 * f) * (0.94 + 0.1 * g), vec3(0.95, 0.68, 0.22), st * mo + 0.06 * (1.0 - mo));
  } else if (m == 36) {
    float n = texture(tBruit, uv * 0.45).r * 0.7 + texture(tBruit, uv * 1.3).g * 0.3;
    float vv = abs(sin((uv.x * 1.3 + uv.y * 0.7 + n * 6.0) * 3.0)), vein = smoothstep(0.93, 1.0, 1.0 - vv) * cl_motif(0.05);
    k = 0.95 + 0.06 * f - 0.28 * vein - 0.08 * smoothstep(0.6, 0.9, n);
  } else if (m == 37) {
    float fil = texture(tBruit, vec2(uv.x * 7.0, uv.y * 0.35)).r;
    k = 0.8 + 0.26 * fil * cl_motif(0.03) + 0.05 * f;
    col *= mix(vec3(1.0), vec3(1.1, 0.95, 0.82), fil * 0.4);
  } else if (m == 38) {
    if (!sol) {
      float hr = 0.38, r = floor(uv.y / hr), x = uv.x / 0.62 + mod(r, 2.0) * 0.5;
      float dx = min(fract(x), 1.0 - fract(x)) * 0.62, dy = min(fract(uv.y / hr), 1.0 - fract(uv.y / hr)) * hr;
      float jt = max(cl_trait(dx, 0.004, 0.62), cl_trait(dy, 0.004, hr));
      col = mix(col, vec3(0.62, 0.34, 0.25), jt * 0.65);
      float sal = smoothstep(0.62, 0.74, texture(tBruit, uv * 0.7 + 0.2).a) * (1.0 - smoothstep(0.6, 2.2, vPosM.y));
      col = mix(col, vec3(0.93, 0.92, 0.88), sal * 0.5);
      col *= mix(1.0, 0.86, smoothstep(10.0, 18.0, vPosM.y) * (0.5 + 0.5 * g));
    }
    k = 0.95 + 0.05 * f + 0.04 * g;
  } else if (m == 39) {
    vec2 q = vec2(uv.x / 0.26 + uv.y / 0.38, uv.x / 0.26 - uv.y / 0.38), c = floor(q), fr = fract(q);
    float pl = cl_trait(min(min(fr.x, 1.0 - fr.x), min(fr.y, 1.0 - fr.y)) * 0.3, 0.008, 0.3), t = h21(c);
    col = mix(col, t < 0.25 ? vec3(0.13, 0.04, 0.05) : t < 0.5 ? vec3(0.04, 0.06, 0.13) : t < 0.62 ? vec3(0.14, 0.11, 0.04) : col, 0.45 * cl_motif(0.3));
    k = mix(0.8 + 0.1 * f, 0.3, pl);
  }
  return mix(col * k * pied, loin, smoothstep(uLoin * 0.8, uLoin, dist));
}
// (dans GLSL_EMISSIF) le vitrail vu du dehors reflète le ciel ; la dorure et les étoiles de la voûte accrochent la lumière ;
// le chêne ciré, un lustre
vec3 cl_egliseEmis(int me, vec3 dc) {
  vec3 nW = normaleMonde(), vd = normalize(cameraPosition - vPosM);
  if (dot(nW, vd) < 0.0) nW = -nW;
  float fr = pow(1.0 - max(dot(nW, vd), 0.0), 3.0);
  if (me == 39) { vec3 r = reflect(-vd, nW); return mix(uCielH, uCielZ, clamp(r.y * 2.5, 0.0, 1.0)) * (0.1 + 0.5 * fr) * mix(1.0, 0.12, uNuit); }
  if (me == 34) return dc * (0.16 + 0.55 * fr);
  if (me == 35) return dc.r > dc.b * 1.5 ? dc * 0.35 : vec3(0.0);
  if (me == 37 || me == 36) return dc * 0.12 * fr;
  return vec3(0.0);
}`;

const GLSL = `
uniform sampler2D tBruit;
uniform sampler2D tCailloux;
uniform sampler2D tGrain;
uniform float uNuit;
uniform float uTemps;
uniform float uLoin;
uniform float uDore;
uniform float uFin;
float cl_mou = 0.0; // (ce qui est mouillé, sous terre : l'éclat des lampes seulement, souterrain-plan.js ; pas de ciel à refléter)
uniform vec3 uCielH;
uniform vec3 uCielZ;
#if CL_NIVEAU > 1
uniform sampler2D tCiel;
uniform float uPano;
#endif
varying vec3 vPosM;
varying float vMat;
float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec3 normaleMonde() { return normalize(cross(dFdx(vPosM), dFdy(vPosM))); }
const vec2 SOLEIL_XZ = ${V2(SOLEIL)}; // vers le soleil, au sol
// éclat moyen de chaque matière (celui du détail de près), pour la version allégée au loin
const float KLOIN[21] = float[21](1.0, 0.9, 0.86, 0.93, 0.95, 0.9, 0.92, 0.88, 0.9, 1.0, 0.86, 0.86, 0.86, 0.96, 1.0, 1.0, 1.0, 0.89, 0.97, 0.82, 0.95);
// Le grain de chaque matière (tGrain), par type : combien de fois il tient dans un mètre (x), ce qu'il change au ton (y)
const vec2 GRAIN_M[21] = vec2[21](vec2(1.0, 0.05), vec2(2.1, 0.17), vec2(2.2, 0.12), vec2(4.6, 0.17), vec2(2.3, 0.17), vec2(1.1, 0.12), vec2(1.6, 0.28), vec2(1.3, 0.14), vec2(1.0, 0.2), vec2(0.0),
  vec2(1.9, 0.2), vec2(0.0), vec2(1.0, 0.1), vec2(0.35, 0.2), vec2(0.0), vec2(0.0), vec2(0.0), vec2(1.5, 0.22), vec2(0.8, 0.13), vec2(2.1, 0.2), vec2(5.2, 0.16));
// La carte de normales du grain (tGrain, G et B) : combien elle penche la matière, par type
const float GRAIN_N[21] = float[21](0.0, 0.3, 0.12, 0.42, 0.3, 0.0, 0.5, 0.14, 0.0, 0.0, 0.3, 0.0, 0.0, 0.25, 0.0, 0.0, 0.0, 0.5, 0.2, 0.32, 0.36);
// La rugosité de chaque matière, par type (0 un miroir, 1 mate : aucun reflet du soleil) ; la carte (tGrain, A) la fait
// varier d'un point à l'autre : les gravillons usés, les pierres polies par les pas accrochent la lumière, pas leurs voisines
const float RUGO_M[21] = float[21](1.0, 0.86, 0.6, 0.66, 0.9, 0.84, 0.92, 0.7, 0.74, 1.0, 0.58, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 0.86, 0.9, 0.54, 0.86); // (01/01/2027 : l'enrobé, le dernier, de 0,6 à 0,86 : à contre-jour, le reflet rasant du soleil en faisait un aplat crème sans grain, devant Solumatic)
float cl_rug = 1.0; // (posée par cl_detail, lue par RE_Direct_CL)
/* Le relief simulé et le brillant (le tour des matières, 01/12/2026). cl_detail ne change pas que la couleur : il penche la
   normale (cl_bosse, la pente du relief dans le monde, en mètres de relief par mètre : les joints creusés, les pierres
   bombées, les arêtes émoussées, les mottes, les galets prennent le soleil d'un côté et l'ombre de l'autre, et la carte
   d'ombre comme l'éclairage du ciel en tiennent compte) et dit ce qui brille (cl_brille, de 0, mat, à 1, une flaque : un
   reflet du soleil, ombré comme lui, RE_Direct_CL, et du ciel flou, GLSL_EMISSIF). La normale penche après
   normal_fragment_begin (GLSL_BOSSE), dans le plan de la face. Ce sont des variables de main passées à cl_detail ; la pente
   s'y cumule dans le repère du motif (cl_g, deux nombres) et n'est passée au monde qu'à la fin : moins de valeurs gardées
   d'un bout à l'autre du calcul. */
// une pente du motif (dh/du, dh/dv)
#define cl_pente(p) cl_g += (p)
// L'empreinte d'un pixel sur la surface, en mètres (posée au début de cl_detail) : un motif plus fin qu'elle (joints,
// sillons, gravillons) se fond dans sa moyenne au lieu de scintiller ou de faire du moiré au loin.
float cl_fw = 0.01;
float cl_eau = 0.0; // (le sol du chai : ce qui est mouillé, cl_chai)
// La pente d'une hauteur h (en mètres) calculée par pixel, d'après sa variation d'un pixel à son voisin (dFdx, dFdy), dans le
// repère du motif (uv) : pour un relief qui fait au moins quelques pixels (mottes, touffes, bosses de l'enduit). Par carré de
// 2 x 2 pixels : une pente par carré, qui saute d'un carré à l'autre quand le relief n'en fait plus que quelques-uns, et
// la grille des carrés est fixe à l'écran. pas : la taille des plus petites bosses de h (en mètres) ; la pente s'efface
// entre six et deux pixels et demi par bosse (Teddy, 09/12/2026 : « je vois par exemple des sintillements quand on
// conduit » : l'herbe, la chaussée, le tuffeau grouillaient de 10 à 30 m devant la caméra ; la pente des touffes, prise sur
// des bosses de 8 cm, ne s'effaçait qu'à un pixel par bosse).
vec2 cl_gradH(float h, vec2 uv, float pas) {
  vec2 ux = dFdx(uv), uy = dFdy(uv);
  float hx = dFdx(h), hy = dFdy(h), d = ux.x * uy.y - ux.y * uy.x;
#if CL_NIVEAU > 1
  return clamp(vec2(hx * uy.y - hy * ux.y, hy * ux.x - hx * uy.x) / (d + (d < 0.0 ? -1e-12 : 1e-12)), -1.5, 1.5) * (1.0 - smoothstep(0.15 * pas, 0.4 * pas, cl_fw));
#else
  return vec2(0.0); // (sur téléphone : le relief dessiné seulement, NIVEAU)
#endif
}
// une arête arrondie : la pente, de 2 au bord (d = 0) à 0 à la largeur e ; rien dans le joint (d < 0). Le saut au bord du
// joint, de 0 à 2, est adouci sur un pixel (cl_fw), et l'arête s'efface quand elle ne fait plus que deux pixels : nette,
// elle tombait d'un pixel à l'autre et l'arête de chaque pavé, de chaque pierre, clignotait en roulant (09/12/2026).
float cl_biseau(float d, float e) { return 2.0 * max(1.0 - d / e, 0.0) * clamp(d / max(cl_fw, 1e-4) + 0.5, 0.0, 1.0) * (1.0 - smoothstep(0.25 * e, 0.6 * e, cl_fw)); }
// Le sol au pied des murs : y = 0 au bourg, au domaine, dans la zone de jeu ; le plateau du château plus haut
float cl_hy() { return vPosM.y - (distance(vPosM.xz, vec2(${CHATEAU.x.toFixed(1)}, ${CHATEAU.z.toFixed(1)})) < ${(CHATEAU.plateau + 8).toFixed(1)} ? ${CHATEAU.y.toFixed(1)} : 0.0); }
// les grandes taches au sol (15 à 35 m), la même lecture de près et de loin
float cl_G() { return texture(tBruit, vPosM.xz * 0.0137 + 0.71).g; }
// la départementale (le long de x, de z = 6,5 à 13,5) : deux bandes de roulement par file (x), le bord poussiéreux (y), la
// distance à l'axe (z)
vec3 cl_route() {
  float zr = abs(vPosM.z - 10.0);
  return zr < 3.6 ? vec3(1.0 - smoothstep(0.14, 0.46, abs(abs(zr - 1.75) - 0.8)), smoothstep(2.85, 3.45, zr), zr) : vec3(0.0, 0.0, zr);
}
// Ce que reflètent les vitres, l'eau, les carrosseries, les flaques : le ciel de l'heure (uCielH à l'horizon, uCielZ au
// zénith) ; au ras de l'horizon, tout autour, la silhouette des façades, des haies et des collines d'en face (plus ou moins
// haute selon la direction : des lectures du bruit d'après l'azimut, un nombre entier de fois sur le tour, sans couture) ;
// dessous, le sol et le bas des façades. lod : le flou (0 net).
// (27/12/2026 : sur ordinateur, le vrai ciel, lu dans son panorama, tCiel, nuages compris ; lod : 0 net, 6 presque uni.
// Rendu à la clarté du jour : ceux qui s'en servent l'assombrissent déjà la nuit)
vec3 cl_ciel(vec3 r, float lod) {
#if CL_NIVEAU > 1
  if (uPano > 0.5) return textureLod(tCiel, vec2(atan(r.z, r.x) * 0.1591549, asin(clamp(r.y, -1.0, 1.0)) * 0.3183099 + 0.5), lod).rgb / mix(1.0, 0.12, uNuit);
#endif
  return mix(uCielH, uCielZ, clamp(r.y * 2.2, 0.0, 1.0));
}
vec3 cl_reflet(vec3 r, float lod) {
  float a = atan(r.z, r.x) * 0.159155;
  float sil = 0.05 + 0.2 * textureLod(tBruit, vec2(a * 3.0, 0.31), lod).g + 0.08 * textureLod(tBruit, vec2(a * 14.0, 0.77), lod).r;
  vec3 ciel = cl_ciel(vec3(r.x, max(r.y, 0.03), r.z), 0.5 + 1.6 * lod);
  vec3 bas = uCielH * vec3(0.3, 0.29, 0.27);
  return mix(bas, ciel, smoothstep(sil - 0.012 - 0.03 * lod, sil + 0.012 + 0.03 * lod, r.y));
}
// Les bureaux de Solumatic (types 21 à 27) : on ne les voit que dedans, de près (pas de version allégée au loin). Quelques
// lectures du bruit, pas de boucle ; les joints et l'ossature s'adoucissent avec la distance (fwidth : pas de moiré).
// (une ligne de largeur w, d : la distance au bord, en mètres)
float cl_joint(float d, float w) { float fw = fwidth(d); return 1.0 - smoothstep(w - fw, w + fw, d); }
vec3 cl_bureaux(vec3 col, vec2 uv, int m, float g) {
  float f = texture(tBruit, uv * 0.73).r, k = 1.0;
  if (m == 21) {
    // peinture murale blanche : le grain fin du rouleau (une peau d'orange), une passe à peine plus claire que l'autre ;
    // le pied du mur un rien plus sombre, jamais sale
    float r = texture(tBruit, uv * 3.1).r, b = texture(tBruit, uv * 9.7).b;
    k = 0.968 + 0.026 * r + 0.012 * b + 0.014 * f + 0.016 * g;
    k *= mix(0.93, 1.0, smoothstep(0.0, 0.5, vPosM.y));
  } else if (m == 22) {
    // moquette en dalles de 50 cm, posées en damier : le sens du velours tourne d'un quart d'une dalle à l'autre ; la fibre,
    // une teinte par dalle, le joint à peine marqué
    vec2 p = uv / 0.5, c = floor(p), fr = fract(p), ed = min(fr, 1.0 - fr) * 0.5;
    float sens = mod(c.x + c.y, 2.0);
    float velours = texture(tBruit, sens > 0.5 ? vec2(uv.x * 7.0, uv.y * 0.9) : vec2(uv.x * 0.9, uv.y * 7.0)).r;
    float fibre = texture(tBruit, uv * 6.3).b;
    k = 0.86 + 0.1 * velours + 0.08 * fibre + 0.035 * (h21(c) - 0.5) + 0.03 * g;
    k *= 1.0 - 0.1 * cl_joint(min(ed.x, ed.y), 0.002);
  } else if (m == 23 || m == 27) {
    // carrelage de 30 cm (cuisine, sanitaires), grès de 60 cm (couloirs, entrée) : un carreau à la fois, le joint gris
    float s = m == 23 ? 0.3 : 0.6;
    vec2 p = uv / s, c = floor(p), ed = min(fract(p), 1.0 - fract(p)) * s;
    float nuage = texture(tBruit, uv * (m == 23 ? 1.7 : 0.9) + h21(c) * 3.0).g;
    k = (0.93 + 0.05 * h21(c) + 0.05 * nuage + 0.02 * f) * (0.98 + 0.03 * g);
    k = mix(k, m == 23 ? 0.76 : 0.8, cl_joint(min(ed.x, ed.y), m == 23 ? 0.0025 : 0.0018));
  } else if (m == 24) {
    // faux plafond : dalles de 60 cm en fibre minérale (mouchetis, petites fissures), posées sur l'ossature en T blanche
    // de 24 mm, leur bord un peu dans l'ombre
    vec2 p = uv / 0.6, c = floor(p), ed = min(fract(p), 1.0 - fract(p)) * 0.6;
    float e = min(ed.x, ed.y), mou = texture(tBruit, uv * 7.3).b, fi = texture(tBruit, uv * 2.3 + 0.5).b;
    float dalle = (0.95 + 0.035 * f + 0.02 * h21(c)) * (1.0 - 0.06 * smoothstep(0.72, 0.95, mou) - 0.04 * smoothstep(0.85, 0.97, fi));
    dalle *= mix(0.88, 1.0, smoothstep(0.012, 0.035, e));
    k = mix(dalle, 1.03, cl_joint(e, 0.012));
  } else if (m == 25) {
    // parquet : lames de 14 cm, de 0,9 à 1,5 m, à coupe perdue ; le fil du bois, une teinte par lame, les joints fins
    float w = 0.14, r = floor(uv.y / w), L = 0.9 + 0.6 * h21(vec2(r, 7.0)), x = uv.x / L + h21(vec2(r, 3.0));
    vec2 c = vec2(floor(x), r);
    float ty = h21(c + 11.0), fil = texture(tBruit, vec2(uv.x * 0.45 + ty * 7.0, uv.y * 11.0)).r, noeud = texture(tBruit, uv * 1.9 + ty).b;
    k = 0.8 + 0.14 * ty + 0.16 * (fil - 0.5) + 0.03 * f - 0.05 * smoothstep(0.93, 0.99, noeud);
    col *= mix(vec3(1.0), vec3(1.07, 0.98, 0.88), ty);
    float jy = min(fract(uv.y / w), 1.0 - fract(uv.y / w)) * w, jx = min(fract(x), 1.0 - fract(x)) * L;
    k *= 1.0 - 0.3 * cl_joint(min(jx, jy), 0.0012); cl_mou = 0.5;
  } else if (m == 26) {
    // tissu (cloisonnettes, panneaux acoustiques, assises) : un feutre, grain serré
    k = 0.88 + 0.13 * texture(tBruit, uv * 8.3).b * (0.7 + 0.3 * f) + 0.04 * g;
  } else if (m == 47) {
    // papier peint blanc gaufré à chevrons (le couloir, l'entrée ; photo) : des colonnes de 5 cm, leurs lames en biais, d'un
    // sens puis de l'autre ; le relief en ombre et en lumière douces, le joint de chaque colonne ; le pied du mur un rien
    // plus sombre
    vec2 p = uv / 0.05; float c = floor(p.x), s = mod(c, 2.0) * 2.0 - 1.0, q = (p.y + s * (p.x - c)) * 0.5, fq = fract(q);
    float d = min(fq, 1.0 - fq) * 0.1, e = min(p.x - c, c + 1.0 - p.x) * 0.05;
    k = 0.965 + 0.012 * f + 0.01 * g + 0.022 * smoothstep(0.5, 0.15, fq) * smoothstep(0.0, 0.012, d) - 0.04 * cl_joint(d, 0.0025) - 0.025 * cl_joint(e, 0.0015);
    k *= mix(0.93, 1.0, smoothstep(0.0, 0.5, vPosM.y));
  } else if (m == 45) {
    // papier peint ancien : rayures de 9 cm ; dans la claire, des bouquets de 4 cm en quinconce (16 cm), d'une teinte plus
    // chaude ; le papier un rien passé (taches douces), le lé de 50 cm et son raccord à peine visible
    float sx = uv.x / 0.09, ry = mod(floor(sx), 2.0), ex = min(fract(sx), 1.0 - fract(sx)) * 0.09;
    vec2 p = vec2(uv.x / 0.18 - 0.75, uv.y / 0.16); p.y += 0.5 * mod(floor(p.x + 0.5), 2.0);
    vec2 q = (fract(p + 0.5) - 0.5) * vec2(0.18, 0.16);
    float bq = (1.0 - smoothstep(0.012, 0.02, length(q))) * ry, tige = (1.0 - smoothstep(0.002, 0.004, abs(q.x))) * step(-0.034, q.y) * step(q.y, -0.012) * ry;
    col = mix(col, col * vec3(0.88, 0.76, 0.74), bq * 0.6) * mix(1.0, 0.93, tige);
    k = (0.955 + 0.03 * ry + 0.02 * f + 0.012 * g) * (1.0 - 0.035 * cl_joint(ex, 0.0015)) * (1.0 - 0.03 * cl_joint(abs(fract(uv.x / 0.5 + 0.13) - 0.5) * 0.5 - 0.249, 0.0008));
  } else if (m == 46) {
    // tomettes : hexagones de 16 cm (sur plat), chacune sa teinte de terre cuite, un peu plus pâle au milieu (l'usure), le
    // joint de chaux clair
    vec2 r = vec2(1.0, 1.7320508), p = uv / 0.092, a = mod(p, r) - r * 0.5, b = mod(p - r * 0.5, r) - r * 0.5;
    vec2 gv = dot(a, a) < dot(b, b) ? a : b, id = floor((p - gv) * 2.0 + 0.5);
    vec2 ab = abs(gv); float hx = max(dot(ab, vec2(0.5, 0.8660254)), ab.x), e = (0.5 - hx) * 0.092;
    col *= mix(vec3(1.0), vec3(1.1, 0.93, 0.84), h21(id)) * (0.9 + 0.14 * h21(id + 5.0));
    k = (0.94 + 0.05 * f + 0.03 * g) * mix(1.06, 0.97, smoothstep(0.0, 0.42, hx));
    col = mix(col, col * vec3(0.95, 1.02, 1.08) + vec3(0.1, 0.09, 0.08), cl_joint(e, 0.0018));
  }
  return col * k;
}
/* L'intérieur du chai (chai-interieur.js ; types 48 et 250 à 255 ; Teddy, 28/12/2026 : « rendre l'interieur du chai beaucoup
   mieux rendu, sans scintillement »). Rien de fin : chaque motif s'efface dans sa moyenne avant de tomber sous deux pixels
   (cl_fw), le reste est du dégradé. Ce qui brille reflète la salle elle-même, calculée (cl_salle : la grande porte et les
   fenêtres claires, les murs, le plafond, le soleil au sol, les cuves), pas le ciel. */
#ifdef CL_CHAI
vec3 cl_chai(vec3 col, vec2 uv, int m, bool sol, inout float brille) {
  cl_fw = max(length(dFdx(vPosM)), length(dFdy(vPosM)));
  float y = vPosM.y, k = 1.0, pied = mix(0.62, 1.0, smoothstep(0.0, 0.55, y - 0.06));
  if (m == 250) {
    // l'inox : le brossage, en longs traits couchés, de tout près seulement
    float t = texture(tBruit, vec2(uv.x * 0.35, uv.y * 5.0)).r;
    return col * (0.2 + 0.05 * (t - 0.5) * (1.0 - smoothstep(0.002, 0.007, cl_fw))) * pied; // (un métal : presque tout est reflet, cl_chaiEmis)
  }
  if (m == 251) {
    // le béton quartzé : de grands nuages, plus sombre et mouillé le long du caniveau, les joints sciés tous les 4 m
    float n = texture(tBruit, vPosM.xz * 0.045 + 0.13).g, n2 = texture(tBruit, vPosM.xz * 0.16).r;
    float d = abs(vPosM.x + 66.8), eau = (1.0 - smoothstep(0.25, 1.9, d + (n - 0.5) * 2.4)) * smoothstep(0.32, 0.6, n2 + 0.3 * (1.0 - smoothstep(0.0, 0.8, d)));
    k = (0.86 + 0.2 * n + 0.1 * n2) * (1.0 - 0.34 * eau);
    vec2 j = abs(fract(vec2(vPosM.x + 70.2, vPosM.z + 49.3) / 4.0) - 0.5) * 4.0;
    float w = max(0.007, cl_fw); // (jamais plus fin qu'un pixel : plus large, il pâlit)
    k *= 1.0 - 0.45 * 0.007 / w * (1.0 - smoothstep(w, 2.0 * w, 2.0 - max(j.x, j.y)));
    brille = 0.0; cl_eau = eau;
    return col * k;
  }
  if (m == 252) {
    // le tuffeau chaulé : des assises de 34 cm, chaque bloc d'un ton à peine différent, le joint doux, la chaux en nuages
    // qui s'use ; dans les angles et sous le plafond, un peu d'ombre
    float a = uv.y / 0.34, r = floor(a), x = uv.x / 0.68 + 0.5 * mod(r, 2.0) + 0.17 * h21(vec2(r, 3.0));
    vec2 c = vec2(floor(x), r), f = vec2(fract(x), fract(a));
    float n = texture(tBruit, uv * 0.13 + 0.4).g, n2 = texture(tBruit, uv * 0.52).r, use = smoothstep(0.4, 0.75, n * 0.7 + n2 * 0.3);
    float e = min(min(f.x, 1.0 - f.x) * 0.68, min(f.y, 1.0 - f.y) * 0.34), net = 1.0 - smoothstep(0.012, 0.045, cl_fw);
    k = 0.95 + 0.08 * n + 0.03 * (n2 - 0.5) + (0.05 + 0.05 * use) * (h21(c) - 0.5) * net;
    k *= 1.0 - (0.09 + 0.16 * use) * (1.0 - smoothstep(0.0, 0.022, e)) * net;
    col = mix(col, col * vec3(0.98, 0.92, 0.82), 0.4 * use);
    float an = vPosM.z < -59.4 ? max(min(vPosM.x + 75.66, -71.24 - vPosM.x), min(vPosM.z + 64.66, -59.64 - vPosM.z)) : max(min(vPosM.x + 75.6, -64.4 - vPosM.x), min(vPosM.z + 59.2, -39.4 - vPosM.z)); // (la distance à l'angle, le long du mur)
    k *= mix(0.72, 1.0, smoothstep(0.0, 1.1, an)) * mix(0.75, 1.0, smoothstep(0.0, 0.7, 6.08 - y)) * mix(0.8, 1.0, smoothstep(0.0, 0.8, y));
    return col * k;
  }
  if (m == 253) {
    // le chêne : le fil du bois en grandes veines douces
    float n = texture(tBruit, vec2(uv.x * 0.5, uv.y * 0.7) + 0.2).g, t = texture(tBruit, uv.xy * 2.1).r;
    return col * (0.9 + 0.2 * n + 0.1 * (t - 0.5) * (1.0 - smoothstep(0.006, 0.02, cl_fw))) * pied;
  }
  return m == 255 ? col : col * pied;
}
#endif
// Les champs au-delà des prés, en décembre (type 13) : des parcelles droites, en lanières de 34 à 70 m sur 52, chacune sa
// culture (labour brun, blé d'hiver levé, chaume pâle, pré, colza vert sombre, friche), ses sillons ou ses rangs dans un sens
// ou dans l'autre ; entre elles, une bordure d'herbe plus sombre (une haie basse, un fossé). Calculées ici, d'après la
// position : leurs bords sont droits (la couleur des sommets, d'un triangle à l'autre, faisait des dents de scie). Dans les
// blés et les colzas, les passages du pulvérisateur (deux traces de terre de 45 cm, à 1,8 m l'une de l'autre, tous les 24 m,
// dans le sens des rangs) ; dans chaque parcelle, des zones plus humides, plus sombres.
vec3 cl_champ(vec2 p, out float sillon) {
  vec2 q = p + vec2(37.0, 11.0);
  float rz = floor(q.y / 52.0), lx = 34.0 + 36.0 * h21(vec2(rz, 9.0)), u = q.x / lx + h21(vec2(rz, 4.0));
  vec2 c = vec2(floor(u), rz);
  float t = h21(c), sens = step(0.5, h21(c + 5.0));
  vec3 col = t < 0.22 ? ${LIN('#6e5a45')} : t < 0.42 ? ${LIN('#7f9150')} : t < 0.56 ? ${LIN('#a39674')} : t < 0.76 ? ${LIN('#7b934d')} : t < 0.88 ? ${LIN('#566f3c')} : ${LIN('#8d8664')};
  // sillons (labour), rangs (blé, colza), andains (chaume) ; le pré et la friche, rien
  float pas = t < 0.22 ? 0.9 : t < 0.56 ? 0.35 : t < 0.76 ? 0.0 : t < 0.88 ? 0.5 : 0.0;
  float v = mix(q.x, q.y, sens), fw = fwidth(v);
  sillon = pas > 0.0 ? (0.5 + 0.5 * sin(v / pas * 6.2832)) * (1.0 - smoothstep(pas * 0.25, pas * 0.6, fw)) * (t < 0.22 ? 0.16 : 0.08) : 0.0;
  if ((t >= 0.22 && t < 0.42) || (t >= 0.76 && t < 0.88)) {
    float tv = mod(v + 24.0 * h21(c + 2.0), 24.0), d = min(abs(tv - 11.1), abs(tv - 12.9));
    col = mix(col, ${LIN('#76604a')}, (1.0 - smoothstep(0.22 - fw, 0.22 + fw, d)) * 0.6 * (1.0 - smoothstep(0.25, 0.9, fw)));
  }
  col *= 0.9 + 0.2 * texture(tBruit, q * 0.009 + c * 0.37).g;
  // la bordure : une bande d'herbe de 1,5 m, adoucie au loin
  float bx = min(fract(u), 1.0 - fract(u)) * lx, bz = min(fract(q.y / 52.0), 1.0 - fract(q.y / 52.0)) * 52.0, b = min(bx, bz);
  float fb = fwidth(b);
  return mix(col, ${LIN('#5f7340')}, 1.0 - smoothstep(1.5 - fb, 1.5 + fb, b));
}
// un trait (un joint) de demi-largeur w ; d : la distance au trait le plus proche, pas : l'écart entre deux traits (en
// mètres). Net de près, adouci sur un pixel, sa proportion seule au loin. Entre les deux, la part du pixel qu'il couvre :
// un joint plus fin qu'un pixel n'est plus tracé plein, plus pâle à mesure qu'il s'amincit (avant, il gardait un pixel
// sombre qui tombait ou non sur le joint, et le pavage grouillait en roulant, 09/12/2026).
float cl_trait(float d, float w, float pas) {
  float fw = max(cl_fw, 1e-4);
  return mix(max(min(d + 0.5 * fw, w) - max(d - 0.5 * fw, -w), 0.0) / fw, min(2.0 * w / pas, 1.0), smoothstep(0.25 * pas, pas, fw));
}
// ce qui reste d'un motif de taille donnée : 1 de près, 0 quand il ne fait plus que deux ou trois pixels
float cl_motif(float pas) { return 1.0 - smoothstep(0.2 * pas, 0.7 * pas, cl_fw); }
${GLSL_EGLISE}
// Les vieux murs (tuffeau, moellons, enduit à la chaux) : au pied, l'humidité qui remonte (plus sombre et un peu verte, sa
// lisière irrégulière, juste au-dessus un liseré de salpêtre blanchâtre) ; tournés au nord (vers -z), un voile vert
// d'algues, en bas (01/01/2027 : il montait jusqu'au toit, à 35 % de sa force, et toute la façade nord sortait verdâtre ;
// il s'efface vers 2,8 m, moins sombre et moins jaune). hy : la hauteur au-dessus du sol (cl_hy).
vec3 cl_murVieux(vec3 col, vec2 uv, vec3 nW, float f, float g, float hy) {
  if (hy > 1.6 && nW.z > -0.15) return col;
  float lis = 0.3 + 0.36 * g + 0.14 * sin(uv.x * 2.3 + g * 6.0) + 0.06 * sin(uv.x * 7.1);
  float hu = 1.0 - smoothstep(lis - 0.16, lis + 0.03, hy);
  float sel = smoothstep(lis - 0.02, lis + 0.03, hy) * (1.0 - smoothstep(lis + 0.03, lis + 0.13, hy)) * smoothstep(0.45, 0.62, f);
  col = mix(col, col * vec3(0.7, 0.73, 0.66), hu * 0.85);
  col = mix(col, ${LIN('#ebe8de')}, sel * 0.25 * cl_motif(0.1));
  float nord = smoothstep(0.15, 0.8, -nW.z) * smoothstep(0.45, 0.7, g * 0.75 + f * 0.25) * (1.0 - 0.88 * smoothstep(0.4, 2.8, hy));
  return mix(col, col * vec3(0.86, 0.9, 0.78), nord * 0.65);
}
#ifdef CL_ROCHE
#endif
vec3 cl_detail(vec3 col, inout vec3 cl_bosse, inout float cl_brille) {
  vec2 cl_g = vec2(0.0);
  vec3 nW = normaleMonde(), an = abs(nW);
  bool sol = an.y > 0.7, mx = an.x > an.z;
  vec2 uv = sol ? vPosM.xz : (mx ? vPosM.zy : vPosM.xy);
  int m = int(vMat + 0.5);
  if (m == 0) cl_mou = 0.55 * (1.0 - smoothstep(0.04, 0.16, dot(col, vec3(0.3, 0.59, 0.11)))); // (sous les lampes des Caves : le verre, le fer)
  if (m >= 41 && m <= 43) { cl_brille = 0.6; return col; } // (le fil d'acier zingué des chariots : il brille, rien de plus)
  // (un chemin de gravier : son type porte la distance à son axe, lat, en mètres, interpolée d'un sommet à l'autre ; hbC :
  // un chemin des champs, une bande d'herbe au milieu ; CHEMIN, plus bas)
  float lat = 9.0, hbC = 0.0;
  if (vMat > ${CHEMIN.min.toFixed(1)} && vMat < 249.5) { hbC = step(${((CHEMIN.allee + CHEMIN.champs) / 2).toFixed(1)}, vMat); lat = (vMat - mix(${CHEMIN.allee.toFixed(1)}, ${CHEMIN.champs.toFixed(1)}, hbC)) / ${CHEMIN.k.toFixed(1)}; m = 5; }
#ifdef CL_CHAI
  return m >= 250 || m == 48 ? cl_chai(col, uv, m, sol, cl_brille) : col; // (l'intérieur du chai : ses matières, aucune autre)
#else
  float g = texture(tBruit, uv * 0.061 + 0.37).g;
  if ((m >= 21 && m <= 27) || (m >= 45 && m <= 47)) return cl_bureaux(col, uv, m, g); // (les bureaux de Solumatic ; la maison du domaine, 45 et 46)
  if (m >= 31 && m <= 39) return cl_eglise(col, uv, m, g, sol); // (l'église Saint-Vincent)
  float sillon = 0.0;
  if (m == 13) col = cl_champ(vPosM.xz, sillon);
  // de grandes taches au sol (cl_G : 15 à 35 m) : l'herbe, la chaussée, la terre, le gravier n'ont pas partout la même
  // teinte, de près comme de loin ; la départementale, ses bandes de roulement plus sombres et polies, son bord poussiéreux
  // (cl_route)
  if (m == 4) {
    float G = sol ? cl_G() : 0.5;
    // l'herbe d'hiver : un vert plus sourd ; ses nuances en grandes taches (vert sombre et humide, vert jauni), les mêmes de
    // près et de loin, et des plaques sèches, plus brunes
    float l = dot(col, vec3(0.3, 0.59, 0.11));
    col = mix(vec3(l), col, 0.84) * vec3(0.86, 0.93, 0.98);
    float w = g * 0.55 + G * 0.45;
    col *= mix(vec3(0.7, 0.85, 0.78), vec3(1.16, 1.06, 0.76), smoothstep(0.22, 0.78, w));
    col = mix(col, col * vec3(1.12, 0.97, 0.76), smoothstep(0.62, 0.8, w) * 0.5);
    // vue de loin, en rasant, l'herbe s'éclaircit et bleuit un peu (la pointe des brins, la rosée, le ciel)
    float cr = 1.0 - abs(dot(nW, normalize(cameraPosition - vPosM))), cr2 = cr * cr;
    col = mix(col, col * vec3(1.06, 1.1, 1.18) + vec3(0.012, 0.016, 0.024), cr2 * cr2 * 0.7);
  } else if (m == 3) {
    // la vieille chaussée, le béton : un gris un peu chaud (le calcaire des gravillons) ; la départementale, blanchie par le
    // soleil et les années, n'est plus noire (rt : 0 pour le béton du chai, plus clair)
    float l = dot(col, vec3(0.3, 0.59, 0.11));
    vec3 ro = sol ? cl_route() : vec3(0.0);
    col = vec3(0.058 + 0.86 * l) * vec3(1.05, 1.03, 0.98) * (sol ? 0.94 + 0.12 * cl_G() : 1.0) * (1.0 - 0.13 * ro.x) * (1.0 + 0.08 * ro.y);
  } else if (m == 20) {
    // l'enrobé neuf : plus noir que la vieille chaussée, mais pas d'encre
    float l = dot(col, vec3(0.3, 0.59, 0.11));
    col = vec3(0.035 + 0.95 * l) * vec3(1.02, 1.01, 1.0) * (sol ? 0.95 + 0.1 * cl_G() : 1.0);
  } else if ((m == 5 || m == 6) && sol) col *= 0.93 + 0.14 * cl_G();
  // fausse occlusion ambiante : le pied de tout ce qui est vertical s'assombrit près du sol
  float pied = sol ? 1.0 : mix(m == 1 ? 0.7 : 0.8, 1.0, smoothstep(0.0, m == 1 ? 1.6 : 1.1, cl_hy()));
  // Au loin, la version allégée (l'éclat moyen de chaque matière) ; de près, le détail ; entre les deux, sur le dernier
  // cinquième, l'une se fond dans l'autre (plus de ligne nette à la distance où l'on passe de l'une à l'autre).
  float dist = distance(vPosM, cameraPosition);
  vec3 loin = m >= 28 ? col * (0.96 + 0.06 * g) * pied : col * KLOIN[min(m, 20)] * (0.93 + 0.14 * g) * pied; // (Solumatic : 28 et 29, hors de la table)
  if (dist > uLoin) return loin;
  vec2 dUV = fwidth(uv);
  cl_fw = max(dUV.x, dUV.y);
  float f = texture(tBruit, uv * 0.73).r;
  // le relief simulé n'est calculé que de près (au-delà, il ne fait plus qu'un pixel : cl_motif l'efface) : 50 m au palier
  // moyen, 70 m au haut, pas du tout au palier faible
  bool rel = uFin > 0.5 && dist < 30.0 + 20.0 * uFin;
  float k = 0.95 + 0.1 * f;
  if (m == 1) {
    // Le tuffeau en pierre de taille : des assises de 34 cm, des blocs de 52 à 82 cm (leur longueur change d'une assise à
    // l'autre), des joints fins de mortier, en creux ; chaque bloc son ton (plus jaune, plus gris, un bloc changé plus blanc),
    // ses arêtes émoussées (un relief : le haut d'un bloc prend le soleil, le joint au-dessus reste dans l'ombre), un peu
    // bombé, pas tout à fait dans le plan du mur ; les petits trous de la pierre tendre ; en pied de mur, sur un bloc sur
    // trois, le tuffeau qui s'effrite en alvéoles ; par endroits, la patine grise que la pluie dessine en coulures.
    if (!sol) {
      float hr = 0.34, r = floor(uv.y / hr), L = 0.52 + 0.3 * h21(vec2(r, 5.0)), x = uv.x / L + h21(vec2(r, 2.0)) * 7.0;
      vec2 c = vec2(floor(x), r), fr = vec2(fract(x), fract(uv.y / hr));
      float dx = min(fr.x, 1.0 - fr.x) * L, dy = min(fr.y, 1.0 - fr.y) * hr, mo = cl_motif(hr), t = h21(c), mb = cl_motif(0.05);
      if (rel) cl_pente(vec2((fr.x < 0.5 ? 1.0 : -1.0) * cl_biseau(dx - 0.006, 0.016), (fr.y < 0.5 ? 1.0 : -1.0) * cl_biseau(dy - 0.006, 0.016)) * 0.2 * mb);
      if (rel) cl_pente(vec2(h21(c + 1.0) - 0.5, h21(c + 6.0) - 0.5) * 0.04 * mo);
      float trou = cl_fw < 0.028 ? smoothstep(0.93, 0.985, texture(tBruit, uv * 4.3).b) * cl_motif(0.04) : 0.0; // (de près seulement)
      float hy = cl_hy(), alv0 = step(0.66, h21(c + 13.0)) * (1.0 - smoothstep(0.6, 1.3, hy)) * cl_motif(0.12), alv = alv0 * smoothstep(0.5, 0.7, f);
      // (le grain de la pierre au soleil rasant ; les alvéoles, des creux)
      if (rel) cl_g += cl_gradH(f * (0.0025 - 0.01 * alv0), uv, 0.043) * mo;
      k *= (0.95 + mo * 0.1 * (t - 0.5)) * (1.0 - 0.14 * trou) * (1.0 - 0.22 * alv);
      k = mix(k, 0.8, max(cl_trait(dx, 0.006, L), cl_trait(dy, 0.006, hr)));
      col *= mix(vec3(1.0), t > 0.7 ? vec3(1.04, 1.01, 0.92) : t < 0.08 ? vec3(1.05, 1.05, 1.04) : vec3(0.97, 0.98, 1.0), mo * 0.8);
      float coule = smoothstep(0.55, 0.78, texture(tBruit, vec2(uv.x * 0.8, uv.y * 0.045) + 0.13).r) * smoothstep(0.3, 0.7, g);
      col *= 1.0 - coule * vec3(0.14, 0.13, 0.1);
      col = cl_murVieux(col, uv, nW, f, g, hy);
    }
    k *= 0.9 + 0.14 * g;
  } else if (m == 2) {
    // L'ardoise d'Angers : 22 cm de large, un pureau de 12 cm (9 cm de haut sur un toit à 45 degrés), à joints croisés ;
    // l'épaisseur du bord de chaque ardoise fait une ligne d'ombre, les joints montants sont fins ; chacune son ton, de
    // bleu-gris à gris violacé, et un peu de biais (elle accroche ou non le soleil et le ciel : le toit miroite) ; des
    // lichens gris et jaunes par plaques. Les colonnes suivent l'horizontale du pan, quel qu'il soit (de biais, sur une tour) :
    // avant, les joints montants penchaient sur les pans tournés vers z.
    float ah = floor(atan(-nW.x, nW.z + 1e-6) / 0.0349066 + 0.5) * 0.0349066; // (arrondi à 2 degrés : la normale calculée d'un pixel à l'autre a son bruit, qui faisait sauter les colonnes loin de l'origine)
    vec2 th = vec2(cos(ah), sin(ah));
    float uu = dot(vPosM.xz, th);
    float hr = 0.09, w = 0.22, r = floor(vPosM.y / hr), x = uu / w + r * 0.5;
    vec2 c = vec2(floor(x), r);
    float fy = fract(vPosM.y / hr), dy = min(fy, 1.0 - fy) * hr, dx = min(fract(x), 1.0 - fract(x)) * w;
    float mo = cl_motif(hr), t = h21(c);
    k = (0.88 + mo * 0.2 * (t - 0.5) + 0.06 * f) * (1.0 - 0.3 * cl_trait(dy, 0.007, hr)) * (1.0 - 0.14 * cl_trait(dx, 0.003, w));
    col *= mix(vec3(1.0), t > 0.75 ? vec3(0.96, 0.97, 1.07) : t < 0.15 ? vec3(1.03, 1.03, 0.97) : vec3(1.0), mo);
    if (rel) cl_pente(vec2(h21(c + 3.0) - 0.5, h21(c + 7.0) - 0.62) * 0.18 * mo);
    vec2 ul = vec2(uu, vPosM.y);
    float li = smoothstep(0.6, 0.8, texture(tBruit, ul * 0.53 + 0.21).a * 0.55 + g * 0.45);
    float lj = smoothstep(0.62, 0.8, f) * li;
    col = mix(col, ${LIN('#a3a28e')}, li * 0.32 * (0.6 + 0.4 * f));
    col = mix(col, ${LIN('#c29d4a')}, lj * 0.38 * cl_motif(0.05));
    cl_brille = ((0.3 + 0.3 * h21(c + 9.0)) * mo + 0.3 * (1.0 - mo)) * (1.0 - 0.7 * li);
    k *= 0.9 + 0.16 * g;
  } else if (m == 3) {
    // La vieille chaussée : ses gravillons (de près, des éclats de calcaire clair et des points de bitume), des taches
    // d'usure, des reprises rectangulaires (une tranchée rebouchée, l'enrobé plus noir, son joint de bitume), le faïençage
    // là où elle est la plus usée, des fissures pontées au bitume (noires, un peu brillantes) ; sur la départementale, les
    // bandes de roulement polies (les gravillons ressortent moins, un peu de brillant) et l'huile au milieu de chaque file ;
    // des flaques après la pluie, au bord surtout. Le béton du chai (rt à 0) : ni reprises, ni fissures, ni flaques.
    // (la teinte d'avant la remise au gris, retrouvée d'après celle d'après : rt, le béton du chai ou non)
    vec3 ro = sol ? cl_route() : vec3(0.0, 0.0, 9.0);
    float G = cl_G(), roule = ro.x, rive = ro.y, zr = ro.z;
    float rt = 1.0 - smoothstep(0.22, 0.25, (col.g / (1.03 * (sol ? 0.94 + 0.12 * G : 1.0) * (1.0 - 0.13 * roule) * (1.0 + 0.08 * rive)) - 0.058) / 0.86);
    float s = texture(tBruit, uv * 2.9).b, mo = cl_motif(0.06);
    k = (0.84 + 0.28 * mix(0.333, s * s, mo) * (1.0 - 0.45 * roule) + 0.08 * f) * (0.9 + 0.2 * g);
    k *= 1.0 + cl_motif(0.025) * (0.14 * smoothstep(0.9, 0.98, s) - 0.12 * (1.0 - smoothstep(0.02, 0.1, s)));
    k *= mix(1.0, 0.92, smoothstep(0.63, 0.7, texture(tBruit, uv * 0.11).a));
    vec2 pr = uv / vec2(3.3, 1.9), cr = floor(pr), er = min(fract(pr), 1.0 - fract(pr)) * vec2(3.3, 1.9);
    float rep = step(0.9, h21(cr + 17.0)) * cl_motif(0.6) * rt;
    k *= 1.0 - rep * (0.09 + 0.2 * cl_trait(min(er.x, er.y), 0.02, 1.9));
    float nv = texture(tBruit, uv * 0.08 + 0.4).r - 0.5, fis = 1.0 - smoothstep(0.0, 0.004 + fwidth(nv), abs(nv));
    k *= 1.0 - 0.18 * fis * cl_motif(0.4) * smoothstep(0.66, 0.8, g) * rt;
    float nb = texture(tBruit, uv * vec2(0.031, 0.043) + 0.55).r - 0.5, pont = (1.0 - smoothstep(0.005, 0.01 + fwidth(nb), abs(nb))) * smoothstep(0.4, 0.65, G) * rt * cl_motif(0.1);
    k *= 1.0 - 0.4 * pont;
    float hn = texture(tBruit, vec2(vPosM.x * 0.045, zr * 0.9) + 0.3).r, fa = texture(tBruit, uv * vec2(0.11, 0.25) + 0.83).a;
    float hu = zr < 3.6 && sol ? (1.0 - smoothstep(0.12, 0.42, abs(zr - 1.75))) * (0.55 + 0.45 * smoothstep(0.35, 0.7, hn)) * cl_motif(0.3) : 0.0;
    k *= 1.0 - 0.1 * hu;
    // (des flaques, après la pluie : petites et rares, dans le creux au bord de la départementale, plus rares sur la vieille
    // chaussée du bourg ; de l'eau grise où l'on devine le ciel pâle, le bord humide plus sombre)
    float fh = fa * 0.82 + 0.18 * G + (zr < 3.6 ? 0.2 * smoothstep(2.6, 3.3, zr) - 0.12 : 0.0);
    float fl = sol ? rt * smoothstep(0.785, 0.795, fh) : 0.0;
    if (rel) cl_g += cl_gradH(f * 0.004, uv, 0.043) * (1.0 - fl);
    k *= 1.0 - 0.25 * (sol ? rt * smoothstep(0.75, 0.785, fh) : 0.0); // (le bord mouillé)
    col = mix(col, col * vec3(1.02, 1.0, 0.96), fl);
    k = mix(k, 0.95, fl);
    cl_brille = max((0.12 * roule + 0.25 * pont) * rt, fl * 0.4);
  } else if (m == 20) {
    // l'enrobé : ses gravillons, quelques éclats clairs, des taches d'huile çà et là
    float s = texture(tBruit, uv * 2.9).b;
    k = (0.86 + 0.22 * mix(0.333, s * s, cl_motif(0.06)) + 0.06 * f) * (0.96 + 0.06 * g);
    k *= 1.0 + cl_motif(0.025) * (0.12 * smoothstep(0.9, 0.98, s) - 0.1 * (1.0 - smoothstep(0.02, 0.1, s)));
    k *= 1.0 - 0.12 * smoothstep(0.7, 0.8, texture(tBruit, uv * 0.19 + 0.66).a);
  } else if (m == 4) {
    // l'herbe : le grain des brins de près ; des touffes (un relief de quelques centimètres : au soleil bas, un côté clair,
    // l'autre sombre) ; des touffes sèches, paille, çà et là (l'hiver) ; des taupinières (la terre retournée, en dôme : une
    // case de 7 m sur huit environ en a une)
    float s = texture(tBruit, uv * 1.7).b, tf = texture(tBruit, uv * 0.37 + 0.13).r;
    k = 0.8 + 0.32 * mix(0.25, s * f, cl_motif(0.12)) + 0.06;
    k *= 0.9 + 0.2 * mix(0.5, tf, cl_motif(0.1));
    col = mix(col, col * vec3(1.16, 1.0, 0.66), smoothstep(0.66, 0.82, texture(tBruit, uv * 0.13 + 0.2).g) * 0.45);
    if (rel) cl_g += cl_gradH(tf * 0.025, uv, 0.06) * cl_motif(0.1); // (des bosses de 8 cm, et de 4 cm pour un tiers)
    if (sol) {
      vec2 tc = floor(uv / 7.0), tp = (tc + 0.2 + 0.6 * vec2(h21(tc + 31.0), h21(tc + 37.0))) * 7.0;
      float tr = 0.17 + 0.08 * h21(tc + 41.0), td = distance(uv, tp) / tr;
      if (td < 1.0 && h21(tc + 43.0) < 0.12) {
        float mt = cl_motif(0.25);
        col = mix(col, ${LIN('#5a4331')}, smoothstep(0.0, 0.3, 1.0 - td * td) * mt);
        k = mix(k, 0.85 + 0.25 * f, mt);
        if (rel) cl_pente((uv - tp) / (tr * tr) * -0.2 * mt);
      }
    }
  } else if (m == 5) {
    // cailloux (tCailloux : 0,9 m de côté) : chaque galet sa teinte et son relief (sa vraie normale : il prend le soleil d'un
    // côté, et plus rien à l'ombre ; au palier faible et au loin, l'ancien relief dessiné), le sable entre eux, plus sombre,
    // grenu ; par dessus, les grandes taches du sol.
    // Les chemins (lat < 8 : l'allée du domaine, les chemins des vignes derrière le domaine, celui des Grands Champs, dans
    // leur sens, quel qu'il soit : il est perpendiculaire à la pente de lat, prise d'un pixel à l'autre) : les deux traces des
    // roues, le gravier tassé, plus sombre et plus fin (ses galets s'effacent) ; au milieu d'un chemin des champs, une bande
    // d'herbe.
    float tr = 0.0, dx = abs(lat);
    if (sol && lat < 8.0) {
      vec2 px = dFdx(vPosM.xz), py = dFdy(vPosM.xz);
      float lx = dFdx(lat), ly = dFdy(lat), de = px.x * py.y - px.y * py.x;
      vec2 gl = vec2(lx * py.y - ly * px.y, ly * px.x - lx * py.x) / (abs(de) > 1e-12 ? de : 1e-12);
      vec2 sens = dot(gl, gl) > 1e-6 ? normalize(vec2(-gl.y, gl.x)) : vec2(0.0, 1.0);
      tr = (1.0 - smoothstep(0.18, 0.42, abs(dx - 0.78))) * (0.75 + 0.25 * texture(tBruit, vec2(lat * 0.9, dot(vPosM.xz, sens) * 0.2)).r);
    }
    vec4 c = texture(tCailloux, uv / 0.9);
    // (29/12/2026 : une seconde lecture, tournée, mêlée par taches : le carreau de 0,9 m ne se lit plus en trame)
    if (uFin > 0.5) { vec2 u2 = mat2(0.8, 0.6, -0.6, 0.8) * uv / 1.07 + 0.37; vec4 c2 = texture(tCailloux, u2); c2.ba = mat2(0.8, -0.6, 0.6, 0.8) * (c2.ba * 2.0 - 1.0) * 0.5 + 0.5; c = mix(c, c2, smoothstep(0.44, 0.56, texture(tBruit, uv * 0.31).g)); } // (01/01/2027 : .g, les grandes taches ; .b, le mouchetis, mêlait les deux lectures d'un galet à l'autre et faisait scintiller tout le gravier : banc scintille, 2,01 -> 2,11)
    vec2 pc = c.ba * 2.0 - 1.0;
    // (des galets d'un pixel ou moins : le relief dessiné et le seuil des galets fondus dans la moyenne de la texture ; la
    // texture, même filtrée, laissait au loin un semis de points qui clignotaient en roulant : le filtrage anisotrope
    // plafonne quand on regarde le sol en rasant, 09/12/2026 ; la teinte de chaque galet reste)
    float mc = 1.0 - smoothstep(0.03, 0.08, cl_fw);
    float relief = dot(pc, SOLEIL_XZ) * (1.0 - 0.55 * tr) * mc, galet = mix(0.612, smoothstep(0.0, 0.25, c.r), mc) * (1.0 - 0.5 * tr);
    k = mix(0.74 + 0.16 * f, 0.8 + 0.3 * c.r, galet) * (0.78 + 0.44 * c.g) * (0.92 + 0.12 * g);
    col *= mix(vec3(0.94, 0.97, 1.04), vec3(1.07, 1.0, 0.88), c.g);
    // (la normale de chaque galet, de près ; quand un galet ne fait plus que quelques pixels, l'ancien relief dessiné : la
    // normale lue dans la texture, même filtrée, fait clignoter le soleil rasant d'un pixel à l'autre)
    float mg = rel ? 1.0 - smoothstep(0.012, 0.035, cl_fw) : 0.0;
    if (rel) cl_pente(-pc * 0.55 * (1.0 - 0.6 * tr) * mg);
    k *= 1.0 + mix(0.45, 0.12, mg) * relief;
    k *= 1.0 - 0.13 * tr;
    col *= 1.0 - 0.06 * tr;
    float hb = hbC * (1.0 - smoothstep(0.22, 0.4 + 0.15 * f, dx));
    col = mix(col, ${LIN('#6f8040')} * (0.85 + 0.3 * texture(tBruit, uv * 1.7).b), hb * 0.85);
    // les sables de la Loire (29/12/2026) : ni galets ni carreaux ; les rides que laisse le courant, le sable mouillé, sombre et
    // lisse, au bord de l'eau, des traînées de graviers et de limon
    if (vPosM.z > 232.0 && vPosM.y < 0.9) {
      float n1 = texture(tBruit, uv * 0.043).g, n2 = texture(tBruit, uv * vec2(0.21, 0.5)).r, mo = cl_motif(0.35), ph = uv.x * 11.0 + 26.0 * n1 + 9.0 * n2 + 2.2 * sin(uv.y * 0.7 + 7.0 * n1), ri = mo * smoothstep(0.45, 0.62, texture(tBruit, uv * 0.09 + 0.7).a);
      float hu = 1.0 - smoothstep(-0.98, -0.72 + 0.16 * n1, vPosM.y);
      k = 0.93 + 0.14 * n2 + 0.07 * f + 0.035 * sin(ph) * ri - 0.16 * smoothstep(0.55, 0.72, texture(tBruit, uv * vec2(0.03, 0.13) + 0.4).b);
      if (rel) { cl_g = vec2(0.0); cl_pente(vec2(0.13 * cos(ph) * ri, 0.04)); }
      col = mix(col, col * vec3(0.52, 0.5, 0.47), hu); cl_brille = 0.45 * hu;
    }
  } else if (m == 6) {
    // la terre des vignes en décembre : des mottes (un relief), des sillons dans le sens des rangs (axe z), les petites
    // pierres blanches du tuffeau qui affleurent, de l'herbe par endroits ; çà et là, dans un creux, une petite flaque
    // d'eau boueuse (brun-gris, où l'on devine le ciel pâle), son bord humide plus sombre
    float mo = cl_motif(0.7), mt = texture(tBruit, uv * 0.9 + 0.27).a, ph = vPosM.x * 9.0 + f * 4.0;
    k = 0.8 + 0.24 * texture(tBruit, uv * 2.3).b + 0.06 * sin(ph) * mo;
    k *= 0.88 + 0.24 * mix(0.5, mt, cl_motif(0.12));
    k = mix(k, 1.22, smoothstep(0.4, 0.7, texture(tCailloux, uv / 1.7 + 0.3).r) * 0.4 * cl_motif(0.08));
    col = mix(col, col * vec3(0.92, 1.12, 0.78), smoothstep(0.5, 0.75, g) * 0.8);
    float fa = texture(tBruit, uv * vec2(0.34, 0.14) + 0.52).a * 0.68 + 0.32 * cl_G(), fl = sol ? smoothstep(0.805, 0.815, fa) : 0.0;
    if (rel) { cl_g += cl_gradH(mt * 0.035, uv, 0.069) * cl_motif(0.12) * (1.0 - fl); cl_pente(vec2(0.25 * cos(ph) * mo * (1.0 - fl), 0.0)); }
    k *= 1.0 - 0.28 * (sol ? smoothstep(0.77, 0.805, fa) : 0.0);
    col = mix(col, ${LIN('#6f675b')}, fl);
    k = mix(k, 0.8 + 0.08 * f, fl);
    cl_brille = fl * 0.4;
  } else if (m == 7) {
    // planches de 17 cm : le fil, une teinte par planche, le joint en creux (un relief), les planches un peu bombées
    float id = floor(uv.x / 0.17), fx = fract(uv.x / 0.17), dj = min(fx, 1.0 - fx) * 0.17;
    k = 0.84 + 0.07 * sin((uv.y + f * 0.4) * 32.0 + h21(vec2(id, 1.0)) * 6.0) * cl_motif(0.2) + 0.12 * mix(0.5, h21(vec2(id, 3.0)), cl_motif(0.17));
    k *= 1.0 - 0.28 * cl_trait(dj, 0.006, 0.17);
    // (29/12/2026 : le bois foncé des fûts, ciré ; le bois peint, porte, volet, une laque satinée ; le bois brut reste mat)
    float lb = dot(col, vec3(0.3, 0.59, 0.11)); cl_mou = 0.6 * (1.0 - smoothstep(0.05, 0.2, lb));
    if (col.g > col.r * 0.95 || col.b > col.r || col.g < col.r * 0.2) { cl_brille = 0.3; k = mix(k, 0.97, 0.45); }
    if (rel) cl_pente(vec2((fx < 0.5 ? 1.0 : -1.0) * cl_biseau(dj - 0.006, 0.03) * 0.22 * cl_motif(0.05), 0.0));
  } else if (m == 40) {
    // l'écorce des troncs : des sillons verticaux irréguliers (un relief : le soleil rasant en fait ressortir les côtes), plus
    // sombres au fond ; des plaques de lichen vert-gris du côté nord (vers -z) ; de la mousse au pied
    // (le bouleau, blanc : ses lenticelles, des traits sombres horizontaux ; le platane, clair : des plaques qui s'écaillent)
    float lc = dot(col, vec3(0.3, 0.59, 0.11)), mo = cl_motif(0.19);
    if (lc > 0.45) k = (0.93 + 0.07 * f) * (1.0 - 0.6 * smoothstep(0.78, 0.9, texture(tBruit, vec2(uv.x * 0.8, uv.y * 6.0) + 0.3).r) * cl_motif(0.05));
    else if (lc > 0.25) { float pl = texture(tBruit, uv * 0.8 + 0.4).a; col *= mix(vec3(1.0), pl > 0.6 ? vec3(1.12, 1.1, 1.03) : pl < 0.42 ? vec3(0.86, 0.9, 0.8) : vec3(1.0), cl_motif(0.3)); k = 0.92 + 0.12 * f; }
    else {
      float w = texture(tBruit, vec2(uv.x * 1.3, uv.y * 0.19) + 0.17).r, ph = uv.x * 33.0 + w * 9.0;
      k = (0.74 + 0.36 * mix(0.5, 0.5 + 0.5 * sin(ph), mo) + 0.1 * f) * (0.94 + 0.12 * texture(tBruit, vec2(uv.x * 2.1, uv.y * 0.6)).g);
      if (rel) cl_pente(vec2(0.3 * cos(ph) * mo, 0.0));
    }
    float li = smoothstep(0.05, 0.8, -nW.z) * smoothstep(0.42, 0.68, texture(tBruit, uv * 0.9 + 0.5).a);
    col = mix(col, ${LIN('#808b62')}, li * 0.55);
    col = mix(col, ${LIN('#55692f')}, (1.0 - smoothstep(0.0, 0.7, cl_hy())) * 0.45 * smoothstep(0.3, 0.6, g));
  } else if (m == 8) {
    float s = texture(tBruit, uv * 1.9).b;
    k = 0.7 + 0.42 * mix(0.5, s, cl_motif(0.5)) * (0.65 + 0.35 * f) + 0.08 * g;
  } else if (m == 10) {
    // pavés de 30 cm, rangs décalés : chacun son ton (quelques-uns plus roux, d'autres plus gris), un peu de biais, son arête
    // émoussée (un relief : la lumière rasante les fait ressortir un par un), le joint de sable, de terre et de mousse ; le
    // dessus poli par les pas, un peu brillant
    vec2 p = uv / 0.3, c0 = floor(p), q = p + vec2(mod(c0.y, 2.0) * 0.5, 0.0), c = floor(q), fr = fract(q), ed = min(fr, 1.0 - fr) * 0.3;
    float mo = cl_motif(0.3), t = h21(c), mb = cl_motif(0.05);
    k = (0.86 + 0.16 * mix(0.5, t, mo)) * (0.94 + 0.1 * f);
    col *= mix(vec3(1.0), t > 0.86 ? vec3(1.06, 0.98, 0.9) : t < 0.1 ? vec3(0.95, 0.97, 1.01) : vec3(1.0), mo);
    if (rel) cl_pente(vec2((fr.x < 0.5 ? 1.0 : -1.0) * cl_biseau(ed.x - 0.012, 0.035), (fr.y < 0.5 ? 1.0 : -1.0) * cl_biseau(ed.y - 0.012, 0.035)) * 0.3 * mb);
    if (rel) cl_pente(vec2(h21(c + 2.0) - 0.5, h21(c + 4.0) - 0.5) * 0.07 * mo);
    float j = max(cl_trait(ed.x, 0.012, 0.3), cl_trait(ed.y, 0.012, 0.3));
    k *= 1.0 - 0.07 * (1.0 - smoothstep(0.01, 0.04, min(ed.x, ed.y))) * cl_motif(0.08);
    k *= 1.0 - 0.3 * j;
    col = mix(col, col * vec3(0.78, 0.88, 0.68), j * smoothstep(0.35, 0.7, g) * 0.7);
    cl_brille = 0.1 * (1.0 - j) * mo * (sol ? 1.0 : 0.0);
  } else if (m == 11) {
    vec2 t = vec2(uTemps * 0.05, uTemps * 0.03);
    k = 0.7 + 0.2 * texture(tBruit, vPosM.xz * 0.3 + t).g + 0.1 * texture(tBruit, vPosM.xz * 0.5 - t.yx).g;
  } else if (m == 12) {
    k = mix(0.7, 1.0, smoothstep(0.25, 0.6, texture(tBruit, uv * 1.3).r));
  } else if (m == 13) {
    k = (0.92 + 0.12 * g + 0.05 * f) * (1.0 - sillon);
  } else if (m == 16) {
    // peinture lisse, sans grain ; la saleté de la route sur le bas de caisse (d'après la hauteur : elle suit la voiture)
    k = 0.98 + 0.04 * g;
    col = mix(col, col * vec3(0.62, 0.56, 0.48) + vec3(0.04, 0.034, 0.024), (1.0 - smoothstep(0.14, 0.62, vPosM.y)) * 0.72);
    cl_brille = 0.72; // (le vernis : l'éclat du soleil ; son ciel, GLSL_EMISSIF)
#ifdef CL_ROCHE
  // (une branche pour la seule matière des Caves, MAT_ROCHE : dans tous les programmes du jeu, elle allongeait le démarrage)
  } else if (m == ${T.roche}) {
    // la roche des Caves du domaine (souterrain.js) : le tuffeau taillé au pic, par volées obliques, d'un banc à l'autre ;
    // au pied, l'humidité et son liseré de salpêtre ; des coulures sous la voûte. Le sol : la poussière tassée, humide par
    // plaques. Chaque motif se fond dans sa moyenne quand il devient plus fin que deux pixels (cl_motif)
    // (28/12/2026, Teddy : « tu vas améliorer beaucoup aussi les textures » ; mêmes principes que dehors : une matière qui a
    // une histoire, du relief qui prend la lumière rasante des lampes, ce qui est humide brille, rien qui grouille au loin)
    float hy = vPosM.y - 4.44, gz = texture(tBruit, uv * 0.017 + 0.11).a;
    if (sol && nW.y > 0.0) {
      // la terre battue des caves : la craie tassée, luisante là où l'on passe ; des graviers enfoncés et des éclats de
      // tuffeau ; des fissures de séchage ; des flaques sombres et lisses ; les passages des pneus dans la galerie et la rue
      float hum = smoothstep(0.5, 0.72, gz * 0.6 + g * 0.45), fl = smoothstep(0.7, 0.735, gz * 0.6 + g * 0.45 + 0.03 * (f - 0.5)), se = 1.0 - hum;
      float cr = texture(tBruit, uv * 0.21 + 0.3).r, n1 = texture(tBruit, uv * 1.9 + 0.17).b, n2 = texture(tBruit, uv * 0.083 + 0.6).g;
      k = (0.8 + 0.2 * g + 0.26 * (cr - 0.5) + 0.12 * (f - 0.5) + 0.1 * (n1 - 0.5) * cl_motif(0.06)) * mix(1.0, 0.7, hum) * (0.9 + 0.2 * n2);
      vec2 pe = vec2(0.0);
      for (int e = 0; e < 2; e ++) {
        // (deux tailles : des éclats de 5 à 11 cm, rares ; des graviers de 1 à 2 cm)
        float pa = e == 0 ? 0.34 : 0.055; vec2 q = uv / pa + (e == 0 ? 0.0 : 17.3), ci = floor(q); float t = h21(ci + 5.0), ra = (e == 0 ? 0.16 : 0.3) * (0.5 + 0.7 * h21(ci + 9.0));
        vec2 d = fract(q) - 0.5 - 0.3 * (vec2(h21(ci + 2.0), h21(ci + 3.0)) - 0.5); d.x *= 0.7 + 0.6 * h21(ci + 4.0); float r = length(d) + 0.05 * sin(atan(d.y, d.x + 1e-5) * 3.0 + t * 40.0);
        float on = step(e == 0 ? 0.74 : 0.62, t) * cl_motif(pa * 0.35) * (1.0 - fl), av = max(cl_fw / pa, 0.02), c = on * (1.0 - smoothstep(ra - av, ra + av, r)), om = on * (1.0 - smoothstep(ra, ra + 0.09, r)) * (1.0 - c);
        k *= (1.0 - 0.26 * om) * mix(1.0, 0.92 + 0.34 * h21(ci + 7.0), c); col = mix(col, vec3(0.8, 0.76, 0.68), c * 0.35 * step(0.86, t)); pe += c * d / ra * 0.55;
      }
      float cb = texture(tBruit, uv * 0.42 + 0.7).r - 0.5, fi = (1.0 - smoothstep(0.006, 0.012 + fwidth(cb), abs(cb))) * smoothstep(0.55, 0.7, n2 * 0.5 + g * 0.5) * se * cl_motif(0.05); k *= 1.0 - 0.26 * fi;
      // (les pneus : deux bandes tassées, leurs chevrons dans la poussière)
      float xr = vPosM.x - 3.0, lg = step(420.0, vPosM.z) * step(vPosM.z, 465.0) + step(vPosM.z, 387.0) * step(355.0, vPosM.z), bd = abs(abs(xr + 0.12 * sin(vPosM.z * 0.31)) - 0.95), pn = lg * step(abs(xr), 3.2) * (1.0 - smoothstep(0.17, 0.27, bd)) * (0.5 + 0.7 * cr);
      float chv = fract((vPosM.z + bd * 0.9 * sign(xr)) / 0.17), ch = smoothstep(0.0, 0.12, chv) * (1.0 - smoothstep(0.42, 0.54, chv)); k *= 1.0 - pn * mix(0.13, 0.24 * ch, cl_motif(0.09)); if (rel) pe.y += pn * cl_motif(0.09) * 0.3 * (chv < 0.12 ? 1.0 : chv > 0.42 && chv < 0.54 ? -1.0 : 0.0);
      col = mix(col, col * vec3(0.93, 0.87, 0.8), smoothstep(0.42, 0.62, cr)); col = mix(col, vec3(0.86, 0.8, 0.7), 0.42 * smoothstep(0.55, 0.75, g * 0.6 + gz * 0.5) * se * (1.0 - pn)); col = mix(col, col * vec3(0.66, 0.64, 0.6), fl);
      cl_mou = max(0.16 * hum, 0.85 * fl); cl_mou = max(cl_mou, 0.12 * smoothstep(0.5, 0.7, n2) * se);
      if (rel) { cl_pente(pe * (1.0 - fl)); cl_g += cl_gradH((f * 0.014 + n1 * 0.004) * (1.0 - fl), uv, 0.043) * cl_motif(0.06); }
    } else {
      // le tuffeau de la carrière : des bancs de 92 cm, dans chacun des fronts d'un à deux mètres, chacun dans son plan ; la
      // saignée qui les sépare, creusée et sombre ; les coups de pic en éventail, ébréchés ; les lits de silex gris qui
      // courent dans la craie ; des veines de rouille ; ce qui s'est écaillé, plus clair ; au pied, l'eau, l'algue et le
      // salpêtre ; sous la voûte, la suie des chandelles et les coulures
      float lo = 0.05 * sin(uv.x * 0.9 + gz * 9.0) + 0.05 * (g - 0.5), lb = (uv.y + lo) / 0.92, rb = floor(lb), fy = fract(lb);
      float L = 1.15 + 0.85 * h21(vec2(rb, 8.0)), xb = uv.x / L + h21(vec2(rb, 3.0)) * 4.0, yb = uv.y / 1.55; vec2 cp = vec2(floor(xb), sol ? floor(yb) : rb), fr = vec2(fract(xb), sol ? fract(yb) : fy), ec = min(fr, 1.0 - fr) * vec2(L, sol ? 1.55 : 0.92) + 0.022 * (f - 0.5);
      float t = h21(cp), mb = cl_motif(0.9), a = (h21(cp + 11.0) > 0.5 ? 1.0 : -1.0) * (0.55 + 0.4 * h21(cp + 3.0)) + 0.35 * (fr.x - 0.5); vec2 dd = vec2(cos(a), sin(a)), nn = vec2(-dd.y, dd.x);
      float esp = 0.095 + 0.05 * h21(cp + 6.0), vv = dot(uv, nn) / esp + 0.5 * (g - 0.5) + 0.22 * (f - 0.5), pf = max(length(vec2(dFdx(vv), dFdy(vv))), cl_fw / esp), rv = floor(vv), fv = fract(vv), uu = dot(uv, dd) / 0.52 + h21(vec2(rv, cp.x)) * 5.0, fu = fract(uu);
      float ecl = smoothstep(0.6, 0.72, texture(tBruit, uv * 0.13 + 0.47).r * 0.7 + f * 0.3), mo = (1.0 - smoothstep(0.15, 0.5, pf)) * (1.0 - ecl), on = step(0.16, h21(vec2(floor(uu), rv) + cp)) * smoothstep(0.0, 0.1, fu) * smoothstep(1.0, 0.72, fu) * (0.55 + 0.75 * h21(vec2(rv, floor(uu)) + 2.0));
      float n1 = texture(tBruit, uv * 1.7 + 0.31).b, sa = max(cl_trait(ec.x, 0.014, L), cl_trait(ec.y, 0.017, 0.92)) * (0.45 + 0.55 * smoothstep(0.3, 0.55, h21(cp + 21.0) * 0.5 + g * 0.5));
      k = (0.88 + 0.16 * g + 0.1 * (f - 0.5) + 0.07 * (n1 - 0.5) * cl_motif(0.06)) * (1.0 + mb * 0.17 * (t - 0.5)) * mix(1.0, 0.8 + 0.27 * mix(smoothstep(0.0, 0.7, fv), 0.65, smoothstep(0.06, 0.3, pf)), min(on, 1.0) * mo * 0.85);
      col *= mix(vec3(1.0), t > 0.72 ? vec3(1.05, 1.0, 0.88) : t < 0.2 ? vec3(0.95, 0.98, 1.02) : vec3(1.0), mb);
      k *= 1.0 + 0.09 * ecl; k *= 1.0 - 0.42 * sa;
      if (rel) {
        // (l'entaille, 16 % de la volée : la part du pixel qu'elle couvre ; en tout ou rien, elle semait un pointillé à quelques mètres)
        float he = max(0.7 * pf, 0.015), en = clamp((max(min(fv + he, 0.16) - max(fv - he, 0.0), 0.0) + max(fv + he - 1.0, 0.0)) / (2.0 * he), 0.0, 1.0);
        cl_pente(nn * on * mix(0.3, -1.15, en) * mo);
        cl_pente((vec2(h21(cp + 1.0), h21(cp + 6.0)) - 0.5) * 0.22 * mb);
        cl_pente(vec2((fr.x < 0.5 ? 1.0 : -1.0) * cl_biseau(ec.x - 0.012, 0.05), (fr.y < 0.5 ? 1.0 : -1.0) * cl_biseau(ec.y - 0.014, 0.055)) * 0.34);
        cl_g += cl_gradH(f * (0.009 + 0.012 * ecl) + n1 * 0.004, uv, 0.043) * cl_motif(0.06);
      }
      // (les silex : un lit sur trois bancs, au bas du banc ; ronds, gris-bleu, leur gangue blanche, ils luisent un peu)
      if (!sol) {
        float li = step(0.6, h21(vec2(rb, 14.0))), xs = uv.x / 0.27 + rb * 3.7, cs = floor(xs), ts = h21(vec2(cs, rb + 30.0)); vec2 ds = vec2((fract(xs) - 0.5 - 0.3 * (ts - 0.5)) * 0.27, (fy - 0.14 - 0.3 * h21(vec2(cs, rb + 31.0))) * 0.92); ds.y *= 1.5;
        float rs = 0.024 + 0.075 * h21(vec2(cs, rb + 32.0)), r = length(ds) + 0.012 * (f - 0.5) + 0.006 * sin(atan(ds.y, ds.x + 1e-5) * 3.0 + ts * 30.0), aa = max(cl_fw, 0.002), s0 = li * step(0.7, ts) * cl_motif(0.09), gan = s0 * (1.0 - smoothstep(rs - aa, rs + aa, r)), sx = s0 * (1.0 - smoothstep(rs * 0.72 - aa, rs * 0.72 + aa, r));
        col = mix(col, vec3(0.88, 0.86, 0.8), gan * 0.75); col = mix(col, mix(vec3(0.13, 0.14, 0.16), vec3(0.3, 0.27, 0.24), n1), sx); if (rel) cl_pente(gan * ds / rs * 0.9); cl_mou = 0.45 * sx;
      }
      // (les veines de rouille : l'eau a suivi une fissure)
      float ve = texture(tBruit, uv * vec2(0.11, 0.17) + 0.83).r - 0.5, vr = (1.0 - smoothstep(0.004, 0.02 + fwidth(ve), abs(ve))) * smoothstep(0.52, 0.68, texture(tBruit, uv * 0.045 + 0.2).g); col = mix(col, col * vec3(0.93, 0.68, 0.42), 0.62 * vr * cl_motif(0.3));
      float lis = 0.42 + 0.5 * g + 0.12 * sin(uv.x * 1.7 + g * 5.0), hu = 1.0 - smoothstep(lis - 0.2, lis + 0.03, hy);
      col = mix(col, col * vec3(0.64, 0.67, 0.58), hu * 0.85); col = mix(col, col * vec3(0.72, 0.84, 0.56), smoothstep(0.5, 0.7, f * 0.5 + g * 0.5) * hu * 0.6);
      float sel = smoothstep(lis - 0.02, lis + 0.05, hy) * (1.0 - smoothstep(lis + 0.05, lis + 0.4, hy)) * smoothstep(0.42, 0.6, f * 0.6 + n1 * 0.4) * cl_motif(0.1); col = mix(col, vec3(0.9, 0.88, 0.83), sel * 0.7); if (rel) cl_g += cl_gradH(sel * n1 * 0.02, uv, 0.043);
      float cou = smoothstep(0.6, 0.8, texture(tBruit, vec2(uv.x * 0.6, uv.y * 0.035) + 0.21).r) * smoothstep(0.4, 0.66, g); if (!sol) { k *= 1.0 - 0.24 * cou; cl_mou = max(cl_mou, 0.3 * cou * smoothstep(0.45, 0.6, gz)); }
      col *= 1.0 - vec3(0.2, 0.22, 0.24) * smoothstep(3.4, 5.6, hy) * smoothstep(0.4, 0.7, gz * 0.5 + g * 0.5);
      cl_mou = max(cl_mou, 0.3 * hu);
    }
#endif
  } else if (m == 17 || m == 18) {
    // moellons : rangs, pierres de longueur inégale, joints de mortier clair ; chaque pierre bombée (un relief, plus rien
    // dans le mortier) ; l'enduit à la chaux (18) les couvre, sauf là où il est tombé (plaques), et se salit par endroits
    float hr = 0.27, r = floor(uv.y / hr), lx = 0.32 + 0.3 * h21(vec2(r, 5.0)), xx = uv.x / lx + h21(vec2(r, 2.0)) * 3.0;
    vec2 c = vec2(floor(xx), r), fr = vec2(fract(xx), fract(uv.y / hr)), ed = min(fr, 1.0 - fr) * vec2(lx, hr);
    float mo = cl_motif(hr), hy = cl_hy();
    // chaque pierre ne remplit pas toute sa case : hauteur et longueur propres, le reste est du mortier et des cales
    float hs = 0.6 + 0.4 * h21(c + 4.0), ws = 0.72 + 0.28 * h21(c + 7.0);
    float j = max(cl_trait(min(ed.x, ed.y) + 0.02 * (f - 0.5), 0.018, hr), max(smoothstep(hs - 0.08, hs, fr.y), smoothstep(ws - 0.06, ws, fr.x)) * 0.8 * mo);
    float km = mix((0.8 + 0.28 * mix(0.5, h21(c), mo)) * (0.92 + 0.14 * g) * mix(1.0, 0.9, (1.0 - smoothstep(0.0, 0.25, fr.y)) * mo), 1.04, j); // le bas de chaque pierre un peu dans l'ombre
    vec3 cm = mix(col * mix(vec3(1.0), vec3(1.06, 1.0, 0.9), h21(c + 9.0) * 0.6 * mo), col * vec3(1.08, 1.06, 1.0), j);
    vec2 de = vec2(min(fr.x, ws - fr.x) * lx, min(fr.y, hs - fr.y) * hr) - 0.018;
    vec2 bp = vec2((fr.x < ws * 0.5 ? 1.0 : -1.0) * cl_biseau(de.x, 0.05), (fr.y < hs * 0.5 ? 1.0 : -1.0) * cl_biseau(de.y, 0.05)) * 0.16 * cl_motif(0.08) * (1.0 - j);
    if (m == 17) {
      col = cl_murVieux(cm, uv, nW, f, g, hy); k = km * (0.96 + 0.08 * f); if (rel) cl_pente(bp);
      if (rel) cl_g += cl_gradH(f * 0.006, uv, 0.043) * (1.0 - j) * cl_motif(0.05); // (la pierre brute, rugueuse)
    }
    else {
      // l'enduit tombe surtout en pied de mur (l'humidité) et par grandes plaques rares, aux bords irréguliers ; à leur bord,
      // l'épaisseur de l'enduit (une petite marche) ; l'enduit lui-même ondule doucement (la truelle)
      float m0 = texture(tBruit, uv * 0.07 + 0.5).a * 0.8 + texture(tBruit, uv * 0.27 + 0.2).a * 0.14 + 0.3 * (1.0 - smoothstep(0.5, 2.0, hy)) + 0.07 * (f - 0.5);
      float tombe = smoothstep(0.81, 0.83, m0) * smoothstep(0.55, 0.75, hy);
      // le badigeon inégal (des passes plus claires ou plus sombres), des coulures grises sous ce qui dépasse (appuis, corniches)
      float ke = (0.95 + 0.08 * g + 0.04 * f) * mix(1.0, 0.9, smoothstep(0.55, 0.8, texture(tBruit, uv * 0.05).g));
      ke *= 1.0 - 0.08 * smoothstep(0.6, 0.8, texture(tBruit, vec2(uv.x * 0.9, uv.y * 0.05) + 0.37).r) * smoothstep(0.35, 0.65, g);
      col = mix(col, cm * vec3(0.9, 0.88, 0.84), tombe);
      k = mix(ke, km * 0.95, tombe);
      if (rel) cl_pente(bp * tombe);
      // (31/12/2026 : la marche du bord était nette, 0,8 à 0,825 ; sa pente, connue par carré de 2 x 2 pixels, sortait en
      // escalier clair et sombre ; adoucie, le bord de l'enduit est un chanfrein)
      if (rel) cl_g += cl_gradH(smoothstep(0.775, 0.855, m0) * -0.012 + f * 0.003 * (1.0 - tombe), uv, 0.043) * cl_motif(0.06);
      col = cl_murVieux(col, uv, nW, f, g, hy);
    }
  } else if (m == 19) {
    // petits pavés de grès : rangs décalés, pavés bombés (la pente de leur dôme : le soleil rasant les modèle un par un),
    // joints creux de terre et de mousse ; le dessus poli, un peu brillant
    vec2 p = uv / vec2(0.16, 0.14);
    float rr = floor(p.y);
    vec2 q = vec2(p.x + mod(rr, 2.0) * 0.5 + h21(vec2(rr, 4.0)) * 0.3, p.y), c = floor(q), fr = fract(q), ed = min(fr, 1.0 - fr);
    float bord = min(ed.x * 0.16, ed.y * 0.14), mo = cl_motif(0.14), mb = cl_motif(0.06);
    k = (0.8 + 0.3 * mix(0.5, h21(c), mo)) * mix(1.0, mix(0.84, 1.0, smoothstep(0.0, 0.05, bord)), mb) * (0.93 + 0.12 * f) * (0.9 + 0.16 * g);
    float jp = cl_trait(bord, 0.01, 0.15);
    k = mix(k, 0.55, jp);
    col *= mix(vec3(1.0), vec3(1.05, 0.98, 0.9), h21(c + 3.0) * mo);
    col = mix(col, col * vec3(0.8, 0.9, 0.7), jp * smoothstep(0.35, 0.7, g) * 0.7);
    if (rel) cl_pente(-(fr - 0.5) * vec2(0.55, 0.62) * mb * (1.0 - jp));
    cl_brille = 0.12 * (1.0 - jp) * mo * (sol ? 1.0 : 0.0);
  } else if (m == 28) {
    // (Solumatic) l'enduit blanc taloché fin : son grain serré, des nuances douces d'une passe à l'autre ; en pied de mur,
    // les éclaboussures de la pluie, à la lisière irrégulière ; sous la couvertine (le mur fait 4,35 m), des coulures
    // grises de longueur inégale
    float s = texture(tBruit, uv * 5.3).b, r = texture(tBruit, uv * 1.3 + 0.21).r;
    k = (0.965 + 0.05 * r + 0.035 * (s - 0.5)) * (0.975 + 0.05 * g);
    if (!sol) {
      float e = 1.0 - smoothstep(0.08, 0.42 + 0.3 * f + 0.2 * g, vPosM.y);
      col = mix(col, col * vec3(0.84, 0.8, 0.74), e * 0.6);
      float lc = 0.4 + 1.5 * texture(tBruit, vec2(uv.x * 0.37, 0.31)).g;
      col *= 1.0 - 0.1 * smoothstep(4.32 - lc, 4.3, vPosM.y) * smoothstep(0.52, 0.7, texture(tBruit, vec2(uv.x * 1.1, uv.y * 0.035)).r);
    }
  } else if (m == 30) {
    // (le quartier des Varennes) l'enduit neuf des immeubles, taloché fin : son grain, des nuances douces d'une passe à
    // l'autre, un peu sali au pied du mur (sans les coulures de Solumatic, qui dessineraient des lames sur trois étages)
    float s = texture(tBruit, uv * 4.7).b, r = texture(tBruit, uv * 0.83 + 0.41).r;
    k = (0.968 + 0.045 * r + 0.03 * (s - 0.5)) * (0.978 + 0.044 * g);
    if (!sol) col = mix(col, col * vec3(0.86, 0.83, 0.78), (1.0 - smoothstep(0.1, 0.5 + 0.3 * f, vPosM.y)) * 0.5);
  } else if (m == 29) {
    // (Solumatic) le grillage ; le polyester, couché : ses fibres, en nuages (leur opacité est dans GLSL_ALPHA)
    k = sol ? 0.9 + 0.16 * texture(tBruit, uv * 2.3).r * (0.7 + 0.3 * g) : 0.97 + 0.06 * f;
  }
#if CL_NIVEAU > 0
  // le grain (27/12/2026) : de grandes nuances de quelques mètres et un grain fin, lus à travers une déformation (le bruit
  // déplacé par lui-même) : ni tuile ni grille visibles, d'un mur à l'autre comme sur dix mètres de chaussée
  vec2 gm = m <= 20 ? GRAIN_M[m] : m == 40 ? vec2(1.7, 0.2) : m == 28 || m == 30 ? vec2(0.9, 0.06) : vec2(0.0);
  float gu = m <= 20 ? RUGO_M[m] : m == 40 ? 0.88 : 0.8, gp = m <= 20 ? GRAIN_N[m] : m == 40 ? 0.4 : 0.1;
#ifdef CL_ROCHE
  // (28/12/2026 : la roche des Caves reçoit le grain, sa carte de normales et sa rugosité, comme les murs du dehors)
  if (m == ${T.roche}) { gm = vec2(0.62, 0.3); gu = 0.9; gp = sol ? 0.4 : 0.75; }
#endif
  if (rel) {
    if (gm.x > 0.0) {
      vec2 dw = texture(tGrain, uv * 0.037 + 0.21).ra - 0.5;
      vec4 gr = texture(tGrain, uv * gm.x + dw * 0.6);
      float gg = texture(tGrain, uv * 0.13 + dw * 0.45).r, pg = 1.0 - smoothstep(0.7, 1.0, dist / (30.0 + 20.0 * uFin)), pn = 1.0 - smoothstep(0.004, 0.02, cl_fw * gm.x);
      k *= 1.0 + pg * gm.y * ((gr.r - 0.5) * (0.9 + 0.6 * pn) + (gg - 0.5) * 1.3);
      // sa carte de normales : la pente lue, pas déduite d'un pixel à l'autre (cl_gradH) ; elle marche donc aussi sur
      // téléphone, et ses niveaux filtrés (mipmaps) l'aplatissent au loin, et elle s'efface quand un pixel couvre plusieurs grains (banc scintille) ; une flaque reste lisse
#if CL_NIVEAU > 1
      cl_rug = mix(1.0, clamp(gu + (gr.a - 0.52) * 0.5 * pn, 0.3, 1.0), pg);
#endif
      cl_pente((gr.gb - 0.5) * 2.0 * gp * (1.0 - smoothstep(0.15, 0.4, cl_brille) * step(2.5, float(m))) * pn);
    }
  }
#endif
  // le relief et le brillant s'effacent avec le détail, au loin
  float pres = smoothstep(uLoin * 0.8, uLoin, dist);
  cl_brille *= 1.0 - pres;
  if (rel) {
    // (la pente du motif passée au monde : ses axes, ceux de uv ; l'ardoise, l'horizontale de son pan et la verticale)
    vec3 tu = sol || !mx ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 0.0, 1.0), tv = sol ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0);
    if (m == 2) { float ah = floor(atan(-nW.x, nW.z + 1e-6) / 0.0349066 + 0.5) * 0.0349066; tu = vec3(cos(ah), 0.0, sin(ah)); tv = vec3(0.0, 1.0, 0.0); }
    cl_bosse = -(cl_g.x * tu + cl_g.y * tv) * (1.0 - smoothstep(0.75, 1.0, dist / (30.0 + 20.0 * uFin)));
#if CL_NIVEAU == 1
    cl_bosse *= 0.55; // (un téléphone n'a pas l'anticrénelage temporel de rendu.js : un relief plus doux, il papillotait en marchant)
#endif
  }
  return mix(col * k * pied, loin, pres);
#endif
}
// (Solumatic, type 29) debout, le grillage des panneaux rigides : fils verticaux tous les 5,5 cm, horizontaux tous les
// 20 cm, plus serrés vus de biais, leur moyenne au loin (pas de moiré) ; couché, le polyester ondulé, laiteux
float cl_fil(float u, float pas, float ep) {
  float fw = max(fwidth(u), 1e-4), d = abs(fract(u / pas + 0.5) - 0.5) * pas;
  return mix(clamp((0.5 * ep - d) / fw + 0.5, 0.0, 1.0), min(ep / pas, 1.0), smoothstep(0.25 * pas, pas, fw));
}
float cl_translucide(vec3 n, vec3 v) {
  if (abs(n.y) > 0.5) return 0.87;
  float b = 1.0 / max(abs(dot(n, v)), 0.12), u = abs(n.x) > abs(n.z) ? vPosM.z : vPosM.x;
  return 1.0 - (1.0 - cl_fil(u, 0.055, min(0.006 * b, 0.05))) * (1.0 - cl_fil(vPosM.y, 0.2, 0.008 * min(b, 3.0)));
}`;
// Lumières propres : vitres et eau qui reflètent le ciel (uCielH, uCielZ : celui de l'heure), fenêtres allumées, réverbères.
// Le jour clair (uDore à 0), les lampes du dehors sont éteintes et presque toutes les fenêtres aussi ; à l'heure dorée (en
// décembre, le soleil se couche vers 17 h) on allume ; la nuit, tout brille plus fort. Les lampes des intérieurs (le chai,
// le bureau, l'entrepôt : definirInterieur) restent allumées le jour : cl_lampeJ, rendu après l'éclairage, là où le soleil
// n'entre pas.
// Ce que voit un reflet dans la halle du chai (mêmes cotes que chai-interieur.js) : le rayon r, parti de p, arrêté par les
// murs de la salle ; f : le flou, qui grandit avec la distance. Sans texture ni boucle : tout est en dégradés, un reflet ne
// scintille pas.
const GLSL_SALLE = `
float cl_bande(float x, float a, float b, float w) { return smoothstep(a - w, a + w, x) * (1.0 - smoothstep(b - w, b + w, x)); }
vec3 cl_salle(vec3 p, vec3 r, float f) {
  r += vec3(1e-4);
  vec3 t = (mix(vec3(-75.6, 0.06, -59.2), vec3(-64.4, 6.08, -39.4), step(0.0, r)) - p) / r;
  float k = max(min(t.x, min(t.y, t.z)), 0.0), b = 0.05 + f * (0.15 + 0.22 * k), jour = 1.0 - 0.93 * uNuit;
  vec3 q = p + r * k, soleil = mix(vec3(1.0, 0.86, 0.68), vec3(1.0, 0.62, 0.34), uDore) * jour;
  float bas = 1.0 - smoothstep(0.06, 0.3 + b, q.y), haut = smoothstep(5.7 - b, 6.08, q.y);
  // les murs, plus sombres au fond (loin de la porte) et vers le bas ; le plafond de planches ; le béton et sa tache de soleil
  vec3 c = vec3(0.34, 0.28, 0.2) * mix(0.55, 1.0, smoothstep(0.0, 3.0, q.y)) * mix(0.6, 1.0, exp(-0.02 * (q.z + 52.0) * (q.z + 52.0)));
  c = mix(c, vec3(0.1, 0.07, 0.045), haut);
  float d = q.x + 75.8, ta = cl_bande(q.z + 0.7333 * d, -53.8, -51.45, 0.1 + b) * cl_bande(q.y + 0.56 * d, -1.0, 5.0, 0.1 + b);
  c = mix(c, vec3(0.15, 0.14, 0.125) + soleil * 1.5 * ta, bas);
  // à l'est, les cuves : des colonnes d'inox devant le mur
  c = mix(c, vec3(0.42, 0.42, 0.41), smoothstep(-65.6, -64.9, q.x) * cl_bande(q.y, 0.3, 3.7, 0.2 + b) * (1.0 - smoothstep(0.75 - b, 1.0 + b, abs(mod(q.z + 57.6 + 1.65, 3.3) - 1.65))) * 0.8);
  // la grande porte (le dehors, clair), les fenêtres
  float ou = 1.0 - smoothstep(0.0, 0.1 + b, d - 0.2), es = smoothstep(-64.5 - b, -64.4, q.x), h = cl_bande(q.y, 1.2, 2.3, b);
  float fe = es * (1.0 - smoothstep(0.37 - b, 0.37 + b, abs(mod(q.z + 58.3 + 2.1625, 4.325) - 2.1625)));
  fe += ou * (cl_bande(q.z, -56.87, -56.13, b) + cl_bande(q.z, -45.87, -45.13, b) + cl_bande(q.z, -41.57, -40.83, b));
  c += (uCielH * 1.5 + 0.25 * soleil) * jour * ou * cl_bande(q.z, -53.8, -50.2, b) * (1.0 - smoothstep(5.0 - b, 5.0 + b, q.y));
  return c + uCielH * (1.3 * jour * h * fe);
}
vec3 cl_chaiEmis(int me, vec3 dc, vec3 nv) {
  vec3 n = normalize((vec4(nv, 0.0) * viewMatrix).xyz);
  vec3 vd = normalize(cameraPosition - vPosM);
  if (dot(n, vd) < 0.0) n = -n;
  // (une arête ronde plus petite que quelques pixels : son éclat clignotait d'une image à l'autre ; plus la normale tourne d'un
  // pixel à l'autre, plus le reflet est flou, et l'éclat des lampes s'éteint)
  vec3 dn = fwidth(nv); float rn = smoothstep(0.03, 0.4, max(dn.x, max(dn.y, dn.z)));
  vec3 r = reflect(-vd, n), chaud = vec3(1.0, 0.78, 0.5) * (1.0 - 0.85 * rn);
  float c = 1.0 - max(dot(n, vd), 0.0), c2 = c * c, fr = c2 * c2 * c, pied = mix(0.5, 1.0, smoothstep(0.0, 0.6, vPosM.y - 0.06));
  if (me == 255) return uCielH * (1.0 - 0.94 * uNuit) * (0.62 + 0.25 * smoothstep(1.2, 2.3, vPosM.y));
  if (vPosM.z < -59.45) {
    // (le bureau, à côté : sa fenêtre, sa suspension)
    vec3 l = normalize(vec3(-73.45, 2.36, -62.15) - vPosM); float t = r.x < -0.01 ? (-75.66 - vPosM.x) / r.x : 0.0; vec2 q = vPosM.yz + r.yz * t;
    float w = r.x < -0.01 ? cl_bande(q.x, 1.2, 2.3, 0.12) * cl_bande(q.y, -63.2, -62.46, 0.12) : 0.0;
    bool metal = me == 250 || me == 254; vec3 e = vec3(0.32, 0.27, 0.2) * (0.5 + 0.5 * r.y * r.y) + uCielH * (1.3 * w * (1.0 - 0.94 * uNuit)) + chaud * exp2(70.0 * (dot(r, l) - 1.0));
    return e * (metal ? 0.7 : (me == 48 ? 0.07 : 0.03) + 0.4 * fr) * (me == 254 ? vec3(0.95, 0.6, 0.3) : vec3(1.0)) * pied;
  }
  // le reflet de la salle et celui des lampes : calculés une fois, pour la matière qu'on a (ra : le rayon, b : son flou, ec :
  // la finesse de l'éclat des lampes)
  bool metal = me == 250 || me == 254, la = me == 48;
  float debout = 1.0 - abs(n.y), al = me == 250 ? debout : 0.3 * debout;
  // l'inox brossé couché : le reflet s'étire de haut en bas (les hauteurs moyennées, les azimuts gardés), une traînée debout
  // sous chaque suspension ; le cuivre, plus rond
  vec3 ra = metal ? normalize(vec3(r.x, r.y * mix(1.0, 0.3, al) + 0.12 * al, r.z)) : r;
  float b = metal ? 0.5 + 0.3 * al + rn : me == 251 ? mix(0.75, 0.22, cl_eau) : (la ? 0.45 : 1.0) + rn;
  float ec = metal ? 40.0 : me == 251 ? mix(60.0, 180.0, cl_eau) : la ? 90.0 : 22.0;
  vec3 e = cl_salle(vPosM, ra, b); vec2 h = normalize(r.xz + 1e-4); float s = 0.0, st = 0.0;
  for (int i = 0; i < 4; i++) {
    vec3 d = vec3(-70.0, 4.8, -56.5 + 5.0 * float(i)) - vPosM; float q = dot(d, d), qh = dot(d.xz, d.xz);
    s += exp2(ec * (dot(r, d) * inversesqrt(q) - 1.0)) / (1.0 + 0.03 * q);
    st += exp2(60.0 * (dot(h, d.xz) * inversesqrt(qh) - 1.0)) / (1.0 + 0.05 * qh);
  }
  if (metal) {
    s = mix(s, st * (0.35 + 0.65 * smoothstep(0.3, 3.0, vPosM.y)), al);
    vec3 teinte = me == 250 ? vec3(0.93, 0.96, 1.0) * (0.8 + 0.4 * fr * (1.0 - rn)) : vec3(0.95, 0.5, 0.27);
    return (e * 0.85 + chaud * s * 0.5) * teinte * pied * (me == 250 ? clamp(dc.g * 9.0, 0.2, 1.2) : 1.0);
  }
  if (me == 251) {
    // le béton quartzé : satiné partout, un miroir là où il est mouillé ; dans l'ombre au pied des objets (la couleur du
    // sommet, plus sombre), le reflet s'éteint aussi
    float omb = clamp(vColor.g / 0.17, 0.0, 1.0);
    return (e + chaud * s * mix(0.7, 1.6, cl_eau)) * (mix(0.1, 0.2, cl_eau) + mix(0.55, 0.8, cl_eau) * fr) * omb * omb;
  }
  // le chêne ciré, la laque et le caoutchouc : un vernis
  return (e * ((la ? 0.05 : 0.025) + (la ? 0.5 : 0.22) * fr * (1.0 - 0.8 * rn)) + chaud * s * (la ? 0.3 : 0.05)) * pied;
}`;
const GLSL_EMISSIF = `
float cl_lampeJ = 0.0;
if (uCm.y > 0.5) {
  int me = int(vMat + 0.5);
#ifdef CL_CHAI
  if (me == 14) { float jl = mix(0.06, 1.1, uDore); cl_lampeJ = 1.1 - jl; totalEmissiveRadiance += vec3(1.0, 0.82, 0.5) * (jl + 1.2 * uNuit); }
  else if (me >= 250 || me == 48) totalEmissiveRadiance += cl_chaiEmis(me, diffuseColor.rgb, normal); // (l'intérieur du chai)
#else
  if (me == 9 || me == 15) {
    // le verre ancien n'est pas tout à fait plan : le reflet ondule un peu d'un carreau à l'autre ; il reflète le ciel et,
    // au ras de l'horizon, les façades et les arbres d'en face (cl_reflet)
    vec3 nW = normaleMonde(), vd = normalize(cameraPosition - vPosM);
    if (dot(nW, vd) < 0.0) nW = -nW;
    bool vx = abs(nW.x) > abs(nW.z);
    vec2 q = vx ? vPosM.zy : vPosM.xy, o = texture(tBruit, q * 0.37 + 0.1).rg - 0.5;
    nW = normalize(nW + (o.x * (vx ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0)) + vec3(0.0, o.y, 0.0)) * 0.035 * (1.0 - abs(nW.y)));
    vec3 r = reflect(-vd, nW);
    vec3 ciel = cl_reflet(r, 0.0) * mix(1.0, 0.12, uNuit); // la nuit, le ciel reflété s'assombrit
    float fr = pow(1.0 - max(dot(nW, vd), 0.0), 3.0);
    totalEmissiveRadiance += ciel * (me == 15 ? 0.06 + 0.3 * fr : 0.17 + 0.6 * fr);
    if (me == 15) totalEmissiveRadiance += vec3(1.0, 0.58, 0.26) * (0.42 + 0.1 * sin(vPosM.y * 9.0 + vPosM.x * 3.0)) * (mix(0.12, 1.0, uDore) + 0.8 * uNuit); // fenêtres allumées
  } else if (me == 11) {
    // l'eau (la fontaine, les flaques du parvis) : ses rides qui bougent, le ciel et la silhouette de ce qui l'entoure, le
    // soleil qui y brille
    vec2 t = vec2(uTemps * 0.05, uTemps * 0.035), p = vPosM.xz * 0.35;
    float a = texture(tBruit, p + t).g, b = texture(tBruit, p + t + vec2(0.04, 0.0)).g, c = texture(tBruit, p + t + vec2(0.0, 0.04)).g;
    vec3 n = normalize(vec3((a - b) * 3.0, 1.0, (a - c) * 3.0)), vd = normalize(cameraPosition - vPosM);
    vec3 r = reflect(-vd, n);
    vec3 ciel = cl_reflet(r, 0.5) * vec3(0.95, 0.94, 0.97);
    float fr = 0.06 + 0.7 * pow(1.0 - max(dot(n, vd), 0.0), 5.0);
    totalEmissiveRadiance += (ciel * fr * 0.55 + mix(vec3(1.0, 0.94, 0.84), vec3(1.0, 0.8, 0.5), uDore) * pow(max(dot(r, ${V3(SOLEIL)}), 0.0), 120.0) * 1.2) * mix(1.0, 0.12, uNuit);
  } else if (me == 14) {
    // réverbères et lampes : éteints le jour clair (le verre, à peine), allumés à l'heure dorée, plus vifs la nuit
    float jl = mix(0.06, 1.1, uDore);
    cl_lampeJ = 1.1 - jl;
    totalEmissiveRadiance += vec3(1.0, 0.82, 0.5) * (jl + 1.2 * uNuit);
  } else if (me == 16 || (me >= 41 && me <= 43)) {
    // carrosserie : le vernis reflète le ciel, la ligne d'horizon et ce qui la borde (cl_reflet), ou le sol, vers le bas,
    // surtout en incidence rasante ; l'éclat du soleil est dans l'éclairage (cl_brille : ombré comme le reste) ; de même le
    // fil zingué du grillage des chariots (41 à 43)
    // (une matière lissée, MAT_LISSE : la normale du sommet, les carrosseries galbées reflètent le ciel sans facettes)
    vec3 nW = uCl.x > 0.5 ? normaleMonde() : normalize((vec4(normal, 0.0) * viewMatrix).xyz);
    vec3 vd = normalize(cameraPosition - vPosM);
    vec3 r = reflect(-vd, nW);
    vec3 ciel = r.y > 0.0 ? cl_reflet(r, 1.5) * vec3(1.06, 1.07, 1.06)
                          : mix(vec3(0.5, 0.42, 0.33), vec3(0.15, 0.14, 0.12), clamp(-r.y * 5.0, 0.0, 1.0));
    float c = 1.0 - max(dot(nW, vd), 0.0), c2 = c * c;
    // (les faces tournées vers le ciel, le capot, le pavillon, en reflètent plus : le vernis se lit sur les volumes)
    totalEmissiveRadiance += ciel * (0.045 + 0.085 * max(nW.y, 0.0) + 0.46 * c2 * c2 * c) * mix(1.0, 0.15, uNuit);
  } else if (me == 29) {
    // (Solumatic) le polyester ondulé : le jour passe au travers, il luit
    if (abs(normaleMonde().y) > 0.5) totalEmissiveRadiance += diffuseColor.rgb * 0.5 * (1.0 - 0.9 * uNuit);
  } else if (me >= 31 && me <= 39) totalEmissiveRadiance += cl_egliseEmis(me, diffuseColor.rgb); // (l'église Saint-Vincent)
#if CL_NIVEAU > 1
  else if (cl_brille > 0.0 && uFin > 0.5) {
    // Ce qui brille (cl_brille : ardoise, pavés, chaussée polie, flaques) reflète le ciel, flou, plus en incidence rasante
    // (Fresnel) ; sans lecture de texture : au ras de l'horizon, plus sombre (ce qui le borde). Rien de ce qui brille n'est
    // dedans (le béton du chai, les bureaux : pas de brillant).
    vec3 cn = normalize((vec4(normal, 0.0) * viewMatrix).xyz), cv = normalize(cameraPosition - vPosM), r = reflect(-cv, cn);
    float c = 1.0 - max(dot(cn, cv), 0.0), c2 = c * c;
    vec3 cr = cl_ciel(vec3(r.x, max(r.y, 0.05), r.z), 5.0 - 3.5 * cl_brille), ciel = mix(cr * 0.42, cr, smoothstep(0.03, 0.2, r.y));
    ciel = mix(vec3(dot(ciel, vec3(0.3, 0.59, 0.11))), ciel, 0.55); // (flou, le bleu s'y perd)
    totalEmissiveRadiance += ciel * ((0.04 + 0.96 * c2 * c2 * c) * cl_brille * 0.7 * mix(1.0, 0.12, uNuit));
  }
#endif
#endif
}`;
// (ce qui laisse passer la lumière : les feuillages, un peu l'herbe des prés)
const CL_TRANS = '#define CL_TRANS ( abs( vMat - 8.0 ) < 0.5 ? 1.0 : abs( vMat - 4.0 ) < 0.5 ? 0.35 : 0.0 )\n';
// Le reflet du soleil (27/12/2026 : le modèle GGX, celui des moteurs réalistes, à la place du Blinn-Phong ; et toutes les
// matières en ont un, d'après leur rugosité, cl_rug, plus seulement celles qui brillent). Il s'étale et pâlit quand la
// matière est rugueuse, se resserre quand elle est polie ; ce qui brille (cl_brille, posé par cl_detail : ardoise, vernis,
// flaques) garde son éclat, dont la carte de rugosité ronge le bord. Fresnel de Schlick ; dans la boucle des lumières de three.js (RE_Direct), donc ombré
// par la carte d'ombre comme le reste, et coupé dedans (definirInterieur). La nuit, c'est la lune.
const GLSL_BRILLE = `
#if CL_NIVEAU > 1
void RE_Direct_CL( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
  RE_Direct_Lambert( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
  float cl_b = material.specularStrength;
  float nl = dot( geometryNormal, directLight.direction );
  if ( nl > 0.0 && uFin > 0.5 && ( cl_b > 0.0 || cl_rug < 0.99 ) ) {
    vec3 h = normalize( directLight.direction + geometryViewDir );
    float w = smoothstep( 0.0, 0.22, cl_b ), nh = saturate( dot( geometryNormal, h ) ), nv = abs( dot( geometryNormal, geometryViewDir ) ) + 0.02;
    float a = mix( cl_rug * cl_rug, 1.42 * exp2( -2.0 - 3.5 * cl_b ), w ), a2 = a * a, d = nh * nh * ( a2 - 1.0 ) + 1.0;
    float c = 1.0 - saturate( dot( h, geometryViewDir ) ), c2 = c * c;
    // (D x V x F : la répartition des facettes, leur ombre mutuelle, le Fresnel ; 0,3183 : 1 / pi)
    float D = 0.3183 * a2 / ( d * d ), V = 0.5 / mix( 2.0 * nl * nv, nl + nv, a );
    reflectedLight.directDiffuse += directLight.color * ( min( D * V, 40.0 ) * nl * ( 0.04 + 0.96 * c2 * c2 * c ) * mix( 1.0 - smoothstep( 0.85, 1.0, cl_rug ), cl_b, w ) );
  }
}
#undef RE_Direct
#define RE_Direct RE_Direct_CL
#endif`;
// Le relief simulé (cl_bosse, posé par cl_detail) : la normale penche dans le plan de la face, après normal_fragment_begin
const GLSL_BOSSE = `
#if CL_NIVEAU > 0
if ( uFin > 0.5 && dot( cl_bosse, cl_bosse ) > 0.0 ) {
  vec3 cl_b = mat3( viewMatrix ) * cl_bosse;
  normal = normalize( normal + cl_b - normal * dot( cl_b, normal ) );
}
#endif`;
/* Le niveau des effets (qualite.js : niveauRelief), une variante des shaders du décor : 0 au palier faible (ni relief, ni
   reflets), 1 sur téléphone aux paliers moyen et haut (le relief dessiné : joints, biseaux, pierres bombées, galets ; sans
   les pentes calculées d'un pixel à l'autre, ni l'éclat du soleil, ni le ciel reflété), 2 sur ordinateur (tout). Le coût
   tient beaucoup à la taille du programme (la carte graphique fait tourner moins de pixels à la fois), pas à ce que
   calcule chaque pixel. Le changement de niveau suit celui du type d'ombre (le palier faible n'en a pas), qui recompile déjà
   tout : jamais entre moyen, haut et ultra. */
let NIVEAU = 2;
export const niveauRelief = n => { NIVEAU = n; };
// Vitres qu'on traverse du regard (matière MAT_VITRE) : plus opaques en incidence rasante, comme une vraie vitre
// (uCl.z : opacité de face, 0 ailleurs ; une vitrine de boutique est plus claire qu'une vitre de voiture)
const GLSL_ALPHA = `
if (uCl.z > 0.0) {
  vec3 nT = normaleMonde(), vT = normalize(cameraPosition - vPosM);
  float cT = 1.0 - abs(dot(nT, vT));
  diffuseColor.a = uCl.z + (0.95 - uCl.z) * cT * cT;
  // (une vitre teintée, celles des voitures, engins.js GLACE_V : sa couleur très sombre ; plus opaque, l'habitacle deviné)
  if (vColor.r + vColor.g + vColor.b < 0.07) diffuseColor.a = max(diffuseColor.a, 0.66);
  if (int(vMat + 0.5) == 29) diffuseColor.a = cl_translucide(nT, vT); // (Solumatic : grillage, polyester)
}`;
/* Le grillage des chariots du supermarché (MAT_GRILLE ; chariots.js ; Teddy, 09/12/2026 : « les chariots du supermarché qui
   sont transparent ») : le panier est une poignée de panneaux plats ; leurs fils sont dessinés ici, dans le repère du chariot
   (vLoc : la position avant les instances ; il roule, sa grille le suit), d'après le type (41 couché, 42 un côté, 43 l'avant,
   l'arrière, le rabat). Entre les fils, rien (rejeté : la profondeur n'est écrite que là où il y a du fil, un panier se voit à
   travers un autre) ; de près, chaque fil net, sans crénelage (fwidth) ; plus fins qu'un pixel, ils se fondent en un gris qui
   ne s'efface jamais (cl_filG : 0,26 par famille de fils au moins, plus que leur vraie moyenne, sinon un panier vu de loin
   disparaît) ; de biais, les fils se serrent (ils ont leur épaisseur), le panneau vu par la tranche est plein. Fait au tout
   début du shader (rien d'autre n'est calculé entre les fils : ils sont rejetés avant la lumière et l'ombre). Les tubes,
   la poignée, le châssis sont un maillage à part, plein, en MAT (chariots.js). */
const GLSL_FIL_G = `
varying vec3 vLoc;
float cl_filG(float u, float pas, float ep) {
  float fw = max(fwidth(u), 1e-4), d = abs(fract(u / pas + 0.5) - 0.5) * pas;
  float net = clamp((0.5 * ep - d) / fw + 0.5, 0.0, 1.0);
  return mix(net, max(min(ep / pas, 1.0), 0.26), smoothstep(0.2 * pas, 0.8 * pas, fw));
}`;
const GLSL_GRILLE = `
{
  int mG = int(vMat + 0.5);
  if (mG >= 41 && mG <= 43) {
    float bG = 1.0 / max(abs(dot(normaleMonde(), normalize(cameraPosition - vPosM))), 0.2);
    vec2 uG = mG == 41 ? vLoc.xz : mG == 42 ? vLoc.zy : vLoc.xy, pG = mG == 41 ? vec2(0.032, 0.11) : vec2(0.042, 0.095);
    float aG = 1.0 - (1.0 - cl_filG(uG.x, pG.x, 0.0055 * bG)) * (1.0 - cl_filG(uG.y, pG.y, 0.0055 * bG));
    if (aG < 0.05) discard;
    diffuseColor.a = aG;
  }
}`;
/* L'hiver (meteo.js : uNeige, uGivre). La neige se pose sur ce qui regarde le ciel, d'après la matière : toute l'herbe, les
   champs, les ardoises, la terre des rangs, les feuillages, le dessus des murs et du bois, un peu le gravier et les pavés,
   presque pas la chaussée (elle reste noire : la conduite ne change pas). Elle gagne par plaques (le bruit) : à 0,3 des
   taches, à 1 tout est blanc ; elle fond de même. Le givre : un voile blanc bleuté, plus marqué sur l'herbe et les
   feuillages. Rien sous un toit (ABRIS : les boîtes des intérieurs, definirInterieur). Sans neige ni givre : un test. */
let ABRIS = '', ABRIS_OUVERTS = '';
// Les abris ouverts (le hangar du domaine, le préau de l'école, les hangars de la coopérative : monde.js, lieux.abris) :
// sous leur toit, ni neige ni givre. boites : [{ x0, z0, x1, z1, y }] (y : le dessous du toit). À appeler avant la
// compilation des shaders, comme definirInterieur.
export function abriter(boites) {
  ABRIS_OUVERTS = boites.map(b => `if ( all( greaterThan( vPosM.xz, vec2(${b.x0.toFixed(2)}, ${b.z0.toFixed(2)}) ) ) && all( lessThan( vPosM, vec3(${b.x1.toFixed(2)}, ${b.y.toFixed(2)}, ${b.z1.toFixed(2)}) ) ) ) return col;`).join('\n  ');
}
const glslHiver = () => `
uniform float uNeige;
uniform float uGivre;
vec3 cl_nS = vec3(0.0); // (la normale du sommet, vue de la caméra, posée avant l'appel quand la matière en a une)
vec3 cl_hiver(vec3 col, inout vec3 cl_bosse, inout float cl_brille) {
#ifdef CL_CHAI
  return col;
#else
  if (uNeige + uGivre <= 0.0) return col;
  int m = int(vMat + 0.5);
  if (vMat > ${CHEMIN.min.toFixed(1)} && vMat < 249.5) m = 5;
  float kn = 0.0, kg = 0.0;
  if (m == 4 || m == 13) { kn = 1.0; kg = 1.0; }
  else if (m == 2) { kn = 1.0; kg = 0.85; }
  else if (m == 6) { kn = 0.95; kg = 0.7; }
  else if (m == 8) { kn = 0.9; kg = 0.9; }
  else if (m == 1 || m == 17 || m == 18 || m == 28 || m == 30) { kn = 0.85; kg = 0.2; }
  else if (m == 5) { kn = 0.62; kg = 0.45; }
  else if (m == 7 || m == 40) { kn = 0.75; kg = 0.55; }
  else if (m == 10 || m == 19) { kn = 0.42; kg = 0.2; }
  else if (m == 3 || m == 20) { kn = 0.1; kg = 0.1; }
  if (kn == 0.0) return col;
  // (01/01/2027) un chemin de gravier (son type porte la distance à son axe, CHEMIN) : la neige tient sur ses bords comme
  // sur l'herbe qui le longe, le passage la défait au milieu (avant, la plaque nue s'arrêtait net au bord du chemin, un
  // rectangle brun dans le pré blanc, vu sur l'allée du domaine au format téléphone)
  if (vMat > ${CHEMIN.min.toFixed(1)} && vMat < 249.5) kn = mix(kn, 1.0, smoothstep(0.5, 1.7, abs(vMat - mix(${CHEMIN.allee.toFixed(1)}, ${CHEMIN.champs.toFixed(1)}, step(${((CHEMIN.allee + CHEMIN.champs) / 2).toFixed(1)}, vMat))) / ${CHEMIN.k.toFixed(1)}));
  // (01/01/2027) le terrain a des normales lissées : la normale de ses grandes facettes, autour du seuil, sortait la
  // colline en triangles gris et blancs
  vec3 nW = (uCl.x > 0.5 || dot(cl_nS, cl_nS) < 0.01) ? normaleMonde() : normalize((vec4(cl_nS, 0.0) * viewMatrix).xyz) * ((uCl.w > 0.5 && !gl_FrontFacing) ? -1.0 : 1.0);
  if (nW.y < -0.15) return col;
  ${ABRIS}
  ${ABRIS_OUVERTS}
  float g = texture(tBruit, vPosM.xz * 0.047 + 0.19).g, f = texture(tBruit, vPosM.xz * 1.1).r;
  if (uGivre > 0.0) {
    float v = uGivre * kg * smoothstep(-0.15, 0.55, nW.y) * (0.16 + 0.26 * g + 0.26 * f);
    col = mix(col, vec3(0.74, 0.81, 0.88), min(v, 0.7));
    cl_brille = max(cl_brille, 0.25 * v);
  }
  if (uNeige > 0.0) {
    float a = uNeige * kn, haut = smoothstep(0.28, 0.62, nW.y);
    // (01/01/2027) la neige s'accroche aussi aux flancs de ce qui est feuillu et vert (haies taillées, thuyas, cèdres),
    // par paquets : vues à hauteur d'homme, les haies restaient d'un vert net dans un pays blanc
    if (m == 8 && col.g > col.r) haut = max(haut, 0.5 * smoothstep(0.32, 0.72, texture(tBruit, vec2(vPosM.x + vPosM.z, vPosM.y * 1.6) * 0.16).r));
    float couche = haut * smoothstep(0.0, 0.3, a * 1.3 - (1.0 - (g * 0.8 + f * 0.2)));
    col = mix(col, vec3(0.8, 0.84, 0.9) * (0.95 + 0.07 * f), couche);
    cl_bosse *= 1.0 - couche; cl_brille = mix(cl_brille, 0.12, couche); cl_rug = mix(cl_rug, 0.7, couche);
  }
  return col;
#endif
}`;
// Vent : balancement doux et rafales qui traversent le paysage (position dans le monde, temps ; aussi l'enveloppe des
// brindilles des arbres nus, arbres.js : elle bouge avec leurs branches)
export const GLSL_VENT = `
vec3 cl_vent(vec3 w, float t) {
  float rafale = 0.5 + 0.5 * sin(t * 0.31 + w.x * 0.035 + w.z * 0.025);
  float ph = t + w.x * 0.27 + w.z * 0.21;
  return vec3(sin(ph) + 0.35 * sin(ph * 2.7 + 1.3), 0.0, 0.55 * cos(ph * 0.83)) * rafale;
}`;

// La taille de la vigne (taille.js, monde.js geoTravee) : chaque sommet d'une travée dit à quel cep il tient et ce qu'il
// est (aCep : 1 + 3 i un sarment de l'année du cep i, 2 + 3 i son bois de taille, 3 + 3 i son tronc ; 0 le reste) ; l'état
// des six ceps de la travée voyage dans la partie entière du rouge de sa couleur d'instance, deux bits par cep (1 : on le
// taille de près, ses sarments et son tronc cachés ; 3 : taillé, ses sarments cachés, son bois de taille montré). Un
// sommet caché est ramené au pied de la travée (un triangle sans surface) : rien de plus à dessiner, rien par image.
export const GLSL_TAILLE = `#ifdef USE_INSTANCING_COLOR
if (aCep > 0.5) {
  int cl_c = int(aCep + 0.5) - 1, cl_i = cl_c / 3, cl_k = cl_c - cl_i * 3;
  int cl_e = (int(instanceColor.r) >> (2 * cl_i)) & 3;
  if ((cl_k == 0 && (cl_e & 1) == 1) || (cl_k == 1 && cl_e < 2) || (cl_k == 2 && cl_e == 1)) transformed = vec3(0.0);
}
#endif`;

// Ajoute le détail procédural à une matière Lambert : type lu par sommet (aMat) ou fixe.
// Options : vent [amplitude, y bas, y haut, vitesse] (balancement des instances selon la hauteur locale),
// ventSommets (poids de vent lu dans l'attribut aVent des géométries fusionnées),
// teinteFeuillage (la couleur d'instance ne teinte que le feuillage), ondule (rangs de vigne irréguliers),
// transparente (vitre traversée du regard : opacité selon l'angle de vue), adoucir (k : les feuillages arrondis, leur
// normale lissée à k ; le reste à facettes, comme avec flatShading, sur une matière créée sans flatShading).
// taille (les rangs de vigne : GLSL_TAILLE, plus haut).
export function detailler(m, typeFixe, o = {}) {
  const attr = typeFixe === undefined, vent = o.vent, vs0 = !vent && attr && o.ventSommets;
  /* (31/12/2026) Un seul texte de fragment pour le terrain, le décor, les vignes, les instances, les vitres, les arbres, l'herbe
     et les cailloux : ce qui les distingue (facettes, arrondi, opacité, deux faces) est un réglage, uCl et uCm, plus un #define.
     La carte graphique ne compile un fragment qu'une fois : le premier coûte 400 ms au premier dessin, les suivants 40, au lieu de
     400 chacun. Ne jamais y remettre un #define ni un nombre propre à une matière. La roche, la cire, le chai, la falaise et le
     grillage, qui ont leur propre texte, restent à part. flatShading passe donc à facettes (three.js en ferait un #define). */
  const plat = m.facettes = m.flatShading; m.flatShading = false;
  const uCl = { value: new THREE.Vector4(plat ? 1 : 0, o.adoucir || 0, o.transparente === true ? 0.42 : o.transparente || 0, m.side === THREE.DoubleSide ? 1 : 0) }, uCm = { value: new THREE.Vector2(m.transparent ? 0 : 1, attr ? 1 : 0) };
  m.onBeforeCompile = sh => {
    sh.uniforms.tBruit = { value: BRUIT }; sh.uniforms.tCailloux = { value: CAILLOUX }; sh.uniforms.tGrain = { value: GRAIN }; sh.uniforms.uNuit = UNI.uNuit;
    sh.uniforms.uTemps = UNI.uTemps; sh.uniforms.uLoin = UNI.uLoin; sh.uniforms.uLampes = UNI.uLampes;
    sh.uniforms.uDore = UNI.uDore; sh.uniforms.uCielH = UNI.uCielH; sh.uniforms.uCielZ = UNI.uCielZ; sh.uniforms.tCiel = UNI.tCiel; sh.uniforms.uPano = UNI.uPano; sh.uniforms.uHerbe = UNI.uHerbe; sh.uniforms.uFin = UNI.uFin;
    sh.uniforms.uNeige = UNI.uNeige; sh.uniforms.uGivre = UNI.uGivre; sh.uniforms.uCl = uCl; sh.uniforms.uCm = uCm;
    if (o.cire) Object.assign(sh.uniforms, o.cire); // (cire : un sol poli, son miroir, miroir.js : la piste des Caves)
    if (o.tuf) Object.assign(sh.uniforms, o.tuf.uniformes); // (tuf : la roche des falaises, tuffeau.js : cl_detail n'est plus que cl_tuf)
    if (vent) sh.uniforms.uVent = { value: new THREE.Vector4(...vent) };
    const poids = vent ? 'float pv = clamp((position.y - uVent.y) / (uVent.z - uVent.y), 0.0, 1.0); pv *= pv * uVent.x; float tv = uTemps * uVent.w;' + (attr ? ' pv *= step(7.5, aMat) * step(aMat, 8.5);' : '')
      : vs0 ? 'float pv = aVent * 0.16; float tv = uTemps * 1.6;' : '';
    let vs = sh.vertexShader
      .replace('#include <common>', `#include <common>
varying vec3 vPosM;
varying float vMat;
uniform float uTemps;
${o.grille ? 'varying vec3 vLoc;' : ''}
${o.tuf ? 'attribute vec2 aRoche; varying vec3 vNRoche; varying vec2 vRoche;' : ''}
${attr ? 'attribute float aMat;' : ''}
${o.taille ? 'attribute float aCep;' : ''}
${vs0 ? 'attribute float aVent;' : ''}
${vent ? 'uniform vec4 uVent;' : ''}
${o.fondu ? 'uniform float uHerbe;' : ''}
${GLSL_VENT}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
${poids ? `{
  ${poids}
  #ifdef USE_INSTANCING
  vec3 wv = (modelMatrix * (instanceMatrix * vec4(transformed, 1.0))).xyz;
  #else
  vec3 wv = (modelMatrix * vec4(transformed, 1.0)).xyz;
  #endif
  vec3 dv = vec3(0.0);
  ${o.ondule ? `if (aMat > 7.5 && aMat < 8.5 && position.y > 0.62) {
    dv.x = (0.55 * sin(wv.z * 1.7 + wv.x * 2.3) + 0.45 * sin(wv.z * 0.61 + 1.7)) * 0.1 * sign(position.x);
    dv.y = (0.6 * sin(wv.z * 1.25 + wv.x * 0.7) + 0.4 * sin(wv.z * 3.1 + 0.4)) * (position.y > 1.5 ? 0.13 : 0.05);
  }` : ''}
  if (pv > 0.0) dv += cl_vent(wv, tv) * pv;
  #ifdef USE_INSTANCING
  mat3 im = mat3(instanceMatrix);
  dv = (dv * im) / vec3(dot(im[0], im[0]), dot(im[1], im[1]), dot(im[2], im[2]));
  #endif
  transformed += dv;
}` : ''}${o.fondu ? `
{ // (fondu : de 60 % de uHerbe à uHerbe, la touffe rapetisse autour de son pied jusqu'à rien)
  #ifdef USE_INSTANCING
  vec3 pied = (modelMatrix * (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0))).xyz;
  #else
  vec3 pied = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  #endif
  transformed *= 1.0 - smoothstep(uHerbe * 0.6, uHerbe, distance(pied.xz, cameraPosition.xz));
}` : ''}${o.taille ? '\n' + GLSL_TAILLE : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
  { vec4 pm = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    pm = instanceMatrix * pm;
  #endif
    vPosM = (modelMatrix * pm).xyz; vMat = ${attr ? 'aMat' : typeFixe.toFixed(1)};${o.grille ? ' vLoc = position;' : ''}${o.tuf ? ' vNRoche = normal; vRoche = aRoche;' : ''} }`);
    if (o.teinteFeuillage) vs = vs.replace('#include <color_vertex>', `vColor = vec3(1.0);
#ifdef USE_COLOR
  vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
  if (aMat > 7.5 && aMat < 8.5) vColor *= ${o.taille ? 'vec3(fract(instanceColor.r), instanceColor.gb)' : 'instanceColor'};
#endif`);
    sh.vertexShader = vs;
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + (o.chai ? '#define CL_CHAI\n' : '') + '#define CL_NIVEAU ' + NIVEAU + '\n' + (o.cire ? 'uniform sampler2D tMiroir; uniform float uMiroir; uniform mat4 uMatMiroir;\n' : '') + (o.roche ? '#define CL_ROCHE\n' : '') + CL_TRANS + 'uniform vec4 uCl; uniform vec2 uCm; // (facettes, arrondi, opacité de face, deux faces ; opaque, type au sommet)\n#define CL_LU && ( uCl.x + uCl.y < 0.001 || dot( geometryNormal, directLight.direction ) > 0.0 || CL_TRANS > 0.0 )\n' + (o.tuf ? GLSL.slice(0, GLSL.indexOf('vec3 cl_detail(')) + o.tuf.glsl + '\nvec3 cl_detail(vec3 col, inout vec3 cl_bosse, inout float cl_brille) { return cl_tuf(col, cl_bosse, cl_brille); }\n' + GLSL.slice(GLSL.indexOf('float cl_fil(')) : GLSL) + glslHiver() + (o.grille ? GLSL_FIL_G : ''))
      .replace('#include <lights_lambert_pars_fragment>', '#include <lights_lambert_pars_fragment>\n' + GLSL_BRILLE + (o.chai ? GLSL_SALLE : ''))
      // (adoucir : les houppiers des arbres, des boules à facettes, éclairés presque comme des boules lisses : la normale du
      // sommet, moyenne de ses faces, mêlée à celle de la facette ; de même l'écorce, les troncs et les branches ronds ;
      // tout le reste à facettes)
      .replace('#include <normal_fragment_begin>', `float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
vec3 normal, nPlat = normalize( cross( dFdx( vViewPosition ), dFdy( vViewPosition ) ) );
if ( uCl.x > 0.5 ) normal = nPlat;
else {
  normal = normalize( vNormal ); if ( uCl.w > 0.5 ) normal *= faceDirection;
  if ( uCl.y > 0.0 ) {
    if ( ( vMat > 7.5 && vMat < 8.5 ) || ( vMat > 39.5 && vMat < 40.5 ) ) { if ( dot( normal, nPlat ) < 0.0 ) normal = - normal; normal = normalize( mix( nPlat, normal, uCl.y ) ); }
    else normal = nPlat;
  }
}
vec3 nonPerturbedNormal = normal;
` + GLSL_BOSSE)
      .replace('#include <opaque_fragment>', 'if ( uCm.x > 0.5 ) diffuseColor.a = 1.0;\ngl_FragColor = vec4( outgoingLight, diffuseColor.a );')
      .replace('#include <color_fragment>', '#include <color_fragment>\nvec3 cl_bosse = vec3( 0.0 ); float cl_brille = 0.0;\ndiffuseColor.rgb = cl_detail( diffuseColor.rgb, cl_bosse, cl_brille );\n#ifndef FLAT_SHADED\ncl_nS = vNormal;\n#endif\ndiffuseColor.rgb = cl_hiver( diffuseColor.rgb, cl_bosse, cl_brille );')
      // (le brillant passe à l'éclairage par la matière de Lambert, RE_Direct_CL)
      .replace('#include <lights_lambert_fragment>', '#include <lights_lambert_fragment>\nmaterial.specularStrength = cl_brille;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + GLSL_EMISSIF + GLSL_ALPHA)
      // (la lumière du ciel, d'après son panorama : une face regardant le ciel clair du couchant n'est pas éclairée comme celle
      // qui regarde le bleu du nord ; la réduction la plus floue, comparée à la moyenne du ciel ; dehors seulement, cl_ton)
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
// (01/01/2027) Les maisons blanches (blancs.js) : leur blanc un peu froid, réglé au soleil, multiplié par le bleu du ciel,
// sortait lavande à l'ombre. Là où le soleil ne donne pas (ce que la face a reçu de lui, rapporté à sa couleur), la lumière
// du ciel est réchauffée pour ces seules couleurs ; au soleil, rien ne change.
// Le granit de l'église (type 31), sombre, sortait presque noir sur ses faces nord et au chevet : à l'ombre, il reçoit
// davantage du ciel (ses assises et son grain se lisent), un peu réchauffé.
bool cl_gra = vMat > 30.5 && vMat < 31.5;
float cl_omb = 1.0 - smoothstep( 0.0, 0.2, dot( reflectedLight.directDiffuse, vec3( 0.333 ) ) / max( dot( diffuseColor.rgb, vec3( 0.333 ) ), 0.05 ) );
// (01/01/2027) Le rebond du sol : une façade à l'ombre (les façades nord de la Levée, à 11 h) ne recevait que le bleu du
// ciel, et sortait sombre et gris-vert à côté du pignon au soleil. Ce qui est debout, dehors, de jour, là où le soleil ne
// donne pas, reçoit en plus la lumière chaude que renvoient le sol et les murs d'en face (les maisons blanches : autant,
// sans teinte ; le granit a déjà la sienne) ; rien au soleil, rien la nuit, rien dedans.
vec3 cl_reb = vec3( 0.62, 0.5, 0.34 );
if ( cl_gra || ( ( ( vMat > 0.5 && vMat < 1.5 ) || ( vMat > 29.5 && vMat < 30.5 ) ) && vColor.r > 0.7 && vColor.b > vColor.r * 1.035 ) ) {
  irradiance *= mix( vec3( 1.0 ), cl_gra ? mix( vec3( 1.0 ), vec3( 2.0, 1.86, 1.66 ), cl_ton ) : vec3( 1.09, 1.015, 0.905 ), cl_omb );
  cl_reb = cl_gra ? vec3( 0.0 ) : vec3( 0.5 );
}
vec3 cl_nr = ( vec4( geometryNormal, 0.0 ) * viewMatrix ).xyz;
irradiance *= 1.0 + cl_reb * ( cl_omb * ( 1.0 - cl_nr.y * cl_nr.y ) * cl_ton * ( 1.0 - uNuit ) );
#if CL_NIVEAU > 1
if ( uPano > 0.5 ) {
  vec3 cl_nc = ( vec4( geometryNormal, 0.0 ) * viewMatrix ).xyz;
  cl_nc = normalize( cl_nc + vec3( 0.0, 0.35, 0.0 ) );
  vec3 cl_i = textureLod( tCiel, vec2( atan( cl_nc.z, cl_nc.x ) * 0.1591549, asin( cl_nc.y ) * 0.3183099 + 0.5 ), 5.3 ).rgb, cl_m = textureLod( tCiel, vec2( 0.5, 0.75 ), 6.0 ).rgb;
  // (29/12/2026 : sa clarté surtout, un peu de sa teinte ; au bleu du zénith en entier, les murs blancs à l'ombre et l'enrobé viraient au bleu)
  vec3 cl_q = clamp( cl_i / max( cl_m, vec3( 0.004 ) ), 0.6, 1.6 ); cl_q = mix( vec3( dot( cl_q, vec3( 0.3, 0.59, 0.11 ) ) ), cl_q, 0.4 );
  irradiance *= mix( vec3( 1.0 ), cl_q, 0.5 * cl_ton );
}
#endif
#if CL_NIVEAU > 1 && defined( USE_SHADOWMAP ) && defined( SHADOWMAP_TYPE_PCF_SOFT ) && NUM_DIR_LIGHT_SHADOWS > 0
if ( CL_TRANS > 0.0 && uFin > 0.5 ) {
  // La lumière qui traverse les feuilles et l'herbe (27/12/2026, « subsurface scattering ») : à contre-jour, elles
  // s'allument, plus jaunes ; d'autant moins que la lumière a traversé d'épaisseur (cl_epais, lue dans la carte d'ombre)
  vec3 L = directionalLights[ 0 ].direction;
  // (ce qui est vert seulement : le bois des ceps et les sarments sont aussi du type feuillage)
  float vert = smoothstep( 0.95, 1.35, diffuseColor.g / max( diffuseColor.r, 0.004 ) );
  float face = pow( saturate( dot( geometryViewDir, - normalize( L + geometryNormal * 0.35 ) ) ), 3.0 );
  reflectedLight.directDiffuse += directionalLights[ 0 ].color * BRDF_Lambert( diffuseColor.rgb ) * vec3( 1.15, 1.05, 0.45 )
    * ( CL_TRANS * ( 0.22 * saturate( 0.2 - dot( geometryNormal, L ) ) + 0.7 * face ) * vert * exp( - 3.5 * cl_epais ) * cl_ton * ( 1.0 - 0.7 * uNeige ) );
}
#endif`)
      // (le sol ciré : l'image du miroir est déjà en tons d'écran ; un peu en face, beaucoup en rasant ; floue avec la distance)
      .replace('#include <fog_fragment>', '#include <fog_fragment>' + (o.cire ? `
if ( uMiroir > 0.5 ) {
  vec4 q = uMatMiroir * vec4( vPosM, 1.0 ); vec2 uv = q.xy / q.w, e = vec2( 0.0016, 0.004 ), d = cl_bosse.xz * 0.02; vec3 v = normalize( cameraPosition - vPosM );
  vec3 mi = ( texture2D( tMiroir, uv + d ).rgb * 2.0 + texture2D( tMiroir, uv + d + e ).rgb + texture2D( tMiroir, uv + d - e ).rgb + texture2D( tMiroir, uv + d + vec2( e.x, - e.y ) ).rgb + texture2D( tMiroir, uv + d - vec2( e.x, - e.y ) ).rgb ) / 6.0;
  gl_FragColor.rgb = mix( gl_FragColor.rgb, mi, 0.12 + 0.5 * pow( 1.0 - max( v.y, 0.0 ), 3.0 ) );
}` : ''))
      // (la grille des chariots : au tout début, juste après diffuseColor)
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>' + (o.grille ? GLSL_GRILLE : ''))
      // (les lampes des intérieurs, allumées le jour : là où le soleil n'entre pas, definirInterieur)
      .replace('#include <aomap_fragment>', '#ifdef CL_INTERIEUR\ntotalEmissiveRadiance += vec3( 1.0, 0.82, 0.5 ) * cl_lampeJ * ( 1.0 - cl_dehors );\n#endif\n' + '#include <aomap_fragment>');
  };
  const cle = 'cl-' + (attr ? 'attr' : typeFixe) + (vent ? '-v' : '') + (vs0 ? '-s' : '') + (o.teinteFeuillage ? '-t' : '') + (o.ondule ? '-o' : '') + (o.chai ? '-chai' : '') + (o.adoucir ? '-a' : '') + (o.fondu ? '-f' : '') + (o.grille ? '-g' : '') + (o.roche ? '-r' : '') + (o.tuf ? '-tuf' : '') + (o.cire ? '-cire' : '') + (o.taille ? '-ta' : '');
  m.customProgramCacheKey = () => cle + '-n' + NIVEAU;
  return m;
}
// Matière pour des instances (vignes, arbres) : type fixe, couleur par instance ou unique
export const matiere = (type, couleur, parSommet, o) => detailler(new THREE.MeshLambertMaterial({ flatShading: true, vertexColors: !!parSommet, ...(couleur ? { color: couleur } : {}) }), type, o);

// Une seule matière pour presque tout le décor : couleurs et types portés par les sommets.
export const MAT = detailler(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
// Des instances (caisses, palox, cartons, bouteilles, moineaux) et des maillages à peau (les vélos qui roulent) prennent
// aussi MAT : chacune de ces deux sortes reçoit sa jumelle (même shader, même clé de programme : rien de plus à compiler).
// three.js garde le programme en cours de chaque matière ; la même matière dessinée tour à tour sur un maillage simple, des
// instances et un maillage à peau refaisait à chaque fois le calcul de tous ses paramètres et de la clé de son programme
// (cinq fois par image, le quart de ce que le jeu jetait au ramasse-miettes : mesuré le 28/11/2026). Rien ne change à
// l'image.
for (const Classe of [THREE.InstancedMesh, THREE.SkinnedMesh]) {
  const jumelle = detailler(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  Object.defineProperty(Classe.prototype, 'material', { configurable: true, get() { return this.matiere_; }, set(m) { this.matiere_ = m === MAT ? jumelle : m; } });
}
// De même pour la passe d'ombre : three.js y dessine tout ce qui porte une ombre avec une seule matière de profondeur, dans
// l'ordre de la scène ; à chaque passage d'un maillage simple à des instances (avec ou sans couleur par instance), il en
// refaisait les paramètres et la clé du programme. Les instances ont les leurs (le même programme, déjà compilé ; les
// personnages, le chien et les vélos avaient déjà la leur). Rien ne change à l'image.
{
  const profondeur = () => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  const sans = profondeur(), avec = profondeur();
  Object.defineProperty(THREE.InstancedMesh.prototype, 'customDepthMaterial', { configurable: true,
    get() { return this.profondeur_ !== undefined ? this.profondeur_ : this.instanceColor ? avec : sans; }, set(m) { this.profondeur_ = m; } });
}
// Le terrain : la même, éclairée en lissant ses normales (les collines sans facettes).
export const MAT_SOL = detailler(new THREE.MeshLambertMaterial({ vertexColors: true }));
export const MAT_ROCHE = detailler(new THREE.MeshLambertMaterial({ vertexColors: true }), undefined, { roche: true }); // (la roche des Caves du domaine, seule à porter T.roche : souterrain.js)
// Les carrosseries des voitures (engins.js) : la même encore, ses normales lissées données par la géométrie (lisser : les
// galbes lisses, les arêtes vives gardées). Le même programme que le terrain (rien de plus à compiler) ; une matière à
// elle (three.js garde par matière ses paramètres : le terrain et les voitures ne se les disputent pas).
export const MAT_LISSE = detailler(new THREE.MeshLambertMaterial({ vertexColors: true }));
// L'intérieur du chai, la halle et le bureau (chai-interieur.js) : la seule matière qui porte ses matières et ses reflets
// (CL_CHAI : les types 48 et 250 à 255). Dans toutes les matières, ils allongeaient d'un cinquième la compilation à froid
// (cachée par le cache de shaders du système : elle se paie au premier dessin, pas au chargement).
export const MAT_CHAI = detailler(new THREE.MeshLambertMaterial({ vertexColors: true }), undefined, { chai: true });
// La même, pour les quartiers du décor qui contiennent des feuillages agités par le vent (attribut aVent).
// Les houppiers des arbres y sont arrondis (adoucir).
export const MAT_VENT = detailler(new THREE.MeshLambertMaterial({ vertexColors: true }), undefined, { ventSommets: true, adoucir: 0.72 });
// Vitres qu'on traverse du regard (cabine du van) : la même matière, transparente, vue des deux côtés, en une passe.
// Elle reflète le ciel comme les autres vitres et devient plus opaque en incidence rasante. Ne projette pas d'ombre.
export const MAT_VITRE = detailler(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true }), undefined, { transparente: true });
// Vitrines des boutiques : presque invisibles de face (on voit l'intérieur), réfléchissantes en biais
export const MAT_VITRINE = detailler(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true }), undefined, { transparente: 0.12 });
// Les fils tendus (le palissage des vignes, la ligne électrique de la départementale) : des lignes d'un pixel, sans
// anticrénelage. Un vrai fil ne couvre plus qu'une part de pixel dès quelques mètres : la ligne pleine, trop marquée,
// crénelée, grouillait en roulant (Teddy, 09/12/2026 : « je vois par exemple des sintillements quand on conduit »). Elle
// se fond dans ce qu'il y a derrière selon la part du pixel que couvrirait le fil (ep : son épaisseur, en mètres), jamais
// moins d'un quart ; pleine de près. uPix : l'angle d'un pixel, d'après la caméra et l'image (onBeforeRender).
const PIX_FIL = { value: 0.001 };
export function lignesFil(geo, couleur, ep) {
  const m = new THREE.LineBasicMaterial({ color: couleur, transparent: true, depthWrite: false });
  m.onBeforeCompile = sh => {
    sh.uniforms.uPixFil = PIX_FIL; sh.uniforms.uEpFil = { value: ep };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vDFil;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvDFil = length(mvPosition.xyz);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vDFil;\nuniform float uPixFil, uEpFil;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a *= clamp(uEpFil / (vDFil * uPixFil), 0.25, 1.0);');
  };
  m.customProgramCacheKey = () => 'fil';
  const l = new THREE.LineSegments(geo, m);
  l.onBeforeRender = (r, s, cam) => { if (cam.isPerspectiveCamera) PIX_FIL.value = 2 * Math.tan(cam.fov * Math.PI / 360) / (cam.zoom * r.getContext().drawingBufferHeight); };
  return l;
}
// Le grillage des chariots du supermarché (chariots.js) : dessiné dans le shader (GLSL_GRILLE) ; mêlé aux transparents (le
// fondu des fils), mais il écrit sa profondeur là où il y a du fil ; vu des deux côtés, en une passe ; sans ombre.
export const MAT_GRILLE = detailler(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, transparent: true, side: THREE.DoubleSide, forceSinglePass: true }), undefined, { grille: true });

const tmpC = new THREE.Color();

// Couleur (et type de matière) sur tous les sommets d'une géométrie. Les couleurs écrites en texte ne sont lues
// qu'une fois (des milliers de pièces partagent quelques dizaines de teintes).
const TEINTES = new Map();
function colorer(g, couleur, type) {
  if (typeof couleur === 'string') { let c = TEINTES.get(couleur); if (!c) TEINTES.set(couleur, c = new THREE.Color(couleur)); tmpC.copy(c); }
  else tmpC.set(couleur);
  const n = g.attributes.position.count, a = new Float32Array(n * 3), t = new Float32Array(n);
  const ty = type ?? (typeof couleur === 'string' ? TYPES.get(couleur.toLowerCase()) || 0 : 0);
  for (let i = 0; i < n; i++) { a[i * 3] = tmpC.r; a[i * 3 + 1] = tmpC.g; a[i * 3 + 2] = tmpC.b; t[i] = ty; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  g.setAttribute('aMat', new THREE.BufferAttribute(t, 1));
  return g;
}
function finir(g, couleur, type) {
  if (g.index) g = g.toNonIndexed();
  for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n);
  return colorer(g, couleur, type);
}

export const teinter = (g, c, type) => finir(g, c, type);

// Déplacer, tourner autour de la verticale : directement sur les sommets (les fonctions de three.js passent
// par une matrice 4 x 4 et recalculent les normales même pour une simple translation)
export function deplacer(g, x, y, z) {
  const p = g.attributes.position.array;
  for (let i = 0; i < p.length; i += 3) { p[i] += x; p[i + 1] += y; p[i + 2] += z; }
  g.boundingBox = null; g.boundingSphere = null;
  return g;
}
export function tournerY(g, a) {
  const co = Math.cos(a), si = Math.sin(a);
  for (const k of ['position', 'normal']) {
    const at = g.attributes[k];
    if (!at) continue;
    const v = at.array;
    for (let i = 0; i < v.length; i += 3) { const x = v[i], z = v[i + 2]; v[i] = x * co + z * si; v[i + 2] = z * co - x * si; }
  }
  g.boundingBox = null; g.boundingSphere = null;
  return g;
}

// Gabarits : les sommets d'une forme unité (pavé, cylindre, boule), dépliés une seule fois. Les milliers de pavés,
// cylindres et boules du décor et des personnages s'en déduisent par simple calcul, sans repasser par les classes
// de géométrie de three.js (démarrage nettement plus court, résultat identique).
const GAB = new Map();
function gabarit(cle, fab) {
  let g = GAB.get(cle);
  if (!g) { const s = fab(), d = s.index ? s.toNonIndexed() : s; g = { p: d.attributes.position.array, n: d.attributes.normal.array }; GAB.set(cle, g); }
  return g;
}
function geo(p, n, couleur, type) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(n, 3));
  return colorer(g, couleur, type);
}
// Boule unité à facettes (copie neuve, sans couleur), pour les formes déformées (têtes, cheveux)
export function icosa(detail) {
  const G = gabarit('s' + detail, () => new THREE.IcosahedronGeometry(1, detail)), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(G.p.slice(), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(G.n.slice(), 3));
  return g;
}

// Pavé centré en (x, y, z), tourné de ry autour de la verticale
export function B(w, h, d, c, x = 0, y = 0, z = 0, ry = 0) {
  const G = gabarit('b', () => new THREE.BoxGeometry(1, 1, 1)), N = G.p.length;
  const p = new Float32Array(N), n = new Float32Array(N), co = Math.cos(ry), si = Math.sin(ry);
  for (let i = 0; i < N; i += 3) {
    const px = G.p[i] * w, pz = G.p[i + 2] * d, nx = G.n[i], nz = G.n[i + 2];
    p[i] = px * co + pz * si + x; p[i + 1] = G.p[i + 1] * h + y; p[i + 2] = pz * co - px * si + z;
    n[i] = nx * co + nz * si; n[i + 1] = G.n[i + 1]; n[i + 2] = nz * co - nx * si;
  }
  return geo(p, n, c);
}
// Cylindre (axe y par défaut, 'x' ou 'z' pour le coucher). Même ordre de sommets que CylinderGeometry :
// le flanc, puis le couvercle du haut et celui du bas (absents si leur rayon est nul). bouts : les couvercles gardés
// (1 le haut, 2 le bas, 3 les deux ; 0 aucun : un tube dont les bouts sont cachés, contre une autre pièce).
export function C(rh, rb, h, seg, c, x = 0, y = 0, z = 0, axe = 'y', ry = 0, bouts = 3) {
  const G = gabarit('c' + seg, () => new THREE.CylinderGeometry(1, 1, 1, seg));
  const haut = rh > 0 && (bouts & 1), bas = rb > 0 && (bouts & 2);
  const nCote = seg * 6, nCap = seg * 3, nv = nCote + (haut ? nCap : 0) + (bas ? nCap : 0);
  const p = new Float32Array(nv * 3), n = new Float32Array(nv * 3), pente = (rb - rh) / h, co = Math.cos(ry), si = Math.sin(ry);
  let o = 0;
  const copier = (debut, fin, flanc) => {
    for (let k = debut; k < fin; k++, o += 3) {
      const i = k * 3, r = G.p[i + 1] > 0 ? rh : rb;
      let px = G.p[i] * r, py = G.p[i + 1] * h, pz = G.p[i + 2] * r, nx = G.n[i], ny = G.n[i + 1], nz = G.n[i + 2];
      if (flanc) { const l = Math.hypot(nx, pente, nz); nx /= l; ny = pente / l; nz /= l; }
      if (axe === 'x') { const a = -py, b = -ny; py = px; px = a; ny = nx; nx = b; }
      else if (axe === 'z') { const a = -pz, b = -nz; pz = py; py = a; nz = ny; ny = b; }
      // (tourné autour de la verticale une fois couché : un tuyau, une balle de foin, un cercle dans leur direction)
      if (ry) { const a = px * co + pz * si, b = nx * co + nz * si; pz = pz * co - px * si; px = a; nz = nz * co - nx * si; nx = b; }
      p[o] = px + x; p[o + 1] = py + y; p[o + 2] = pz + z;
      n[o] = nx; n[o + 1] = ny; n[o + 2] = nz;
    }
  };
  copier(0, nCote, true);
  if (haut) copier(nCote, nCote + nCap, false);
  if (bas) copier(nCote + nCap, nCote + 2 * nCap, false);
  return geo(p, n, c);
}
// Boule à facettes, déformable
export function S(r, c, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, detail = 0) {
  const G = gabarit('s' + detail, () => new THREE.IcosahedronGeometry(1, detail)), N = G.p.length;
  const p = new Float32Array(N), n = new Float32Array(N), kx = r * sx, ky = r * sy, kz = r * sz;
  for (let i = 0; i < N; i += 3) {
    p[i] = G.p[i] * kx + x; p[i + 1] = G.p[i + 1] * ky + y; p[i + 2] = G.p[i + 2] * kz + z;
    const nx = G.n[i] / sx, ny = G.n[i + 1] / sy, nz = G.n[i + 2] / sz, l = Math.hypot(nx, ny, nz) || 1;
    n[i] = nx / l; n[i + 1] = ny / l; n[i + 2] = nz / l;
  }
  return geo(p, n, c);
}
// Toit à deux pans sur des murs w x d dont le haut est en y, faîtage parallèle à x (ou à z si surZ), haut de ht. Un vrai
// toit : pans épais (ep) qui reposent sur les murs, débord à l'égout (egout) et aux rives (rive), dessous en voliges,
// tuiles faîtières ; les pignons sont des murs (couleur mur) dans le plan des murs. Rien ne laisse passer le jour entre
// les murs et le toit, quel que soit l'angle de vue. Rend les morceaux (à fusionner avec le reste du décor).
export function toit(w, d, ht, c, x = 0, y = 0, z = 0, surZ = false, o = {}) {
  if (surZ) [w, d] = [d, w];
  const e = o.egout ?? 0.4, r = o.rive ?? 0.22, ep = o.ep ?? 0.2;
  const a = w / 2, b = d / 2, A = a + r, E = b + e, k = ht / E;
  const yb = v => k * (b - Math.abs(v)), yh = v => yb(v) + ep; // dessous, dessus du pan
  const dessus = [], dessous = [], bords = [], pignons = [];
  // un quadrilatère p0..p3, tourné vers n (l'ordre des sommets est corrigé au besoin)
  const quad = (P, p0, p1, p2, p3, n) => {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2], vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    const sens = (uy * vz - uz * vy) * n[0] + (uz * vx - ux * vz) * n[1] + (ux * vy - uy * vx) * n[2];
    if (sens < 0) [p1, p3] = [p3, p1];
    P.push(...p0, ...p1, ...p2, ...p0, ...p2, ...p3);
  };
  for (const s of [1, -1]) {
    quad(dessus, [-A, yh(E), s * E], [A, yh(E), s * E], [A, yh(0), 0], [-A, yh(0), 0], [0, 1, s * k]);
    quad(dessous, [-A, yb(E), s * E], [A, yb(E), s * E], [A, yb(0), 0], [-A, yb(0), 0], [0, -1, -s * k]);
    quad(bords, [-A, yb(E), s * E], [A, yb(E), s * E], [A, yh(E), s * E], [-A, yh(E), s * E], [0, 0, s]); // égout
    for (const t of [1, -1]) quad(bords, [t * A, yb(E), s * E], [t * A, yb(0), 0], [t * A, yh(0), 0], [t * A, yh(E), s * E], [t, 0, 0]); // rives
    const tri = [s * a, 0, -b, s * a, 0, b, s * a, yb(0), 0];
    if (s < 0) pignons.push(...tri); else pignons.push(tri[3], tri[4], tri[5], tri[0], tri[1], tri[2], tri[6], tri[7], tri[8]);
  }
  const parts = [[dessus.concat(bords), c], [dessous, o.dessous || '#5a3f2b'], [pignons, o.mur || '#ebe0c6']].map(([P, coul]) => {
    const q = new THREE.BufferGeometry();
    q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    q.computeVertexNormals();
    return colorer(q, coul);
  });
  parts.push(B(2 * A + 0.04, 0.12, 0.3, o.faitiere || '#8c5a44', 0, yh(0) - 0.01, 0));
  for (const q of parts) { if (surZ) tournerY(q, Math.PI / 2); deplacer(q, x, y, z); }
  return parts;
}

// Attributs compactés pour la carte graphique, une fois la géométrie finie : normale sur 3 octets, couleur sur
// 3 ou 4 octets, type de matière et poids du vent sur 1 octet (au lieu de 4 octets par nombre). La mémoire des
// sommets est divisée par deux, et la carte graphique en lit deux fois moins à chaque image.
// Les normales ne servent qu'au décalage des ombres (l'éclairage à facettes les recalcule par pixel).
// Un attribut partagé par plusieurs géométries (morceaux du terrain) n'est compacté qu'une fois.
const COMPACTS = new WeakMap();
export function compacter(g) {
  const a = g.attributes, octets = (src, Type, k) => {
    const d = new Type(src.length);
    for (let i = 0; i < src.length; i++) { const v = src[i]; d[i] = Math.round((v > 1 ? 1 : v < -1 ? -1 : v) * k); }
    return d;
  };
  const remplacer = (nom, fab) => {
    const at = a[nom];
    if (!at || !(at.array instanceof Float32Array)) return;
    let c = COMPACTS.get(at);
    if (!c) COMPACTS.set(at, c = fab(at));
    g.setAttribute(nom, c);
  };
  remplacer('normal', at => new THREE.BufferAttribute(octets(at.array, Int8Array, 127), 3, true));
  remplacer('color', at => new THREE.BufferAttribute(octets(at.array, Uint8Array, 255), at.itemSize, true));
  remplacer('aVent', at => new THREE.BufferAttribute(octets(at.array, Uint8Array, 255), 1, true));
  remplacer('aMat', at => new THREE.BufferAttribute(Uint8Array.from(at.array), 1));
  return g;
}

// Intérieurs où le soleil n'entre pas (le chai, l'entrepôt de l'imprimeur, les bureaux de Solumatic) : dans chaque boîte
// (min, max), la lumière directe du soleil est coupée (la carte d'ombre plongerait tout dans le noir sous le toit) et des
// lampes éclairent (lampes : [x, y, z], de la couleur de la boîte : suspensions chaudes du chai, néons froids de
// l'entrepôt) ; le ciel n'y donne qu'un peu (fond). Toutes les matières éclairées passent par ce morceau de shader de
// three.js : personnages, véhicules et décor sont éclairés pareil. Fondu de 25 cm aux murs. Une boîte peut avoir ses
// pièces (pieces : [{ x0, x1, z0, z1, lampes }]) : une pièce n'est éclairée que par ses lampes (la lumière ne traverse pas
// les cloisons), le reste par celles de la boîte ; force et portee règlent les lampes (force / (1 + d² portee)) ; relief :
// les faces tournées vers le haut un peu plus claires que celles d'en dessous (les meubles ont du modelé). Un seul appel,
// avec toutes les boîtes, avant la compilation des shaders. boites : [{ min, max, lampes, couleur, fond, force, portee,
// pieces, relief, nuit, vie }].
let TABLE = null;
// (01/01/2027) La lumière du jour d'une boîte `vie` retouchée en jeu (les bureaux de Solumatic : elle suit l'heure et le
// temps) : on récrit dans la table ce que le shader y lit, sans toucher à son texte. fond : [r, v, b] (le jour) ; couleur(p) :
// la couleur de la source p (celle donnée dans jours), ou rien pour la laisser. La table n'est renvoyée que si elle change.
export function jourInterieur(table, fond, couleur) {
  if (!TABLE || table.boite === undefined) return;
  const D = TABLE.D; let change = false;
  const poser = (o, c) => { for (let i = 0; i < 3; i++) { const v = Math.round(c[i] * 100) / 100; if (D[o + i] !== v) { D[o + i] = v; change = true; } } };
  if (fond) poser((table.boite * 4 + 1) * 4, fond);
  for (const [l, p] of table.jours) { const c = couleur(p); if (c) poser((TABLE.lum + l * 3 + 1) * 4, c); }
  if (change) TABLE.t.needsUpdate = true;
}
export function definirInterieur(toutes) {
  // (b.sommet : une boîte éclairée au sommet, les Caves du domaine, souterrain-plan.js glsl : rien au pixel qu'un produit
  // scalaire ; dedans : la part du dedans, cl_vE.a, interpolée d'un sommet à l'autre)
  const boites = toutes.filter(b => !b.sommet), som = toutes.find(b => b.sommet)?.sommet;
  const C = THREE.ShaderChunk, v = p => `vec3(${p.map(n => n.toFixed(2)).join(', ')})`, f = n => n.toFixed(3);
  // (une boîte peut avoir une forme : une expression GLSL de cl_pm, la distance au volume, négative dedans, calculée
  // seulement dans la boîte ; le tunnel de la Garenne et son virage : tunnel.js)
  // (b.nuit : une pièce que le jour éclaire par sa porte et sa fenêtre, et sa lampe la nuit seulement, le bureau du chai :
  // la boîte n'existe qu'avec la nuit, cl_nuitL)
  const fin = (b, i) => `${b.simple && b.simple.nuit ? `\n#ifndef CL_CHAI\n cl_k${i} = mix( 1.0, cl_k${i}, cl_nuitL );\n#endif\n` : ''}${b.nuit ? ` cl_k${i} = mix( 1.0, cl_k${i}, cl_nuitL );` : ''} cl_dehors = min( cl_dehors, cl_k${i} ); if ( cl_k${i} < 1.0 ) cl_km |= ${1 << i};`;
  if (boites.length > 31) throw new Error('definirInterieur : 31 boîtes au plus (cl_km)');
  const dans = boites.map((b, i) => (b.forme
    ? `float cl_k${i} = 1.0; if ( all( greaterThan( cl_pm, ${v(b.min)} ) ) && all( lessThan( cl_pm, ${v(b.max)} ) ) ) cl_k${i} = smoothstep( -0.12, 0.12, ${b.forme} );`
    : `vec3 cl_d${i} = max( ${v(b.min)} - cl_pm, cl_pm - ${v(b.max)} ); float cl_k${i} = smoothstep( -0.12, 0.12, max( cl_d${i}.x, max( cl_d${i}.y, cl_d${i}.z ) ) );`) + fin(b, i));
  /* (31/12/2026) Les lampes de toutes les pièces, dans une petite table (tPieces) qu'une seule boucle lit. Écrites une à une dans
     le texte du shader, elles faisaient 46 Ko sur 165 dans chaque matière du jeu, et quatre cinquièmes de sa compilation au
     premier dessin : 1,8 s par matière sur un M1, 0,35 s sans elles (la première visite attendait 40 s). Mêmes nombres, mêmes
     arrondis : la même image. La table, en vec4 : les boîtes (4 chacune), les pièces (2), les lumières (3).
       boîte : [première pièce, nombre, vie, relief] [fond, allumage] [couleur, rebond] [fondNuit, 0]
       pièce : [x0, x1, z0, z1] [première lumière, nombre, 2^bit de l'interrupteur, part des lampes qui suit l'allumage]
       lumière : [x, y, z, force] [couleur, portée] [sorte (0 : lampe, 1 : jour, 2 : feu), 2^bit, 0, 0] */
  const T_B = [], T_P = [], T_L = [], n2 = L => L.map(n => +n.toFixed(2)), n3 = n => +n.toFixed(3); let maxP = 1, maxL = 1;
  const lampe = (p, k, col, por, sorte = 0, bit = 1) => T_L.push([...n2(p.slice(0, 3)), n3(k)], [...n2(col), n3(por)], [sorte, bit, 0, 0]);
  // (b.table : un objet que la boîte donne pour retoucher sa lumière du jour en jeu, jourInterieur : le rang de la boîte, et
  // pour chaque source du jour, sa place dans les lumières et la source elle-même)
  const enTable = b => {
    if (b.table) { b.table.boite = T_B.length / 4; b.table.jours = []; }
    const p0 = T_P.length / 2, coul = b.couleur || [1.0, 0.86, 0.68];
    for (const q of [...(b.pieces || []), b]) {
      const def = q === b, l0 = T_L.length / 3, bit = b.vie ? 2 ** q.bit : 1;
      if (b.vie) {
        for (const p of q.lampes || []) lampe(p, p[3] ?? b.force ?? 1.2, coul, b.portee ?? 0.4, 0, p[4] === undefined ? bit : 2 ** p[4]);
        for (const p of q.jours || []) { if (b.table) b.table.jours.push([T_L.length / 3, p]); lampe(p, p[3] ?? 1, b.jour, b.porteeJ ?? 0.22, 1); }
        if (q.feu) lampe(q.feu, q.feu[3] ?? 1.6, [1.0, 0.5, 0.2], 0.3, 2);
      } else for (const p of q.lampes) lampe(p, b.force ?? 1.5, coul, b.portee ?? 0.05);
      const nl = T_L.length / 3 - l0; maxL = Math.max(maxL, nl);
      T_P.push(def ? [-1e6, 1e6, -1e6, 1e6] : [q.x0, q.x1, q.z0, q.z1].map(n3), [l0, nl, bit, def ? 0.15 : 0]);
    }
    const np = T_P.length / 2 - p0; maxP = Math.max(maxP, np);
    T_B.push([p0, np, b.vie ? 1 : 0, b.relief ? 1 : 0], [...n2(b.fond || [0.5, 0.49, 0.47]), b.allumage ? 1 : 0], [...n2(coul), n3(b.rebond && !Array.isArray(b.rebond) ? b.rebond : 0.1)], [...n2(b.fondNuit || [0, 0, 0]), 0]);
  };
  // (b.allumage : les lampes de cette boîte suivent UNI.uLampes ; éteintes, les pièces dans la pénombre, des veilleuses
  // dans les couloirs : les lampes hors des pièces, à 15 %)
  // (b.vie : une maison habitée, maison.js. La lumière y a du modelé (chaque source éclaire les faces tournées vers elle), le
  // jour entre par les fenêtres (jours : [x, y, z] juste derrière chaque vitre, éteintes avec la nuit, cl_nuitL), chaque pièce
  // a son interrupteur (bit : son rang dans la partie entière de uLampes, que maison.js écrit tant qu'on voit l'intérieur) et
  // (une lampe de la pièce d'à côté, vue par une grande baie : son propre interrupteur en cinquième valeur)
  // le feu de la cheminée danse (feu : [x, y, z], sa force dans la partie décimale de uLampes). Aucun uniforme de plus.)
  // La lumière d'une boîte : sa pièce (la première qui contient le point, la dernière est tout le reste), puis ses lumières.
  const pieces = () => `
#ifndef CL_CHAI
  // (cl_km : un bit par boîte où l'on est. Un tableau des cl_k les gardait tous en mémoire à chaque pixel, dehors compris :
  // 2,5 ms de carte graphique par image)
  for ( int i = 0; i < ${boites.length}; i ++ ) if ( ( cl_km >> i & 1 ) == 1 ) {
    vec4 B = cl_tp( i * 4 ), Bf = cl_tp( i * 4 + 1 ), Bc = cl_tp( i * 4 + 2 );
    int r = int( B.x ), r1 = r + int( B.y ) - 1;
    for ( int j = 0; j < ${maxP}; j ++ ) { if ( r >= r1 ) break; vec4 q = cl_tp( ${T_B.length} + r * 2 ); if ( cl_pm.x > q.x && cl_pm.x < q.y && cl_pm.z > q.z && cl_pm.z < q.w ) break; r ++; }
    vec4 P = cl_tp( ${T_B.length} + r * 2 + 1 ); int l = ${T_B.length + T_P.length} + int( P.x ) * 3, l1 = l + int( P.y ) * 3;
    bool vie = B.z > 0.5; float cl_b = 0.0; vec3 cl_a = vec3( 0.0 );
    for ( int j = 0; j < ${maxL}; j ++ ) {
      if ( l >= l1 ) break;
      vec4 L = cl_tp( l ), C = cl_tp( l + 1 ); vec3 d = L.xyz - cl_pm; float q = dot( d, d ), k = L.w / ( 1.0 + q * C.w );
      if ( vie ) {
        vec2 S = cl_tp( l + 2 ).xy;
        k *= S.x < 0.5 ? step( 0.5, mod( floor( uLampes / S.y ), 2.0 ) ) : S.x < 1.5 ? 1.0 - cl_nuitL : fract( uLampes );
        cl_a += C.rgb * ( k * ( 0.4 + 0.6 * max( dot( cl_n, d ) * inversesqrt( q + 0.0001 ), 0.0 ) ) );
      } else cl_b += k;
      l += 3;
    }
    if ( vie ) cl_l += mix( Bf.rgb, cl_tp( i * 4 + 3 ).rgb, cl_nuitL ) * cl_r + cl_a + Bc.rgb * ( step( 0.5, mod( floor( uLampes / P.z ), 2.0 ) ) * Bc.a );
    else {
      float u = Bf.a > 0.5 ? min( uLampes, 1.0 ) : 1.0; // (dans la maison, uLampes porte aussi ses interrupteurs : b.vie)
      cl_l += ( Bf.rgb * ( Bf.a > 0.5 ? mix( 0.45, 1.0, u ) : 1.0 ) + Bc.rgb * ( cl_b * ( Bf.a > 0.5 ? mix( P.w, 1.0, u ) : 1.0 ) ) ) * ( B.w > 0.5 ? cl_r : 1.0 );
    }
  }
#endif
`;
  // (28/12/2026) chai : la halle du chai et son bureau (chai-interieur.js, qui donne ces nombres). Le jour y vient du dehors tel
  // qu'il est, d'après les lumières de la scène (l'heure, le temps qu'il fait, la nuit : aucun uniforme de plus).
  //   porte { x, y0, y1, z0, z1 } : une ouverture à l'ouest par où entre le vrai soleil : son rayon, au bord de plus en plus
  //     flou, coupé par la carte d'ombre (les vantaux, le véhicule, les gens y font leur ombre) ;
  //   rais : pareil, sans la carte d'ombre (les fenêtres, bouchées dans le volume du bâtiment ; meneau : leur croisée) ;
  //   ciel [{ min, max, n, k, p }] : le ciel par une ouverture (sa plus proche partie éclaire, et de face, n) ;
  //   rebond [x, y, z, k] : le soleil renvoyé par le sol ; lampes : des suspensions à abat-jour (un cône) ; fond : ce qui reste.
  const S0 = SOLEIL, n0 = -1 / S0.x;
  // la tache de soleil d'une ouverture : le point remonté vers le soleil jusqu'au plan de l'ouverture (x = o.x)
  const rai = o => `{ float t = max( cl_pm.x - ${f(o.x)}, 0.0 ) * ${f(n0)}, w = 0.015 + 0.016 * t; vec2 q = cl_pm.yz + t * vec2( ${f(S0.y)}, ${f(S0.z)} ); float m = smoothstep( ${f(o.z0)} - w, ${f(o.z0)} + w, q.y ) * ( 1.0 - smoothstep( ${f(o.z1)} - w, ${f(o.z1)} + w, q.y ) ) * smoothstep( ${f(o.y0)} - w, ${f(o.y0)} + w, q.x ) * ( 1.0 - smoothstep( ${f(o.y1)} - w, ${f(o.y1)} + w, q.x ) );${o.meneau ? ` m *= 1.0 - clamp( 0.05 / ( w + 0.03 ), 0.0, 1.0 ) * ( 1.0 - smoothstep( 0.02, 0.03 + w, abs( q.y - ${f((o.z0 + o.z1) / 2)} ) ) );` : ''}`;
  const rais = boites.map((b, i) => (b.chai ? `if ( cl_k${i} < 1.0 ) { ${b.porte ? rai(b.porte) + ` cl_rai = 1.7 * m * ( 1.0 - cl_k${i} ); }` : ''} ${(b.rais || []).map(o => rai(o) + ' cl_fen = max( cl_fen, m ); }').join(' ')} }` : '')).join('');
  const tab = (n, L) => `vec3 ${n}[ ${L.length} ] = vec3[ ${L.length} ]( ${L.map(v).join(', ')} );`;
  const chai = b => `vec3 cl_a = vec3( 0.0 ), cl_ci = vec3( 0.0 ), cl_so = vec3( 0.0 );
    #if NUM_HEMI_LIGHTS > 0
    cl_ci = hemisphereLights[ 0 ].skyColor;
    #endif
    #if NUM_DIR_LIGHTS > 0
    cl_so = directionalLights[ 0 ].color;
    #endif
${tab('cl_cA', b.ciel.map(o => o.min))} ${tab('cl_cB', b.ciel.map(o => o.max))} ${tab('cl_cN', b.ciel.map(o => o.n))} ${tab('cl_cK', b.ciel.map(o => [o.k, o.p, 0]))}
    for ( int i = 0; i < ${b.ciel.length}; i ++ ) { vec3 d = clamp( cl_pm, cl_cA[ i ], cl_cB[ i ] ) - cl_pm; float q = dot( d, d ), iq = inversesqrt( q + 0.01 ); cl_a += cl_ci * ( cl_cK[ i ].x / ( 1.0 + q * cl_cK[ i ].y ) * max( - dot( d, cl_cN[ i ] ) * iq, 0.0 ) * ( 0.3 + 0.7 * max( dot( cl_n, d ) * iq, 0.0 ) ) ); }
    ${b.rebond ? `{ vec3 d = ${v(b.rebond.slice(0, 3))} - cl_pm; float q = dot( d, d ); cl_a += cl_so * vec3( 1.0, 0.9, 0.74 ) * ( ${f(b.rebond[3])} / ( 1.0 + q * 0.12 ) * ( 0.35 + 0.65 * max( dot( cl_n, d ) * inversesqrt( q + 0.01 ), 0.0 ) ) ); }` : ''}
${tab('cl_cL', b.lampes)}
    for ( int i = 0; i < ${b.lampes.length}; i ++ ) { vec3 d = cl_cL[ i ] - cl_pm; float q = dot( d, d ), iq = inversesqrt( q + 0.01 ); cl_a += ${v(b.couleur)} * ( ${f(b.force)} / ( 1.0 + q * ${f(b.portee)} ) * smoothstep( ${b.cone[0].toFixed(2)}, ${b.cone[1].toFixed(2)}, d.y * iq ) * ( 0.22 + 0.78 * max( dot( cl_n, d ) * iq, 0.0 ) ) ); }
    #if NUM_DIR_LIGHTS > 0
    cl_a += cl_so * ( cl_fen * max( dot( geometryNormal, directionalLights[ 0 ].direction ), 0.0 ) );
    #endif
    cl_l += mix( ${v(b.fond)}, ${v(b.fondNuit)}, cl_nuitL ) * ( 0.82 + 0.18 * cl_n.y + 0.08 * cl_n.x ) + cl_a;`;
  // (le modelé, le jour et les rais : la matière du chai seule. Ce qui y entre, les gens, les véhicules, garde l'éclairage
  // simple d'avant, b.simple ; et la matière du chai n'est que dans le chai)
  for (const b of boites) enTable(b.chai ? b.simple : b);
  const corps = [pieces(), ...boites.map((b, i) => (b.chai ? `\n#ifdef CL_CHAI\n  if ( cl_k${i} < 1.0 ) {\n    ${chai(b)}\n  }\n#endif\n` : ''))];
  {
    const T = [...T_B, ...T_P, ...T_L], h = Math.ceil(T.length / 64), D = new Float32Array(64 * h * 4); T.forEach((q, i) => D.set(q, i * 4));
    const t = new THREE.DataTexture(D, 64, h, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; t.clone = () => t; // (une seule pour toutes les matières)
    THREE.ShaderLib.lambert.uniforms.tPieces = { value: t };
    TABLE = { D, t, lum: T_B.length + T_P.length };
    C.lights_pars_begin = 'uniform highp sampler2D tPieces;\nvec4 cl_tp( int i ) { return texelFetch( tPieces, ivec2( i & 63, i >> 6 ), 0 ); }\n' + C.lights_pars_begin;
  }
  // (sous un toit, ni neige ni givre : cl_hiver ; les boîtes à forme, le tunnel, n'ont que de la chaussée)
  ABRIS = toutes.filter(b => !b.forme).map(b => `if ( all( greaterThan( vPosM, ${v(b.min)} ) ) && all( lessThan( vPosM, ${v(b.max)} ) ) ) return col;`).join('\n  ');
  if (boites.some(b => b.allumage || b.vie)) C.lights_pars_begin = 'uniform float uLampes;\n' + C.lights_pars_begin;
  if (som) { THREE.ShaderLib.lambert.uniforms.tCaves = { value: som.tex }; C.lights_pars_begin += '\n' + som.decl + '\n'; C.shadowmap_pars_vertex += '\n' + som.decl + '\n' + som.sommetPars + '\n'; C.shadowmap_vertex += '\n' + som.sommet(EXPOSITION.toFixed(2)) + '\n'; }
  const relief = boites.some(b => b.relief || b.vie) ? 'vec3 cl_n = ( vec4( geometryNormal, 0.0 ) * viewMatrix ).xyz; float cl_r = 0.86 + 0.1 * cl_n.y + 0.05 * cl_n.x - 0.03 * cl_n.z;' : '';
  C.lights_fragment_begin = C.lights_fragment_begin
    .replace('vec3 geometryPosition = - vViewPosition;', `vec3 geometryPosition = - vViewPosition;
#define CL_INTERIEUR
vec3 cl_pm = ( vec4( geometryPosition - viewMatrix[ 3 ].xyz, 0.0 ) * viewMatrix ).xyz;
float cl_dehors = ${som ? '1.0 - smoothstep( 0.0, 1.0, cl_vE.a )' : '1.0'};
// (la nuit, lue dans l'exposition : CustomToneMapping, plus haut)
#ifdef TONE_MAPPING
float cl_nuitL = clamp( toneMappingExposure - ${EXPOSITION.toFixed(2)}, 0.0, 1.0 );
#else
float cl_nuitL = 0.0;
#endif
int cl_km = 0;
${dans.join('\n')}
#ifdef CL_CHAI
float cl_rai = 0.0, cl_fen = 0.0; // (le soleil qui entre au chai)
${rais}
#define CL_SOLEIL max( cl_dehors, cl_rai )
#else
#define CL_SOLEIL cl_dehors
#endif
#ifdef TONE_MAPPING
cl_ton = cl_dehors;${som ? '\ncl_froid = 1.0 - cl_vE.a;' : ''}
#endif`)
    .replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );\n\t\tdirectLight.color *= CL_SOLEIL;')
    // tout à fait dedans, le soleil ne compte plus : la carte d'ombre n'y est pas lue
    .replace('receiveShadow CL_LU ) ? getShadow( directionalShadowMap', 'receiveShadow && CL_SOLEIL > 0.0 CL_LU ) ? getShadow( directionalShadowMap') + `
#if defined( RE_IndirectDiffuse )
if ( cl_dehors < 1.0 ) {
  vec3 cl_l = vec3( 0.0 );
  ${relief}
  ${corps.join('\n  ')}
  ${som ? `if ( cl_vE.a > 0.0 ) {
    ${som.pixel}
  }` : ''}
  irradiance = mix( cl_l, irradiance, cl_dehors ); // dedans : une pénombre neutre et les lampes, pas le ciel
}
#endif`;
}

// Géométrie indexée : les sommets identiques (même position, mêmes attributs) ne sont gardés qu'une fois. Sans index, la
// carte graphique calcule chaque sommet autant de fois qu'il touche de triangles (un coin de pavé : six fois) ; avec,
// elle réutilise le calcul. sansNormale : les normales ne servent qu'au décalage des ombres (l'éclairage à facettes est
// calculé par pixel) ; on fusionne donc les sommets des faces voisines d'une même pièce, puis on recalcule des normales
// moyennes. Les doublons d'une géométrie dépliée sont des copies exactes : on compare les bits des nombres (vue entière
// des tableaux), par hachage à adressage ouvert, sans arrondi, sans chaîne ni objet par sommet.
let TAB = new Int32Array(0);
// (la table de hachage, jusqu'à 4 Mo au plus gros maillage du décor, rendue une fois le monde construit : main.js ; elle se
// refait, à la taille qu'il faut, pour un personnage ou une voiture créés en jeu)
export function libererIndexeur() { TAB = new Int32Array(0); }
export function indexer(g, sansNormale = false) {
  if (g.index) return g;
  if (sansNormale) g.deleteAttribute('normal');
  const noms = Object.keys(g.attributes), A = noms.map(n => g.attributes[n]), na = A.length, nv = g.attributes.position.count;
  // tous les attributs vus comme des entiers 32 bits (bits des flottants ; octets recopiés) : un seul type de tableau,
  // le compilateur JavaScript spécialise la boucle
  const V = A.map(a => (a.array instanceof Float32Array ? new Uint32Array(a.array.buffer, a.array.byteOffset, a.array.length) : Uint32Array.from(a.array))), S = A.map(a => a.itemSize);
  const P = V[noms.indexOf('position')];
  let taille = 1024; while (taille < nv * 2) taille <<= 1;
  if (TAB.length < taille) TAB = new Int32Array(taille);
  TAB.fill(-1, 0, taille);
  const masque = taille - 1, uniques = new Int32Array(nv), index = new Uint32Array(nv);
  let nu = 0;
  for (let i = 0; i < nv; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    // les flottants « ronds » ont leurs bits de poids faible à zéro : on brasse (finaliseur de murmur) avant de garder ceux-là
    let h = Math.imul(x ^ (x >>> 16), 0x2c1b3c6d) ^ Math.imul(y ^ (y >>> 15), 0x297a2d39) ^ Math.imul(z ^ (z >>> 13), 0x5bd1e995), u;
    h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h &= masque;
    for (;;) {
      u = TAB[h];
      if (u < 0) break;
      const j = uniques[u];
      let ok = P[j * 3] === x && P[j * 3 + 1] === y && P[j * 3 + 2] === z;
      for (let k = 0; ok && k < na; k++) {
        const v = V[k], s = S[k], a = i * s, b = j * s;
        for (let c = 0; c < s; c++) if (v[a + c] !== v[b + c]) { ok = false; break; }
      }
      if (ok) break;
      h = (h + 1) & masque;
    }
    if (u < 0) { u = nu++; uniques[u] = i; TAB[h] = u; }
    index[i] = u;
  }
  for (let k = 0; k < na; k++) {
    const a = A[k], s = a.itemSize, src = a.array, dst = new src.constructor(nu * s);
    for (let u = 0; u < nu; u++) { const o = uniques[u] * s; for (let j = 0; j < s; j++) dst[u * s + j] = src[o + j]; }
    g.setAttribute(noms[k], new THREE.BufferAttribute(dst, s, a.normalized));
  }
  g.setIndex(new THREE.BufferAttribute(nu < 65536 ? Uint16Array.from(index) : index, 1));
  if (sansNormale) {
    // normales moyennes (somme des normales des faces, pondérées par leur aire), directement sur les tableaux
    const p = g.attributes.position.array, n = new Float32Array(nu * 3);
    for (let t = 0; t < nv; t += 3) {
      const a = index[t] * 3, b = index[t + 1] * 3, c = index[t + 2] * 3;
      const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      n[a] += nx; n[a + 1] += ny; n[a + 2] += nz; n[b] += nx; n[b + 1] += ny; n[b + 2] += nz; n[c] += nx; n[c + 1] += ny; n[c + 2] += nz;
    }
    for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; }
    g.setAttribute('normal', new THREE.BufferAttribute(n, 3));
  }
  return g;
}
// (27/12/2026, le lot du moteur) Les morceaux fondus rendent leurs tableaux : ils ne servent plus (la fusion les a
// recopiés), mais les listes qui les portent restent souvent vivantes, retenues par une fermeture du constructeur (un
// dessin de l'atlas, une collision posée plus tard, un accesseur rendu au jeu : toutes les variables d'une fonction
// partagent le même contexte). Mesuré sur la page du 27/12/2026 : 131 000 tableaux et 70 Mo de mémoire restaient ainsi
// après le démarrage, pour rien. Un morceau fondu ne se refond pas (mergeGeometries le refuserait : rien ne le faisait).
// Les cheminées : souche(g) marque un pot ; sa place dans le monde est relevée quand il est fondu dans le décor (fumees.js)
export const SOUCHES = [];
export const souche = g => { g.userData.souche = true; return g; };
export function fusion(liste) {
  for (const x of liste) if (x.userData.souche) { x.computeBoundingBox(); const b = x.boundingBox; SOUCHES.push([(b.min.x + b.max.x) / 2, b.max.y, (b.min.z + b.max.z) / 2]); }
  const g = mergeGeometries(liste, false);
  if (g) for (const x of liste) { x.dispose(); x.attributes = {}; x.index = null; }
  return g;
}
// Les façades vues de loin (26/12/2026 ; Teddy : « voir de loin les détails et les bâtiments ») : dans des listes de pièces, les
// panneaux plaqués sur les murs (fenêtres, volets, portes, vitrines : des boîtes de moins de 20 cm d'épaisseur et d'au moins
// un demi-mètre carré), réduits à leurs deux grandes faces, quatre triangles au lieu de douze. Pour la silhouette d'un
// quartier, qui n'avait que ses murs et ses toits : au-delà de 110 m, des maisons aveugles. À appeler avant fusion.
export function facades(...listes) {
  const L = [];
  for (const l of listes) for (const g of l) {
    const a = g.attributes, P = a.position;
    if (g.index || !P || P.count !== 36) continue;
    // (B : six faces de six sommets, +x, -x, +y, -y, +z, -z ; les trois côtés, d'une face à celle d'en face)
    const p = P.array, cote = f => { let x = 0, y = 0, z = 0; for (let i = 0; i < 6; i++) { const q = (f * 6 + i) * 3, r = q + 18; x += p[q] - p[r]; y += p[q + 1] - p[r + 1]; z += p[q + 2] - p[r + 2]; } return Math.hypot(x, y, z) / 6; };
    const w = cote(0), h = cote(2), d = cote(4), u = Math.max(w, d);
    if (Math.min(w, d) > 0.2 || h < 0.4 || u < 0.4 || h * u < 0.55 || u > 14) continue;
    const i0 = w < d ? 0 : 24, n = new THREE.BufferGeometry();
    for (const nom in a) { const t = a[nom]; n.setAttribute(nom, new THREE.BufferAttribute(t.array.slice(i0 * t.itemSize, (i0 + 12) * t.itemSize), t.itemSize, t.normalized)); }
    L.push(n);
  }
  return L;
}
// Place une liste de géométries locales (façade vers +z) à (x, z) avec une rotation (et à la hauteur y)
export function poser(liste, x, z, rot, dest, y = 0) {
  for (const g of liste) { if (rot) tournerY(g, rot); deplacer(g, x, y, z); dest.push(g); }
}
// Des morceaux d'une géométrie indexée, montrés ou cachés un à un sans appel de dessin de plus (mission 4 : le parvis du chai
// rangé, le décor de la fête installé meuble par meuble, le matériel du comité des fêtes pièce par pièce) : caché, un morceau
// a tous ses indices sur un même sommet (des triangles vides) ; seule sa plage repart à la carte graphique (addUpdateRange).
// geo : indexée ; offs : où commence chaque morceau dans l'index (offs[k] à offs[k + 1]) ; vu : montrés au départ.
export class Plages {
  constructor(geo, offs, vu = true) {
    this.geo = geo; this.offs = offs; this.n = offs.length - 1; this.orig = geo.index.array.slice(); this.vu = new Array(this.n).fill(true); this.nVu = this.n;
    if (!vu) for (let k = 0; k < this.n; k++) this.voir(k, false);
  }
  voir(k, vu) {
    if (this.vu[k] === vu) return;
    this.vu[k] = vu; this.nVu += vu ? 1 : -1;
    const ix = this.geo.index, a = ix.array, i0 = this.offs[k], n = this.offs[k + 1] - i0;
    if (!n) return;
    if (vu) a.set(this.orig.subarray(i0, i0 + n), i0); else a.fill(this.orig[i0], i0, i0 + n);
    ix.addUpdateRange(i0, n); ix.needsUpdate = true;
  }
  tout(vu) { for (let k = 0; k < this.n; k++) this.voir(k, vu); }
}
// une liste de listes de géométries (non indexées) fusionnée, indexée et compactée, avec ses plages (un morceau par liste)
export function geoPlages(listes) {
  const L = [], offs = [0];
  for (const l of listes) { let n = 0; for (const g of l) { n += g.attributes.position.count; L.push(g); } offs.push(offs[offs.length - 1] + n); }
  return { geo: compacter(indexer(fusion(L), true)), offs };
}

// (01/01/2027) Une barrique bombée, pour celles qu'on voit de près hors du domaine (hameaux, faubourg de la Croix, caves ;
// avant, des cylindres droits) : trois troncs de cône (les bouts du milieu jamais dessinés) et deux cercles de fer.
// Rend [le fût (du bois), les cercles] ; (x, y, z) : son milieu ; axe 'y' debout, 'z' ou 'x' couchée, tournée de ry.
export function futBombe(c, x, y, z, axe = 'y', ry = 0, r = 0.3, l = 0.92, fer = '#3a3a3e') {
  const ux = axe === 'y' ? 0 : axe === 'z' ? Math.sin(ry) : Math.cos(ry), uy = axe === 'y' ? 1 : 0, uz = axe === 'y' ? 0 : axe === 'z' ? Math.cos(ry) : -Math.sin(ry);
  const P = s => [x + ux * s, y + uy * s, z + uz * s], re = r * 0.85, G = [], F = [];
  // (C : rh du côté des grandes coordonnées le long de y et de z, des petites le long de x)
  const k = axe === 'x' ? -1 : 1;
  G.push(teinter(C(r, re, l * 0.34, 12, c, ...P(-k * l * 0.33), axe, ry, 2), c, T.bois), teinter(C(r, r, l * 0.32, 12, c, ...P(0), axe, ry, 0), c, T.bois), teinter(C(re, r, l * 0.34, 12, c, ...P(k * l * 0.33), axe, ry, 1), c, T.bois));
  for (const s of [-0.36, 0.36]) F.push(C(r * 0.93 + 0.008, r * 0.93 + 0.008, 0.045, 12, fer, ...P(l * s), axe, ry, 0));
  return [G, F];
}
