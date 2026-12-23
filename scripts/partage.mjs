// Refabrique ce que montrent les autres quand on leur donne le lien du jeu, depuis le jeu lui-même (index.html construit,
// Chrome sans fenêtre) :
//  - partage.jpg (1200 x 630, moins de 300 Ko) : l'image de l'aperçu du lien (WhatsApp, Facebook, LinkedIn : les balises
//    Open Graph de scripts/build.mjs), faite d'une vraie capture du jeu (la caméra posée, CL.cliche) et du titre dessiné
//    comme à l'accueil (src/partage.js : titre) ;
//  - icone-192.png, icone-512.png, apple-touch-icon.png (180) : l'icône de la page et de l'écran d'accueil (le manifeste),
//    dessinée en code dans le style du titre (les initiales penchées, blanc et or, l'ombre lie de vin, sur la nuit du jeu).
// Usage : npm run build, puis node scripts/partage.mjs [essai]. Avec « essai », rien n'est écrit à la racine : tout va dans
// essais/partage-image/ (les captures une à une aussi), pour regarder avant de remplacer.
// Les polices viennent de Google Fonts : sans réseau, le script s'arrête (le titre ne serait pas le bon).
// À relancer quand le monde change assez pour que l'image ne lui ressemble plus ; les fichiers sont versionnés.
import puppeteer from 'puppeteer-core';
import { writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ESSAI = process.argv[2] === 'essai', sortie = join(root, 'essais', 'partage-image');
await mkdir(sortie, { recursive: true });
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const nav = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 600000,
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--window-size=1200,630'], defaultViewport: { width: 1200, height: 630, deviceScaleFactor: 2 } });
const page = await nav.newPage();
page.on('pageerror', e => { console.error('erreur de la page : ' + e.message); process.exitCode = 1; });
await page.goto('file://' + join(root, 'index.html') + '?qualite=haut', { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction(() => window.CL && CL.mesures && CL.mesures.pret, { timeout: 240000, polling: 50 });
const polices = await page.evaluate(async () => { await CL.policesPartage(); return document.fonts.check('900 80px "Big Shoulders Display"') && document.fonts.check('700 30px "DM Sans"'); });
if (!polices) { console.error('Les polices du jeu ne sont pas chargées (réseau ?) : rien n\'est écrit.'); await nav.close(); process.exit(1); }
await page.evaluate(() => { CL.jouer(); CL.step(60); });
await new Promise(r => setTimeout(r, 1500));

/* La vue : le matin, le tracteur du domaine au bord des vignes des Perrières, de trois quarts, à droite de l'image (le
   titre est à gauche) ; derrière, les rangs en hiver, les maisons, le château sur sa colline. heure : en minutes ;
   joueur : où se pose le tracteur (x, z, cap) ; de, vise : la caméra, par rapport au tracteur. */
const VUE = { heure: 9 * 60 + 20, joueur: [-120, -80, 1.4], de: [5, 1.7, 6], vise: [-8, 2.6, -1] };
const prises = await page.evaluate(async (V, tout) => {
  let s = 12345; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  CL.jeu.minutes = V.heure;
  { const q = CL.vehicule('tracteur').p.pos; CL.teleporter(q.x + 2.6, q.z, 0); CL.step(3); CL.agir(); CL.finirGeste(); CL.step(20); }
  CL.teleporter(...V.joueur); CL.step(150);
  const tp = CL.vehicule('tracteur').p.pos;
  // (la caméra posée pendant quelques images : ce qui se dessine d'après elle, les niveaux de détail, est à jour)
  CL.photo(tp.x + V.de[0], tp.y + V.de[1], tp.z + V.de[2], tp.x + V.vise[0], tp.y + V.vise[1], tp.z + V.vise[2]); CL.step(4);
  const R = { grande: CL.cliche(1200, 630) };
  CL.photo();
  // la composition : la capture en fond, le titre à gauche sur un voile de nuit, une ligne et où l'on joue
  const cv = document.createElement('canvas'); cv.width = 1200; cv.height = 630;
  const c = cv.getContext('2d'), UI = '"DM Sans",system-ui,sans-serif';
  c.drawImage(R.grande, 0, 0);
  let g = c.createLinearGradient(0, 0, 760, 0); g.addColorStop(0, 'rgba(20,18,30,.90)'); g.addColorStop(0.55, 'rgba(20,18,30,.55)'); g.addColorStop(1, 'rgba(20,18,30,0)');
  c.fillStyle = g; c.fillRect(0, 0, 760, 630);
  g = c.createLinearGradient(0, 430, 0, 630); g.addColorStop(0, 'rgba(20,18,30,0)'); g.addColorStop(1, 'rgba(20,18,30,.6)');
  c.fillStyle = g; c.fillRect(0, 430, 1200, 200);
  c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  c.font = `700 19px ${UI}`; c.fillStyle = '#fffaf2'; c.letterSpacing = '6px'; c.fillText('SOLUMATIC PRÉSENTE', 60, 78); c.letterSpacing = '0px';
  CL.titrePartage(c, 54, 92, 168);
  c.font = `500 29px ${UI}`; c.fillStyle = '#fffaf2';
  c.fillText('Le monde ouvert du vigneron', 60, 478); c.fillText('et de la vigneronne.', 60, 516);
  c.font = `700 21px ${UI}`; const p = 'À jouer dans le navigateur, sur téléphone ou ordinateur', wp = c.measureText(p).width + 44;
  c.fillStyle = '#ffc35a'; c.beginPath(); c.roundRect(60, 548, wp, 46, 23); c.fill(); c.fillStyle = '#1d1a26'; c.fillText(p, 82, 578);
  // les icônes : les initiales du titre, penchées, sur la nuit du jeu (pleine page : le système arrondit lui-même)
  const icone = S => {
    const k = document.createElement('canvas'); k.width = k.height = S; const d = k.getContext('2d');
    const f = d.createLinearGradient(0, 0, 0, S); f.addColorStop(0, '#2a2440'); f.addColorStop(1, '#14121e'); d.fillStyle = f; d.fillRect(0, 0, S, S);
    // (un soleil bas derrière les lettres, et la ligne d'un coteau)
    const so = d.createRadialGradient(S * 0.5, S * 0.86, 0, S * 0.5, S * 0.86, S * 0.62); so.addColorStop(0, 'rgba(255,122,47,.55)'); so.addColorStop(1, 'rgba(255,122,47,0)'); d.fillStyle = so; d.fillRect(0, 0, S, S);
    d.fillStyle = '#8e2a3b'; d.beginPath(); d.moveTo(0, S * 0.84); d.quadraticCurveTo(S * 0.3, S * 0.74, S * 0.62, S * 0.82); d.quadraticCurveTo(S * 0.82, S * 0.87, S, S * 0.8); d.lineTo(S, S); d.lineTo(0, S); d.fill();
    const t = S * 0.56; d.font = `900 ${t}px "Big Shoulders Display"`; d.textBaseline = 'alphabetic';
    const wT = d.measureText('T').width, wG = d.measureText('G').width, e = t * 0.02, w = wT + e + wG, x = (S - w) / 2 + t * 0.03, y = S * 0.5 + t * 0.36;
    d.translate(S / 2, y); d.transform(1, 0, -Math.tan(6 * Math.PI / 180), 1, 0, 0); d.translate(-S / 2, -y);
    for (const [l, px, coul] of [['T', x, '#fffaf2'], ['G', x + wT + e, '#ffc35a']]) {
      d.fillStyle = 'rgba(0,0,0,.35)'; d.fillText(l, px + t * 0.09, y + t * 0.09); d.fillStyle = '#8e2a3b'; d.fillText(l, px + t * 0.045, y + t * 0.045); d.fillStyle = coul; d.fillText(l, px, y);
    }
    return k.toDataURL('image/png');
  };
  // le JPEG sous 300 Ko : la qualité baisse tant qu'il le faut
  let q = 0.88, jpg = cv.toDataURL('image/jpeg', q);
  while (jpg.length * 0.75 > 290000 && q > 0.5) { q -= 0.04; jpg = cv.toDataURL('image/jpeg', q); }
  const S = { 'partage.jpg': jpg, 'icone-192.png': icone(192), 'icone-512.png': icone(512), 'apple-touch-icon.png': icone(180) };
  if (tout) for (const [n, k] of Object.entries(R)) S[`vue-${n}.jpg`] = k.toDataURL('image/jpeg', 0.85);
  return S;
}, VUE, ESSAI);
for (const [nom, u] of Object.entries(prises)) {
  const b = Buffer.from(u.split(',')[1], 'base64'), f = join(ESSAI ? sortie : root, nom);
  await writeFile(f, b); console.log(`${ESSAI ? 'essais/partage-image/' : ''}${nom} : ${Math.round(b.length / 1024)} Ko`);
}
await nav.close();
