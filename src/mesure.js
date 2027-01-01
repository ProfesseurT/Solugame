// La mesure d'audience (01/01/2027, Teddy : « tu veux mettre quoi ? umami ? ») : Umami Cloud, sans cookie ni donnée
// personnelle. ÉTEINTE tant que UMAMI_ID est vide : rien n'est chargé, rien ne part, `mesurer` ne fait rien, et la politique
// de sécurité de la page (scripts/build.mjs, qui lit ces trois constantes) ne change pas.
// L'allumer : l'identifiant du site donné par Umami (un UUID) dans UMAMI_ID, puis `npm run build` (la politique autorise
// alors, au plus juste, le script et l'adresse d'envoi) et le banc `mesure`.
// Les adresses, lues dans le script d'Umami Cloud le 01/01/2027 (https://cloud.umami.is/script.js : il envoie à
// `https://gateway.umami.is/api/send`, ou à data-host-url ; la page « Tracker configuration » de docs.umami.is décrit les
// attributs). On pose data-host-url nous-mêmes : l'envoi ne va qu'à l'adresse que la politique autorise.
// Le script n'est chargé que sur les adresses publiques du jeu (pas en local), jamais dans un navigateur piloté (les bancs),
// jamais sous ?fin, et seulement après « Jouer » (main.js lancer : `mesure.demarrer`) : rien pendant le chargement.
// Ce qui est compté (chaque appel : un nom, des mots du code, jamais un prénom, un email ni un nom de domaine) :
//   partie {mission, mode}, mission-gagnee {mission}, outil {outil, lieu}, demo-ouverte {source}, demo-envoyee {source},
//   partage, visite-solumatic ; et la page vue (le script la compte en arrivant, avec l'adresse : ?source=partage).
import { SAUVE } from './sauvegarde.js';

export const UMAMI_ID = '';
export const UMAMI_SCRIPT = 'https://cloud.umami.is/script.js';
export const UMAMI_ENVOI = 'https://gateway.umami.is';

const SITES = ['professeurt.github.io', 'tournee-generale-solumatic.pages.dev']; // (les adresses publiques : pas localhost)
// (la page du banc `mesure`, construite à part : un identifiant d'essai, de fausses adresses locales ; null dans le jeu)
const E = TG_MESURE_ESSAI;
const ID = E ? E.id : UMAMI_ID, SCRIPT = E ? E.script : UMAMI_SCRIPT, ENVOI = E ? E.envoi : UMAMI_ENVOI;
const actif = !!ID && !SAUVE.essai && (E ? true : SITES.includes(location.hostname) && !navigator.webdriver);

const file = []; // (ce qui est arrivé avant que le script ne soit là : l'accueil, « Jouer »)
let etat = 0; // 0 : pas demandé, 1 : en route, 2 : prêt, 3 : refusé (un bloqueur, hors ligne)
const envoyer = (nom, d) => { try { window.umami.track(nom, d); } catch (_) { /* le script d'un autre : jamais une panne du jeu */ } };

// un événement : un nom court, quatre mots au plus (des textes courts ; rien d'autre ne passe)
export function mesurer(nom, donnees) {
  if (!actif || etat === 3) return;
  const d = {};
  if (donnees) for (const k of Object.keys(donnees).slice(0, 4)) d[k] = String(donnees[k]).slice(0, 40);
  if (etat === 2) envoyer(nom, d); else if (file.length < 30) file.push([nom, d]);
}

// l'outil d'un lien (tous portent ?source=jeu-tournee-generale : textes.js) et la carte où il est
const outilDe = u => (/soluphyto|doc\.solumatic/.test(u.hostname) ? 'soluphyto' : /viticode/.test(u.hostname) ? 'viticode' : /le-bureau/.test(u.pathname) ? 'bureau' : /vitisoft/.test(u.hostname) ? 'vitisoft' : 'autre');
function clic(e) {
  const a = e.target && e.target.closest ? e.target.closest('a[href*="source=jeu-tournee-generale"]') : null; if (!a) return;
  let u; try { u = new URL(a.href); } catch (_) { return; }
  const ou = a.closest('dialog[id]') || a.closest('section[id]') || a.closest('[id]'); // (la carte : a-propos, fin, borne-solu ; sinon l'écran)
  mesurer('outil', { outil: outilDe(u), lieu: ou ? ou.id : 'page' });
}

export const mesure = {
  get active() { return actif; },
  // après « Jouer » : le script d'Umami, une seule fois ; ce qui attendait part quand il est là
  demarrer() {
    if (!actif || etat) return; etat = 1;
    const s = document.createElement('script');
    s.defer = true; s.src = SCRIPT; s.dataset.websiteId = ID; s.dataset.hostUrl = ENVOI; s.dataset.doNotTrack = 'true';
    s.onload = () => { if (!window.umami) { etat = 3; file.length = 0; return; } etat = 2; for (const [n, d] of file.splice(0)) envoyer(n, d); };
    s.onerror = () => { etat = 3; file.length = 0; };
    document.head.appendChild(s);
  },
};
if (actif) addEventListener('click', clic, true);
