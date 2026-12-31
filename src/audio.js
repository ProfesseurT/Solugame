// Sons composés en code (Web Audio), sans aucun fichier : moteur du tracteur en plusieurs couches,
// roulement selon le sol, pas, ambiance du village (vent, oiseaux le jour et la chouette la nuit, rumeur de la place),
// les airs composés de la radio (deux morceaux originaux et un indicatif), sons du téléphone, bruitages ; les portes ouvertes (mission 4,
// portes.js) : la foule dans la cour et la sono (« Noël au Clos », un air original ; le soir, « Le Bal du Clos »).
// Léger pour un téléphone : peu de nœuds permanents (le moteur et la rumeur ne sont branchés que
// quand ils servent), notes groupées dans un seul filtre, et tout le son est mis en pause quand il est
// coupé ou que la page est cachée. Rien n'est programmé quand le son est coupé.
// La vraie musique (musique.js, 29/11/2026) : les stations de la radio (musette, électro, rock) et la sono des portes
// ouvertes jouent des morceaux libres de droits, en flux, par le même chemin que les airs composés (le filtre de la radio,
// le haut-parleur qui s'éloigne) ; quand les fichiers ne viennent pas, ces airs reprennent.
import { borne } from './outils.js';
import { Lecteur, STATIONS, base as baseMusique, forcerBase, MORCEAUX, tirer } from './musique.js';
let ctx = null, maitre, musique, sfx, amb, ambF = null, kNeige = 0, bruitBuf, grainsBuf;
let actif = true, radio = false, prochaine = 0, pas = 0, segment = 0;
// la radio joue quand on est dans un véhicule, sauf si le joueur l'a coupée (choix gardé d'une partie à l'autre) ; sa
// station aussi (musique.js : STATIONS ; une station qui n'existe plus, « Radio Sarment » gardée d'une vieille partie : la
// première)
let dansVehicule = false, radioCoupee = false;
const CLE_STATION = 'tournee-generale-station';
let station = (() => { try { return localStorage.getItem(CLE_STATION); } catch (_) { return null; } })();
if (!STATIONS.some(s => s.id === station)) station = STATIONS[0].id;
// les deux lecteurs (créés avec le contexte) ; synth : la radio joue ses airs composés ; tEchec : quand un fichier n'est
// pas venu (2 min sans réessayer) ; sonoProche : la sono de la fête joue un vrai morceau (la radio se tait : un seul à la
// fois) ; annonce : un morceau de la radio commence (hud.js montre le bandeau)
let LR = null, LS = null, synth = false, tEchec = -1e9, sonoProche = false, annonce = 0;
const musiqueDispo = () => baseMusique() !== null && performance.now() - tEchec > 120000;
const radioReelle = () => musiqueDispo();
// force : une autre station (un autre morceau tout de suite) ; toujours : refaire même si rien n'a bougé
function majRadio(force = false, toujours = force) {
  const on = dansVehicule && !radioCoupee;
  if (on === radio && !toujours) return;
  radio = on;
  if (!ctx) return;
  musique.gain.setTargetAtTime(on ? 0.9 : 0, ctx.currentTime, 0.25);
  const reel = on && radioReelle();
  if (reel && !sonoProche && actif) LR.jouer(station, 0, force); else LR.arreter(); // (le son coupé : rien ne se charge)
  if (on && !reel && !synth) { pas = 0; segment = 0; prochaine = 0; } // à chaque mise en marche : l'indicatif
  synth = on && !reel;
}

const f = n => 440 * Math.pow(2, (n - 69) / 12);
const hasard = (a, b) => a + Math.random() * (b - a);

/* ---------------------------------------------------------------- les airs composés de la radio */
// 1. « Valse du Clos » : 16 mesures à trois temps, en croches ('-' : tenue, null : silence)
const MEL = [
  [76, '-', 81, '-', 84, 83], [81, '-', 76, '-', 72, '-'], [71, 72, 74, 76, 80, '-'], [83, '-', 80, '-', 76, '-'],
  [74, '-', 76, 77, 76, 74], [68, '-', 71, '-', 74, '-'], [72, 71, 72, 76, 81, '-'], [81, '-', '-', '-', null, null],
  [77, '-', 81, '-', 86, 84], [81, '-', 77, '-', 74, '-'], [76, '-', 81, '-', 84, '-'], [83, 81, 80, 81, 84, '-'],
  [83, '-', 80, '-', 76, '-'], [74, 76, 77, 76, 74, 71], [72, '-', 76, '-', 69, '-'], [69, '-', '-', '-', null, null],
];
const ACC = ['Am', 'Am', 'E7', 'E7', 'E7', 'E7', 'Am', 'Am', 'Dm', 'Dm', 'Am', 'Am', 'E7', 'E7', 'Am', 'Am'];
const ACCORDS = { Am: { b: [45, 40], c: [57, 60, 64] }, E7: { b: [40, 35], c: [56, 59, 62] }, Dm: { b: [38, 45], c: [57, 62, 65] } };
// 2. « Polka des sarments » (originale) : 16 mesures à deux temps, en croches, en ré majeur
const MEL2 = [
  [69, 74, 78, 81], [86, '-', 81, '-'], [79, 78, 76, 73], [76, '-', 69, '-'],
  [73, 76, 79, 81], [85, '-', 81, '-'], [78, 76, 74, 78], [74, '-', null, null],
  [71, 74, 79, 83], [83, 81, 79, 74], [78, 81, 86, 81], [78, '-', 74, '-'],
  [76, 78, 79, 76], [73, 76, 81, 79], [76, 79, 78, 76], [74, '-', '-', null],
];
const ACC2 = ['D', 'D', 'A7', 'A7', 'A7', 'A7', 'D', 'D', 'G', 'G', 'D', 'D', 'A7', 'A7', 'A7', 'D'];
const ACCORDS2 = { D: { b: [50, 45], c: [62, 66, 69] }, A7: { b: [45, 52], c: [61, 64, 67] }, G: { b: [43, 50], c: [62, 67, 71] } };
const VALSE = { mel: MEL, acc: ACC, accords: ACCORDS, croche: 0.18, temps: 6, style: 'valse' };
const POLKA = { mel: MEL2, acc: ACC2, accords: ACCORDS2, croche: 0.2, temps: 4, style: 'polka' };
// l'indicatif, puis chaque morceau deux fois
const PROGRAMME = ['indicatif', VALSE, VALSE, 'indicatif', POLKA, POLKA];

// enveloppe douce : attaque, tenue, relâche
function env(p, t, dur, vol) {
  p.setValueAtTime(0, t);
  p.linearRampToValueAtTime(vol, t + 0.015);
  p.setValueAtTime(vol, t + Math.max(0.02, dur - 0.05));
  p.linearRampToValueAtTime(0, t + dur);
}
// enveloppe percussive : attaque brève, décroissance exponentielle
function frappe(p, t, dur, vol) {
  p.setValueAtTime(0.0001, t);
  p.linearRampToValueAtTime(vol, t + 0.006);
  p.exponentialRampToValueAtTime(0.0001, t + dur);
}
// une note : un oscillateur, une enveloppe (filtre facultatif) ; renvoie l'oscillateur
const VOYELLES = [[730, 1090], [530, 1840], [570, 840], [300, 2250], [320, 870], [440, 1500]]; // (les deux premiers formants : a, é, o, i, ou, eu ; babil)
function note(freq, t, dur, type, vol, dest, filtre, perc) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  (perc ? frappe : env)(g.gain, t, dur, vol);
  if (filtre) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = filtre; o.connect(fl); fl.connect(g); }
  else o.connect(g);
  g.connect(dest); o.start(t); o.stop(t + dur + 0.03);
  return o;
}
// plusieurs oscillateurs dans un seul filtre et une seule enveloppe (moins de nœuds qu'une note chacun)
function voix(freqs, type, detune, t, dur, vol, dest, filtre, perc) {
  const g = ctx.createGain(), fl = ctx.createBiquadFilter();
  fl.type = 'lowpass'; fl.frequency.value = filtre; fl.connect(g); g.connect(dest);
  (perc ? frappe : env)(g.gain, t, dur, vol);
  for (let i = 0; i < freqs.length; i++) {
    const o = ctx.createOscillator();
    o.type = Array.isArray(type) ? type[i] : type; o.frequency.value = freqs[i];
    if (detune) o.detune.value = detune[i] || 0;
    o.connect(fl); o.start(t); o.stop(t + dur + 0.03);
  }
}
const DET_ACC = [-7, 7, 0], TYP_ACC = ['sawtooth', 'sawtooth', 'triangle'];
const accordeon = (n, t, dur) => voix([f(n), f(n), f(n - 12)], TYP_ACC, DET_ACC, t, dur, 0.045, musique, 2400);
const DET_CLA = [0, 6];
const clarinette = (n, t, dur) => voix([f(n), f(n)], 'square', DET_CLA, t, dur, 0.034, musique, 1700);
const accord = (ns, t, dur, perc) => voix([f(ns[0]), f(ns[1]), f(ns[2])], perc ? 'triangle' : 'square', null, t, dur, perc ? 0.07 : 0.022, musique, 1500, perc);

function jouerPas(seg, k, t) {
  const T = seg.temps, mes = Math.floor(k / T), p = k % T, m = seg.mel[mes][p];
  if (typeof m === 'number') {
    let d = 1;
    while (p + d < T && seg.mel[mes][p + d] === '-') d++;
    if (p + d === T && mes < seg.mel.length - 1 && seg.mel[mes + 1][0] === '-') d++;
    (seg.style === 'valse' ? accordeon : clarinette)(m, t, d * seg.croche * 0.96);
  }
  const a = seg.accords[seg.acc[mes]];
  if (seg.style === 'valse') {
    if (p === 0) note(f(a.b[mes % 2]), t, 0.3, 'triangle', 0.22, musique);
    if (p === 2 || p === 4) accord(a.c, t, 0.12);
  } else { // polka : basse sur les temps, accord pincé sur les contretemps
    if (p === 0 || p === 2) note(f(a.b[p === 0 ? 0 : 1]), t, 0.17, 'triangle', 0.24, musique);
    else accord(a.c, t, 0.16, true);
  }
}
// indicatif de la radio : on cherche la station, trois notes, un accord ; renvoie sa durée
function indicatif(t) {
  const s = bruit(t, 0.4, 500, 0.05, 'bandpass', musique);
  s.frequency.exponentialRampToValueAtTime(3500, t + 0.38);
  [79, 84, 88].forEach((n, i) => voix([f(n), f(n + 12)], ['triangle', 'sine'], null, t + 0.32 + i * 0.13, 0.32, 0.09, musique, 4000, true));
  voix([f(72), f(76), f(79)], TYP_ACC, DET_ACC, t + 0.74, 1.25, 0.05, musique, 2600);
  note(f(48), t + 0.74, 1.1, 'triangle', 0.22, musique);
  voix([f(91), f(96)], 'sine', null, t + 0.74, 1.3, 0.05, musique, 6000, true);
  return 2.5;
}
function planifier() {
  if (!ctx || !synth || !actif || ctx.state !== 'running') return;
  if (prochaine < ctx.currentTime) prochaine = ctx.currentTime + 0.05;
  while (prochaine < ctx.currentTime + 0.3) {
    const seg = PROGRAMME[segment % PROGRAMME.length];
    if (seg === 'indicatif') { prochaine += indicatif(prochaine); segment++; pas = 0; continue; }
    if (pas >= seg.mel.length * seg.temps) { segment++; pas = 0; continue; }
    jouerPas(seg, pas, prochaine);
    prochaine += seg.croche; pas++;
  }
}

/* ---------------------------------------------------------------- bruits */
// bruit blanc filtré, enveloppe percussive ; renvoie le filtre (pour le faire glisser)
function bruit(t, dur, freq, vol, type = 'lowpass', dest = sfx, buf = bruitBuf, debut = Math.random() * 1.5, rate = 1) {
  const s = ctx.createBufferSource(); s.buffer = buf; s.playbackRate.value = rate;
  const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = freq;
  const g = ctx.createGain(); frappe(g.gain, t, dur, vol);
  s.connect(fl); fl.connect(g); g.connect(dest); s.start(t, debut); s.stop(t + dur + 0.02);
  return fl;
}
function boucle(buf, debut) {
  const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.start(0, debut);
  return s;
}
function filtre(type, freq, q) { const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = freq; if (q) fl.Q.value = q; return fl; }
/* La valse du manège (manege.js), écrite pour le jeu : seize mesures à trois temps, en croches ; la mélodie (des demi-tons au-dessus
   du do du milieu ; null : tenue ou silence), l'accord de la mesure (la basse au premier temps, l'accord aux deux autres). */
let OM = null;
const VALSE_M = [
  [[7, null, 12, null, 16, null], 0], [[19, null, null, 17, 16, 14], 0], [[12, null, 14, null, 16, null], 5], [[17, null, 21, null, null, null], 5],
  [[19, null, 23, null, 17, null], 7], [[14, null, null, 16, 17, 14], 7], [[16, null, 19, null, 24, null], 0], [[19, null, null, null, 16, 17], 0],
  [[19, null, 12, null, 16, null], 0], [[21, null, null, 19, 18, 19], 9], [[17, null, 14, null, 21, null], 2], [[26, null, 24, 23, 21, null], 2],
  [[19, 21, 23, null, 14, 17], 7], [[24, null, 23, null, 21, null], 5], [[19, null, 17, 16, 14, 11], 7], [[12, null, null, null, 7, null], 0],
];
const ACCORDS_M = { 0: [0, 4, 7], 5: [0, 5, 9], 7: [-1, 2, 7], 9: [1, 4, 9], 2: [2, 6, 9] };
function tuyau(n, t, d, v, aigu) {
  const f0 = 261.63 * 2 ** (n / 12), g = ctx.createGain(); g.connect(OM.g);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.018); g.gain.setValueAtTime(v, t + Math.max(0.03, d - 0.03)); g.gain.linearRampToValueAtTime(0, t + d + 0.03);
  for (const [k, a, ty] of aigu ? [[1, 1, 'triangle'], [2.004, 0.42, 'square'], [4, 0.1, 'sine']] : [[1, 1, 'triangle'], [2, 0.3, 'triangle']]) { const o = ctx.createOscillator(), a0 = ctx.createGain(); o.type = ty; o.frequency.value = f0 * k; a0.gain.value = a * (ty === 'square' ? 0.3 : 1); o.connect(a0); a0.connect(g); o.start(t); o.stop(t + d + 0.05); }
}
function jouerManege(p, t, c) {
  const [m, ac] = VALSE_M[Math.floor(p / 6)], i = p % 6, A = ACCORDS_M[ac];
  if (m[i] !== null) { let l = 1; while (i + l < 6 && m[i + l] === null) l++; const d = Math.min(l, 4) * c * 0.9; tuyau(m[i], t, d, 0.11, true); if (l > 1) tuyau(m[i] - (ac === 7 || ac === 2 ? 3 : 4) - 12 + 12 * (m[i] > 18 ? 0 : 1), t, d * 0.9, 0.022, true); }
  if (i === 0) tuyau(ac - (ac > 4 ? 24 : 12), t, c * 1.5, 0.17, false);
  else if (i === 2 || i === 4) for (const n of A) tuyau(n, t, c * 0.62, 0.042, false);
}
function gain(v) { const g = ctx.createGain(); g.gain.value = v; return g; }
// un nœud branché seulement quand il sert : débranché un peu après s'être tu
function branchement(noeud, dest) {
  let branche = false, tm = 0;
  return on => {
    if (on) { clearTimeout(tm); tm = 0; if (!branche) { noeud.connect(dest); branche = true; } }
    // (débrancher de dest seulement : le bus du moteur part aussi vers l'écho du tunnel ; un disconnect() sans destination
    // le coupait de tout, le moteur se taisait 1,5 s après la sortie du tunnel ; Teddy, 09/12/2026)
    else if (branche && !tm) tm = setTimeout(() => { tm = 0; if (branche) { noeud.disconnect(dest); branche = false; } }, 1500);
  };
}

/* ---------------------------------------------------------------- moteur et roulement */
let M = null;           // les nœuds du tracteur
let moteurOn = false, tAllume = 0, rapportPrec = 0;
// roulement : filtre et volume du souffle, filtre et volume des graviers, selon le sol
const ROUL = {
  asphalte: { f: 320, g: 0.05, gf: 900, gg: 0 },
  paves: { f: 420, g: 0.045, gf: 700, gg: 0.07 },
  gravier: { f: 900, g: 0.035, gf: 2600, gg: 0.15 },
  herbe: { f: 520, g: 0.03, gf: 1500, gg: 0.04 },
  vigne: { f: 800, g: 0.05, gf: 1900, gg: 0.12 },
};
function creerMoteur() {
  const bus = gain(1), mg = gain(0);
  mg.connect(bus);
  // 1. le « teuf-teuf » : dent de scie grave hachée par une modulation
  const o1 = ctx.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = 30;
  const lp1 = filtre('lowpass', 280), am = gain(0.55);
  const lfo = ctx.createOscillator(); lfo.type = 'square'; lfo.frequency.value = 7;
  const lfoG = gain(0.45); lfo.connect(lfoG); lfoG.connect(am.gain);
  o1.connect(lp1); lp1.connect(am); am.connect(mg);
  // 2. le grondement sous la charge : harmonique carrée dans une bande
  const o2 = ctx.createOscillator(); o2.type = 'square'; o2.frequency.value = 60;
  const bp2 = filtre('bandpass', 520, 1.4), g2 = gain(0);
  o2.connect(bp2); bp2.connect(g2); g2.connect(mg);
  // 3. le souffle de l'échappement
  const nb = boucle(bruitBuf, 0.3), bp3 = filtre('bandpass', 1500, 0.8), g3 = gain(0);
  nb.connect(bp3); bp3.connect(g3); g3.connect(mg);
  // roulement : souffle des pneus, crépitement des graviers, raclement contre un mur
  const rs = boucle(bruitBuf, 1.1), rf = filtre('lowpass', 400), rg = gain(0);
  rs.connect(rf); rf.connect(rg); rg.connect(bus);
  const gs = boucle(grainsBuf, 0), gf = filtre('bandpass', 2000, 0.9), gg = gain(0);
  gs.connect(gf); gf.connect(gg); gg.connect(bus);
  const ff = filtre('bandpass', 1400, 3.5), fg = gain(0);
  rs.connect(ff); ff.connect(fg); fg.connect(bus);
  // Crissement des pneus en dérapage, refait (Teddy, 23/12/2026 : « un sifflement aujourd'hui, un peu bizarre ») : c'était
  // un triangle pur à 1,1 kHz qui ondulait à 9 Hz, une note sifflée. Un pneu qui crisse, c'est la gomme qui accroche et
  // lâche des centaines de fois par seconde : un son râpeux, riche et instable, pris dans un souffle. Deux dents de scie
  // sans rapport simple entre elles (560 et 790 Hz au repos), dont la hauteur tremble au hasard (le bruit, filtré sous
  // 22 Hz : plus de vibrato régulier), passées dans une bosse autour de 1,4 kHz ; le souffle de la gomme en deux bandes
  // larges (1,7 et 3,1 kHz) ; le tout dont le niveau frémit du même hasard. Jamais écouté par son auteur : jugé à l'oreille
  // par Teddy.
  const oc = ctx.createOscillator(); oc.type = 'sawtooth'; oc.frequency.value = 560;
  const oc2 = ctx.createOscillator(); oc2.type = 'sawtooth'; oc2.frequency.value = 790;
  const jl = filtre('lowpass', 22), jg = gain(2200), jg2 = gain(-3300), jl2 = filtre('lowpass', 9), ja = gain(9);
  rs.connect(jl); jl.connect(jg); jg.connect(oc.frequency); jl.connect(jg2); jg2.connect(oc2.frequency);
  const og1 = gain(0.26), og2 = gain(0.17), form = filtre('bandpass', 1400, 0.9);
  oc.connect(og1); og1.connect(form); oc2.connect(og2); og2.connect(form);
  const bc = filtre('bandpass', 1700, 2.2), bcg = gain(1.5), bc2 = filtre('bandpass', 3100, 3), bcg2 = gain(0.7);
  const fr = gain(1), cg = gain(0); // (fr : le frémissement ; cg : le niveau, d'après la glisse)
  rs.connect(jl2); jl2.connect(ja); ja.connect(fr.gain);
  form.connect(fr); rs.connect(bc); bc.connect(bcg); bcg.connect(fr); rs.connect(bc2); bc2.connect(bcg2); bcg2.connect(fr);
  fr.connect(cg); cg.connect(bus);
  o1.start(); lfo.start(); o2.start(); oc.start(); oc2.start();
  M = { bus, mg, o1, lp1, lfo, lfoG, o2, g2, bp3, g3, rf, rg, gs, gf, gg, fg, oc, oc2, form, cg, brancher: branchement(bus, maitre) };
}

// Le dérapage à vélo (son.derapageVelo) : le sifflement (un triangle qui ondule à 13 Hz, et le souffle serré de la gomme
// autour de 3,6 kHz), la gomme qui frotte (un souffle plus large, autour de 2,2 kHz), le frottement sourd (un souffle grave)
// et les gravillons (les grains, par une bande autour de 1,3 kHz) ; vers les effets (sfx), branché seulement quand il sonne
let VB = null;
function grapheVelo() {
  const bus = gain(1);
  const oc = ctx.createOscillator(); oc.type = 'triangle'; oc.frequency.value = 2600;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 13; const lg = gain(110); lfo.connect(lg); lg.connect(oc.frequency);
  const ns = boucle(bruitBuf, 0.7), bc = filtre('bandpass', 3600, 7), cri = gain(0);
  oc.connect(cri); ns.connect(bc); bc.connect(cri); cri.connect(bus);
  const bg = filtre('bandpass', 2200, 1.3), gomme = gain(0); ns.connect(bg); bg.connect(gomme); gomme.connect(bus);
  const lp = filtre('lowpass', 420), sourd = gain(0); ns.connect(lp); lp.connect(sourd); sourd.connect(bus);
  const gs = boucle(grainsBuf, 0.4), gf = filtre('bandpass', 1300, 0.8), grains = gain(0); gs.connect(gf); gf.connect(grains); grains.connect(bus);
  oc.start(); lfo.start();
  return { bus, oc, cri, gomme, sourd, grains, gs, on: false, dur: true, k: 0, t: -1, brancher: branchement(bus, sfx) };
}

/* Le moteur de la Vrille (main.js : Sportive ; Teddy, 01/12/2026 : « une bagnole de sport ultra bien configurée ») : le
   même graphe, joué autrement. Un gros moteur à essence qui monte haut (de 55 Hz au ralenti à 230 Hz à la zone rouge),
   rond et bourru au ralenti (la modulation à la moitié du régime), rauque à pleine charge (le filtre s'ouvre, l'harmonique
   et le souffle de l'échappement montent) ; au passage d'un rapport, la coupure d'allumage et son claquement ; en
   rétrogradant, un coup de gaz (le régime saute un dixième de seconde) ; au lever de pied, haut dans les tours,
   l'échappement pétarade (deux à quatre claquements graves, leur crépitement). Rien de plus à calculer : le moteur appelle
   ceci dix fois par seconde. */
let tHautSport = -1;
// (le mode sport, ms 0..1 : vehicules.js, SPORT ; la Vrille monte encore plus haut, plus rauque, plus fort)
function moteurSport(t, t0, a, reg, eff, e) {
  const ms = e.ms || 0, f0 = 34 + (196 + 34 * ms) * reg;
  M.o1.frequency.setTargetAtTime(f0, t0, 0.05);
  M.lfo.frequency.setTargetAtTime(f0 * 0.5, t0, 0.05);
  M.lfoG.gain.setTargetAtTime(0.05 + 0.3 * (1 - reg) + 0.08 * ms, t0, 0.1);
  M.lp1.frequency.setTargetAtTime(380 + 1500 * reg + 700 * eff + 800 * ms * (0.4 + eff), t0, 0.06);
  M.o2.frequency.setTargetAtTime(f0 * 2, t0, 0.05);
  M.g2.gain.setTargetAtTime((0.02 + 0.11 * eff * (0.3 + reg)) * (1 + 0.7 * ms), t0, 0.08);
  M.bp3.frequency.setTargetAtTime(1100 + 2600 * reg, t0, 0.08);
  M.g3.gain.setTargetAtTime(0.008 + 0.05 * eff * reg + 0.03 * ms * reg, t0, 0.08);
  M.mg.gain.setTargetAtTime(0.13 + 0.08 * reg + 0.04 * ms, t0, 0.1);
  if (e.rapport !== undefined && e.rapport !== rapportPrec) {
    if (rapportPrec && a > 3 && actif) {
      if (e.rapport < rapportPrec) { M.o1.frequency.setTargetAtTime(f0 * 1.32, t, 0.025); M.o2.frequency.setTargetAtTime(f0 * 2.64, t, 0.025); M.mg.gain.setTargetAtTime(0.24, t, 0.03); }
      else { M.o1.frequency.setTargetAtTime(f0 * 0.82, t, 0.02); M.mg.gain.setTargetAtTime(0.08, t, 0.02); bruit(t + 0.02, 0.05, 260, 0.3, 'lowpass'); }
    }
    rapportPrec = e.rapport;
  }
  const ped = e.pedale ?? 0;
  if (ped > 0.6) tHautSport = t;
  // (en mode sport, les pétarades viennent du véhicule, avec ses flammes : petarades, plus bas)
  if (actif && ms < 0.3 && tHautSport > 0 && ped < 0.2 && t - tHautSport < 0.45 && reg > 0.45 && a > 6) {
    tHautSport = -1;
    const n = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) claquement(t + 0.05 + i * 0.075 + Math.random() * 0.04, 0.42 * (1 - 0.12 * i));
  }
}

/* Une électrique (engins.js : MODELES, elec ; main.js : Electrique ; le gerbeur et les chariots élévateurs à batterie aussi) :
   le même graphe, sans « teuf-teuf » ni souffle d'échappement. Un sifflement doux qui monte avec la vitesse (la dent de scie,
   son filtre juste au-dessus de sa note : presque un son pur, de 210 à 1 250 Hz), une seconde voix très faible sous la charge,
   un peu plus présent quand on accélère et quand le moteur freine ; à l'arrêt, presque rien. Les pneus font le reste (moteur :
   le roulement, plus fort). Jamais écouté par son auteur : mesuré (banc electrique), à juger à l'oreille par Teddy. */
const elecVu = { n: 0, f: 0, g: 0 }; // (la dernière demande : le banc electrique)
function moteurElec(t, t0, a, eff, e) {
  const u = Math.min(1, a / 26), f0 = 210 + 1040 * u, reg = Math.max(0, Math.min(1, (e.vAvant2 ?? a) - a)); // (reg : il ralentit)
  e.vAvant2 = a;
  M.o1.frequency.setTargetAtTime(f0, t0, 0.07); M.lfoG.gain.setTargetAtTime(0, t0, 0.05); M.lfo.frequency.setTargetAtTime(7, t0, 0.1);
  M.lp1.frequency.setTargetAtTime(f0 * 1.15, t0, 0.07);
  M.o2.frequency.setTargetAtTime(f0 * 0.5, t0, 0.07); M.g2.gain.setTargetAtTime(0.006 * eff * Math.min(1, a / 4), t0, 0.1);
  M.g3.gain.setTargetAtTime(0, t0, 0.05);
  const g = 0.003 + Math.min(1, a / 5) * (0.022 + 0.022 * eff + 0.014 * reg + 0.012 * u);
  M.mg.gain.setTargetAtTime(g, t0, 0.12); elecVu.n++; elecVu.f = f0; elecVu.g = g;
  rapportPrec = 0;
}
/* Les pétarades du mode sport (vehicules.js : apresSport ; particules.js : les flammes au même moment) : n claquements, de
   plus en plus faibles ; plus gros sur la Vrille ; le crépitement d'après (un seul), plus léger. Rendues hors ligne et
   mesurées (le banc tunnel, 02/12/2026 ; personne ne les a écoutées) : avant, un bruit coupé sous 300 Hz, 45 ms, presque
   rien (sa crête à 0,05, 23 dB sous le moteur) ; maintenant un vrai claquement (claquement : sa crête vers 0,25, sous celle
   d'un choc de voitures), qui passe par le bus du moteur (sous la voûte du tunnel, il résonne avec lui) */
let petVu = 0, petDe = null;
function petarades(t, n, gros) {
  for (let i = 0; i < n; i++) claquement(t + 0.02 + i * 0.07 + Math.random() * 0.035, (gros ? 0.46 : 0.34) * (1 - 0.12 * i) * (n === 1 ? 0.6 : 1));
}
// un claquement d'échappement à t, de force k : le coup sourd (un sinus qui tombe de 120 à 55 Hz en 80 ms), le souffle (un
// bruit coupé vers 750 Hz, 50 ms), la détonation sèche (une bande de bruit vers 2,3 kHz, 25 ms) ; dans le bus du moteur
function claquement(t, k) {
  const o = note(105 + Math.random() * 30, t, 0.09, 'sine', 0.45 * k, M.bus, 0, true); o.frequency.exponentialRampToValueAtTime(55, t + 0.08);
  bruit(t, 0.05, 650 + Math.random() * 250, 0.9 * k, 'lowpass', M.bus);
  bruit(t + 0.002, 0.025, 1900 + Math.random() * 900, 0.35 * k, 'bandpass', M.bus);
}

/* ---------------------------------------------------------------- ambiance */
let A = null, FL = null; // (FL : la Loire)
let tAmb = 0, tOiseau = 2, rumeurK = 1; // (rumeurK : la place plus ou moins peuplée, 0 la nuit : son.rumeur)
const PLACE = { x: 95, z: -46 };
function creerAmbiance() {
  // vent : souffle grave dont le timbre et le volume ondulent lentement
  const s = boucle(bruitBuf, 0.7), vf = filtre('lowpass', 420), vg = gain(0.018);
  const l1 = ctx.createOscillator(); l1.frequency.value = 0.07; const l1g = gain(220); l1.connect(l1g); l1g.connect(vf.frequency);
  const l2 = ctx.createOscillator(); l2.frequency.value = 0.13; const l2g = gain(0.01); l2.connect(l2g); l2g.connect(vg.gain);
  s.connect(vf); vf.connect(vg); vg.connect(amb);
  l1.start(); l2.start();
  // rumeur de la place, autour de la fontaine : deux bandes graves qui papotent (volume modulé), adoucies (sans aigus :
  // plus aiguë, on aurait dit un jet d'eau qui siffle), seulement de près
  const rg = gain(0), rl = filtre('lowpass', 800); rg.connect(rl);
  const bande = (fr, q, rythme, depth) => {
    const bf = filtre('bandpass', fr, q), m = gain(0.5);
    const l = ctx.createOscillator(); l.frequency.value = rythme; const lg = gain(depth);
    l.connect(lg); lg.connect(m.gain); s.connect(bf); bf.connect(m); m.connect(rg); l.start();
  };
  bande(380, 1.6, 2.7, 0.4); bande(650, 1.8, 0.45, 0.3);
  A = { vg, rg, brancherRumeur: branchement(rl, amb) };
}
function oiseau(vol) {
  const t = ctx.currentTime + 0.02, pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
  let dest = amb;
  if (pan) { pan.pan.value = hasard(-0.8, 0.8); pan.connect(amb); dest = pan; }
  const sorte = Math.random();
  if (sorte < 0.4) { // trille qui monte
    const n = 4 + Math.floor(Math.random() * 5), f0 = hasard(2600, 3400);
    for (let i = 0; i < n; i++) {
      const o = note(f0, t + i * 0.075, 0.05, 'sine', vol, dest, 0, true);
      o.frequency.setValueAtTime(f0 + i * 90, t + i * 0.075); o.frequency.exponentialRampToValueAtTime(f0 * 1.35 + i * 90, t + i * 0.075 + 0.045);
    }
  } else if (sorte < 0.75) { // sifflement qui descend, deux fois
    for (let i = 0; i < 2; i++) {
      const o = note(2400, t + i * 0.32, 0.22, 'sine', vol * 1.2, dest, 0, false);
      o.frequency.setValueAtTime(hasard(2200, 2600), t + i * 0.32); o.frequency.exponentialRampToValueAtTime(hasard(1500, 1700), t + i * 0.32 + 0.2);
    }
  } else { // « tui-tui »
    for (let i = 0; i < 2 + Math.floor(Math.random() * 2); i++) {
      const o = note(3800, t + i * 0.16, 0.07, 'sine', vol, dest, 0, true);
      o.frequency.setValueAtTime(3000, t + i * 0.16); o.frequency.exponentialRampToValueAtTime(4300, t + i * 0.16 + 0.06);
    }
  }
}
// la nuit de décembre (plus de grillons en hiver : audit du 28/11/2026), de loin en loin, la chouette hulotte : le mâle,
// un « hou » long qui glisse, un silence, puis un « hou-hou-hou » qui chevrote ; ou la femelle, un « kewick » aigu
function chouette(vol) {
  const t = ctx.currentTime + Math.random() * 0.3;
  if (Math.random() < 0.7) {
    const f = hasard(390, 440), o = note(f, t, 0.75, 'sine', vol, amb, 0, false);
    o.frequency.setValueAtTime(f * 1.04, t); o.frequency.exponentialRampToValueAtTime(f * 0.94, t + 0.7);
    for (let i = 0; i < 4; i++) { const p = note(f * 0.97, t + 1.9 + i * 0.13, 0.12, 'sine', vol * (i ? 0.8 : 1), amb, 0, false); p.frequency.setValueAtTime(f * 1.02, t + 1.9 + i * 0.13); }
    const l = note(f * 0.98, t + 2.45, 0.6, 'sine', vol * 0.85, amb, 0, false); l.frequency.exponentialRampToValueAtTime(f * 0.9, t + 3.0);
  } else {
    const o = note(1500, t, 0.32, 'triangle', vol * 0.7, amb, 0, false);
    o.frequency.setValueAtTime(1200, t); o.frequency.exponentialRampToValueAtTime(1750, t + 0.12); o.frequency.exponentialRampToValueAtTime(1350, t + 0.3);
  }
}

/* ---------------------------------------------------------------- pas */
let tStylo = 0;
function unPas(sol, v) {
  const t = ctx.currentTime, k = Math.min(1, 0.45 + v / 6), var_ = hasard(0.85, 1.15);
  switch (sol) {
    case 'gravier':
      bruit(t, 0.14, 2900 * var_, 0.3 * k, 'bandpass', sfx, grainsBuf, Math.random() * 1.8, hasard(0.8, 1.1));
      bruit(t, 0.07, 900, 0.07 * k);
      break;
    case 'herbe':
      bruit(t + 0.01, 0.12, 1200 * var_, 0.07 * k, 'lowpass');
      break;
    case 'vigne': case 'terre':
      bruit(t, 0.09, 480 * var_, 0.16 * k, 'lowpass');
      note(75, t, 0.06, 'sine', 0.08 * k, sfx, 0, true);
      break;
    case 'neige': // la neige posée crisse sous la semelle : un grain serré qui s'écrase, puis un petit tassement sourd
      bruit(t, 0.16, 1500 * var_, 0.2 * k, 'bandpass', sfx, grainsBuf, Math.random() * 1.8, hasard(0.55, 0.75));
      bruit(t + 0.05, 0.1, 620 * var_, 0.1 * k, 'lowpass');
      break;
    default: // asphalte, pavés : talon net
      bruit(t, 0.045, 1900 * var_, 0.12 * k, 'bandpass');
      note(95 * var_, t, 0.05, 'sine', 0.09 * k, sfx, 0, true);
  }
}

/* ---------------------------------------------------------------- la sono des portes ouvertes (portes.js)
   « Noël au Clos », un air original en fa majeur, à quatre temps, en croches ('-' : tenue, null : silence) : un
   vibraphone pour la mélodie, une basse et des accords doux sur les contretemps. Joué par un petit haut-parleur dehors
   (sans graves ni aigus), discret : on l'entend dans la cour, plus du tout au bout de l'allée. Son propre chemin (la radio
   des véhicules a le sien) ; branché seulement quand on est assez près. */
const AIR = [
  [72, '-', 69, '-', 65, '-', 69, '-'], [70, '-', 74, '-', 72, '-', '-', '-'], [69, '-', 72, '-', 77, '-', 76, 74], [72, '-', '-', '-', null, null, null, null],
  [74, '-', 70, '-', 67, '-', 70, '-'], [72, '-', 76, '-', 74, '-', '-', '-'], [72, 74, 72, 70, 69, '-', 67, '-'], [65, '-', '-', '-', null, null, null, null],
  [77, '-', 76, '-', 74, '-', 72, '-'], [70, '-', 72, '-', 74, '-', '-', '-'], [76, '-', 74, '-', 72, '-', 70, '-'], [69, '-', 72, '-', '-', '-', null, null],
  [72, '-', 69, '-', 65, '-', 69, '-'], [70, '-', 74, '-', 77, '-', '-', '-'], [76, 74, 72, 70, 69, '-', 67, '-'], [65, '-', '-', '-', null, null, null, null],
];
const AIR_ACC = ['F', 'Bb', 'F', 'C', 'Gm', 'C', 'C7', 'F', 'F', 'Bb', 'C', 'F', 'F', 'Bb', 'C7', 'F'];
const AIR_ACCORDS = { F: { b: [41, 48], c: [57, 60, 65] }, Bb: { b: [46, 41], c: [58, 62, 65] }, C: { b: [48, 43], c: [55, 60, 64] }, C7: { b: [48, 43], c: [55, 58, 64] }, Gm: { b: [43, 50], c: [55, 58, 62] } };
const AIR_CROCHE = 0.25;
/* Le soir, « Le Bal du Clos » (la soirée des portes ouvertes, portes.js) : un air original en do majeur, à quatre temps,
   à 128 à la noire, plus enlevé ; par la vraie sono du comité des fêtes (ses enceintes sur pied : plus de graves) : la
   grosse caisse sur chaque temps, le claquement des mains sur le deux et le quatre, la charleston à contretemps, une basse
   qui saute d'octave en croches, des accords piqués à contretemps, la mélodie d'un orgue clair. Une mesure, huit croches ;
   deux accords dans une mesure : le second à la moitié. */
const BAL = [
  [76, 79, 79, 76, 72, '-', 74, 76], [77, 76, 74, '-', 72, '-', 69, '-'], [72, 77, 77, 76, 77, '-', 81, '-'], [79, '-', 77, 76, 74, '-', null, null],
  [76, 79, 79, 76, 72, '-', 74, 76], [77, 76, 74, '-', 76, '-', 81, '-'], [79, 77, 76, 74, 74, '-', 71, 74], [72, '-', '-', '-', null, null, 79, 81],
  [84, '-', 81, '-', 77, '-', 81, 84], [83, '-', 79, '-', 74, '-', 79, 83], [81, '-', 79, 76, 72, '-', 76, 79], [77, 76, 74, 72, 71, '-', 79, 81],
  [84, '-', 81, '-', 79, 76, 79, '-'], [81, '-', 79, 76, 72, '-', 76, '-'], [77, 76, 77, 79, 81, '-', 79, 74], [72, '-', '-', '-', null, null, null, null],
];
const BAL_ACC = [['C'], ['Am'], ['F'], ['G'], ['C'], ['Am'], ['Dm', 'G'], ['C'], ['F'], ['G'], ['Em', 'Am'], ['Dm', 'G'], ['C'], ['Am'], ['F', 'G'], ['C']];
const BAL_ACCORDS = { C: { b: 36, c: [60, 64, 67] }, Am: { b: 45, c: [57, 60, 64] }, F: { b: 41, c: [57, 60, 65] }, G: { b: 43, c: [55, 59, 62] }, Dm: { b: 38, c: [57, 62, 65] }, Em: { b: 40, c: [55, 59, 64] } };
const BAL_CROCHE = 60 / 128 / 2;
const AIRS = [{ croche: AIR_CROCHE, n: AIR.length * 8 }, { croche: BAL_CROCHE, n: BAL.length * 8 }];
let S = null, sPas = 0, sProchaine = 0, sAir = 0, sJoue = false;
/* La vraie musique à la sono (musique.js) : l'après-midi, la musette par le petit haut-parleur, en fond ; le soir, le
   bal : la musette d'abord, puis l'électro et le rock, chaque morceau enchaîné au bout de 100 s (SOIR) ; les mêmes
   chemins que les airs composés. Le battement suit la lecture : où l'on en est du morceau, en pas (musique.js : pas,
   t0), décalé d'un nombre entier de pas au début de chaque morceau pour ne jamais revenir en arrière ; entre deux
   morceaux, l'horloge au dernier tempo. sReel : la sono joue un vrai morceau (sinon, ses airs) ; sSoir : les morceaux du
   bal déjà commencés. VOL : le volume d'un vrai morceau (-16 LUFS) à côté des airs composés. */
const SOIR = ['musette', 'electro', 'rock'], VOL = { radio: 0.5, jour: 0.14, soir: 0.3 };
let sReel = false, sSoir = 0, bat = 0, batT = 0, batPas = 128, batN = -1, batDecal = 0;
function creerSono() {
  // deux chemins : le petit haut-parleur de l'après-midi (sans graves ni aigus), la sono du soir (les graves passent)
  const g = gain(0), hp = filtre('highpass', 260), lp = filtre('lowpass', 3200);
  g.connect(hp); hp.connect(lp);
  const g2 = gain(0), hp2 = filtre('highpass', 70), lp2 = filtre('lowpass', 6500);
  g2.connect(hp2); hp2.connect(lp2);
  S = { g, g2, brancher: branchement(lp, amb), brancher2: branchement(lp2, amb) };
  // le lecteur de la sono passe par les deux chemins (leurs gains choisissent)
  LS = new Lecteur(ctx, g, 1, 'sono'); LS.g.connect(g2);
  LS.debut = () => { if (sAir) sSoir++; };
  LS.echec = () => { tEchec = performance.now(); };
}
function jouerSono(k, t) {
  const mes = Math.floor(k / 8) % AIR.length, p = k % 8, m = AIR[mes][p], a = AIR_ACCORDS[AIR_ACC[mes]];
  if (typeof m === 'number') {
    let d = 1;
    while (p + d < 8 && AIR[mes][p + d] === '-') d++;
    const dur = Math.min(1.2, d * AIR_CROCHE + 0.35);
    note(f(m), t, dur, 'sine', 0.05, S.g, 0, true); note(f(m + 12), t, dur * 0.6, 'sine', 0.012, S.g, 0, true);
  }
  if (p === 0 || p === 4) note(f(a.b[p ? 1 : 0]), t, 0.32, 'triangle', 0.09, S.g, 0, true);
  if (p === 2 || p === 6) voix([f(a.c[0]), f(a.c[1]), f(a.c[2])], 'triangle', null, t, 0.22, 0.03, S.g, 1600, true);
}
const DET_ORG = [0, 7];
function jouerBal(k, t) {
  const mes = Math.floor(k / 8) % BAL.length, p = k % 8, m = BAL[mes][p], ac = BAL_ACC[mes], a = BAL_ACCORDS[ac[ac.length > 1 && p >= 4 ? 1 : 0]], c = BAL_CROCHE, d = S.g2;
  // la grosse caisse sur les temps (un coup grave qui descend), les mains sur le deux et le quatre, la charleston à contretemps
  if (p % 2 === 0) { const o = note(150, t, 0.16, 'sine', 0.22, d, 0, true); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.13); }
  if (p === 2 || p === 6) { bruit(t, 0.11, 1500, 0.11, 'bandpass', d); bruit(t + 0.012, 0.08, 2200, 0.06, 'bandpass', d); }
  if (p % 2 === 1) bruit(t, 0.035, 7500, 0.045, 'highpass', d);
  // la basse, d'octave en octave
  note(f(a.b + (p % 2 ? 12 : 0)), t, c * 0.9, 'square', 0.035, d, 520, false);
  // les accords piqués, à contretemps
  if (p % 2 === 1) voix([f(a.c[0]), f(a.c[1]), f(a.c[2])], 'sawtooth', null, t, c * 0.6, 0.016, d, 2200, true);
  // la mélodie
  if (typeof m === 'number') {
    let n = 1;
    while (p + n < 8 && BAL[mes][p + n] === '-') n++;
    voix([f(m), f(m)], 'square', DET_ORG, t, n * c * 0.92, 0.03, d, 2600, false);
  }
}

/* ---------------------------------------------------------------- l'église Saint-Vincent (eglise.js)
   La réverbération de la nef (une réponse de cinq secondes et demie, du bruit qui s'éteint, les aigus plus vite : 4,6 s pour
   perdre 60 dB, mesuré hors ligne par le banc eglise, egliseHorsLigne) où vont les pas et l'orgue quand on est dedans ;
   branchée seulement là. Dans la nef, on entend surtout la nef : le son réverbéré plus fort que le son direct de l'orgue
   (de 3 dB environ ; avant, le direct dominait de 11 dB et l'orgue sonnait comme dans un salon). L'orgue : l'organiste
   répète « Il est né le divin Enfant », un noël traditionnel du domaine public (la mélodie : Rossat, Chansons populaires
   recueillies dans la Suisse romande, 1917, tome 2, Wikisource ; en sol majeur, à 2/4 ; le banc eglise la compare note pour
   note au code LilyPond de la page), harmonisé simplement à quatre voix : le chant sur un jeu de flûtes doublé à l'octave,
   deux voix d'accompagnement plus douces, la pédale à l'octave grave. Il joue le refrain, le couplet, le refrain, s'arrête,
   reprend un passage plus lentement, se trompe et recommence. Dehors, tout près de l'église, on l'entend à peine, étouffé
   par les murs : le direct et la réverbération passent chacun par un filtre (420 et 450 Hz : la pédale passe, le chant à
   peine). Rien de tout cela n'a été écouté : mesuré hors ligne (02/12/2026). */
// le chant, en doubles croches : [note MIDI, durée] ; le refrain (avec sa levée), le couplet (avec la sienne)
const REFRAIN = [[62, 2], [67, 2], [67, 2], [71, 1], [67, 1], [62, 2], [67, 2], [67, 4], [67, 2], [69, 2], [71, 2], [72, 1], [71, 1], [69, 2], [67, 2], [69, 2], [69, 2], [62, 2], [67, 2],
  [67, 2], [71, 1], [67, 1], [62, 2], [67, 2], [67, 4], [67, 2], [69, 2], [71, 2], [69, 1], [71, 1], [74, 2], [74, 2], [67, 6], [null, 2]];
const COUPLET = [[71, 2], [71, 1], [71, 1], [74, 2], [74, 2], [71, 2], [71, 2], [74, 4], [71, 2], [71, 1], [72, 1], [74, 2], [72, 2], [71, 2], [69, 2], [67, 2], [62, 2], [71, 2], [71, 1], [71, 1],
  [74, 2], [74, 2], [71, 2], [71, 2], [74, 4], [71, 2], [74, 2], [74, 2], [74, 1], [74, 1], [72, 2], [71, 2], [69, 6], [null, 2]];
// les accords, un par temps (quatre doubles croches) à partir du premier temps (après la levée) : la basse, trois voix
// (au deuxième temps des mesures 2 et 6, sous « jou-ez » sol-la, un ré suspendu, ré sol la : le D7 qui y était faisait
// sonner le fa dièse de l'accompagnement une neuvième mineure sous le sol du chant ; le banc eglise compte ces heurts)
const ACC_O = { G: [43, [55, 59, 62]], D: [38, [54, 57, 62]], Dsus: [38, [55, 57, 62]], D7: [38, [54, 57, 60]], C: [36, [55, 60, 64]], Am: [45, [57, 60, 64]], Bm: [47, [54, 59, 62]] };
const HAR_R = ['G', 'G', 'G', 'Dsus', 'G', 'C', 'D', 'G', 'G', 'G', 'G', 'Dsus', 'G', 'D', 'G', 'G'];
const HAR_V = ['G', 'G', 'G', 'G', 'G', 'D', 'G', 'G', 'Bm', 'G', 'G', 'G', 'D', 'Am', 'D', 'D'];
// les notes d'un morceau, en doubles croches : { t, n, d, v (0 le chant, 1 l'accompagnement, 2 la pédale) }, mesures a à b
function morceau(mel, har, a = 0, b = 99) {
  const ev = [];
  let t = -4;
  for (const [n, d] of mel) { if (n !== null && t >= a * 8 - 4 && t < b * 8) ev.push({ t: t - a * 8 + 4, n, d, v: 0 }); t += d; }
  for (let k = 0; k < har.length; k++) {
    if (k < a * 2 || k >= b * 2) continue;
    const [ba, ch] = ACC_O[har[k]], t0 = k * 4 - a * 8 + 4;
    ev.push({ t: t0, n: ba, d: 4, v: 2 });
    for (const n of ch) ev.push({ t: t0, n, d: 4, v: 1 });
  }
  return { ev, n: Math.max(...ev.map(e => e.t + e.d)) };
}
const SEG_R = morceau(REFRAIN, HAR_R), SEG_V = morceau(COUPLET, HAR_V), SEG_R2 = morceau(REFRAIN, HAR_R, 4, 8), SEG_VX = morceau(COUPLET, HAR_V, 0, 4);
// la répétition : [morceau, secondes par double croche], ou une pause (secondes)
const REPETITION = [[SEG_R, 0.16], [SEG_V, 0.16], [SEG_R, 0.16], 7, [SEG_R2, 0.2], 3, [SEG_R2, 0.17], 9, [SEG_VX, 0.15], 2.2, [SEG_V, 0.16], [SEG_R, 0.16], 14];
let EG = null;
// les réglages, dedans et dehors (son.eglise, egliseHorsLigne) : le direct de l'orgue, son envoi dans la nef, le retour de la
// nef, l'envoi des pas (les pas : envoi x retour, comme avant)
let GR = null; // (l'écho des Caves du domaine : grotte)
const NEF = { direct: 0.6, envoi: 1.15, retour: 0.9, pas: 0.33, dehorsDirect: 0.26, dehorsRetour: 0.14 };
function reglerEglise(dedans, on, k, t = -1) {
  const v = (p, x, tc) => { if (t < 0) p.value = x; else p.setTargetAtTime(x, t, tc); };
  v(EG.envoi.gain, dedans ? NEF.pas : 0, 0.3);
  v(EG.og.gain, on ? (dedans ? 1 : NEF.dehorsDirect * k) : 0, 0.4);
  v(EG.lp.frequency, dedans ? 7000 : 420, 0.3);
  v(EG.retour.gain, dedans ? NEF.retour : NEF.dehorsRetour * k, 0.3);
  v(EG.lr.frequency, dedans ? 12000 : 450, 0.3);
}
function creerEglise() { EG = grapheEglise(); setInterval(planifierOrgue, 70); }
// La réverbération de la nef : 5,6 s de bruit filtré qui décroît (l'enveloppe exp(-1,27 t) x (1 - exp(-80 (t - 0,025))),
// le filtre qui s'adoucit en exp(-0,8 t)). Calculée quand on approche de l'église pendant que l'orgue joue : les
// exponentielles tenues par une multiplication à chaque échantillon (le même son, à 1,5e-8 près), au lieu de trois
// exponentielles par échantillon (09/12/2026 : 23 -> 8 ms, d'un coup dans une image).
function grapheEglise() {
  const sr = ctx.sampleRate, n = Math.floor(sr * 5.6), ir = ctx.createBuffer(2, n, sr), i0 = Math.ceil(0.025 * sr);
  const k1 = Math.exp(-1.27 / sr), k2 = Math.exp(-80 / sr), k3 = Math.exp(-0.8 / sr);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    let lp = 0, e3 = 1;
    for (let i = 0; i < i0; i++) { lp += (Math.random() * 2 - 1 - lp) * (0.2 + 0.6 * e3); e3 *= k3; } // (les 25 premières ms : rien, le filtre tourne déjà)
    let e1 = Math.exp(-i0 / sr * 1.27), e2 = Math.exp(-(i0 / sr - 0.025) * 80);
    for (let i = i0; i < n; i++) { lp += (Math.random() * 2 - 1 - lp) * (0.2 + 0.6 * e3); d[i] = lp * e1 * (1 - e2) * 0.9; e1 *= k1; e2 *= k2; e3 *= k3; }
  }
  const conv = ctx.createConvolver(); conv.buffer = ir;
  const retour = gain(NEF.retour), envoi = gain(0), og = gain(0), od = gain(NEF.direct), lp = filtre('lowpass', 7000), oe = gain(NEF.envoi), lr = filtre('lowpass', 12000);
  conv.connect(retour); retour.connect(lr);
  sfx.connect(envoi); envoi.connect(conv);
  og.connect(od); od.connect(lp); lp.connect(maitre); og.connect(oe); oe.connect(conv);
  return { conv, retour, envoi, og, oe, lp, lr, brancher: branchement(lr, maitre), seg: 0, pas: 0, prochaine: 0, joue: false };
}
// une note de l'orgue : des sinus aux octaves (8', 4', 2') et une quinte douce, l'attaque un peu lente et son petit souffle
function noteOrgue(n, t, dur, v) {
  const fr = f(n), g = ctx.createGain(), fl = ctx.createBiquadFilter(), vol = v === 0 ? 0.075 : v === 1 ? 0.03 : 0.07;
  fl.type = 'lowpass'; fl.frequency.value = v === 2 ? 700 : 3800; fl.connect(g); g.connect(EG.og);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.05); g.gain.setValueAtTime(vol, t + Math.max(0.06, dur - 0.06)); g.gain.linearRampToValueAtTime(0, t + dur + 0.12);
  const H = v === 2 ? [[1, 1], [2, 0.55], [0.5, 0.6]] : v === 0 ? [[1, 1], [2, 0.5], [4, 0.18], [3, 0.08]] : [[1, 1], [2, 0.35]];
  for (const [k, a] of H) { const o = ctx.createOscillator(), oa = ctx.createGain(); o.type = 'sine'; o.frequency.value = fr * k; oa.gain.value = a; o.connect(oa); oa.connect(fl); o.start(t); o.stop(t + dur + 0.15); }
  if (v === 0) bruit(t, 0.06, fr * 3, 0.012, 'bandpass', EG.og);
}
function planifierOrgue() {
  if (!ctx || !EG || !EG.joue || !actif || ctx.state !== 'running') return;
  const now = ctx.currentTime;
  if (EG.prochaine < now) EG.prochaine = now + 0.05;
  while (EG.prochaine < now + 0.35) {
    const S = REPETITION[EG.seg % REPETITION.length];
    if (typeof S === 'number') { EG.prochaine += S; EG.seg++; EG.pas = 0; continue; }
    const [M, dt] = S;
    if (EG.pas >= M.n) { EG.seg++; EG.pas = 0; continue; }
    for (const e of M.ev) if (e.t === EG.pas) noteOrgue(e.n, EG.prochaine, e.d * dt * 0.97, e.v);
    EG.prochaine += dt; EG.pas++;
  }
}
// (essais) L'orgue rendu hors ligne, sans rien écouter (OfflineAudioContext) : la répétition entière, ou une impulsion, par le
// même chemin que dans le jeu (dedans : le son direct et la réverbération de la nef ; dehors, tout près : étouffé ; les gains
// que son.eglise pose une fois établis) ; direct, reverb : garder l'un ou l'autre ; voix : celles qui jouent (0 le chant,
// 1 l'accompagnement, 2 la pédale). Le contexte du jeu est mis de côté le temps de programmer les notes (rien n'y est
// programmé). Rend { buf, notes, tFin } : le banc eglise mesure la crête, le niveau, la traîne, le continu, l'équilibre du
// direct et du réverbéré, les hauteurs jouées.
async function egliseHorsLigne(o = {}) {
  const { dedans = true, k = 1, direct = true, reverb = true, impulsion = false, voix = [0, 1, 2], sr = 44100, jusqua = 1e9 } = o;
  let tFin = 0.05;
  for (const S of REPETITION) tFin += typeof S === 'number' ? S : S[0].n * S[1];
  tFin = Math.min(tFin, jusqua);
  const oc = new OfflineAudioContext(2, Math.ceil((o.duree ?? (impulsion ? 6 : tFin + 5)) * sr), sr), notes = [];
  const avant = { ctx, maitre, sfx, EG, bruitBuf };
  try {
    ctx = oc;
    bruitBuf = oc.createBuffer(1, sr * 2, sr); { const d = bruitBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    maitre = gain(0.85); maitre.connect(oc.destination); sfx = gain(0.75); sfx.connect(maitre);
    EG = grapheEglise();
    reglerEglise(dedans, true, k);
    if (reverb) EG.lr.connect(maitre); else EG.oe.disconnect();
    if (!direct) EG.lp.disconnect();
    if (impulsion) { const b = oc.createBuffer(1, 1, sr), s = oc.createBufferSource(); b.getChannelData(0)[0] = 1; s.buffer = b; s.connect(EG.og); s.start(0.05); }
    else {
      let t = 0.05;
      for (const S of REPETITION) {
        if (typeof S === 'number') { t += S; continue; }
        const [M, dt] = S;
        for (let pas = 0; pas < M.n; pas++, t += dt) for (const e of M.ev) if (e.t === pas && voix.includes(e.v) && t < tFin) { noteOrgue(e.n, t, e.d * dt * 0.97, e.v); notes.push({ t, n: e.n, d: e.d * dt * 0.97, v: e.v, pas: e.t }); }
      }
    }
  } finally { ({ ctx, maitre, sfx, EG, bruitBuf } = avant); }
  return { buf: await oc.startRendering(), notes, tFin, refrain: REFRAIN, couplet: COUPLET, harmonie: { R: HAR_R, V: HAR_V, accords: ACC_O } };
}

/* ---------------------------------------------------------------- l'objet son */
let fige = false; const ETOUFFE = 0.06; // (l'appareil photo sorti : la sortie étouffée, 23 dB plus bas)
export const son = {
  babilVu: 0, // (les phrases babillées : babil)
  // la rumeur de la place suit le monde qui s'y trouve (main.js : les passants présents ; 0 quand le bourg dort)
  rumeur(k) { rumeurK = k; },
  get actif() { return actif; },
  demarrer() {
    if (ctx) { if (ctx.state === 'suspended' && actif) ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    maitre = gain(actif ? 0.85 : 0); maitre.connect(ctx.destination);
    // la radio sonne comme une radio : bande passante réduite
    const hp = filtre('highpass', 170), lp = filtre('lowpass', 3800);
    musique = gain(0);
    musique.connect(hp); hp.connect(lp); lp.connect(maitre);
    sfx = gain(0.75); sfx.connect(maitre);
    // (l'ambiance passe par un filtre : la neige posée l'étouffe, moins d'aigus dehors ; neige, plus bas)
    amb = gain(0.9); ambF = filtre('lowpass', 18000); amb.connect(ambF); ambF.connect(maitre);
    // la vraie musique de la radio (musique.js), par le même filtre que ses airs ; puis la sono (son lecteur), et les deux
    // déverrouillés pendant ce geste (iOS)
    LR = new Lecteur(ctx, musique, VOL.radio);
    LR.debut = () => { annonce++; };
    LR.echec = () => { tEchec = performance.now(); annonce++; majRadio(false, true); };
    creerSono();
    const deverrouiller = () => { LR.deverrouiller(); LS.deverrouiller(); };
    deverrouiller();
    const n = ctx.sampleRate * 2;
    bruitBuf = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = bruitBuf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    // graviers : petits claquements épars, chacun une giclée de bruit qui s'éteint vite
    grainsBuf = ctx.createBuffer(1, n, ctx.sampleRate);
    const g = grainsBuf.getChannelData(0), dens = 140 / ctx.sampleRate;
    for (let i = 0; i < n - 200; i++) if (Math.random() < dens) {
      const a = hasard(0.25, 1), L = 20 + Math.floor(Math.random() * 90);
      for (let j = 0; j < L; j++) g[i + j] += a * Math.exp(-j / (L * 0.25)) * (Math.random() * 2 - 1);
    }
    creerMoteur(); creerAmbiance();
    if (radio) { radio = false; majRadio(); } // (monté avant que le son ne démarre)
    setInterval(planifier, 60);
    // téléphone : on coupe tout quand la page est cachée ; au premier toucher qui suit (iOS peut
    // refuser de reprendre sans geste, ou après un appel), on relance
    document.addEventListener('visibilitychange', () => {
      if (!ctx) return;
      if (document.hidden) ctx.suspend(); else if (actif) ctx.resume();
      LR.suspendre(document.hidden || !actif); LS.suspendre(document.hidden || !actif);
    });
    let libre = false;
    const relancer = () => {
      if (!libre) { libre = true; deverrouiller(); } // (le premier toucher du jeu)
      if (LR.etat === 'pause' && LR.veut) LR.reprendre(); // (un play() refusé faute de geste)
      if (LS.etat === 'pause' && LS.veut) LS.reprendre();
      if (ctx && actif && !document.hidden && ctx.state !== 'running') ctx.resume();
    };
    addEventListener('pointerdown', relancer, true); addEventListener('keydown', relancer, true);
  },
  // L'appareil photo sorti (photo.js) : le monde est figé, son bruit s'étouffe avec lui (le moteur ne ronronne plus sous
  // une image arrêtée) et revient quand on range l'appareil
  figer(on) { fige = !!on; if (ctx && actif) maitre.gain.setTargetAtTime(fige ? ETOUFFE : 0.85, ctx.currentTime, fige ? 0.05 : 0.12); },
  get fige() { return fige; },
  // le jeu arrêté sur une erreur (panne.js) : plus un son, plus aucun calcul
  taire() { if (ctx) { maitre.gain.setTargetAtTime(0, ctx.currentTime, 0.05); setTimeout(() => ctx.suspend(), 300); } },
  get niveau() { return ctx && maitre ? maitre.gain.value : 0; }, // (ce que laisse passer la sortie : bancs)
  basculer() {
    actif = !actif;
    if (ctx) {
      maitre.gain.setTargetAtTime(actif ? (fige ? ETOUFFE : 0.85) : 0, ctx.currentTime, 0.05);
      if (actif) ctx.resume();
      else setTimeout(() => { if (!actif && ctx) ctx.suspend(); }, 300); // son coupé : plus aucun calcul
      if (actif) majRadio(false, true); else { LR.arreter(); LS.arreter(); } // (ni rien de chargé ; la sono reprend à son prochain appel)
    }
    return actif;
  },
  // on : moteur en marche ; v : vitesse (m/s) ; etat (facultatif) : le véhicule (genre, regime, effort, rapport, sol, frotte).
  // Le van tourne plus haut et plus rond que le tracteur (moins de « teuf-teuf »).
  moteur(on, v, etat) {
    if (!ctx || !M) return;
    const t = ctx.currentTime, a = Math.abs(v || 0);
    if (!on) {
      if (moteurOn) { // on coupe le contact : le régime retombe en hoquetant
        moteurOn = false;
        M.o1.frequency.setTargetAtTime(12, t, 0.25); M.lfo.frequency.setTargetAtTime(2.5, t, 0.25);
        M.mg.gain.setTargetAtTime(0, t + 0.15, 0.2);
        for (const g of [M.g2, M.g3, M.rg, M.gg, M.fg, M.cg]) g.gain.setTargetAtTime(0, t, 0.08);
        M.brancher(false);
      }
      return;
    }
    if (!moteurOn) { moteurOn = true; rapportPrec = 0; M.brancher(true); if (tAllume < t) tAllume = t; }
    const reg = etat && etat.regime !== undefined ? etat.regime : Math.min(1, 0.15 + a / 14);
    const eff = etat && etat.effort !== undefined ? etat.effort : 0.4;
    // (le car, le camion de livraison : un gros diesel, plus grave que le tracteur, qui ronronne sans cogner)
    const car = !!etat && (etat.genre === 'car' || etat.genre === 'camion'), t0 = Math.max(t, tAllume), van = !car && !!etat && etat.genre !== 'tracteur' && etat.genre !== 'enjambeur'; // le van et les voitures : un moteur à essence
    // le mode sport (vehicules.js : SPORT ; ms 0..1) : le moteur monte plus haut (le régime, vehicules.js) et sonne plus
    // rauque (le filtre s'ouvre, l'harmonique grogne, l'échappement souffle) ; un diesel grogne plus grave
    const ms = (etat && etat.ms) || 0;
    if (etat && etat.elec) moteurElec(t, t0, a, eff, etat);
    else if (etat && etat.sport) moteurSport(t, t0, a, reg, eff, etat); // (la Vrille : son moteur à elle, plus bas)
    else {
      // (le gros tracteur de compétition, engins.js : plus grave, le « teuf-teuf » plus lent et plus appuyé, qui gronde
      // davantage sous la charge, son échappement plus sourd et plus fort)
      const gros = !!etat && etat.genre === 'tracteur';
      const f0 = (car ? 19 + 34 * reg : van ? 36 + 64 * reg : gros ? 19 + 40 * reg : 24 + 46 * reg) * (1 + 0.1 * ms);
      M.o1.frequency.setTargetAtTime(f0, t0, 0.06);
      M.lfo.frequency.setTargetAtTime(car ? 9 + 13 * reg : van ? 16 + 22 * reg : gros ? 4 + 9 * reg : 5 + 10 * reg, t0, 0.06);
      M.lfoG.gain.setTargetAtTime((car ? 0.28 : van ? 0.14 : gros ? 0.5 : 0.45) + (van ? 0.08 : 0.1) * ms, t0, 0.1);
      M.lp1.frequency.setTargetAtTime((car ? 150 : van ? 260 : gros ? 150 : 180) + 520 * reg + (gros ? 440 : 380) * eff + (van ? 700 : 320) * ms * (0.4 + eff), t0, 0.08);
      M.o2.frequency.setTargetAtTime(f0 * (van ? 2 : 2 - 0.5 * ms), t0, 0.06);
      M.g2.gain.setTargetAtTime(((gros ? 0.02 : 0.012) + (gros ? 0.095 : 0.07) * eff * (0.3 + reg)) * (1 + 0.8 * ms), t0, 0.1);
      M.bp3.frequency.setTargetAtTime((gros ? 700 : 900) + (gros ? 1500 : 1800) * reg, t0, 0.1);
      M.g3.gain.setTargetAtTime((gros ? 0.006 : 0.004) + (gros ? 0.042 : 0.03) * eff * reg + 0.025 * ms * reg, t0, 0.1);
      M.mg.gain.setTargetAtTime((gros ? 0.14 : 0.12) + (gros ? 0.06 : 0.05) * reg + 0.035 * ms, t0, 0.12);
      // changement de rapport : petit claquement
      if (etat && etat.rapport !== undefined && etat.rapport !== rapportPrec) {
        if (rapportPrec && a > 1 && actif) bruit(t, 0.06, 380, 0.25, 'lowpass');
        rapportPrec = etat.rapport;
      }
    }
    // les pétarades du mode sport (vehicules.js : pet change ; un moteur à essence)
    if (etat && etat.pet !== undefined) {
      if (petDe !== etat) { petDe = etat; petVu = etat.pet; }
      else if (etat.pet !== petVu) { petVu = etat.pet; if (actif) petarades(t, etat.petN || 1, !!etat.sport); }
    }
    // roulement selon le sol
    const P = ROUL[(etat && etat.sol) || 'asphalte'] || ROUL.herbe, kv = Math.min(1, a / 8);
    M.rf.frequency.setTargetAtTime(P.f, t, 0.1); M.rg.gain.setTargetAtTime(P.g * kv * (0.5 + 0.5 * kv) * (etat && etat.elec ? 1.5 : 1), t, 0.12); // (une électrique : on n'entend qu'eux)
    M.gf.frequency.setTargetAtTime(P.gf, t, 0.1); M.gg.gain.setTargetAtTime(P.gg * Math.min(1, a / 3), t, 0.1);
    M.gs.playbackRate.setTargetAtTime(0.4 + a / 7, t, 0.1);
    M.fg.gain.setTargetAtTime(etat && etat.frotte ? etat.frotte * 0.14 : 0, t, 0.05);
    // dérapage : les pneus crissent sur le dur, les graviers crépitent ailleurs
    const gl = etat && etat.glisse > 0.18 ? etat.glisse : 0, dur = etat && (etat.sol === 'asphalte' || etat.sol === 'paves');
    // (plus on glisse et plus on va vite, plus il monte et s'éclaircit ; les deux scies gardent leur écart)
    const fc = 520 + gl * 230 + Math.min(a, 30) * 5;
    M.cg.gain.setTargetAtTime(dur ? gl * 0.1 : 0, t, 0.05);
    M.oc.frequency.setTargetAtTime(fc, t, 0.08); M.oc2.frequency.setTargetAtTime(fc * 1.41, t, 0.08);
    M.form.frequency.setTargetAtTime(1250 + gl * 500, t, 0.1);
    if (gl && !dur) M.gg.gain.setTargetAtTime(P.gg * 1.6 + gl * 0.12, t, 0.05);
  },
  // Sous la voûte du tunnel de la Garenne (tunnel.js ; k de 0, dehors, à 1, dedans) : le moteur, le roulement et les
  // pétarades résonnent. Deux échos courts qui reviennent sur eux-mêmes, assourdis par la pierre : la voûte (5,3 m au-dessus
  // de la tête du conducteur, aller et retour : 31 ms) et le battement d'un piédroit à l'autre (9 m : 52 ms) ; ensemble, une
  // queue d'environ une seconde (T60) qui s'assombrit. Branchés seulement dedans (sinon, plus aucun calcul). Rendus hors
  // ligne et mesurés (le banc tunnel, 02/12/2026 ; personne ne les a écoutés) : avant, 61 et 97 ms (des chemins de 21 et
  // 33 m : une grande salle, pas une voûte de 9 m) et une queue de 0,8 s ; dehors, rien ne revient.
  tunnel(k) {
    if (!ctx || !M) return;
    if (!M.echo) {
      const entree = gain(1), retour = gain(0), lp = filtre('lowpass', 1700), sortie = gain(0);
      const d1 = ctx.createDelay(0.5), d2 = ctx.createDelay(0.5), f1 = gain(0.4), f2 = gain(0.35);
      d1.delayTime.value = 0.031; d2.delayTime.value = 0.052;
      entree.connect(d1); entree.connect(d2); d1.connect(f1); d2.connect(f2); f1.connect(lp); f2.connect(lp);
      lp.connect(retour); retour.connect(d1); retour.connect(d2); lp.connect(sortie);
      retour.gain.value = 0.95; // (le tour de boucle : 0,95 x (0,4 + 0,35) = 0,71, toujours sous 1)
      M.echo = { sortie, brancherE: branchement(M.bus, entree), brancherS: branchement(sortie, maitre), k: 0 };
    }
    const E = M.echo, on = k > 0.02 && moteurOn && actif;
    if (!on && E.k <= 0.02) return;
    E.k = on ? k : 0;
    E.brancherE(on); E.brancherS(on);
    E.sortie.gain.setTargetAtTime(on ? 0.7 * k : 0, ctx.currentTime, 0.2);
    M.bus.gain.setTargetAtTime(1 + 0.35 * (on ? k : 0), ctx.currentTime, 0.2); // (sous la voûte, plus fort)
  },
  // (les bancs : les nœuds du moteur, son bus et son écho ; le banc tunnel y envoie un clic et mesure ce qui revient)
  get noeudsMoteur() { return M; },
  // on : on vient de monter dans un véhicule (la radio joue si elle n'est pas coupée), ou d'en descendre
  radio(on) { dansVehicule = on; majRadio(); },
  // le bouton de la radio (le bandeau, R, LB, les Réglages) : la station suivante (musique.js : STATIONS), puis coupée,
  // puis la première ; sans les fichiers, coupée ou ses airs. Le souffle d'une radio qu'on règle. Renvoie vrai si elle
  // est allumée.
  basculerRadio() {
    const i = STATIONS.findIndex(s => s.id === station);
    if (!musiqueDispo()) radioCoupee = !radioCoupee;
    else if (radioCoupee) { radioCoupee = false; station = STATIONS[0].id; }
    else if (i === STATIONS.length - 1) radioCoupee = true;
    else station = STATIONS[i + 1].id;
    try { localStorage.setItem(CLE_STATION, station); } catch (_) { /* navigation privée */ }
    majRadio(true);
    if (ctx && radio && actif && !synth) { const s = bruit(ctx.currentTime, 0.45, 500, 0.05, 'bandpass', musique); s.frequency.exponentialRampToValueAtTime(3500, ctx.currentTime + 0.42); }
    return !radioCoupee;
  },
  set radioCoupee(v) { radioCoupee = !!v; majRadio(); },
  get radioAllumee() { return !radioCoupee; },
  // ce que dit le bandeau de la radio (hud.js) : la station, et le morceau qu'on entend (son titre et son auteur : le crédit
  // que demande la licence CC BY) ou ce que joue la station ; null, coupée
  get radioInfo() {
    if (radioCoupee) return null;
    const s = STATIONS.find(x => x.id === station), m = radioReelle() && LR && LR.annonce && LR.morceau;
    return { nom: s.nom, ligne: m ? `${m.titre} · ${m.auteur}` : s.sous };
  },
  // ce que fera le bouton : le nom de la station suivante, ou null (couper, ou rallumer quand elle est coupée)
  get radioSuivante() {
    if (!musiqueDispo() || (!radioCoupee && station === STATIONS[STATIONS.length - 1].id)) return null;
    return radioCoupee ? STATIONS[0].nom : STATIONS[STATIONS.findIndex(s => s.id === station) + 1].nom;
  },
  // un morceau de la radio commence, ou la radio retombe sur ses airs (hud.js : le bandeau)
  get annonceRadio() { return annonce; },
  // les bancs d'essai : les lecteurs, l'adresse des fichiers (musique.js : base), le niveau d'un chemin (dB, sur ms : la
  // radio, la sono de l'après-midi, celle du soir)
  musique: {
    get radio() { return LR; }, get sono() { return LS; }, get synth() { return synth; }, get reel() { return sReel; }, MORCEAUX, tirer,
    nouveau: qui => new Lecteur(ctx, gain(0), 0, qui), // (ce que relit une autre partie)
    base(b) { forcerBase(b); tEchec = -1e9; },
    niveau(quoi, ms = 600) {
      if (!ctx) return -Infinity;
      const a = ctx.createAnalyser(), src = quoi === 'radio' ? musique : quoi === 'jour' ? S.g : quoi === 'soir' ? S.g2 : maitre;
      a.fftSize = 2048; src.connect(a);
      const d = new Float32Array(a.fftSize);
      return new Promise(ok => { let s = 0, n = 0; const iv = setInterval(() => { a.getFloatTimeDomainData(d); for (const v of d) { s += v * v; n++; } }, 40); setTimeout(() => { clearInterval(iv); src.disconnect(a); ok(10 * Math.log10(s / n + 1e-12)); }, ms); });
    },
  },
  // la neige posée étouffe l'ambiance (k de 0 à 1 : la couche, meteo.js) : moins d'aigus dehors, un peu moins fort
  neige(k) {
    if (!ctx || !ambF || Math.abs(k - kNeige) < 0.03) return;
    kNeige = k;
    ambF.frequency.setTargetAtTime(18000 - 14600 * k, ctx.currentTime, 0.8); amb.gain.setTargetAtTime(0.9 - 0.14 * k, ctx.currentTime, 0.8);
  },
  // la Loire (rive.js) : k, de 0 à 1, la proximité de l'eau ; pont : sous nos pieds, elle bouillonne contre les piles. Un souffle
  // large et grave, un ruissellement plus clair par-dessus, chacun sa houle lente ; débranchée loin du fleuve
  fleuve(k, pont = 0) {
    if (!ctx || (!FL && (k < 0.02 || !actif))) return;
    if (!FL) {
      const s = boucle(bruitBuf, 0.55), a = filtre('lowpass', 360), b = filtre('bandpass', 950, 0.7), ga = gain(0.7), gb = gain(0.2), g = gain(0), l = ctx.createOscillator(), m = ctx.createOscillator(), lg = gain(0.22), mg = gain(0.09);
      l.frequency.value = 0.11; m.frequency.value = 0.37; l.connect(lg); lg.connect(ga.gain); m.connect(mg); mg.connect(gb.gain); s.connect(a); a.connect(ga); ga.connect(g); s.connect(b); b.connect(gb); gb.connect(g); l.start(); m.start();
      FL = { g, gb, br: branchement(g, amb), k: 0 };
    }
    const on = actif && k > 0.01; FL.k = on ? k : 0; FL.br(on); FL.g.gain.setTargetAtTime(on ? 0.085 * k : 0, ctx.currentTime, 0.7); FL.gb.gain.setTargetAtTime(0.2 + 0.4 * pont, ctx.currentTime, 0.5);
  },
  get eauLoire() { return FL ? FL.k : 0; }, // (le banc)
  // la rive : une mouette au loin (deux ou trois cris qui retombent), des corneilles de falaise, un volet que le vent remue
  mouette(v = 1) {
    if (!ctx || !actif) return; let t = ctx.currentTime;
    for (let i = 0, n = 2 + Math.floor(Math.random() * 3); i < n; i++) { const o = note(1500 - i * 90, t, 0.32, 'sawtooth', 0.012 * v, amb, 2600); o.frequency.exponentialRampToValueAtTime(860 - i * 40, t + 0.3); t += 0.36 + Math.random() * 0.12; }
  },
  choucas(v = 1) {
    if (!ctx || !actif) return; let t = ctx.currentTime;
    for (let i = 0, n = 1 + Math.floor(Math.random() * 3); i < n; i++) { const o = note(980, t, 0.12, 'square', 0.012 * v, amb, 2200); o.frequency.exponentialRampToValueAtTime(620, t + 0.11); t += 0.2 + Math.random() * 0.16; }
  },
  // la cave au travail, au loin sous les voûtes : un maillet sur une bonde, un fût qu'on roule, des bouteilles qui se touchent
  cave(genre, k) {
    if (!ctx || !actif || k < 0.03) return; const t = ctx.currentTime;
    if (genre === 'maillet') for (let i = 0; i < 3; i++) { bruit(t + i * 0.34, 0.05, 900, 0.1 * k, 'bandpass'); note(210, t + i * 0.34, 0.12, 'sine', 0.07 * k, sfx, 0, true); }
    else if (genre === 'fut') { bruit(t, 1.7, 170, 0.12 * k, 'lowpass'); for (let i = 0; i < 6; i++) note(62 + Math.random() * 16, t + i * 0.27, 0.16, 'sine', 0.035 * k, sfx); }
    else for (let i = 0, n = 2 + Math.floor(Math.random() * 4); i < n; i++) { const h = 2300 + Math.random() * 1500, a = t + i * (0.09 + Math.random() * 0.1); note(h, a, 0.16, 'sine', 0.022 * k, sfx, 0, true); note(h * 2.4, a, 0.07, 'sine', 0.009 * k, sfx, 0, true); }
  },
  // un pas sur le sol donné ('asphalte', 'paves', 'gravier', 'herbe', 'vigne', 'neige'), à la vitesse v (m/s)
  pas(sol, v) { if (ctx && actif) unPas(sol, v || 1.5); },
  // l'ambiance autour de (x, z) à l'heure du jeu (minutes depuis minuit) ; à appeler à chaque image
  ambiance(dt, x, z, minutes, aPied = true, dedans = false) {
    if (!ctx || !A) return;
    tAmb -= dt;
    if (tAmb > 0) return;
    tAmb = 0.25;
    const t = ctx.currentTime;
    // rumeur de la place, branchée seulement quand on est assez près
    const dp = Math.hypot(x - PLACE.x, z - PLACE.z), kr = borne(1 - (dp - 6) / 28, 0, 1);
    A.brancherRumeur(kr > 0);
    A.rg.gain.setTargetAtTime(0.035 * kr * kr * rumeurK, t, 0.6);
    // vent : un peu plus présent dans les vignes, loin du bourg ; dedans, à peine (ni oiseaux ni grillons)
    A.vg.gain.setTargetAtTime(dedans ? 0.004 : dp > 90 ? 0.026 : 0.016, t, dedans ? 0.4 : 2);
    if (dedans) return;
    // oiseaux, surtout à pied, et moins près de la route ; la nuit (de 19 h 30 à 6 h 40), de loin en loin une chouette
    tOiseau -= 0.25;
    if (tOiseau <= 0) {
      tOiseau = hasard(2.5, 8);
      const route = Math.abs(z - 10) < 20 ? 0.5 : 1, m = ((minutes % 1440) + 1440) % 1440, nuit = m > 1170 || m < 400;
      if (actif && (aPied || Math.random() < 0.35)) { if (nuit) { if (Math.random() < 0.22) chouette(0.02 * route); } else oiseau(0.022 * route * (aPied ? 1 : 0.7)); }
    }
  },
  // le nettoyeur haute pression du parvis du chai (parvis.js) : le jet, un souffle aigu, et le moteur ; k de 0 à 1 selon
  // la distance. Rejoué toutes les demi-secondes tant qu'il tourne.
  jet(k) {
    if (!ctx || !actif || k < 0.02) return;
    const t = ctx.currentTime;
    bruit(t, 0.6, 3600, 0.05 * k, 'highpass'); note(96, t, 0.6, 'sawtooth', 0.012 * k, sfx, 300);
  },
  // la tonnellerie (tonnellerie.js) : un coup de masse sur la chasse, sec et métallique ; le feu de copeaux qui crépite
  // (k de 0 à 1 selon la distance ; le feu, rejoué tous les tiers de seconde)
  marteau(k) {
    if (!ctx || !actif || k < 0.02) return;
    const t = ctx.currentTime;
    bruit(t, 0.05, 2600, 0.22 * k, 'bandpass'); note(1180, t, 0.18, 'triangle', 0.05 * k, sfx, 0, true); note(310, t, 0.12, 'sine', 0.09 * k, sfx, 0, true);
  },
  // des touches de clavier (les bureaux de Solumatic) : quelques clics secs, k de 0 à 1 selon la distance
  clavier(k) {
    if (!ctx || !actif || k < 0.05) return;
    const t = ctx.currentTime;
    for (let i = 0, n = 2 + Math.floor(Math.random() * 4); i < n; i++) bruit(t + i * (0.07 + Math.random() * 0.06), 0.012, 3200 + Math.random() * 1800, 0.035 * k, 'bandpass');
  },
  // les plateaux de Solumatic : une voix au casque, étouffée (trois ou quatre syllabes, des formants qui glissent, sans
  // un mot), k de 0 à 1 selon la distance ; la tonalité douce d'un appel qui arrive
  voix(k) {
    if (!ctx || !actif || k < 0.05) return;
    const t = ctx.currentTime, f0 = hasard(150, 230);
    for (let i = 0, n = 2 + Math.floor(Math.random() * 3), ti = t; i < n; i++) {
      const d = hasard(0.08, 0.17);
      note(f0 * hasard(0.9, 1.15), ti, d, 'triangle', 0.012 * k, sfx, 520);
      bruit(ti, d * 0.9, hasard(500, 900), 0.008 * k, 'bandpass');
      ti += d + hasard(0.03, 0.09);
    }
  },
  tonalite(k) {
    if (!ctx || !actif || k < 0.05) return;
    const t = ctx.currentTime;
    for (let i = 0; i < 2; i++) { note(880, t + i * 0.22, 0.12, 'sine', 0.012 * k, sfx, 0, true); note(1320, t + i * 0.22, 0.12, 'sine', 0.006 * k, sfx, 0, true); }
  },
  // une balle de baby-foot frappée : un coup de bois, sec
  babyfoot(k) {
    if (!ctx || !actif || k < 0.05) return;
    const t = ctx.currentTime;
    bruit(t, 0.03, 1500, 0.12 * k, 'bandpass'); note(620, t, 0.06, 'triangle', 0.04 * k, sfx, 0, true);
  },
  // la sonnette d'un vélo (velos.js) : « dring dring », deux salves de petits coups rapides du marteau sur le timbre (deux
  // partiels inharmoniques qui tintent), k de 0 à 1 selon la distance
  sonnette(k) {
    if (!ctx || !actif || k < 0.03) return;
    const t = ctx.currentTime, f0 = hasard(2250, 2450);
    for (let s = 0; s < 2; s++) for (let i = 0; i < 6; i++) {
      const ti = t + s * 0.27 + i * 0.032 + Math.random() * 0.004, a = 0.035 * k * (i ? 0.75 : 1);
      note(f0, ti, 0.16, 'sine', a, sfx, 0, true); note(f0 * 1.51, ti, 0.11, 'sine', a * 0.55, sfx, 0, true); note(f0 * 2.74, ti, 0.06, 'sine', a * 0.3, sfx, 0, true);
    }
    note(f0, t + 0.62, 0.5, 'sine', 0.02 * k, sfx, 0, true); // (le timbre qui résonne encore)
  },
  // un vélo qui tombe : la ferraille qui claque, la sonnette qui tinte au choc, le guidon qui frotte
  chuteVelo(k) {
    if (!ctx || !actif || k < 0.03) return;
    const t = ctx.currentTime;
    bruit(t, 0.18, 1800, 0.22 * k, 'bandpass'); bruit(t + 0.06, 0.12, 3200, 0.12 * k, 'bandpass');
    note(880, t, 0.25, 'triangle', 0.05 * k, sfx, 0, true); note(1310, t + 0.02, 0.2, 'triangle', 0.035 * k, sfx, 0, true);
    note(2380, t + 0.03, 0.4, 'sine', 0.02 * k, sfx, 0, true);
    bruit(t + 0.1, 0.35, 700, 0.08 * k, 'bandpass');
  },
  // Un poteau ou un panneau renversé par un véhicule (mobilier.js ; Teddy, 01/12/2026), k de 0 à 1 : 'tole' (le poteau de
  // tôle qui sonne : des partiels inharmoniques qui tintent, le choc sourd), 'fonte' (un réverbère : plus grave, plus long),
  // 'bois' (le poteau électrique qui craque : des éclats de bruit secs, le bois qui gémit, le coup sourd), 'plastique' (une
  // balise : un « toc » creux), 'verre' (la lampe qui se brise : des éclats aigus qui tintent), 'sol' (il tombe par terre)
  renverse(nom, k = 1) {
    if (!ctx || !actif || k < 0.03) return;
    const t = ctx.currentTime;
    if (nom === 'tole' || nom === 'fonte') {
      const f0 = (nom === 'fonte' ? 330 : 520) * hasard(0.94, 1.06), d = nom === 'fonte' ? 1.1 : 0.7;
      bruit(t, 0.08, nom === 'fonte' ? 600 : 1400, 0.4 * k, 'bandpass');
      { const o = note(nom === 'fonte' ? 75 : 110, t, 0.18, 'sine', 0.25 * k, sfx); o.frequency.exponentialRampToValueAtTime(45, t + 0.18); }
      for (const [r, a] of [[1, 0.06], [2.76, 0.035], [5.4, 0.02], [8.93, 0.01]]) note(f0 * r, t + 0.005, d / Math.sqrt(r), 'sine', a * k, sfx, 0, true);
    } else if (nom === 'bois') {
      for (let i = 0; i < 5; i++) bruit(t + i * 0.035 + Math.random() * 0.02, 0.05, 1800 + Math.random() * 1600, 0.3 * k * (1 - i * 0.12), 'bandpass');
      { const o = note(180, t + 0.05, 0.6, 'sawtooth', 0.025 * k, sfx, 700); o.frequency.exponentialRampToValueAtTime(95, t + 0.6); } // (le bois qui gémit)
      bruit(t, 0.3, 240, 0.55 * k);
      { const o = note(60, t, 0.3, 'sine', 0.3 * k, sfx); o.frequency.exponentialRampToValueAtTime(32, t + 0.3); }
    } else if (nom === 'plastique') {
      bruit(t, 0.05, 900, 0.3 * k, 'bandpass'); note(240, t, 0.09, 'triangle', 0.08 * k, sfx, 0, true); note(410, t + 0.01, 0.06, 'triangle', 0.04 * k, sfx, 0, true);
    } else if (nom === 'verre') {
      for (let i = 0; i < 7; i++) { const ti = t + 0.02 + Math.random() * 0.18; bruit(ti, 0.04, 5200 + Math.random() * 2400, 0.08 * k, 'highpass'); note(2600 + Math.random() * 2600, ti, 0.18, 'sine', 0.018 * k, sfx, 0, true); }
    } else if (nom === 'sol') {
      bruit(t, 0.22, 380, 0.45 * k); bruit(t + 0.02, 0.12, 1500, 0.12 * k, 'bandpass');
      { const o = note(80, t, 0.2, 'sine', 0.22 * k, sfx); o.frequency.exponentialRampToValueAtTime(40, t + 0.2); }
    }
    // (09/12/2026, mobilier.js : les boîtes aux lettres et les poubelles qu'on renverse ; Teddy : « avec un effet de lettre
    // ou detritus qui volent »)
    else if (nom === 'boite') {
      // la boîte aux lettres : la tôle mince de la boîte qui sonne (aigu, court), le poteau de bois qui casse au pied
      const f0 = 780 * hasard(0.92, 1.08);
      bruit(t, 0.06, 2600, 0.32 * k, 'bandpass');
      for (const [r, a] of [[1, 0.05], [2.4, 0.03], [3.9, 0.018], [6.1, 0.008]]) note(f0 * r, t + 0.004, 0.42 / Math.sqrt(r), 'sine', a * k, sfx, 0, true);
      for (let i = 0; i < 3; i++) bruit(t + 0.02 + i * 0.03 + Math.random() * 0.015, 0.045, 1600 + Math.random() * 1400, 0.22 * k * (1 - i * 0.2), 'bandpass');
      { const o = note(95, t, 0.16, 'sine', 0.2 * k, sfx); o.frequency.exponentialRampToValueAtTime(48, t + 0.16); }
    } else if (nom === 'bac') {
      // la poubelle à roulettes : le plastique creux qui résonne (un « boum » grave et sa caisse), le couvercle qui claque
      { const o = note(130 * hasard(0.92, 1.08), t, 0.32, 'triangle', 0.3 * k, sfx, 900); o.frequency.exponentialRampToValueAtTime(62, t + 0.32); }
      bruit(t, 0.16, 520, 0.5 * k, 'bandpass');
      note(240, t + 0.005, 0.2, 'triangle', 0.07 * k, sfx, 0, true); note(395, t + 0.005, 0.14, 'triangle', 0.04 * k, sfx, 0, true);
      bruit(t + 0.05 + Math.random() * 0.03, 0.04, 1300, 0.22 * k, 'bandpass');
    } else if (nom === 'corbeille') {
      // la corbeille de rue : la tôle épaisse, plus grave et plus longue que la boîte aux lettres
      const f0 = 360 * hasard(0.93, 1.07);
      bruit(t, 0.08, 1500, 0.35 * k, 'bandpass');
      for (const [r, a] of [[1, 0.06], [2.1, 0.035], [3.3, 0.02], [5.2, 0.01]]) note(f0 * r, t + 0.005, 0.7 / Math.sqrt(r), 'sine', a * k, sfx, 0, true);
      { const o = note(85, t, 0.2, 'sine', 0.2 * k, sfx); o.frequency.exponentialRampToValueAtTime(42, t + 0.2); }
    } else if (nom === 'couvercle') {
      // le couvercle qui claque en butée
      bruit(t, 0.035, 1500, 0.28 * k, 'bandpass'); note(300, t, 0.07, 'triangle', 0.08 * k, sfx, 0, true); note(170, t, 0.09, 'sine', 0.1 * k, sfx, 0, true);
    } else if (nom === 'papiers') {
      // les papiers qui s'envolent : un froissement, des craquements secs de plus en plus espacés et faibles
      bruit(t, 0.35, 3800, 0.14 * k, 'bandpass');
      for (let i = 0; i < 14; i++) { const ti = t + 0.02 + Math.pow(i / 14, 1.5) * 0.9 + Math.random() * 0.04; bruit(ti, 0.025 + Math.random() * 0.05, 2400 + Math.random() * 4500, 0.11 * k * (1 - i / 16), i % 3 ? 'bandpass' : 'highpass'); }
    } else if (nom === 'canette') {
      // une canette : elle tinte en tombant, rebondit, puis roule (des cliquetis qui ralentissent, la tôle qui chante un peu)
      const f0 = 2300 * hasard(0.9, 1.12);
      note(f0, t, 0.22, 'sine', 0.05 * k, sfx, 0, true); note(f0 * 2.7, t, 0.1, 'sine', 0.025 * k, sfx, 0, true);
      bruit(t, 0.03, 4200, 0.12 * k, 'bandpass');
      note(f0 * 1.04, t + 0.14, 0.16, 'sine', 0.03 * k, sfx, 0, true); bruit(t + 0.14, 0.025, 4200, 0.07 * k, 'bandpass');
      let ti = t + 0.3;
      for (let i = 0; i < 16; i++) { ti += 0.045 + i * 0.006 + Math.random() * 0.02; bruit(ti, 0.02, 2800 + Math.random() * 1500, 0.05 * k * (1 - i / 18), 'bandpass'); }
      { const o = note(f0 * 0.5, t + 0.3, 0.9, 'sine', 0.008 * k, sfx, 0, true); o.frequency.linearRampToValueAtTime(f0 * 0.47, t + 1.2); }
    }
  },
  // Deux véhicules qui se heurtent (chocs.js ; Teddy, 01/12/2026 : « une vraie physique d'une voiture qui percute »), k de 0
  // à 1 : la violence du choc (la vitesse d'approche) et la distance ; lourd de 0 à 1 (un tracteur, un camion, un car : plus
  // grave). Le coup sourd des deux masses, la tôle qui se froisse (un bruit large et des craquements secs, d'autant plus
  // longs que le choc est fort), la carrosserie qui résonne (des partiels inharmoniques) ; un gros choc, du verre et du
  // plastique qui tombent. Une touchette : un « bonk » mat.
  froisse(k, lourd = 0) {
    if (!ctx || !actif || k < 0.02) return;
    const t = ctx.currentTime, d = 0.12 + 0.3 * k;
    { const o = note(78 - 28 * lourd, t, 0.18 + 0.22 * k, 'sine', 0.3 * Math.sqrt(k), sfx); o.frequency.exponentialRampToValueAtTime(32, t + 0.18 + 0.22 * k); }
    bruit(t, d, 240 + 420 * k, 0.55 * k);
    for (let i = 0; i < 2 + Math.round(6 * k); i++) bruit(t + Math.random() * d * 0.7, 0.03 + Math.random() * 0.05, 900 + Math.random() * 2600, 0.16 * k, 'bandpass');
    const f0 = (210 - 70 * lourd) * hasard(0.9, 1.1);
    for (const [r, a] of [[1, 0.045], [2.32, 0.03], [3.71, 0.018], [5.13, 0.01]]) note(f0 * r, t + 0.005, (0.25 + 0.5 * k) / Math.sqrt(r), 'sine', a * k, sfx, 0, true);
    if (k > 0.5) for (let i = 0; i < 7; i++) {
      const ti = t + 0.06 + Math.random() * 0.35;
      bruit(ti, 0.035, 4800 + Math.random() * 3000, 0.06 * k, 'highpass'); note(2600 + Math.random() * 2600, ti, 0.16, 'sine', 0.012 * k, sfx, 0, true);
    }
  },
  // Une vitre de voiture qui éclate (main.js : eclater ; Teddy, 23/12/2026), k de 0 à 1 (le choc et la distance) : le
  // claquement sec de la vitre qui cède, une gerbe d'éclats aigus, puis les morceaux qui tombent et tintent sur la
  // chaussée, de plus en plus espacés et faibles
  verre(k) {
    if (!ctx || !actif || k < 0.02) return;
    const t = ctx.currentTime;
    bruit(t, 0.05, 2400, 0.4 * k, 'highpass'); bruit(t, 0.16, 5200, 0.22 * k, 'bandpass');
    for (let i = 0; i < 12; i++) {
      const u = i / 12, ti = t + 0.02 + u * u * 0.75 + Math.random() * 0.05, a = 1 - 0.75 * u;
      bruit(ti, 0.03, 5600 + Math.random() * 2600, 0.085 * k * a, 'highpass'); note(2900 + Math.random() * 3400, ti, 0.14 + 0.1 * Math.random(), 'sine', 0.02 * k * a, sfx, 0, true);
    }
  },
  // la roue libre qui cliquette (rejoué tous les quarts de seconde) : des cliquets d'autant plus serrés que la roue tourne vite
  roueLibre(k, v) {
    if (!ctx || !actif || k < 0.05) return;
    const t = ctx.currentTime, n = Math.min(14, Math.round(3 + v * 1.3));
    for (let i = 0; i < n; i++) bruit(t + i * 0.22 / n, 0.008, 4200 + Math.random() * 900, 0.03 * k, 'bandpass');
  },
  // Le vélo du joueur qui dérape (velos.js : VeloJoueur.effetsGlisse, à chaque image ; Teddy, 12/12/2026) : k de 0 à 1, ce
  // qui glisse ; dur : sur l'enrobé ou les pavés ; v : la vitesse (m/s). Sur le dur, la gomme fine d'un pneu de vélo
  // crisse : un sifflement aigu et léger qui ondule (de 2,4 à 3,3 kHz ; celui d'une voiture : de 1 à 1,5 kHz), un
  // frottement de gomme serré ; ailleurs, un frottement sourd et les gravillons qui crépitent. Ses nœuds sont faits au premier dérapage,
  // branchés seulement quand il sonne (débranchés un peu après) ; jamais écouté.
  derapageVelo(k, dur, v) {
    if (!ctx || !grainsBuf) return;
    const on = actif && k > 0.01;
    if (!VB) { if (!on) return; VB = grapheVelo(); }
    const t = ctx.currentTime;
    // (pas plus de quinze réglages par seconde, sauf quand il commence ou s'arrête, ou que le sol change)
    if (on === VB.on && dur === VB.dur && Math.abs(k - VB.k) < 0.04 && t - VB.t < 0.066) return;
    VB.on = on; VB.dur = dur; VB.k = on ? k : 0; VB.t = t;
    VB.brancher(on);
    const kk = on ? k : 0, kv = Math.min(1, (v || 0) / 6);
    VB.cri.gain.setTargetAtTime(dur ? 0.028 * kk * (0.5 + 0.5 * kv) : 0, t, 0.03);
    VB.oc.frequency.setTargetAtTime(2350 + 700 * kk + 250 * kv, t, 0.06);
    VB.gomme.gain.setTargetAtTime(dur ? 0.07 * kk : 0, t, 0.04);
    VB.sourd.gain.setTargetAtTime(dur ? 0 : 0.2 * kk, t, 0.05);
    VB.grains.gain.setTargetAtTime(dur ? 0 : 0.16 * kk * (0.4 + 0.6 * kv), t, 0.05);
    VB.gs.playbackRate.setTargetAtTime(0.5 + 0.12 * (v || 0), t, 0.1);
  },
  // (les bancs : où en est le son du dérapage à vélo)
  get elecVu() { return elecVu; }, // (banc electrique)
  get etatDerapageVelo() { return VB ? { on: VB.on, dur: VB.dur, k: VB.k } : null; },
  // La cour de récréation (ecole.js) : n enfants qui jouent, k de 0 à 1 selon la distance. Rejoué toutes les trois
  // dixièmes de seconde : une à trois voix d'enfants à la fois, de-ci de-là (des syllabes qui papotent, un rire, un cri de
  // joie qui monte), à travers le mur et la grille (sans les aigus).
  recre(k, n) {
    if (!ctx || !actif || k < 0.02) return;
    const t = ctx.currentTime, nb = Math.min(3, 1 + Math.floor(n / 9 + Math.random() * 1.4));
    for (let i = 0; i < nb; i++) {
      const t0 = t + Math.random() * 0.25, sorte = Math.random(), v = 0.03 * k * hasard(0.5, 1);
      let dest = amb;
      if (ctx.createStereoPanner) { const pan = ctx.createStereoPanner(); pan.pan.value = hasard(-0.7, 0.7); pan.connect(amb); dest = pan; }
      const fl = filtre('lowpass', 2600); fl.connect(dest);
      if (sorte < 0.55) { // des syllabes : une voix d'enfant (fondamentale aiguë) qui monte et retombe, par un formant
        const f0 = hasard(300, 480), ns = 1 + Math.floor(Math.random() * 3), bp = filtre('bandpass', hasard(900, 1500), 2.2); bp.connect(fl);
        for (let s = 0; s < ns; s++) {
          const ts = t0 + s * hasard(0.13, 0.2), d = hasard(0.08, 0.16), o = note(f0, ts, d, 'sawtooth', v * 0.8, bp, 0, false);
          o.frequency.setValueAtTime(f0 * hasard(0.95, 1.1), ts); o.frequency.linearRampToValueAtTime(f0 * hasard(1.05, 1.3), ts + d * 0.4); o.frequency.linearRampToValueAtTime(f0 * hasard(0.85, 1.0), ts + d);
        }
      } else if (sorte < 0.8) { // un rire : des « ha » qui descendent
        const f0 = hasard(480, 620), bp = filtre('bandpass', 1300, 1.8); bp.connect(fl);
        for (let s = 0, ns = 3 + Math.floor(Math.random() * 3); s < ns; s++) { const o = note(f0 * (1 - s * 0.05), t0 + s * 0.11, 0.07, 'sawtooth', v, bp, 0, true); o.frequency.exponentialRampToValueAtTime(f0 * (0.9 - s * 0.05), t0 + s * 0.11 + 0.07); }
      } else { // un cri de joie qui monte (« ouais ! »)
        const o = note(hasard(520, 650), t0, 0.38, 'triangle', v * 1.1, fl, 0, false);
        o.frequency.exponentialRampToValueAtTime(hasard(950, 1250), t0 + 0.3);
      }
    }
  },
  // Les portes ouvertes (portes.js) : la foule qui papote dans la cour, k de 0 à 1 selon la distance, n visiteurs.
  // Rejoué toutes les 0,35 s : une à trois voix d'adultes à la fois, de-ci de-là (des syllabes graves par un formant,
  // sans un mot), un rire de temps en temps ; adoucie (sans aigus), plus grave et plus calme que la cour de l'école.
  foule(k, n) {
    if (!ctx || !actif || k < 0.02 || n < 1) return;
    const t = ctx.currentTime, nb = Math.min(3, 1 + Math.floor(n / 8 + Math.random() * 1.2));
    for (let i = 0; i < nb; i++) {
      if (Math.random() < 0.3) continue;
      const t0 = t + Math.random() * 0.3, v = 0.022 * k * hasard(0.5, 1);
      let dest = amb;
      if (ctx.createStereoPanner) { const pan = ctx.createStereoPanner(); pan.pan.value = hasard(-0.6, 0.6); pan.connect(amb); dest = pan; }
      const fl = filtre('lowpass', 1700); fl.connect(dest);
      if (Math.random() < 0.85) { // des syllabes : une voix d'homme ou de femme qui monte et retombe
        const f0 = Math.random() < 0.5 ? hasard(105, 140) : hasard(190, 240), ns = 2 + Math.floor(Math.random() * 3), bp = filtre('bandpass', hasard(550, 1000), 2); bp.connect(fl);
        for (let s = 0, ts = t0; s < ns; s++) {
          const d = hasard(0.09, 0.17), o = note(f0, ts, d, 'sawtooth', v, bp, 0, false);
          o.frequency.setValueAtTime(f0 * hasard(0.95, 1.08), ts); o.frequency.linearRampToValueAtTime(f0 * hasard(1.02, 1.18), ts + d * 0.4); o.frequency.linearRampToValueAtTime(f0 * hasard(0.88, 1.0), ts + d);
          ts += d + hasard(0.02, 0.08);
        }
      } else { // un rire : des « ha » qui descendent
        const f0 = hasard(170, 260), bp = filtre('bandpass', 900, 1.6); bp.connect(fl);
        for (let s = 0, ns = 3 + Math.floor(Math.random() * 3); s < ns; s++) { const o = note(f0 * (1 - s * 0.04), t0 + s * 0.13, 0.08, 'sawtooth', v * 1.1, bp, 0, true); o.frequency.exponentialRampToValueAtTime(f0 * (0.88 - s * 0.04), t0 + s * 0.13 + 0.08); }
      }
    }
  },
  // La sono des portes ouvertes (portes.js) : « Noël au Clos » (AIR, plus haut) l'après-midi, « Le Bal du Clos » (BAL) le
  // soir (air : 1), k de 0 à 1 selon la distance. À appeler souvent (au moins cinq fois par seconde) : l'air se programme
  // 0,4 s d'avance ; k à zéro, plus rien n'est programmé et le haut-parleur se débranche. Quand l'air change, il reprend au
  // début, après un court silence.
  sono(k, air = 0) {
    if (!ctx) return;
    if (!S) creerSono();
    const t = ctx.currentTime, on = actif && k > 0.02;
    // la radio se tait quand la sono joue un vrai morceau (un seul à la fois)
    const proche = on && musiqueDispo();
    if (proche !== sonoProche) { sonoProche = proche; majRadio(false, true); }
    if (musiqueDispo()) {
      const bal = air !== sAir;
      sAir = air; sReel = true; sJoue = on;
      S.brancher(on && !air); S.brancher2(on && !!air);
      S.g.gain.setTargetAtTime(on && !air ? VOL.jour * k * k : 0, t, 0.4);
      S.g2.gain.setTargetAtTime(on && air ? VOL.soir * k * k : 0, t, 0.4);
      if (bal && air) sSoir = 0;
      if (!on) { LS.arreter(); return; }
      LS.jouer(air ? SOIR[sSoir % SOIR.length] : 'musette', air ? 100 : 0, bal);
      LS.tic();
      return;
    }
    if (sReel) { sReel = false; LS.arreter(); }
    if (air !== sAir) { sAir = air; sPas = 0; sProchaine = t + 0.6; }
    S.brancher(on && !air); S.brancher2(on && !!air);
    S.g.gain.setTargetAtTime(on && !air ? 0.7 * k * k : 0, t, 0.4);
    S.g2.gain.setTargetAtTime(on && air ? 0.6 * k * k : 0, t, 0.4);
    sJoue = on;
    if (!on) return;
    if (sProchaine < t) sProchaine = t + 0.05;
    const A = AIRS[sAir];
    while (sProchaine < t + 0.4) { (sAir ? jouerBal : jouerSono)(sPas, sProchaine); sProchaine += A.croche; sPas = (sPas + 1) % A.n; }
  },
  // Où en est l'air de la sono, en temps (une noire : deux croches) : à virgule, il avance avec la musique qu'on entend
  // (portes.js : les danseurs en rythme) ; -1 quand elle ne joue pas
  battement() {
    if (!ctx || !S || !sJoue || ctx.state !== 'running') return -1; // (le son en pause : l'horloge du jeu prend le relais)
    if (sReel) {
      const t = ctx.currentTime, r = LS.tic();
      if (r === r) {
        if (LS.n !== batN) { batN = LS.n; batDecal = Math.ceil(bat - r); }
        bat = r + batDecal; batPas = LS.morceau.pas;
      } else if (batT) bat += (t - batT) * batPas / 60;
      batT = t;
      return bat;
    }
    const A = AIRS[sAir], k = sPas - (sProchaine - ctx.currentTime) / A.croche;
    return (((k % A.n) + A.n) % A.n) / 2;
  },
  // La cloche de l'école (ecole.js : la classe, les récréations, la sortie) : une dizaine de coups, chacun des partiels
  // inharmoniques d'une cloche qui s'éteignent ; k selon la distance
  cloche(k) {
    if (!ctx || !actif || k < 0.02) return;
    const t = ctx.currentTime;
    for (let i = 0; i < 11; i++) {
      const ti = t + i * 0.38 + (i % 2) * 0.04, f0 = i % 2 ? 840 : 880;
      for (const [r, v, d] of [[1, 0.06, 1.3], [2.0, 0.03, 0.9], [2.4, 0.025, 0.7], [3.02, 0.016, 0.5], [4.2, 0.01, 0.35]]) note(f0 * r, ti, d, 'sine', v * k, sfx, 0, true);
    }
  },
  // un coup de pied dans le ballon ; la corde à sauter qui claque par terre (ecole.js)
  ballon(k) {
    if (!ctx || !actif || k < 0.05) return;
    const t = ctx.currentTime;
    bruit(t, 0.06, 420, 0.16 * k); const o = note(160, t, 0.08, 'sine', 0.08 * k, sfx, 0, true); o.frequency.exponentialRampToValueAtTime(90, t + 0.08);
  },
  corde(k) {
    if (!ctx || !actif || k < 0.05) return;
    bruit(ctx.currentTime, 0.035, 2600, 0.07 * k, 'bandpass');
  },
  // le chariot élévateur de la mairie (fete.js, remorque.js Levage) : son moteur thermique au ralenti, qui monte quand il
  // roule, et le sifflement de l'hydraulique quand les fourches montent ou descendent ; k de 0 à 1 selon la distance.
  // Rejoué tous les quarts de seconde tant qu'il tourne (Teddy, 29/11/2026 : le chariot roulait sans bruit).
  chariot(k, roule, leve) {
    if (!ctx || !actif || k < 0.02) return;
    const t = ctx.currentTime;
    note(roule ? 47 : 36, t, 0.3, 'sawtooth', (0.03 + 0.015 * roule) * k, sfx, roule ? 420 : 260);
    bruit(t, 0.3, roule ? 520 : 340, (0.018 + 0.012 * roule) * k, 'lowpass');
    if (leve) note(610, t, 0.3, 'triangle', 0.009 * k, sfx, 1300);
  },
  // Les chariots du supermarché des Varennes (chariots.js ; Teddy, 09/12/2026), k de 0 à 1 (la violence, la distance) : 'choc'
  // (le panier de fil d'acier qui tinte et ferraille : des partiels aigus inharmoniques, brefs, des cliquetis, le coup sourd du
  // châssis), 'tombe' (il se couche sur le côté : le fracas, puis il racle le sol), 'roule' (les roulettes qui cliquettent et
  // grondent sur l'enrobé, rejoué tous les quarts de seconde tant qu'il roule ; v, sa vitesse), 'emboite' (rangé à l'abri, il
  // s'emboîte dans le précédent : un clac métallique)
  chariotCourses(nom, k, v = 1) {
    if (!ctx || !actif || k < 0.02) return;
    const t = ctx.currentTime;
    if (nom === 'roule') {
      bruit(t, 0.26, 160 + 90 * Math.min(v, 3), 0.05 * k, 'lowpass');
      const n = Math.min(9, Math.round(2 + v * 2.2));
      for (let i = 0; i < n; i++) bruit(t + Math.random() * 0.24, 0.006, 2600 + Math.random() * 2400, 0.035 * k, 'bandpass');
      return;
    }
    const f0 = 1180 * hasard(0.92, 1.08), d = nom === 'emboite' ? 0.18 : nom === 'tombe' ? 0.55 : 0.35;
    { const o = note(nom === 'tombe' ? 90 : 130, t, 0.12, 'sine', (nom === 'emboite' ? 0.06 : 0.16) * k, sfx); o.frequency.exponentialRampToValueAtTime(55, t + 0.12); }
    for (const [r, a] of [[1, 0.04], [1.53, 0.03], [2.41, 0.022], [3.37, 0.014], [4.73, 0.008]]) note(f0 * r, t + 0.004, d / Math.sqrt(r), 'sine', a * k, sfx, 0, true);
    const n = nom === 'emboite' ? 2 : 4 + Math.round(6 * k);
    for (let i = 0; i < n; i++) bruit(t + Math.random() * d * 0.8, 0.012 + Math.random() * 0.02, 2400 + Math.random() * 3600, 0.09 * k, 'bandpass');
    if (nom === 'tombe') { bruit(t, 0.12, 900, 0.3 * k, 'bandpass'); bruit(t + 0.1, 0.45, 1300, 0.07 * k, 'bandpass'); }
  },
  // le tic-tac de l'horloge comtoise de la maison (maison.js), k de 0 à 1 selon la distance ; tic, puis tac (plus grave)
  tic(k, tac = false) {
    if (!ctx || !actif || k < 0.02) return;
    const t = ctx.currentTime;
    bruit(t, 0.018, tac ? 2300 : 3100, 0.05 * k, 'bandpass');
    note(tac ? 1150 : 1480, t, 0.03, 'sine', 0.012 * k, sfx);
  },
  // la comtoise de la maison sonne l'heure (maison.js) : n coups graves et ronds, un timbre de ressort
  comtoise(k, n) {
    if (!ctx || !actif || k < 0.02) return;
    const t = ctx.currentTime;
    for (let i = 0; i < n; i++) { note(392, t + i * 0.85, 0.9, 'sine', 0.05 * k, sfx); note(784, t + i * 0.85, 0.5, 'sine', 0.018 * k, sfx); note(1176, t + i * 0.85, 0.22, 'triangle', 0.008 * k, sfx); }
  },
  feu(k) {
    if (!ctx || !actif || k < 0.02) return;
    const t = ctx.currentTime;
    for (let i = 0; i < 3; i++) if (Math.random() < 0.6) bruit(t + Math.random() * 0.28, 0.012 + Math.random() * 0.02, 1800 + Math.random() * 2500, 0.06 * k, 'highpass');
    bruit(t, 0.32, 420, 0.02 * k);
  },
  // le chien du domaine (chien.js), k de 0 à 1 selon la distance : il aboie (deux « wouf » graves, la voix qui monte puis
  // retombe, un souffle), gémit de plaisir quand on le caresse (une plainte aiguë qui monte et retombe, deux fois), halète
  // (deux souffles, dedans, dehors), lape à sa gamelle (trois coups de langue)
  chien(nom, k) {
    if (!ctx || !actif || k < 0.02) return;
    const t = ctx.currentTime;
    if (nom === 'aboie') {
      for (const [d, f0] of [[0, 290], [0.26, 262]]) {
        const o = note(f0, t + d, 0.18, 'sawtooth', 0.11 * k, sfx, 1400, true);
        o.frequency.setValueAtTime(f0, t + d); o.frequency.linearRampToValueAtTime(f0 * 1.5, t + d + 0.035); o.frequency.exponentialRampToValueAtTime(f0 * 0.72, t + d + 0.18);
        bruit(t + d, 0.11, 1100, 0.22 * k, 'bandpass');
      }
    } else if (nom === 'content') {
      for (const [d, f0, l] of [[0, 880, 0.42], [0.5, 980, 0.3]]) {
        const o = note(f0, t + d, l, 'sine', 0.045 * k, sfx);
        o.frequency.setValueAtTime(f0, t + d); o.frequency.linearRampToValueAtTime(f0 * 1.45, t + d + l * 0.35); o.frequency.linearRampToValueAtTime(f0 * 1.12, t + d + l);
      }
      bruit(t, 0.25, 1700, 0.03 * k, 'bandpass');
    } else if (nom === 'halete') {
      bruit(t, 0.1, 1500, 0.05 * k, 'bandpass'); bruit(t + 0.16, 0.09, 1900, 0.04 * k, 'bandpass');
      bruit(t + 0.3, 0.1, 1500, 0.05 * k, 'bandpass');
    } else if (nom === 'lape') {
      for (let i = 0; i < 3; i++) { bruit(t + i * 0.15, 0.035, 2000 + Math.random() * 400, 0.07 * k, 'bandpass'); note(700 + Math.random() * 200, t + i * 0.15, 0.03, 'sine', 0.025 * k, sfx, 0, true); }
    }
  },
  // le chat (chat.js) : il miaule (une voix qui passe du « i » au « a » puis au « ou »), râle (« mraou »), roucoule
  // (« mrrp », roulé), ronronne (un souffle grave battu 25 fois par seconde ; un appel : une respiration, environ 1 s), feule
  // (un souffle aigu, un crachat au début) ; ses sauts et ses atterrissages
  chat(nom, k, ton = 1) { // (ton : la voix d'Esca, plus haute)
    if (!ctx || !actif || k < 0.02) return;
    const t = ctx.currentTime;
    const voix = (t0, dur, f0, f1, f2, F0, F1, F2, vol, rugueux = 0) => {
      f0 *= ton; f1 *= ton; f2 *= ton; F0 *= ton; F1 *= ton; F2 *= ton;
      const o = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = 'sawtooth'; fl.type = 'bandpass'; fl.Q.value = 3.5;
      o.frequency.setValueAtTime(f0, t0); o.frequency.linearRampToValueAtTime(f1, t0 + dur * 0.35); o.frequency.linearRampToValueAtTime(f2, t0 + dur);
      fl.frequency.setValueAtTime(F0, t0); fl.frequency.linearRampToValueAtTime(F1, t0 + dur * 0.4); fl.frequency.linearRampToValueAtTime(F2, t0 + dur);
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.04); g.gain.setValueAtTime(vol, t0 + dur * 0.7); g.gain.linearRampToValueAtTime(0, t0 + dur);
      o.connect(fl); fl.connect(g); g.connect(sfx); o.start(t0); o.stop(t0 + dur + 0.02);
      if (rugueux) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 38; lg.gain.value = vol * rugueux; l.connect(lg); lg.connect(g.gain); l.start(t0); l.stop(t0 + dur + 0.02); }
    };
    if (nom === 'miaou') voix(t, 0.62, 560, 760, 480, 1800, 1400, 750, 0.07 * k);
    else if (nom === 'mraou') { voix(t, 0.42, 420, 560, 330, 1200, 1300, 600, 0.08 * k, 0.6); bruit(t, 0.08, 2500, 0.03 * k, 'bandpass'); }
    else if (nom === 'mrrp') voix(t, 0.24, 480, 640, 700, 900, 1300, 1500, 0.06 * k, 0.9);
    else if (nom === 'ronron') {
      for (const [d, l, f, v] of [[0, 0.55, 25, 1], [0.6, 0.42, 22, 0.6]]) {
        const s0 = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), am = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain(), g = ctx.createGain();
        s0.buffer = bruitBuf; fl.type = 'lowpass'; fl.frequency.value = 260; am.gain.value = 0.5; lfo.type = 'triangle'; lfo.frequency.value = f; lg.gain.value = 0.5;
        g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(0.5 * v * k, t + d + 0.12); g.gain.setValueAtTime(0.5 * v * k, t + d + l - 0.12); g.gain.linearRampToValueAtTime(0, t + d + l);
        lfo.connect(lg); lg.connect(am.gain); s0.connect(fl); fl.connect(am); am.connect(g); g.connect(sfx);
        s0.start(t + d, Math.random() * 1.5); s0.stop(t + d + l + 0.02); lfo.start(t + d); lfo.stop(t + d + l + 0.02);
      }
    } else if (nom === 'feule') {
      bruit(t, 0.05, 1800, 0.12 * k, 'bandpass');
      bruit(t + 0.03, 0.75, 3200, 0.1 * k, 'highpass');
      note(140, t + 0.05, 0.6, 'sawtooth', 0.025 * k, sfx, 500);
    } else if (nom === 'saut') bruit(t, 0.07, 3000, 0.025 * k, 'bandpass');
    else if (nom === 'atterrit') { bruit(t, 0.06, 380, 0.07 * k); bruit(t + 0.01, 0.04, 2600, 0.015 * k, 'bandpass'); }
  },
  // La voix de quelqu'un qui parle (rencontres.js, 27/12/2026) : un babil doux, pas de parole. Une syllabe par note : une
  // dent de scie adoucie, sa hauteur (ton : 105 Hz pour une voix grave, 190 à 230 pour une femme, 300 pour un enfant) qui
  // se promène d'une syllabe à l'autre et retombe à la fin (une question remonte), dans deux formants tirés au sort par
  // syllabe (des voyelles : a, é, o, i, ou) ; n syllabes (12 au plus), k : la distance. Un seul filtre et un seul gain pour
  // toute la phrase. Jamais écouté par son auteur ; babilVu compte les phrases (les bancs).
  babil(ton, n, k = 1, question = false, vif = 1) {
    this.babilVu = (this.babilVu || 0) + 1;
    if (!ctx || !actif || k < 0.03 || ctx.state !== 'running') return;
    const t0 = ctx.currentTime + 0.02, N = Math.max(1, Math.min(12, n | 0)), pas = 0.135 / vif;
    const o = ctx.createOscillator(), f1 = ctx.createBiquadFilter(), f2 = ctx.createBiquadFilter(), g = ctx.createGain(), g2 = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.type = 'sawtooth'; f1.type = 'bandpass'; f1.Q.value = 4; f2.type = 'bandpass'; f2.Q.value = 6; g2.gain.value = 0.5; lp.type = 'lowpass'; lp.frequency.value = 2600;
    g.gain.setValueAtTime(0, t0);
    let h = ton * (0.96 + Math.random() * 0.1), t = t0;
    for (let i = 0; i < N; i++) {
      const V = VOYELLES[Math.floor(Math.random() * VOYELLES.length)], d = pas * (0.75 + Math.random() * 0.6), fin = i === N - 1;
      h = Math.max(ton * 0.78, Math.min(ton * 1.32, h * (0.9 + Math.random() * 0.22)));
      const h1 = fin ? (question ? h * 1.28 : h * 0.8) : h * (0.97 + Math.random() * 0.08), v = 0.05 * k * (0.7 + Math.random() * 0.45);
      o.frequency.setValueAtTime(h, t); o.frequency.linearRampToValueAtTime(h1, t + d * 0.85);
      f1.frequency.setValueAtTime(V[0], t); f2.frequency.setValueAtTime(V[1], t);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.022); g.gain.setValueAtTime(v, t + d * 0.55); g.gain.linearRampToValueAtTime(0, t + d * 0.88);
      t += d * (Math.random() < 0.16 ? 1.7 : 1); // (une petite respiration de temps en temps)
    }
    o.connect(f1); o.connect(f2); f1.connect(lp); f2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(sfx);
    o.start(t0); o.stop(t + 0.05);
  },
  // l'église (eglise.js) : dedans, les pas résonnent ; l'orgue quand l'organiste répète, plein dedans, étouffé dehors (k : de
  // 0 à 1, selon la distance)
  eglise(dedans, orgue, k) {
    if (!ctx || !actif) return;
    if (!EG) { if (!dedans && !(orgue && k > 0.01)) return; creerEglise(); }
    const t = ctx.currentTime, on = orgue && k > 0.01;
    EG.brancher(dedans || on);
    reglerEglise(dedans, on, k, t);
    if (on && !EG.joue) { EG.joue = true; EG.seg = 0; EG.pas = 0; EG.prochaine = 0; }
    else if (!on && EG.joue && EG.og.gain.value < 0.005) EG.joue = false;
  },
  // (essais, l'église) l'orgue rendu hors ligne (egliseHorsLigne) ; la crête et le niveau de tout ce qui sort, sur ms (dB)
  egliseEssais: {
    horsLigne: egliseHorsLigne,
    crete(ms = 2000) {
      if (!ctx) return Promise.resolve(null);
      const a = ctx.createAnalyser(), d = new Float32Array(2048); a.fftSize = 2048; maitre.connect(a);
      return new Promise(ok => { let s = 0, n = 0, c = 0; const iv = setInterval(() => { a.getFloatTimeDomainData(d); for (const v of d) { s += v * v; n++; if (Math.abs(v) > c) c = Math.abs(v); } }, 40); setTimeout(() => { clearInterval(iv); maitre.disconnect(a); ok({ rms: 10 * Math.log10(s / n + 1e-12), crete: 20 * Math.log10(c + 1e-12), etat: ctx.state }); }, ms); });
    },
  },
  // sous la roche des Caves du domaine (souterrain.js ; k : 0 dehors, 1 au fond ; large : une grande salle) : les pas et ce qui
  // se joue reviennent en deux échos assourdis, branchés seulement dedans
  grotte(k, large = 0) {
    if (!ctx || !actif || (!GR && k < 0.02)) return;
    if (!GR) { const e = gain(1), lp = filtre('lowpass', 1900), so = gain(0), d1 = ctx.createDelay(0.5), d2 = ctx.createDelay(0.5), f1 = gain(0.42), f2 = gain(0.36), re = gain(0.9); d1.delayTime.value = 0.043; d2.delayTime.value = 0.071;
      e.connect(d1); e.connect(d2); d1.connect(f1); d2.connect(f2); f1.connect(lp); f2.connect(lp); lp.connect(re); re.connect(d1); re.connect(d2); lp.connect(so); GR = { so, re, be: branchement(sfx, e), bs: branchement(so, maitre) }; }
    const on = k > 0.02; GR.be(on); GR.bs(on); GR.so.gain.setTargetAtTime(on ? (0.34 + 0.16 * large) * k : 0, ctx.currentTime, 0.2); GR.re.gain.setTargetAtTime(0.78 + 0.16 * large, ctx.currentTime, 0.3);
  },
  // l'orgue du manège de la place (manege.js) : une valse écrite pour le jeu ; k de 0 à 1 (la distance), v l'allure du manège (à
  // l'arrêt et au départ, l'air traîne). Programmé 0,4 s d'avance. Il se tait quand la radio du véhicule ou la sono jouent
  manege(k, v = 1) {
    if (!ctx) return;
    const on = actif && k > 0.004 && !(dansVehicule && !radioCoupee) && !sJoue;
    if (!OM) { if (!on) return; const g = gain(0), lp = filtre('lowpass', 3600); g.connect(lp); OM = { g, br: branchement(lp, amb), pas: 0, t: 0, on: false }; }
    const t = ctx.currentTime; OM.on = on; OM.br(on); OM.g.gain.setTargetAtTime(on ? 0.62 * k : 0, t, 0.25);
    if (!on) return;
    if (OM.t < t) OM.t = t + 0.05;
    const c = 0.195 / Math.max(0.55, Math.min(1, 0.45 + 0.55 * v));
    while (OM.t < t + 0.4) { jouerManege(OM.pas, OM.t, c); OM.t += c; OM.pas = (OM.pas + 1) % (VALSE_M.length * 6); }
  },
  get orgueManege() { return OM ? { on: OM.on, pas: OM.pas } : null; },
  jouer(nom) {
    if (!ctx || !actif) return;
    const t = ctx.currentTime;
    switch (nom) {
      case 'vibre': for (const k of [0, 0.42]) note(150, t + k, 0.3, 'square', 0.05, sfx, 500); break;
      case 'notif': note(1046, t, 0.08, 'sine', 0.12, sfx); note(1568, t + 0.09, 0.12, 'sine', 0.12, sfx); break;
      case 'goutte': { const h = 900 + Math.random() * 700; note(h, t, 0.07, 'sine', 0.05, sfx, 0, true); note(h * 1.6, t + 0.03, 0.05, 'sine', 0.025, sfx, 0, true); break; } // (les Caves : l'eau qui passe la roche)
      case 'portail': bruit(t, 1.3, 190, 0.16, 'lowpass'); note(74, t, 1.1, 'sawtooth', 0.02, sfx, 260); bruit(t + 1.35, 0.12, 140, 0.3, 'lowpass'); break;
      case 'rail': bruit(t, 0.03, 1500, 0.05, 'bandpass'); bruit(t + 0.11, 0.03, 1250, 0.05, 'bandpass'); break;
      case 'cloche-train': note(1318, t, 0.5, 'sine', 0.09, sfx, 0, true); note(1318, t + 0.35, 0.7, 'sine', 0.09, sfx, 0, true); break;
      case 'pierre': bruit(t, 0.35, 320, 0.2, 'lowpass'); note(95, t + 0.3, 0.12, 'sine', 0.2, sfx); break;
      case 'bouchon': // le bouchon qui saute
        note(620, t, 0.05, 'sine', 0.12, sfx, 0, true); bruit(t, 0.03, 2400, 0.08, 'bandpass'); break;
      case 'verser': // le vin coule : glouglous de bruit filtré
        for (let i = 0; i < 9; i++) bruit(t + 0.1 * i + Math.random() * 0.03, 0.07, 520 + Math.random() * 260, 0.06, 'bandpass'); break;
      case 'tchin': // on trinque (le verre tinte)
        note(2093, t, 0.5, 'sine', 0.05, sfx, 0, true); note(3136, t, 0.35, 'sine', 0.025, sfx, 0, true); break;
      case 'erreur': note(392, t, 0.1, 'triangle', 0.1, sfx); note(330, t + 0.12, 0.16, 'triangle', 0.1, sfx); break; // refus doux : deux notes qui descendent
      case 'tap': case 'touche': // touche du téléphone : petit clic net
        bruit(t, 0.025, 3800, 0.08, 'highpass'); note(1900, t, 0.035, 'triangle', 0.05, sfx, 0, true); break;
      case 'stylo': // le stylo qui gratte sur l'écran (appelé en continu : limité à un grain toutes les 70 ms)
        if (t - tStylo < 0.07) break;
        tStylo = t; bruit(t, 0.08, hasard(2400, 4200), 0.05, 'bandpass'); break;
      case 'signe': note(f(79), t, 0.12, 'sine', 0.08, sfx, 0, true); note(f(86), t + 0.08, 0.25, 'sine', 0.08, sfx, 0, true); break;
      case 'choc': bruit(t, 0.25, 320, 0.6);
        { const o = note(70, t, 0.2, 'sine', 0.3, sfx); o.frequency.exponentialRampToValueAtTime(35, t + 0.2); }
        note(523, t, 0.45, 'sine', 0.05, sfx, 0, true); note(787, t, 0.3, 'sine', 0.04, sfx, 0, true); break; // résonance de tôle
      case 'carton': bruit(t, 0.12, 500, 0.35); break;
      case 'plouf': // un véhicule entre dans la Loire (loire.js) : la gerbe, puis les gouttes qui retombent
        bruit(t, 0.5, 700, 0.42, 'bandpass'); bruit(t + 0.05, 0.7, 2600, 0.12, 'highpass'); for (let i = 0; i < 6; i++) bruit(t + 0.35 + 0.09 * i + Math.random() * 0.05, 0.05, 1100 + Math.random() * 900, 0.05, 'bandpass'); break;
      case 'clapot': for (let i = 0; i < 3; i++) bruit(t + 0.13 * i + Math.random() * 0.06, 0.14, 420 + Math.random() * 380, 0.045, 'bandpass'); break; // (l'eau contre une coque, un pas dans l'eau)
      case 'secateur': // le sécateur (taille.js) : les lames qui se ferment, le bois qui cède, le ressort
        bruit(t, 0.018, 3400, 0.2, 'bandpass'); bruit(t + 0.03, 0.045, 1300, 0.26, 'bandpass'); bruit(t + 0.035, 0.06, 520, 0.14);
        note(1750, t + 0.1, 0.03, 'triangle', 0.03, sfx, 0, true); break;
      case 'pulve': bruit(t, 0.75, 5200, 0.05, 'highpass'); break; // la bouillie pulvérisée : un souffle fin (joué en boucle, mission 2)
      case 'remplir': for (let i = 0; i < 14; i++) bruit(t + 0.16 * i + Math.random() * 0.05, 0.12, 380 + Math.random() * 200, 0.05, 'bandpass'); break; // l'eau dans la cuve
      case 'portiere': bruit(t, 0.05, 2600, 0.22, 'bandpass'); bruit(t + 0.05, 0.09, 900, 0.12, 'bandpass'); break; // le loquet, la portière s'écarte
      case 'claque': bruit(t, 0.16, 280, 0.5); { const o = note(90, t, 0.14, 'sine', 0.22, sfx); o.frequency.exponentialRampToValueAtTime(50, t + 0.14); } break; // portière refermée
      case 'marche': bruit(t, 0.06, 1500, 0.2, 'bandpass'); note(310, t, 0.07, 'triangle', 0.04, sfx, 0, true); break; // pied sur le marchepied (tôle)
      case 'klaxon': note(392, t, 0.38, 'square', 0.05, sfx, 1600); note(494, t, 0.38, 'square', 0.05, sfx, 1600); break;
      case 'recul': note(1180, t, 0.22, 'square', 0.018, sfx, 1600); break; // (mission 6 : le bip du camion qui recule)
      case 'ligne': bruit(t, 0.46, 210, 0.05, 'lowpass'); note(74, t, 0.46, 'triangle', 0.03, sfx, 300); for (let i = 0; i < 3; i++) note(2100 + Math.random() * 1300, t + 0.05 + 0.14 * i + Math.random() * 0.05, 0.05, 'sine', 0.012 + Math.random() * 0.012, sfx); break; // (mission 6 : la ligne qui tourne, les bouteilles qui se touchent)
      case 'klaxonCar': note(233, t, 0.55, 'sawtooth', 0.05, sfx, 1100); note(294, t, 0.55, 'sawtooth', 0.045, sfx, 1100); break; // (le car : un avertisseur plus grave, plus long)
      case 'pschitt': { const fl = bruit(t, 0.7, 4200, 0.16, 'highpass'); fl.frequency.exponentialRampToValueAtTime(1500, t + 0.6); bruit(t + 0.05, 0.18, 260, 0.12); } break; // (les portes du car : l'air comprimé qui s'échappe, le vantail qui bute)
      case 'pouet': { // mode WTF : un passant aplati, comme un jouet qui couine
        const a = note(620, t, 0.15, 'square', 0.05, sfx, 2400); a.frequency.exponentialRampToValueAtTime(1500, t + 0.12);
        const b = note(1150, t + 0.16, 0.16, 'square', 0.04, sfx, 2400); b.frequency.exponentialRampToValueAtTime(650, t + 0.3);
      } break;
      case 'envoi': { const fl = bruit(t, 0.5, 600, 0.25, 'bandpass'); fl.frequency.exponentialRampToValueAtTime(4000, t + 0.45); } break;
      case 'envoye': // envoi réussi : deux notes claires qui montent
        note(f(88), t, 0.14, 'sine', 0.1, sfx, 0, true); note(f(95), t + 0.1, 0.35, 'sine', 0.1, sfx, 0, true);
        note(f(100), t + 0.1, 0.3, 'triangle', 0.03, sfx, 0, true); break;
      case 'etoile': note(660, t, 0.1, 'square', 0.05, sfx, 2000); note(520, t + 0.1, 0.16, 'square', 0.05, sfx, 2000); break;
      case 'carnet': note(f(79), t, 0.09, 'triangle', 0.1, sfx); note(f(86), t + 0.08, 0.22, 'triangle', 0.1, sfx); break; // (un succès du carnet : deux notes, comme un verre qu'on effleure)
      case 'succes': [72, 76, 79, 84].forEach((n, i) => note(f(n), t + i * 0.09, 0.2, 'triangle', 0.13, sfx));
        voix([f(60), f(64), f(67), f(72)], 'square', null, t + 0.38, 0.7, 0.03, sfx, 1800); break;
      case 'oiseau': oiseau(0.02); break;
      case 'debranche': bruit(t, 0.05, 1900, 0.28, 'bandpass'); note(180, t + 0.03, 0.07, 'triangle', 0.1, sfx); bruit(t + 0.16, 0.12, 700, 0.1); break; // (la prise d'une électrique : le verrou, le câble qui retombe)
      case 'elec-on': note(f(76), t, 0.12, 'sine', 0.05, sfx, 0, true); note(f(83), t + 0.11, 0.3, 'sine', 0.045, sfx, 0, true); tAllume = t + 0.15; break; // (une électrique : deux notes douces, pas de démarreur)
      case 'moteur-on': { // démarreur qui tourne, puis le moteur prend
        const o = ctx.createOscillator(), g = ctx.createGain(), m = ctx.createOscillator(), mg = ctx.createGain(), fl = filtre('lowpass', 900);
        o.type = 'sawtooth'; o.frequency.value = 85; m.frequency.value = 13; mg.gain.value = 0.04;
        m.connect(mg); mg.connect(g.gain); env(g.gain, t, 0.5, 0.05);
        o.connect(fl); fl.connect(g); g.connect(sfx); o.start(t); m.start(t); o.stop(t + 0.55); m.stop(t + 0.55);
        bruit(t + 0.45, 0.35, 220, 0.4);
        tAllume = t + 0.5;
      } break;
    }
  },
  // La caisse de Vitisoft (caisse.js, mission 4) : 'tiroir', le tiroir-caisse qui s'ouvre (un timbre clair, le tiroir qui
  // glisse et bute) ; 'imprimante', la facturette qui s'imprime (le crépitement de la tête thermique, la coupe) ;
  // 'remise', la remise appliquée (deux petites notes) ; 'medaille', le bilan du service (une montée, une note tenue)
  caisse(nom) {
    if (!ctx || !actif) return;
    const t = ctx.currentTime;
    if (nom === 'tiroir') {
      note(2637, t, 0.6, 'sine', 0.05, sfx, 0, true); note(3951, t + 0.01, 0.4, 'sine', 0.025, sfx, 0, true);
      { const fl = bruit(t + 0.08, 0.22, 700, 0.22, 'bandpass'); fl.frequency.exponentialRampToValueAtTime(260, t + 0.28); }
      bruit(t + 0.3, 0.09, 240, 0.4);
    } else if (nom === 'imprimante') {
      for (let i = 0; i < 12; i++) bruit(t + i * 0.05, 0.035, 2600 + (i & 1) * 700, 0.045, 'bandpass');
      bruit(t + 0.66, 0.05, 3800, 0.08, 'highpass');
    } else if (nom === 'remise') {
      note(f(84), t, 0.09, 'triangle', 0.06, sfx, 0, true); note(f(88), t + 0.07, 0.16, 'triangle', 0.06, sfx, 0, true);
    } else if (nom === 'medaille') {
      [72, 76, 79, 84].forEach((n, i) => note(f(n), t + i * 0.1, 0.24, 'triangle', 0.1, sfx));
      voix([f(84), f(88), f(91)], 'triangle', null, t + 0.42, 1.1, 0.05, sfx, 2600);
    }
  },
};
