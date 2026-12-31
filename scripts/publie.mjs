// Met le jeu en ligne sur Cloudflare Pages (28/12/2026) : `npm run publie`, après le build et les bancs. Seulement ce que le
// joueur charge (la page, les icônes, l'image de partage, la musique), jamais les sources ni le journal.
// Le projet a été créé avec `--force` : Pages d'avant sa fusion avec Workers, le seul à accepter un domaine dont le DNS n'est pas chez Cloudflare
// (vitisoft.fr est chez Scaleway).
// La connexion : `npx wrangler login`, une fois par ordinateur (aucun secret dans le dépôt).
//
// (31/12/2026, l'audit du déploiement) Rien ne prouvait que l'adresse officielle servait la dernière version : on envoyait ce
// qui traînait sur le disque, sans regarder, et sans relire le site. Maintenant :
// - avant l'envoi, le script refuse si la page n'est pas celle du commit courant : il refait le build, puis demande à git
//   si quelque chose de ce qui part en ligne a changé depuis le commit (index.html compris : un build oublié se voit là), et
//   si ce commit est bien celui de origin/main (publier vient après pousser) ; `--force` passe outre, en le disant ;
// - après l'envoi, il relit le site et compare la page servie, octet pour octet, à celle du disque (quelques essais, le temps
//   que Cloudflare la répande) ; code 1 si elle diffère ;
// - `npm run enligne` (ou `--enligne`) ne fait que cette relecture, pour les deux adresses, sans rien envoyer ;
// - la page porte sa version (scripts/build.mjs : la balise meta « version », l'empreinte de ce qui est construit), écrite
//   aussi dans les Réglages du téléphone et sur la carte d'erreur ; `git log -S<version> -- index.html` rend son commit ;
// - `--sans-envoi` : les contrôles, puis dist/site prêt, sans rien envoyer ;
// - wrangler est épinglé (WRANGLER) : deux publications se font avec le même outil ; le monter se décide, ici.
// Les en-têtes (EN_TETES : le fichier `_headers` de Cloudflare Pages, écrit dans dist/site) : voir plus bas.
import { cp, mkdir, rm, writeFile, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), site = join(root, 'dist', 'site');
const PROJET = 'tournee-generale-solumatic', WRANGLER = 'wrangler@4.177.0'; // (la version des publications du 28 au 31/12/2026)
const OFFICIELLE = 'https://tournee-generale-solumatic.pages.dev/', PREMIERE = 'https://professeurt.github.io/Solugame/';
const FICHIERS = ['index.html', 'manifest.webmanifest', 'apple-touch-icon.png', 'icone-192.png', 'icone-512.png', 'partage.jpg', 'musique'];
const A = process.argv.slice(2), FORCE = A.includes('--force'), SANS_ENVOI = A.includes('--sans-envoi'), EN_LIGNE = A.includes('--enligne');

/* Les en-têtes de Cloudflare Pages (`_headers` : une ligne d'adresse, puis ses en-têtes en retrait ; « # » : un commentaire ;
   ils remplacent ceux que Cloudflare envoie d'ordinaire ; ils ne s'appliquent pas aux réponses d'une fonction : la musique
   garde ceux de pages/functions/musique, 30 jours de cache). Documentation : developers.cloudflare.com/pages/configuration/headers
   - partout : pas de type deviné (nosniff), l'adresse d'où l'on vient réduite au site chez les autres, et les capteurs dont
     le jeu ne se sert pas fermés à la page et à ses cadres (la caméra, le micro, la position, le paiement, l'USB, le MIDI,
     la capture d'écran) ; le plein écran, la manette, le partage et le presse-papiers restent ;
   - les icônes et l'image de partage : gardées un jour par le navigateur (leurs noms ne changent pas d'une version à
     l'autre : pas de cache long ni « immutable », une icône refaite doit arriver) ; la page, elle, reste revérifiée à chaque
     visite (le réglage de Cloudflare : jamais une version périmée) ;
   - ni X-Frame-Options ni frame-ancestors : la page n'a ni compte ni action qui coûte (le risque d'un cadre piégé est nul,
     build.mjs), et les interdire empêcherait de montrer le jeu dans une page de Solumatic ou de Vitisoft ; GitHub Pages,
     la première adresse, ne saurait de toute façon pas les poser ;
   - la politique de sécurité du contenu reste dans la page (balise meta, build.mjs) : la même sur les deux adresses. */
const EN_TETES = `# Tournée générale : écrit par scripts/publie.mjs, ne pas modifier à la main
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), midi=(), display-capture=()
/icone-192.png
  Cache-Control: public, max-age=86400
/icone-512.png
  Cache-Control: public, max-age=86400
/apple-touch-icon.png
  Cache-Control: public, max-age=86400
/partage.jpg
  Cache-Control: public, max-age=86400
`;

const git = (...a) => { const r = spawnSync('git', a, { cwd: root, encoding: 'utf8' }); return r.status === 0 ? r.stdout.replace(/\s+$/, '') : null; };
const sha = t => createHash('sha256').update(t).digest('hex');
const versionDe = html => (/<meta name="version" content="([0-9a-f]{7})">/.exec(html) || [])[1] || null;
const dire = t => console.log(t);

// la page servie à une adresse : { version, empreinte } ou { erreur } ; l'adresse change à chaque essai (aucun cache en route)
async function servie(adresse) {
  try {
    const r = await fetch(`${adresse}?relu=${Date.now()}`, { cache: 'no-store', redirect: 'follow' });
    if (!r.ok) return { erreur: `réponse ${r.status}` };
    const t = Buffer.from(await r.arrayBuffer());
    return { version: versionDe(t.toString('utf8')), empreinte: sha(t), entetes: r.headers };
  } catch (e) { return { erreur: e.message }; }
}
// relit une adresse jusqu'à y trouver la page du disque (essais : combien de fois, à 5 s d'écart) ; rend vrai si c'est elle
async function relire(nom, adresse, local, essais) {
  let s = null;
  for (let i = 0; i < essais; i++) {
    if (i) await new Promise(r => setTimeout(r, 5000));
    s = await servie(adresse);
    if (s.empreinte === local.empreinte) { dire(`OK    ${nom} sert la version ${local.version} (${adresse}), la même page qu'ici, octet pour octet`); return s; }
  }
  dire(`ÉCART ${nom} (${adresse}) : ${s.erreur ? 'illisible, ' + s.erreur : `version ${s.version || 'sans marque (une page d\'avant le 31/12/2026)'}`} ; ici, version ${local.version}`);
  return null;
}
async function pageLocale() { const t = await readFile(join(root, 'index.html')); return { version: versionDe(t.toString('utf8')), empreinte: sha(t) }; }

if (EN_LIGNE) {
  const local = await pageLocale();
  dire(`Ici : version ${local.version}${git('log', '-1', '--format=%h', `-S<meta name="version" content="${local.version}">`, '--', 'index.html') ? `, commit ${git('log', '-1', '--format=%h %s', `-S<meta name="version" content="${local.version}">`, '--', 'index.html')}` : ' (pas encore dans un commit)'}`);
  const a = await relire('L\'adresse officielle', OFFICIELLE, local, 1);
  await relire('La première adresse (GitHub Pages, une minute après un push)', PREMIERE, local, 1);
  process.exit(a ? 0 : 1);
}

// Avant d'envoyer : ce qui part en ligne est-il le commit courant, et ce commit est-il poussé ?
{
  const refus = [];
  if (git('rev-parse', '--git-dir') === null) refus.push('ce dossier n\'est pas un dépôt git');
  else {
    const b = spawnSync(process.execPath, [join(root, 'scripts', 'build.mjs')], { cwd: root, encoding: 'utf8' });
    if (b.status !== 0) refus.push('le build échoue :\n' + (b.stderr || b.stdout));
    const sale = git('status', '--porcelain', '--', 'src', 'scripts/pages', 'scripts/build.mjs', 'scripts/allege-three.mjs', 'scripts/publie.mjs', ...FICHIERS) || '';
    if (sale) refus.push('le dépôt n\'est pas propre (après le build : un index.html modifié n\'était pas celui de src/) :\n' + sale.split('\n').map(l => '    ' + l).join('\n'));
    const ici = git('rev-parse', 'HEAD'), pousse = git('rev-parse', '--verify', '--quiet', 'origin/main');
    if (ici !== pousse) refus.push(`le commit courant (${(ici || '?').slice(0, 7)}) n'est pas celui de origin/main (${(pousse || 'inconnu').slice(0, 7)}) : pousser d'abord (ou \`git fetch\` si un autre a poussé)`);
  }
  if (refus.length && !FORCE) {
    console.error('Publication refusée :\n- ' + refus.join('\n- ') + '\n\nPour publier quand même ce qui est sur le disque : npm run publie -- --force');
    process.exit(1);
  }
  if (refus.length) dire('Publication forcée (--force) malgré :\n- ' + refus.join('\n- ') + '\n');
}

const local = await pageLocale();
if (!local.version) { console.error('index.html ne porte pas de version (balise meta « version ») : npm run build.'); process.exit(1); }
await rm(site, { recursive: true, force: true }); await mkdir(site, { recursive: true });
for (const f of FICHIERS) await cp(join(root, f), join(site, f), { recursive: true, filter: s => !s.endsWith('.DS_Store') });
// la page est revérifiée à chaque visite (le réglage de Cloudflare : jamais une version périmée) ; la musique passe par
// pages/functions/musique (la lecture par morceaux, sans quoi l'iPhone ne la joue pas) ; une adresse inconnue : une vraie 404
await writeFile(join(site, '404.html'), '<!doctype html><html lang="fr"><meta charset="utf-8"><title>Page introuvable</title><p>Page introuvable. <a href="/">Aller au jeu</a></p></html>\n');
await writeFile(join(site, '_headers'), EN_TETES);
const commit = git('rev-parse', 'HEAD');
if (SANS_ENVOI) { dire(`dist/site prêt (version ${local.version}, commit ${(commit || '?').slice(0, 7)}), rien n'est envoyé`); process.exit(0); }
// (le message du commit n'est pas transmis tel quel : une note courte, sans accent, que le tableau de bord de Cloudflare affiche)
const r = spawnSync('npx', ['--yes', WRANGLER, 'pages', 'deploy', site, '--project-name', PROJET, '--branch', 'main', ...(commit ? ['--commit-hash', commit] : []), '--commit-message', `version ${local.version}`, `--commit-dirty=${FORCE}`],
  { cwd: join(root, 'scripts', 'pages'), stdio: 'inherit', env: { ...process.env, WRANGLER_HIDE_BANNER: 'true' } });
if (r.status !== 0) process.exit(r.status ?? 1);
// Après l'envoi : le site sert-il bien cette page ? (une douzaine d'essais, une minute)
const s = await relire('L\'adresse officielle', OFFICIELLE, local, 12);
if (s && !s.entetes.get('permissions-policy')) dire('ATTENTION : les en-têtes de _headers ne sont pas servis (Permissions-Policy absent).');
process.exit(s ? 0 : 1);
