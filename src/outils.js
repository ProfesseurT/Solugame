// Petits outils partagés : angles, tirage au sort reproductible, bruit, bornes et transitions, couleurs, montants, page ;
// le temps du jeu : la date d'un jour de jeu (dateJeu), les heures d'ouverture des professionnels (HORAIRES, ouvert), les
// appels du bureau (appelPossible).
import * as THREE from 'three';

export const angle = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
export const versAngle = (a, b, pas) => { const d = angle(b - a); return Math.abs(d) <= pas ? b : a + Math.sign(d) * pas; };
// Tirage au sort reproductible (mulberry32) : même graine, mêmes tirages, donc même monde et mêmes tenues à chaque partie.
export function hasard(s) {
  return () => {
    s |= 0; s = s + 0x6D2B79F5 | 0;
    let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
export const borne = (x, a, b) => (x < a ? a : x > b ? b : x);
// Hachage d'un point de la grille (entre 0 et 1) ; bruit de valeur lissé, entre 0 et 1, d'une maille de 1 : le relief
// des collines (monde.js), les bosses sous les roues (vehicules.js). Toujours le même pour un même point.
export const hache = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
export function bruit(x, z) {
  const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j;
  const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = hache(i, j) + (hache(i + 1, j) - hache(i, j)) * u;
  const b = hache(i, j + 1) + (hache(i + 1, j + 1) - hache(i, j + 1)) * u;
  return a + (b - a) * v;
}
export const mix = (a, b, t) => a + (b - a) * t;
// transition douce de 0 à 1 quand t va de 0 à 1 (bornée) ; entre(a, b, x) : la même, quand x va de a à b
export const lisse = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
export const entre = (a, b, x) => lisse((x - a) / (b - a));
// lissage exponentiel indépendant de la cadence : part du chemin faite en dt secondes, à la raideur k
export const amortir = (dt, k) => 1 - Math.exp(-dt * k);
// couleur assombrie (k < 1) ou éclaircie (k > 1)
export const assombrir = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
// un montant en euros, à la française : 1 234,50 €
export const eur = n => n.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
// la page : un élément par son id ; un texte sûr dans du HTML
export const $ = id => document.getElementById(id);
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// la première lettre en capitale (« mercredi 9 décembre » en tête de phrase)
export const majuscule = s => s.charAt(0).toUpperCase() + s.slice(1);

/* La typographie française, à l'affichage (lissage du 09/12/2026). Le jeu écrit ses textes avec des espaces ordinaires
   (« Prévente : 4,99 € ») ; à l'écran, une espace ordinaire se coupe en fin de ligne : au téléphone, le « : » partait seul
   en tête de la ligne suivante (« une nuit de sommeil / : un traitement à noter »), le nombre restait loin de ce qu'il
   compte (« 1 règlement en retard et 1 / prospect »), le numéro de facture se coupait à son tiret (« F- / 2026-0098 »).
   typo : l'espace avant « : ; ! ? » et « » », après « « », entre un nombre et ce qu'il compte (« 6 cartons »,
   « 8 décembre », « 273,60 € », « 7 h 30 ») devient insécable (U+00A0) ; dans les milliers (« 3 500 »), une fine
   insécable (U+202F, celle de toLocaleString('fr-FR')) ; un tiret suivi d'un chiffre (« F-2026-0098 », « 2025-2026 ») ne
   se coupe plus (un gluon invisible, U+2060). Chaque règle ne touche qu'une espace ordinaire ou un tiret nu : repassée
   sur son propre résultat, elle ne change rien.
   typographie(racine) : le texte déjà là, puis tout ce qui s'écrit ensuite dans la page (un observateur des mutations :
   les nœuds de texte seulement, jamais les styles ni les scripts) ; les bancs d'essai relisent le texte avec des
   espaces ordinaires (scripts/essai.mjs). */
const TYPO = [
  [/ ([:;!?»])/g, '\u00a0$1'], [/« /g, '«\u00a0'],
  [/(\d) (\d{3})(?!\d)/g, '$1\u202f$2'], [/(\d) h (?=\d)/g, '$1\u00a0h\u00a0'], [/(\d) (?=[\p{L}€%])/gu, '$1\u00a0'],
  [/([A-Z0-9])-(?=\d)/g, '$1-\u2060'],
];
export const typo = s => { for (const [re, r] of TYPO) s = s.replace(re, r); return s; };
export function typographie(racine) {
  const corriger = n => { const p = n.parentNode; if (!p || p.nodeName === 'STYLE' || p.nodeName === 'SCRIPT' || p.nodeName === 'TEXTAREA') return; const t = typo(n.data); if (t !== n.data) n.data = t; };
  const parcourir = el => {
    if (el.nodeType === 3) { corriger(el); return; }
    if (el.nodeType !== 1 || el.nodeName === 'STYLE' || el.nodeName === 'SCRIPT') return;
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) corriger(n);
  };
  parcourir(racine);
  new MutationObserver(l => { for (const m of l) { if (m.type === 'characterData') corriger(m.target); else for (const n of m.addedNodes) parcourir(n); } })
    .observe(racine, { subtree: true, childList: true, characterData: true });
}

/* ---------------------------------------------------------------- le temps du jeu
   jeu.minutes (main.js) compte les minutes depuis le jour 0 à minuit ; une minute de jeu passe toutes les 2 s. Le jour 0
   est le mardi 8 décembre 2026, le soir de la tournée de Noël (choisi avant le 10 : la DRM de novembre se valide dans CIEL
   avant le 10 décembre) ; chaque nuit dormie fait passer au jour suivant, et les dates affichées suivent (dateJeu).
   Les professionnels ne travaillent pas la nuit (Teddy, 26/11/2026 : « les pros qui attendent dehors comme des bouffons
   la nuit, ça n'existe pas ») : leurs heures d'ouverture sont ici, une seule source pour tout le jeu (ouvert). On se
   réveille à 7 h (main.js : dormir) : personne n'ouvre plus tard. Le bureau appelle les clients de 8 h à 20 h
   (appelPossible). */
export const jourDe = minutes => Math.floor(minutes / 1440);
export const heureDe = minutes => ((minutes % 1440) + 1440) % 1440; // les minutes depuis minuit
const JOUR0 = Date.UTC(2026, 11, 8);
const SEMAINE = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const deux = n => String(n).padStart(2, '0');
// La date du jour de jeu j (0 : le mardi 8 décembre 2026), selon la forme : 'longue' (« mercredi 9 décembre »), 'courte'
// (« 9 décembre »), 'semaine' (« mercredi »), 'chiffres' (« 09/12/2026 », les factures de Vitisoft), 'tuile' ({ jour,
// n, mois } : la tuile de la date du tableau de bord de Vitisoft). Soluphyto n'affiche jamais l'année (CLAUDE.md) :
// il prend la forme courte.
export function dateJeu(j, forme = 'longue') {
  const d = new Date(JOUR0 + j * 864e5), s = SEMAINE[d.getUTCDay()], n = d.getUTCDate(), m = MOIS[d.getUTCMonth()];
  if (forme === 'courte') return `${n} ${m}`;
  if (forme === 'semaine') return s;
  if (forme === 'chiffres') return `${deux(n)}/${deux(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
  if (forme === 'tuile') return { jour: s, n: deux(n), mois: m };
  return `${s} ${n} ${m}`;
}
// Les heures d'ouverture, en minutes depuis minuit [ouverture, fermeture[, par métier :
// - commerce : l'épicerie, la cave, le bar du bourg (les clients de la tournée) ;
// - restaurant : La Treille, l'Auberge du Moulin ; à 19 h 30, le service du soir commence : ni livraison, ni dégustation ;
// - labo : le laboratoire d'œnologie (Hélène), qui ferme plus tôt, à 18 h 30 ;
// - imprimerie : l'imprimerie Saint-Vincent (Julien, sa ligne d'habillage) ;
// - domaine : Marc, le salarié du domaine.
// Fermé, un professionnel rentre chez lui une fois l'affaire en cours finie (clients.js) ; ce qui a besoin de lui attend
// le matin (mission.js, mission3.js).
// Le calendrier (audit de cohérence, 28/11/2026 : « ni dimanche, ni jour férié, ni vacances ») : le jour 0 est le mardi
// 8 décembre 2026 ; jours fériés : Noël (vendredi 25 décembre, jour 17) et le jour de l'An (vendredi 1er janvier 2027,
// jour 24) ; vacances scolaires de Noël, toutes zones : du samedi 19 décembre 2026 au lundi 4 janvier 2027, reprise des
// cours ce lundi-là (service-public.gouv.fr, calendrier scolaire 2026-2027). Qui suit quoi : l'école (sorteEcole), les
// vélos d'enfants, Solumatic (pas les jours fériés), la tonnellerie (du lundi au vendredi), le parvis du domaine (du lundi
// au samedi), hors jours fériés.
export const jourSemaine = j => (((j + 2) % 7) + 7) % 7; // 0 : dimanche, 1 : lundi... 6 : samedi
export const ferie = j => j === 17 || j === 24;
export const vacances = j => j >= 11 && j <= 26;
// l'école ce jour-là : 'ecole' (lundi, mardi, jeudi, vendredi), 'loisirs' (le mercredi, et en semaine pendant les vacances :
// le centre de loisirs), 'ferme' (le samedi, le dimanche, un jour férié)
export const sorteEcole = minutes => {
  const j = jourDe(minutes), s = jourSemaine(j);
  if (s === 0 || s === 6 || ferie(j)) return 'ferme';
  return vacances(j) || s === 3 ? 'loisirs' : 'ecole';
};
export const HORAIRES = {
  commerce: [7 * 60, 19 * 60 + 30],
  restaurant: [7 * 60, 19 * 60 + 30],
  // les restaurateurs du coin (restaurateurs.js), devant leur porte : à partir de 9 h, avant c'est la mise en place
  tenancier: [9 * 60, 19 * 60 + 30],
  labo: [7 * 60, 18 * 60 + 30],
  imprimerie: [7 * 60, 19 * 60 + 30],
  domaine: [7 * 60, 19 * 60 + 30],
  // les bureaux de Solumatic (solumatic.js : les horaires de chacun) : de l'arrivée de Romane, la première, au départ du
  // dernier ; fermés le samedi et le dimanche
  solumatic: [7 * 60 + 40, 18 * 60 + 45],
  cavesFete: [19 * 60, 23 * 60 + 30], // (souterrain-vie.js : la fête, le vendredi et le samedi ; le petit train, lui, roule à toute heure)
  // le quartier des Varennes (quartier.js : ouvertQ, qui y ajoute le dimanche matin et les jours fériés) : le supermarché Le
  // Grand Panier, le tabac-presse
  manege: [10 * 60, 23 * 60], // (manege.js : le manège de la place, tous les jours ; la nuit, il reste éclairé, plus doux)
  supermarche: [8 * 60 + 30, 20 * 60],
  tabac: [7 * 60, 19 * 60 + 30],
  // l'église Saint-Vincent (eglise.js), ouverte tous les jours : la sacristine ouvre et ferme
  eglise: [8 * 60 + 30, 18 * 60 + 30],
  // la mairie du bourg (l'adjointe aux fêtes, une prospect cachée : restaurateurs.js ; ses jours : JOURS, plus bas) ; Gilles,
  // l'agent municipal de la mission 4, garde ses heures à lui (mission4.js : METIER)
  mairie: [9 * 60, 17 * 60],
  // la tonnellerie du Coteau (tonnellerie.js : ses ouvriers ; son patron, un prospect caché) ; du lundi au vendredi : JOURS
  tonnellerie: [7 * 60 + 30, 18 * 60 + 30],
  // la cave coopérative des Coteaux de la Garenne (cooperative.js : ses cavistes, son mécanicien, la CUMA, son caveau de
  // vente) ; du lundi au vendredi, fermée les jours fériés : JOURS
  cooperative: [8 * 60, 17 * 60 + 30],
  // les services de la commune (services.js, services-vie.js : les vitrines, la croix) : la pharmacie (fermée le dimanche), la
  // maison de santé et l'agence postale (du lundi au vendredi), la boutique de la station (tous les jours)
  pharmacie: [9 * 60, 19 * 60 + 30],
  sante: [8 * 60 + 30, 18 * 60 + 30],
  poste: [9 * 60, 17 * 60],
  station: [7 * 60, 20 * 60],
  boucherie: [8 * 60, 19 * 60], // (fermée le lundi et le dimanche après-midi : JOURS)
  // le Clos du Bourg (clos.js : ses vitrines)
  // la médiathèque de l'Échiquier (ilot.js : ses baies éclairées) ; fermée le dimanche et le lundi : JOURS
  mediatheque: [10 * 60, 18 * 60 + 30],
  fleuriste: [9 * 60, 19 * 60], coiffeur: [9 * 60, 18 * 60 + 30], librairie: [9 * 60 + 30, 19 * 60], cafe: [7 * 60 + 30, 20 * 60], fromager: [8 * 60 + 30, 19 * 60 + 15],
};
// Les jours, en plus des heures (ouvertLe) : semaine, du lundi au vendredi ; dimanche, les heures du dimanche matin ;
// fermé les jours fériés (ferie). Un métier qui n'est pas ici ouvre tous les jours, à ses heures (ouvert).
export const JOURS = {
  mairie: { semaine: true },
  tenancier: {}, // (les restaurateurs du coin, restaurateurs.js : tous les jours, sauf Noël et le jour de l'An ; 31/12/2026)
  tonnellerie: { semaine: true },
  cooperative: { semaine: true },
  // le quartier des Varennes (quartier.js : ouvertQ) : le dimanche matin seulement
  supermarche: { dimanche: [9 * 60, 12 * 60 + 30] },
  tabac: { dimanche: [8 * 60, 12 * 60 + 30] },
  pharmacie: { dimanche: [0, 0] }, sante: { semaine: true }, poste: { semaine: true }, boucherie: { dimanche: [8 * 60 + 30, 12 * 60 + 30], ferme: 1 }, // (services.js)
  mediatheque: { dimanche: [0, 0], ferme: 1 }, // (l'îlot des Vendangeurs : ilot.js)
  fleuriste: { dimanche: [9 * 60, 12 * 60 + 30] }, coiffeur: { dimanche: [0, 0] }, librairie: { dimanche: [0, 0] }, cafe: { dimanche: [8 * 60, 13 * 60] }, fromager: { dimanche: [9 * 60, 12 * 60 + 30] }, // (le Clos du Bourg : clos.js)
};
// les appels du bureau aux clients (téléphone : Ma journée, les rappels), de 8 h à 20 h
export const APPELS = [8 * 60, 20 * 60];
// le professionnel de ce métier est-il ouvert à cette heure du jeu ? (genre : une clé de HORAIRES ; commerce par défaut)
// (lu par indices : décomposer le tableau, [a, b] = ..., passerait par un itérateur jeté à chaque appel, des dizaines de
// fois par image)
export const ouvert = (minutes, genre = 'commerce') => { const H = HORAIRES[genre] || HORAIRES.commerce, h = heureDe(minutes); return h >= H[0] && h < H[1]; };
// le même, avec le calendrier de ce métier (JOURS) : fermé le samedi et le dimanche s'il ne travaille qu'en semaine, ses
// heures du dimanche, les jours fériés ; sans calendrier, ouvert (les restaurateurs du coin : leur horaire, textes.js)
export const ouvertLe = (minutes, genre = 'commerce') => {
  const J = JOURS[genre];
  if (!J) return ouvert(minutes, genre);
  const j = jourDe(minutes), s = jourSemaine(j);
  if (ferie(j) || s === J.ferme || (J.semaine && (s === 0 || s === 6))) return false; // (ferme : un jour de repos)
  if (J.dimanche && s === 0) { const h = heureDe(minutes); return h >= J.dimanche[0] && h < J.dimanche[1]; }
  return ouvert(minutes, genre);
};
// peut-on appeler un client à cette heure du jeu ?
export const appelPossible = minutes => { const h = heureDe(minutes); return h >= APPELS[0] && h < APPELS[1]; };
// les minutes d'ouverture d'un métier entre deux heures du jeu (l'habillage, à l'imprimerie : la ligne ne tourne qu'aux
// heures d'ouverture)
export function minutesOuvertes(de, a, genre) {
  const [o, f] = HORAIRES[genre] || HORAIRES.commerce;
  let n = 0;
  for (let j = jourDe(de); j <= jourDe(a); j++) n += Math.max(0, Math.min(a, j * 1440 + f) - Math.max(de, j * 1440 + o));
  return n;
}

/* Le domaine au nom du joueur (24/12/2026). Le vigneron qui joue donne le nom de son domaine (l'accueil, « Ma partie ») : tout
   le jeu le porte (les dialogues, les documents de Vitisoft et de Gamma 2, Brevo, Viticode, la caisse, l'arche, le panneau,
   le van). Par défaut, le domaine de la fiction. Gardé dans le navigateur (une préférence : exportée et importée avec la
   partie, sauvegarde.js), relu et nettoyé à chaque fois.
   - nomDomaine() : le nom, tel quel (« Domaine du Clos Libre », « Château Les Trois Ormes ») ;
   - domaine(forme) : le nom dans une phrase. 'du' (« du Domaine ... », « de la Maison ... », « des Vignobles ... », « de
     Dupont & Fils »), 'au' (« au Domaine ... », « chez Dupont & Fils »), 'Le' (en tête de phrase : « Le Domaine ... »,
     « Dupont & Fils »), 'maj' (en capitales), 'tete' et 'court' (« Domaine du » et « Clos Libre » : les deux lignes du van),
     'sms' (dans l'alphabet GSM : un seul caractère hors de cet alphabet, « ê », « ç », et chaque SMS ne compte plus que
     70 caractères ; le compte affiché par Brevo reste celui du message, brevo.js nSms), 'exp' (l'expéditeur du SMS :
     en capitales, 11 caractères au plus), 'nt' et 'ses' (l'accord quand le nom est le sujet : « vous invite à ses portes
     ouvertes », « Les Vignes ... vous invitent à leurs portes ouvertes ») ;
   - nommerDomaine(t) : le nom donné par le joueur, nettoyé (ni balise, ni signe hors d'un nom, 40 caractères au plus) ;
     vide : le nom par défaut. Ceux qui l'affichent sont prévenus (quandDomaine) : les textes (lierDomaine), l'atlas des
     enseignes, le van, l'affiche ;
   - D : dans textes.js, la place du nom dans un texte écrit une fois (un caractère de la zone privée par forme) ;
     lierDomaine(racines) y met le nom, et l'y remet quand il change. Jamais dans une fonction : elle appelle domaine(). */
export const DOMAINE_DEFAUT = 'Domaine du Clos Libre';
export const DOMAINE_MAX = 40;
const CLE_DOMAINE = 'tournee-generale-domaine';
const GSM = '@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&\'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà'; // (l'alphabet des SMS, comme brevo.js)
// le nom saisi, nettoyé : les balises ôtées, puis rien que des lettres, des chiffres, l'espace et « ' & . , - » ; '' si rien n'en reste
export function nettoyerDomaine(t) {
  let s = String(t ?? '').slice(0, 2000).normalize('NFC').replace(/<[^>]*>?/g, ' ').replace(/[’‘`´]/g, '\'');
  s = s.replace(/[^\p{L}\p{N} '&.,-]/gu, ' ').replace(/\s+/g, ' ').replace(/^[ '&.,-]+/, '').trim();
  // (coupé entre deux caractères entiers : une lettre hors du plan de base tient en deux unités, la moitié d'une ne se garde pas)
  if (s.length > DOMAINE_MAX) { s = s.slice(0, DOMAINE_MAX + 1); s = (s.lastIndexOf(' ') > DOMAINE_MAX * 0.6 ? s.slice(0, s.lastIndexOf(' ')) : s.slice(0, DOMAINE_MAX)).replace(/[\ud800-\udbff]$/, ''); }
  s = s.replace(/[ '&,-]+$/, '').replace(/ (du|des|de la|de l|de|d|la|le|les|l|et|aux?|en)$/i, '').replace(/[ '&,-]+$/, '');
  return /\p{L}/u.test(s) ? s : '';
}
const lireDomaine = () => { try { return nettoyerDomaine(localStorage.getItem(CLE_DOMAINE)); } catch (_) { return ''; } };
let NOM = lireDomaine() || DOMAINE_DEFAUT, FORMES = null;
// l'article d'après le premier mot : « Le », « La », « Les », « L' » déjà là ; un nom commun connu ; sinon un nom propre
const MASC = /^(domaine|ch[âa]teau|clos|mas|vignoble|cellier|manoir|prieur[ée]|moulin|chai|caveau|logis|castel|cru|champagne|groupement)$/i;
const FEM = /^(maison|cave|bastide|ferme|closerie|commanderie|tour|villa|vigne|m[ée]tairie|coop[ée]rative|famille)$/i;
const VOY = /^(abbaye|ermitage|hermitage|enclos|[ée]curie|h[ée]ritage|exploitation)$/i;
const PLUR = /^(domaines|ch[âa]teaux|vignobles|vignes|caves|celliers|closeries|terres|coteaux|h[ée]ritiers|fr[èe]res|s[œo]eurs)$/i;
function formes(n) {
  const m = /^(les|le|la|l')\s*(.+)$/i.exec(n), mot = (m ? m[2] : n).split(/[ ']/)[0];
  const art = m ? m[1].toLowerCase() : PLUR.test(mot) ? 'les' : VOY.test(mot) ? 'l\'' : MASC.test(mot) ? 'le' : FEM.test(mot) ? 'la' : '';
  const r = m ? m[2] : n, voy = /^[aeiouyàâäéèêëîïôöùûüœ]/i.test(n);
  const F = art === 'le' ? { du: 'du ' + r, au: 'au ' + r, Le: 'Le ' + r } : art === 'la' ? { du: 'de la ' + r, au: 'à la ' + r, Le: 'La ' + r }
    : art === 'les' ? { du: 'des ' + r, au: 'aux ' + r, Le: 'Les ' + r } : art === 'l\'' ? { du: 'de l\'' + r, au: 'à l\'' + r, Le: 'L\'' + r }
      : { du: (voy ? 'd\'' : 'de ') + n, au: 'chez ' + n, Le: n };
  // les deux lignes du van : « Domaine du » au-dessus de « Clos Libre » ; un nom sans nom commun en tête : une seule ligne
  const t = /^((?:les?|la|l')?\s*\S+?(?:\s+(?:du|des|de la|de l'|de|d'))?)(?:\s+|(?<=')\s*)(\S.*)$/i.exec(n), coupe = t && (MASC.test(mot) || FEM.test(mot) || VOY.test(mot) || PLUR.test(mot));
  // l'accord quand le nom est le sujet (« Les Vignes de l'Évêque vous invitent à leurs portes ouvertes »)
  F.nt = art === 'les' ? 'nt' : ''; F.ses = art === 'les' ? 'leurs' : 'ses';
  F.nom = n; F.maj = n.toLocaleUpperCase('fr-FR'); F.tete = coupe ? t[1] : ''; F.court = coupe ? t[2] : n;
  // l'alphabet GSM : un accent qu'il n'a pas tombe (« ê » : « e »), le reste est ôté
  const gsm = s => [...s.replace(/œ/g, 'oe').replace(/Œ/g, 'OE')].map(c => (GSM.includes(c) ? c : c.normalize('NFD').replace(/[\u0300-\u036f]/g, ''))).filter(c => c && [...c].every(x => GSM.includes(x))).join('');
  F.sms = gsm(n);
  F.exp = F.court.replace(/œ/gi, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9 ]/g, '').replace(/\s+/g, ' ').trim().slice(0, 11).trim() || 'DOMAINE';
  return F;
}
export const nomDomaine = () => NOM;
export const domaine = forme => (FORMES || (FORMES = formes(NOM)))[forme] ?? NOM;
export const D = { nom: '\ue000', du: '\ue001', au: '\ue002', Le: '\ue003', maj: '\ue004', sms: '\ue005', exp: '\ue006', nt: '\ue007', ses: '\ue008' };
const ORDRE_D = ['nom', 'du', 'au', 'Le', 'maj', 'sms', 'exp', 'nt', 'ses'], LIES = [], ABONNES = [];
const resoudre = g => g.replace(/[\ue000-\ue008]/g, c => domaine(ORDRE_D[c.charCodeAt(0) - 0xe000]));
// les textes écrits une fois (textes.js) : chaque texte qui porte une place du nom est retenu (son objet, sa clé, son gabarit)
export function lierDomaine(racines) {
  const vus = new Set();
  const voir = o => {
    if (!o || typeof o !== 'object' || vus.has(o)) return;
    vus.add(o);
    for (const k of Object.keys(o)) {
      const v = o[k];
      if (typeof v === 'string') { if (/[\ue000-\ue008]/.test(v)) { LIES.push([o, k, v]); o[k] = resoudre(v); } } else voir(v);
    }
  };
  voir(racines);
}
// f(nom) : appelée quand le nom change (repeindre une enseigne, une affiche)
export const quandDomaine = f => { ABONNES.push(f); };
// le nom donné par le joueur ; rend le nom gardé. garder : faux, rien n'est écrit dans le navigateur (le jeu fini à l'essai)
export function nommerDomaine(t, garder = true) {
  const n = nettoyerDomaine(t) || DOMAINE_DEFAUT, change = n !== NOM;
  if (garder) try { if (n === DOMAINE_DEFAUT) localStorage.removeItem(CLE_DOMAINE); else localStorage.setItem(CLE_DOMAINE, n); } catch (_) { /* navigation privée */ }
  if (!change) return n;
  NOM = n; FORMES = null;
  for (const [o, k, g] of LIES) o[k] = resoudre(g);
  for (const f of ABONNES) try { f(n); } catch (_) { /* une enseigne pas encore construite */ }
  // (le carnet de succès : un nom à soi)
  if (n !== DOMAINE_DEFAUT) try { window.dispatchEvent(new CustomEvent('tg-succes', { detail: 'domaine-nomme' })); } catch (_) { /* hors d'une page */ }
  return n;
}

// La cadence du jeu (main.js : boucle ; 31/12/2026). On vise 60 images/s sur un écran à 60 ou 120 Hz (une image sur deux à
// 120 : le double chaufferait pour rien), 90 sur un écran à 90 Hz. Le seuil fixe de 10,5 ms entre deux images tombait juste
// pour ces trois-là, mais donnait 50 images/s sur un écran à 100 Hz (un rappel sur deux). On mesure donc l'intervalle de
// l'écran (le plus court entre deux rappels, qui remonte doucement si l'écran change) et l'on prend un rappel sur k, k le
// plus petit qui laisse au moins 9 ms : 60 Hz 60, 75 Hz 75, 90 Hz 90, 100 Hz 100, 120 Hz 60, 144 Hz 72, 165 Hz 82, 240 Hz 80.
// Le seuil rendu est placé entre deux rappels (plus de marge qu'avant à 90 et à 120 Hz) ; une mesure aberrante retombe sur
// le seuil d'avant. Rien d'alloué. Banc `panne` (la cadence simulée, avec gigue et horloge arrondie à la milliseconde).
export const CADENCE = {
  ecran: 16.7, vu: 0,
  // maintenant : l'heure du rappel d'image ; rend l'intervalle minimal, en ms, entre deux images du jeu
  pas(maintenant) {
    const d = maintenant - this.vu; this.vu = maintenant;
    this.ecran = d > 3.5 && d < this.ecran ? d : Math.min(this.ecran * 1.002, 34);
    const k = Math.ceil(9 / this.ecran);
    return k < 2 ? 0.63 * this.ecran : Math.max(10.5, (k - 0.37) * this.ecran);
  },
};
