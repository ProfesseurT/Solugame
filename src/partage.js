// Le partage : les images qu'on emporte du jeu (la carte postale de l'appareil photo, photo.js ; la carte d'une mission
// gagnée, main.js : montrerFin), dessinées en code sur un canevas, et la fenêtre qui les montre (index.html : #partage,
// un <dialog>) : « Partager » (la feuille de partage du téléphone avec le fichier, quand le navigateur sait ; sinon
// l'image téléchargée et le texte copié), « Enregistrer » (le fichier).
// - Rien ne part tout seul : l'image est fabriquée dans la page, le joueur choisit où elle va.
// - Le fichier est prêt avant qu'on touche « Partager » : sur iPhone, la feuille de partage ne s'ouvre que dans le geste
//   du joueur (pas après une attente).
// - Le nom du jeu : les blocs de tuffeau de l'accueil (lettres.js : peindreNom), trois lettres peintes par mission gagnée.
// - Les textes : textes.js, PARTAGE. Le nom du domaine : outils.js, nomDomaine.
// - Le carnet de succès est prévenu au premier partage (l'événement 'tg-succes', détail 'partage').
import { PARTAGE as T, URL_JEU, URL_PARTAGE } from './textes.js';
import { peindreNom } from './lettres.js';
import { mesurer } from './mesure.js';

const $ = id => document.getElementById(id);
const UI = '"Atkinson Hyperlegible Next","Atkinson Hyperlegible",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
const TABLE = '#075F7B', PLATRE = '#F1F4F2', ENCRE = '#12303C', GRIS = '#456069', ROSE = '#FF9A94', ROSE_F = '#C95F66';
export const ADRESSE = URL_JEU.replace(/^https?:\/\//, '').replace(/\/$/, ''); // (l'adresse telle qu'on l'écrit sur une image)

// les polices du jeu, chargées avant de dessiner (elles viennent de Google Fonts : sans réseau, celles du système) ; jamais
// plus d'une seconde et demie d'attente
export async function polices() {
  if (!document.fonts || !document.fonts.load) return;
  const f = Promise.all([800, 600, 400].map(g => document.fonts.load(`${g} 30px ${UI}`, 'é')));
  try { await Promise.race([f, new Promise(r => setTimeout(r, 1500))]); } catch (_) { /* celles du système */ }
}

// un texte coupé en lignes d'au plus w pixels (la police déjà posée sur c)
function lignes(c, s, w) {
  const L = []; let l = '';
  for (const m of s.split(' ')) { const e = l ? l + ' ' + m : m; if (l && c.measureText(e).width > w) { L.push(l); l = m; } else l = e; }
  if (l) L.push(l);
  return L;
}
// un texte ramené à w pixels de large (la taille baisse, jusqu'à 60 %)
function tenir(c, s, w, police, t) {
  let k = t; c.font = police(k);
  while (c.measureText(s).width > w && k > t * 0.6) { k -= 1; c.font = police(k); }
  return k;
}

/* La carte postale : la photo (un canevas à la taille de sa fenêtre : FORMATS) dans un cadre de papier, le titre du jeu,
   le nom du domaine, la date du jeu. Sobre : c'est la photo qu'on regarde. */
export const FORMATS = {
  large: { w: 1600, h: 1200, m: 40, pw: 1520, ph: 1000 },
  haut: { w: 1080, h: 1800, m: 36, pw: 1008, ph: 1560 },
};
export function cartePostale(photo, { domaine, date }) {
  const F = photo.width >= photo.height ? FORMATS.large : FORMATS.haut, large = F === FORMATS.large;
  const cv = document.createElement('canvas'); cv.width = F.w; cv.height = F.h;
  const c = cv.getContext('2d');
  c.fillStyle = PLATRE; c.fillRect(0, 0, F.w, F.h);
  c.drawImage(photo, F.m, F.m, F.pw, F.ph);
  const y0 = F.m + F.ph, bande = F.h - y0, x1 = F.w - F.m;
  c.textBaseline = 'alphabetic';
  if (large) {
    const NB = { deux: false, face: '#0B7A9B', flanc: '#064C63' }; peindreNom(c, F.m + 6, y0 + (bande - 70) / 2 - 2, 640, NB);
    c.textAlign = 'right';
    const k = tenir(c, domaine, 620, n => `800 ${n}px ${UI}`, 38); c.fillStyle = ENCRE; c.fillText(domaine, x1 - 6, y0 + bande / 2 - 4 + (38 - k) / 2);
    c.font = `400 25px ${UI}`; c.fillStyle = GRIS; c.fillText(date, x1 - 6, y0 + bande / 2 + 34);
  } else {
    const t = 64; peindreNom(c, F.m + 4, y0 + 26, 620, { deux: false, face: '#0B7A9B', flanc: '#064C63' });
    c.textAlign = 'left';
    const k = tenir(c, domaine, F.pw - 8, n => `800 ${n}px ${UI}`, 36); c.fillStyle = ENCRE; c.fillText(domaine, F.m + 4, y0 + 22 + t + 50 - (36 - k) / 2);
    c.textAlign = 'right'; c.font = `400 24px ${UI}`; c.fillStyle = GRIS;
    // (la date à droite du nom s'il reste la place, sinon rien : le nom d'abord)
    c.font = `800 ${k}px ${UI}`; const wn = c.measureText(domaine).width; c.font = `400 24px ${UI}`;
    if (wn + c.measureText(date).width + 30 < F.pw - 8) c.fillText(date, x1 - 4, y0 + 22 + t + 50);
    else { c.textAlign = 'left'; c.fillText(date, F.m + 4, y0 + 22 + t + 50 + 34); }
  }
  return cv;
}

/* La carte d'une mission gagnée (1080 x 1350, le format que les messageries montrent en grand) : l'image du moment en
   haut, le nom du jeu posé au bord de la table (trois lettres peintes par mission gagnée), dessous « Mission 3 gagnée », le nom de la mission, le domaine et le jour du jeu où elle
   s'est finie, le compte des missions gagnées, l'adresse du jeu. Rien d'autre que ce que le jeu mesure vraiment. */
export const CARTE = { w: 1080, h: 1350 };
export function carteMission(photo, { n, mission, domaine, quand, gagnees }) {
  const { w, h } = CARTE, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d');
  const x = 60, W = w - 2 * x, yT = 800; // (la table commence là)
  const ih = 800, r = photo.width / w, sy = Math.max(0, (photo.height - ih * r) * 0.45);
  c.drawImage(photo, 0, sy, photo.width, ih * r, 0, 0, w, ih);
  c.fillStyle = TABLE; c.fillRect(0, yT, w, h - yT);
  peindreNom(c, x, yT - 78, W, { deux: false, gagnees });
  c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  let y = yT + 100;
  c.font = `600 32px ${UI}`; c.fillStyle = PLATRE; c.fillText(T.carte.sur(n), x, y); y += 88;
  c.font = `800 88px ${UI}`; c.letterSpacing = '-3px';
  for (const l of lignes(c, mission, W)) { c.fillText(l, x, y); y += 88; }
  c.letterSpacing = '0px'; y -= 26;
  c.font = `600 32px ${UI}`; for (const l of lignes(c, `${domaine}, ${quand}`, W)) { c.fillText(l, x, y); y += 42; }
  c.font = `400 30px ${UI}`; c.fillText(T.carte.compte(gagnees), x, y);
  // le pied : l'adresse sur une pièce rosée
  c.font = `800 32px ${UI}`; const pied = T.carte.pied(ADRESSE), wp = Math.min(W, c.measureText(pied).width + 56);
  c.fillStyle = ROSE_F; c.beginPath(); c.roundRect(x, h - 118, wp, 72, 9); c.fill();
  c.fillStyle = ROSE; c.beginPath(); c.roundRect(x, h - 128, wp, 72, 9); c.fill();
  c.fillStyle = ENCRE; c.fillText(pied, x + 28, h - 81, W - 56);
  return cv;
}

/* ------------------------------------------------------------------ la fenêtre
   montrer({ titre, image, nom, texte, fin }) : le canevas montré, son fichier préparé (JPEG), le texte qui partira avec
   (le lien du jeu au bout) ; fin : rappelée à la fermeture. */
let cours = null, prevenu = false, branche = false;
const dire = (t, erreur = false) => { $('pg-dit').textContent = t; $('pg-dit').classList.toggle('non', erreur); };
const fichier = () => new File([cours.blob], cours.nom, { type: 'image/jpeg' });
function succes() { mesurer('partage'); if (!prevenu) { prevenu = true; dispatchEvent(new CustomEvent('tg-succes', { detail: 'partage' })); } }
function telecharger() {
  const a = document.createElement('a'), u = URL.createObjectURL(cours.blob);
  a.href = u; a.download = cours.nom; a.click(); setTimeout(() => URL.revokeObjectURL(u), 10000);
}
async function partager() {
  if (!cours || !cours.blob) return;
  // (c : cette image-là ; la fenêtre fermée ou rouverte sur une autre pendant la feuille de partage ou la copie, on ne dit plus rien)
  const c = cours, texte = `${c.texte} ${URL_PARTAGE}`, f = fichier(), la = t => { if (cours === c) dire(t); };
  if (navigator.share && navigator.canShare && navigator.canShare({ files: [f] })) {
    try { await navigator.share({ files: [f], text: texte }); succes(); la(T.envoye); return; } catch (e) { if (e && e.name === 'AbortError') return; if (cours !== c) return; }
  }
  // (pas de feuille de partage avec fichier : ordinateur, vieux navigateur) : l'image téléchargée, le texte copié
  telecharger(); succes();
  try { await navigator.clipboard.writeText(texte); la(T.copie(c.nom)); } catch (_) { la(T.fichier(c.nom)); }
}
function ranger() { const c = cours; cours = null; const i = $('pg-img'); if (i.src) URL.revokeObjectURL(i.src); i.removeAttribute('src'); if (c && c.fin) c.fin(); }
function brancher() {
  if (branche) return; branche = true;
  const D = $('partage');
  // rien de ce qu'on fait ici n'atteint le jeu derrière (controles.js écoute la page entière)
  for (const e of ['keydown', 'keyup', 'pointerdown', 'pointermove', 'pointerup', 'wheel', 'contextmenu']) D.addEventListener(e, x => x.stopPropagation());
  $('pg-partager').addEventListener('click', partager);
  $('pg-enregistrer').addEventListener('click', () => { if (cours && cours.blob) { telecharger(); dire(T.fichier(cours.nom)); } });
  $('pg-fermer').addEventListener('click', () => D.close());
  // (« close » arrive un peu après la fermeture : si la fenêtre a déjà été rouverte sur une autre image, montrer a fait le ménage)
  D.addEventListener('close', () => { if (!D.open) ranger(); });
}
export const partage = {
  get ouvert() { return $('partage').open; },
  get cours() { return cours; }, // (les bancs d'essai)
  montrer({ titre: h, image, nom, texte, fin = null }) {
    brancher(); if (cours) ranger();
    const D = $('partage'), c = cours = { image, nom, texte, fin, blob: null };
    $('pg-h').textContent = h; $('pg-texte').textContent = `${texte} ${URL_PARTAGE}`; dire('');
    $('pg-partager').disabled = $('pg-enregistrer').disabled = true;
    $('pg-img').style.aspectRatio = `${image.width} / ${image.height}`;
    if (!D.open) D.showModal(); D.scrollTop = 0;
    return new Promise(ok => image.toBlob(b => {
      if (cours !== c) { ok(false); return; } // (fermée entre-temps)
      if (!b) { dire(T.rate, true); ok(false); return; }
      c.blob = b; $('pg-img').src = URL.createObjectURL(b);
      $('pg-partager').disabled = $('pg-enregistrer').disabled = false; $('pg-partager').focus();
      ok(true);
    }, 'image/jpeg', 0.9));
  },
  fermer() { const D = $('partage'); if (D.open) D.close(); },
};
