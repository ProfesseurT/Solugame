// Captures de la rive d'en face, dehors et dedans, aux mêmes cadrages : pour juger ses matières avant et après.
// Usage : node scripts/essai-rive.mjs dossier [page.html] ; VUES=quai,pont, HEURES=jour,soir,nuit, QUALITE=haut|ultra|moyen, METEO=
import puppeteer from 'puppeteer-core';
import { writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), [dir = 'rive', page0 = 'index.html'] = process.argv.slice(2), out = join(root, 'essais', dir); await mkdir(out, { recursive: true });
// dehors : [joueur x, v, cap], caméra (x, v, y), visée (x, v, y) ; v : la distance à l'axe de la levée
const D = {
  face: [[-40, 0], [-40, 4, 6.5], [-30, 130, 8]], eau: [[20, 116], [30, 96, 1.6], [-20, 128, 7]], pont: [[60, 118], [70, 112, 6.2], [40, 40, 4]], surpont: [[43.7, 60], [41.5, 50, 6.4], [44, 125, 8]],
  quai: [[20, 121], [30, 119.5, 6.2], [-20, 125, 7]], quaiE: [[70, 121], [58, 119, 6.4], [110, 127, 7]], troglo: [[-10, 124], [-6, 121, 6.4], [-13, 129, 7]], facade: [[-73, 125], [-70, 122.5, 6.2], [-74, 130, 7]],
  roche: [[-31, 124], [-29, 123, 6.4], [-33, 130, 9]], portail: [[3, 118], [0, 114, 6.6], [4, 130, 7.5]], cave: [[-37, 125], [-35, 122.5, 6], [-38, 130, 6.4]], remise: [[96, 124], [99, 122, 6.2], [95.5, 131, 6]], haut: [[0, 121], [-60, 60, 34], [10, 130, 6]], ouest: [[-150, 120], [-140, 118, 6.4], [-180, 126, 7]],
};
const I = { depot: [3, 389, 0], entree: [3, 363, 0], casiers: [-2, 409, 1.2], bureau: [-7, 393, -1.9], salle: [39, 405, 1.57], salleN: [50, 418, Math.PI], bar: [55, 396, 1.3], gare: [-27, 404.6, -1.57], rue: [3, 424, 0], futs: [-7, 446, -1.57], tirage: [13, 446, 1.57], atelierE: [6, 471, 1.57], galerie: [23, 405, 1.57] };
const MIN = { jour: 690, matin: 510, soir: 1110, nuit: 1290 };
const nav = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', protocolTimeout: 900000, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'], defaultViewport: { width: 1440, height: 810 } });
const page = await nav.newPage(), err = []; page.on('pageerror', e => err.push(e.message)); page.on('console', m => { if (['error', 'warn'].includes(m.type())) err.push(m.text().slice(0, 3000)); });
await page.goto('file://' + join(root, page0) + '?qualite=' + (process.env.QUALITE || 'haut') + '&meteo=' + (process.env.METEO || 'beau') + (process.env.PLUS || ''), { waitUntil: 'load' });
await page.waitForFunction(() => window.CL && CL.mesures.pret, { timeout: 45000, polling: 50 }).catch(async () => { console.log('la page ne démarre pas :', err.slice(0, 3).join('\n')); await nav.close(); process.exit(1); });
await page.evaluate(() => { CL.jouer(); CL.step(30); });
const V = process.env.VUES?.split(',');
for (const h of (process.env.HEURES || 'jour').split(',')) for (const [n, v] of Object.entries({ ...D, ...I })) {
  if (V && !V.includes(n)) continue;
  const url = await page.evaluate((v, m, dehors) => {
    const J = CL.jeu, R = CL.relief, z = (x, q) => R.zLevee(x) + q; J.minutes = 1440 + m;
    if (dehors) { const [[jx, jv], c, t] = v; if (CL.souterrain.ici) { J.joueur.placer(3, 340, 0, 4.445); } CL.teleporter(jx, z(jx, jv), 0, 4.44); CL.step(50); J.joueur.m.groupe.visible = false; CL.photo(c[0], c[2], z(c[0], c[1]), t[0], t[2], z(t[0], t[1])); CL.step(4); }
    else { CL.photo(); const S = CL.souterrain; CL.teleporter(...v); J.joueur.placer(...v, 4.445); S.construire(true); CL.step(3); for (let i = 0; i < 60; i++) if (!S.vie.creer(m, true)) break; S.c.cam.pret = false; CL.step(90); }
    CL.renderer.render(CL.scene, CL.camera); const u = CL.renderer.domElement.toDataURL('image/jpeg', 0.92); J.joueur.m.groupe.visible = true; return u;
  }, v, MIN[h], !!D[n]);
  await writeFile(join(out, `${n}-${h}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
}
console.log([...new Set(err)].slice(0, 12).join('\n') || 'aucune erreur'); console.log(await page.evaluate(() => CL.qualite.nom)); await Promise.race([nav.close(), new Promise(r => setTimeout(r, 4000))]); nav.process()?.kill('SIGKILL'); process.exit(0); // (Chrome traîne parfois à se fermer)
