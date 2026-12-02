// Banc d'essai des personnages : une scène nue (sol, ciel, soleil du jeu) avec les héros et des passants,
// pour juger modèles et poses de près. Construit un petit paquet à part (esbuild) depuis src/perso.js et src/pieton.js.
//
// Usage : node scripts/essai-perso.mjs <scenario> [dossier]
//   galerie   héros et passants alignés, de face et de dos
//   marche    images d'une marche, d'une petite course et d'une course, de profil
//   casquettes toutes les coiffures sous une casquette, de près (face, trois quarts, profil, dos, dessus)
//   poses     téléphone, salut, assis, regard, saut, recul, au volant
//   perf      coût du calcul des poses (ms pour 14 personnages) et croissance du tas
//   alloc     octets alloués par appel (update, sync, poser...) : seuls restent les nombres mis en boîte par V8
//   debug     positions monde des os au volant
//   revue     planches de la revue des personnages (portraits, corps, enfants, mains et pieds, une file) ; avec
//             SRC=../essais/ref/src, les mêmes planches faites avec d'autres sources (l'« avant »)
//   zoom      une seule planche de la revue, de près : ZOOM='groupe;indices;caméra (7 nombres);colonnes;lignes', NOM
//   mesure    triangles, sommets, octets et temps de création d'un personnage (et de chaque étape de persoPas)
//   compte    triangles d'apparences types (tablier, coiffures, manteau, les plus lourdes du jeu)
//   demarche  la démarche en chiffres, à chaque allure (ALLURES) : cadence, foulée, appui, glissement des pieds au sol, sol
//             traversé, bassin, buste, tête, genoux, hanches, bras ; puis départs, arrêts, virages et demi-tours
//   planches  chaque allure de profil et de face, huit instants d'un cycle (vue orthographique), une pente de 15 %, et
//             des suites dans le temps (s'arrêter, repartir, demi-tours) ; SRC=... pour l'« avant »
//   glisse    les images où un pied posé glisse (ALLURE, ou CAS : le pas ; C, N, SEUIL)
//   cycle     un cycle image par image (V : la vitesse)
//   sonde     une expression évaluée dans la page (CODE)
import puppeteer from 'puppeteer-core';
import { build } from 'esbuild';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const [scenario = 'galerie', dossier = 'perso-banc'] = process.argv.slice(2);
const sortie = join(root, 'essais', dossier);
await mkdir(sortie, { recursive: true });

// (SRC : un autre dossier de sources, relatif à scripts/ : les planches « avant » d'une revue, faites avec le même banc)
const SRC = process.env.SRC || '../src';
const code = `
// le hasard des personnages (coups d'œil, téléphone, appuis) rendu reproductible : B.graine(n) le relance
let GRAINE = 1; Math.random = () => (GRAINE = (GRAINE * 16807) % 2147483647) / 2147483647;
import * as THREE from 'three';
import { perso, persoPas, HEROS, tirerApparence, TEINTS, OS, DIM } from '${SRC}/perso.js';
import { Pieton, Passant, TERRAIN } from '${SRC}/pieton.js';
import * as ANIM from '${SRC}/anim.js';
import { hasard } from '${SRC}/outils.js';
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(1); renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color('#efb68a');
scene.add(new THREE.HemisphereLight('#cfcde3', '#9a6a45', 1.8));
const sol = new THREE.DirectionalLight('#ffb46e', 3.1);
sol.position.set(...(${JSON.stringify(process.env.SOLEIL || '-0.75,0.42,0.55')}).split(',').map(Number)).normalize().multiplyScalar(30); sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048); const sc = sol.shadow.camera; sc.left = sc.bottom = -12; sc.right = sc.top = 12; sc.far = 80;
sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.04;
scene.add(sol, sol.target);
const terre = new THREE.Mesh(new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#c9b993' }));
terre.receiveShadow = true; scene.add(terre);
for (let i = -20; i <= 20; i += 2) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.005, 40), new THREE.MeshBasicMaterial({ color: '#a8987a' })); l.position.set(i, 0.003, 0); scene.add(l); const m = l.clone(); m.rotation.y = Math.PI / 2; m.position.set(0, 0.003, i); scene.add(m); }
const camera = new THREE.PerspectiveCamera(35, innerWidth / innerHeight, 0.1, 200);
const col = { nx: 0, nz: 0, resoudre() { return false; }, rangs() { return false; } };
const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
const TERR = TERRAIN || ANIM.TERRAIN; window.ANIMT = TERR; window.B = { THREE, scene, camera, renderer, perso, persoPas, HEROS, tirerApparence, TEINTS, hasard, Pieton, Passant, col, OS, DIM, terre,
  creer(o, x, z, h) { const p = new Pieton(perso(o)); scene.add(p.m.groupe); p.placer(x, z, h); return p; },
  vue(px, py, pz, tx, ty, tz, fov = 35) { camera.fov = fov; camera.updateProjectionMatrix(); camera.position.set(px, py, pz); camera.lookAt(tx, ty, tz); },
  rendre() { renderer.render(scene, camera); },
  // caméra orthographique de face (regarde vers -z), centrée en (cx, cy), w mètres de large
  ortho(cx, cy, w) { const h = w * innerHeight / innerWidth; ortho.left = -w / 2; ortho.right = w / 2; ortho.top = h / 2; ortho.bottom = -h / 2; ortho.position.set(cx, cy, 60); ortho.lookAt(cx, cy, 0); ortho.updateProjectionMatrix(); },
  rendreO() { renderer.render(scene, ortho); },
  graine(n) { GRAINE = n; },
  vider() { GRAINE = 12345;  for (const c of [...scene.children]) if (c.isGroup || c.userData.bande) scene.remove(c); },
  // une copie figée de la pose d'un personnage (les os), posée ailleurs
  figer(j, x, y, z, h) {
    const c = perso(j.m.traits), o = j.m.os, d = c.os;
    for (let i = 0; i < o.length; i++) { d[i].position.copy(o[i].position); d[i].quaternion.copy(o[i].quaternion); d[i].scale.copy(o[i].scale); }
    for (const e of j.m.groupe.children) if (e !== j.m.maillage && e.visible) { const k = e.clone(); c.groupe.add(k); } // (une pile portée, le verre)
    c.groupe.position.set(x, y, z); c.groupe.rotation.y = h; scene.add(c.groupe); return c;
  },
  // une bande de sol sous une rangée (vue orthographique : le grand sol est vu par la tranche)
  // le sol des pieds (anim.js : TERRAIN, s'il existe) : une pente de p le long de z (null : plat)
  pente(p) { if (TERR) TERR.sol = p ? (x, z) => p * z : () => 0; B.sol = p ? (x, z) => p * z : () => 0; },
  // une planche de sol inclinée de p (vue de profil : montante vers +x), centrée en (x, y)
  plan(x, y, p) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.02, 1.2), new THREE.MeshLambertMaterial({ color: '#a8987a' })); b.position.set(x, y - 0.01, 0); b.rotation.z = Math.atan(p); b.userData.bande = true; scene.add(b); },
  bande(x0, x1, y, z = 0) { const b = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.02, 1.2), new THREE.MeshLambertMaterial({ color: '#a8987a' })); b.position.set((x0 + x1) / 2, y - 0.01, z); b.userData.bande = true; scene.add(b); },
};
/* ---- mesures de la démarche (repère du monde : y vers le haut, le sol en y = sol(x, z) ; le talon et la pointe de la
   semelle, d'après anim.js : TALON 6,5 cm derrière la cheville, POINTE 15 cm devant, CHEVILLE au-dessus de la semelle) */
const TAL = 0.065, POI = 0.15, CHv = DIM.cheville, D = 180 / Math.PI;
const _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _v = new THREE.Vector3();
B.sol = () => 0;
const monde = (os, x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(os.matrixWorld);
const angleX = q => 2 * Math.atan2(q.x, q.w);
const sagittal = q => { _v.set(0, -1, 0).applyQuaternion(q); return Math.atan2(_v.z, -_v.y); };
const euler = os => { os.getWorldQuaternion(_q); return _e.setFromQuaternion(_q, 'YXZ'); };
// une image : les points qui comptent, dans le monde
B.releve = (j) => {
  const g = j.m.groupe, o = j.m.os, m = j.m;
  g.updateMatrixWorld(true);
  const r = { t: 0, h: j.hv, pos: j.pos.clone(), pieds: [], mains: [] };
  for (const [c, ge, pi] of [[OS.cuisseG, OS.genouG, OS.piedG], [OS.cuisseD, OS.genouD, OS.piedD]]) {
    const ta = monde(o[pi], 0, -CHv, -TAL), po = monde(o[pi], 0, -CHv, POI), ch = monde(o[pi], 0, 0, 0);
    // (le bout de la chaussure, 22 cm devant la cheville, 1,3 cm au-dessus de la semelle : sur l'os des orteils quand il y
    // en a un, perso.js ORTEIL)
    const bo = o.length > OS.orteilG ? monde(o[pi === OS.piedG ? OS.orteilG : OS.orteilD], 0, 0.013, 0.072) : monde(o[pi], 0, -0.067, 0.222);
    r.pieds.push({ ta, po, ch, bo, genou: angleX(o[ge].quaternion) * D, hanche: sagittal(o[c].quaternion) * D });
  }
  for (const [b, cd, mn] of [[OS.brasG, OS.coudeG, OS.mainG], [OS.brasD, OS.coudeD, OS.mainD]]) r.mains.push({ p: monde(o[mn], 0, -0.07, 0), epaule: sagittal(o[b].quaternion) * D, coude: -angleX(o[cd].quaternion) * D });
  r.bassin = monde(o[OS.bassin], 0, 0, 0);
  let e = euler(o[OS.bassin]); r.bLacet = e.y * D; r.bRoulis = e.z * D; r.bTangage = e.x * D;
  e = euler(o[OS.poitrine]); r.pLacet = e.y * D; r.pTangage = e.x * D;
  e = euler(o[OS.tete]); r.tTangage = e.x * D; r.tLacet = e.y * D;
  r.tete = monde(o[OS.tete], 0, 0.1, 0);
  r.E = m.echelle; r.K = m.dim.K; r.xe = m.dim.xe;
  return r;
};
// le contact d'un pied : le point le plus bas de la semelle (talon, pointe, ou le milieu à plat) et sa hauteur au-dessus du sol
function appui(p) {
  const st = p.ta.y - B.sol(p.ta.x, p.ta.z), sp = p.po.y - B.sol(p.po.x, p.po.z);
  const bas = Math.min(st, sp), type = st < sp - 0.004 ? 0 : sp < st - 0.004 ? 2 : 1;
  const pt = type === 0 ? p.ta : type === 2 ? p.po : p.ta.clone().lerp(p.po, 0.5);
  return { bas, haut: Math.max(st, sp), type, pt, contact: bas < 0.006 };
}
// Résumé d'une suite d'images (dt fixe) : cadence, foulée, appui, glissement des pieds, sol traversé, bassin, buste, tête,
// genoux, hanches, bras ; une main dans le corps
B.resumer = (R, dt) => {
  const n = R.length, s = { images: n };
  const A = R.map(r => r.pieds.map(appui));
  let glisse = 0, gMax = 0, nG = 0, sousSol = 0, boutSous = 0, poses = [0, 0], dbl = 0, cont = [0, 0], genouAttaque = [], genouAppuiMax = [], genouAppuiMin = [], genouVolMax = [], garde = [], largeur = [], genouDecol = [], hancheDecol = [];
  for (let k = 0; k < 2; k++) {
    let debut = -1;
    for (let i = 0; i < n; i++) {
      const a = A[i][k], p = R[i].pieds[k];
      sousSol = Math.min(sousSol, a.bas); boutSous = Math.min(boutSous, p.bo.y - B.sol(p.bo.x, p.bo.z));
      if (a.contact) cont[k]++;
      if (i > 0) {
        const b = A[i - 1][k];
        if (a.contact && b.contact && a.type === b.type) { const d = Math.hypot(a.pt.x - b.pt.x, a.pt.z - b.pt.z); glisse += d; nG++; gMax = Math.max(gMax, d / dt); }
        if (a.contact && !b.contact) { poses[k]++; debut = i; genouAttaque.push(p.genou); }
        if (!a.contact && b.contact && debut >= 0) {
          // fin d'un appui : le genou pendant la mise en charge (30 % du début), au milieu ; la largeur du pas
          const L = i - debut, k1 = debut + Math.round(L * 0.3);
          let mx = -1e9, mn = 1e9; for (let u = debut; u < k1; u++) mx = Math.max(mx, R[u].pieds[k].genou);
          for (let u = k1; u < debut + Math.round(L * 0.7); u++) mn = Math.min(mn, R[u].pieds[k].genou);
          genouAppuiMax.push(mx); genouAppuiMin.push(mn); genouDecol.push(R[i - 1].pieds[k].genou); hancheDecol.push(R[i - 1].pieds[k].hanche);
          const mi = debut + Math.round(L / 2), o = R[mi].pieds[1 - k];
          largeur.push(Math.abs((R[mi].pieds[k].ch.x - o.ch.x) * Math.cos(R[mi].h) - (R[mi].pieds[k].ch.z - o.ch.z) * Math.sin(R[mi].h)));
          // l'envol qui suit : genou au plus plié, la semelle au plus bas au milieu de l'envol
          let f = i; while (f < n && !A[f][k].contact) f++;
          if (f < n) {
            let gv = -1e9, gb = 1e9; for (let u = i; u < f; u++) gv = Math.max(gv, R[u].pieds[k].genou);
            for (let u = i + Math.round((f - i) * 0.3); u < i + Math.round((f - i) * 0.75); u++) gb = Math.min(gb, A[u][k].bas);
            genouVolMax.push(gv); if (gb < 1e8) garde.push(gb);
          }
        }
      }
    }
  }
  for (let i = 0; i < n; i++) if (A[i][0].contact && A[i][1].contact) dbl++;
  const moy = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN, pp = a => Math.max(...a) - Math.min(...a);
  const dist = Math.hypot(R[n - 1].pos.x - R[0].pos.x, R[n - 1].pos.z - R[0].pos.z), duree = (n - 1) * dt;
  s.vitesse = dist / duree;
  s.cadence = (poses[0] + poses[1]) / duree * 60;
  s.foulee = (poses[0] + poses[1]) ? dist / ((poses[0] + poses[1]) / 2) : NaN;
  s.appui = (cont[0] + cont[1]) / (2 * n) * 100; s.double = dbl / n * 100;
  s.glisseMoy = nG ? glisse / (nG * dt) * 100 : 0; s.glisseMax = gMax * 100; s.glisseTot = glisse * 100; s.sousSol = sousSol * 1000; s.boutSous = boutSous * 1000;
  const h0 = R[0].h, lat = R.map(r => (r.bassin.x - r.pos.x) * Math.cos(h0) - (r.bassin.z - r.pos.z) * Math.sin(h0));
  s.bassinVert = pp(R.map(r => r.bassin.y)) * 100; s.bassinLat = pp(lat) * 100;
  s.bassinLacet = pp(R.map(r => r.bLacet - r.h * D)); s.bassinRoulis = pp(R.map(r => r.bRoulis)); s.poitrineLacet = pp(R.map(r => r.pLacet - r.h * D));
  { const a = R.map(r => r.bLacet - r.h * D), b = R.map(r => r.pLacet - r.h * D), ma = moy(a), mb = moy(b); let c = 0, va = 0, vb = 0; for (let i = 0; i < n; i++) { c += (a[i] - ma) * (b[i] - mb); va += (a[i] - ma) ** 2; vb += (b[i] - mb) ** 2; } s.contreRot = c / Math.sqrt(va * vb + 1e-12); }
  s.teteTangage = pp(R.map(r => r.tTangage)); s.teteVert = pp(R.map(r => r.tete.y)) * 100; s.buste = moy(R.map(r => r.pTangage));
  s.genouAttaque = moy(genouAttaque); s.genouCharge = moy(genouAppuiMax); s.genouMilieu = moy(genouAppuiMin); s.genouVol = moy(genouVolMax); s.genouDecol = moy(genouDecol); s.hancheDecol = moy(hancheDecol);
  s.genouMin = Math.min(...R.flatMap(r => r.pieds.map(p => p.genou)));
  s.hancheMax = Math.max(...R.flatMap(r => r.pieds.map(p => p.hanche))); s.hancheMin = Math.min(...R.flatMap(r => r.pieds.map(p => p.hanche)));
  s.epauleAv = Math.max(...R.flatMap(r => r.mains.map(p => p.epaule))); s.epauleAr = Math.min(...R.flatMap(r => r.mains.map(p => p.epaule)));
  s.coudeMin = Math.min(...R.flatMap(r => r.mains.map(p => p.coude))); s.coudeMax = Math.max(...R.flatMap(r => r.mains.map(p => p.coude)));
  s.garde = moy(garde) * 1000; s.largeur = moy(largeur) * 100;
  // une main dans le corps : dans l'ellipse du tronc (largeur et profondeur selon la corpulence), entre la hanche et l'épaule
  let dans = 0;
  for (const r of R) for (const mn of r.mains) {
    const dx = mn.p.x - r.bassin.x, dz = mn.p.z - r.bassin.z, up = (mn.p.y - r.bassin.y) / r.E;
    const la = (dx * Math.cos(r.h) - dz * Math.sin(r.h)) / r.E, av = (dx * Math.sin(r.h) + dz * Math.cos(r.h)) / r.E;
    const a = 0.15 * r.K, b = 0.105 * r.K;
    if (up > -0.08 && up < 0.5 && (la / a) ** 2 + ((av - 0.01) / b) ** 2 < 1) dans++;
  }
  s.mainDansCorps = dans;
  return s;
};
// fait marcher j, image par image (dt = 1/60), en relevant chaque image après 'chauffe' images
B.suivre = (j, n, chauffe, pas) => { const R = []; for (let f = 0; f < chauffe + n; f++) { pas(f); if (f >= chauffe) { const r = B.releve(j); r.t = f / 60; r.ph = j.anim.ph; R.push(r); } } return R; };
B.appui = appui;
`;
const res = await build({ stdin: { contents: code, resolveDir: join(root, 'scripts'), loader: 'js' }, bundle: true, format: 'iife', write: false, logLevel: 'error' });
const page0 = join(sortie, 'banc.html');
await writeFile(page0, `<!doctype html><meta charset="utf-8"><style>body{margin:0;overflow:hidden}</style><body><script>${res.outputFiles[0].text.replace(/<\/script/g, '<\\/script')}</script>`);

const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const navigateur = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--window-size=1280,800', '--enable-precise-memory-info', '--js-flags=--expose-gc' + (process.env.JSFLAGS ? ' ' + process.env.JSFLAGS : '')], defaultViewport: { width: 1280, height: 800 }, dumpio: !!process.env.JSFLAGS });
const page = await navigateur.newPage();
const erreurs = [];
page.on('pageerror', e => erreurs.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') erreurs.push(m.type() + ': ' + m.text()); else console.log('page:', m.text()); });
await page.goto('file://' + page0, { waitUntil: 'load' });
await page.waitForFunction(() => window.B, { timeout: 20000 });
const ev = (f, ...a) => page.evaluate(f, ...a);
const capture = async nom => { await page.screenshot({ path: join(sortie, nom + '.jpg'), type: 'jpeg', quality: 88 }); console.log('capture', join('essais', dossier, nom + '.jpg')); };

// Les allures et silhouettes jugées (mesure, planches) : nom, apparence (code évalué dans la page), vitesse (m/s), courir
const ALLURES = [
  ['lente', 'B.HEROS.vigneron', 0.9], ['normale', 'B.HEROS.vigneron', 1.4], ['pressee', 'B.HEROS.vigneron', 2.0],
  ['clavier', 'B.HEROS.vigneron', 1.6], ['doigt-2,6', 'B.HEROS.vigneron', 2.6], ['petite-course', 'B.HEROS.vigneron', 3.2], ['course', 'B.HEROS.vigneron', 5.6, true], ['vigneronne', 'B.HEROS.vigneronne', 1.4],
  ['enfant', "({ age: 6, hauteur: 1.15, peau: '#c68642', cheveux: '#2b1d0e', coiffure: 'court', haut: '#e74c3c', bas: '#2c3e50', chaussures: '#20232a' })", 1.2],
  ['enfant-court', "({ age: 8, hauteur: 1.28, peau: '#f1c27d', cheveux: '#b55239', coiffure: 'queue', femme: true, haut: '#3498db', bas: '#34495e', chaussures: '#20232a' })", 3.0],
  ['aine', "Object.assign(B.tirerApparence(B.hasard(11), { age: 'aine', femme: false }), { voute: 0.85, canne: '#4a3424', haut: '#6b5a48', bas: '#3b3b42' })", 0.85],
  ['corpulent', "Object.assign(B.tirerApparence(B.hasard(7), { age: 'adulte', femme: false }), { corpulence: 1.34, ventre: 0.04, tenue: 'doudoune', haut: '#34495e', bas: '#2c3e50' })", 1.3],
  ['cartons', 'B.HEROS.vigneron', 1.2, false, 'cartons'], ['telephone', 'B.HEROS.vigneronne', 1.0, false, 'telephone'],
];
// fait marcher le personnage de l'allure tout droit vers +z, à vitesse imposée (le pas du passant), avec ses accessoires
const ALLER = `(j, v, courir, acc) => {
  if (acc === 'telephone') j.telephone = true;
  if (acc === 'cartons' && !j.porte) { const T = B.THREE, g = new T.Group(); for (let i = 0; i < 2; i++) { const c = new T.Mesh(new T.BoxGeometry(0.4, 0.26, 0.3), new T.MeshLambertMaterial({ color: '#b58a5a' })); c.position.y = 0.13 + i * 0.27; g.add(c); } g.position.set(0, 0.9, 0.36); g.userData.demi = 0.2; j.m.groupe.add(g); j.porte = g; }
  return f => j.update(1 / 60, 0, 1, 1, courir, B.col, f / 60, v);
}`;

if (scenario === 'demarche') {
  // la démarche en chiffres, comparée à la biomécanique (marche normale d'un adulte vers 1,4 m/s ; course vers 3 à 5 m/s)
  const lignes = [];
  const champs = [['vitesse', 'm/s', 2], ['cadence', 'pas/min', 0], ['foulee', 'm', 2], ['appui', '%', 0], ['double', '%', 0], ['glisseMoy', 'cm/s', 1], ['glisseMax', 'cm/s', 0], ['sousSol', 'mm', 1], ['boutSous', 'mm', 1],
    ['bassinVert', 'cm', 1], ['bassinLat', 'cm', 1], ['bassinLacet', '°', 1], ['bassinRoulis', '°', 1], ['poitrineLacet', '°', 1], ['contreRot', '', 2], ['teteTangage', '°', 1], ['buste', '°', 1],
    ['genouAttaque', '°', 0], ['genouCharge', '°', 0], ['genouMilieu', '°', 0], ['genouVol', '°', 0], ['genouDecol', '°', 0], ['hancheDecol', '°', 0], ['genouMin', '°', 0], ['hancheMax', '°', 0], ['hancheMin', '°', 0],
    ['epauleAv', '°', 0], ['epauleAr', '°', 0], ['coudeMin', '°', 0], ['coudeMax', '°', 0], ['garde', 'mm', 0], ['largeur', 'cm', 1], ['mainDansCorps', 'images', 0]];
  const res = {};
  for (const [nom, app, v, courir, acc] of ALLURES) {
    res[nom] = await ev(`(() => { B.vider(); const j = B.creer(${app}, 0, 0, 0); j.anim.ph = 0; const aller = (${ALLER})(j, ${v}, ${!!courir}, ${JSON.stringify(acc || null)});
      return B.resumer(B.suivre(j, 600, 150, aller), 1 / 60); })()`);
  }
  lignes.push('grandeur'.padEnd(15) + ALLURES.map(a => a[0].slice(0, 9).padStart(10)).join(''));
  for (const [c, u, d] of champs) lignes.push((c + (u ? ' ' + u : '')).padEnd(15) + ALLURES.map(a => (res[a[0]][c] ?? NaN).toFixed(d).padStart(10)).join(''));
  console.log(lignes.join('\n'));
  // Départs, arrêts, virages : le glissement total des pieds au sol (cm) et la plus grande vitesse de glissement (cm/s)
  const cas = {
    'arret marche': `(j, f) => j.update(1 / 60, 0, 1, f < 150 ? 1 : 0, false, B.col, f / 60, 1.4)`,
    'arret course': `(j, f) => j.update(1 / 60, 0, 1, f < 150 ? 1 : 0, f < 150, B.col, f / 60, 5.6)`,
    'depart': `(j, f) => j.update(1 / 60, 0, 1, f < 60 ? 0 : 1, false, B.col, f / 60, 1.4)`,
    'demi-tour marche': `(j, f) => j.update(1 / 60, 0, f < 120 ? 1 : -1, 1, false, B.col, f / 60, 1.3)`,
    'demi-tour sur place': `(j, f) => j.update(1 / 60, 0, f < 60 ? 1 : -1, f >= 60 && f < 75 ? 0.3 : 0, false, B.col, f / 60)`,
    'cercle 3 m': `(j, f) => { const a = f * 1.4 / 60 / 3; j.update(1 / 60, Math.sin(a), Math.cos(a), 1, false, B.col, f / 60, 1.4); }`,
    'quart de tour': `(j, f) => j.update(1 / 60, f < 120 ? 0 : 1, f < 120 ? 1 : 0, 1, false, B.col, f / 60, 1.3)`,
  };
  const L2 = ['cas'.padEnd(22) + 'glisse totale cm'.padStart(18) + 'glisse max cm/s'.padStart(17) + 'sous le sol mm'.padStart(16) + 'bout sous le sol mm'.padStart(21) + 'main dans le corps'.padStart(20)];
  for (const [nom, f] of Object.entries(cas)) {
    const r = await ev(`(() => { B.vider(); const j = B.creer(B.HEROS.vigneron, 0, 0, 0); j.anim.ph = 0; const pas = ${f};
      const R = B.suivre(j, 330, 0, f => pas(j, f)); return B.resumer(R, 1 / 60); })()`);
    L2.push(nom.padEnd(22) + r.glisseTot.toFixed(1).padStart(18) + r.glisseMax.toFixed(0).padStart(17) + r.sousSol.toFixed(1).padStart(16) + r.boutSous.toFixed(1).padStart(21) + String(r.mainDansCorps).padStart(20));
  }
  console.log('\n' + L2.join('\n'));
}

if (scenario === 'glisse') {
  // où les pieds glissent : chaque image où le point d'appui bouge de plus de SEUIL (4 mm) ; CAS : le pas (j, f) ; ALLURE :
  // l'une des ALLURES (son apparence, sa vitesse), marchée tout droit ; C : images de chauffe ; N : images relevées
  const al = ALLURES.find(a => a[0] === process.env.ALLURE);
  const f = process.env.CAS || (al ? `(j, f) => j.update(1 / 60, 0, 1, 1, ${!!al[3]}, B.col, f / 60, ${al[2]})` : `(j, f) => j.update(1 / 60, 0, 1, 1, false, B.col, f / 60, 1.4)`);
  const r = await ev(`(() => { B.vider(); const j = B.creer(${al ? al[1] : 'B.HEROS.vigneron'}, 0, 0, 0); j.anim.ph = 0; const pas = ${f};
    const R = B.suivre(j, ${+(process.env.N || 200)}, ${+(process.env.C || 120)}, f => pas(j, f)); const out = [];
    for (let i = 1; i < R.length; i++) for (let k = 0; k < 2; k++) { const a = B.appui(R[i].pieds[k]), b = B.appui(R[i - 1].pieds[k]);
      const d = Math.hypot(a.pt.x - b.pt.x, a.pt.z - b.pt.z);
      if (a.contact && b.contact && a.type === b.type && d > ${+(process.env.SEUIL || 0.004)}) out.push(i + ' ' + 'GD'[k] + ' type ' + a.type + ' ' + (d * 1000).toFixed(1) + ' mm  bas ' + (a.bas * 1000).toFixed(1) + ' haut ' + (a.haut * 1000).toFixed(1) + ' ph ' + R[i].ph.toFixed(3)); }
    return out.join('\\n'); })()`);
  console.log(r);
}

if (scenario === 'cycle') {
  // un cycle image par image : la phase, la hauteur du bassin, les chevilles (repère du personnage), au sol ou non
  const v = +(process.env.V || 5.6), cr = v > 4;
  const r = await ev(`(() => { B.vider(); const j = B.creer(B.HEROS.vigneron, 0, 0, 0); j.anim.ph = 0; const out = [];
    for (let f = 0; f < 200; f++) { j.update(1 / 60, 0, 1, 1, ${cr}, B.col, f / 60, ${v}); if (f >= 160) { const o = j.m.os, b = o[0].position, A = j.anim.ap;
      out.push(f + ' ph ' + j.anim.ph.toFixed(2) + ' yb ' + b.y.toFixed(3) + ' G ' + A[0] + ' D ' + A[20] + ' ' + B.appui(B.releve(j).pieds[0]).bas.toFixed(3) + ' ' + B.appui(B.releve(j).pieds[1]).bas.toFixed(3)); } }
    return out.join('\\n'); })()`);
  console.log(r);
}

if (scenario === 'planches') {
  // Pour chaque allure, huit instants régulièrement répartis sur un cycle (deux pas), de profil (en bas) et de face (en
  // haut), en vue orthographique : la pose seule, sans perspective
  for (const [nom, app, v, courir, acc] of ALLURES) {
    await ev(`(() => { B.vider(); B.terre.visible = false; const j = B.creer(${app}, 0, 0, 0); j.anim.ph = 0; const aller = (${ALLER})(j, ${v}, ${!!courir}, ${JSON.stringify(acc || null)});
      for (let f = 0; f < 150; f++) aller(f);
      let k = 0, ph0 = j.anim.ph, avant = 0;
      for (let f = 150; f < 600 && k < 8; f++) { aller(f); const u = (j.anim.ph - ph0 + 1) % 1; if (u >= k / 8 && (k === 0 || avant < k / 8)) { B.figer(j, -4.2 + k * 1.2, 0, 0, Math.PI / 2); B.figer(j, -4.2 + k * 1.2, 2.3, 0, 0); k++; } avant = u; }
      j.m.groupe.visible = false; B.bande(-5, 5, 0); B.bande(-5, 5, 2.3); B.ortho(0, 2.05, 10.4); B.rendreO(); })()`);
    await capture('allure-' + nom);
  }
  // Suites dans le temps (une image toutes les 0,1 s) : s'arrêter, repartir, demi-tour, virage
  const suites = {
    arret: [`(j, f) => j.update(1 / 60, 0, 1, f < 90 ? 1 : 0, false, B.col, f / 60, 1.4)`, 78, 6],
    'arret-course': [`(j, f) => j.update(1 / 60, 0, 1, f < 90 ? 1 : 0, f < 90, B.col, f / 60, 5.6)`, 84, 6],
    depart: [`(j, f) => j.update(1 / 60, 0, 1, f < 30 ? 0 : 1, false, B.col, f / 60, 1.4)`, 30, 6],
  };
  for (const [nom, [f, d, pasI]] of Object.entries(suites)) {
    await ev(`(() => { B.vider(); B.terre.visible = false; const j = B.creer(B.HEROS.vigneron, 0, 0, 0); j.anim.ph = 0; const pas = ${f}; let k = 0;
      for (let i = 0; i < ${d} + 12 * ${pasI}; i++) { pas(j, i); if (i >= ${d} && (i - ${d}) % ${pasI} === 0 && k < 12) { B.figer(j, -5.5 + k * 1.0, 0, 0, Math.PI / 2); B.figer(j, -5.5 + k * 1.0, 2.3, 0, 0); k++; } }
      j.m.groupe.visible = false; B.bande(-6.2, 6.2, 0); B.bande(-6.2, 6.2, 2.3); B.ortho(0, 2.05, 12.6); B.rendreO(); })()`);
    await capture('suite-' + nom);
  }
  // En pente (15 %) : en montant (en bas), en descendant (en haut), de profil, huit instants d'un cycle
  {
    const P = 0.15;
    await ev(`(() => { B.vider(); B.terre.visible = false;
      for (const [sens, y0] of [[1, 0], [-1, 2.3]]) {
        B.pente(${P} * sens); const j = B.creer(B.HEROS.vigneron, 0, 0, 0); j.anim.ph = 0;
        for (let f = 0; f < 150; f++) j.update(1 / 60, 0, 1, 1, false, B.col, f / 60, 1.2);
        let k = 0, ph0 = j.anim.ph, avant = 0;
        for (let f = 150; f < 600 && k < 8; f++) { j.update(1 / 60, 0, 1, 1, false, B.col, f / 60, 1.2); const u = (j.anim.ph - ph0 + 1) % 1;
          if (u >= k / 8 && (k === 0 || avant < k / 8)) { B.figer(j, -4.2 + k * 1.2, y0, 0, Math.PI / 2); B.plan(-4.2 + k * 1.2, y0, ${P} * sens); k++; } avant = u; }
        j.m.groupe.visible = false;
      }
      B.pente(0); B.ortho(0, 2.05, 10.4); B.rendreO(); })()`);
    await capture('allure-pente');
  }
  // demi-tour et virage, vus de haut et de trois quarts, chaque image à sa vraie place (les pieds qui glissent se voient)
  for (const [nom, f, d, n] of [['demi-tour', `(j, f) => j.update(1 / 60, 0, f < 60 ? 1 : -1, 1, false, B.col, f / 60, 1.3)`, 50, 8], ['demi-tour-sur-place', `(j, f) => j.update(1 / 60, 0, f < 40 ? 1 : -1, f >= 40 && f < 52 ? 0.3 : 0, false, B.col, f / 60)`, 38, 8]]) {
    await ev(`(() => { B.vider(); B.terre.visible = true; const j = B.creer(B.HEROS.vigneronne, 0, 0, 0); j.anim.ph = 0; const pas = ${f}; let k = 0;
      for (let i = 0; i < ${d} + ${n} * 5; i++) { pas(j, i); if (i >= ${d} && (i - ${d}) % 5 === 0 && k < ${n}) { B.figer(j, -4.9 + k * 1.4 + j.pos.x, 0, j.pos.z, j.hv); k++; } }
      B.vue(0, 3.4, 6.5, 0, 0.5, j.pos.z * 0.5, 42); B.rendre(); })()`);
    await capture('suite-' + nom);
  }
}

if (scenario === 'galerie') {
  await ev(() => {
    const P = ['#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#ffdbac', '#d4a373'], CH = ['#2b1d0e', '#6b4423', '#b55239', '#d9c08c', '#c9c9c9', '#151515'];
    const HA = ['#c0392b', '#2e86de', '#27ae60', '#8e44ad', '#f39c12', '#16a085', '#d35400', '#7f8c8d', '#e84393', '#34495e', '#f1ece2'];
    const BA = ['#2c3e50', '#34495e', '#5d4037', '#455a64', '#1e272e', '#6d4c41', '#8a7f6a'];
    let s = 3; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; const pk = a => a[Math.floor(r() * a.length)];
    B.creer(B.HEROS.vigneron, -0.6, 0, 0); B.creer(B.HEROS.vigneronne, 0.6, 0, 0);
    window.L = [];
    for (let i = 0; i < 12; i++) {
      const o = { peau: pk(P), cheveux: pk(CH), coiffure: pk(['court', 'court', 'chauve', 'chignon', 'queue']), barbe: r() < 0.25, haut: pk(HA), bas: pk(BA),
        chapeau: r() < 0.2 ? 'beret' : r() < 0.12 ? 'casquette' : null, chapeauC: pk(['#1f2a44', '#3b3b3b', '#7a2233']), lunettes: r() < 0.2 };
      L.push(B.creer(o, -5.5 + (i % 6) * 2.2, -3 - Math.floor(i / 6) * 2.5, 0));
    }
    B.creer({ peau: '#e8b896', cheveux: '#9a9a9a', coiffure: 'chauve', barbe: true, haut: '#f0ece4', col: '#f0ece4', bas: '#2f2f35', tablier: '#3b2a26', lunettes: true }, 4, 1.5, 0);
    B.creer({ peau: '#f1c27d', cheveux: '#6b4423', coiffure: 'chignon', haut: '#f4f1ea', col: '#f4f1ea', bas: '#34343a', tablier: '#f4f1ea' }, 5.4, 1.5, 0);
    B.vue(0, 1.45, 4.2, 0, 1.0, 0, 32); B.rendre();
  });
  await capture('heros-face');
  await ev(() => { B.vue(0, 1.5, -3.4, 0, 1.05, 0, 32); B.rendre(); }); await capture('heros-dos');
  await ev(() => { B.vue(0, 1.7, 1.25, 0, 1.62, 0, 24); B.rendre(); }); await capture('visages');
  await ev(() => { B.vue(-1.1, 1.72, 0.5, -0.4, 1.66, 0, 22); B.rendre(); }); await capture('visages-34');
  await ev(() => { B.vue(2.2, 1.3, 1.2, 0, 1.0, 0, 32); B.rendre(); }); await capture('heros-profil');
  await ev(() => { B.vue(0, 3.2, 8, 0, 0.8, -4, 50); B.rendre(); }); await capture('passants');
}

if (scenario === 'marche') {
  // planche : chaque personnage marche sur un tapis puis on l'aligne (la pose est dans les os) ; 8 instants par ligne
  for (const [nom, force, courir] of [['marche', 0.12, false], ['petite-course', 0.7, false], ['course', 1, true], ['arret', 0.7, false]]) {
    await ev((force, courir, arret) => {
      for (const c of [...B.scene.children]) if (c.isGroup) B.scene.remove(c);
      ['vigneron', 'vigneronne'].forEach((h, r) => {
        for (let i = 0; i < 8; i++) {
          const j = B.creer(B.HEROS[h], 0, 0, 0);
          const n = 90 + i * (arret ? 5 : 4);
          for (let f = 0; f < n; f++) j.update(1 / 60, 0, 1, arret && f > 90 ? 0 : force, courir, B.col, f / 60);
          j.m.groupe.position.set(-4.2 + i * 1.2, 0, -r * 2.2); j.m.groupe.rotation.y = Math.PI / 2;
        }
      });
      B.vue(0.2, 1.3, 9.5, 0, 0.6, -1.1, 42); B.rendre();
    }, force, courir, nom === 'arret');
    await capture('planche-' + nom);
  }
  // demi-tour : on court vers +z puis on demande -z
  await ev(() => {
    for (const c of [...B.scene.children]) if (c.isGroup) B.scene.remove(c);
    for (let i = 0; i < 8; i++) {
      const j = B.creer(B.HEROS.vigneronne, 0, 0, 0);
      for (let f = 0; f < 60; f++) j.update(1 / 60, 0, 1, 0.5, false, B.col, f / 60);
      for (let f = 0; f < 2 + i * 4; f++) j.update(1 / 60, 0, -1, 0.5, false, B.col, f / 60);
      j.m.groupe.position.set(-4.2 + i * 1.2, 0, 0);
    }
    B.vue(0.2, 2.2, 7.5, 0, 0.6, 0, 42); B.rendre();
  });
  await capture('planche-demi-tour');
}

if (scenario === 'casquettes') {
  // (Teddy, 28/11/2026 : « elles font dépasser le crâne ») toutes les coiffures sous une casquette, de près : de face, de
  // trois quarts, de profil, de dos, d'en haut
  await ev(() => {
    const C = [
      B.HEROS.vigneron, B.HEROS.vigneronne,
      { peau: '#e0ac69', cheveux: '#7a5230', coiffure: 'court', haut: '#5a6b2f', bas: '#5a6b2f', chapeau: 'casquette', chapeauC: '#2f4a6b' },
      { age: 'aine', peau: '#c68a5e', cheveux: '#9a9a9a', coiffure: 'court', barbe: 'moustache', haut: '#2f4a6b', bas: '#2f3440', chapeau: 'casquette', chapeauC: '#2f4a6b' },
      { peau: '#c68642', cheveux: '#c9c9c9', coiffure: 'chauve', barbe: true, haut: '#3c5a8a', bas: '#2f2f35', chapeau: 'casquette', chapeauC: '#7a2233', corpulence: 1.35 },
      { femme: true, peau: '#835a40', cheveux: '#22170f', nature: 'crepu', coiffure: 'locks', attache: true, haut: '#4a5a3a', bas: '#4a5a3a', chapeau: 'casquette', chapeauC: '#8a3a32' },
      { peau: '#8d5524', cheveux: '#151515', nature: 'crepu', coiffure: 'degrade', haut: '#c0392b', bas: '#2c3e50', chapeau: 'casquette', chapeauC: '#1f2a44' },
      { femme: true, peau: '#ffdbac', cheveux: '#b55239', coiffure: 'carre', haut: '#2e86de', bas: '#34495e', chapeau: 'casquette', chapeauC: '#c8553d' },
      { femme: true, peau: '#f1c27d', cheveux: '#d9c08c', coiffure: 'long', haut: '#8e44ad', bas: '#1e272e', chapeau: 'casquette', chapeauC: '#2f4a32' },
      { peau: '#d4a373', cheveux: '#2b1d0e', coiffure: 'rase', haut: '#f39c12', bas: '#455a64', chapeau: 'casquette', chapeauC: '#3b3b3b' },
      { femme: true, peau: '#6b4226', cheveux: '#151515', nature: 'crepu', coiffure: 'tresses', haut: '#16a085', bas: '#2c3e50', chapeau: 'casquette', chapeauC: '#7a2233' },
      { age: 8, peau: '#f1c27d', cheveux: '#6b4423', coiffure: 'court', haut: '#e84393', bas: '#34495e', chapeau: 'casquette', chapeauC: '#c8553d' },
    ];
    window.L = C.map((o, i) => B.creer(o, -2.0 + (i % 6) * 0.8, -Math.floor(i / 6) * 1.6, 0));
    for (const p of L) for (let i = 0; i < 4; i++) p.sync(1 / 60, i / 60);
  });
  for (const [nom, dz, dx, dy] of [['face', 1.0, 0, 0.05], ['trois-quarts', 0.75, 0.62, 0.12], ['profil', 0.02, 1.0, 0.04], ['dos', -1.0, 0.1, 0.1], ['dessus', 0.5, 0.35, 0.65]]) {
    for (const r of [0, 1]) {
      await ev((dz, dx, dy, r) => {
        for (const [i, p] of L.entries()) p.m.groupe.visible = Math.floor(i / 6) === r;
        const y = 1.55; B.vue(dx * 4.4, y + dy * 4.4, -r * 1.6 + dz * 4.4, 0, y - 0.05, -r * 1.6, 34); B.rendre();
      }, dz, dx, dy, r);
      await capture(`casquettes-${nom}-${r + 1}`);
    }
  }
  await ev(() => { for (const p of L) p.m.groupe.visible = true; const p = L[2].m.groupe.position; B.vue(p.x + 0.35, 1.72, p.z + 0.42, p.x, 1.66, p.z, 30); B.rendre(); }); await capture('casquette-pres-marc');
  await ev(() => { const p = L[3].m.groupe.position; B.vue(p.x - 0.42, 1.7, p.z - 0.3, p.x, 1.62, p.z, 30); B.rendre(); }); await capture('casquette-pres-aine-dos');
}

if (scenario === 'revue' || scenario === 'zoom') {
  // La revue des personnages (Teddy, 28/11/2026 : « le plus fidèle possible ») : des planches aux mêmes points de vue, pour
  // comparer avant et après. Chaque case est rendue à part (un seul personnage visible, posé au même endroit : même
  // lumière pour tous). Les gens sont toujours les mêmes (apparences tirées avec des graines fixes, puis précisées).
  await ev(() => {
    const A = (g, o, plus = {}) => ({ ...B.tirerApparence(B.hasard(g), o), ...plus });
    window.G = {
      portraits: [
        B.HEROS.vigneron, B.HEROS.vigneronne, B.HEROS.vigneron2, B.HEROS.vigneronne2,
        A(11, { femme: true, age: 'adulte', teint: 0, profil: 0, couvreChef: false, foulard: false }, { coiffure: 'long', nature: 'lisse', cheveux: '#c4a26a', haut: '#2e86de', bas: '#34495e' }),
        A(12, { femme: false, age: 'adulte', teint: 15, profil: 2, couvreChef: false }, { coiffure: 'crepu', nature: 'crepu', barbe: 'courte', lunettes: false, haut: '#c0392b', bas: '#2c3e50' }),
        A(13, { femme: true, age: 'jeune', teint: 13, profil: 2, couvreChef: false, foulard: false }, { coiffure: 'afro', nature: 'crepu', lunettes: false, haut: '#f39c12', bas: '#2c3e50' }),
        A(14, { femme: false, age: 'aine', teint: 4, profil: 1, couvreChef: false }, { coiffure: 'chauve', barbe: 'moustache', lunettes: true, lunettesC: '#5a3a22', voute: 0, haut: '#7f8c8d', bas: '#455a64' }),
        A(15, { femme: true, age: 'aine', teint: 2, profil: 0, couvreChef: false, foulard: false }, { coiffure: 'carre', nature: 'lisse', lunettes: true, voute: 0, haut: '#8e44ad', bas: '#34495e' }),
        A(16, { femme: true, age: 'adulte', teint: 9, profil: 1, foulard: true }, { haut: '#16a085', bas: '#2c3e50' }),
        A(17, { femme: false, age: 'jeune', teint: 8, profil: 5, couvreChef: false }, { coiffure: 'boucles', nature: 'boucle', barbe: false, malRase: true, lunettes: false, haut: '#27ae60', bas: '#1e272e' }),
        A(18, { femme: true, age: 'adulte', teint: 11, profil: 2, couvreChef: false, foulard: false }, { coiffure: 'locks', nature: 'crepu', attache: false, lunettes: false, haut: '#d35400', bas: '#34495e' }),
        A(19, { femme: false, age: 'adulte', teint: 3, profil: 3, couvreChef: false }, { coiffure: 'court', nature: 'lisse', cheveux: '#17120f', barbe: false, malRase: false, lunettes: false, haut: '#34495e', bas: '#2c3e50' }),
        A(20, { femme: true, age: 'adulte', teint: 6, profil: 0, couvreChef: false, foulard: false }, { coiffure: 'chignon', nature: 'lisse', cheveux: '#3f2a1c', lunettes: false, haut: '#e84393', bas: '#1e272e' }),
        A(21, { femme: false, age: 'adulte', teint: 16, profil: 2, couvreChef: false }, { coiffure: 'rase', nature: 'crepu', barbe: 'pleine', lunettes: false, haut: '#f1ece2', bas: '#5d4037' }),
        A(22, { femme: true, age: 'jeune', teint: 1, profil: 0, couvreChef: false, foulard: false }, { coiffure: 'queue', nature: 'lisse', cheveux: '#a3462a', lunettes: false, haut: '#2e86de', bas: '#34495e' }),
      ],
      corps: [
        B.HEROS.vigneron, B.HEROS.vigneronne,
        { peau: '#e0ac69', cheveux: '#7a5230', coiffure: 'court', tenue: 'salopette', haut: '#5a6b2f', col: '#e9e1cf', bas: '#5a6b2f', chapeau: 'casquette', chapeauC: '#2f4a6b' }, // Marc
        { peau: '#523326', cheveux: '#17120f', nature: 'crepu', coiffure: 'degrade', barbe: 'courte', iris: '#1f1612', haut: '#1f3b4d', col: '#f2d488', bas: '#2c2c30', tablier: '#e9e3d6' }, // le bar
        A(31, { femme: false, age: 'aine', hiver: true, teint: 5 }, { tenue: 'manteau', haut: '#26324a', echarpe: '#c8553d', chapeau: 'feutre', chapeauC: '#3a3330', bas: '#2f3440', voute: 0.6 }),
        A(32, { femme: true, age: 'jeune', hiver: true, teint: 12, foulard: false }, { tenue: 'doudoune', haut: '#c8553d', matelasse: true, chapeau: 'pompon', chapeauC: '#e9e1cf', coiffure: 'tresses', nature: 'crepu', attache: false, bas: '#1e272e' }),
        A(33, { femme: true, age: 'adulte', teint: 7, foulard: false }, { tenue: 'robe', haut: '#7a2233', imprime: true, collant: '#2e2a2c', bas: '#2e2a2c' }),
        A(34, { femme: true, age: 'adulte', teint: 3, foulard: false, couvreChef: false }, { tenue: 'chemise', haut: '#f4f6f8', col: '#f4f6f8', bas: '#3a3f4a', casque: true, badge: '#ef6c26', coiffure: 'carre' }), // chez Solumatic
        A(35, { femme: false, age: 'adulte', teint: 10, couvreChef: false }, { tenue: 'pull', haut: '#8a6a48', bas: '#2c3e50', tissuBas: 'jean', badge: '#ef6c26' }),
        A(36, { femme: false, age: 'aine', teint: 1, canne: true, hiver: true }, { tenue: 'veste', haut: '#5a6b2f', bas: '#6d4c41', tissuBas: 'velours', voute: 0.9, canne: '#4a3424' }),
      ],
      enfants: [3, 5, 7, 9, 11].map((age, i) => ({ ...B.tirerApparence(B.hasard(40 + i), { enfant: true, femme: i % 2 === 1, hiver: true, teint: [2, 14, 6, 10, 0][i] }), age, hauteur: 0.95 + (age - 3) * 0.0625, haut: ['#e84393', '#2e86de', '#f39c12', '#16a085', '#8e44ad'][i], bas: '#34495e', cartable: ['#c0392b', '#2e86de', '#27ae60', '#f39c12', '#8e44ad'][i] })),
      file: Array.from({ length: 12 }, (_, i) => ({ haut: ['#c0392b', '#2e86de', '#27ae60', '#8e44ad', '#f39c12', '#16a085'][i % 6], bas: ['#2c3e50', '#34495e', '#5d4037', '#455a64'][i % 4], ...B.tirerApparence(B.hasard(100 + i * 31), { hiver: true }) })),
    };
    window.P = {};
    for (const k in G) P[k] = G[k].map(o => { const p = B.creer(o, 0, 0, 0); p.m.groupe.visible = false; for (let i = 0; i < 30; i++) p.sync(1 / 60, i / 60); return p; });
    // une planche : cols x lignes cases ; chaque case : [personnage, caméra (position et cible relatives à ses pieds), fov]
    window.planche = (cols, lignes, cases) => {
      const r = B.renderer, W = innerWidth, H = innerHeight, w = Math.floor(W / cols), h = Math.floor(H / lignes);
      r.setScissorTest(true); r.setClearColor('#efb68a'); r.clear();
      cases.forEach(([p, c, fov], i) => {
        for (const k in P) for (const q of P[k]) q.m.groupe.visible = false;
        p.m.groupe.visible = true;
        const x = (i % cols) * w, y = H - (Math.floor(i / cols) + 1) * h;
        r.setViewport(x, y, w, h); r.setScissor(x, y, w, h);
        B.camera.aspect = w / h; B.vue(c[0], c[1], c[2], c[3], c[4], c[5], fov); B.rendre();
      });
      r.setScissorTest(false); r.setViewport(0, 0, W, H);
    };
  });
  // les vues : position et cible de la caméra relatives aux pieds du personnage (hauteurs multipliées par sa taille,
  // rapportée à un adulte de 1,79 m), fov
  const vues = {
    'portraits-face': ['portraits', 4, 2, [0, 1.7, 0.9, 0, 1.67, 0, 24]],
    'portraits-34': ['portraits', 4, 2, [-0.66, 1.72, 0.7, 0, 1.67, 0.02, 24]],
    'portraits-profil': ['portraits', 4, 2, [-1.0, 1.7, 0.03, 0, 1.67, 0.03, 24]],
    'portraits-profil-ombre': ['portraits', 4, 2, [1.0, 1.7, 0.03, 0, 1.67, 0.03, 24]],
    'portraits-dos': ['portraits', 4, 2, [0.3, 1.76, -0.86, 0, 1.67, 0, 24]],
    'corps-face': ['corps', 5, 2, [0, 1.04, 3.6, 0, 0.96, 0, 32]],
    'corps-profil': ['corps', 5, 2, [3.6, 1.04, 0, 0, 0.96, 0, 32]],
    'corps-dos': ['corps', 5, 2, [0, 1.15, -3.6, 0, 0.96, 0, 32]],
    'corps-34-haut': ['corps', 5, 2, [1.2, 1.62, 1.5, 0, 1.3, 0, 34]],
    'enfants-face': ['enfants', 5, 1, [0, 1.04, 2.6, 0, 0.96, 0, 32]],
    'enfants-profil': ['enfants', 5, 1, [2.6, 1.04, 0, 0, 0.96, 0, 32]],
    'enfants-visages': ['enfants', 5, 1, [0.4, 1.66, 1.3, 0, 1.6, 0, 30]],
    'corps-buste': ['corps', 5, 2, [0.5, 1.2, 1.3, 0, 1.12, 0, 34]],
    'corps-taille': ['corps', 5, 2, [0, 0.95, 1.2, 0, 0.9, 0, 30]],
  };
  // zoom : une seule planche, d'après ZOOM = « groupe;indices séparés par des virgules;caméra (7 nombres);colonnes;lignes »
  // (pour regarder de près ce qu'une revue a montré : ZOOM='corps;3;0.3,1.05,0.5,0,1.0,0,30;1;1')
  if (scenario === 'zoom') {
    const [k, ids, cam, cols = '1', lignes = '1'] = (process.env.ZOOM || 'portraits;0;0,1.7,0.9,0,1.67,0,24').split(';');
    const c = cam.split(',').map(Number), I = ids.split(',').map(Number);
    await ev((k, I, c, cols, lignes) => {
      planche(cols, lignes, I.map(i => P[k][i]).map(p => { const s = p.m.enfant ? p.m.traits.hauteur / 1.79 : p.m.echelle / 0.96; return [p, [c[0], c[1] * s, c[2], c[3], c[4] * s, c[5]], c[6]]; }));
    }, k, I, c, +cols, +lignes);
    await capture(process.env.NOM || 'zoom');
  }
  // (plus de gens que de cases : plusieurs pages)
  if (scenario === 'revue') for (const [nom, [k, cols, lignes, c]] of Object.entries(vues)) {
    const n = await ev(k => P[k].length, k), pages = Math.ceil(n / (cols * lignes));
    for (let pg = 0; pg < pages; pg++) {
      await ev((k, cols, lignes, c, pg) => {
        planche(cols, lignes, P[k].slice(pg * cols * lignes, (pg + 1) * cols * lignes).map(p => { const s = p.m.enfant ? p.m.traits.hauteur / 1.79 : p.m.echelle / 0.96; return [p, [c[0], c[1] * s, c[2], c[3], c[4] * s, c[5]], c[6]]; }));
      }, k, cols, lignes, c, pg);
      await capture('revue-' + nom + (pages > 1 ? '-' + (pg + 1) : ''));
    }
  }
  // mains de près (dos et paume, peau claire et foncée), chaussures et bottes
  if (scenario === 'revue') await ev(() => {
    // (cadrées sur la position de l'os de la main gauche, du pied gauche)
    const V3 = new B.THREE.Vector3(), os = (p, i) => { B.scene.updateMatrixWorld(true); return p.m.os[i].getWorldPosition(V3).toArray(); };
    const vue = (p, i, dx, dy, dz, fov) => { const q = os(p, i); return [p, [q[0] + dx, q[1] + dy, q[2] + dz, q[0], q[1] - (i === 6 ? 0.07 : -0.02), q[2] + (i === 12 ? 0.06 : 0)], fov]; };
    const [a, b] = [P.portraits[0], P.portraits[5]];
    planche(4, 2, [vue(a, 6, 0.3, 0.04, 0.1, 30), vue(a, 6, 0.03, 0.02, 0.32, 30), vue(b, 6, 0.3, 0.04, 0.1, 30), vue(b, 6, 0.03, 0.02, 0.32, 30),
      vue(P.corps[0], 12, 0.35, 0.22, 0.5, 30), vue(P.corps[3], 12, 0.35, 0.22, 0.5, 30), vue(P.corps[5], 12, 0.35, 0.22, 0.5, 30), vue(P.portraits[6], 12, 0.35, 0.22, 0.5, 30)]);
  });
  if (scenario === 'revue') await capture('revue-mains-pieds');
  // une file de passants tirés au sort, vus comme en jeu (à quelques mètres)
  if (scenario === 'revue') await ev(() => {
    for (const k in P) for (const q of P[k]) q.m.groupe.visible = false;
    P.file.forEach((p, i) => { p.m.groupe.visible = true; p.placer(-5.5 + i, -1 - (i % 2) * 0.8, 0.25 - (i % 3) * 0.25); for (let j = 0; j < 20; j++) p.sync(1 / 60, j / 60); });
    B.camera.aspect = innerWidth / innerHeight; B.vue(0, 1.7, 6.5, 0, 1.0, -1.2, 40); B.rendre();
  });
  if (scenario === 'revue') await capture('revue-file');
}

if (scenario === 'mesure') {
  // Ce que coûte un personnage : triangles, sommets, octets de sa géométrie, temps de création (d'un coup, et l'étape la plus
  // longue de persoPas), sur 80 apparences tirées comme en jeu, plus les héros et des enfants
  const r = await ev(() => {
    const O = [B.HEROS.vigneron, B.HEROS.vigneronne];
    for (let i = 0; i < 80; i++) O.push({ haut: '#2e86de', bas: '#34495e', ...B.tirerApparence(B.hasard(500 + i * 17), { hiver: i % 3 !== 0, actif: i % 3 === 0 }) });
    for (let i = 0; i < 12; i++) O.push({ ...B.tirerApparence(B.hasard(900 + i), { enfant: true, hiver: true }), age: 3 + (i % 9), haut: '#e84393', bas: '#34495e', cartable: '#c0392b' });
    for (let k = 0; k < 2; k++) for (const o of O) B.perso(o); // (échauffement : le compilateur, l'atlas)
    const tris = [], som = [], oct = [], ms = [];
    let pasMax = 0; const etapes = [];
    for (const o of O) {
      const t0 = performance.now(), m = B.perso(o); ms.push(performance.now() - t0);
      const g = m.maillage.geometry; tris.push(g.index.count / 3); som.push(g.attributes.position.count);
      let b = g.index.array.byteLength; for (const n in g.attributes) b += g.attributes[n].array.byteLength; oct.push(b);
      const it = B.persoPas(o); let s = performance.now(), x = it.next(), k = 0;
      while (!x.done) { const t = performance.now(); pasMax = Math.max(pasMax, t - s); (etapes[k] = etapes[k] || []).push(t - s); k++; s = t; x = it.next(); }
      pasMax = Math.max(pasMax, performance.now() - s); (etapes[k] = etapes[k] || []).push(performance.now() - s);
    }
    const moy = a => a.reduce((x, y) => x + y, 0) / a.length, f = (a, d = 0) => moy(a).toFixed(d) + ' (max ' + Math.max(...a).toFixed(d) + ')';
    return 'personnages : ' + O.length + '\ntriangles ' + f(tris) + '\nsommets ' + f(som) + '\noctets ' + f(oct) + '\ncréation (ms) ' + f(ms, 2) + '\nétape la plus longue de persoPas (ms) ' + pasMax.toFixed(2) + '\nhéros : ' + tris[0] + ' et ' + tris[1] + ' triangles'
      + '\nétapes de persoPas, médiane et max (ms) : ' + etapes.map(a => { const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1].toFixed(2) + '/' + b[b.length - 1].toFixed(2); }).join('  ');
  });
  console.log(r);
}

if (scenario === 'compte') {
  // Les triangles d'apparences types (un client au tablier, le serveur, des coiffures), pour voir où va le budget
  const r = await ev(() => {
    const t = o => B.perso(o).maillage.geometry.index.count / 3, base = { peau: '#e4b38a', cheveux: '#5a4a3a', coiffure: 'court', haut: '#7a5c3f', bas: '#2f3440' };
    const L = {
      base, tablier: { ...base, tablier: '#2f4a6b' }, chemise: { ...base, tenue: 'chemise' }, serveur: { ...base, tenue: 'chemise', col: '#f4f1ea', tablier: '#1d1d1d' },
      bottes: { ...base, bottes: true }, chauve: { ...base, coiffure: 'chauve' }, barbe: { ...base, barbe: 'pleine' }, locks: { ...base, coiffure: 'locks', nature: 'crepu', femme: true },
      tresses: { ...base, coiffure: 'tresses', nature: 'crepu', femme: true }, afro: { ...base, coiffure: 'afro', nature: 'crepu' }, long: { ...base, coiffure: 'long', femme: true },
      manteau: { ...base, tenue: 'manteau', echarpe: '#c8553d', chapeau: 'feutre' }, doudoune: { ...base, tenue: 'doudoune', chapeau: 'pompon', pompon: '#fff' },
      lourd: { ...base, coiffure: 'court', barbe: 'courte', lunettes: true, tenue: 'manteau', echarpe: '#5a5f66', echarpeZ: 3, chapeau: 'casquette', chapeauC: '#c8553d' },
      lourdSansCasq: { ...base, coiffure: 'court', barbe: 'courte', lunettes: true, tenue: 'manteau', echarpe: '#5a5f66', echarpeZ: 3 },
      lourdSansBarbe: { ...base, coiffure: 'court', lunettes: true, tenue: 'manteau', echarpe: '#5a5f66', echarpeZ: 3, chapeau: 'casquette', chapeauC: '#c8553d' },
      lourdSansLun: { ...base, coiffure: 'court', barbe: 'courte', tenue: 'manteau', echarpe: '#5a5f66', echarpeZ: 3, chapeau: 'casquette', chapeauC: '#c8553d' },
      lourdSansEch: { ...base, coiffure: 'court', barbe: 'courte', lunettes: true, tenue: 'manteau', chapeau: 'casquette', chapeauC: '#c8553d' },
      salopette: { ...base, femme: true, nature: 'crepu', coiffure: 'queue', attache: true, tenue: 'salopette', tablier: '#5a3f2b', chapeau: 'casquette', chapeauC: '#8a3a32' },
      cave: { age: 'aine', voute: 0.5, peau: '#e8b896', cheveux: '#dedbd4', coiffure: 'chauve', barbe: 'pleine', haut: '#f0ece4', col: '#f0ece4', bas: '#2f2f35', tablier: '#3b2a26', lunettes: true },
    };
    return Object.entries(L).map(([k, o]) => k + ' ' + t(o)).join('\n');
  });
  console.log(r);
}

if (scenario === 'poses') {
  await ev(() => {
    window.T = B.creer(B.HEROS.vigneron, -1.6, 0, 0.3); T.telephone = true;
    window.S = B.creer(B.HEROS.vigneronne, 0, 0, -0.2);
    window.R = B.creer(B.HEROS.vigneron, 1.6, 0, -0.3); R.regard = new B.THREE.Vector3(4, 1.6, 3);
    for (let i = 0; i < 40; i++) { const t = i / 60; T.sync(1 / 60, t); R.sync(1 / 60, t); if (i === 2) S.saluer(); S.sync(1 / 60, t); }
    B.vue(0, 1.5, 4.6, 0, 1.1, 0, 34); B.rendre();
  });
  await capture('telephone-salut-regard');
  await ev(() => { B.vue(-0.9, 1.75, 0.9, -1.6, 1.4, 0, 30); B.rendre(); }); await capture('telephone-pres');
  // assis sur un banc (comme main.js : groupe à y = -0,34)
  await ev(() => {
    for (const c of [...B.scene.children]) if (c.isGroup) B.scene.remove(c);
    const banc = new B.THREE.Mesh(new B.THREE.BoxGeometry(2, 0.1, 0.55), new B.THREE.MeshLambertMaterial({ color: '#6b4a30' })); banc.position.set(0, 0.48, -0.15); B.scene.add(banc);
    const a = B.creer(B.HEROS.vigneronne, -0.5, 0, 0); a.assis = true; a.m.groupe.position.set(-0.5, -0.34, 0); a.sync(0, 0);
    const b = B.creer({ peau: '#f1c27d', cheveux: '#c9c9c9', coiffure: 'court', haut: '#34495e', bas: '#2c3e50', chapeau: 'beret', chapeauC: '#1f2a44' }, 0.5, 0, 0); b.assis = true; b.m.groupe.position.set(0.5, -0.34, 0); b.sync(0, 0);
    for (let i = 0; i < 30; i++) { a.sync(1 / 60, i / 60); b.sync(1 / 60, i / 60); }
    B.vue(1.8, 1.2, 2.6, 0, 0.6, 0, 34); B.rendre();
  });
  await capture('assis');
  // saut de côté et recul
  await ev(() => {
    for (const c of [...B.scene.children]) if (c.isGroup) B.scene.remove(c);
    const s = B.creer(B.HEROS.vigneron, -1, 0, 0); s.sauter(1, 0);
    for (let i = 0; i < 16; i++) s.update(1 / 60, 0, 0, 0, false, B.col, i / 60);
    const c = B.creer(B.HEROS.vigneronne, 1.2, 0, 0); c.v = 5; c.choc = 1; c.v = -1.1;
    for (let i = 0; i < 8; i++) c.update(1 / 60, 0, 0, 0, false, B.col, i / 60);
    B.vue(0, 1.4, 5, 0, 1.0, 0, 36); B.rendre();
  });
  await capture('saut-recul');
  // au volant : un faux tracteur (siège, plancher, volant) comme dans engins.js
  for (const [nom, braq] of [['volant-droit', 0], ['volant-gauche', 0.5], ['volant-droite', -0.5]]) {
    await ev(braq => {
      for (const c of [...B.scene.children]) if (c.isGroup || c.userData.tr) B.scene.remove(c);
      const T = B.THREE, tr = new T.Group(); tr.userData.tr = true; B.scene.add(tr);
      const M = new T.MeshLambertMaterial({ color: '#3b3d44' }), O = new T.MeshLambertMaterial({ color: '#ef7a2c' });
      const bx = (w, h, d, x, y, z, m = M) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; tr.add(b); };
      bx(1.3, 0.08, 1.2, 0, 1.2, -0.6); bx(0.5, 0.14, 0.46, 0, 1.42, -0.62); bx(0.5, 0.55, 0.1, 0, 1.72, -0.86); bx(0.86, 0.78, 1.6, 0, 1.22, 1.02, O);
      const v = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.04, 14).rotateX(Math.PI / 2), M); v.position.set(0, 1.9, -0.18); tr.add(v);
      const c = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.55, 5), M); c.position.set(0, 1.62, -0.12); tr.add(c);
      const j = new B.Pieton(B.perso(B.HEROS.vigneron)); tr.add(j.m.groupe); j.m.groupe.position.set(0, 0.62, -0.62); j.assis = true; j.volant = braq; j.sync(0, 0);
      for (let i = 0; i < 20; i++) j.sync(1 / 60, i / 60);
      B.vue(1.6, 2.6, 1.4, 0, 1.8, -0.3, 40); B.rendre();
    }, braq);
    await capture(nom);
  }
  await ev(() => { B.vue(0.2, 2.5, -2.4, 0, 1.9, -0.2, 40); B.rendre(); }); await capture('volant-dos');
}

if (scenario === 'debug') {
  const r = await ev(() => {
    const T = B.THREE, tr = new T.Group(); B.scene.add(tr);
    const j = new B.Pieton(B.perso(B.HEROS.vigneron)); tr.add(j.m.groupe); j.m.groupe.position.set(0, 0.62, -0.62); j.assis = true; j.volant = 0; j.sync(0, 0);
    j.sync(1 / 60, 0);
    B.scene.updateMatrixWorld(true);
    const o = j.m.os, w = i => { const v = new T.Vector3(); o[i].getWorldPosition(v); return v.toArray().map(x => x.toFixed(3)).join(' '); };
    return ['epauleG ' + w(4), 'coudeG ' + w(5), 'mainG ' + w(6), 'epauleD ' + w(7), 'coudeD ' + w(8), 'mainD ' + w(9), 'bassin ' + w(0), 'piedG ' + w(12)].join('\n');
  });
  console.log(r);
}

if (scenario === 'esquive') {
  // un « tracteur » fonce droit sur un passant (avec ou sans cap donné) : saute-t-il à temps ?
  const r = await ev(() => {
    let s = 9; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const out = [];
    for (const avecCap of [true, false]) for (let k = 0; k < 8; k++) {
      const P = new B.Passant(B.perso({ peau: '#e0ac69', haut: '#c0392b', bas: '#34495e' }), { x0: -1, z0: -1, x1: 1, z1: 1 }, rnd);
      P.attente = 99; const v = 5 + k, dec = (rnd() - 0.5) * 1.6;
      const d = { x: P.p.pos.x + dec, z: P.p.pos.z - 20, v, h: avecCap ? 0 : undefined };
      let dmin = 99, saute = false;
      for (let f = 0; f < 300; f++) {
        d.z += v / 60; if (!avecCap) delete d.h;
        P.update(1 / 60, d, B.col, f / 60);
        if (P.p.sautT > 0) saute = true;
        dmin = Math.min(dmin, Math.hypot(P.p.pos.x - d.x, P.p.pos.z - d.z));
      }
      out.push((avecCap ? 'cap  ' : 'deduit') + ' v ' + v + ' décalage ' + dec.toFixed(2) + ' : ' + (saute ? 'saute' : 'ne saute pas') + ', distance mini ' + dmin.toFixed(2));
      B.scene.remove(P.p.m.groupe);
    }
    return out.join('\n');
  });
  console.log(r);
}

if (scenario === 'sonde') {
  // une expression évaluée dans la page (CODE), son résultat affiché
  console.log(await ev(process.env.CODE));
}

if (scenario === 'alloc') {
  const r = await ev(() => {
    const j = B.creer(B.HEROS.vigneron, 0, 0, 0), a = j.anim, T = B.THREE;
    for (let f = 0; f < 300; f++) j.update(1 / 60, 0, 1, 0.5, false, B.col, f / 60);
    const v = new T.Vector3(0.1, 0.2, 0.3), q = new T.Quaternion(), e = new T.Euler(0.1, 0.2, 0.3), bone = j.m.os[4];
    const essais = {
      update: f => j.update(1 / 60, 0, 1, 0.5, false, B.col, f / 60),
      sync: f => j.sync(1 / 60, f / 60),
      poser: f => a.poser(1 / 60, j, f / 60),
      poseDebout: f => a.poseDebout(1 / 60, j, 2, 1, 0.01),
      poseDeboutArret: f => a.poseDebout(1 / 60, j, 0, 1, 0.01),
      poseDeboutHorsSol: f => { if (f === 0) B.scene.remove(j.m.groupe); a.poseDebout(1 / 60, j, 2, 1, 0.01); },
      reperes: f => a.reperes(),
      jambe: f => a.jambe(10, 1, 0.1, 0.08, 0.1 + 0.01 * Math.sin(f), 0.1, 0.1, 0),
      rotationSet: f => bone.rotation.set(0.1 * Math.sin(f), 0.2, 0.3),
      quatSetFromEuler: f => q.setFromEuler(e.set(0.1 * Math.sin(f), 0.2, 0.3)),
      vecNormalize: f => v.set(Math.sin(f), 0.2, 0.3).normalize(),
    };
    const out = [];
    for (const [nom, fn] of Object.entries(essais)) {
      for (let f = 0; f < 30000; f++) fn(f); // (assez pour que le moteur ait fini d'optimiser)
      gc(); gc(); const m0 = performance.memory.usedJSHeapSize;
      for (let f = 0; f < 20000; f++) fn(f);
      const m1 = performance.memory.usedJSHeapSize;
      out.push(nom.padEnd(18) + ((m1 - m0) / 20000).toFixed(1) + ' octets par appel');
    }
    return out.join('\n');
  });
  console.log(r);
}

if (scenario === 'perf') {
  const r = await ev(() => {
    const L = [];
    for (let i = 0; i < 14; i++) L.push(B.creer(i % 2 ? B.HEROS.vigneron : B.HEROS.vigneronne, i, 0, 0));
    L[0].telephone = true; L[1].assis = true;
    const t0 = performance.now();
    for (let f = 0; f < 600; f++) for (let i = 0; i < L.length; i++) { if (i < 2) L[i].sync(1 / 60, f / 60); else L[i].update(1 / 60, 0, 1, (i % 5) / 5, false, B.col, f / 60); }
    const cout = ((performance.now() - t0) / 600).toFixed(3);
    // allocations : le tas ne doit pas grossir pendant 3000 images (sans ramasse-miettes entre deux mesures)
    const tr = new B.THREE.Group(); B.scene.add(tr); tr.add(L[2].m.groupe); L[2].m.groupe.position.set(0, 0.62, -0.62); L[2].assis = true; L[3].salut = true;
    const pas = f => { for (let i = 0; i < L.length; i++) { if (i < 4) L[i].sync(1 / 60, f / 60); else L[i].update(1 / 60, Math.sin(f / 50), Math.cos(f / 50), (i % 5) / 5, i % 3 === 0, B.col, f / 60); } };
    for (let f = 0; f < 600; f++) pas(f);
    gc(); gc();
    const M = new Float64Array(31); M[0] = performance.memory.usedJSHeapSize;
    for (let f = 0; f < 3000; f++) { pas(f); if (f % 100 === 99) M[(f + 1) / 100] = performance.memory.usedJSHeapSize; }
    let baisse = 0; for (let i = 1; i < 31; i++) if (M[i] < M[i - 1]) baisse++;
    return cout + ' ms par image ; tas : ' + ((M[30] - M[0]) / 1024).toFixed(1) + ' Ko de plus après 3000 images, ' + baisse + ' passages du ramasse-miettes';
  });
  console.log('poses de 14 personnages :', r);
}

await navigateur.close();
if (erreurs.length) { console.log('\nERREURS :\n' + [...new Set(erreurs)].join('\n')); process.exit(1); }
console.log('\nAucune erreur.');
