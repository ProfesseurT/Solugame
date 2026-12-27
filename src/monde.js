// Le monde : un village de la Loire, son domaine, ses vignes au repos de décembre et les collines,
// à l'heure dorée. Tout est construit en code au chargement (aucun fichier à télécharger).
// Le décor fixe est fusionné par quartiers (et par secteurs au loin) : l'élagage hors champ
// et hors de la zone d'ombre ne dessine que ce qui sert.
import { blancDe, HABITATIONS } from './blancs.js'; // les maisons blanches
import { construireCaves } from './caves.js'; // les caves de tuffeau, celle qu'on visite
import * as THREE from 'three';
import { B, C, S, toit, teinter, fusion, poser, deplacer, tournerY, indexer, definirInterieur, abriter, MAT_VITRINE, MAT, MAT_VENT, MAT_SOL, matiere, detailler, T, SOLEIL, GLSL_BRUME, UNI, texturePeinte, geoPlages, Plages, cheminTrace, lignesFil, RENDU, GLSL_TAILLE } from './modeles.js';
import { hasard, lisse, assombrir, bruit, hache, angle, nomDomaine, domaine } from './outils.js';
import { Atelier, camion, figer, voiture, housseSport } from './engins.js';
import { chariot } from './remorque.js';
import { SOLU, K as K_SOLU, ENTREE, FEN, FENETRES, BAIE, VOLETS as VOLETS_SOLU, VITRINES, PORTE_ATELIER, PORTE_ATLAS, interieurSolumatic, panneauxSolumatic } from './solumatic.js';
import { logoSolumatic } from './logo.js';
import { construireJardin } from './jardin.js';
import { rangeVelos, veloSeul, GARES } from './velos.js';
import { lod } from './lod.js';
import { construireQuartier, dansQuartier, velosQuartier } from './quartier.js'; // le quartier des Varennes, derrière le domaine
import { construireTunnel } from './tunnel.js'; // la route de la Garenne et son tunnel, de la placette des Varennes à la départementale
import { construireCooperative } from './cooperative.js'; // la cave coopérative et sa CUMA, au nord des Varennes
import { construireFaubourgs } from './faubourgs.js'; // (26/12/2026) les faubourgs du sud-ouest : le Faubourg des Carriers, la Croix-Verte
import { construireNord } from './nord.js'; // (27/12/2026) le nord de la ville : la rue des Hauts, les Hauts du Bourg, la Garenne
import { construireClos, raccorder } from './clos.js'; // (27/12/2026) le Clos du Bourg : la rue du Pressoir, la rue des Treilles, leurs maisons, le square
import { construireCroix } from './croix.js'; // (28/12/2026) le faubourg de la Croix : l'entrée de ville, au nord de la départementale, de l'allée du domaine au calvaire
import { construireRiveSud } from './rivesud.js'; // (27/12/2026) le pont, la rive d'en face et sa falaise, la voie verte
import { construireSouterrain } from './souterrain.js'; // (28/12/2026) les Caves du domaine, creusées dans la falaise de la rive sud
import { construireNationale } from './nationale.js'; // (29/12/2026) la départementale jusqu'au bout du monde
import { construireLoire, raccorderLoire } from './loire.js'; // (27/12/2026) la Loire, la levée et ses maisons, la varenne
import { construireIlot, noeud } from './ilot.js'; // (28/12/2026) l'îlot des Vendangeurs : la rue des Sarments, la rue de la Serpette, la médiathèque, la place de l'Échiquier
import { construireMidi } from './midi.js'; // (27/12/2026) le Midi : le boulevard, de la Croix-Verte à l'avenue du Stade, ses habitations, ses jardins ouvriers
import { construireServices } from './services.js'; // les services de la commune : la place du Marché, la rocade est, la station, les secours, la maison de santé, le stade
import { construireHameaux } from './hameaux.js'; // les hameaux du nord : les Caves-Blanches, le Clos des Varennes
import { construireEglise } from './eglise.js';
import { construireVieuxBourg } from './vieuxbourg.js'; // (le quartier ancien autour de l'église)
import { construireBornes } from './bornes.js'; // (les bornes de recharge des voitures électriques)
import { construireBosses } from './bosses.js'; // (les bosses où l'on saute : relief.js BOSSES)
import { construireNoel } from './noel.js'; // Noël au village : le sapin de la place, les guirlandes, les couronnes, leurs lumières
import { construireHiver } from './hiver.js'; // les cheminées qui fument, les traces dans la neige, le bonhomme de neige
import { interieurMaison, porteMaison, dansMaison, CHATIERE as CHATIERE_MAISON, MONDE_MAISON, ETAGE as ETAGE_MAISON } from './maison.js'; // la maison du domaine, visitable // l'église Saint-Vincent, à l'est de la place
import { materielPiste } from './piste.js';
import { creerCiel } from './ciel.js'; // le ciel, ses nuages, le soleil et la lune
import { arbreHiver, cedre, Ramures, Tapis } from './arbres.js'; // les arbres en décembre : la ramure nue, l'enveloppe des brindilles, les feuilles mortes, le cèdre
import { renversable, lier, MOBILIER } from './mobilier.js'; // les poteaux et les panneaux qu'on renverse en véhicule
import { naturelle, forme, sol, terrain, dalle, activerDalles, avantRoute, procheRoute, ZONE, GRILLE, FIN, ROUTE as TRACE, CHATEAU, COUR, DEMI, VERGE, reserve, dansZA, ZA, EST, GARENNE, dansGarenne, surGarenne, NORD, COOP, VIGNES_C, JC, aHameau, aCoteaux, aNord, aFaubourg, aRocade, COTEAUX, SOLS_Z, LIT, aLoire, NATIONALE, aNationale } from './relief.js';

export { SOLEIL };
export const BRUME = '#efb68a';
export const ECH = 1.5; // pixels par mètre sur le fond de la mini-carte
export const CARTE0 = 380, CARTE1 = 380; // le fond de la mini-carte va de -380 à 340 m (x et z) : la zone de jeu, la route du château, la zone d'activités, le tunnel de la Garenne
const TUF = '#ebe0c6', ARD = '#5d626e', ARD2 = '#686d78';

/* Le site de Solumatic (Teddy, 27/11/2026 : « y'a une route qui fait le tour du bureau avec des arbres de l'autre côté de la
   route et une clôture ») : autour du bâtiment (X0..X1, Z0..Z1 : SOLU, murs compris), le trottoir (2,5 m ; 3 m à l'est,
   devant l'entrée), une route de L mètres qui en fait le tour (o, e, n, s : les axes de ses côtés ; R : le rayon de ses
   virages, à l'axe), de l'autre côté les arbres, puis la clôture (cl) ; au sud, entre la route et la clôture, le parking (z
   de park[0] à park[1]).
   (27/12/2026, Teddy : « tu peux mettre Solumatic ailleurs aussi si elle est un peu trop collée à l'église ») Le site a
   déménagé d'un bloc aux Coteaux, à l'entrée est de la commune, au sud de la départementale (solumatic.js : XE, ZS ; relief.js :
   COTEAUX), le même à 61 m à l'est et 121,8 m au sud. On n'y entre plus par le sud (la rue de la zone) ni par le nord
   (l'accès arrière) mais par l'est, face à la porte d'entrée : la grille (porte : dans la clôture de l'est, z de z0 à z1)
   au bout de l'allée des Coteaux (voie : son axe, du carrefour de la route de la Garenne, sur la départementale, à la route
   du tour ; ax : l'axe de son premier tronçon, zv : la fin de sa ligne droite, rv : le rayon de son virage). rue : là où
   commence le tour (tourSolu), au sud. */
const SITE = (() => {
  const { x0, x1, z0, z1, ep } = SOLU, X0 = x0 - ep, X1 = x1 + ep, Z0 = z0 - ep, Z1 = z1 + ep, L = 6, R = 6;
  const o = X0 - 2.5 - L / 2, e = X1 + 3 + L / 2, n = Z0 - 2.5 - L / 2, s = Z1 + 2.5 + L / 2;
  const cl = { o: o - L / 2 - 4, n: n - L / 2 - 4, e: X1 + 20.7, s: s + L / 2 + 6.6 }, zg = n + 13.08, ax = GARENNE.carrefour.x, rv = 7, zv = zg - rv;
  const voie = [[ax, 13.5], [ax, zv]];
  for (let k = 1; k <= 6; k++) { const a = k / 6 * Math.PI / 2; voie.push([ax - rv + rv * Math.cos(a), zv + rv * Math.sin(a)]); }
  voie.push([cl.e, zg], [e, zg]);
  return { X0, X1, Z0, Z1, L, R, o, e, n, s, rue: x1 - 17.5, porte: { x: cl.e, z: zg, z0: zg - 3.15, z1: zg + 3.15, zp: zg - 4.65 }, voie, ax, zv, rv, park: [s + L / 2, s + L / 2 + 5], xp: [x1 - 27.2, x1 + 3.6], cl };
})();
// Le tour de la route, décalé de d vers l'extérieur (0 : son axe) : du milieu du côté sud (rue), vers l'est, les quatre
// virages (q segments par quart de tour), jusqu'au raccord ; des points [x, z]
function tourSolu(d = 0, q = 6) {
  const { o, e, n, s, R } = SITE, P = [[SITE.rue, s + d]];
  const arc = (cx, cz, a0, a1) => { for (let k = 0; k <= q; k++) { const a = (a0 + (a1 - a0) * k / q) * Math.PI / 180; P.push([cx + (R + d) * Math.cos(a), cz + (R + d) * Math.sin(a)]); } };
  arc(e - R, s - R, 90, 0); arc(e - R, n + R, 360, 270); arc(o + R, n + R, 270, 180); arc(o + R, s - R, 180, 90);
  P.push([SITE.rue, s + d]);
  return P;
}

// Relief : relief.js (plat dans la zone de jeu, collines autour, la colline du château et sa route)
export const hauteur = sol;

// Ordre de dessin des objets opaques : du plus proche au plus couvrant, pour que le test de
// profondeur écarte tôt les pixels cachés (sol dessiné après ce qui le recouvre, ciel en dernier).
export const ORDRE = { bati: 1, vegetal: 2, herbe: 3, sol: 4, ciel: 10, nuages: 11 };

// Rangement des géométries fixes par quartier de 64 m (secteurs d'angle au-delà de 195 m),
// puis fusion : un appel de dessin par quartier, élagué s'il est hors champ ou hors zone d'ombre.
// Boîte englobante (centre et demi-tailles) d'un objet qui projette une ombre, pour l'élagage fin de la passe d'ombre
const porteur = (obj, b) => ({ obj, cx: (b.min.x + b.max.x) / 2, cy: (b.min.y + b.max.y) / 2, cz: (b.min.z + b.max.z) / 2, hx: (b.max.x - b.min.x) / 2, hy: (b.max.y - b.min.y) / 2, hz: (b.max.z - b.min.z) / 2 });

// Un détail trop petit pour que son ombre se voie dans la carte d'ombre (7 cm par texel au mieux) : moins de 80 cm en
// tout sens, ou plaqué (moins de 13 cm d'épaisseur) et moins de 2,6 m de long
function petit(g) {
  const b = g.boundingBox, x = b.max.x - b.min.x, y = b.max.y - b.min.y, z = b.max.z - b.min.z;
  const grand = Math.max(x, y, z), mince = Math.min(x, y, z);
  return grand < 0.8 || (mince < 0.13 && grand < 2.6);
}
// Un détail fin (userData.detail = t, en mètres : la taille de ce qu'il montre) est rangé à part, par cases de 32 m et par
// classe de taille (1, 2, 4, 8... cm) : un maillage dessiné seulement là où ce détail fait au moins un pixel et demi à l'écran
// (lod.js ; la distance comptée jusqu'à la boîte de la case). De quoi ajouter du détail de près sans rien coûter au loin.
const classeDetail = t => Math.pow(2, Math.floor(Math.log2(Math.max(0.01, t) * 100))) / 100;
const ROUES_POSEES = []; // (les roues et les véhicules fondus dans le décor : le banc tousvehicules, « On peut vraiment conduire tous les véhicules »)
class Grille {
  constructor() { this.cases = new Map(); this.maillages = []; this.details = []; this.decor = []; } // (decor : les maillages qui portent leur ombre, pour le palier minimal : maj)
  push(...gs) {
    for (const g of gs) {
      if (!g.boundingBox) g.computeBoundingBox();
      const b = g.boundingBox, x = (b.min.x + b.max.x) / 2, z = (b.min.z + b.max.z) / 2, t = g.userData.detail;
      if (g.userData.roue) ROUES_POSEES.push([x, b.min.y, z]);
      const k = t ? 'd' + classeDetail(t) + ':' + Math.floor(x / 32) + ',' + Math.floor(z / 32)
        : Math.hypot(x, z) > 195 ? 'loin' + Math.floor((Math.atan2(z, x) + Math.PI) / (Math.PI * 2) * 10) : Math.floor(x / 64) + ',' + Math.floor(z / 64);
      let l = this.cases.get(k);
      if (!l) { this.cases.set(k, l = []); l.detail = t ? classeDetail(t) : 0; }
      l.push(g);
    }
    return this.cases.size;
  }
  ajouter(scene, ombre, porteurs) {
    for (let l of this.cases.values()) {
      const detail = l.detail;
      // le vent n'existe que sur certaines géométries (feuillages) : les autres reçoivent un poids nul
      const vent = l.some(g => g.attributes.aVent);
      if (vent) for (const g of l) if (!g.attributes.aVent) g.setAttribute('aVent', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count), 1));
      // Les petits détails (cadres, volets, vitres, appuis, portes plaquées, pots) sont rangés en dernier. (La passe d'ombre
      // devait s'arrêter avant eux. Depuis le lot 2, elle comptait des sommets là où il faut des indices : inactive dans 27
      // quartiers sur 36, elle ôtait par accident l'ombre des petits détails dans les 9 autres (le drapeau de la mairie, des
      // détails des façades au fond de la place). Réparée, elle retire 45 % des triangles du décor de la passe d'ombre mais
      // des ombres visibles disparaissent : le banc du chêne, les piquets des vignes, les appuis, les jeux de l'école, le
      // porche de Solumatic ; un critère qui n'en fasse disparaître aucune n'en retire presque rien, et toute la passe d'ombre
      // coûte 0,6 à 1,2 ms de carte graphique au palier haut, sur 3 à 7 (requêtes de temps). Retirée le 28/11/2026 : les
      // petits détails portent leur ombre partout (3 % de triangles en plus dans la passe d'ombre). Le rangement est gardé :
      // l'ordre des triangles, donc l'image, ne change pas.)
      if (ombre) {
        const gros = [], petits = [];
        for (const g of l) (petit(g) ? petits : gros).push(g);
        l = gros.concat(petits);
      }
      // (un vélo garé qu'on peut prendre, velos.js : GARES ; ses triangles gardent leur ordre, sa plage d'indices est notée)
      // (de même, un objet du parvis du chai qu'on range pour les portes ouvertes, mission 4 : userData.plage, ses morceaux)
      const gares = [], plages = [];
      for (let i = 0, n = 0; i < l.length; i++) { const g = l[i], c = g.attributes.position.count; if (g.userData.gare) gares.push(g.userData.gare, n, c); if (g.userData.plage) plages.push(g.userData.plage, n, c); n += c; }
      const geo = indexer(fusion(l), true), m = new THREE.Mesh(geo, vent ? MAT_VENT : MAT);
      for (let i = 0; i < gares.length; i += 3) { const G = gares[i]; G.maillage = m; G.i0 = gares[i + 1]; G.n = gares[i + 2]; }
      for (let i = 0; i < plages.length; i += 3) { const P = plages[i], d = P.morceaux[P.morceaux.length - 1]; if (d && d.m === m && d.i0 + d.n === plages[i + 1]) d.n += plages[i + 2]; else P.morceaux.push({ m, i0: plages[i + 1], n: plages[i + 2] }); }
      m.castShadow = ombre; m.receiveShadow = true; m.renderOrder = ORDRE.bati; m.name = detail ? 'détails fins' : ombre ? 'décor' : 'détails';
      if (!ombre && !detail) { geo.computeBoundingSphere(); this.maillages.push(m); }
      scene.add(m);
      if (ombre || detail) geo.computeBoundingBox();
      if (ombre) { porteurs.push(porteur(m, geo.boundingBox)); if (!detail) this.decor.push(m); } // (les détails fins : lod.js décide)
      if (detail) { this.details.push(m); lod.ajouter(m, { taille: detail, boite: geo.boundingBox }); }
    }
    this.cases.clear();
  }
}

// Fausse occlusion ambiante et ombres de contact : bandes et taches sombres dégradées posées au sol
// (pied des murs, sous les arbres, sous les rangs de vigne). Un seul maillage transparent.
class Contact {
  constructor() { this.p = []; this.a = []; }
  tri(x0, z0, a0, x1, z1, a1, x2, z2, a2, y) { this.p.push(x0, y, z0, x1, y, z1, x2, y, z2); this.a.push(a0, a1, a2); }
  quad(ax, az, aa, bx, bz, ba, cx, cz, ca, dx, dz, da, y) { this.tri(ax, az, aa, cx, cz, ca, bx, bz, ba, y); this.tri(bx, bz, ba, cx, cz, ca, dx, dz, da, y); }
  // jupe autour d'une emprise rectangulaire : sombre contre le mur, nulle à « l » mètres
  jupe(x0, z0, x1, z1, l, a, y = 0.06) {
    const X0 = x0 - l, Z0 = z0 - l, X1 = x1 + l, Z1 = z1 + l;
    this.quad(x0, z0, a, x1, z0, a, X0, Z0, 0, X1, Z0, 0, y); // nord
    this.quad(x1, z0, a, x1, z1, a, X1, Z0, 0, X1, Z1, 0, y); // est
    this.quad(x1, z1, a, x0, z1, a, X1, Z1, 0, X0, Z1, 0, y); // sud
    this.quad(x0, z1, a, x0, z0, a, X0, Z1, 0, X0, Z0, 0, y); // ouest
  }
  // tache ronde ou ovale
  tache(x, z, rx, rz, a, y = 0.06) {
    const n = 10;
    for (let i = 0; i < n; i++) {
      const t0 = i / n * Math.PI * 2, t1 = (i + 1) / n * Math.PI * 2;
      this.tri(x, z, a, x + Math.cos(t1) * rx, z + Math.sin(t1) * rz, 0, x + Math.cos(t0) * rx, z + Math.sin(t0) * rz, 0, y);
    }
  }
  // bande le long de z, sombre au milieu
  bande(x, z0, z1, l, a, y = 0.05) {
    this.quad(x - l, z0, 0, x, z0, a, x - l, z1, 0, x, z1, a, y);
    this.quad(x, z0, a, x + l, z0, 0, x, z1, a, x + l, z1, 0, y);
  }
  maillage() {
    const g = new THREE.BufferGeometry(), n = this.a.length, c = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) c[i * 4 + 3] = this.a[i];
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('color', new THREE.BufferAttribute(c, 4));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#2a2238', vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    m.renderOrder = 1; m.name = 'contact';
    return m;
  }
}

// Panneaux et enseignes : un seul atlas dessiné en code, un seul maillage. Les cases sont réservées au fur et à mesure,
// placées et dessinées à la fin : de la plus haute à la plus basse, en rangées (peu de vide), le canevas créé à la hauteur
// exacte (rien de vide en mémoire graphique ; il reste loin des 4 096 pixels qu'acceptent bien des téléphones).
class Atlas {
  constructor() { this.geos = []; this.geosL = []; this.cases = []; }
  // réserve une case w x h (pixels) pour un dessin ; place un rectangle w3 x h3 (mètres) dans le monde. lumineux : sans
  // éclairage ni ombre (l'intérieur allumé d'une boutique)
  poser(w, h, dessin, w3, h3, x, y, z, rot, lumineux = false) {
    const g = new THREE.PlaneGeometry(w3, h3);
    g.rotateY(rot); g.translate(x, y, z);
    (lumineux ? this.geosL : this.geos).push(g);
    this.dernier = g; // (le rectangle qu'on vient de poser : la face d'un panneau qu'on renverse, mobilier.js)
    // le même dessin (la même fonction), à la même taille : une seule case (les deux faces d'une plaque, d'une enseigne,
    // les portières d'un camion, une enseigne répétée)
    const deja = this.cases.find(k => k.dessin === dessin && k.w === w && k.h === h);
    if (deja) { deja.copies.push({ g, u0: 0, u1: 1 }); return deja; }
    const k = { w, h, dessin, g, copies: [] };
    this.cases.push(k);
    return k;
  }
  // Un autre rectangle du monde (g : une géométrie de plan, déjà posée) qui montre la même case k, ou la bande [u0, u1] de
  // sa largeur : un panneau répété, le dos d'un drapeau, les chiffres d'une marelle (l'école) ; rien de plus dans l'atlas
  copie(k, g, u0 = 0, u1 = 1) { this.geos.push(g); k.copies.push({ g, u0, u1 }); }
  maillage() {
    // le rangement « en ligne d'horizon » : les cases de la plus large à la plus étroite, chacune posée là où son haut monte
    // le moins (puis le plus à gauche), à 4 pixels de ses voisines ; ciel : le dessus de ce qui est déjà posé, en segments.
    // (2 410 pixels de haut au lieu de 3 990 en rangées dans l'ordre d'arrivée ; le 28/11/2026, avec les panneaux du site de
    // Solumatic, 3 228 au lieu de 3 588 : les dessins en double n'ont plus qu'une case, poser)
    let ciel = [{ x: 0, y: 0, w: 1024 }], H = 0;
    for (const k of [...this.cases].sort((a, b) => b.w - a.w || b.h - a.h)) {
      let mieux = null;
      for (let i = 0; i < ciel.length && ciel[i].x + k.w <= 1024; i++) {
        let y = 0;
        for (let j = i, reste = k.w; reste > 0; j++) { y = Math.max(y, ciel[j].y); reste -= ciel[j].w; }
        if (!mieux || y < mieux.y) mieux = { x: ciel[i].x, y };
      }
      k.px = mieux.x; k.py = mieux.y; H = Math.max(H, mieux.y + k.h);
      const x0 = mieux.x, x1 = Math.min(1024, x0 + k.w + 4), neuf = [];
      for (const q of ciel) {
        if (q.x + q.w <= x0 || q.x >= x1) { neuf.push(q); continue; }
        if (q.x < x0) neuf.push({ x: q.x, y: q.y, w: x0 - q.x });
        if (q.x <= x0) neuf.push({ x: x0, y: mieux.y + k.h + 4, w: x1 - x0 });
        if (q.x + q.w > x1) neuf.push({ x: x1, y: q.y, w: q.x + q.w - x1 });
      }
      ciel = neuf.filter((q, i) => q.w > 0).reduce((l, q) => { const d = l[l.length - 1]; if (d && d.y === q.y) d.w += q.w; else l.push({ ...q }); return l; }, []);
    }
    H = Math.ceil((H + 1) / 4) * 4;
    for (const { px, py, w, h, g, copies } of this.cases) {
      for (const { g: gc, u0, u1 } of [{ g, u0: 0, u1: 1 }, ...copies]) {
        const uv = gc.attributes.uv;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, (px + (u0 + uv.getX(i) * (u1 - u0)) * w) / 1024, 1 - (py + (1 - uv.getY(i)) * h) / H);
      }
    }
    // peint tout de suite ; une fois envoyé à la carte graphique, le canevas est rendu (14 Mo de moins : modeles.js, texturePeinte)
    const tex = texturePeinte(1024, H, c => {
      for (const { px, py, w, h, dessin } of this.cases) { c.save(); c.translate(px, py); c.beginPath(); c.rect(0, 0, w, h); c.clip(); dessin(c, w, h); c.restore(); }
    }, 'tot');
    this.tex = tex; this.H = H;
    // (un rectangle qu'on montre ou cache, la banderole des portes ouvertes : userData.plage, ses sommets dans le maillage)
    const plages = [];
    for (let i = 0, n = 0; i < this.geos.length; i++) { const g = this.geos[i], c = g.attributes.position.count; if (g.userData.plage) plages.push([g.userData.plage, n, c]); n += c; }
    const m = new THREE.Mesh(fusion(this.geos), new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5, alphaToCoverage: RENDU.aa, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })); // (RENDU.aa : les bords des lettres adoucis par l'anticrénelage, modeles.js ; polygonOffset : une enseigne posée à fleur de son panneau ou de son mur passe toujours devant, de près comme de loin, sans scintiller)
    m.renderOrder = ORDRE.bati; m.name = 'enseignes';
    for (const [P, i0, n] of plages) P.morceaux.push({ m, i0, n });
    if (this.geosL.length) {
      this.lumineux = new THREE.Mesh(fusion(this.geosL), new THREE.MeshBasicMaterial({ map: tex }));
      this.lumineux.renderOrder = ORDRE.bati; this.lumineux.name = 'intérieurs';
    }
    return m;
  }
  // Le nom du domaine a changé (outils.js : nommerDomaine) : seules les cases qui le portent (dessin.domaine : l'arche, le
  // panneau de direction) sont repeintes, chacune sur un petit canevas, et renvoyées à leur place dans la texture de la carte
  // graphique (le canevas de l'atlas, lui, a été rendu : le repeindre en entier coûterait ses 10 Mo). Pas encore envoyée :
  // l'atlas sera peint avec le nouveau nom. Rend le nombre de cases renvoyées.
  repeindre(renderer) {
    const tex = this.tex; let n = 0;
    if (!tex) return 0;
    if (!tex.userData.envoyee) { tex.userData.repeindre(); return 0; }
    for (const k of this.cases) {
      if (!k.dessin.domaine) continue;
      const cv = document.createElement('canvas'); cv.width = k.w; cv.height = k.h;
      k.dessin(cv.getContext('2d'), k.w, k.h);
      const src = new THREE.Texture(cv);
      renderer.copyTextureToTexture(src, tex, null, new THREE.Vector2(k.px, this.H - k.py - k.h));
      src.dispose(); cv.width = cv.height = 0; n++;
    }
    return n;
  }
}

export function* construireMonde(scene, col, opts) {
  // un seul tirage au sort pour tout le monde (même graine : même monde) ; le hameau a le sien (voir hameau()), pour que
  // l'ajouter n'ait rien déplacé ailleurs
  let rnd = hasard(20261122);
  const pick = a => a[Math.floor(rnd() * a.length)];
  const plan = []; // dessin de la mini-carte
  const rect = (x0, z0, x1, z1, c) => plan.push({ t: 'r', x0, z0, x1, z1, c });
  const bati = new Grille(), proches = new Grille(), contact = new Contact(), atlas = new Atlas(), porteurs = [], vitresB = [];
  // les arbres en hiver (arbres.js) : le tronc et les charpentières avec le décor (une ombre), les branches et les rameaux en
  // détails sans ombre (proches), l'enveloppe des brindilles dans ramures, les feuilles mortes au pied (tapis : sur le plat,
  // moins sous les platanes des trottoirs, qu'on balaie)
  const ramures = new Ramures(), tapis = new Tapis();
  const planter = (espece, x, y, z, h, o = {}) => {
    const a = arbreHiver(espece, x, y, z, h, o);
    bati.push(a.gros);
    if (a.moyens) proches.push(a.moyens);
    ramures.ajouter(a.couronne);
    if (y === 0 && !o.loin) tapis.ajouter(x, y, z, (o.R ?? h * 0.35) * 0.9, espece === 'platane' ? 0.5 : 0.75);
    return a;
  };
  const portes = {}; // la porte de chaque client (lieux.portes)
  let dernierPanneau = null; // (le dernier panneau sur un poteau : panneau, plus bas)

  /* ------------------------------------------------------------ ciel
     Le dôme, ses nuages, le soleil, la lune, les étoiles : ciel.js. Son horizon a exactement la couleur de la brume,
     éclairée du côté du soleil : le paysage s'y fond sans couture. */
  const leCiel = creerCiel(), ciel = leCiel.groupe;
  // (les nuages en polygones d'avant le 24/12/2026 tiraient leur place ici : les mêmes tirages, pour que le monde ne bouge pas)
  for (let i = 0; i < 12; i++) { rnd(); rnd(); rnd(); for (let k = 3 + Math.floor(rnd() * 4); k > 0; k--) { rnd(); rnd(); rnd(); rnd(); } }
  scene.add(ciel);

  /* ------------------------------------------------------------ lumière */
  const hemi = new THREE.HemisphereLight('#d3cfe6', '#9a6a45', 1.75);
  scene.add(hemi);
  const soleilL = new THREE.DirectionalLight('#ffb46e', 3.15);
  soleilL.castShadow = true;
  const ts = opts.mobile ? 1024 : 2048;
  soleilL.shadow.mapSize.set(ts, ts);
  const sc = soleilL.shadow.camera;
  sc.left = -42; sc.right = 42; sc.top = 42; sc.bottom = -42; sc.near = 1; sc.far = 220;
  soleilL.shadow.bias = -0.0006; soleilL.shadow.normalBias = 0.04;
  scene.add(soleilL, soleilL.target);

  /* La nuit qui tombe : n de 0 (la lumière dorée du jeu) à 1 (pleine nuit), d'après l'heure (main.js). Le soleil bas reste
     où il est (sa direction est dans les shaders) mais s'éteint ; le ciel, la brume et les nuages passent au bleu nuit,
     les étoiles paraissent ; la lumière du soleil devient un clair de lune, pâle et bleuté (qui garde des ombres douces),
     et l'ambiance reste assez claire pour jouer ; fenêtres et réverbères brillent plus fort (modeles.js, uNuit). */
  /* Le jour clair (d, de 0 à 1 : uDore, main.js doreA), en décembre : le soleil reste bas (à midi, 19 degrés au-dessus de
     l'horizon en Anjou ; celui du jeu est à 24) mais sa lumière est d'un blanc chaud, le ciel d'un bleu pâle, une brume
     légère d'un gris bleuté, la terre renvoie une lumière brune ; le matin et à la fin de l'après-midi, l'heure dorée
     (JOUR : la lumière du départ, 17 h 40). */
  const JOUR = { brume: new THREE.Color(BRUME), milieu: new THREE.Color('#e38a78'), zenith: new THREE.Color('#2b4888'), ciel: new THREE.Color('#d3cfe6'), sol: new THREE.Color('#9a6a45'), soleil: new THREE.Color('#ffb46e'), nuages: new THREE.Color('#ffffff'), cielH: new THREE.Color(1.0, 0.7, 0.48), cielZ: new THREE.Color(0.3, 0.4, 0.7) };
  const CLAIR = { brume: new THREE.Color('#c2ccd6'), milieu: new THREE.Color('#a9c0d8'), zenith: new THREE.Color('#4776b4'), ciel: new THREE.Color('#c3d1e6'), sol: new THREE.Color('#8a7a62'), soleil: new THREE.Color('#ffe6c9'), nuages: new THREE.Color('#ffffff'), cielH: new THREE.Color(0.74, 0.8, 0.86), cielZ: new THREE.Color(0.3, 0.45, 0.76) };
  const NUIT = { brume: new THREE.Color('#252d49'), milieu: new THREE.Color('#2a3354'), zenith: new THREE.Color('#0a1130'), ciel: new THREE.Color('#93a5dc'), sol: new THREE.Color('#3c3c50'), soleil: new THREE.Color('#90a8ee'), nuages: new THREE.Color('#3a4262') };
  const brumeH = new THREE.Color(BRUME); // la brume de l'heure
  let lumieresSolu = null, flaquesNuit = null; // (les lumières de la nuit chez Solumatic : zoneActivites ; sous les réverbères : plus bas)
  function nuit(n, d = UNI.uDore.value) {
    UNI.uNuit.value = n; UNI.uDore.value = d;
    if (lumieresSolu) { lumieresSolu.visible = n > 0.02; lumieresSolu.material.opacity = 0.75 * lisse(n); }
    if (flaquesNuit) { flaquesNuit.visible = n > 0.02; flaquesNuit.material.opacity = 0.62 * lisse(n); }
    // (le haut du ciel reste bleu plus longtemps que l'horizon : il se dore en dernier, sans passer par le mauve)
    // (le ciel et ce que le temps du jour laisse du soleil : ciel.js, meteo.js ; la brume y est grisée par temps couvert)
    const m = (k, c, dk = d) => c.copy(CLAIR[k]).lerp(JOUR[k], dk).lerp(NUIT[k], n);
    m('brume', brumeH); const temps = leCiel.regler(n, d, brumeH);
    if (scene.fog) scene.fog.color.copy(brumeH);
    // par un jour clair, le soleil compte plus que le ciel (des ombres plus franches, moins bleues) ; la nuit, le ciel
    m('ciel', hemi.color); m('sol', hemi.groundColor); hemi.intensity = 1.75 - 0.35 * (1 - d) * (1 - n) - 0.45 * n;
    // le soleil (plus blanc à midi, de la même force perçue), puis la lune
    m('soleil', soleilL.color); soleilL.intensity = (3.15 - 0.2 * (1 - d)) * (1 - lisse(n)) + 0.7 * lisse(n);
    // (un ciel couvert : le soleil s'efface, sa lumière et celle du ciel virent au gris, les ombres s'estompent)
    soleilL.intensity *= temps.soleil; hemi.intensity *= temps.hemi; soleilL.color.lerp(temps.gris, temps.couvert * 0.85); hemi.color.lerp(temps.gris, temps.couvert * 0.7);
    UNI.uCielH.value.copy(CLAIR.cielH).lerp(JOUR.cielH, d); UNI.uCielZ.value.copy(CLAIR.cielZ).lerp(JOUR.cielZ, d);
  }

  yield 'terrain'; // (le chargement : main.js rend la main au navigateur, la barre avance)
  /* ------------------------------------------------------------ terrain */
  {
    let g = new THREE.PlaneGeometry(1700, 1700, 110, 110);
    g.rotateX(-Math.PI / 2);
    const pa = g.attributes.position.array;
    for (let i = 0; i < pa.length; i += 3) pa[i + 1] = forme(pa[i], pa[i + 2]) - 0.02;
    // les coins du carré ne sont jamais à portée de vue (zone de jeu de 186 m, vue limitée à 620 m) : retirés ; la zone
    // retouchée autour du château a sa grille fine (plus bas)
    const ix = g.index.array, garde = [], proche = j => pa[j * 3] * pa[j * 3] + pa[j * 3 + 2] * pa[j * 3 + 2] < 830 * 830;
    const fine = (a, b, c) => { const x = (pa[a * 3] + pa[b * 3] + pa[c * 3]) / 3, z = (pa[a * 3 + 2] + pa[b * 3 + 2] + pa[c * 3 + 2]) / 3; return ((x < NATIONALE.O || x > NATIONALE.E) && Math.abs(x) < 850 && z > NATIONALE.z0 && z < NATIONALE.z1) /* (les bandes de la nationale : nationale.js) */ || (x > ZONE.x0 && x < ZONE.x1 && z > ZONE.z0 && z < ZONE.z1) || (x > EST.x0 && x < EST.x1 && z > EST.z0 && z < EST.z1) || (x > NORD.x0 && x < NORD.x1 && z > NORD.z0 && z < NORD.z1) || (z > LIT.z0 && z < LIT.z1); }; // (la zone de l'est : tunnel.js ; celle du nord : la coopérative, cooperative.js)
    for (let i = 0; i < ix.length; i += 3) if ((proche(ix[i]) || proche(ix[i + 1]) || proche(ix[i + 2])) && !fine(ix[i], ix[i + 1], ix[i + 2])) garde.push(ix[i], ix[i + 1], ix[i + 2]);
    // Découpé en morceaux : un disque au centre, puis deux couronnes de dix secteurs. Ce qui est derrière la caméra ou
    // au-delà de sa portée n'est plus dessiné (les deux tiers des triangles du terrain, en moyenne). Les triangles sont
    // rangés par morceau avant d'être dépliés : chaque morceau est une plage du même tampon (ni copie ni mémoire en plus).
    const nT = garde.length / 3, cles = new Uint8Array(nT), ordre = new Uint32Array(nT);
    for (let t = 0; t < nT; t++) {
      const a = garde[t * 3] * 3, b = garde[t * 3 + 1] * 3, c = garde[t * 3 + 2] * 3;
      const x = (pa[a] + pa[b] + pa[c]) / 3, z = (pa[a + 2] + pa[b + 2] + pa[c + 2]) / 3, r = Math.hypot(x, z);
      cles[t] = r < 230 ? 0 : (r < 480 ? 1 : 11) + Math.floor((Math.atan2(z, x) + Math.PI) / (Math.PI * 2) * 10) % 10;
      ordre[t] = t;
    }
    ordre.sort((a, b) => cles[a] - cles[b]);
    const trie = new Uint32Array(garde.length);
    for (let j = 0; j < nT; j++) { const t = ordre[j]; trie[j * 3] = garde[t * 3]; trie[j * 3 + 1] = garde[t * 3 + 1]; trie[j * 3 + 2] = garde[t * 3 + 2]; }
    g.setIndex(new THREE.BufferAttribute(trie, 1));
    // normales lissées, calculées sur la grille indexée avant de la déplier : les collines sont rondes, sans facettes (le
    // sol garde ses triangles : relief.js, sol)
    g.computeVertexNormals();
    g = g.toNonIndexed();
    g.deleteAttribute('uv');
    const q = g.attributes.position, cols = new Float32Array(q.count * 3), types = new Float32Array(q.count), c = new THREE.Color();
    // teintes lues une fois (et non à chaque triangle) ; l'herbe d'une seule teinte (ses nuances sont dans le shader : plus de
    // damier de triangles), les champs redessinés dans le shader (modeles.js : cl_champ)
    const herbes = ['#87994c'].map(h => new THREE.Color(h));
    const champs = ['#c9b46a', '#93a84e', '#d8a83c', '#b86b32', '#7d9146', '#8a6a48', '#56713d', '#a9a24f'].map(h => new THREE.Color(h));
    const qa = q.array;
    for (let i = 0; i < q.count; i += 3) {
      const o = i * 3, x = (qa[o] + qa[o + 3] + qa[o + 6]) / 3, z = (qa[o + 2] + qa[o + 5] + qa[o + 8]) / 3;
      // de l'herbe dans la zone de jeu et dans la zone d'activités (ses pelouses, ses bas-côtés), des champs ailleurs
      const pre = Math.hypot(x, z) < 200 || dansZA(x, z, 6) || aFaubourg(x, z, 12) || aRocade(x, z, 14) || aNord(x, z, 9) || aCoteaux(x, z, 14) || Math.abs(z - 10) < 22; // (22 m : les bas-côtés de la départementale, jusqu'à la nationale) (aFaubourg : les faubourgs du sud-ouest, faubourgs.js)
      if (pre) c.copy(herbes[Math.floor(hache(Math.floor(x / 13), Math.floor(z / 13)) * herbes.length)]);
      else c.copy(champs[Math.floor(hache(Math.floor(x / 55) + 7, Math.floor(z / 48) - 3) * champs.length)]);
      for (let k = 0; k < 3; k++) { cols[(i + k) * 3] = c.r; cols[(i + k) * 3 + 1] = c.g; cols[(i + k) * 3 + 2] = c.b; types[i + k] = pre ? T.herbe : T.champ; }
    }
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    g.setAttribute('aMat', new THREE.BufferAttribute(types, 1));
    // un maillage par morceau : mêmes tampons, plage de sommets à lui, sphère englobante à lui (pour l'élagage)
    for (let j = 0; j < nT;) {
      let f = j;
      while (f < nT && cles[ordre[f]] === cles[ordre[j]]) f++;
      const m = new THREE.BufferGeometry();
      for (const [nom, at] of Object.entries(g.attributes)) m.setAttribute(nom, at);
      m.setDrawRange(j * 3, (f - j) * 3);
      // sphère serrée, comme three.js la calcule : centre de la boîte, rayon jusqu'au sommet le plus loin
      const b = new THREE.Box3(), v = new THREE.Vector3(), sp = new THREE.Sphere();
      for (let i = j * 9; i < f * 9; i += 3) b.expandByPoint(v.set(qa[i], qa[i + 1], qa[i + 2]));
      b.getCenter(sp.center);
      let r2 = 0;
      for (let i = j * 9; i < f * 9; i += 3) r2 = Math.max(r2, sp.center.distanceToSquared(v.set(qa[i], qa[i + 1], qa[i + 2])));
      sp.radius = Math.sqrt(r2); m.boundingSphere = sp;
      const sol = new THREE.Mesh(m, MAT_SOL);
      sol.receiveShadow = true; sol.renderOrder = ORDRE.sol; sol.name = 'terrain';
      scene.add(sol);
      j = f;
    }
  }
  // Les maisons de la route du château (Teddy, 24/11/2026 : « ajoute des maisons sur la route ») : de place en place,
  // d'un côté puis de l'autre, en retrait de la route et face à elle, là où le sol est presque plat sous la maison et à
  // hauteur de la chaussée (ni sur un remblai, ni contre un déblai, loin des lacets). Choisies avant le terrain (des prés
  // autour d'elles, pas de champ, ni d'arbre des collines) ; bâties avec le château (chateau). Leur propre tirage au sort.
  // (les parcelles de vigne : x0, z0, x1, z1, cépage ; plantées plus bas)
  const PARCELLES = [
    [-165, -110, -125, -20, 'chenin'], [-58, -110, -12, -25, 'cabernet'], [0, -110, 50, -25, 'chenin'],
    [145, -110, 178, -10, 'cabernet'], [-160, 25, -112, 100, 'chenin'], [-106, 25, -60, 100, 'cabernet'],
    [-50, 30, -8, 108, 'cabernet'], [-2, 30, 36, 108, 'chenin'], [60, 34, 172, 110, 'cabernet'],
  ];
  // La rue du Chevet (Teddy, 18/12/2026 : « des maisons d'habitations derrière l'église ») : une impasse qui monte de la
  // départementale au chevet de l'église, entre le mur de l'école et la zone d'activités ; trois maisons de chaque côté
  // (rueChevet). x : son axe ; demi : la demi-chaussée ; cani : le caniveau pavé de chaque côté ; z0 : le bout de la
  // chaussée ; place : la placette pavée où l'on fait demi-tour ; parvis : le trottoir au pied du chœur, entre elle et
  // l'église (son banc, son réverbère) ; ouest, est : l'axe des murets des jardins de devant ; bouche :
  // les arrondis sur la départementale (la ligne de rive y est ouverte) ; dz : où elle rejoint la départementale (lieux.reseau)
  const CHEVET = { x: 165, demi: 2.4, cani: 0.45, z0: -29.5, place: { x0: 163.5, z0: -39.4, x1: 169.4, z1: -29.5 }, parvis: { x0: 163.5, z0: -41.4, x1: 169.4, z1: -39.4 }, ouest: 160.4, est: 169.6, bouche: [160.05, 169.95], dz: 9.9 };
  // L'entrepôt de l'imprimeur-étiqueteur (mission 3, l'habillage), dans la zone d'activités, à l'est du bourg (relief.js :
  // ZA ; Teddy, 25/11/2026) : le hangar (dessiné en x de 151,5 à 171,5, z de 20,5 à 32,5 ; murs de h mètres ; grande porte
  // sectionnelle au pignon est, z de p0 à p1, ph de haut), sa cour en enrobé à l'est (deux rectangles) et l'accès depuis
  // la départementale, entre deux poteaux. Dessiné à sa première place (EN, COUR_EN : les coordonnées du dessin), il est
  // posé DX_EN mètres plus à l'est : chaque géométrie est déplacée, et tout ce qui touche le monde (collisions, taches,
  // plan, enseignes, éclairage intérieur, bouteilles de la ligne, lieux) passe par ce décalage. Bâti plus bas (entrepot) ;
  // aucun tirage au sort.
  const EN = { x0: 151.5, x1: 171.5, z0: 20.5, z1: 32.5, h: 6.6, p0: 25, p1: 30, ph: 4.6, LX: 163 }, DX_EN = 53.5;
  const COUR_EN = [[171.5, 19.5, 186, 32.5], [173.5, 32.5, 186, 47], [175.2, 13.5, 183.2, 19.5]];
  // un point du monde (à m mètres près) dans le hangar, sa cour ou son accès : ni herbe haute ni arbre n'y poussent
  const dansEntrepot = (x, z, m) => { x -= DX_EN; return (x > EN.x0 - m && x < EN.x1 + m && z > EN.z0 - m && z < EN.z1 + m)
    || COUR_EN.some(([x0, z0, x1, z1]) => x > x0 - m && x < x1 + m && z > z0 - m && z < z1 + m); };
  const plusTard = []; // des collisions posées une fois les herbes semées (elles ne changent pas leur tirage au sort)
  const interieurs = []; // les intérieurs où le soleil n'entre pas : le chai, l'entrepôt (modeles.js : definirInterieur)
  const MAISONS_ROUTE = [];
  {
    const R = TRACE, rr = hasard(9127);
    let derniere = -999, cote = 1;
    for (let i = 60; i < R.n - 120; i += 3) {
      if (i - derniere < 30) continue;
      const a = Math.max(0, i - 3), b = Math.min(R.n - 1, i + 3), l = Math.hypot(R.x[b] - R.x[a], R.z[b] - R.z[a]), tx = (R.x[b] - R.x[a]) / l, tz = (R.z[b] - R.z[a]) / l;
      for (const s of [cote, -cote]) {
        const w = 8.5 + Math.floor(rr() * 4), d = 7.5 + rr() * 1.5, h = 5.6 + rr() * 1.4, off = VERGE + 4.5 + d / 2;
        const x = R.x[i] - tz * s * off, z = R.z[i] + tx * s * off, rot = Math.atan2(R.x[i] - x, R.z[i] - z), co = Math.cos(rot), si = Math.sin(rot);
        const coins = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([u, v]) => [x + u * co + v * si, z + v * co - u * si]);
        const ys = coins.map(([cx, cz]) => sol(cx, cz)), y0 = Math.min(...ys), y1 = Math.max(...ys);
        if (y1 - y0 > 2.2 || Math.abs(sol(x, z) - R.y[i]) > 3) continue;
        if (coins.some(([cx, cz]) => procheRoute(cx, cz, VERGE + 3).d < VERGE + 1.5)) continue; // une autre partie de la route
        if (Math.hypot(x - CHATEAU.x, z - CHATEAU.z) < CHATEAU.plateau + 22 || MAISONS_ROUTE.some(m => Math.hypot(m.x - x, m.z - z) < 24)) continue;
        if (coins.some(([cx, cz]) => PARCELLES.some(([x0, z0, x1, z1]) => cx > x0 - 8 && cx < x1 + 8 && cz > z0 - 8 && cz < z1 + 8))) continue; // pas dans les vignes
        // le seuil (la façade, côté route) au-dessus du sol ; un soubassement de pierre jusqu'au point le plus bas
        const yb = Math.max(ys[2], ys[3]) + 0.03;
        MAISONS_ROUTE.push({ i, s, x, z, w, d, h, rot, tx, tz, y: yb, socle: yb - y0, genre: MAISONS_ROUTE.length % 3 });
        derniere = i; cote = -s; break;
      }
    }
  }
  const presMaison = (x, z, m) => MAISONS_ROUTE.some(o => Math.hypot(o.x - x, o.z - z) < Math.max(o.w, o.d) / 2 + m);
  // La zone retouchée autour du château (relief.js) : sa grille fine, les triangles mêmes du sol où l'on marche ; des
  // prés le long de la route et autour du château, des champs ailleurs (comme le grand terrain). En blocs de 6 x 6
  // mailles du grand terrain, élagués hors champ.
  {
    const Z = ZONE, L = Z.nx + 1, BLOC = 6 * FIN, c = new THREE.Color();
    const herbes = ['#87994c'].map(h => new THREE.Color(h));
    // la normale lissée d'un sommet, d'après ses voisins de la grille (au bord, d'un seul côté)
    const hG = (a, b) => GRILLE[Math.min(Z.nz, Math.max(0, b)) * L + Math.min(Z.nx, Math.max(0, a))];
    const NG = new Float32Array(GRILLE.length * 3);
    for (let b = 0; b <= Z.nz; b++) for (let a = 0; a <= Z.nx; a++) {
      const nx = (hG(a - 1, b) - hG(a + 1, b)) / ((Math.min(Z.nx, a + 1) - Math.max(0, a - 1)) * Z.pas), nz = (hG(a, b - 1) - hG(a, b + 1)) / ((Math.min(Z.nz, b + 1) - Math.max(0, b - 1)) * Z.pas);
      const l = Math.hypot(nx, 1, nz), k = (b * L + a) * 3;
      NG[k] = nx / l; NG[k + 1] = 1 / l; NG[k + 2] = nz / l;
    }
    const champs = ['#c9b46a', '#93a84e', '#d8a83c', '#b86b32', '#7d9146', '#8a6a48', '#56713d', '#a9a24f'].map(h => new THREE.Color(h));
    for (let b0 = 0; b0 < Z.nz; b0 += BLOC) for (let a0 = 0; a0 < Z.nx; a0 += BLOC) {
      const a1 = Math.min(Z.nx, a0 + BLOC), b1 = Math.min(Z.nz, b0 + BLOC), n = (a1 - a0) * (b1 - b0) * 6;
      const pos = new Float32Array(n * 3), cols = new Float32Array(n * 3), types = new Float32Array(n), nor = new Float32Array(n * 3);
      let k = 0;
      const sommet = (a, b) => { const j = (b * L + a) * 3; pos[k * 3] = Z.x0 + a * Z.pas; pos[k * 3 + 1] = GRILLE[b * L + a] - 0.02; pos[k * 3 + 2] = Z.z0 + b * Z.pas; nor[k * 3] = NG[j]; nor[k * 3 + 1] = NG[j + 1]; nor[k * 3 + 2] = NG[j + 2]; k++; };
      for (let b = b0; b < b1; b++) for (let a = a0; a < a1; a++) for (let t = 0; t < 2; t++) {
        const k0 = k;
        if (t === 0) { sommet(a, b); sommet(a, b + 1); sommet(a + 1, b); } else { sommet(a, b + 1); sommet(a + 1, b + 1); sommet(a + 1, b); }
        const x = (pos[k0 * 3] + pos[k0 * 3 + 3] + pos[k0 * 3 + 6]) / 3, z = (pos[k0 * 3 + 2] + pos[k0 * 3 + 5] + pos[k0 * 3 + 8]) / 3;
        const pre = Math.hypot(x, z) < 200 || Math.abs(z - 10) < 22 || reserve(x, z, 8) || presMaison(x, z, 12);
        if (pre) c.copy(herbes[Math.floor(hache(Math.floor(x / 13), Math.floor(z / 13)) * herbes.length)]);
        else c.copy(champs[Math.floor(hache(Math.floor(x / 55) + 7, Math.floor(z / 48) - 3) * champs.length)]);
        for (let q = k0; q < k; q++) { cols[q * 3] = c.r; cols[q * 3 + 1] = c.g; cols[q * 3 + 2] = c.b; types[q] = pre ? T.herbe : T.champ; }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
      g.setAttribute('aMat', new THREE.BufferAttribute(types, 1));
      g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, MAT_SOL);
      m.receiveShadow = true; m.renderOrder = ORDRE.sol; m.name = 'terrain';
      scene.add(m);
    }
  }

  yield 'routes'; // (le chargement : main.js rend la main au navigateur, la barre avance)
  /* ------------------------------------------------------------ routes, place, cour, parcelles */
  const surf = [];
  // une dalle à quatre coins [x, z] (dans l'ordre du tour, convexe), son dessus à y1, ses flancs jusqu'à y0 : un virage de
  // route, un coin de trottoir (dallesDe la reconnaît : les pieds et les roues s'y posent)
  const dalle4 = (P, y1, c, y0 = -0.03) => {
    const at = new Atelier(), cx = (P[0][0] + P[1][0] + P[2][0] + P[3][0]) / 4, cz = (P[0][1] + P[1][1] + P[2][1] + P[3][1]) / 4;
    const H = P.map(([x, z]) => [x, y1, z]), D = P.map(([x, z]) => [x, y0, z]);
    at.quad(H[0], H[1], H[2], H[3], c, undefined, [0, 1, 0]);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; at.quad(D[i], D[j], H[j], H[i], c, undefined, [(P[i][0] + P[j][0]) / 2 - cx, 0, (P[i][1] + P[j][1]) / 2 - cz]); }
    return fusion(at.geos());
  };
  const ROUTE = '#55575f', VIEILLE = '#78736b', LIGNE = '#ece6d4', TROTT = '#bdb19b', PAVES = '#a89c88', BORDURE = '#d9cdb2';
  // la départementale ; dans le bourg (x de 22 à 158) une vieille chaussée plus claire, sans bandes blanches, entre deux
  // caniveaux pavés ; au cœur du bourg (x de 70 à 120, carrefour de la rue de la place), elle est pavée
  // (29/12/2026 : elle s'arrêtait à x = -420 et 420 ; passé NATIONALE.O et E, la nationale la continue : nationale.js)
  const NO = NATIONALE.O, NE = NATIONALE.E;
  surf.push(B(22 - NO, 0.06, 7, ROUTE, (22 + NO) / 2, 0, 10), B(136, 0.06, 7, VIEILLE, 90, 0, 10), B(NE - 158, 0.06, 7, ROUTE, (158 + NE) / 2, 0, 10));
  // (la ligne de rive du nord, ouverte devant la rue du Chevet et au carrefour de la route de la Garenne : tunnel.js)
  const OUVERTS = [CHEVET.bouche, [GARENNE.carrefour.x0, GARENNE.carrefour.x1]];
  const ouvrir = (x0, x1) => OUVERTS.reduce((l, [a, b]) => l.flatMap(([u, v]) => (b <= u || a >= v ? [[u, v]] : [[u, a], [b, v]].filter(([p, q]) => q > p))), [[x0, x1]]);
  for (const [x0, x1] of [[NO, 22], [158, NE]]) surf.push(...ouvrir(x0, x1).map(([a, b]) => B(b - a, 0.065, 0.14, LIGNE, (a + b) / 2, 0, 6.85)));
  // (celle du sud, ouverte à la bouche de l'allée des Coteaux, en face de la route de la Garenne : 27/12/2026)
  // (28/12/2026 : ouverte aussi à la bouche de la rue des Sarments, x de 12,4 à 22 : ilot.js)
  surf.push(B(12.4 - NO, 0.065, 0.14, LIGNE, (12.4 + NO) / 2, 0, 13.15), B(188.1 - 158, 0.065, 0.14, LIGNE, (158 + 188.1) / 2, 0, 13.15), B(SITE.ax - 6 - 195.2, 0.065, 0.14, LIGNE, (195.2 + SITE.ax - 6) / 2, 0, 13.15), /* (27/12/2026 : ouverte aussi devant l'entrée de la station, x de 188,1 à 195,2 : services.js) */ B(NE - SITE.ax - 6, 0.065, 0.14, LIGNE, (NE + SITE.ax + 6) / 2, 0, 13.15));
  for (let x = -414; x < 420; x += 9) if (x > NO + 1 && x < NE - 1 && (x < 20 || x > 160)) surf.push(B(3, 0.068, 0.15, LIGNE, x, 0, 10));
  surf.push(B(136, 0.066, 0.6, PAVES, 90, 0, 6.8), B(136, 0.066, 0.6, PAVES, 90, 0, 13.2), B(50, 0.07, 6.98, PAVES, 95, 0, 10));
  rect(-200, 6.5, CARTE1, 13.5, '#4a4c55'); rect(70, 6.5, 120, 13.5, '#a89c88'); // (27/12/2026 : jusqu'au bord est de la carte ; elle s'arrêtait à x = 200, avant Solumatic et le carrefour de la route de la Garenne)
  // trottoirs du bourg, bordés de pierre
  surf.push(B(130, 0.09, 4, TROTT, 90, 0, 4.5), B(130, 0.09, 4, TROTT, 90, 0, 15.5));
  surf.push(B(67.004, 0.14, 0.224, BORDURE, 58.5, 0, 6.392), B(57.004, 0.14, 0.224, BORDURE, 126.5, 0, 6.392), B(130.004, 0.14, 0.224, BORDURE, 90, 0, 13.608)); // (4 mm devant le bord du trottoir, 2 mm au-delà de ses bouts : pas à fleur)
  rect(25, 2.5, 155, 6.5, TROTT); rect(25, 13.5, 155, 17.5, TROTT);
  // la rue du Chevet (CHEVET ; ses maisons : rueChevet) : une vieille chaussée entre deux caniveaux pavés, arrondie sur la
  // départementale, la ligne de cédez-le-passage à sa sortie ; la placette pavée au pied du chœur de l'église
  {
    const { x, demi, cani, z0, place: P, parvis: V, bouche: [b0, b1] } = CHEVET, xa = x - demi - cani, xb = x + demi + cani, zm = (6.5 + z0) / 2;
    surf.push(B(2 * demi, 0.062, 6.5 - z0, VIEILLE, x, 0, zm));
    for (const s of [-1, 1]) surf.push(B(cani, 0.064, 6.5 - z0, PAVES, x + s * (demi + cani / 2), 0, zm));
    surf.push(dalle4([[b0, 6.5], [xa, 6.5], [xa, 4.3], [b0 + 0.7, 5.3]], 0.031, VIEILLE), dalle4([[xb, 6.5], [xb, 4.3], [b1 - 0.7, 5.3], [b1, 6.5]], 0.031, VIEILLE));
    surf.push(B(P.x1 - P.x0, 0.064, P.z1 - P.z0, PAVES, (P.x0 + P.x1) / 2, 0, (P.z0 + P.z1) / 2));
    surf.push(B(V.x1 - V.x0, 0.09, V.z1 - V.z0 - 0.22, TROTT, (V.x0 + V.x1) / 2, 0, (V.z0 + V.z1 - 0.22) / 2), B(V.x1 - V.x0, 0.14, 0.22, BORDURE, (V.x0 + V.x1) / 2, 0, V.z1 - 0.11));
    for (let k = -2; k <= 2; k++) surf.push(B(0.5, 0.066, 0.2, LIGNE, x + k * 0.95, 0, 6.2));
    rect(xa, z0, xb, 6.5, '#5d6068'); rect(P.x0, P.z0, P.x1, P.z1, '#a89c88'); rect(V.x0, V.z0, V.x1, V.z1, TROTT);
  }
  // rue du bourg vers la place et la mairie : petits pavés (le parvis de l'église : eglise.js)
  surf.push(B(6, 0.062, 90, PAVES, 95, 0, -35));
  rect(92, -80, 98, 6.5, '#a89c88');
  // place pavée
  surf.push(B(38, 0.08, 34, '#cdb998', 95, 0, -46));
  surf.push(B(16, 0.081, 9, '#cdb998', 95, 0, -77));
  rect(76, -63, 114, -29, '#cdb998'); rect(87, -82, 103, -72, '#cdb998');
  // chemin et cour du domaine
  surf.push(cheminTrace(B(4, 0.06, 41.5, '#c9b993', -90, 0, -14.25), [[-90, -35], [-90, 6.5]])); // (ses traces de roues : modeles.js, CHEMIN)
  surf.push(B(53, 0.055, 38, '#cfc1a0', -88.5, 0, -53));
  rect(-92, -34, -88, 6.5, '#c9b993'); rect(-115, -72, -62, -34, '#cfc1a0');
  // L'aire de remplissage du pulvérisateur, au nord de la cour (dalle de béton), et les chemins de vigne qui partent
  // derrière le domaine vers le nord des Perrières et du Clos (mission 2 : la journée de traitement). Un chemin : une
  // bande de terre battue le long de ses points, à plat.
  const CHEMINS = [[[-86, -66], [-87.5, -80], [-100, -114], [-147, -114]], [[-87.5, -80], [-72, -114], [-36, -114]]];
  CHEMINS.forEach((pts0, ic) => {
    // (dessiné à partir du bord nord de l'aire de remplissage, qu'il ne traverse plus ; le réseau part du milieu de l'aire)
    const pts = pts0[0][0] === -86 && pts0[0][1] === -66 ? [[-86.3, -71.6], ...pts0.slice(1)] : pts0;
    // une bande d'un seul tenant, raccordée en onglet aux coudes (plus de disque qui chevauche les tronçons : les traces des
    // roues y passent sans couture, cheminTrace) ; le second chemin un peu plus bas, là où il part du premier
    const y = ic ? 0.044 : 0.05, nrm = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
    const G = [], Dr = [];
    for (let i = 0; i < pts.length; i++) {
      const n0 = nrm(pts[Math.max(0, i - 1)], pts[Math.max(1, i)]), n1 = nrm(pts[Math.min(i, pts.length - 2)], pts[Math.min(i + 1, pts.length - 1)]);
      let mx = n0[0] + n1[0], mz = n0[1] + n1[1]; const ml = Math.hypot(mx, mz); mx /= ml; mz /= ml;
      const k = 2.1 / (mx * n0[0] + mz * n0[1]);
      G.push([pts[i][0] + mx * k, y, pts[i][1] + mz * k]); Dr.push([pts[i][0] - mx * k, y, pts[i][1] - mz * k]);
    }
    const p = [];
    for (let i = 1; i < pts.length; i++) for (const [u, v, w] of [[G[i - 1], Dr[i - 1], G[i]], [Dr[i - 1], Dr[i], G[i]]]) {
      const ny = (v[2] - u[2]) * (w[0] - u[0]) - (v[0] - u[0]) * (w[2] - u[2]);
      p.push(...u, ...(ny >= 0 ? v : w), ...(ny >= 0 ? w : v));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals();
    surf.push(cheminTrace(teinter(g, '#c9b993'), pts, true));
    plan.push({ t: 'l', pts, c: '#c9b993', w: 4.2 });
  });
  surf.push(B(6, 0.09, 8.5, '#aaa69d', -86, 0, -67)); // l'aire de remplissage : un béton clair (ses détails : plus bas)
  surf.push(B(22, 0.055, 8, '#cfc1a0', -69, 0, -76)); rect(-80, -80, -58, -72, '#cfc1a0'); // devant le hangar, du gravier
  rect(-89, -71.25, -83, -62.75, '#a9a399');
  // le parking de l'église, au nord de la nef (la grande église occupe l'ancien) : du gravier, six places marquées par des
  // bordures de granit, l'accès depuis le coin de la place
  surf.push(B(23.5, 0.055, 8.0, '#cfc1a0', 127.25, 0, -69.0), B(4.2, 0.055, 4.5, '#cfc1a0', 113.6, 0, -65.0));
  for (let k = 0; k <= 6; k++) surf.push(B(0.12, 0.08, 2.6, '#bdb19b', 117.5 + k * 3.0, 0, -71.4));
  rect(115.5, -73, 139, -65, '#cfc1a0'); rect(111.5, -67.2, 115.7, -62.8, '#cfc1a0');
  // chemin des Grands Champs et placette du hameau (le hameau lui-même : hameau())
  // il commence au bord de la chaussée (z = 13,5) : il ne recouvre ni la route ni sa ligne de rive
  surf.push(cheminTrace(B(4.6, 0.06, 111, '#c9b993', -55, 0, 69), [[-55, 13.5], [-55, 124.5]], true), B(27, 0.062, 19, '#c9b993', -56, 0, 133));
  rect(-57.3, 13.5, -52.7, 124.5, '#c9b993'); rect(-69.5, 123.5, -42.5, 142.5, '#c9b993');
  // la cour de l'entrepôt de l'imprimeur : un enrobé neuf (pas de plaques de reprise), son accès depuis la départementale ;
  // devant la grande porte, un seuil de béton et la zone de chargement hachurée de jaune ; les places du personnel ; des
  // bordures le long de la vigne et au bord de la cour
  {
    const ENR = '#4f5158', JAUNE = '#e0b13a', S0 = surf.length;
    for (const [x0, z0, x1, z1] of COUR_EN) { surf.push(B(x1 - x0, 0.06, z1 - z0, ENR, (x0 + x1) / 2, 0, (z0 + z1) / 2)); rect(x0 + DX_EN, z0, x1 + DX_EN, z1, '#5d6068'); }
    surf.push(B(1.4, 0.075, EN.p1 - EN.p0 + 1.2, '#a9a399', EN.x1 + 0.7, 0, (EN.p0 + EN.p1) / 2));
    const zc = (EN.p0 + EN.p1) / 2;
    for (const z of [EN.p0 - 0.3, EN.p1 + 0.3]) surf.push(B(3.6, 0.07, 0.12, JAUNE, EN.x1 + 2.2, 0, z));
    surf.push(B(0.12, 0.07, EN.p1 - EN.p0 + 0.72, JAUNE, EN.x1 + 4.0, 0, zc));
    for (let k = -2; k <= 2; k++) surf.push(B(0.1, 0.068, 2.3, JAUNE, EN.x1 + 2.7, 0, zc + k * 1.15, 0.7));
    for (const x of [173.95, 176.25]) surf.push(B(0.1, 0.066, 4.6, '#ece6d4', x, 0, 44.0)); // la place du personnel (lieux.garees)
    for (const [x0, z0, x1, z1] of [[171.5, 19.4, 175.2, 19.6], [183.2, 19.4, 186, 19.6], [173.4, 32.5, 173.6, 47], [173.5, 46.9, 186, 47.1]]) surf.push(B(x1 - x0, 0.14, z1 - z0, BORDURE, (x0 + x1) / 2, 0, (z0 + z1) / 2));
    for (let i = S0; i < surf.length; i++) deplacer(surf[i], DX_EN, 0, 0); // (dessiné à sa première place)
    // la zone d'activités, au nord de la route (zoneActivites) : la rue de la zone, de la départementale à la grille du
    // jardin du Presbytère (jardin.js : l'ancien site de Solumatic) ; la cour de la tonnellerie (gravier et terre battue)
    surf.push(B(6, 0.06, 51.1, ENR, 208.5, 0, -19.05)); rect(205.5, -44.6, 211.5, 6.6, '#5d6068'); // (jusqu'au bord de la départementale, pas dessus : deux enrobés l'un dans l'autre scintillent)
    // le site de Solumatic, aux Coteaux (SITE) : la route qui fait le tour du bâtiment, en enrobé (un quadrilatère par côté
    // et par quinzième de virage), le trottoir de pavés gris autour du bâtiment (un quadrilatère par côté, un éventail
    // depuis l'angle du mur dans chaque coin), le parking au sud, entre la route et la clôture (ses places : zoneActivites) ;
    // l'allée des Coteaux : du carrefour de la route de la Garenne à la grille, son virage, sa bouche arrondie sur la
    // départementale, son trottoir du côté du site (qui longe aussi la départementale, de l'imprimerie au carrefour) ; dans
    // l'enceinte, de la grille à la route du tour
    {
      const { X0, X1, Z0, Z1, L, R, o, e, n, s, park, xp: [xp0, xp1], porte, ax, zv, rv, cl } = SITE, P0 = tourSolu(-L / 2), P1 = tourSolu(L / 2), TR = '#b4b0a7', ri = R - L / 2, yT = 0.07;
      for (let i = 1; i < P0.length; i++) surf.push(dalle4([P0[i - 1], P0[i], P1[i], P1[i - 1]], 0.03, ENR));
      surf.push(dalle4([[X0, Z1], [X1, Z1], [e - R, s - L / 2], [o + R, s - L / 2]], yT, TR), dalle4([[X0, Z0], [o + R, n + L / 2], [e - R, n + L / 2], [X1, Z0]], yT, TR));
      surf.push(dalle4([[X0, Z1], [o + L / 2, s - R], [o + L / 2, n + R], [X0, Z0]], yT, TR), dalle4([[X1, Z1], [X1, Z0], [e - L / 2, n + R], [e - L / 2, s - R]], yT, TR));
      for (const [ax, az, cx, cz, a0] of [[X0, Z1, o + R, s - R, 90], [X1, Z1, e - R, s - R, 0], [X1, Z0, e - R, n + R, 270], [X0, Z0, o + R, n + R, 180]]) for (let k = 0; k < 3; k++) {
        const p = j => { const a = (a0 + k * 30 + j * 15) * Math.PI / 180; return [cx + ri * Math.cos(a), cz + ri * Math.sin(a)]; };
        surf.push(dalle4([[ax, az], p(0), p(1), p(2)], yT + 0.0005, TR));
      }
      // le parking (le coin qui touche le virage, au sud-est)
      const zvp = (e - R) - xp1, zc = s - R + Math.sqrt((R + L / 2) ** 2 - zvp * zvp);
      surf.push(B(xp1 - xp0, 0.06, park[1] - park[0], ENR, (xp0 + xp1) / 2, 0, (park[0] + park[1]) / 2));
      surf.push(dalle4([[e - R, park[0]], [xp1, park[0]], [xp1, zc], [(e - R + xp1) / 2, (park[0] + zc) / 2]], 0.03, ENR));
      rect(o + L / 2, n + L / 2, e - L / 2, s - L / 2, '#c9c3b6'); rect(xp0, park[0], xp1, park[1], '#5d6068');
      plan.push({ t: 'l', pts: tourSolu(0, 4), c: '#5d6068', w: L });
      // l'allée des Coteaux : la ligne droite depuis la départementale, le virage (douze morceaux), puis tout droit par la
      // grille jusqu'à la route du tour ; un pan coupé de chaque côté à son débouché sur le tour ; la bouche sur la
      // départementale (deux arrondis de 3 m, en éventail depuis le coin)
      const zg = porte.z, cx = ax - rv, arc = (r, k) => { const a = k / 12 * Math.PI / 2; return [cx + r * Math.cos(a), zv + r * Math.sin(a)]; };
      surf.push(B(L, 0.06, zv - 13.5, ENR, ax, 0, (13.5 + zv) / 2));
      for (let k = 0; k < 12; k++) surf.push(dalle4([arc(rv - 3, k), arc(rv + 3, k), arc(rv + 3, k + 1), arc(rv - 3, k + 1)], 0.03, ENR));
      surf.push(B(cx - (e + L / 2), 0.06, L, ENR, (cx + e + L / 2) / 2, 0, zg));
      for (const c of [-1, 1]) { const Q = [[e + L / 2, zg + c * 3], [e + L / 2 + 1.6, zg + c * 3], [e + L / 2, zg + c * 4.6], [e + L / 2, zg + c * 3.8]]; surf.push(dalle4(c > 0 ? Q : [Q[0], Q[3], Q[2], Q[1]], 0.03, ENR)); } // (toujours dans le même sens du tour)
      for (const c of [-1, 1]) for (let k = 0; k < 3; k++) {
        const p = j => { const a = (k * 30 + j * 15) * Math.PI / 180; return [ax + c * (6 - 3 * Math.sin(a)), 16.5 - 3 * Math.cos(a)]; };
        surf.push(dalle4(c > 0 ? [[ax + c * 3, 13.5], p(0), p(1), p(2)] : [[ax + c * 3, 13.5], p(2), p(1), p(0)], 0.03, ENR));
      }
      // le trottoir : le long de la départementale (du coin de la clôture, à l'ouest, à la bouche), puis le long de l'allée,
      // du côté du site, autour du virage et jusqu'à la grille (le portillon : zoneActivites)
      surf.push(B(ax - 6.2 - (cl.o - 1), 0.09, 1.6, TR, (ax - 6.2 + cl.o - 1) / 2, 0, 14.42), B(1.6, 0.09, zv - 16.7, TR, ax - 3.92, 0, (16.7 + zv) / 2));
      for (let k = 0; k < 12; k++) surf.push(dalle4([arc(rv - 4.72, k), arc(rv - 3.12, k), arc(rv - 3.12, k + 1), arc(rv - 4.72, k + 1)], 0.09, TR));
      surf.push(B(cx - cl.e + 0.6, 0.09, 1.6, TR, (cx + cl.e - 0.6) / 2, 0, zg - 3.92));
      plan.push({ t: 'l', pts: SITE.voie, c: '#5d6068', w: L });
      // (la nature du sol, vehicules.js : natureSol ; relief.js : SOLS_Z)
      SOLS_Z.push([o - L / 2, n - L / 2, e + L / 2, s + L / 2, 'asphalte'], [X0 - 2.5, Z0 - 2.5, X1 + 3, Z1 + 2.5, 'paves'], [xp0, park[0], xp1, park[1], 'asphalte'], [ax - 3, 13.5, ax + 3, zv, 'asphalte'], [cx - 3, zv, ax + 3, zg + 3, 'asphalte'], [e, zg - 3, cx, zg + 3, 'asphalte']);
    }
    surf.push(B(37.5, 0.05, 44.4, '#b5aa94', 230.75, 0, -19.8)); rect(212, -42, 249.5, 2.4, '#c9bea6');
    surf.push(B(7.2, 0.062, 9.0, '#8f8778', 229.8, 0, -36.1)); // (la terre noircie autour de la chauffe)
  }

  // les vignes en décembre, au repos : le bois des sarments, plus fauve pour le chenin, plus rouge pour le cabernet franc
  // (une couleur par travée ; avant, les feuilles d'automne, jaunes et rouges)
  const PAL = {
    chenin: ['#8e6c48', '#987452', '#84643f', '#9c7a55', '#8a6a4c', '#93704a'],
    cabernet: ['#7c4e3c', '#734634', '#86563f', '#6e4436', '#80583f', '#76493a'],
  };
  // La vigne du voisin, à l'est de l'école (la quatrième, qui n'est pas au domaine), s'arrête en z = -80 : la grande église
  // Saint-Vincent et son transept s'étendent au sud (eglise.js). Ses rangs, ses tournières, sa terre, ses collisions sont
  // coupés là ; ses travées sont tirées au sort jusqu'au bout comme avant (le tirage du monde ne bouge pas), seules celles
  // d'avant la coupe sont plantées. Les herbes et les arbres l'évitent toujours d'après PARCELLES.
  // La neuvième (27/12/2026 : le Clos du Bourg, clos.js, est bâti à sa place) ne garde que son quart sud-est : un clos dans la
  // ville. COUPE : l'emprise qui reste [x0, z0, x1, z1] ; ses rangs et ses travées sont ceux d'avant qui y tiennent (q.T : la
  // parcelle entière, celle qu'on tire au sort).
  // La huitième (28/12/2026 : l'îlot des Vendangeurs, ilot.js, est bâti à sa place) ne garde que trois rangs de l'ouest : la
  // vigne du jardin partagé.
  const COUPE = { 3: [145, -110, 178, -80], 7: [-2, 84, 5.4, 108], 8: [118, 68, 172, 108] };
  const parcs = PARCELLES.map((P0, i) => {
    const [x0, z0, x1, z1] = COUPE[i] || P0, cep = P0[4], q = col.parcelle(x0, z0, x1, z1, 2.2), larg = P0[2] - P0[0] - 1.2, n0 = Math.floor(larg / 2.2) + 1, T0 = i === 8 || i === 7 ? { xr: P0[0] + 0.6 + (larg - (n0 - 1) * 2.2) / 2, n: n0, zr0: P0[1] + 2.5 } : q; // (collisions.js : parcelle)
    q.cep = cep; q.T = { xr: T0.xr, n: T0.n, zr0: T0.zr0, zr1: P0[3] - 2.5 };
    if (T0 !== q) { // (les rangs d'avant à 1,2 m au moins des côtés ; les travées de 6 m à 2,5 m au moins des bouts)
      const k0 = Math.ceil((x0 + 1.2 - T0.xr) / 2.2), k1 = Math.floor((x1 - 0.9 - T0.xr) / 2.2); q.xr = T0.xr + k0 * 2.2; q.n = k1 - k0 + 1;
      q.zr0 = T0.zr0 + 6 * Math.ceil((z0 + 2.5 - T0.zr0) / 6); q.zr1 = T0.zr0 + 6 * Math.floor((z1 - 2.5 - T0.zr0) / 6);
      for (const [a, b] of [[z0 + 1.6, q.zr0 - 0.6], [q.zr1 + 0.6, z1 - 1.6]]) if (b - a > 0.3) surf.push(B(x1 - x0, 0.068, b - a, '#7f9046', (x0 + x1) / 2, 0, (a + b) / 2)); // (ses tournières, plus larges)
    }
    surf.push(B(x1 - x0, 0.045, z1 - z0, '#7a5c3f', (x0 + x1) / 2, 0, (z0 + z1) / 2));
    // enherbement un rang sur deux, et tournières enherbées au bout des rangs
    for (let k = 0; k < q.n - 1; k += 2) surf.push(B(1.15, 0.07, q.zr1 - q.zr0 + 1.2, k % 4 ? '#8a9a4c' : '#7f9046', q.xr + (k + 0.5) * q.ecart, 0, (q.zr0 + q.zr1) / 2));
    surf.push(B(x1 - x0 + 0.006, 0.07, 1.606, '#7f9046', (x0 + x1) / 2, 0, z0 + 0.797), B(x1 - x0 + 0.006, 0.07, 1.606, '#7f9046', (x0 + x1) / 2, 0, z1 - 0.797)); // (3 mm au-delà de la terre : leurs bords ne se confondent pas)
    rect(x0, z0, x1, z1, '#7a5c3f');
    plan.push({ t: 'rangs', q, c: cep === 'chenin' ? '#b39a74' : '#9c6c58' });
    return q;
  });
  // Les dalles du sol (relief.js : dalle) : chaque pavé plat et mince d'une liste (moins de 16 cm d'épaisseur, son dessus à
  // moins de 30 cm du terrain, au moins 1,2 m²), son dessus et ses quatre coins ; les pieds et les roues s'y poseront
  // une fois le monde construit (activerDalles, à la fin)
  function dallesDe(liste) {
    for (const g of liste) {
      const p = g.attributes.position.array;
      let y0 = Infinity, y1 = -Infinity;
      for (let i = 1; i < p.length; i += 3) { if (p[i] < y0) y0 = p[i]; if (p[i] > y1) y1 = p[i]; }
      if (y1 - y0 > 0.16) continue;
      const coins = new Map();
      for (let i = 0; i < p.length; i += 3) if (p[i + 1] > y1 - 1e-4) coins.set(Math.round(p[i] * 1e4) + ',' + Math.round(p[i + 2] * 1e4), [p[i], p[i + 2]]);
      if (coins.size !== 4) continue;
      const P = [...coins.values()], cx = (P[0][0] + P[1][0] + P[2][0] + P[3][0]) / 4, cz = (P[0][1] + P[1][1] + P[2][1] + P[3][1]) / 4;
      const h = y1 - terrain(cx, cz);
      if (h < -0.01 || h > 0.3) continue;
      P.sort((a, b) => Math.atan2(a[1] - cz, a[0] - cx) - Math.atan2(b[1] - cz, b[0] - cx));
      let aire = 0;
      for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4]; aire += a[0] * b[1] - b[0] * a[1]; }
      if (Math.abs(aire) / 2 >= 1.2) dalle(P, y1);
    }
  }
  dallesDe(surf);
  const surfaces = new THREE.Mesh(fusion(surf), MAT);
  surfaces.receiveShadow = true; surfaces.renderOrder = ORDRE.sol; surfaces.name = 'surfaces';
  scene.add(surfaces);

  yield 'vignes'; // (le chargement : main.js rend la main au navigateur, la barre avance)
  /* ------------------------------------------------------------ rangs de vigne
     Une instance par travée (6 m entre deux piquets). En décembre, la vigne est au repos, défeuillée et pas encore
     taillée : six ceps par travée, leur tronc sombre de 60 cm, et sur le fil porteur les sarments de l'année, nus, dressés
     entre les fils releveurs et rognés vers 1,5 à 1,75 m ; les dernières feuilles jaunes accrochées çà et là, les autres
     tombées au pied du rang ; le piquet. Les sarments, les troncs et les feuilles tombées prennent la couleur de la travée
     (couleur d'instance : le bois du chenin, plus fauve, celui du cabernet franc, plus rouge ; le voile bleuté de la
     bouillie bordelaise, mission2.js) ; ils ondulent (le rang irrégulier, le vent) dans le shader. Un sarment est un
     triangle fin vu des deux côtés. Quelques manquants coupent les rangs ; fils de palissage, piquets de tête inclinés et
     leurs haubans au bout de chaque rang. Les travées sont rangées par blocs de 30 m : l'élagage (vue et ombre) est fin, et
     les blocs lointains passent à une géométrie simplifiée (moins de sarments, plus larges : la même part du rang couverte,
     rien ne saute à la bascule). */
  const vignes = [];
  {
    // niveau 0 (de près : 69 triangles, 62 avant) : 7 sarments par cep, le tronc, trois feuilles encore accrochées, le piquet,
    // les feuilles tombées ; 1 (simplifiée : 36, 32 avant) : 2 sarments par cep, trois fois et demie plus larges ; 2 (lointaine, une
    // parcelle entière d'un appel, sans ombre portée : 8, 18 avant) : une touffe de sarments par cep, partie plus bas (de si
    // loin, le tronc ne se voit plus), les feuilles tombées
    const geoTravee = niveau => {
      const pos = [], cols = [], mats = [], idx = [], ceps = [];
      // (cep : à quel cep de la travée tient ce sommet, et ce qu'il est : 1 + 3 i, un sarment de l'année du cep i, qui
      // disparaît quand il est taillé ; 2 + 3 i, son bois de taille, la baguette, le courson, les sarments tombés, qui ne
      // paraît qu'alors ; 3 + 3 i, son tronc, caché le temps qu'on le taille de près ; 0 : le reste. modeles.js GLSL_TAILLE)
      const sommet = (x, y, z, c, m, cep = 0) => { pos.push(x, y, z); cols.push(c.r, c.g, c.b); mats.push(m); ceps.push(cep); return mats.length - 1; };
      const r = hasard(6151 + niveau), rt = hasard(7411 + niveau), K = 1 / 6; // (son propre tirage : celui du monde ne bouge pas ; K : un mètre le long du rang, en travée de 6 m)
      const blanc = new THREE.Color('#ffffff'), tronc = new THREE.Color(0.56, 0.53, 0.5), tombees = new THREE.Color(0.95, 0.82, 0.62);
      const jaune = new THREE.Color('#d9a93c'), piquet = new THREE.Color('#8d7c66');
      // un quadrilatère (a, b, c, d dans l'ordre du tour)
      const quad = (a, b, c, d) => idx.push(a, b, c, a, c, d);
      // les feuilles tombées au pied du rang, une bande de 90 cm (1 cm au-dessus de la terre de la parcelle)
      quad(sommet(-0.45, 0.056, -0.5, tombees, T.feuillage), sommet(-0.45, 0.056, 0.5, tombees, T.feuillage), sommet(0.45, 0.056, 0.5, tombees, T.feuillage), sommet(0.45, 0.056, -0.5, tombees, T.feuillage));
      const nS = [7, 2, 1][niveau], lS = [0.024, 0.084, 0.17][niveau], y0 = niveau === 2 ? 0.35 : 0.59;
      for (let i = 0; i < 6; i++) {
        const zc = -0.5 + (i + 0.5) / 6, sens = r() < 0.5 ? -1 : 1, xt = (r() - 0.5) * 0.05, zt = zc + sens * 0.03 * K;
        // le tronc : un ruban de 8 cm au pied, 7 cm sous la tête, tourné de biais (de face d'un côté du rang, de trois
        // quarts de l'autre) et un peu vrillé, un peu penché
        if (niveau < 2) {
          const a = (i % 2 ? 0.8 : -0.8) + (r() - 0.5) * 0.4, b = a + (r() - 0.5) * 0.6;
          const ca = Math.cos(a), sa = Math.sin(a) * K, cb = Math.cos(b), sb = Math.sin(b) * K;
          quad(sommet(-0.04 * ca, 0, zc - 0.04 * sa, tronc, T.feuillage, 3 + 3 * i), sommet(0.04 * ca, 0, zc + 0.04 * sa, tronc, T.feuillage, 3 + 3 * i),
            sommet(xt + 0.035 * cb, 0.6, zt + 0.035 * sb, tronc, T.feuillage, 3 + 3 * i), sommet(xt - 0.035 * cb, 0.6, zt - 0.035 * sb, tronc, T.feuillage, 3 + 3 * i));
        }
        // le cep taillé (taille.js ; Guyot simple) : sa baguette, un long bois gardé près de la tête, pas encore plié sur
        // le fil ; son courson, un bois court ; ses sarments coupés, tombés dans le rang. Cachés tant qu'il n'est pas taillé
        // (leur propre tirage : celui des sarments ne bouge pas)
        if (niveau < 2) {
          const ct = 2 + 3 * i, a = rt() * Math.PI, l = niveau ? 0.07 : 0.022, ca = Math.cos(a) * l / 2, sa = Math.sin(a) * l / 2 * K;
          // (sa tête d'un seul côté du rang : l'ondulation du shader écarte les sommets de part et d'autre de l'axe)
          const xh = (rt() < 0.5 ? -1 : 1) * (0.03 + rt() * 0.07), yh = 1.38 + rt() * 0.22, zh = zt + sens * (0.05 + rt() * 0.16) * K;
          if (niveau) idx.push(sommet(xt - ca, 0.59, zt - sa, blanc, T.feuillage, ct), sommet(xt + ca, 0.59, zt + sa, blanc, T.feuillage, ct), sommet(xh, yh, zh, blanc, T.feuillage, ct));
          else {
            quad(sommet(xt - ca, 0.59, zt - sa, blanc, T.feuillage, ct), sommet(xt + ca, 0.59, zt + sa, blanc, T.feuillage, ct),
              sommet(xh + ca * 0.5, yh, zh + sa * 0.5, blanc, T.feuillage, ct), sommet(xh - ca * 0.5, yh, zh - sa * 0.5, blanc, T.feuillage, ct));
            const zk = zt - sens * 0.035 * K;
            idx.push(sommet(xt - ca * 1.2, 0.59, zk - sa * 1.2, blanc, T.feuillage, ct), sommet(xt + ca * 1.2, 0.59, zk + sa * 1.2, blanc, T.feuillage, ct), sommet(xt + (rt() - 0.5) * 0.04, 0.73, zk - sens * 0.02 * K, blanc, T.feuillage, ct));
            for (let j = 0; j < 2; j++) {
              const cote = rt() < 0.5 ? -1 : 1, xs = cote * (0.42 + rt() * 0.4), zs = zc + (rt() - 0.5) * 0.5 * K, b = (rt() - 0.5) * 1.1, ls = 0.85 + rt() * 0.5;
              const dx = Math.sin(b) * ls / 2, dz = Math.cos(b) * ls / 2 * K, ex = Math.cos(b) * 0.02, ez = -Math.sin(b) * 0.02 * K;
              idx.push(sommet(xs - dx - ex, 0.082, zs - dz - ez, blanc, T.feuillage, ct), sommet(xs - dx + ex, 0.082, zs - dz + ez, blanc, T.feuillage, ct), sommet(xs + dx, 0.1, zs + dz, blanc, T.feuillage, ct));
            }
          }
        }
        // les sarments : partis du bras couché sur le fil porteur (Guyot : d'un côté du tronc), dressés, un peu ouverts en
        // éventail ; leur pied au fil (pas d'ondulation sous 62 cm, modeles.js), leur tête de part et d'autre du rang
        for (let j = 0; j < nS; j++) {
          const u = nS > 1 ? j / (nS - 1) : 0.5, zb = zt + sens * (0.04 + u * 0.5) * K * (niveau === 2 ? 0 : 1);
          const a = r() * Math.PI, ca = Math.cos(a) * lS / 2, sa = Math.sin(a) * lS / 2 * K;
          // (un sur quatre, un entre-cœur plus court)
          const xh = (r() < 0.5 ? -1 : 1) * (0.03 + r() * 0.17), yh = r() < 0.25 ? 1.0 + r() * 0.35 : 1.5 + r() * 0.24, zh = zb + (r() - 0.5) * 0.3 * K;
          idx.push(sommet(xt - ca, y0, zb - sa, blanc, T.feuillage, 1 + 3 * i), sommet(xt + ca, y0, zb + sa, blanc, T.feuillage, 1 + 3 * i), sommet(xh, yh, zh, blanc, T.feuillage, 1 + 3 * i));
        }
      }
      if (niveau === 0) {
        // les dernières feuilles, jaunes, accrochées aux sarments (sans couleur d'instance ni ondulation : type lisse)
        for (let k = 0; k < 3; k++) {
          const x = (r() - 0.5) * 0.3, y = 0.8 + r() * 0.7, z = -0.4 + r() * 0.8, a = r() * Math.PI, ca = Math.cos(a) * 0.05, sa = Math.sin(a) * 0.05 * K;
          const cf = 1 + 3 * Math.min(5, Math.floor((z + 0.5) * 6)); // (accrochée aux sarments du cep le plus proche : elle part avec eux)
          idx.push(sommet(x - ca, y, z - sa, jaune, T.lisse, cf), sommet(x + ca, y + 0.02, z + sa, jaune, T.lisse, cf), sommet(x + 0.01, y - 0.09, z, jaune, T.lisse, cf));
        }
      }
      // piquet au début de la travée (épaisseur en z ramenée à une travée de 6 m) : quatre faces et le dessus
      if (niveau < 2) {
        const x0 = -0.04, x1 = 0.04, z0 = -0.5, z1 = -0.5 + 0.08 * K, h = 1.85, p = [];
        for (const [x, z] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) p.push(sommet(x, 0, z, piquet, T.bois), sommet(x, h, z, piquet, T.bois));
        for (let k = 0; k < 4; k++) { const a = p[2 * k], b = p[2 * ((k + 1) % 4)]; quad(a, a + 1, b + 1, b); }
        quad(p[7], p[5], p[3], p[1]);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
      g.setAttribute('aMat', new THREE.Float32BufferAttribute(mats, 1));
      g.setAttribute('aCep', new THREE.BufferAttribute(Uint8Array.from(ceps), 1));
      g.setIndex(idx); g.computeVertexNormals();
      return g;
    };
    const gFine = geoTravee(0), gSimple = geoTravee(1), gLoin = geoTravee(2);
    // (vue des deux côtés : un sarment n'est qu'un triangle. La passe d'ombre, comme pour le reste du décor, n'en dessine
    // que l'envers : la moitié des sarments et des troncs, ceux qui tournent le dos au soleil, portent leur ombre (de près,
    // la même impression) ; ni les feuilles tombées, qui regardent le ciel, ni l'acné d'une face sur sa propre ombre)
    const matV = detailler(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide, shadowSide: THREE.BackSide }), undefined, { vent: [0.05, 0.9, 1.7, 1.7], teinteFeuillage: true, ondule: true, taille: true });
    // (la passe d'ombre des rangs : la même, qui cache aussi les sarments coupés et montre le bois de taille)
    const profV = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    profV.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aCep;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + GLSL_TAILLE); };
    profV.customProgramCacheKey = () => 'cl-prof-taille';
    const fils = [];
    const m = new THREE.Matrix4(), pos = new THREE.Vector3(), quat = new THREE.Quaternion(), ech = new THREE.Vector3(), c = new THREE.Color();
    const PALC = { chenin: PAL.chenin.map(h => new THREE.Color(h)), cabernet: PAL.cabernet.map(h => new THREE.Color(h)) };
    // piquets de tête : deux modèles (début et fin de rang), copiés et déplacés
    const TETE = [-1, 1].map(s => teinter(new THREE.BoxGeometry(0.11, 2.1, 0.11).translate(0, 1.0, 0).rotateX(s * 0.2), '#7d6b55'));
    for (const q of parcs) {
      const pal = PALC[q.cep], blocs = new Map();
      for (let k = 0; k < q.T.n; k++) {
        const rx = q.T.xr + k * q.ecart, coupe = rx < q.xr - 0.01 || rx > q.xr + (q.n - 1) * q.ecart + 0.01;
        for (let z = q.T.zr0; z < q.T.zr1 - 0.5; z += 6) {
          let len = Math.min(6, q.T.zr1 - z);
          if (rnd() < 0.11 && len > 3) len -= 1.0 + rnd() * 1.3; // manquant : un ou deux ceps absents
          const t = bruit(rx * 0.09 + 11, z * 0.045);
          c.copy(pal[Math.min(pal.length - 1, Math.floor(t * pal.length * 1.2))]).lerp(pick(pal), 0.3);
          const ex = 0.92 + rnd() * 0.16, ey = 0.9 + rnd() * 0.2;
          if (coupe || z < q.zr0 - 0.01 || z + len > q.zr1 + 0.01) continue; // (au-delà de la coupe : tirée, pas plantée)
          const cle = Math.floor((rx - q.x0) / 30) + ',' + Math.floor((z + len / 2 - q.z0) / 30);
          if (!blocs.has(cle)) blocs.set(cle, []);
          blocs.get(cle).push(rx, z + len / 2, len, ex, ey, c.r, c.g, c.b);
        }
        if (coupe) continue;
        // fils de palissage, piquets de tête inclinés vers l'extérieur et haubans
        for (const y of [0.62, 1.15, 1.55]) fils.push(rx, y, q.zr0 - 0.1, rx, y, q.zr1 + 0.1);
        for (const s of [-1, 1]) {
          const zb = s < 0 ? q.zr0 - 0.15 : q.zr1 + 0.15;
          bati.push(deplacer(TETE[s < 0 ? 0 : 1].clone(), rx, 0, zb));
          fils.push(rx, 1.95, zb + s * 0.4, rx, 0, zb + s * 1.5);
        }
        contact.bande(rx, q.zr0, q.zr1, 0.85, 0.2);
      }
      // de loin, toute la parcelle en un seul appel de dessin (géométrie simplifiée, sans ombre portée)
      const nt = [...blocs.values()].reduce((a, l) => a + l.length / 8, 0), loin = new THREE.InstancedMesh(gLoin, matV, nt);
      let it = 0;
      const blocsP = [];
      for (const travees of blocs.values()) {
        const n = travees.length / 8, im = new THREE.InstancedMesh(gFine, matV, n), bb = new THREE.Box3(), i0 = it;
        let sx = 0, sz = 0;
        for (let i = 0; i < n; i++) {
          const o = i * 8;
          sx += travees[o]; sz += travees[o + 1];
          bb.expandByPoint(pos.set(travees[o] - 0.4, 0, travees[o + 1] - travees[o + 2] / 2)).expandByPoint(pos.set(travees[o] + 0.4, 2, travees[o + 1] + travees[o + 2] / 2));
          m.compose(pos.set(travees[o], 0, travees[o + 1]), quat, ech.set(travees[o + 4], travees[o + 3], travees[o + 2]));
          im.setMatrixAt(i, m); im.setColorAt(i, c.setRGB(travees[o + 5], travees[o + 6], travees[o + 7]));
          loin.setMatrixAt(it, m); loin.setColorAt(it++, c);
        }
        im.castShadow = true; im.receiveShadow = true; im.renderOrder = ORDRE.vegetal; im.name = 'vigne'; im.computeBoundingSphere(); im.customDepthMaterial = profV;
        // (t : x du rang, z du milieu, longueur et couleur du bois de chaque travée ; i0 : sa place dans « loin » ; traite :
        // la travée a reçu le traitement, mission2.js ; taille : l'état de ses six ceps, deux bits chacun, taille.js)
        scene.add(im); blocsP.push({ im, x: sx / n, z: sz / n, t: Float32Array.from(travees), i0, n, traite: new Uint8Array(n), taille: new Uint16Array(n), b: bb.clone() });
        porteurs.push(porteur(im, bb));
      }
      loin.receiveShadow = true; loin.renderOrder = ORDRE.vegetal; loin.name = 'vigne-loin'; loin.visible = false; loin.computeBoundingSphere();
      scene.add(loin);
      vignes.push({ q, loin, blocs: blocsP });
    }
    const gf = new THREE.BufferGeometry();
    gf.setAttribute('position', new THREE.Float32BufferAttribute(fils, 3));
    const lf = lignesFil(gf, '#3d3833', 0.004); // (le fil de fer du palissage, fondu au loin : modeles.js lignesFil)
    lf.renderOrder = ORDRE.vegetal; lf.name = 'palissage'; scene.add(lf);
    vignes.fine = gFine; vignes.simple = gSimple; vignes.loinG = gLoin; vignes.mat = matV; vignes.prof = profV; // (et les vignes des adhérents de la coopérative)
  }
  // Une travée traitée (mission2.js) : le voile bleu-vert de la bouillie bordelaise sur son bois et ses feuilles tombées
  const VOILE = new THREE.Color('#6db3bd'), cT = new THREE.Color();
  function teinteTravee(v, b, k) {
    const T = b.t, o = k * 8;
    cT.setRGB(T[o + 5], T[o + 6], T[o + 7]);
    if (b.traite[k]) cT.lerp(VOILE, 0.45);
    // (l'état de la taille de ses six ceps voyage dans la partie entière du rouge : modeles.js GLSL_TAILLE)
    cT.r = Math.min(cT.r, 0.996) + b.taille[k];
    b.im.setColorAt(k, cT); v.loin.setColorAt(b.i0 + k, cT);
  }
  // La taille (taille.js) : l'état des six ceps de la travée k du bloc b (deux bits par cep : 1, ses sarments cachés, on le
  // taille de près ; 3, taillé, il porte sa baguette et son courson). Seule sa couleur part vers la carte graphique.
  function tailler(v, b, k, etat) {
    if (b.taille[k] === etat) return;
    b.taille[k] = etat; teinteTravee(v, b, k);
    const ci = b.im.instanceColor, cl = v.loin.instanceColor;
    ci.addUpdateRange(k * 3, 3); ci.needsUpdate = true; cl.addUpdateRange((b.i0 + k) * 3, 3); cl.needsUpdate = true;
  }
  // Le pulvérisateur passe en (x, z) dans la parcelle v : les travées des rangs à moins de demi mètres de part et d'autre,
  // à hauteur de z, reçoivent le traitement. Rend le nombre de travées traitées à l'instant.
  // une partie reprise (sauvegarde.js) : les travées déjà traitées (une chaîne de 0 et de 1 par bloc), repeintes d'un coup
  function retraiter(v, etats) {
    v.blocs.forEach((b, j) => {
      const e = etats[j] || '';
      for (let k = 0; k < b.n; k++) if (e[k] === '1' && !b.traite[k]) { b.traite[k] = 1; teinteTravee(v, b, k); }
      const ci = b.im.instanceColor; ci.clearUpdateRanges(); ci.needsUpdate = true;
    });
    const cl = v.loin.instanceColor; cl.clearUpdateRanges(); cl.needsUpdate = true;
  }
  function traiter(v, x, z, demi) {
    let n = 0;
    for (const b of v.blocs) {
      if (x < b.b.min.x - demi || x > b.b.max.x + demi || z < b.b.min.z - 0.5 || z > b.b.max.z + 0.5) continue;
      const T = b.t;
      for (let k = 0; k < b.n; k++) {
        const o = k * 8;
        if (b.traite[k] || Math.abs(T[o] - x) > demi || Math.abs(T[o + 1] - z) > T[o + 2] / 2 + 0.3) continue;
        b.traite[k] = 1; teinteTravee(v, b, k); n++;
        // seule la couleur de cette travée part vers la carte graphique (pas tout le tampon)
        const ci = b.im.instanceColor, cl = v.loin.instanceColor;
        ci.addUpdateRange(k * 3, 3); ci.needsUpdate = true; cl.addUpdateRange((b.i0 + k) * 3, 3); cl.needsUpdate = true;
      }
    }
    return n;
  }

  yield 'batiments'; // (le chargement : main.js rend la main au navigateur, la barre avance)
  /* ------------------------------------------------------------ bâtiments
     De vieilles bâtisses : murs en pierre de taille (tuffeau), en moellons ou enduits à la chaux ; sur les deux derniers,
     chaînes d'angle et encadrements en tuffeau. Corniche sous l'égout, appuis de fenêtre, seuil de pierre, souche de
     cheminée et ses pots, lucarnes sur certains toits, vigne vierge ou treille sur certaines façades. Ce qui varie d'une
     maison à l'autre est tiré d'après sa place (hm) : le tirage au sort du reste du monde ne bouge pas. */
  const MOELLONS = ['#cdbf9f', '#c7b593', '#d3c4a3'], ENDUITS = ['#e6d4b0', '#ead9bb', '#dfcaa4', '#e9d2a8'];
  const PIERRE = '#e3dac6', APPUI = '#d9cdb2', TAILLE = '#e8decb'; // TAILLE : pierre de taille lisse (chaînes, encadrements)
  // Plaque de pierre de taille posée à plat sur un mur (chaîne d'angle, encadrement) : un seul quadrilatère, à 6 mm du mur,
  // tourné vers n (axe 'x' ou 'z', sens s). Trois fois moins de triangles qu'un bloc, pour un relief qu'on ne voit pas.
  const plaques = [];
  const plaque = (x, y, z, axe, s, l, hh) => {
    const u = l / 2, v = hh / 2, a = axe === 'x' ? [x, y - v, z - u * s] : [x + u * s, y - v, z], b = axe === 'x' ? [x, y - v, z + u * s] : [x - u * s, y - v, z];
    const c = [b[0], y + v, b[2]], d = [a[0], y + v, a[2]];
    plaques.push(...a, ...c, ...b, ...a, ...d, ...c);
  };
  const finirPlaques = L => {
    if (!plaques.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(plaques, 3));
    g.computeVertexNormals();
    L.push(teinter(g, TAILLE));
    plaques.length = 0;
  };
  // Les petits-bois d'une fenêtre de w x hh (deux battants de trois carreaux) : le meneau, deux traverses, plaqués sur la
  // vitre, en quadrilatères tournés vers f (six triangles par fenêtre) ; axe 'z' : une façade, 'x' : un pignon
  const petitsBois = (x, y, z, f, axe = 'z', w = 0.74, hh = 1.1, c = '#efe7d6') => {
    const P = [], p = (u, v) => (axe === 'z' ? [x + u, v, z] : [x, v, z - u]);
    const q = (u0, u1, v0, v1) => { const a = p(u0, v0), b = p(u1, v0), cc = p(u1, v1), d = p(u0, v1); if (f > 0) P.push(...a, ...b, ...cc, ...a, ...cc, ...d); else P.push(...a, ...cc, ...b, ...a, ...d, ...cc); };
    q(-0.025, 0.025, y - hh / 2, y + hh / 2);
    for (const dy of [-hh / 6, hh / 6]) q(-w / 2, w / 2, y + dy - 0.013, y + dy + 0.013);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals();
    return teinter(g, c);
  };
  // (vit : un rez-de-chaussée creusé, la maison du domaine : le mur est percé derrière, le cadre n'est plus qu'un chambranle,
  // l'encadrement de pierre en quatre bandes, la vitre dans vit (transparente) ; le tirage au sort ne bouge pas)
  const fenetre = (L, x, y, z, f, volets, pierre, vit = null) => {
    if (pierre && !vit) plaque(x, y, z + f * 0.006, 'z', f, 1.2, 1.58);
    if (pierre && vit) for (const s of [-1, 1]) { plaque(x + s * 0.545, y, z + f * 0.006, 'z', f, 0.11, 1.58); plaque(x, y + s * 0.73, z + f * 0.006, 'z', f, 0.98, 0.12); }
    if (vit) {
      for (const s of [-1, 1]) L.push(B(0.12, 1.34, 0.08, '#efe7d6', x + s * 0.43, y, z + f * 0.02), B(0.74, 0.12, 0.08, '#efe7d6', x, y + s * 0.61, z + f * 0.02));
      rnd(); vit.push(B(0.74, 1.1, 0.012, '#2f3c4f', x, y, z + f * 0.035)); L.push(petitsBois(x, y, z + f * 0.087, f));
    } else {
      L.push(B(0.98, 1.34, 0.08, '#efe7d6', x, y, z + f * 0.02));
      L.push(B(0.74, 1.1, 0.1, rnd() < 0.2 ? '#4a3a2a' : '#2f3c4f', x, y, z + f * 0.035), petitsBois(x, y, z + f * 0.087, f)); // certaines fenêtres sont déjà allumées
    }
    if (f > 0) L.push(B(1.12, 0.08, 0.2, APPUI, x, y - 0.71, z + f * 0.07)); // appui, côté rue
    if (volets) L.push(B(0.46, 1.32, 0.06, volets, x - 0.75, y, z + f * 0.05), B(0.46, 1.32, 0.06, volets, x + 0.75, y, z + f * 0.05));
  };
  // Feuilles plates (petits losanges) plaquées contre un mur, regroupées par couleur : items [x, y, z, taille, angle, couleur].
  // axe : 'x' pour un mur dont la normale est en x, 'z' pour une façade ; s : sens de la normale (vers l'extérieur).
  function feuilles(L, items, axe, s) {
    const par = new Map();
    for (const [x, y, z, t, a, c] of items) {
      let P = par.get(c);
      if (!P) par.set(c, P = []);
      const pt = (du, dv) => axe === 'x' ? [x, y + dv, z + du] : [x + du, y + dv, z];
      const ca = Math.cos(a) * t, sa = Math.sin(a) * t, p1 = pt(ca, sa), p2 = pt(-sa * 0.7, ca * 0.7), p3 = pt(-ca, -sa), p4 = pt(sa * 0.7, -ca * 0.7);
      if ((axe === 'x') === (s > 0)) P.push(...p1, ...p3, ...p2, ...p1, ...p4, ...p3); else P.push(...p1, ...p2, ...p3, ...p1, ...p3, ...p4);
    }
    for (const [c, P] of par) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.computeVertexNormals();
      L.push(teinter(g, c, T.feuillage));
    }
  }
  // Des tiges plaquées contre un mur (la treille, la vigne vierge en hiver) : items [u0, v0, u1, v1, largeur, retrait], u le
  // long du mur (x d'une façade, axe 'z' ; z d'un pignon, axe 'x'), v la hauteur, le retrait : z d'une façade, x d'un pignon ;
  // un quadrilatère chacune, de l'écorce ; un détail fin, dessiné de près seulement (lod.js)
  function tiges(L, items, axe, s, c) {
    if (!items.length) return;
    const P = [], pt = (u, v, r) => axe === 'x' ? [r, v, u] : [u, v, r];
    for (const [u0, v0, u1, v1, l, r] of items) {
      const du = u1 - u0, dv = v1 - v0, n = Math.hypot(du, dv) || 1, nu = -dv / n * l / 2, nv = du / n * l / 2;
      const a = pt(u0 - nu, v0 - nv, r), b = pt(u1 - nu, v1 - nv, r), cc = pt(u1 + nu, v1 + nv, r), dd = pt(u0 + nu, v0 + nv, r);
      if ((axe === 'x') === (s > 0)) P.push(...a, ...cc, ...b, ...a, ...dd, ...cc); else P.push(...a, ...b, ...cc, ...a, ...cc, ...dd);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.computeVertexNormals();
    const t = teinter(g, c, T.ecorce);
    t.userData.detail = 0.08;
    L.push(t);
  }
  /* Devanture de boutique en applique : un caisson de bois peint plaqué sur le rez-de-chaussée (soubassement, pilastres,
     bandeau de l'enseigne, corniche, lanternes), une vitrine à petits bois (vraie vitre, transparente : MAT_VITRE) et une
     porte vitrée. Derrière la vitre, sur 25 cm : étagères et marchandises en volume, devant l'intérieur de la boutique
     peint en code et éclairé (atlas, matière sans ombre : une boutique allumée). Il donne la profondeur sans creuser la
     maison. V reçoit les vitres. Repère de la maison : façade en z = d / 2, x le long de la façade. */
  const BOIS_E = '#6b4a30', LUEUR = '#ffe1a0', VERRE = '#3a5068';
  // les boutiques qui sont des salles de restaurant (pas d'étagères en vitrine) : le restaurant et l'auberge, et ceux des
  // restaurateurs à découvrir (restaurantsBourg, relaisCroisee : brasserie, pizzeria, table gastronomique, relais routier)
  const SALLES = new Set(['resto', 'brasserie', 'pizzeria', 'gastro', 'routier']);
  function devanture(L, V, Pm, o, w, d) {
    const C = o.vitrine, CF = assombrir(C, 0.7), z0 = d / 2, vw = w * 0.56, vx = -w * 0.14, xp = w * 0.33;
    const X0 = Math.max(-w / 2 + 0.3, vx - vw / 2 - 0.3), X1 = Math.min(w / 2 - 0.3, xp + 0.85), cx = (X0 + X1) / 2, lw = X1 - X0;
    const xm = xp - 0.72, g0 = X0 + 0.13, g1 = xm - 0.13, gx = (g0 + g1) / 2, gw = g1 - g0;
    // soubassement, pilastres et leurs bases, bandeau, moulure, corniche
    L.push(B(gw + 0.26, 0.62, 0.3, C, gx, 0.31, z0 + 0.15), B(gw + 0.3, 0.06, 0.34, CF, gx, 0.64, z0 + 0.17));
    for (const x of [X0, xm, X1]) L.push(B(0.26, 2.74, 0.34, C, x, 1.37, z0 + 0.17), B(0.32, 0.26, 0.38, CF, x, 0.13, z0 + 0.19));
    L.push(B(lw + 0.26, 0.62, 0.36, C, cx, 3.05, z0 + 0.18), B(lw + 0.3, 0.07, 0.4, CF, cx, 2.72, z0 + 0.2), B(lw + 0.42, 0.11, 0.48, CF, cx, 3.41, z0 + 0.24));
    // vitrine : petits bois, traverse d'imposte, la vitre
    const nb = Math.max(2, Math.round(gw / 0.95)), pb = gw / nb;
    for (let i = 1; i < nb; i++) L.push(B(0.05, 2.06, 0.06, C, g0 + i * pb, 1.67, z0 + 0.25));
    L.push(B(gw, 0.05, 0.06, C, gx, 2.28, z0 + 0.25));
    V.push(B(gw, 2.06, 0.01, VERRE, gx, 1.67, z0 + 0.24));
    // dans la vitrine : planche du fond et, sauf au restaurant, deux étagères ; les marchandises
    L.push(B(gw, 0.04, 0.22, BOIS_E, gx, 0.66, z0 + 0.11));
    const table = SALLES.has(o.boutique);
    if (!table) for (const y of [1.3, 1.85]) L.push(B(gw, 0.03, 0.12, BOIS_E, gx, y, z0 + 0.07));
    marchandises(Pm, o.boutique, g0, g1, z0);
    // porte vitrée : panneau bas, montants, traverse, vitre, poignée de laiton
    const pw = X1 - xm - 0.26, px = (X1 + xm) / 2;
    L.push(B(pw, 0.85, 0.06, C, px, 0.43, z0 + 0.22), B(pw, 0.07, 0.07, C, px, 2.3, z0 + 0.22));
    for (const s of [-1, 1]) L.push(B(0.06, 1.45, 0.07, C, px + s * (pw / 2 - 0.03), 1.58, z0 + 0.22));
    L.push(B(0.04, 0.22, 0.05, '#c9a55a', px - pw / 2 + 0.14, 1.12, z0 + 0.27));
    V.push(B(pw, 1.85, 0.01, VERRE, px, 1.78, z0 + 0.21));
    o.entree = facade(o, px, 0.35); // devant le seuil (les clients y rentrent : clients.js)
    // lanternes de part et d'autre du bandeau
    for (const x of [X0, X1]) L.push(B(0.05, 0.05, 0.28, '#2b2b30', x, 3.72, z0 + 0.3), B(0.18, 0.26, 0.18, '#2b2b30', x, 3.6, z0 + 0.46), B(0.13, 0.18, 0.13, LUEUR, x, 3.58, z0 + 0.46));
    // l'intérieur peint, éclairé : derrière la vitrine et derrière la porte
    const fond = (lx, l3, h3, y, porte) => { const p = facade(o, lx, 0.012), W = porte ? 80 : 320; atlas.poser(W, Math.round(W * h3 / l3), (c, w2, h2) => peindreInterieur(c, w2, h2, o.boutique, porte), l3, h3, p.x, y + (o.y || 0), p.z, p.rot, true); };
    fond(gx, gw, 2.06, 1.67, false);
    fond(px, pw, 2.3, 1.15, true);
  }
  // Marchandises en volume dans la vitrine (petites : pas d'ombre portée, voir petit())
  function marchandises(L, genre, g0, g1, z0) {
    const r = hasard(Math.round(g0 * 997) + 13), z = z0 + 0.08, coul = a => a[Math.floor(r() * a.length)];
    if (genre === 'cave') {
      for (const y of [1.33]) for (let x = g0 + 0.1; x < g1 - 0.06; x += 0.2) L.push(C(0.032, 0.032, 0.27, 5, coul(['#1f3b2a', '#3a1820', '#26301f']), x, y + 0.14, z), B(0.05, 0.07, 0.01, '#efe4c8', x, y + 0.1, z + 0.033));
      for (let x = g0 + 0.35; x < g1 - 0.3; x += 0.75) L.push(B(0.5, 0.26, 0.18, '#9a7b55', x, 0.81, z0 + 0.1), C(0.03, 0.03, 0.12, 5, '#1f3b2a', x - 0.12, 1.0, z0 + 0.1), C(0.03, 0.03, 0.12, 5, '#3a1820', x + 0.12, 1.0, z0 + 0.1));
    } else if (genre === 'boulangerie') {
      for (let x = g0 + 0.2; x < g1 - 0.15; x += 0.3) L.push(S(0.06, '#d39443', x, 1.36, z, 1.6, 0.6, 0.9));
      for (let x = g0 + 0.3; x < g1 - 0.3; x += 0.62) {
        L.push(B(0.32, 0.2, 0.18, '#8a6a3a', x, 0.78, z0 + 0.1));
        for (const dx of [-0.08, 0, 0.08]) L.push(C(0.026, 0.026, 0.55, 5, '#d9a55a', x + dx, 1.05, z0 + 0.1));
        L.push(S(0.11, '#b9773a', x + 0.31, 0.74, z0 + 0.11, 1.15, 0.55, 0.85));
      }
    } else if (genre === 'epicerie') {
      for (const y of [1.33]) for (let x = g0 + 0.1; x < g1 - 0.06; x += 0.16) { const h = 0.1 + r() * 0.08; L.push(C(0.045, 0.045, h, 6, coul(['#d8c48a', '#c4552e', '#e8dcc0', '#7a9a4a', '#c9a55a']), x, y + h / 2 + 0.015, z), C(0.047, 0.047, 0.02, 6, coul(['#c0392b', '#2f5d3a', '#d9a832']), x, y + h + 0.025, z)); }
      for (let x = g0 + 0.3; x < g1 - 0.3; x += 0.7) { L.push(B(0.45, 0.16, 0.18, '#9a7b55', x, 0.76, z0 + 0.1)); for (let k = 0; k < 4; k++) L.push(S(0.05, coul(['#c42d3a', '#e0802f', '#9ab84a', '#e2c23a']), x - 0.15 + k * 0.1, 0.87, z0 + 0.1)); }
    } else if (genre === 'bar') {
      for (const y of [1.33]) for (let x = g0 + 0.1; x < g1 - 0.06; x += 0.18) { const h = 0.2 + r() * 0.1; L.push(C(0.03, 0.034, h, 5, coul(['#a8662a', '#2f5d3a', '#cfe0ea', '#6e1f2e', '#d9a832']), x, y + h / 2 + 0.015, z)); }
      L.push(C(0.15, 0.12, 0.3, 8, '#b5532e', g0 + 0.3, 0.83, z0 + 0.11), S(0.22, '#4f7a32', g0 + 0.3, 1.15, z0 + 0.11, 1, 1.2, 0.55));
    } else if (genre === 'labo') {
      // le laboratoire d'œnologie : en haut, des flacons d'échantillon (du rouge, une étiquette blanche, un bouchon) ; au
      // milieu, des erlenmeyers à moitié pleins et un portoir d'éprouvettes ; en bas, l'ébulliomètre de laiton et sa lampe,
      // un analyseur blanc à l'écran allumé
      const VERRE_L = '#d6e6ea', VIN = ['#6e1f2e', '#7a2233', '#a8662a', '#d9c27a'];
      for (let x = g0 + 0.12; x < g1 - 0.08; x += 0.17) {
        L.push(C(0.027, 0.027, 0.13, 6, coul(['#3a1820', '#4a1f28', '#26301f']), x, 1.85 + 0.08, z), C(0.012, 0.012, 0.035, 6, '#f4f1ea', x, 1.85 + 0.165, z));
        L.push(B(0.045, 0.04, 0.008, '#f7f5ef', x, 1.85 + 0.075, z + 0.028));
      }
      for (let x = g0 + 0.2, k = 0; x < g1 - 0.2; x += 0.34, k++) {
        if (k % 3 === 2) {
          // portoir : sa planche, cinq éprouvettes debout, du vin au fond
          L.push(B(0.3, 0.025, 0.08, '#f4f1ea', x, 1.38, z), B(0.3, 0.02, 0.08, '#f4f1ea', x, 1.43, z));
          for (let i = -2; i <= 2; i++) L.push(C(0.009, 0.009, 0.12, 5, VERRE_L, x + i * 0.055, 1.385 + 0.06, z), C(0.0085, 0.0085, 0.05, 5, coul(VIN), x + i * 0.055, 1.385 + 0.025, z));
          continue;
        }
        L.push(C(0.013, 0.05, 0.1, 8, VERRE_L, x, 1.315 + 0.05, z), C(0.013, 0.013, 0.045, 8, VERRE_L, x, 1.315 + 0.12, z), C(0.034, 0.048, 0.035, 8, coul(VIN), x, 1.315 + 0.018, z));
      }
      L.push(C(0.045, 0.055, 0.2, 8, '#c9a55a', g0 + 0.3, 0.68 + 0.1, z0 + 0.1), C(0.007, 0.007, 0.26, 5, '#f4f1ea', g0 + 0.3, 0.68 + 0.33, z0 + 0.1), C(0.035, 0.03, 0.05, 8, '#2b2b30', g0 + 0.3, 0.68 + 0.025, z0 + 0.1));
      L.push(B(0.36, 0.24, 0.18, '#e8eaec', g1 - 0.35, 0.68 + 0.12, z0 + 0.1), B(0.2, 0.1, 0.01, '#dfeef8', g1 - 0.38, 0.68 + 0.16, z0 + 0.195), B(0.06, 0.03, 0.01, '#2f9e63', g1 - 0.22, 0.68 + 0.07, z0 + 0.195));
    } else if (genre === 'pizzeria') {
      // la pizzeria : des pots de basilic, des boîtes de tomates, l'huile d'olive, la pelle à pizza appuyée au fond
      for (let x = g0 + 0.25; x < g1 - 0.2; x += 0.55) L.push(C(0.09, 0.07, 0.13, 8, '#b5532e', x, 0.745, z0 + 0.1), S(0.1, '#3f7a2e', x, 0.86, z0 + 0.1, 1, 0.8, 1));
      for (let x = g0 + 0.5; x < g1 - 0.4; x += 0.55) L.push(C(0.045, 0.045, 0.11, 8, '#c0392b', x, 0.735, z0 + 0.16), C(0.046, 0.046, 0.03, 8, '#e8dcc0', x, 0.74, z0 + 0.16));
      L.push(C(0.03, 0.035, 0.3, 6, '#5a6b2f', g1 - 0.3, 0.83, z0 + 0.06), C(0.012, 0.012, 0.08, 5, '#d9c27a', g1 - 0.3, 1.02, z0 + 0.06));
      L.push(B(0.34, 0.4, 0.02, '#c9a87a', g0 + 0.45, 0.9, z0 + 0.03), B(0.04, 0.9, 0.02, '#a8825a', g0 + 0.45, 1.55, z0 + 0.03));
    } else if (genre === 'brasserie') {
      // la brasserie : l'ardoise du plat du jour, une rangée de verres à pied, un seau à glace et sa bouteille
      L.push(B(0.6, 0.78, 0.03, '#2b2b30', g0 + 0.5, 1.12, z0 + 0.06), B(0.66, 0.05, 0.05, '#6b4a30', g0 + 0.5, 1.53, z0 + 0.06));
      for (let x = g0 + 1.0; x < g1 - 0.6; x += 0.16) L.push(C(0.006, 0.006, 0.1, 4, '#d6e6ea', x, 0.73, z0 + 0.12), C(0.03, 0.018, 0.06, 6, '#d6e6ea', x, 0.81, z0 + 0.12));
      L.push(C(0.09, 0.08, 0.2, 10, '#b9bec4', g1 - 0.35, 0.78, z0 + 0.1), C(0.03, 0.03, 0.26, 6, '#1f3b2a', g1 - 0.35, 0.92, z0 + 0.1), S(0.2, '#4f7a32', g1 - 0.8, 1.0, z0 + 0.1, 1, 1.4, 0.6));
    } else if (genre === 'gastro') {
      // la table gastronomique : un grand bouquet dans un vase, le menu encadré, deux bougies (presque rien : c'est voulu)
      const xm = (g0 + g1) / 2;
      L.push(C(0.07, 0.1, 0.36, 10, '#e8e4dc', xm, 0.86, z0 + 0.1));
      for (const [dx, dy, c] of [[0, 0.32, '#f4f1ea'], [-0.12, 0.25, '#e8b4b8'], [0.12, 0.26, '#f4f1ea'], [-0.05, 0.4, '#d23a4a'], [0.07, 0.38, '#e8b4b8'], [0, 0.18, '#4f7a32']]) L.push(S(0.08, c, xm + dx, 0.86 + dy, z0 + 0.1));
      L.push(B(0.36, 0.48, 0.02, '#c9a55a', g0 + 0.4, 1.05, z0 + 0.06), B(0.3, 0.42, 0.025, '#f4f1ea', g0 + 0.4, 1.05, z0 + 0.065));
      for (const x of [g1 - 0.5, g1 - 0.3]) L.push(C(0.022, 0.022, 0.16, 6, '#f1e8d2', x, 0.76, z0 + 0.1), B(0.02, 0.03, 0.02, LUEUR, x, 0.86, z0 + 0.1));
    } else if (genre === 'routier') {
      // le relais routier : la machine à café, les tasses empilées, l'ardoise du menu ouvrier, un thermos
      L.push(B(0.42, 0.46, 0.3, '#2b2d32', g0 + 0.4, 0.91, z0 + 0.1), B(0.3, 0.12, 0.02, '#a3aab2', g0 + 0.4, 1.02, z0 + 0.26), C(0.02, 0.02, 0.06, 5, '#a3aab2', g0 + 0.4, 0.82, z0 + 0.22));
      for (let k = 0; k < 4; k++) L.push(C(0.04, 0.035, 0.06, 8, '#f4f1ea', g0 + 0.8, 0.71 + k * 0.06, z0 + 0.12));
      L.push(B(0.62, 0.8, 0.03, '#23272a', (g0 + g1) / 2, 1.1, z0 + 0.06), B(0.68, 0.05, 0.05, '#c9a55a', (g0 + g1) / 2, 1.52, z0 + 0.06));
      L.push(C(0.06, 0.06, 0.3, 8, '#c0392b', g1 - 0.35, 0.83, z0 + 0.1), S(0.22, '#4f7a32', g1 - 0.8, 0.95, z0 + 0.1, 1, 1.2, 0.6));
    } else { // restaurant, auberge : une plante, l'ardoise du menu, des bougies
      L.push(C(0.15, 0.12, 0.3, 8, '#b5532e', g0 + 0.3, 0.83, z0 + 0.11), S(0.24, '#4f7a32', g0 + 0.3, 1.2, z0 + 0.11, 1, 1.3, 0.55));
      L.push(B(0.42, 0.58, 0.03, '#2b2b30', g1 - 0.4, 1.0, z0 + 0.12, 0), B(0.46, 0.04, 0.05, '#6b4a30', g1 - 0.4, 1.3, z0 + 0.12));
      for (let x = g0 + 0.9; x < g1 - 0.8; x += 0.8) L.push(C(0.025, 0.025, 0.1, 5, '#f1e8d2', x, 0.73, z0 + 0.1), B(0.02, 0.03, 0.02, LUEUR, x, 0.8, z0 + 0.1));
    }
  }
  // L'intérieur d'une boutique, peint : mur chaud éclairé par des suspensions, puis selon la boutique des rayonnages de
  // bouteilles, de pains ou de bocaux, un comptoir, ou une salle de restaurant (tables nappées, chaises, cadres)
  function peindreInterieur(c, W, H, genre, porte) {
    const k = W / 512; c.scale(k, k); W /= k; H /= k; // dessinée pour 512 px de large, mise à l'échelle
    const r = hasard(W * 31 + H + (genre || '').length * 7), sol = H * 0.82, labo = genre === 'labo';
    let g = c.createLinearGradient(0, 0, 0, H);
    if (labo) { g.addColorStop(0, '#f4f7f8'); g.addColorStop(0.6, '#dde6e9'); g.addColorStop(0.82, '#b8c5cb'); g.addColorStop(1, '#7d8a90'); }
    else { g.addColorStop(0, '#f7dfb2'); g.addColorStop(0.55, '#e3b47a'); g.addColorStop(0.82, '#b07a46'); g.addColorStop(1, '#6e4a2c'); }
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    const lampes = porte ? [W / 2] : [W * 0.2, W * 0.5, W * 0.8];
    if (labo) {
      // un laboratoire : faïence blanche aux murs, sol de résine grise, néons
      c.strokeStyle = 'rgba(110,130,140,0.22)'; c.lineWidth = 1;
      for (let x = 0; x < W; x += 22) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, sol); c.stroke(); }
      for (let y = 0; y < sol; y += 22) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
      c.fillStyle = '#6f7c84'; c.fillRect(0, sol, W, H - sol);
      for (const x of lampes) {
        const rg = c.createRadialGradient(x, H * 0.08, 2, x, H * 0.08, H * 0.6);
        rg.addColorStop(0, 'rgba(240,248,255,0.9)'); rg.addColorStop(1, 'rgba(240,248,255,0)');
        c.fillStyle = rg; c.fillRect(0, 0, W, H);
        c.fillStyle = '#fbfdff'; c.fillRect(x - 34, H * 0.05, 68, 7);
      }
      // étagères de flacons et de verrerie
      for (const y of [H * 0.24, H * 0.4]) {
        c.fillStyle = '#c9d3d8'; c.fillRect(W * 0.04, y, W * 0.92, 4);
        for (let x = W * 0.06; x < W * 0.93; x += 9 + r() * 5) {
          const h = 10 + r() * 9;
          c.fillStyle = ['#3a1820', '#4a1f28', '#cfe0ea', '#26301f', '#a8662a'][Math.floor(r() * 5)]; c.fillRect(x, y - h, 6, h);
          c.fillStyle = '#f7f5ef'; c.fillRect(x, y - h * 0.6, 6, 3);
        }
      }
      // la paillasse : plan de travail noir, placards blancs ; dessus, un analyseur à l'écran allumé, une centrifugeuse, des
      // flacons d'échantillon en rang
      const yp = sol - H * 0.22;
      c.fillStyle = '#e8ecee'; c.fillRect(W * 0.03, yp + 6, W * 0.94, sol - yp - 6);
      c.strokeStyle = 'rgba(90,100,110,0.45)'; for (let x = W * 0.03; x < W * 0.97; x += 46) { c.strokeRect(x + 2, yp + 10, 42, sol - yp - 14); }
      c.fillStyle = '#2b2d33'; c.fillRect(W * 0.02, yp, W * 0.96, 7);
      if (!porte) {
        c.fillStyle = '#f2f4f5'; c.fillRect(W * 0.12, yp - 34, 64, 34); c.fillStyle = '#7fc4e0'; c.fillRect(W * 0.12 + 8, yp - 28, 30, 18);
        c.fillStyle = '#d8dde0'; c.beginPath(); c.ellipse(W * 0.62, yp - 12, 24, 12, 0, 0, 7); c.fill(); c.fillStyle = '#9aa6ad'; c.fillRect(W * 0.62 - 24, yp - 12, 48, 12);
      }
      for (let x = W * (porte ? 0.2 : 0.32); x < W * (porte ? 0.8 : 0.5); x += 11) { c.fillStyle = '#3a1820'; c.fillRect(x, yp - 16, 7, 16); c.fillStyle = '#f7f5ef'; c.fillRect(x, yp - 10, 7, 4); }
    } else {
      c.fillStyle = '#7a5434'; c.fillRect(0, sol, W, H - sol); // parquet
      for (let x = 0; x < W; x += 18) { c.fillStyle = x % 36 ? '#6a4a2e' : '#83603e'; c.fillRect(x, sol, 9, H - sol); }
    }
    if (!labo) for (const x of lampes) {
      const rg = c.createRadialGradient(x, H * 0.16, 2, x, H * 0.16, H * 0.55);
      rg.addColorStop(0, 'rgba(255,244,214,0.95)'); rg.addColorStop(1, 'rgba(255,244,214,0)');
      c.fillStyle = rg; c.fillRect(0, 0, W, H);
      c.strokeStyle = '#2b2018'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H * 0.1); c.stroke();
      c.fillStyle = '#3b2a20'; c.beginPath(); c.moveTo(x - 16, H * 0.17); c.lineTo(x + 16, H * 0.17); c.lineTo(x + 7, H * 0.1); c.lineTo(x - 7, H * 0.1); c.fill();
    }
    const etageres = (couleurs, hMin, hMax, larg) => {
      for (const y of [H * 0.34, H * 0.55, H * 0.74]) {
        c.fillStyle = '#5a3c26'; c.fillRect(W * 0.04, y, W * 0.92, 5);
        for (let x = W * 0.05; x < W * 0.94; x += larg + 2 + r() * 3) { const h = hMin + r() * (hMax - hMin); c.fillStyle = couleurs[Math.floor(r() * couleurs.length)]; c.fillRect(x, y - h, larg, h); }
      }
    };
    if (labo) { /* (dessiné plus haut) */ } else if (genre === 'cave') {
      etageres(['#1f3b2a', '#3a1820', '#26301f', '#4a1f28'], 18, 24, 7);
      c.fillStyle = '#6e4a2c'; for (const x of [W * 0.15, W * 0.78]) { c.beginPath(); c.ellipse(x, sol - 18, 22, 18, 0, 0, 7); c.fill(); c.strokeStyle = '#3b2a20'; c.lineWidth = 2; c.stroke(); }
    } else if (genre === 'boulangerie') {
      // étagères de miches (rondes, entaillées) ; paniers de baguettes debout ; le comptoir et sa vitrine à gâteaux
      for (const y of [H * 0.34, H * 0.55]) {
        c.fillStyle = '#5a3c26'; c.fillRect(W * 0.04, y, W * 0.92, 5);
        for (let x = W * 0.07; x < W * 0.93; x += 19 + r() * 4) {
          c.fillStyle = ['#c98a3e', '#b8742f', '#d9a050'][Math.floor(r() * 3)]; c.beginPath(); c.ellipse(x, y - 6, 9, 7, 0, Math.PI, 0); c.fill();
          c.strokeStyle = '#8a5428'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - 4, y - 9); c.lineTo(x + 2, y - 5); c.stroke();
        }
      }
      for (let x = W * 0.1; x < W * 0.9; x += W * 0.2) {
        for (let k = -2; k <= 2; k++) { c.save(); c.translate(x + k * 4, H * 0.74); c.rotate(k * 0.08); c.fillStyle = '#d9a55a'; c.fillRect(-2.5, -H * 0.2, 5, H * 0.2); c.restore(); }
        c.fillStyle = '#8a6a3a'; c.fillRect(x - 14, H * 0.66, 28, H * 0.09);
      }
      c.fillStyle = '#8a5a34'; c.fillRect(W * 0.05, sol - H * 0.12, W * 0.9, H * 0.12); c.fillStyle = 'rgba(220,235,240,0.55)'; c.fillRect(W * 0.05, sol - H * 0.2, W * 0.9, H * 0.08);
      for (let x = W * 0.1; x < W * 0.9; x += 26) { c.fillStyle = ['#e8c8a0', '#8e2a3b', '#f1e8d2', '#c98a4a'][Math.floor(r() * 4)]; c.beginPath(); c.arc(x, sol - H * 0.135, 6, 0, 7); c.fill(); }
    } else if (genre === 'epicerie') {
      etageres(['#c4552e', '#e8dcc0', '#7a9a4a', '#c9a55a', '#2e6a9a', '#d9a832'], 10, 18, 9);
      c.fillStyle = '#8a5a34'; c.fillRect(W * 0.6, sol - H * 0.15, W * 0.35, H * 0.15);
    } else if (genre === 'bar') {
      etageres(['#a8662a', '#2f5d3a', '#cfe0ea', '#6e1f2e', '#d9a832'], 14, 22, 6);
      c.fillStyle = '#5a3c26'; c.fillRect(0, sol - H * 0.2, W, H * 0.2); c.fillStyle = '#c9a55a'; c.fillRect(0, sol - H * 0.21, W, 4);
      for (let x = W * 0.12; x < W; x += W * 0.18) { c.fillStyle = '#2b2018'; c.fillRect(x - 2, sol - H * 0.12, 4, H * 0.12); c.beginPath(); c.ellipse(x, sol - H * 0.12, 12, 4, 0, 0, 7); c.fill(); }
    } else if (genre === 'pizzeria') {
      // le four à bois au fond (sa voûte de briques, la gueule où le feu luit, les bûches), les tables aux nappes rouges
      const fx = porte ? W * 0.5 : W * 0.72, fy = sol - H * 0.12;
      c.fillStyle = '#8a4a2e'; c.beginPath(); c.ellipse(fx, fy, H * 0.3, H * 0.34, 0, Math.PI, 0); c.fill(); c.fillRect(fx - H * 0.3, fy, H * 0.6, H * 0.12);
      c.strokeStyle = '#6a3420'; c.lineWidth = 1.5; for (let y = fy - H * 0.3; y < fy; y += 9) { c.beginPath(); c.moveTo(fx - H * 0.28, y); c.lineTo(fx + H * 0.28, y); c.stroke(); }
      const fe = c.createRadialGradient(fx, fy, 2, fx, fy, H * 0.16); fe.addColorStop(0, '#fff1a8'); fe.addColorStop(0.45, '#ff9a2e'); fe.addColorStop(1, '#5a1e10');
      c.fillStyle = fe; c.beginPath(); c.ellipse(fx, fy, H * 0.13, H * 0.12, 0, Math.PI, 0); c.fill();
      c.fillStyle = '#6b4a30'; for (let k = 0; k < 5; k++) c.fillRect(fx + H * 0.34, sol - 8 - k * 7, 40, 6);
      if (!porte) for (let x = W * 0.12; x < W * 0.5; x += W * 0.2) {
        c.fillStyle = '#5a3c26'; c.fillRect(x - 28, sol - H * 0.24, 5, H * 0.24); c.fillRect(x + 23, sol - H * 0.24, 5, H * 0.24);
        c.fillStyle = '#b8322a'; c.beginPath(); c.ellipse(x, sol - H * 0.14, 32, 8, 0, 0, 7); c.fill(); c.fillRect(x - 32, sol - H * 0.14, 64, H * 0.1);
        c.fillStyle = '#f4f1ea'; for (let k = -24; k < 30; k += 16) c.fillRect(x + k, sol - H * 0.14, 8, H * 0.1);
      }
    } else if (genre === 'brasserie') {
      // le comptoir de zinc et ses pompes, le grand miroir doré au-dessus des banquettes rouges, les tables de marbre
      c.fillStyle = '#c9a55a'; c.fillRect(W * 0.08, H * 0.2, W * (porte ? 0.84 : 0.5), H * 0.28); c.fillStyle = '#d9e2e6'; c.fillRect(W * 0.1, H * 0.22, W * (porte ? 0.8 : 0.46), H * 0.24);
      c.fillStyle = '#7a2233'; c.fillRect(0, sol - H * 0.22, W * (porte ? 1 : 0.6), H * 0.14);
      if (!porte) {
        c.fillStyle = '#8f9aa3'; c.fillRect(W * 0.64, sol - H * 0.24, W * 0.34, H * 0.24); c.fillStyle = '#c4ccd2'; c.fillRect(W * 0.63, sol - H * 0.26, W * 0.36, 5);
        for (let x = W * 0.68; x < W * 0.95; x += 18) { c.fillStyle = '#c9a55a'; c.fillRect(x, sol - H * 0.38, 4, H * 0.12); c.fillStyle = '#2b2018'; c.fillRect(x - 2, sol - H * 0.4, 8, 6); }
        for (let x = W * 0.12; x < W * 0.6; x += W * 0.16) { c.fillStyle = '#e8e4dc'; c.beginPath(); c.ellipse(x, sol - H * 0.12, 20, 5, 0, 0, 7); c.fill(); c.fillStyle = '#2b2b30'; c.fillRect(x - 2, sol - H * 0.12, 4, H * 0.12); }
      }
    } else if (genre === 'gastro') {
      // une salle feutrée : deux grandes toiles, des tables aux nappes blanches jusqu'au sol, un lustre de plus
      for (let x = W * 0.2; x < W * 0.9; x += W * 0.45) { c.fillStyle = '#c9a55a'; c.fillRect(x - 40, H * 0.22, 80, 56); c.fillStyle = ['#3d5f8e', '#7a2233'][Math.floor(r() * 2)]; c.fillRect(x - 35, H * 0.22 + 5, 70, 46); c.fillStyle = 'rgba(255,240,210,.35)'; c.beginPath(); c.arc(x - 8, H * 0.22 + 22, 12, 0, 7); c.fill(); }
      const lu = c.createRadialGradient(W / 2, H * 0.1, 2, W / 2, H * 0.1, H * 0.4); lu.addColorStop(0, 'rgba(255,248,225,.9)'); lu.addColorStop(1, 'rgba(255,248,225,0)'); c.fillStyle = lu; c.fillRect(0, 0, W, H);
      for (let x = W * 0.18; x < W; x += W * 0.32) { c.fillStyle = '#fbfaf6'; c.beginPath(); c.ellipse(x, sol - H * 0.2, 36, 8, 0, 0, 7); c.fill(); c.fillRect(x - 36, sol - H * 0.2, 72, H * 0.2); c.fillStyle = '#ffe1a0'; c.beginPath(); c.arc(x, sol - H * 0.24, 3, 0, 7); c.fill(); c.fillStyle = '#d6e6ea'; c.fillRect(x - 14, sol - H * 0.27, 3, 8); c.fillRect(x + 11, sol - H * 0.27, 3, 8); }
    } else if (genre === 'routier') {
      // la grande salle : des tables en rang aux nappes à carreaux, le comptoir et sa machine à café, la télévision au mur
      c.fillStyle = '#2b2d32'; c.fillRect(W * 0.72, H * 0.2, 70, 42); c.fillStyle = '#5f8fb8'; c.fillRect(W * 0.72 + 4, H * 0.2 + 4, 62, 34);
      c.fillStyle = '#8a5a34'; c.fillRect(W * 0.62, sol - H * 0.2, W * 0.36, H * 0.2); c.fillStyle = '#2b2d32'; c.fillRect(W * 0.7, sol - H * 0.32, 26, H * 0.12);
      if (!porte) for (let x = W * 0.08; x < W * 0.55; x += W * 0.17) {
        for (let k = 0; k < 6; k++) { c.fillStyle = k % 2 ? '#f4f1ea' : '#c0392b'; c.fillRect(x + k * 11, sol - H * 0.15, 11, H * 0.05); c.fillStyle = k % 2 ? '#c0392b' : '#f4f1ea'; c.fillRect(x + k * 11, sol - H * 0.1, 11, H * 0.05); }
        c.fillStyle = '#5a3c26'; c.fillRect(x + 4, sol - H * 0.05, 4, H * 0.05); c.fillRect(x + 56, sol - H * 0.05, 4, H * 0.05);
      }
    } else { // salle de restaurant : cadres, tables nappées, chaises, bougies
      for (let x = W * 0.12; x < W * 0.9; x += W * 0.26) { c.fillStyle = '#6b4a30'; c.fillRect(x, H * 0.3, 38, 28); c.fillStyle = ['#7a8f6a', '#c98a4a', '#8e5a6a'][Math.floor(r() * 3)]; c.fillRect(x + 4, H * 0.3 + 4, 30, 20); }
      for (let x = W * 0.16; x < W; x += W * 0.3) {
        c.fillStyle = '#5a3c26'; c.fillRect(x - 30, sol - H * 0.26, 6, H * 0.26); c.fillRect(x + 24, sol - H * 0.26, 6, H * 0.26); // dossiers
        c.fillStyle = '#f4f1ea'; c.beginPath(); c.ellipse(x, sol - H * 0.15, 34, 9, 0, 0, 7); c.fill(); c.fillRect(x - 34, sol - H * 0.15, 68, H * 0.12);
        c.fillStyle = '#ffe1a0'; c.beginPath(); c.arc(x, sol - H * 0.19, 3, 0, 7); c.fill();
      }
    }
    // les bords plus sombres : de la profondeur
    g = c.createLinearGradient(0, 0, W, 0);
    const t = labo ? '30,40,48' : '40,24,12';
    g.addColorStop(0, `rgba(${t},0.45)`); g.addColorStop(0.12, `rgba(${t},0)`); g.addColorStop(0.88, `rgba(${t},0)`); g.addColorStop(1, `rgba(${t},0.45)`);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  // o : x, z, w (façade), d (profondeur), h, rot (0 : façade vers +z), options (mur : couleur imposée)
  const MAISONS_NOEL = [];
  function maison(o) {
    const L = [], { w, d, h } = o, ht = o.ht ?? Math.min(w, d) * 0.55, surZ = d > w;
    const zh = o.zh ?? o.z; // (zh : la place d'où sont tirés ses détails, quand la maison a été agrandie sans changer d'allure)
    const hm = k => hache(o.x * 0.37 + k * 1.7, zh * 0.71 - k * 2.3);
    const genre = o.mur ? 'taille' : hm(1) < 0.42 ? 'taille' : hm(1) < 0.72 ? 'enduit' : 'moellon';
    // (une habitation sur trois est blanche, d'après sa place ; ses chaînes d'angle et ses encadrements : blancs.js)
    const blanc = o.vitrine || o.boutique || o.drapeau || o.creux || o.colombages ? null : blancDe(o.x, o.z); HABITATIONS.push([o.x, o.z, o.vitrine || o.boutique || o.drapeau ? 'commerce' : '', blanc]);
    const mur = blanc || o.mur || (genre === 'taille' ? TUF : genre === 'enduit' ? ENDUITS[Math.floor(hm(2) * 4)] : MOELLONS[Math.floor(hm(2) * 3)]);
    const pierre = blanc !== null || genre !== 'taille', ardoise = o.toit || [ARD, ARD2, '#62666f'][Math.floor(hm(8) * 3)];
    // (creux : le rez-de-chaussée creusé, la maison du domaine qu'on visite ; maison.js. Le bloc commence à l'étage, les murs
    // du bas sont faits plus loin, percés aux fenêtres et à la porte ; le soubassement, une bande le long de chaque mur)
    // (creux, l'étage aussi : ses murs percés jusqu'à H2, le plafond de l'étage ; au-dessus, les combles restent pleins)
    const HC = 2.95, EP = 0.45, VC = o.creux ? [] : null, H2 = 5.65;
    if (o.creux) {
      L.push(B(w, h - H2, d, mur, 0, H2 + (h - H2) / 2, 0));
      const so = o.socle || '#b9a98b', ex = 0.07;
      L.push(B(w + 2 * ex, 0.6, EP + ex, so, 0, 0.3, -d / 2 + (EP - ex) / 2), B(EP + ex, 0.6, d - 2 * EP, so, -w / 2 + (EP - ex) / 2, 0.3, 0), B(EP + ex, 0.6, d - 2 * EP, so, w / 2 - (EP - ex) / 2, 0.3, 0));
    } else L.push(B(w, h, d, mur, 0, h / 2, 0));
    if (!o.creux) L.push(B(w + 0.14, 0.6, d + 0.14, o.socle || '#b9a98b', 0, 0.3, 0));
    L.push(...toit(w, d, ht, ardoise, 0, h, 0, surZ, { mur }));
    // corniche sous l'égout, le long des deux pans
    if (surZ) for (const s of [1, -1]) L.push(B(0.18, 0.26, d + 0.12, APPUI, s * (w / 2 + 0.07), h - 0.2, 0));
    else for (const s of [1, -1]) L.push(B(w + 0.12, 0.26, 0.18, APPUI, 0, h - 0.2, s * (d / 2 + 0.07)));
    // chaînes d'angle : blocs de tuffeau alternés, un peu en saillie
    if (pierre) for (const sx of [1, -1]) for (const sz of [1, -1]) for (let i = 0, y = 0.85; y < h - 0.4; i++, y += 0.5) {
      const lx = i % 2 ? 0.32 : 0.56, lz = i % 2 ? 0.56 : 0.32;
      plaque(sx * (w / 2 - lx / 2), y, sz * (d / 2 + 0.006), 'z', sz, lx, 0.46);
      plaque(sx * (w / 2 + 0.006), y, sz * (d / 2 - lz / 2), 'x', sx, lz, 0.46);
    }
    // souche de cheminée, son chapeau, ses pots
    const E = (surZ ? w : d) / 2, kp = ht / (E + 0.4), faite = h + kp * E + 0.2;
    if (o.cheminee !== false) {
      const cx = surZ ? 0 : w * 0.3, cz = surZ ? d * 0.22 : 0, haut = faite + 0.95;
      L.push(B(0.78, 2.4, 0.62, APPUI, cx, haut - 1.2, cz), B(0.92, 0.1, 0.76, PIERRE, cx, haut + 0.05, cz));
      for (const dx of [-0.17, 0.17]) L.push(B(0.16, 0.3, 0.16, '#9a5a3e', cx + dx, haut + 0.25, cz));
    }
    const etages = o.etages ?? Math.max(1, Math.floor((h - 0.3) / 2.8)), nf = o.nf ?? Math.max(1, Math.floor(w / 3.1));
    const porte = o.porte ?? Math.floor(nf / 2), colX = i => -w / 2 + (i + 0.5) * w / nf;
    for (let e = 0; e < etages; e++) for (let i = 0; i < nf; i++) {
      const x = colX(i), y = 1.75 + e * 2.8, vit = o.creux ? VC : null; // (creux : de vraies vitres aux deux niveaux)
      fenetre(L, x, y, -d / 2, -1, o.volets, pierre, vit);
      // (tirage : une maison qui reçoit une devanture après coup, le laboratoire : on tire quand même au sort les fenêtres
      // qu'elle remplace, la suite du tirage du monde ne bouge pas)
      if (e === 0 && o.vitrine) { if (o.tirage && i !== porte) rnd(); continue; }
      if (e === 0 && i === porte && o.creux) {
        // (creux : la porte est un battant à part, qui s'ouvre ; maison.js : porteMaison) ; l'encadrement de pierre en trois
        // bandes, la marche
        if (pierre) { for (const s of [-1, 1]) plaque(x + s * 0.65, 1.24, d / 2 + 0.006, 'z', 1, 0.15, 2.48); plaque(x, 2.39, d / 2 + 0.006, 'z', 1, 1.15, 0.18); }
        L.push(B(1.5, 0.14, 0.42, '#cbbf9f', x, 0.07, d / 2 + 0.21));
        continue;
      }
      if (e === 0 && i === porte) {
        if (pierre) plaque(x, 1.24, d / 2 + 0.006, 'z', 1, 1.45, 2.48);
        const pc = o.porteC || '#5b3a2a', pf = d / 2 + 0.11;
        L.push(B(1.15, 2.25, 0.12, pc, x, 1.12, d / 2 + 0.04), B(1.5, 0.14, 0.42, '#cbbf9f', x, 0.07, d / 2 + 0.21));
        // la porte ancienne : deux panneaux moulurés en bas, le haut vitré et son croisillon, le bouton et la fente de laiton
        for (const s of [-1, 1]) L.push(B(0.38, 0.95, 0.02, assombrir(pc, 0.8), x + s * 0.24, 0.64, pf));
        L.push(B(0.84, 0.62, 0.02, '#2f3c4f', x, 1.68, pf), B(0.035, 0.62, 0.03, pc, x, 1.68, pf + 0.006), B(0.84, 0.035, 0.03, pc, x, 1.68, pf + 0.006));
        L.push(S(0.035, '#c9a55a', x + 0.42, 1.08, pf + 0.03), B(0.24, 0.045, 0.015, '#c9a55a', x, 1.26, pf));
        continue;
      }
      fenetre(L, x, y, d / 2, 1, o.volets, pierre, vit);
      if (e >= 1 && o.fleurs !== false && rnd() < 0.45) {
        L.push(B(0.96, 0.17, 0.24, '#6b4a30', x, y - 0.74, d / 2 + 0.15), B(0.9, 0.07, 0.2, '#4f7a32', x, y - 0.63, d / 2 + 0.15));
        const fl = pick(['#d23a4a', '#e86a8a', '#c42d3a', '#f4f1ea', '#e0457a']);
        for (let k = 0; k < 5; k++) L.push(B(0.12, 0.11, 0.12, k % 2 ? fl : '#5d8a36', x - 0.36 + k * 0.18, y - 0.55 + (k % 2) * 0.03, d / 2 + 0.16));
      }
    }
    // (creux) les murs du rez-de-chaussée, 45 cm, percés : les fenêtres (0,98 x 1,34 m, de 1,08 à 2,42 m), la porte (1,15 x
    // 2,25 m) ; le soubassement de la façade, ouvert à la porte
    if (o.creux) {
      const fy0 = 1.75 - 0.67, fy1 = 1.75 + 0.67, xp = colX(porte);
      // (percer : un mur de yb à yh ; ses trous [centre, largeur, bas, haut])
      const percer = (z0, z1, trous, yb = 0, yh = HC) => {
        let p = -w / 2;
        const H = yh - yb, M = (yb + yh) / 2;
        for (const [m, l, y0, y1] of trous) {
          if (m - l / 2 > p) L.push(B(m - l / 2 - p, H, z1 - z0, mur, (p + m - l / 2) / 2, M, (z0 + z1) / 2));
          if (y0 > yb) L.push(B(l, y0 - yb, z1 - z0, mur, m, (yb + y0) / 2, (z0 + z1) / 2));
          L.push(B(l, yh - y1, z1 - z0, mur, m, (y1 + yh) / 2, (z0 + z1) / 2));
          p = m + l / 2;
        }
        if (w / 2 > p) L.push(B(w / 2 - p, H, z1 - z0, mur, (p + w / 2) / 2, M, (z0 + z1) / 2));
      };
      const fen = i => [colX(i), 0.98, fy0, fy1], fen2 = i => [colX(i), 0.98, fy0 + 2.8, fy1 + 2.8];
      percer(d / 2 - EP, d / 2, [...Array(nf).keys()].map(i => (i === porte ? [xp, 1.15, 0, 2.25] : fen(i))));
      percer(-d / 2, -d / 2 + EP, [...Array(nf).keys()].map(fen));
      for (const s of [-1, 1]) L.push(B(EP, HC, d - 2 * EP, mur, s * (w / 2 - EP / 2), HC / 2, 0));
      // l'étage : ses fenêtres (de 3,88 à 5,22 m), ses pignons
      percer(d / 2 - EP, d / 2, [...Array(nf).keys()].map(fen2), HC, H2);
      percer(-d / 2, -d / 2 + EP, [...Array(nf).keys()].map(fen2), HC, H2);
      for (const s of [-1, 1]) L.push(B(EP, H2 - HC, d - 2 * EP, mur, s * (w / 2 - EP / 2), (HC + H2) / 2, 0));
      const so = o.socle || '#b9a98b', ex = 0.07;
      for (const s of [-1, 1]) { const a = s < 0 ? -w / 2 - ex : xp + 0.578, b = s < 0 ? xp - 0.578 : w / 2 + ex; L.push(B(b - a, 0.6, EP + ex, so, (a + b) / 2, 0.3, d / 2 - (EP - ex) / 2)); }
    }
    // lucarnes de tuffeau sur le pan de la façade, à l'aplomb des fenêtres
    if (!surZ && h >= 6 && o.lucarnes !== false && hm(3) < 0.6) {
      const zf = d / 2 - 0.15, y0 = h + kp * (d / 2 - zf) + 0.1, hb = 1.5 + 1.7 * kp;
      for (const i of nf >= 3 && w >= 11 ? [0, nf - 1] : [Math.floor(nf / 2)]) {
        const x = colX(i);
        L.push(B(1.3, hb, 1.6, PIERRE, x, y0 + 1.5 - hb / 2, zf - 0.8));
        L.push(...toit(1.3, 1.6, 0.62, ardoise, x, y0 + 1.5, zf - 0.8, true, { mur: PIERRE, egout: 0.12, rive: 0.14, ep: 0.12 }));
        L.push(B(0.72, 0.92, 0.07, '#efe7d6', x, y0 + 0.78, zf + 0.02), B(0.54, 0.74, 0.09, '#2f3c4f', x, y0 + 0.78, zf + 0.03));
      }
    }
    // une treille au-dessus du rez-de-chaussée, ou de la vigne vierge qui grimpe au pignon ; en décembre, nues (tiges)
    if (!o.vitrine && o.plantes !== false) {
      const zv = d / 2 + 0.05;
      if (hm(4) < 0.3) {
        // la treille : le cep, le fil de fer, le cordon de vieux bois qui le suit de part et d'autre, ses coursons taillés
        // courts et quelques sarments nus qui montent en arc (plus de feuilles ni de grappes)
        const xt = colX(porte) + 0.85, T0 = [];
        L.push(C(0.05, 0.08, 2.75, 5, '#5e4a36', xt, 1.37, zv + 0.03), B(w - 0.9, 0.02, 0.02, '#3a3a3e', 0, 2.8, zv + 0.06));
        for (const sg of [-1, 1]) {
          const x1 = sg < 0 ? -w / 2 + 0.5 : w / 2 - 0.5;
          let px = xt, py = 2.74;
          for (let k = 1; k < 60; k++) {
            const nx = xt + sg * k * 0.35, fin = sg < 0 ? nx <= x1 : nx >= x1, x = fin ? x1 : nx, y = 2.74 + 0.03 * Math.sin(k * 1.7 + o.x);
            T0.push([px, py, x, y, 0.04 * Math.max(0.45, 1 - k * 0.06), zv + 0.07]);
            px = x; py = y;
            if (fin) break;
          }
        }
        for (let x = -w / 2 + 0.6; x < w / 2 - 0.5; x += 0.26) {
          const j = hache(x * 4.1 + zh, o.x), j2 = hache(x * 2.3 - o.x, zh + 1);
          if (j < 0.55) { T0.push([x, 2.76, x + (j - 0.27) * 0.15, 2.95 + j * 0.12, 0.016, zv + 0.075]); continue; } // un courson
          let px = x, py = 2.76, an = 1.25 + (j - 0.75) * 1.6;
          const l = (0.5 + 0.5 * j2) / 4, sens = j > 0.75 ? 1 : -1;
          for (let k = 0; k < 4; k++) { const nx = px + Math.cos(an) * l, ny = py + Math.sin(an) * l; T0.push([px, py, nx, ny, 0.013 * (1 - k * 0.18), zv + 0.08]); px = nx; py = ny; an -= sens * 0.28; }
        }
        tiges(L, T0, 'z', 1, '#6e5038');
      } else if (hm(5) < 0.32) {
        // la vigne vierge : ses feuilles sont tombées ; reste sur le pignon (sans fenêtre) le réseau de ses tiges brun rouge,
        // qui partent du pied près de l'angle, montent en se ramifiant, s'élargissent en éventail vers l'arrière et débordent
        // sur l'angle de la façade ; quelques dernières feuilles rouges
        const sx = hm(6) < 0.5 ? 1 : -1, top = h * (0.55 + 0.35 * hm(7)), r = hasard(Math.floor(hm(9) * 1e9)), T0 = [], C0 = [], dern = [];
        const xp = sx * (w / 2 + 0.035), large = v => 0.45 + 2.4 * Math.sin(Math.PI * Math.min(1, v / top * 1.15));
        const tige = (u, v, an, reste, l, n) => {
          for (let k = 0; k < 50 && reste > 0 && l > 0.006; k++) {
            const nu = u + Math.cos(an) * 0.2, nv = v + Math.sin(an) * 0.2;
            if (nv > top || nu > d / 2 - 0.04 || nu < d / 2 - large(nv) - 0.15) break;
            T0.push([u, v, nu, nv, l, xp + sx * k * 0.0004]);
            if (r() < 0.06 && dern.length < 10) dern.push([xp + sx * 0.01, nv, nu, 0.1 + 0.05 * r(), r() * 6.3, ['#7a2a24', '#8e2a3b', '#6e2a22'][dern.length % 3]]);
            u = nu; v = nv; reste -= 0.2; l *= 0.985;
            an += (r() - 0.5) * 0.55 + (1.75 - an) * 0.1; // (elle monte, un peu vers l'arrière, en zigzag)
            if (r() < 0.3 && n < 5) tige(u, v, an + (r() < 0.6 ? 0.7 : -0.6) * (0.6 + 0.6 * r()), reste * 0.65, l * 0.62, n + 1);
          }
        };
        const nb = 3 + Math.floor(r() * 2);
        for (let k = 0; k < nb; k++) tige(d / 2 - 0.15 - k * 0.2 - r() * 0.1, 0.05, 1.62 + (r() - 0.3) * 0.3, top * 1.3, 0.032, 0);
        // sur l'angle de la façade, quelques tiges qui ont tourné le coin
        for (let k = 0; k < 4; k++) {
          let px = sx * (w / 2 - 0.03), py = top * (0.2 + 0.18 * k + 0.08 * r()), an = sx > 0 ? Math.PI - 0.25 - 0.3 * r() : 0.25 + 0.3 * r();
          for (let i = 0; i < 2 + Math.floor(r() * 3); i++) { const nx = px + Math.cos(an) * 0.2, ny = py + Math.sin(an) * 0.2; C0.push([px, py, nx, ny, 0.014, d / 2 + 0.035]); px = nx; py = ny; an += (r() - 0.5) * 0.5; }
        }
        tiges(L, T0, 'x', sx, '#6a3a2b'); tiges(L, C0, 'z', 1, '#6a3a2b');
        feuilles(L, dern, 'x', sx);
      }
    }
    const V = [], Pm = [];
    if (o.vitrine) {
      devanture(L, V, Pm, o, w, d);
      if (o.banne) for (let k = 0; k < 6; k++) { // le store, sous le bandeau
        const vw = w * 0.56, vx = -w * 0.14, g = new THREE.BoxGeometry(vw / 6, 0.08, 1.4); g.rotateX(0.32);
        g.translate(vx - vw / 2 + (k + 0.5) * vw / 6, 2.56, d / 2 + 0.98);
        L.push(teinter(g, k % 2 ? '#f3ead8' : o.banne));
      }
    }
    if (o.drapeau) {
      L.push(C(0.04, 0.04, 2.6, 5, '#ddd', 0, h - 0.5, d / 2 + 0.9, 'y'));
      L.push(B(0.05, 0.6, 0.3, '#2b4ea2', 0, h + 0.4, d / 2 + 1.0), B(0.05, 0.6, 0.3, '#f4f1ea', 0, h + 0.4, d / 2 + 1.3), B(0.05, 0.6, 0.3, '#d23a3a', 0, h + 0.4, d / 2 + 1.6));
    }
    // une tourelle d'escalier ronde à l'angle de la façade, son toit en poivrière (le village du château)
    if (o.tourelle) {
      const sx = hm(9) < 0.5 ? 1 : -1, tx = sx * (w / 2 - 0.15), tz = d / 2 - 0.15, ht2 = h + 1.6;
      L.push(C(1.3, 1.3, ht2, 12, mur, tx, ht2 / 2, tz), C(1.36, 1.36, 0.22, 12, APPUI, tx, ht2 - 0.1, tz), C(0, 1.6, 3.4, 12, ardoise, tx, ht2 + 1.7, tz));
      L.push(C(0.04, 0.04, 0.9, 5, '#7a7f88', tx, ht2 + 3.7, tz));
      for (const y of [2.6, 5.2]) if (y < ht2 - 0.8) L.push(B(0.42, 0.8, 0.12, '#2f3c4f', tx + sx * 0.65, y, tz + 1.12, sx * 0.5));
      // (sa boîte, posée une fois les herbes semées : elle sort de 1,15 m de la façade et du pignon, on y entrait ; 09/12/2026)
      const r0 = o.rot || 0, cxT = o.x + tx * Math.cos(r0) + tz * Math.sin(r0), czT = o.z + tz * Math.cos(r0) - tx * Math.sin(r0);
      plusTard.push(() => { col.boiteO(cxT, czT, 2.6, 2.6, r0).haut = true; });
    }
    // colombages : pans de bois de l'étage (sablières, poteaux aux tableaux des fenêtres, croix de Saint-André entre elles)
    if (o.colombages) {
      const z = d / 2 + 0.03, y0 = 2.95, y1 = h - 0.32, BOIS = '#6b4a30';
      L.push(B(w + 0.06, 0.22, 0.08, BOIS, 0, y0, z), B(w + 0.06, 0.2, 0.08, BOIS, 0, y1, z));
      const xs = [-w / 2 + 0.12, w / 2 - 0.12];
      for (let i = 0; i < nf; i++) xs.push(colX(i) - 0.62, colX(i) + 0.62);
      xs.sort((a, b) => a - b);
      for (const x of xs) L.push(B(0.16, y1 - y0, 0.08, BOIS, x, (y0 + y1) / 2, z));
      for (let k = 0; k + 1 < xs.length; k++) {
        const a = xs[k], b = xs[k + 1], lw = b - a;
        if (lw < 0.9 || lw > 3) continue;
        const ym = (y0 + y1) / 2, hh = y1 - y0, l = Math.hypot(lw, hh), ang = Math.atan2(hh, lw);
        for (const s of [1, -1]) { const g = new THREE.BoxGeometry(l, 0.13, 0.07); g.rotateZ(s * ang); g.translate((a + b) / 2, ym, z + 0.005); L.push(teinter(g, BOIS)); }
      }
    }
    finirPlaques(L);
    // (sa fiche pour le décor de Noël et les fumées de l'hiver, noel.js, hiver.js : où sont sa porte, son égout, sa cheminée)
    MAISONS_NOEL.push({ x: o.x, z: o.z, y: o.y || 0, rot: o.rot || 0, w, d, h, xp: colX(porte), vitrine: !!o.vitrine, creux: !!o.creux, surZ, chem: o.cheminee !== false ? [surZ ? 0 : w * 0.3, faite + 1.35, surZ ? d * 0.22 : 0] : null });
    poser(L, o.x, o.z, o.rot || 0, bati, o.y);
    if (V.length) poser(V, o.x, o.z, o.rot || 0, vitresB, o.y);
    if (Pm.length) poser(Pm, o.x, o.z, o.rot || 0, proches, o.y);
    if (Math.abs(Math.sin(2 * (o.rot || 0))) > 1e-3) {
      // une maison de biais (le village du château, tournée vers lui ; la route du château) : sa boîte tournée, son
      // contour sur la mini-carte
      // (une devanture : sa boîte avance de 36 cm devant la façade, comme celle d'une maison droite ; 09/12/2026)
      const r0 = o.rot || 0, co = Math.cos(r0), si = Math.sin(r0), av = o.vitrine ? 0.36 : 0;
      col.boiteO(o.x + si * av / 2, o.z + co * av / 2, w, d + av, r0).haut = true;
      plan.push({ t: 'p', pts: [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([x, z]) => [o.x + x * co + z * si, o.z + z * co - x * si]) });
      return o;
    }
    if (o.creux) { maisonCreuse(o, VC, colX(porte), EP); return o; }
    // collision : la maison, et sa devanture (36 cm devant la façade) ; une devanture ajoutée après coup (le laboratoire) a
    // sa boîte à part, posée une fois les herbes semées (leur tirage au sort ne bouge pas)
    const tourne = Math.abs(Math.sin(o.rot || 0)) > 0.5, av = o.vitrine && !o.tirage ? 0.36 : 0, r0 = o.rot || 0;
    // (tard : une maison ajoutée après coup là où l'herbe pousse, le relais routier : sa boîte posée une fois les herbes
    // semées, leur tirage au sort ne bouge pas)
    const bcx = o.x + Math.sin(r0) * av / 2, bcz = o.z + Math.cos(r0) * av / 2, bw = tourne ? d + av : w, bd = tourne ? w : d + av;
    const bx = o.tard ? { x0: bcx - bw / 2, z0: bcz - bd / 2, x1: bcx + bw / 2, z1: bcz + bd / 2 } : col.boiteC(bcx, bcz, bw, bd);
    if (o.tard) plusTard.push(() => { col.boiteC(bcx, bcz, bw, bd).haut = true; }); else bx.haut = true;
    if (o.vitrine && o.tirage) {
      const a = d / 2 + 0.18, cx = o.x + Math.sin(r0) * a, cz = o.z + Math.cos(r0) * a;
      plusTard.push(() => { col.boiteC(cx, cz, tourne ? 0.36 : w, tourne ? w : 0.36).haut = true; });
    }
    plan.push({ t: 'b', x0: bx.x0, z0: bx.z0, x1: bx.x1, z1: bx.z1 });
    contact.jupe(bx.x0 - 0.07, bx.z0 - 0.07, bx.x1 + 0.07, bx.z1 + 0.07, 1.7, 0.5);
    return o;
  }
  /* La maison du domaine creusée (maison.js) : ses murs du bas arrêtent (la porte, une boîte de plus, passable quand on la
     passe), son intérieur est une boîte fantôme (le soleil y est coupé, la caméra du dehors n'y entre pas, rien n'y pousse) ;
     l'intérieur et ses meubles (leurs boîtes), les vitres du rez-de-chaussée, la porte qui pivote et sa chatière. Une maison
     droite seulement (o.rot = 0). Tout est rangé dans MONDE_MAISON (main.js : la maison côté jeu). */
  function maisonCreuse(o, VC, xp, EP) {
    const { w, d } = o, X0 = o.x - w / 2, X1 = o.x + w / 2, Z0 = o.z - d / 2, Z1 = o.z + d / 2, xw = o.x + xp;
    // (ses boîtes se posent une fois les herbes semées, plusTard : la maison agrandie ne change rien à leur tirage au sort ;
    // d'ici là, une boîte à l'emprise d'avant, de z = -69 à -59, tient sa place)
    const avant = col.boite(X0, Z1 - 10, X1, Z1); avant.haut = true; avant.fantome = true;
    plan.push({ t: 'b', x0: X0, z0: Z0, x1: X1, z1: Z1 });
    contact.jupe(X0 - 0.07, Z0 - 0.07, X1 + 0.07, Z1 + 0.07, 1.7, 0.5);
    // l'intérieur : un maillage, ses meubles et ses cloisons (des boîtes basses : la caméra du dehors ne s'en soucie pas)
    const I = interieurMaison();
    const mI = new THREE.Mesh(indexer(fusion(I.G), true), MAT);
    mI.castShadow = false; mI.receiveShadow = true; mI.matrixAutoUpdate = false; mI.name = 'intérieur de la maison';
    scene.add(mI);
    // (chaque boîte à son niveau : celles du bas n'arrêtent pas à l'étage, ni celles de l'étage en bas ; maison.js : ETAGE)
    plusTard.push(() => {
      col.retirer(avant);
      for (const b of [[X0, Z0, X1, Z0 + EP], [X0, Z0, X0 + EP, Z1], [X1 - EP, Z0, X1, Z1], [X0, Z1 - EP, xw - 0.575, Z1], [xw + 0.575, Z1 - EP, X1, Z1]]) col.boite(...b).haut = true;
      const colPorte = col.boite(xw - 0.575, Z1 - EP, xw + 0.575, Z1); colPorte.haut = true;
      const salle = col.boite(X0 + EP, Z0 + EP, X1 - EP, Z1 - EP); salle.haut = true; salle.fantome = true;
      for (const b of I.boites) { const k = col.boite(b[0], b[1], b[2], b[3]); if (b[4] === 'bas') k.sous = ETAGE_MAISON.bascule; else if (b[4] === 'haut') k.sur = ETAGE_MAISON.bascule; }
      MONDE_MAISON.colPorte = colPorte;
    });
    for (const l of I.lumiere) interieurs.push(l);
    // les vitres du rez-de-chaussée (maison.js : leur teinte, de près, de loin, la nuit)
    const V = []; poser(VC, o.x, o.z, 0, V);
    const mV = new THREE.Mesh(fusion(V), new THREE.MeshBasicMaterial({ color: '#2f3c4f', transparent: true, opacity: 0.9, depthWrite: false }));
    mV.renderOrder = 3; mV.matrixAutoUpdate = false; mV.name = 'vitres de la maison'; scene.add(mV);
    // la porte : le battant (sa charnière à l'ouest, dans l'épaisseur du mur), la chatière et son volet (charnière en haut)
    const P = porteMaison(o.porteC);
    const mP = new THREE.Mesh(indexer(fusion(P.geos)), MAT); mP.castShadow = true; mP.receiveShadow = true;
    P.pivot.add(mP); P.pivot.position.set(xw - 0.575, 0, Z1 - 0.09); scene.add(P.pivot);
    const volet = new THREE.Group(), mVo = new THREE.Mesh(B(0.2, 0.22, 0.012, '#e9e7e1', 0, -0.115, 0), MAT);
    volet.add(mVo); volet.position.set(CHATIERE_MAISON.x - (xw - 0.575), 0.32, 0); P.pivot.add(volet);
    Object.assign(MONDE_MAISON, { interieur: mI, vitres: mV, porte: P.pivot, volet, murs: I.murs, mursH: I.mursH, mursE: I.mursE, anim: I.anim });
  }
  /* Le chai (façade vers l'ouest) et, au bout sud, le bureau du chai : une vraie pièce où l'on entre par une porte de la
     façade. Même extérieur qu'une maison (mêmes fenêtres, mêmes tirages au sort), mais le volume est fait de plusieurs
     blocs qui laissent la pièce vide, la façade percée à la porte et le soubassement réduit à un rebord (sinon, vus de
     l'intérieur, leurs faces cacheraient le sol). L'intérieur est un maillage à part, éclairé sans ombre portée (sinon
     le toit le plongerait dans le noir). Repère local : lx le long de la façade (monde z = -52 + lx), lz vers la façade
     (monde x = -70 - lz). Pièce : x de -75,7 à -71,2, z de -64,7 à -59,6, plafond à 2,8 m ; porte en z = -60,6. */
  function chaiEtBureau() {
    const o = { x: -70, z: -52, w: 26, d: 12, h: 6.2, rot: -Math.PI / 2 }, { w, d, h } = o, L = [];
    const H = 2.8, PL = -9.1, PR = -8.1, PH = 2.15; // plafond de la pièce, porte (lx de PL à PR, hauteur PH)
    // la halle du chai : quatre murs (40 cm), la façade ouverte à la grande porte (lx de -1,8 à 1,8, 5 m de haut : l'enjambeur
    // y passe, Teddy, 25/11/2026)
    L.push(B(20.6, h, 0.4, TUF, 2.7, h / 2, -5.8), B(0.4, h, 11.2, TUF, 12.8, h / 2, 0), B(0.4, h, 11.2, TUF, -7.4, h / 2, 0));
    L.push(B(5.8, h, 0.4, TUF, -4.7, h / 2, 5.8), B(11.2, h, 0.4, TUF, 7.4, h / 2, 5.8), B(3.6, h - 5.0, 0.4, TUF, 0, 5.0 + (h - 5.0) / 2, 5.8));
    L.push(B(0.36, 5.1, 0.16, '#d8cbb0', -1.98, 2.55, 6.06), B(0.36, 5.1, 0.16, '#d8cbb0', 1.98, 2.55, 6.06), B(4.32, 0.36, 0.16, '#d8cbb0', 0, 5.18, 6.06)); // encadrement de pierre
    L.push(B(5.4, h, 7.2, TUF, -10.3, h / 2, -2.4));            // derrière la pièce
    L.push(B(5.4, h - H, 4.8, TUF, -10.3, H + (h - H) / 2, 3.6)); // au-dessus d'elle
    L.push(B(0.3, H, 4.8, TUF, -12.85, H / 2, 3.6));            // pignon sud
    L.push(B(PL + 12.7, H, 0.3, TUF, (PL - 12.7) / 2, H / 2, 5.85), B(-7.6 - PR, H, 0.3, TUF, (PR - 7.6) / 2, H / 2, 5.85));
    L.push(B(PR - PL, H - PH, 0.3, TUF, (PL + PR) / 2, (PH + H) / 2, 5.85)); // linteau
    // soubassement : un rebord tout autour, ouvert à la porte
    const SO = '#b9a98b';
    L.push(B(PL + 13.07, 0.6, 0.22, SO, (PL - 13.07) / 2, 0.3, 5.96), B(-2.16 - PR, 0.6, 0.22, SO, (PR - 2.16) / 2, 0.3, 5.96), B(13.07 - 2.16, 0.6, 0.22, SO, (13.07 + 2.16) / 2, 0.3, 5.96));
    L.push(B(w + 0.14, 0.6, 0.22, SO, 0, 0.3, -5.96), B(0.22, 0.6, d + 0.14, SO, -12.96, 0.3, 0), B(0.22, 0.6, d + 0.14, SO, 12.96, 0.3, 0));
    L.push(...toit(w, d, Math.min(w, d) * 0.55, ARD2, 0, h, 0, false));
    for (let i = 0; i < 6; i++) {
      const x = -w / 2 + (i + 0.5) * w / 6;
      fenetre(L, x, 1.75, -d / 2, -1);
      if (i !== 2 && i !== 3) fenetre(L, x, 1.75, d / 2, 1); // pas devant la grande porte
    }
    // la fenêtre du bureau est éclairée ; la porte, son encadrement, son seuil, une applique
    L.push(B(0.74, 1.1, 0.1, '#4a3a2a', -10.83, 1.75, 6.04));
    L.push(B(0.08, 2.24, 0.34, '#6b4a30', PL - 0.02, 1.12, 5.88), B(0.08, 2.24, 0.34, '#6b4a30', PR + 0.02, 1.12, 5.88));
    L.push(B(PR - PL + 0.2, 0.1, 0.34, '#6b4a30', (PL + PR) / 2, PH + 0.08, 5.88), B(PR - PL + 0.3, 0.06, 0.5, '#cbbf9f', (PL + PR) / 2, 0.03, 6.1));
    L.push(B(0.16, 0.24, 0.12, '#2b2b30', PR + 0.4, 2.3, 6.05), B(0.1, 0.12, 0.08, '#ffe1a0', PR + 0.4, 2.27, 6.1));
    poser(L, o.x, o.z, o.rot, bati);
    enseigne('BUREAU', facade(o, (PL + PR) / 2, 0.06), 2.5, 1.1, 0.3, '#5b3a2a', '#f1e2c4');
    // collisions : le chai, le bloc derrière la pièce, les murs de la pièce ; la pièce elle-même compte comme bâtiment
    // pour la caméra du dehors, sans arrêter personne (fantome)
    for (const [x0, z0, x1, z1] of [[-76, -59.6, -75.6, -53.8], [-76, -50.2, -75.6, -39], [-64.4, -59.6, -64, -39], [-76, -39.4, -64, -39], [-76, -59.6, -64, -59.2], [-71.2, -65, -64, -59.6], [-76, -65, -75.7, -61.1], [-76, -60.1, -75.7, -59.6], [-76, -65, -71.2, -64.7]]) col.boite(x0, z0, x1, z1).haut = true;
    const ph = col.boite(-75.7, -64.7, -71.2, -59.6); ph.haut = true; ph.fantome = true;
    plan.push({ t: 'b', x0: -76, z0: -65, x1: -64, z1: -39 });
    contact.jupe(-76.07, -65.07, -63.93, -38.93, 1.7, 0.5);
    /* -- le chai lui-même (coordonnées monde) : une halle de x -75,6 à -64,4 et de z -59,2 à -39,4, où l'on entre en véhicule
       par la grande porte (z de -53,8 à -50,2). Sol de béton et sa rigole, fermes de la charpente, suspensions ; cuves
       inox le long du mur du fond, barriques sur leurs chantiers, pressoir pneumatique, égrappoir, pompe et tuyaux,
       établi, palettes. La palette des commandes du jour (lieux.palette) à droite de l'endroit où le véhicule s'arrête. */
    const H2 = [], INOX = '#a3aab2', JOINT = '#757c85', CHENE = '#8a5a34', FER = '#2f3034', BETON = '#8f8a80';
    // un plafond de planches sous la toiture (le comble n'est pas dans la zone éclairée de dedans)
    H2.push(B(11.2, 0.04, 19.8, '#6e5a44', -70, 6.1, -49.3));
    H2.push(B(11.2, 0.06, 19.8, BETON, -70, 0.03, -49.3), B(0.18, 0.065, 15, '#5f5b55', -66.8, 0.035, -50));
    // murs enduits à la chaux, côté intérieur (l'enduit se salit et tombe en pied de mur : modeles.js)
    for (const [x, z, lx, lz] of [[-75.58, -56.5, 0.02, 5.4], [-75.58, -44.8, 0.02, 10.8], [-64.42, -49.3, 0.02, 19.8], [-70, -59.18, 11.2, 0.02], [-70, -39.42, 11.2, 0.02]]) H2.push(B(lx, 6.15, lz, '#e6d4b0', x, 3.075, z));
    H2.push(B(0.02, 1.15, 3.6, '#e6d4b0', -75.58, 5.575, -52));
    for (const z of [-57, -52.5, -48, -43.5]) H2.push(B(11.2, 0.28, 0.24, '#6b4a30', -70, 5.85, z)); // entraits de la charpente
    for (const z of [-56.5, -51.5, -46.5, -41.5]) H2.push(C(0.01, 0.01, 0.8, 4, FER, -70, 5.45, z), C(0.06, 0.32, 0.24, 10, FER, -70, 4.98, z), C(0.14, 0.14, 0.04, 8, '#ffe1a0', -70, 4.86, z));
    // cuves inox : fût, chapeau conique et son trou d'homme, pieds, porte basse, vanne ; le tube de niveau (le vin à sa
    // hauteur), l'ardoise de la cuvée à la craie, la plaque du numéro ; une flaque sous la vanne ; l'échelle sur l'une
    const cuves = [-57.6, -54.3, -51, -47.7, -44.4], NIVEAU = [2.75, 1.9, 3.05, 1.25, 2.4];
    cuves.forEach((z, i) => {
      H2.push(C(0.9, 0.9, 3.0, 14, INOX, -65.6, 2.0, z), C(0.12, 0.9, 0.45, 14, INOX, -65.6, 3.72, z), C(0.9, 0.55, 0.3, 14, INOX, -65.6, 0.35, z));
      for (const y of [1.15, 2.55, 3.48]) H2.push(C(0.915, 0.915, 0.04, 14, JOINT, -65.6, y, z)); // cordons de soudure
      for (const [dx, dz] of [[0.55, 0.55], [-0.55, 0.55], [0.55, -0.55], [-0.55, -0.55]]) H2.push(B(0.07, 0.5, 0.07, INOX, -65.6 + dx, 0.25, z + dz));
      H2.push(B(0.06, 0.5, 0.42, '#8e959c', -66.48, 1.0, z), C(0.05, 0.05, 0.22, 6, '#8e959c', -66.6, 0.62, z, 'x'), C(0.07, 0.07, 0.03, 8, '#c0392b', -66.72, 0.62, z, 'x'));
      H2.push(B(0.32, 0.16, 0.012, '#f1e8d2', -66.5, 2.4, z, Math.PI / 2)); // plaque : numéro de la cuve
      H2.push(C(0.2, 0.22, 0.1, 12, INOX, -65.6, 3.99, z), B(0.2, 0.03, 0.03, FER, -65.6, 4.06, z)); // trou d'homme du haut, sa poignée
      // le tube de niveau, transparent, et le vin dedans ; ses deux raccords
      const xt = -66.47, zt = z + 0.42, n = NIVEAU[i];
      H2.push(B(0.028, 2.6, 0.028, '#d4dade', xt, 1.95, zt), B(0.034, n - 0.66, 0.034, '#5a1a24', xt, 0.66 + (n - 0.66) / 2, zt));
      for (const y of [0.66, 3.25]) H2.push(B(0.12, 0.05, 0.05, INOX, xt + 0.06, y, zt));
      // l'ardoise : la cuvée à la craie (trois traits)
      H2.push(B(0.014, 0.3, 0.42, '#2b2f2c', -66.52, 1.72, z - 0.04));
      for (const [y, l] of [[1.8, 0.3], [1.72, 0.22], [1.64, 0.26]]) H2.push(B(0.006, 0.022, l, '#e8e4d8', -66.53, y, z - 0.04 - (0.3 - l) / 2));
      H2.push(C(0.34, 0.34, 0.004, 12, '#77726a', -66.85, 0.064, z));
      if (i === 2) { // l'échelle : deux montants, des barreaux, deux crochets sur le bord du chapeau
        const ex = -66.7, ez = z - 0.45;
        for (const dz of [-0.21, 0.21]) H2.push(B(0.045, 3.72, 0.05, FER, ex, 1.86, ez + dz), B(0.36, 0.045, 0.05, FER, ex + 0.16, 3.68, ez + dz));
        for (let y = 0.28; y < 3.6; y += 0.3) H2.push(B(0.035, 0.035, 0.42, FER, ex, y, ez));
      }
    });
    // la thermorégulation : deux conduites le long du mur, derrière les cuves (l'eau froide, l'eau chaude), un départ vers
    // le chapeau de chaque cuve
    for (const [y, c, dz] of [[4.42, '#3b6ea5', -0.09], [4.58, '#a5392d', 0.09]]) {
      H2.push(C(0.04, 0.04, 15.6, 6, c, -64.56, y, -51.0, 'z'));
      for (const z of cuves) H2.push(C(0.028, 0.028, 0.64, 6, c, -64.88, y, z + dz, 'x', 0, 0), C(0.028, 0.028, y - 3.78, 6, c, -65.2, (y + 3.78) / 2, z + dz, 'y', 0, 1), C(0.045, 0.045, 0.06, 8, '#c9a55a', -65.2, y - 0.25, z + dz), S(0.03, c, -65.2, y, z + dz));
    }
    // les barriques sur leur chantier, contre le pignon : deux madriers, onze couchées, dix par-dessus, dans les creux ; la
    // bonde et la cuvée à la craie sur le fond de celles du dessus
    H2.push(B(8.4, 0.12, 0.12, '#5a3f2b', -70.65, 0.06, -40.55), B(8.4, 0.12, 0.12, '#5a3f2b', -70.65, 0.06, -40.05));
    for (let i = 0; i < 11; i++) H2.push(deplacer(geoBarrique('z'), -74.4 + i * 0.74, 0.47, -40.3));
    for (let i = 0; i < 10; i++) {
      const x = -74.03 + i * 0.74;
      H2.push(deplacer(geoBarrique('z'), x, 1.064, -40.3), C(0.035, 0.035, 0.06, 6, i % 3 ? '#5a3f2b' : '#e8e4d8', x, 1.41, -40.3));
      H2.push(B(0.16 + (i % 3) * 0.03, 0.022, 0.006, '#e8e4d8', x, 1.1, -40.78), B(0.1, 0.022, 0.006, '#e8e4d8', x - 0.02, 1.04, -40.78));
    }
    // pressoir pneumatique : la cuve couchée sur son bâti, sa porte, la trémie, le tableau de commande
    const PX = -68.6, PZ = -42.7;
    H2.push(C(0.82, 0.82, 2.9, 14, INOX, PX, 1.55, PZ, 'x'), B(3.2, 0.12, 1.3, FER, PX, 0.55, PZ));
    for (const x of [PX - 1.1, PX + 1.1]) H2.push(C(0.835, 0.835, 0.05, 14, JOINT, x, 1.55, PZ, 'x'));
    for (const dx of [-1.3, 1.3]) for (const dz of [-0.5, 0.5]) H2.push(B(0.1, 0.55, 0.1, FER, PX + dx, 0.27, PZ + dz));
    H2.push(B(0.7, 0.5, 0.05, '#8e959c', PX, 2.1, PZ + 0.8), B(1.0, 0.5, 0.9, INOX, PX, 2.6, PZ), B(0.4, 0.6, 0.25, '#e8e4d8', PX + 1.9, 1.0, PZ + 1.0), B(0.3, 0.2, 0.02, '#2b2b30', PX + 1.9, 1.1, PZ + 1.13));
    for (const [dx, c] of [[-0.08, '#2f9e63'], [0.08, '#c0392b']]) H2.push(C(0.025, 0.025, 0.02, 8, c, PX + 1.9 + dx, 0.85, PZ + 1.13, 'z'));
    // égrappoir-fouloir sur roues
    H2.push(B(1.4, 0.6, 0.7, INOX, -73.6, 0.75, -41.9), B(1.5, 0.35, 0.9, INOX, -73.6, 1.2, -41.9));
    for (const dx of [-0.55, 0.55]) H2.push(C(0.16, 0.16, 0.08, 8, FER, -73.6 + dx, 0.16, -41.45, 'z'));
    // la pompe à vin sur son chariot : moteur rouge, corps inox, deux roues, la poignée, le coffret ; un tuyau jusqu'à la
    // vanne de la quatrième cuve, l'autre enroulé par terre
    {
      const X = -67.6, Z = -46.1, TV = '#b8543a';
      H2.push(B(0.9, 0.05, 0.5, FER, X, 0.3, Z));
      for (const dz of [-0.28, 0.28]) H2.push(C(0.15, 0.15, 0.06, 10, '#1e1e22', X - 0.28, 0.15, Z + dz, 'z'), C(0.06, 0.06, 0.07, 8, '#9aa1a8', X - 0.28, 0.15, Z + dz, 'z'));
      H2.push(B(0.05, 0.25, 0.05, FER, X + 0.38, 0.17, Z));
      H2.push(C(0.17, 0.17, 0.44, 12, '#c0392b', X + 0.1, 0.52, Z, 'x'), C(0.18, 0.18, 0.04, 12, '#8e2a22', X + 0.33, 0.52, Z, 'x'));
      H2.push(C(0.14, 0.14, 0.22, 12, INOX, X - 0.24, 0.5, Z, 'x'), C(0.05, 0.05, 0.16, 8, INOX, X - 0.3, 0.68, Z), C(0.05, 0.05, 0.16, 8, INOX, X - 0.18, 0.68, Z - 0.12, 'z'));
      for (const dz of [-0.2, 0.2]) H2.push(B(0.03, 0.55, 0.03, FER, X + 0.44, 0.58, Z + dz));
      H2.push(B(0.03, 0.03, 0.43, FER, X + 0.44, 0.86, Z), B(0.16, 0.2, 0.12, '#e8e4d8', X + 0.12, 0.8, Z), C(0.02, 0.02, 0.02, 8, '#2f9e63', X + 0.12, 0.84, Z + 0.065, 'z'));
      tuyau(H2, [[X - 0.3, 0.76, Z], [X - 0.34, 0.6, Z + 0.22], [X - 0.38, 0.1, Z + 0.45], [X - 0.75, 0.1, Z + 0.75], [X - 1.35, 0.1, Z + 0.9], [-69.6 + 0.6, 0.1, -45.1]], 0.045, TV);
      rouleau(H2, -69.6, 0.1, -45.1, 0.6, 0.045, TV, 'y', 2);
      tuyau(H2, [[X - 0.18, 0.76, Z - 0.2], [X - 0.2, 0.5, Z - 0.45], [X - 0.15, 0.1, Z - 0.75], [X + 0.25, 0.1, Z - 1.1], [X + 0.6, 0.1, Z - 1.45], [-66.88, 0.3, -47.66], [-66.76, 0.62, -47.7]], 0.045, TV);
    }
    // un tuyau enroulé, accroché au pignon au-dessus des barriques ; un autre au mur, près de la porte
    H2.push(B(0.08, 0.08, 0.3, FER, -72.2, 2.98, -39.57), B(0.08, 0.08, 0.3, FER, -74.9, 2.6, -39.57));
    rouleau(H2, -72.2, 2.52, -39.5, 0.45, 0.045, '#b8543a', 'z', 2, -1);
    rouleau(H2, -74.9, 2.15, -39.5, 0.4, 0.04, '#d9dcd2', 'z', 2, -1);
    // l'établi et ses outils, les seaux ; les palettes de cartons vides pliés ; la palette des commandes du jour
    H2.push(B(0.7, 0.06, 2.2, '#9a7b55', -75.15, 0.9, -57.2), B(0.06, 0.9, 0.06, '#6b4a30', -74.9, 0.45, -58.2), B(0.06, 0.9, 0.06, '#6b4a30', -74.9, 0.45, -56.2), B(0.04, 1.0, 2.2, '#8d7c66', -75.5, 1.55, -57.2));
    for (let i = 0; i < 5; i++) H2.push(B(0.05, 0.25 + (i % 2) * 0.1, 0.05, ['#c0392b', '#2b2b30', '#c9a55a'][i % 3], -75.45, 1.6, -58 + i * 0.35));
    H2.push(B(0.3, 0.16, 0.5, '#c0392b', -75.15, 1.01, -57.75), B(0.06, 0.18, 0.1, '#2b2b30', -75.15, 1.02, -56.7), C(0.05, 0.05, 0.12, 8, '#c9a55a', -75.0, 0.99, -56.95)); // la caisse à outils, le bec verseur, l'entonnoir
    for (const z of [-56.4, -57.6]) H2.push(C(0.15, 0.13, 0.3, 8, ['#2e86de', '#e0b13a'][z < -57 ? 1 : 0], -73.9, 0.15, z));
    for (const [x, z] of [[-73.2, -58.2], [-71.8, -58.2]]) {
      H2.push(B(1.2, 0.14, 1.0, '#9a7b55', x, 0.07, z)); // palette de cartons vides, pliés en piles
      for (let k = 0; k < 3; k++) for (const dx of [-0.29, 0.29]) for (const dz of [-0.24, 0.24]) H2.push(B(0.56, 0.32, 0.46, (k + (dx > 0) + (dz > 0)) % 2 ? '#b98a55' : '#ad7f4c', x + dx, 0.31 + k * 0.33, z + dz));
    }
    H2.push(B(1.2, 0.14, 1.0, '#9a7b55', -71.4, 0.07, -48.1)); // la palette du jour (lieux.palette)
    // les deux palettes des commandes hors tournée, à l'ouest de celle du jour (main.js : paletteHors)
    H2.push(B(1.2, 0.14, 1.0, '#9a7b55', -72.85, 0.07, -48.1), B(1.2, 0.14, 1.0, '#9a7b55', -74.3, 0.07, -48.1));
    // au mur du bureau : le tableau des cuves à la craie ; le lave-mains inox, son robinet, l'essuie-mains ; l'enrouleur
    // d'eau ; la raclette et le balai appuyés au mur ; une grille d'évacuation au sol
    H2.push(B(1.7, 1.05, 0.03, '#6b4a30', -71.5, 1.95, -59.15), B(1.6, 0.95, 0.03, '#2b2f2c', -71.5, 1.95, -59.13));
    for (let k = 0; k < 5; k++) { const y = 2.3 - k * 0.17; H2.push(B(0.22, 0.03, 0.006, '#e8e4d8', -72.12, y, -59.11), B(0.5 + ((k * 37) % 5) * 0.08, 0.025, 0.006, '#e8e4d8', -71.55, y, -59.11), B(0.18, 0.025, 0.006, k === 1 ? '#e0b12a' : '#e8e4d8', -70.95, y, -59.11)); }
    H2.push(B(0.9, 0.24, 0.5, INOX, -69.4, 0.86, -58.9), B(0.76, 0.01, 0.36, '#6f767d', -69.4, 0.985, -58.88), B(0.9, 0.32, 0.02, INOX, -69.4, 1.14, -59.15));
    for (const dx of [-0.4, 0.4]) for (const dz of [-0.2, 0.2]) H2.push(B(0.04, 0.74, 0.04, INOX, -69.4 + dx, 0.37, -58.9 + dz));
    H2.push(C(0.015, 0.015, 0.3, 6, INOX, -69.4, 1.15, -59.1), B(0.03, 0.03, 0.2, INOX, -69.4, 1.29, -59.0), B(0.08, 0.04, 0.03, '#c0392b', -69.4, 1.12, -59.1));
    H2.push(B(0.28, 0.32, 0.12, '#e8e4d8', -68.7, 1.55, -59.11), B(0.2, 0.02, 0.02, '#9aa0a6', -68.7, 1.38, -59.05), B(0.08, 0.16, 0.08, '#4a9a5a', -69.75, 1.06, -59.05));
    // (l'enrouleur : son tambour couché le long du mur, le tuyau vert enroulé, deux joues, la platine, la manivelle)
    H2.push(B(0.36, 0.12, 0.04, '#5d6b78', -67.75, 1.2, -59.16), C(0.2, 0.2, 0.18, 14, '#2f6b3a', -67.75, 1.2, -58.97, 'x', 0, 0));
    for (const dx of [-0.1, 0.1]) H2.push(C(0.25, 0.25, 0.02, 14, '#8d9196', -67.75 + dx, 1.2, -58.97, 'x'), B(0.02, 0.06, 0.2, '#5d6b78', -67.75 + dx, 1.2, -59.06));
    H2.push(C(0.02, 0.02, 0.32, 6, '#e0b12a', -67.75, 1.2, -58.97, 'x'), B(0.02, 0.14, 0.02, '#e0b12a', -67.58, 1.14, -58.97));
    tuyau(H2, [[-67.75, 1.0, -58.95], [-67.72, 0.55, -58.85], [-67.65, 0.1, -58.7], [-67.9, 0.1, -58.3], [-68.2, 0.1, -58.4]], 0.022, '#2f6b3a');
    tuyau(H2, [[-70.62, 0.09, -58.72], [-70.62, 1.45, -59.12]], 0.013, '#9a7b55'); H2.push(B(0.45, 0.07, 0.05, '#2b2b30', -70.62, 0.07, -58.7));
    tuyau(H2, [[-70.25, 0.2, -58.8], [-70.25, 1.5, -59.12]], 0.013, '#9a7b55'); H2.push(B(0.3, 0.18, 0.08, '#c9a55a', -70.25, 0.13, -58.75));
    H2.push(B(0.3, 0.008, 0.3, '#3a3a3e', -69.4, 0.064, -58.2));
    for (let k = -2; k <= 2; k++) H2.push(B(0.26, 0.01, 0.025, '#8e959c', -69.4, 0.07, -58.2 + k * 0.055));
    // la rigole le long des cuves : sa grille
    for (let z = -57.4; z < -42.5; z += 0.25) H2.push(B(0.17, 0.012, 0.03, '#78736b', -66.8, 0.07, z));
    // au mur de la porte : l'armoire électrique et ses gaines, le détecteur de gaz carbonique (au ras du sol : le gaz est
    // lourd), l'extincteur et son panneau ; les étagères des produits du chai ; le ventilateur d'extraction en haut
    H2.push(B(0.16, 0.85, 0.6, '#d9dcdf', -75.5, 1.6, -54.7), B(0.012, 0.8, 0.008, '#9aa0a6', -75.415, 1.6, -54.7), B(0.012, 0.12, 0.12, '#e0b12a', -75.415, 1.85, -54.55), B(0.02, 0.06, 0.03, '#2b2b30', -75.41, 1.6, -54.47));
    for (const dz of [-0.18, 0, 0.18]) H2.push(B(0.05, 3.75, 0.05, '#9aa0a6', -75.52, 3.9, -54.7 + dz));
    H2.push(B(0.05, 0.05, 10.0, '#9aa0a6', -75.52, 5.6, -50.3));
    H2.push(B(0.06, 0.16, 0.11, '#e8e4d8', -75.53, 0.45, -54.0), B(0.065, 0.03, 0.03, '#c0392b', -75.5, 0.5, -54.0));
    H2.push(C(0.085, 0.085, 0.5, 10, '#c0392b', -75.45, 0.95, -49.55), B(0.06, 0.1, 0.06, '#2b2b30', -75.45, 1.25, -49.55), B(0.04, 0.3, 0.04, '#2b2b30', -75.38, 1.0, -49.45), B(0.03, 0.06, 0.14, '#5d6b78', -75.55, 1.15, -49.55));
    H2.push(B(0.012, 0.26, 0.2, '#c0392b', -75.56, 1.65, -49.55), B(0.014, 0.12, 0.07, '#f1e8d2', -75.555, 1.65, -49.55));
    {
      const X = -75.3, Z = -47.9, h = 1.9;
      for (const dx of [-0.22, 0.22]) for (const dz of [-0.95, 0.95]) H2.push(B(0.035, h, 0.035, '#5d6b78', X + dx, h / 2, Z + dz));
      for (const y of [0.12, 0.62, 1.12, 1.62]) H2.push(B(0.5, 0.025, 1.94, '#8d9196', X, y, Z));
      // dessus : bidons, sacs, cartons des produits du chai (levures, tanins, bentonite, sulfites), pots
      for (const [y, items] of [[0.14, [[-0.6, 0.36, 0.34, '#f1e8d2'], [-0.15, 0.36, 0.34, '#f1e8d2'], [0.45, 0.3, 0.5, '#e8e4d8']]], [0.64, [[-0.65, 0.3, 0.3, '#2e86de'], [-0.25, 0.3, 0.3, '#2e86de'], [0.2, 0.22, 0.25, '#c9a55a'], [0.6, 0.22, 0.25, '#c9a55a']]], [1.14, [[-0.6, 0.2, 0.2, '#e0b13a'], [-0.3, 0.2, 0.2, '#e0b13a'], [0.1, 0.26, 0.3, '#ad7f4c'], [0.55, 0.26, 0.3, '#b98a55']]], [1.64, [[-0.55, 0.18, 0.22, '#f1e8d2'], [-0.2, 0.18, 0.22, '#d9dcdf'], [0.35, 0.22, 0.36, '#ad7f4c']]]])
        for (const [dz, hh, w, c] of items) H2.push(B(0.36, hh, w, c, X + 0.02, y + 0.015 + hh / 2, Z + dz));
    }
    H2.push(B(0.6, 0.6, 0.06, '#9aa0a6', -67.6, 5.1, -39.46), C(0.24, 0.24, 0.05, 12, '#2b2b30', -67.6, 5.1, -39.5, 'z'));
    H2.push(B(0.42, 0.05, 0.012, '#5d6b78', -67.6, 5.1, -39.53), B(0.05, 0.42, 0.012, '#5d6b78', -67.6, 5.1, -39.53));
    // une palette de bouteilles vides, filmée (couches de verre et intercalaires) ; un fût debout pour goûter : deux
    // bouteilles, trois verres, le crachoir
    {
      const X = -74.75, Z = -44.0;
      H2.push(B(1.2, 0.14, 1.0, '#9a7b55', X, 0.07, Z));
      for (let k = 0; k < 4; k++) H2.push(B(1.14, 0.3, 0.96, '#2c4a36', X, 0.31 + k * 0.32, Z), B(1.17, 0.02, 0.99, '#c9a46a', X, 0.47 + k * 0.32, Z));
      H2.push(B(1.18, 0.04, 1.0, '#d8e2dc', X, 1.42, Z));
      H2.push(deplacer(geoBarrique('y'), -73.1, 0.475, -45.7));
      for (const [dx, dz] of [[-0.08, 0.05], [0.06, -0.08]]) H2.push(C(0.037, 0.037, 0.2, 8, '#1f3b2a', -73.1 + dx, 1.05, -45.7 + dz), C(0.014, 0.022, 0.08, 6, '#1f3b2a', -73.1 + dx, 1.19, -45.7 + dz), C(0.016, 0.016, 0.03, 6, '#5b1424', -73.1 + dx, 1.245, -45.7 + dz));
      for (const [dx, dz] of [[0.14, 0.12], [-0.16, -0.12], [0.18, -0.1]]) H2.push(C(0.03, 0.022, 0.07, 8, '#cfdde3', -73.1 + dx, 1.07, -45.7 + dz), C(0.004, 0.004, 0.06, 4, '#cfdde3', -73.1 + dx, 1.0, -45.7 + dz), C(0.025, 0.025, 0.005, 8, '#cfdde3', -73.1 + dx, 0.955, -45.7 + dz));
      H2.push(C(0.13, 0.1, 0.22, 10, INOX, -72.55, 0.11, -45.55));
    }
    // les fenêtres, vues de dedans (le jour derrière) : leur cadre de bois, l'appui
    for (const [x, z, s] of [...[-56.5, -45.5, -41.2].map(z => [-75.59, z, 1]), ...[-58.3, -54, -49.7, -45.3, -41].map(z => [-64.41, z, -1])]) {
      H2.push(B(0.03, 1.1, 0.74, '#3d5f8e', x, 1.75, z));
      for (const dz of [-0.4, 0.4]) H2.push(B(0.05, 1.2, 0.06, '#8d7c66', x + s * 0.02, 1.75, z + dz));
      for (const y of [1.17, 2.33]) H2.push(B(0.05, 0.06, 0.86, '#8d7c66', x + s * 0.02, y, z));
      H2.push(B(0.02, 1.1, 0.03, '#8d7c66', x + s * 0.025, 1.75, z), B(0.16, 0.04, 0.9, '#d8cbb0', x + s * 0.08, 1.14, z));
    }
    dallesDe(H2); // (le sol de béton de la halle, la rigole)
    const halle = new THREE.Mesh(fusion(H2), MAT);
    halle.receiveShadow = true; halle.castShadow = false; halle.name = 'chai'; // dedans, le soleil est coupé (definirInterieur) : l'ombre du toit ne compte qu'au-dessus des murs
    scene.add(halle);
    o.halle = halle; // dessiné seulement de près, porte ouverte, ou quand on est dedans (main.js)
    // ce qui arrête : cuves, chantiers, pressoir, égrappoir, pompe, établi, palettes
    for (const z of cuves) col.boiteC(-65.6, z, 1.9, 1.9).haut = true;
    for (const [x0, z0, x1, z1] of [[-75, -40.8, -66.1, -39.4], [-70.2, -43.4, -67.0, -42.0], [-74.4, -42.4, -72.8, -41.4], [-68.1, -46.45, -67.1, -45.75], [-75.6, -58.3, -74.8, -56.1], [-73.8, -58.7, -71.2, -57.7],
      [-69.9, -59.2, -68.9, -58.6], [-75.6, -48.9, -75.05, -46.9], [-75.4, -44.55, -74.1, -43.45], [-75.6, -55.05, -75.35, -54.35],
      [-66.95, -41.85, -66.45, -41.55], [-68.0, -59.2, -67.5, -58.75]]) col.boite(x0, z0, x1, z1); // (les deux derniers, lissage du 09/12/2026 : le tableau de commande du pressoir, l'enrouleur d'eau)
    col.boiteC(-73.1, -45.7, 0.72, 0.72);
    // la grande porte : deux vantaux de planches sur leurs gonds, qui s'ouvrent vers la cour (main.js les anime)
    const vantail = s => {
      const g = new THREE.Group(), L2 = [];
      L2.push(B(0.08, 4.9, 1.8, '#5b3a2a', 0, 2.45, s * 0.9));
      for (const y of [0.5, 2.45, 4.4]) L2.push(B(0.1, 0.16, 1.7, '#4a3324', -0.02, y, s * 0.9));
      L2.push(B(0.06, 0.06, 0.18, '#2b2b30', -0.06, 2.0, s * 1.6));
      const m = new THREE.Mesh(fusion(L2), MAT); m.castShadow = true; m.receiveShadow = true; g.add(m);
      g.position.set(-76.02, 0, s > 0 ? -53.8 : -50.2); scene.add(g);
      return g;
    };
    o.porteChai = { a: vantail(1), b: vantail(-1), k: 0, col: col.boite(-76.4, -53.8, -75.6, -50.2) }; // épaisse comme le mur : la caméra du dehors ne passe pas entre deux relevés
    o.porteChai.col.haut = true;
    interieurs.push({ min: [-75.8, -1, -59.4], max: [-64.2, 6.3, -39.2], lampes: [-56.5, -51.5, -46.5, -41.5].map(z => [-70, 5.0, z]) });


    /* -- l'intérieur (coordonnées monde) */
    const I = [], PLATRE = '#efe4cc', LAMBRIS = '#8d7c66', BOIS = '#6b4a30', SOMBRE = '#5b3a2a';
    const xF = -75.66, xE = -71.24, zS = -64.66, zN = -59.64, cx = (xF + xE) / 2, cz = (zS + zN) / 2, lx = xE - xF, lz = zN - zS;
    I.push(B(lx, 0.04, lz, '#9a7b55', cx, 0.02, cz));                                  // parquet
    I.push(B(lx, 0.02, lz, PLATRE, cx, H - 0.01, cz));                                // plafond
    for (const z of [-63.9, -62.15, -60.4]) I.push(B(lx, 0.18, 0.16, SOMBRE, cx, H - 0.1, z)); // poutres
    // murs : plâtre au-dessus d'un lambris de bois ; la façade est percée à la porte et à la fenêtre
    const mur = (x, z, sx, sz, y0, y1, c) => I.push(B(sx, y1 - y0, sz, c, x, (y0 + y1) / 2, z));
    for (const [y0, y1, c] of [[0, 0.95, LAMBRIS], [0.95, H, PLATRE]]) {
      mur(xE, cz, 0.02, lz, y0, y1, c); mur(cx, zN, lx, 0.02, y0, y1, c); mur(cx, zS, lx, 0.02, y0, y1, c);
      // façade : du pignon à la fenêtre, de la fenêtre à la porte, de la porte au mur nord
      mur(xF, (zS - 63.33) / 2, 0.02, -63.33 - zS, y0, y1, c);
      mur(xF, (-62.33 - 61.1) / 2, 0.02, 1.23, y0, y1, c);
      mur(xF, (-60.1 + zN) / 2, 0.02, zN + 60.1, y0, y1, c);
      // sous la fenêtre et au-dessus, au-dessus de la porte
      if (y0 < 1.08) mur(xF, -62.83, 0.02, 1.0, y0, Math.min(y1, 1.08), c);
      if (y1 > 2.42) mur(xF, -62.83, 0.02, 1.0, Math.max(y0, 2.42), y1, c);
      if (y1 > PH) mur(xF, -60.6, 0.02, 1.0, Math.max(y0, PH), y1, c);
    }
    // plinthes et cimaise
    I.push(B(0.03, 0.05, lz, SOMBRE, xE - 0.02, 0.97, cz), B(lx, 0.05, 0.03, SOMBRE, cx, 0.97, zN - 0.02), B(lx, 0.05, 0.03, SOMBRE, cx, 0.97, zS + 0.02));
    // fenêtre : le jour dehors, son cadre, son appui
    I.push(B(0.02, 1.1, 0.78, '#dcecf3', xF - 0.03, 1.75, -62.83));
    I.push(B(0.06, 0.08, 1.0, '#efe7d6', xF + 0.02, 2.4, -62.83), B(0.06, 0.08, 1.0, '#efe7d6', xF + 0.02, 1.1, -62.83));
    I.push(B(0.06, 1.34, 0.08, '#efe7d6', xF + 0.02, 1.75, -63.29), B(0.06, 1.34, 0.08, '#efe7d6', xF + 0.02, 1.75, -62.37), B(0.06, 1.1, 0.04, '#efe7d6', xF + 0.02, 1.75, -62.83));
    I.push(B(0.2, 0.05, 1.1, '#efe7d6', xF + 0.09, 1.05, -62.83));
    // encadrement de la porte
    I.push(B(0.06, PH + 0.08, 0.084, BOIS, xF + 0.03, (PH + 0.08) / 2, -61.138), B(0.06, PH + 0.08, 0.084, BOIS, xF + 0.03, (PH + 0.08) / 2, -60.062), // (2 mm dans le passage : pas à fleur du bout des murs)
      B(0.06, 0.08, 1.16, BOIS, xF + 0.03, PH + 0.04, -60.6));
    // le bureau en bois, contre le mur est : plateau, pieds, caisson ; le portable ouvert, une lampe, une tasse, des papiers
    const DX = -71.63, DZ = -62.6;
    I.push(B(0.76, 0.05, 1.6, BOIS, DX, 0.755, DZ));
    for (const [x, z] of [[-71.97, -63.36], [-71.3, -63.36], [-71.97, -61.84], [-71.3, -61.84]]) I.push(B(0.05, 0.73, 0.05, SOMBRE, x, 0.365, z));
    // caisson à tiroirs : deux façades et leurs poignées, côté chaise
    I.push(B(0.6, 0.52, 0.42, SOMBRE, -71.6, 0.46, -63.1));
    for (const y of [0.6, 0.36]) I.push(B(0.02, 0.2, 0.38, '#4a3324', -71.91, y, -63.1), B(0.02, 0.03, 0.12, '#c9a86a', -71.925, y + 0.04, -63.1));
    // le portable : socle (clavier côté chaise), écran levé ; un maillage à part, enfant de la pièce (le jour des portes
    // ouvertes, on l'emporte sur le parvis : mission 4, main.js)
    const PORTABLE = [B(0.24, 0.018, 0.33, '#2b2d33', -71.86, 0.789, DZ)];
    {
      const ecran = B(0.014, 0.22, 0.33, '#2b2d33'), dalle = B(0.004, 0.19, 0.3, '#dfeef8');
      for (const g of [ecran, dalle]) g.rotateZ(-0.26);
      PORTABLE.push(deplacer(ecran, -71.715, 0.9, DZ), deplacer(dalle, -71.725, 0.9, DZ));
    }
    I.push(C(0.07, 0.08, 0.03, 10, '#2b2b30', -71.45, 0.795, -61.95), C(0.012, 0.012, 0.38, 5, '#2b2b30', -71.45, 0.97, -61.95));
    I.push(C(0.05, 0.11, 0.12, 10, '#7d2333', -71.55, 1.14, -61.98), C(0.045, 0.045, 0.02, 8, '#ffe1a0', -71.55, 1.08, -61.98));
    I.push(C(0.04, 0.04, 0.09, 8, '#f4f1ea', -71.45, 0.825, -63.1), B(0.3, 0.006, 0.21, '#f7f5ef', -71.55, 0.783, -62.05, 0.25), B(0.3, 0.006, 0.21, '#f2eee2', -71.52, 0.788, -62.1, 0.4));
    // la chaise (on s'y assoit face au portable)
    I.push(B(0.46, 0.06, 0.46, '#3b3f48', -72.6, 0.47, DZ), B(0.05, 0.52, 0.42, '#3b3f48', -72.85, 0.8, DZ), C(0.025, 0.025, 0.4, 6, '#2a2b30', -72.6, 0.24, DZ));
    I.push(B(0.56, 0.03, 0.05, '#2a2b30', -72.6, 0.05, DZ), B(0.05, 0.03, 0.56, '#2a2b30', -72.6, 0.05, DZ));
    // étagère au mur sud : classeurs, bouteilles ; caisse de vin au pied
    const EX0 = -75.1, EX1 = -73.3, EZ = zS + 0.19;
    I.push(B(0.03, 2.0, 0.36, BOIS, EX0, 1.0, EZ), B(0.03, 2.0, 0.36, BOIS, EX1, 1.0, EZ));
    for (const y of [0.42, 0.86, 1.3, 1.74, 2.0]) I.push(B(EX1 - EX0, 0.03, 0.36, BOIS, (EX0 + EX1) / 2, y, EZ));
    const CLASSEURS = ['#8e2a3b', '#2e5a87', '#3a7a4a', '#e0b13a', '#5e596a'];
    for (const [y, n0] of [[0.875, 0], [1.315, 3]]) for (let i = 0; i < 14; i++) I.push(B(0.065, 0.32, 0.27, CLASSEURS[(i + n0) % 5], EX0 + 0.1 + i * 0.075, y + 0.16, EZ + 0.02));
    for (let i = 0; i < 6; i++) I.push(C(0.036, 0.036, 0.22, 8, '#1f3b2a', EX0 + 0.2 + i * 0.26, 1.865, EZ), C(0.014, 0.02, 0.09, 6, '#1f3b2a', EX0 + 0.2 + i * 0.26, 2.02, EZ));
    for (let i = 0; i < 5; i++) I.push(B(0.3, 0.2, 0.22, CLASSEURS[(i + 2) % 5], EX0 + 0.22 + i * 0.34, 0.535, EZ + 0.03));
    I.push(B(0.52, 0.3, 0.34, '#9a7b55', -73.95, 0.15, zS + 0.72));
    for (let i = 0; i < 6; i++) I.push(C(0.016, 0.016, 0.08, 6, '#1f3b2a', -74.13 + (i % 3) * 0.18, 0.33, zS + 0.64 + Math.floor(i / 3) * 0.16));
    // classeur métallique près de la fenêtre, plante dans le coin nord-est, portemanteau et veste
    I.push(B(0.46, 1.1, 0.5, '#8d949c', -75.38, 0.55, -63.92));
    for (const y of [0.3, 0.62, 0.94]) I.push(B(0.02, 0.012, 0.36, '#5f656d', -75.14, y, -63.92), B(0.02, 0.04, 0.12, '#c9ccd1', -75.14, y - 0.08, -63.92));
    I.push(C(0.17, 0.13, 0.32, 8, '#b5532e', -71.62, 0.16, -60.05));
    for (const [x, y, z, r] of [[-71.62, 0.62, -60.05, 0.22], [-71.5, 0.82, -60.12, 0.16], [-71.72, 0.78, -59.98, 0.15]]) I.push(S(r, '#4f7a32', x, y, z, 1, 1.2, 1, 1));
    I.push(C(0.022, 0.022, 1.75, 6, SOMBRE, -72.55, 0.875, -59.95), C(0.2, 0.2, 0.03, 8, SOMBRE, -72.55, 0.015, -59.95));
    I.push(B(0.36, 0.62, 0.14, '#2e4a3a', -72.55, 1.34, -59.86), B(0.1, 0.06, 0.1, SOMBRE, -72.45, 1.68, -59.95));
    // carte des parcelles au mur nord : un cadre, les parcelles en couleurs d'automne, la départementale
    {
      const MX = -73.75, MY = 1.7, MZ = zN - 0.02;
      I.push(B(1.5, 0.98, 0.03, SOMBRE, MX, MY, MZ), B(1.4, 0.88, 0.01, '#efe8d6', MX, MY, MZ - 0.02));
      I.push(B(1.36, 0.035, 0.012, '#6a6d75', MX, MY - 0.05, MZ - 0.025));
      const coul = ['#c2562e', '#e2b23a', '#b0402c', '#d9a832', '#d0702f', '#eac24a'];
      for (let i = 0; i < 6; i++) I.push(B(0.17, 0.22, 0.012, coul[i], MX - 0.55 + i * 0.22, MY + 0.2, MZ - 0.026));
      for (let i = 0; i < 5; i++) I.push(B(0.2, 0.18, 0.012, coul[(i + 3) % 6], MX - 0.5 + i * 0.25, MY - 0.27, MZ - 0.026));
      I.push(B(0.12, 0.1, 0.014, '#7d2333', MX - 0.62, MY + 0.03, MZ - 0.028)); // le domaine
    }
    // tapis, suspension
    I.push(B(2.0, 0.012, 1.45, '#c9a86a', -73.5, 0.046, -62.35), B(1.86, 0.014, 1.31, '#7d2333', -73.5, 0.048, -62.35));
    I.push(C(0.008, 0.008, 0.3, 4, '#2b2b30', cx, H - 0.15, cz), C(0.12, 0.24, 0.16, 10, '#2b2b30', cx, H - 0.38, cz), C(0.1, 0.1, 0.02, 8, '#ffe1a0', cx, H - 0.46, cz));
    // la nuit, la suspension éclaire la pièce (le jour, le soleil et le ciel, par la porte et la fenêtre : la boîte n'existe
    // qu'avec la nuit, modeles.js definirInterieur, nuit) ; avant, le bureau restait dans le noir bleu du dehors
    interieurs.push({ min: [xF - 0.105, -1, zS - 0.105], max: [xE + 0.105, H + 0.1, zN + 0.105], lampes: [[cx, H - 0.7, cz]], nuit: true, force: 1.9, portee: 0.1, fond: [0.3, 0.29, 0.27] });
    // meubles : on ne les traverse pas
    for (const [x0, z0, x1, z1] of [[-72.0, -63.42, -71.2, -61.78], [EX0 - 0.03, zS, EX1 + 0.03, zS + 0.38], [-75.7, -64.2, -75.12, -63.64], [-71.82, -60.25, -71.4, -59.6], [-72.75, -60.15, -72.35, -59.6], [-74.25, zS, -73.65, zS + 0.9]]) col.boite(x0, z0, x1, z1);
    dallesDe(I); // (le parquet du bureau)
    const dedans = new THREE.Mesh(fusion(I), MAT);
    dedans.receiveShadow = false; dedans.castShadow = false; dedans.name = 'bureau du chai';
    scene.add(dedans);
    o.interieur = dedans; // dessiné seulement quand on le voit (main.js : dedans, ou porte ouverte)
    const portable = new THREE.Mesh(fusion(PORTABLE), MAT); portable.castShadow = false; portable.receiveShadow = false; portable.name = 'portable du bureau';
    dedans.add(portable); o.portable = portable;

    // la porte : un battant sur sa charnière (côté nord), qui s'ouvre vers l'intérieur (rotation.y négative)
    const porte = new THREE.Group(); porte.position.set(-75.85, 0, -60.12);
    {
      const g = fusion([B(0.06, 2.1, 0.96, '#5b3a2a', 0, 1.05, -0.48), B(0.07, 0.03, 0.86, '#4a3324', 0, 1.55, -0.48), B(0.07, 0.03, 0.86, '#4a3324', 0, 0.55, -0.48),
        B(0.1, 0.04, 0.12, '#c9b36a', 0, 1.0, -0.84)]);
      const m = new THREE.Mesh(g, MAT); m.castShadow = true; m.receiveShadow = true; porte.add(m);
    }
    scene.add(porte);
    o.porte = porte;
    return o;
  }
  /* Les Grands Champs : un hameau au sud des vignes, au bout d'un chemin qui part de la départementale (x = -55, entre
     deux parcelles). Une placette, l'Auberge du Moulin (le prospect de la tournée), un moulin dont les ailes tournent
     (main.js), trois maisons, quelques arbres. Construit avec son propre tirage au sort (le reste du monde ne bouge pas). */
  function hameau() {
    const rndMonde = rnd;
    rnd = hasard(4242);
    // l'auberge, façade vers la placette (vitrine, store bordeaux, enseigne) ; terrasse
    const au = maison({ x: -44, z: 131, w: 14, d: 8, h: 5.8, rot: -Math.PI / 2, volets: '#7a8f6a', vitrine: '#5a6b2f', boutique: 'resto', banne: '#7d2333', porteC: '#4a3324' });
    portes.auberge = au.entree;
    enseigne('AUBERGE DU MOULIN', facade(au, -1.96, 0.37), 3.05, 5.2, 0.54, '#5a6b2f', '#f1e2c4');
    for (const z of [126.5, 129.5]) {
      bati.push(C(0.42, 0.42, 0.04, 10, '#efe7d6', -50.6, 0.74, z), C(0.04, 0.04, 0.72, 5, '#2b2b30', -50.6, 0.36, z), C(0.2, 0.2, 0.02, 8, '#2b2b30', -50.6, 0.01, z));
      // (les chaises : quatre pieds, le dossier du côté opposé à la table ; avant, l'assise flottait et le dossier était sur
      // le côté ; lissage du 09/12/2026)
      for (const dz of [-0.7, 0.7]) {
        bati.push(B(0.4, 0.04, 0.4, '#5b3a2a', -50.6, 0.45, z + dz), B(0.4, 0.45, 0.04, '#5b3a2a', -50.6, 0.68, z + dz + Math.sign(dz) * 0.18));
        for (const ex of [-0.17, 0.17]) for (const ez of [-0.17, 0.17]) bati.push(B(0.03, 0.43, 0.03, '#5b3a2a', -50.6 + ex, 0.215, z + dz + ez));
      }
      col.boiteC(-50.6, z, 1.0, 2.1);
    }
    // l'ardoise de l'auberge, devant la porte
    bati.push(B(0.06, 0.9, 0.6, '#2b2b30', -49.2, 0.75, 124.5), B(0.07, 0.04, 0.66, '#6b4a30', -49.2, 1.2, 124.5), B(0.4, 0.5, 0.04, '#6b4a30', -49.05, 0.25, 124.5, 0));
    // (27/12/2026 : le boulevard du Midi traverse la placette, midi.js ; l'ardoise, un fruitier, le banc et le puits sont
    // rangés hors de sa voie ; leur boîte ne les rejoint qu'une fois les herbes semées : leur tirage ne bouge pas)
    const deplacee = (x, z, w, d, x2, z2) => { const b = col.boiteC(x, z, w, d); plusTard.push(() => { col.retirer(b); col.boiteC(x2, z2, w, d); }); };
    deplacee(-49.2, 137.6, 0.5, 0.8, -49.2, 124.5);
    // le moulin : tour de tuffeau, toit d'ardoise, ailes (à part : elles tournent)
    const MX = -36, MZ = 147;
    bati.push(C(2.3, 2.7, 9, 14, TUF, MX, 4.5, MZ), C(0.3, 2.6, 2.6, 14, ARD, MX, 10.3, MZ), B(1.0, 1.9, 0.12, '#5b3a2a', MX - 2.55, 0.95, MZ, Math.PI / 2));
    for (const y of [3.6, 6.6]) bati.push(B(0.7, 0.9, 0.1, '#2f3c4f', MX - 2.45, y, MZ, Math.PI / 2));
    col.boiteC(MX, MZ, 5, 5).haut = true;
    plan.push({ t: 'b', x0: MX - 2.5, z0: MZ - 2.5, x1: MX + 2.5, z1: MZ + 2.5 });
    const ailes = new THREE.Group(); ailes.position.set(MX - 2.9, 8.6, MZ);
    {
      const L = [C(0.35, 0.35, 0.5, 8, '#3a3a3e', 0, 0, 0, 'x')];
      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2, bras = B(0.08, 4.4, 0.16, '#5b3a2a'), toile = B(0.03, 3.4, 1.0, '#efe7d6');
        deplacer(bras, 0, 2.3, 0); deplacer(toile, -0.05, 2.6, 0.55);
        for (const g of [bras, toile]) { g.rotateX(a); L.push(g); }
      }
      const m = new THREE.Mesh(fusion(L), MAT); m.castShadow = true; m.receiveShadow = true; ailes.add(m);
    }
    scene.add(ailes);
    // les maisons du hameau ; celle de l'ouest, aux volets bleus, est une maison d'hôtes (un prospect caché :
    // restaurateurs.js ; Solange, la propriétaire, sur le gravier devant sa porte, au nord de la voiture garée,
    // lieux.restaurateurs) : sa plaque de bois peint, entre la porte et la fenêtre (aucun tirage au sort : le hameau ne bouge
    // pas)
    const hotes = maison({ x: -68, z: 128, w: 10, d: 8, h: 6.2, rot: Math.PI / 2, volets: '#6b7f99' });
    {
      const p = facade(hotes, 1.5, 0.03), s = facade(hotes, 2.75, 1.15);
      bati.push(B(0.7, 0.5, 0.04, '#5b3a2a', p.x - 0.005, 1.6, p.z, p.rot)); // (le cadre de bois)
      // (une petite case : l'atlas des enseignes reste sous 4 096 pixels de haut)
      atlas.poser(128, 88, (c, W, H) => {
        c.fillStyle = '#3d5a8a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#efe7d6'; c.lineWidth = 3; c.strokeRect(5, 5, W - 10, H - 10);
        c.fillStyle = '#efe7d6'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = `italic bold ${Math.round(W * 0.128)}px Georgia, serif`; c.fillText('Les Volets Bleus', W / 2, H * 0.33);
        c.font = `${Math.round(W * 0.09)}px Georgia, serif`; c.fillText('Chambres d\'hôtes', W / 2, H * 0.6); c.fillText('Table d\'hôtes', W / 2, H * 0.78);
      }, 0.62, 0.42, p.x + 0.02, 1.6, p.z, p.rot);
      RESTO_LIEUX.voletsbleus = { x: +s.x.toFixed(2), z: +s.z.toFixed(2), h: Math.PI / 2, porte: facade(hotes, 0, 0.35), arret: { x: -54.43, z: 127.3 } }; // (l'arrêt : sur le chemin, à l'entrée de la placette)
    }
    maison({ x: -57, z: 149, w: 12, d: 8, h: 6.6, rot: Math.PI, volets: '#9aa3ad' });
    maison({ x: -74, z: 146, w: 8, d: 7, h: 5.6, rot: Math.PI / 2, volets: '#8e6f5a' });
    // quelques arbres (des fruitiers, nus en décembre, du gui dans certains : arbres.js), un banc, un puits
    for (const [x0, z0, r, x = x0, z = z0] of [[-62.5, 119.5, 2.1], [-47.5, 120.5, 1.8], [-30, 136, 2.4, -43.6, 156.8], [-79, 136, 2.2, -86.2, 143.4], [-45, 152, 2.0]]) {
      pick([0, 1, 2]); // (le tirage de la couleur de leur feuillage d'avant : le tirage du hameau ne bouge pas)
      planter('fruitier', x, sol(x, z), z, 2.4 * r + 1.6, { R: r * 1.25 });
      deplacee(x0, z0, 0.6, 0.6, x, z);
    }
    bati.push(B(1.6, 0.08, 0.4, '#6b4a30', -63.5, 0.45, 143.2, Math.PI / 2), B(0.1, 0.45, 0.4, '#3a3a3e', -63.5, 0.22, 142.6), B(0.1, 0.45, 0.4, '#3a3a3e', -63.5, 0.22, 143.8));
    deplacee(-63.5, 137, 0.5, 1.7, -63.5, 143.2);
    bati.push(C(0.9, 0.9, 0.8, 12, '#cfc3a8', -60, 0.4, 142.4), C(0.7, 0.7, 0.04, 12, '#2f3c4f', -60, 0.79, 142.4), B(0.1, 1.6, 0.1, '#5b3a2a', -60.8, 1.6, 142.4), B(0.1, 1.6, 0.1, '#5b3a2a', -59.2, 1.6, 142.4), B(1.8, 0.1, 0.12, '#5b3a2a', -60, 2.4, 142.4));
    deplacee(-60, 140.5, 1.8, 1.8, -60, 142.4);
    // panneau à l'entrée du chemin
    panneau(direction('Les Grands Champs', 34), 2.0, 0.34, -51.8, 2.0, 15.2, Math.PI / 2);
    rnd = rndMonde;
    return ailes;
  }
  /* La grange du moulin (Teddy, 01/12/2026 : « tu vas aussi cacher une bagnole de sport ultra bien configurée quelque part.
     héhé. ») : une vieille grange de moellons à l'écart, derrière le moulin des Grands Champs, au bout du hameau (x de -20 à
     -12, z de 157,5 à 168,5 ; 4,2 m à l'égout, un toit d'ardoise), ses grandes portes au sud, sur les champs : on ne voit
     l'intérieur ni du chemin, ni de la placette, ni de la départementale. Dedans, sous une vieille bâche kaki, la Vrille
     (engins.js : MODELES.sport, housseSport), son nez jaune qui dépasse ; des bottes de paille, un établi et ses outils, des
     pneus, des bidons, une échelle, une ampoule nue au bout de son fil (la nuit, sa flaque de lumière : plus bas,
     flaquesNuit). Le vantail ouest entrouvert (on passe à pied), l'autre fermé ; quand on prend la voiture, la bâche
     s'envole et les deux vantaux s'ouvrent en grand (main.js : la grange du moulin). Sur la carte, la grange seule. Son
     propre tirage au sort (le reste du monde ne bouge pas) ; ses collisions posées après les herbes, les herbes réduites à
     rien dedans et devant. La voiture et sa bâche, figées dans le décor parmi les détails fins (userData.detail : un
     maillage à part, dessiné de près seulement ; aucun appel de dessin au loin), notées (P : main.js les efface quand on la
     prend, avec sa boîte et sa tache) ; les vantaux aussi, dans le décor de la grange (PP). lieux.sport : { x, z, h, y,
     couleur, nom, genre, demi, P (une voiture garée de plus : main.js, sourceGarees), grange : { PP, portes : chaque vantail
     { geo (dans le repère de sa charnière), x, z (la charnière), a (son angle), ouvert (grand ouvert), boite }, toit,
     murs, porte : l'ouverture } }. */
  function grangeDuMoulin() {
    const r = hasard(1903), X0 = -20, X1 = -12, Z0 = 157.5, Z1 = 168.5, H = 4.2, E = 0.5, xm = (X0 + X1) / 2, zm = (Z0 + Z1) / 2;
    const PO = { x0: -17.9, x1: -14.1, h: 3.4 }, MO = '#c7b593', BOIS = '#6b4a30', BOIS2 = '#5b3a2a', PAILLE = '#d6b058', L = [];
    // le sol de terre battue (une dalle) ; devant les portes, un peu de gravier et deux ornières
    L.push(B(X1 - X0 - 2 * E, 0.08, Z1 - Z0 - 2 * E, '#6f5238', xm, 0, zm), B(PO.x1 - PO.x0, 0.07, E, '#6f5238', xm, 0, Z1 - E / 2), B(6.5, 0.06, 5, '#c9b993', xm, 0, Z1 + 2.5));
    for (const x of [xm - 0.8, xm + 0.8]) L.push(B(0.25, 0.005, 4.6, '#7a5c3f', x, 0.032, Z1 + 2.5)); // (moins de 1,2 m² : pas une dalle)
    // les murs de moellons, leurs chaînes d'angle de tuffeau ; la porte : ses jambages de tuffeau, son linteau de bois
    L.push(B(X1 - X0, H, E, MO, xm, H / 2, Z0 + E / 2), B(E, H, Z1 - Z0, MO, X0 + E / 2, H / 2, zm), B(E, H, Z1 - Z0, MO, X1 - E / 2, H / 2, zm));
    L.push(B(PO.x0 - X0, H, E, MO, (X0 + PO.x0) / 2, H / 2, Z1 - E / 2), B(X1 - PO.x1, H, E, MO, (PO.x1 + X1) / 2, H / 2, Z1 - E / 2), B(PO.x1 - PO.x0, H - PO.h, E, MO, xm, PO.h + (H - PO.h) / 2, Z1 - E / 2));
    for (const [x, z] of [[X0, Z0], [X1, Z0], [X0, Z1], [X1, Z1]]) for (let k = 0; k < 6; k++) {
      const l = k % 2 ? 0.34 : 0.56, y = 0.35 + k * 0.7, sx = x < xm ? 1 : -1, sz = z < zm ? 1 : -1;
      L.push(B(l, 0.34, 0.04, TUF, x + sx * l / 2, y, z - sz * 0.02), B(0.04, 0.34, l, TUF, x - sx * 0.02, y, z + sz * l / 2));
    }
    for (const x of [PO.x0 - 0.15, PO.x1 + 0.15]) L.push(B(0.32, PO.h, 0.06, TUF, x, PO.h / 2, Z1 + 0.01));
    L.push(B(PO.x1 - PO.x0 + 0.7, 0.3, 0.08, BOIS2, xm, PO.h + 0.15, Z1 + 0.02), B(PO.x1 - PO.x0 + 0.7, 0.3, 0.08, BOIS2, xm, PO.h + 0.15, Z1 - E - 0.02));
    // le toit d'ardoise, faîtage nord-sud ; les pignons vus de dedans ; deux entraits, une panne faîtière
    L.push(...toit(X1 - X0, Z1 - Z0, 2.6, ARD, xm, H, zm, true, { mur: MO, dessous: '#5a3f2b', faitiere: ARD2, egout: 0.35, rive: 0.18 }));
    {
      const at = new Atelier();
      for (const [z, s] of [[Z0 + E + 0.01, 1], [Z1 - E - 0.01, -1]]) at.poly([[X0 + E, H, z], [X1 - E, H, z], [X1 - E, H + 0.29, z], [xm, H + 2.37, z], [X0 + E, H + 0.29, z]], MO, T.moellon, [0, 0, s]);
      L.push(...at.geos());
    }
    for (const z of [Z0 + 3.5, Z1 - 3.5]) L.push(B(X1 - X0 - 2 * E, 0.2, 0.18, BOIS2, xm, H - 0.12, z));
    L.push(B(0.18, 0.2, Z1 - Z0 - 2 * E, BOIS2, xm, H + 2.2, zm));
    // une ampoule nue au bout de son fil, au-dessus de la voiture (la nuit : flaquesNuit la trouve)
    L.push(C(0.006, 0.006, 0.6, 4, '#1e1e22', xm + 0.3, H - 0.32, zm - 0.6), S(0.055, '#ffe1a0', xm + 0.3, H - 0.66, zm - 0.6, 1, 1.25, 1, 1));
    // les bottes de paille (au fond, à l'ouest), l'établi et ses outils (au fond, à l'est), les pneus, les bidons, l'échelle
    const bottes = [[X0 + 1.0, Z0 + 1.1, 0], [X0 + 1.0, Z0 + 2.05, 0], [X0 + 2.05, Z0 + 1.1, 0], [X0 + 1.0, Z0 + 1.1, 1], [X0 + 1.0, Z0 + 2.05, 1], [X0 + 1.0, Z0 + 1.6, 2]];
    for (const [x, z, n] of bottes) L.push(B(0.95, 0.38, 0.5, PAILLE, x + (r() - 0.5) * 0.08, 0.23 + n * 0.38, z, Math.PI / 2 + (r() - 0.5) * 0.12));
    for (let i = 0; i < 9; i++) L.push(B(0.3 + r() * 0.3, 0.02, 0.2 + r() * 0.3, PAILLE, X0 + 1.2 + r() * 3, 0.05, Z0 + 2.6 + r() * 2.5, r() * 3));
    const xe = X1 - E - 0.4;
    L.push(B(0.7, 0.07, 2.2, '#9a7b55', xe, 0.92, Z0 + 2.2), B(0.6, 0.04, 2.0, '#7d6b55', xe, 0.32, Z0 + 2.2));
    for (const dz of [-1.0, 1.0]) for (const dx of [-0.28, 0.28]) L.push(B(0.07, 0.92, 0.07, BOIS2, xe + dx, 0.46, Z0 + 2.2 + dz));
    L.push(B(0.04, 1.1, 2.2, '#8d7c66', X1 - E - 0.03, 1.75, Z0 + 2.2));
    for (const [y, z, w, h, c] of [[1.9, Z0 + 1.4, 0.04, 0.5, '#2b2b30'], [1.8, Z0 + 1.8, 0.3, 0.05, '#c0392b'], [1.95, Z0 + 2.2, 0.05, 0.45, '#2b2b30'], [1.75, Z0 + 2.6, 0.06, 0.32, '#e0b12a'], [1.9, Z0 + 3.0, 0.05, 0.4, '#2b2b30']]) L.push(B(0.03, h, w, c, X1 - E - 0.06, y, z));
    L.push(B(0.22, 0.14, 0.18, '#3b5f8e', xe, 1.03, Z0 + 1.5), B(0.3, 0.08, 0.14, '#c0392b', xe, 0.99, Z0 + 2.8));
    for (let k = 0; k < 4; k++) L.push(C(0.36, 0.36, 0.24, 12, '#1e1e22', X1 - E - 0.5, 0.13 + k * 0.25, Z0 + 4.0), C(0.21, 0.21, 0.25, 10, '#55585e', X1 - E - 0.5, 0.13 + k * 0.25, Z0 + 4.0));
    L.push(B(0.2, 0.32, 0.14, '#c0392b', X1 - E - 0.3, 0.2, Z0 + 4.8), B(0.2, 0.32, 0.14, '#2f6b3a', X1 - E - 0.55, 0.2, Z0 + 4.85));
    for (const dz of [-0.2, 0.2]) L.push(barreBois(X0 + E + 0.05, 0.02, Z1 - 2.2 + dz, X0 + E + 0.55, 3.4, Z1 - 2.2 + dz));
    for (let k = 1; k < 11; k++) { const t = k / 11; L.push(B(0.05, 0.04, 0.44, BOIS, X0 + E + 0.05 + 0.5 * t, 0.02 + 3.38 * t, Z1 - 2.2)); }
    dallesDe(L); // (le sol de terre battue, le gravier devant)
    bati.push(...L);
    contact.jupe(X0 - 0.05, Z0 - 0.05, X1 + 0.05, Z1 + 0.05, 1.5, 0.45);
    plan.push({ t: 'b', x0: X0, z0: Z0, x1: X1, z1: Z1 });
    SANS_HERBE.push([X0 - 0.6, Z0 - 0.6, X1 + 0.6, Z1 + 5.4]);
    // la Vrille sous sa bâche, le nez à 1,15 m des portes ; figée dans le décor (les détails fins : de près seulement)
    const couleur = '#e8b21c', xc = xm, zc = Z1 - E - 1.15 - 2.22, y = 0.04, P = { morceaux: [], boite: null, contact: null };
    const mv = voiture(couleur, 'sport');
    for (const g of [...figer(mv), housseSport()]) { g.translate(xc, y, zc); g.userData = { ...g.userData, plage: P, detail: 0.16 }; bati.push(g); }
    { const a0 = contact.a.length; contact.tache(xc, zc, 1.1, 2.35, 0.45, y + 0.02); P.contact = [a0, contact.a.length]; }
    // les vantaux : des planches verticales, trois traverses, une écharpe dedans ; dans le repère de leur charnière, le
    // vantail ouest vers +x, l'est vers -x ; dans le décor tels qu'ils sont au départ (PP)
    const PP = { morceaux: [], boite: null, contact: null }, LV = (PO.x1 - PO.x0) / 2, HV = PO.h - 0.06;
    const vantail = s => {
      const V = [];
      for (let k = 0; k < 9; k++) { const w = LV / 9; V.push(B(w - 0.008, HV, 0.05, ['#6e5a44', '#6b4a30', '#7a5c3f'][k % 3], s * (k + 0.5) * w, HV / 2 + 0.03, 0.025)); }
      for (const yv of [0.4, HV / 2, HV - 0.35]) V.push(B(LV - 0.06, 0.16, 0.05, BOIS2, s * LV / 2, yv, -0.025));
      const ec = new THREE.BoxGeometry(0.12, Math.hypot(LV - 0.2, HV / 2 - 0.75), 0.04);
      ec.rotateZ(-s * Math.atan2(LV - 0.2, HV / 2 - 0.75)); ec.translate(s * LV / 2, HV / 4 + 0.2, -0.045);
      V.push(teinter(ec, BOIS2, T.bois), B(0.04, 0.05, 0.4, '#2b2b30', s * 0.1, 0.6, 0.06), B(0.04, 0.05, 0.4, '#2b2b30', s * 0.1, HV - 0.5, 0.06));
      return fusion(V);
    };
    const portes = [
      { geo: vantail(1), x: PO.x0, z: Z1 + 0.02, a: -1.08, ouvert: -2.9, boite: null },
      { geo: vantail(-1), x: PO.x1, z: Z1 + 0.02, a: 0, ouvert: 2.9, boite: null },
    ];
    for (const p of portes) { const g = p.geo.clone(); g.rotateY(p.a); g.translate(p.x, 0, p.z); g.userData = { plage: PP }; bati.push(g); }
    // les collisions, une fois les herbes semées : les murs (la porte laisse passer), les vantaux tels qu'ils sont, la
    // voiture, les bottes, l'établi, les pneus
    plusTard.push(() => {
      for (const [a, b, c, d] of [[X0, Z0, X1, Z0 + E], [X0, Z0, X0 + E, Z1], [X1 - E, Z0, X1, Z1], [X0, Z1 - E, PO.x0, Z1], [PO.x1, Z1 - E, X1, Z1]]) col.boite(a, b, c, d).haut = true;
      for (const p of portes) p.boite = col.boiteO(p.x + Math.cos(p.a) * LV / 2 * (p.x < xm ? 1 : -1), p.z - Math.sin(p.a) * LV / 2 * (p.x < xm ? 1 : -1) + 0.03, LV, 0.1, p.a);
      P.boite = col.boiteC(xc, zc, 1.95, 4.45);
      for (const [a, b, c, d] of [[X0 + E, Z0 + E, X0 + 2.6, Z0 + 2.4], [xe - 0.4, Z0 + 1.0, X1 - E, Z0 + 3.4], [X1 - E - 0.9, Z0 + 3.6, X1 - E, Z0 + 5.1]]) col.boite(a, b, c, d);
    });
    return { x: xc, z: zc, h: 0, y, couleur, nom: 'sport', genre: 'voiture', demi: [0.98, 2.2], P, pris: false,
      grange: { PP, portes, toit: { x0: X0, z0: Z0, x1: X1, z1: Z1, y: H - 0.2 }, murs: { x0: X0, z0: Z0, x1: X1, z1: Z1, e: E }, porte: PO } };
  }
  // une planche, un montant (l'échelle de la grange) : un pavé de a à b
  function barreBois(x0, y0, z0, x1, y1, z1) {
    const l = Math.hypot(x1 - x0, y1 - y0, z1 - z0), g = new THREE.BoxGeometry(0.06, l, 0.05);
    g.rotateZ(-Math.atan2(x1 - x0, y1 - y0)); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    return teinter(g, '#6b4a30', T.bois);
  }
  /* Les camions de livraison garés : celui du Relais de la Croisée, celui de la tonnellerie, celui du supermarché des Varennes
     (quartier.js). Chacun se prend (Teddy, 01/12/2026 : « tu vas rendre TOUTES les voitures possible à conduire. partout. ») :
     lieux.camions, chacun { x, z, h (sa place, au sol), couleur (la cabine), genre : 'camion', demi (sa demi-largeur, sa
     demi-longueur), P : ses morceaux notés (ses triangles dans le décor fusionné, Grille : userData.plage ; le nom aux
     portières dans l'atlas : P.atlas ; sa boîte de collision, sa tache de contact : main.js les efface quand on le prend),
     charge() : ce qu'il porte, dans son repère (engins.js : camionConduit), noms : les rectangles de son nom dans l'atlas }.
     Le décor ne change pas. */
  let ENGIN_TON = null; // (le chariot élévateur de la tonnellerie : engins-pretes.js)
  const CAMIONS = [];
  const camionGare = (x, z, h, couleur, charge) => {
    const c = { x, z, h, y: 0, couleur, genre: 'camion', demi: [1.25, 3.6], P: { morceaux: [], atlas: { morceaux: [] }, boite: null, contact: null }, charge, noms: [], pris: false };
    CAMIONS.push(c);
    return c;
  };
  // (ses géométries dans le décor : notées ; son nom dans l'atlas : noté, gardé pour sa jumelle ; sa tache de contact)
  const noterCamion = (c, gs) => { for (const g of gs) g.userData = { ...g.userData, plage: c.P }; return gs; }; // (un userData à chacune : une roue clonée partage celui de sa géométrie gardée, three.js : copy)
  const nomCamion = (c, k) => { const g = k.copies.length ? k.copies[k.copies.length - 1].g : k.g; g.userData.plage = c.P.atlas; c.noms.push(g); };
  const tacheCamion = (c, ...a) => { const a0 = contact.a.length; contact.tache(...a); c.P.contact = [a0, contact.a.length]; };
  /* Le Relais de la Croisée, un relais routier au bord de la départementale, en face de l'embranchement de la route du
     château (un restaurateur à découvrir : restaurateurs.js). Un long bâtiment bas, façade vers la route (devanture, store,
     enseigne), sa terrasse de tables sous parasols, son parking de gravier (un camion de livraison, deux voitures :
     lieux.garees), le grand panneau au bord de la route. Son propre tirage au sort ; ses collisions posées après les
     herbes (tard), les herbes de son parking réduites à rien. */
  function relaisCroisee() {
    const rndMonde = rnd;
    rnd = hasard(5157);
    const o = maison({ x: -178, z: 31, w: 15, d: 9, h: 4.3, ht: 2.4, rot: Math.PI, volets: '#7a2233', vitrine: '#7a2233', boutique: 'routier', porteC: '#7a2233', lucarnes: false, plantes: false, tard: true });
    amenager({ id: 'croisee', nom: 'RELAIS DE LA CROISÉE', c: '#7a2233', encre: '#f3e7c9', chaise: '#c0392b', nappe: '#f4f1ea', graine: 5158,
      tables: [[-5.6, 1.5], [-3.6, 1.5], [-1.6, 1.5]], plantes: [[3.6, 0.5, 'olivier']], ardoise: [2.6, 1.6], menu: ['Menu ouvrier', 'Entrée, plat, fromage', 'Dessert, café', 'Plat du jour'], tenancier: [6.4, 0.85],
      arret: [-183, 15.6] }, o); // (dans son parking, le long de son devant, entre le camion et la route : lieux.reseau)
    // des parasols au-dessus des tables (pas de store)
    for (const lx of [-5.6, -3.6, -1.6]) { const t = facade(o, lx, 1.5); bati.push(C(0.025, 0.025, 1.75, 5, '#e8e4dc', t.x, 1.63, t.z), C(0, 1.15, 0.4, 8, '#7a2233', t.x, 2.68, t.z), C(1.15, 1.15, 0.06, 8, '#f3e7c9', t.x, 2.47, t.z, 'y', 0, 0)); }
    // le parking de gravier, de la route à la façade ; ses bordures de béton
    const PK = { x0: -191, z0: 14.3, x1: -164, z1: 26.4 };
    bati.push(B(PK.x1 - PK.x0, 0.06, PK.z1 - PK.z0, '#cfc1a0', (PK.x0 + PK.x1) / 2, 0.03, (PK.z0 + PK.z1) / 2));
    for (const x of [PK.x0, PK.x1]) bati.push(B(0.18, 0.12, PK.z1 - PK.z0, '#d9cdb2', x, 0.06, (PK.z0 + PK.z1) / 2));
    rect(PK.x0, PK.z0, PK.x1, PK.z1, '#cfc1a0'); SANS_HERBE.push([PK.x0 - 0.3, PK.z0 - 0.3, PK.x1 + 0.3, 36.3]);
    // le camion de livraison garé le long de la route, chargé de palettes filmées ; le nom du transporteur aux portières
    {
      const cx = -184.6, cz = 18.6, r = Math.PI / 2, K = camion('#3c5a8a'), [zp0] = K.long, co = Math.cos(r), si = Math.sin(r);
      const M = (lx, y, lz) => ({ x: cx + lx * co + lz * si, y, z: cz + lz * co - lx * si });
      // (ses trois palettes filmées, dans son repère : dans le décor, et sur le camion qu'on prend)
      const palettes = () => { const l = []; for (let k = 0; k < 3; k++) { const z = zp0 + 0.75 + k * 1.3; l.push(B(1.1, 0.13, 1.1, '#a8825a', 0, K.plateau + 0.065, z), B(1.02, 0.95, 1.02, '#dcd6c8', 0, K.plateau + 0.6, z)); } return l; };
      const CG = camionGare(cx, cz, r, '#3c5a8a', palettes);
      poser(noterCamion(CG, [...K.geos, ...palettes()]), cx, cz, r, bati);
      const nom = (c, W, H) => { // (les deux portières : une seule case)
        c.clearRect(0, 0, W, H); c.fillStyle = '#f2efe6'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = 'bold 32px Georgia, serif'; c.fillText('Transports', W / 2, H * 0.3); c.font = 'italic 30px Georgia, serif'; c.fillText('Gaudrel', W / 2, H * 0.74);
      };
      for (const s of [1, -1]) { const q = M(s * 1.152, 1.52, 2.66); nomCamion(CG, atlas.poser(256, 100, nom, 0.78, 0.3, q.x, q.y, q.z, s * Math.PI / 2 + r)); }
      plusTard.push(() => { CG.P.boite = col.boiteO(cx, cz + 0.05, 2.9, 6.9, r); });
      tacheCamion(CG, cx, cz, 3.6, 1.5, 0.4);
    }
    // le grand panneau au bord de la route, sur deux poteaux, tourné vers elle (renversable : mobilier.js)
    {
      const x = -169, z = 15.0, it = renversable('grand', x, z);
      for (const dx of [-1.9, 1.9]) bati.push(...it.geos(C(0.08, 0.08, 4.2, 8, '#5d6b78', x + dx, 2.1, z)));
      bati.push(...it.geos(B(4.6, 1.5, 0.1, '#5b3a2a', x, 3.55, z + 0.06)));
      enseigne('RELAIS DE LA CROISÉE', { x, z: z - 0.02, rot: Math.PI }, 3.85, 4.4, 0.8, '#7a2233', '#f3e7c9'); it.face(atlas.dernier);
      atlas.poser(512, 64, (c, W, H) => {
        c.fillStyle = '#f3e7c9'; c.fillRect(0, 0, W, H); c.fillStyle = '#7a2233'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = 'bold 34px Georgia, serif'; c.fillText('RESTAURANT · MENU OUVRIER', W / 2, H / 2 + 2);
      }, 4.4, 0.55, x, 3.05, z - 0.02, Math.PI); it.face(atlas.dernier);
      plusTard.push(() => { for (const dx of [-1.9, 1.9]) it.boite(col.boiteC(x + dx, z, 0.25, 0.25)); });
    }
    rnd = rndMonde;
  }
  // point sur la façade (coordonnées monde) : lx le long de la façade, avance devant
  const facade = (o, lx, avance) => {
    const r = o.rot || 0, a = o.d / 2 + avance;
    return { x: o.x + Math.sin(r) * a + Math.cos(r) * lx, z: o.z + Math.cos(r) * a - Math.sin(r) * lx, rot: r };
  };
  // (la même enseigne, mêmes couleurs, même hauteur dans l'atlas : le même dessin, une seule case, Atlas.poser)
  const ENSEIGNES = new Map();
  function enseigne(txt, p, y, w, h, fond, encre, bord) {
    const W = 512, H = Math.max(64, Math.round(512 * h / w)), cle = [txt, H, fond, encre, bord].join('|');
    if (!ENSEIGNES.has(cle)) ENSEIGNES.set(cle, c => {
      c.fillStyle = fond; c.fillRect(0, 0, W, H);
      c.strokeStyle = bord || encre; c.lineWidth = bord ? 18 : 6;
      const m = bord ? 12 : 10;
      c.strokeRect(m, m, W - 2 * m, H - 2 * m);
      c.fillStyle = encre; c.textAlign = 'center'; c.textBaseline = 'middle';
      // une seule mesure du texte, puis taille proportionnelle à la place disponible
      const police = n => `bold ${n}px Georgia, 'Times New Roman', serif`;
      c.font = police(100);
      const t = Math.max(12, Math.min(Math.round(H * 0.52), Math.floor(100 * (W - 60) / c.measureText(txt).width)));
      c.font = police(t);
      c.fillText(txt, W / 2, H / 2 + 3);
    });
    atlas.poser(W, H, ENSEIGNES.get(cle), w, h, p.x, y, p.z, p.rot);
  }

  // Le domaine (son nom : celui du joueur, outils.js nomDomaine)
  const VOLETS = ['#5d7d8f', '#7a8f6a', '#9aa3ad', '#6b7f99', '#8e6f5a', '#5f8a87'];
  // (agrandie de 4 m vers le nord, 29/12/2026 : la façade, la porte et la cour n'ont pas bougé)
  maison({ x: -100, z: -66, zh: -64, w: 16, d: 14, ht: 6.3, h: 7.2, rot: 0, volets: '#6b7f99', porteC: '#3e4f63', creux: true });
  const FUT = '#7a4a2a', CERCLE = '#3a3a3e', INOX = '#a3aab2';
  // une barrique de 225 L, tournée (axe y, centre à l'origine) : les douelles (une sur deux un peu plus sombre), le bouge
  // au milieu (70 cm), les fonds (58 cm) et leur jable, quatre cercles de fer peints à même le bois (sans facette de plus) ;
  // une géométrie par axe, copiée pour chaque barrique (288 triangles, au lieu de 384 en cylindres empilés)
  const FUTS = {};
  const geoBarrique = axe => {
    if (!FUTS[axe]) {
      const at = new Atelier(), n = 12, L = 0.475, TOUR = Math.PI * 2, r = y => 0.29 + 0.06 * (1 - (y / L) ** 2);
      const Y = [-L, -0.43, -0.37, -0.16, -0.1, 0.1, 0.16, 0.37, 0.43, L], CER = b => b % 2 === 1;
      const P = (a, y, rr = r(y)) => [Math.cos(a) * rr, y, Math.sin(a) * rr];
      for (let b = 0; b < Y.length - 1; b++) for (let i = 0; i < n; i++) {
        const a0 = i / n * TOUR, a1 = (i + 1) / n * TOUR, am = (a0 + a1) / 2;
        at.quad(P(a0, Y[b]), P(a1, Y[b]), P(a1, Y[b + 1]), P(a0, Y[b + 1]), CER(b) ? CERCLE : i % 2 ? '#6e4227' : FUT, CER(b) ? 0 : T.bois, [Math.cos(am), 0, Math.sin(am)]);
      }
      for (const sg of [1, -1]) for (let i = 0; i < n; i++) {
        const a0 = i / n * TOUR, a1 = (i + 1) / n * TOUR, ext = [0, sg, 0];
        at.quad(P(a0, sg * L, 0.29), P(a1, sg * L, 0.29), P(a1, sg * L, 0.25), P(a0, sg * L, 0.25), '#5a3f2b', T.bois, ext);
        at.tri(P(a0, sg * L, 0.25), P(a1, sg * L, 0.25), [0, sg * L, 0], '#6b4a30', T.bois, ext);
      }
      const g = fusion(at.geos());
      if (axe === 'x') g.rotateZ(Math.PI / 2); else if (axe === 'z') g.rotateX(Math.PI / 2);
      FUTS[axe] = g;
    }
    return FUTS[axe].clone();
  };
  const barrique = (x, y, z, axe = 'x', bonde = true) => {
    bati.push(deplacer(geoBarrique(axe), x, y, z));
    if (bonde && axe !== 'y') bati.push(C(0.035, 0.035, 0.06, 6, '#5a3f2b', x, y + 0.35, z));
  };
  // un tuyau souple, de point en point ([x, y, z]) : des tronçons de cylindre sans couvercle, un nœud à chaque coude
  const tuyau = (L, pts, r, c, seg = 6) => {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const g = C(r, r, l, seg, c, 0, 0, 0, 'y', 0, 0);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3((b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l)));
      L.push(deplacer(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2));
      if (i < pts.length - 1) L.push(S(r, c, b[0], b[1], b[2]));
    }
  };
  // un tuyau enroulé : n spires de rayon R autour de (x, y, z), à plat (axe 'y') ou accroché à un mur perpendiculaire à
  // l'axe 'x' ou 'z' ; les spires se décalent de s * 2r le long de l'axe (s : vers l'intérieur de la pièce)
  const rouleau = (L, x, y, z, R, r, c, axe = 'y', n = 2, s = 1) => {
    const pts = [];
    for (let k = 0; k <= n * 14; k++) {
      const a = k / 14 * Math.PI * 2, rr = R * (1 - 0.04 * k / 14), u = Math.cos(a) * rr, v = Math.sin(a) * rr, w = s * k / 14 * r * 2.1;
      pts.push(axe === 'y' ? [x + u, y + w, z + v] : axe === 'x' ? [x + w, y + u, z + v] : [x + u, y + v, z + w]);
    }
    tuyau(L, pts, r, c);
  };
  const chai = chaiEtBureau();
  {
    enseigne('CHAI', facade(chai, 0, 0.12), 5.75, 2.2, 0.62, '#5b3a2a', '#f1e2c4');
  }
  /* -- Le parvis du chai (Teddy, 24/11/2026 : « des artefacts viticoles, réalistes, et que ça vive »). Au nord de la grande
     porte, le chantier des barriques, le poste de rinçage (une barrique couchée sur son berceau d'inox, le nettoyeur haute
     pression et son tuyau, une flaque, le caniveau à grille), des barriques rincées debout qui s'égouttent ; dans le coin
     contre le muret, une remorque plateau chargée de caisses de vendange que l'on range sur des palettes, deux palox ;
     près du bureau, un demi-fût planté (le vieux pressoir à cage est près de l'arbre de la cour). Ceux qui y travaillent, les caisses (en instances), le
     chien, les moineaux : parvis.js. Rien sur les passages des véhicules (la cour, la porte, le bureau), ni sur la marche
     arrière qui ressort du chai (chai.js, cheminSortie). */
  // Mission 4 (les portes ouvertes ; Teddy, 28/11/2026 : « on va ranger le parvis, et tout ce qui dépasse. ça reviendra le
  // lendemain ») : chaque objet du parvis qu'on range la veille est noté (PARVIS4[cle]) : ses morceaux dans le décor fusionné
  // (Grille : userData.plage), ses boîtes de collision, ses taches de contact ; fete.js les cache et les remet sans rien
  // redessiner d'autre. Le nettoyeur, la pompe à vin et la brouette (que le joueur roule jusqu'au chai) sont décrits dans
  // leur repère (PARVIS4.geos : l'origine au sol sous leur milieu, x et z du monde) : les mêmes dans le décor, roulés, rangés.
  const PARVIS4 = { objets: {}, geos: {}, banderole: { morceaux: [] } };
  const rangeable = (cle, x, z, f) => {
    const P = PARVIS4.objets[cle] = { cle, x, z, morceaux: [], boites: [], contact: [] };
    const push0 = bati.push, boite0 = col.boite, jupe0 = contact.jupe;
    bati.push = (...gs) => { for (const g of gs) g.userData.plage = P; return push0.apply(bati, gs); };
    col.boite = (...a) => { const b = boite0.apply(col, a); P.boites.push(b); return b; };
    contact.jupe = (...a) => { const a0 = contact.a.length; jupe0.apply(contact, a); P.contact.push([a0, contact.a.length]); };
    try { f(); } finally { delete bati.push; delete col.boite; delete contact.jupe; }
  };
  // le chantier contre le chai : deux madriers, six barriques couchées, cinq par-dessus, dans les creux
  rangeable('chantier', -77, -44.45, () => {
    bati.push(B(0.12, 0.12, 4.6, '#5a3f2b', -77.25, 0.06, -44.45), B(0.12, 0.12, 4.6, '#5a3f2b', -76.75, 0.06, -44.45));
    for (let i = 0; i < 6; i++) barrique(-77, 0.47, -46.3 + i * 0.74);
    for (let i = 0; i < 5; i++) barrique(-77, 1.064, -45.93 + i * 0.74, 'x', false);
    col.boite(-77.6, -46.75, -76.3, -42.2);
    contact.jupe(-77.5, -46.7, -76.5, -42.2, 0.8, 0.4);
  });
  // le poste de rinçage : la barrique couchée, bonde en bas, sur deux berceaux d'inox ; la flaque ; le caniveau à grille (il
  // reste : c'est le sol)
  rangeable('rincage', -79.6, -44.6, () => {
    for (const x of [-79.88, -79.32]) bati.push(B(0.06, 0.3, 0.62, INOX, x, 0.15, -44.6), B(0.06, 0.04, 0.7, INOX, x, 0.31, -44.6));
    bati.push(B(0.62, 0.04, 0.06, INOX, -79.6, 0.04, -44.3), B(0.62, 0.04, 0.06, INOX, -79.6, 0.04, -44.9));
    barrique(-79.6, 0.64, -44.6, 'x', false);
    for (const [x, z, r] of [[-79.6, -44.45, 0.82], [-79.05, -43.8, 0.5], [-80.15, -45.25, 0.4], [-80.6, -44.2, 0.3]]) bati.push(C(r, r, 0.004, 14, '#8f877a', x, 0.031, z));
    col.boite(-80.1, -45.0, -79.1, -44.2);
  });
  bati.push(B(3.0, 0.008, 0.26, '#2b2b30', -79.6, 0.032, -43.35));
  for (let i = 0; i < 15; i++) bati.push(B(0.03, 0.01, 0.24, '#78736b', -81.0 + i * 0.2, 0.036, -43.35));
  // le nettoyeur haute pression : caisson jaune sur deux roues, poignée, enrouleur ; son tuyau jusqu'au rinceur
  PARVIS4.geos.nettoyeur = () => [B(0.5, 0.62, 0.62, '#e0b12a', 0, 0.5, 0), B(0.52, 0.06, 0.64, '#2b2b30', 0, 0.82, 0), B(0.04, 0.5, 0.04, '#2b2b30', -0.25, 1.05, -0.25), B(0.04, 0.5, 0.04, '#2b2b30', -0.25, 1.05, 0.25),
    B(0.04, 0.04, 0.54, '#2b2b30', -0.25, 1.3, 0), C(0.17, 0.17, 0.1, 10, '#2b2b30', -0.02, 0.2, -0.35, 'z'), C(0.17, 0.17, 0.1, 10, '#2b2b30', -0.02, 0.2, 0.35, 'z'), C(0.2, 0.2, 0.3, 10, '#2f4a32', 0.05, 1.0, 0, 'z')];
  rangeable('nettoyeur', -81.6, -47.6, () => {
    bati.push(...PARVIS4.geos.nettoyeur().map(g => deplacer(g, -81.6, 0, -47.6)));
    // (jusqu'aux pieds du rinceur, entre ses deux places)
    tuyau(bati, [[-81.3, -47.35], [-81.0, -46.95], [-80.5, -46.9], [-80.1, -46.8], [-79.75, -46.85], [-79.45, -46.7]].map(([x, z]) => [x, 0.05, z]), 0.022, '#1e1e22', 5);
    col.boiteC(-81.6, -47.6, 0.7, 0.75);
  });
  // l'enrouleur d'eau au mur, à côté de la porte
  bati.push(C(0.26, 0.26, 0.1, 12, '#c0392b', -76.12, 1.2, -47.9, 'x'), C(0.22, 0.22, 0.14, 12, '#2f6b3a', -76.18, 1.2, -47.9, 'x'), B(0.05, 1.1, 0.06, '#5d6b78', -76.06, 0.55, -47.9));
  // les barriques rincées, debout, bonde en bas, qui s'égouttent sur des cales
  rangeable('rincees', -79.9, -40.95, () => {
    for (const [x, z] of [[-80.3, -41.25], [-79.5, -41.25], [-79.9, -40.55]]) { bati.push(B(0.62, 0.08, 0.14, '#5a3f2b', x, 0.04, z)); barrique(x, 0.555, z, 'y'); }
    bati.push(C(0.55, 0.55, 0.004, 14, '#8f877a', -79.9, 0.031, -40.95));
    col.boite(-80.7, -41.65, -79.1, -40.15);
    contact.jupe(-80.65, -41.6, -79.15, -40.2, 0.7, 0.3);
  });
  // la remorque plateau contre le muret : plateau, ridelles basses, châssis, deux essieux, flèche et sa roue jockey
  rangeable('remorque', -83.8, -35.7, () => {
    const x0 = -85.8, x1 = -81.8, z0 = -36.5, z1 = -34.9, xm = (x0 + x1) / 2, zm = (z0 + z1) / 2;
    bati.push(B(x1 - x0, 0.08, z1 - z0, '#6b4a30', xm, 0.58, zm), B(x1 - x0, 0.14, 0.12, '#8e2a2a', xm, 0.47, z0 + 0.25), B(x1 - x0, 0.14, 0.12, '#8e2a2a', xm, 0.47, z1 - 0.25));
    for (const z of [z0 + 0.03, z1 - 0.03]) bati.push(B(x1 - x0, 0.16, 0.05, '#8e2a2a', xm, 0.7, z));
    for (const x of [x0 + 0.03, x1 - 0.03]) bati.push(B(0.05, 0.16, z1 - z0, '#8e2a2a', x, 0.7, zm));
    for (const dx of [-0.36, 0.36]) for (const z of [z0 + 0.16, z1 - 0.16]) bati.push(C(0.26, 0.26, 0.2, 12, '#1e1e22', xm + dx, 0.26, z, 'z'), C(0.14, 0.14, 0.21, 10, '#9aa1a8', xm + dx, 0.26, z, 'z'));
    for (const z of [zm - 0.45, zm + 0.45]) bati.push(B(1.38, 0.1, 0.1, '#8e2a2a', x0 - 0.65, 0.4, (z + zm) / 2, Math.atan2(zm - z, 1.3)));
    bati.push(C(0.05, 0.05, 0.45, 6, '#2b2b30', x0 - 1.3, 0.22, zm), C(0.09, 0.09, 0.06, 8, '#1e1e22', x0 - 1.3, 0.09, zm, 'z'));
    col.boite(x0, z0, x1, z1);
    contact.jupe(x0, z0, x1, z1, 0.9, 0.3);
  });
  // les palettes où l'on range les caisses (les caisses : parvis.js), deux palox gris empilés au coin du chai
  rangeable('palettes', -79.1, -35.55, () => {
    for (const x of [-80.4, -79.1, -77.8]) bati.push(B(1.2, 0.14, 0.8, '#9a7b55', x, 0.07, -35.55));
    col.boite(-81.0, -35.95, -77.2, -35.15);
  });
  rangeable('palox', -77.0, -37.6, () => {
    for (const y of [0.38, 1.14]) bati.push(B(1.2, 0.72, 1.0, '#4f5a63', -77.0, y, -37.6), B(1.24, 0.06, 1.04, '#5c6873', -77.0, y + 0.36, -37.6));
    for (const dx of [-0.45, 0.45]) bati.push(B(0.14, 0.06, 1.0, '#4f5a63', -77.0 + dx, 0.03, -37.6));
    col.boite(-77.6, -38.1, -76.4, -37.1);
    contact.jupe(-77.6, -38.1, -76.4, -37.1, 0.8, 0.35);
  });
  // (le vieux pressoir à cage, qui était ici, est près de l'arbre de la cour : le chemin du hangar passe là)
  // un demi-fût planté d'un laurier, à côté de la porte du bureau
  bati.push(C(0.4, 0.36, 0.46, 12, FUT, -77.0, 0.23, -58.75), C(0.405, 0.405, 0.04, 12, CERCLE, -77.0, 0.36, -58.75), C(0.37, 0.37, 0.02, 12, '#6f5238', -77.0, 0.452, -58.75));
  bati.push(S(0.42, '#4d6b3c', -77.0, 0.92, -58.75, 1, 1.15, 1, 1), S(0.3, '#557544', -76.9, 1.3, -58.65, 1, 1, 1, 1));
  col.boiteC(-77.0, -58.75, 0.8, 0.8);
  // un bâton (manche d'outil) de a à b
  const manche = (a, b, r, c) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), g = C(r, r, l, 5, c), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3((b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l)); g.applyQuaternion(q); return deplacer(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); };
  // le balai et la raclette, appuyés au mur du chai près de l'enrouleur
  bati.push(manche([-76.75, 0.02, -48.75], [-76.08, 1.35, -48.68], 0.016, '#c9a55a'), B(0.06, 0.08, 0.36, '#3a3a3e', -76.78, 0.06, -48.75));
  bati.push(manche([-76.72, 0.02, -49.25], [-76.08, 1.3, -49.2], 0.016, '#c9a55a'), B(0.05, 0.1, 0.5, '#2b2b30', -76.75, 0.05, -49.25));
  // deux seaux près du poste de rinçage, l'un renversé
  rangeable('seaux', -81.15, -45.05, () => {
    bati.push(C(0.13, 0.11, 0.28, 10, '#2e86de', -81.05, 0.14, -44.85), C(0.105, 0.105, 0.012, 10, '#1d4f80', -81.05, 0.275, -44.85));
    bati.push(C(0.11, 0.13, 0.28, 10, '#e0b13a', -81.25, 0.14, -45.25));
  });
  // les tuyaux à vin, lovés au sol à côté de la porte, et la pompe à vin sur son chariot
  const pompe = (L, x, z) => {
    L.push(B(0.5, 0.06, 0.34, '#2b2b30', x, 0.24, z), B(0.42, 0.26, 0.28, '#b03a2e', x, 0.41, z), C(0.1, 0.1, 0.3, 10, '#b03a2e', x, 0.45, z, 'x'));
    for (const s2 of [-1, 1]) L.push(C(0.11, 0.11, 0.05, 10, '#1e1e22', x - 0.15, 0.11, z + s2 * 0.2, 'z'));
    L.push(manche([x + 0.2, 0.25, z], [x + 0.5, 0.85, z], 0.014, '#2b2b30'), C(0.05, 0.05, 0.12, 8, '#9aa1a8', x - 0.27, 0.45, z, 'x'));
    return L;
  };
  // (roulée jusqu'au chai, les tuyaux lovés dessus)
  PARVIS4.geos.pompe = () => {
    const L = pompe([], 0, 0);
    for (const [z, y] of [[0.03, 0.56], [-0.03, 0.63]]) L.push(deplacer(teinter(new THREE.TorusGeometry(0.3, 0.038, 5, 14).rotateX(Math.PI / 2), '#a3322b'), -0.04, y, z));
    return L;
  };
  rangeable('pompe', -78.6, -48.4, () => {
    for (const [x, z, y] of [[-79.25, -48.55, 0.04], [-79.2, -48.6, 0.12]]) {
      const t = teinter(new THREE.TorusGeometry(0.42, 0.042, 5, 16).rotateX(Math.PI / 2), '#a3322b'); bati.push(deplacer(t, x, y, z));
    }
    bati.push(manche([-79.6, 0.05, -48.35], [-80.3, 0.04, -47.9], 0.04, '#a3322b'));
    pompe(bati, -78.05, -48.35);
    col.boite(-79.7, -49.05, -77.5, -48.05);
  });
  // une brouette, à côté des barriques qui s'égouttent : la caisse, la roue, les brancards et les pieds (le long de z, la
  // roue vers +z)
  PARVIS4.geos.brouette = () => {
    const L = [B(0.58, 0.05, 0.7, '#2f6b3a', 0, 0.42, 0), B(0.04, 0.24, 0.72, '#2f6b3a', -0.31, 0.56, 0), B(0.04, 0.24, 0.72, '#2f6b3a', 0.31, 0.56, 0), B(0.62, 0.24, 0.04, '#2f6b3a', 0, 0.56, -0.37), B(0.62, 0.2, 0.04, '#2f6b3a', 0, 0.53, 0.37)];
    L.push(C(0.19, 0.19, 0.08, 10, '#1e1e22', 0, 0.19, 0.62, 'x'), C(0.09, 0.09, 0.085, 8, '#c0392b', 0, 0.19, 0.62, 'x'));
    for (const s2 of [-1, 1]) L.push(manche([s2 * 0.2, 0.19, 0.62], [s2 * 0.27, 0.62, -0.9], 0.02, '#c0392b'), B(0.03, 0.4, 0.03, '#c0392b', s2 * 0.22, 0.2, -0.25));
    return L;
  };
  rangeable('brouette', -81.35, -40.6, () => {
    bati.push(...PARVIS4.geos.brouette().map(g => deplacer(g, -81.35, 0, -40.6)));
    col.boite(-81.7, -41.55, -81.0, -39.78);
  });
  // le transpalette, garé devant les palox
  rangeable('transpalette', -78.78, -38.6, () => {
    bati.push(B(0.16, 0.05, 1.15, '#e0b12a', -79.0, 0.04, -38.75), B(0.16, 0.05, 1.15, '#e0b12a', -78.55, 0.04, -38.75), B(0.62, 0.36, 0.14, '#e0b12a', -78.78, 0.2, -38.12));
    bati.push(manche([-78.78, 0.35, -38.05], [-78.78, 1.15, -37.82], 0.02, '#2b2b30'), B(0.24, 0.04, 0.04, '#2b2b30', -78.78, 1.15, -37.82));
    col.boite(-79.1, -39.35, -78.45, -38.0);
  });
  // la couverture et la gamelle du chien (le chien : parvis.js)
  bati.push(B(1.05, 0.03, 0.66, '#7a3f35', -77.25, 0.03, -63.4), B(0.08, 0.031, 0.64, '#c9a55a', -77.7, 0.031, -63.4), B(0.08, 0.031, 0.64, '#c9a55a', -76.8, 0.031, -63.4));
  bati.push(C(0.12, 0.09, 0.07, 10, '#a3aab2', -77.95, 0.035, -62.75), C(0.1, 0.1, 0.006, 10, '#4f93b8', -77.95, 0.072, -62.75));
  bati.push(B(1.25, 0.14, 1.05, '#9a7b55', -78.4, 0.07, -57.5));
  for (let i = 0; i < 12; i++) bati.push(B(0.4, 0.28, 0.32, '#b98a55', -78.8 + (i % 3) * 0.41, 0.28 + Math.floor(i / 6) * 0.29, -57.75 + (Math.floor(i / 3) % 2) * 0.34));
  col.boiteC(-78.4, -57.5, 1.3, 1.1);
  contact.jupe(-79.0, -58.0, -77.8, -57.0, 0.5, 0.3);
  // muret et portail
  bati.push(B(21.6, 1.1, 0.5, '#d9cdb2', -104.2, 0.55, -33.5), B(24.6, 1.1, 0.5, '#d9cdb2', -74.4, 0.55, -33.5));
  col.boite(-115, -33.75, -93.4, -33.25).h = 1.1; col.boite(-86.6, -33.75, -62, -33.25).h = 1.1; // (h : on l'enjambe, saut.js)
  contact.jupe(-115, -33.75, -93.4, -33.25, 0.8, 0.3); contact.jupe(-86.6, -33.75, -62, -33.25, 0.8, 0.3);
  for (const x of [-93, -87]) { bati.push(B(0.8, 2.6, 0.8, TUF, x, 1.3, -33.5), B(1, 0.2, 1, '#cbbf9f', x, 2.7, -33.5)); col.boiteC(x, -33.5, 0.8, 0.8); }
  // le portail : ses deux piliers de tuffeau, et au-dessus (Teddy, 25/11/2026 : « un truc en fer forgé, plus haut ; quand on
  // passe dessous ou qu'on le voit de derrière ») une arche de fer forgé : montants doubles et leurs pointes, deux arcs
  // reliés de barreaux, volutes, une grappe au sommet, le nom du domaine découpé dans le fer (lisible des deux côtés), deux
  // lanternes sur les piliers. Le plus bas à 5 m : l'enjambeur (4,4 m) passe dessous.
  {
    const FER = '#25262a', Z = -33.5;
    const fer = (x0, y0, x1, y1, e = 0.05) => { const l = Math.hypot(x1 - x0, y1 - y0), g = new THREE.BoxGeometry(l, e, e); g.rotateZ(Math.atan2(y1 - y0, x1 - x0)); g.translate((x0 + x1) / 2, (y0 + y1) / 2, Z); return teinter(g, FER); };
    const anneau = (x, y, r, arc = Math.PI * 2, rot = 0, e = 0.02) => { const g = new THREE.TorusGeometry(r, e, 4, 14, arc); g.rotateZ(rot); g.translate(x, y, Z); return teinter(g, FER); };
    const L = [];
    for (const s of [-1, 1]) {
      const x = -90 + s * 3.0;
      for (const dx of [-0.17, 0.17]) { L.push(fer(x + dx, 2.8, x + dx, 5.6, 0.055), teinter(C(0, 0.05, 0.18, 4, FER, x + dx, 5.69, Z), FER)); }
      for (const y of [3.3, 4.1, 4.85]) L.push(fer(x - 0.17, y, x + 0.17, y, 0.04));
      L.push(anneau(x, 3.7, 0.13), anneau(x, 4.47, 0.13));
      // la volute, au pied de l'arche, côté intérieur ; la lanterne sur le pilier
      L.push(anneau(x - s * 0.55, 5.32, 0.2, Math.PI * 1.5, s > 0 ? Math.PI : -Math.PI / 2), anneau(x - s * 0.55, 5.32, 0.09, Math.PI * 1.5, s > 0 ? Math.PI : -Math.PI / 2));
      L.push(B(0.26, 0.05, 0.26, FER, x, 2.83, Z), B(0.18, 0.28, 0.18, '#ffe1a0', x, 3.0, Z), C(0, 0.17, 0.14, 4, FER, x, 3.21, Z, 'y', Math.PI / 4));
    }
    // deux barres droites, les deux arcs (une demi-ellipse chacun), les barreaux entre eux
    L.push(fer(-93.2, 5.0, -86.8, 5.0, 0.06), fer(-93.2, 5.14, -86.8, 5.14, 0.04));
    const arc = (a, b, y0, k) => { const P = []; for (let i = 0; i <= 18; i++) { const t = Math.PI * (1 - i / 18); P.push([-90 + a * Math.cos(t), y0 + b * Math.sin(t)]); } return P; };
    const ext = arc(3.2, 1.35, 5.45), int = arc(2.95, 0.72, 5.36);
    for (let i = 1; i < ext.length; i++) { L.push(fer(ext[i - 1][0], ext[i - 1][1], ext[i][0], ext[i][1], 0.06), fer(int[i - 1][0], int[i - 1][1], int[i][0], int[i][1], 0.045)); }
    for (let i = 2; i < ext.length - 1; i += 2) if (i !== 8 && i !== 10) L.push(fer(int[i][0], int[i][1], ext[i][0], ext[i][1], 0.035));
    // la grappe au sommet, sa feuille, sa vrille
    for (const [dx, dy] of [[0, 0], [-0.1, 0.02], [0.1, 0.02], [-0.05, -0.09], [0.05, -0.09], [0, -0.18], [-0.15, 0.1], [0.15, 0.1], [0, 0.11]]) L.push(teinter(S(0.058, FER, -90 + dx, 6.46 + dy, Z), FER));
    L.push(teinter(S(0.2, FER, -89.78, 6.66, Z, 1.1, 0.7, 0.2), FER), anneau(-90.25, 6.68, 0.1, Math.PI * 1.4, 0.3, 0.012));
    bati.push(...L);
    // le nom du domaine, découpé dans le fer : deux plaques de l'atlas, l'une vers la route, l'autre vers la cour
    const lettres = (c, W, H) => {
      c.clearRect(0, 0, W, H); c.fillStyle = FER; c.textAlign = 'center'; c.textBaseline = 'middle';
      // (le nom du joueur, outils.js : un nom long se resserre pour tenir entre les montants)
      const t = domaine('maj'); let px = Math.round(H * 0.8);
      c.font = `bold ${px}px Georgia, 'Times New Roman', serif`;
      const l = c.measureText(t).width;
      if (l > W * 0.97) { px = Math.floor(px * W * 0.97 / l); c.font = `bold ${px}px Georgia, 'Times New Roman', serif`; }
      c.fillText(t, W / 2, H * 0.54);
    };
    lettres.domaine = true; // (repeinte quand le nom change : Atlas.repeindre)
    atlas.poser(768, 70, lettres, 4.6, 0.42, -90, 5.56, Z + 0.02, 0);
    atlas.poser(768, 70, lettres, 4.6, 0.42, -90, 5.56, Z - 0.02, Math.PI);
    // La banderole des portes ouvertes (mission 4 ; Teddy, 28/11/2026), sous l'arche, entre ses montants, lisible des deux
    // côtés (le bas à 4,47 m : l'enjambeur passe) ; sans date (le jour J peut glisser). Deux plaques de l'atlas, cachées
    // tant que la fête n'est pas installée (fete.js : leurs sommets) ; ses cordelettes sont dans le décor de la fête.
    const banderole = (c, W, H) => {
      c.fillStyle = '#7d2333'; c.fillRect(0, 0, W, H);
      c.strokeStyle = '#f1e2c4'; c.lineWidth = 4; c.strokeRect(7, 7, W - 14, H - 14);
      c.fillStyle = '#f1e2c4'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = `bold ${Math.round(H * 0.5)}px Georgia, 'Times New Roman', serif`; c.fillText('PORTES OUVERTES', W / 2, H * 0.42);
      c.font = `italic ${Math.round(H * 0.22)}px Georgia, 'Times New Roman', serif`; c.fillText('de Noël · dégustation au domaine', W / 2, H * 0.79);
      for (const x of [26, W - 26]) { c.beginPath(); c.arc(x, H / 2, 7, 0, Math.PI * 2); c.fill(); } // (les œillets)
    };
    for (const [dz, r] of [[0.03, 0], [-0.03, Math.PI]]) { const k = atlas.poser(512, 56, banderole, 5.3, 0.52, -90, 4.72, Z + dz, r); (k.copies.length ? k.copies[k.copies.length - 1].g : k.g).userData.plage = PARVIS4.banderole; }
  }
  /* -- Le hangar ouvert (Teddy, 25/11/2026 : « un gros garage ouvert pour ranger le tracteur, l'enjambeur, un transpalette
     et d'autres machines, derrière le chai, un peu caché mais accessible ») : au nord-est de la cour, derrière le bout du
     chai (x de -76,5 à -60, z de -94 à -80), ouvert au sud ; trois travées de 5,5 m (le tracteur, l'enjambeur, le
     transpalette et l'atelier) sous un toit de bac acier à deux pans (5 m à l'égout : l'enjambeur passe) ; soubassement de
     parpaings et bardage de planches, poteaux d'acier en façade, dalle de béton, néons ; au fond de la troisième travée,
     l'établi, le panneau d'outils, les étagères (bidons, huile), des pneus, un broyeur ; dehors, la cuve à gazole et sa
     pompe. On y va par la cour, entre l'aire de remplissage et le bout du chai (lieux.reseau ; le vieux pressoir, qui était
     là, est passé près de l'arbre). */
  {
    const x0 = -76.5, x1 = -60, z0 = -94, z1 = -80, H = 5.0, BLOC = '#b5b0a6', BARD = '#6e5a44', ACIER = '#5d6b78', xm = (x0 + x1) / 2, zm = (z0 + z1) / 2;
    const L = [];
    L.push(B(x1 - x0 - 0.006, 0.1, z1 - z0 - 0.006, '#a3a29c', xm, 0.0, zm)); // (3 mm en retrait : ses bords dans les murs, pas à fleur)
    const mur = (w, d, x, z) => L.push(B(w, 1.2, d, BLOC, x, 0.6, z), B(w, H - 1.2, d, BARD, x, 1.2 + (H - 1.2) / 2, z));
    mur(x1 - x0, 0.25, xm, z0 + 0.125); mur(0.25, z1 - z0, x0 + 0.125, zm); mur(0.25, z1 - z0, x1 - 0.125, zm);
    // les couvre-joints du bardage, dedans et dehors
    for (let x = x0 + 0.55; x < x1 - 0.3; x += 0.55) L.push(B(0.06, H - 1.25, 0.03, '#5e4a36', x, 1.2 + (H - 1.2) / 2, z0 - 0.015), B(0.06, H - 1.25, 0.03, '#5e4a36', x, 1.2 + (H - 1.2) / 2, z0 + 0.265));
    for (let z = z0 + 0.55; z < z1 - 0.3; z += 0.55) for (const x of [x0 - 0.015, x1 + 0.015]) L.push(B(0.03, H - 1.25, 0.06, '#5e4a36', x, 1.2 + (H - 1.2) / 2, z));
    // les poteaux d'acier, la sablière de façade ; le toit à deux pans (les pignons en bardage) ; trois néons
    for (const x of [x0 + 0.13, -71, -65.5, x1 - 0.13]) L.push(B(0.22, H, 0.22, ACIER, x, H / 2, z1 - 0.13));
    for (const x of [-71, -65.5]) L.push(B(0.2, H, 0.2, ACIER, x, H / 2, z0 + 0.35));
    L.push(B(x1 - x0 - 0.006, 0.32, 0.22, ACIER, xm, H - 0.16, z1 - 0.13), B(x1 - x0 - 0.006, 0.32, 0.2, ACIER, xm, H - 0.16, z0 + 0.35));
    L.push(...toit(x1 - x0, z1 - z0, 1.4, '#8d9196', xm, H, zm, false, { mur: BARD, dessous: '#9aa0a6', faitiere: '#7d8288', egout: 0.6 }));
    for (const x of [-73.75, -68.25, -62.75]) L.push(B(0.12, 0.06, 1.5, '#eef0f2', x, H + 0.35, zm), B(0.03, 0.4, 0.03, '#2b2b30', x, H + 0.55, zm));
    // l'établi au fond de la troisième travée, son étau ; le panneau d'outils ; les étagères de bidons ; des pneus ; le broyeur
    L.push(B(2.8, 0.08, 0.75, '#9a7b55', -62.6, 0.9, z0 + 0.65), B(2.7, 0.04, 0.6, '#7d6b55', -62.6, 0.3, z0 + 0.65));
    for (const x of [-63.9, -61.3]) for (const dz of [0.35, 0.95]) L.push(B(0.07, 0.9, 0.07, '#5e4a36', x, 0.45, z0 + dz));
    L.push(B(0.2, 0.14, 0.16, '#3b5f8e', -61.6, 1.01, z0 + 0.5), B(0.04, 0.04, 0.3, '#9aa0a6', -61.6, 1.02, z0 + 0.62));
    L.push(B(2.4, 1.1, 0.04, '#c9b48a', -62.6, 1.75, z0 + 0.28));
    for (const [x, y, w, h, c] of [[-63.5, 1.95, 0.05, 0.42, '#2b2b30'], [-63.2, 1.85, 0.32, 0.05, '#c0392b'], [-62.9, 1.95, 0.04, 0.5, '#2b2b30'], [-62.5, 1.9, 0.08, 0.3, '#e0b12a'], [-62.1, 1.95, 0.05, 0.45, '#2b2b30'], [-61.8, 1.7, 0.3, 0.05, '#2b2b30'], [-61.5, 2.0, 0.06, 0.25, '#c0392b']]) L.push(B(w, h, 0.03, c, x, y, z0 + 0.31));
    for (let k = 0; k < 4; k++) L.push(B(0.42, 0.03, 2.2, '#8d9196', x1 - 0.48, 0.35 + k * 0.5, -88.0));
    for (const x of [x1 - 0.68, x1 - 0.28]) for (const z of [-89.05, -86.95]) L.push(B(0.04, 1.85, 0.04, '#8d9196', x, 0.93, z));
    for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) L.push(B(0.3, 0.38, 0.2, ['#c0392b', '#2f6b3a', '#e0b12a', '#2b2b30'][(i + k) % 4], x1 - 0.48, 0.56 + k * 0.5, -88.8 + i * 0.5));
    for (let k = 0; k < 4; k++) L.push(C(0.42, 0.42, 0.26, 12, '#1e1e22', -61.2, 0.14 + k * 0.27, -91.6), C(0.24, 0.24, 0.27, 10, '#55585e', -61.2, 0.14 + k * 0.27, -91.6));
    L.push(B(1.9, 0.45, 1.2, '#c0392b', -63.4, 0.5, -89.6), B(1.95, 0.08, 1.25, '#9a2f22', -63.4, 0.76, -89.6), B(0.3, 0.35, 0.3, '#3a3a3e', -63.4, 0.95, -89.6), C(0.2, 0.2, 1.95, 10, '#2b2b30', -63.4, 0.22, -90.15, 'x'));
    for (const dx of [-0.35, 0.35]) L.push(B(0.06, 0.6, 0.06, '#3a3a3e', -63.4 + dx, 1.1, -89.05));
    // des taches d'huile sous les deux premières travées, un bidon, un balai
    for (const [x, z, r] of [[-73.75, -86.9, 0.6], [-74.2, -88.6, 0.35], [-68.25, -86.4, 0.5]]) L.push(C(r, r, 0.004, 12, '#4f4c47', x, 0.052, z));
    L.push(B(0.2, 0.32, 0.14, '#c0392b', -71.6, 0.21, -93.3), C(0.012, 0.012, 1.3, 4, '#9a7b55', -76.0, 0.75, -92.8, 'y'), B(0.35, 0.08, 0.06, '#5e4a36', -76.0, 0.1, -92.8));
    // dehors, à l'ouest : la cuve à gazole sur son bac de rétention, sa pompe et son pistolet
    L.push(B(1.4, 0.3, 2.4, '#8d9196', -78.3, 0.15, -86.5), C(0.62, 0.62, 2.0, 14, '#2f6b3a', -78.3, 0.95, -86.5, 'z'), B(0.25, 0.5, 0.2, '#c0392b', -78.3, 1.75, -85.5), C(0.03, 0.03, 0.9, 5, '#1e1e22', -77.9, 1.1, -85.4));
    // derrière elle, contre le pignon, des palox vides empilés en trois colonnes (2, 4 et 6) : le chemin du chat jusqu'au toit
    // (chat.js : PALOX, Teddy, 12/12/2026 : « peut aussi se balader sur les toits de temps en temps ») ; pas plus à l'ouest
    // que la cuve (le chemin des vignes passe là)
    for (const [z, n] of [[-91.0, 2], [-92.05, 4], [-93.1, 6]]) {
      for (let i = 0; i < n; i++) { const y = 0.38 + 0.76 * i; L.push(B(1.2, 0.72, 1.0, i % 3 === 1 ? '#56616a' : '#4f5a63', -77.2, y, z), B(1.24, 0.06, 1.04, '#5c6873', -77.2, y + 0.36, z)); }
      for (const dx of [-0.45, 0.45]) L.push(B(0.14, 0.06, 1.0, '#4f5a63', -77.2 + dx, 0.03, z));
    }
    contact.jupe(-77.82, -93.62, -76.58, -90.48, 0.9, 0.35);
    dallesDe(L); // (la dalle de béton du hangar)
    bati.push(...L);
    contact.jupe(x0 - 0.05, z0 - 0.05, x1 + 0.05, z0 + 0.25, 1.4, 0.4);
    plan.push({ t: 'b', x0, z0, x1, z1 });
    plusTard.push(() => {
      for (const [a, b, c, d] of [[x0, z0, x1, z0 + 0.25], [x0, z0, x0 + 0.25, z1], [x1 - 0.25, z0, x1, z1]]) col.boite(a, b, c, d).haut = true;
      for (const x of [x0 + 0.13, -71, -65.5, x1 - 0.13]) col.boiteC(x, z1 - 0.13, 0.26, 0.26);
      for (const [a, b, c, d] of [[-64.0, z0, -61.2, z0 + 1.05], [x1 - 0.72, -89.2, x1, -86.8], [-61.65, -92.05, -60.75, -91.15], [-64.4, -90.4, -62.4, -89.0], [-79.0, -87.7, -77.6, -85.3], [-77.82, -93.62, -76.58, -90.48]]) col.boite(a, b, c, d);
    });
  }
  /* -- L'arbre centenaire, au milieu de la cour (Teddy, 25/11/2026 : « un arbre centenaire au milieu, avec un peu d'herbe
     autour ») : un vieux chêne, tronc épais, empattement, cinq maîtresses branches et un grand houppier ; un rond d'herbe
     bordé de tuffeau, un banc circulaire autour du tronc, des feuilles tombées ; le vieux pressoir à cage à côté. */
  {
    const X = -99.5, Z = -46.5, ECORCE = '#5a4636';
    const L = [];
    L.push(teinter(C(0.62, 0.95, 4.4, 10, ECORCE, X, 2.2, Z), ECORCE, T.ecorce), teinter(C(0.95, 1.35, 0.55, 10, ECORCE, X, 0.27, Z), ECORCE, T.ecorce));
    // les cinq maîtresses branches, puis la ramure nue de décembre (arbres.js : un niveau de rameaux de plus que les autres,
    // il est vu de tout près), quelques feuilles sèches encore accrochées, et l'enveloppe de ses brindilles
    planter('chene', X, 0, Z, 14, { R: 7, plus: true, feu: 0.45, charp: [[3.6, 3.3, 0.8, 0.5], [-3.2, 3.6, -1.4, 0.52], [0.9, 4.0, 3.5, 0.48], [-1.1, 3.8, -3.6, 0.5], [0.3, 5.4, 0.2, 0.54]].map(([dx, dy, dz, r]) => [X, 4.0, Z, X + dx * 1.2, 4.2 + dy * 1.12, Z + dz * 1.2, r]) });
    // le rond d'herbe, sa bordure de tuffeau, le banc circulaire, des feuilles tombées
    L.push(teinter(C(4.3, 4.3, 0.07, 28, '#8a9a4c', X, 0.035, Z), '#8a9a4c', T.herbe));
    for (let i = 0; i < 24; i++) { const a = (i + 0.5) / 24 * Math.PI * 2; L.push(B(0.2, 0.22, 1.14, '#ebe0c6', X + Math.cos(a) * 4.42, 0.11, Z + Math.sin(a) * 4.42, -a)); }
    for (let i = 0; i < 8; i++) {
      const a = (i + 0.5) / 8 * Math.PI * 2, r = 1.55;
      L.push(B(0.42, 0.05, 1.2, '#9a7b55', X + Math.cos(a) * r, 0.46, Z + Math.sin(a) * r, -a), B(0.06, 0.44, 0.06, '#5e4a36', X + Math.cos(a) * (r + 0.12), 0.22, Z + Math.sin(a) * (r + 0.12)));
    }
    for (let i = 0; i < 40; i++) { const a = i * 2.39996, r = 1.6 + (i * 0.37) % 2.5; L.push(B(0.18, 0.006, 0.12, ['#7d522d', '#6a4427', '#8d6638', '#5c3d23'][i % 4], X + Math.cos(a) * r, 0.075, Z + Math.sin(a) * r, a)); } // (les feuilles mortes de décembre, brunies)
    bati.push(...L);
    contact.tache(X, Z, 7, 7, 0.32);
    plan.push({ t: 'a', x: X, z: Z, r: 6.5 });
    col.boiteC(X, Z, 6.1, 6.1).haut = false; // le rond (les cailloux de la cour ne s'y sèment pas)
    // le vieux pressoir à cage (il était près du bureau du chai) : la maie de pierre et son bec, la cage de douelles
    // cerclée de fer, le mouton, la vis et sa barre
    {
      const x = -104.8, z = -53.0, CER = '#3a3a3e';
      bati.push(B(1.7, 0.45, 1.7, '#cfc3a8', x, 0.225, z), B(1.5, 0.04, 1.5, '#a99a82', x, 0.44, z), B(0.3, 0.12, 0.34, '#cfc3a8', x + 0.98, 0.33, z));
      bati.push(C(0.58, 0.58, 0.85, 16, '#6b4a30', x, 0.88, z));
      for (const y of [0.6, 0.9, 1.2]) bati.push(C(0.6, 0.6, 0.05, 16, CER, x, y, z));
      bati.push(B(1.2, 0.18, 0.28, '#5b3a2a', x, 1.42, z), B(0.28, 0.18, 1.2, '#5b3a2a', x, 1.6, z));
      bati.push(C(0.06, 0.06, 1.3, 8, '#2b2b30', x, 2.2, z), C(0.13, 0.13, 0.2, 8, '#2b2b30', x, 1.85, z), B(1.7, 0.07, 0.07, '#5b3a2a', x, 1.88, z, 0.6));
      col.boiteC(x, z, 1.7, 1.7);
      contact.jupe(x - 0.85, z - 0.85, x + 0.85, z + 0.85, 0.5, 0.3);
    }
  }
  /* -- Le parking des visiteurs, à l'ouest de la cour, sous le vieux cèdre : trois places entre des rondins (on s'y gare le
     nez vers l'ouest ; hors de la sortie du van et du passage de la maison), le panneau */
  {
    for (const z of [-48.1, -50.7, -53.3, -55.9]) bati.push(teinter(C(0.11, 0.11, 4.6, 7, '#6b4a30', -112.5, 0.11, z, 'x'), '#6b4a30', T.bois));
    panneau((c, W, H) => {
      c.fillStyle = '#efe4cb'; c.fillRect(0, 0, W, H); c.strokeStyle = '#5a3f2b'; c.lineWidth = 7; c.strokeRect(5, 5, W - 10, H - 10);
      c.fillStyle = '#2c4f8a'; c.beginPath(); c.roundRect(W * 0.08, H * 0.18, H * 0.64, H * 0.64, 10); c.fill();
      c.fillStyle = '#ffffff'; c.font = `bold ${Math.round(H * 0.5)}px Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('P', W * 0.08 + H * 0.32, H * 0.52);
      c.fillStyle = '#5a3f2b'; c.font = `bold ${Math.round(H * 0.28)}px Georgia, serif`; c.textAlign = 'left'; c.fillText('Visiteurs', W * 0.08 + H * 0.78, H * 0.52);
    }, 1.3, 0.5, -110.4, 1.3, -46.7, Math.PI / 2, true, true); // (le domaine : pas renversable)
  }
  /* -- l'aire de remplissage (mission 2 ; Teddy, 24/11/2026 : « une espèce de fosse pour le tracteur, avec des détails ») :
     un bac de béton entre deux murets de rétention, où le tracteur entre par le sud et ressort au nord vers les vignes
     (le muret ouest s'ouvre pour aller à la cuve d'eau) ; joints de dilatation, caniveau central à grille qui mène à la
     fosse de récupération, regard du débourbeur ; la cuve d'eau de 1 000 L dans sa cage, son tuyau jusqu'à la potence,
     le compteur d'eau, la vanne, la potence au-dessus de la cuve du pulvérisateur ; la réserve d'eau claire pour se
     laver les mains ; l'armoire fermée des produits, le bac de rétention et ses bidons, l'extincteur ; des bornes
     jaunes. Lieux : lieux.aire (le tracteur s'arrête au milieu, tourné vers le nord), aire.cuve. */
  {
    const BET = '#aaa69d', MUR = '#bab5ab', JAUNE = '#e0b12a', NOIR2 = '#1e1e22', GRIS = '#6a6d74';
    // les murets : à l'est d'un tenant, à l'ouest en deux, ouverts devant la cuve d'eau ; leurs bouts peints en jaune et noir
    const muret = (x, z0, z1, h) => {
      const z = (z0 + z1) / 2, l = z1 - z0;
      bati.push(B(0.24, h, l, MUR, x, h / 2, z), B(0.3, 0.03, l + 0.04, '#cdc8bd', x, h + 0.015, z));
      for (const zb of [z0 + 0.1, z1 - 0.1]) for (let k = 0; k < 2; k++) bati.push(B(0.25, h / 2, 0.204, k ? NOIR2 : JAUNE, x, h / 4 + k * h / 2 + 0.002, zb));
      col.boite(x - 0.12, z0, x + 0.12, z1).h = h + 0.03; // (on l'enjambe : saut.js)
    };
    muret(-82.88, -71.25, -62.75, 0.3); muret(-89.12, -71.25, -68.4, 0.3); muret(-89.12, -66.6, -62.75, 0.3);
    // joints de dilatation, les deux rebords en pente à l'entrée et à la sortie
    for (const z of [-69.1, -66.9, -64.7]) bati.push(B(5.76, 0.006, 0.03, '#7d796f', -86, 0.047, z));
    for (const z of [-62.55, -71.45]) bati.push(B(6, 0.05, 0.42, BET, -86, 0.02, z));
    // le caniveau central à grille, la fosse de récupération au nord, le regard du débourbeur
    bati.push(B(0.34, 0.012, 7.3, NOIR2, -86, 0.05, -66.85), B(0.42, 0.014, 7.38, GRIS, -86, 0.048, -66.85));
    for (let z = -70.35; z < -63.3; z += 0.36) bati.push(B(0.3, 0.016, 0.04, '#8d9298', -86, 0.054, z));
    bati.push(B(1.1, 0.014, 1.1, GRIS, -86, 0.049, -70.85), B(0.96, 0.012, 0.96, NOIR2, -86, 0.051, -70.85));
    for (let k = -4; k <= 4; k++) bati.push(B(0.03, 0.016, 0.92, '#8d9298', -86 + k * 0.105, 0.056, -70.85));
    bati.push(C(0.42, 0.42, 0.05, 14, '#5d6066', -90.6, 0.03, -71.9), C(0.36, 0.36, 0.055, 14, '#3a3a3e', -90.6, 0.035, -71.9));
    // la cuve d'eau de 1 000 L dans sa cage, sur son socle ; son tuyau, le compteur d'eau, la vanne, la potence
    {
      const x = -90.2, z = -67.5;
      bati.push(B(1.3, 0.5, 1.3, '#8f8a80', x, 0.25, z), B(1.15, 1.05, 1.15, '#eef0ec', x, 1.03, z), C(0.16, 0.16, 0.1, 10, '#2f6db0', x, 1.6, z));
      for (const [dx, dz] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) bati.push(B(0.05, 1.15, 0.05, '#9aa1a8', x + dx, 1.08, z + dz));
      for (const y of [0.6, 1.08, 1.56]) bati.push(B(1.24, 0.04, 1.24, '#9aa1a8', x, y, z));
      bati.push(C(0.07, 0.07, 0.16, 8, NOIR2, x + 0.5, 0.62, z + 0.45, 'x'));
      col.boiteC(x, z, 1.4, 1.4);
      contact.jupe(x - 0.65, z - 0.65, x + 0.65, z + 0.65, 0.6, 0.35);
    }
    // la potence : assez haute pour que la cabine de l'enjambeur passe dessous ; son tuyau tombe sur le couvercle de sa
    // cuve quand il s'arrête au milieu de l'aire, tourné vers le nord (enjambeur.js : pulve.remplissage)
    const ZP = -64.5;
    bati.push(manche([-89.7, 0.08, -67.0], [-89.65, 0.08, ZP], 0.035, '#2f6db0'), manche([-89.65, 0.08, ZP], [-89.65, 0.9, ZP], 0.035, '#2f6db0'));
    bati.push(B(0.16, 4.9, 0.16, '#5d6b78', -89.65, 2.45, ZP), B(3.8, 0.12, 0.12, '#5d6b78', -87.8, 4.6, ZP), manche([-89.65, 3.7, ZP], [-88.7, 4.6, ZP], 0.04, '#5d6b78'));
    bati.push(B(0.3, 0.3, 0.2, '#2f6db0', -89.5, 1.25, ZP), B(0.16, 0.16, 0.02, '#dfe6ea', -89.5, 1.28, ZP + 0.11), C(0.12, 0.12, 0.03, 10, '#c0392b', -89.45, 0.95, ZP + 0.14, 'z'));
    bati.push(manche([-86.1, 4.6, ZP], [-86.05, 3.82, ZP + 0.05], 0.045, NOIR2), C(0.06, 0.05, 0.16, 8, GRIS, -86.05, 3.75, ZP + 0.05));
    col.boiteC(-89.65, ZP, 0.35, 0.35);
    // la réserve d'eau claire pour se laver les mains, son robinet
    bati.push(B(0.42, 0.5, 0.32, '#eef0ec', -90.4, 1.0, -64.6), B(0.08, 0.75, 0.08, GRIS, -90.4, 0.38, -64.6), C(0.02, 0.02, 0.12, 6, '#9aa1a8', -90.4, 0.72, -64.42, 'z'));
    col.boiteC(-90.4, -64.6, 0.45, 0.35);
    // des bornes jaunes devant la cuve et la potence
    for (const z of [-69.6, -65.4]) { bati.push(C(0.08, 0.08, 0.9, 8, JAUNE, -89.55, 0.45, z), C(0.085, 0.085, 0.08, 8, NOIR2, -89.55, 0.7, z)); col.boiteC(-89.55, z, 0.2, 0.2); }
    // l'armoire fermée des produits et son pictogramme, le bac de rétention et ses bidons, l'extincteur
    bati.push(B(1.3, 1.9, 0.6, '#55705a', -83.4, 0.95, -71.4), B(1.32, 0.06, 0.62, '#3e5244', -83.4, 1.92, -71.4), B(0.3, 0.3, 0.02, '#e8b923', -83.4, 1.3, -71.09), B(0.2, 0.2, 0.025, NOIR2, -83.4, 1.3, -71.085));
    bati.push(B(0.03, 0.22, 0.02, '#9aa1a8', -83.15, 1.0, -71.09), B(1.0, 0.22, 0.72, '#2f6b3a', -82.05, 0.11, -71.35));
    for (const [dx, c] of [[-0.3, '#f1f1ee'], [0, '#f1f1ee'], [0.3, '#2f6db0']]) bati.push(B(0.24, 0.34, 0.16, c, -82.05 + dx, 0.39, -71.35), C(0.03, 0.03, 0.04, 6, dx > 0 ? '#f1f1ee' : '#2f6db0', -82.05 + dx + 0.06, 0.58, -71.35));
    bati.push(C(0.07, 0.07, 0.42, 8, '#c0392b', -84.25, 1.0, -71.12), B(0.06, 0.04, 0.05, NOIR2, -84.25, 1.24, -71.08));
    col.boiteC(-83.4, -71.4, 1.4, 0.7); col.boiteC(-82.05, -71.35, 1.05, 0.75);
    contact.jupe(-84.05, -71.7, -82.75, -71.1, 0.6, 0.35);
    // (plus de panneau à l'entrée : Teddy, 25/11/2026, « c'est moche »)
  }

  yield 'restaurateurs'; // (le chargement : main.js rend la main au navigateur, la barre avance)
  /* ------------------------------------------------------------ les restaurateurs à découvrir (restaurateurs.js)
     Teddy, 26/11/2026 : « des missions un peu cachées, mais purement commerciales : si on visite un resto, chaque
     tenancier peut demander une dégustation [...] Tu peux en mettre pas mal, même vers le château. » Quatre maisons du
     bourg reçoivent une devanture (elles tirent quand même au sort les fenêtres qu'elle remplace : tirage, le bourg ne
     bouge pas) : la Brasserie des Mariniers (rangée nord, x = 46), la Pizzeria Bella Vigna (rangée sud, x = 114), Chez
     Paulette, le bistrot de la place (x = 108, face à la fontaine), La Table de Clémence (rue de la place, x = 86,
     z = -24) ; le Relais de la Croisée, un relais routier sur la départementale, face à l'embranchement de la route du
     château (relaisCroisee). Leur enseigne, leur terrasse (tables, chaises, paravents, jardinières, l'ardoise du menu), la
     place de leur tenancier (lieux.restaurateurs : devant sa porte, tourné vers la rue). Positions dans le repère de la
     maison (facade : lx le long de la façade, av devant). Leurs collisions sont posées après les herbes. Les trois
     restaurants du château ont leur tenancier aussi (restaurateurs.js, d'après lieux.chateau.restos). */
  const RESTO_LIEUX = {};
  // là où un platelage, une allée, le parking du relais couvrent l'herbe : les herbes hautes y sont tirées au sort comme
  // avant, puis réduites à rien (le tirage ne bouge pas)
  const SANS_HERBE = [];
  const sansHerbe = (x, z, rot, w, d) => { const t = Math.abs(Math.sin(rot)) > 0.5, ex = (t ? d : w) / 2 + 0.3, ez = (t ? w : d) / 2 + 0.3; SANS_HERBE.push([x - ex, z - ez, x + ex, z + ez]); };
  // (arret : la balise où l'on vient le livrer en van, sur le réseau des routes, comme lieux.arrets : la conduite assistée
  // s'arrête 4,2 m avant ; la brasserie et la pizzeria sur la départementale, hors du passage piéton de x = 101,5 (la
  // pizzeria juste avant lui, le van arrêté face au bas de la rue de la place : arrêté après lui, en repartant vers
  // l'ouest après son demi-tour, le van mordait le trottoir nord et renversait le panneau du passage piéton, une fois sur
  // deux, comme à l'arrêt de La Treille) ; Chez Paulette au bout d'une antenne de la place, vers le parking de l'église, à plus de 3 m de son enceinte ;
  // Clémence dans la rue de la place, le van arrêté avant le passage piéton de z = -27)
  const RESTOS_BOURG = {
    n46: { id: 'mariniers', nom: 'BRASSERIE DES MARINIERS', c: '#22313f', encre: '#e8c66a', banne: '#7a2233', genre: 'brasserie', chaise: '#b08a5a', graine: 461,
      tables: [[-3.3, 1.05], [-1.3, 1.05], [0.7, 1.05]], paravents: [-4.3], ardoise: [4.08, 0.5], menu: ['Plat du jour', 'Andouillette', 'Friture de Loire', 'Pichets'], tenancier: [1.88, 1.6], arret: [50.5, 9.4] },
    s114: { id: 'bellavigna', nom: 'PIZZERIA BELLA VIGNA', c: '#2f6b3a', encre: '#f3e7c9', banne: '#b8322a', genre: 'pizzeria', chaise: '#2d2d33', nappe: '#b8322a', graine: 1141,
      tables: [[-3.9, 1.05], [-1.9, 1.05], [0.1, 1.05]], plantes: [[1.95, 0.45, 'olivier']], buches: [-5.1, 0.45], ardoise: [2.45, 1.65], menu: ['Au feu de bois', 'Margherita', 'Quattro formaggi', 'Tiramisu'], tenancier: [4.9, 0.8], arret: [100.5, 9.79] },
    p108: { id: 'paulette', nom: 'CHEZ PAULETTE', c: '#a8452f', encre: '#f6e6c4', banne: '#a8452f', genre: 'bar', chaise: '#b08a5a', graine: 1087, platelage: 3.0,
      tables: [[-3.6, 1.15], [-1.6, 1.15], [0.4, 1.15], [-2.6, 2.45], [-0.6, 2.45], [1.4, 2.45]], jardinieres: true, ardoise: [-4.7, 3.35], menu: ['Café, croissant', 'Croque-monsieur', 'Œufs mayo', 'Ballon de blanc'], tenancier: [3.4, 1.7], arret: [106.7, -57.25] }, // (l'arrêt : à plus de 3 m de l'enceinte de l'église, essai eglise)
    'r86-24': { id: 'clemence', nom: 'LA TABLE DE CLÉMENCE', c: '#2b2b30', encre: '#e3c98a', genre: 'gastro', graine: 8624,
      plantes: [[1.52, 0.4, 'buis'], [3.72, 0.4, 'buis']], pupitre: [-2.8, 0.75], allee: 3.25, tenancier: [0.55, 1.05], arret: [95, -27.0] },
  };
  // la devanture d'une maison qui devient un restaurant (rien sans R)
  const devantureDe = R => (R ? { vitrine: R.c, boutique: R.genre, banne: R.banne, porteC: R.c, tirage: true } : {});
  // L'enseigne, la terrasse et la place du tenancier d'un restaurant (R : RESTOS_BOURG ou le relais) devant sa maison o ;
  // son propre tirage au sort (fleurs, bouteilles), aucune collision avant les herbes
  function amenager(R, o) {
    const P = (lx, av) => facade(o, lx, av), rot = o.rot || 0, Y = o.y || 0, rr = hasard(R.graine), w = o.w, boites = [];
    const tourne = (h, lx, lz) => [lx * Math.cos(h) + lz * Math.sin(h), -lx * Math.sin(h) + lz * Math.cos(h)];
    portes[R.id] = o.entree;
    enseigne(R.nom, P(-w * 0.14, 0.37), Y + 3.05, Math.min(5.8, w * 0.58), 0.54, R.c, R.encre);
    // un platelage de bois et ses lames (devant le bistrot de la place : sur l'herbe)
    if (R.platelage) {
      const q = P(0, R.platelage / 2 + 0.05); bati.push(B(w - 0.4, 0.06, R.platelage, '#8d7c66', q.x, Y + 0.03, q.z, rot)); sansHerbe(q.x, q.z, rot, w - 0.4, R.platelage);
      for (let k = 0; k < Math.floor(R.platelage / 0.32); k++) { const l = P(0, 0.2 + k * 0.32); bati.push(B(w - 0.4, 0.004, 0.025, '#6e5a44', l.x, Y + 0.062, l.z, rot)); }
    }
    // une allée de pavés de la rue à la porte (la table gastronomique, sur sa pelouse)
    if (R.allee) { const q = P(w * 0.33 + 0.065, R.allee / 2 + 0.1); bati.push(B(1.5, 0.05, R.allee, '#cdb998', q.x, Y + 0.025, q.z, rot)); sansHerbe(q.x, q.z, rot, 1.5, R.allee); }
    // les tables rondes et leurs deux chaises (l'une en face de l'autre, le long de la façade), le couvert, une carafe
    for (const [lx, av] of R.tables || []) {
      const t = P(lx, av);
      bati.push(C(0.36, 0.36, 0.035, 12, R.nappe || '#ece5d8', t.x, Y + 0.74, t.z), C(0.03, 0.03, 0.72, 6, '#2d2d33', t.x, Y + 0.37, t.z), C(0.2, 0.22, 0.03, 8, '#2d2d33', t.x, Y + 0.015, t.z));
      if (R.nappe) bati.push(C(0.37, 0.37, 0.16, 12, R.nappe, t.x, Y + 0.68, t.z, 'y', 0, 1)); // (la nappe qui tombe)
      for (const sg of [-1, 1]) {
        const c = P(lx + sg * 0.62, av), h = Math.atan2(t.x - c.x, t.z - c.z), fx = Math.sin(h), fz = Math.cos(h);
        bati.push(B(0.42, 0.05, 0.4, R.chaise, c.x, Y + 0.45, c.z, h), B(0.42, 0.42, 0.04, R.chaise, c.x - fx * 0.19, Y + 0.7, c.z - fz * 0.19, h));
        for (const [ax, az] of [[-0.17, -0.16], [0.17, -0.16], [-0.17, 0.16], [0.17, 0.16]]) { const [ox, oz] = tourne(h, ax, az); bati.push(B(0.03, 0.44, 0.03, '#2d2d33', c.x + ox, Y + 0.22, c.z + oz)); }
        const px = t.x + (c.x - t.x) * 0.36, pz = t.z + (c.z - t.z) * 0.36, [gx, gz] = tourne(h, -0.16, 0.06);
        bati.push(C(0.12, 0.12, 0.012, 10, '#fbfbfa', px, Y + 0.764, pz), C(0.028, 0.022, 0.1, 6, '#d6e6ea', px + gx, Y + 0.81, pz + gz));
      }
      if (rr() < 0.6) bati.push(C(0.045, 0.05, 0.24, 8, rr() < 0.5 ? '#3a1820' : '#cfe6f2', t.x, Y + 0.88, t.z));
      boites.push([t.x, t.z, 1.9, 0.9]);
      contact.tache(t.x, t.z, 0.95, 0.95, 0.25, Y + 0.07);
    }
    // des paravents de verre au bout de la terrasse (la brasserie), perpendiculaires à la façade
    for (const lx of R.paravents || []) {
      const q = P(lx, 1.05);
      bati.push(B(0.06, 1.3, 1.9, R.c, q.x, Y + 0.65, q.z, rot), B(0.08, 0.06, 1.94, R.c, q.x, Y + 1.32, q.z, rot));
      bati.push(B(0.02, 1.0, 1.7, '#3a5068', q.x, Y + 0.75, q.z, rot));
      boites.push([q.x, q.z, 0.12, 1.9]);
    }
    // des jardinières fleuries aux deux bouts (le bistrot)
    if (R.jardinieres) for (const sg of [-1, 1]) {
      const q = P(sg * (w / 2 - 0.3), 1.6);
      bati.push(B(0.42, 0.45, 2.5, '#6b4a30', q.x, Y + 0.25, q.z, rot), teinter(B(0.36, 0.3, 2.4, '#4f7a3a', q.x, Y + 0.6, q.z, rot), '#4f7a3a', T.feuillage));
      for (let k = 0; k < 6; k++) { const f = P(sg * (w / 2 - 0.3), 0.6 + k * 0.4); bati.push(S(0.08, ['#d23a4a', '#f4f1ea', '#e0457a'][Math.floor(rr() * 3)], f.x, Y + 0.78, f.z)); }
      boites.push([q.x, q.z, 0.42, 2.5]);
    }
    // des plantes en pot : un olivier, des buis taillés en boule
    for (const [lx, av, genre] of R.plantes || []) {
      const q = P(lx, av);
      bati.push(C(0.22, 0.17, 0.42, 10, genre === 'buis' ? '#3b3f46' : '#b5532e', q.x, Y + 0.21, q.z));
      if (genre === 'buis') bati.push(teinter(S(0.32, '#3f6b34', q.x, Y + 0.72, q.z, 1, 1, 1, 1), '#3f6b34', T.feuillage));
      else bati.push(C(0.04, 0.06, 0.9, 6, '#6b5a48', q.x, Y + 0.85, q.z), teinter(S(0.42, '#8a9a6a', q.x, Y + 1.45, q.z, 1, 0.8, 1, 1), '#8a9a6a', T.feuillage));
      boites.push([q.x, q.z, 0.46, 0.46]);
    }
    // les bûches du four à bois, rangées contre le mur (la pizzeria)
    if (R.buches) {
      const q = P(R.buches[0], R.buches[1]);
      for (let k = 0; k < 9; k++) { const l = P(R.buches[0] + (k % 3 - 1) * 0.17, R.buches[1]); bati.push(C(0.075, 0.075, 0.62, 7, k % 2 ? '#7a5a3a' : '#8a6a48', l.x, Y + 0.08 + Math.floor(k / 3) * 0.145, l.z, 'x', rot)); }
      boites.push([q.x, q.z, 0.6, 0.7]);
    }
    // l'ardoise du menu (sur son chevalet) ou le pupitre du menu (la table gastronomique), tournés vers la rue
    const ardoise = (lx, av, titre, lignes, pupitre) => {
      const q = P(lx, av), nx = Math.sin(rot), nz = Math.cos(rot);
      if (pupitre) bati.push(C(0.025, 0.025, 1.0, 6, '#c9a55a', q.x, Y + 0.5, q.z), C(0.16, 0.18, 0.03, 10, '#2b2b30', q.x, Y + 0.015, q.z), B(0.4, 0.52, 0.04, '#2b2b30', q.x, Y + 1.12, q.z, rot));
      else {
        bati.push(B(0.62, 0.86, 0.05, '#6b4a30', q.x, Y + 0.55, q.z, rot));
        for (const sg of [-1, 1]) { const l = P(lx + sg * 0.26, av - 0.1); bati.push(B(0.04, 0.95, 0.04, '#6b4a30', l.x, Y + 0.47, l.z, rot)); }
      }
      atlas.poser(128, 176, (c, W, H) => {
        c.fillStyle = pupitre ? '#f4f1ea' : '#23272a'; c.fillRect(0, 0, W, H); c.strokeStyle = pupitre ? '#c9a55a' : '#8a6a48'; c.lineWidth = 8; c.strokeRect(4, 4, W - 8, H - 8);
        c.fillStyle = pupitre ? '#2b2b30' : '#f2efe6'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = 'italic bold 17px Georgia, serif'; c.fillText(titre, W / 2, 26);
        c.font = '13px Georgia, serif'; lignes.forEach((l, i) => c.fillText(l, W / 2, 58 + i * 26));
      }, pupitre ? 0.36 : 0.54, pupitre ? 0.48 : 0.74, q.x + nx * (pupitre ? 0.025 : 0.03), Y + (pupitre ? 1.12 : 0.56), q.z + nz * (pupitre ? 0.025 : 0.03), rot);
      boites.push([q.x, q.z, 0.6, 0.5]);
    };
    if (R.ardoise) ardoise(R.ardoise[0], R.ardoise[1], R.menu[0], R.menu.slice(1));
    if (R.pupitre) ardoise(R.pupitre[0], R.pupitre[1], 'Menu', ['Dégustation', 'en six temps', 'Poissons de Loire', 'Sur réservation'], true);
    // la place du tenancier, tourné vers la rue
    const t = P(R.tenancier[0], R.tenancier[1]);
    RESTO_LIEUX[R.id] = { x: +t.x.toFixed(2), z: +t.z.toFixed(2), h: rot, porte: o.entree, arret: { x: R.arret[0], z: R.arret[1] } };
    plusTard.push(() => { for (const [x, z, bw, bd] of boites) col.boiteO(x, z, bw, bd, rot); });
  }

  // Le bourg : maisons le long de la départementale
  const nord = [[34, 10, 8, 6.2], [46, 9, 8, 7], [58, 11, 9, 6.5, 'boul'], [80, 9, 8, 7.5, 'epicerie'], [110, 11, 8, 6.6, 'resto'], [124, 10, 8, 7], [137, 11, 9, 6.4]];
  for (const [x, w, d, h, t] of nord) {
    const resto = t === 'resto';
    const RB = RESTOS_BOURG['n' + x]; // (un restaurateur à découvrir)
    const o = maison({ x, z: 1.5 - d / 2, w, d, h, rot: 0, volets: resto ? '#2f5d50' : pick(VOLETS), vitrine: resto ? '#2f5d50' : t === 'boul' ? '#6b2a2a' : t ? '#2f4a6b' : null, boutique: resto ? 'resto' : t === 'boul' ? 'boulangerie' : t, banne: resto ? '#2f5d50' : null, porteC: resto ? '#2f5d50' : undefined, ...devantureDe(RB) });
    if (RB) amenager(RB, o);
    if (t === 'epicerie') portes.epicerie = o.entree;
    if (resto) portes.treille = o.entree;
    if (t === 'boul') enseigne('BOULANGERIE', facade(o, -w * 0.14, 0.37), 3.05, 4.6, 0.54, '#efe0b4', '#6b3d1f');
    if (resto) enseigne('RESTAURANT LA TREILLE', facade(o, -w * 0.14, 0.37), 3.05, 5.6, 0.54, '#2f5d50', '#f3e7c9');
    if (t === 'epicerie') {
      enseigne('ÉPICERIE DU BOURG', facade(o, -w * 0.14, 0.37), 3.05, 5.0, 0.54, '#2f4a6b', '#f3e7c9');
      // l'étal devant la vitrine : cageots de fruits et de légumes
      for (const [dx, fruit] of [[-2.6, '#e0802f'], [-1.6, '#c42d3a'], [-0.6, '#5d8a36']]) {
        bati.push(B(0.86, 0.46, 0.56, '#9a7b55', x + dx, 0.23, 2.2), B(0.76, 0.1, 0.46, fruit, x + dx, 0.5, 2.2));
      }
      col.boiteC(x - 1.6, 2.2, 2.9, 0.6);
    }
  }
  yield 'bourg-sud'; // (le chargement)
  // Côté sud ; en x = 128, le laboratoire d'œnologie (mission 3 : on y dépose l'échantillon de la cuvée) : une devanture
  // bleu-gris, sa verrerie en vitrine, l'intérieur carrelé de blanc, l'enseigne et une plaque de laiton près de la porte
  let labo = null;
  for (const [x, w, d, h] of [[40, 10, 8, 6.5], [54, 9, 8, 7], [68, 12, 9, 6.4], [84, 10, 8, 7], [100, 10, 8, 6.6], [114, 11, 9, 7.2], [128, 10, 8, 6.4], [142, 12, 9, 6.8]]) {
    const RB = RESTOS_BOURG['s' + x]; // (un restaurateur à découvrir)
    const o = maison({ x, z: 18.5 + d / 2, w, d, h, rot: Math.PI, volets: pick(VOLETS), ...(x === 128 ? { vitrine: '#4f6272', boutique: 'labo', porteC: '#4f6272', tirage: true } : {}), ...devantureDe(RB) });
    if (RB) amenager(RB, o);
    if (x !== 128) continue;
    labo = o; portes.labo = o.entree;
    enseigne('LABORATOIRE D\'ŒNOLOGIE', facade(o, -w * 0.14, 0.37), 3.05, 6.2, 0.54, '#4f6272', '#f3efe6');
    const p = facade(o, w / 2 - 0.42, 0.012);
    atlas.poser(160, 112, (c, W, H) => {
      const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#e4c578'); g.addColorStop(0.5, '#c9a55a'); g.addColorStop(1, '#a8873e');
      c.fillStyle = g; c.fillRect(0, 0, W, H); c.strokeStyle = '#7d6328'; c.lineWidth = 4; c.strokeRect(5, 5, W - 10, H - 10);
      c.fillStyle = '#2b2414'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = 'bold 19px Georgia, serif'; c.fillText('LABORATOIRE', W / 2, H * 0.33);
      c.font = '14px Georgia, serif'; c.fillText('Analyses des vins', W / 2, H * 0.57); c.fillText('Dépôt d\'échantillons', W / 2, H * 0.76);
    }, 0.5, 0.35, p.x, 1.55, p.z, p.rot);
  }
  // murs de clôture en moellons entre les maisons de la rue, chaperon de tuffeau, portail de bois dans les plus longs
  function cloture(x0, x1, z, portail) {
    const H = 2.1, mc = MOELLONS[Math.floor(hache(x0, z) * 3)], seg = (u0, u1) => {
      if (u1 - u0 < 0.05) return;
      bati.push(B(u1 - u0, H, 0.45, mc, (u0 + u1) / 2, H / 2, z), B(u1 - u0 + 0.04, 0.14, 0.6, APPUI, (u0 + u1) / 2, H + 0.07, z));
    };
    if (portail && x1 - x0 > 5) {
      const cx = (x0 + x1) / 2, a0 = cx - 1.55, a1 = cx + 1.55;
      seg(x0, a0 - 0.25); seg(a1 + 0.25, x1);
      for (const x of [a0, a1]) bati.push(B(0.5, 2.5, 0.6, PIERRE, x, 1.25, z), B(0.62, 0.14, 0.72, APPUI, x, 2.57, z), S(0.16, PIERRE, x, 2.8, z));
      bati.push(B(2.6, 1.9, 0.08, '#5b3a2a', cx, 1.05, z));
      for (const y of [0.45, 1.65]) bati.push(B(2.6, 0.12, 0.12, '#4a3324', cx, y, z + 0.06), B(2.6, 0.12, 0.12, '#4a3324', cx, y, z - 0.06));
    } else seg(x0, x1);
    col.boite(x0, z - 0.25, x1, z + 0.25).haut = true;
    plan.push({ t: 'b', x0, z0: z - 0.25, x1, z1: z + 0.25 });
    contact.jupe(x0, z - 0.3, x1, z + 0.3, 0.9, 0.42);
  }
  for (const [x0, x1, p] of [[39, 41.5], [50.5, 52.5], [63.5, 75.5, 1], [84.5, 91.6, 1], [98.4, 104.5, 1], [115.5, 119], [129, 131.5]]) cloture(x0, x1, 1.25, p);
  // (26/12/2026 : le mur de x = 45 à 49,5, entre les deux premières maisons, est retiré : la rue des Vendangeurs y passe, services.js)
  // (27/12/2026 : de même celui de x = 74 à 79 : l'arche du passage du Marché, services.js)
  for (const [x0, x1, p] of [[58.5, 62], [89, 95, 1], [105, 108.5], [119.5, 123], [133, 136]]) cloture(x0, x1, 18.75, p);
  // rue de la place
  for (const z of [-14, -24]) {
    const RB = RESTOS_BOURG['r86' + z]; // (un restaurateur à découvrir)
    const o = maison({ x: 86, z, w: z === -14 ? 9 : 8, d: 8, h: 6.6 + rnd(), rot: Math.PI / 2, volets: pick(VOLETS), ...devantureDe(RB) });
    if (RB) amenager(RB, o);
    maison({ x: 104, z, w: z === -14 ? 9 : 8, d: 8, h: 6.6 + rnd(), rot: -Math.PI / 2, volets: pick(VOLETS) });
  }
  // la place : cave, bar, mairie, église
  const cave = maison({ x: 68, z: -46, w: 9, d: 8, h: 6.5, rot: Math.PI / 2, volets: '#8e2a3b', vitrine: '#6e1f2e', boutique: 'cave', banne: '#8e2a3b', porteC: '#6e1f2e' });
  enseigne('CAVE DU PRESSOIR', facade(cave, -9 * 0.14, 0.37), 3.05, 4.4, 0.54, '#7a2233', '#f5e6c8');
  portes.cave = cave.entree;
  maison({ x: 68, z: -36, w: 8, d: 8, h: 7, rot: Math.PI / 2, volets: pick(VOLETS) });
  maison({ x: 68, z: -56, w: 8, d: 8, h: 6.2, rot: Math.PI / 2, volets: pick(VOLETS) });
  const bar = maison({ x: 82, z: -70, w: 11, d: 9, h: 6.6, rot: 0, volets: '#1f3b4d', vitrine: '#1f3b4d', boutique: 'bar', banne: '#1f3b4d' });
  enseigne('BAR LE CEP', facade(bar, -11 * 0.14, 0.37), 3.05, 4.4, 0.54, '#1f3b4d', '#f2d488');
  portes.bar = bar.entree;
  amenager(RESTOS_BOURG.p108, maison({ x: 108, z: -70, w: 10, d: 8, h: 7, rot: 0, volets: pick(VOLETS), ...devantureDe(RESTOS_BOURG.p108) })); // (Chez Paulette)
  const mairie = maison({ x: 95, z: -87, w: 14, d: 9, h: 8.2, rot: 0, volets: '#5d6f86', drapeau: true, porteC: '#3e4f63' });
  enseigne('MAIRIE', facade(mairie, 0, 0.14), 7.55, 3.2, 0.62, '#efe8da', '#2b2b3a');
  /* L'église Saint-Vincent (le patron des vignerons ; Teddy, 01/12/2026 : « une eglise de Loire atlantique majestueuse
     et authentique ») : une grande église néo-gothique du vignoble nantais, son clocher-porche face à la place, sa nef, son
     transept, son chœur et son chevet vers l'est (eglise.js). Les deux boîtes de l'ancienne petite église sont posées ici
     comme avant (le tirage au sort des herbes, qui les évite, ne bouge pas) et retirées après les herbes ; les herbes qui
     tombent sur la nouvelle sont réduites à rien. */
  const egliseAncienne = [col.boite(115.2, -51.95, 140, -40.05), col.boite(140, -49.8, 143.85, -42.2)];
  for (const b of egliseAncienne) b.haut = true;
  const eglise = construireEglise({ bati, proches, contact, atlas, plan, col, plusTard, interieurs, scene, dallesDe, sansHerbe: SANS_HERBE, ancienne: egliseAncienne });
  // calvaire de pierre à l'entrée du bourg, croix de fer sur son socle au carrefour du chemin des Grands Champs
  {
    const P = '#cbbf9f';
    bati.push(B(2.4, 0.3, 2.4, P, 19.5, 0.15, 0.5), B(1.8, 0.3, 1.8, P, 19.5, 0.45, 0.5), B(1.0, 0.7, 1.0, PIERRE, 19.5, 0.95, 0.5),
      B(0.32, 3.3, 0.28, PIERRE, 19.5, 2.95, 0.5), B(1.3, 0.28, 0.26, PIERRE, 19.5, 3.85, 0.5));
    col.boiteC(19.5, 0.5, 2.4, 2.4).haut = true;
    contact.jupe(18.3, -0.7, 20.7, 1.7, 0.9, 0.38);
    plan.push({ t: 'b', x0: 18.3, z0: -0.7, x1: 20.7, z1: 1.7 });
    bati.push(B(1.4, 0.35, 1.4, P, -55, 0.17, 3), B(0.7, 1.2, 0.7, PIERRE, -55, 0.95, 3), B(0.1, 2.6, 0.1, '#2b2b30', -55, 2.85, 3), B(0.9, 0.08, 0.08, '#2b2b30', -55, 3.6, 3),
      C(0.12, 0.12, 0.04, 8, '#2b2b30', -55, 3.6, 3.05, 'z'));
    col.boiteC(-55, 3, 1.4, 1.4);
    contact.jupe(-55.7, 2.3, -54.3, 3.7, 0.7, 0.35);
  }
  // fontaine (l'eau ondule et reflète le ciel), monument, bancs, réverbères, terrasse du bar
  bati.push(C(2.1, 2.3, 0.7, 14, '#d9cdb2', 95, 0.35, -46), C(1.85, 1.85, 0.1, 14, '#4f93b8', 95, 0.66, -46),
    C(0.35, 0.4, 2.0, 8, '#d9cdb2', 95, 1.4, -46), C(0.85, 0.55, 0.3, 10, '#d9cdb2', 95, 2.45, -46), C(0.72, 0.72, 0.05, 10, '#4f93b8', 95, 2.58, -46));
  col.boiteC(95, -46, 4.4, 4.4);
  contact.tache(95, -46, 3.4, 3.4, 0.38);
  bati.push(B(2.2, 0.8, 2.2, '#cfc3a8', 104, 0.4, -35), B(0.9, 4.2, 0.9, '#e3dac6', 104, 2.9, -35), C(0, 0.75, 0.8, 4, '#e3dac6', 104, 5.4, -35, 'y', Math.PI / 4));
  col.boiteC(104, -35, 2.2, 2.2);
  contact.jupe(102.9, -36.1, 105.1, -33.9, 0.9, 0.38);
  for (const [x, z] of [[86, -58.5], [104, -58.5]]) {
    bati.push(B(2, 0.1, 0.55, '#6b4a30', x, 0.48, z), B(2, 0.5, 0.08, '#6b4a30', x, 0.78, z - 0.25), B(0.1, 0.45, 0.5, '#2d2d33', x - 0.85, 0.22, z), B(0.1, 0.45, 0.5, '#2d2d33', x + 0.85, 0.22, z));
    col.boiteC(x, z, 2, 0.6);
    contact.tache(x, z, 1.4, 0.6, 0.3);
  }
  for (const [x, z] of [[78.5, -32], [111.5, -32], [78.5, -60.5], [111.5, -60.5]]) { // (renversables : mobilier.js)
    const it = renversable('reverbere', x, z);
    bati.push(...it.geos(C(0.07, 0.1, 4.2, 6, '#2d2d33', x, 2.1, z), B(0.34, 0.44, 0.34, '#ffe1a0', x, 4.35, z), B(0.42, 0.06, 0.42, '#2d2d33', x, 4.6, z)));
    it.boite(col.boiteC(x, z, 0.4, 0.4));
    const a0 = contact.a.length; contact.tache(x, z, 0.5, 0.5, 0.35); it.tache(a0, contact.a.length);
  }
  const terrasse = [[78.8, -62.6], [82.6, -62.6], [86.4, -62.6]];
  for (const [x, z] of terrasse) {
    bati.push(C(0.48, 0.48, 0.05, 10, '#ece5d8', x, 0.76, z), C(0.05, 0.05, 0.76, 6, '#333', x, 0.38, z),
      C(0.03, 0.03, 2.4, 5, '#ddd', x, 1.5, z), C(0, 1.35, 0.5, 8, '#1f3b4d', x, 2.55, z),
      B(0.42, 0.06, 0.42, '#2d2d33', x - 0.75, 0.46, z), B(0.42, 0.06, 0.42, '#2d2d33', x + 0.75, 0.46, z));
    // (les chaises de bistrot : leurs quatre pieds et leur dossier, côté rue ; avant, l'assise flottait : audit du 28/11/2026)
    for (const s of [-1, 1]) {
      const cx = x + s * 0.75;
      for (const dx of [-0.17, 0.17]) for (const dz of [-0.17, 0.17]) bati.push(B(0.025, 0.43, 0.025, '#2d2d33', cx + dx, 0.215, z + dz));
      bati.push(B(0.025, 0.44, 0.38, '#2d2d33', cx + s * 0.195, 0.7, z), B(0.02, 0.06, 0.36, '#2d2d33', cx + s * 0.195, 0.86, z));
    }
    col.boiteC(x, z, 2.2, 1);
    contact.tache(x, z, 1.5, 1.0, 0.25);
  }
  // panneau d'entrée d'agglomération (renversable : mobilier.js)
  {
    const it = renversable('panneau', 24, 4.2);
    bati.push(...it.geos(C(0.05, 0.05, 2.4, 5, '#cfcfcf', 24, 1.2, 4.2)));
    enseigne('CENTRE-BOURG', { x: 24, z: 4.2, rot: -Math.PI / 2 }, 2.55, 2.2, 0.62, '#ffffff', '#1d1d1d', '#1d1d1d'); // (28/12/2026 : l'entrée d'agglomération, listel rouge, est à l'ouest du faubourg de la Croix, croix.js ; celui-ci, qui ne bouge pas au registre, annonce le centre) it.face(atlas.dernier);
    bati.push(...it.geos(teinter(new THREE.PlaneGeometry(2.1, 0.58).rotateY(Math.PI / 2).translate(23.98, 2.55, 4.2), '#8d9196')));
    it.boite(col.boiteC(24, 4.2, 0.2, 0.2));
  }

  yield 'ecole'; // (le chargement : main.js rend la main au navigateur, la barre avance)
  /* ------------------------------------------------------------ l'école
     Teddy, 26/11/2026 : « il manque une école dans ce village et des enfants ; ils sont à l'école, dans une enceinte
     fermée, avec des jeux d'enfants dans la cour ; l'école sera belle ». L'École des Tilleuls, à l'est de la place, entre
     les jardins de la rangée nord de la départementale et l'église : une école communale de la Loire, en tuffeau et
     ardoise, tournée vers sa cour (à l'ouest). Au milieu, le pavillon : la porte et ses marches, la devise gravée au-dessus
     (bandeau), « ÉCOLE » gravé dans la frise, le fronton et son horloge (ses aiguilles : ecole.js), les deux drapeaux, le
     campanile et sa cloche (ecole.js) ; de part et d'autre, une aile de classe aux grandes fenêtres (derrière la vitre, la
     classe peinte et les dessins d'enfants : ecole.js). La cour, en enrobé : le préau, deux tilleuls (un banc rond autour
     du premier), la marelle, l'escargot, des points de couleur, le terrain et son but peints au sol, un panier de
     basket ; les jeux des petits sur un sol souple (la structure à toboggan, le portique et ses deux balançoires, deux jeux
     à ressort, le bac à sable) ; le potager et la cabane ; des bancs, une jardinière. L'enceinte : un mur bahut et sa
     grille du côté de la place (on voit la cour), des murs de moellons ailleurs, les piliers du portail (ses vantaux :
     ecole.js). Dehors : le parvis pavé qui longe la grille, les barrières devant le portail, la plaque, le panneau
     d'affichage, les panneaux « École » sur les routes, deux passages piétons (la départementale, la rue de la place).
     On n'y entre jamais : toute l'enceinte est une boîte de collision (posée après les herbes : leur tirage au sort ne
     bouge pas ; celles qui y tombent sont réduites à rien) ; le bâtiment arrête aussi la caméra. Rien n'est tiré au sort.
     Devant le portail, au nord des barrières (x de 112,4 à 113,9, z de -35,8 à -38,6), la place d'un range-vélos. */
  const ECOLE = { x0: 114.3, x1: 143.7, z0: -39.6, z1: -8.4 }, PARVIS_E = { x0: 108.5, x1: 114.5, z0: -29.3, z1: -9.8 };
  const dansEcole = (x, z, m = 0) => (x > ECOLE.x0 - m && x < ECOLE.x1 + m && z > ECOLE.z0 - m && z < ECOLE.z1 + m) || (x > PARVIS_E.x0 - m && x < PARVIS_E.x1 && z > PARVIS_E.z0 && z < PARVIS_E.z1 + m);
  // Les chemins des enfants, de chez eux au portail de l'école : la porte de leur maison (dans la rue de la place, sur la
  // place, le long de la départementale, de part et d'autre), les trottoirs (au bord de la rue de la place, qui n'en a
  // pas), les deux passages piétons, la place, le sas des barrières. Dans l'autre sens, le soir.
  const DEVANT_ECOLE = [[103.5, -31.2], [110.6, -33.4], [112.8, -33.0]], RUE_EST = [[97.6, 2.6], [97.6, -26.0], ...DEVANT_ECOLE];
  const ZEBRE = [[92.3, -26.8], [98.3, -27.0], ...DEVANT_ECOLE], TRAVERSEE = [[101.5, 14.2], [101.5, 5.8], [99.6, 3.6], ...RUE_EST];
  const CHEMINS_ECOLE = [
    [[99.6, -22.0], [99.6, -28.2], ...DEVANT_ECOLE], [[99.6, -11.8], [99.5, -28.2], ...DEVANT_ECOLE],
    [[90.3, -26.0], ...ZEBRE], [[90.3, -16.25], [91.6, -17.0], ...ZEBRE],
    [[108.0, -65.5], [109.3, -61.5], [109.3, -37.6], [110.6, -34.2], [112.8, -33.0]],
    [[72.3, -38.0], [76.2, -37.4], [86.0, -33.6], [100.5, -32.2], [110.6, -33.4], [112.8, -33.0]],
    [[72.3, -58.0], [76.5, -56.8], [88.0, -50.5], [100.5, -32.2], [110.6, -33.4], [112.8, -33.0]],
    [[124.0, 1.9], [124.0, 3.6], [99.6, 3.6], ...RUE_EST], [[137.0, 1.9], [137.0, 3.6], [99.6, 3.6], ...RUE_EST],
    [[48.25, 1.9], [48.25, 3.6], [92.3, 3.6], ...ZEBRE], [[34.0, 1.9], [34.0, 3.6], [92.3, 3.6], ...ZEBRE],
    [[114.0, 18.2], [114.0, 16.4], [103.0, 16.4], ...TRAVERSEE], [[84.0, 18.2], [84.0, 16.4], [100.0, 16.4], ...TRAVERSEE],
    [[142.0, 18.2], [142.0, 16.4], [103.0, 16.4], ...TRAVERSEE], [[68.0, 18.2], [68.0, 16.4], [100.0, 16.4], ...TRAVERSEE],
  ];
  const lieuxEcole = ecole();
  function ecole() {
    const L = [], D = []; // le bâti (fusionné avec son quartier) ; les petits détails (dessinés de près : proches)
    const FER = '#2b3a33', MOEL = MOELLONS[0], ENROBE = '#78736b', BLANC = '#ece6d4', JAUNE = '#e0b13a', ROUGE = '#c8443a', VERT = '#3f8a4f', BOIS = '#9a7b55', BOIS2 = '#6b4a30';
    // un pavé tourné autour de x ou de z, posé en (x, y, z)
    const Bx = (w, h, d, c, x, y, z, rx) => deplacer(B(w, h, d, c).rotateX(rx), x, y, z);
    const Bz = (w, h, d, c, x, y, z, rz) => deplacer(B(w, h, d, c).rotateZ(rz), x, y, z);
    // un trait peint au sol de a à b (largeur l)
    const trait = (ax, az, bx, bz, l, c, P = L) => { const dx = bx - ax, dz = bz - az; P.push(B(Math.hypot(dx, dz) + l * 0.5, 0.01, l, c, (ax + bx) / 2, 0.046, (az + bz) / 2, Math.atan2(-dz, dx))); };
    const cercle = (x, z, r, l, c, n = 20, a0 = 0, a1 = Math.PI * 2) => { for (let i = 0; i < n; i++) { const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n; trait(x + Math.cos(p) * r, z + Math.sin(p) * r, x + Math.cos(q) * r, z + Math.sin(q) * r, l, c); } };
    // une inscription gravée dans la pierre : les lettres en creux (l'ombre en haut à gauche, la lumière en bas à droite)
    const grave = (txt, taille, fond) => (c, W, H) => {
      c.fillStyle = fond; c.fillRect(0, 0, W, H);
      c.strokeStyle = 'rgba(120,104,80,0.55)'; c.lineWidth = 3; c.strokeRect(3, 3, W - 6, H - 6);
      c.font = `${taille}px Georgia, 'Times New Roman', serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = 'rgba(255,250,236,0.85)'; c.fillText(txt, W / 2 + 1.5, H / 2 + 3.5);
      c.fillStyle = '#6f6250'; c.fillText(txt, W / 2, H / 2 + 2);
      c.fillStyle = '#9d8f76'; c.fillText(txt, W / 2 + 0.8, H / 2 + 2.8);
    };

    /* -- le sol : la cour en enrobé (sous le bâtiment aussi), le parvis pavé qui longe la grille jusqu'à la place */
    L.push(B(ECOLE.x1 - ECOLE.x0, 0.08, ECOLE.z1 - ECOLE.z0, ENROBE, (ECOLE.x0 + ECOLE.x1) / 2, 0, (ECOLE.z0 + ECOLE.z1) / 2));
    L.push(B(PARVIS_E.x1 - PARVIS_E.x0, 0.08, PARVIS_E.z1 - PARVIS_E.z0, '#cdb998', (PARVIS_E.x0 + PARVIS_E.x1) / 2, 0, (PARVIS_E.z0 + PARVIS_E.z1) / 2));
    rect(ECOLE.x0, ECOLE.z0, ECOLE.x1, ECOLE.z1, '#8f8a80'); rect(PARVIS_E.x0, PARVIS_E.z0, PARVIS_E.x1, PARVIS_E.z1, '#cdb998');

    /* -- l'enceinte : à l'ouest, côté place, un mur bahut et sa grille (barreaux à pointe de lance, deux lisses), des
       piliers de tuffeau ; le portail entre deux piliers plus hauts (ses vantaux : ecole.js) ; ailleurs, des murs de
       moellons et leur chaperon, plus haut derrière le préau */
    const XG = 114.5, PZ0 = -31.45, PZ1 = -34.55;
    const piliers = [-8.65, -12.5, -16.35, -20.2, -24.05, -27.9, PZ0 + 0.3, PZ1 - 0.3, -37.0, -39.4];
    for (let i = 0; i < piliers.length - 1; i++) {
      const za = piliers[i] - 0.28, zb = piliers[i + 1] + 0.28;
      if (i === 6) continue; // le portail
      const zc = (za + zb) / 2, l = za - zb;
      L.push(B(0.4, 0.72, l, MOEL, XG, 0.36, zc), B(0.48, 0.08, l + 0.02, APPUI, XG, 0.76, zc));
      L.push(B(0.03, 0.04, l, FER, XG, 0.9, zc), B(0.03, 0.04, l, FER, XG, 1.82, zc));
      for (let z = za - 0.07; z > zb; z -= 0.13) D.push(B(0.022, 1.2, 0.022, FER, XG, 1.38, z), C(0, 0.024, 0.08, 4, FER, XG, 2.02, z, 'y', Math.PI / 4));
    }
    for (const z of piliers) {
      const haut = z === PZ0 + 0.3 || z === PZ1 - 0.3 ? 2.5 : 2.05;
      L.push(B(0.56, haut, 0.56, TUF, XG, haut / 2, z), B(0.68, 0.1, 0.68, APPUI, XG, haut + 0.05, z));
      if (haut > 2.1) L.push(S(0.17, APPUI, XG, haut + 0.27, z, 1, 1, 1, 1), B(0.22, 0.06, 0.22, APPUI, XG, haut + 0.12, z));
      else L.push(C(0, 0.42, 0.22, 4, APPUI, XG, haut + 0.21, z, 'y', Math.PI / 4));
    }
    contact.jupe(XG - 0.2, ECOLE.z0, XG + 0.2, ECOLE.z1, 0.5, 0.3);
    const mur = (x0, z0, x1, z1, h) => {
      L.push(B(x1 - x0, h, z1 - z0, MOEL, (x0 + x1) / 2, h / 2, (z0 + z1) / 2), B(x1 - x0 + 0.1, 0.12, z1 - z0 + 0.1, APPUI, (x0 + x1) / 2, h + 0.06, (z0 + z1) / 2));
      contact.jupe(x0, z0, x1, z1, 0.9, 0.42);
      plan.push({ t: 'b', x0, z0, x1, z1 });
    };
    mur(XG + 0.2, -8.65, 122.0, -8.2, 2.2); mur(122.0, -8.65, 133.4, -8.2, 3.5); mur(133.4, -8.65, ECOLE.x1, -8.2, 2.2); // au sud (derrière les jardins)
    mur(ECOLE.x1 - 0.45, ECOLE.z0, ECOLE.x1, -8.65, 2.2); // à l'est (les vignes)
    mur(XG + 0.2, ECOLE.z0, ECOLE.x1 - 0.45, -39.2, 2.2); // au nord (l'église)

    /* -- le bâtiment : deux ailes de classe d'un étage sous un grand toit d'ardoise, le pavillon au milieu, plus haut, en
       avancée ; la façade à l'ouest (sur la cour) */
    const XF = 133.6, XB = 142.4, XM = (XF + XB) / 2, ZS = -12.4, ZN = -37.2, ZP = -24.8, PW = 7.0, XP = 132.9, HW = 5.6, HP = 8.4, SOCLE = '#b9a98b';
    const fenetresClasse = [];
    for (const [za, zb] of [[ZS, ZP + PW / 2], [ZP - PW / 2, ZN]]) {
      const zc = (za + zb) / 2, l = za - zb;
      L.push(B(XB - XF, HW, l, TUF, XM, HW / 2, zc), B(XB - XF + 0.14, 0.9, l, SOCLE, XM, 0.45, zc));
      L.push(...toit(XB - XF, l, 3.2, ARD, XM, HW, zc, true, { mur: TUF }));
      for (const s of [-1, 1]) L.push(B(0.2, 0.28, l, APPUI, XM + s * ((XB - XF) / 2 + 0.07), HW - 0.2, zc));
      // la souche de cheminée, sur le pan de derrière
      L.push(B(0.6, 2.9, 0.7, APPUI, XB - 1.9, 7.6, zc), B(0.74, 0.1, 0.84, PIERRE, XB - 1.9, 9.1, zc), B(0.14, 0.28, 0.14, '#9a5a3e', XB - 1.9, 9.28, zc + 0.15), B(0.14, 0.28, 0.14, '#9a5a3e', XB - 1.9, 9.28, zc - 0.15));
      for (const k of [-1, 0, 1]) {
        const zw = zc + k * 2.7;
        fenetresClasse.push(zw);
        // les grandes fenêtres de classe (côté cour) : l'encadrement de pierre, l'appui, le linteau et sa clé ; le cadre et
        // les petits bois blancs (la vitre et la classe derrière : vitres, ecole.js)
        L.push(B(0.05, 2.98, 0.18, APPUI, XF - 0.025, 2.3, zw - 0.84), B(0.05, 2.98, 0.18, APPUI, XF - 0.025, 2.3, zw + 0.84), B(0.3, 0.1, 1.9, APPUI, XF - 0.13, 0.95, zw), B(0.08, 0.34, 1.96, APPUI, XF - 0.04, 3.8, zw), B(0.12, 0.46, 0.3, TAILLE, XF - 0.07, 3.82, zw));
        L.push(B(0.06, 2.66, 0.08, '#efe7d6', XF - 0.065, 2.3, zw - 0.75), B(0.06, 2.66, 0.08, '#efe7d6', XF - 0.065, 2.3, zw + 0.75), B(0.06, 0.08, 1.58, '#efe7d6', XF - 0.065, 3.6, zw), B(0.06, 0.08, 1.58, '#efe7d6', XF - 0.065, 1.0, zw));
        D.push(B(0.04, 2.56, 0.05, '#efe7d6', XF - 0.07, 2.3, zw), B(0.04, 0.04, 1.5, '#efe7d6', XF - 0.07, 1.86, zw), B(0.04, 0.04, 1.5, '#efe7d6', XF - 0.07, 2.73, zw), B(0.04, 0.04, 1.5, '#efe7d6', XF - 0.07, 3.17, zw));
        vitresB.push(B(0.01, 2.6, 1.5, '#3a5068', XF - 0.055, 2.3, zw));
        // derrière : des fenêtres plus simples (les vignes)
        L.push(B(0.08, 2.5, 1.36, '#efe7d6', XB + 0.03, 2.3, zw), B(0.1, 2.3, 1.16, '#2f3c4f', XB + 0.05, 2.3, zw), B(0.24, 0.08, 1.5, APPUI, XB + 0.1, 1.02, zw));
        D.push(B(0.03, 2.3, 0.04, '#efe7d6', XB + 0.1, 2.3, zw), B(0.03, 0.04, 1.16, '#efe7d6', XB + 0.1, 2.7, zw));
      }
      // le pignon du bout : un œil-de-bœuf dans son anneau de pierre
      const zg = za === ZS ? ZS + 0.06 : ZN - 0.06, sg = za === ZS ? 1 : -1;
      L.push(C(0.5, 0.5, 0.1, 16, APPUI, XM, HW + 1.15, zg, 'z'), C(0.36, 0.36, 0.12, 16, '#2f3c4f', XM, HW + 1.15, zg + sg * 0.01, 'z'));
    }
    // les chaînes d'angle des ailes (tuffeau lisse, un bloc sur deux plus long)
    for (const [x, z, s] of [[XF, ZS, 1], [XF, ZN, -1], [XB, ZS, 1], [XB, ZN, -1]]) for (let i = 0, y = 1.15; y < HW - 0.4; i++, y += 0.5) {
      const l = i % 2 ? 0.32 : 0.56;
      plaque(x + (x === XF ? -0.006 : 0.006), y, z - s * l / 2, 'x', x === XF ? -1 : 1, l, 0.46);
    }
    // le pavillon : rez-de-chaussée (la porte, deux fenêtres), le bandeau et la devise, l'étage (trois fenêtres), la frise
    // et « ÉCOLE », la corniche, le fronton (le pignon du toit) et son horloge ; les pilastres d'angle
    {
      const xc = (XP + XB) / 2;
      L.push(B(XB - XP, HP, PW, TUF, xc, HP / 2, ZP), B(XB - XP + 0.14, 0.9, PW + 0.14, SOCLE, xc, 0.45, ZP));
      L.push(...toit(XB - XP, PW, 3.0, ARD2, xc, HP, ZP, false, { mur: TUF }));
      L.push(B(0.12, 0.34, PW + 0.1, APPUI, XP - 0.06, 4.17, ZP), B(0.26, 0.3, PW + 0.24, APPUI, XP - 0.11, HP - 0.15, ZP), B(0.18, 0.12, PW + 0.12, APPUI, XP - 0.07, HP - 0.36, ZP));
      for (const s of [-1, 1]) L.push(B(0.12, HP - 0.9, 0.6, TAILLE, XP - 0.06, 0.9 + (HP - 0.9) / 2, ZP + s * (PW / 2 - 0.3)));
      // la porte : l'encadrement, l'imposte vitrée, le noir du couloir (on le voit quand les vantaux s'ouvrent : ecole.js) ;
      // trois marches de pierre
      L.push(B(0.08, 3.45, 2.4, TAILLE, XP - 0.04, 2.24, ZP), B(0.12, 0.08, 2.6, APPUI, XP - 0.07, 3.93, ZP), B(0.02, 2.78, 1.84, '#231f1c', XP - 0.085, 1.9, ZP));
      vitresB.push(B(0.01, 0.42, 1.8, '#3a5068', XP - 0.1, 3.56, ZP));
      D.push(B(0.03, 0.06, 1.84, '#efe7d6', XP - 0.1, 3.32, ZP), B(0.03, 0.42, 0.04, '#efe7d6', XP - 0.1, 3.56, ZP), B(0.03, 0.42, 0.04, '#efe7d6', XP - 0.1, 3.56, ZP - 0.45), B(0.03, 0.42, 0.04, '#efe7d6', XP - 0.1, 3.56, ZP + 0.45));
      for (let k = 0; k < 3; k++) L.push(B(1.0 - k * 0.33, 0.17, 3.0 - k * 0.2, '#cbbf9f', XP - 0.5 + k * 0.165, 0.085 + k * 0.17, ZP));
      // deux fenêtres au rez-de-chaussée, trois à l'étage
      for (const [zw, y, hh, w] of [[ZP - 2.3, 2.4, 2.2, 1.0], [ZP + 2.3, 2.4, 2.2, 1.0], [ZP - 1.8, 5.85, 1.6, 0.95], [ZP, 5.85, 1.6, 0.95], [ZP + 1.8, 5.85, 1.6, 0.95]]) {
        L.push(B(0.05, hh + 0.3, w + 0.32, APPUI, XP - 0.025, y, zw), B(0.08, hh + 0.12, w + 0.12, '#efe7d6', XP - 0.04, y, zw), B(0.1, hh - 0.04, w - 0.08, '#2f3c4f', XP - 0.05, y, zw), B(0.28, 0.08, w + 0.4, APPUI, XP - 0.13, y - hh / 2 - 0.12, zw));
        D.push(B(0.03, hh - 0.04, 0.04, '#efe7d6', XP - 0.105, y, zw), B(0.03, 0.04, w - 0.08, '#efe7d6', XP - 0.105, y + hh / 6, zw), B(0.03, 0.04, w - 0.08, '#efe7d6', XP - 0.105, y - hh / 6, zw));
      }
      // la frise : « ÉCOLE » gravé dans un cartouche ; le bandeau : la devise gravée au-dessus de la porte
      L.push(B(0.06, 0.78, 3.5, TAILLE, XP - 0.03, 7.45, ZP));
      atlas.poser(384, 80, grave('ÉCOLE', 64, '#e6dcc6'), 3.2, 0.66, XP - 0.065, 7.45, ZP, -Math.PI / 2);
      atlas.poser(768, 44, grave('LIBERTÉ   ÉGALITÉ   FRATERNITÉ', 30, '#ddd1b6'), 5.6, 0.31, XP - 0.125, 4.17, ZP, -Math.PI / 2);
      // l'horloge du fronton : le cadran émaillé (ses aiguilles : ecole.js) dans un anneau de pierre ; un œil-de-bœuf derrière
      L.push(C(0.66, 0.66, 0.1, 24, APPUI, XP - 0.03, HP + 1.15, ZP, 'x'));
      atlas.poser(128, 128, (c, W, H) => {
        c.clearRect(0, 0, W, H);
        c.fillStyle = '#26262a'; c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 1, 0, 7); c.fill();
        c.fillStyle = '#f6f2e6'; c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 6, 0, 7); c.fill();
        c.fillStyle = '#1d1d1d'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 13px Georgia, serif';
        const R = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
        for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, r0 = W / 2 - 9, r1 = i % 5 ? r0 - 3 : r0 - 6; c.lineWidth = i % 5 ? 1 : 2; c.beginPath(); c.moveTo(W / 2 + Math.sin(a) * r0, H / 2 - Math.cos(a) * r0); c.lineTo(W / 2 + Math.sin(a) * r1, H / 2 - Math.cos(a) * r1); c.strokeStyle = '#1d1d1d'; c.stroke(); }
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r = W / 2 - 25; c.fillText(R[i], W / 2 + Math.sin(a) * r, H / 2 - Math.cos(a) * r); }
      }, 1.08, 1.08, XP - 0.09, HP + 1.15, ZP, -Math.PI / 2);
      L.push(C(0.42, 0.42, 0.1, 16, APPUI, XB + 0.03, HP + 1.15, ZP, 'x'), C(0.3, 0.3, 0.12, 16, '#2f3c4f', XB + 0.04, HP + 1.15, ZP, 'x'));
      // les deux drapeaux au-dessus de la porte, sur leurs hampes penchées, écartées de la façade (on les voit de face comme
      // de côté) : le tricolore au nord, le drapeau européen au sud (ses étoiles : l'atlas, des deux côtés). U : le long de
      // la hampe ; N : vers le bas, dans le plan du drapeau ; W : la normale du drapeau
      for (const s of [-1, 1]) {
        const z = ZP + s * 1.45, a = [XP - 0.1, 4.55, z], al = 0.5, be = 0.6, l = 1.8;
        const U = new THREE.Vector3(-Math.cos(be) * Math.cos(al), Math.sin(al), s * Math.sin(be) * Math.cos(al)), N = new THREE.Vector3(-Math.cos(be) * Math.sin(al), -Math.cos(al), s * Math.sin(be) * Math.sin(al));
        const Hn = N.clone().negate(), W = new THREE.Vector3().crossVectors(U, Hn).normalize(), base = new THREE.Matrix4().makeBasis(U, Hn, W);
        const b = [a[0] + U.x * l, a[1] + U.y * l, a[2] + U.z * l];
        L.push(manche(a, b, 0.024, '#d8d8d8'), B(0.1, 0.1, 0.1, '#9a8a5a', XP - 0.05, 4.55, z), S(0.045, '#c9a55a', b[0] + U.x * 0.04, b[1] + U.y * 0.04, b[2] + U.z * 0.04));
        const centre = d => [a[0] + U.x * d + N.x * 0.36, a[1] + U.y * d + N.y * 0.36, a[2] + U.z * d + N.z * 0.36];
        if (s < 0) [['#2b4ea2', 0.62], ['#f4f1ea', 0.95], ['#d23a3a', 1.28]].forEach(([c, d]) => { const [cx, cy, cz] = centre(d + 0.165); L.push(deplacer(B(0.33, 0.66, 0.025, c).applyMatrix4(base), cx, cy, cz)); });
        else {
          const [cx, cy, cz] = centre(1.11), envers = new THREE.Matrix4().makeBasis(U.clone().negate(), Hn, W.clone().negate());
          const k = atlas.poser(132, 88, (c, Wd, Hd) => {
            c.fillStyle = '#1f3c96'; c.fillRect(0, 0, Wd, Hd); c.fillStyle = '#f2c230';
            for (let i = 0; i < 12; i++) {
              const t = i / 12 * Math.PI * 2, x0 = Wd / 2 + Math.sin(t) * Hd * 0.33, y0 = Hd / 2 - Math.cos(t) * Hd * 0.33;
              c.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 2.4 : 5.6, u = j / 10 * Math.PI * 2; c.lineTo(x0 + Math.sin(u) * r, y0 - Math.cos(u) * r); } c.fill();
            }
          }, 0.001, 0.001, cx, -2, cz, 0);
          atlas.copie(k, new THREE.PlaneGeometry(0.99, 0.66).applyMatrix4(base).translate(cx + W.x * 0.006, cy + W.y * 0.006, cz + W.z * 0.006));
          atlas.copie(k, new THREE.PlaneGeometry(0.99, 0.66).applyMatrix4(envers).translate(cx - W.x * 0.006, cy - W.y * 0.006, cz - W.z * 0.006));
        }
      }
      // le campanile sur le faîtage, côté fronton : quatre poteaux, la poutre de la cloche (la cloche : ecole.js), un toit
      // pointu d'ardoise, la girouette
      const xk = XP + 1.4;
      for (const [dx, dz] of [[-0.42, -0.42], [0.42, -0.42], [-0.42, 0.42], [0.42, 0.42]]) L.push(B(0.1, 1.75, 0.1, BOIS2, xk + dx, 11.75, ZP + dz));
      L.push(B(1.0, 0.1, 0.1, '#5a3f2b', xk, 12.56, ZP), B(1.04, 0.12, 1.04, BOIS2, xk, 12.66, ZP), B(1.0, 0.14, 1.0, BOIS2, xk, 10.95, ZP));
      L.push(C(0, 0.78, 0.78, 4, ARD, xk, 13.1, ZP, 'y', Math.PI / 4), B(0.03, 0.7, 0.03, '#2b2b30', xk, 13.8, ZP), B(0.55, 0.04, 0.03, '#2b2b30', xk, 13.92, ZP), C(0, 0.05, 0.12, 4, '#2b2b30', xk - 0.3, 13.92, ZP, 'x'));
      contact.jupe(XP - 0.1, ZP - PW / 2, XB, ZP + PW / 2, 1.5, 0.45);
    }
    contact.jupe(XF, ZN, XB, ZS, 1.6, 0.5);
    plan.push({ t: 'b', x0: XF, z0: ZN, x1: XB, z1: ZS }, { t: 'b', x0: XP, z0: ZP - PW / 2, x1: XF, z1: ZP + PW / 2 });

    /* -- le préau, contre le mur du sud : une dalle, quatre colonnes de fonte, la poutre, un toit d'ardoise à un pan, le
       dessous en planches ; dessous, deux bancs, la rangée de portemanteaux (des manteaux, des sacs), un panneau de liège
       couvert de dessins */
    {
      const x0 = 122.0, x1 = 133.0, z0 = -12.95, z1 = -8.65, xc = (x0 + x1) / 2;
      L.push(B(x1 - x0, 0.12, z1 - z0, '#8f8a80', xc, 0.06, (z0 + z1) / 2));
      for (const x of [x0 + 0.3, 125.9, 129.5, x1 - 0.3]) L.push(C(0.075, 0.095, 2.95, 8, FER, x, 1.6, z0 + 0.2), C(0.13, 0.13, 0.12, 8, FER, x, 3.06, z0 + 0.2), C(0.12, 0.12, 0.1, 8, FER, x, 0.17, z0 + 0.2));
      L.push(B(x1 - x0, 0.24, 0.2, '#5e4a36', xc, 3.18, z0 + 0.2));
      const a = Math.atan2(0.55, 4.9);
      L.push(Bx(x1 - x0 + 0.6, 0.14, 5.0, ARD2, xc, 3.4, -10.95, -a), Bx(x1 - x0 + 0.4, 0.03, 4.8, BOIS2, xc, 3.31, -10.95, -a));
      for (const x of [124.6, 129.0]) {
        L.push(B(2.6, 0.06, 0.4, BOIS, x, 0.48, -9.1), B(2.6, 0.32, 0.05, BOIS, x, 0.78, -8.92));
        for (const dx of [-1.1, 1.1]) L.push(B(0.06, 0.45, 0.38, FER, x + dx, 0.27, -9.1));
      }
      L.push(B(9.6, 0.12, 0.04, BOIS, xc, 1.42, -8.66));
      const MANTEAUX = ['#c0392b', '#2e86de', '#f1c40f', '#8e44ad', '#16a085', '#e67e22', '#e84393', '#2c3e50'];
      for (let i = 0; i < 26; i++) {
        const x = x0 + 0.95 + i * 0.36;
        D.push(B(0.03, 0.08, 0.06, '#c9a55a', x, 1.38, -8.63));
        if (i % 3 === 1) D.push(B(0.3, 0.55, 0.1, MANTEAUX[i % 8], x, 1.08, -8.6)); // un manteau
        else if (i % 5 === 3) D.push(B(0.24, 0.3, 0.1, MANTEAUX[(i + 3) % 8], x, 1.17, -8.6)); // un sac
      }
      // le panneau de liège et ses dessins (des feuilles de couleur)
      L.push(B(2.2, 1.0, 0.04, '#b98a55', 131.3, 2.15, -8.64));
      for (let i = 0; i < 10; i++) D.push(B(0.36, 0.27, 0.01, ['#f7f3ea', '#fdf2c7', '#e8f2fb', '#fbe3e8'][i % 4], 130.45 + (i % 5) * 0.42, 1.9 + Math.floor(i / 5) * 0.42 + (i % 2) * 0.04, -8.615));
      for (let i = 0; i < 10; i++) D.push(B(0.16, 0.12, 0.005, ['#e74c3c', '#27ae60', '#f39c12', '#2980b9', '#8e44ad'][i % 5], 130.45 + (i % 5) * 0.42 + 0.03, 1.9 + Math.floor(i / 5) * 0.42 + 0.02, -8.61));
      contact.tache(xc, -10.8, 6.5, 2.6, 0.32);
    }

    /* -- le coin des petits : le sol souple ; le portique et ses deux balançoires (les sièges et les chaînes : ecole.js) ;
       la structure à toboggan (l'escalier, la plateforme, son toit, le toboggan) ; deux jeux à ressort (les ressorts : le
       jeu lui-même, qui se balance, est dans ecole.js) ; le bac à sable */
    L.push(B(11.0, 0.03, 9.4, '#4f8a4a', 120.6, 0.045, -18.2), B(2.6, 0.032, 4.6, '#b8463a', 116.6, 0.046, -16.5), B(2.0, 0.032, 2.0, '#3f6fa8', 120.5, 0.047, -20.9));
    const XS = 116.6, YS = 2.25, ZB = [-15.75, -17.25];
    L.push(C(0.07, 0.07, 4.3, 8, BOIS2, XS, YS, -16.5, 'z'));
    for (const z of [-14.55, -18.45]) {
      L.push(manche([XS, YS + 0.05, z], [XS - 1.15, 0, z], 0.065, BOIS2), manche([XS, YS + 0.05, z], [XS + 1.15, 0, z], 0.065, BOIS2), B(1.3, 0.07, 0.07, BOIS2, XS, 0.85, z));
      contact.tache(XS, z, 1.3, 0.35, 0.25);
    }
    for (const z of ZB) for (const dz of [-0.2, 0.2]) L.push(B(0.06, 0.06, 0.06, '#5d5d63', XS, YS - 0.08, z + dz));
    const TB = { x: 121.0, z: -15.6, y: 1.06 };
    L.push(B(1.25, 0.08, 1.25, BOIS, TB.x, TB.y, TB.z));
    for (const [dx, dz] of [[-0.58, -0.58], [0.58, -0.58], [-0.58, 0.58], [0.58, 0.58]]) L.push(B(0.1, 2.55, 0.1, BOIS2, TB.x + dx, 1.27, TB.z + dz));
    L.push(C(0, 1.05, 0.85, 4, ROUGE, TB.x, 2.95, TB.z, 'y', Math.PI / 4), B(1.24, 0.58, 0.04, VERT, TB.x, 1.42, TB.z - 0.6), B(1.24, 0.58, 0.04, VERT, TB.x, 1.42, TB.z + 0.6));
    D.push(C(0.16, 0.16, 0.03, 12, JAUNE, TB.x, 1.42, TB.z - 0.63, 'z'), C(0.16, 0.16, 0.03, 12, '#e84393', TB.x, 1.42, TB.z + 0.63, 'z'));
    for (let k = 0; k < 5; k++) L.push(B(0.32, 0.05, 0.66, BOIS, 118.86 + 0.32 * k + 0.16, 0.21 * (k + 1) - 0.025, TB.z));
    for (const s of [-1, 1]) L.push(manche([118.7, 0.02, TB.z + s * 0.36], [120.42, 1.1, TB.z + s * 0.36], 0.04, BOIS2), manche([118.7, 0.8, TB.z + s * 0.38], [120.42, 1.85, TB.z + s * 0.38], 0.025, JAUNE), B(0.05, 0.8, 0.05, BOIS2, 118.72, 0.4, TB.z + s * 0.38));
    {
      const a = Math.atan2(TB.y - 0.22, 2.8), l = Math.hypot(2.8, TB.y - 0.22), cx = TB.x + 0.6 + 1.4, cy = (TB.y + 0.22) / 2 + 0.02;
      L.push(Bz(l, 0.05, 0.56, JAUNE, cx, cy, TB.z, -a), Bz(l, 0.16, 0.04, JAUNE, cx, cy + 0.08, TB.z - 0.3, -a), Bz(l, 0.16, 0.04, JAUNE, cx, cy + 0.08, TB.z + 0.3, -a));
      L.push(B(0.7, 0.05, 0.56, JAUNE, 124.75, 0.2, TB.z), B(0.7, 0.14, 0.04, JAUNE, 124.75, 0.27, TB.z - 0.3), B(0.7, 0.14, 0.04, JAUNE, 124.75, 0.27, TB.z + 0.3));
      for (const s of [-1, 1]) L.push(B(0.07, 0.62, 0.07, BOIS2, 123.0, 0.31, TB.z + s * 0.24), B(0.06, 0.2, 0.06, BOIS2, 124.75, 0.1, TB.z + s * 0.24));
      contact.tache(122.6, TB.z, 2.8, 0.9, 0.28);
    }
    const RESSORTS = [{ x: 119.4, z: -20.4, h: -Math.PI / 2, y: 0.66 }, { x: 121.6, z: -21.6, h: -Math.PI / 2, y: 0.66 }];
    for (const r of RESSORTS) {
      L.push(C(0.3, 0.3, 0.04, 12, '#5a5a60', r.x, 0.07, r.z));
      for (let k = 0; k < 6; k++) L.push(C(0.1, 0.1, 0.035, 10, '#c0392b', r.x, 0.13 + k * 0.065, r.z));
    }
    {
      const x = 124.7, z = -19.7;
      for (const s of [-1, 1]) L.push(B(2.6, 0.3, 0.14, BOIS, x, 0.15, z + s * 1.23), B(0.14, 0.3, 2.6, BOIS, x + s * 1.23, 0.15, z));
      L.push(B(2.34, 0.2, 2.34, '#d9c28b', x, 0.12, z), C(0.24, 0.32, 0.22, 8, '#cdb67e', x + 0.45, 0.32, z - 0.5), C(0.06, 0.09, 0.18, 6, '#cdb67e', x + 0.32, 0.5, z - 0.38), C(0.06, 0.09, 0.18, 6, '#cdb67e', x + 0.6, 0.5, z - 0.6));
      D.push(C(0.09, 0.07, 0.14, 8, ROUGE, x - 0.6, 0.29, z + 0.55), C(0.08, 0.06, 0.13, 8, '#2e86de', x + 0.7, 0.29, z + 0.6), B(0.04, 0.03, 0.42, JAUNE, x - 0.3, 0.24, z + 0.1, 0.6), B(0.14, 0.02, 0.1, JAUNE, x - 0.18, 0.24, z + 0.28, 0.6));
      contact.jupe(x - 1.3, z - 1.3, x + 1.3, z + 1.3, 0.4, 0.25);
    }

    /* -- le potager (deux bacs de bois, des choux, des poireaux, un arrosoir) et la cabane des jeux, dans le coin sud-ouest */
    for (const x of [118.3, 120.6]) {
      L.push(B(2.0, 0.4, 0.9, BOIS, x, 0.2, -9.4), B(1.88, 0.05, 0.78, '#6f5238', x, 0.42, -9.4));
      for (let i = 0; i < 4; i++) D.push(S(0.13, ['#5d8a36', '#6f9a3e', '#4f7a32'][i % 3], x - 0.7 + i * 0.47, 0.52, -9.4, 1, 0.8, 1, 1));
      for (let i = 0; i < 6; i++) D.push(C(0.018, 0.02, 0.3, 4, '#7fae5a', x - 0.75 + i * 0.3, 0.6, -9.12));
    }
    D.push(C(0.11, 0.12, 0.2, 8, '#2f7d4a', 121.9, 0.14, -9.9), manche([121.98, 0.16, -9.9], [122.25, 0.3, -9.9], 0.015, '#2f7d4a'));
    L.push(B(1.9, 2.0, 2.0, BOIS2, 115.9, 1.0, -9.75), Bx(2.3, 0.08, 2.5, ARD2, 115.9, 2.12, -9.75, -0.12), B(0.8, 1.7, 0.04, '#5a3f2b', 115.9, 0.88, -10.77), B(0.5, 0.4, 0.04, '#2f3c4f', 115.2, 1.4, -10.77));
    D.push(S(0.03, '#c9a55a', 116.2, 0.9, -10.8));
    contact.jupe(114.95, -10.75, 116.85, -8.75, 0.6, 0.35);

    /* -- les tilleuls, nus en décembre (arbres.js : leurs rameaux rouges, l'enveloppe de leurs brindilles, que le vent
       balance) ; un banc rond autour du premier, une grille de fonte au pied du second */
    const tilleul = (X, Z) => {
      planter('tilleul', X, 0, Z, 9, { R: 3.4 });
      contact.tache(X, Z, 3.0, 3.0, 0.2);
      plan.push({ t: 'a', x: X, z: Z, r: 2.6 });
    };
    const T1 = { x: 118.6, z: -37.0 }, T2 = { x: 129.4, z: -18.4 };
    tilleul(T1.x, T1.z); tilleul(T2.x, T2.z);
    for (let i = 0; i < 8; i++) {
      const a = (i + 0.5) / 8 * Math.PI * 2, r = 1.15;
      L.push(B(0.42, 0.05, 0.92, BOIS, T1.x + Math.cos(a) * r, 0.42, T1.z + Math.sin(a) * r, -a), B(0.06, 0.4, 0.06, FER, T1.x + Math.cos(a) * (r + 0.1), 0.2, T1.z + Math.sin(a) * (r + 0.1)));
    }
    L.push(C(0.8, 0.8, 0.02, 16, FER, T2.x, 0.05, T2.z));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI; D.push(B(1.55, 0.015, 0.03, '#1f2a25', T2.x, 0.065, T2.z, a)); }

    /* -- les bancs contre la façade, la jardinière de pierre */
    const BANCS = [{ x: 132.35, z: -21.0, h: -Math.PI / 2 }, { x: 132.35, z: -31.4, h: -Math.PI / 2 }];
    for (const b of BANCS) {
      L.push(B(0.42, 0.06, 1.9, BOIS, b.x, 0.45, b.z), B(0.05, 0.38, 1.9, BOIS, b.x + 0.22, 0.78, b.z));
      for (const dz of [-0.8, 0.8]) L.push(B(0.42, 0.44, 0.06, FER, b.x + 0.02, 0.22, b.z + dz));
      contact.tache(b.x, b.z, 0.5, 1.1, 0.25);
    }
    L.push(B(0.62, 0.5, 1.8, MOEL, 132.5, 0.25, -16.5), B(0.7, 0.06, 1.88, APPUI, 132.5, 0.53, -16.5), B(0.5, 0.04, 1.68, '#6f5238', 132.5, 0.5, -16.5));
    for (let i = 0; i < 3; i++) L.push(S(0.32, ['#4f7a32', '#5d8a36', '#3f6a2a'][i], 132.5, 0.78, -17.1 + i * 0.6, 1, 0.8, 1, 1));

    /* -- peint au sol : la marelle (de la Terre au Ciel, ses chiffres), l'escargot, des points de couleur, le terrain (ses
       lignes jaunes, son rond central) ; le but et son filet, le panier de basket contre le mur du nord */
    const MARELLE = { x: 116.0, z0: -23.55, p: 0.55 };
    {
      const { x, z0, p } = MARELLE, w = 0.3, cases = [[0], [0], [0], [-1, 1], [0], [-1, 1]];
      cases.forEach((c, i) => {
        const za = z0 - i * p, zb = za - p, lg = c.length > 1 ? 0.6 : 0.3;
        trait(x - lg, za, x + lg, za, 0.05, BLANC); trait(x - lg, zb, x + lg, zb, 0.05, BLANC);
        trait(x - lg, za, x - lg, zb, 0.05, BLANC); trait(x + lg, za, x + lg, zb, 0.05, BLANC);
        if (c.length > 1) trait(x, za, x, zb, 0.05, BLANC);
      });
      const zc = z0 - 6 * p;
      cercle(x, zc, 0.6, 0.05, BLANC, 10, Math.PI, Math.PI * 2);
      trait(x - 0.45, z0 + 0.15, x + 0.45, z0 + 0.15, 0.04, JAUNE); // la ligne de la Terre
      // les chiffres et le Ciel : une bande de l'atlas, une case par chiffre
      const k = atlas.poser(360, 40, (c, W, H) => {
        c.clearRect(0, 0, W, H); c.fillStyle = '#f4efe2'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = 'bold 30px Arial, sans-serif';
        for (let i = 0; i < 8; i++) c.fillText(String(i + 1), 20 + i * 40, 22);
        c.font = 'bold 22px Arial, sans-serif'; c.fillText('CIEL', 340, 22);
      }, 0.001, 0.001, x, -2, z0, 0);
      const num = (i, cx, cz, w3) => atlas.copie(k, new THREE.PlaneGeometry(w3, 0.26).rotateX(-Math.PI / 2).translate(cx, 0.053, cz), i * 40 / 360, (i * 40 + (i === 8 ? 80 : 40)) / 360);
      [[0, x, 0], [1, x, 1], [2, x, 2], [3, x - 0.3, 3], [4, x + 0.3, 3], [5, x, 4], [6, x - 0.3, 5], [7, x + 0.3, 5]].forEach(([i, cx, r]) => num(i, cx, z0 - (r + 0.5) * p, 0.26));
      num(8, x, zc - 0.3, 0.52);
    }
    const ESCARGOT = { x: 123.0, z: -36.6 };
    {
      const n = 64;
      for (let i = 0; i < n; i++) {
        const t0 = i / n, t1 = (i + 1) / n, a0 = t0 * Math.PI * 4.6, a1 = t1 * Math.PI * 4.6, r0 = 1.5 - 1.25 * t0, r1 = 1.5 - 1.25 * t1;
        trait(ESCARGOT.x + Math.cos(a0) * r0, ESCARGOT.z + Math.sin(a0) * r0, ESCARGOT.x + Math.cos(a1) * r1, ESCARGOT.z + Math.sin(a1) * r1, 0.05, BLANC);
        if (i % 4 === 0 && i < n - 8) trait(ESCARGOT.x + Math.cos(a0) * r0, ESCARGOT.z + Math.sin(a0) * r0, ESCARGOT.x + Math.cos(a0) * (r0 - 0.3), ESCARGOT.z + Math.sin(a0) * (r0 - 0.3), 0.04, BLANC);
      }
      L.push(C(0.22, 0.22, 0.012, 12, ROUGE, ESCARGOT.x, 0.046, ESCARGOT.z));
    }
    {
      const COUL = [ROUGE, JAUNE, '#3f7fc0', VERT];
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) L.push(C(0.2, 0.2, 0.012, 12, COUL[(i + j) % 4], 127.6 + i * 0.6, 0.046, -14.4 - j * 0.6));
    }
    const TERRAIN = { x0: 125.6, x1: 131.6, z0: -38.85, z1: -25.8 };
    {
      const { x0, x1, z0, z1 } = TERRAIN, zm = (z0 + z1) / 2;
      trait(x0, z0, x0, z1, 0.06, JAUNE); trait(x1, z0, x1, z1, 0.06, JAUNE); trait(x0, z1, x1, z1, 0.06, JAUNE); trait(x0, zm, x1, zm, 0.06, JAUNE);
      cercle((x0 + x1) / 2, zm, 1.0, 0.06, JAUNE, 18);
      cercle((x0 + x1) / 2, z0, 1.6, 0.06, JAUNE, 9, 0, Math.PI);
    }
    const BUT = { x: 128.6, z: -38.9, l: 2.0, h: 1.2 };
    {
      const { x, z, l, h } = BUT;
      for (const s of [-1, 1]) L.push(B(0.07, h, 0.07, '#f1f1ee', x + s * l / 2, h / 2, z), B(0.05, h, 0.05, '#f1f1ee', x + s * l / 2, h / 2, z - 0.22), B(0.05, 0.05, 0.24, '#f1f1ee', x + s * l / 2, h, z - 0.11));
      L.push(B(l + 0.07, 0.07, 0.07, '#f1f1ee', x, h, z));
      for (let i = 0; i <= 10; i++) D.push(B(0.012, h, 0.012, '#d9dcd8', x - l / 2 + i * l / 10, h / 2, z - 0.24));
      for (let i = 1; i <= 4; i++) D.push(B(l, 0.012, 0.012, '#d9dcd8', x, i * h / 5, z - 0.24));
      for (let i = 0; i <= 10; i++) D.push(B(0.012, 0.012, 0.24, '#d9dcd8', x - l / 2 + i * l / 10, h, z - 0.12));
    }
    {
      const x = 120.6, z = -39.1;
      L.push(B(1.1, 0.74, 0.05, '#f1f1ee', x, 2.85, z), B(0.42, 0.3, 0.052, ROUGE, x, 2.72, z), B(0.36, 0.24, 0.054, '#f1f1ee', x, 2.72, z));
      L.push(teinter(new THREE.TorusGeometry(0.22, 0.016, 4, 14).rotateX(Math.PI / 2).translate(x, 2.55, z + 0.27), '#d35400'), B(0.04, 0.04, 0.12, '#d35400', x, 2.55, z + 0.06));
      D.push(C(0.21, 0.14, 0.36, 8, '#eeeeea', x, 2.36, z + 0.27, 'y', 0, 0));
    }

    /* -- dehors : les barrières devant le portail (un sas qui s'ouvre vers la place), la plaque de l'école sur un pilier du
       portail, le panneau d'affichage ; les passages piétons de la départementale (devant la rue de la place) et de la
       rue de la place (à l'entrée de la place) ; les panneaux « École » (enfants) sur les routes qui y mènent et ceux des
       passages piétons */
    const BARRIERES = [-30.55, -35.45];
    for (const z of BARRIERES) {
      const xa = 112.3, xb = 114.2, VB = '#2f6b3a';
      L.push(manche([xa, 1.0, z], [xb, 1.0, z], 0.025, VB), manche([xa, 0.3, z], [xb, 0.3, z], 0.025, VB));
      for (const x of [xa, xb]) L.push(B(0.05, 1.02, 0.05, VB, x, 0.51, z));
      for (let x = xa + 0.12; x < xb - 0.05; x += 0.12) D.push(B(0.015, 0.7, 0.015, VB, x, 0.65, z));
      L.push(B(0.56, 0.34, 0.03, '#f4f1ea', (xa + xb) / 2, 0.66, z), B(0.6, 0.38, 0.025, ROUGE, (xa + xb) / 2, 0.66, z));
      contact.tache((xa + xb) / 2, z, 1.0, 0.2, 0.2);
    }
    atlas.poser(192, 132, (c, W, H) => {
      c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(0, 0, W, H, 14); c.fill();
      c.fillStyle = '#1f3f8a'; c.beginPath(); c.roundRect(5, 5, W - 10, H - 10, 11); c.fill();
      c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.roundRect(10, 10, W - 20, H - 20, 8); c.stroke();
      c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = 'bold 30px Georgia, serif'; c.fillText('ÉCOLE', W / 2, 36);
      c.font = 'bold 21px Georgia, serif'; c.fillText('DES TILLEULS', W / 2, 68);
      c.font = '13px Georgia, serif'; c.fillText('maternelle et élémentaire', W / 2, 98);
    }, 0.52, 0.36, XG - 0.29, 1.55, PZ0 + 0.3, -Math.PI / 2);
    {
      const x = 113.9, z = -29.35;
      L.push(B(0.1, 0.95, 1.15, '#2f5d50', x, 1.4, z), C(0.035, 0.035, 0.95, 6, '#2f5d50', x, 0.47, z - 0.4), C(0.035, 0.035, 0.95, 6, '#2f5d50', x, 0.47, z + 0.4), B(0.14, 0.06, 1.2, '#24473d', x, 1.9, z));
      vitresB.push(B(0.01, 0.82, 1.02, '#3a5068', x - 0.065, 1.4, z));
      atlas.poser(224, 180, (c, W, H) => {
        c.fillStyle = '#b98a55'; c.fillRect(0, 0, W, H);
        for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(90,60,30,${0.1 + (i % 5) * 0.03})`; c.fillRect((i * 37) % W, (i * 53) % H, 2, 2); }
        const feuille = (x0, y0, w, h, r, fond) => { c.save(); c.translate(x0 + w / 2, y0 + h / 2); c.rotate(r); c.fillStyle = fond; c.fillRect(-w / 2, -h / 2, w, h); c.restore(); };
        feuille(10, 12, 92, 120, -0.03, '#fbf8f0');
        c.fillStyle = '#2b2b30'; c.font = 'bold 16px Georgia, serif'; c.textAlign = 'center'; c.fillText('Menu', 56, 34);
        c.fillStyle = '#6a6a72'; for (let i = 0; i < 6; i++) c.fillRect(22, 46 + i * 13, 50 + (i * 17) % 22, 3);
        feuille(112, 10, 100, 76, 0.04, '#fdf2c7');
        c.fillStyle = '#2b2b30'; c.font = 'bold 14px Georgia, serif'; c.fillText('Garderie', 162, 32);
        c.font = '12px Georgia, serif'; c.fillText('7 h 30 · 8 h 30', 162, 52); c.fillText('16 h 30 · 18 h 30', 162, 70);
        feuille(116, 96, 92, 72, -0.05, '#ffffff');
        c.fillStyle = '#f1c40f'; c.beginPath(); c.arc(140, 116, 10, 0, 7); c.fill();
        c.fillStyle = '#c0392b'; c.fillRect(160, 124, 30, 24); c.fillStyle = '#8e2a3b'; c.beginPath(); c.moveTo(156, 125); c.lineTo(175, 108); c.lineTo(194, 125); c.fill();
        c.fillStyle = '#27ae60'; c.fillRect(120, 150, 84, 6);
        for (const [px, py] of [[56, 14], [162, 12], [162, 98]]) { c.fillStyle = '#c0392b'; c.beginPath(); c.arc(px, py, 3, 0, 7); c.fill(); }
      }, 0.98, 0.79, x - 0.06, 1.4, z, -Math.PI / 2);
    }
    // les passages piétons : des bandes blanches de 50 cm, dans l'axe de la chaussée
    for (let z = 7.45; z < 12.6; z += 1.0) L.push(B(2.5, 0.01, 0.5, BLANC, 101.5, 0.04, z));
    for (let x = 92.75; x < 97.4; x += 1.0) L.push(B(0.5, 0.01, 2.4, BLANC, x, 0.036, -27.0));
    // les panneaux : un dessin de l'atlas pour chaque sorte, recopié ; le dos gris, le poteau
    // (renversables : mobilier.js ; leur boîte posée plus tard, POTEAUX)
    const panneauX = (k, w, h, x, y, z, rot, tri) => {
      const it = renversable('panneau', x - Math.sin(rot) * 0.04, z - Math.cos(rot) * 0.04);
      if (k.premier) { k.premier = false; it.face(k.g); } else { const gf = new THREE.PlaneGeometry(w, h).rotateY(rot).translate(x, y, z); it.face(gf); atlas.copie(k, gf); }
      const g = tri ? new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-w / 2, -h / 2, 0, 0, h / 2, 0, w / 2, -h / 2, 0], 3)) : new THREE.PlaneGeometry(w * 0.96, h * 0.96);
      g.computeVertexNormals(); g.rotateY(rot + Math.PI); g.translate(x - Math.sin(rot) * 0.02, y, z - Math.cos(rot) * 0.02);
      L.push(...it.geos(teinter(g, '#8d9196'), C(0.04, 0.04, y, 6, '#b9bcc2', x - Math.sin(rot) * 0.04, y / 2, z - Math.cos(rot) * 0.04)));
      return [x, z, it];
    };
    const POTEAUX = [];
    {
      const SIGNES = [[99.0, -5.6, 0], [84.5, 6.1, -Math.PI / 2], [119.5, 13.95, Math.PI / 2]];
      const k = atlas.poser(128, 112, (c, W, H) => {
        c.clearRect(0, 0, W, H);
        const tri = (m, f) => { c.beginPath(); c.moveTo(W / 2, m); c.lineTo(W - m * 1.15, H - m * 0.6); c.lineTo(m * 1.15, H - m * 0.6); c.closePath(); c.fillStyle = f; c.fill(); };
        tri(2, '#c8202a'); tri(15, '#ffffff');
        // deux enfants qui marchent, le plus grand tient le plus petit par la main
        c.fillStyle = '#1d1d1d';
        const enfant = (x, y, k) => { c.beginPath(); c.arc(x, y - 22 * k, 5 * k, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - 4 * k, y - 16 * k); c.lineTo(x + 5 * k, y - 16 * k); c.lineTo(x + 4 * k, y - 2 * k); c.lineTo(x + 9 * k, y + 12 * k); c.lineTo(x + 4 * k, y + 13 * k); c.lineTo(x, y + 3 * k); c.lineTo(x - 5 * k, y + 13 * k); c.lineTo(x - 9 * k, y + 11 * k); c.lineTo(x - 4 * k, y - 2 * k); c.closePath(); c.fill(); };
        enfant(56, 78, 1.05); enfant(78, 82, 0.82);
        c.lineWidth = 3; c.strokeStyle = '#1d1d1d'; c.beginPath(); c.moveTo(61, 68); c.lineTo(73, 72); c.stroke();
      }, 0.9, 0.79, SIGNES[0][0], 2.25, SIGNES[0][1], SIGNES[0][2]);
      k.premier = true;
      for (const [x, z, r] of SIGNES) POTEAUX.push(panneauX(k, 0.9, 0.79, x, 2.25, z, r, true));
      const kp = atlas.poser(96, 96, (c, W, H) => {
        c.fillStyle = '#1f5fae'; c.beginPath(); c.roundRect(0, 0, W, H, 8); c.fill();
        c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(W / 2, 10); c.lineTo(W - 10, H - 12); c.lineTo(10, H - 12); c.closePath(); c.fill();
        c.fillStyle = '#1d1d1d'; for (let i = 0; i < 4; i++) c.fillRect(24 + i * 13, H - 22, 8, 6);
        c.beginPath(); c.arc(W / 2 + 2, 34, 5, 0, 7); c.fill();
        c.lineWidth = 4; c.strokeStyle = '#1d1d1d'; c.beginPath(); c.moveTo(W / 2 + 1, 40); c.lineTo(W / 2 - 2, 56); c.lineTo(W / 2 - 9, 68); c.moveTo(W / 2 - 2, 56); c.lineTo(W / 2 + 7, 68); c.moveTo(W / 2 - 8, 48); c.lineTo(W / 2 + 9, 47); c.stroke();
      }, 0.55, 0.55, 100.0, 2.35, 5.45, -Math.PI / 2);
      kp.premier = true;
      // (le passage piéton : sur le trottoir, à 70 cm de la bordure, le 13/12/2026 ; au ras de la chaussée, en z = 6,15 et 13,85,
      // un tracteur attelé reparti de travers après un freinage devant le passage le renversait du nez, et couché dans la
      // file il l'arrêtait jusqu'à l'équipe des services techniques : banc habillage)
      POTEAUX.push(panneauX(kp, 0.55, 0.55, 100.0, 2.35, 5.45, -Math.PI / 2), panneauX(kp, 0.55, 0.55, 103.0, 2.35, 14.55, Math.PI / 2));
    }

    finirPlaques(L);
    bati.push(...L);
    proches.push(...D);
    // les collisions, une fois les herbes semées : l'enceinte entière (on n'y entre jamais), le bâtiment (il arrête aussi la
    // caméra), les barrières, le panneau d'affichage, les poteaux des panneaux
    // (l'enceinte jusqu'au dos du mur sud et de son chaperon, en z = -8,15 : arrêtée en ECOLE.z1, elle laissait entrer de
    // 25 cm dans le mur depuis les jardins ; lissage du 09/12/2026)
    plusTard.push(() => {
      col.boite(ECOLE.x0, ECOLE.z0, ECOLE.x1, -8.15).haut = false;
      col.boite(XP - 0.1, ZN, XB, ZS).haut = true;
      for (const z of BARRIERES) col.boite(112.25, z - 0.08, 114.3, z + 0.08).h = 1.02; // (on les enjambe : saut.js)
      col.boiteC(113.9, -29.35, 0.2, 1.2);
      for (const [x, z, it] of POTEAUX) it.boite(col.boiteC(x, z, 0.15, 0.15));
    });

    /* -- ce que ecole.js fait vivre : le portail, la porte, l'horloge, la cloche, les fenêtres des classes, les jeux, les
       chemins dans la cour (des points de passage, voir ecole.js) et ceux qui ramènent les enfants chez eux */
    return {
      zone: ECOLE, parvis: PARVIS_E,
      portail: { x: XG, z: (PZ0 + PZ1) / 2, z0: PZ0, z1: PZ1, dehors: { x: 112.8, z: -33.0 }, dedans: { x: 116.1, z: -33.0 } },
      porte: { x: XP - 0.08, z: ZP, l: 1.8, h: 2.78, y: 0.51, dehors: { x: 131.6, z: ZP } },
      horloge: { x: XP - 0.11, y: HP + 1.15, z: ZP },
      cloche: { x: XP + 1.4, y: 12.5, z: ZP },
      classes: { x: XF - 0.012, fenetres: fenetresClasse, y0: 1.0, y1: 3.6, w: 1.5, ailes: [[ZS, ZP + PW / 2], [ZP - PW / 2, ZN]] },
      balancoires: ZB.map(z => ({ x: XS, y: YS - 0.08, z, L: 1.7, h: -Math.PI / 2 })),
      toboggan: { pied: { x: 118.35, z: TB.z }, bas0: { x: 118.75, z: TB.z }, haut: { x: 120.45, z: TB.z, y: TB.y + 0.04 }, assise: { x: 121.62, z: TB.z, y: TB.y + 0.04 }, fin: { x: 124.42, y: 0.25 }, bas: { x: 125.0, z: TB.z, y: 0.25 } },
      ressorts: RESSORTS, sable: { x: 124.7, z: -19.7, y: 0.22 }, marelle: MARELLE, escargot: ESCARGOT, terrain: TERRAIN, but: BUT,
      corde: { a: { x: 119.4, z: -24.6 }, b: { x: 123.2, z: -24.6 } }, ronde: { x: 121.6, z: -29.4, r: 1.35 }, billes: { x: 128.4, z: -20.6 },
      bancs: BANCS, rond: { x: T1.x, z: T1.z, r: 1.15, y: 0.42 }, chat: { x0: 126.8, x1: 132.0, z0: -23.6, z1: -14.4 },
      perchoirs: [{ x: 132.5, z: -16.0, y: 0.56 }, { x: 132.5, z: -17.0, y: 0.56 }, { x: 127.0, z: -13.1, y: 0.12 }, { x: 130.5, z: -13.1, y: 0.12 }],
      preau: { x0: 122.6, x1: 132.6, z0: -12.4, z1: -9.6 },
      // les points de passage de la cour (on va de l'un à l'autre, jamais à travers un jeu) et leurs liens
      noeuds: { G: [116.1, -33.0], A1: [124.4, -32.6], A2: [124.6, -27.0], H: [125.2, -25.0], D: [131.6, -24.8], Z1: [124.6, -23.0], M1: [118.3, -27.0], P1: [127.2, -22.4], P2: [127.4, -14.0], N1: [124.4, -37.9], E1: [132.0, -27.6] },
      liens: [['G', 'A1'], ['A1', 'A2'], ['A2', 'H'], ['H', 'D'], ['H', 'Z1'], ['A2', 'M1'], ['M1', 'G'], ['Z1', 'P1'], ['H', 'P1'], ['P1', 'D'], ['P1', 'P2'], ['A1', 'N1'], ['N1', 'G'], ['D', 'E1'], ['E1', 'A1']],
      // les chemins de la maison au portail (le premier point : devant chez soi ; le dernier : devant le portail)
      chemins: CHEMINS_ECOLE.map(c => c.map(([x, z]) => ({ x, z }))),
      // là où l'on traverse une rue (on attend qu'aucune voiture n'arrive) : la départementale, la rue de la place
      passages: [{ x0: 101.5, z0: 14.2, x1: 101.5, z1: 5.8 }, { x0: 98.3, z0: -27.0, x1: 92.3, z1: -26.8 }],
    };
  }

  yield 'chateau'; // (le chargement : main.js rend la main au navigateur, la barre avance)
  /* ------------------------------------------------------------ le château et sa colline (relief.js)
     La route du château part de la départementale (x = -176) et monte en 520 m (11 % au plus) jusqu'au plateau du
     sommet, parapets du côté du vide ; la route du tour, pavée, fait le tour du château ; les maisons du village la
     bordent, tournées vers lui (manoirs à tourelle, pans de bois, tuffeau), un belvédère au sud-est. Le château : corps
     de logis en tuffeau, grandes croisées, lucarnes à fronton, hautes cheminées, deux grosses tours rondes au sud
     (mâchicoulis, toits en poivrière), deux ailes et leur cour d'honneur au nord, fermée par un châtelet d'entrée ;
     jardins à la française, mur de clôture. Son propre tirage au sort (le reste du monde ne bouge pas). */
  /* Le village du château qui vit (Teddy, 25/11/2026 : « de l'activité au château : des gens, des voitures, des
     restaurants, des terrasses ») : le trottoir pavé tout autour de la route du tour (ouvert devant la route), l'enseigne
     et la terrasse des deux restaurants et du café (un platelage de bois, des jardinières aux deux bouts, des tables
     rondes et leurs chaises, l'assiette et le verre de chaque place, une carafe ou une bouteille, des parasols au bord de
     la rue, l'ardoise du menu près de la porte ; le passage devant la porte reste libre), des places de stationnement
     sur le trottoir (les voitures : main.js, GAREES). Appelé par chateau() une fois ses maisons posées ; son propre
     tirage au sort (le reste du monde ne bouge pas). Ce qui vit (les gens, les voitures qui roulent) : village.js. */
  function villageTerrasses(RESTOS, RF, jA, rBord, surf) {
    const CH = CHATEAU, Y = CH.y, rv = hasard(9157), V = villageChateau;
    // le trottoir pavé, du bord du tour aux façades
    {
      const p = [], n = 192, r0 = CH.tour + DEMI + 0.22, r1 = RF - 0.05, sauf = (DEMI + 0.7) / rBord;
      for (let k = 0; k < n; k++) {
        const a0 = k / n * Math.PI * 2, a1 = (k + 1) / n * Math.PI * 2;
        if (Math.abs(angle((a0 + a1) / 2 - jA)) < sauf) continue;
        const P = (r, a) => [CH.x + Math.cos(a) * r, Y + 0.035, CH.z + Math.sin(a) * r];
        p.push(...P(r0, a0), ...P(r1, a1), ...P(r1, a0), ...P(r0, a0), ...P(r0, a1), ...P(r1, a1));
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals();
      surf.push(teinter(g, '#bdb19b'));
    }
    // les réverbères (mêmes places que dans chateau()) : ni table ni voiture dessous
    const lampes = [];
    for (let k = 0; k < 12; k++) {
      const b = k / 12 * Math.PI * 2 + 0.2, x = CH.x + Math.cos(b) * (CH.tour + 4.6), z = CH.z + Math.sin(b) * (CH.tour + 4.6);
      if (procheRoute(x, z, 8).d >= 6.5) lampes.push([x, z]);
    }
    const presLampe = (x, z, d) => lampes.some(([lx, lz]) => Math.hypot(lx - x, lz - z) < d);
    const tourne = (h, lx, lz) => [lx * Math.cos(h) + lz * Math.sin(h), -lx * Math.sin(h) + lz * Math.cos(h)];
    for (const R of RESTOS) {
      const o = R.o;
      if (!o) continue;
      const w = o.w, xp = w * 0.33, P = (lx, av) => facade(o, lx, av), places = [], tables = [];
      enseigne(R.nom, P(-w * 0.14, 0.37), Y + 3.05, Math.min(5.8, w * 0.58), 0.54, R.c, '#f3e7c9');
      // le platelage et ses lames
      { const q = P(0, 1.55); bati.push(B(w - 0.5, 0.06, 2.9, '#8d7c66', q.x, Y + 0.03, q.z, o.rot)); }
      for (let k = 0; k < 9; k++) { const q = P(0, 0.25 + k * 0.32); bati.push(B(w - 0.5, 0.004, 0.025, '#6e5a44', q.x, Y + 0.062, q.z, o.rot)); }
      // les jardinières aux deux bouts, fleuries
      for (const sg of [-1, 1]) {
        const q = P(sg * (w / 2 - 0.3), 1.6);
        bati.push(B(0.42, 0.45, 2.5, '#6b4a30', q.x, Y + 0.25, q.z, o.rot), teinter(B(0.36, 0.3, 2.4, '#4f7a3a', q.x, Y + 0.6, q.z, o.rot), '#4f7a3a', T.feuillage));
        for (let k = 0; k < 6; k++) { const f = P(sg * (w / 2 - 0.3), 0.6 + k * 0.4); bati.push(S(0.08, ['#d23a4a', '#f4f1ea', '#e0457a'][Math.floor(rv() * 3)], f.x, Y + 0.78, f.z)); }
        col.boiteO(q.x, q.z, 0.42, 2.5, o.rot);
      }
      // les tables, deux rangs (sous le store, puis au bord de la rue sous les parasols), sauf devant la porte
      for (const av of [1.25, 2.55]) for (let lx = -w / 2 + 1.25; lx <= w / 2 - 1.2; lx += 2.05) {
        if (Math.abs(lx - xp) < 1.25) continue;
        const t = P(lx, av);
        if (presLampe(t.x, t.z, 1.4)) continue;
        bati.push(C(0.36, 0.36, 0.035, 12, '#ece5d8', t.x, Y + 0.74, t.z), C(0.03, 0.03, 0.72, 6, '#2d2d33', t.x, Y + 0.37, t.z), C(0.2, 0.22, 0.03, 8, '#2d2d33', t.x, Y + 0.015, t.z));
        tables.push({ x: t.x, z: t.z, y: Y, lx, av });
        for (const sg of [-1, 1]) {
          const c = P(lx + sg * 0.62, av), h = Math.atan2(t.x - c.x, t.z - c.z), fx = Math.sin(h), fz = Math.cos(h);
          bati.push(B(0.42, 0.05, 0.4, R.chaise, c.x, Y + 0.45, c.z, h), B(0.42, 0.42, 0.04, R.chaise, c.x - fx * 0.19, Y + 0.7, c.z - fz * 0.19, h));
          for (const [ax, az] of [[-0.17, -0.16], [0.17, -0.16], [-0.17, 0.16], [0.17, 0.16]]) { const [ox, oz] = tourne(h, ax, az); bati.push(B(0.03, 0.44, 0.03, '#2d2d33', c.x + ox, Y + 0.22, c.z + oz)); }
          // son couvert : l'assiette, le verre à sa droite
          const px = t.x + (c.x - t.x) * 0.36, pz = t.z + (c.z - t.z) * 0.36, [gx, gz] = tourne(h, -0.16, 0.06);
          bati.push(C(0.12, 0.12, 0.012, 10, '#fbfbfa', px, Y + 0.764, pz), C(0.028, 0.022, 0.1, 6, '#d6e6ea', px + gx, Y + 0.81, pz + gz));
          places.push({ x: c.x, z: c.z, h, y: Y });
        }
        if (rv() < 0.6) bati.push(C(0.045, 0.05, 0.24, 8, rv() < 0.5 ? '#3a1820' : '#cfe6f2', t.x, Y + 0.88, t.z));
        if (av > 2) bati.push(C(0.025, 0.025, 1.75, 5, '#e8e4dc', t.x, Y + 1.63, t.z), C(0, 1.25, 0.42, 8, R.c, t.x, Y + 2.68, t.z), C(1.25, 1.25, 0.06, 8, '#f3e7c9', t.x, Y + 2.46, t.z, 'y', 0, 0));
        col.boiteO(t.x, t.z, 1.9, 0.9, o.rot);
        contact.tache(t.x, t.z, 0.95, 0.95, 0.25, Y + 0.07);
      }
      // l'ardoise du menu, près de la porte
      {
        const q = P(xp + 1.05, 0.7), nx = Math.sin(o.rot), nz = Math.cos(o.rot);
        bati.push(B(0.62, 0.86, 0.05, '#6b4a30', q.x, Y + 0.55, q.z, o.rot));
        for (const sg of [-1, 1]) { const l = P(xp + 1.05 + sg * 0.26, 0.6); bati.push(B(0.04, 0.95, 0.04, '#6b4a30', l.x, Y + 0.47, l.z, o.rot)); }
        const titre = R.genre === 'bar' ? 'Le café' : 'Menu du jour', lignes = R.genre === 'bar' ? ['Café, thé, chocolat', 'Jus de pommes', 'Glaces', 'Gâteau maison'] : R.nom.startsWith('CRÊPERIE') ? ['Galettes', 'Crêpes', 'Cidre', 'Formule midi'] : ['Rillettes', 'Fouées', 'Tarte Tatin', 'Plat du jour'];
        atlas.poser(128, 176, (c, W, H) => {
          c.fillStyle = '#23272a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#8a6a48'; c.lineWidth = 8; c.strokeRect(4, 4, W - 8, H - 8);
          c.fillStyle = '#f2efe6'; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.font = 'italic bold 19px Georgia, serif'; c.fillText(titre, W / 2, 26);
          c.font = '14px Georgia, serif'; lignes.forEach((l, i) => c.fillText(l, W / 2, 58 + i * 26));
        }, 0.54, 0.74, q.x + nx * 0.03, Y + 0.56, q.z + nz * 0.03, o.rot);
        col.boiteC(q.x, q.z, 0.6, 0.6);
      }
      // (axes : la maison, pour passer de la façade, lx le long et av devant, au monde : village.js)
      V.restos.push({ nom: R.nom, genre: R.genre, places, tables, ac: R.ac, c: R.c, porte: { x: o.entree.x, z: o.entree.z, rot: o.entree.rot, y: Y }, axes: { x: o.x, z: o.z, d: o.d, rot: o.rot } });
    }
    // des places de stationnement sur le trottoir (un pavage plus sombre) : loin des terrasses, du belvédère, de la route,
    // des réverbères ; une voiture sur chacune, garée dans un sens ou dans l'autre
    const prises = RESTOS.filter(R => R.o).map(R => [R.ac, (R.o.w / 2 + 1.8) / RF]), choisis = [];
    const COUL = ['#8a3a32', '#2f4a6b', '#d8cfa6', '#5c6f8a', '#e9e6de', '#3b3f46', '#6c8f4e'];
    for (let a = -Math.PI; a < Math.PI && choisis.length < 6; a += 0.13) {
      const x = CH.x + Math.cos(a) * 36.4, z = CH.z + Math.sin(a) * 36.4;
      if (procheRoute(x, z, 12).d < 10 || Math.abs(angle(a - Math.PI / 4)) < 0.5 || presLampe(x, z, 3.6)) continue;
      if (prises.some(([b, l]) => Math.abs(angle(a - b)) < l) || choisis.some(b => Math.abs(angle(a - b)) < 0.62)) continue;
      choisis.push(a);
      const h = Math.atan2(-Math.sin(a), Math.cos(a)) + (rv() < 0.5 ? Math.PI : 0);
      surf.push(B(2.3, 0.05, 5.4, '#a89c88', x, Y + 0.03, z, h));
      // (la deuxième : une ancienne de collection, bordeaux à toit crème ; engins.js SPECIALES : sa couleur réservée)
      const cv = COUL[Math.floor(rv() * COUL.length)];
      V.garees.push([x, z, h, choisis.length === 2 ? '#7a2230' : cv, sol(x, z)]);
    }
  }
  const arbresChateau = []; // [x, z, type, y] : versés avec les autres arbres
  // le village du château qui vit (village.js) : ses restaurants et leurs terrasses (places assises, tables, porte), les
  // bancs du belvédère, les voitures garées sur les trottoirs (main.js : GAREES), les maisons
  const villageChateau = { restos: [], bancs: [], garees: [], maisons: [] };
  function chateau() {
    const rndMonde = rnd;
    rnd = hasard(7341);
    const R = TRACE, CH = CHATEAU, Y = CH.y;
    // un ruban le long de la route du château (décalages latéraux dg, dd ; à dy au-dessus de la chaussée)
    const ruban = (i0, i1, dg, dd, dy, couleur) => {
      const p = [];
      let av = null;
      for (let i = i0; ; i += 2) {
        const k = Math.min(i, i1), a = Math.max(0, k - 2), b = Math.min(R.n - 1, k + 2);
        let tx = R.x[b] - R.x[a], tz = R.z[b] - R.z[a];
        const l = Math.hypot(tx, tz); tx /= l; tz /= l;
        // (entre le cœur plat du monde et la grille fine, de 170 m du centre à z = ZONE.z1, la route passe sur les grandes
        // mailles du terrain, qui montent jusqu'à 8 cm au-dessus de son profil, côté ouest : l'herbe y couvrait le bord de
        // la chaussée et sa ligne de rive. Là, chaque bord se pose sur le terrain dessiné (2 cm sous `terrain`), à dy
        // au-dessus comme ailleurs ; 09/12/2026)
        const xg = R.x[k] - tz * dg, zg = R.z[k] + tx * dg, xd = R.x[k] - tz * dd, zd = R.z[k] + tx * dd;
        const cur = [xg, Math.max(R.y[k], terrain(xg, zg) - 0.02) + dy, zg, xd, Math.max(R.y[k], terrain(xd, zd) - 0.02) + dy, zd];
        if (av) {
          const A = av.slice(0, 3), Bb = av.slice(3), Cc = cur.slice(0, 3), D = cur.slice(3);
          for (const [u, v, w] of [[A, Bb, Cc], [Bb, D, Cc]]) {
            const ny = (v[2] - u[2]) * (w[0] - u[0]) - (v[0] - u[0]) * (w[2] - u[2]);
            p.push(...u, ...(ny >= 0 ? v : w), ...(ny >= 0 ? w : v));
          }
        }
        av = cur;
        if (k === i1) break;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      g.computeVertexNormals();
      return teinter(g, couleur);
    };
    // la chaussée s'arrête au bord du tour (pavé)
    let iFin = R.n - 1;
    while (iFin > 0 && Math.hypot(R.x[iFin] - CH.x, R.z[iFin] - CH.z) < CH.tour + DEMI + 0.2) iFin--;
    const surf = []; // (les surfaces du reste du monde sont déjà fusionnées : celles-ci ont leur maillage)
    // un enrobé net, ses deux lignes de rive, ses bas-côtés en gravier (Teddy, 24/11/2026 : « la route doit être propre
    // partout »)
    const ENROBE = '#4f5158';
    surf.push(ruban(0, iFin, -DEMI, DEMI, 0.045, ENROBE), ruban(0, iFin, DEMI, DEMI + 0.55, 0.035, '#cfc1a0'), ruban(0, iFin, -DEMI - 0.55, -DEMI, 0.035, '#cfc1a0'));
    surf.push(ruban(0, iFin - 4, DEMI - 0.34, DEMI - 0.2, 0.05, LIGNE), ruban(0, iFin - 4, -DEMI + 0.2, -DEMI + 0.34, 0.05, LIGNE));
    // le raccord avec le tour : du dernier profil de la route jusqu'au bord extérieur des pavés, qu'il épouse
    const jA = Math.atan2(R.z[iFin] - CH.z, R.x[iFin] - CH.x), rBord = CH.tour + DEMI;
    {
      const a = iFin - 2, b = iFin, l = Math.hypot(R.x[b] - R.x[a], R.z[b] - R.z[a]), tx = (R.x[b] - R.x[a]) / l, tz = (R.z[b] - R.z[a]) / l;
      for (const [dg, dd, dy, c] of [[-DEMI, DEMI, 0.045, ENROBE], [DEMI, DEMI + 0.55, 0.035, '#cfc1a0'], [-DEMI - 0.55, -DEMI, 0.035, '#cfc1a0']]) {
        const P = dlat => { const x = R.x[iFin] - tz * dlat, z = R.z[iFin] + tx * dlat; return [x, R.y[iFin] + dy, z]; };
        const surBord = q => { const dx = q[0] - CH.x, dz = q[2] - CH.z, k = rBord / Math.hypot(dx, dz); return [CH.x + dx * k, Y + dy, CH.z + dz * k]; };
        const A = P(dg), Bq = P(dd), Cq = surBord(A), Dq = surBord(Bq), p = [];
        for (const [u, v, w] of [[A, Bq, Cq], [Bq, Dq, Cq]]) {
          const ny = (v[2] - u[2]) * (w[0] - u[0]) - (v[0] - u[0]) * (w[2] - u[2]);
          p.push(...u, ...(ny >= 0 ? v : w), ...(ny >= 0 ? w : v));
        }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals();
        surf.push(teinter(g, c));
      }
    }
    plan.push({ t: 'l', pts: Array.from({ length: Math.ceil(R.n / 4) }, (_, k) => [R.x[Math.min(R.n - 1, k * 4)], R.z[Math.min(R.n - 1, k * 4)]]), c: '#8b857b', w: 6 });
    // parapets du côté du vide (là où le relief d'origine tombe sous la chaussée), en murets d'au moins 24 m (les
    // trous de moins de 16 m comblés) ; arbres du côté de la pente
    const vides = [1, -1].map(s => {
      const v = [];
      for (let i = 0; i < R.n; i++) {
        const a = Math.max(0, i - 2), b = Math.min(R.n - 1, i + 2), l = Math.hypot(R.x[b] - R.x[a], R.z[b] - R.z[a]);
        v.push(R.y[i] > 1.2 && avantRoute(R.x[i] - (R.z[b] - R.z[a]) / l * s * 10, R.z[i] + (R.x[b] - R.x[a]) / l * s * 10) < R.y[i] - 1.4);
      }
      const runs = (val, f) => { for (let i = 0; i < R.n;) { if (v[i] !== val) { i++; continue; } let j = i; while (j < R.n && v[j] === val) j++; f(i, j); i = j; } };
      runs(false, (i, j) => { if (i > 0 && j < R.n && j - i < 16) for (let k = i; k < j; k++) v[k] = true; });
      runs(true, (i, j) => { if (j - i < 24) for (let k = i; k < j; k++) v[k] = false; });
      return v;
    });
    let dernierArbre = -99;
    for (let i = 4; i < iFin; i += 2) {
      if (R.y[i] < 1.2) continue;
      const a = i - 2, b = i + 2, tx = (R.x[b] - R.x[a]) / Math.hypot(R.x[b] - R.x[a], R.z[b] - R.z[a]), tz = (R.z[b] - R.z[a]) / Math.hypot(R.x[b] - R.x[a], R.z[b] - R.z[a]);
      const cap = Math.atan2(tx, tz);
      // des balises blanches à bande noire au bord de la chaussée, tous les 28 m, en quinconce
      if (i % 28 === 0 && i > 80) for (const s of [1, -1]) {
        if (MAISONS_ROUTE.some(m => m.s === s && Math.abs(m.i - i) < 4)) continue; // l'allée d'une maison
        if (s > 0 && Math.abs(i - JC) < 14) continue; // (l'embranchement de la route de la coopérative : cooperative.js)
        const bx = R.x[i] - tz * s * (DEMI + 1.1), bz = R.z[i] + tx * s * (DEMI + 1.1), by = sol(bx, bz), it = renversable('balise', bx, bz); // (renversable : mobilier.js)
        bati.push(...it.geos(B(0.14, 1.0, 0.14, '#f1ece2', bx, by + 0.5, bz, cap), B(0.15, 0.2, 0.15, '#1d1d1d', bx, by + 0.78, bz, cap)));
        it.boite(col.boiteC(bx, bz, 0.2, 0.2));
      }
      for (const s of [1, -1]) {
        if (s > 0 && Math.abs(i - JC) < 14) continue; // (ni parapet ni arbre à l'embranchement de la route de la coopérative)
        const vide = vides[s > 0 ? 0 : 1][i];
        const px = R.x[i] - tz * s * 6.6, pz = R.z[i] + tx * s * 6.6;
        if (vide) bati.push(B(0.42, 0.78, 2.12, '#cdbf9f', px, R.y[i] + 0.33, pz, cap), B(0.52, 0.1, 2.12, APPUI, px, R.y[i] + 0.76, pz, cap));
        else if (i - dernierArbre > 16 && R.y[i] > 3 && !presMaison(R.x[i] - tz * s * 9.6, R.z[i] + tx * s * 9.6, 3)) {
          dernierArbre = i;
          const ax = R.x[i] - tz * s * 9.6, az = R.z[i] + tx * s * 9.6;
          arbresChateau.push([ax, az, pick(['chene', 'platane', 'chene']), sol(ax, az)]);
        }
      }
    }

    // les maisons de la route (choisies plus haut : MAISONS_ROUTE) : face à la route, sur un soubassement de pierre côté
    // pente ; une allée de gravier de la route à la porte, qui suit le sol ; la boîte aux lettres au bord de la route ; un
    // arbre au fond du jardin
    const allee = (pts, larg, c) => {
      for (let k = 1; k < pts.length; k++) {
        const a = pts[k - 1], b = pts[k], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
        // (tourné par son cap puis par sa pente, sa largeur à plat : la plus courte rotation depuis +z le penchait sur le
        // côté, autrement à chaque morceau, et le bord de l'un sortait du suivant ; 09/12/2026)
        const g = B(larg, 0.04, l + 0.08, c), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.asin(dy / l), Math.atan2(dx, dz), 0, 'YXZ'));
        g.applyQuaternion(q); bati.push(deplacer(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2));
      }
    };
    const rm = hasard(4405);
    for (const m of MAISONS_ROUTE) {
      const { x, z, y, w, d, h, rot, genre, i, s, tx, tz } = m, ENDUITS2 = ['#e6d4b0', '#ead9bb', '#e9d2a8'];
      maison({ x, z, y, w, d, h, rot, volets: genre === 1 ? null : VOLETS[Math.floor(rm() * VOLETS.length)], mur: genre === 1 ? ENDUITS2[Math.floor(rm() * 3)] : genre === 0 ? TUF : undefined,
        tourelle: genre === 0 && w >= 10, colombages: genre === 1, lucarnes: true });
      if (m.socle > 0.04) bati.push(B(w + 0.24, m.socle + 0.35, d + 0.24, '#b9a98b', x, y - (m.socle + 0.35) / 2, z, rot));
      const vx = Math.sin(rot), vz = Math.cos(rot), pts = [];
      // l'allée va droit à la porte (maison : la fenêtre du milieu du rez-de-chaussée, à gauche du milieu sur une façade de
      // deux), et monte au seuil par un perron de pierre quand le soubassement le met plus haut que le sol : l'allée de
      // naguère grimpait le soubassement en rampe, de 1 m parfois (09/12/2026). En repère de la maison (lx le long de la
      // façade, lz vers la route) : le seuil en lz = d / 2 + 0.42, à y ; les marches de 30 cm vers la route
      const nf = Math.max(1, Math.floor(w / 3.1)), xd = -w / 2 + (Math.floor(nf / 2) + 0.5) * w / nf, co = Math.cos(rot);
      const monde = (lx, lz) => [x + lx * co + lz * vx, z + lz * co - lx * vx], solL = (lx, lz) => sol(...monde(lx, lz));
      const e0 = d / 2 + 0.42;
      let nm = 0, hs = 0;
      for (let k = 0; k < 2; k++) { const hT = y - solL(xd, e0 + nm * 0.3 + 0.15); nm = hT > 0.14 ? Math.round(hT / 0.17) : 0; hs = nm ? hT / nm : 0; }
      if (nm) {
        const bas = Math.min(solL(xd, d / 2 + 0.1), solL(xd, e0 + nm * 0.3)) - 0.25;
        // (sous le seuil, le vide entre le soubassement et le bord de la pierre ; puis une marche par contremarche)
        for (let j = 0; j < nm; j++) {
          const za = j ? e0 + (j - 1) * 0.3 : d / 2 + 0.08, zb = e0 + j * 0.3, haut = y - j * hs, [cx, cz] = monde(xd, (za + zb) / 2);
          if (haut - bas > 0.02) bati.push(B(1.3, haut - bas, zb - za, '#cbbf9f', cx, (haut + bas) / 2, cz, rot));
        }
        // (sa boîte, posée une fois les herbes semées : on n'entre pas dans ces maisons)
        if (nm > 1) { const zf = e0 + (nm - 1) * 0.3, [cx, cz] = monde(xd, (d / 2 + zf) / 2); plusTard.push(() => { col.boiteO(cx, cz, 1.3, zf - d / 2, rot); }); }
      }
      const dFin = VERGE + 4.5 + d / 2 - (nm ? e0 + (nm - 1) * 0.3 : d / 2 + 0.3);
      // (en huit morceaux, au lieu de trois : elle suit le sol de plus près sur la pente qui monte à la maison ; 09/12/2026)
      for (let k = 0; k <= 8; k++) {
        const t = k / 8, d0 = DEMI + 0.55, dl = d0 + (dFin - d0) * t, px = R.x[i] - tz * s * dl + co * xd, pz = R.z[i] + tx * s * dl - vx * xd;
        pts.push([px, Math.max(sol(px, pz), k === 8 && !nm ? y : -99) + 0.035, pz]);
      }
      allee(pts, 1.3, '#cfc1a0');
      // (sa boîte aux lettres : renversable, mobilier.js ; sa porte, côté route, s'ouvre sur sa charnière du bas : abattant ;
      // à 1,4 m de l'allée, de l'autre côté quand l'allée passe là où elle était)
      const tl = co * xd * tx - vx * xd * tz, mb = tl > 0.1 ? tl + 1.4 : 1.4;
      const bx = R.x[i] - tz * s * (DEMI + 0.9) + tx * mb, bz = R.z[i] + tx * s * (DEMI + 0.9) + tz * mb, by = sol(bx, bz), cb = pick(['#2f5d50', '#8e2a3b', '#2f4a6b']), it = renversable('boite', bx, bz);
      bati.push(...it.geos(B(0.08, 1.05, 0.08, '#4a3324', bx, by + 0.52, bz), B(0.42, 0.3, 0.27, cb, bx - vx * 0.015, by + 1.15, bz - vz * 0.015, rot)),
        ...it.abattant(bx + vx * 0.15, by + 1.0, bz + vz * 0.15, vz, -vx, 1.75, B(0.42, 0.3, 0.03, cb, bx + vx * 0.135, by + 1.15, bz + vz * 0.135, rot), B(0.3, 0.025, 0.015, '#d9cdb2', bx + vx * 0.155, by + 1.2, bz + vz * 0.155, rot)));
      it.boite(col.boiteC(bx, bz, 0.4, 0.4));
      const ax = x - vx * (d / 2 + 4.5), az = z - vz * (d / 2 + 4.5);
      if (procheRoute(ax, az, 9).d > 8.5) arbresChateau.push([ax, az, rm() < 0.5 ? 'chene' : 'cedre', sol(ax, az)]);
    }

    // la route du tour : petits pavés entre deux bordures ; l'allée et la cour du château, en gravier
    const anneau = (r0, r1, y, couleur, n = 96, sauf = 0) => {
      const p = [];
      for (let k = 0; k < n; k++) {
        const a0 = k / n * Math.PI * 2, a1 = (k + 1) / n * Math.PI * 2;
        if (sauf && Math.abs(angle((a0 + a1) / 2 - jA)) < sauf) continue; // ouverte devant la route
        const P = (r, a) => [CH.x + Math.cos(a) * r, y, CH.z + Math.sin(a) * r];
        p.push(...P(r0, a0), ...P(r1, a1), ...P(r1, a0), ...P(r0, a0), ...P(r0, a1), ...P(r1, a1));
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      g.computeVertexNormals();
      return teinter(g, couleur);
    };
    surf.push(anneau(CH.tour - DEMI, CH.tour + DEMI, Y + 0.045, PAVES), anneau(CH.tour - DEMI - 0.22, CH.tour - DEMI, Y + 0.11, BORDURE), anneau(CH.tour + DEMI, CH.tour + DEMI + 0.22, Y + 0.11, BORDURE, 192, (DEMI + 0.7) / rBord));
    plan.push({ t: 'o', x: CH.x, z: CH.z, r: CH.tour, c: '#b8ad98', w: 6 });
    for (const [x0, z0, x1, z1] of COUR) {
      const zz0 = Math.max(z0, -(CH.tour - DEMI - 0.1));
      surf.push(B(x1 - x0, 0.07, z1 - zz0, '#cfc1a0', CH.x + (x0 + x1) / 2, Y + 0.005, CH.z + (zz0 + z1) / 2));
      rect(CH.x + x0, CH.z + zz0, CH.x + x1, CH.z + z1, '#d9cba8');
    }

    /* -- le château (repère : x vers l'est, z vers le sud, y depuis le plateau) */
    const L = [], cols = [];
    const verre = () => (rnd() < 0.22 ? '#4a3a2a' : '#2f3c4f');
    // une grande croisée (meneau et traverse de pierre) dans un mur de normale z (f = ±1) ou x (axe 'x')
    const croisee = (x, y, z, f, w, h, axe = 'z') => {
      const X = axe === 'x';
      plaque(x + (X ? f * 0.006 : 0), y, z + (X ? 0 : f * 0.006), axe, f, w + 0.5, h + 0.5);
      const b = (bw, bh, ep, c, o, dy = 0) => L.push(X ? B(ep, bh, bw, c, x + f * o, y + dy, z) : B(bw, bh, ep, c, x, y + dy, z + f * o));
      b(w, h, 0.1, verre(), 0.03);
      b(0.13, h, 0.14, TAILLE, 0.06); b(w, 0.13, 0.14, TAILLE, 0.06, h * 0.2);
      b(w + 0.42, 0.13, 0.28, APPUI, 0.1, -h / 2 - 0.08);
    };
    // une tour ronde : fût, glacis, cordon de mâchicoulis, toit en poivrière, épi ; fenêtres tournées vers dirs
    const tour = (x, z, r, h, toitH, dirs, fen = true) => {
      L.push(C(r, r, h, 18, TUF, x, h / 2, z), C(r + 0.35, r + 0.55, 1.6, 18, '#b9a98b', x, 0.8, z));
      L.push(C(r + 0.42, r + 0.12, 0.7, 18, TAILLE, x, h - 0.35, z), C(r + 0.45, r + 0.45, 0.9, 18, TUF, x, h + 0.45, z));
      for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; L.push(B(0.22, 0.5, 0.3, TAILLE, x + Math.sin(a) * (r + 0.22), h - 0.85, z + Math.cos(a) * (r + 0.22), a)); }
      L.push(C(0, r + 0.75, toitH, 18, ARD, x, h + 0.9 + toitH / 2, z), C(0.05, 0.07, 1.8, 6, '#7a7f88', x, h + 0.9 + toitH + 0.6, z), S(0.16, '#c9a23a', x, h + 0.9 + toitH + 1.5, z));
      // ses fenêtres : la vitre sur un fond de pierre, l'encadrement mouluré qui la dépasse, la croix de pierre (meneau et
      // traverse), l'appui
      if (fen) for (const a of dirs) for (let y = 3.4; y < h - 2; y += 4) {
        const sx = Math.sin(a), sz = Math.cos(a), p = (o, w, hh, d, c, dy = 0, dl = 0) => L.push(B(w, hh, d, c, x + sx * (r + o) + sz * dl, y + dy, z + sz * (r + o) - sx * dl, a));
        p(0.02, 1.45, 2.3, 0.1, TAILLE); p(0.05, 1.0, 1.8, 0.12, verre());
        for (const s of [1, -1]) { p(0.08, 0.16, 2.12, 0.1, TAILLE, 0, s * 0.58); p(0.08, 1.32, 0.16, 0.1, TAILLE, s * 0.98); }
        p(0.1, 0.1, 1.8, 0.06, TAILLE); p(0.1, 1.0, 0.1, 0.06, TAILLE, 0.36); p(0.12, 1.55, 0.12, 0.32, APPUI, -1.12);
      }
      // (sa boîte : une croix de deux boîtes autour du glacis, qui déborde le fût de 55 cm au pied ; un carré autour du fût
      // laissait entrer dans le glacis, 09/12/2026)
      const R2 = r + 0.5, k2 = 0.72 * R2;
      cols.push([x - R2, z - k2, x + R2, z + k2], [x - k2, z - R2, x + k2, z + R2]);
    };
    // corps de logis : 30 x 11 m, trois niveaux, toit d'ardoise à forte pente, bandeaux, croisées, lucarnes, cheminées
    L.push(B(30, 12.2, 11, TUF, 0, 6.1, 6), B(30.3, 0.9, 11.3, '#b9a98b', 0, 0.45, 6));
    for (const y of [4.3, 8.3]) L.push(B(30.16, 0.22, 11.16, APPUI, 0, y, 6));
    L.push(B(30.3, 0.36, 11.3, TAILLE, 0, 12.0, 6));
    L.push(...toit(30, 11, 9, ARD, 0, 12.2, 6, false, { mur: TUF, egout: 0.45 }));
    for (const x of [-12, -8, -4, 0, 4, 8, 12]) {
      croisee(x, 2.3, 11.5, 1, 1.35, 2.4); croisee(x, 6.3, 11.5, 1, 1.35, 2.3); croisee(x, 10.2, 11.5, 1, 1.25, 1.9);
      if (Math.abs(x) > 3) { croisee(x, 2.3, 0.5, -1, 1.35, 2.4); croisee(x, 6.3, 0.5, -1, 1.35, 2.3); croisee(x, 10.2, 0.5, -1, 1.25, 1.9); }
    }
    for (const z of [3.5, 7.5]) for (const s of [1, -1]) { croisee(s * 15, 6.3, z, s, 1.3, 2.3, 'x'); croisee(s * 15, 10.2, z, s, 1.2, 1.9, 'x'); }
    // lucarnes à fronton, montées dans le plan de la façade, et leurs pinacles
    for (const [x, f] of [[-12, 1], [-4, 1], [4, 1], [12, 1], [-8, -1], [8, -1]]) {
      const z = f > 0 ? 11.3 : 0.7, zc = z - f * 1.1;
      L.push(B(2.1, 3.3, 2.2, TUF, x, 13.75, zc));
      L.push(...toit(2.2, 2.4, 1.3, ARD, x, 15.4, zc, true, { mur: TUF, egout: 0.12, rive: 0.14, ep: 0.12 }));
      L.push(B(1.2, 1.8, 0.1, verre(), x, 13.7, z + f * 0.06), B(1.7, 2.4, 0.08, TAILLE, x, 13.75, z + f * 0.035));
      for (const s of [1, -1]) L.push(C(0.05, 0.13, 1.3, 6, TAILLE, x + s * 1.1, 16.1, z), S(0.09, TAILLE, x + s * 1.1, 16.8, z));
    }
    // hautes cheminées sculptées sur le faîtage et aux pignons
    for (const [x, hc] of [[-9, 5.8], [9, 5.8], [-14, 4.6], [14, 4.6]]) {
      const yb = 12.2 + 9 * (Math.abs(x) > 13 ? 0.75 : 1);
      L.push(B(1.5, hc, 0.95, TUF, x, yb + hc / 2 - 1, 6), B(1.62, 0.18, 1.07, TAILLE, x, yb + hc * 0.55, 6), B(1.85, 0.3, 1.3, TAILLE, x, yb + hc - 0.85, 6));
      for (const dx of [-0.36, 0.36]) L.push(C(0.17, 0.2, 0.55, 8, '#9a5a3e', x + dx, yb + hc - 0.45, 6));
    }
    cols.push([-15, 0.5, 15, 11.5]);
    // les deux grosses tours du sud ; les ailes et leurs tours ; la tour d'escalier sur la cour
    tour(-15, 11.5, 3.9, 17.5, 10, [Math.PI * 1.75, Math.PI, Math.PI * 1.5]);
    tour(15, 11.5, 3.9, 17.5, 10, [Math.PI * 0.25, 0, Math.PI * 0.5]);
    for (const s of [1, -1]) {
      const xc = s * 12.5;
      L.push(B(5, 9.6, 14.5, TUF, xc, 4.8, -6.75), B(5.3, 0.9, 14.8, '#b9a98b', xc, 0.45, -6.75), B(5.16, 0.22, 14.66, APPUI, xc, 4.3, -6.75), B(5.3, 0.32, 14.8, TAILLE, xc, 9.45, -6.75));
      L.push(...toit(5, 14.5, 4.8, ARD, xc, 9.6, -6.75, true, { mur: TUF, egout: 0.35 }));
      for (const z of [-11, -7, -3]) {
        croisee(xc + s * 2.5, 2.3, z, s, 1.25, 2.3, 'x'); croisee(xc + s * 2.5, 6.4, z, s, 1.25, 2.2, 'x');
        croisee(xc - s * 2.5, 2.3, z, -s, 1.25, 2.3, 'x'); croisee(xc - s * 2.5, 6.4, z, -s, 1.25, 2.2, 'x');
      }
      cols.push(s > 0 ? [10, -14, 15, 0.5] : [-15, -14, -10, 0.5]);
      tour(xc, -14.5, 2.5, 12.5, 7, [Math.PI, s * Math.PI / 2]);
      L.push(C(0.05, 0.05, 2.6, 5, '#ddd', xc, 21.2, -14.5));
    }
    L.push(B(0.05, 0.9, 1.4, '#2b4ea2', 12.5, 22.0, -13.75 + 0.05), B(0.05, 0.9, 0.0001, '#2b4ea2', 12.5, 22.0, -13.0)); // un fanion bleu au sommet
    // tour d'escalier octogonale, au milieu de la façade sur cour ; sa porte
    L.push(C(2.7, 2.7, 15.8, 8, TUF, 0, 7.9, 0.0), C(2.8, 2.8, 0.3, 8, TAILLE, 0, 15.8, 0.0), C(0, 3.15, 6, 8, ARD, 0, 18.95, 0.0), C(0.05, 0.07, 1.6, 6, '#7a7f88', 0, 22.6, 0));
    for (const y of [4.6, 8.1, 11.6]) L.push(B(0.9, 1.5, 0.1, TAILLE, 0, y, -2.63), B(0.6, 1.2, 0.12, verre(), 0, y, -2.66));
    L.push(B(1.9, 3.1, 0.12, TAILLE, 0, 1.55, -2.61), B(1.35, 2.6, 0.14, '#5b3a2a', 0, 1.3, -2.66));
    cols.push([-2.7, -2.7, 2.7, 0.5]);
    // le châtelet d'entrée et le mur qui ferme la cour
    for (const s of [1, -1]) {
      tour(s * 3.3, -14.8, 1.75, 8.2, 5, [Math.PI], false);
      L.push(B(5.0, 3.3, 0.7, '#cdbf9f', s * 7.55, 1.65, -14.05), B(5.1, 0.18, 0.86, APPUI, s * 7.55, 3.38, -14.05));
      cols.push(s > 0 ? [5.05, -14.4, 10, -13.7] : [-10, -14.4, -5.05, -13.7]);
      L.push(B(0.14, 4.0, 1.4, '#5b3a2a', s * 1.5, 2.0, -14.1)); // les vantaux, ouverts contre le passage
    }
    L.push(B(4.8, 2.6, 1.7, TUF, 0, 5.9, -14.8), B(5.0, 0.3, 1.9, TAILLE, 0, 7.3, -14.8), B(3.3, 0.35, 1.5, TAILLE, 0, 4.55, -14.8));
    L.push(...toit(4.8, 1.7, 1.2, ARD, 0, 7.2, -14.8, false, { mur: TUF, egout: 0.2 }));
    // l'accueil des visites, devant la tour ouest du châtelet (mission 4 : le propriétaire y pose les flyers des portes
    // ouvertes, lieux.chateau.accueil) : une table de bois, son tapis bordeaux, les dépliants du château
    L.push(B(0.9, 0.04, 0.5, '#6b4a30', -3.65, 0.78, -17.75), B(0.92, 0.012, 0.52, '#7d2333', -3.65, 0.806, -17.75), B(0.92, 0.2, 0.01, '#7d2333', -3.65, 0.71, -18.01));
    for (const sx of [-0.4, 0.4]) for (const sz of [-0.2, 0.2]) L.push(B(0.04, 0.76, 0.04, '#4a3324', -3.65 + sx, 0.38, -17.75 + sz));
    for (let i = 0; i < 3; i++) L.push(B(0.1, 0.012 + i * 0.004, 0.2, ['#e9dcc0', '#c9a23a', '#dfe6ea'][i], -3.35 - i * 0.13, 0.818, -17.72 + (i % 2) * 0.03));
    col.boite(CH.x - 4.1, CH.z - 18.02, CH.x - 3.2, CH.z - 17.5); // (pas un bâtiment : la caméra peut passer au-dessus)
    // jardins à la française : un parterre de buis au sud (bassin rond, jet d'eau), deux à l'est et à l'ouest ; des ifs
    // taillés en cône ; le mur de clôture le long de la route du tour, ouvert devant l'allée
    const BUIS = '#4d6a34', IF = '#3f5c3c', haie = (x, z, w, d) => L.push(teinter(B(w, 0.55, d, BUIS, x, 0.27, z), BUIS, T.feuillage));
    const parterre = (x0, z0, x1, z1) => {
      const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      haie(cx, z0, w, 0.45); haie(cx, z1, w, 0.45); haie(x0, cz, 0.45, d); haie(x1, cz, 0.45, d);
      haie(cx, cz, w - 3, 0.45); haie(cx, cz, 0.45, d - 3);
      for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) L.push(teinter(C(0, 0.55, 2.3, 8, IF, x, 1.35, z), IF, T.feuillage), C(0.25, 0.3, 0.2, 8, '#6b4a30', x, 0.1, z));
    };
    parterre(-12, 17.5, -2, 25); parterre(2, 17.5, 12, 25); parterre(19.5, -8, 25.5, 8); parterre(-25.5, -8, -19.5, 8);
    L.push(C(2.2, 2.3, 0.6, 20, APPUI, 0, 0.3, 21.2), C(1.95, 1.95, 0.1, 20, '#4f93b8', 0, 0.52, 21.2), C(0.18, 0.28, 1.6, 8, APPUI, 0, 1.0, 21.2), S(0.32, APPUI, 0, 1.9, 21.2));
    cols.push([-2.3, 18.9, 2.3, 23.5]);
    for (let k = 0; k < 64; k++) {
      const a = (k + 0.5) / 64 * Math.PI * 2, x = Math.cos(a) * 28.4, z = Math.sin(a) * 28.4;
      if (Math.abs(x) < 4.4 && z < 0) continue; // l'allée
      L.push(B(2.85, 0.95, 0.45, '#cdbf9f', x, 0.47, z, Math.PI / 2 - a), B(2.9, 0.1, 0.55, APPUI, x, 1.0, z, Math.PI / 2 - a));
      col.boiteO(CH.x + x, CH.z + z, 2.85, 0.45, Math.PI / 2 - a).h = 1.05; // (on l'enjambe : saut.js)
    }
    for (const q of [[-12.4, 17.1, -1.6, 25.4], [1.6, 17.1, 12.4, 25.4], [19.1, -8.4, 25.9, 8.4], [-25.9, -8.4, -19.1, 8.4]]) cols.push(q); // les parterres
    for (const s of [1, -1]) { L.push(B(0.8, 2.2, 0.8, TUF, s * 4.4, 1.1, -28.2), S(0.32, TAILLE, s * 4.4, 2.45, -28.2)); cols.push([s * 4.4 - 0.4, -28.6, s * 4.4 + 0.4, -27.8]); } // piliers du portail (leur boîte : 09/12/2026)
    finirPlaques(L);
    poser(L, CH.x, CH.z, 0, bati, Y);
    for (const [x0, z0, x1, z1] of cols) {
      col.boite(CH.x + x0, CH.z + z0, CH.x + x1, CH.z + z1).haut = true;
      plan.push({ t: 'b', x0: CH.x + x0, z0: CH.z + z0, x1: CH.x + x1, z1: CH.z + z1 });
    }
    contact.jupe(CH.x - 15.07, CH.z + 0.43, CH.x + 15.07, CH.z + 11.57, 1.7, 0.5, Y + 0.06);

    /* -- le village : des maisons tout autour de la route du tour, tournées vers le château, sauf à l'arrivée de la
       route et au belvédère ; entre elles, des murs de jardin ; des réverbères */
    const RF = CH.tour + 6.8; // les façades
    const libre = (a, demi) => {
      for (const t of [-demi, 0, demi]) {
        const x = CH.x + Math.cos(a + t / RF) * (RF + 2), z = CH.z + Math.sin(a + t / RF) * (RF + 2);
        if (procheRoute(x, z, 12).d < 9.5) return false;
      }
      return Math.abs(angle(a - Math.PI / 4)) > 0.34; // le belvédère, au sud-est
    };
    // Trois maisons reçoivent une devanture (Teddy, 25/11/2026 : « de l'activité au château, des restaurants, des
    // terrasses ») : deux restaurants et un café, la première maison de genre 2 près de chaque angle visé (à côté de
    // l'arrivée de la route, à côté du belvédère, face aux jardins) ; elle tire quand même au sort les fenêtres que sa
    // devanture remplace (tirage : le village ne bouge pas)
    const RESTOS = [
      { a: -1.86, nom: 'LE RELAIS DES TOURELLES', c: '#7a2233', genre: 'resto', chaise: '#2d2d33' },
      { a: 1.14, nom: 'CAFÉ DE LA POIVRIÈRE', c: '#2f4a6b', genre: 'bar', chaise: '#b08a5a' },
      { a: 2.27, nom: 'CRÊPERIE DU CHÂTELET', c: '#2f5d50', genre: 'resto', chaise: '#2d2d33' },
    ];
    let a = -Math.PI / 2 + 0.05, n = 0;
    while (a < Math.PI * 1.5 - 0.05) {
      const w = 8 + Math.floor(rnd() * 5), d = 7.5 + rnd() * 1.5, h = 5.8 + rnd() * 1.8, dem = w / 2 + 0.4;
      const ac = a + dem / RF;
      if (!libre(ac, dem)) { a += 0.06; continue; }
      const r = RF + d / 2, x = CH.x + Math.cos(ac) * r, z = CH.z + Math.sin(ac) * r;
      const genre = n % 3, rot = Math.atan2(-Math.cos(ac), -Math.sin(ac));
      const R0 = genre === 2 ? RESTOS.find(q => !q.o && Math.abs(angle(ac - q.a)) < 0.45) : null;
      const om = maison({
        x, z, y: Y, w, d, h, rot, volets: genre === 1 ? null : pick(VOLETS),
        mur: genre === 1 ? pick(['#e6d4b0', '#ead9bb', '#e9d2a8']) : genre === 0 ? TUF : undefined,
        tourelle: genre === 0 && w >= 9, colombages: genre === 1, lucarnes: true,
        ...(R0 ? { vitrine: R0.c, boutique: R0.genre, banne: R0.c, porteC: R0.c, tirage: true } : {}),
      });
      if (R0) { R0.o = om; R0.ac = ac; }
      villageChateau.maisons.push({ ac, x, z, w, d, rot });
      // mur de jardin jusqu'à la maison suivante
      const ecart = 1.6 + rnd() * 2.2, a1 = ac + dem / RF, a2 = a1 + ecart / RF;
      const am = (a1 + a2) / 2, xm = CH.x + Math.cos(am) * (RF + 0.6), zm = CH.z + Math.sin(am) * (RF + 0.6);
      bati.push(B(ecart + 0.3, 1.9, 0.5, '#cdbf9f', xm, Y + 0.95, zm, Math.PI / 2 - am), B(ecart + 0.4, 0.12, 0.62, APPUI, xm, Y + 1.94, zm, Math.PI / 2 - am));
      col.boiteO(xm, zm, ecart + 0.3, 0.5, Math.PI / 2 - am);
      a = a2; n++;
    }
    villageTerrasses(RESTOS, RF, jA, rBord, surf);
    // réverbères sur le bas-côté, du côté des maisons
    for (let k = 0; k < 12; k++) {
      const b = k / 12 * Math.PI * 2 + 0.2, x = CH.x + Math.cos(b) * (CH.tour + 4.6), z = CH.z + Math.sin(b) * (CH.tour + 4.6);
      if (procheRoute(x, z, 8).d < 6.5) continue;
      const it = renversable('reverbere', x, z); // (renversable : mobilier.js)
      bati.push(...it.geos(C(0.07, 0.1, 4.2, 6, '#2d2d33', x, Y + 2.1, z), B(0.34, 0.44, 0.34, '#ffe1a0', x, Y + 4.35, z), B(0.42, 0.06, 0.42, '#2d2d33', x, Y + 4.6, z)));
      it.boite(col.boiteC(x, z, 0.3, 0.3));
    }
    // le belvédère : une balustrade au bord du plateau, trois bancs tournés vers la vallée
    for (let k = -6; k <= 6; k++) {
      const b = Math.PI / 4 + k * 0.045, x = CH.x + Math.cos(b) * (CH.tour + 6.6), z = CH.z + Math.sin(b) * (CH.tour + 6.6);
      bati.push(B(0.3, 0.9, 0.3, APPUI, x, Y + 0.45, z), B(1.75, 0.14, 0.34, APPUI, x, Y + 0.95, z, Math.PI / 2 - b));
      col.boiteO(x, z, 1.75, 0.34, Math.PI / 2 - b).h = 1.02; // (la balustrade arrête : on la traversait, 09/12/2026 ; on l'enjambe là où l'on se reçoit sans tomber, saut.js)
      if (k % 4 === 0) {
        const xb = CH.x + Math.cos(b) * (CH.tour + 5.1), zb = CH.z + Math.sin(b) * (CH.tour + 5.1), rb = Math.PI / 2 - b;
        bati.push(B(1.9, 0.1, 0.5, '#6b4a30', xb, Y + 0.48, zb, rb), B(0.1, 0.45, 0.5, '#2d2d33', xb + Math.cos(b + Math.PI / 2) * 0.8, Y + 0.22, zb + Math.sin(b + Math.PI / 2) * 0.8, rb), B(0.1, 0.45, 0.5, '#2d2d33', xb - Math.cos(b + Math.PI / 2) * 0.8, Y + 0.22, zb - Math.sin(b + Math.PI / 2) * 0.8, rb));
        col.boiteC(xb, zb, 1.2, 1.2);
        villageChateau.bancs.push({ x: xb, z: zb, h: rb, y: Y });
      }
    }
    // quelques arbres dans les jardins, derrière les maisons
    for (let k = 0; k < 10; k++) {
      const b = rnd() * Math.PI * 2, r = CH.plateau + 2 + rnd() * 6, x = CH.x + Math.cos(b) * r, z = CH.z + Math.sin(b) * r;
      if (procheRoute(x, z, 10).d > 8) arbresChateau.push([x, z, rnd() < 0.5 ? 'chene' : 'cedre', sol(x, z)]);
    }
    dallesDe(surf);
    const ms = new THREE.Mesh(fusion(surf), MAT);
    ms.receiveShadow = true; ms.renderOrder = ORDRE.sol; ms.name = 'surfaces';
    scene.add(ms);
    rnd = rndMonde;
  }
  chateau();

  yield 'arbres'; // (le chargement : main.js rend la main au navigateur, la barre avance)
  /* ------------------------------------------------------------ arbres
     En décembre (arbres.js, planter) : leur ramure nue fusionnée avec le décor de leur quartier (le tronc et les grosses
     branches, avec une ombre ; les branches fines et les rameaux, des détails de près), l'enveloppe de leurs brindilles
     (ramures), les feuilles mortes au pied (tapis) ; le cèdre reste vert. Un poids de vent par sommet, plus fort au bout
     des branches. */
  {
    const arbres = [...arbresChateau]; // [x, z, type, y]
    for (let x = -170; x < -14; x += 9) if (Math.abs(x + 90) > 6) arbres.push([x + rnd() * 2, -3.5, 'peuplier']);
    for (let x = 26; x <= 152; x += 12) if (x < 86 || x > 104) { arbres.push([x, 4.6, 'platane']); arbres.push([x + 6, 15.4, 'platane']); }
    for (const z of [-57, -35]) arbres.push([79.5, z, 'platane']);
    for (const z of [-55, -47, -39]) arbres.push([111.5, z, 'platane']);
    for (const [x, z] of [[-6, -40], [-6, -80], [-45, -13], [-20, -16], [22, -14], [-128, 20], [-70, 19.5], [-20, 21], [-6, 60], [52, 70], [-110, -95], [-60, -10], [160, 22]]) arbres.push([x, z, 'chene']);
    arbres.push([-110, -45, 'cedre']);
    // pas d'arbre des collines dans les vignes ni sur leurs chemins (ils arrêtent : on y fait demi-tour en tracteur)
    const dSeg = (x, z, [ax, az], [bx, bz]) => { const ux = bx - ax, uz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz))); return Math.hypot(x - ax - ux * t, z - az - uz * t); };
    const presVigne = (x, z) => PARCELLES.some(([x0, z0, x1, z1]) => x > x0 - 12 && x < x1 + 12 && z > z0 - 12 && z < z1 + 12)
      || CHEMINS.some(pts => pts.some((q, i) => i > 0 && dSeg(x, z, pts[i - 1], q) < 7));
    for (let i = 0; i < 300; i++) {
      const a = rnd() * Math.PI * 2, r = 205 + rnd() * 230, x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (Math.abs(z - 10) < 28 || naturelle(x, z) < 3) continue; // (mêmes tirages qu'avant la route du château)
      const t = rnd() < 0.3 ? 'peuplier' : 'chene';
      if (!reserve(x, z) && !presMaison(x, z, 6) && !presVigne(x, z) && !dansZA(x, z, 8)) arbres.push([x, z, t, sol(x, z), true]); // (la zone d'activités : tirés, pas plantés ; true : un arbre des collines, plus simple)
    }
    // (en décembre, nus : arbres.js ; le cèdre reste vert, en étages)
    for (const [x, z, t, y = 0, colline = false] of arbres) {
      // les tirages de l'arbre d'avant, dans le même ordre (sa taille, son orientation, la couleur et la largeur de son
      // feuillage) : le tirage du monde ne bouge pas
      const k = 0.85 + rnd() * 0.35, rot = rnd() * 6.28; rnd(); rnd();
      // le chêne qui poussait là où est maintenant l'entrepôt de l'imprimeur : ses tirages sont faits (le reste du monde ne
      // bouge pas), il n'est pas planté
      if (y === 0 && dansEntrepot(x, z, 0)) continue;
      // de même ceux de la route de la Garenne, de ses tranchées et du dessus de son tunnel (relief.js, tunnel.js)
      if (dansGarenne(x, z, 1)) continue;
      if (colline && (aHameau(x, z) || aFaubourg(x, z) || aRocade(x, z, 4) || aNord(x, z) || aCoteaux(x, z, 4) || aLoire(x, z, 2) || aNationale(x, z, 2))) continue; // (de même ceux du hameau du coteau, hameaux.js, et des faubourgs, faubourgs.js)
      // de même, le peuplier à l'est de l'entrée de l'allée du domaine : une remorque qui y entre en venant du bourg
      // passe à l'intérieur du virage (mission 3)
      if (t === 'peuplier' && z === -3.5 && x > -86 && x < -76) continue;
      // (28/12/2026) de même ceux de l'alignement là où s'est bâti le faubourg de la Croix (croix.js) ; les deux de sa placette
      // restent (vers x = -62 et x = -52)
      if (t === 'peuplier' && z === -3.5 && x > -72 && x < -14 && !(x > -63.6 && x < -50)) continue;
      // de même, les deux platanes du bord de la place qui cacheraient la façade de l'église (eglise.js)
      if (t === 'platane' && x === 111.5 && (z === -55 || z === -47)) continue;
      // (fx : le rayon du houppier d'avant, pour la mini-carte et la tache au pied)
      const fx = t === 'peuplier' ? 1.3 : t === 'platane' ? 2.7 : t === 'cedre' ? 4.2 : 2.6;
      if (t === 'cedre') bati.push(cedre(x, y, z, k, rot));
      else if (t === 'peuplier') planter(t, x, y, z, 13.5 * k, { R: 1.8 * k, loin: colline });
      else if (t === 'platane') planter(t, x, y, z, 12 * k, { R: 4.2 * k, loin: colline });
      else planter(t, x, y, z, 9.5 * k, { R: 3.6 * k, loin: colline });
      col.boiteC(x, z, 0.6 * k * (t === 'cedre' ? 1.8 : 1), 0.6 * k * (t === 'cedre' ? 1.8 : 1)); // tous arrêtent : les collines se parcourent
      if (y === 0) {
        plan.push({ t: 'a', x, z, r: fx * k });
        contact.tache(x, z, fx * k * 0.8, fx * k * 0.8, t === 'cedre' ? 0.3 : 0.2); // (sous un arbre nu, l'ombre est légère)
      }
    }
  }

  yield 'details'; // (le chargement : main.js rend la main au navigateur, la barre avance)
  /* ------------------------------------------------------------ détails : poteaux et fils, herbes hautes, panneaux, balles de foin */
  // poteaux électriques en bois le long de la départementale, avec trois fils qui pendent (renversables : mobilier.js ; un
  // poteau par terre emporte ses deux travées de fils, chacune ses 60 sommets dans le maillage des fils)
  {
    const poteaux = [];
    for (let x = -178; x <= 178; x += 32) poteaux.push(x + (rnd() - 0.5) * 3);
    const fils = [], its = [];
    poteaux.forEach((x, i) => {
      const it = renversable('poteau', x, 18); its.push(it);
      bati.push(...it.geos(C(0.1, 0.14, 8.6, 6, '#6e5a44', x, 4.3, 18), B(1.5, 0.1, 0.1, '#5e4a36', x, 8.0, 18)));
      for (const dx of [-0.6, 0, 0.6]) bati.push(...it.geos(C(0.035, 0.05, 0.16, 6, '#e8e4dc', x + dx, 8.13, 18)));
      it.boite(col.boiteC(x, 18, 0.3, 0.3));
      if (i) {
        const x0 = poteaux[i - 1];
        for (const dx of [-0.6, 0, 0.6]) for (let k = 0; k < 10; k++) {
          const t0 = k / 10, t1 = (k + 1) / 10, sag = t => 0.7 * 4 * t * (1 - t);
          fils.push(x0 + dx + (x - x0) * t0, 8.2 - sag(t0), 18, x0 + dx + (x - x0) * t1, 8.2 - sag(t1), 18);
        }
      }
    });
    const gf = new THREE.BufferGeometry();
    gf.setAttribute('position', new THREE.Float32BufferAttribute(fils, 3));
    const lf = lignesFil(gf, '#2b2622', 0.012); // (les câbles, fondus au loin : modeles.js lignesFil)
    scene.add(lf);
    for (let i = 1; i < its.length; i++) { const t = { m: lf, i0: (i - 1) * 60, n: 60, bas: 0 }; its[i - 1].fils.push(t); its[i].fils.push(t); }
  }
  // réverbères le long de la rue du bourg
  for (const x of [32, 56, 80, 116, 140]) { // (renversables : mobilier.js)
    const it = renversable('reverbere', x, 2.9);
    bati.push(...it.geos(C(0.07, 0.1, 4.6, 6, '#2d2d33', x, 2.3, 2.9), B(0.12, 0.08, 1.1, '#2d2d33', x, 4.6, 3.4), B(0.34, 0.22, 0.34, '#ffe1a0', x, 4.45, 3.9)));
    it.boite(col.boiteC(x, 2.9, 0.3, 0.3));
  }
  // poubelles à roulettes devant quelques maisons (renversables : mobilier.js ; f : de la maison vers la rue ; leurs roues et
  // leur poignée côté maison, la charnière du couvercle aussi : abattant)
  for (const [x, z] of [[40.5, 2.2], [63, 2.2], [119, 2.2], [52, 17.8], [96.5, 17.8], [134, 17.8]]) {
    const f = z < 10 ? 1 : -1, it = renversable('poubelle', x, z);
    bati.push(...it.geos(B(0.58, 0.95, 0.68, '#3d5a4a', x, 0.48, z), B(0.48, 0.04, 0.04, '#2f4a3c', x, 0.9, z - f * 0.36), C(0.09, 0.09, 0.05, 8, '#1d1d1d', x - 0.28, 0.09, z - f * 0.27, 'x'), C(0.09, 0.09, 0.05, 8, '#1d1d1d', x + 0.28, 0.09, z - f * 0.27, 'x')),
      ...it.abattant(x, 0.95, z - f * 0.37, -f, 0, 1.9, B(0.62, 0.06, 0.74, '#2f4a3c', x, 0.98, z)));
    it.boite(col.boiteC(x, z, 0.6, 0.7));
    const a0 = contact.a.length; contact.tache(x, z, 0.6, 0.65, 0.3, 0.1); it.tache(a0, contact.a.length);
  }
  // balles de foin rondes sur les champs des collines
  for (let i = 0; i < 46; i++) {
    const a = rnd() * Math.PI * 2, r = 215 + rnd() * 170, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.abs(z - 10) < 30 || naturelle(x, z) < 2) continue;
    const rot = rnd() * 6.28;
    // (sa boîte, posée une fois les herbes semées : on la traversait, 09/12/2026)
    if (!reserve(x, z, 4) && !aHameau(x, z, 4) && !aFaubourg(x, z, 4) && !aRocade(x, z, 6) && !aNord(x, z, 4) && !aCoteaux(x, z, 6) && !aLoire(x, z, 4) && !aNationale(x, z, 4) && !presMaison(x, z, 4) && !dansZA(x, z, 6) && !dansGarenne(x, z, 4)) { bati.push(C(0.78, 0.78, 1.25, 12, '#d6b058', x, sol(x, z) + 0.72, z, 'z', rot)); plusTard.push(() => col.boiteO(x, z, 1.5, 1.2, rot)); }
  }

  // panneaux routiers (dessinés en code dans l'atlas, transparents autour de la forme)
  // (on le renverse en véhicule, mobilier.js : un panneau sans poteau est fixé sur celui du précédent, il tombe avec lui ;
  // fixe : pas renversable, celui du parking du domaine ; dernierPanneau : plus haut, panneau est appelé avant ici)
  function panneau(dessin, w, h, x, y, z, rot, poteau = true, fixe = false) {
    const W = 256, H = Math.round(256 * h / w);
    const it = fixe ? null : poteau ? renversable('panneau', x - Math.sin(rot) * 0.04, z - Math.cos(rot) * 0.04) : dernierPanneau;
    const m = it ? gs => it.geos(...gs) : gs => gs;
    atlas.poser(W, H, dessin, w, h, x, y, z, rot); if (it) it.face(atlas.dernier);
    bati.push(...m([teinter(new THREE.PlaneGeometry(w * 0.96, h * 0.96).rotateY(rot + Math.PI).translate(x - Math.sin(rot) * 0.02, y, z - Math.cos(rot) * 0.02), '#8d9196')]));
    if (poteau) { bati.push(...m([C(0.04, 0.04, y, 6, '#b9bcc2', x - Math.sin(rot) * 0.04, y / 2, z - Math.cos(rot) * 0.04)])); const b = col.boiteC(x, z, 0.15, 0.15); if (it) it.boite(b); }
    if (poteau) dernierPanneau = it;
    return it;
  }
  // panneau de direction : une flèche blanche cerclée de noir, le nom du lieu (taille de la police en pixels)
  // (texte : une fonction, le nom du domaine, qui peut changer ; trop long pour la plaque : resserré, puis sur deux lignes)
  const direction = (texte, px) => (c, W, H) => {
    const txt = typeof texte === 'function' ? texte() : texte, large = W - H / 2 - 22, police = p => `bold ${p}px Arial, sans-serif`;
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, H / 2); c.lineTo(H / 2, 0); c.lineTo(W, 0); c.lineTo(W, H); c.lineTo(H / 2, H); c.closePath(); c.fill();
    c.strokeStyle = '#1d1d1d'; c.lineWidth = 5; c.stroke();
    c.fillStyle = '#1d1d1d'; c.font = police(px); c.textAlign = 'center'; c.textBaseline = 'middle';
    const l = c.measureText(txt).width, mots = txt.split(' ');
    if (l <= large) { c.fillText(txt, W / 2 + 18, H / 2 + 2); return; }
    if (l <= large / 0.72 || mots.length < 2) { c.font = police(Math.max(8, Math.floor(px * large / l))); c.fillText(txt, W / 2 + 18, H / 2 + 2); return; }
    // deux lignes, coupées à l'espace le plus près du milieu
    let i = 1, mieux = Infinity;
    for (let k = 1; k < mots.length; k++) { const e = Math.abs(mots.slice(0, k).join(' ').length - txt.length / 2); if (e < mieux) { mieux = e; i = k; } }
    const L2 = [mots.slice(0, i).join(' '), mots.slice(i).join(' ')], p2 = Math.min(Math.floor(H * 0.4), px);
    c.font = police(p2);
    const l2 = Math.max(...L2.map(t => c.measureText(t).width));
    const p3 = l2 > large ? Math.max(8, Math.floor(p2 * large / l2)) : p2;
    c.font = police(p3);
    L2.forEach((t, k) => c.fillText(t, W / 2 + 18, H / 2 + 2 + (k - 0.5) * (p3 + 2)));
  };
  const octo = (c, W, H, fond) => { c.beginPath(); for (let k = 0; k < 8; k++) { const a = Math.PI / 8 + k * Math.PI / 4; c.lineTo(W / 2 + Math.cos(a) * W / 2 * 0.98, H / 2 + Math.sin(a) * H / 2 * 0.98); } c.closePath(); c.fillStyle = fond; c.fill(); };
  panneau((c, W, H) => { octo(c, W, H, '#fff'); c.save(); c.translate(W * 0.04, H * 0.04); c.scale(0.92, 0.92); octo(c, W, H, '#c8202a'); c.restore(); c.fillStyle = '#fff'; c.font = 'bold 78px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('STOP', W / 2, H / 2 + 4); }, 0.8, 0.8, 90.4, 2.2, 4.5, Math.PI); // (en retrait du coin : une remorque qui tourne vers l'ouest au stop, après avoir cédé le passage, ne s'y prend plus)
  panneau((c, W, H) => { c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 2, 0, 7); c.fillStyle = '#c8202a'; c.fill(); c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 30, 0, 7); c.fillStyle = '#fff'; c.fill(); c.fillStyle = '#111'; c.font = 'bold 110px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('50', W / 2, H / 2 + 6); }, 0.7, 0.7, 24, 2.2, 16.6, -Math.PI / 2);
  const versDomaine = direction(nomDomaine, 30); versDomaine.domaine = true; // (repeint quand le nom change : Atlas.repeindre)
  panneau(versDomaine, 2.2, 0.36, -93.8, 2.0, 5.6, 0); // (à l'ouest de l'allée : hors du virage d'un tracteur et de sa remorque qui y entrent en venant du bourg)
  panneau(direction('Château', 34), 1.5, 0.34, -171.2, 2.0, 4.4, 0); // à l'embranchement de la route du château (un peu en retrait du coin : un van qui y tourne sur sa file ne le frôle pas)

  yield 'entrepot'; // (le chargement : main.js rend la main au navigateur, la barre avance)
  /* ------------------------------------------------------------ l'entrepôt de l'imprimeur-étiqueteur (mission 3)
     Un prestataire d'habillage, au sud-est après la dernière maison du bourg : un hangar moderne en bardage métallique
     nervuré, sa grande porte sectionnelle ouverte sur la cour (pignon est), la porte de service et le bureau vitré dans
     l'angle nord-est, l'enseigne tournée vers la départementale. Dedans, vue par la porte : la ligne d'habillage (table
     d'entrée des bouteilles nues, tirées-bouchées ; convoyeur ; le monobloc : distributeur de capsules et étiqueteuse,
     ses bobines d'étiquettes ; table de sortie des bouteilles habillées), l'imprimante d'étiquettes, les rayonnages de
     bobines, palettes de cartons, établi, néons. L'intérieur est un maillage à part, sans ombre portée, dessiné de près
     seulement (maj) ; le soleil y est coupé, les néons éclairent (definirInterieur). Les bouteilles qui avancent sont des
     instances : une bouteille nue passe dans le monobloc et en ressort habillée (ligne.maj). Dans la cour (son enrobé :
     plus haut) : chariot élévateur, palettes, bobines sur palette, benne, mât d'éclairage ; la voiture du personnel est
     garée (lieux.garees). Coordonnées du monde ; rien n'est tiré au sort ; les collisions sont posées après les herbes. */
  function entrepot() {
    const { x0, x1, z0, z1, h, p0, p1, ph, LX } = EN, L = [], I = [], ep = 0.2, xm = (x0 + x1) / 2, zm = (z0 + z1) / 2;
    const BARD = '#b9c0c6', NERV = '#aab2b9', BANDE = '#3f5a73', SOCLE = '#8f8a80', ALU = '#c9ccd1', GRIS = '#5f656d';
    const VERRE_E = '#2d3846', INOX = '#a3aab2', JAUNE = '#e0b13a', NOIR = '#2b2b30', PANNEAU = '#e3e7ea', PLAFOND = '#dde2e6', PAL = '#9a7b55', CARTON = '#b98a55';
    // un pan : le long de x (en z = c) ou de z (en x = c), de u0 à u1, de y0 à y1, d'épaisseur e
    const pan = (liste, axe, c, u0, u1, y0, y1, coul, e) => liste.push(axe === 'x' ? B(u1 - u0, y1 - y0, e, coul, (u0 + u1) / 2, (y0 + y1) / 2, c) : B(e, y1 - y0, u1 - u0, coul, c, (y0 + y1) / 2, (u0 + u1) / 2));
    // Les quatre murs et leurs baies : les fenêtres du bureau (long pan nord, x de 167,2 à 171 ; pignon est, z de 21 à
    // 22,4), la porte de service (pignon est, z de 22,9 à 23,9), la grande porte (z de p0 à p1). [u0, u1, ouverture (y0, y1)]
    const BAIES = {
      nord: [[x0, 167.2], [167.2, 171.0, 1.0, 2.3], [171.0, x1]],
      sud: [[x0, x1]], ouest: [[z0, z1]],
      est: [[z0, 21.0], [21.0, 22.4, 1.0, 2.3], [22.4, 22.9], [22.9, 23.9, 0, 2.2], [23.9, p0], [p0, p1, 0, ph], [p1, z1]],
    };
    const MURS = { nord: ['x', z0, -1], sud: ['x', z1, 1], ouest: ['z', x0, -1], est: ['z', x1, 1] }; // axe, face extérieure, sens
    for (const [nom, [axe, f, s]] of Object.entries(MURS)) {
      const cm = f - s * ep / 2, ci = f - s * (ep + 0.01); // le milieu du mur, sa face intérieure (panneaux clairs)
      for (const [u0, u1, a, b] of BAIES[nom]) {
        const morceaux = a === undefined ? [[0, h]] : [[0, a], [b, h]].filter(([y0, y1]) => y1 - y0 > 0.01);
        for (const [y0, y1] of morceaux) {
          pan(L, axe, cm, u0, u1, y0, y1, BARD, ep);
          pan(I, axe, ci, Math.max(u0, (axe === 'x' ? x0 : z0) + ep), Math.min(u1, (axe === 'x' ? x1 : z1) - ep), y0, Math.min(y1, 5.95), PANNEAU, 0.02);
        }
        // nervures du bardage (sur les pans pleins), soubassement de béton (sauf aux portes)
        if (a === undefined) for (let u = u0 + 0.3; u < u1 - 0.2; u += 0.6) L.push(axe === 'x' ? B(0.09, h - 1.2, 0.04, NERV, u, 0.45 + (h - 1.2) / 2, f + s * 0.02) : B(0.04, h - 1.2, 0.09, NERV, f + s * 0.02, 0.45 + (h - 1.2) / 2, u));
        if (a !== 0) pan(L, axe, f + s * 0.03, u0, u1, 0, 0.45, SOCLE, 0.06);
      }
      // le bandeau bleu en haut du mur, la couvertine ; une plinthe grise côté intérieur (sauf au pignon des portes)
      const [lo, hi] = axe === 'x' ? [x0, x1] : [z0, z1];
      pan(L, axe, f + s * 0.025, lo - 0.05, hi + 0.05, h - 0.75, h, BANDE, 0.05);
      pan(L, axe, cm, lo - 0.08, hi + 0.08, h, h + 0.06, ALU, 0.32);
      if (nom !== 'est') pan(I, axe, f - s * (ep + 0.025), lo + ep, hi - ep, 0, 1.0, '#9aa3aa', 0.02);
    }
    // le toit plat derrière l'acrotère, ses lanterneaux ; les descentes d'eau aux angles
    L.push(B(x1 - x0 - 0.4, 0.2, z1 - z0 - 0.4, '#8a9098', xm, 6.1, zm));
    for (const x of [156, 161.5, 167]) L.push(B(1.3, 0.12, 3.1, ALU, x, 6.26, zm), B(1.2, 0.3, 3.0, '#dfe8ee', x, 6.4, zm));
    for (const [x, z] of [[x0 - 0.1, z0 - 0.1], [x1 + 0.1, z0 - 0.1], [x0 - 0.1, z1 + 0.1], [x1 + 0.1, z1 + 0.1]]) L.push(C(0.06, 0.06, h, 6, '#8a9098', x, h / 2, z));
    // la grande porte : son cadre, deux appliques, deux bornes jaunes ; la porte de service, son auvent, sa lampe
    const pc = (p0 + p1) / 2;
    L.push(B(0.12, ph + 0.1, 0.14, GRIS, x1 + 0.06, (ph + 0.1) / 2, p0 - 0.07), B(0.12, ph + 0.1, 0.14, GRIS, x1 + 0.06, (ph + 0.1) / 2, p1 + 0.07), B(0.12, 0.14, p1 - p0 + 0.28, GRIS, x1 + 0.06, ph + 0.07, pc));
    for (const z of [p0 - 0.55, p1 + 0.55]) L.push(B(0.3, 0.14, 0.2, NOIR, x1 + 0.15, ph + 0.5, z), B(0.2, 0.05, 0.14, '#ffe1a0', x1 + 0.2, ph + 0.42, z));
    for (const z of [p0 - 0.35, p1 + 0.35]) L.push(C(0.09, 0.09, 1.0, 8, JAUNE, x1 + 0.5, 0.5, z), C(0.093, 0.093, 0.12, 8, NOIR, x1 + 0.5, 0.75, z));
    L.push(B(0.05, 2.15, 0.96, GRIS, x1 - ep / 2, 1.075, 23.4), B(0.04, 0.03, 0.12, ALU, x1 - 0.05, 1.05, 23.75));
    L.push(B(1.0, 0.08, 1.5, ALU, x1 + 0.5, 2.55, 23.4), B(0.6, 0.04, 0.04, GRIS, x1 + 0.3, 2.35, 22.75), B(0.6, 0.04, 0.04, GRIS, x1 + 0.3, 2.35, 24.05));
    L.push(B(0.2, 0.12, 0.14, NOIR, x1 + 0.1, 2.85, 23.4), B(0.14, 0.05, 0.1, '#ffe1a0', x1 + 0.14, 2.8, 23.4));
    // les fenêtres du bureau : vitrage teinté, montants d'aluminium, appui
    L.push(B(3.8, 1.3, 0.04, VERRE_E, 169.1, 1.65, z0 + ep / 2), B(3.9, 0.06, 0.28, ALU, 169.1, 0.98, z0 + 0.04));
    for (const x of [167.2, 168.47, 169.73, 171.0]) L.push(B(0.06, 1.3, 0.24, ALU, x, 1.65, z0 + ep / 2));
    L.push(B(0.04, 1.3, 1.4, VERRE_E, x1 - ep / 2, 1.65, 21.7), B(0.28, 0.06, 1.5, ALU, x1 - 0.04, 0.98, 21.7));
    for (const z of [21.0, 22.4]) L.push(B(0.24, 1.3, 0.06, ALU, x1 - ep / 2, 1.65, z));
    // le long pan sud et le pignon ouest : sous le bandeau, la bande de plaques translucides qui éclaire le hangar ; au sud,
    // la porte de secours, son pictogramme et son applique ; à l'ouest, le coffret électrique et le compteur de gaz
    for (const [axe, c, s, lo, hi] of [['x', z1, 1, x0 + 0.5, x1 - 0.5], ['z', x0, -1, z0 + 0.5, z1 - 0.5]]) {
      pan(L, axe, c + s * 0.05, lo, hi, 4.85, 5.6, '#dfe8ee', 0.03);
      for (const y of [4.83, 5.62]) pan(L, axe, c + s * 0.07, lo - 0.04, hi + 0.04, y - 0.03, y + 0.03, ALU, 0.04);
      for (let u = lo; u <= hi + 0.01; u += (hi - lo) / Math.round((hi - lo) / 1.25)) pan(L, axe, c + s * 0.07, u - 0.03, u + 0.03, 4.8, 5.65, ALU, 0.04);
    }
    {
      const xp = 162.5, f = z1;
      L.push(B(1.1, 2.2, 0.08, GRIS, xp, 1.1, f + 0.05), B(0.95, 2.1, 0.05, '#7d8288', xp, 1.05, f + 0.08), B(0.5, 0.04, 0.06, '#c0392b', xp, 1.05, f + 0.12), B(0.4, 0.15, 0.03, '#2e9e4f', xp, 2.45, f + 0.06));
      L.push(B(0.2, 0.12, 0.14, NOIR, xp + 0.9, 2.6, f + 0.08), B(0.14, 0.05, 0.1, '#ffe1a0', xp + 0.9, 2.55, f + 0.12), B(1.6, 0.03, 0.9, '#8f8a80', xp, 0.015, f + 0.45));
      I.push(B(0.95, 2.1, 0.02, '#7d8288', xp, 1.05, f - ep - 0.02));
      L.push(B(0.14, 0.9, 0.6, '#c9ccd1', x0 - 0.08, 1.25, 30.0), B(0.02, 0.06, 0.2, NOIR, x0 - 0.16, 1.4, 30.0), B(0.14, 0.5, 0.4, '#e0b13a', x0 - 0.08, 0.8, 28.9), C(0.03, 0.03, 0.8, 6, '#e0b13a', x0 - 0.06, 0.4, 28.5));
    }
    // l'enseigne, tournée vers la départementale ; celle de la grande porte
    enseigne('IMPRIMERIE SAINT-VINCENT', { x: 160.5 + DX_EN, z: z0 - 0.07, rot: Math.PI }, 4.55, 10.4, 1.0, BANDE, '#f4f1ea');
    enseigne('ÉTIQUETTES · HABILLAGE', { x: 160.5 + DX_EN, z: z0 - 0.07, rot: Math.PI }, 3.6, 5.4, 0.5, '#f4f1ea', BANDE);
    enseigne('IMPRIMERIE SAINT-VINCENT', { x: x1 + DX_EN + 0.07, z: pc, rot: Math.PI / 2 }, 5.25, 5.0, 0.55, BANDE, '#f4f1ea');

    /* -- la cour : deux piles de palettes vides, une palette de bobines d'étiquettes filmées près de l'angle du hangar, la
       benne à cartons, un mât d'éclairage (le chariot élévateur, qui décharge les palox, est à part : remorque.js) */
    {
      for (const [x, z, n] of [[184.9, 27.9, 7], [184.9, 29.2, 4]]) {
        for (let i = 0; i < n; i++) L.push(B(0.8, 0.13, 1.2, i % 2 ? PAL : '#8a6e4c', x, 0.07 + i * 0.145, z));
        contact.tache(x + DX_EN, z, 0.6, 0.8, 0.3);
      }
      L.push(B(1.2, 0.14, 0.8, PAL, 172.75, 0.07, 31.75));
      for (const dx of [-0.29, 0.29]) for (const dz of [-0.2, 0.2]) for (let k = 0; k < 3; k++) {
        L.push(C(0.19, 0.19, 0.12, 12, k === 2 ? '#efe4c8' : '#f7f5ef', 172.75 + dx, 0.2 + k * 0.125, 31.75 + dz));
        if (k === 2) L.push(C(0.055, 0.055, 0.012, 8, '#8d7c66', 172.75 + dx, 0.39, 31.75 + dz));
      }
      contact.tache(172.75 + DX_EN, 31.75, 0.8, 0.6, 0.3);
      L.push(B(2.0, 1.3, 3.8, '#3d5a4a', 182.8, 0.8, 44.0), B(2.1, 0.1, 3.9, '#2f4a3c', 182.8, 1.5, 44.0), B(1.8, 0.1, 3.6, '#c9a87a', 182.8, 1.4, 44.0));
      for (const z of [42.4, 45.6]) L.push(B(2.2, 0.15, 0.3, '#2f4a3c', 182.8, 0.08, z));
      contact.tache(182.8 + DX_EN, 44.0, 1.4, 2.2, 0.35);
      L.push(C(0.07, 0.1, 6.4, 6, GRIS, 185.6, 3.2, 33.6), B(1.1, 0.08, 0.1, GRIS, 185.1, 6.35, 33.6), B(0.5, 0.12, 0.3, NOIR, 184.6, 6.3, 33.6), B(0.4, 0.04, 0.22, '#ffe1a0', 184.6, 6.23, 33.6));
    }
    for (const g of L) deplacer(g, DX_EN, 0, 0);
    bati.push(...L);
    contact.jupe(x0 + DX_EN - 0.07, z0 - 0.07, x1 + DX_EN + 0.07, z1 + 0.07, 1.6, 0.45);
    plan.push({ t: 'b', x0: x0 + DX_EN, z0, x1: x1 + DX_EN, z1 });

    /* -- dedans : le sol de béton et ses allées jaunes, le plafond, la charpente, les néons, la porte sectionnelle
       enroulée sous le plafond, le bureau vitré */
    I.push(B(x1 - x0 - 0.4, 0.04, z1 - z0 - 0.4, SOCLE, xm, 0.02, zm), B(x1 - x0 - 0.4, 0.04, z1 - z0 - 0.4, PLAFOND, xm, 5.95, zm));
    for (const x of [LX + 1.25, LX - 2.1]) I.push(B(0.09, 0.006, z1 - z0 - 1.4, JAUNE, x, 0.043, zm));
    I.push(B(x1 - LX - 1.6, 0.006, 0.09, JAUNE, (x1 + LX + 1.25) / 2 - 0.1, 0.043, 24.8));
    for (const x of [156.5, 161.5, 166.5]) {
      for (const z of [z0 + ep + 0.13, z1 - ep - 0.13]) I.push(B(0.24, 5.9, 0.24, BANDE, x, 2.95, z));
      I.push(B(0.2, 0.4, z1 - z0 - 0.4, BANDE, x, 5.7, zm));
    }
    for (const x of [154.5, 158.5, 162.5, 166.5, 170.0]) for (const z of [24.0, 29.0]) {
      I.push(B(1.5, 0.07, 0.2, '#8a9098', x, 5.42, z), B(1.4, 0.04, 0.12, '#eef0f2', x, 5.37, z));
      for (const d of [-0.6, 0.6]) I.push(C(0.006, 0.006, 0.5, 4, NOIR, x + d, 5.7, z));
    }
    I.push(B(4.4, 0.06, p1 - p0 + 0.1, ALU, x1 - 2.45, ph + 0.32, pc));
    for (const z of [p0 - 0.02, p1 + 0.02]) I.push(B(4.4, 0.06, 0.06, GRIS, x1 - 2.45, ph + 0.26, z), B(0.06, ph + 0.3, 0.08, GRIS, x1 - ep - 0.05, (ph + 0.3) / 2, z + (z < pc ? 0.06 : -0.06)));
    I.push(B(0.35, 0.3, 0.45, GRIS, x1 - 4.75, ph + 0.32, pc + 1.0));
    {
      // le bureau vitré, dans l'angle nord-est : allège, vitrage, montants ; sa porte ; son plafond ; dedans, un bureau,
      // l'écran, la chaise, un classeur, une plante
      const bx0 = 166.6, bx1 = x1 - ep, bz0 = z0 + ep, bz1 = 24.4;
      I.push(B(bx1 - bx0, 1.0, 0.1, PANNEAU, (bx0 + bx1) / 2, 0.5, bz1), B(bx1 - bx0, 1.55, 0.03, '#3d5f8e', (bx0 + bx1) / 2, 1.78, bz1), B(bx1 - bx0, 0.08, 0.12, ALU, (bx0 + bx1) / 2, 2.6, bz1));
      for (const x of [bx0, 168.2, 169.8, bx1]) I.push(B(0.06, 1.6, 0.12, ALU, x, 1.8, bz1));
      I.push(B(0.1, 1.0, 23.2 - bz0, PANNEAU, bx0, 0.5, (bz0 + 23.2) / 2), B(0.03, 1.55, 23.2 - bz0, '#3d5f8e', bx0, 1.78, (bz0 + 23.2) / 2), B(0.12, 0.08, bz1 - bz0, ALU, bx0, 2.6, (bz0 + bz1) / 2));
      I.push(B(0.04, 2.1, 0.92, '#3d5f8e', bx0, 1.05, 23.7), B(0.07, 2.16, 0.06, ALU, bx0, 1.08, 23.22), B(0.07, 2.16, 0.06, ALU, bx0, 1.08, 24.2), B(0.06, 0.04, 0.14, ALU, bx0 + 0.04, 1.05, 23.35));
      I.push(B(bx1 - bx0, 0.05, bz1 - bz0, PLAFOND, (bx0 + bx1) / 2, 2.68, (bz0 + bz1) / 2));
      I.push(B(1.6, 0.05, 0.7, PAL, 169.4, 0.75, 21.15));
      for (const [x, z] of [[168.7, 20.88], [170.1, 20.88], [168.7, 21.42], [170.1, 21.42]]) I.push(B(0.05, 0.73, 0.05, NOIR, x, 0.365, z));
      I.push(B(0.5, 0.32, 0.03, NOIR, 169.3, 1.0, 20.95), B(0.46, 0.28, 0.035, '#dfeef8', 169.3, 1.0, 20.965), B(0.06, 0.16, 0.06, NOIR, 169.3, 0.84, 20.95));
      I.push(B(0.46, 0.06, 0.46, '#3b3f48', 169.4, 0.47, 21.95), B(0.46, 0.5, 0.05, '#3b3f48', 169.4, 0.78, 22.2), C(0.025, 0.025, 0.4, 6, NOIR, 169.4, 0.24, 21.95));
      I.push(B(0.46, 1.2, 0.5, '#8d949c', 167.0, 0.6, 21.0), C(0.15, 0.12, 0.3, 8, '#b5532e', 170.9, 0.15, 23.9), S(0.25, '#4f7a32', 170.9, 0.55, 23.9, 1, 1.3, 1, 1));
    }
    /* -- la ligne d'habillage, le long de z en x = LX : la table d'entrée (z de 21,7 à 23,4), le convoyeur (de 23,4 à
       29,4), le monobloc autour de z = 26,7 (corps sur le côté ouest, capot au-dessus du convoyeur, bobines d'étiquettes
       sur sa face ouest, distributeur de capsules au-dessus, écran de commande côté est), la table de sortie (de 29,4 à
       31,3) ; une palette de cartons de bouteilles nues pour la nourrir, une de cartons vides pour ranger les habillées */
    const ZM = 26.7, ZC0 = 23.4, LC = 6.0, YB = 0.892;
    const table = (zc, lz) => {
      I.push(B(1.2, 0.05, lz, INOX, LX, 0.875, zc), B(0.03, 0.05, lz, ALU, LX - 0.6, 0.925, zc), B(0.03, 0.05, lz, ALU, LX + 0.6, 0.925, zc));
      for (const dx of [-0.55, 0.55]) for (const dz of [-lz / 2 + 0.05, lz / 2 - 0.05]) I.push(B(0.05, 0.85, 0.05, GRIS, LX + dx, 0.425, zc + dz));
    };
    table(22.55, 1.7); table(30.35, 1.9);
    I.push(B(1.2, 0.05, 0.03, ALU, LX, 0.925, 21.72), B(1.2, 0.05, 0.03, ALU, LX, 0.925, 31.28));
    I.push(B(0.36, 0.1, LC, '#8e959c', LX, 0.84, ZC0 + LC / 2), B(0.26, 0.012, LC, '#3a3c42', LX, 0.886, ZC0 + LC / 2));
    for (const s of [-1, 1]) I.push(B(0.02, 0.05, LC, ALU, LX + s * 0.13, 0.95, ZC0 + LC / 2));
    for (const z of [23.6, 25.1, 28.1, 29.2]) for (const s of [-1, 1]) I.push(B(0.05, 0.8, 0.05, GRIS, LX + s * 0.15, 0.4, z));
    I.push(C(0.08, 0.08, 0.25, 8, GRIS, LX + 0.3, 0.72, 23.65, 'x'));
    I.push(B(0.95, 1.3, 2.2, '#e8eaec', LX - 0.68, 0.65, ZM), B(1.35, 0.32, 2.2, '#e8eaec', LX - 0.45, 1.62, ZM), B(0.97, 0.06, 2.22, BANDE, LX - 0.68, 1.3, ZM));
    for (const dz of [-1.05, 1.05]) I.push(B(0.06, 0.62, 0.06, ALU, LX + 0.19, 1.15, ZM + dz));
    for (const dz of [-0.45, 0.35]) I.push(B(0.3, 0.32, 0.22, '#c9ccd1', LX - 0.26, 1.18, ZM + dz));
    for (const dz of [-0.5, 0.55]) I.push(C(0.3, 0.3, 0.02, 14, ALU, LX - 1.17, 0.95, ZM + dz, 'x'), C(0.26, 0.26, 0.09, 14, '#f7f5ef', LX - 1.23, 0.95, ZM + dz, 'x'), C(0.07, 0.07, 0.1, 8, '#8d7c66', LX - 1.235, 0.95, ZM + dz, 'x'));
    I.push(C(0.2, 0.1, 0.45, 10, INOX, LX - 0.5, 2.0, ZM - 0.8), C(0.19, 0.19, 0.03, 10, '#7d2333', LX - 0.5, 2.215, ZM - 0.8), B(0.06, 0.3, 0.06, ALU, LX - 0.3, 1.78, ZM - 0.8));
    I.push(B(0.3, 0.04, 0.04, GRIS, LX + 0.4, 1.5, ZM + 1.25), B(0.04, 0.32, 0.46, NOIR, LX + 0.55, 1.5, ZM + 1.25), B(0.045, 0.26, 0.4, '#dfeef8', LX + 0.57, 1.5, ZM + 1.25));
    I.push(C(0.035, 0.035, 0.1, 8, '#2f9e63', LX - 0.3, 1.83, ZM + 0.9), C(0.035, 0.035, 0.1, 8, JAUNE, LX - 0.3, 1.93, ZM + 0.9), C(0.035, 0.035, 0.1, 8, '#c0392b', LX - 0.3, 2.03, ZM + 0.9));
    const palette = (x, z, n, couches, vide) => {
      I.push(B(0.8, 0.14, 1.2, PAL, x, 0.07, z));
      for (let k = 0; k < couches; k++) for (let i = 0; i < n; i++) I.push(B(0.38, vide ? 0.04 : 0.3, 0.54, (i + k) % 2 ? CARTON : '#ad7f4c', x + (i % 2 ? 0.2 : -0.2), 0.14 + (vide ? 0.02 + k * 0.045 : 0.15 + k * 0.31), z + (i < 2 ? -0.28 : 0.28)));
    };
    palette(165.0, 22.3, 4, 3, false); palette(LX + 1.55, 30.6, 4, 6, true);
    I.push(B(0.4, 0.3, 0.27, CARTON, LX + 0.95, 0.15, 31.2), B(0.4, 0.02, 0.27, '#8a6a3a', LX + 0.95, 0.31, 31.2));
    // à l'ouest : rayonnages de bobines d'étiquettes et de cartons, l'imprimante d'étiquettes, l'établi, des palettes
    {
      const r = hasard(7781), BOB = ['#f7f5ef', '#efe4c8', '#f4f1ea', '#c9a87a', '#e8eaec'];
      for (const z of [21.2, 23.85, 26.5, 29.15, 31.8]) for (const x of [151.8, 153.1]) I.push(B(0.08, 4.3, 0.08, BANDE, x, 2.15, z));
      for (const y of [1.4, 2.75, 4.1]) {
        for (const x of [151.8, 153.1]) I.push(B(0.06, 0.1, 10.6, '#d0702f', x, y, 26.5));
        I.push(B(1.3, 0.03, 10.6, '#9a8a72', 152.45, y + 0.065, 26.5));
        for (let z = 21.5; z < 31.6; z += 0.5) {
          if (r() < 0.25) continue;
          if (r() < 0.6) { const c = BOB[Math.floor(r() * BOB.length)]; for (let k = 0; k < 1 + Math.floor(r() * 3); k++) I.push(C(0.2, 0.2, 0.1, 10, c, 152.45, y + 0.13 + k * 0.105, z)); }
          else I.push(B(0.55, 0.3 + r() * 0.25, 0.42, r() < 0.5 ? CARTON : '#ad7f4c', 152.45, y + 0.25, z));
        }
      }
      for (let z = 21.9; z < 31.5; z += 1.3) { I.push(B(1.0, 0.13, 1.2, PAL, 152.45, 0.07, z)); for (let k = 0; k < 2; k++) I.push(B(0.9, 0.42, 1.1, k ? CARTON : '#ad7f4c', 152.45, 0.35 + k * 0.43, z)); }
      I.push(B(3.0, 1.15, 1.1, '#e8eaec', 155.6, 0.575, 21.65), B(2.8, 0.3, 0.9, '#c9ccd1', 155.6, 1.3, 21.65), B(3.02, 0.06, 1.12, BANDE, 155.6, 1.15, 21.65));
      I.push(C(0.28, 0.28, 0.32, 14, '#f7f5ef', 153.85, 0.85, 21.65, 'z'), C(0.22, 0.22, 0.32, 14, '#efe4c8', 157.35, 0.85, 21.65, 'z'));
      I.push(B(0.5, 0.32, 0.04, NOIR, 156.6, 1.62, 22.22), B(0.44, 0.26, 0.045, '#dfeef8', 156.6, 1.62, 22.24));
      I.push(B(2.4, 0.06, 0.6, PAL, 156.2, 0.9, 31.95), B(2.4, 1.0, 0.03, '#8d7c66', 156.2, 1.65, 32.27));
      for (const x of [155.1, 157.3]) I.push(B(0.06, 0.87, 0.5, GRIS, x, 0.435, 31.95));
      for (let i = 0; i < 6; i++) I.push(B(0.05, 0.25 + (i % 3) * 0.08, 0.04, ['#c0392b', NOIR, '#c9a55a'][i % 3], 155.4 + i * 0.35, 1.7, 32.24));
      palette(159.8, 31.5, 4, 2, false);
    }
    for (const g of I) deplacer(g, DX_EN, 0, 0);
    dallesDe(I); // (la dalle de l'entrepôt)
    const inte = new THREE.Mesh(fusion(I), MAT);
    inte.receiveShadow = true; inte.castShadow = false; inte.name = 'entrepôt'; inte.visible = false;
    scene.add(inte);
    interieurs.push({ min: [x0 + DX_EN + 0.1, -1, z0 + 0.1], max: [x1 + DX_EN - 0.1, 6.0, z1 - 0.1], lampes: [155, 161, 167].flatMap(x => [[x + DX_EN, 5.2, 24], [x + DX_EN, 5.2, 29]]), couleur: [0.92, 0.96, 1.0] });

    /* -- les bouteilles : nues (verre sombre, bouchon apparent : tirées-bouchées) et habillées (capsule bordeaux, étiquette
       crème devant, côté ouest ; contre-étiquette blanche et son QR code derrière, côté est, vers la porte). Deux maillages
       en instances : les 24 premières avancent sur le convoyeur (ligne.maj) ; les autres attendent sur la table d'entrée
       ou sont rangées sur la table de sortie. Une bouteille cachée est réduite à rien, à sa place. Pas de couvercle aux
       bouts cachés (le fond sur la table, contre l'épaule, sous le bouchon ou la capsule). */
    const corps = col => [C(0.037, 0.037, 0.21, 7, '#1f3b2a', 0, 0.105, 0, 'y', 0, 0), C(0.016, 0.037, 0.06, 7, '#1f3b2a', 0, 0.24, 0, 'y', 0, 0), C(0.016, 0.016, 0.06, 7, '#1f3b2a', 0, 0.3, 0, 'y', 0, col)];
    const nue = fusion([...corps(1), C(0.0135, 0.0135, 0.012, 6, '#c9a86a', 0, 0.336, 0, 'y', 0, 1)]);
    const habillee = fusion([...corps(0), C(0.0175, 0.0175, 0.066, 7, '#7d2333', 0, 0.312, 0, 'y', 0, 1), B(0.006, 0.085, 0.058, '#efe4c8', -0.036, 0.118, 0),
      B(0.007, 0.012, 0.05, '#7d2333', -0.0365, 0.137, 0), B(0.006, 0.07, 0.05, '#f7f5ef', 0.036, 0.108, 0), B(0.007, 0.024, 0.024, '#2b2b30', 0.0365, 0.1, 0.009)]);
    const NF = 24, PAS = LC / NF;
    const nues = new THREE.InstancedMesh(nue, MAT, NF + 35), habs = new THREE.InstancedMesh(habillee, MAT, NF + 40), mm = new THREE.Matrix4();
    let k = NF;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) nues.setMatrixAt(k++, mm.makeTranslation(LX - 0.4 + i * 0.2, 0.9, 21.9 + j * 0.2));
    k = NF;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 8; j++) habs.setMatrixAt(k++, mm.makeTranslation(LX - 0.4 + i * 0.2, 0.9, 29.65 + j * 0.2));
    for (let i = 0; i < NF; i++) { nues.setMatrixAt(i, mm.identity()); habs.setMatrixAt(i, mm); }
    const A = nues.instanceMatrix.array, H = habs.instanceMatrix.array;
    // les bouteilles du convoyeur, avancées de d mètres : avant le monobloc nues, après habillées
    const placer = d => {
      for (let i = 0; i < NF; i++) {
        const z = ZC0 + (d + i * PAS) % LC, fait = z > ZM ? 1 : 0, o = i * 16;
        A[o] = A[o + 5] = A[o + 10] = 1 - fait; A[o + 12] = LX; A[o + 13] = YB; A[o + 14] = z;
        H[o] = H[o + 5] = H[o + 10] = fait; H[o + 12] = LX; H[o + 13] = YB; H[o + 14] = z;
      }
      envoyer(nues); envoyer(habs);
    };
    // seules les matrices des bouteilles du convoyeur partent vers la carte graphique
    const envoyer = im => { const m = im.instanceMatrix; m.clearUpdateRanges(); m.addUpdateRange(0, NF * 16); m.needsUpdate = true; };
    placer(0.1);
    for (const im of [nues, habs]) { im.castShadow = false; im.receiveShadow = true; im.name = 'bouteilles'; im.visible = false; im.position.x = DX_EN; im.updateMatrix(); im.computeBoundingSphere(); scene.add(im); }
    let parcouru = 0.1;
    const ligne = {
      // dt ; marche : la ligne tourne ; cx, cz : la caméra (de loin, ou bouteilles cachées, rien n'est calculé)
      maj(dt, marche, cx, cz) {
        if (!marche || !nues.visible) return;
        const dx = cx - LX - DX_EN, dz = cz - ZM;
        if (dx * dx + dz * dz > 2500) return;
        parcouru += dt * 0.32; // 32 cm/s : une bouteille toutes les trois quarts de seconde
        placer(parcouru % LC);
      },
      // dessinés seulement de près (monde.maj)
      voir(cx, cz) { const dx = cx - xm - DX_EN, dz = cz - zm, d2 = dx * dx + dz * dz; inte.visible = d2 < 4900; nues.visible = habs.visible = d2 < 2500; },
    };

    /* -- les collisions (posées après les herbes) : les murs (la grande porte laisse passer), le bureau, la ligne et le
       matériel ; dans la cour, le chariot, les palettes, les bobines, la benne, le mât, les bornes */
    plusTard.push(() => {
      const cb = (a, b, c, d) => col.boite(a + DX_EN, b, c + DX_EN, d);
      for (const [a, b, c, d] of [[x0, z0, x1, z0 + ep], [x0, z1 - ep, x1, z1], [x0, z0, x0 + ep, z1], [x1 - ep, z0, x1, p0], [x1 - ep, p1, x1, z1]]) cb(a, b, c, d).haut = true;
      for (const [a, b, c, d] of [[166.55, z0, x1, 24.47], [LX - 0.62, 21.68, LX + 0.62, 23.42], [LX - 0.2, 23.4, LX + 0.2, 29.4], [LX - 1.42, ZM - 1.1, LX + 0.25, ZM + 1.1],
        [LX - 0.62, 29.4, LX + 0.62, 31.32], [164.6, 21.7, 165.4, 22.9], [LX + 1.15, 30.0, LX + 1.95, 31.2], [151.7, 21.1, 153.2, 31.9], [153.6, 21.05, 157.55, 22.25],
        [154.95, 31.6, 157.45, z1 - ep], [159.4, 30.9, 160.2, 32.1], [184.5, 27.3, 185.3, 29.8], [172.15, 31.35, 173.35, 32.15],
        [181.75, 42.05, 183.85, 45.95], [185.5, 33.5, 185.7, 33.7]]) cb(a, b, c, d);
      for (const z of [p0 - 0.35, p1 + 0.35]) col.boiteC(x1 + DX_EN + 0.5, z, 0.2, 0.2);
    });
    return ligne;
  }
  const ligne = entrepot();

  yield 'zone'; // (le chargement : main.js rend la main au navigateur, la barre avance)
  /* ------------------------------------------------------------ la zone d'activités des Coteaux (relief.js : ZA)
     À la sortie du bourg vers l'est, de part et d'autre de la départementale (Teddy, 25/11/2026 : « une petite zone
     industrielle avec 2 ou 3 boîtes, à l'extérieur du village ; il y aura notre bureau aussi, de Solumatic ») : au sud,
     l'imprimerie Saint-Vincent (entrepot) ; au nord, une rue (x de 205,5 à 211,5) qui monte de la départementale jusqu'à
     la grille de Solumatic, au fond, en retrait (Teddy : « pas en bordure de route ») ; à l'est de la rue, la tonnellerie
     du Coteau et son parvis ; à l'ouest, un lot à vendre. Coordonnées du monde ; rien n'est tiré au sort ; collisions
     posées après les herbes. Le bâti fusionné avec son quartier ; le toit de Solumatic à part (il disparaît quand on est
     dedans), son intérieur à part (dessiné seulement dedans ou porte ouverte : solumatic.js). */
  function zoneActivites() {
    // la plaque au logo de Solumatic (à l'entrée, à la grille) : un seul dessin, une seule case de l'atlas
    const PLAQUE_LOGO = (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); logoSolumatic(c, 16, 6, W - 32); };
    const L = [], boites = [], D = []; // (D : les petits détails de Solumatic, dessinés de près seulement : proches)
    const GRIS_F = '#3b3f46', ALU = '#c9ccd1', VERRE = '#2d3846', FER = '#3a3a3e';
    const bat = (x0, z0, x1, z1) => { contact.jupe(x0 - 0.07, z0 - 0.07, x1 + 0.07, z1 + 0.07, 1.6, 0.45); plan.push({ t: 'b', x0, z0, x1, z1 }); };
    // un feuillage qui bouge au vent (poids croissant vers le haut ; k : sa part de vent)
    const feuille = (g, c, k = 1) => {
      g = teinter(g, c, T.feuillage);
      const p = g.attributes.position, n = p.count, w = new Float32Array(n);
      let y0 = Infinity, y1 = -Infinity;
      for (let i = 0; i < n; i++) { const y = p.getY(i); if (y < y0) y0 = y; if (y > y1) y1 = y; }
      for (let i = 0; i < n; i++) w[i] = k * (0.25 + 0.75 * (p.getY(i) - y0) / Math.max(0.01, y1 - y0));
      g.setAttribute('aVent', new THREE.BufferAttribute(w, 1));
      return g;
    };
    const tronc = (x, z, r, h, c = '#5e4a36') => L.push(teinter(C(r * 0.6, r, h, 6, c, x, h / 2, z), c, T.ecorce));
    // des arbres plantés là (pas tirés au sort) : sapin (des cônes étagés), feuillu, cyprès
    const sapin = (x, z, h = 11) => {
      tronc(x, z, 0.24, h * 0.35);
      for (let k = 0; k < 4; k++) { const y0 = h * (0.16 + k * 0.2), hh = h * (0.4 - k * 0.055), r = h * (0.22 - k * 0.042); L.push(feuille(C(0, r, hh, 8, k % 2 ? '#2f4a2e' : '#36532f', x, y0 + hh / 2, z), k % 2 ? '#2f4a2e' : '#36532f', 0.5)); }
      boites.push([x - 0.4, z - 0.4, x + 0.4, z + 0.4]); plan.push({ t: 'a', x, z, r: h * 0.2 }); contact.tache(x, z, h * 0.2, h * 0.2, 0.3);
    };
    // (un feuillu : tilleul ou érable, nu en décembre, arbres.js)
    const feuillu = (x, z, h = 8) => {
      planter(hache(x * 0.3, z * 0.7) < 0.5 ? 'tilleul' : 'erable', x, 0, z, h * 1.25, { R: h * 0.42 });
      boites.push([x - 0.35, z - 0.35, x + 0.35, z + 0.35]); plan.push({ t: 'a', x, z, r: h * 0.3 }); contact.tache(x, z, h * 0.26, h * 0.26, 0.2);
    };
    const cypres = (x, z, h = 10) => {
      tronc(x, z, 0.16, h * 0.2);
      L.push(feuille(S(1, '#2c4a2c', x, h * 0.55, z, 0.95, h * 0.46, 0.95, 1), '#2c4a2c', 0.6));
      boites.push([x - 0.35, z - 0.35, x + 0.35, z + 0.35]); plan.push({ t: 'a', x, z, r: 1 });
    };
    // une table de pique-nique en bois : le plateau, deux bancs, les pieds
    const pique = (x, z, rot = 0) => {
      const r = (lx, lz) => [x + lx * Math.cos(rot) + lz * Math.sin(rot), z - lx * Math.sin(rot) + lz * Math.cos(rot)];
      const pb = (w, h, d, c, lx, y, lz) => { const [X, Z] = r(lx, lz); L.push(B(w, h, d, c, X, y, Z, rot)); };
      for (const k of [-0.27, -0.09, 0.09, 0.27]) pb(1.8, 0.045, 0.17, '#9a7b55', 0, 0.74, k);
      for (const s of [-1, 1]) { pb(1.8, 0.045, 0.27, '#9a7b55', 0, 0.45, s * 0.6); }
      for (const e of [-0.62, 0.62]) { for (const s of [-1, 1]) pb(0.07, 0.74, 0.07, '#7d6b55', e, 0.37, s * 0.26); pb(0.07, 0.06, 1.5, '#7d6b55', e, 0.4, 0); }
      const q = Math.abs(Math.sin(rot)) > 0.5; boites.push(q ? [x - 0.8, z - 1.0, x + 0.8, z + 1.0] : [x - 1.0, z - 0.8, x + 1.0, z + 0.8]);
      contact.tache(x, z, 1.1, 0.9, 0.25);
    };

    /* -- la rue de la zone : bordures, arbres d'alignement à l'ouest, lampadaires à l'est, une borne d'incendie */
    for (const x of [205.42, 211.58]) L.push(B(0.16, 0.14, 50.6, '#d9cdb2', x, 0, -18.9));
    for (const z of [-6, -18, -30, -40]) feuillu(203.6, z, 6.5);
    for (const z of [-8, -28]) { // (renversables : mobilier.js)
      const it = renversable('lampadaire', 212.4, z);
      L.push(...it.geos(C(0.06, 0.09, 5.4, 6, GRIS_F, 212.4, 2.7, z), B(1.0, 0.07, 0.1, GRIS_F, 211.95, 5.4, z), B(0.5, 0.1, 0.36, '#ffe1a0', 211.5, 5.33, z)));
      boites.push(it.differee([212.25, z - 0.15, 212.55, z + 0.15]));
    }
    L.push(C(0.12, 0.14, 0.7, 8, '#c0392b', 204.6, 0.35, -21.5), C(0.14, 0.14, 0.1, 8, '#c0392b', 204.6, 0.72, -21.5), C(0.05, 0.05, 0.3, 6, '#c0392b', 204.6, 0.5, -21.5, 'x'));
    boites.push([204.4, -21.7, 204.8, -21.3]);
    // le lot à vendre, à l'ouest de la rue
    panneau((c, W, H) => {
      c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, W, H); c.fillStyle = '#2c3e66'; c.fillRect(0, 0, W, H * 0.34);
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#f4f1ea'; c.font = 'bold 30px Arial, sans-serif'; c.fillText('ZA des Coteaux', W / 2, H * 0.17);
      c.fillStyle = '#2c3e66'; c.font = 'bold 34px Arial, sans-serif'; c.fillText('Lot disponible', W / 2, H * 0.58);
      c.font = '22px Arial, sans-serif'; c.fillText('à vendre', W / 2, H * 0.82);
    }, 1.8, 1.2, 196, 1.6, -14, 0);
    boites.push([195.1, -14.12, 196.9, -13.88]); // (le panneau, 1,8 m de large à hauteur de tête sur son seul poteau ; 09/12/2026)

    /* -- Solumatic, au fond, et son site clos (SITE). Le bâtiment : un rez-de-chaussée à toit plat de 27,75 x 33,3 m dedans
       (le plan des bureaux agrandi de 30 % : solumatic.js), d'après les photos de Teddy (18/12/2026 : « rendre le batiment
       Solumatic beaucoup plus réaliste et fidèle au vrai ») : l'enduit crème (modeles.js, T.crepi : son grain, ses
       éclaboussures en pied de mur, ses coulures sous la couvertine) sur un socle, la façade en panneaux (de larges lés en
       léger relief entre les travées des fenêtres, la travée de chaque fenêtre en retrait), la couvertine blanche de
       l'acrotère ; les fenêtres de PVC blanc, leur volet roulant blanc baissé comme dedans (VOLETS), leur appui de béton et
       ses coulures, une grille de ventilation au-dessus. La devanture, au sud : à l'ouest, le parement de pierre de l'angle
       (de longues dalles claires tachées de gris, qui tournent sur la façade ouest), la baie d'Atlas en retrait sous son
       grand volet roulant baissé, deux marches, la marquise cintrée (arceaux blancs, verre laiteux) ; puis les fenêtres de
       Soleil sous l'enseigne (un panneau rigide gris clair, le logo), celles du plateau téléphonique et deux projecteurs. À
       l'ouest, la baie coulissante d'Atlas et le coffre plat de son store, six fenêtres, trois cyprès. À l'est, la double
       porte de service (tôle grise passée, tachée), l'entrée (une porte pleine blanche, le visiophone, le lecteur de badge ;
       le cendrier et la corbeille sur l'allée d'enrobé), une applique, les fenêtres. Au nord, la clim, les conteneurs, l'abri
       de jardin. Autour : un massif au sud, la pelouse à l'ouest et à l'est, des feuilles mortes au nord. Le toit (à part :
       il disparaît quand on est dedans) : le bac acier au-dessus du rang de la devanture, la membrane et ses lés, six
       lanterneaux, la clim, les ventilations, la trappe, le relevé contre l'acrotère. Dedans, l'extérieur n'est plus
       dessiné : l'intérieur (un maillage à part, son plafond, ses écrans) se suffit à lui-même. La nuit, les lampadaires,
       l'applique, les projecteurs, le spot du porche et les bornes allument leurs flaques au sol et leurs halos sur les murs
       (lumieres : plus bas). */
    const I = interieurSolumatic();
    const toitS = [], trans = [], sols = [], nuitSol = [], nuitMur = []; // le toit (à part) ; des dalles ; la nuit : [x, z, rayon], [mur, le long, y, largeur, hauteur, vers le haut]
    const ANTH = GRIS_F, CREPI = '#ecebe5', SOCLE = '#e0ded7', BETON = '#a9a399', APPUI = '#bdb7a9', VOLET = '#eeeeea', LAME = '#d6d6d1', PVC = '#f1f1ee', COUV = '#e9eae6';
    const GRILLAGE = '#3c3f45', POLY = '#efe6cc', LAMPE = '#ffe1a0', GALVA = '#9aa0a6', PIERRE = '#d5d3cc', BLANC = '#e9ebe8', NOIR = '#2b2b30';
    const TERRE_M = '#5b4636', FEUILLES_M = '#7a3f2e', PELOUSE = '#7f9046', ENROBE_V = '#55575f', MARCHE = '#c9c4b8';
    // (27/12/2026) le jardin du Presbytère, là où était le site jusqu'au déménagement (jardin.js) : avant le bâtiment, pour que
    // son mobilier, celui de l'ancien site, garde ses numéros au registre ; tout ce qui se renverse chez Solumatic, posé
    // après lui, va au rang 12 (mobilier.js : au bout du registre)
    const murets = [], jardin = construireJardin({ L, D, boites, bas: murets, plan, rect, contact, planter, panneau, pique, dalle4, dallesDe, feuille });
    plusTard.push(() => { for (const [a, b, c, d, h] of murets) { const bo = col.boite(a, b, c, d); bo.haut = false; if (h) bo.h = h; } });
    const nMob = MOBILIER.liste.length;
    let porteSolu, bache;
    // la devanture, d'ouest en est (essais) : la baie d'Atlas, le parement de pierre, les fenêtres, l'enseigne, les vitrines
    // (plus aucune)
    const devanture = { baie: [PORTE_ATLAS.x - PORTE_ATLAS.l / 2, PORTE_ATLAS.x + PORTE_ATLAS.l / 2], fenetres: FENETRES.filter(f => f[0] === 's').map(([, p, l]) => [p - l / 2, p + l / 2]).sort((a, b) => a[0] - b[0]), vitrines: VITRINES.length };
    const { x0: sx0, x1: sx1, z1: sz1 } = SOLU, uX = u => sx1 - K_SOLU * u, vZ = v => sz1 - K_SOLU * v; // (le plan en mètres, comme solumatic.js)
    // une façade vue de dehors ('s', 'e', 'n', 'o') : P(w, h, d, c, y, av, le) pose un pavé de largeur w le long du mur, haut
    // de h, épais de d, son milieu à av mètres devant le mur, à la position le (x au sud et au nord, z à l'est et à l'ouest)
    const face = m => {
      const { X0, X1, Z0, Z1 } = SITE, ns = m === 's' || m === 'n', o = m === 's' || m === 'e' ? 1 : -1, f = ns ? (m === 's' ? Z1 : Z0) : m === 'e' ? X1 : X0;
      const P = (w, h, d, c, y, av, le, dest = L) => { const g = ns ? B(w, h, d, c, le, y, f + o * av) : B(d, h, w, c, f + o * av, y, le); dest.push(g); return g; };
      P.pt = (av, le) => (ns ? [le, f + o * av] : [f + o * av, le]); P.m = m; P.ns = ns; P.o = o;
      return P;
    };
    const F = { s: face('s'), e: face('e'), n: face('n'), o: face('o') };
    // (les morceaux de [a, b] hors des trous [début, fin])
    const hors = (a, b, trous) => { const r = []; let p = a; for (const [t0, t1] of [...trous].sort((s, t) => s[0] - t[0])) { if (t0 > p) r.push([p, Math.min(t0, b)]); p = Math.max(p, t1); } if (b > p) r.push([p, b]); return r; };
    {
      const { x0, x1, z0, z1, ep, H } = SOLU, { X0, X1, Z0, Z1 } = SITE, HT = H + 0.35, zm = (Z0 + Z1) / 2;
      const PT = PORTE_ATELIER, PA = PORTE_ATLAS, e0 = ENTREE.z - ENTREE.l / 2, e1 = ENTREE.z + ENTREE.l / 2, Su = F.s, E = F.e, N = F.n, O = F.o;
      // (le parement de pierre de l'angle sud-ouest, d'après les photos : au sud, de l'angle à la cloison d'Atlas et de
      // Soleil, la baie d'Atlas en retrait au milieu ; à l'ouest, sur 2,6 m depuis l'angle)
      const PS0 = X0 - 0.08, PS1 = uX(13.72) - 0.05, PW = Z1 - 2.6;
      devanture.pierre = [PS0, PS1];
      // (27/12/2026, la façade du nord, celle qu'on voit de la départementale : le site a été déplacé sans être tourné, elle
      // n'était qu'un mur d'enduit et une petite enseigne au-dessus des fenêtres. Le même parement de pierre qu'à la
      // devanture sur sa partie aveugle, de l'angle nord-ouest à la première fenêtre (PN1), la grande enseigne dessus,
      // deux projecteurs, une jardinière de buis au pied ; les deux arbres plantés devant ne le sont plus)
      const PN1 = Math.min(...FENETRES.filter(f => f[0] === 'n').map(([, p, l]) => p - l / 2)) - 0.3;
      devanture.pierreNord = [PS0, PN1];
      // les murs (creux : on entre), percés à la porte d'entrée ; le socle, en saillie ; la couvertine de l'acrotère, blanche,
      // pliée sur ses deux faces
      const paroi = (w, d, x, z, y0 = 0) => L.push(B(w, HT - y0, d, CREPI, x, (y0 + HT) / 2, z));
      paroi(ep, Z1 - Z0, x0 - ep / 2, zm); paroi(x1 - x0, ep, (x0 + x1) / 2, z0 - ep / 2); paroi(x1 - x0, ep, (x0 + x1) / 2, z1 + ep / 2);
      paroi(ep, e0 - Z0, x1 + ep / 2, (Z0 + e0) / 2); paroi(ep, Z1 - e1, x1 + ep / 2, (e1 + Z1) / 2); paroi(ep, ENTREE.l, x1 + ep / 2, ENTREE.z, ENTREE.h);
      const socle = (P, a, b) => P(b - a, 0.35, 0.16, SOCLE, 0.175, 0.0, (a + b) / 2);
      socle(N, PN1, X1 + 0.025); socle(O, Z0, PW); socle(Su, PS1, X1 + 0.025);
      for (const [a, b] of [[Z0, e0 - 0.1], [e1 + 0.1, PT.z - PT.l / 2 - 0.1], [PT.z + PT.l / 2 + 0.1, Z1]]) socle(E, a, b);
      for (const [P, a, b] of [[Su, X0 - 0.06, X1 + 0.06], [N, X0 - 0.06, X1 + 0.06], [E, Z0 - 0.06, Z1 + 0.06], [O, Z0 - 0.06, Z1 + 0.06]]) {
        P(b - a, 0.05, ep + 0.12, COUV, HT + 0.025, -ep / 2, (a + b) / 2, toitS); P(b - a, 0.11, 0.012, COUV, HT - 0.035, 0.06, (a + b) / 2, toitS);
      }
      // les lés d'enduit (photos : la façade en panneaux ; entre les travées des fenêtres, de larges bandes en léger relief,
      // du socle à la couvertine ; la travée de chaque fenêtre en retrait de 4 cm sur toute sa hauteur)
      {
        const yb0 = 0.35, yb1 = HT - 0.09, tr = { s: [[PS0, PS1]], n: [[PS0 - 0.1, PN1]], e: [[e0 - 0.09, e1 + 0.09], [PT.z - PT.l / 2 - 0.1, PT.z + PT.l / 2 + 0.1]], o: [[PW, Z1 + 0.1]] };
        for (const [m, p, l, g] of FENETRES) {
          const d = l / 2 + 0.05; tr[m].push([p - d, p + d]);
          // (l'ombre fine au creux de la travée, de chaque côté : ce qui la dessine sur les photos)
          if (g !== 'baie') for (const s of [-1, 1]) F[m](0.025, yb1 - yb0, 0.004, '#c9c4b7', (yb0 + yb1) / 2, 0.002, p + s * (d - 0.0125), D);
        }
        for (const [m, a, b] of [['s', X0 - 0.06, X1 + 0.06], ['n', X0 - 0.06, X1 + 0.06], ['e', Z0 - 0.06, Z1 + 0.06], ['o', Z0 - 0.06, Z1 + 0.06]]) {
          for (const [s0, s1] of hors(a, b, tr[m])) if (s1 - s0 > 0.05) F[m](s1 - s0, yb1 - yb0, 0.06, CREPI, (yb0 + yb1) / 2, 0.03, (s0 + s1) / 2);
        }
      }
      // les fenêtres (solumatic.js : FENETRES, FEN, VOLETS ; photos) : PVC blanc, le coffre du volet roulant dans la travée, la
      // vitre (jamais allumée : à la nuit, le bureau est vide), le volet roulant blanc baissé comme dedans (lames, lame finale),
      // l'appui de béton gris et sa goutte d'eau ; sous l'appui, des coulures : des traînées dégradées de longueur inégale
      // (sommets colorés : rien dans le shader) ; au-dessus, à mi-hauteur, la grille de ventilation de la travée
      const tra = { p: [], c: [] }, cT = new THREE.Color('#d0cbbd'), cB = new THREE.Color(CREPI);
      const trainee = (P, le, w, yh, long) => {
        const [ax, az] = P.pt(0.006, le - w / 2), [bx, bz] = P.pt(0.006, le + w / 2), yb = yh - long, nx = P.ns ? 0 : P.o, nz = P.ns ? P.o : 0;
        const A = [ax, yh, az, 1], Bh = [bx, yh, bz, 1], Bb = [bx, yb, bz, 0], Ab = [ax, yb, az, 0];
        const droit = nx * (bz - az) - nz * (bx - ax) > 0; // (la face tournée vers le dehors)
        for (const q of droit ? [A, Bh, Bb, A, Bb, Ab] : [A, Bb, Bh, A, Ab, Bb]) { tra.p.push(q[0], q[1], q[2]); tra.c.push(q[3]); }
      };
      FENETRES.forEach(([m, p, l, g], i) => {
        const P = F[m];
        if (g === 'baie') {
          // la baie coulissante d'Atlas (photo de l'ouest) : deux vantaux de PVC blanc, le verre ; au-dessus, le coffre plat du
          // store, plus large qu'elle ; le seuil
          const h = BAIE.h;
          for (const s of [-1, 1]) P(0.07, h, 0.07, PVC, h / 2, 0.035, p + s * (l / 2 - 0.035));
          P(l, 0.07, 0.07, PVC, h - 0.035, 0.035, p); P(l, 0.06, 0.07, PVC, 0.03, 0.035, p); P(0.09, h - 0.1, 0.08, PVC, h / 2, 0.04, p);
          P(l - 0.1, h - 0.1, 0.02, VERRE, h / 2, 0.012, p);
          P(l + 0.45, 0.13, 0.36, PVC, h + 0.32, 0.18, p); P(l + 0.45, 0.02, 0.02, '#d9dad6', h + 0.25, 0.355, p);
          P(l + 0.1, 0.03, 0.14, APPUI, 0.015, 0.07, p);
          return;
        }
        const y0 = FEN.y0, y1 = FEN.y1, hy = y1 - y0, ym = (y0 + y1) / 2, kv = VOLETS_SOLU[i], yv = y1 - kv * (hy - 0.05);
        P(l + 0.1, 0.17, 0.06, PVC, y1 + 0.085, 0.03, p);
        for (const s of [-1, 1]) P(0.05, hy, 0.06, PVC, ym, 0.03, p + s * (l / 2 + 0.025));
        P(l, 0.05, 0.05, PVC, y0 + 0.025, 0.025, p);
        P(l - 0.04, hy - 0.05, 0.02, VERRE, ym, 0.01, p); P(0.06, hy - 0.08, 0.03, PVC, ym, 0.017, p);
        if (kv > 0.02) { P(l - 0.04, y1 - yv, 0.02, VOLET, (y1 + yv) / 2, 0.034, p); for (let y = yv + 0.05; y < y1 - 0.02; y += 0.05) P(l - 0.04, 0.006, 0.024, LAME, y, 0.036, p, D); }
        P(l - 0.03, 0.035, 0.035, '#dcdcd7', yv + 0.0175, 0.036, p);
        P(l + 0.22, 0.05, 0.1, APPUI, y0 - 0.025, 0.05, p); P(l + 0.22, 0.03, 0.012, APPUI, y0 - 0.055, 0.095, p);
        const lt = l + 0.22;
        for (let k = 0, u = -lt / 2 + 0.04; k < 7 && u < lt / 2 - 0.08; k++) { const h = ((i * 7 + k * 5) % 9) / 9, w = 0.06 + 0.16 * (((i + k * 3) % 5) / 4); trainee(P, p + u + w / 2, w, y0 - 0.07, 0.08 + 0.3 * h * h); u += w + 0.04 + 0.14 * (((i * 3 + k) % 4) / 3); }
        if (m !== 's') { P(0.26, 0.08, 0.012, '#d9d4c7', 3.55, 0.006, p, D); for (let k = 0; k < 3; k++) P(0.22, 0.012, 0.016, '#6d6a63', 3.525 + k * 0.025, 0.01, p, D); }
      });
      // le parement de pierre (photos : de longues dalles de pierre claire posées en assises, tachées de gris par la pluie ;
      // le tuffeau du shader, T.pierre), jusque sous la couvertine
      {
        const yp = HT - 0.09, xa = PA.x - PA.l / 2 - 0.25, xb = PA.x + PA.l / 2 + 0.25;
        const pierre = (P, a, b, y0, y1) => P(b - a, y1 - y0, 0.08, PIERRE, (y0 + y1) / 2, 0.04, (a + b) / 2);
        pierre(N, PS0, PN1, 0, yp); // (la façade du nord)
        {
          const xs = (PS0 + PN1) / 2, lj = PN1 - PS0 - 1.6;
          for (const x of [xs - 1.9, xs + 1.9]) { N(0.3, 0.2, 0.16, ANTH, 4.06, 0.21, x); N(0.06, 0.06, 0.2, ANTH, 4.06, 0.07, x); N(0.26, 0.02, 0.1, LAMPE, 3.95, 0.23, x); nuitMur.push([N, x, 3.95, 4.2, 3.7, false, 0.1]); }
          // la jardinière : un bac de béton clair, la terre, sept boules de buis
          N(lj, 0.42, 0.6, '#cfcabd', 0.21, 0.38, xs); N(lj - 0.12, 0.03, 0.48, '#5a4636', 0.425, 0.38, xs, D);
          for (let k = 0; k < 7; k++) { const [bx, bz] = N.pt(0.38, xs + (k - 3) * (lj - 0.9) / 6); L.push(feuille(S(0.3, '#3f5a34', bx, 0.66, bz, 1, 0.9, 1), '#3f5a34', 0.25)); }
          { const [ax, az] = N.pt(0.08, xs - lj / 2), [bx, bz] = N.pt(0.68, xs + lj / 2); boites.push([Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz)]); }
        }
        pierre(Su, PS0, xa - 0.3, 0, yp); pierre(Su, xb + 0.3, PS1, 0, yp); pierre(Su, xa - 0.3, xb + 0.3, 2.85, yp); pierre(O, PW, Z1 + 0.08, 0, yp);
        // le porche d'Atlas (photos) : la baie en retrait entre deux joues de pierre, fermée par un grand volet roulant blanc
        // baissé (son coffre, ses coulisses, ses lames) ; deux marches de béton ; au-dessus, la marquise cintrée, sans poteau :
        // des arceaux blancs qui partent du mur et retombent, le verre laiteux dessus (les translucides) ; un spot dessous
        const pr = 0.75, yc = 2.5, zv = pr - 0.2, xm = (xa + xb) / 2;
        for (const x of [xa - 0.15, xb + 0.15]) Su(0.3, yc + 0.35, pr, PIERRE, (yc + 0.35) / 2, pr / 2, x);
        Su(xb - xa, 0.35, 0.3, PVC, yc + 0.175, pr - 0.15, xm); Su(xb - xa, 0.02, 0.02, '#d9dad6', yc - 0.01, pr - 0.02, xm);
        for (const x of [xa + 0.03, xb - 0.03]) Su(0.06, yc, 0.07, PVC, yc / 2, zv, x);
        Su(xb - xa - 0.12, yc - 0.09, 0.025, VOLET, (yc + 0.09) / 2, zv, xm); Su(xb - xa - 0.1, 0.05, 0.04, '#dcdcd7', 0.115, zv, xm);
        for (let y = 0.2; y < yc - 0.03; y += 0.06) Su(xb - xa - 0.12, 0.006, 0.03, LAME, y, zv + 0.002, xm, D);
        boites.push([xa - 0.3, Z1, xb + 0.3, Z1 + pr]);
        sols.push(B(xb - xa + 0.9, 0.14, 0.55, MARCHE, xm, 0.15, Z1 + zv + 0.29), B(xb - xa + 1.5, 0.08, 0.5, MARCHE, xm, 0.11, Z1 + zv + 0.81));
        const cx0 = X0 - 0.02, cx1 = xb + 0.55, zF = Z1 + 1.9, yH = 3.45, yB = 2.95;
        const prof = [0, 0.25, 0.5, 0.75, 1].map(t => [Z1 + 0.1 + (zF - Z1 - 0.1) * t, yH - (yH - yB) * t * t]);
        const na = Math.round((cx1 - cx0) / 0.62);
        for (let k = 0; k <= na; k++) { const x = cx0 + 0.03 + k * (cx1 - cx0 - 0.06) / na; for (let j = 1; j < prof.length; j++) L.push(manche([x, prof[j - 1][1], prof[j - 1][0]], [x, prof[j][1], prof[j][0]], 0.022, PVC)); }
        L.push(C(0.035, 0.035, cx1 - cx0, 8, PVC, (cx0 + cx1) / 2, yH, Z1 + 0.1, 'x'), C(0.028, 0.028, cx1 - cx0, 8, PVC, (cx0 + cx1) / 2, yB, zF, 'x'));
        const at = new Atelier();
        for (let j = 1; j < prof.length; j++) at.quad([cx0, prof[j - 1][1] + 0.025, prof[j - 1][0]], [cx1, prof[j - 1][1] + 0.025, prof[j - 1][0]], [cx1, prof[j][1] + 0.025, prof[j][0]], [cx0, prof[j][1] + 0.025, prof[j][0]], POLY, undefined, [0, 1, 0]);
        trans.push(...at.geos());
        L.push(B(0.16, 0.012, 0.16, LAMPE, xm, yc - 0.006, Z1 + pr - 0.12)); nuitSol.push([xm, Z1 + 1.4, 2.4]);
      }
      // l'entrée (façade est ; photos) : une porte pleine blanche dans son dormant de PVC, le visiophone et le lecteur de
      // badge, le paillasson encastré ; sur l'allée d'enrobé, le cendrier et la corbeille ; une caméra au-dessus
      {
        for (const z of [e0 - 0.035, e1 + 0.035]) E(0.07, ENTREE.h + 0.07, 0.1, PVC, (ENTREE.h + 0.07) / 2, 0.05, z);
        E(ENTREE.l + 0.14, 0.07, 0.1, PVC, ENTREE.h + 0.035, 0.05, ENTREE.z);
        E(0.15, 0.26, 0.04, NOIR, 1.4, 0.08, e1 + 0.34, D); E(0.09, 0.07, 0.01, '#3d5f8e', 1.46, 0.105, e1 + 0.34, D); E(0.03, 0.03, 0.01, '#c9ccd1', 1.33, 0.105, e1 + 0.34, D); E(0.07, 0.11, 0.03, NOIR, 1.12, 0.075, e1 + 0.34, D);
        D.push(B(0.95, 0.012, 1.4, '#3a3a3a', X1 + 0.55, 0.09, ENTREE.z));
        // (Teddy, 27/11/2026 : « y'a toujours Romane qui arrive avant et qui fume devant le bureau » : le cendrier sur pied en
        // (x1 + 1,3, ENTREE.z - 2,4), convenu avec solumatic.js ; autour de (x1 + 1,9, ENTREE.z - 2,0), sa place, rien à
        // moins de 0,6 m)
        const xc = X1 + 0.45, xr = x1 + 1.3, zr = ENTREE.z - 2.4;
        L.push(C(0.115, 0.12, 0.03, 12, '#7d8288', xr, 0.085, zr), C(0.085, 0.085, 0.86, 12, '#c4c8cc', xr, 0.53, zr), C(0.11, 0.11, 0.05, 12, '#9aa0a6', xr, 0.985, zr), C(0.09, 0.09, 0.012, 12, NOIR, xr, 1.012, zr));
        for (let k = -2; k <= 2; k++) L.push(B(0.016, 0.012, 0.17 - Math.abs(k) * 0.03, '#c4c8cc', xr + k * 0.034, 1.018, zr));
        // (la corbeille : renversable, mobilier.js ; le cendrier de Romane reste)
        const ic = renversable('corbeille', xc, ENTREE.z - 1.75);
        L.push(...ic.geos(C(0.21, 0.19, 0.8, 10, ANTH, xc, 0.47, ENTREE.z - 1.75), C(0.22, 0.22, 0.05, 10, '#5b5f66', xc, 0.895, ENTREE.z - 1.75)));
        boites.push([xr - 0.08, zr - 0.08, xr + 0.08, zr + 0.08], ic.differee([xc - 0.24, ENTREE.z - 2.0, xc + 0.24, ENTREE.z - 1.5]));
        E(0.07, 0.07, 0.24, BLANC, 3.5, 0.13, e0 - 0.35); E(0.05, 0.12, 0.05, BLANC, 3.6, 0.03, e0 - 0.35);
      }
      // la double porte de service (le plateau téléphonique, une sortie de secours ; photos) : deux vantaux de tôle grise, la
      // peinture passée, tachée par plaques ; le dormant blanc, les poignées, le seuil
      E(PT.l + 0.16, PT.h + 0.08, 0.08, PVC, (PT.h + 0.08) / 2, 0.02, PT.z); E(PT.l - 0.06, PT.h - 0.05, 0.03, '#a9b0b3', PT.h / 2, 0.075, PT.z); E(0.03, PT.h - 0.05, 0.04, '#a9adac', PT.h / 2, 0.08, PT.z);
      for (const [dz, y, w, h, c] of [[-0.55, 1.5, 0.3, 0.5, 0], [-0.25, 0.7, 0.22, 0.45, 1], [0.35, 1.2, 0.4, 0.6, 0], [0.62, 0.45, 0.25, 0.3, 1], [0.2, 1.9, 0.2, 0.25, 0], [-0.72, 0.4, 0.18, 0.4, 0], [0.7, 1.75, 0.16, 0.5, 1], [-0.4, 1.95, 0.35, 0.2, 1], [0.45, 0.3, 0.3, 0.25, 0]]) E(w, h, 0.004, c ? '#8c9599' : '#d3d6d4', y, 0.0915, PT.z + dz, D);
      for (const d of [-1, 1]) E(0.18, 0.03, 0.06, '#7d8288', 1.05, 0.1, PT.z + d * 0.12);
      L.push(B(0.6, 0.02, PT.l + 0.3, BETON, X1 + 0.3, 0.08, PT.z));
      // l'enseigne, au-dessus des deux fenêtres du milieu (photo de la devanture) : un panneau rigide gris clair, le logo ; sa propre
      // texture, son chant d'aluminium (dans le toit) ; posée devant les lés d'enduit (6 cm), jamais dans leur plan
      {
        const bx = uX(7.275), by = 3.49, bw = 5.6, bh = 1.45, FOND = '#d9dde2';
        Su(bw + 0.05, bh + 0.05, 0.03, '#b9bdc2', by, 0.075, bx, toitS);
        // (sans copie gardée, une fois envoyée à la carte graphique : modeles.js, texturePeinte)
        const tex = texturePeinte(1024, Math.round(1024 * bh / bw), (c, W, H2) => {
          const w = Math.min(W * 0.8, H2 * 0.72 * 1602 / 378);
          c.fillStyle = FOND; c.fillRect(0, 0, W, H2);
          logoSolumatic(c, (W - w) / 2, (H2 - w * 378 / 1602) / 2, w, FOND);
        }, 'tot');
        bache = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh).translate(bx, by, Z1 + 0.092), new THREE.MeshLambertMaterial({ map: tex }));
        bache.name = 'enseigne Solumatic'; bache.matrixAutoUpdate = false; bache.renderOrder = ORDRE.bati;
        devanture.bache = [bx - bw / 2, bx + bw / 2];
        // (27/12/2026, aux Coteaux) la même enseigne sur la façade du nord, tournée vers la départementale, et sur celle de
        // l'est, au nord de l'entrée, tournée vers l'allée des Coteaux et la grille : la même texture, deux panneaux de plus
        // (la grande, 6,4 m, sur le parement de pierre du nord : pierreNord)
        const wn = 6.4, hn = wn * bh / bw, yn = 2.32, xn = (devanture.pierreNord[0] + devanture.pierreNord[1]) / 2, ze = ENTREE.z - 5.4, we = 4.6, he = we * bh / bw;
        N(wn + 0.07, hn + 0.07, 0.03, '#b9bdc2', yn, 0.155, xn, toitS); E(we + 0.05, he + 0.05, 0.03, '#b9bdc2', by, 0.075, ze, toitS);
        const bn = new THREE.Mesh(new THREE.PlaneGeometry(wn, hn).rotateY(Math.PI).translate(xn, yn, Z0 - 0.172), bache.material), be = new THREE.Mesh(new THREE.PlaneGeometry(we, he).rotateY(Math.PI / 2).translate(X1 + 0.092, by, ze), bache.material);
        for (const m of [bn, be]) { m.name = 'enseigne Solumatic'; m.matrixAutoUpdate = false; m.renderOrder = ORDRE.bati; bache.add(m); }
        devanture.enseignes = { nord: [xn - wn / 2, xn + wn / 2], est: [ze - we / 2, ze + we / 2] };
      }
      // les deux projecteurs, au-dessus des fenêtres du plateau ; leur halo sur le mur, la nuit
      for (const x of [uX(4.15), uX(2.45)]) { Su(0.3, 0.2, 0.16, ANTH, 4.06, 0.13, x); Su(0.06, 0.06, 0.12, ANTH, 4.06, 0.03, x); Su(0.26, 0.02, 0.1, LAMPE, 3.95, 0.15, x); nuitMur.push([Su, x, 3.95, 3.2, 3.5, false]); }
      // l'applique (photos : une seule, au-dessus de la double porte) ; son halo sur le mur et sa flaque au sol, la nuit
      const applique = (P, le) => {
        P(0.12, 0.26, 0.12, ANTH, 3.1, 0.07, le, D); P(0.08, 0.015, 0.08, LAMPE, 2.965, 0.07, le, D); P(0.08, 0.015, 0.08, LAMPE, 3.235, 0.07, le, D);
        nuitMur.push([P, le, 2.96, 2.0, 2.6, false], [P, le, 3.24, 1.2, 1.0, true]);
        const [x, z] = P.pt(0.9, le); nuitSol.push([x, z, 1.9]);
      };
      applique(E, e1 + 0.3);
      // les caméras (deux dômes aux angles, sous la couvertine), le boîtier d'alarme et son flash
      for (const [P, le] of [[Su, X1 - 0.45], [N, X0 + 0.45]]) { P(0.06, 0.06, 0.22, BLANC, HT - 0.5, 0.11, le, D); P(0.16, 0.05, 0.16, BLANC, HT - 0.55, 0.22, le, D); const [x, z] = P.pt(0.22, le); D.push(S(0.075, NOIR, x, HT - 0.6, z, 1, 0.8, 1, 1)); }
      E(0.3, 0.38, 0.1, BLANC, 3.6, 0.07, vZ(0.9), D); E(0.12, 0.06, 0.04, '#e07a1f', 3.84, 0.12, vZ(0.9), D);
      // les abords du bâtiment (photos) : au sud, un massif le long du mur (terre, feuilles mortes, petits conifères, fougères,
      // un houx) et sa bordure de béton ; à l'ouest, la pelouse jusqu'au mur, trois cyprès d'Italie contre lui et un jeune
      // arbre nu ; au nord, une plate-bande couverte de feuilles mortes rousses ; à l'est, la pelouse, l'allée d'enrobé devant
      // les deux portes, un grand laurier, une plaque d'égout, l'abri de jardin en tôle blanche à l'angle nord-est et un groupe
      // de clim. Posés sur le trottoir (ses dalles : un peu plus haut que lui)
      {
        const yS = 0.075, xa = PA.x + PA.l / 2 + 0.55;
        sols.push(B(X1 - 0.3 - xa, 0.02, 1.3, TERRE_M, (xa + X1 - 0.3) / 2, yS, Z1 + 0.65), B(2.5, 0.02, PW - Z0, PELOUSE, X0 - 1.25, yS, (Z0 + PW) / 2), B(2.5, 0.02, 2.6, PELOUSE, X0 - 1.25, yS, PW + 1.3));
        sols.push(B(X1 - X0, 0.02, 1.2, FEUILLES_M, (X0 + X1) / 2, yS, Z0 - 0.6));
        const zA0 = ENTREE.z - 2.9, zA1 = PT.z + PT.l / 2 + 0.8;
        sols.push(B(3.0, 0.02, zA0 - Z0, PELOUSE, X1 + 1.5, yS, (Z0 + zA0) / 2), B(3.0, 0.02, Z1 - zA1, PELOUSE, X1 + 1.5, yS, (zA1 + Z1) / 2), B(3.0, 0.02, zA1 - zA0, ENROBE_V, X1 + 1.5, yS, (zA0 + zA1) / 2));
        L.push(B(X1 - 0.3 - xa, 0.12, 0.1, '#bdb8ac', (xa + X1 - 0.3) / 2, 0.1, Z1 + 1.35), B(X1 - X0, 0.12, 0.1, '#bdb8ac', (X0 + X1) / 2, 0.1, Z0 - 1.25));
        // (des feuilles mortes par plaques, des taches de mousse sur l'enrobé de l'allée)
        for (let k = 0; k < 9; k++) D.push(B(0.5 + (k % 3) * 0.3, 0.004, 0.35 + (k % 2) * 0.3, k % 2 ? '#8a4a32' : '#6e3a28', xa + 0.8 + k * 2.1, yS + 0.012, Z1 + 0.4 + (k % 3) * 0.3, k * 0.7));
        for (let k = 0; k < 4; k++) D.push(B(0.7, 0.004, 0.06, '#5f6b3e', X1 + 0.6 + k * 0.6, yS + 0.012, zA0 + 1.1 + k * 1.4, 0.4 + k));
        // (un buisson qui bouge au vent : quelques boules de feuillage)
        const buisson = (x, z, r, h, c, n = 3) => { for (let k = 0; k < n; k++) { const a = k * 2.4 + x, d = r * 0.35; L.push(feuille(S(r * (0.75 + 0.1 * (k % 2)), c, x + Math.cos(a) * d * (k ? 1 : 0), h * (0.45 + 0.12 * k), z + Math.sin(a) * d * (k ? 1 : 0), 1, h / (2 * r), 1, 1), c, 0.3)); } };
        // au sud : un petit conifère et des fougères devant la pierre, un houx au bout de Soleil, des touffes plus loin
        const zb = Z1 + 0.55;
        L.push(feuille(C(0, 0.38, 1.25, 7, '#34502f', xa + 1.3, yS + 0.75, zb), '#34502f', 0.4), feuille(C(0, 0.28, 0.8, 7, '#3d5a33', xa + 1.3, yS + 1.3, zb), '#3d5a33', 0.5));
        tronc(xa + 1.3, zb, 0.05, 0.2);
        for (const [x, r] of [[xa + 0.55, 0.42], [xa + 2.2, 0.48], [xa + 3.4, 0.36], [uX(8.4), 0.3], [uX(4.2), 0.34], [uX(2.4), 0.3]]) L.push(feuille(S(r, '#4f6b38', x, yS + r * 0.45, zb, 1.25, 0.55, 1.1, 1), '#4f6b38', 0.5));
        buisson(uX(6.9), zb + 0.05, 0.62, 1.25, '#2f4a2a');
        boites.push([xa + 1.0, zb - 0.32, xa + 1.6, zb + 0.32], [uX(6.9) - 0.5, zb - 0.45, uX(6.9) + 0.5, zb + 0.5]);
        // à l'ouest : les trois cyprès (entre les fenêtres, comme sur la photo), le jeune arbre
        for (const v of [23.2, 17.75, 12.0]) {
          const x = X0 - 0.75, z = vZ(v);
          tronc(x, z, 0.1, 0.8);
          // (un fuseau, et des touffes qui en sortent un peu : la silhouette n'est pas lisse)
          L.push(feuille(S(0.6, '#3b5a35', x, 4.35, z, 1, 6.6, 1, 1), '#3b5a35', 0.35));
          for (const [y, r, dx, dz] of [[2.0, 0.42, 0.16, 0.05], [3.4, 0.4, -0.15, 0.12], [4.9, 0.36, 0.1, -0.14], [6.3, 0.28, -0.08, 0.08], [7.5, 0.18, 0.05, -0.05]]) L.push(feuille(S(r, '#46683d', x + dx, y, z + dz, 1, 2.8, 1, 1), '#46683d', 0.35));
          boites.push([x - 0.3, z - 0.3, x + 0.3, z + 0.3]); plan.push({ t: 'a', x, z, r: 0.6 });
        }
        // (un jeune arbre nu, planté il y a peu : un tronc mince, quelques branches qui montent)
        const jeune = (x, z, h) => {
          const top = [x + 0.06, h * 0.6, z + 0.03];
          L.push(manche([x, 0, z], top, 0.035, '#6a5a4c'));
          for (let k = 0; k < 6; k++) { const a = k * 2.4 + x, y = h * (0.32 + 0.07 * k), o = [x + 0.06 * y / (h * 0.6), y, z + 0.03 * y / (h * 0.6)], l = h * (0.42 - 0.03 * k); L.push(manche(o, [o[0] + Math.cos(a) * l * 0.5, y + l * 0.85, o[2] + Math.sin(a) * l * 0.5], 0.014, '#6a5a4c')); }
          boites.push([x - 0.1, z - 0.1, x + 0.12, z + 0.1]);
        };
        jeune(X0 - 1.7, vZ(14.9), 3.2);
        // à l'est : le grand laurier au nord de l'allée, la plaque d'égout dans la pelouse
        buisson(X1 + 1.55, ENTREE.z - 4.4, 1.0, 2.2, '#2e4a2b', 4);
        boites.push([X1 + 0.85, ENTREE.z - 5.1, X1 + 2.25, ENTREE.z - 3.7]);
        L.push(B(0.8, 0.03, 0.8, '#9c968a', X1 + 1.6, yS + 0.02, vZ(18.4)), B(0.7, 0.005, 0.7, '#8d877b', X1 + 1.6, yS + 0.037, vZ(18.4)));
        jeune(X1 + 1.5, vZ(15.6), 3.0);
        // l'abri de jardin (tôle blanche nervurée, deux portes coulissantes, le toit à peine en pente) contre le mur nord, à
        // l'angle est ; à côté, le groupe de clim sur ses plots
        {
          const ax = X1 - 1.6, az = Z0 - 0.82, w = 2.3, d = 1.3, h = 1.85;
          L.push(B(w, h, d, '#e4e5e1', ax, h / 2 + 0.08, az), B(w + 0.12, 0.05, d + 0.14, '#d9dad6', ax, h + 0.12, az), B(w + 0.06, 0.08, d + 0.06, '#c2c3bf', ax, 0.08, az));
          for (let k = 0; k <= 14; k++) { const x = ax - w / 2 + 0.08 + k * (w - 0.16) / 14; D.push(B(0.025, h - 0.06, 0.02, '#d2d3cf', x, h / 2 + 0.1, az - d / 2 - 0.005)); }
          for (let k = 0; k <= 8; k++) { const z = az - d / 2 + 0.08 + k * (d - 0.16) / 8; D.push(B(0.02, h - 0.06, 0.025, '#d2d3cf', ax + w / 2 + 0.005, h / 2 + 0.1, z)); }
          D.push(B(0.02, h - 0.2, 0.012, '#9fa19d', ax, h / 2 + 0.05, az - d / 2 - 0.02), B(0.12, 0.03, 0.02, '#6e706c', ax - 0.12, 1.0, az - d / 2 - 0.03));
          boites.push([ax - w / 2 - 0.05, az - d / 2 - 0.05, ax + w / 2 + 0.05, az + d / 2]);
          const cx = ax - w / 2 - 0.75, cz = Z0 - 0.3;
          L.push(B(0.86, 0.62, 0.32, '#e3e5e6', cx, 0.45, cz), C(0.22, 0.22, 0.02, 14, '#55585e', cx - 0.12, 0.46, cz - 0.165, 'z'), B(0.9, 0.1, 0.35, '#8f8a80', cx, 0.1, cz));
          boites.push([cx - 0.45, cz - 0.2, cx + 0.45, cz + 0.17]);
        }
      }
      // au nord, contre le mur aveugle de Saturne : les deux groupes de clim sur leur dalle, leurs liaisons et la goulotte
      // qui monte au toit ; les conteneurs (ordures, tri)
      // (27/12/2026 : ce mur est devenu la façade qu'on voit de la départementale, le parement de pierre et la grande
      // enseigne ; les groupes de clim sont passés à l'ouest, sur la pelouse, entre deux fenêtres, chacun sa goulotte ; les
      // conteneurs au bout est du mur, près de l'abri de jardin)
      {
        for (const z of [vZ(23.2), vZ(20.48)]) {
          L.push(B(0.8, 0.08, 1.4, BETON, X0 - 0.45, 0.11, z));
          L.push(B(0.36, 0.72, 1.0, '#e3e5e6', X0 - 0.4, 0.51, z), C(0.27, 0.27, 0.02, 12, '#55585e', X0 - 0.585, 0.52, z - 0.13, 'x'), C(0.05, 0.05, 0.03, 8, '#9aa0a6', X0 - 0.6, 0.52, z - 0.13, 'x'));
          L.push(C(0.022, 0.022, 0.5, 6, '#c9ccd1', X0 - 0.16, 0.62, z + 0.36), B(0.05, 0.05, 0.3, '#c9ccd1', X0 - 0.12, 0.87, z + 0.36));
          O(0.12, HT - 1.0, 0.08, BLANC, (HT - 1.0) / 2 + 0.85, 0.04, z + 0.62);
          boites.push([X0 - 0.9, z - 0.72, X0, z + 0.72]);
        }
        // (les deux poubelles à roulettes : renversables, mobilier.js ; la charnière du couvercle du côté de la poignée)
        for (const [x, c] of [[X1 - 5.12, '#e0b13a'], [X1 - 4.45, '#5b5f66']]) {
          const it = renversable('poubelle', x, Z0 - 0.43);
          L.push(...it.geos(B(0.58, 0.92, 0.7, '#5b5f66', x, 0.53, Z0 - 0.43), B(0.5, 0.04, 0.04, NOIR, x, 0.95, Z0 - 0.82)), ...it.abattant(x, 0.99, Z0 - 0.81, -1, 0, 1.9, B(0.62, 0.05, 0.76, c, x, 1.015, Z0 - 0.43)));
          for (const s of [-1, 1]) L.push(...it.geos(C(0.1, 0.1, 0.05, 8, NOIR, x + s * 0.25, 0.17, Z0 - 0.74, 'x')));
          boites.push(it.differee([x - 0.32, Z0 - 0.84, x + 0.32, Z0]));
        }
      }
      // les coulures : un seul morceau, dégradé du gris de la pluie à l'enduit
      {
        const g = new THREE.BufferGeometry(), n = tra.c.length, col = new Float32Array(n * 3), nor = new Float32Array(n * 3), mat = new Float32Array(n).fill(T.crepi), p = tra.p;
        for (let k = 0; k < n; k++) { const q = tra.c[k] ? cT : cB; col[k * 3] = q.r; col[k * 3 + 1] = q.g; col[k * 3 + 2] = q.b; }
        for (let k = 0; k < n; k += 3) {
          const a = k * 3, ux = p[a + 3] - p[a], uy = p[a + 4] - p[a + 1], uz = p[a + 5] - p[a + 2], wx = p[a + 6] - p[a], wy = p[a + 7] - p[a + 1], wz = p[a + 8] - p[a + 2];
          let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
          for (let j = 0; j < 3; j++) { nor[a + j * 3] = nx; nor[a + j * 3 + 1] = ny; nor[a + j * 3 + 2] = nz; }
        }
        g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
        g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aMat', new THREE.BufferAttribute(mat, 1));
        D.push(g);
      }
      plan.push({ t: 'b', x0: X0, z0: Z0, x1: X1, z1: Z1 }); contact.jupe(X0 - 0.03, Z0 - 0.03, X1 + 0.03, Z1 + 0.03, 1.4, 0.42, 0.085);
      // les murs arrêtent ; la porte d'entrée fermée aussi (gestes.js passe sans s'arrêter) ; dedans, ce qui est meublé
      // arrête (solumatic.js) ; le bâtiment compte pour la caméra du dehors sans arrêter personne (fantome)
      boites.push([X0, Z0, x0, Z1], [x0, Z0, x1, z0], [x0, z1, x1, Z1], [x1, Z0, X1, e0], [x1, e1, X1, Z1]);
      plusTard.push(() => {
        const pc = col.boite(x1, e0, X1, e1); pc.haut = true; lieux.solumatic.colPorte = pc; // (fantome le temps de la passer)
        // (seulement ce qui est dedans : un meuble posé hors des murs arrêterait sur la route ou le trottoir)
        const dans = (x, z) => x > x0 - 0.05 && x < x1 + 0.05 && z > z0 - 0.05 && z < z1 + 0.05;
        for (const [a, b, c, d] of I.boites) if (dans(a, b) && dans(c, d)) col.boite(a, b, c, d);
        for (const [cx, cz, w, d, r] of I.tournees) if (dans(cx, cz)) col.boiteO(cx, cz, w, d, r);
        const f = col.boite(x0, z0, x1, z1); f.haut = true; f.fantome = true;
      });
      // la porte d'entrée (photos : une porte pleine blanche, deux panneaux moulurés) : un vantail sur ses gonds (côté sud),
      // qui s'ouvre vers l'intérieur (gestes.js : passer) ; il tourne dans un repère posé le long du mur est
      {
        const cadre = new THREE.Group(), g = new THREE.Group(), l = ENTREE.l - 0.02, h = ENTREE.h - 0.02, pw = (l - 0.3) / 2;
        const m = new THREE.Mesh(fusion([B(l, h, 0.05, '#f2f2ef', l / 2, h / 2, 0), ...[-1, 1].flatMap(s => [0.12 + pw / 2, l - 0.12 - pw / 2].map(x => B(pw, h - 0.5, 0.01, '#e6e6e2', x, h / 2 + 0.05, s * 0.028))), B(0.03, 0.03, 0.14, '#c9ccd1', l - 0.1, 1.05, 0), B(0.12, 0.025, 0.025, '#c9ccd1', l - 0.15, 1.05, 0.07), B(0.12, 0.025, 0.025, '#c9ccd1', l - 0.15, 1.05, -0.07)]), MAT);
        m.castShadow = true; m.receiveShadow = true; g.add(m);
        cadre.position.set(x1 + ep / 2, 0, e1 - 0.01); cadre.rotation.y = Math.PI / 2; cadre.add(g); scene.add(cadre);
        porteSolu = g;
      }
      // le toit (à part) : la dalle ; au-dessus du rang de la devanture (Atlas, Soleil, le plateau : 8,15 m du plan), le bac
      // acier nervuré ; ailleurs, la membrane et ses lés ; le relevé d'étanchéité contre l'acrotère ; six lanterneaux, deux
      // groupes de clim, des ventilations, la trappe d'accès
      const ZB = z1 - K_SOLU * 8.15, xmT = (x0 + x1) / 2, lx = x1 - x0;
      toitS.push(B(lx, 0.12, z1 - ZB, '#c5c9cd', xmT, H - 0.04, (ZB + z1) / 2), B(lx, 0.1, ZB - z0, '#4a4f58', xmT, H - 0.05, (z0 + ZB) / 2));
      for (let x = x0 + 0.25; x < x1; x += 0.33) toitS.push(B(0.05, 0.05, z1 - ZB, '#b4b8bd', x, H + 0.04, (ZB + z1) / 2));
      for (let z = z0 + 1.0; z < ZB - 0.4; z += 1.0) toitS.push(B(lx, 0.012, 0.05, '#40454d', xmT, H + 0.002, z));
      toitS.push(B(lx, HT - H, 0.02, '#4a4f58', xmT, (H + HT) / 2 - 0.02, z0 + 0.01), B(0.02, HT - H, z1 - z0, '#4a4f58', x0 + 0.01, (H + HT) / 2 - 0.02, (z0 + z1) / 2), B(0.02, HT - H, z1 - z0, '#4a4f58', x1 - 0.01, (H + HT) / 2 - 0.02, (z0 + z1) / 2));
      for (const fx of [0.2, 0.5, 0.8]) for (const fz of [0.28, 0.7]) { const x = x0 + lx * fx, z = z0 + (ZB - z0) * fz; toitS.push(B(1.3, 0.3, 1.3, '#e8eaec', x, H + 0.1, z), S(0.62, '#eef3f6', x, H + 0.25, z, 1, 0.42, 1, 1)); }
      for (const [x, z, s] of [[x0 + lx * 0.5, ZB - 1.6, 1], [x0 + lx * 0.12, z0 + 2.6, 0.8]]) toitS.push(B(1.5 * s, 0.85 * s, 0.95 * s, ALU, x, H + 0.42 * s, z), C(0.32 * s, 0.32 * s, 0.04, 12, '#55585e', x, H + 0.86 * s, z), B(1.7 * s, 0.1, 1.1 * s, '#8f8a80', x, H + 0.04, z));
      for (const [fx, fz] of [[0.36, 0.45], [0.64, 0.2], [0.58, 0.82]]) { const x = x0 + lx * fx, z = z0 + (ZB - z0) * fz; toitS.push(C(0.08, 0.08, 0.6, 6, GALVA, x, H + 0.3, z), C(0.13, 0.13, 0.08, 6, GALVA, x, H + 0.62, z)); }
      toitS.push(B(0.95, 0.28, 0.95, '#9aa0a6', x1 - 2.6, H + 0.12, z0 + 2.4), B(1.0, 0.04, 1.0, '#7d8288', x1 - 2.6, H + 0.28, z0 + 2.4));
    }
    const toitSolu = new THREE.Mesh(indexer(fusion(toitS), true), MAT);
    toitSolu.castShadow = true; toitSolu.receiveShadow = true; toitSolu.renderOrder = ORDRE.bati; toitSolu.name = 'toit Solumatic';
    toitSolu.matrixAutoUpdate = false; toitSolu.add(bache); scene.add(toitSolu);
    // l'intérieur, ses affiches et ses écrans (dessinés seulement dedans ou porte ouverte) ; dedans, le soleil coupé, des
    // lampes pièce par pièce (definirInterieur : une pièce n'est éclairée que par les siennes, les couloirs par les leurs)
    dallesDe(I.geos); // (les sols de chaque pièce)
    const interieurSolu = new THREE.Mesh(indexer(fusion(I.geos), true), MAT);
    interieurSolu.castShadow = false; interieurSolu.receiveShadow = true; interieurSolu.name = 'intérieur Solumatic'; interieurSolu.visible = false;
    const vitresSolu = new THREE.Mesh(indexer(fusion(I.vitres), true), new THREE.MeshBasicMaterial({ color: '#d9e6ef' }));
    vitresSolu.name = 'vitres Solumatic'; vitresSolu.matrixAutoUpdate = false;
    interieurSolu.matrixAutoUpdate = false; interieurSolu.add(...panneauxSolumatic(I.affiches, I.ecrans), vitresSolu); scene.add(interieurSolu);
    interieurs.push({ min: [SOLU.x0 - 0.12, -1, SOLU.z0 - 0.12], max: [SOLU.x1 + 0.12, SOLU.HP + 0.06, SOLU.z1 + 0.12], pieces: I.pieces, lampes: I.lampes, ...I.lumiere });

    /* -- les abords (SITE ; Teddy, 27/11/2026 : « y'a une route qui fait le tour du bureau avec des arbres de l'autre côté de
       la route et une clôture ») : la route (son enrobé : plus haut, avec les sols), ses bordures, ses lignes de rive, le
       passage piéton devant l'entrée, ses avaloirs et ses regards ; le parking au sud (ses places marquées, celle des
       personnes handicapées, les butées, la borne de recharge) ; la clôture de panneaux rigides tout autour et la grille
       coulissante au bout de la rue ; de l'autre côté de la route, un alignement d'arbres plantés, d'essences variées ; les
       lampadaires, les bornes lumineuses, les potelets ; les panneaux (zone 20, parking visiteurs, accueil) ; sur la pelouse
       à l'est, les tables de pique-nique et leur allée, l'abri à vélos (les vélos : garerVelos). Rien n'est tiré au sort. */
    {
      const { X0, X1, Z1, L: LR, o, e, n, s, park, cl, porte, xp: [xp0, xp1] } = SITE, clotures = [], zp = (park[0] + park[1]) / 2;
      const DXS = SOLU.x1 - 226, DZS = SOLU.z1 + 60; // (ce qui était posé à la main contre le chevet de l'église : déplacé d'autant, 27/12/2026)
      // la clôture : des panneaux rigides de grillage soudé à plis, gris anthracite, sur un soubassement de béton, leurs
      // poteaux tous les 2,5 m ; le grillage lui-même est dans les translucides (modeles.js, T.translucide : un seul quadrilatère par
      // côté, les fils dessinés dans le shader), ses plis sont de longues barres. D'un bout [x, z] à l'autre, droit.
      const cloture = (xa, za, xb, zb) => {
        const lg = Math.hypot(xb - xa, zb - za), le = Math.abs(xb - xa) > Math.abs(zb - za), cx = (xa + xb) / 2, cz = (za + zb) / 2;
        const bx = (w, h, d, c, y, dl = 0) => L.push(le ? B(w, h, d, c, cx + dl, y, cz) : B(d, h, w, c, cx, y, cz + dl));
        bx(lg, 0.25, 0.07, BETON, 0.125); bx(lg, 0.02, 0.09, BETON, 0.25);
        for (const y of [0.56, 1.1, 1.64]) bx(lg, 0.045, 0.03, ANTH, y);
        bx(lg, 0.014, 0.014, ANTH, 1.975);
        // (les poteaux d'un côté en un seul morceau : rangé dans le quartier de son milieu, pas dans celui de chaque poteau)
        const np = Math.max(1, Math.round(lg / 2.5)), n0 = L.length;
        for (let k = 0; k <= np; k++) { const d = -lg / 2 + k * lg / np; bx(0.06, 2.02, 0.045, ANTH, 1.01, d); bx(0.075, 0.03, 0.06, ANTH, 2.035, d); }
        L.push(fusion(L.splice(n0)));
        const g = teinter(new THREE.PlaneGeometry(lg, 1.73), GRILLAGE); if (!le) tournerY(g, Math.PI / 2); trans.push(deplacer(g, cx, 0.25 + 0.865, cz));
        clotures.push(le ? [Math.min(xa, xb), cz - 0.1, Math.max(xa, xb), cz + 0.1] : [cx - 0.1, Math.min(za, zb), cx + 0.1, Math.max(za, zb)]);
        plan.push({ t: 'l', pts: [[xa, za], [xb, zb]], c: '#3b3f46', w: 0.4 });
      };
      // (à l'est, la grille et, juste au nord, le portillon des piétons, de zp à z0)
      cloture(cl.o, cl.s, cl.e, cl.s); cloture(cl.o, cl.s, cl.o, cl.n); cloture(cl.o, cl.n, cl.e, cl.n); cloture(cl.e, cl.n, cl.e, porte.zp); cloture(cl.e, porte.z1, cl.e, cl.s);
      plusTard.push(() => { for (const [a, b, c, d] of clotures) col.boite(a, b, c, d).haut = false; });
      // la grille coulissante, ouverte (rangée le long de la clôture, dedans, au sud), son rail, ses piliers, son moteur et son
      // feu ; le portillon des piétons, ouvert, au nord ; au sud de la grille, côté allée, le muret d'entrée en enduit crème
      // (la plaque au logo, la boîte aux lettres, le visiophone)
      {
        const gx = porte.x, gz0 = porte.z1 + 0.1, gz1 = porte.z1 + 6.4, gxv = gx - 0.65, gm = (gz0 + gz1) / 2;
        for (const z of [porte.zp, porte.z0, porte.z1]) { L.push(B(0.24, 2.0, 0.24, ANTH, gx, 1.0, z), B(0.28, 0.05, 0.28, ANTH, gx, 2.025, z)); boites.push([gx - 0.13, z - 0.13, gx + 0.13, z + 0.13]); }
        L.push(B(0.07, 0.07, gz1 - gz0, ANTH, gxv, 1.68, gm), B(0.08, 0.1, gz1 - gz0, ANTH, gxv, 0.17, gm), B(0.1, 0.02, porte.z1 - porte.z0 + 0.4, '#7d8288', gx, 0.04, porte.z));
        for (let z = gz0 + 0.06; z <= gz1; z += 0.12) L.push(B(0.025, 1.52, 0.025, ANTH, gxv, 0.93, z));
        for (const z of [gz0 + 0.15, gm, gz1 - 0.15]) L.push(C(0.07, 0.07, 0.04, 8, NOIR, gxv, 0.07, z, 'z'));
        L.push(B(0.24, 0.4, 0.3, '#5b5f66', gx - 1.05, 0.27, porte.z1 + 0.5), B(0.28, 0.05, 0.34, '#4a4e55', gx - 1.05, 0.49, porte.z1 + 0.5), C(0.06, 0.07, 0.12, 8, '#e07a1f', gx, 2.11, porte.z1));
        boites.push([gxv - 0.1, gz0 - 0.05, gxv + 0.1, gz1 + 0.05], [gx - 1.2, porte.z1 + 0.32, gx - 0.9, porte.z1 + 0.68]);
        // (le vantail du portillon, ouvert vers l'intérieur, le long de la clôture du nord de lui)
        L.push(B(0.04, 1.7, 1.3, ANTH, gx - 0.12, 1.0, porte.zp - 0.75)); for (const y of [0.3, 1.0, 1.7]) L.push(B(0.05, 0.05, 1.3, ANTH, gx - 0.12, y, porte.zp - 0.75));
        // le muret d'entrée : 3,4 m de long, 1,9 m de haut, son couronnement ; la plaque au logo, tournée vers l'allée
        const mz = porte.z1 + 2.3, mx = gx + 0.55;
        L.push(B(0.3, 1.8, 3.4, CREPI, mx, 0.9, mz), B(0.38, 0.07, 3.5, COUV, mx, 1.835, mz), B(0.34, 0.25, 3.44, SOCLE, mx, 0.125, mz));
        boites.push([mx - 0.2, mz - 1.75, mx + 0.2, mz + 1.75]);
        atlas.poser(512, 121, PLAQUE_LOGO, 2.2, 0.52, mx + 0.16, 1.28, mz + 0.35, Math.PI / 2);
        L.push(B(0.22, 0.42, 0.36, BLANC, mx + 0.24, 1.05, mz - 1.3), B(0.02, 0.03, 0.3, NOIR, mx + 0.36, 1.18, mz - 1.3), B(0.05, 0.2, 0.12, NOIR, mx + 0.17, 1.4, mz - 0.85));
      }
      // la route : ses bordures (hautes du côté du trottoir, basses du côté de l'herbe ; rien le long du parking, de plain-pied
      // avec elle), ses lignes de rive (à 30 cm des bords), le long du tour (tourSolu : chaque morceau, un pavé tourné)
      // (dehors : ni le long du parking, ni au débouché de l'allée des Coteaux, à l'est)
      const longer = (d, larg, h, c, y, sansParking) => {
        const P = tourSolu(d, 6);
        for (let i = 1; i < P.length; i++) {
          let [ax, az] = P[i - 1], [bx, bz] = P[i];
          if (sansParking && (az + bz) / 2 > park[0] - 0.9 && (ax + bx) / 2 > xp0 - 1.3 && (ax + bx) / 2 < xp1 + 0.9) continue;
          if (sansParking && Math.abs(ax - bx) < 0.01 && ax > e && az > porte.z && bz < porte.z) { const lg = az - porte.z - 4.7; L.push(B(larg, h, lg + larg * 0.6, c, ax, y, az - lg / 2)); az = porte.z - 4.7; } // (le débouché de l'allée, à l'est)
          const lg = Math.hypot(bx - ax, bz - az);
          if (lg > 0.01) L.push(B(larg, h, lg + larg * 0.6, c, (ax + bx) / 2, y, (az + bz) / 2, Math.atan2(bx - ax, bz - az)));
        }
      };
      longer(-LR / 2 - 0.072, 0.15, 0.18, BORDURE, 0, false); longer(LR / 2 + 0.072, 0.15, 0.1, BORDURE, 0, true); // (3 mm sur la chaussée : la face des bordures n'est pas à fleur du bord du trottoir et des allées)
      longer(-LR / 2 + 0.3, 0.12, 0.012, LIGNE, 0.03, false); longer(LR / 2 - 0.3, 0.12, 0.012, LIGNE, 0.03, true);
      // le passage piéton, devant l'entrée ; les avaloirs (au pied des bordures) et les regards
      for (let k = 0; k < 6; k++) L.push(B(0.5, 0.012, 2.5, LIGNE, e - LR / 2 + 0.5 + k, 0.03, ENTREE.z));
      for (const [x, z, r] of [[213.0 + DXS, s - LR / 2 + 0.25, 0], [e - LR / 2 + 0.25, -80.0 + DZS, Math.PI / 2], [212.0 + DXS, n + LR / 2 - 0.25, 0], [o + LR / 2 - 0.25, -78.0 + DZS, Math.PI / 2]]) {
        D.push(B(0.6, 0.012, 0.32, NOIR, x, 0.031, z, r));
        for (let k = -2; k <= 2; k++) D.push(B(0.035, 0.014, 0.26, '#55595f', x + (r ? 0 : k * 0.11), 0.032, z + (r ? k * 0.11 : 0), r));
      }
      for (const [x, z] of [[220.0 + DXS, s + 0.6], [e - 0.4, -76.0 + DZS], [205.0 + DXS, n], [o + 0.5, -72.0 + DZS]]) D.push(C(0.33, 0.33, 0.012, 12, '#5d6066', x, 0.034, z), C(0.25, 0.25, 0.013, 12, '#6b6f75', x, 0.035, z));
      // le parking : dix places et celle des personnes handicapées, la plus proche de l'entrée (là où arrivait la rue, trois
      // places de plus), leurs lignes, les butées, la bordure du fond ; la borne de recharge
      {
        const lignes = [199.3, 201.8, 204.3, 207.37, 210.43, 213.5, 216.0, 218.5, 221.0, 223.5, 226.0, 229.3].map(x => x + DXS);
        for (const x of lignes) L.push(B(0.1, 0.012, park[1] - park[0] - 0.1, LIGNE, x, 0.03, zp));
        for (let k = 0; k < lignes.length - 1; k++) D.push(B(1.5, 0.1, 0.14, BETON, (lignes[k] + lignes[k + 1]) / 2, 0.08, park[1] - 0.55));
        const xh = (226.0 + 229.3) / 2 + DXS;
        L.push(B(3.15, 0.008, park[1] - park[0] - 0.1, '#2e5fa8', xh, 0.031, zp));
        const k = atlas.poser(128, 128, (c, W, H) => {
          c.clearRect(0, 0, W, H); c.strokeStyle = c.fillStyle = '#f4f4f2'; c.lineWidth = 9; c.lineCap = 'round';
          c.beginPath(); c.arc(W * 0.5, H * 0.17, 9, 0, 7); c.fill();
          c.beginPath(); c.moveTo(W * 0.46, H * 0.3); c.lineTo(W * 0.46, H * 0.56); c.lineTo(W * 0.7, H * 0.56); c.lineTo(W * 0.78, H * 0.82); c.stroke();
          c.beginPath(); c.moveTo(W * 0.46, H * 0.4); c.lineTo(W * 0.66, H * 0.4); c.stroke();
          c.lineWidth = 7; c.beginPath(); c.arc(W * 0.45, H * 0.66, H * 0.2, -0.9, 3.6); c.stroke();
        }, 1.3, 1.3, 0, 0, 0, 0);
        k.g.rotateX(-Math.PI / 2); k.g.rotateY(Math.PI); k.g.translate(xh, 0.038, zp);
        L.push(B(xp1 - xp0, 0.12, 0.15, BORDURE, (xp0 + xp1) / 2, 0, park[1] + 0.075));
        // sur l'allée, la grille passée : la flèche (27/12/2026 : à gauche seulement, le tour est à sens unique ; avant, une
        // flèche à deux pointes, à gauche ou à droite), la ligne du cédez-le-passage,
        // et le passage piéton de l'allée des tables (zoneActivites, plus bas)
        const fl = atlas.poser(96, 176, (c, W, H) => {
          c.clearRect(0, 0, W, H); c.fillStyle = '#f2efe6';
          c.strokeStyle = '#f2efe6'; c.lineWidth = W * 0.17; c.lineCap = 'butt'; c.lineJoin = 'round';
          c.beginPath(); c.moveTo(W * 0.66, H); c.lineTo(W * 0.66, H * 0.44); c.quadraticCurveTo(W * 0.66, H * 0.26, W * 0.44, H * 0.26); c.lineTo(W * 0.36, H * 0.26); c.stroke();
          c.beginPath(); c.moveTo(W * 0.38, H * 0.1); c.lineTo(W * 0.38, H * 0.42); c.lineTo(W * 0.02, H * 0.26); c.closePath(); c.fill();
        }, 1.1, 2.0, 0, 0, 0, 0);
        fl.g.rotateX(-Math.PI / 2); fl.g.rotateY(Math.PI / 2); fl.g.translate(e + LR / 2 + 1.9, 0.038, porte.z - 1.5); // (avant le passage piéton, pas dessus)
        for (let k = 0; k < 5; k++) L.push(B(0.15, 0.012, 0.5, LIGNE, e + LR / 2 + 0.2, 0.03, porte.z - 0.3 - k * 0.6));
        for (let k = 0; k < 6; k++) L.push(B(2.2, 0.012, 0.5, LIGNE, e + LR / 2 + 4.95, 0.03, porte.z - 2.5 + k));
        // (la borne de recharge, au fond, entre deux places : bornes.js, 26/12/2026)
      }
      // les lampadaires (mât anthracite, tête plate à diodes, le bras vers la route) ; leur flaque de lumière, la nuit
      // (renversables : mobilier.js ; nuitSol[it.iNuit] : leur flaque, la nuit)
      const lampadaire = (x, z, dx, dz) => {
        const r = Math.atan2(dx, dz), hx = x + dx * 0.78, hz = z + dz * 0.78, it = renversable('lampadaire', x, z);
        L.push(...it.geos(C(0.13, 0.15, 0.36, 8, BETON, x, 0.18, z), C(0.045, 0.065, 5.0, 8, ANTH, x, 2.7, z)));
        L.push(...it.geos(B(0.06, 0.06, 0.85, ANTH, x + dx * 0.4, 5.14, z + dz * 0.4, r), B(0.3, 0.07, 0.64, ANTH, hx, 5.14, hz, r), B(0.24, 0.015, 0.54, LAMPE, hx, 5.1, hz, r)));
        boites.push(it.differee([x - 0.16, z - 0.16, x + 0.16, z + 0.16]));
        it.iNuit = nuitSol.length; nuitSol.push([x + dx * 1.0, z + dz * 1.0, 6.5]);
      };
      for (const z of [-67.75, -82.75, -97.75]) lampadaire(o - LR / 2 - 0.7, z + DZS, 1, 0);
      for (const x of [201.75, 216.75, 231.75]) lampadaire(x + DXS, n - LR / 2 - 0.7, 0, 1);
      for (const z of [ENTREE.z - 1.6, porte.z + 5.6]) lampadaire(e + LR / 2 + 0.7, z, -1, 0); // (le second : au débouché de l'allée)
      for (const x of [198.4, 230.2]) lampadaire(x + DXS, park[1] + 0.35, 0, -1);
      // les bornes lumineuses, au bord du trottoir de l'est ; les potelets, de part et d'autre du passage piéton
      for (const z of [vZ(1.2), vZ(10.0), vZ(14.9), vZ(19.4), vZ(24.2)]) {
        const x = X1 + 2.72, it = renversable('borne', x, z);
        L.push(...it.geos(C(0.09, 0.09, 0.82, 10, ANTH, x, 0.48, z), C(0.092, 0.092, 0.1, 10, LAMPE, x, 0.79, z), C(0.1, 0.1, 0.035, 10, ANTH, x, 0.86, z)));
        boites.push(it.differee([x - 0.13, z - 0.13, x + 0.13, z + 0.13])); it.iNuit = nuitSol.length; nuitSol.push([x, z, 1.5]);
      }
      for (const d of [-1.65, 1.65]) { const x = X1 + 2.75, z = ENTREE.z + d, it = renversable('potelet', x, z); L.push(...it.geos(C(0.055, 0.055, 0.9, 8, ANTH, x, 0.52, z), C(0.057, 0.057, 0.06, 8, '#e9e3cf', x, 0.82, z))); boites.push(it.differee([x - 0.09, z - 0.09, x + 0.09, z + 0.09])); }
      // les panneaux : à l'entrée, dans l'enceinte, la zone 20 et le parking des visiteurs ; au bout de l'accès, l'accueil
      panneau((c, W, H) => { c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 2, 0, 7); c.fillStyle = '#c8202a'; c.fill(); c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 30, 0, 7); c.fillStyle = '#fff'; c.fill(); c.fillStyle = '#111'; c.font = 'bold 110px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('20', W / 2, H / 2 + 6); }, 0.55, 0.55, porte.x - 1.1, 2.3, porte.z1 + 0.9, Math.PI / 2);
      panneau((c, W, H) => {
        c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.fillStyle = '#1f5bb0'; c.fillRect(6, 6, W - 12, H - 12);
        c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 120px Arial, sans-serif'; c.fillText('P', W / 2, H * 0.4);
        c.font = 'bold 30px Arial, sans-serif'; c.fillText('Visiteurs', W / 2, H * 0.82);
      }, 0.5, 0.56, porte.x - 1.1, 1.68, porte.z1 + 0.9, Math.PI / 2, false);
      panneau((c, W, H) => {
        c.fillStyle = '#fff'; c.beginPath(); c.moveTo(W, H / 2); c.lineTo(W - H / 2, 0); c.lineTo(0, 0); c.lineTo(0, H); c.lineTo(W - H / 2, H); c.closePath(); c.fill();
        c.strokeStyle = '#1d1d1d'; c.lineWidth = 5; c.stroke();
        c.fillStyle = '#1d1d1d'; c.font = 'bold 28px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Accueil, livraisons', W / 2 - 14, H / 2 + 2);
      }, 1.1, 0.24, uX(13.62), 1.9, s - LR / 2 - 0.45, 0);
      // de l'autre côté de la route, tout autour : des arbres plantés là (pas tirés au sort), d'essences variées, nus en
      // décembre (arbres.js), les pins verts : tilleuls et bouleaux à l'ouest, pins, chênes et érables au nord, érables,
      // tilleuls et un chêne à l'est, des charmes en colonne derrière le parking (qui gardent leurs feuilles sèches ; la taille
      // varie d'après le rang). Tous à plus de 195 m du centre du monde : dans le secteur lointain de Solumatic, rien dans le
      // quartier du bourg voisin
      const PIN = ['#3d5636', '#47603c', '#8a5a3a'];
      const arbre = (x, z, genre, h0, i) => {
        if (z < n && x > X0 - 2 && x < devanture.pierreNord[1] + 0.6) return; // (27/12/2026 : pas devant le parement et l'enseigne du nord, qu'on voit de la départementale)
        if ((x > e && Math.abs(z - porte.z) < 5.5) || (z < n && x > cl.e - 6)) return; // (pas devant la grille, à l'est ; pas à l'angle nord-est, où se dresse le totem)
        const h = h0 * (0.9 + 0.2 * ((i * 37) % 11) / 10);
        let rc;
        if (genre === 'pin') {
          const [c1, c2, ct] = PIN, a = i * 2.39, ca = Math.cos(a), sa = Math.sin(a), n0 = L.length;
          const boule = (r, c, dx, y, dz, sx, sy, sz, k = 0.8, d = 0) => L.push(feuille(S(r, c, x + dx * ca - dz * sa, y, z + dx * sa + dz * ca, sx, sy, sz, d), c, k)); // (la masse principale plus fine : d = 1)
          const branche = (y0, y1, dx, dz, r) => L.push(teinter(manche([x, y0, z], [x + dx * ca - dz * sa, y1, z + dx * sa + dz * ca], r, ct), ct, T.ecorce));
          L.push(teinter(C(0.12, 0.2, h * 0.76, 7, ct, x, h * 0.38, z), ct, T.ecorce)); branche(h * 0.6, h * 0.74, h * 0.15, 0.4, 0.06); branche(h * 0.55, h * 0.7, -h * 0.13, -0.3, 0.06);
          boule(h * 0.2, c1, 0, h * 0.82, 0, 1.4, 0.45, 1.3, 0.5, 1); boule(h * 0.14, c2, h * 0.17, h * 0.74, h * 0.06, 1.3, 0.5, 1.2, 0.5); boule(h * 0.13, c1, -h * 0.15, h * 0.76, -h * 0.08, 1.3, 0.5, 1.2, 0.5);
          rc = h * 0.3;
          // (l'arbre en un seul morceau : rangé dans le quartier de son tronc ; le tronc et les branches ne bougent pas au vent)
          const parts = L.splice(n0);
          for (const g of parts) if (!g.attributes.aVent) g.setAttribute('aVent', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count), 1));
          L.push(fusion(parts));
        } else {
          const large = genre === 'chene' ? 1.3 : genre === 'erable' ? 1.1 : 1;
          rc = genre === 'bouleau' ? h * 0.2 : genre === 'charme' ? h * 0.17 : h * 0.32 * large;
          planter(genre === 'charme' ? 'colonne' : genre, x, 0, z, h * (genre === 'charme' ? 1.1 : 1.05), { R: Math.max(1.4, rc) });
        }
        boites.push([x - 0.3, z - 0.3, x + 0.3, z + 0.3]); plan.push({ t: 'a', x, z, r: rc }); contact.tache(x, z, rc * 0.85, rc * 0.85, genre === 'pin' ? 0.3 : 0.2);
      };
      let ia = 0;
      const xO = o - LR / 2 - 2, zN = n - LR / 2 - 2, xE = e + LR / 2 + 2, zS = park[1] + 0.8;
      [-56.5, -64.0, -71.5, -79.0, -86.5, -94.0, -101.5].forEach((z, k) => arbre(xO, z + DZS, k % 2 ? 'bouleau' : 'tilleul', k % 2 ? 9.5 : 9, ia++));
      [190.5, 198.0, 205.5, 213.0, 220.5, 228.0, 235.5, 243.0].forEach((x, k) => arbre(x + DXS, zN, ['pin', 'chene', 'erable', 'pin'][k % 4], [11, 9, 8.5, 12][k % 4], ia++));
      [-55.5, -62.5, -77.0, -84.5, -92.0, -99.5].forEach((z, k) => arbre(xE, z + DZS, ['erable', 'tilleul', 'chene'][k % 3], [8.5, 9, 9.5][k % 3], ia++));
      for (const x of [190.0, 195.0, 201.0, 207.0, 216.0, 221.0, 226.0, 231.5, 245.0]) arbre(x + DXS, zS, 'charme', 8, ia++);
      cypres(244.5 + DXS, -58.0 + DZS, 9); cypres(245.2 + DXS, -95.5 + DZS, 10);
      // sur la pelouse à l'est : les tables de pique-nique et l'allée qui les relie au passage piéton
      pique(241.8 + DXS, -64.5 + DZS, Math.PI / 2); pique(242.3 + DXS, -71.5 + DZS, Math.PI / 2 + 0.12); pique(241.8 + DXS, -78.5 + DZS, Math.PI / 2);
      sols.push(B(4.2, 0.08, 1.5, '#b4b0a7', e + LR / 2 + 2.1, 0, ENTREE.z), B(1.5, 0.08, porte.z + 3.1 - ENTREE.z + 0.75, '#b4b0a7', e + LR / 2 + 4.95, 0, (porte.z + 3.1 + ENTREE.z + 0.75) / 2)); // (l'allée des tables, jusqu'au bord de l'allée des Coteaux)
      // l'abri à vélos, sur la pelouse au sud-est : ossature d'acier, toit de polycarbonate et fond grillagé (les translucides :
      // T.translucide), sa dalle ; ses arceaux et les vélos du personnel (garerVelos)
      {
        const ax0 = 238.6 + DXS, ax1 = 242.6 + DXS, az0 = -48.9 + DZS, az1 = -46.1 + DZS, am = (ax0 + ax1) / 2, azm = (az0 + az1) / 2;
        sols.push(B(ax1 - ax0 + 0.4, 0.04, az1 - az0 + 0.5, BETON, am, 0, azm));
        for (const x of [ax0 + 0.05, ax1 - 0.05]) {
          L.push(B(0.07, 2.32, 0.07, ANTH, x, 1.16, az1 - 0.05), B(0.07, 2.12, 0.07, ANTH, x, 1.06, az0 + 0.05), manche([x, 2.32, az1 - 0.05], [x, 2.12, az0 + 0.05], 0.035, ANTH));
          boites.push([x - 0.06, az1 - 0.11, x + 0.06, az1 + 0.01], [x - 0.06, az0 - 0.01, x + 0.06, az0 + 0.11]);
        }
        boites.push([ax0, az1 - 0.08, ax1, az1 + 0.01]); // (le fond grillagé : on le traversait, 09/12/2026)
        L.push(B(ax1 - ax0, 0.08, 0.06, ANTH, am, 2.3, az1 - 0.05), B(ax1 - ax0, 0.08, 0.06, ANTH, am, 2.1, az0 + 0.05));
        const at = new Atelier(); at.quad([ax0 - 0.1, 2.36, az1 + 0.12], [ax1 + 0.1, 2.36, az1 + 0.12], [ax1 + 0.1, 2.14, az0 - 0.15], [ax0 - 0.1, 2.14, az0 - 0.15], POLY, undefined, [0, 1, 0]);
        trans.push(...at.geos(), deplacer(teinter(new THREE.PlaneGeometry(ax1 - ax0, 1.9), GRILLAGE), am, 1.15, az1 - 0.03));
        contact.tache(am, azm, 2.4, 1.6, 0.22);
      }
      /* -- (27/12/2026) dehors : le totem à l'angle nord-est du site, au carrefour (une lame blanche de 4,8 m, le logo sur ses
         deux faces, tournées vers ceux qui arrivent par la départementale ; un projecteur au pied, la nuit) ; l'allée des
         Coteaux : ses bordures, deux lampadaires, deux arbres, sa plaque, le cédez-le-passage et sa ligne ; sur la
         départementale, de chaque côté du carrefour, la direction de Solumatic */
      {
        const { ax, zv, rv } = SITE, tx = cl.e - 2.4, tz = cl.n + 2.7, cxv = ax - rv;
        L.push(B(0.3, 4.8, 1.6, PVC, tx, 2.4, tz), B(0.5, 0.3, 1.8, ANTH, tx, 0.15, tz), B(0.32, 0.9, 1.62, '#2c3e66', tx, 0.75, tz), B(0.34, 0.05, 1.64, ANTH, tx, 4.825, tz));
        boites.push([tx - 0.25, tz - 0.9, tx + 0.25, tz + 0.9]); contact.tache(tx, tz, 0.9, 1.3, 0.3);
        const TOTEM = (c, W, H) => {
          c.fillStyle = '#f1f1ee'; c.fillRect(0, 0, W, H); logoSolumatic(c, 14, H * 0.12, W - 28, '#f1f1ee');
          c.fillStyle = '#2c3e66'; c.fillRect(W * 0.08, H * 0.62, W * 0.84, 3); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 24px Arial, sans-serif'; c.fillText('Entrée : allée des Coteaux', W / 2, H * 0.82);
        };
        for (const c of [-1, 1]) atlas.poser(384, 192, TOTEM, 1.5, 0.75, tx + c * 0.155, 3.95, tz, c * Math.PI / 2);
        nuitSol.push([tx + 1.2, tz, 2.6], [tx - 1.2, tz, 2.6]);
        // l'allée : les bordures (du côté du trottoir, à l'ouest ; du côté de l'herbe, à l'est), autour du virage
        const arc = (r, k) => { const a = k / 8 * Math.PI / 2; return [cxv + r * Math.cos(a), zv + r * Math.sin(a)]; };
        L.push(B(0.15, 0.18, zv - 16.5, BORDURE, ax - 3.072, 0, (16.5 + zv) / 2), B(0.15, 0.1, zv - 16.5, BORDURE, ax + 3.072, 0, (16.5 + zv) / 2));
        for (const [r, hb] of [[rv - 3.072, 0.18], [rv + 3.072, 0.1]]) for (let k = 0; k < 8; k++) { const [px, pz] = arc(r, k), [qx, qz] = arc(r, k + 1), lg = Math.hypot(qx - px, qz - pz); L.push(B(0.15, hb, lg + 0.06, BORDURE, (px + qx) / 2, 0, (pz + qz) / 2, Math.atan2(qx - px, qz - pz))); }
        L.push(B(cxv - cl.e, 0.18, 0.15, BORDURE, (cxv + cl.e) / 2, 0, porte.z - 3.072), B(cxv - cl.e, 0.1, 0.15, BORDURE, (cxv + cl.e) / 2, 0, porte.z + 3.072));
        for (const z of [porte.z - 3.072, porte.z + 3.072]) L.push(B(cl.e - 0.2 - (e + LR / 2 + 1.7), 0.1, 0.15, BORDURE, (cl.e - 0.2 + e + LR / 2 + 1.7) / 2, 0, z));
        // (la ligne du cédez-le-passage, sur la file de droite de qui débouche sur la départementale)
        for (let k = 0; k < 5; k++) L.push(B(0.5, 0.012, 0.15, LIGNE, ax + 0.3 + k * 0.6, 0.035, 14.1));
        lampadaire(ax + 3.9, 21.0, -1, 0); lampadaire(cxv + 10.9 * Math.cos(1.1), zv + 10.9 * Math.sin(1.1), -Math.cos(1.1), -Math.sin(1.1));
        feuillu(ax + 6.2, 18.6, 6.5); feuillu(ax + 6.2, 27.0, 7); feuillu(cxv + 13.5 * Math.cos(0.75), zv + 13.5 * Math.sin(0.75), 6.5);
        panneau((c, W, H) => { c.clearRect(0, 0, W, H); c.beginPath(); c.moveTo(4, 6); c.lineTo(W - 4, 6); c.lineTo(W / 2, H - 6); c.closePath(); c.fillStyle = '#c8202a'; c.fill(); c.beginPath(); c.moveTo(30, 22); c.lineTo(W - 30, 22); c.lineTo(W / 2, H - 40); c.closePath(); c.fillStyle = '#fff'; c.fill(); }, 0.8, 0.7, ax + 4.3, 2.0, 16.8, 0);
        panneau((c, W, H) => { c.fillStyle = '#1f3f7a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f4f1ea'; c.lineWidth = 4; c.strokeRect(5, 5, W - 10, H - 10); c.fillStyle = '#f4f1ea'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 15px Arial, sans-serif'; c.fillText('ALLÉE', W / 2, H * 0.3); c.font = 'bold 24px Arial, sans-serif'; c.fillText('DES COTEAUX', W / 2, H * 0.66); }, 0.9, 0.3, ax - 5.1, 2.5, 17.3, Math.PI / 2);
        // les directions : pour qui vient du bourg (la flèche à droite), pour qui vient de l'est (à gauche)
        const versDroite = (c, W, H) => {
          c.fillStyle = '#fff'; c.beginPath(); c.moveTo(W, H / 2); c.lineTo(W - H / 2, 0); c.lineTo(0, 0); c.lineTo(0, H); c.lineTo(W - H / 2, H); c.closePath(); c.fill();
          c.strokeStyle = '#1d1d1d'; c.lineWidth = 5; c.stroke(); c.fillStyle = '#1d1d1d'; c.font = 'bold 34px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Solumatic', W / 2 - 18, H / 2 + 2);
        };
        panneau(versDroite, 1.5, 0.34, ax - 9.6, 2.1, 15.42, -Math.PI / 2); panneau(direction('Solumatic', 34), 1.5, 0.34, ax + 8.6, 2.1, 15.4, Math.PI / 2);
        // (27/12/2026) à la bouche de la rue de la zone, sur la départementale : le jardin du Presbytère et la tonnellerie,
        // pour qui vient du bourg (à gauche) et pour qui vient de l'est (à droite) ; rien ne les annonçait
        const aDroite = (txt, px) => (c, W, H) => {
          c.fillStyle = '#fff'; c.beginPath(); c.moveTo(W, H / 2); c.lineTo(W - H / 2, 0); c.lineTo(0, 0); c.lineTo(0, H); c.lineTo(W - H / 2, H); c.closePath(); c.fill();
          c.strokeStyle = '#1d1d1d'; c.lineWidth = 5; c.stroke(); c.fillStyle = '#1d1d1d'; c.font = `bold ${px}px Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, W / 2 - 18, H / 2 + 2);
        };
        panneau(direction('Jardin du Presbytère', 26), 1.9, 0.34, 203.3, 2.42, 4.6, -Math.PI / 2); panneau(direction('Tonnellerie', 32), 1.5, 0.3, 203.3, 2.04, 4.6, -Math.PI / 2, false);
        // l'entrée de ville de l'est (la station, la zone, la rocade : la ville commence ici pour qui arrive par la route de la
        // Garenne ou par la départementale) : la limite de vitesse, comme à l'entrée ouest du bourg
        panneau((c, W, H) => { c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 2, 0, 7); c.fillStyle = '#c8202a'; c.fill(); c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 30, 0, 7); c.fillStyle = '#fff'; c.fill(); c.fillStyle = '#111'; c.font = 'bold 110px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('50', W / 2, H / 2 + 6); }, 0.7, 0.7, 238.5, 2.2, 4.6, Math.PI / 2);
        panneau(aDroite('Jardin du Presbytère', 26), 1.9, 0.34, 216.9, 2.42, 4.6, Math.PI / 2); panneau(aDroite('Tonnellerie', 32), 1.5, 0.3, 216.9, 2.04, 4.6, Math.PI / 2, false);
      }
      dallesDe(sols); L.push(...sols);
    }
    for (let i = nMob; i < MOBILIER.liste.length; i++) MOBILIER.liste[i].rang = 12;
    // les lumières de la nuit (nuit : leur éclat) : une flaque au sol sous chaque lampadaire, applique et borne, sous la
    // marquise et le porche ; un halo sur le mur sous chaque applique et chaque projecteur. Un seul maillage additif (la
    // matière et son programme sont ceux des flaques des phares : rien de plus à compiler), caché le jour.
    let lumieres;
    {
      const cv = document.createElement('canvas'); cv.width = cv.height = 64;
      const c = cv.getContext('2d'), img = c.createImageData(64, 64);
      for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const u = (x + 0.5) / 32 - 1, v = (y + 0.5) / 32 - 1, d = Math.min(1, u * u + v * v), i = (y * 64 + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = 255 * (1 - d) * (1 - d); img.data[i + 3] = 255; }
      c.putImageData(img, 0, 0);
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
      const G = [];
      for (const [x, z, r] of nuitSol) G.push(new THREE.PlaneGeometry(2 * r, 2 * r).rotateX(-Math.PI / 2).translate(x, 0.1, z));
      for (const [P, le, y, w, h, haut, off] of nuitMur) {
        const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv;
        for (let i = 0; i < uv.count; i++) uv.setY(i, haut ? 0.5 + uv.getY(i) * 0.5 : uv.getY(i) * 0.5);
        if (P.m === 'n') g.rotateY(Math.PI); else if (P.m === 'e') g.rotateY(Math.PI / 2); else if (P.m === 'o') g.rotateY(-Math.PI / 2);
        const [px, pz] = P.pt(off || 0.03, le); g.translate(px, haut ? y + h / 2 : y - h / 2, pz); G.push(g);
      }
      lumieres = new THREE.Mesh(fusion(G), new THREE.MeshBasicMaterial({ map: tex, color: '#ffd49a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      lumieres.renderOrder = 4; lumieres.visible = false; lumieres.matrixAutoUpdate = false; lumieres.name = 'lumières Solumatic';
      scene.add(lumieres);
      // (la flaque d'un lampadaire ou d'une borne renversés s'éteint avec lui : ses quatre sommets, mobilier.js)
      for (const it of MOBILIER.liste) if (it.iNuit !== undefined) it.nuit(lumieres, it.iNuit * 4, 4);
    }
    // ce qu'on voit au travers (modeles.js, T.translucide) : le grillage de la clôture et le fond de l'abri, le polyester du
    // porche, le toit de l'abri. Un maillage à part, de la matière des vitrines (rien de plus à compiler), élagué hors champ
    {
      const m = new THREE.Mesh(indexer(fusion(trans), true), MAT_VITRINE);
      m.renderOrder = 3; m.matrixAutoUpdate = false; m.name = 'translucides Solumatic';
      m.geometry.computeBoundingSphere(); m.userData.portee = 95; proches.maillages.push(m); // (de près seulement, comme les petits détails : maj ; plus loin qu'eux, transparent il paraît sans fondu)
      scene.add(m);
    }

    /* -- la tonnellerie du Coteau, à l'est de la rue (x de 212 à 249,5, z de -42 à 2,4). L'atelier, une vieille bâtisse
       de moellons (chaînes de tuffeau, toit d'ardoise, sa cheminée), la grande porte coulissante ouverte sur la cour (la
       pénombre, une barrique en cours, la lueur du feu) ; contre lui, l'appentis de la chauffe : trois barriques « en
       rose » sur leur brasero (le feu, la fumée : tonnellerie.js) ; devant la porte, le poste du cercleur ; les cercles
       et les fonds contre le mur ; deux barriques en essai d'eau ; le parc à merrains (douelles empilées en croisillons,
       qui sèchent dehors deux ou trois ans) le long de la route, les grumes de chêne, le stock de barriques finies (en
       pyramides, filmées sur palettes), le camion de livraison, le chariot élévateur ; un muret le long de la route, une
       palissade le long de la rue. */
    {
      const MO = '#cdbf9f', TU = '#ebe0c6', SOMBRE = '#1e1a16', BOIS_V = '#5b3a2a', CHENE = '#c9a87a', GRIS_B = '#a59a86', GRIS_B2 = '#978c78';
      const x0 = 233, x1 = 249, z0 = -40, z1 = -16, H = 5.0, P0 = -31, P1 = -25.5, PH = 4.2, xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, XR = 235.4;
      // l'atelier : le volume, la façade ouest percée de la grande porte (une alcôve dans la pénombre derrière)
      L.push(B(x1 - XR, H, z1 - z0, MO, (XR + x1) / 2, H / 2, zm));
      L.push(B(XR - x0, H, P0 - z0, MO, (x0 + XR) / 2, H / 2, (z0 + P0) / 2), B(XR - x0, H, z1 - P1, MO, (x0 + XR) / 2, H / 2, (P1 + z1) / 2), B(XR - x0, H - PH, P1 - P0, MO, (x0 + XR) / 2, (H + PH) / 2, (P0 + P1) / 2));
      L.push(B(XR - x0, 0.04, P1 - P0, '#6b665e', (x0 + XR) / 2, 0.02, (P0 + P1) / 2), B(0.04, PH, P1 - P0, SOMBRE, XR - 0.02, PH / 2, (P0 + P1) / 2));
      L.push(B(0.6, 0.5, 2.2, '#4a3a2a', XR - 0.05, 1.1, -28.2)); // la lueur du feu, au fond
      barrique(234.6, 0.475, -29.6, 'y', false); barrique(234.4, 0.475, -26.6, 'y', false);
      L.push(B(0.8, 0.85, 1.8, '#6b4a30', 234.8, 0.43, -28.1), C(0.02, 0.02, 0.9, 4, FER, 234.2, 3.7, -28.2), C(0.12, 0.2, 0.18, 8, FER, 234.2, 3.2, -28.2), C(0.1, 0.1, 0.03, 8, '#ffe1a0', 234.2, 3.1, -28.2));
      // chaînes d'angle et encadrement de la porte en tuffeau ; le soubassement ; deux fenêtres par façade ; le toit, la cheminée
      for (const [x, z] of [[x0, z0], [x0, z1], [x1, z0], [x1, z1]]) for (let k = 0; k < 9; k++) { const lg = k % 2 ? 0.34 : 0.56; L.push(B(lg, 0.5, lg, TU, x + (x < xm ? lg / 2 - 0.02 : -lg / 2 + 0.02), 0.27 + k * 0.53, z + (z < zm ? lg / 2 - 0.02 : -lg / 2 + 0.02))); }
      for (const z of [P0 - 0.2, P1 + 0.2]) L.push(B(0.12, PH + 0.1, 0.4, TU, x0 - 0.04, (PH + 0.1) / 2, z));
      L.push(B(0.12, 0.45, P1 - P0 + 0.8, TU, x0 - 0.04, PH + 0.25, (P0 + P1) / 2));
      L.push(B(x1 - x0 + 0.1, 0.4, z1 - z0 + 0.1, '#a99a82', xm, 0.2, zm));
      for (const z of [-37.0, -20.0]) L.push(B(0.06, 1.3, 1.1, '#2f3c4f', x0 - 0.03, 2.4, z), B(0.1, 0.1, 1.3, TU, x0 - 0.05, 1.72, z), B(0.1, 0.12, 1.3, TU, x0 - 0.05, 3.1, z), petitsBois(x0 - 0.063, 2.4, z, -1, 'x', 1.1, 1.3, '#5b3a2a'));
      for (const x of [237.5, 245.0]) L.push(B(1.1, 1.3, 0.06, '#2f3c4f', x, 2.4, z1 + 0.03), B(1.3, 0.1, 0.1, TU, x, 1.72, z1 + 0.05), B(1.3, 0.12, 0.1, TU, x, 3.1, z1 + 0.05), petitsBois(x, 2.4, z1 + 0.063, 1, 'z', 1.1, 1.3, '#5b3a2a'));
      L.push(...toit(x1 - x0, z1 - z0, 3.4, ARD, xm, H, zm, true, { mur: MO }));
      L.push(B(0.8, 4.6, 0.8, '#8c5a44', 245.0, H + 2.3, -36.0), B(0.9, 0.12, 0.9, '#6e4a3a', 245.0, H + 4.62, -36.0));
      // la grande porte de planches, ouverte : glissée au nord sur son rail
      L.push(B(0.12, PH, 5.7, BOIS_V, x0 - 0.12, PH / 2, P0 - 2.9), B(0.14, 0.12, 12.2, FER, x0 - 0.1, PH + 0.12, -31.3));
      for (const y of [0.5, 2.1, 3.7]) L.push(B(0.14, 0.18, 5.5, '#4a3324', x0 - 0.16, y, P0 - 2.9));
      enseigne('TONNELLERIE DU COTEAU', { x: x0 - 0.06, z: (P0 + P1) / 2, rot: -Math.PI / 2 }, PH + 0.75, 6.4, 0.6, '#efe4cb', '#5a3f2b');
      enseigne('TONNELLERIE DU COTEAU', { x: xm, z: z1 + 0.06, rot: 0 }, 3.75, 7.2, 0.62, '#efe4cb', '#5a3f2b');
      bat(x0, z0, x1, z1);
      boites.push([x0 - 0.2, z0, x1, z1]);
      // l'appentis de la chauffe, contre la façade, au nord de la porte : poteaux, pannes, toit de tôle ondulée, sol noirci
      {
        const a0 = 226.6, za = -40.2, zb = -32.0;
        for (const z of [za + 0.2, (za + zb) / 2, zb - 0.2]) { L.push(B(0.18, 3.1, 0.18, '#6b4a30', a0, 1.55, z)); boites.push([a0 - 0.12, z - 0.12, a0 + 0.12, z + 0.12]); }
        L.push(B(0.16, 0.2, zb - za, '#6b4a30', a0, 3.15, (za + zb) / 2));
        const lt = x0 - a0 + 0.6;
        const tole = B(lt, 0.05, zb - za + 0.4, '#8d9196', (a0 + x0) / 2 - 0.3, 3.62, (za + zb) / 2); L.push(tole);
        for (let z = za; z <= zb; z += 0.25) L.push(B(lt, 0.03, 0.05, '#7d8288', (a0 + x0) / 2 - 0.3, 3.66, z));
        L.push(B(x0 - a0, 0.03, zb - za, '#6b665e', (a0 + x0) / 2, 0.035, (za + zb) / 2));
        // les trois barriques en chauffe : montées « en rose » (les douelles serrées en haut par deux cercles, écartées en
        // bas), le haut noirci par le feu, le dedans sombre ; le feu (tonnellerie.js) au milieu
        const geoRose = () => {
          const at = new Atelier(), n = 14, H2 = 0.95, r = y => 0.42 - 0.13 * (y / H2) ** 0.8, P = (a, y, k = 1) => [Math.cos(a) * r(y) * k, y, Math.sin(a) * r(y) * k];
          const Y = [0, 0.3, 0.6, 0.76, 0.8, 0.86, 0.9, H2];
          for (let b = 0; b < Y.length - 1; b++) for (let i = 0; i < n; i++) {
            const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2, am = (a0 + a1) / 2, cer = b === 3 || b === 5;
            const col = cer ? FER : Y[b] >= 0.6 ? (i % 2 ? '#3a2414' : '#4a2e1a') : i % 2 ? '#8a5530' : '#7a4a2a';
            at.quad(P(a0, Y[b]), P(a1, Y[b]), P(a1, Y[b + 1]), P(a0, Y[b + 1]), col, cer ? 0 : T.bois, [Math.cos(am), 0, Math.sin(am)]);
            at.quad(P(a0, Y[b], 0.93), P(a1, Y[b], 0.93), P(a1, Y[b + 1], 0.93), P(a0, Y[b + 1], 0.93), '#24160c', 0, [-Math.cos(am), 0, -Math.sin(am)]);
          }
          for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2; at.quad(P(a0, H2), P(a1, H2), P(a1, H2, 0.93), P(a0, H2, 0.93), '#2a1a10', 0, [0, 1, 0]); }
          return fusion(at.geos());
        };
        for (const z of [-38.6, -36.1, -33.6]) {
          L.push(deplacer(geoRose(), 229.6, 0.02, z), C(0.2, 0.24, 0.2, 8, '#2b2b30', 229.6, 0.1, z), C(0.17, 0.17, 0.02, 8, '#c0501e', 229.6, 0.21, z));
          for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; L.push(B(0.05, 0.12, 0.05, '#2a2420', 229.6 + Math.cos(a) * 0.44, 0.06, z + Math.sin(a) * 0.44)); }
          boites.push([229.05, z - 0.55, 230.15, z + 0.55]);
          contact.tache(229.6, z, 0.75, 0.75, 0.55);
        }
        // le cabestan (le treuil qui serre le pied des douelles), le seau d'eau et le goupillon, le bac de copeaux
        L.push(B(0.12, 1.3, 0.12, FER, 231.2, 0.65, -37.4), C(0.08, 0.08, 0.35, 8, FER, 231.2, 1.15, -37.4, 'x'), B(0.04, 0.3, 0.04, '#6b4a30', 231.4, 1.0, -37.4));
        L.push(C(0.16, 0.13, 0.3, 8, '#6f7579', 231.0, 0.15, -34.7), C(0.015, 0.015, 1.1, 4, '#9a7b55', 231.1, 0.55, -34.5));
        L.push(B(0.9, 0.5, 0.7, '#6b4a30', 227.3, 0.25, -39.55), B(0.82, 0.12, 0.62, '#c9a87a', 227.3, 0.52, -39.55));
        boites.push([231.0, -37.6, 231.5, -37.2], [226.85, -39.9, 227.75, -39.2]);
        plan.push({ t: 'b', x0: a0, z0: za, x1: x0, z1: zb });
      }
      // le poste du cercleur, devant la porte : une barrique sur son billot, des cercles posés contre
      L.push(C(0.36, 0.38, 0.22, 10, '#6b4a30', 228.4, 0.11, -27.6)); barrique(228.4, 0.7, -27.6, 'y', false);
      for (let i = 0; i < 3; i++) L.push(C(0.33, 0.33, 0.045, 14, FER, 227.55 + i * 0.05, 0.36, -26.3, 'x', 0.12, 0));
      boites.push([227.9, -28.1, 228.9, -27.1]);
      contact.tache(228.4, -27.6, 0.6, 0.6, 0.35);
      // contre la façade, au sud de la porte : les cercles neufs appuyés, une pile de fonds, des bottes de douelles
      for (let i = 0; i < 8; i++) L.push(C(0.33 + (i % 3) * 0.01, 0.33 + (i % 3) * 0.01, 0.045, 14, FER, x0 - 0.28 + i * 0.012, 0.34, -23.6 + i * 0.09, 'x', 0.08, 0));
      L.push(B(1.1, 0.14, 1.1, '#9a7b55', 231.8, 0.07, -20.6)); for (let k = 0; k < 9; k++) L.push(C(0.29, 0.29, 0.035, 12, k % 2 ? CHENE : '#bf9a68', 231.8, 0.16 + k * 0.038, -20.6));
      for (const z of [-18.6, -18.0]) { for (let i = 0; i < 6; i++) L.push(B(0.09, 1.0, 0.03, CHENE, x0 - 0.3 + (i % 3) * 0.1, 0.52, z + Math.floor(i / 3) * 0.04, 0.05)); L.push(B(0.34, 0.04, 0.1, FER, x0 - 0.2, 0.7, z)); }
      boites.push([231.2, -24.1, x0, -17.6]);
      // l'essai d'eau : deux barriques pleines, debout, le tuyau, la flaque
      barrique(225.8, 0.475, -22.6, 'y', false); barrique(225.0, 0.475, -22.4, 'y', false);
      L.push(C(0.025, 0.025, 3.2, 6, '#2e86de', 226.4, 0.03, -24.2, 'z', 0.3), B(1.8, 0.012, 1.2, '#8f877a', 225.4, 0.07, -21.7));
      boites.push([224.5, -23.1, 226.3, -21.9]);
      // le parc à merrains, le long de la route : des piles carrées de douelles croisées, sur leurs madriers
      for (const [z, vieux] of [[-9.6, true], [-5.8, true], [-2.0, false]]) for (const x of [236.4, 239.2, 242.0, 244.8, 247.6]) {
        for (const dz of [-0.4, 0.4]) L.push(B(1.3, 0.1, 0.12, '#5e4a36', x, 0.05, z + dz));
        for (let k = 0; k < 14; k++) for (let i = 0; i < 4; i++) {
          const c = vieux ? ((k + i) % 3 ? GRIS_B : GRIS_B2) : ((k + i) % 3 ? CHENE : '#bf9a68'), y = 0.13 + k * 0.095, o = -0.45 + i * 0.3;
          L.push(k % 2 ? B(1.15, 0.05, 0.1, c, x, y, z + o) : B(0.1, 0.05, 1.15, c, x + o, y, z));
        }
        boites.push([x - 0.62, z - 0.62, x + 0.62, z + 0.62]);
        contact.tache(x, z, 0.7, 0.7, 0.3);
      }
      // les grumes de chêne, couchées sur leurs cales, leurs bouts clairs, un numéro peint
      for (const [y, z, r] of [[0.42, -21.0, 0.4], [0.4, -20.1, 0.38], [0.44, -19.15, 0.42], [1.08, -20.55, 0.36], [1.1, -19.6, 0.37]]) {
        L.push(C(r, r * 1.05, 6.0, 10, '#5e4a36', 220.0, y, z, 'x'));
        for (const s of [-1, 1]) L.push(C(r - 0.02, r - 0.02, 0.02, 10, '#d6b88a', 220.0 + s * 3.0, y, z, 'x'));
      }
      for (const x of [218.0, 222.0]) L.push(B(0.2, 0.12, 2.6, '#6b4a30', x, 0.06, -20.1));
      L.push(B(0.02, 0.18, 0.25, '#c0392b', 223.02, 0.44, -21.0));
      boites.push([216.9, -21.5, 223.1, -18.7]);
      // le stock de barriques finies : deux pyramides couchées, des barriques filmées sur palettes, des debout
      for (const [px, pz] of [[215.6, -8.0], [215.6, -3.2]]) {
        const rangs = [[-0.66, 0, 0.66], [-0.33, 0.33], [0]];
        rangs.forEach((r, k) => { for (const dz of r) barrique(px, 0.36 + k * 0.62, pz + dz * 1.05, 'z', k === 2); });
        L.push(B(0.12, 0.1, 2.8, '#5a3f2b', px - 0.35, 0.05, pz), B(0.12, 0.1, 2.8, '#5a3f2b', px + 0.35, 0.05, pz));
        boites.push([px - 0.55, pz - 1.35, px + 0.55, pz + 1.35]); contact.tache(px, pz, 0.7, 1.5, 0.35);
      }
      for (const [x, z] of [[219.6, -8.2], [219.6, -5.6], [222.2, -8.2]]) {
        L.push(B(1.4, 0.14, 1.4, '#9a7b55', x, 0.07, z), B(1.46, 1.02, 1.46, '#e3e9ec', x, 0.65, z), B(1.4, 0.03, 1.4, '#d0d8dc', x, 1.17, z));
        for (const [dx, dz] of [[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]]) L.push(C(0.28, 0.28, 0.02, 10, '#b98a5a', x + dx, 1.19, z + dz));
        boites.push([x - 0.75, z - 0.75, x + 0.75, z + 0.75]); contact.tache(x, z, 0.85, 0.85, 0.3);
      }
      for (const [x, z] of [[222.4, -5.3], [223.1, -5.9], [222.3, -6.1]]) barrique(x, 0.475, z, 'y', false);
      boites.push([221.7, -6.6, 223.7, -4.7]);
      // le camion de livraison, garé devant l'entrée de la cour, chargé de barriques debout (sanglées), le nom de la
      // tonnellerie sur ses portières ; le chariot élévateur, garé près du stock (le même que celui de l'imprimerie, figé)
      {
        const cx = 217.6, cz = -34.6, K = camion('#2f4a3a'), [zp0] = K.long;
        // (ses huit barriques debout et leurs sangles, dans son repère : dans le décor, et sur le camion qu'on prend)
        const barriques = () => {
          const l = [];
          for (const dx of [-0.55, 0.55]) for (let k = 0; k < 4; k++) l.push(deplacer(geoBarrique('y'), dx, K.plateau + 0.475, zp0 + 0.55 + k * 0.82));
          for (let k = 0; k < 4; k++) { const z = zp0 + 0.55 + k * 0.82; l.push(B(2.3, 0.03, 0.06, '#e8962a', 0, K.plateau + 0.96, z)); for (const s of [1, -1]) l.push(B(0.02, 0.5, 0.06, '#e8962a', s * 1.16, K.plateau + 0.72, z)); }
          return l;
        };
        const CG = camionGare(cx, cz, 0, '#2f4a3a', barriques);
        poser(noterCamion(CG, [...K.geos, ...barriques()]), cx, cz, 0, L);
        const nom = (c, W, H) => { // (les deux portières : une seule case)
          c.clearRect(0, 0, W, H); c.fillStyle = '#efe3c8'; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.font = 'bold 70px Georgia, serif'; c.fillText('Tonnellerie', W / 2, H * 0.3); c.font = 'italic 56px Georgia, serif'; c.fillText('du Coteau', W / 2, H * 0.74);
        };
        for (const s of [1, -1]) nomCamion(CG, atlas.poser(512, 200, nom, 0.78, 0.3, cx + s * 1.152, 1.52, cz + 2.66, s * Math.PI / 2));
        plusTard.push(() => { const b = CG.P.boite = col.boite(cx - 1.45, cz - 3.4, cx + 1.45, cz + 3.5); b.haut = true; }); tacheCamion(CG, cx, cz, 1.5, 3.6, 0.4);
      }
      {
        const cx = 224.6, cz = -13.6;
        // (on le prend : engins-pretes.js ; P : ses triangles dans le décor, sa boîte)
        const P = { morceaux: [], boite: null, contact: null }, G = [], a0 = contact.a.length;
        poser(figer(chariot().groupe), cx, cz, Math.PI, G); for (const g of G) { g.userData.plage = P; L.push(g); }
        contact.tache(cx, cz - 0.4, 0.7, 1.4, 0.3); P.contact = [a0, contact.a.length]; ENGIN_TON = { x: cx, z: cz, h: Math.PI, P };
        plusTard.push(() => { P.boite = col.boite(cx - 0.65, cz - 2.35, cx + 0.65, cz + 1.3); });
      }
      // un tas de copeaux, une brouette
      L.push(C(0.2, 1.1, 0.55, 10, '#c9a87a', 226.0, 0.27, -41.0), C(0.05, 0.9, 0.3, 10, '#b98f5a', 226.4, 0.5, -41.2));
      L.push(B(0.6, 0.3, 0.9, '#2f6f8f', 226.6, 0.5, -24.0, 0.3), C(0.18, 0.18, 0.08, 8, '#2b2b30', 226.75, 0.18, -23.55, 'x'), B(0.04, 0.04, 0.9, '#6b4a30', 226.3, 0.55, -24.6, 0.3), B(0.04, 0.04, 0.9, '#6b4a30', 226.75, 0.55, -24.7, 0.3));
      boites.push([225.0, -42.0, 227.0, -40.0], [226.2, -24.5, 227.0, -23.4]);
      // le muret le long de la route, la palissade le long de la rue (l'entrée de la cour, au nord : z de -42 à -29)
      L.push(B(36.5, 0.8, 0.4, MO, 231.25, 0.4, 2.6), B(36.6, 0.08, 0.5, TU, 231.25, 0.84, 2.6));
      boites.push([213.0, 2.4, 249.5, 2.8, 0.88]); // (sa hauteur : on l'enjambe, saut.js)
      for (let z = 2.2; z > -29; z -= 2.4) L.push(B(0.12, 1.2, 0.12, '#6b4a30', 212.6, 0.6, z));
      for (const y of [0.45, 0.95]) L.push(B(0.06, 0.12, 31.2, '#8a6a48', 212.6, y, -13.4));
      boites.push([212.45, -29, 212.75, 2.4]);
      panneau((c, W, H) => {
        c.fillStyle = '#efe4cb'; c.fillRect(0, 0, W, H); c.strokeStyle = '#5a3f2b'; c.lineWidth = 8; c.strokeRect(6, 6, W - 12, H - 12);
        c.fillStyle = '#5a3f2b'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = 'bold 30px Georgia, serif'; c.fillText('Tonnellerie', W / 2, H * 0.3); c.fillText('du Coteau', W / 2, H * 0.55);
        c.font = 'italic 19px Georgia, serif'; c.fillText('barriques de chêne', W / 2, H * 0.8);
      }, 1.6, 1.1, 214.2, 1.7, 3.1, 0);
    }

    /* -- le panneau de la zone, à son entrée (côté bourg) ; des lampadaires le long de la route */
    panneau((c, W, H) => {
      c.fillStyle = '#2c3e66'; c.fillRect(0, 0, W, H); c.fillStyle = '#f6f1e8'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = 'bold 30px Arial, sans-serif'; c.fillText('ZA des Coteaux', W / 2, H * 0.17);
      c.fillRect(W * 0.08, H * 0.29, W * 0.84, 2);
      c.font = 'bold 21px Arial, sans-serif';
      ['Imprimerie Saint-Vincent', 'Solumatic', 'Tonnellerie du Coteau'].forEach((t, i) => c.fillText(t, W / 2, H * (0.44 + i * 0.19)));
    }, 1.8, 1.4, 187.5, 2.0, 16.4, -Math.PI / 2);
    // (au sud, pas devant l'accès de l'imprimerie, x de 228,7 à 236,7 ; au nord, pas devant la rue)
    for (const [x, z] of [[195, 4.6], [214.5, 4.6], [231, 4.6], [196, 16.4], [214, 16.4], [243, 16.4]]) { // (renversables : mobilier.js)
      const it = renversable('lampadaire', x, z);
      L.push(...it.geos(C(0.06, 0.09, 5.4, 6, '#3b3f46', x, 2.7, z), B(0.1, 0.07, 1.0, '#3b3f46', x, 5.4, z + (z < 10 ? 0.45 : -0.45)), B(0.36, 0.1, 0.5, '#ffe1a0', x, 5.33, z + (z < 10 ? 0.9 : -0.9))));
      boites.push(it.differee([x - 0.15, z - 0.15, x + 0.15, z + 0.15]));
    }
    bati.push(...L); proches.push(...D);
    plusTard.push(() => { for (const q of boites) { const [a, b, c, d, h] = q, bo = lier(q, col.boite(a, b, c, d)); bo.haut = d - b > 4 || c - a > 4; if (h) bo.h = h; } });
    return { jardin, porteSolu, toitSolu, interieurSolu, vitresSolu, lumieres, devanture, gens: I.gens, murs: I.murs, portes: I.portes, babyfoot: I.babyfoot };
  }
  const za = zoneActivites();
  lumieresSolu = za.lumieres;
  yield 'quartier'; // (le chargement)
  // le quartier des Varennes (quartier.js : la rue, la gare routière, le supermarché, la résidence ; son propre tirage au sort)
  const quartier = construireQuartier({ bati, proches, contact, atlas, plan, col, plusTard, vitres: vitresB, interieurs, dallesDe, scene, camions: CAMIONS, planter }); // (camions : celui du supermarché y est noté ; planter : ses arbres nus, arbres.js)
  yield 'tunnel'; // (le chargement)
  // la route de la Garenne et son tunnel (tunnel.js : la route, les têtes, l'intérieur, le mobilier, l'accès arrière de Solumatic)
  const tunnel = construireTunnel({ bati, proches, contact, atlas, plan, col, plusTard, interieurs, scene });
  yield 'cooperative'; // (le chargement)
  // la cave coopérative et sa CUMA (cooperative.js : son terrain, sa route, ses bâtiments, ses cuves, son matériel, les vignes
  // des adhérents ; son propre tirage au sort ; ses maillages à elle, de près et de loin)
  const cooperative = construireCooperative({ scene, contact, atlas, plan, col, plusTard, interieurs, vignes, porteurs, porteur, planter, PAL, ORDRE });
  // les hameaux du nord (hameaux.js : les Caves-Blanches au pied du coteau, le Clos des Varennes ; leur propre tirage au sort)
  const hameaux = construireHameaux({ scene, contact, atlas, plan, col, plusTard, porteurs, porteur, planter, ORDRE, sansHerbe: SANS_HERBE });
  // (26/12/2026) les faubourgs du sud-ouest (faubourgs.js : le Faubourg des Carriers, la Croix-Verte ; leur propre tirage au sort)
  const faubourgs = construireFaubourgs({ scene, contact, atlas, plan, col, plusTard, porteurs, porteur, planter, ORDRE, sansHerbe: SANS_HERBE });
  // (27/12/2026) le Clos du Bourg, le nouveau centre, au dos du bourg (clos.js ; son propre tirage au sort)
  const closBourg = construireClos({ scene, contact, atlas, plan, col, plusTard, porteurs, porteur, planter, ORDRE, sansHerbe: SANS_HERBE });
  // (27/12/2026) le Midi (midi.js : le boulevard qui relie les faubourgs à l'avenue du Stade ; son propre tirage au sort)
  const midi = construireMidi({ scene, contact, atlas, plan, col, plusTard, porteurs, porteur, planter, ORDRE, sansHerbe: SANS_HERBE });
  // les services de la commune (services.js : la place du Marché, la station, le stade, la rocade ; son propre tirage au sort ; son camion : CAMIONS)
  const services = construireServices({ scene, contact, atlas, plan, col, plusTard, porteurs, porteur, planter, ORDRE, sansHerbe: SANS_HERBE, camions: CAMIONS });
  // (27/12/2026) le nord de la ville (nord.js : la rue des Hauts et les Hauts du Bourg, la Garenne ; leur propre tirage au sort)
  const nordV = construireNord({ scene, contact, atlas, plan, col, plusTard, porteurs, porteur, planter, ORDRE, sansHerbe: SANS_HERBE });
  // (28/12/2026) le faubourg de la Croix (croix.js : l'entrée de ville, le trottoir du portail du domaine au bourg ; son propre tirage au sort)
  const croix = construireCroix({ scene, contact, atlas, plan, col, plusTard, porteurs, porteur, planter, ORDRE, sansHerbe: SANS_HERBE });
  // (28/12/2026) l'îlot des Vendangeurs (ilot.js : le prolongement du centre, à la place de la huitième vigne ; son propre tirage au sort)
  const ilot = construireIlot({ scene, contact, atlas, plan, col, plusTard, porteurs, porteur, planter, ORDRE, sansHerbe: SANS_HERBE });
  // (27/12/2026) les caves de tuffeau, au pied des coteaux (caves.js ; celle qu'on visite aux Caves-Blanches)
  const caves = construireCaves({ scene, contact, plan, col, plusTard, porteurs, porteur, ORDRE, sansHerbe: SANS_HERBE, interieurs, coteau: hameaux.lieux.coteau });
  // (27/12/2026) la Loire, la varenne et la levée (loire.js ; le terrain : relief.js, LIT ; son propre tirage au sort)
  const loire = construireLoire({ scene, contact, atlas, plan, col, plusTard, porteurs, porteur, planter, ORDRE, sansHerbe: SANS_HERBE, ciel: leCiel });
  construireRiveSud({ scene, contact, atlas, plan, col, plusTard, porteurs, porteur, planter, ORDRE, sansHerbe: SANS_HERBE }, loire);
  const souterrain = construireSouterrain({ scene, col, plusTard, interieurs, plan }); // (28/12/2026) les Caves du domaine (souterrain.js)
  // (29/12/2026) la nationale, des deux côtés, jusqu'au bout du monde (nationale.js ; son terrain, son axe : relief.js, NATIONALE ; son propre tirage au sort)
  const nationale = construireNationale({ scene, contact, atlas, plan, col, plusTard, porteurs, porteur, planter, ORDRE, sansHerbe: SANS_HERBE, vignes, PAL });
  yield 'velos'; // (le chargement : main.js rend la main au navigateur, la barre avance)
  /* ------------------------------------------------------------ les vélos garés (velos.js : rangeVelos, veloSeul ; Teddy,
     26/11/2026 : « on doit pouvoir voir des vélos dans la rue aussi »). Fondus dans le décor de leur quartier (aucun appel de
     dessin de plus), une boîte de collision chacun, leur propre tirage au sort (rien ne bouge ailleurs). Un range-vélos (des
     arceaux) sur la place, à côté de l'église ; un vélo contre le mur, à côté de l'épicerie ; d'autres contre les murs de la
     départementale ; deux arceaux près de la terrasse du bar ; au château, au bord du belvédère ; chez Solumatic, près du
     parking ; contre l'atelier de la tonnellerie. (Pour une école : rangeVelos(bati, col, x, z, rot, { type: 'ratelier',
     genres: ['enfant'], n, garnis }).) Rend la liste des places (lieux.velos). */
  function garerVelos() {
    const l = [];
    const R = (x, z, rot, o) => l.push({ x, z, genre: 'range', n: rangeVelos(bati, col, x, z, rot, o) });
    const S = (x, z, rot, genre, c, o) => { veloSeul(bati, col, x, z, rot, genre, c, o); l.push({ x, z, genre, n: 1 }); };
    R(108, -47, Math.PI / 2, { n: 4, garnis: 5, graine: 11 });
    S(75.2, 2.25, Math.PI / 2, 'ville', '#c9a23a', { contre: 1, panier: 'fleurs' });
    S(43, 1.9, Math.PI / 2, 'vae', '#5d6b72', { contre: 1 });
    S(130, 17.77, -Math.PI / 2, 'ville', '#33343a', { contre: 1, selle2: '#1d1e21' });
    R(89.4, -62.3, 0, { n: 2, garnis: 3, graine: 23 });
    { const a = 0.45, r = 36.7; R(CHATEAU.x + Math.cos(a) * r, CHATEAU.z + Math.sin(a) * r, Math.PI / 2 - a, { n: 3, garnis: 4, graine: 37, genres: ['vae', 'vae', 'course', 'ville'] }); }
    R(SOLU.x1 + 14.6, SOLU.z1 + 12.5, 0, { n: 3, garnis: 3, graine: 41, genres: ['vae', 'course', 'vtt'] }); // (chez Solumatic : sous l'abri, sur la pelouse au sud-est)
    // devant l'école des Tilleuls, contre la grille, au nord des barrières (la place gardée par ecole) : un râtelier, des
    // vélos d'enfant, la roue avant dans la fente, tournés vers la place
    R(113.7, -37.2, -Math.PI / 2, { type: 'ratelier', genres: ['enfant'], n: 6, garnis: 4, graine: 53 });
    S(240.5, -15.62, Math.PI / 2, 'ville', '#6b6f73', { contre: 1, selle2: '#1d1e21' });
    l.push(...velosQuartier(bati, col, plusTard, rangeVelos)); // (le quartier des Varennes : la gare, le supermarché, le square)
    { const differe = { boiteO: (...a) => { plusTard.push(() => col.boiteO(...a)); return null; } }; for (const [x, z, rot, o] of nordV.lieux.velos) l.push({ x, z, genre: 'range', n: rangeVelos(bati, differe, x, z, rot, o) }); } // (nord.js : la placette de la Pompe, la résidence des Merisiers)
    // (la cour des Tonneliers, clos.js, et l'îlot des Vendangeurs, ilot.js : de simples dessins jusqu'au 27/12/2026 ; à la
    // fin : l'ordre des vélos garés est celui de la sauvegarde. Leur boîte, posée après les herbes, se retire avec eux)
    for (const [x, z, rot, genre, c, o] of [[68.95, 84.2, 0.06, 'ville', '#2f6f8f', { y: 0.1 }], [69.65, 84.3, -0.04, 'vtt', '#8e2a3b', { y: 0.1 }], [27.2, 29.5, Math.PI / 2 + 0.06, 'ville', '#8e2a3b', { panier: 'fleurs' }], [28.95, 29.5, Math.PI / 2 - 0.05, 'vtt', '#2f6f8f'], [24.65, 71.4, 0.05, 'ville', '#2f6f8f'], [25.35, 71.5, -0.04, 'enfant', '#c8553d'], [24.8, 33.65, Math.PI / 2, 'vae', '#3f6b57', { y: 0.12 }], [24.8, 34.55, -Math.PI / 2, 'ville', '#c8803a', { y: 0.12 }]]) {
      veloSeul(bati, null, x, z, rot, genre, c, o); l.push({ x, z, genre, n: 1 });
      const G = GARES[GARES.length - 1]; plusTard.push(() => { G.boite = col.boiteO(x, z, 0.5, 1.7, rot); });
    }
    return l;
  }
  /* ------------------------------------------------------------ la rue du Chevet
     Teddy, 18/12/2026 : « tu vas rajouter des maisons d'habitations derrière l'eglise de façon jolie et pertinente afin de
     remplir un peu le village ; toujours les mêmes contraintes avec les poteaux et poubelles et boites aux lettres. »
     L'impasse (CHEVET ; sa chaussée, ses caniveaux, sa placette : avec les routes, plus haut) monte de la départementale au
     chœur de l'église, entre le mur de l'école et la zone d'activités. De chaque côté, trois maisons tournées vers elle,
     chacune la sienne : à l'ouest une longère de moellons et sa treille, une maison de maître en tuffeau (mur bahut, grille,
     portail entre deux piliers), une maison enduite derrière sa haie de lauriers ; à l'est une maison enduite à l'angle,
     une longère de tuffeau derrière sa palissade, une haute maison de moellons au bout, face au chevet. Devant chacune, un
     jardin clos et son portillon fermé (on n'entre pas chez les gens) ; derrière, un jardin entre de hauts murs de moellons
     (fruitiers, un érable, un tilleul, un puits, un potager, du bois rangé). Au bord de la rue, à côté de chaque portillon,
     la boîte aux lettres et la poubelle de la maison ; les trois poteaux de bois de la ligne électrique (raccordée à celle
     de la départementale, une lanterne à chacun) et le branchement de chaque maison ; un réverbère sur la placette ; à
     l'entrée, la plaque de la rue et le panneau de voie sans issue. Tout ce qu'on renverse (mobilier.js) est au rang 3 du
     registre : après tous les autres, aucun numéro d'une partie enregistrée ne bouge. Son propre tirage au sort (celui du
     monde ne bouge pas) ; ses collisions posées une fois les herbes semées, les herbes de ses maisons, de ses murs et de
     ses allées réduites à rien. Rend ses lieux (le banc maisons-eglise) et sa ligne du réseau (lieux.reseau). */
  function rueChevet() {
    const rndMonde = rnd;
    rnd = hasard(1812);
    const { x: X, demi, cani, ouest: XO, est: XE, place: PL, parvis: PV } = CHEVET, xa = X - demi - cani, xb = X + demi + cani, PI2 = Math.PI / 2;
    const FER = '#25262a', LAURIER = '#46663a', LAURIER2 = '#4f7040', BUIS = '#4d6a34', PALIS = '#8a7a62', BOIS_P = '#6b4a30';
    // les collisions, posées une fois les herbes semées : [x0, z0, x1, z1, haut] (un meuble qu'on renverse : differee/lier)
    const boites = [];
    const sansHerbe = (x0, z0, x1, z1, m = 0.3) => SANS_HERBE.push([Math.min(x0, x1) - m, Math.min(z0, z1) - m, Math.max(x0, x1) + m, Math.max(z0, z1) + m]);
    const boite = (x0, z0, x1, z1, haut = false, it = null) => { const q = [Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1), haut]; if (it) it.differee(q); boites.push(q); sansHerbe(q[0], q[1], q[2], q[3], 0.15); return q; };
    const neuf = it => { it.rang = 3; return it; }; // (au bout du registre : mobilier.js, Mobilier)
    const feuillage = (g, c) => teinter(g, c, T.feuillage);
    const L = { maisons: [], poteaux: [], arbres: [], murs: [] };

    // un mur droit (son emprise x0..x1, z0..z1), de hauteur h, son chaperon de pierre (les murs des jardins arrêtent qui
    // marche ; la caméra, plus haute, passe au-dessus : seules les maisons la tiennent dehors)
    const mur = (x0, z0, x1, z1, h, c, chap = APPUI) => {
      const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      bati.push(B(w, h, d, c, cx, h / 2, cz));
      if (chap) bati.push(B(w + (w > d ? 0.04 : 0.12), 0.1, d + (d > w ? 0.04 : 0.12), chap, cx, h + 0.05, cz));
      contact.jupe(x0, z0, x1, z1, h > 1.5 ? 0.9 : 0.6, h > 1.5 ? 0.42 : 0.32);
      plan.push({ t: 'b', x0, z0, x1, z1 });
      sansHerbe(x0, z0, x1, z1);
      boite(x0, z0, x1, z1);
      L.murs.push([x0, z0, x1, z1, h]);
    };
    // un pilier de portail, carré (pierre de taille ou enduit), son chapeau ; une boule de pierre sur les plus hauts
    const pilier = (x, z, h, c = TUF, boule = false) => {
      bati.push(B(0.46, h, 0.46, c, x, h / 2, z), B(0.58, 0.09, 0.58, APPUI, x, h + 0.045, z));
      if (boule) bati.push(B(0.24, 0.07, 0.24, APPUI, x, h + 0.125, z), S(0.15, APPUI, x, h + 0.3, z, 1, 1, 1, 1));
      else bati.push(C(0, 0.36, 0.18, 4, APPUI, x, h + 0.18, z, 'y', Math.PI / 4));
    };
    // un vantail de portillon (le long de z, en x) : planches (bois) ou barreaux (fer), de z0 à z1, jusqu'à h
    const vantail = (x, z0, z1, h, genre, c) => {
      const l = z1 - z0, zc = (z0 + z1) / 2;
      if (genre === 'bois') {
        bati.push(B(0.05, h - 0.1, l, c, x, 0.05 + (h - 0.1) / 2, zc));
        for (const y of [0.3, h - 0.3]) bati.push(B(0.08, 0.1, l - 0.06, assombrir(c, 0.82), x, y, zc));
        for (let z = z0 + 0.14; z < z1 - 0.08; z += 0.14) bati.push(B(0.06, h - 0.12, 0.012, assombrir(c, 0.88), x, 0.05 + (h - 0.12) / 2, z));
      } else {
        for (const y of [0.12, h - 0.06]) bati.push(B(0.04, 0.05, l, c, x, y, zc));
        for (let z = z0 + 0.06; z < z1; z += 0.12) {
          const g = B(0.022, h - 0.12, 0.022, c, x, 0.1 + (h - 0.12) / 2, z), p = C(0, 0.026, 0.09, 4, c, x, h + 0.02, z, 'y', Math.PI / 4);
          g.userData.detail = p.userData.detail = 0.025; bati.push(g, p);
        }
      }
    };
    // la clôture de devant d'un terrain, le long de la rue (x : son axe ; de z0 à z1), son portillon ou son portail
    // (g : { z, l, genre }) ; une seule boîte sur toute sa longueur (le portillon est fermé)
    const devant = (x, z0, z1, style, g) => {
      const a = g.z - g.l / 2 - 0.23, b = g.z + g.l / 2 + 0.23, morceaux = [[z0, a], [b, z1]].filter(([u, v]) => v - u > 0.05), e = style.ep || 0.4;
      for (const [u, v] of morceaux) {
        const zc = (u + v) / 2, l = v - u;
        if (style.genre === 'haie') { // (taillée au carré, le dessus moutonne un peu)
          // (son coeur de branches, caché sous les feuilles, juste à la taille de sa boîte : le feuillage, une poubelle qui
          // tombe le traverse (mobilier.js : ou) ; ses branches l'arrêtent, appuyée contre la haie)
          bati.push(feuillage(B(e + 0.06, style.h - 0.12, l - 0.004, LAURIER, x, (style.h - 0.12) / 2, zc), LAURIER), B(e, style.h - 0.4, l - 0.06, '#3d3a2a', x, (style.h - 0.4) / 2, zc)); // (2 mm en deçà de ses bouts : à fleur du mur de moellons qui la borde, elle scintillait)
          const n = Math.max(2, Math.round(l / 0.62));
          const rz = (l / n) * 0.72;
          for (let k = 0; k < n; k++) { const c = k % 3 ? LAURIER2 : LAURIER, z = Math.min(Math.max(u + (k + 0.5) * l / n, u + rz), v - rz); bati.push(feuillage(S(e * 0.6, c, x + (k % 2 ? 0.04 : -0.04), style.h - 0.14, z, 1, 0.42, rz / (e * 0.6), 1), c)); }
        }
        else {
          bati.push(B(e, style.h, l, style.c, x, style.h / 2, zc), B(e + 0.12, 0.08, l + 0.02, APPUI, x, style.h + 0.04, zc));
          if (style.grille) { // (la grille sur le mur bahut : deux lisses, des barreaux à pointe de lance)
            const y0 = style.h + 0.08, y1 = style.grille;
            for (const y of [y0 + 0.1, y1 - 0.08]) bati.push(B(0.03, 0.04, l - 0.01, FER, x, y, zc)); // (leurs bouts 5 mm dans les piliers : à fleur, ils scintillaient)
            for (let z = u + 0.08; z < v - 0.04; z += 0.13) { const q = B(0.022, y1 - y0, 0.022, FER, x, (y0 + y1) / 2, z), p = C(0, 0.026, 0.09, 4, FER, x, y1 + 0.04, z, 'y', Math.PI / 4); q.userData.detail = p.userData.detail = 0.025; bati.push(q, p); }
            // (des piliers de tuffeau de place en place, aux deux bouts)
            const n = Math.max(1, Math.round(l / 3.2));
            for (let k = 0; k <= n; k++) { const z = u + k * l / n; if ((k === 0 && u !== z0) || (k === n && v !== z1)) continue; pilier(x, Math.min(Math.max(z, z0 + 0.23), z1 - 0.23), y1 + 0.2, TUF); }
          }
          if (style.palis) { // (la palissade de lattes sur le muret)
            const y0 = style.h + 0.08, y1 = style.palis;
            bati.push(B(0.04, 0.07, l, assombrir(PALIS, 0.85), x + 0.03, y1 - 0.18, zc));
            for (let z = u + 0.07; z < v - 0.04; z += 0.13) bati.push(B(0.025, y1 - y0, 0.09, PALIS, x - 0.02, (y0 + y1) / 2, z));
          }
        }
      }
      // le portillon (ou le portail) : ses deux piliers (ou deux poteaux dans la haie), son vantail fermé
      const hp = style.pilier || 1.3;
      if (style.genre === 'haie') { for (const z of [a + 0.17, b - 0.17]) bati.push(B(0.12, 1.25, 0.12, '#efe7d6', x, 0.625, z)); vantail(x, a + 0.24, b - 0.24, 1.1, 'bois', '#efe7d6'); }
      else {
        for (const z of [a, b]) pilier(x, z, hp, style.cp || TUF, hp > 1.8);
        if (g.l > 2) { const m = g.z; vantail(x, a + 0.24, m - 0.02, 1.6, g.genre, g.c); vantail(x, m + 0.02, b - 0.24, 1.6, g.genre, g.c); }
        else vantail(x, a + 0.24, b - 0.24, g.genre === 'fer' ? 1.15 : 1.05, g.genre, g.c);
      }
      contact.jupe(x - e / 2, z0, x + e / 2, z1, 0.6, 0.32);
      plan.push({ t: 'b', x0: x - e / 2, z0, x1: x + e / 2, z1 });
      sansHerbe(x - e / 2, z0, x + e / 2, z1);
      boite(x - Math.max(e, 0.46) / 2, z0, x + Math.max(e, 0.46) / 2, z1);
      L.murs.push([x - e / 2, z0, x + e / 2, z1, style.h]);
    };
    // une allée (pierre ou gravier) de x0 à x1, large de l, en z ; un sol où l'on pose le pied (dallesDe)
    const allee = (x0, x1, z, l, c) => { const g = B(Math.abs(x1 - x0), 0.04, l, c, (x0 + x1) / 2, 0.02, z); dallesDe([g]); bati.push(g); sansHerbe(x0, z - l / 2, x1, z + l / 2, 0.1); };
    // un arbre du jardin (nu en décembre : arbres.js), son tronc qui arrête ; sur la mini-carte
    const arbre = (espece, x, z, h, r) => {
      planter(espece, x, 0, z, h, { R: r });
      boite(x - 0.3, z - 0.3, x + 0.3, z + 0.3);
      plan.push({ t: 'a', x, z, r: r * 0.8 }); L.arbres.push([x, z, r]);
    };
    // du bois de chauffage rangé contre un mur, sous une planche d'ardoise : le long de z (surZ) ou de x ; f, le côté où
    // l'on voit les bouts des bûches (+1 ou -1, à l'opposé du mur)
    const bucher = (x, z, l, surZ, f) => {
      const w = surZ ? 0.6 : l, d = surZ ? l : 0.6;
      bati.push(B(w, 1.0, d, '#7a5a3c', x, 0.5, z), B(w + 0.2, 0.05, d + 0.2, ARD2, x, 1.08, z));
      for (let k = 0; k < Math.floor(l / 0.32); k++) for (const y of [0.2, 0.5, 0.8]) { const u = -l / 2 + 0.18 + k * 0.32 + (y === 0.5 ? 0.12 : 0); if (u < l / 2 - 0.12) bati.push(C(0.075, 0.075, 0.03, 6, '#b08a5e', surZ ? x + f * 0.3 : x + u, y, surZ ? z + u : z + f * 0.3, surZ ? 'x' : 'z')); }
      boite(x - w / 2, z - d / 2, x + w / 2, z + d / 2);
    };

    // les six maisons : centre (x, z), w le long de la rue, d, h, rot (π/2 à l'ouest, façade vers l'est ; -π/2 à l'est),
    // nf travées, porte (sa travée), le terrain (de z0 à z1, le long de la rue), la clôture de devant, la boîte aux lettres
    const MAISONS = [
      { id: 'longere-ouest', x: 152.9, z: -4.4, w: 12, d: 7, h: 4.9, rot: PI2, nf: 4, porte: 1, volets: '#7a8f6a', porteC: '#5b3a2a', t: [-11, 1.8],
        clos: { genre: 'muret', h: 0.95, c: MOELLONS[0] }, portillon: { l: 1.1, genre: 'bois', c: '#7a8f6a' } },
      { id: 'maitre', x: 152.0, z: -16.4, w: 9.4, d: 8, h: 7.0, rot: PI2, nf: 3, porte: 1, volets: '#9aa3ad', porteC: '#2f4a6b', mur: TUF, t: [-22.4, -11],
        clos: { genre: 'muret', h: 0.6, c: TUF, grille: 1.55, pilier: 2.05 }, portillon: { l: 2.8, genre: 'fer', c: FER } },
      { id: 'enduite-ouest', x: 152.8, z: -28.2, w: 8.4, d: 7.2, h: 6.2, rot: PI2, nf: 2, porte: 0, volets: '#6b7f99', porteC: '#7a2a24', t: [-32.8, -22.4],
        clos: { genre: 'haie', h: 1.3, ep: 0.7 }, portillon: { l: 1.0, genre: 'bois', c: '#efe7d6' } },
      { id: 'angle', x: 177.4, z: -2.6, w: 8.4, d: 7.6, h: 6.4, rot: -PI2, nf: 2, porte: 0, volets: '#5f8a87', porteC: '#4a3324', t: [-9.5, 1.8],
        clos: { genre: 'muret', h: 1.05, c: ENDUITS[3], cp: ENDUITS[3] }, portillon: { l: 1.1, genre: 'fer', c: '#2f5d50' } },
      { id: 'longere-est', x: 176.3, z: -16.8, w: 13, d: 7, h: 4.7, rot: -PI2, nf: 4, porte: 2, volets: '#8e6f5a', porteC: '#5b3a2a', t: [-24.5, -9.5],
        clos: { genre: 'muret', h: 0.5, c: TUF, palis: 1.25 }, portillon: { l: 1.1, genre: 'bois', c: PALIS } },
      { id: 'haute', x: 177.9, z: -30.6, w: 8.2, d: 7.8, h: 7.4, rot: -PI2, nf: 2, porte: 1, volets: '#5d7d8f', porteC: '#2f5d50', t: [-38.2, -24.5],
        clos: { genre: 'muret', h: 1.0, c: MOELLONS[2] }, portillon: { l: 1.1, genre: 'fer', c: FER } },
    ];
    const COUL_BOITES = ['#2f5d50', '#8e2a3b', '#2f4a6b', '#3b3f46', '#6b4a30', '#c9c2b0'];
    for (const m of MAISONS) {
      const ouest = m.rot > 0, s = ouest ? 1 : -1, xf = m.x + s * m.d / 2, colX = i => -m.w / 2 + (i + 0.5) * m.w / m.nf;
      const zd = m.z - s * colX(m.porte), xm = ouest ? XO : XE; // (la porte : la travée « porte », le long de la façade)
      maison({ x: m.x, z: m.z, w: m.w, d: m.d, h: m.h, rot: m.rot, nf: m.nf, porte: m.porte, volets: m.volets, porteC: m.porteC, ...(m.mur ? { mur: m.mur } : {}), tard: true });
      const x0 = m.x - m.d / 2, x1 = m.x + m.d / 2, z0 = m.z - m.w / 2, z1 = m.z + m.w / 2;
      sansHerbe(x0, z0, x1, z1, 0.4);
      // la clôture de devant, son portillon en face de la porte ; l'allée jusqu'au seuil ; sur l'accotement, un pas de pierre
      devant(xm, m.t[0], m.t[1], m.clos, { z: zd, ...m.portillon });
      const ep = (m.clos.ep || 0.4) / 2, lA = m.portillon.l > 2 ? 2.4 : 1.1;
      allee(xm - s * ep, xf + s * 0.42, zd, lA, m.portillon.l > 2 ? '#cfc1a0' : ouest ? '#cbbf9f' : '#c9bb9b');
      allee(xm + s * ep, ouest ? xa : xb, zd, m.portillon.l > 2 ? 2.8 : 1.1, m.portillon.l > 2 ? '#cfc1a0' : '#bdb19b');
      // la boîte aux lettres sur son poteau de bois, sa porte vers la rue ; la poubelle à côté (renversables : mobilier.js)
      const xB = ouest ? 161.25 : 168.75, xP = ouest ? 161.35 : 168.65, dB = m.portillon.l > 2 ? 2.1 : 1.3;
      const cb = COUL_BOITES[Math.floor(rnd() * COUL_BOITES.length)];
      const ib = boiteAuxLettres(xB, zd + dB, m.rot, cb), ip = poubelleRue(xP, zd + dB + 1.1, m.rot, rnd() < 0.5);
      L.maisons.push({ id: m.id, x: m.x, z: m.z, w: m.w, d: m.d, h: m.h, rot: m.rot, x0, z0, x1, z1, facade: xf, porte: { x: xf + s * 0.6, z: zd }, terrain: m.t, boite: ib, poubelle: ip });
      m.zd = zd; m.xf = xf;
    }
    // la boîte aux lettres (comme celles de la route du château) : v, de la maison vers la rue
    function boiteAuxLettres(bx, bz, rot, cb) {
      const vx = Math.sin(rot), vz = Math.cos(rot), it = neuf(renversable('boite', bx, bz));
      bati.push(...it.geos(B(0.08, 1.05, 0.08, '#4a3324', bx, 0.52, bz), B(0.42, 0.3, 0.27, cb, bx - vx * 0.015, 1.15, bz - vz * 0.015, rot)),
        ...it.abattant(bx + vx * 0.15, 1.0, bz + vz * 0.15, vz, -vx, 1.75, B(0.42, 0.3, 0.03, cb, bx + vx * 0.135, 1.15, bz + vz * 0.135, rot), B(0.3, 0.025, 0.015, '#d9cdb2', bx + vx * 0.155, 1.2, bz + vz * 0.155, rot)));
      boite(bx - 0.2, bz - 0.2, bx + 0.2, bz + 0.2, false, it);
      return it;
    }
    // la poubelle à roulettes (comme celles du bourg), tournée vers la rue : ses roues et la charnière du couvercle côté
    // maison ; jaune : le bac de tri, au couvercle jaune
    function poubelleRue(x, z, rot, jaune) {
      const vx = Math.sin(rot), vz = Math.cos(rot), P = (lx, lz) => [x + lx * vz + lz * vx, z + lz * vz - lx * vx], it = neuf(renversable('poubelle', x, z));
      const cuve = '#3d5a4a', cou = jaune ? '#d6a92a' : '#2f4a3c', [hx, hz] = P(0, -0.36), [ax, az] = P(-0.28, -0.27), [bx, bz] = P(0.28, -0.27), [cx, cz] = P(0, -0.37);
      bati.push(...it.geos(B(0.58, 0.95, 0.68, cuve, x, 0.48, z, rot), B(0.48, 0.04, 0.04, cou, hx, 0.9, hz, rot), C(0.09, 0.09, 0.05, 8, '#1d1d1d', ax, 0.09, az, 'x', rot), C(0.09, 0.09, 0.05, 8, '#1d1d1d', bx, 0.09, bz, 'x', rot)),
        ...it.abattant(cx, 0.95, cz, -vz, vx, 1.9, B(0.62, 0.06, 0.74, cou, x, 0.98, z, rot)));
      const ex = Math.abs(vx) > 0.5 ? 0.7 : 0.6, ez = Math.abs(vx) > 0.5 ? 0.6 : 0.7;
      boite(x - ex / 2, z - ez / 2, x + ex / 2, z + ez / 2, false, it);
      const a0 = contact.a.length; contact.tache(x, z, ex, ez * 0.93, 0.3, 0.1); it.tache(a0, contact.a.length);
      return it;
    }

    // les murs des jardins : entre deux terrains (bas devant les maisons, hauts derrière), au bout, au fond (à l'ouest, le
    // long du mur de l'école, qu'il prolonge jusqu'à la départementale ; à l'est, au bord de la zone d'activités)
    const MOEL = MOELLONS[Math.floor(hache(X, 3) * 3)], HM = 1.9, HB = 1.0;
    const [w1, w2, w3, e1, e2, e3] = MAISONS;
    mur(142.5, 1.4, w1.x - w1.d / 2, 1.8, HM, MOEL); mur(w1.xf, 1.4, XO - 0.2, 1.8, HB, MOEL);
    mur(143.3, -8.65, 143.7, 1.4, 2.0, MOEL);
    for (const [z, xs] of [[-11, (w1.xf + w2.xf) / 2], [-22.4, (w2.xf + w3.xf) / 2], [-32.6, w3.xf]]) { mur(143.7, z - 0.2, xs, z + 0.2, HM, MOEL); mur(xs, z - 0.2, XO - 0.2, z + 0.2, HB, MOEL); }
    mur(XE + 0.2, 1.4, e1.xf, 1.8, HB, MOEL); mur(e1.x + e1.d / 2, 1.4, 185.4, 1.8, HM, MOEL);
    mur(185.0, -38.4, 185.4, 1.4, HM, MOEL);
    for (const [z, xs] of [[-9.5, (e1.xf + e2.xf) / 2], [-24.5, (e2.xf + e3.xf) / 2], [-38.2, e3.xf]]) { mur(XE + 0.2, z - 0.2, xs, z + 0.2, HB, MOEL); mur(xs, z - 0.2, 185.0, z + 0.2, HM, MOEL); }

    // les jardins : le puits de la longère, les buis taillés de la maison de maître, le potager de la maison enduite, le
    // banc de pierre de la maison d'angle, le tilleul de la maison du bout ; derrière, les fruitiers, l'érable, le bois
    {
      const x = 158.4, z = -8.0; // le puits (le jardin de devant de la longère)
      bati.push(C(0.85, 0.85, 0.85, 12, TUF, x, 0.425, z), C(0.92, 0.92, 0.08, 12, APPUI, x, 0.86, z), C(0.68, 0.68, 0.04, 12, '#2f3c4f', x, 0.89, z));
      for (const dz of [-0.72, 0.72]) bati.push(B(0.1, 1.55, 0.1, BOIS_P, x, 0.9 + 0.775, z + dz));
      bati.push(B(0.1, 0.1, 1.7, BOIS_P, x, 2.5, z), C(0.07, 0.07, 1.2, 6, '#8a7a62', x, 2.2, z, 'z'), ...toit(1.4, 2.0, 0.45, ARD, x, 2.55, z, true, { mur: BOIS_P }));
      boite(x - 0.9, z - 0.9, x + 0.9, z + 0.9);
    }
    for (const dz of [-1.9, 1.9]) { const x = w2.xf + 0.75, z = w2.zd + dz; bati.push(feuillage(S(0.42, BUIS, x, 0.42, z, 1, 0.95, 1, 1), BUIS), B(0.5, 0.06, 0.5, '#8d7c66', x, 0.03, z)); boite(x - 0.4, z - 0.4, x + 0.4, z + 0.4); }
    for (const x of [145.6, 147.6]) { // le potager : deux carrés de planches, des choux et des poireaux
      const z = -25.2;
      bati.push(B(1.2, 0.3, 2.8, BOIS_P, x, 0.15, z), B(1.08, 0.03, 2.68, '#4e3b2a', x, 0.3, z));
      for (let k = 0; k < 7; k++) bati.push(x < 146 ? S(0.17, '#5d7a3a', x + (k % 2 ? 0.25 : -0.25), 0.42, z - 1.15 + k * 0.38, 1, 0.8, 1) : B(0.05, 0.36, 0.05, '#7f9a3e', x + (k % 2 ? 0.25 : -0.25), 0.5, z - 1.15 + k * 0.38));
      boite(x - 0.6, z - 1.4, x + 0.6, z + 1.4);
    }
    { const x = 171.5, z = 0.95; bati.push(B(1.7, 0.42, 0.44, PIERRE, x, 0.21, z), B(1.8, 0.06, 0.5, APPUI, x, 0.45, z)); boite(x - 0.9, z - 0.25, x + 0.9, z + 0.25); }
    bucher(146.0, 0.85, 2.6, false, -1); bucher(184.45, -17.0, 3.0, true, -1); bucher(144.4, -19.0, 2.4, true, 1);
    arbre('fruitier', 146.5, -5.0, 6.2, 2.4); arbre('fruitier', 145.8, -16.0, 5.8, 2.0); arbre('fruitier', 146.2, -30.2, 5.6, 1.9);
    arbre('erable', 184.0, -5.6, 8.0, 2.4); arbre('fruitier', 182.6, -13.2, 5.8, 2.0); arbre('fruitier', 182.4, -20.6, 6.2, 2.2);
    arbre('tilleul', 171.7, -36.3, 8.5, 2.3); arbre('fruitier', 183.4, -31.5, 5.0, 1.5);

    // la ligne électrique : trois poteaux de bois sur l'accotement est, raccordés au poteau de la départementale qui leur
    // fait face ; à chacun sa lanterne au-dessus de la rue ; le branchement de chaque maison (un câble, du poteau le plus
    // proche à sa façade, sous la corniche). Un poteau renversé emporte ses travées et ses branchements (it.fils).
    const F = [], fil = (a, b, fl, n) => { const i0 = F.length / 3; for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 1) / n, y = t => a[1] + (b[1] - a[1]) * t - fl * 4 * t * (1 - t); F.push(a[0] + (b[0] - a[0]) * t0, y(t0), a[2] + (b[2] - a[2]) * t0, a[0] + (b[0] - a[0]) * t1, y(t1), a[2] + (b[2] - a[2]) * t1); } return { i0, n: 2 * n }; };
    const travee = (A, Bp, ax, az, bx, bz, fl) => { const i0 = F.length / 3; for (const dx of [-0.6, 0, 0.6]) fil([ax + dx, 8.2, az], [bx + dx, 8.2, bz], fl, 10); const t = { i0, n: 60, bas: 0 }; if (A) A.fils.push(t); if (Bp) Bp.fils.push(t); return t; };
    const XP = 168.95, ZP = [3.2, -10.0, -23.6];
    const poteaux = ZP.map(z => {
      const x = XP, it = neuf(renversable('poteau', x, z));
      bati.push(...it.geos(C(0.1, 0.14, 8.6, 6, '#6e5a44', x, 4.3, z), B(1.5, 0.1, 0.1, '#5e4a36', x, 8.0, z)));
      for (const dx of [-0.6, 0, 0.6]) bati.push(...it.geos(C(0.035, 0.05, 0.16, 6, '#e8e4dc', x + dx, 8.13, z)));
      bati.push(...it.geos(B(1.3, 0.06, 0.06, '#3b3f46', x - 0.65, 6.36, z), B(0.06, 0.4, 0.06, '#3b3f46', x - 0.12, 6.18, z), B(0.42, 0.08, 0.42, '#2d2d33', x - 1.25, 6.34, z), B(0.32, 0.2, 0.32, '#ffe1a0', x - 1.25, 6.2, z)));
      boite(x - 0.15, z - 0.15, x + 0.15, z + 0.15, false, it);
      return it;
    });
    const dep = MOBILIER.liste.find(it => it.genre === 'poteau' && it.z === 18 && Math.abs(it.x - 174) < 2.5); // (celui de la départementale, en face)
    if (dep) travee(dep, poteaux[0], dep.x, 18, XP, ZP[0], 0.7);
    for (let i = 1; i < poteaux.length; i++) travee(poteaux[i - 1], poteaux[i], XP, ZP[i - 1], XP, ZP[i], 0.55);
    for (const m of MAISONS) {
      const ouest = m.rot > 0, s = ouest ? 1 : -1, k = ZP.reduce((b, z, i) => (Math.abs(z - m.z) < Math.abs(ZP[b] - m.z) ? i : b), 0);
      const yA = m.h - 0.55, za = m.zd + (m.zd > m.z ? -1 : 1) * Math.min(m.w / 2 - 0.6, 1.6), xA = m.xf + s * 0.18; // (sous la corniche, entre la porte et le pignon)
      bati.push(B(0.3, 0.05, 0.05, '#3b3f46', m.xf + s * 0.09, yA, za), C(0.03, 0.04, 0.1, 6, '#e8e4dc', xA, yA + 0.06, za));
      const t = fil([XP - 0.12, 7.5, ZP[k]], [xA, yA + 0.08, za], 0.35, 8);
      poteaux[k].fils.push({ m: null, i0: t.i0, n: t.n, bas: 0 });
    }
    if (F.length) {
      const gf = new THREE.BufferGeometry();
      gf.setAttribute('position', new THREE.Float32BufferAttribute(F, 3));
      const lf = lignesFil(gf, '#2b2622', 0.012); lf.name = 'fils de la rue du Chevet';
      scene.add(lf);
      for (const it of [...poteaux, dep]) if (it) for (const t of it.fils) if (t.m === null || t.m === undefined) t.m = lf;
    }
    L.poteaux = poteaux;

    // sur le trottoir au pied du chœur (CHEVET.parvis), le réverbère, son bras vers la placette ; le banc de pierre
    {
      const x = 164.1, z = -40.75, it = neuf(renversable('reverbere', x, z));
      bati.push(...it.geos(C(0.07, 0.1, 4.6, 6, '#2d2d33', x, 2.3, z), B(1.1, 0.08, 0.12, '#2d2d33', x + 0.5, 4.6, z), B(0.34, 0.22, 0.34, '#ffe1a0', x + 1.0, 4.45, z)));
      boite(x - 0.15, z - 0.15, x + 0.15, z + 0.15, false, it);
      L.reverbere = it;
      const xb2 = 167.0, zb = -40.9;
      bati.push(B(1.7, 0.42, 0.44, PIERRE, xb2, 0.21, zb), B(1.8, 0.06, 0.5, APPUI, xb2, 0.45, zb));
      boite(xb2 - 0.9, zb - 0.25, xb2 + 0.9, zb + 0.25);
    }
    // à l'entrée, le nom de la rue (la plaque bleue des rues) et, dessous, le panneau de voie sans issue, tournés vers la
    // départementale (un seul poteau, renversable : panneau)
    {
      const BLEU = '#1f4e8c', x = 161.2, z = 3.5;
      const plaque = (c, W, H) => {
        c.fillStyle = BLEU; c.fillRect(0, 0, W, H); c.strokeStyle = '#f4f1ea'; c.lineWidth = 5; c.strokeRect(7, 7, W - 14, H - 14);
        c.fillStyle = '#f4f1ea'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = 'bold 19px Arial, sans-serif'; c.fillText('IMPASSE', W / 2, H * 0.33); c.font = 'bold 30px Arial, sans-serif'; c.fillText('DU CHEVET', W / 2, H * 0.66);
      };
      const impasse = (c, W, H) => {
        c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, W, H); c.fillStyle = BLEU; c.fillRect(8, 8, W - 16, H - 16);
        c.fillStyle = '#f4f1ea'; c.fillRect(W * 0.41, H * 0.36, W * 0.18, H * 0.52);
        c.fillRect(W * 0.2, H * 0.16, W * 0.6, H * 0.22); c.fillStyle = '#c8202a'; c.fillRect(W * 0.23, H * 0.19, W * 0.54, H * 0.16);
      };
      const it = panneau(plaque, 0.9, 0.32, x, 2.55, z, 0);
      panneau(impasse, 0.55, 0.55, x, 1.95, z, 0, false);
      neuf(it); L.panneau = it;
    }

    plusTard.push(() => { for (const q of boites) lier(q, col.boite(q[0], q[1], q[2], q[3])).haut = q[4]; });
    // la rue et sa placette : pas d'herbe
    sansHerbe(xa, CHEVET.z0, xb, 6.5); sansHerbe(CHEVET.bouche[0], 4.3, CHEVET.bouche[1], 6.5); sansHerbe(PL.x0, PL.z0, PL.x1, PL.z1); sansHerbe(PV.x0, PV.z0, PV.x1, PV.z1);
    L.rue = { x: X, x0: xa, x1: xb, z0: CHEVET.z0, z1: 6.5, place: { ...PL }, parvis: { ...PV }, bordO: XO + 0.35, bordE: XE - 0.35 }; // (bordO, bordE : le dehors des clôtures de devant)
    rnd = rndMonde;
    // (sa ligne du réseau : de la départementale jusque sur la placette, une impasse ; elle s'arrête à z -32, à plus de 3 m
    // du contrefort de l'église (x 162 à 163,3, z -36,5) : banc eglise, « le réseau passe loin de l'église »)
    return { lieux: L, reseau: [[[X, CHEVET.dz], [X, -32]]] };
  }
  yield 'hameau'; // (le chargement)
  definirInterieur(interieurs); // le chai et l'entrepôt : le soleil coupé, les lampes
  const moulin = hameau();
  const grangeSport = grangeDuMoulin(); // (derrière le moulin, la Vrille sous sa bâche)
  relaisCroisee(); // (le relais routier de la départementale : un restaurateur à découvrir)
  const chevet = rueChevet(); // (les maisons derrière l'église : la rue du Chevet)
  const vieuxBourg = construireVieuxBourg({ bati, contact, plan, col, plusTard, scene, dallesDe, sansHerbe: SANS_HERBE, planter, panneau }); // (le Vieux Bourg, autour de l'église : vieuxbourg.js)
  construireBosses({ bati, panneau, sansHerbe: SANS_HERBE }); // (les ralentisseurs, le tremplin, la butte : bosses.js, relief.js BOSSES)
  construireBornes({ bati, contact, plusTard, col, lier, sansHerbe: SANS_HERBE }); // (les bornes de recharge : bornes.js)
  // Noël au village (noel.js) et l'hiver qui se voit (hiver.js) : leur propre tirage au sort, leurs propres maillages ; la
  // banderole passe par l'atlas des enseignes (avant qu'il soit fermé), leurs boîtes par plusTard
  const noel = construireNoel({ scene, col, contact, plusTard, porteurs, porteur, maisons: MAISONS_NOEL, enseigne, sansHerbe: SANS_HERBE, coop: { x0: 128, x1: 140, z0: -282, y: cooperative.lieux.y }, chateau: CHATEAU });
  const hiver = construireHiver({ scene, col, maisons: MAISONS_NOEL, vieuxBourg: vieuxBourg.lieux.maisons, hameaux: [...hameaux.lieux.maisons, ...faubourgs.lieux.maisons.filter(m => m.feu), ...closBourg.lieux.maisons.filter(m => m.feu), ...nordV.lieux.maisons.filter(m => m.feu), ...midi.lieux.maisons.filter(m => m.feu), ...croix.lieux.maisons.filter(m => m.feu), ...ilot.lieux.maisons.filter(m => m.feu), ...loire.lieux.maisons.filter(m => m.feu), ...nationale.lieux.maisons.filter(m => m.feu)], toits: [{ x0: -76.5, z0: -94, x1: -60, z1: -80 }, { x0: -76.2, z0: -65.2, x1: -63.8, z1: -38.8 }, ...cooperative.lieux.toits], sapin: noel.lieux.sapin, chalets: noel.lieux.chalets });
  const enseignes = atlas.maillage();
  scene.add(enseignes);
  if (atlas.lumineux) scene.add(atlas.lumineux);
  // les vitres des boutiques, transparentes (un seul maillage)
  if (vitresB.length) { const vb = new THREE.Mesh(fusion(vitresB), MAT_VITRINE); vb.renderOrder = 3; vb.name = 'vitrines'; scene.add(vb); }

  /* La nuit, sous chaque réverbère, lanterne et applique du dehors (le bourg, la place, le château, le domaine, la zone
     d'activités ; Solumatic a les siennes), une flaque de lumière chaude au sol : pas de vraie lampe (three.js recompilerait
     tout), un seul maillage additif, la même matière que les flaques de Solumatic (rien de plus à compiler), caché le jour.
     Les lampes sont retrouvées dans le décor avant sa fusion : les petites pièces de la couleur des lampes, à plus de 2,4 m
     du sol, hors des intérieurs. */
  {
    const LAMPE = new THREE.Color('#ffe1a0'), F = [], S0 = SITE.cl;
    // (la lampe d'un réverbère qu'on renverse : sa flaque s'éteint avec lui, mobilier.js ; its : ceux de chaque flaque)
    for (const l of bati.cases.values()) for (const g of l) {
      const a = g.attributes, b = g.boundingBox;
      if (!a.aMat || a.aMat.array[0] !== T.lampe || Math.abs(a.color.array[1] - LAMPE.g) > 0.01 || Math.abs(a.color.array[2] - LAMPE.b) > 0.01) continue;
      if (Math.max(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z) > 0.7) continue;
      const x = (b.min.x + b.max.x) / 2, y = (b.min.y + b.max.y) / 2, z = (b.min.z + b.max.z) / 2, h = y - sol(x, z);
      if (h < 2.4 || h > 7.5) continue;
      if (interieurs.some(q => x > q.min[0] && x < q.max[0] && z > q.min[2] && z < q.max[2])) continue;
      if (x > S0.o && x < S0.e && z > S0.n && z < S0.s) continue;
      const it = g.userData.plage && g.userData.plage.it, deja = F.find(f => Math.abs(f[0] - x) < 1.2 && Math.abs(f[1] - z) < 1.2);
      if (deja) { if (it && !deja[3].includes(it)) deja[3].push(it); continue; }
      F.push([x, z, Math.min(5.5, 1.05 * h), it ? [it] : []]);
    }
    for (const [x, z, r] of cooperative.lieux.flaques) F.push([x, z, r, []]); // (les mâts de la cour de la coopérative)
    for (const [x, z, r, its] of hameaux.lieux.flaques) F.push([x, z, r, its]); // (les lanternes et les lampadaires des hameaux : hameaux.js)
    for (const [x, z, r, its] of faubourgs.lieux.flaques) F.push([x, z, r, its, 0.15]); // (ceux des faubourgs : faubourgs.js)
    for (const [x, z, r, its] of closBourg.lieux.flaques) F.push([x, z, r, its, 0.15]); // (le Clos du Bourg : clos.js)
    for (const [x, z, r, its] of midi.lieux.flaques) F.push([x, z, r, its, 0.15]); // (le Midi : midi.js)
    for (const [x, z, r, its] of croix.lieux.flaques) F.push([x, z, r, its, 0.15]); // (le faubourg de la Croix : croix.js)
    for (const [x, z, r, its] of services.lieux.flaques) F.push([x, z, r, its, 0.15]); // (les services : services.js ; 0,15 : au-dessus de ses trottoirs, hauts de 12 cm, sinon la flaque y était coupée)
    for (const [x, z, r, its] of nordV.lieux.flaques) F.push([x, z, r, its]); // (les Hauts du Bourg, la Garenne : nord.js)
    for (const [x, z, r, its] of ilot.lieux.flaques) F.push([x, z, r, its, 0.15]); // (l'îlot des Vendangeurs : ilot.js)
    for (const [x, z, r] of caves.lieux.flaques) F.push([x, z, r, []]); // (les lanternes des caves : caves.js)
    for (const [x, z, r, its] of loire.lieux.flaques) F.push([x, z, r, its, 0.12]); // (la levée : loire.js)
    if (F.length) {
      const cv = document.createElement('canvas'); cv.width = cv.height = 64;
      const c = cv.getContext('2d'), img = c.createImageData(64, 64);
      for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const u = (x + 0.5) / 32 - 1, v = (y + 0.5) / 32 - 1, d = Math.min(1, u * u + v * v), i = (y * 64 + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = 255 * (1 - d) * (1 - d); img.data[i + 3] = 255; }
      c.putImageData(img, 0, 0);
      // (sans mipmaps ni étalonnage de l'image, comme les guirlandes des portes ouvertes, plus bas : de loin, la plus petite
      // étendrait la tache à tout le carré, et CustomToneMapping bleuit le noir de ses bords, qui dessinerait le carré)
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
      const G = F.map(([x, z, r, , y = 0.1]) => new THREE.PlaneGeometry(2 * r, 2 * r).rotateX(-Math.PI / 2).translate(x, sol(x, z) + y, z));
      flaquesNuit = new THREE.Mesh(fusion(G), new THREE.MeshBasicMaterial({ map: tex, color: '#ffd49a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      flaquesNuit.renderOrder = 4; flaquesNuit.visible = false; flaquesNuit.matrixAutoUpdate = false; flaquesNuit.name = 'flaques des réverbères';
      scene.add(flaquesNuit);
      F.forEach((f, k) => { for (const it of f[3]) it.nuit(flaquesNuit, k * 4, 4); });
    }
  }
  yield 'fusion'; // (le chargement)
  const velosGares = garerVelos();
  bati.ajouter(scene, true, porteurs);
  ramures.construire(scene); // l'enveloppe des brindilles des arbres nus (arbres.js)
  proches.ajouter(scene, false, porteurs); // les marchandises des vitrines : seulement de près (maj)
  const ao = contact.maillage(); PARVIS4.ao = ao; MOBILIER.ao = ao; // (les taches du parvis rangé : fete.js ; d'un réverbère renversé : mobilier.js)
  scene.add(ao);
  scene.add(tapis.maillage()); // les feuilles mortes au pied des arbres nus (arbres.js)

  // herbes hautes, en touffes, partout où l'herbe est libre ; rangées par cases de 48 m
  // pour n'afficher que celles qui sont proches (au loin, elles ne feraient que scintiller)
  yield 'herbes'; // (le chargement)
  const herbes = [];
  {
    const libre = (x, z) => {
      if (Math.abs(x) > 183 || Math.abs(z) > 183) return false;
      if (Math.abs(z - 10) < 4.6) return false;
      for (const [x0, z0, x1, z1] of PARCELLES) if (x > x0 - 0.8 && x < x1 + 0.8 && z > z0 - 0.8 && z < z1 + 0.8) return false;
      const zones = [[91, -84, 99, 10], [-93, -36, -87, 7], [-117, -74, -60, -32], [74, -65, 116, -27], [86, -84, 104, -71], [24, 2, 156, 18.4], [114, -65, 128, -54]];
      for (const [x0, z0, x1, z1] of zones) if (x > x0 && x < x1 && z > z0 && z < z1) return false;
      return !col.dedans(x, z) && !col.dedans(x + 0.8, z) && !col.dedans(x - 0.8, z) && !col.dedans(x, z + 0.8) && !col.dedans(x, z - 0.8);
    };
    const pos = [];
    for (let i = 0; i < 11000 && pos.length < 5000; i++) {
      // en grappes : près d'un point précédent une fois sur deux
      let x, z;
      if (pos.length && rnd() < 0.55) { const p = pos[Math.floor(rnd() * pos.length)]; x = p[0] + (rnd() - 0.5) * 3; z = p[1] + (rnd() - 0.5) * 3; }
      else { x = (rnd() - 0.5) * 366; z = (rnd() - 0.5) * 366; }
      if (libre(x, z)) pos.push([x, z]);
    }
    // une touffe : cinq brins, un triangle chacun (au lieu de cinq cônes)
    const P = [];
    for (let k = 0; k < 5; k++) {
      const a = k / 5 * Math.PI * 2 + 0.4, h = 0.36 + (k % 2) * 0.16, w = 0.045, cx = Math.cos(a) * 0.05, cz = Math.sin(a) * 0.05;
      P.push(cx + Math.sin(a) * w, 0, cz - Math.cos(a) * w, cx - Math.sin(a) * w, 0, cz + Math.cos(a) * w, cx + Math.cos(a) * 0.14, h, cz + Math.sin(a) * 0.14);
    }
    const gT = new THREE.BufferGeometry();
    gT.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); gT.computeVertexNormals();
    const matH = matiere(T.feuillage, null, false, { vent: [0.1, 0.0, 0.52, 2.4], fondu: true });
    matH.side = THREE.DoubleSide;
    const cases = new Map();
    // pas d'herbe sur le chemin des Grands Champs ni sur leur placette (filtrées après coup : le tirage reste le même)
    for (let i = pos.length - 1; i >= 0; i--) { const [x, z] = pos[i]; if ((Math.abs(x + 55) < 3 && z > 11 && z < 126) || (x > -70 && x < -42 && z > 123 && z < 143)) pos.splice(i, 1); }
    for (const [x, z] of pos) { const k = Math.floor(x / 48) + ',' + Math.floor(z / 48); if (!cases.has(k)) cases.set(k, []); cases.get(k).push(x, z); }
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Vector3(), pv = new THREE.Vector3(), c = new THREE.Color(), axe = new THREE.Vector3(0, 1, 0);
    const TEINTES = ['#7f9a3e', '#94a845', '#a9a24a', '#6f8a3a', '#b8a050', '#c2a85a'].map(h => new THREE.Color(h));
    for (const l of cases.values()) {
      const n = l.length / 2, im = new THREE.InstancedMesh(gT, matH, n);
      let sx = 0, sz = 0;
      for (let i = 0; i < n; i++) {
        const x = l[i * 2], z = l[i * 2 + 1], k = 0.7 + rnd() * 0.8;
        sx += x; sz += z;
        q.setFromAxisAngle(axe, rnd() * 6.28);
        // dans l'entrepôt de l'imprimeur, sa cour et son accès (mission 3) : tirée au sort comme avant (la suite du tirage
        // ne bouge pas), mais réduite à rien
        const s = dansEntrepot(x, z, 0.6) || (x > -80 && x < -58 && z > -95 && z < -72) || dansEcole(x, z, 0.4) || SANS_HERBE.some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1) || dansQuartier(x, z, 0.4) || surGarenne(x, z, 0.6) ? 0 : 1; // (ni dans le hangar du domaine, ni devant ; ni dans l'école ; ni sous les terrasses des restaurateurs ; ni sur la route de la Garenne)
        m.compose(pv.set(x, 0, z), q, e.set(k * s, k * (0.8 + rnd() * 0.5) * s, k * s));
        im.setMatrixAt(i, m); im.setColorAt(i, c.copy(pick(TEINTES)));
      }
      im.receiveShadow = true; im.renderOrder = ORDRE.herbe; im.name = 'herbe'; im.computeBoundingSphere();
      scene.add(im);
      herbes.push({ im, n, x: sx / n, z: sz / n });
    }
  }

  // Cailloux en relief sur la cour et le chemin du domaine (le gravier est peint dans le shader : tCailloux) : de petits
  // octaèdres aplatis, en instances rangées par cases de 48 m, comptés et affichés de près comme les herbes. Leur
  // propre tirage au sort : le reste du monde ne bouge pas.
  {
    const r = hasard(97), gC = new THREE.OctahedronGeometry(1, 0), matC = matiere(T.gravier, null, false, { fondu: true });
    const TEINTES = ['#d4c7a8', '#e2d8c0', '#bfb092', '#ece4d0', '#a99c84', '#d8c49c'].map(h => new THREE.Color(h));
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), pv = new THREE.Vector3(), c = new THREE.Color();
    const cases = new Map();
    const semer = (x0, z0, x1, z1, n) => {
      for (let i = 0; i < n; i++) {
        const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0);
        if (col.dedans(x, z)) continue;
        const k = Math.floor(x / 48) + ',' + Math.floor(z / 48);
        if (!cases.has(k)) cases.set(k, []);
        cases.get(k).push(x, z);
      }
    };
    semer(-115, -72, -62, -34, 1700); // la cour
    semer(-91.8, -34, -88.2, 6.5, 110); // le chemin du domaine
    for (const l of cases.values()) {
      const n = l.length / 2, im = new THREE.InstancedMesh(gC, matC, n);
      let sx = 0, sz = 0;
      for (let i = 0; i < n; i++) {
        const x = l[i * 2], z = l[i * 2 + 1], t = (0.02 + 0.045 * r() * r()) * (dansMaison(x, z, 0.1) ? 0 : 1); // (la maison agrandie : rien sous son plancher)
        sx += x; sz += z;
        q.setFromEuler(e.set((r() - 0.5) * 0.5, r() * 6.28, (r() - 0.5) * 0.5));
        m.compose(pv.set(x, 0.028, z), q, s.set(t * (0.8 + 0.6 * r()), t * (0.45 + 0.3 * r()), t * (0.8 + 0.6 * r())));
        im.setMatrixAt(i, m); im.setColorAt(i, c.copy(TEINTES[Math.floor(r() * TEINTES.length)]));
      }
      im.receiveShadow = true; im.renderOrder = ORDRE.sol; im.name = 'cailloux'; im.computeBoundingSphere();
      scene.add(im);
      herbes.push({ im, n, x: sx / n, z: sz / n });
    }
  }

  yield 'carte'; // (le chargement : main.js rend la main au navigateur, la barre avance)
  /* ------------------------------------------------------------ mini-carte */
  const carte = document.createElement('canvas');
  carte.width = carte.height = (CARTE0 + CARTE1) * ECH;
  {
    const c = carte.getContext('2d');
    const X = x => (x + CARTE0) * ECH, Z = z => (z + CARTE0) * ECH;
    // le fond : l'herbe, les surfaces, les rangs, les arbres, les bâtiments
    const fond = () => {
      c.fillStyle = '#86a04e'; c.fillRect(0, 0, carte.width, carte.height);
      for (const e of plan) {
        if (e.t === 'r') { c.fillStyle = e.c; c.fillRect(X(e.x0), Z(e.z0), (e.x1 - e.x0) * ECH, (e.z1 - e.z0) * ECH); }
        else if (e.t === 'rangs') {
          c.strokeStyle = e.c; c.lineWidth = 1.2; c.beginPath();
          for (let k = 0; k < e.q.n; k++) { const x = X(e.q.xr + k * e.q.ecart); c.moveTo(x, Z(e.q.zr0)); c.lineTo(x, Z(e.q.zr1)); }
          c.stroke();
        }
      }
      for (const e of plan) if (e.t === 'e') { c.fillStyle = e.c; c.beginPath(); e.pts.forEach(([x, z], i) => (i ? c.lineTo(X(x), Z(z)) : c.moveTo(X(x), Z(z)))); c.closePath(); c.fill(); } // (l'eau et ses bancs de sable : loire.js)
      c.fillStyle = 'rgba(70,95,45,.9)';
      for (const e of plan) if (e.t === 'a') { c.beginPath(); c.arc(X(e.x), Z(e.z), Math.max(2, e.r * ECH * 0.8), 0, 7); c.fill(); }
      for (const e of plan) if (e.t === 'b') {
        c.fillStyle = '#efe4cb'; c.fillRect(X(e.x0), Z(e.z0), (e.x1 - e.x0) * ECH, (e.z1 - e.z0) * ECH);
        c.strokeStyle = '#7d6e58'; c.lineWidth = 1.5; c.strokeRect(X(e.x0), Z(e.z0), (e.x1 - e.x0) * ECH, (e.z1 - e.z0) * ECH);
      }
    };
    fond();
    c.fillStyle = 'rgba(40,60,30,.55)';
    const L = 186;
    c.fillRect(0, 0, carte.width, X(-L)); c.fillRect(0, X(L), carte.width, carte.height);
    c.fillRect(0, X(-L), X(-L), X(L) - X(-L)); c.fillRect(X(L), X(-L), carte.width, X(L) - X(-L));
    // hors de la zone de jeu, ce qu'on peut atteindre reste clair : la route du château, la route du tour, le château, les
    // maisons du village
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const e of plan) if (e.t === 'l') { c.strokeStyle = e.c; c.lineWidth = e.w * ECH; c.setLineDash(e.tirets ? e.tirets.map(k => k * ECH) : []); c.beginPath(); e.pts.forEach(([x, z], i) => (i ? c.lineTo(X(x), Z(z)) : c.moveTo(X(x), Z(z)))); c.stroke(); } c.setLineDash([]); // (tirets : le tunnel)
    for (const e of plan) if (e.t === 'o') { c.strokeStyle = e.c; c.lineWidth = e.w * ECH; c.beginPath(); c.arc(X(e.x), Z(e.z), e.r * ECH, 0, 7); c.stroke(); }
    for (const e of plan) if (e.t === 'p' || (e.t === 'b' && (e.x1 < -L || e.z1 < -L))) {
      const P = e.t === 'p' ? e.pts : [[e.x0, e.z0], [e.x1, e.z0], [e.x1, e.z1], [e.x0, e.z1]];
      c.fillStyle = '#efe4cb'; c.strokeStyle = '#7d6e58'; c.lineWidth = 1.5;
      c.beginPath(); P.forEach(([x, z], i) => (i ? c.lineTo(X(x), Z(z)) : c.moveTo(X(x), Z(z)))); c.closePath(); c.fill(); c.stroke();
    }
    // la zone d'activités, hors de la zone de jeu, reste claire
    c.save(); c.beginPath(); c.rect(X(ZA.x0), Z(ZA.z0), (ZA.x1 - ZA.x0) * ECH, (ZA.z1 - ZA.z0) * ECH); c.rect(X(COTEAUX.x0), Z(COTEAUX.z0), (COTEAUX.x1 - COTEAUX.x0) * ECH, (COTEAUX.z1 - COTEAUX.z0) * ECH);
    // (27/12/2026 : la départementale jusqu'au bord est de la carte, le centre de secours et le bout de la rocade, hors du carré de jeu eux aussi)
    for (const [x0, z0, x1, z1] of [[L, 4.5, CARTE1, 15.5], [-CARTE0, 0, -L, 24], [352, -50, CARTE1, 60], [-CARTE0, -40, -262, 90], /* (la nationale) */ [L, 56, 212, 96], [-215, 150, 212, CARTE1]]) c.rect(X(x0), Z(z0), (x1 - x0) * ECH, (z1 - z0) * ECH);
    c.clip(); fond(); // (et les Coteaux : Solumatic, 27/12/2026)
    // (la route qui fait le tour de Solumatic, sa clôture)
    for (const e of plan) if (e.t === 'l') { c.strokeStyle = e.c; c.lineWidth = e.w * ECH; c.setLineDash(e.tirets ? e.tirets.map(k => k * ECH) : []); c.beginPath(); e.pts.forEach(([x, z], i) => (i ? c.lineTo(X(x), Z(z)) : c.moveTo(X(x), Z(z)))); c.stroke(); } c.setLineDash([]); // (tirets : le tunnel)
    c.restore();
    // la coopérative et les vignes de ses adhérents, hors de la zone de jeu, restent claires (cooperative.js)
    c.save(); c.beginPath();
    for (const [x0, z0, x1, z1] of [[COOP.x0 - 3, COOP.z0 - 3, COOP.x1 + 3, COOP.z1 + 3], ...VIGNES_C]) c.rect(X(x0), Z(z0), (x1 - x0) * ECH, (z1 - z0) * ECH);
    c.clip(); fond();
    for (const e of plan) if (e.t === 'l') { c.strokeStyle = e.c; c.lineWidth = e.w * ECH; c.setLineDash(e.tirets ? e.tirets.map(k => k * ECH) : []); c.beginPath(); e.pts.forEach(([x, z], i) => (i ? c.lineTo(X(x), Z(z)) : c.moveTo(X(x), Z(z)))); c.stroke(); } c.setLineDash([]); // (tirets : le tunnel)
    c.restore();
  }

  const lieux = {
    rouesPosees: ROUES_POSEES, enginTonnellerie: ENGIN_TON, // le chariot élévateur de la tonnellerie (engins-pretes.js)
    depart: { x: -99, z: -55, h: 0 },
    // le tracteur rangé dans le hangar, derrière le chai (sa travée, le nez vers la sortie) ; le van dans la cour : on
    // choisit l'un ou l'autre pour la tournée. Le flanc du van à 3,8 m du mur sud de la cour (09/12/2026 : le fourgon de
    // 4,8 m, engins.js van, garé à 2,8 m comme la fourgonnette d'avant, accrochait le pilier du portail en tournant vers
    // la route : son avant balaie plus large ; bancs habillage et portes, le van qui part de sa place)
    tracteur: { x: -73.75, z: -87.5, h: 0 },
    van: { x: -108, z: -38.5, h: Math.PI / 2 },
    chai: { x: -82, z: -52 },
    // dans le chai : où le véhicule s'arrête pour charger, la sortie en marche arrière, la caméra de la halle
    chaiDedans: { x: -70.2, z: -52, h: Math.PI / 2 }, chaiSalle: { camera: { x: -70.6, y: 4.6, z: -40.6 }, centre: { x: -70.8, y: 1.0, z: -50.5 } },
    // les clients (les trois commandes, l'épicerie, l'auberge) : où ils attendent, où le véhicule s'arrête
    figurants: { cave: { x: 74.2, z: -43.6, h: Math.PI / 2 }, bar: { x: 84.5, z: -61.3, h: 0 }, treille: { x: 112.6, z: 3.1, h: 0 }, epicerie: { x: 83.6, z: 3.1, h: 0 }, auberge: { x: -49, z: 135.6, h: -Math.PI / 2 } },
    arrets: { cave: { x: 77.8, z: -46 }, bar: { x: 81.5, z: -57.2 }, treille: { x: 110.5, z: 9.4 }, epicerie: { x: 83, z: 9.4 }, auberge: { x: -53.2, z: 134.5 } },
    // le bureau du chai (au bout sud du chai) : devant la porte, dehors et dedans ; la chaise du portable ; la caméra de
    // la pièce. pc : là où l'on va au retour de tournée (devant la porte)
    pc: { x: -77.3, z: -60.6 },
    bureau: {
      dehors: { x: -76.75, z: -60.6 }, seuil: { x: -75.9, z: -60.6 }, dedans: { x: -74.9, z: -60.75 },
      zone: { x0: -75.7, z0: -64.7, x1: -71.2, z1: -59.6 },
      chaise: { x: -72.66, z: -62.6, h: Math.PI / 2 }, devant: { x: -73.2, z: -61.9 }, depot: { x: -71.5, y: 0.79, z: -63.3 },
      portable: { x: -71.72, y: 0.9, z: -62.6 }, camera: { x: -75.25, y: 2.4, z: -64.25 }, centre: { x: -73.3, y: 1.0, z: -61.8 },
      prise: { x: -73.55, y: 1.55, z: -62.05 }, // la caméra derrière l'épaule, au portable
    },
    // la palette des commandes du jour (dessus à 0,14 m)
    palette: { x: -71.4, z: -48.1, y: 0.14 },
    banc: { x: 86, z: -58.35, h: 0 },
    terrasse: terrasse.map(([x, z]) => ({ x: x - 0.75, z, h: Math.PI / 2 })),
    place: { x0: 79, z0: -60, x1: 111, z1: -33 },
    fontaine: { x: 95, y: 2.62, z: -46 },
    // le réseau des routes et chemins (reseau.js : l'itinéraire le plus court d'un point à un autre). La conduite assistée
    // (pilote.js) le suit sur la file de droite : dans le bourg, il évite la fontaine, le monument, les bancs.
    reseau: [
      [[-90, 10], [-90, -1], [-90, -38], [-90, -44], [-87.5, -51.9], [-82.8, -58.4]], // l'allée du domaine, jusqu'à la sortie du chai
      // l'entrée de l'allée en venant du bourg (ou la sortie vers lui) : un virage arrondi, pas un angle droit (un tracteur
      // et sa remorque y passent sans couper le coin)
      [[-80, 10], [-86.5, 6.2], [-90, -1]],
      [[-90, -38], [-84, -45], [-82.8, -54], [-81.4, -59.4]],              // la cour, jusqu'au bureau du chai
      [[-90, -38], [-87, -45], [-86.5, -50.6], [-82.5, -52]],              // la cour, jusqu'à la grande porte du chai
      // derrière le portail, vers l'ouest : la place du van, le long du buffet des portes ouvertes (mission 4)
      [[-90, -38], [-104, -38]],
      [[-90, 10], [-80, 10], [-55, 10], [44.35, 10], [50.35, 10], [95, 10], [110.5, 9.4]], // (x = 44,35 et 50,35 : la rue des Vendangeurs y part en biais, d'un côté ou de l'autre, services.js)           // la départementale (l'épicerie, La Treille)
      [[110.5, 9.4], [CHEVET.x, CHEVET.dz], [176, 10], [177, 10], [180, 10], [183, 10], [189, 10], [198, 10], [205, 10], [212, 10], [176 + DX_EN, 10]], // vers l'est : la rue du Chevet, le laboratoire, la rocade est (P5, x = 180, en biais), l'entrée de la station (services.js), la zone d'activités
      // la rue de la zone d'activités, jusqu'à la grille du jardin du Presbytère : on y entre en biais, d'un côté ou de l'autre
      [[205, 10], [208.5, 4.5], [208.5, -42]], [[212, 10], [208.5, 4.5]],
      // l'allée des Coteaux (27/12/2026) : du carrefour de la route de la Garenne (tunnel.js : ses nœuds, de chaque côté sur la
      // départementale et au bout de la route), en biais, puis son virage, la grille, jusqu'à la route qui fait le tour de
      // Solumatic ; le tour (son nœud au débouché de l'allée, à l'est)
      [[GARENNE.carrefour.x - 6, 10], [SITE.ax, 17.5]], [[GARENNE.carrefour.x + 6, 10], [SITE.ax, 17.5]], [[GARENNE.S.x, 4.5], [SITE.ax, 17.5]],
      [[SITE.ax, 17.5], ...SITE.voie.slice(1)],
      // (à sens unique, dans le sens des aiguilles d'une montre : la grille passée, on tourne à gauche, on passe devant
      // l'entrée, puis le parking, et l'on ressort en finissant le tour ; à double sens, la conduite assistée repartait par
      // un demi-tour en trois temps devant l'entrée, entre le lampadaire et les bornes)
      { sens: true, points: tourSolu(0, 3).flatMap((p, i, P) => i && Math.abs(p[0] - P[i - 1][0]) < 0.01 && p[0] > SITE.e - 0.01 && P[i - 1][1] > SITE.porte.z && p[1] < SITE.porte.z ? [[SITE.e, SITE.porte.z], p] : [p]).reverse() },
      // l'accès de l'entrepôt (lieux.entrepot.arret) : en biais depuis la départementale, sans angle droit (la conduite
      // assistée ne passe au tronçon suivant qu'une fois le bout du précédent dépassé : dans un angle droit coupé court,
      // elle croirait le point visé derrière elle et ferait demi-tour), puis tout droit vers le sud, au milieu de la cour :
      // un tracteur et sa remorque y entrent alignés, la remorque se pose le long de la grande porte (lieux.entrepot.depot)
      [[176 + DX_EN, 10], [179 + DX_EN, 14.8], [179 + DX_EN, 21], [179 + DX_EN, 38.9]],
      [[95, 10], [95, -30]],                                               // la rue de la place, en montant
      // la boucle du bourg, à sens unique : la place, la Cave du Pressoir, le Bar Le Cep, et l'on redescend
      // (le point de x = 95, au nord de la place, sur la ligne d'avant : l'antenne de la mairie y part)
      { sens: true, points: [[95, -30], [86, -40], [78, -46], [81.5, -56], [88, -53.5], [95, -53.22], [100.5, -53], [101, -40], [96, -27], [95, 8], [95, 10]] },
      // les antennes des prospects cachés (restaurateurs.js : lieux.restaurateurs, leur arret) : de la place, la rue de la
      // mairie jusqu'à son parvis (l'adjointe aux fêtes), et vers le coin du bistrot (Chez Paulette, devant le parking de
      // l'église) ; sur la départementale, au-delà de l'embranchement de la route du château, le parking du Relais de la
      // Croisée (entre son camion et ses voitures). Des impasses : elles ne raccourcissent aucun itinéraire.
      [[95, -53.22], [95, -63.5], [95, -76.5]],
      [[100.5, -53], [106.7, -57.25]],
      // (la départementale au-delà de l'embranchement : son premier point, celui de la route du château, plus bas ; d'elle,
      // tout droit vers la montée de la route du château, son septième point : sans cela, on allait vers l'est jusqu'à
      // l'embranchement pour revenir, en épingle. Le parking du relais, à sens unique : on y entre à l'est, entre le grand
      // panneau et le poteau électrique, on longe le devant du parking, entre le poteau, le camion et la route, et l'on en
      // ressort à l'ouest : jamais de demi-tour dans ce parking encombré, où il renversait le poteau)
      [[TRACE.x[0] + 10, 10], [-172.5, 10], [-178, 10], [-191.5, 10]], [[-178, 10], [+TRACE.x[6].toFixed(2), +TRACE.z[6].toFixed(2)]],
      { sens: true, points: [[-172.5, 10], [-174.5, 13.8], [-177, 15.5], [-183, 15.6], [-187.5, 15.2], [-190, 12.6], [-191.5, 10]] },
      [[-55, 10], [-55, 124], [-53.2, 134.5]],                             // le chemin des Grands Champs, jusqu'à l'auberge
      [[-84, -45], [-86.5, -56], [-86, -66]],                              // la cour, jusqu'à l'aire de remplissage
      [[-86.5, -56], [-86.5, -50.6]],                                      // de l'aire ou du hangar, tout droit vers la porte du chai
      // le hangar (derrière le bout du chai) : entre l'aire et le bureau du chai, puis la travée du tracteur, celle de l'enjambeur
      [[-86.5, -56], [-82.0, -60.0], [-80.4, -64.0], [-79.6, -68.5], [-77.0, -72.8], [-74.2, -75.6], [-73.75, -79.0], [-73.75, -84.5]],
      [[-74.2, -75.6], [-69.4, -76.6], [-68.25, -79.0], [-68.25, -84.5]],
      ...CHEMINS,                                                          // les chemins de vigne, derrière le domaine
    ],
    route0: [-82.8, -58.4], // où l'on part en tournée : la sortie du chai (main.js, cheminSortie)
    // l'aire de remplissage du pulvérisateur (le tracteur s'y arrête, tourné vers le nord) ; les parcelles de vigne (q :
    // collisions.js parcelle, cep), dans l'ordre de PARCELLES
    aire: { x: -86, z: -66, h: Math.PI, cuve: { x: -90.2, z: -66.5 } }, parcelles: parcs,
    maison: { x: -100, z: -58.3 }, // devant la porte de la maison du domaine : on y rentre dormir (main.js)
    // du parking du domaine au chai (par le nord du tracteur garé)
    versChai: [[-92, -38], [-87, -45], [-86.5, -50.6], [-82.5, -52]],
  };
  lieux.maisonsRoute = MAISONS_ROUTE; // les maisons de la route du château (essais)
  lieux.noel = noel.lieux; lieux.hiver = hiver.lieux; // Noël au village, l'hiver (noel.js, hiver.js ; banc noel)
  lieux.velos = velosGares; // les vélos garés (velos.js ; essais)
  lieux.mobilier = MOBILIER; // les poteaux et les panneaux qu'on renverse en véhicule (mobilier.js)
  // Mission 4, les portes ouvertes (mission4.js, portes.js) : l'implantation dans la cour du domaine, le jour J. La caisse
  // (la table du portable, contre la façade du chai, au sud de la grande porte ; vendeur : où se tient qui encaisse,
  // tourné vers les clients ; file : la queue, du comptoir vers l'ouest), le bar de dégustation (à l'est du vieux chêne ;
  // places : où se tiennent les invités), le buffet du traiteur, la sono, l'entrée (le portail), le parking des visiteurs
  // (le long de l'allée, hors du portail, et sous le cèdre), la mairie (les tables et la sono du comité des fêtes) et le
  // traiteur (Clémence). Rien n'y est dessiné tant que la mission ne l'a pas installé.
  /* Le décor des portes ouvertes (mission 4 ; Teddy, 28/11/2026 : « aller chercher du matériel genre des tables, de la sono,
     et de la nourriture chez un traiteur ») : les tables nappées et leurs bancs, la sono et ses deux enceintes sur pied, des
     bottes de paille, les guirlandes (du chai au vieux chêne, du chêne à la maison, deux mâts le long du mur du portail),
     le bar de dégustation (une planche sur deux barriques debout, le chemin de table, les bouteilles, les verres, le seau
     et le crachoir, l'ardoise), le buffet (sa nappe jusqu'au sol), la table de la caisse. Caché tant que la mission ne l'a
     pas installé (main.js : la veille, au retour de la mairie). Un seul maillage pour tout ; un pour les plateaux du
     traiteur (le buffet garni) ; un pour le portable posé sur la table de la caisse. Les boîtes de collision (alignées) sont
     posées à l'installation. Repère de chaque meuble : origine au sol sous son milieu, l'avant vers +z, tourné de son cap. */
  function decorPortes(P) {
    // (chaque meuble a son morceau et ses boîtes : installé un à un la veille, au retour de la mairie ; fete.js)
    const ORDRE4 = [...P.tables.map((t, i) => 'table' + i), 'buffet', 'sono', 'caisse', 'bar', 'guirlandes'], MB = {}, BX = {};
    for (const k of ORDRE4) { MB[k] = []; BX[k] = []; }
    let cur = 'table0';
    const G0 = 0.03, D = { push: (...gs) => MB[cur].push(...gs) }, PL = [], PT = [], boites = [];
    const NAPPE = '#f4f1ea', NAPPE2 = '#e9e3d6', BOIS_T = '#9a7b55', FER = '#3b3d44', NOIR = '#1e1e22', VERT = '#1f3b2a', ETIQ = '#efe4c8', VERRE = '#dfe8ec', FIL = '#2b2b30';
    const poserL = (L, x, z, h, dest = D) => { for (const g of L) { if (h) tournerY(g, h); deplacer(g, x, G0, z); dest.push(g); } };
    // un point du repère d'un meuble posé en (x, z), tourné de h
    const vers = (x, z, h, lx, lz) => [x + lx * Math.cos(h) + lz * Math.sin(h), z - lx * Math.sin(h) + lz * Math.cos(h)];
    // la boîte (alignée) d'un rectangle w x d tourné de h, centré en (x, z)
    const boite = (x, z, w, d, h = 0) => { const c = Math.abs(Math.cos(h)), s = Math.abs(Math.sin(h)), hw = (w * c + d * s) / 2, hd = (w * s + d * c) / 2, b = [x - hw, z - hd, x + hw, z + hd]; boites.push(b); BX[cur].push(b); };
    // une table pliante (w le long de x, p de profondeur) et sa nappe, qui tombe de tomber sur les côtés (avant : sur le
    // devant, -z ; arriere : sur l'arrière)
    const table = (w, p, nappe = NAPPE, avant = 0.28, arriere = avant) => {
      const L = [B(w, 0.04, p, BOIS_T, 0, 0.72, 0)];
      for (const sx of [-1, 1]) L.push(B(0.04, 0.7, 0.04, FER, sx * (w / 2 - 0.12), 0.35, -p / 2 + 0.08), B(0.04, 0.7, 0.04, FER, sx * (w / 2 - 0.12), 0.35, p / 2 - 0.08), B(0.03, 0.03, p - 0.16, FER, sx * (w / 2 - 0.12), 0.12, 0));
      L.push(B(w + 0.06, 0.012, p + 0.06, nappe, 0, 0.748, 0));
      L.push(B(w + 0.06, avant, 0.01, nappe, 0, 0.754 - avant / 2, -p / 2 - 0.03), B(w + 0.06, arriere, 0.01, nappe, 0, 0.754 - arriere / 2, p / 2 + 0.03));
      for (const sx of [-1, 1]) L.push(B(0.01, 0.28, p + 0.06, nappe, sx * (w / 2 + 0.03), 0.614, 0));
      return L;
    };
    const banc = w => [B(w, 0.045, 0.3, '#8d7c66', 0, 0.44, 0), ...[-1, 1].map(s => B(0.04, 0.42, 0.26, FER, s * (w / 2 - 0.15), 0.21, 0))];
    // une bouteille du domaine (verre sombre, capsule bordeaux, étiquette), un verre à pied (sur y)
    const bouteille = (L, x, y, z) => L.push(C(0.037, 0.037, 0.2, 7, VERT, x, y + 0.1, z), C(0.015, 0.035, 0.06, 7, VERT, x, y + 0.23, z), C(0.015, 0.015, 0.07, 6, '#7d2333', x, y + 0.295, z), C(0.038, 0.038, 0.08, 7, ETIQ, x, y + 0.09, z, 'y', 0, 0));
    const verre = (L, x, y, z) => L.push(C(0.032, 0.022, 0.07, 6, VERRE, x, y + 0.13, z), C(0.005, 0.005, 0.09, 4, VERRE, x, y + 0.05, z, 'y', 0, 0), C(0.03, 0.03, 0.006, 6, VERRE, x, y + 0.003, z));
    // les tables des visiteurs, leurs bancs ; au milieu, une bouteille et deux verres (la nappe tombe peu du côté des bancs :
    // les genoux de qui s'y assoit passent dessous ; portes.js)
    P.tables.forEach(([x, z, h], i) => {
      cur = 'table' + i;
      const L = table(1.8, 0.75, NAPPE, 0.12);
      for (const s of [-1, 1]) for (const g of banc(1.8)) L.push(deplacer(g, 0, 0, s * 0.72));
      bouteille(L, -0.25, 0.754, 0); verre(L, 0.15, 0.754, 0.14); verre(L, 0.32, 0.754, -0.12);
      poserL(L, x, z, h); boite(x, z, 1.8, 1.75, h);
    });
    // le bar de dégustation : une planche sur deux barriques debout, un chemin de table ; le Clos 2025 et les autres cuvées,
    // les verres, le seau à glace, le crachoir ; l'ardoise des vins sur son chevalet, au bout
    {
      cur = 'bar';
      const Q = P.bar, L = [];
      for (const sx of [-0.85, 0.85]) L.push(deplacer(geoBarrique('y'), sx, 0.475, 0));
      L.push(B(2.6, 0.05, 0.62, '#6b4a30', 0, 0.975, 0), B(2.62, 0.008, 0.34, NAPPE, 0, 1.004, 0));
      for (const sz of [-1, 1]) L.push(B(2.62, 0.18, 0.008, NAPPE, 0, 0.92, sz * 0.315));
      for (let i = 0; i < 4; i++) bouteille(L, -0.95 + i * 0.17, 1.0, -0.1);
      for (let i = 0; i < 8; i++) verre(L, 0.12 + (i % 4) * 0.15, 1.0, i < 4 ? 0.1 : -0.06);
      L.push(C(0.11, 0.09, 0.2, 10, '#a3aab2', 0.95, 1.1, -0.04), C(0.08, 0.07, 0.15, 10, '#a3aab2', -1.12, 1.075, 0.14));
      L.push(C(0.037, 0.037, 0.12, 7, VERT, 0.95, 1.26, -0.04), C(0.015, 0.015, 0.08, 6, '#7d2333', 0.95, 1.36, -0.04));
      L.push(B(0.5, 0.62, 0.025, '#2b2b30', 1.62, 1.0, 0.18), B(0.56, 0.68, 0.02, '#6b4a30', 1.62, 1.0, 0.165), B(0.04, 1.3, 0.04, '#6b4a30', 1.62, 0.6, -0.12));
      for (let i = 0; i < 4; i++) L.push(B(0.34 - (i % 2) * 0.08, 0.025, 0.004, '#efe7d6', 1.6 - (i % 2) * 0.04, 1.18 - i * 0.11, 0.194)); // (à la craie)
      poserL(L, Q.x, Q.z, Q.h); boite(Q.x, Q.z, 2.7, 0.7, Q.h);
    }
    // le buffet du traiteur : sa nappe jusqu'au sol, du côté des visiteurs (-z)
    {
      cur = 'buffet';
      const Q = P.buffet, L = table(2.4, 0.8, NAPPE, 0.7, 0.34);
      L.push(B(2.46, 0.06, 0.012, '#7d2333', 0, 0.71, -0.435)); // (un galon bordeaux)
      L.push(C(0.11, 0.11, 0.06, 14, '#f7f5ef', 1.05, 0.784, 0.2, 'y', 0, 1)); // la pile d'assiettes
      L.push(B(0.2, 0.05, 0.2, '#efe7d6', -1.05, 0.78, 0.22)); // les serviettes
      poserL(L, Q.x, Q.z, Q.h); boite(Q.x, Q.z, 2.5, 0.9, Q.h);
      // les plateaux de Clémence (un maillage à part : le buffet garni) : rillettes et leurs toasts, fromages de chèvre,
      // fouées, raisin, tartelettes ; sur des planches de bois et d'ardoise
      const M = [];
      for (let i = 0; i < 5; i++) {
        const x = -0.88 + i * 0.44, ard = i % 2, y = 0.754;
        M.push(C(0.18, 0.18, 0.025, 12, ard ? '#3a3a40' : '#6b4a30', x, y + 0.0125, -0.04));
        for (let k = 0; k < 7; k++) {
          const a = k / 7 * Math.PI * 2, r = k ? 0.1 : 0, px = x + Math.cos(a) * r, pz = -0.04 + Math.sin(a) * r, py = y + 0.025;
          if (i === 0) M.push(k ? B(0.07, 0.014, 0.045, '#d9a55a', px, py + 0.007, pz, a) : C(0.045, 0.045, 0.06, 8, '#f2e8d8', px, py + 0.03, pz), k ? B(0.05, 0.008, 0.03, '#b07a4f', px, py + 0.018, pz, a) : C(0.04, 0.04, 0.012, 8, '#b07a4f', px, py + 0.062, pz));
          else if (i === 1) M.push(C(0.034, 0.034, 0.045, 8, '#f4efe0', px, py + 0.022, pz));
          else if (i === 2) M.push(S(0.045, '#e2b46a', px, py + 0.02, pz, 1, 0.45, 1));
          else if (i === 3) for (let g = 0; g < 3; g++) M.push(S(0.022, '#5b2a4a', px + (g - 1) * 0.02, py + 0.02 + (g === 1 ? 0.02 : 0), pz));
          else M.push(C(0.038, 0.032, 0.025, 8, '#c97a3a', px, py + 0.012, pz), C(0.03, 0.03, 0.008, 8, '#8e2a3b', px, py + 0.028, pz));
        }
      }
      poserL(M, Q.x, Q.z, Q.h, PL);
    }
    // la sono : la table et la table de mixage, deux enceintes sur pied, les câbles ; deux bottes de paille à côté ; les
    // lumières de bal de la piste (piste.js : avec la sono, la boule à facettes et son pin spot avec les guirlandes)
    const LUM = materielPiste(P);
    {
      cur = 'sono';
      const Q = P.sono, L = [B(0.9, 0.04, 0.5, FER, 0, 0.72, 0), B(0.46, 0.06, 0.32, '#2b2d33', 0, 0.77, 0)];
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) L.push(B(0.035, 0.7, 0.035, FER, sx * 0.4, 0.35, sz * 0.2));
      for (let i = 0; i < 8; i++) L.push(C(0.012, 0.012, 0.025, 6, i % 3 ? '#9a9da3' : '#c0392b', -0.17 + (i % 4) * 0.11, 0.81, i < 4 ? -0.06 : 0.06));
      for (const sx of [-1.45, 1.45]) {
        L.push(C(0.022, 0.022, 1.42, 6, FER, sx, 0.71, 0), C(0.03, 0.03, 0.18, 6, FER, sx, 0.4, 0));
        for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2 + 0.5; L.push(B(0.5, 0.025, 0.03, FER, sx + Math.cos(a) * 0.22, 0.13, Math.sin(a) * 0.22, -a)); }
        L.push(B(0.36, 0.58, 0.32, NOIR, sx, 1.7, 0), C(0.12, 0.12, 0.012, 12, '#3b3d44', sx, 1.62, 0.162, 'z'), C(0.045, 0.045, 0.012, 8, '#3b3d44', sx, 1.88, 0.162, 'z'));
        L.push(B(Math.abs(sx) - 0.2, 0.012, 0.018, NOIR, sx / 2, 0.012, 0.06)); // (le câble, au sol)
      }
      poserL(L, Q.x, Q.z, Q.h);
      for (const lx of [-1.45, 0, 1.45]) { const [x, z] = vers(Q.x, Q.z, Q.h, lx, 0); boite(x, z, lx ? 0.5 : 0.95, lx ? 0.5 : 0.55, Q.h); }
      for (const [x, z, h] of [[-103.4, -43.4, 0.4], [-101.7, -42.5, -0.3]]) {
        poserL([B(0.95, 0.45, 0.48, '#d9c27a', 0, 0.225, 0), B(0.97, 0.03, 0.5, '#c4aa62', 0, 0.12, 0), B(0.97, 0.03, 0.5, '#c4aa62', 0, 0.33, 0)], x, z, h);
        boite(x, z, 0.95, 0.48, h);
      }
      // les lumières de bal de la piste (piste.js) : les deux pieds et leurs projecteurs, ceux de la façade, les câbles
      D.push(...LUM.sono);
      for (const [x, z, w, d] of LUM.boites) boite(x, z, w, d);
    }
    // la table de la caisse, contre la façade du chai : la nappe, un pan bordeaux côté clients (-z), le terminal de
    // paiement, l'imprimante des tickets, les sacs du domaine ; derrière, deux cartons de six
    {
      cur = 'caisse';
      const Q = P.caisse, L = table(1.6, 0.7, NAPPE2, 0.68, 0.24);
      L.push(B(1.64, 0.5, 0.008, '#7d2333', 0, 0.42, -0.392));
      L.push(B(0.08, 0.025, 0.15, NOIR, 0.58, 0.767, 0.05), B(0.06, 0.03, 0.04, '#2b2d33', 0.58, 0.79, -0.01));
      L.push(B(0.16, 0.1, 0.16, '#e9e9e4', -0.6, 0.805, 0.1), B(0.08, 0.004, 0.06, '#f7f5ef', -0.6, 0.86, 0.08));
      for (let i = 0; i < 3; i++) L.push(B(0.26, 0.32, 0.12, '#c9a46a', -0.58 + i * 0.03, 0.18, 0.62 + i * 0.13), B(0.12, 0.008, 0.02, '#7d2333', -0.58 + i * 0.03, 0.35, 0.62 + i * 0.13));
      for (let i = 0; i < 2; i++) L.push(B(0.36, 0.28, 0.26, '#c8a978', 0.5, 0.14 + i * 0.285, 0.75));
      poserL(L, Q.x, Q.z, Q.h); boite(Q.x, Q.z, 1.6, 0.72, Q.h);
      // le portable posé (le clavier côté vendeur, +z ; l'écran levé, tourné vers lui)
      const socle = B(0.33, 0.018, 0.24, '#2b2d33', 0, 0.763, 0.1), ecran = B(0.33, 0.22, 0.014, '#2b2d33'), dalle = B(0.3, 0.19, 0.004, '#dfeef8');
      for (const g of [ecran, dalle]) g.rotateX(-0.26);
      poserL([socle, deplacer(ecran, 0, 0.878, -0.05), deplacer(dalle, 0, 0.878, -0.04)], Q.x, Q.z, Q.h, PT);
    }
    // les guirlandes : un fil qui pend (flèche fl au milieu), une ampoule toutes les 0,85 m ; deux mâts contre le muret du
    // portail
    cur = 'guirlandes';
    const fil = (p, q) => {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], l = Math.hypot(dx, dy, dz), g = new THREE.CylinderGeometry(0.009, 0.009, l, 3, 1, true);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / l, dy / l, dz / l)));
      g.translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2);
      return teinter(g, FIL);
    };
    const AMP = []; // (les ampoules : leur halo, allumé le soir, plus bas)
    const guirlande = (a, b, fl) => {
      const pt = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - fl * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
      let prev = pt(0);
      for (let i = 1; i <= 14; i++) { const q = pt(i / 14); D.push(fil(prev, q)); prev = q; }
      const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.85));
      // (l'ampoule éteinte, de verre dépoli ; allumée le soir : son cœur et son halo, plus bas)
      for (let k = 1; k < n; k++) { const [x, y, z] = pt(k / n); D.push(C(0.012, 0.012, 0.05, 4, FIL, x, y - 0.03, z), S(0.045, '#efe6cf', x, y - 0.085, z)); AMP.push(x, y - 0.085, z); }
    };
    // la piste de danse (portes.js : la soirée), entre le vieux chêne et la maison, sous les guirlandes : deux mâts à ses
    // coins côté chêne, d'où partent deux guirlandes en croix vers la façade de la maison, et une entre eux
    {
      const Q = P.piste, mA = [Q.x + Q.dx + 0.4, Q.z + Q.dz + 0.3], mB = [Q.x - Q.dx - 0.2, Q.z + Q.dz + 0.1];
      for (const [x, z] of [mA, mB]) { D.push(C(0.06, 0.07, 4.1, 6, '#6b4a30', x, 2.05, z), C(0.2, 0.22, 0.12, 8, '#4a4d55', x, 0.06, z)); boite(x, z, 0.3, 0.3); }
      for (const [a, b, fl] of [
        [[mA[0], 4.0, mA[1]], [-104.4, 4.1, -58.7], 0.55], [[mB[0], 4.0, mB[1]], [-95.6, 4.1, -58.7], 0.55], [[mA[0], 4.0, mA[1]], [mB[0], 4.0, mB[1]], 0.4],
        [[mA[0], 4.0, mA[1]], [-99.6, 4.1, -58.7], 0.5], [[mB[0], 4.0, mB[1]], [-99.6, 4.1, -58.7], 0.5],
      ]) guirlande(a, b, fl);
      D.push(...LUM.guirlandes); // (la boule à facettes, pendue au croisement des deux guirlandes en croix ; son pin spot, sur mB)
    }
    for (const x of [-96.5, -84.5]) { D.push(C(0.06, 0.07, 4.1, 6, '#6b4a30', x, 2.05, -33.95)); boite(x, -33.95, 0.3, 0.3); } // (contre le muret)
    for (const [a, b, fl] of [
      [[-75.9, 3.9, -44.0], [-96.6, 5.5, -45.6], 1.0], [[-75.9, 3.9, -47.6], [-96.8, 5.6, -47.2], 1.0], [[-75.9, 3.9, -56.6], [-97.0, 5.6, -48.4], 1.1],
      [[-99.0, 5.4, -49.4], [-95.6, 4.1, -58.7], 0.5], [[-100.0, 5.4, -49.4], [-104.4, 4.1, -58.7], 0.5],
      [[-98.8, 5.3, -43.6], [-96.5, 4.0, -33.95], 0.45], [[-75.9, 3.9, -40.6], [-84.5, 4.0, -33.95], 0.45], [[-96.5, 4.0, -33.95], [-84.5, 4.0, -33.95], 0.5],
    ]) guirlande(a, b, fl);
    // les cordelettes de la banderole (monde.js : sous l'arche du portail ; ses deux plaques, dans l'atlas), nouées aux
    // montants de l'arche
    for (const x of [-92.76, -87.24]) for (const y of [4.95, 4.49]) D.push(B(0.16, 0.012, 0.012, '#e9e1cf', x, y, -33.5));
    const maillage = (L, ombre, nom) => { const m = new THREE.Mesh(fusion(L), MAT); m.castShadow = ombre; m.receiveShadow = true; m.visible = false; m.name = nom; scene.add(m); return m; };
    // le décor : un seul maillage, un morceau par meuble (tous cachés au départ : Plages, modeles.js)
    const { geo, offs } = geoPlages(ORDRE4.map(k => MB[k])), decor = new THREE.Mesh(geo, MAT);
    decor.castShadow = true; decor.receiveShadow = true; decor.visible = false; decor.name = 'portes ouvertes'; scene.add(decor);
    // Le soir, les guirlandes s'allument (portes.js : la soirée) : chaque ampoule, un cœur vif et un halo, et des flaques de
    // lumière chaude au sol, sous la piste et le long des guirlandes. Un seul maillage additif, enfant du décor (caché avec
    // lui), une seule matière : la tache ronde de la texture pour les flaques, son milieu (blanc) pour les ampoules, la
    // couleur de chacun dans ses sommets. Sans l'étalonnage de l'image (modeles.js : CustomToneMapping, qui bleuit les tons
    // très sombres : ajouté, le noir des bords des flaques aurait dessiné leurs carrés). Caché tant que portes.js ne
    // l'allume pas.
    const lumieres = {};
    {
      // (une géométrie : sa couleur dans ses sommets, ses coordonnées de texture, ou le milieu de la tache)
      const lum = (g, c, plat) => {
        if (g.index) g = g.toNonIndexed();
        for (const k of Object.keys(g.attributes)) if (k !== 'position' && (k !== 'uv' || plat)) g.deleteAttribute(k);
        const n = g.attributes.position.count, col = new THREE.Color(c), a = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; }
        if (plat) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2).fill(0.5), 2));
        g.setAttribute('color', new THREE.BufferAttribute(a, 3));
        return g;
      };
      const G = [], coeur = new THREE.IcosahedronGeometry(0.047, 1), halo = new THREE.IcosahedronGeometry(0.1, 0);
      for (let i = 0; i < AMP.length; i += 3) G.push(lum(coeur.clone().translate(AMP[i], AMP[i + 1], AMP[i + 2]), '#ffd890', true), lum(halo.clone().translate(AMP[i], AMP[i + 1], AMP[i + 2]), '#2c1e0c', true));
      const cv = document.createElement('canvas'); cv.width = cv.height = 64;
      const c = cv.getContext('2d'), img = c.createImageData(64, 64);
      for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const u = (x + 0.5) / 32 - 1, v = (y + 0.5) / 32 - 1, d = Math.min(1, u * u + v * v), i = (y * 64 + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = 255 * (1 - d) * (1 - d); img.data[i + 3] = 255; }
      c.putImageData(img, 0, 0);
      // (sans mipmaps : de loin, la plus petite étendrait la moyenne de la tache à tout le carré)
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
      const Q = P.piste;
      lumieres.sol0 = G.reduce((n, g) => n + g.attributes.position.count, 0); // (les flaques viennent après les ampoules)
      for (const [x, z, r] of [[Q.x - 1.6, Q.z - 1.0, 3.2], [Q.x + 1.6, Q.z + 0.9, 3.2], [Q.x + 1.4, Q.z - 1.2, 2.6], [Q.x - 1.5, Q.z + 1.1, 2.6],
        [-82, -45.5, 3.4], [-88.5, -46.2, 3.6], [-94.0, -46.8, 3.0], [-84.5, -50.5, 3.2], [-90.5, -48.6, 3.2], [-90.6, -37.6, 3.0], [-86.0, -41.5, 3.0], [-97.0, -40.0, 2.8], [-106.6, -45.4, 2.6]]) {
        // (une grille qui épouse le sol : posée au ras des dalles de la cour au premier allumage, portes.js ; ici, pendant la
        // construction, le sol est encore celui du terrain)
        const g = new THREE.PlaneGeometry(2 * r, 2 * r, 8, 8).rotateX(-Math.PI / 2).translate(x, 0, z), pa = g.attributes.position.array;
        for (let i = 0; i < pa.length; i += 3) pa[i + 1] = sol(pa[i], pa[i + 2]) + 0.12;
        G.push(lum(g, '#ad7f42', false));
      }
      const m = new THREE.Mesh(fusion(G), new THREE.MeshBasicMaterial({ map: tex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      m.renderOrder = 4; m.visible = false; m.name = 'guirlandes allumées'; decor.add(m); lumieres.mesh = m;
    }
    return { boites, lumieres, meubles: { ordre: ORDRE4, boites: ORDRE4.map(k => BX[k]), plages: new Plages(geo, offs, false) },
      maillages: { decor, plateaux: maillage(PL, true, 'buffet garni'), portable: maillage(PT, false, 'portable de la caisse') } };
  }
  // (la logistique, mission4.js et main.js : mairie, la balise sur la place du bourg, au pied de la rue de la mairie, où le
  // tracteur s'arrête, sa remorque le long de la palette préparée par le comité des fêtes (materiel : son milieu au sol, le
  // sens des fourches, vers la remorque ; ses tables pliantes, ses bancs, sa sono ; le chariot élévateur de la mairie garé
  // derrière elle, fete.js ; agent : l'agent municipal qui attend à côté, sa porte et son chemin jusqu'à elle) ;
  // chezClemence, la balise de La Table de Clémence, rue de la place (le van s'arrête devant elle, sa porte coulissante de
  // l'autre côté : on en fait le tour) ; plateaux, ses cartons sur le trottoir ; livraison, la balise du retour (le van
  // s'arrête le long du buffet, sur le chemin du portail à la place du van, sa porte coulissante vers lui) ; depot, où l'on
  // se tient pour poser les cartons au pied du buffet ; tables, les tables nappées et leurs bancs (x, z, cap : le long de
  // x à 0), hors des chemins de la cour ; la soirée, portes.js : piste, la piste de danse, son milieu et ses demi-côtés, à
  // côté de la sono ; les voitures garées le long de l'allée, le nez vers la départementale, repartent par l'allée)
  const PORTES4 = {
    caisse: { x: -80.4, z: -57.2, h: Math.PI / 2, vendeur: { x: -79.5, z: -57.2, h: -Math.PI / 2 }, file: [[-81.6, -57.2], [-82.6, -57.3], [-83.6, -57.5], [-84.6, -57.8], [-85.6, -58.2], [-86.6, -58.6]] },
    bar: { x: -92.6, z: -51.4, h: 0, places: [[-91.2, -50.2], [-91.0, -52.6], [-92.6, -53.4], [-94.2, -52.8], [-94.4, -50.0], [-92.8, -49.4]] },
    buffet: { x: -97.0, z: -40.6, h: 0, places: [[-95.6, -41.8], [-97.0, -42.0], [-98.4, -41.8]] },
    sono: { x: -105.0, z: -56.0, h: Math.PI / 2 },
    piste: { x: -99.6, z: -54.3, dx: 3.2, dz: 2.4 },
    entree: { x: -90.6, z: -35.2 },
    parking: [[-94.4, -26.5, 0], [-94.4, -20.5, 0], [-94.4, -14.5, 0], [-86.8, -26.5, 0], [-86.8, -20.5, 0], [-86.8, -14.5, 0], [-112.4, -52.0, -Math.PI / 2]],
    mairie: { x: 100.4, z: -53.0, aligne: true }, // (aligne : pilote.js, on y finit droit, la palette se prend au chariot)
    materiel: { x: 89.0, z: -57.4, h: 0 }, // (1 m au nord de la rue de la boucle : la remorque s'arrête au sud, le chariot y a 1,9 m de marge et non 0,9 ; la conduite assistée arrive parfois 1 à 2 m plus au nord)
    agent: { x: 86.8, z: -57.0, h: 1.3 }, porteMairie: { x: 95, z: -82.3, rot: 0 }, cheminMairie: [{ x: 95, z: -63.5 }, { x: 95, z: -73 }],
    chezClemence: { x: 95, z: -28.6 },
    plateaux: { x: 91.35, z: -22.9 },
    livraison: { x: -101, z: -38 },
    depot: { x: -97, z: -38.95, h: Math.PI },
    tables: [[-93.5, -44.3, Math.PI / 2], [-86.0, -47.6, 0], [-85.0, -41.2, 0], [-87.0, -53.2, 0], [-106.5, -45.5, Math.PI / 2]],
    traiteur: 'clemence',
  };
  const DECOR4 = decorPortes(PORTES4);
  PORTES4.boites = DECOR4.boites; // (posées à l'installation, retirées au rangement : main.js)
  PORTES4.meubles = DECOR4.meubles; // (montrés un à un, leurs boîtes avec eux : fete.js)
  PORTES4.lumieres = DECOR4.lumieres; // (les guirlandes allumées le soir : portes.js)
  lieux.chateau = villageChateau; // le village du château qui vit (village.js ; main.js : ses voitures garées)
  /* La livraison du château (mission 4, le jour des invitations : journees.js, main.js). Le van entre par l'allée du
     châtelet : arrets.chateau, la balise et le bout de l'itinéraire (la conduite assistée s'arrête 4,2 m avant, entre les
     piliers du portail et le châtelet, son flanc droit vers l'ouest) ; le propriétaire attend devant la tour ouest
     (figurants.chateau), il rentre par le passage du châtelet (portes.chateau) ; l'accueil des visites, sa table (accueil :
     le dessus, où il pose les flyers) ; l'affiche, sur la face nord du mur ouest de la cour (affiche : son milieu, tournée
     vers le nord). Le réseau : la départementale vers l'ouest jusqu'à l'embranchement, la route du château (un point tous
     les 8 m de relief.js : ROUTE), l'allée du châtelet. */
  {
    // (l'embranchement arrondi, pas un angle droit : la conduite assistée tourne sans dépasser le coin)
    const C = CHATEAU, R = TRACE, route = [[-90, 10], ...faubourgs.lieux.plan.noeuds, [R.x[0] + 10, 10], [R.x[0] + 4.5, 9.0], [R.x[0] + 1.2, R.z[0] + 0.1]]; // (les nœuds de la rue des Carriers : faubourgs.js)
    lieux.arrets.chateau = { x: C.x, z: C.z - 18.8 };
    lieux.figurants.chateau = { x: C.x - 2.2, z: C.z - 18.4, h: Math.PI };
    portes.chateau = { x: C.x, z: C.z - 15.9, rot: Math.PI };
    villageChateau.accueil = { x: C.x - 3.92, y: C.y + 0.812, z: C.z - 17.76 };
    villageChateau.affiche = { x: C.x - 6.4, y: C.y + 1.75, z: C.z - 14.43, h: Math.PI };
    for (let i = 6; i < R.n - 4; i += 8) route.push([+R.x[i].toFixed(2), +R.z[i].toFixed(2)]);
    const dernier = route[route.length - 1]; // (le dernier point de la route avant l'arrivée au tour : on y ressort du tour)
    route.push([C.x, C.z - C.tour], [C.x, C.z - 18.8]);
    lieux.reseau.push(route);
    /* La route du tour, dans le réseau (les restaurateurs du château, des prospects cachés : on vient les livrer en van ;
       restaurateurs.js). À sens unique, comme les voitures du château (village.js : le tour dans le sens inverse des
       aiguilles d'une montre, par la file extérieure) : de l'arrivée de la route (C.x, C.z - C.tour), un point tous les
       12 degrés sur la file extérieure (à 33,3 m du milieu ; la conduite assistée ne s'y décale pas : pilote.js, decaler),
       jusqu'au dernier point de la route avant le tour, par où l'on en ressort (repassé par l'arrivée, le van tournait en
       épingle et renversait les balises de l'entrée de la route). Elle ne raccourcit rien : on n'y entre et n'en sort que
       par l'arrivée de la route. Les arrêts des trois restaurateurs (lieux.arretsChateau) : sur cette file, 10,2 degrés plus
       loin que leur place (à 2,9 m de leur porte vers la rue, comme restaurateurs.js), le van arrêté 4,2 m avant (pilote.js),
       à 2,4 m de côté : il ne les frôle pas. */
    const RT = 33.3, tour = [[C.x, C.z - C.tour]];
    for (let a = -96; a >= -444; a -= 12) tour.push([+(C.x + Math.cos(a * Math.PI / 180) * RT).toFixed(2), +(C.z + Math.sin(a * Math.PI / 180) * RT).toFixed(2)]);
    tour.push(dernier);
    lieux.reseau.push({ sens: true, points: tour });
    const IDS = { 'LE RELAIS DES TOURELLES': 'tourelles', 'CAFÉ DE LA POIVRIÈRE': 'poivriere', 'CRÊPERIE DU CHÂTELET': 'chatelet' };
    lieux.arretsChateau = {};
    for (const q of villageChateau.restos) {
      const P = q.porte, x = P.x + Math.sin(P.rot) * 2.9, z = P.z + Math.cos(P.rot) * 2.9, a = Math.atan2(z - C.z, x - C.x) - 10.2 * Math.PI / 180;
      if (IDS[q.nom]) lieux.arretsChateau[IDS[q.nom]] = { x: +(C.x + Math.cos(a) * RT).toFixed(2), z: +(C.z + Math.sin(a) * RT).toFixed(2) };
    }
  }
  lieux.quartier = quartier.lieux; lieux.reseau.push(...quartier.reseau); // le quartier des Varennes (quartier.js : ses lieux, sa rue dans le réseau)
  // (27/12/2026) Le camion du centre de secours (services.js), noté avant celui du Relais de la Croisée, lui avait pris son
  // numéro (c2) : une partie enregistrée où l'on avait pris le camion du Relais effaçait celui des pompiers à sa place, et le
  // banc garees prenait l'un pour l'autre. Il passe au bout de la liste : les trois premiers gardent leurs numéros.
  { const k = CAMIONS.indexOf(services.lieux.camion); if (k >= 0 && k < CAMIONS.length - 1) CAMIONS.push(CAMIONS.splice(k, 1)[0]); }
  lieux.camions = CAMIONS; // les camions de livraison garés, qu'on prend (plus haut : camionGare ; celui du supermarché : quartier.js)
  lieux.tunnel = tunnel.lieux; lieux.reseau.push(...tunnel.reseau); // la route de la Garenne et son tunnel (tunnel.js)
  lieux.chevet = chevet.lieux; lieux.reseau.push(...chevet.reseau); // la rue du Chevet, ses maisons (rueChevet ; banc maisons-eglise)
  lieux.vieuxBourg = vieuxBourg.lieux; lieux.reseau.push(...vieuxBourg.reseau); // le Vieux Bourg (vieuxbourg.js ; banc quartier-eglise)
  lieux.cooperative = cooperative.lieux; lieux.reseau.push(...cooperative.reseau); // la coopérative (cooperative.js : sa route, une impasse depuis la route du château)
  lieux.services = services.lieux; lieux.services.groupes = services.groupes; lieux.reseau.push(...services.reseau); // les services de la commune (services.js : la rue des Vendangeurs, l'avenue du Stade, la rocade est, le passage de la station)
  lieux.hameaux = hameaux.lieux; lieux.hameaux.groupes = hameaux.groupes; lieux.reseau.push(...hameaux.reseau); // les hameaux du nord (hameaux.js : la rue du Clos, une impasse)
  lieux.faubourgs = faubourgs.lieux; lieux.faubourgs.groupes = faubourgs.groupes; lieux.reseau.push(...faubourgs.reseau); // (26/12/2026) les faubourgs du sud-ouest (faubourgs.js : la rue des Carriers, la rue de la Croix-Verte, l'impasse)
  lieux.midi = midi.lieux; lieux.midi.groupes = midi.groupes; lieux.reseau.push(...midi.reseau); // (27/12/2026) le Midi (midi.js : le boulevard, de la rue de la Croix-Verte à l'avenue du Stade, par la placette des Grands Champs)
  lieux.croix = croix.lieux; lieux.croix.groupes = croix.groupes; lieux.reseau.push(...croix.reseau); // (28/12/2026) le faubourg de la Croix (croix.js : pas de rue neuve, aucune ligne)
  lieux.nord = nordV.lieux; lieux.nord.groupes = nordV.groupes; lieux.reseau.push(...nordV.reseau); // (27/12/2026) les Hauts du Bourg, la Garenne (nord.js : la rue des Hauts, la rue des Merisiers)
  lieux.closBourg = closBourg.lieux; lieux.closBourg.groupes = closBourg.groupes; lieux.reseau.push(...closBourg.reseau); // (27/12/2026) le Clos du Bourg (clos.js : la rue du Pressoir, la rue des Treilles)
  for (const [P, A] of closBourg.lieux.raccords) raccorder(lieux.reseau, P, A); // (ses carrefours avec les autres rues, une fois toutes rangées : à garder après elles)
  // (28/12/2026) l'îlot des Vendangeurs (ilot.js : la rue des Sarments, la rue de la Serpette) : V1 et son vis-à-vis glissés
  // dans la ligne de la départementale (aucune longueur ne change), V2 et V3 raccordés à la rue des Vendangeurs
  lieux.caves = caves.lieux; lieux.caves.groupes = caves.groupes; lieux.caves.habitations = HABITATIONS; // (les caves de tuffeau : caves.js)
  lieux.ilot = ilot.lieux; lieux.ilot.groupes = ilot.groupes; lieux.reseau.push(...ilot.reseau);
  for (const P of ilot.lieux.noeuds) noeud(lieux.reseau, P);
  for (const [P, A] of ilot.lieux.raccords) raccorder(lieux.reseau, P, A);
  // (27/12/2026) la Loire (loire.js) : la route de la levée et ses trois rampes ; leurs carrefours avec la rue des Carriers,
  // l'avenue du Stade et la rocade glissés dans les lignes qui passent là (aucune longueur ne change), et leurs biais
  lieux.loire = loire.lieux; lieux.loire.groupes = loire.groupes; lieux.reseau.push(...loire.reseau);
  for (const P of loire.lieux.biais) noeud(lieux.reseau, P);
  raccorderLoire(lieux.reseau, loire.lieux, raccorder);
  // (28/12/2026) les Caves du domaine (souterrain.js) : leurs voies, du quai au tour du dépôt ; leurs deux départs glissés dans la ligne du quai
  lieux.souterrain = souterrain.lieux; { const l = loire.lieux.sud.ligne; for (const P of souterrain.lieux.noeuds) { const i = l.findIndex(q => q[0] > P[0] + 0.01), [a, b] = [l[i - 1], l[i]]; P[1] = +(a[1] + (b[1] - a[1]) * (P[0] - a[0]) / (b[0] - a[0])).toFixed(3); if (P[0] - a[0] > 0.1) l.splice(i, 0, [...P]); else { P[0] = a[0]; P[1] = a[1]; } } }
  lieux.reseau.push(...souterrain.lieux.reseau); loire.lieux.reperes.push(...souterrain.lieux.reperes);
  lieux.nationale = nationale.lieux; lieux.nationale.groupes = nationale.groupes; lieux.reseau.push(...nationale.reseau); // (29/12/2026 : nationale.js ; ses deux lignes partent de l'embranchement du château et du carrefour de la Garenne)
  lieux.ecole = lieuxEcole; // l'école (ecole.js : les enfants, les adultes, le portail, la porte, les jeux, l'horloge, la cloche)
  lieux.eglise = eglise.lieux; // l'église Saint-Vincent (eglise.js : la porte, dedans, ceux qui y viennent)
  // l'enjambeur (enjambeur.js), rangé dans le hangar, la travée du milieu, le nez vers la sortie ; le transpalette (le
  // gerbeur électrique de Marc : transpalette.js) dans la troisième travée, contre le poteau, à côté de la remorque rangée
  lieux.enjambeur = { x: -68.25, z: -87.2, h: 0 };
  lieux.transpalette = { x: -64.45, z: -84.4, h: 0 };
  // les zones couvertes où l'on entre en véhicule : la caméra y reste sous la charpente (camera.js : toits ; le hangar,
  // sablière à 4,84 m)
  lieux.toits = [{ x0: -76.5, z0: -94, x1: -60, z1: -80, y: 4.45 }, tunnel.toit, grangeSport.grange.toit, ...cooperative.lieux.toits, croix.lieux.porche]; // (28/12/2026 : et le porche du relais de poste, croix.js)
  // (et la voûte du tunnel de la Garenne : tunnel.js ; la grange du moulin ; le hangar de la CUMA, la cuverie, l'auvent de la réception)
  // sous un toit, il ne neige pas et rien ne blanchit (modeles.js : abriter ; meteo.js : les flocons) : les abris ouverts
  // (le hangar, la grange du moulin, le préau de l'école, les hangars de la coopérative), 30 cm en retrait de leur bord (la
  // neige que le vent pousse dessous) ; les flocons ne tombent pas non plus dans les intérieurs (le chai, porte ouverte)
  {
    const ouverts = [lieux.toits[0], grangeSport.grange.toit, { x0: 122.0, z0: -12.95, x1: 133.0, z1: -8.65, y: 3.2 }, ...cooperative.lieux.toits].map(t => ({ x0: t.x0 + 0.3, z0: t.z0 + 0.3, x1: t.x1 - 0.3, z1: t.z1 - 0.3, y: t.y }));
    abriter(ouverts);
    lieux.abris = [...ouverts, ...interieurs.filter(b => !b.forme).map(b => ({ x0: b.min[0], z0: b.min[2], x1: b.max[0], z1: b.max[2], y: b.max[1] }))];
  }
  lieux.sport = grangeSport; // la Vrille, cachée dans la grange du moulin (grangeDuMoulin ; main.js la fait prendre)
  lieux.portes = portes; // la porte de chaque client (clients.js) : { x, z, rot } devant le seuil, la façade tournée de rot
  lieux.portesOuvertes = PORTES4; // l'implantation des portes ouvertes (mission 4, plus haut)
  // les restaurateurs à découvrir (restaurateurs.js) : la place de chacun devant son restaurant, tourné vers la rue (ceux du
  // château : d'après lieux.chateau.restos) ; porte : celle par où il rentre ses cartons ; arret : la balise où on vient le
  // livrer en van, sur le réseau (comme lieux.arrets : la conduite assistée s'arrête 4,2 m avant ; ceux du château :
  // lieux.arretsChateau, plus haut). Les prospects cachés qui ne sont pas des restaurants (Teddy, 02/12/2026 : « rajouter
  // des missions cachées comme ça ») : Ludovic, le chef du rayon des vins du Grand Panier, sous l'auvent, à l'ouest de la
  // porte, tourné vers le parking (les clients et leurs chariots restent à l'est de la porte : quartier.js), l'arrêt sur
  // l'allée du parking, à l'ouest du passage piéton : la conduite assistée s'arrête 4,2 m avant, l'arrière sur le passage,
  // devant les places vides du rang sud, où le demi-tour du retour a la place de tourner (09/12/2026 : 3,5 m plus à
  // l'ouest, le fourgon de 4,8 m, engins.js van, restait coincé entre le massif, sa voiture garée et celle d'en face ; la
  // fourgonnette d'avant y tâtonnait 100 s ; banc prospects) ; Brigitte, l'adjointe aux fêtes, devant la mairie, entre
  // deux fenêtres, à l'ouest du chemin de Gilles (PORTES4 : cheminMairie), l'arrêt au bout de la rue de la mairie ;
  // Hervé, le patron de la tonnellerie du Coteau, à l'entrée de sa cour, à côté du camion qu'il fait charger, tourné vers la rue de
  // la zone (les ouvriers de tonnellerie.js travaillent au fond de la cour), l'arrêt dans la rue ; Solange, des Volets
  // Bleus, au hameau des Grands Champs : hameau()
  RESTO_LIEUX.grandpanier = { x: -67.3, z: -147.8, h: 0, porte: { x: quartier.lieux.porteSuper.x, z: quartier.lieux.porteSuper.z + 0.35, rot: 0 }, arret: { x: -68.5, z: -138.3 } };
  RESTO_LIEUX.mairie = { x: 91.6, z: -81.0, h: 0, porte: facade(mairie, 1.75, 0.35), arret: { x: 95, z: -75.5 } };
  RESTO_LIEUX.tonnellerie = { x: 214.3, z: -35.0, h: -Math.PI / 2, porte: { x: 232.65, z: -28.25, rot: -Math.PI / 2 }, arret: { x: 208.5, z: -32.0 } };
  lieux.restaurateurs = RESTO_LIEUX;
  // deux voitures de visiteurs sur le parking du domaine ; au hameau des Grands Champs, une voiture sur le gravier devant
  // la maison de l'ouest (x de -72 à -64, z de 123 à 133), à côté de sa porte (elle était garée dedans) ; la voiture du
  // personnel de l'imprimerie, garée dans la cour de l'entrepôt, entre ses deux lignes blanches
  lieux.garees = [[-112.4, -49.4, -Math.PI / 2, '#e9e6de'], [-112.4, -54.6, -Math.PI / 2, '#5c6f8a'], [119.0, -69.4, Math.PI, '#5c6f8a'], [125.0, -69.4, Math.PI, '#8a3a32'], [100.5, -77.5, Math.PI / 2, '#d8cfa6'], [-61.4, 131.6, Math.PI - 0.06, '#6c8f4e'], [175.1 + DX_EN, 44.0, 0, '#2f4a6b'],
    // le parking de Solumatic (au sud de la route qui fait le tour) : trois places prises, garées en marche arrière, le nez
    // vers le bâtiment, sur l'enrobé
    [SOLU.x1 - 8.75, (SITE.park[0] + SITE.park[1]) / 2, Math.PI, '#c9cdd2', 0.03], [SOLU.x1 - 6.25, (SITE.park[0] + SITE.park[1]) / 2, Math.PI, '#1f2a3a', 0.03], [SOLU.x1 - 1.25, (SITE.park[0] + SITE.park[1]) / 2, Math.PI, '#f2efe6', 0.03],
    // le parking du Relais de la Croisée, sur la départementale : deux voitures, le nez vers le restaurant
    [-171.4, 21.2, 0, '#8a3a32'], [-168.2, 21.2, 0, '#e9e6de']];
  /* Mission 3, l'habillage. Le laboratoire d'œnologie (rangée sud du bourg, x = 128) : l'œnologue attend sur le trottoir,
     à côté de sa porte, tourné vers la route ; le véhicule s'arrête sur la départementale, devant. L'entrepôt de
     l'imprimeur-étiqueteur : arret, la balise et le bout de l'itinéraire, dans la cour, cap au sud ; la conduite assistée
     s'arrête 4,2 m avant (pilote.js) : le van se gare vers z = 27,4, le long de la grande porte, son flanc droit (porte
     coulissante) tourné vers elle ; figurant, l'étiqueteur qui attend au nord de la porte, devant la porte de service,
     tourné vers la cour (les piles déchargées se posent devant lui, au nord de l'arrière du van) ; porte, devant le seuil
     de la grande porte (rot : la façade tournée vers l'est) ; ligne, une caméra posée dans le hangar, près de la porte,
     qui regarde la ligne d'habillage tourner (monde.ligne.maj) ; bouteille, la première bouteille habillée sur la table de
     sortie ; zone, le hangar. */
  {
    const p = portes.labo;
    lieux.figurants.labo = { x: +(p.x + 0.77).toFixed(2), z: 17.35, h: Math.PI };
    lieux.arrets.labo = { x: lieux.figurants.labo.x, z: 11.2 };
  }
  /* La remorque de palox (mission 3, remorque.js) : remorque, sa place au domaine (le milieu de son tandem, son cap) :
     sur l'herbe, le long de l'allée, à l'ouest, hors de la cour, le timon vers la départementale ; on vient se mettre
     devant en tracteur par l'allée (approche : la balise ; la conduite assistée s'arrête 4,2 m avant, le tracteur tourné vers
     la départementale, à 6 m devant l'anneau et 4,5 m de côté : il recule tout seul jusqu'à l'anneau). À l'entrepôt :
     arret, la balise et le bout de l'itinéraire, au milieu de la cour ; la conduite assistée s'arrête 4,2 m avant, le
     tracteur vers z = 34,7 et sa remorque vers z = 27,5, le long de la grande porte ; depot, la place où on la dételle
     (le milieu de son tandem) ; chariot, la place du chariot élévateur, au nord de la porte, tourné vers le sud ; stock,
     les six places des palox dans le hangar, près de la ligne d'habillage, en trois rangs de deux, l'un sur l'autre (le
     milieu du palox au sol ; y : posé sur le sol ou sur un autre ; h : le cap du chariot qui le pose, fourches vers la ligne). */
  lieux.remorque = { x: -94.5, z: -22, h: 0, approche: { x: -90, z: -4.8 } };
  // Le reste du temps, elle est rangée vide sous le hangar, dans la troisième travée, le timon vers la cour (Teddy,
  // 26/11/2026 : « pas tout le temps dehors, rangée près du carport ») : elle ne sort devant le domaine que pour la
  // mission 3 (Marc la prépare). Sa boîte : x de -63,4 à -61,0, z de -88,7 à -82,4 (le broyeur commence à -89).
  lieux.remorque.range = { x: -62.2, z: -85.4, h: 0 };
  // Au retour de l'imprimerie (mission 3), la remorque des bouteilles habillées se pose au chai : dans la cour, juste
  // derrière le portail, dans l'axe de l'allée, le timon vers le chai et la maison (chai : le milieu de son tandem ; arret :
  // la balise, sur l'allée ; le tracteur avance tout seul pour l'y poser, puis on la dételle)
  lieux.remorque.chai = { x: -90, z: -46, h: Math.PI, arret: { x: -90, z: -42 } };
  {
    const X = DX_EN;
    lieux.entrepot = {
      arret: { x: 179 + X, z: 38.9, h: 0 },
      depot: { x: 179 + X, z: 27.5, h: 0 },
      chariot: { x: 174.2 + X, z: 21.5, h: 0 },
      stock: [26.0, 27.6, 29.2].flatMap(z => [0, 0.78].map(y => ({ x: 165.4 + X, y, z, h: -Math.PI / 2 }))),
      figurant: { x: 172.9 + X, z: 23.4, h: Math.PI / 2 },
      porte: { x: 172.1 + X, z: (EN.p0 + EN.p1) / 2, rot: Math.PI / 2 },
      ligne: { camera: { x: 169.9 + X, y: 2.5, z: 31.0 }, centre: { x: EN.LX + X, y: 1.0, z: 26.6 } },
      bouteille: { x: EN.LX + X, y: 0.9, z: 29.65 },
      zone: { x0: EN.x0 + X, z0: EN.z0, x1: EN.x1 + X, z1: EN.z1 },
      // le lendemain de la livraison (mission 3), la remorque rechargée des palox habillés, tournée vers la sortie, au
      // fond de la cour (retour) ; arrivee : la balise en venant la chercher (on s'arrête à l'entrée de la cour) ; virage :
      // la manœuvre avant de reculer sur l'anneau (le tracteur va se mettre en travers à l'est de la cour)
      retour: { x: 179 + X, z: 40, h: Math.PI }, arrivee: { x: 179 + X, z: 21 }, virage: [182.7 + X, 24.5, Math.PI / 2],
    };
  }
  // les bureaux de Solumatic (solumatic.js) : devant la porte d'entrée (façade est), dehors et dedans ; le cap pour entrer
  // (vers l'ouest) ; son vantail (gestes.js : passer) ; ceux qui y travaillent (leur place, leur rôle) ; les cloisons (pour
  // la caméra, et pour savoir qui l'on voit) ; le baby-foot d'Atlas
  // (essais : le site et sa route, tourSolu ; la devanture d'ouest en est ; la place où Romane fume, devant l'entrée)
  lieux.solumatic = { dehors: { x: SOLU.x1 + 1.75, z: ENTREE.z }, seuil: { x: SOLU.x1 + 0.15, z: ENTREE.z }, dedans: { x: SOLU.x1 - 1.3, z: ENTREE.z }, cap: -Math.PI / 2, battant: { obj: za.porteSolu, a: 1.45 }, gens: za.gens, murs: za.murs, portes: za.portes, babyfoot: za.babyfoot,
    site: SITE, tour: tourSolu, devanture: za.devanture, fumeur: { x: SOLU.x1 + 1.9, z: ENTREE.z - 2.0 }, cendrier: { x: SOLU.x1 + 1.3, z: ENTREE.z - 2.4 },
    reperes: [{ id: 'rue-coteaux', nom: 'Allée des Coteaux', genre: 'rue', x: SITE.ax, z: 23, a: -Math.PI / 2 }] }; // (le GPS, gps.js : l'allée, 27/12/2026)
  lieux.jardin = za.jardin; // (le jardin du Presbytère : jardin.js)
  // les collisions qui attendaient que les herbes soient semées : la devanture du laboratoire, l'entrepôt et sa cour
  for (const f of plusTard) f();
  plusTard.length = 0; // (faites : leurs fermetures retenaient les listes de géométries de chaque constructeur)

  /* ------------------------------------------------------------ réglages selon la qualité, mise à jour par image */
  let herbeLoin = 70, vigneLoin = 60, parcelleLoin = 90, dernierX = 1e9, dernierZ = 1e9, decorLoin = Infinity, decorCache = false;
  function regler(q) {
    herbeLoin = q.herbe; vigneLoin = q.vigne; parcelleLoin = q.parcelle; UNI.uHerbe.value = q.herbe;
    for (const h of herbes) h.im.count = Math.max(1, Math.round(h.n * q.herbeN));
    ao.material.opacity = q.ombres ? 0.85 : 1;
    // (27/12/2026, le palier minimal : un quartier du décor tout entier derrière la brume, couleur de brume, n'est plus
    // dessiné ; aux autres paliers il l'est jusqu'au bout de la caméra, sa silhouette sur le ciel comprise)
    decorLoin = q.nom === 'minimal' ? q.brume[1] * 1.05 : Infinity;
    if (decorLoin === Infinity && decorCache) for (const m of bati.decor) m.visible = true; // (en quittant le palier minimal seulement)
    decorCache = decorLoin < Infinity;
    dernierX = 1e9;
  }
  // n'affiche que l'herbe proche, simplifie les vignes lointaines ; ne refait le tri que si la caméra a bougé de 2 m
  function maj(cx, cz) {
    if (Math.abs(cx - dernierX) + Math.abs(cz - dernierZ) < 2) return;
    dernierX = cx; dernierZ = cz;
    ligne.voir(cx, cz); // l'intérieur de l'entrepôt et ses bouteilles : de près seulement
    // (les sarments fins de la vigne au repos, de près seulement : au-delà de 50 m, ils ne font plus qu'une fraction de
    // pixel et coûtent leur triangle ; la géométrie simplifiée couvre la même part du rang)
    const vf = Math.min(vigneLoin, 30) + 21, d2 = (herbeLoin + 34) * (herbeLoin + 34), v2 = vf * vf;
    for (const h of herbes) h.im.visible = (h.x - cx) * (h.x - cx) + (h.z - cz) * (h.z - cz) < d2;
    if (decorLoin < Infinity) for (const m of bati.decor) { const b = m.geometry.boundingBox, dx = Math.max(b.min.x - cx, 0, cx - b.max.x), dz = Math.max(b.min.z - cz, 0, cz - b.max.z); m.visible = dx * dx + dz * dz < decorLoin * decorLoin; }
    for (const m of proches.maillages) { const c = m.geometry.boundingSphere.center, r = m.geometry.boundingSphere.radius + (m.userData.portee || 45); lod.montrer(m, (c.x - cx) * (c.x - cx) + (c.z - cz) * (c.z - cz) < r * r); }
    for (const p of vignes) {
      // distance de la caméra à la parcelle : au-delà, un seul maillage pour toute la parcelle
      const q = p.q, dx = Math.max(q.x0 - cx, 0, cx - q.x1), dz = Math.max(q.z0 - cz, 0, cz - q.z1), proche = dx * dx + dz * dz < parcelleLoin * parcelleLoin;
      // (les échanges en fondu, lod.js : la parcelle entière, puis chaque bloc, dont la forme fine et la forme simple ont
      // chacune leur maillage, sur les mêmes matrices et les mêmes couleurs)
      if (!p.E) { p.E = lod.echange(p.blocs.map(v => v.im), p.loin); for (const v of p.blocs) doubler(v); p.E.vu = !proche; }
      const change = p.E.vu !== proche;
      if (change || proche) for (const v of p.blocs) {
        const fine = (v.x - cx) * (v.x - cx) + (v.z - cz) * (v.z - cz) < v2;
        if (p.E.actif || change) { if (v.E.actif) lod.finir(v.E); if (!p.E.actif) { v.E.vu = fine; v.E.u = fine ? 2 : 0; } }
        else lod.aller(v.E, fine);
      }
      if (change) { if (!p.E.actif) p.E.fins = p.blocs.map(v => (v.E.vu ? v.im : v.im2)); for (const v of p.blocs) (v.E.vu ? v.im2 : v.im).visible = false; lod.aller(p.E, proche); }
    }
  }
  // la forme simple d'un bloc de vigne (sans ses sarments fins) : un maillage de plus, aucun tampon de plus
  function doubler(v) {
    const a = v.im, b = v.im2 = new THREE.InstancedMesh(vignes.simple, a.material, 0);
    b.instanceMatrix = a.instanceMatrix; b.instanceColor = a.instanceColor; b.count = a.count; b.boundingSphere = a.boundingSphere;
    b.castShadow = a.castShadow; b.receiveShadow = true; b.renderOrder = a.renderOrder; b.name = a.name + ', simple'; b.customDepthMaterial = a.customDepthMaterial;
    b.matrixAutoUpdate = false; b.visible = false; a.geometry = vignes.fine;
    scene.add(b); porteurs.push(porteur(b, v.b)); v.E = lod.echange([a], b);
  }

  // Élagage fin de la passe d'ombre : ne garde que les blocs dont la boîte, vue depuis le soleil, touche
  // le cadre d'ombre (les sphères englobantes de three.js en laissent passer deux fois trop, soleil bas oblige)
  const LX = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), SOLEIL).normalize(), LY = new THREE.Vector3().crossVectors(SOLEIL, LX);
  function ombres(t, b, bh) {
    for (const p of porteurs) {
      const dx = p.cx - t.x, dy = p.cy - t.y, dz = p.cz - t.z;
      const ru = p.hx * Math.abs(LX.x) + p.hz * Math.abs(LX.z), rv = p.hx * Math.abs(LY.x) + p.hy * Math.abs(LY.y) + p.hz * Math.abs(LY.z);
      p.obj.castShadow = Math.abs(dx * LX.x + dz * LX.z) < b + ru && Math.abs(dx * LY.x + dy * LY.y + dz * LY.z) < bh + rv;
    }
  }

  activerDalles(); // le monde est construit : les pieds et les roues se posent désormais sur les dalles (relief.js)
  return { cave: caves.visite, ciel, panorama: leCiel.panorama, soleil: soleilL, hemi, carte, plan, lieux, noel, hiver, repeindreDomaine: r => atlas.repeindre(r), panneaux: [enseignes], regler, maj, ombres, nuit, porteBureau: chai.porte, interieurBureau: chai.interieur, portableBureau: chai.portable, decorPortes: DECOR4.maillages, parvis4: PARVIS4, porteChai: chai.porteChai, halleChai: chai.halle, moulin, vignes, traiter, retraiter, tailler, ligne, porteSolu: za.porteSolu, toitSolu: za.toitSolu, interieurSolu: za.interieurSolu, vitresSolu: za.vitresSolu, tunnel, eglise, cooperative, souterrain };
}
