// L'inscription au démarrage et la question entre deux missions (Teddy, 23/12/2026 : « un menu d'inscription avec Tally, ultra
// simple »). Deux formulaires Tally, affichés dans une carte du jeu (index.html : #inscription) :
// - avant la première partie : prénom, nom, email, métier (le personnage se choisit dans le jeu) ; on peut jouer sans s'inscrire (redemandé à la
//   prochaine visite) ;
// - quand on ferme la carte de fin d'une mission : une question sur ses outils, une seule fois par mission, qu'on peut passer.
// Tally prévient la page par des messages (Tally.FormLoaded, Tally.FormSubmitted). Rien de Tally n'est chargé avant que le
// joueur touche « Jouer ». S'il ne répond pas (hors ligne, bloqué), on joue quand même : jamais de joueur coincé.
import { INSCRIPTION as T } from './textes.js';
import { SAUVE } from './sauvegarde.js';

const TALLY = 'https://tally.so', FORMULAIRES = { inscription: 'WJ0pGk', question: 'aOGrbX' };
// (les deux formulaires publiés le 23/12/2026) false : plus d'inscription ni de questions, sauf à l'adresse ?inscription
const OUVERTE = true;
const SITES = ['professeurt.github.io', 'localhost', '127.0.0.1']; // (ailleurs, l'Artifact d'essai par exemple : rien)
const CLE = 'tournee-generale-inscription', TARD = 'tournee-generale-inscription-tard', ATTENTE = 12000;
const $ = id => document.getElementById(id);

const force = new URLSearchParams(location.search).has('inscription'); // ?inscription : la revoir, même déjà inscrit
// (un navigateur piloté, les bancs d'essai : rien, sauf ?inscription)
const actif = SITES.includes(location.hostname) && !SAUVE.essai && (force || (OUVERTE && !navigator.webdriver));

// (relu du navigateur : une donnée comme une autre ; chaque champ remis à sa forme, des textes courts, sinon une valeur abîmée
// arrêtait le jeu à la fin d'une mission, questionPour)
const court = (x, n) => (typeof x === 'string' ? x.slice(0, n) : '');
const lire = () => {
  let o = null; try { o = JSON.parse(localStorage.getItem(CLE)); } catch (_) { /* illisible, ou interdit */ }
  if (!o || typeof o !== 'object' || Array.isArray(o) || o.v !== 1) o = {};
  const q = o.questions && typeof o.questions === 'object' && !Array.isArray(o.questions) ? o.questions : {}, questions = {};
  for (const k of Object.keys(T.questions)) if (q[k] === true) questions[k] = true;
  return { v: 1, joueur: court(o.joueur, 16).replace(/[^a-z0-9]/gi, ''), prenom: court(o.prenom, 40), email: court(o.email, 200), metier: court(o.metier, 80), inscrit: o.inscrit === true, questions };
};
const D = lire();
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(D)); } catch (_) { /* navigation privée */ } };
let tard = false; // (passée pour cette visite)
try { tard = !!sessionStorage.getItem(TARD); } catch (_) { /* interdit */ }

// Les questions entre deux missions parlent du domaine (registre, étiquettes, DRM) : pas à ceux dont le métier, choisi dans la
// liste du formulaire, n'en a pas (métier inconnu, sans inscription : on demande, c'est passable)
const SANS_DOMAINE = /^(œnologue|caviste|fournisseur|formation|rien à voir)/i;

// la réponse à un champ de Tally, en texte (une valeur, ou une liste)
// (ce que dit Tally est une donnée : un texte, coupé ; il ne s'affiche que par textContent et ne part que dans une adresse encodée)
const texte = f => { try { return [].concat(f?.answer?.value ?? '').slice(0, 8).map(String).join(' ').trim().slice(0, 200); } catch (_) { return ''; } };
const titreDe = f => (typeof f.title === 'string' ? f.title : '');

export const inscription = {
  ouverte: false,
  aDemander() { return actif && !this.ouverte && !tard && (force || !D.inscrit); },
  questionPour(mission) { return actif && !SANS_DOMAINE.test(D.metier || '') && !this.ouverte && !!T.questions[mission] && !D.questions[mission]; },

  // l'inscription ; fin() est toujours appelé par un geste du joueur (le son et le plein écran en ont besoin)
  demander(fin) {
    const passer = () => { tard = true; try { sessionStorage.setItem(TARD, '1'); } catch (_) { /* interdit */ } fin(); };
    this.montrer(T.debut, FORMULAIRES.inscription, {}, {
      passer,
      recu: champs => {
        const de = t => texte(champs.find(f => f.type === t)), prenom = texte(champs.find(f => /^pr.nom$/i.test(titreDe(f))));
        D.inscrit = true; D.prenom = prenom.slice(0, 40); D.email = de('INPUT_EMAIL'); D.metier = texte(champs.find(f => /m.tier/i.test(titreDe(f)))).slice(0, 80); garder();
        this.message(T.debut.merci(D.prenom), T.debut.suite, T.debut.bouton, () => { tard = true; fin(); });
      },
    });
  },

  // la question d'après une mission ; répondue ou passée, elle ne revient pas
  questionner(mission, fin) {
    const faite = () => { D.questions[mission] = true; garder(); fin(); };
    this.montrer({ ...T.question, texte: T.questions[mission] }, FORMULAIRES.question, { mission, prenom: D.prenom, email: D.email }, {
      passer: faite,
      recu: () => { D.questions[mission] = true; garder(); this.message(T.question.merci, '', T.question.bouton, fin); },
    });
  },

  montrer(X, formulaire, champs, { passer, recu }) {
    if (!D.joueur) { D.joueur = Math.random().toString(36).slice(2, 10); garder(); } // (relie l'inscription et les réponses)
    this.ouverte = true; $('accueil').inert = true; // (rien derrière la carte ne prend le clavier)
    const boite = $('inscription'), cadre = $('ins-cadre'), f = document.createElement('iframe');
    $('ins-sur').textContent = X.sur; $('ins-titre').textContent = X.titre; $('ins-texte').textContent = X.texte; $('ins-texte').hidden = !X.texte;
    $('ins-suite').hidden = true; $('ins-tard').hidden = !X.tard; $('ins-tard').textContent = X.tard || ''; // (l'inscription n'a pas de « plus tard » : on ne joue pas sans ; une question se passe)
    cadre.hidden = false; cadre.className = 'attend'; cadre.classList.toggle('court', formulaire === FORMULAIRES.question);
    f.title = X.titre;
    // Le cadre de Tally, au plus juste : ses scripts, son formulaire, son origine (ses messages sont reconnus à elle), le lien
    // des données dans un nouvel onglet ; pas le droit de changer l'adresse de la page du jeu, ni caméra, ni micro, ni position
    f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox');
    f.setAttribute('allow', 'camera \'none\'; microphone \'none\'; geolocation \'none\'; payment \'none\'');
    f.referrerPolicy = 'strict-origin';
    f.src = `${TALLY}/embed/${formulaire}?` + new URLSearchParams({ hideTitle: 1, alignLeft: 1, transparentBackground: 1, formEventsForwarding: 1, joueur: D.joueur, source: 'jeu-tournee-generale', ...champs });
    cadre.replaceChildren(f);
    const ecoute = e => {
      if (e.origin !== TALLY || e.source !== f.contentWindow || typeof e.data !== 'string' || !e.data.includes('Tally.')) return;
      let m; try { m = JSON.parse(e.data); } catch (_) { return; }
      if (!m || typeof m !== 'object' || m.payload?.formId !== formulaire) return;
      if (m.event === 'Tally.FormLoaded') { clearTimeout(this.minuterie); cadre.classList.remove('attend'); }
      else if (m.event === 'Tally.FormSubmitted') recu((Array.isArray(m.payload.fields) ? m.payload.fields.slice(0, 40) : []).filter(f => f && typeof f === 'object'));
    };
    addEventListener('message', ecoute);
    this.nettoyer = () => { removeEventListener('message', ecoute); clearTimeout(this.minuterie); cadre.replaceChildren(); };
    this.minuterie = setTimeout(() => this.message(T.panne.titre, T.panne.texte, T.panne.bouton, passer), ATTENTE);
    $('ins-tard').onclick = () => this.fermer(passer);
    boite.hidden = false; boite.scrollTop = 0;
  },

  // le formulaire laisse la place à un mot et un bouton
  message(titre, texte, bouton, suite) {
    this.nettoyer();
    $('ins-titre').textContent = titre; $('ins-texte').textContent = texte; $('ins-texte').hidden = !texte;
    $('ins-cadre').hidden = true; $('ins-tard').hidden = true;
    const b = $('ins-suite'); b.textContent = bouton; b.hidden = false; b.onclick = () => this.fermer(suite); b.focus({ preventScroll: true });
  },
  fermer(suite) { this.nettoyer(); $('inscription').hidden = true; this.ouverte = false; $('accueil').inert = false; suite(); },
};
