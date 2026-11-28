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
import * as THREE from 'three';
import { perso, persoPas, HEROS, tirerApparence, TEINTS } from '${SRC}/perso.js';
import { Pieton, Passant } from '${SRC}/pieton.js';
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
window.B = { THREE, scene, camera, renderer, perso, persoPas, HEROS, tirerApparence, TEINTS, hasard, Pieton, Passant, col,
  creer(o, x, z, h) { const p = new Pieton(perso(o)); scene.add(p.m.groupe); p.placer(x, z, h); return p; },
  vue(px, py, pz, tx, ty, tz, fov = 35) { camera.fov = fov; camera.updateProjectionMatrix(); camera.position.set(px, py, pz); camera.lookAt(tx, ty, tz); },
  rendre() { renderer.render(scene, camera); },
};
`;
const res = await build({ stdin: { contents: code, resolveDir: join(root, 'scripts'), loader: 'js' }, bundle: true, format: 'iife', write: false, logLevel: 'error' });
const page0 = join(sortie, 'banc.html');
await writeFile(page0, `<!doctype html><meta charset="utf-8"><style>body{margin:0;overflow:hidden}</style><body><script>${res.outputFiles[0].text.replace(/<\/script/g, '<\\/script')}</script>`);

const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const navigateur = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--window-size=1280,800', '--enable-precise-memory-info', '--js-flags=--expose-gc'], defaultViewport: { width: 1280, height: 800 } });
const page = await navigateur.newPage();
const erreurs = [];
page.on('pageerror', e => erreurs.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') erreurs.push(m.type() + ': ' + m.text()); else console.log('page:', m.text()); });
await page.goto('file://' + page0, { waitUntil: 'load' });
await page.waitForFunction(() => window.B, { timeout: 20000 });
const ev = (f, ...a) => page.evaluate(f, ...a);
const capture = async nom => { await page.screenshot({ path: join(sortie, nom + '.jpg'), type: 'jpeg', quality: 88 }); console.log('capture', join('essais', dossier, nom + '.jpg')); };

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
      reperes: f => a.reperes(),
      jambe: f => a.jambe(10, 1, 0.1, 0.08, 0.1 + 0.01 * Math.sin(f), 0.1, 0.1, 0),
      rotationSet: f => bone.rotation.set(0.1 * Math.sin(f), 0.2, 0.3),
      quatSetFromEuler: f => q.setFromEuler(e.set(0.1 * Math.sin(f), 0.2, 0.3)),
      vecNormalize: f => v.set(Math.sin(f), 0.2, 0.3).normalize(),
    };
    const out = [];
    for (const [nom, fn] of Object.entries(essais)) {
      for (let f = 0; f < 2000; f++) fn(f);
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
