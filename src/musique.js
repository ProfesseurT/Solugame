// La musique libre de droits de la radio des véhicules et de la sono des portes ouvertes (Teddy, 29/11/2026 : « mettre
// des musiques libres de droits en radio et à la fête, sans alourdir le jeu ; de la musette, de l'électro et du rock ») :
// le catalogue (les fichiers de musique/, à côté de index.html ; licence, auteur et page de chaque morceau, lus sur sa page
// le 29/11/2026 : musique/CREDITS.md) et le lecteur (audio.js le branche sur la radio et la sono).
// Rien n'est chargé tant qu'on n'écoute pas : un élément audio par usage, en flux (preload none), un morceau à la fois, le
// suivant demandé quand le premier finit ; laissé 20 s sans écoute, il lâche son fichier. Hors de GitHub Pages (l'Artifact
// de test, le jeu ouvert en file://), les fichiers viennent de l'adresse publique ; s'ils ne viennent pas, audio.js
// retombe sur ses airs composés en code, sans un mot dans la console. Un navigateur piloté par un banc d'essai
// (navigator.webdriver) ne va pas les chercher, sauf si le banc le demande (base).

// bpm : le tempo mesuré sur le fichier (scripts : l'enveloppe des attaques, grave et aigu, repliée sur une grille fixe
// d'un bout à l'autre du morceau) ; t0 : le premier temps (s) ; duree (s) ; sono : 0, pour la radio seulement (le tempo
// n'est pas tenu par une grille fixe, les danseurs seraient à côté ; un début presque muet ; ou trop métal, trop « console » pour le bal du domaine).
// Le 26/12/2026 (Teddy : « tu vas varier un max les chansons dedans, toujours libres de droits ») : de 13 à 42 morceaux, les
// licences des 29 nouveaux lues sur leur page ce jour-là. Aucun n'a été écouté par celui qui les a choisis : choisis sur
// leur page, leurs mesures et leur spectre.
const BY = 'CC BY 4.0', BY3 = 'CC BY 3.0', BY25 = 'CC BY 2.5', BY2FR = 'CC BY 2.0 FR', ZERO = 'CC0 1.0';
const FMA = 'https://freemusicarchive.org/music/', INC = 'https://incompetech.com/music/royalty-free/index.html?isrc=';
const IA = 'https://archive.org/details/', OGA = 'https://opengameart.org/content/', ANX = 'https://audionautix.com/free-music/';
export const LICENCES = {
  [BY]: 'https://creativecommons.org/licenses/by/4.0/', [BY3]: 'https://creativecommons.org/licenses/by/3.0/', [BY25]: 'https://creativecommons.org/licenses/by/2.5/',
  [BY2FR]: 'https://creativecommons.org/licenses/by/2.0/fr/', [ZERO]: 'https://creativecommons.org/publicdomain/zero/1.0/',
};
export const MORCEAUX = [
  { f: 'musette-waltz-with-me', titre: 'Waltz With Me', auteur: 'JMHBM', licence: BY, page: FMA + 'beat-mekanik/single/waltz-with-me/', bpm: 185.01, t0: 0.003, duree: 158.8 },
  { f: 'musette-frenchie', titre: 'Frenchie', auteur: 'JMHBM', licence: BY, page: FMA + 'beat-mekanik/single/frenchie/', bpm: 160.01, t0: 0.036, duree: 175.4 },
  { f: 'musette-french-toast', titre: 'French Toast', auteur: 'JMHBM', licence: BY, page: FMA + 'beat-mekanik/single/french-toast/', bpm: 168.01, t0: 0.024, duree: 155.2 },
  { f: 'musette-four-beers-polka', titre: 'Four Beers\' Polka', auteur: 'Kevin MacLeod', licence: BY, page: INC + 'USUAN1100225', bpm: 123.97, t0: 0.25, duree: 140.7 },
  { f: 'musette-picnic-on-the-seine', titre: 'Picnic On The Seine', auteur: 'John Bartmann', licence: ZERO, page: FMA + 'John_Bartmann/picnic-on-the-seine-euro-vacation-sounds/picnic-on-the-seine/', bpm: 189.94, t0: 0.06, duree: 143.8 },
  { f: 'musette-danube-waves', titre: 'Danube Waves', auteur: 'Pietro Deiro', licence: ZERO, page: IA + 'danube-waves', bpm: 201.11, t0: 0.026, duree: 177.7, sono: 0 },
  { f: 'musette-bourree-in-3', titre: 'Bourrée in 3 (dacht ik)', auteur: 'Gonnagles', licence: BY3, page: IA + 'Gonnagles-TenBal', bpm: 190.01, t0: 0.3, duree: 195.5, sono: 0 },
  { f: 'musette-rondodrome', titre: 'Rondodrome', auteur: 'Gonnagles', licence: BY3, page: IA + 'Gonnagles-TenBal', bpm: 125.01, t0: 0.016, duree: 245.2, sono: 0 },
  { f: 'musette-ricci-capricci', titre: 'Ricci capricci', auteur: 'Stefano Baldan', licence: BY, page: IA + 'stefano-baldan-lalba', bpm: 116, t0: 0.162, duree: 230.3 },
  { f: 'musette-glee-club-polka', titre: 'Glee Club Polka', auteur: 'Kevin MacLeod', licence: BY, page: INC + 'USUAN1100218', bpm: 116, t0: 0.014, duree: 201.0 },
  { f: 'musette-roll-up', titre: 'Roll Up', auteur: 'Yubatake', licence: BY, page: OGA + 'roll-up', bpm: 205, t0: 0.045, duree: 174.8 },
  { f: 'musette-klezmer-kowboy', titre: 'Klezmer Kowboy', auteur: 'Toby Darling', licence: BY3, page: IA + 'jamendo-353445', bpm: 120.1, t0: 0.033, duree: 233.0, sono: 0 },
  { f: 'musette-pirates-orchestra', titre: 'Pirate\'s Orchestra', auteur: 'Dizzy Crow', licence: ZERO, page: OGA + 'pirates-orchestra-208', bpm: 180, t0: 0.028, duree: 128.0 },
  { f: 'musette-zombies-also-love-to-play-the-fool', titre: 'Zombies also love to play the fool', auteur: 'Alexandr Zhelanov', licence: BY3, page: OGA + 'in-russian-style', bpm: 162, t0: 0, duree: 165.2 },
  { f: 'musette-minstrel-dance', titre: 'Minstrel Dance', auteur: 'RandomMind', licence: ZERO, page: OGA + 'medieval-minstrel-dance', bpm: 130, t0: 0.034, duree: 137.5, sono: 0 },
  { f: 'electro-born-to-boogie', titre: 'Born to Boogie', auteur: 'John Bartmann', licence: ZERO, page: FMA + 'John_Bartmann/eurodisco-party-heaven/born-to-boogie/', bpm: 128.05, t0: 0.015, duree: 128.5 },
  { f: 'electro-rich-mahogany', titre: 'Rich Mahogany', auteur: 'John Bartmann', licence: ZERO, page: FMA + 'John_Bartmann/eurodisco-party-heaven/rich-mahogany/', bpm: 128.01, t0: 0.3, duree: 153.7 },
  { f: 'electro-elderberry-flavored-game-disco', titre: 'Elderberry Flavored Game Disco', auteur: 'John Bartmann', licence: ZERO, page: FMA + 'John_Bartmann/eurodisco-party-heaven/elderberry-flavored-game-disco/', bpm: 124.96, t0: 0.22, duree: 133.4 },
  { f: 'electro-disco-in-the-sky', titre: 'Disco in the Sky', auteur: 'John Bartmann', licence: ZERO, page: FMA + 'John_Bartmann/eurodisco-party-heaven/disco-in-the-sky/', bpm: 157.03, t0: 0.031, duree: 136.1 },
  { f: 'electro-swing-along', titre: 'Swing Along', auteur: 'bramd', licence: BY, page: OGA + 'swing-along', bpm: 130, t0: 0.047, duree: 133.9 },
  { f: 'electro-slampe', titre: 'Slampe', auteur: 'Fupi', licence: ZERO, page: OGA + 'slampe-synthwave-house', bpm: 114, t0: 0.026, duree: 154.1 },
  { f: 'electro-party-sector', titre: 'Party Sector', auteur: 'Joth', licence: ZERO, page: OGA + 'party-sector', bpm: 120.01, t0: 0.482, duree: 96.1 },
  { f: 'electro-you-cant-stop-the-disco', titre: 'You Can\'t Stop The Disco', auteur: 'shiru8bit', licence: BY3, page: OGA + '8-bit-chiptune-you-cant-stop-the-disco', bpm: 150, t0: 0.004, duree: 102.5, sono: 0 },
  { f: 'electro-midnight-drive', titre: 'Midnight Drive', auteur: 'congusbongus', licence: ZERO, page: OGA + 'midnight-drive', bpm: 160.36, t0: 0.194, duree: 203.5, sono: 0 },
  { f: 'electro-n-dimensions', titre: 'n-Dimensions', auteur: 'Matthew Pablo', licence: BY3, page: OGA + 'space-dimensions-techno-version', bpm: 137, t0: 0.001, duree: 126.5 },
  { f: 'electro-high-technologic-beat-explosion', titre: 'High Technologic Beat Explosion', auteur: 'Loyalty Freak Music', licence: ZERO, page: IA + 'ROBOTDANCE', bpm: 140, t0: 0.417, duree: 221.4 },
  { f: 'electro-neon-city', titre: 'Neon City', auteur: 'Bogart VGM', licence: BY, page: OGA + 'neon-city', bpm: 170, t0: 0.31, duree: 141.1 },
  { f: 'electro-night-rave', titre: 'Night Rave', auteur: 'Jason Shaw', licence: BY, page: ANX + 'dance', bpm: 138, t0: 0.399, duree: 89.9 },
  { f: 'rock-four-grown-men-in-a-garage', titre: 'Four Grown Men In A Garage', auteur: 'John Bartmann', licence: ZERO, page: FMA + 'John_Bartmann/sounds-like-a-dad-band/four-grown-men-in-a-garage/', bpm: 190.01, t0: 0.148, duree: 115.7 },
  { f: 'rock-weekend-cowboys', titre: 'Weekend Cowboys', auteur: 'John Bartmann', licence: ZERO, page: FMA + 'John_Bartmann/sounds-like-a-dad-band/weekend-cowboys/', bpm: 192.01, t0: 0.1, duree: 164.4 },
  { f: 'rock-malt-shop-bop', titre: 'Malt Shop Bop', auteur: 'Kevin MacLeod', licence: BY, page: INC + 'USUAN1100496', bpm: 146.01, t0: 0.029, duree: 165.2 },
  { f: 'rock-surf-shimmy', titre: 'Surf Shimmy', auteur: 'Kevin MacLeod', licence: BY, page: INC + 'USUAN1700018', bpm: 169.96, t0: 0.13, duree: 117.1 },
  { f: 'rock-long-range-desert-group', titre: 'Long Range Desert Group', auteur: 'El Patapsco', licence: BY25, page: IA + 'ElPatapscoYamanoteLine', bpm: 138.1, t0: 0.211, duree: 159.6, sono: 0 },
  { f: 'rock-bulletproof-bully', titre: 'Bulletproof Bully', auteur: 'El Patapsco', licence: BY25, page: IA + 'ElPatapscoYamanoteLine', bpm: 145.94, t0: 0.328, duree: 150.7, sono: 0 },
  { f: 'rock-don-salluste-a-buckingham', titre: 'Don Salluste à Buckingham', auteur: 'MrJuan', licence: BY2FR, page: IA + 'jamendo-122448', bpm: 140, t0: 0.012, duree: 164.3 },
  { f: 'rock-a-conversation-with-saul', titre: 'A Conversation with Saul', auteur: 'Matthew Pablo', licence: BY3, page: OGA + 'a-conversation-with-saul-jazzblues-shuffle', bpm: 90, t0: 0.536, duree: 96.0 },
  { f: 'rock-crazy-glue', titre: 'Crazy Glue (Instrumental)', auteur: 'Josh Woodward', licence: BY3, page: IA + 'jamendo-117652', bpm: 133.02, t0: 0.152, duree: 163.3 },
  { f: 'rock-dirt-road-traveler', titre: 'Dirt Road Traveler', auteur: 'Jason Shaw', licence: BY, page: ANX + 'country', bpm: 150, t0: 0.234, duree: 133.4 },
  { f: 'rock-steel-commander', titre: 'Steel Commander', auteur: 'vitalezzz', licence: ZERO, page: OGA + 'steel-commander', bpm: 107, t0: 0.016, duree: 134.6, sono: 0 },
  { f: 'rock-rock-theme', titre: 'Rock Theme', auteur: 'Alexandr Zhelanov', licence: BY, page: OGA + 'rocktheme', bpm: 170, t0: 0.001, duree: 101.6, sono: 0 },
  { f: 'rock-snow-rock', titre: 'Snow Rock', auteur: 'VocalMix', licence: BY3, page: OGA + 'snow-rocks', bpm: 200, t0: 0.018, duree: 195.5, sono: 0 },
  { f: 'rock-lark', titre: 'Lark', auteur: 'Kistol', licence: ZERO, page: OGA + 'lark', bpm: 200, t0: 0.291, duree: 158.6, sono: 0 },
];
for (const m of MORCEAUX) {
  m.genre = m.f.slice(0, m.f.indexOf('-'));
  // le pas des danseurs (portes.js) et des lumières : le temps, ramené sous 150 (une valse musette à 185 : 92,5 pas)
  let p = m.bpm; while (p > 150) p /= 2; m.pas = p;
}
// Les stations de la radio, dans l'ordre où l'on passe de l'une à l'autre (puis la radio coupée). « Radio Sarment », la
// station d'origine, a été retirée le 26/12/2026 (Teddy : « tu peux virer la radio sarment et laisser les 3 autres ») : ses
// airs composés en code (audio.js) ne jouent plus que si les fichiers ne viennent pas, sous le nom de la station choisie.
export const STATIONS = [
  { id: 'musette', nom: 'Sarment Musette', sous: 'Valses, polkas et bal folk' },
  { id: 'electro', nom: 'Sarment Électro', sous: 'Ça disco dans les vignes' },
  { id: 'rock', nom: 'Sarment Rock', sous: 'Du rock au tracteur' },
];
// les airs originaux, composés en code pour le jeu (audio.js) : les crédits les nomment aussi
export const ORIGINAUX = ['Valse du Clos', 'Polka des sarments', 'Noël au Clos', 'Le Bal du Clos'];

// Où sont les fichiers : à côté de la page sur GitHub Pages, sur Cloudflare Pages (28/12/2026) et sur le serveur d'essai (npm run serve) ; ailleurs, à
// l'adresse publique ; null : pas de fichiers (un banc d'essai, sauf s'il en donne une)
const PUBLIQUE = 'https://professeurt.github.io/Solugame/musique/';
let baseForcee;
export function base() {
  if (baseForcee !== undefined) return baseForcee;
  if (typeof navigator !== 'undefined' && navigator.webdriver) return null;
  const p = location.protocol, h = location.hostname;
  return (p === 'http:' || p === 'https:') && (/\.github\.io$|(^|\.)tournee-generale[a-z0-9-]*\.pages\.dev$|^jeu\.vitisoft\.fr$/.test(h) || h === 'localhost' || h === '127.0.0.1') ? 'musique/' : PUBLIQUE;
}
export function forcerBase(b) { baseForcee = b; }

// un son muet de 10 ms (WAV), pour déverrouiller l'élément audio pendant un geste (iOS ne laisse jouer un élément audio
// qu'après un premier play() dans un geste) ; aucune requête : un blob
let muet = null;
function silence() {
  if (muet) return muet;
  const n = 80, b = new Uint8Array(44 + n), v = new DataView(b.buffer), s = (o, t) => { for (let i = 0; i < t.length; i++) b[o + i] = t.charCodeAt(i); };
  s(0, 'RIFF'); v.setUint32(4, 36 + n, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); s(36, 'data'); v.setUint32(40, n, true);
  b.fill(128, 44);
  return (muet = URL.createObjectURL(new Blob([b], { type: 'audio/wav' })));
}

/* Le tirage : tous les morceaux d'un genre passent avant qu'un seul revienne, même d'une partie à l'autre. Ce qui reste à
   passer est gardé dans le navigateur, un ordre pour la radio et un pour la sono ({ radio: { rock: [les fichiers] } }) ; un
   morceau n'en sort que quand on l'entend commencer. Épuisé, l'ordre est tiré à nouveau : jamais deux fois de suite le même
   morceau, ni le même auteur tant qu'on peut l'éviter. sono : 0, un morceau que la sono ne passe pas. */
const CLE_ORDRE = 'tournee-generale-airs';
function lireOrdre(qui) {
  const r = {};
  try {
    const o = JSON.parse(localStorage.getItem(CLE_ORDRE))[qui];
    for (const { id } of STATIONS) if (Array.isArray(o[id])) r[id] = [...new Set(o[id])].map(f => MORCEAUX.find(m => m.f === f && m.genre === id && !(qui === 'sono' && m.sono === 0))).filter(Boolean);
  } catch (_) { /* rien de gardé, ou illisible : on tire */ }
  return r;
}
function garderOrdre(qui, ordre) {
  try {
    let o = null;
    try { o = JSON.parse(localStorage.getItem(CLE_ORDRE)); } catch (_) { /* illisible : refait */ }
    if (!o || typeof o !== 'object' || Array.isArray(o)) o = {};
    o[qui] = {}; for (const { id } of STATIONS) if (ordre[id]) o[qui][id] = ordre[id].map(m => m.f);
    localStorage.setItem(CLE_ORDRE, JSON.stringify(o));
  } catch (_) { /* navigation privée */ }
}
export function tirer(genre, dernier, sono = false) {
  const p = MORCEAUX.filter(m => m.genre === genre && !(sono && m.sono === 0)), o = [];
  for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  for (let avant = dernier; p.length;) {
    // l'auteur qui a le plus de morceaux encore à passer d'abord, s'il en reste plus de la moitié (sinon ils se suivraient à la fin)
    const n = a => p.filter(m => m.auteur === a).length, autre = m => !avant || m.auteur !== avant.auteur;
    let i = p.findIndex(m => autre(m) && n(m.auteur) * 2 > p.length);
    if (i < 0) i = p.findIndex(autre);
    if (i < 0) i = p.findIndex(m => m !== avant);
    o.push(avant = p.splice(Math.max(0, i), 1)[0]);
  }
  return o;
}

/* Un lecteur : un élément audio branché sur le contexte audio du jeu (sa sortie : this.g, un gain), qui joue les morceaux
   d'un genre l'un après l'autre (le tirage ci-dessus ; qui : 'radio' ou 'sono'). etat : 'vide' (aucun fichier), 'charge'
   (demandé, pas encore entendu), 'joue', 'pause' ; quand un morceau commence (la première fois qu'on l'entend), debut(m) ;
   quand le fichier ne vient pas (erreur, ou rien au bout de 12 s), echec(). limite : au bout de tant de secondes, le
   morceau s'efface en 3 s et le suivant commence (le bal du soir enchaîne). */
export class Lecteur {
  constructor(ctx, dest, volume, qui = 'radio') {
    this.ctx = ctx; this.el = null; this.g = ctx.createGain(); this.g.gain.value = volume; this.g.connect(dest);
    this.volume = volume; this.genre = null; this.veut = false; this.morceau = null; this.etat = 'vide'; this.limite = 0; this.fondu = 0;
    this.annonce = false; this.qui = qui; this.ordre = lireOrdre(qui); this.dernier = {}; this.tAttente = 0; this.tLache = 0; this.n = 0;
    this.debut = null; this.echec = null;
  }
  creer() {
    if (this.el) return this.el;
    const el = this.el = new Audio();
    el.preload = 'none'; el.crossOrigin = 'anonymous';
    this.ctx.createMediaElementSource(el).connect(this.g);
    el.addEventListener('playing', () => {
      if (!this.morceau || this.etat === 'vide') return;
      clearTimeout(this.tAttente); this.etat = 'joue';
      if (!this.annonce) {
        this.annonce = true; this.n++;
        const m = this.morceau, o = this.ordre[m.genre], i = o ? o.indexOf(m) : -1;
        this.dernier[m.genre] = m;
        if (i >= 0) { o.splice(i, 1); if (!o.length) this.ordre[m.genre] = tirer(m.genre, m, this.qui === 'sono'); garderOrdre(this.qui, this.ordre); }
        if (this.debut) this.debut(m);
      }
    });
    el.addEventListener('ended', () => { if (this.morceau && this.etat !== 'vide') { this.morceau = null; this.etat = 'vide'; if (this.veut) this.suivant(); } });
    el.addEventListener('error', () => { if (this.morceau && el.getAttribute('src') !== muet) this.rate(); });
    return el;
  }
  // pendant un geste du joueur (audio.js : demarrer, le premier toucher) : un play() muet, sans rien demander au réseau
  deverrouiller() {
    const el = this.creer(), m = silence();
    if (this.morceau) return;
    if (el.getAttribute('src') !== m) el.src = m;
    const p = el.play();
    if (p) p.then(() => { if (!this.morceau) el.pause(); }, () => {});
  }
  url(m) { return base() + m.f + '.mp3'; }
  // jouer le genre voulu (à appeler aussi souvent qu'on veut) : un autre genre attend la fin du morceau en cours ; force :
  // changer de morceau tout de suite (une autre station, le bal qui commence)
  jouer(genre, limite = 0, force = false) {
    const autre = genre !== this.genre;
    this.limite = limite; this.veut = true; this.genre = genre;
    if (force || this.etat === 'vide' || (autre && this.etat === 'pause')) return this.suivant();
    if (this.etat === 'pause') this.reprendre();
  }
  suivant() {
    const g = this.genre, el = this.creer();
    clearTimeout(this.tLache); clearTimeout(this.tAttente); this.fondu = 0;
    if (!g || !this.veut || base() === null) return this.lacher();
    // le premier qui reste à passer (il ne sort de l'ordre qu'en commençant : l'événement playing)
    let o = this.ordre[g];
    if (!o || !o.length) o = this.ordre[g] = tirer(g, this.dernier[g], this.qui === 'sono');
    const m = this.morceau = o[0];
    this.annonce = false; this.etat = 'charge';
    this.g.gain.cancelScheduledValues(this.ctx.currentTime); this.g.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    el.src = this.url(m);
    this.lire();
    this.tAttente = setTimeout(() => { if (this.etat === 'charge') this.rate(); }, 12000);
  }
  lire() {
    const p = this.el.play();
    if (p) p.catch(e => { if (e && e.name === 'NotAllowedError' && this.morceau) this.etat = 'pause'; }); // (pas encore de geste : au prochain toucher)
  }
  // se taire : en pause ; 20 s sans reprendre, le fichier est lâché (plus rien ne se charge)
  arreter() {
    this.veut = false;
    if (!this.el || this.etat === 'vide') return;
    clearTimeout(this.tAttente);
    if (this.etat === 'charge') return this.lacher();
    this.el.pause(); this.etat = 'pause';
    clearTimeout(this.tLache); this.tLache = setTimeout(() => this.lacher(), 20000);
  }
  reprendre() {
    if (this.etat !== 'pause' || !this.morceau) return;
    if (this.fondu) return this.suivant(); // (arrêté pendant qu'il s'effaçait : le suivant)
    clearTimeout(this.tLache); this.etat = 'charge'; this.lire();
    this.tAttente = setTimeout(() => { if (this.etat === 'charge') this.rate(); }, 12000);
  }
  lacher() {
    clearTimeout(this.tLache); clearTimeout(this.tAttente);
    this.morceau = null; this.etat = 'vide';
    if (this.el && this.el.getAttribute('src')) { this.el.pause(); this.el.removeAttribute('src'); this.el.load(); }
  }
  // (le morceau qui ne vient pas passe au bout de l'ordre : au prochain essai, un autre)
  rate() { const m = this.morceau, o = m && this.ordre[m.genre]; if (o && o[0] === m) o.push(o.shift()); this.lacher(); this.veut = false; if (this.echec) this.echec(); }
  // la page cachée, le son coupé : en pause, sans lâcher le fichier ; puis reprendre
  suspendre(oui) {
    if (!this.el || !this.morceau) return;
    if (oui) { if (this.etat === 'joue' || this.etat === 'charge') { clearTimeout(this.tAttente); this.el.pause(); this.etat = 'suspendu'; } }
    else if (this.etat === 'suspendu') { this.etat = 'pause'; this.reprendre(); }
  }
  // à appeler souvent : le bal enchaîne (limite) ; renvoie où l'on en est du morceau, en pas (ou NaN s'il ne joue pas)
  tic() {
    const m = this.morceau;
    if (!m || this.etat !== 'joue') return NaN;
    const t = this.el.currentTime;
    if (this.limite && !this.fondu && t > this.limite && t < m.duree - 8) {
      this.fondu = 1; const c = this.ctx.currentTime;
      this.g.gain.setValueAtTime(this.volume, c); this.g.gain.linearRampToValueAtTime(0, c + 3);
      this.tAttente = setTimeout(() => { if (this.morceau === m) this.suivant(); }, 3000);
    }
    return (t - m.t0) * m.pas / 60;
  }
}
