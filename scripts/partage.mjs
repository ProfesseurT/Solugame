// Refabrique ce que montrent les autres quand on leur donne le lien du jeu, depuis le jeu lui-même (index.html construit,
// Chrome sans fenêtre) :
//  - partage.jpg (1200 x 630, moins de 300 Ko) : l'image de l'aperçu du lien (WhatsApp, Facebook, LinkedIn : les balises
//    Open Graph de scripts/build.mjs), faite d'une vraie capture du jeu (la caméra posée, CL.cliche) et du titre dessiné
//    comme à l'accueil (src/partage.js : titre) ;
//  - icone-192.png, icone-512.png, apple-touch-icon.png (180) : l'icône de la page et de l'écran d'accueil (le manifeste),
//    dessinée en code dans le style du titre (index.html, l'identité : les initiales peintes, claires, cernées d'ardoise,
//    l'ombre lie-de-vin, le rond de verre derrière, le paraphe d'or dessous, sur l'ardoise).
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
const polices = await page.evaluate(async () => { await CL.policesPartage(); return document.fonts.check('800 80px "Sansita Swashed"') && document.fonts.check('700 30px "DM Sans"'); });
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
  let g = c.createLinearGradient(0, 0, 760, 0); g.addColorStop(0, 'rgba(23,28,36,.90)'); g.addColorStop(0.55, 'rgba(23,28,36,.55)'); g.addColorStop(1, 'rgba(23,28,36,0)');
  c.fillStyle = g; c.fillRect(0, 0, 760, 630);
  g = c.createLinearGradient(0, 430, 0, 630); g.addColorStop(0, 'rgba(23,28,36,0)'); g.addColorStop(1, 'rgba(23,28,36,.6)');
  c.fillStyle = g; c.fillRect(0, 430, 1200, 200);
  c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  c.font = `700 22px ${UI}`; c.fillStyle = '#fbf5e6'; c.fillText('Solumatic présente', 62, 74);
  CL.titrePartage(c, 56, 84, 158);
  c.font = `500 29px ${UI}`; c.fillStyle = '#fbf5e6';
  c.fillText('Le monde ouvert du vigneron', 60, 478); c.fillText('et de la vigneronne.', 60, 516);
  c.font = `700 21px ${UI}`; const p = 'À jouer dans le navigateur, sur téléphone ou ordinateur', wp = c.measureText(p).width + 44;
  c.fillStyle = '#b9801a'; c.beginPath(); c.roundRect(60, 553, wp, 46, 5); c.fill(); c.fillStyle = '#f2b93b'; c.beginPath(); c.roundRect(60, 548, wp, 46, 5); c.fill();
  c.strokeStyle = 'rgba(27,32,39,.5)'; c.lineWidth = 1; c.strokeRect(64.5, 552.5, wp - 9, 37); c.fillStyle = '#1b2027'; c.fillText(p, 82, 578);
  // les icônes : les initiales du titre, peintes, sur l'ardoise (pleine page : le système arrondit lui-même)
  const icone = S => {
    const k = document.createElement('canvas'); k.width = k.height = S; const d = k.getContext('2d');
    const f = d.createLinearGradient(0, 0, 0, S); f.addColorStop(0, '#232b36'); f.addColorStop(1, '#171c24'); d.fillStyle = f; d.fillRect(0, 0, S, S);
    // (le rond de verre : deux traits lie-de-vin, pas tout à fait fermés)
    d.lineCap = 'round'; d.strokeStyle = '#7d1f3c';
    d.lineWidth = S * 0.045; d.beginPath(); d.arc(S * 0.5, S * 0.47, S * 0.36, -0.9, Math.PI * 2 - 1.5); d.stroke();
    d.globalAlpha = 0.7; d.lineWidth = S * 0.014; d.beginPath(); d.arc(S * 0.51, S * 0.48, S * 0.315, 0.6, Math.PI * 2 - 0.4); d.stroke(); d.globalAlpha = 1;
    const t = S * 0.5; d.font = `800 ${t}px "Sansita Swashed"`; d.textBaseline = 'alphabetic'; d.lineJoin = 'round';
    const w = d.measureText('TG').width, x = (S - w) / 2 - t * 0.02, y = S * 0.5 + t * 0.34;
    d.translate(S / 2, y); d.rotate(-5 * Math.PI / 180); d.translate(-S / 2, -y);
    d.lineWidth = t * 0.075; d.strokeStyle = d.fillStyle = '#7d1f3c'; d.strokeText('TG', x + t * 0.04, y + t * 0.055); d.fillText('TG', x + t * 0.04, y + t * 0.055);
    d.strokeStyle = '#171c24'; d.strokeText('TG', x, y); d.fillStyle = '#fbf5e6'; d.fillText('TG', x, y);
    // (le paraphe d'or)
    d.strokeStyle = '#f2b93b'; d.lineWidth = S * 0.028; d.beginPath(); d.moveTo(S * 0.2, S * 0.83); d.bezierCurveTo(S * 0.4, S * 0.79, S * 0.62, S * 0.8, S * 0.8, S * 0.78); d.stroke();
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
