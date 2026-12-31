// Paliers de qualité, choisis tout seuls : une première estimation (écran tactile ou non), puis la mesure du coût réel
// d'une image pendant l'accueil (rendu synchronisé), puis une résolution qui s'adapte en continu.
// ?qualite=faible|moyen|haut|ultra force un palier (essais).
import * as THREE from 'three';
import { UNI, BRUIT, CAILLOUX, GRAIN, niveauRelief, BRUME_PLEINE } from './modeles.js';
import { SOLEIL } from './monde.js';

export const QUALITES = {
  // (27/12/2026, le lot du moteur) le palier « très faible » : un téléphone de quelques années à bout de souffle, un portable
  // de bureau sans carte graphique, un rendu logiciel. Rien de plus que le palier faible, de moins : l'image jamais au-dessus
  // d'un pixel par point d'écran et jusqu'à la moitié, la brume à 180 m (la caméra s'arrête à 292 m au lieu de 460 : moins de
  // quartiers à dessiner), l'herbe à 22 m, les gens à 60 m, les quartiers en silhouette dès 60 m (lod.js, DETAIL). La sonde y
  // descend seule ; on n'y démarre que sur un rendu logiciel. ?qualite=minimal
  minimal: { nom: 'minimal', bas: true, ratioMax: 1, ratioMin: 0.5, ombres: null, ombreTaille: 0, boite: 0, ombrePas: 0, herbe: 22, herbeN: 0.25, vigne: 12, parcelle: 30, brume: [45, 180], loin: 60, tache: 0.62, aniso: 1, persos: 60, post: 0 },
  // téléphone modeste : pas de carte d'ombre (ombres de contact à la place), herbe proche et clairsemée
  faible: { nom: 'faible', bas: true, ratioMax: 1.25, ratioMin: 0.6, ombres: null, ombreTaille: 0, boite: 0, ombrePas: 0, herbe: 36, herbeN: 0.5, vigne: 20, parcelle: 45, brume: [75, 300], loin: 90, tache: 0.62, aniso: 1, persos: 100, post: 0 },
  // téléphone moyen : ombres 1024 filtrées à 4 lectures, recalculées une image sur deux
  moyen: { nom: 'moyen', ratioMax: 1.6, ratioMin: 0.75, ombres: 'pcf', ombreTaille: 1024, boite: 72, ombrePas: 2, herbe: 58, herbeN: 0.85, vigne: 55, parcelle: 75, brume: [90, 360], loin: 130, tache: 0.45, aniso: 2, persos: 140, post: 1 },
  // ordinateur ou téléphone puissant : ombres 2048 à chaque image (douces sur ordinateur), herbe jusqu'à 95 m
  haut: { nom: 'haut', ratioMax: 2, ratioMin: 1, ombres: 'soft', ombreTaille: 2048, boite: 96, ombrePas: 1, herbe: 95, herbeN: 1, vigne: 95, parcelle: 120, brume: [110, 430], loin: 200, tache: 0.36, aniso: 4, persos: 200, post: 3 },
  // ordinateur qui a de la marge (24/12/2026 ; la sonde y monte toute seule, jamais sur téléphone) : la carte d'ombre deux
  // fois plus fine (4096, des texels de 2,9 cm au lieu de 4,7) sur un cadre plus large, tout affiché plus loin, le bruit
  // des matières filtré à 8, l'occlusion ambiante du post-traitement (rendu.js)
  ultra: { nom: 'ultra', ratioMax: 2, ratioMin: 1, ombres: 'soft', ombreTaille: 4096, boite: 120, ombrePas: 1, herbe: 125, herbeN: 1, vigne: 125, parcelle: 160, brume: [125, 480], loin: 260, tache: 0.36, aniso: 8, persos: 260, post: 4 },
};
// jusqu'où la caméra dessine dehors : là où la brume est pleine à toute hauteur (modeles.js), et un peu de marge
export const boutDeVue = q => q.brume[1] * BRUME_PLEINE + 40;
// post : le niveau du post-traitement (rendu.js) : 0 rien, 1 halo, étalonnage et vignette, 2 la netteté en plus, 3
// ce qui lit la profondeur en plus (l'occlusion ambiante...), 4 le même, plus fin. Sur téléphone, le post-traitement ne sert qu'au palier haut (appliquer).
// (bas : les paliers sans carte d'ombre ni relief des matières, minimal et faible ; ce qui disait « au palier faible » le lit)
const ORDRE_Q = ['minimal', 'faible', 'moyen', 'haut', 'ultra'], I_FAIBLE = 1, REMONTEE = 30;
// un rendu logiciel (pas de carte graphique, ou son pilote refusé par le navigateur : SwiftShader, llvmpipe, « Basic Render
// Driver ») : chaque pixel est calculé par le processeur, on part du palier le plus bas
export function renduLogiciel(gl) {
  try {
    const e = gl.getExtension('WEBGL_debug_renderer_info'), nom = String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
    return /swiftshader|llvmpipe|software|basic render|softpipe/i.test(nom);
  } catch (_) { return false; }
}
// un appareil modeste : quatre cœurs ou moins, 2 Go de mémoire ou moins (sur téléphone : le palier faible d'emblée, et pas
// d'anticrénelage, main.js)
export const appareilModeste = () => (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 2;

export class Paliers {
  // c : { renderer, scene, camera, monde, tactile, mesures, redimensionner(), regler(q) : réglages propres au jeu (main.js) }
  constructor(c) {
    this.c = c;
    this.dpr = window.devicePixelRatio || 1;
    { const nq = new URLSearchParams(location.search).get('qualite'); this.forcee = nq !== null && Object.hasOwn(QUALITES, nq) ? QUALITES[nq] : null; } // (?qualite=constructor ne doit pas bloquer le démarrage)
    // (27/12/2026) un rendu logiciel : minimal ; un ordinateur modeste part du palier moyen, comme un téléphone (au palier haut,
    // il passait ses premières secondes à recompiler tous les shaders en redescendant ; s'il a de la marge, la sonde le monte)
    this.logiciel = renduLogiciel(c.renderer.getContext());
    this.q = this.forcee || (this.logiciel ? QUALITES.minimal : c.tactile ? (appareilModeste() ? QUALITES.faible : QUALITES.moyen) : appareilModeste() ? QUALITES.moyen : QUALITES.haut);
    // Sur un écran d'ordinateur haute densité, l'anticrénelage (main.js) part d'un rapport de 1,5 : à coût égal, moins de
    // pixels anticrénelés scintillent bien moins que plus de pixels sans (banc crenelage, M1, palier haut : 1,5 et MSAA
    // 10,6 ms de carte graphique et un scintillement de 0,59 ; 2 sans MSAA 13,3 ms et 0,83 ; 2 avec 16,3 ms). La sonde et la
    // résolution adaptative le montent ensuite s'il reste de la marge (jusqu'au ratioMax du palier), ou le baissent.
    this.depart = c.renderer.getContext().getContextAttributes().antialias && !c.tactile && this.dpr >= 1.5 ? 1.5 : Infinity;
    this.ratio = Math.min(this.dpr, this.q.ratioMax, this.depart); this.ratioMaxEff = Math.min(this.dpr, this.q.ratioMax);
    c.renderer.setPixelRatio(this.ratio);
    this.pret = false; this.nCompil = 0;
    // sonde : coût réel d'une image, mesuré pendant l'accueil ; dyn : résolution adaptative ensuite
    this.sonde = { n: 0, v: [], tours: 0, finie: !!this.forcee };
    this.dyn = { n: 0, bon: 0, essai: 0, bloque: 0, lent: 0, alerte: 0, calme: 0, haut: -1, marge: 0, remonte: false, ferme: false }; // (haut, marge, remonte, ferme : la remontée, adapter)
    this.px = new Uint8Array(4);
  }

  appliquer(q) {
    this.q = q;
    const { renderer, scene, monde, tactile } = this.c, S = monde.soleil, sm = renderer.shadowMap;
    const avant = sm.enabled ? sm.type : -1;
    // (le niveau des effets du décor, modeles.js : il ne change qu'avec le type d'ombre, qui recompile déjà tout)
    niveauRelief(q.bas ? 0 : tactile ? 1 : 2);
    sm.enabled = !!q.ombres;
    // ombres douces à 16 lectures sur ordinateur seulement ; sur téléphone, « haut » garde le filtre à 4 lectures du
    // palier moyen : moins de calcul par pixel, et pas de recompilation de tous les shaders quand la sonde monte d'un palier
    // (31/12/2026) sur ordinateur, « moyen » garde le programme des ombres douces, à 4 lectures (un rayon négatif, modeles.js) :
    // descendre d'un palier ne recompile plus rien
    sm.type = tactile ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
    S.castShadow = !!q.ombres;
    if (q.ombres) {
      if (S.shadow.mapSize.x !== q.ombreTaille) { S.shadow.mapSize.set(q.ombreTaille, q.ombreTaille); if (S.shadow.map) { S.shadow.map.dispose(); S.shadow.map = null; } }
      // Soleil bas : un cadre carré dans le repère de la lumière couvrirait une bande de sol 2,4 fois plus
      // longue dans l'axe du soleil. On le resserre en hauteur : emprise au sol à peu près carrée,
      // texels plus fins et moins d'objets à dessiner dans la carte d'ombre.
      const c = S.shadow.camera, b = q.boite / 2, bh = b * SOLEIL.y + 3;
      S.shadow.radius = (q.ombres === 'soft' ? 1 : -1) / q.boite; // (la largeur du cadre : les ombres douces de modeles.js comptent en mètres)
      c.left = -b; c.right = b; c.top = bh; c.bottom = -bh; c.updateProjectionMatrix();
      sm.needsUpdate = true;
    } else if (S.shadow.map) { S.shadow.map.dispose(); S.shadow.map = null; } // (au palier faible, la carte d'ombre rendue à la carte graphique ; three.js la refait si l'on remonte)
    if (avant !== (sm.enabled ? sm.type : -1)) {
      scene.traverse(o => { if (o.material) for (const m of [].concat(o.material)) m.needsUpdate = true; });
      this.compiler();
    }
    scene.fog.near = q.brume[0]; scene.fog.far = q.brume[1];
    UNI.uLoin.value = q.loin; UNI.uFin.value = Math.max(0, Math.min(2, ORDRE_Q.indexOf(q.nom) - I_FAIBLE)); // (modeles.js : le relief simulé le plus fin, pas au palier faible)
    // filtrage anisotrope du bruit des matières (sol vu de biais) : jusqu'à 4 lectures de plus par texture, réservé aux appareils puissants
    for (const t of [BRUIT, CAILLOUX, GRAIN]) if (t.anisotropy !== q.aniso) { t.anisotropy = q.aniso; t.needsUpdate = true; }
    monde.regler(q);
    this.c.regler(q);
    // (le post-traitement : sur téléphone, seulement au palier haut ; sa netteté suit le rapport de pixels)
    // (post 3 et 4 lisent la profondeur : sur ordinateur seulement)
    this.c.rendu.regler(q.bas || (tactile && q.nom !== 'haut') ? QUALITES.faible : tactile ? { ...q, post: 2 } : q); this.c.rendu.nettete(this.ratio, this.dpr);
    this.ratioMaxEff = Math.min(this.dpr, q.ratioMax);
    if (this.ratio > this.ratioMaxEff) this.changerRatio(this.ratioMaxEff);
  }
  // Compilation des shaders en tâche de fond (KHR_parallel_shader_compile) : l'accueil s'affiche tout de suite
  // et la page ne gèle pas ; l'image 3D apparaît quand tout est prêt (et après un changement de palier).
  compiler() {
    const n = ++this.nCompil, m = this.c.mesures;
    this.pret = false;
    const fin = () => { if (n === this.nCompil) { this.pret = true; if (!m.pret) m.pret = Math.round(performance.now()); } };
    this.c.renderer.compileAsync(this.c.scene, this.c.camera).then(fin, fin);
    // filet de sécurité : sur certains appareils la compilation en tâche de fond ne signale jamais sa fin
    // (28/12/2026 ; au démarrage, la maquette couvre tout et la page vit : on attend vraiment la fin. À 2,5 s, un téléphone
    // n'avait pas fini, et le premier dessin attendait le reste d'un bloc, l'accueil gelé)
    setTimeout(fin, n === 1 ? 9000 : 2500);
  }
  changerRatio(r) {
    r = Math.round(r * 100) / 100;
    if (r === this.ratio) return;
    this.ratio = r; this.c.renderer.setPixelRatio(r); this.c.redimensionner(); this.efface = true; this.c.rendu.nettete(r, this.dpr);
  }
  // l'écran a changé (zoom du navigateur, fenêtre passée sur un autre écran) : le rapport de pixels relu
  ecran() {
    const dpr = window.devicePixelRatio || 1;
    if (dpr === this.dpr) return;
    this.dpr = dpr; this.ratioMaxEff = Math.min(dpr, this.q.ratioMax);
    const r = Math.round(Math.min(this.ratio, this.ratioMaxEff) * 100) / 100;
    if (r !== this.ratio) { this.ratio = r; this.c.renderer.setPixelRatio(r); }
    this.c.rendu.nettete(this.ratio, dpr); // (la netteté suit l'écran : rendu.js)
  }
  // attend que la carte graphique ait tout dessiné (lecture d'un pixel)
  attendreGPU() { const gl = this.c.renderer.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, this.px); }
  // coût réel d'une image : rendu, plus l'attente de la carte graphique
  mesurer(rendre) {
    this.attendreGPU(); // vide la file de la carte graphique
    const t = performance.now();
    rendre();
    this.attendreGPU();
    return performance.now() - t;
  }
  // la sonde, pendant l'accueil : vise environ 12 ms par image ; monte d'un palier s'il reste beaucoup de marge,
  // descend si c'est trop lourd, sinon règle la résolution
  sonder(rendre) {
    const s = this.sonde, q = this.q;
    s.v.push(this.mesurer(rendre));
    // (27/12/2026) Bien trop lourd : on n'attend pas seize images de plus de 70 ms (plus d'une seconde figée, et autant au
    // palier d'en dessous). Trois de suite suffisent : un palier de moins, deux au-delà de 140 ms (jamais sous « faible » d'un
    // coup : le palier minimal se gagne à la mesure suivante), et la sonde repart.
    if (s.v.length === 3 && ORDRE_Q.indexOf(q.nom) > I_FAIBLE && Math.min(s.v[0], s.v[1], s.v[2]) > 70) {
      const i = ORDRE_Q.indexOf(q.nom), ms = Math.min(s.v[0], s.v[1], s.v[2]);
      s.v = []; s.n = 0;
      this.c.mesures.sonde = (this.c.mesures.sonde || '') + q.nom + ' ' + ms.toFixed(0) + ' ms (vite) ; ';
      this.appliquer(QUALITES[ORDRE_Q[Math.max(I_FAIBLE, i - (ms > 140 ? 2 : 1))]]);
      return;
    }
    if (s.v.length < 16) return;
    const v = s.v.sort((a, b) => a - b), ms = v[v.length >> 1], i = ORDRE_Q.indexOf(q.nom);
    s.v = []; s.n = 0; s.tours++;
    this.c.mesures.sonde = (this.c.mesures.sonde || '') + q.nom + ' ' + ms.toFixed(1) + ' ms ; ';
    let cible = q;
    // (le palier ultra : sur ordinateur seulement, quand le palier haut laisse plus de la moitié du temps d'une image ; il
    // redescend dès qu'il n'en laisse plus assez)
    if (ms < (q.bas ? 5 : 6.5) && i < (this.c.tactile ? 3 : 4) && s.tours < 3 && !this.logiciel) cible = QUALITES[ORDRE_Q[i + 1]];
    else if (ms > (q.nom === 'ultra' ? 13 : q.nom === 'haut' ? 15 : 22) && i > 0) cible = QUALITES[ORDRE_Q[i - 1]];
    else this.changerRatio(Math.max(q.ratioMin, Math.min(this.ratioMaxEff, this.ratio * Math.sqrt(12 / Math.max(ms, 1)))));
    if (cible !== q) { this.appliquer(cible); if (s.tours < 4) return; }
    s.finie = true;
  }
  // Résolution adaptative. Toutes les 2 s, on mesure le vrai coût d'une image (calcul + rendu + attente de la
  // carte graphique). On ne se fie pas à l'intervalle entre deux images : un téléphone en économie d'énergie
  // bride l'affichage à 30 images/s sans que le jeu soit trop lourd, et la qualité tombait au minimum.
  adapter(cout) {
    const d = this.dyn, q = this.q;
    if (this.forcee || !this.sonde.finie) return;
    this.c.mesures.dernier = Math.round(cout * 10) / 10;
    d.bloque = Math.max(0, d.bloque - 1);
    // (une seule mesure lente ne suffit pas : l'enregistrement de la partie ou le ramasse-miettes tombent parfois dessus,
    // et la netteté baissait pour rien ; la suivante vient 2 s après)
    if (cout > 20 && !d.alerte) { d.alerte = 1; d.calme = 0; d.bon = 0; return; }
    const r0 = this.ratio, q0 = this.q;
    if (cout > 20) {
      d.bon = 0;
      if (d.essai > 0) { d.bloque = 15; d.essai = 0; } // la dernière hausse était de trop : on n'y revient pas tout de suite
      if (this.ratio > q.ratioMin + 0.01) this.changerRatio(Math.max(q.ratioMin, this.ratio * 0.87));
      else if (++d.lent >= 3 && ORDRE_Q.indexOf(q.nom) > 0) {
        const i = ORDRE_Q.indexOf(q.nom);
        // (la remontée, plus bas : on retient d'où l'on descend ; redescendre après être remonté la ferme pour la séance)
        if (d.remonte) d.ferme = true; else if (i > d.haut) d.haut = i;
        d.lent = 0; d.marge = 0; this.appliquer(QUALITES[ORDRE_Q[i - 1]]);
      }
    } else {
      d.lent = 0;
      d.essai = Math.max(0, d.essai - 1);
      if (cout < 12) { if (++d.bon >= 2 && d.bloque <= 0 && this.ratio < this.ratioMaxEff - 0.01) { this.changerRatio(Math.min(this.ratioMaxEff, this.ratio * 1.1)); d.bon = 0; d.essai = 2; } }
      else d.bon = 0;
      d.alerte = 0;
      // La remontée (31/12/2026, l'audit du moteur : un passage lourd faisait descendre le palier pour toute la séance). Une
      // règle prudente : seulement vers un palier d'où l'on est descendu en jeu (jamais plus haut que ce que la sonde avait
      // choisi : ses programmes ont déjà servi), seulement là où rien ne se recompile (memeProgrammes), la résolution revenue
      // à son maximum, et la marge que la sonde demande pour monter (5 ou 6,5 ms) tenue REMONTEE mesures de suite (trois
      // minutes au calme) ; redescendre après une remontée la ferme jusqu'au rechargement : jamais d'aller-retour.
      const i = ORDRE_Q.indexOf(q.nom);
      if (i < d.haut && !d.ferme && cout < (q.bas ? 5 : 6.5) && this.ratio >= this.ratioMaxEff - 0.01 && this.memeProgrammes(i, i + 1)) {
        if (++d.marge >= REMONTEE) { d.marge = 0; d.remonte = true; this.c.mesures.remontee = (this.c.mesures.remontee || '') + ORDRE_Q[i + 1] + ' ; '; this.appliquer(QUALITES[ORDRE_Q[i + 1]]); }
      } else d.marge = 0;
    }
    // (rien n'a changé trois fois de suite : la mesure, qui fait attendre la carte graphique, s'espace à 6 s)
    d.calme = this.ratio === r0 && this.q === q0 && cout <= 20 ? d.calme + 1 : 0;
  }
  // deux paliers qui partagent leurs programmes (appliquer ne recompile que si la carte d'ombre s'allume ou s'éteint : minimal et
  // faible d'un côté, moyen, haut et ultra de l'autre ; le type d'ombre et le relief des matières ne dépendent que de l'appareil)
  memeProgrammes(a, b) { return !QUALITES[ORDRE_Q[a]].ombres === !QUALITES[ORDRE_Q[b]].ombres; }
  // dessine une image du jeu : les premières compilent les shaders, puis la sonde mesure, ensuite la résolution s'adapte
  // (une image mesurée toutes les 120). tDebut : début du calcul de l'image (pour compter le calcul avec le rendu)
  rendreImage(rendre, tDebut) {
    this.efface = false;
    if (!this.sonde.finie && ++this.sonde.n > 24) this.sonder(rendre);
    else if (this.sonde.finie && !this.forcee && ++this.dyn.n >= (this.dyn.calme >= 3 ? 360 : 120)) { this.dyn.n = 0; const calc = performance.now() - tDebut; this.adapter(calc + this.mesurer(rendre)); }
    else rendre();
    // (la résolution vient de changer : le canevas retaillé est effacé, on le redessine avant qu'il ne s'affiche vide)
    if (this.efface) { this.efface = false; if (this.pret) rendre(); }
  }
  // impose un palier (essais) : coupe la sonde et la résolution adaptative
  forcer(nom) {
    if (!Object.hasOwn(QUALITES, nom)) return;
    this.forcee = QUALITES[nom]; this.sonde.finie = true;
    this.appliquer(this.forcee); this.changerRatio(Math.min(this.dpr, this.forcee.ratioMax, this.depart));
  }
}
