// Refabrique ce que montrent les autres quand on leur donne le lien du jeu, depuis le jeu lui-même (index.html construit,
// Chrome sans fenêtre) :
//  - partage.jpg (1200 x 630, moins de 300 Ko) : l'image de l'aperçu du lien (WhatsApp, Facebook, LinkedIn : les balises
//    Open Graph de scripts/build.mjs) : la maquette de l'accueil (maquette.js), la première part gagnée, sur sa table ;
//  - icone-192.png, icone-512.png, apple-touch-icon.png (180) : l'icône de la page et de l'écran d'accueil (le manifeste),
//    le pays vu de dessus, une part tirée et peinte (src/lettres.js : peindreIcone).
// Usage : npm run build, puis node scripts/partage.mjs [essai]. Avec « essai », rien n'est écrit à la racine : tout va dans
// essais/partage-image/, pour regarder avant de remplacer.
// Les polices viennent de Google Fonts : sans réseau, le script s'arrête (le titre ne serait pas le bon).
// À relancer quand la maquette ou l'identité change ; les fichiers sont versionnés.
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
const polices = await page.evaluate(async () => { await CL.policesPartage(); return document.fonts.check('800 80px "Atkinson Hyperlegible Next"'); });
if (!polices) { console.error('Les polices du jeu ne sont pas chargées (réseau ?) : rien n\'est écrit.'); await nav.close(); process.exit(1); }
const prises = await page.evaluate(() => {
  // la maquette cadrée pour l'image : la table s'arrête à 512 px
  document.querySelector('.acc-bas').style.cssText = 'height:118px;overflow:hidden;padding:0';
  const M = CL.maquette, E = CL.etatMaquette; E.ouverte = [true, true, false, false, false, false]; E.gagnee = [true, false, false, false, false, false]; E.choisie = 0;
  M.vue('accueil'); M.blanches = true; // (le nom entier en plâtre : trois lettres roses se liraient mal hors du jeu)
  M.image(performance.now());
  const maquette = document.createElement('canvas'); maquette.width = 2400; maquette.height = 1260; maquette.getContext('2d').drawImage(M.rendu.domElement, 0, 0, 2400, 1260);
  // la composition : la maquette du pays telle que l'accueil la montre, le nom planté devant ; une ligne et où l'on joue
  const cv = document.createElement('canvas'); cv.width = 1200; cv.height = 630;
  const c = cv.getContext('2d'), UI = '"Atkinson Hyperlegible Next",system-ui,sans-serif';
  c.fillStyle = '#0B7A9B'; c.fillRect(0, 0, 1200, 630); c.drawImage(maquette, 0, 0, 1200, 630);
  c.fillStyle = '#075F7B'; c.fillRect(0, 512, 1200, 118);
  c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = '#F1F4F2'; c.font = `800 33px ${UI}`; c.letterSpacing = '-0.5px';
  c.fillText('Le monde ouvert du vigneron et de la vigneronne', 48, 562); c.letterSpacing = '0px';
  c.font = `400 25px ${UI}`; c.fillText('Un jeu de l\'équipe Solumatic, dans le navigateur', 48, 599);
  c.font = `800 34px ${UI}`; const p = 'Jouer', wp = 190; c.textAlign = 'center';
  c.fillStyle = '#C95F66'; c.beginPath(); c.roundRect(962, 540, wp, 66, 8); c.fill(); c.fillStyle = '#FF9A94'; c.beginPath(); c.roundRect(962, 531, wp, 66, 8); c.fill();
  c.fillStyle = '#12303C'; c.fillText(p, 962 + wp / 2, 575);
  // les icônes : le pays vu de dessus, une part peinte (lettres.js ; pleine page : le système arrondit lui-même)
  const icone = S => { const k = document.createElement('canvas'); k.width = k.height = S; CL.peindreIcone(k.getContext('2d'), S); return k.toDataURL('image/png'); };
  // le JPEG sous 300 Ko : la qualité baisse tant qu'il le faut
  let q = 0.88, jpg = cv.toDataURL('image/jpeg', q);
  while (jpg.length * 0.75 > 290000 && q > 0.5) { q -= 0.04; jpg = cv.toDataURL('image/jpeg', q); }
  const S = { 'partage.jpg': jpg, 'icone-192.png': icone(192), 'icone-512.png': icone(512), 'apple-touch-icon.png': icone(180) };
  return S;
});
for (const [nom, u] of Object.entries(prises)) {
  const b = Buffer.from(u.split(',')[1], 'base64'), f = join(ESSAI ? sortie : root, nom);
  await writeFile(f, b); console.log(`${ESSAI ? 'essais/partage-image/' : ''}${nom} : ${Math.round(b.length / 1024)} Ko`);
}
await nav.close();
