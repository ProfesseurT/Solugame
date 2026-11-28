// Avant/après entrelacé : deux constructions du jeu ouvertes dans le même navigateur, au même endroit ; on mesure l'une,
// puis l'autre (celle qu'on ne mesure pas est gelée), tour à tour, N fois : la charge de la machine (d'autres bancs, d'autres
// agents) se partage entre les deux, et les médianes se comparent. Le temps de processeur d'une image (CL.profil : jeu +
// particules + avantRendu + hud + rendu ; sans l'attente de la carte graphique).
// Usage : node scripts/essai-ab.mjs avant.html apres.html (chemins depuis la racine ; garder une construction :
// cp index.html essais/avant.html)
//   LENT=4 (processeur 4 fois plus lent), QUALITE=faible|moyen|haut (haut), N (tours, 9), ENDROITS=a,b, TEL=1 (390 x 844),
//   M4=1 (la mission 4 reprise le jour J : la cour pleine l'après-midi, la soirée)
import puppeteer from 'puppeteer-core';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const [A, B] = process.argv.slice(2);
const LENT = Number(process.env.LENT || 1), N = Number(process.env.N || 9), Q = process.env.QUALITE || 'haut', M4 = !!process.env.M4;
const TEL = process.env.TEL ? true : false, W = TEL ? 390 : 1280, H = TEL ? 844 : 800;
const nav = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', protocolTimeout: 900000,
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', `--window-size=${W},${H}`, '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'],
  defaultViewport: { width: W, height: H, deviceScaleFactor: TEL ? 2 : 1, isMobile: TEL, hasTouch: TEL } });
const ouvrir = async nom => {
  const page = await nav.newPage(); const cdp = await page.target().createCDPSession();
  page.on('pageerror', e => console.log(nom, 'ERREUR', e.message));
  await page.goto('file://' + join(root, nom) + '?qualite=' + Q, { waitUntil: 'load' });
  await page.waitForFunction(() => window.CL && CL.mesures.pret, { timeout: 240000, polling: 50 });
  return { nom, page, cdp };
};
const pa = await ouvrir(A), pb = await ouvrir(B);
if (M4) {
  await pa.page.evaluate(() => {
    CL.jouer(); CL.step(30); CL.versMission4(); CL.step(60);
    const Q = CL.portes, J = CL.jeu;
    Q.selection = { total: 538 }; for (const k of ['ouverte', 'email', 'sms', 'courrier', 'relances']) Q.campagne[k] = true;
    Q.caisse.ouverte = true; Q.caisse.i = 10;
    Q.jourJ = Math.floor(J.minutes / 1440) + 1; Q.materiel = 'installe'; Q.plateaux = 'buffet'; Q.portable = 'pose'; Q.releve = true; Q.servis = 0; Q.etape = 'degustation';
    CL.SAUVE.enregistrer({ mission: 'portes', minutes: Q.jourJ * 1440 + 15 * 60, ventes: 0, etat: Q.instantane(), quand: Date.now() });
    CL.SAUVE.fige = true;
  });
  for (const p of [pa, pb]) { await p.page.reload({ waitUntil: 'load' }); await p.page.waitForFunction(() => window.CL && CL.mesures.pret, { timeout: 240000, polling: 50 }); }
}
for (const p of [pa, pb]) await p.page.evaluate(q => { CL.palier(q); CL.jouer(); CL.step(30); }, Q);
if (LENT > 1) for (const p of [pa, pb]) await p.page.emulateCPUThrottling(LENT);
const geler = async (p, oui) => p.cdp.send('Page.setWebLifecycleState', { state: oui ? 'frozen' : 'active' });
const ENDROITS = M4 ? {
  portes: () => { CL.teleporter(-89.5, -46, -Math.PI / 2); CL.step(60 * 30); CL.teleporter(-89.5, -46, -Math.PI / 2); CL.step(30); },
  soiree: () => { const J = CL.jeu, Q = CL.portes; J.minutes = Q.jourJ * 1440 + 19 * 60 + 45; CL.step(60 * 30); CL.teleporter(-89.5, -46, -Math.PI / 2); CL.step(30); },
} : {
  domaine: () => { CL.jeu.minutes = 600; CL.teleporter(-99, -55, 0); CL.step(90); },
  bourg: () => { CL.jeu.minutes = 600; CL.teleporter(60, 10, Math.PI / 2); CL.step(120); },
  place: () => { CL.jeu.minutes = 600; CL.teleporter(95, -30, Math.PI); CL.step(120); },
  ecole: () => { CL.jeu.minutes = 602; CL.teleporter(108, -20, Math.PI / 2); CL.step(400); },
  chateau: () => { const C = CL.relief.CHATEAU; CL.jeu.minutes = 780; CL.teleporter(C.x, C.z - 24, 0); CL.step(240); },
};
const voulus = process.env.ENDROITS ? process.env.ENDROITS.split(',') : Object.keys(ENDROITS);
const med = v => { const s = [...v].sort((a, b) => a - b); return s[s.length >> 1]; };
console.log(`${TEL ? '390x844' : '1280x800'}, palier ${Q}, processeur x${LENT}, ${N} tours ; ms de processeur par image (jeu / rendu / total), médianes ${A} > ${B}`);
for (const nom of voulus) {
  for (const p of [pa, pb]) { await geler(p, false); await p.page.evaluate(`(${ENDROITS[nom]})()`); }
  const res = { [A]: [], [B]: [] };
  for (let k = 0; k < N; k++) for (const [p, q] of k % 2 ? [[pb, pa], [pa, pb]] : [[pa, pb], [pb, pa]]) {
    await geler(q, true); await geler(p, false);
    const r = await p.page.evaluate(() => { CL.profil(10); return CL.profil(60); });
    res[p.nom].push(r);
  }
  for (const p of [pa, pb]) await geler(p, false);
  const l = n => { const R = res[n]; const j = med(R.map(r => r.jeu)), re = med(R.map(r => r.rendu)), t = med(R.map(r => r.jeu + r.particules + r.avantRendu + r.hud + r.rendu)); return [j, re, t]; };
  const [a, b] = [l(A), l(B)];
  console.log(`${nom.padEnd(8)} jeu ${a[0].toFixed(2)} > ${b[0].toFixed(2)} | rendu ${a[1].toFixed(2)} > ${b[1].toFixed(2)} | total ${a[2].toFixed(2)} > ${b[2].toFixed(2)} (${((b[2] / a[2] - 1) * 100).toFixed(0)} %)`);
}
await nav.close();
