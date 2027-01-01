// Construit, depuis src/ (la source lisible) :
//  - index.html    : page complète minifiée, prête pour GitHub Pages ou tout hébergeur statique ;
//  - dist/jeu.html : fragment minifié, publié en Artifact claude.ai pour les essais.
// Le moteur 3D (three.js) est inclus dans le fichier : aucune dépendance au chargement. Il est allégé de ce que
// le jeu n'utilise jamais (shaders, code mort), sans rien changer à l'image : voir scripts/allege-three.mjs.
// Refuse tout tiret cadratin ou demi-cadratin (charte du client), et le nom Pennylane (Teddy, 17/12/2026 : on dit « l'envoi
// de la facture électronique », on ne nomme pas la plateforme).
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { build, transform } from 'esbuild';
import allegeThree from './allege-three.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = join(root, 'src');

for (const f of await readdir(srcDir)) {
  const txt = await readFile(join(srcDir, f), 'utf8');
  if (/[–—]/.test(txt)) {
    // on attend que le message soit écrit : vers un tube (npm run verifie), l'écriture est différée sur macOS
    await new Promise(ok => process.stderr.write(`Tiret cadratin ou demi-cadratin trouvé dans src/${f} : interdit par la charte.\n`, ok));
    process.exit(1);
  }
  if (/pennylane/i.test(txt)) {
    await new Promise(ok => process.stderr.write(`Le nom Pennylane trouvé dans src/${f} : dire « l'envoi de la facture électronique ».\n`, ok));
    process.exit(1);
  }
}

const src = await readFile(join(srcDir, 'index.html'), 'utf8');
const a = src.indexOf('<style>'), b = src.indexOf('</style>');
const head = src.slice(0, a).replace(/>\s*\n\s*</g, '><').trim();
const css = (await transform(src.slice(a + 7, b), { loader: 'css', minify: true, charset: 'utf8' })).code.trim();
const body = src.slice(b + 8).replace(/<!--[\s\S]*?-->/g, '').replace(/>\s*\n\s*</g, '><').trim();

// NOMS=1 : les noms des fonctions gardés (pour lire un profil du processeur : scripts/essai-perf.mjs, PROFIL=1), la page
// écrite dans dist/noms.html (index.html et dist/jeu.html ne changent pas)
const NOMS = !!process.env.NOMS;
// La mesure d'audience (src/mesure.js) : ses trois constantes, lues ici pour la politique de sécurité (plus bas). Éteinte
// (UMAMI_ID vide) : la politique ne change pas. MESURE_ESSAI='identifiant,adresse du script,origine de l'envoi' : la page du
// banc `mesure` (dist/mesure.html, rien d'autre n'est écrit), allumée sur de fausses adresses locales.
const mesureJs = await readFile(join(srcDir, 'mesure.js'), 'utf8');
const cste = nom => { const m = new RegExp(`^export const ${nom} = '([^']*)';$`, 'm').exec(mesureJs); if (!m) { process.stderr.write(`src/mesure.js : la constante ${nom} n'est plus lisible.\n`); process.exit(1); } return m[1]; };
const MESURE_ESSAI = process.env.MESURE_ESSAI ? (([id, script, envoi]) => ({ id, script, envoi }))(process.env.MESURE_ESSAI.split(',')) : null;
const UMAMI = MESURE_ESSAI || { id: cste('UMAMI_ID'), script: cste('UMAMI_SCRIPT'), envoi: cste('UMAMI_ENVOI') };
const res = await build({
  entryPoints: [join(srcDir, 'main.js')], bundle: true, minify: !NOMS, format: 'iife', target: 'es2020',
  charset: 'utf8', legalComments: 'none', write: false, logLevel: 'warning',
  define: { TG_MESURE_ESSAI: JSON.stringify(MESURE_ESSAI) },
  plugins: [allegeThree({ srcDir })],
});
const js0 = res.outputFiles[0].text.trim().replace(/<\/script/gi, '<\\/script');
// La version de la page (31/12/2026) : l'empreinte de ce qui est construit (les sept premiers chiffres du sha256 de la tête, du
// CSS, du corps et du script), écrite à la place du mot de textes.js (EMPREINTE : les Réglages du téléphone, la carte
// d'erreur) et dans une balise meta « version », qu'on lit en ligne (scripts/publie.mjs --enligne). Pas le numéro du commit :
// index.html est dans le commit qu'il nommerait, et un build refait sans rien changer doit rendre la même page (le contrôle
// git de verifie.mjs) ; l'empreinte, elle, ne dépend que du contenu, et `git log -S<empreinte> -- index.html` rend le commit.
const MOT = 'empreinte-de-la-page';
if (!js0.includes(MOT)) { await new Promise(ok => process.stderr.write('Le mot de la version (textes.js : EMPREINTE) a disparu du script.\n', ok)); process.exit(1); }
const EMPREINTE = createHash('sha256').update([head, css, body, js0].join('\n'), 'utf8').digest('hex').slice(0, 7);
const js = js0.replaceAll(MOT, EMPREINTE);
// L'accueil s'affiche d'abord : le jeu (construction du monde, des personnages...) ne démarre qu'après la première image
// de la page. Sinon l'écran reste vide pendant toute la construction (une demi-seconde à une seconde sur téléphone).
// Filet : départ au plus tard après 300 ms (cadre caché, où requestAnimationFrame ne tourne pas).
const depart = `(()=>{let p=0;const f=()=>{if(p)return;p=1;${js}};requestAnimationFrame(()=>setTimeout(f));setTimeout(f,300)})();`;

/* L'aperçu du lien et l'installation sur l'écran d'accueil (la page seulement, pas le fragment) :
   - Open Graph et Twitter : ce que montrent WhatsApp, Facebook, LinkedIn quand on y colle le lien (le titre, la
     description, l'image en adresse absolue : partage.jpg, 1200 x 630, refabriquée par scripts/partage.mjs) ;
   - le manifeste (manifest.webmanifest) et les icônes (icone-192.png, icone-512.png, apple-touch-icon.png : scripts/partage.mjs),
     les balises Apple : ajouté à l'écran d'accueil, le jeu s'ouvre en plein écran (le seul plein écran sur iPhone).
   Pas de service worker : une version périmée resterait dans les téléphones.
   Règle de vérité : ces textes ne parlent que du jeu, aucune promesse sur nos logiciels. L'adresse est celle de
   textes.js (URL_JEU) : le banc `partage` vérifie qu'elles disent pareil. */
const URL_JEU = 'https://tournee-generale-solumatic.pages.dev/';
const OG = {
  titre: 'Tournée générale : le monde ouvert du vigneron et de la vigneronne',
  // (31/12/2026 : ce qu'on y fait, dit au vigneron ; toujours rien sur nos logiciels, le banc partage le refuse)
  texte: 'Livrer en tracteur, traiter en enjambeur, tenir la caisse des portes ouvertes : six journées de vigneron dans un village de Loire. Un jeu original de l\'équipe Solumatic, à jouer tout de suite dans le navigateur, sur téléphone ou sur ordinateur.',
  alt: 'Tournée générale : la maquette d\'un village viticole de Loire, son bourg peint, ses caves, un tracteur',
};
const MANIFESTE = 'if(location.protocol!="file:")document.head.insertAdjacentHTML("beforeend",\'<link rel="manifest" href="manifest.webmanifest">\')';
const att = t => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const partageTete = [
  `<link rel="canonical" href="${URL_JEU}">`,
  '<link rel="icon" type="image/png" sizes="192x192" href="icone-192.png">',
  '<link rel="apple-touch-icon" sizes="180x180" href="apple-touch-icon.png">',
  // (le manifeste, posé par un script : ouvert en fichier, file://, le navigateur le refuse et l'écrit en erreur dans la
  // console, ce que les bancs d'essai comptent ; les robots des aperçus n'en ont pas besoin)
  `<script>${MANIFESTE}</script>`,
  '<meta name="mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
  '<meta name="apple-mobile-web-app-title" content="Tournée générale">',
  '<meta property="og:type" content="website">',
  '<meta property="og:site_name" content="Tournée générale">',
  '<meta property="og:locale" content="fr_FR">',
  `<meta property="og:url" content="${URL_JEU}">`,
  `<meta property="og:title" content="${att(OG.titre)}">`,
  `<meta property="og:description" content="${att(OG.texte)}">`,
  `<meta property="og:image" content="${URL_JEU}partage.jpg">`,
  '<meta property="og:image:type" content="image/jpeg">',
  '<meta property="og:image:width" content="1200">',
  '<meta property="og:image:height" content="630">',
  `<meta property="og:image:alt" content="${att(OG.alt)}">`,
  '<meta name="twitter:card" content="summary_large_image">',
  `<meta name="twitter:title" content="${att(OG.titre)}">`,
  `<meta name="twitter:description" content="${att(OG.texte)}">`,
  `<meta name="twitter:image" content="${URL_JEU}partage.jpg">`,
  `<meta name="twitter:image:alt" content="${att(OG.alt)}">`,
].join('');

/* La politique de sécurité du contenu (audit du 24/12/2026 ; la page seulement : l'Artifact a la sienne). La page est un
   fichier statique sans serveur : la balise meta est le seul endroit où la poser. Elle n'autorise que ce dont le jeu se sert :
   - les scripts : les deux de la page, chacun par son empreinte (sha256). Aucun autre script ne s'exécute, ni une balise
     ajoutée, ni un attribut onclick ou onerror : un texte qui passerait un jour sans échappement dans un écran écrit en HTML
     (le téléphone, le portable) resterait du texte, il ne ferait rien tourner. Ni eval ni new Function ;
   - les styles : la feuille de la page et les attributs style que les écrans écrivent (unsafe-inline), Google Fonts ;
   - les polices : Google Fonts ; les images : la page, data: (les icônes du CSS, l'icône de Vitisoft), blob: (la carte à
     partager) ; la musique : la page, le site public (le jeu ouvert ailleurs) ; plus de serveur local depuis le 31/12/2026 :
     `npm run serve` passe par 'self', les bancs qui servent la musique eux-mêmes lèvent la politique (essai.mjs, SANS_CSP) ;
   - un seul cadre : Tally (l'inscription) ; aucun envoi de formulaire, aucune balise base, aucun greffon ;
   - aucune requête du script (le jeu n'en fait pas : connect-src 'none' ; un script injecté n'aurait nulle part où envoyer).
     (01/01/2027) La mesure d'audience allumée (src/mesure.js, UMAMI_ID rempli) : l'origine du script d'Umami s'ajoute à
     script-src, son adresse d'envoi remplace 'none' dans connect-src ; éteinte, rien ne change ;
   frame-ancestors ne se pose pas dans une balise meta (il faudrait un en-tête, que GitHub Pages ne permet pas) : la page peut
   être mise dans le cadre d'un autre site ; elle n'a ni compte ni action qui coûte, le risque est nul.
   Changer ce que la page charge (une autre origine, un script de plus) : l'ajouter ici ; le banc `securite` compte les
   refus de la politique pendant une partie. */
const sha = t => `'sha256-${createHash('sha256').update(t, 'utf8').digest('base64')}'`;
const CSP = [
  'default-src \'none\'',
  `script-src ${sha(MANIFESTE)} ${sha(depart)}` + (UMAMI.id ? ' ' + new URL(UMAMI.script).origin : ''), // (la mesure allumée : le script d'Umami, de son origine seule)
  'style-src \'unsafe-inline\' https://fonts.googleapis.com',
  'font-src https://fonts.gstatic.com',
  'img-src \'self\' data: blob:',
  'media-src \'self\' blob: https://tournee-generale-solumatic.pages.dev',
  'frame-src https://tally.so',
  UMAMI.id ? `connect-src ${new URL(UMAMI.envoi).origin}` : 'connect-src \'none\'', // (la mesure allumée : l'adresse d'envoi d'Umami, elle seule)
  'manifest-src \'self\'',
  'base-uri \'none\'', 'form-action \'none\'', 'object-src \'none\'',
].join('; ');

const fragment = `${head}<style>${css}</style>${body}<script>${depart}</script>\n`;
const page = '<!doctype html><html lang="fr"><head><meta charset="utf-8">'
  + `<meta http-equiv="Content-Security-Policy" content="${CSP}">`
  + '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">'
  + `<meta name="version" content="${EMPREINTE}">`
  + partageTete
  + `${head}<style>${css}</style></head><body>${body}<script>${depart}</script></body></html>\n`;

await mkdir(join(root, 'dist'), { recursive: true });
if (MESURE_ESSAI) { await writeFile(join(root, 'dist', 'mesure.html'), page); console.log('dist/mesure.html (la mesure allumée, pour le banc)'); process.exit(0); }
if (NOMS) { await writeFile(join(root, 'dist', 'noms.html'), page); console.log('dist/noms.html (noms gardés)'); process.exit(0); }
await writeFile(join(root, 'dist', 'jeu.html'), fragment);
await writeFile(join(root, 'index.html'), page);

const ko = n => (n / 1024).toFixed(0) + ' Ko';
console.log(`index.html ${ko(Buffer.byteLength(page))} (compressé ${ko(gzipSync(page, { level: 9 }).length)}), version ${EMPREINTE}`);
