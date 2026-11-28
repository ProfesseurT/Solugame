// Avant/après entrelacé : deux constructions du jeu ouvertes dans le même navigateur, au même endroit ; on mesure l'une,
// puis l'autre (celle qu'on ne mesure pas est gelée), tour à tour, N fois : la charge de la machine (d'autres bancs, d'autres
// agents) se partage entre les deux. Le temps de processeur d'une image (CL.profil : jeu + particules + avantRendu + hud +
// rendu ; sans l'attente de la carte graphique), en médianes. La page ouverte en second est mesurée, toujours, un peu plus
// lente ou plus rapide que la première (jusqu'à 15 %, constaté en comparant une page à sa copie, le 28/11/2026) : tout est
// donc mesuré deux fois, dans un navigateur neuf, dans un ordre puis dans l'autre ; l'écart donné est la racine du produit
// des deux rapports (l'effet de l'ordre s'annule), les temps la moyenne des deux passages.
// Usage : node scripts/essai-ab.mjs avant.html apres.html (chemins depuis la racine ; garder une construction :
// cp index.html essais/avant.html)
//   LENT=4 (processeur 4 fois plus lent), QUALITE=faible|moyen|haut (haut), N (tours, 7), ENDROITS=a,b, TEL=1 (390 x 844),
//   M4=1 (la mission 4 reprise le jour J : la cour pleine l'après-midi, la soirée)
import puppeteer from 'puppeteer-core';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const [A, B] = process.argv.slice(2);
const LENT = Number(process.env.LENT || 1), N = Number(process.env.N || 7), Q = process.env.QUALITE || 'haut', M4 = !!process.env.M4;
const TEL = !!process.env.TEL, W = TEL ? 390 : 1280, H = TEL ? 844 : 800;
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

// un passage : les deux pages dans un navigateur neuf, premier ouvert d'abord ; rend { endroit: { page: [jeu, rendu, total] } }
async function passage(premier, second) {
  const nav = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', protocolTimeout: 900000,
    args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', `--window-size=${W},${H}`, '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'],
    defaultViewport: { width: W, height: H, deviceScaleFactor: TEL ? 2 : 1, isMobile: TEL, hasTouch: TEL } });
  const ouvrir = async nom => {
    const page = await nav.newPage(), cdp = await page.target().createCDPSession();
    page.on('pageerror', e => console.log(nom, 'ERREUR', e.message));
    await page.goto('file://' + join(root, nom) + '?qualite=' + Q, { waitUntil: 'load' });
    await page.waitForFunction(() => window.CL && CL.mesures.pret, { timeout: 240000, polling: 50 });
    return { nom, page, cdp };
  };
  const pa = await ouvrir(premier), pb = await ouvrir(second);
  if (M4) {
    // (comme le banc soiree : une partie enregistrée le jour J, les deux pages rechargées la reprennent)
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
  const geler = (p, oui) => p.cdp.send('Page.setWebLifecycleState', { state: oui ? 'frozen' : 'active' });
  const out = {};
  for (const nom of voulus) {
    for (const p of [pa, pb]) { await geler(p, false); await p.page.evaluate(`(${ENDROITS[nom]})()`); }
    const res = new Map([[pa, []], [pb, []]]);
    for (let k = 0; k < N; k++) for (const [p, q] of k % 2 ? [[pb, pa], [pa, pb]] : [[pa, pb], [pb, pa]]) {
      await geler(q, true); await geler(p, false);
      res.get(p).push(await p.page.evaluate(() => { CL.profil(10); return CL.profil(60); }));
    }
    for (const p of [pa, pb]) await geler(p, false);
    out[nom] = {};
    for (const [p, R] of res) out[nom][p.nom] = [med(R.map(r => r.jeu)), med(R.map(r => r.rendu)), med(R.map(r => r.jeu + r.particules + r.avantRendu + r.hud + r.rendu))];
  }
  await nav.close();
  return out;
}
const r1 = await passage(A, B), r2 = await passage(B, A);
console.log(`${TEL ? '390x844' : '1280x800'}, palier ${Q}, processeur x${LENT}, ${N} tours, deux ordres ; ms de processeur par image, ${A} > ${B}`);
const f = x => x.toFixed(2), moy = (x, y) => (x + y) / 2;
for (const nom of voulus) {
  const a1 = r1[nom][A], b1 = r1[nom][B], a2 = r2[nom][A], b2 = r2[nom][B];
  const e = Math.sqrt((b1[2] / a1[2]) * (b2[2] / a2[2]));
  console.log(`${nom.padEnd(8)} jeu ${f(moy(a1[0], a2[0]))} > ${f(moy(b1[0], b2[0]))} | rendu ${f(moy(a1[1], a2[1]))} > ${f(moy(b1[1], b2[1]))} | total ${f(moy(a1[2], a2[2]))} > ${f(moy(b1[2], b2[2]))} (${((e - 1) * 100).toFixed(0)} % ; un ordre ${((b1[2] / a1[2] - 1) * 100).toFixed(0)} %, l'autre ${((b2[2] / a2[2] - 1) * 100).toFixed(0)} %)`);
}
