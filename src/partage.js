// Le partage : les images qu'on emporte du jeu (la carte postale de l'appareil photo, photo.js ; la carte d'une mission
// gagnée, main.js : montrerFin), dessinées en code sur un canevas, et la fenêtre qui les montre (index.html : #partage,
// un <dialog>) : « Partager » (la feuille de partage du téléphone avec le fichier, quand le navigateur sait ; sinon
// l'image téléchargée et le texte copié), « Enregistrer » (le fichier).
// - Rien ne part tout seul : l'image est fabriquée dans la page, le joueur choisit où elle va.
// - Le fichier est prêt avant qu'on touche « Partager » : sur iPhone, la feuille de partage ne s'ouvre que dans le geste
//   du joueur (pas après une attente).
// - Le titre est dessiné comme à l'accueil (index.html : .logo, l'identité en tête du CSS) : deux lignes peintes qui
//   montent, claires, cernées d'ardoise, l'ombre portée lie-de-vin, le paraphe d'or.
// - Les textes : textes.js, PARTAGE. Le nom du domaine : outils.js, nomDomaine.
// - Le carnet de succès est prévenu au premier partage (l'événement 'tg-succes', détail 'partage').
import { PARTAGE as T, URL_JEU } from './textes.js';

const $ = id => document.getElementById(id);
const TITRE = '"Sansita Swashed","Arial Rounded MT Bold","Trebuchet MS",system-ui,sans-serif', UI = '"DM Sans",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
const NUIT = '#171c24', PAPIER = '#f1e6cf', BLANC = '#fbf5e6', OR = '#f2b93b', VIN = '#7d1f3c', ENCRE = '#1b2027', GRIS = '#5d5a55';
export const ADRESSE = URL_JEU.replace(/^https?:\/\//, '').replace(/\/$/, ''); // (l'adresse telle qu'on l'écrit sur une image)

// les polices du jeu, chargées avant de dessiner (elles viennent de Google Fonts : sans réseau, celles du système) ; jamais
// plus d'une seconde et demie d'attente
export async function polices() {
  if (!document.fonts || !document.fonts.load) return;
  const f = Promise.all([document.fonts.load(`800 80px ${TITRE}`, 'Tournée'), document.fonts.load(`700 30px ${UI}`, 'é'), document.fonts.load(`500 30px ${UI}`, 'é')]);
  try { await Promise.race([f, new Promise(r => setTimeout(r, 1500))]); } catch (_) { /* celles du système */ }
}

// Le titre du jeu, peint comme à l'accueil. (x, y) : le coin haut gauche ; t : la hauteur d'une ligne, en pixels ;
// ligne : sur une seule ligne (la bande d'une carte postale) ; clair : les lettres ; cerne : leur contour (null : sans,
// sur du papier) ; ombre : l'ombre portée ; or : le paraphe (null : sans) ; rend sa largeur
export function titre(c, x, y, t, { ligne = false, clair = BLANC, or = OR, ombre = VIN, cerne = NUIT } = {}) {
  c.save();
  const f = t * 0.98;
  c.font = `800 ${f}px ${TITRE}`; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.lineJoin = 'round';
  const A = 'Tournée', B = 'générale', esp = f * 0.26, wa = c.measureText(A).width, wb = c.measureText(B).width;
  const pose = (s, px, py) => {
    c.fillStyle = ombre; c.strokeStyle = ombre; c.lineWidth = cerne ? f * 0.06 : 0.01;
    if (cerne) c.strokeText(s, px + f * 0.035, py + f * 0.05); c.fillText(s, px + f * 0.035, py + f * 0.05);
    if (cerne) { c.strokeStyle = cerne; c.strokeText(s, px, py); }
    c.fillStyle = clair; c.fillText(s, px, py);
  };
  // (les lignes montent de 5 degrés, autour du pied gauche, comme une enseigne peinte)
  const bas = ligne ? y + t * 0.92 : y + t * 1.86, dec = ligne ? 0 : f * 0.26, large = ligne ? wa + esp + wb : Math.max(wa, dec + wb);
  if (!ligne) { c.translate(x, bas); c.rotate(-5 * Math.PI / 180); c.translate(-x, -bas); }
  if (ligne) { pose(A, x, bas); pose(B, x + wa + esp, bas); }
  else { pose(A, x, y + t * 0.98); pose(B, x + dec, bas); }
  if (or && !ligne) { // le paraphe : un trait d'or sous la seconde ligne, sa boucle au bout
    const x0 = x + dec + f * 0.1, x1 = x + large, yb = bas + f * 0.3, r = f * 0.1;
    c.strokeStyle = or; c.lineWidth = f * 0.05; c.lineCap = 'round'; c.beginPath();
    c.moveTo(x0, yb); c.bezierCurveTo(x0 + (x1 - x0) * 0.4, yb - f * 0.06, x1 - r * 3, yb + f * 0.02, x1, yb - r * 0.6);
    c.arc(x1, yb - r * 1.6, r, Math.PI / 2, Math.PI * 2.3, true); c.stroke();
  }
  c.restore();
  return large;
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
  c.fillStyle = PAPIER; c.fillRect(0, 0, F.w, F.h);
  // (un grain de papier très léger : deux voiles en biais)
  const g = c.createLinearGradient(0, 0, F.w, F.h); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(120,100,70,.10)');
  c.fillStyle = g; c.fillRect(0, 0, F.w, F.h);
  c.drawImage(photo, F.m, F.m, F.pw, F.ph);
  c.strokeStyle = 'rgba(27,32,39,.3)'; c.lineWidth = 2; c.strokeRect(F.m + 1, F.m + 1, F.pw - 2, F.ph - 2);
  const y0 = F.m + F.ph, bande = F.h - y0, x1 = F.w - F.m;
  c.textBaseline = 'alphabetic';
  if (large) {
    const t = 62, ty = y0 + (bande - t) / 2 - 6;
    titre(c, F.m + 6, ty, t, { ligne: true, clair: VIN, cerne: null, ombre: 'rgba(125,31,60,.2)' });
    c.textAlign = 'right';
    const k = tenir(c, domaine, 620, n => `700 ${n}px ${UI}`, 38); c.fillStyle = ENCRE; c.fillText(domaine, x1 - 6, y0 + bande / 2 - 4 + (38 - k) / 2);
    c.font = `500 25px ${UI}`; c.fillStyle = GRIS; c.fillText(date, x1 - 6, y0 + bande / 2 + 34);
  } else {
    const t = 64;
    titre(c, F.m + 4, y0 + 22, t, { ligne: true, clair: VIN, cerne: null, ombre: 'rgba(125,31,60,.2)' });
    c.textAlign = 'left';
    const k = tenir(c, domaine, F.pw - 8, n => `700 ${n}px ${UI}`, 36); c.fillStyle = ENCRE; c.fillText(domaine, F.m + 4, y0 + 22 + t + 50 - (36 - k) / 2);
    c.textAlign = 'right'; c.font = `500 24px ${UI}`; c.fillStyle = GRIS;
    // (la date à droite du nom s'il reste la place, sinon rien : le nom d'abord)
    c.font = `700 ${k}px ${UI}`; const wn = c.measureText(domaine).width; c.font = `500 24px ${UI}`;
    if (wn + c.measureText(date).width + 30 < F.pw - 8) c.fillText(date, x1 - 4, y0 + 22 + t + 50);
    else { c.textAlign = 'left'; c.fillText(date, F.m + 4, y0 + 22 + t + 50 + 34); }
  }
  return cv;
}

/* La carte d'une mission gagnée (1080 x 1350, le format que les messageries montrent en grand) : l'image du moment en
   fond, le titre du jeu en haut, en bas « Mission 3 gagnée », le nom de la mission, le domaine et le jour du jeu où elle
   s'est finie, le compte des missions gagnées, l'adresse du jeu. Rien d'autre que ce que le jeu mesure vraiment. */
export const CARTE = { w: 1080, h: 1350 };
export function carteMission(photo, { n, mission, domaine, quand, gagnees }) {
  const { w, h } = CARTE, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d');
  c.fillStyle = NUIT; c.fillRect(0, 0, w, h);
  c.drawImage(photo, 0, 0, w, h);
  let g = c.createLinearGradient(0, 0, 0, 330); g.addColorStop(0, 'rgba(23,28,36,.72)'); g.addColorStop(1, 'rgba(23,28,36,0)');
  c.fillStyle = g; c.fillRect(0, 0, w, 330);
  g = c.createLinearGradient(0, h - 720, 0, h); g.addColorStop(0, 'rgba(23,28,36,0)'); g.addColorStop(0.45, 'rgba(23,28,36,.78)'); g.addColorStop(1, 'rgba(23,28,36,.97)');
  c.fillStyle = g; c.fillRect(0, h - 720, w, 720);
  titre(c, 56, 36, 100);
  const x = 60, W = w - 2 * x;
  // le pied : l'adresse dans une pastille
  c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  c.font = `700 30px ${UI}`; const pied = T.carte.pied(ADRESSE), wp = c.measureText(pied).width + 56;
  // (une étiquette d'or : son épaisseur dessous, son filet dedans)
  c.fillStyle = '#b9801a'; c.beginPath(); c.roundRect(x, h - 112, wp, 62, 6); c.fill();
  c.fillStyle = OR; c.beginPath(); c.roundRect(x, h - 118, wp, 62, 6); c.fill();
  c.strokeStyle = 'rgba(27,32,39,.5)'; c.lineWidth = 1.5; c.strokeRect(x + 5, h - 113, wp - 10, 52);
  c.fillStyle = ENCRE; c.fillText(pied, x + 28, h - 76);
  // au-dessus, de bas en haut : le compte, le domaine et le jour, le nom de la mission, « Mission n gagnée »
  let y = h - 158;
  c.font = `500 28px ${UI}`; c.fillStyle = 'rgba(251,245,230,.85)'; c.fillText(T.carte.compte(gagnees), x, y); y -= 44;
  c.fillStyle = BLANC;
  for (const l of lignes(c, `${domaine}, ${quand}`, W).reverse()) { c.font = `700 30px ${UI}`; c.fillText(l, x, y); y -= 40; }
  y -= 26;
  c.font = `800 104px ${TITRE}`; c.lineJoin = 'round'; const L = lignes(c, mission, W);
  for (const l of L.reverse()) { c.fillStyle = VIN; c.fillText(l, x + 5, y + 6); c.fillStyle = OR; c.fillText(l, x, y); y -= 106; }
  y -= 4;
  c.font = `700 30px ${UI}`; c.fillStyle = BLANC; c.fillText(T.carte.sur(n), x, y);
  return cv;
}

/* ------------------------------------------------------------------ la fenêtre
   montrer({ titre, image, nom, texte, fin }) : le canevas montré, son fichier préparé (JPEG), le texte qui partira avec
   (le lien du jeu au bout) ; fin : rappelée à la fermeture. */
let cours = null, prevenu = false, branche = false;
const dire = (t, erreur = false) => { $('pg-dit').textContent = t; $('pg-dit').classList.toggle('non', erreur); };
const fichier = () => new File([cours.blob], cours.nom, { type: 'image/jpeg' });
function succes() { if (!prevenu) { prevenu = true; dispatchEvent(new CustomEvent('tg-succes', { detail: 'partage' })); } }
function telecharger() {
  const a = document.createElement('a'), u = URL.createObjectURL(cours.blob);
  a.href = u; a.download = cours.nom; a.click(); setTimeout(() => URL.revokeObjectURL(u), 10000);
}
async function partager() {
  if (!cours || !cours.blob) return;
  // (c : cette image-là ; la fenêtre fermée ou rouverte sur une autre pendant la feuille de partage ou la copie, on ne dit plus rien)
  const c = cours, texte = `${c.texte} ${URL_JEU}`, f = fichier(), la = t => { if (cours === c) dire(t); };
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
    $('pg-h').textContent = h; $('pg-texte').textContent = `${texte} ${URL_JEU}`; dire('');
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
