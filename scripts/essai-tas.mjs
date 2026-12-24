// Le tas JavaScript et les tableaux typés après ramasse-miettes forcé (27/12/2026, le lot du moteur) : à l'accueil, en jeu,
// et après un tour de la ville (TOUR=1) ; CLASSES=1 : les classes d'objets qui pèsent le plus (instantané du tas).
// Usage, depuis la racine : node scripts/essai-tas.mjs [page] [palier] [tel]   (page : index.html ; tel : 390 x 844)
import puppeteer from 'puppeteer-core';
import { join } from 'node:path';
const root = process.cwd(), [pg = 'index.html', q = 'haut', tel = ''] = process.argv.slice(2);
const W = tel ? 390 : 1280, H = tel ? 844 : 720;
const nav = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', protocolTimeout: 900000, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--js-flags=--expose-gc', `--window-size=${W},${H}`], defaultViewport: { width: W, height: H, deviceScaleFactor: tel ? 2 : 1, isMobile: !!tel, hasTouch: !!tel } });
const page = await nav.newPage(); page.on('pageerror', e => console.log('ERR', e.message));
const cdp = await page.target().createCDPSession();
await page.goto('file://' + join(root, pg) + '?qualite=' + q, { waitUntil: 'load' });
await page.waitForFunction(() => window.CL && CL.mesures.pret, { timeout: 240000, polling: 50 });
await new Promise(r => setTimeout(r, 3000));
const lire = async nom => { await cdp.send('HeapProfiler.collectGarbage'); await cdp.send('HeapProfiler.collectGarbage'); const u = await cdp.send('Runtime.getHeapUsage'); const m = await page.evaluate(() => CL.memoire()); console.log(nom, 'tas', (u.usedSize / 1048576).toFixed(1), 'Mo ; total', (u.totalSize / 1048576).toFixed(1), '; hors tas (tampons)', ((u.backingStorageSize || 0) / 1048576).toFixed(1), JSON.stringify(m)); };
await lire('accueil');
await page.evaluate(() => { CL.jouer(); CL.step(120); });
await lire('jeu');
if (process.env.TOUR) { await page.evaluate(() => { for (const [x, z] of [[95, -30], [60, 60], [54, 146], [-150, 134], [-10, -125], [112, -300], [-280, -300], [70, -131], [-62, -264], [200, 10]]) { CL.teleporter(x, z, 0); CL.step(200); CL.bench(3); } }); await lire('après le tour'); }
if (process.env.CLASSES) {
  // les classes qui pèsent : un échantillonnage des objets vivants
  await cdp.send('HeapProfiler.enable');
  let n = 0; const morceaux = []; cdp.on('HeapProfiler.addHeapSnapshotChunk', e => { morceaux.push(e.chunk); });
  await cdp.send('HeapProfiler.takeHeapSnapshot', { reportProgress: false });
  const S = JSON.parse(morceaux.join('')); const F = S.snapshot.meta.node_fields, NF = F.length, T = S.snapshot.meta.node_types[0], iT = F.indexOf('type'), iN = F.indexOf('name'), iS = F.indexOf('self_size');
  const par = new Map();
  for (let i = 0; i < S.nodes.length; i += NF) { const t = T[S.nodes[i + iT]]; let k = t; if (t === 'object' || t === 'native' || t === 'closure' ) k = t + ' ' + S.strings[S.nodes[i + iN]].slice(0, 40); else if (t === 'string' || t === 'concatenated string') k = 'string'; const e = par.get(k) || [0, 0]; e[0]++; e[1] += S.nodes[i + iS]; par.set(k, e); }
  console.log([...par.entries()].sort((a, b) => b[1][1] - a[1][1]).slice(0, 45).map(([k, [c, s]]) => `${(s / 1048576).toFixed(1)} Mo  ${c}  ${k}`).join('\n'));
}
await nav.close();
