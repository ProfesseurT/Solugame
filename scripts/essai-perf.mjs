// Banc de l'optimisation : ce que coûte le jeu, endroit par endroit, avec le détail de chaque étape d'une image.
// Usage : node scripts/essai-perf.mjs [LARGEURxHAUTEUR] [fichier.json]
//   LENT=4         processeur 4 fois plus lent (Chrome)
//   QUALITE=nom    palier imposé (faible, moyen, haut) ; sinon celui que choisit le jeu, puis imposé pour les mesures
//   CAPTURES=dir   une capture par endroit dans essais/<dir>/ (mêmes cadrages d'un passage à l'autre : avant/après)
//   ENDROITS=a,b   seulement ces endroits
//   PAGE=chemin    une autre page que index.html (une construction gardée, pour comparer avant et après)
//   M4=1           la mission 4 : la partie reprise le jour J des portes ouvertes (la dégustation, Marc à la caisse) ; les
//                  endroits « portes » (la cour pleine, l'après-midi) et « soiree » (19 h 45 : les guirlandes, le bal)
//   PROFIL=1       profil du processeur et des allocations à chaque endroit (les fonctions qui coûtent le plus, celles
//                  qui allouent le plus) ; lit dist/noms.html, construite avec ses noms (NOMS=1 node scripts/build.mjs)
// Pour chaque endroit : le coût d'une image (CL.profil : jeu, particules, avantRendu, hud, rendu, attente de la carte
// graphique ; cette attente compte surtout l'aller-retour jusqu'au processus de la carte graphique), le vrai temps de la
// carte graphique (requêtes de temps EXT_disjoint_timer_query : l'image entière, dont la passe d'ombre), les appels de dessin et triangles (ombres comprises), les matrices recalculées (multiplications de matrices
// par image, rendu compris), les écritures dans la page (mutations du DOM par image), la mémoire allouée par image (le tas
// JavaScript, ramasse-miettes forcé avant). Démarrage et mémoire en tête. Sortie : un tableau sur la console, et le JSON.
// Sous la charge (d'autres bancs en même temps), les temps sont bruités : chaque mesure est la médiane de plusieurs
// passages (PASSES, 3 par défaut).
import puppeteer from 'puppeteer-core';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const [taille = '1280x800', fichier = ''] = process.argv.slice(2);
const [W, H] = taille.split('x').map(Number);
const LENT = Number(process.env.LENT || 1), PASSES = Number(process.env.PASSES || 3), PROFIL = !!process.env.PROFIL;
const CAPT = process.env.CAPTURES ? join(root, 'essais', process.env.CAPTURES) : null;
if (CAPT) await mkdir(CAPT, { recursive: true });
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const navigateur = await puppeteer.launch({
  executablePath: CHROME, headless: 'new', protocolTimeout: 900000,
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--js-flags=--expose-gc', '--autoplay-policy=no-user-gesture-required', `--window-size=${W},${H}`],
  defaultViewport: { width: W, height: H, deviceScaleFactor: W < 600 ? 2 : 1, isMobile: W < 600, hasTouch: W < 600 },
});
const page = await navigateur.newPage();
const erreurs = [];
page.on('pageerror', e => erreurs.push('pageerror: ' + e.message));
if (LENT > 1) await page.emulateCPUThrottling(LENT);
await page.goto('file://' + join(root, process.env.PAGE || (PROFIL ? 'dist/noms.html' : 'index.html')) + (process.env.QUALITE ? '?qualite=' + process.env.QUALITE : ''), { waitUntil: 'load', timeout: 180000 });
await page.waitForFunction(() => window.CL && CL.mesures.pret, { timeout: 240000, polling: 50 });
const ev = (f, ...a) => page.evaluate(f, ...a);
const M4 = !!process.env.M4;
if (M4) {
  // (comme le banc soiree, scripts/essai.mjs : une partie enregistrée le jour J, la page rechargée ; CL.jouer la reprend)
  await ev(() => {
    CL.jouer(); CL.step(30);
    CL.versMission4(); CL.step(60);
    const Q = CL.portes, J = CL.jeu;
    Q.selection = { total: 538 }; for (const k of ['ouverte', 'email', 'sms', 'courrier', 'relances']) Q.campagne[k] = true;
    Q.caisse.ouverte = true; Q.caisse.i = 10;
    Q.jourJ = Math.floor(J.minutes / 1440) + 1; Q.materiel = 'installe'; Q.plateaux = 'buffet'; Q.portable = 'pose'; Q.releve = true; Q.servis = 0; Q.etape = 'degustation';
    CL.SAUVE.enregistrer({ mission: 'portes', minutes: Q.jourJ * 1440 + 15 * 60, ventes: 0, etat: Q.instantane(), quand: Date.now() });
    CL.SAUVE.fige = true;
  });
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => window.CL && CL.mesures.pret, { timeout: 240000, polling: 50 });
}
const demarrage = await ev(() => ({ ...CL.mesures, fcp: Math.round((performance.getEntriesByName('first-contentful-paint')[0] || {}).startTime || 0) }));
// la sonde de l'accueil choisit le palier (sauf palier imposé) : on la laisse finir avant de compter
await new Promise(r => setTimeout(r, 2500));
const choisi = await ev(() => CL.qualite.nom + ' ratio ' + CL.ratio + ' ; sonde ' + (CL.mesures.sonde || ''));
const memAccueil = await ev(() => CL.memoire());

// les outils de mesure, dans la page
await ev(() => {
  const M4 = CL.camera.matrixWorld.constructor.prototype, mult = M4.multiplyMatrices;
  window.PERF = {
    nMat: 0,
    compterMatrices() { M4.multiplyMatrices = function (a, b) { PERF.nMat++; return mult.call(this, a, b); }; },
    arreterMatrices() { M4.multiplyMatrices = mult; },
    // le temps de la carte graphique : une requête autour de la passe d'ombre, d'autres autour du reste de l'image (lues plus
    // tard : WebGL ne donne le résultat d'une requête qu'après un retour à la boucle du navigateur)
    gpu(n) {
      const R = CL.renderer, gl = R.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
      if (!ext) return;
      const T = ext.TIME_ELAPSED_EXT, sm = R.shadowMap, render0 = R.render, smr0 = sm.render, images = PERF.images = PERF.images || [];
      let ouverte = null, im = null;
      const ouvrir = k => { const q = gl.createQuery(); gl.beginQuery(T, q); ouverte = q; im[k].push(q); };
      const fermer = () => { if (ouverte) { gl.endQuery(T); ouverte = null; } };
      sm.render = function (...a) { fermer(); ouvrir('ombre'); smr0.apply(this, a); fermer(); ouvrir('reste'); };
      // (le post-traitement, rendu.js, rappelle renderer.render pour ses passes : une seule requête ouverte à la fois, celle de
      // l'image entière ; sans cela, les requêtes imbriquées rendaient n'importe quoi au palier haut : 60 ms, 27/12/2026)
      let prof = 0;
      R.render = function (...a) { if (prof) { render0.apply(this, a); return; } prof = 1; im = { ombre: [], reste: [] }; images.push(im); ouvrir('reste'); try { render0.apply(this, a); } finally { fermer(); prof = 0; } };
      CL.profil(n);
      R.render = render0; sm.render = smr0;
    },
    lireGpu() {
      const gl = CL.renderer.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'), images = PERF.images || [];
      PERF.images = [];
      if (!ext || !images.length || gl.getParameter(ext.GPU_DISJOINT_EXT)) return { gpuImage: null, gpuOmbre: null };
      const lire = l => l.reduce((s, q) => { const v = gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE) ? gl.getQueryParameter(q, gl.QUERY_RESULT) : NaN; gl.deleteQuery(q); return s + v; }, 0) / 1e6;
      const om = [], to = [];
      for (const i of images) { const a = lire(i.ombre), b = lire(i.reste); if (a + b >= 0) { om.push(a); to.push(a + b); } }
      const med = v => { const s = [...v].sort((a, b) => a - b); return s[s.length >> 1]; };
      return to.length ? { gpuImage: +med(to).toFixed(2), gpuOmbre: +med(om).toFixed(2), n: to.length } : { gpuImage: null, gpuOmbre: null };
    },
    mutations: 0,
    obs: new MutationObserver(l => { PERF.mutations += l.length; }),
    mesurer(passes) {
      const med = v => { const s = [...v].sort((a, b) => a - b); return s[s.length >> 1]; };
      const P = [];
      for (let k = 0; k < passes; k++) { CL.profil(20); P.push(CL.profil(90)); }
      const prof = {}; for (const c of Object.keys(P[0])) prof[c] = med(P.map(p => p[c]));
      const total = Object.values(prof).reduce((a, b) => a + b, 0);
      // appels de dessin, triangles (ombres comprises) : CL.bench
      const b = CL.bench(10), calls = +b.match(/(\d+) appels/)[1], tri = +b.match(/(\d+) triangles/)[1];
      // matrices : une image (jeu + rendu)
      PERF.nMat = 0; PERF.compterMatrices(); CL.profil(1); PERF.arreterMatrices(); const mat = PERF.nMat;
      // DOM : mutations par image
      PERF.mutations = 0; PERF.obs.observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true });
      CL.profil(30); PERF.obs.takeRecords().forEach(() => PERF.mutations++); PERF.obs.disconnect(); const dom = PERF.mutations / 30;
      // tas : octets alloués par image (le ramasse-miettes forcé avant ; s'il passe pendant, la mesure est écartée)
      const allocs = [];
      for (let k = 0; k < 3; k++) { if (window.gc) gc(); const a = performance.memory.usedJSHeapSize; CL.profil(20); const d = performance.memory.usedJSHeapSize - a; if (d > 0) allocs.push(d / 20); }
      for (let k = 0; k < passes; k++) PERF.gpu(40);
      return { total: +total.toFixed(2), ...prof, calls, tri, mat, dom: +dom.toFixed(1), koImage: allocs.length ? +(med(allocs) / 1024).toFixed(1) : null };
    },
  };
});

// les endroits : [nom, préparation (dans la page), cadrage de la capture]
const ENDROITS = [
  ['domaine', () => { CL.jeu.minutes = 10 * 60; CL.teleporter(-99, -55, 0); CL.step(90); }],
  ['route', () => { CL.jeu.minutes = 10 * 60; CL.teleporter(-30, 10, Math.PI / 2); CL.step(90); }],
  ['bourg', () => { CL.jeu.minutes = 10 * 60; CL.teleporter(60, 10, Math.PI / 2); CL.step(120); }],
  ['place', () => { CL.jeu.minutes = 10 * 60; CL.teleporter(95, -30, Math.PI); CL.step(120); }],
  // la rue du Chevet (18/12/2026) : à son entrée sur la départementale, vers le chevet de l'église
  ['chevet', () => { CL.jeu.minutes = 10 * 60; CL.teleporter(165, 4, Math.PI); CL.step(120); }],
  // le Vieux Bourg (23/12/2026, vieuxbourg.js) : du parvis de l'église vers le portail ; dans la rue du Presbytère, vers
  // la placette du Cloître ; de la départementale, à l'entrée de la zone d'activités, vers le chevet
  ['parvis', () => { CL.jeu.minutes = 10 * 60; CL.teleporter(108, -52, Math.PI / 2); CL.step(120); }],
  ['presbytere', () => { CL.jeu.minutes = 10 * 60; CL.teleporter(106, -80.6, Math.PI / 2); CL.step(120); }],
  // (les nouveaux quartiers à 15 h 15, du monde dehors : habitants.js, 24/12/2026)
  ['mail', () => { CL.jeu.minutes = 15 * 60 + 15; CL.teleporter(128, -79, Math.PI / 2); CL.step(240); }],
  ['caves', () => { CL.jeu.minutes = 15 * 60 + 15; CL.teleporter(-62, -264, Math.PI / 2); CL.step(240); }],
  ['clos', () => { CL.jeu.minutes = 15 * 60 + 15; CL.teleporter(70, -131, Math.PI); CL.step(240); }],
  ['est', () => { CL.jeu.minutes = 10 * 60; CL.teleporter(200, 10, -Math.PI / 2); CL.step(120); }],
  // la récréation de 10 h, devant la grille de l'école (les enfants créés en approchant, un par image)
  ['ecole', () => { CL.jeu.minutes = 10 * 60 + 2; CL.teleporter(108, -20, Math.PI / 2); CL.step(400); }],
  // le village du château, 13 h : terrasses, serveurs, touristes
  ['chateau', () => { const C = CL.relief.CHATEAU; CL.jeu.minutes = 13 * 60; CL.teleporter(C.x, C.z - 24, 0); CL.step(240); }],
  ['vignes', () => { CL.jeu.minutes = 10 * 60; CL.teleporter(-130, 60, 0); CL.step(90); }],
  // (27/12/2026, le lot du moteur : la ville qui a grossi) la rue du Pressoir vers l'est, la place du Marché, le stade le
  // soir (18 h 30, les projecteurs), la Croix-Verte, les Varennes, la coopérative, et au volant du van, à fond sur la
  // départementale vers le bourg (le véhicule roule pendant la mesure : elle traverse la ville, la même d'une page à l'autre)
  ['pressoir', () => { CL.jeu.minutes = 10 * 60; CL.teleporter(60, 60, Math.PI / 2); CL.step(240); }],
  ['marche', () => { CL.jeu.minutes = 10 * 60; CL.teleporter(70, 58, Math.PI); CL.step(240); }],
  ['stade', () => { CL.jeu.minutes = 18 * 60 + 30; CL.teleporter(54, 146, Math.PI / 2); CL.step(240); }],
  ['croixverte', () => { CL.jeu.minutes = 10 * 60; CL.teleporter(-150, 134, Math.PI / 2); CL.step(240); }],
  ['varennes', () => { CL.jeu.minutes = 10 * 60; CL.teleporter(-10, -125, Math.PI / 2); CL.step(240); }],
  ['coop', () => { CL.jeu.minutes = 10 * 60; CL.teleporter(112, -300, Math.PI / 2); CL.step(240); }],
  // la nuit au bourg et sur la place, le samedi 12 à 22 h (24/12/2026, noel.js : tout le décor de Noël, ses lumières)
  ['bourg-nuit', () => { CL.jeu.minutes = 4 * 1440 + 22 * 60; CL.teleporter(60, 10, Math.PI / 2); CL.step(120); }],
  ['place-nuit', () => { CL.jeu.minutes = 4 * 1440 + 22 * 60; CL.teleporter(95, -30, Math.PI); CL.step(120); }],
  // la mission 4 (M4=1) : la cour pleine l'après-midi (la partie reprise à 15 h : la dégustation, Marc à la caisse), puis la
  // soirée (19 h 45 : les guirlandes, le bal, plus de monde à table), regardée depuis le parvis
  ['portes', () => { CL.teleporter(-89.5, -46, -Math.PI / 2); CL.step(60 * 30); CL.teleporter(-89.5, -46, -Math.PI / 2); CL.step(30); }],
  ['soiree', () => {
    const J = CL.jeu, Q = CL.portes; J.minutes = Q.jourJ * 1440 + 19 * 60 + 45; CL.step(60 * 30);
    CL.teleporter(-89.5, -46, -Math.PI / 2); CL.step(30);
  }],
  ['volant', () => {
    CL.jeu.minutes = 10 * 60; const p = CL.vehicule('van').p.pos; CL.teleporter(p.x + 2.2, p.z, 0); CL.step(3); CL.agir(); CL.finirGeste();
    CL.teleporter(-170, 10, Math.PI / 2); CL.ctrl.ky = -1; CL.step(120);
  }],
  // dedans, chez Solumatic, un jeudi à 10 h (tout le monde là)
  ['solumatic', () => {
    if (CL.jeu.auVolant) { CL.ctrl.ky = 0; CL.step(300); CL.agir(); CL.finirGeste(); CL.step(10); } // (descendu du van de l'endroit d'avant)
    const LS = CL.monde.lieux.solumatic, J = CL.jeu; J.minutes = 2 * 1440 + 10 * 60;
    CL.teleporter(LS.dehors.x + 0.6, LS.dehors.z, -Math.PI / 2); CL.step(30); CL.agir(); CL.finirGeste(); CL.step(240);
  }],
];
// profil du processeur (échantillons) et des allocations pendant 240 images : les fonctions les plus coûteuses (temps propre),
// celles qui allouent le plus
const cdp = PROFIL ? await page.target().createCDPSession() : null;
async function profiler() {
  await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 100 });
  await cdp.send('HeapProfiler.enable');
  await cdp.send('Profiler.start'); await cdp.send('HeapProfiler.startSampling', { samplingInterval: 2048, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
  await ev(() => CL.bench(240)); // (sans attendre la carte graphique à chaque image, comme le jeu)
  const { profile } = await cdp.send('Profiler.stop'), { profile: tas } = await cdp.send('HeapProfiler.stopSampling');
  const temps = new Map(), dts = profile.timeDeltas, parId = new Map(profile.nodes.map(n => [n.id, n]));
  let total = 0;
  for (let i = 0; i < profile.samples.length; i++) {
    const n = parId.get(profile.samples[i]), cf = n.callFrame, k = (cf.functionName || '(anonyme)') + ':' + cf.lineNumber, d = dts[i] || 0;
    total += d; temps.set(k, (temps.get(k) || 0) + d);
  }
  const allocs = new Map(); let totA = 0;
  const marcher = (n) => { const cf = n.callFrame, k = (cf.functionName || '(anonyme)') + ':' + cf.lineNumber; const o = n.selfSize || 0; totA += o; if (o) allocs.set(k, (allocs.get(k) || 0) + o); for (const e of n.children || []) marcher(e); };
  marcher(tas.head);
  const haut = (m, t, n) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${k} ${(100 * v / t).toFixed(1)} %`);
  return { cpu: haut(temps, total, 30), allocs: haut(allocs, totA, 20), allocKoImage: +(totA / 240 / 1024).toFixed(1) };
}
const voulus = process.env.ENDROITS ? process.env.ENDROITS.split(',') : M4 ? ['portes', 'soiree'] : ENDROITS.map(e => e[0]).filter(n => n !== 'portes' && n !== 'soiree');
const forcer = process.env.QUALITE || (await ev(() => CL.qualite.nom));
await ev(q => { CL.palier(q); CL.jouer(); CL.step(30); }, forcer);
await new Promise(r => setTimeout(r, 1500)); // compilation des shaders
const res = {};
let memJeu = null; // (la mémoire en jeu, dehors : mesurée sur la place, ou au dernier endroit dehors)
for (const [nom, prep] of ENDROITS) {
  if (voulus && !voulus.includes(nom)) continue;
  try {
    await ev(`(${prep})()`);
    await new Promise(r => setTimeout(r, 300));
    res[nom] = await ev(n => PERF.mesurer(n), PASSES);
    await new Promise(r => setTimeout(r, 400));
    Object.assign(res[nom], await ev(() => PERF.lireGpu()));
    res[nom].info = await ev(() => CL.jeu.heureTxt + (CL.visiteurs.presents ? ', ' + CL.visiteurs.presents + ' visiteurs' : ''));
    if (PROFIL) res[nom].profil = await profiler();
    if (nom !== 'solumatic' && (!memJeu || nom === 'place')) memJeu = await ev(() => CL.memoire());
    if (CAPT) { await ev(() => { CL.step(1); }); await page.screenshot({ path: join(CAPT, nom + '.jpg'), type: 'jpeg', quality: 88 }); }
  } catch (e) { res[nom] = { erreur: e.message.slice(0, 200) }; }
}

const ligne = (n, r) => r.erreur ? `${n.padEnd(10)} ${r.erreur}` : `${n.padEnd(10)} jeu ${r.jeu.toFixed(2)} part ${r.particules.toFixed(2)} avantR ${r.avantRendu.toFixed(2)} hud ${r.hud.toFixed(2)} rendu ${r.rendu.toFixed(2)} (attente ${r.gpu.toFixed(2)}) | carte graphique ${r.gpuImage} ms dont ombre ${r.gpuOmbre} | ${r.calls} appels ${(r.tri / 1000).toFixed(0)} k tri | ${r.mat} mat | dom ${r.dom}/img | ${r.koImage} Ko/img | ${r.info}`;
console.log(`${taille}, processeur x${LENT}, palier ${forcer} (choisi : ${choisi})`);
console.log(`démarrage : accueil ${demarrage.fcp} ms, moteur prêt ${demarrage.debut} ms, monde construit en ${demarrage.construction} ms, personnages +${demarrage.persos} ms, script fini +${demarrage.script} ms, image 3D prête ${demarrage.pret} ms`);
if (demarrage.etapes) console.log('étapes (ms depuis le début du script) : ' + Object.entries(demarrage.etapes).map(([k, v]) => k + ' ' + v).join(', '));
console.log('mémoire accueil', JSON.stringify(memAccueil));
for (const [n, r] of Object.entries(res)) {
  console.log(ligne(n, r));
  if (r.profil) console.log('   processeur : ' + r.profil.cpu.join(' | ') + '\n   allocations (' + r.profil.allocKoImage + ' Ko/image) : ' + r.profil.allocs.join(' | '));
}
console.log('mémoire jeu', JSON.stringify(memJeu));
if (fichier) await writeFile(fichier, JSON.stringify({ taille, LENT, palier: forcer, choisi, demarrage, memAccueil, memJeu, res }, null, 1));
await navigateur.close();
if (erreurs.length) { console.log('\nERREURS :\n' + [...new Set(erreurs)].join('\n')); process.exit(1); }
