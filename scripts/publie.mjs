// Met le jeu en ligne sur Cloudflare Pages (28/12/2026) : `npm run publie`, après le build et les bancs. Seulement ce que le
// joueur charge (la page, les icônes, l'image de partage, la musique), jamais les sources ni le journal.
// Le projet a été créé avec `--force` : Pages d'avant sa fusion avec Workers, le seul à accepter un domaine dont le DNS n'est pas chez Cloudflare
// (vitisoft.fr est chez Scaleway).
// La connexion : `npx wrangler login`, une fois par ordinateur (aucun secret dans le dépôt).
import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), site = join(root, 'dist', 'site');
const PROJET = 'tournee-generale-solumatic';
await rm(site, { recursive: true, force: true }); await mkdir(site, { recursive: true });
for (const f of ['index.html', 'manifest.webmanifest', 'apple-touch-icon.png', 'icone-192.png', 'icone-512.png', 'partage.jpg', 'musique']) await cp(join(root, f), join(site, f), { recursive: true, filter: s => !s.endsWith('.DS_Store') });
// la page est revérifiée à chaque visite (le réglage de Cloudflare : jamais une version périmée) ; la musique passe par
// pages/functions/musique (la lecture par morceaux, sans quoi l'iPhone ne la joue pas) ; une adresse inconnue : une vraie 404
await writeFile(join(site, '404.html'), '<!doctype html><html lang="fr"><meta charset="utf-8"><title>Page introuvable</title><p>Page introuvable. <a href="/">Aller au jeu</a></p></html>\n');
if (process.argv.includes('--sans-envoi')) { console.log('dist/site prêt'); process.exit(0); }
const r = spawnSync('npx', ['--yes', 'wrangler', 'pages', 'deploy', site, '--project-name', PROJET, '--branch', 'main', '--commit-dirty=true'], { cwd: join(root, 'scripts', 'pages'), stdio: 'inherit', env: { ...process.env, WRANGLER_HIDE_BANNER: 'true' } });
process.exit(r.status ?? 1);
