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

const lire = () => { try { const o = JSON.parse(localStorage.getItem(CLE)); if (o && o.v === 1) return o; } catch (_) { /* illisible, ou interdit */ } return { v: 1, joueur: '', prenom: '', email: '', inscrit: false, questions: {} }; };
const D = lire();
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(D)); } catch (_) { /* navigation privée */ } };
let tard = false; // (passée pour cette visite)
try { tard = !!sessionStorage.getItem(TARD); } catch (_) { /* interdit */ }

// Les questions entre deux missions parlent du domaine (registre, étiquettes, DRM) : pas à ceux dont le métier, choisi dans la
// liste du formulaire, n'en a pas (métier inconnu, sans inscription : on demande, c'est passable)
const SANS_DOMAINE = /^(œnologue|caviste|fournisseur|formation|rien à voir)/i;

// la réponse à un champ de Tally, en texte (une valeur, ou une liste)
const texte = f => [].concat(f?.answer?.value ?? '').map(String).join(' ').trim();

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
        const de = t => texte(champs.find(f => f.type === t)), prenom = texte(champs.find(f => /^pr.nom$/i.test(f.title)));
        D.inscrit = true; D.prenom = prenom.slice(0, 40); D.email = de('INPUT_EMAIL'); D.metier = texte(champs.find(f => /m.tier/i.test(f.title))).slice(0, 80); garder();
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
    f.src = `${TALLY}/embed/${formulaire}?` + new URLSearchParams({ hideTitle: 1, alignLeft: 1, transparentBackground: 1, formEventsForwarding: 1, joueur: D.joueur, source: 'jeu-tournee-generale', ...champs });
    cadre.replaceChildren(f);
    const ecoute = e => {
      if (e.origin !== TALLY || e.source !== f.contentWindow || typeof e.data !== 'string' || !e.data.includes('Tally.')) return;
      let m; try { m = JSON.parse(e.data); } catch (_) { return; }
      if (m.payload?.formId !== formulaire) return;
      if (m.event === 'Tally.FormLoaded') { clearTimeout(this.minuterie); cadre.classList.remove('attend'); }
      else if (m.event === 'Tally.FormSubmitted') recu(m.payload.fields || []);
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
