// Captures avant/après aux mêmes cadrages : chaque page (une construction du jeu) au même endroit, à la même heure, la
// caméra posée à la main (CL.photo), le même nombre d'images jouées, Math.random réglé ; l'image lue juste après le rendu
// (PNG). Puis l'écart entre les deux premières pages (ImageMagick : compare, pixels qui diffèrent de plus de 2 %) et une
// image de l'écart par cadrage. Ce qui bouge tout seul (les gens, les nuages) diffère d'un passage à l'autre : comparer
// d'abord une page à elle-même (une copie) pour connaître ce bruit.
// Usage : node scripts/essai-captures.mjs dossier essais/avant.html essais/apres.html (captures dans essais/<dossier>/)
import puppeteer from 'puppeteer-core';
import { writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join, basename } from 'node:path';
import { execSync } from 'node:child_process';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const [dir, ...pages] = process.argv.slice(2);
const out = join(root, 'essais', dir); await mkdir(out, { recursive: true });
// [nom, minutes, joueur (x, z, h), caméra (px, py, pz, tx, ty, tz)] ; le château : devant, depuis le tour
const VUES = [
  ['place', 600, [95, -30, Math.PI], [96, 4, -14, 95, 1, -40]],
  ['bourg', 600, [60, 10, Math.PI / 2], [52, 3.5, 14, 75, 1, 4]],
  ['mairie', 600, [95, -60, Math.PI], [101, 4, -58, 93, 1, -82]],
  ['bourg-ouest', 600, [36, -16, 0], [40, 4, -10, 28, 1, -36]],
  ['ecole', 602, [108, -20, Math.PI / 2], [104, 4, -14, 128, 1, -26]],
  ['domaine', 600, [-99, -55, 0], [-88, 4, -40, -100, 1, -58]],
  ['chateau', 780, null, null],
  ['soir', 1170, [95, -30, Math.PI], [96, 4, -14, 95, 1, -40]],
  // (24/12/2026, le post-traitement : la nuit sur la place et au domaine, la halle du chai, le tunnel de la Garenne)
  ['nuit', 1320, [95, -30, Math.PI], [96, 4, -14, 95, 1, -40]],
  ['domaine-nuit', 1320, [-99, -55, 0], [-88, 4, -40, -100, 1, -58]],
  ['bourg-nuit', 1320, [60, 10, Math.PI / 2], [52, 3.5, 14, 75, 1, 4]],
  ['chai', 600, [-70, -47, Math.PI], [-66, 3.2, -41, -72, 1, -56]],
  ['tunnel', 600, 'tunnel', null],
  // (27/12/2026, le lot du moteur : les quartiers bâtis à part, de près, de haut et de loin ; leurs chaussées restent quand
  // le groupe de près laisse la place à la silhouette)
  ['pressoir', 600, [60, 60, Math.PI / 2], [56, 3.5, 60, 100, 1, 60]],
  ['clos-haut', 600, [47, 10, 0], [20, 70, -80, 110, 0, 80]],
  ['croix-loin', 600, [-99, -55, 0], [-99, 40, -60, -130, 0, 140]],
  ['stade', 600, [54, 146, Math.PI / 2], [50, 4, 150, 80, 1, 146]],
  // (26/12/2026, voir de loin : la route vers le bourg depuis le domaine, les faubourgs du sud, le nord depuis la rue des
  // Hauts, l'entrée est, les hameaux depuis la route de la coopérative)
  ['loin-route', 600, [-95, 10, Math.PI / 2], [-100, 4, 12, 0, 2, 9]],
  ['loin-sud', 600, [-40, 60, 0], [-45, 9, 40, -110, 2, 150]],
  ['loin-nord', 600, [80, -90, Math.PI], [78, 12, -80, 70, 2, -180]],
  ['loin-est', 600, [330, 12, -Math.PI / 2], [335, 5, 13, 200, 3, 10]],
  ['loin-hameau', 600, [60, -150, Math.PI], [90, 10, -150, 20, 3, -262]],
];
const nav = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', protocolTimeout: 900000, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--window-size=1280,800'], defaultViewport: { width: 1280, height: 800 } });
const noms = pages.map((p, i) => { const b = basename(p, '.html'); return pages.slice(0, i).some(q => basename(q, '.html') === b) ? b + '-' + i : b; });
for (const [k, p] of pages.entries()) {
  const page = await nav.newPage();
  await page.goto('file://' + join(root, p) + '?qualite=' + (process.env.QUALITE || 'haut'), { waitUntil: 'load' });
  await page.waitForFunction(() => window.CL && CL.mesures.pret, { timeout: 240000, polling: 50 });
  await page.evaluate(() => { CL.jouer(); CL.step(30); });
  await new Promise(r => setTimeout(r, 1500));
  for (const [nom, min, j, c] of VUES) {
    if (process.env.VUES && !process.env.VUES.split(',').includes(nom)) continue;
    const url = await page.evaluate((min, j, c) => {
      let s = 12345; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
      const C = CL.relief.CHATEAU;
      if (j === 'tunnel') { const R = CL.relief, a = { ...R.pointAxe(6) }, b = { ...R.pointAxe(40) }, y = R.sol(a.x, a.z, 0); j = [a.x, a.z, Math.atan2(b.x - a.x, b.z - a.z)]; c = [a.x, y + 2.2, a.z, b.x, R.sol(b.x, b.z, 0) + 1.5, b.z]; }
      if (!j) { j = [C.x, C.z - 24, 0]; c = [C.x + 6, C.y + 5, C.z - 40, C.x, C.y + 4, C.z]; }
      CL.jeu.minutes = min; CL.teleporter(j[0], j[1], j[2]); CL.step(120);
      CL.photo(...c); CL.step(0);
      CL.renderer.render(CL.scene, CL.camera); CL.renderer.render(CL.scene, CL.camera);
      const u = CL.renderer.domElement.toDataURL('image/png'); CL.photo(); return u;
    }, min, j, c);
    await writeFile(join(out, `${nom}-${noms[k]}.png`), Buffer.from(url.split(',')[1], 'base64'));
  }
  await page.close();
}
await nav.close();
if (pages.length > 1) for (const [nom] of VUES) {
  if (process.env.VUES && !process.env.VUES.split(',').includes(nom)) continue;
  const a = join(out, `${nom}-${noms[0]}.png`), b = join(out, `${nom}-${noms[1]}.png`);
  let r = '';
  try { r = execSync(`compare -metric AE -fuzz 2% ${a} ${b} ${join(out, nom + '-ecart.png')} 2>&1`).toString(); } catch (e) { r = (e.stdout || '').toString() + (e.stderr || '').toString(); }
  console.log(`${nom} : ${r.trim().split(' ')[0]} pixels différents sur 1 024 000`);
}
