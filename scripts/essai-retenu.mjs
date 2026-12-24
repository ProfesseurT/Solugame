// Qui retient les tableaux typés (27/12/2026, le lot du moteur) : un instantané du tas, le plus court chemin depuis la racine
// jusqu'à chaque tampon, groupés par la variable qui les tient. C'est ce banc qui a montré les 70 Mo de morceaux d'avant la
// fusion retenus par les fermetures des constructeurs. À lancer sur une page aux noms gardés (NOMS=1 node scripts/build.mjs).
// Usage, depuis la racine : node --max-old-space-size=8000 scripts/essai-retenu.mjs [dist/noms.html]   (CACHE=fichier : garde l'instantané)
import puppeteer from 'puppeteer-core';
import { join } from 'node:path';
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
const CACHE = process.env.CACHE;
const root = process.cwd(), [pg = 'dist/noms.html'] = process.argv.slice(2);
let texte;
if (CACHE && existsSync(CACHE)) texte = readFileSync(CACHE, 'utf8'); else {
const nav = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', protocolTimeout: 900000, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--window-size=1280,720'], defaultViewport: { width: 1280, height: 720 } });
const page = await nav.newPage(); page.on('pageerror', e => console.log('ERR', e.message));
const cdp = await page.target().createCDPSession();
await page.goto('file://' + join(root, pg) + '?qualite=haut', { waitUntil: 'load' });
await page.waitForFunction(() => window.CL && CL.mesures.pret, { timeout: 240000, polling: 50 });
await page.evaluate(() => { CL.jouer(); CL.step(120); });
await new Promise(r => setTimeout(r, 2000));
await cdp.send('HeapProfiler.enable');
var morceaux = []; cdp.on('HeapProfiler.addHeapSnapshotChunk', e => { morceaux.push(e.chunk); });
await cdp.send('HeapProfiler.takeHeapSnapshot', { reportProgress: false });
await nav.close();
texte = morceaux.join(''); if (CACHE) writeFileSync(CACHE, texte);
}
const S = JSON.parse(texte), M = S.snapshot.meta, NF = M.node_fields.length, EF = M.edge_fields.length;
const iT = M.node_fields.indexOf('type'), iN = M.node_fields.indexOf('name'), iS = M.node_fields.indexOf('self_size'), iE = M.node_fields.indexOf('edge_count');
const eT = M.edge_fields.indexOf('type'), eN = M.edge_fields.indexOf('name_or_index'), eTo = M.edge_fields.indexOf('to_node');
const NT = M.node_types[0], ET = M.edge_types[0], nodes = S.nodes, edges = S.edges, str = S.strings, n = nodes.length / NF;
// parcours en largeur depuis la racine : le parent (et l'arête) de chaque nœud
const parent = new Int32Array(n).fill(-1), arete = new Int32Array(n).fill(-1), debut = new Int32Array(n + 1);
for (let i = 0, e = 0; i < n; i++) { debut[i] = e; e += nodes[i * NF + iE]; debut[i + 1] = e; }
const file = [0]; parent[0] = 0;
for (let h = 0; h < file.length; h++) { const a = file[h]; for (let e = debut[a]; e < debut[a + 1]; e++) { const t = ET[edges[e * EF + eT]]; if (t === 'weak' || t === 'shortcut') continue; const b = edges[e * EF + eTo] / NF; if (parent[b] < 0) { parent[b] = a; arete[b] = e; file.push(b); } } }
const nom = i => NT[nodes[i * NF + iT]] + ':' + str[nodes[i * NF + iN]].slice(0, 30);
const nomA = e => { const t = ET[edges[e * EF + eT]], v = edges[e * EF + eN]; return t === 'element' || t === 'hidden' ? '[]' : str[v].slice(0, 30); };
const par = new Map();
for (let i = 0; i < n; i++) {
  if (str[nodes[i * NF + iN]] !== 'system / JSArrayBufferData') continue;
  const ch = []; let a = i, k = 0;
  while (a !== 0 && k++ < 40) { ch.push(nomA(arete[a]) + '<' + nom(parent[a]).replace(/^object:/, '')); a = parent[a]; }
  const k0 = ch.findIndex(x => x.startsWith('attributes<') || x.startsWith('index<'));
  const reste = ch.slice(k0 + 1).filter(x => !x.startsWith('[]<array'));
  const sig = reste[0] && reste[0].startsWith('geometry<') ? 'DANS UN MAILLAGE ' + reste.slice(0, 3).join(' | ') : reste.slice(0, 9).join(' | ');
  const e = par.get(sig) || [0, 0]; e[0]++; e[1] += nodes[i * NF + iS]; par.set(sig, e);
}
console.log([...par.entries()].sort((a, b) => b[1][1] - a[1][1]).slice(0, 40).map(([k, [c, s]]) => `${(s / 1048576).toFixed(1)} Mo  ${c}\n     ${k}`).join('\n'));
