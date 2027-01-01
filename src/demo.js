// « Demander une démonstration » (01/01/2027, Teddy : « tu vas créer un tally juste pour ça, intégré au jeu ») : un
// formulaire Tally (espace Solucorp, `DEMO_TALLY` : textes.js) dans une carte du jeu (index.html : #demo), sur le modèle de
// l'inscription (inscription.js : le même cadre en bac à sable, les mêmes messages). Le bouton est dans « À propos », sur
// la dernière carte du jeu et à la borne des bureaux de Solumatic ; le champ caché `source` dit d'où l'on vient (a-propos,
// fin, borne), `joueur` l'identifiant de l'inscription s'il existe (on n'en crée pas).
// Où : la carte sur les adresses du jeu (SITES) ; ailleurs (l'Artifact d'essai, dont la politique refuse le cadre), le
// bouton ouvre le formulaire dans un nouvel onglet ; dans un navigateur piloté (les bancs), pas de bouton du tout, sauf
// ?demo sur une adresse du jeu (les bancs remplacent alors Tally par une fausse page : rien n'est envoyé).
// Rien de Tally n'est chargé avant qu'on ouvre la carte. Envoyé : un mot de merci, et l'on reprend le jeu. Tally muet
// pendant 12 s : on le dit, avec le lien du formulaire.
import { DEMO as T, DEMO_TALLY } from './textes.js';
import { TALLY, SITES, cadreTally, ecouterTally, joueurConnu } from './inscription.js';
import { mesurer } from './mesure.js';

const ATTENTE = 12000, SOURCES = ['a-propos', 'fin', 'borne'];
const $ = id => document.getElementById(id);
const ici = SITES.includes(location.hostname);
const pilote = !!navigator.webdriver && !(ici && new URLSearchParams(location.search).has('demo'));
const visible = !!DEMO_TALLY && !pilote, dedans = visible && ici;
let branche = false, cours = null;

const champs = source => { const j = joueurConnu(); return { source: SOURCES.includes(source) ? source : 'jeu', ...(j ? { joueur: j } : {}) }; };

export const demo = {
  visible, dedans,
  get ouverte() { const D = $('demo'); return !!D && D.open; },
  // le formulaire dans un onglet (hors des adresses du jeu ; le secours quand le cadre ne répond pas)
  adresse(source) { return `${TALLY}/r/${DEMO_TALLY}?` + new URLSearchParams(champs(source)); },
  // un lien du jeu devient le bouton : caché si rien à montrer ; la carte ici, l'onglet ailleurs. apres(envoyee) : à la
  // fermeture de la carte
  bouton(a, source, apres) {
    a.hidden = !visible; if (!visible) return a;
    a.textContent = T.bouton; a.href = this.adresse(source); a.target = '_blank'; a.rel = 'noopener';
    a.addEventListener('click', e => { if (dedans) { e.preventDefault(); this.ouvrir(source, apres); } else mesurer('demo-ouverte', { source }); });
    return a;
  },
  ouvrir(source, apres) {
    const D = $('demo'); if (!dedans || !D || D.open) return;
    if (!branche) {
      branche = true;
      // (rien de ce qu'on y fait ne descend au jeu : controles.js écoute la page)
      for (const t of ['keydown', 'keyup', 'pointerdown', 'pointermove', 'pointerup', 'wheel', 'contextmenu']) D.addEventListener(t, e => e.stopPropagation());
      $('demo-fermer').addEventListener('click', () => D.close());
      $('demo-suite').addEventListener('click', () => D.close());
      D.addEventListener('close', () => { const c = cours; cours = null; if (c) { c.ranger(); if (c.apres) c.apres(c.envoyee); } });
    }
    const cadre = $('demo-cadre'), f = cadreTally(DEMO_TALLY, T.titre, champs(source));
    $('demo-h').textContent = T.titre; $('demo-texte').textContent = ''; $('demo-texte').hidden = true;
    $('demo-suite').hidden = true; $('demo-lien').hidden = true; $('demo-fermer').hidden = false; $('demo-fermer').textContent = T.fermer;
    cadre.hidden = false; cadre.className = 'attend'; cadre.replaceChildren(f);
    const c = cours = { apres, envoyee: false, minuterie: 0, sourd: null, ranger() { this.sourd(); clearTimeout(this.minuterie); cadre.replaceChildren(); } };
    const dire = (X, fini) => {
      c.sourd(); clearTimeout(c.minuterie); cadre.replaceChildren(); cadre.hidden = true;
      $('demo-h').textContent = X.titre; $('demo-texte').textContent = X.texte; $('demo-texte').hidden = false;
      if (fini) { const b = $('demo-suite'); b.textContent = X.bouton; b.hidden = false; $('demo-fermer').hidden = true; b.focus({ preventScroll: true }); }
      else { const l = $('demo-lien'); l.textContent = X.lien; l.href = this.adresse(source); l.hidden = false; }
      D.scrollTop = 0;
    };
    c.sourd = ecouterTally(f, DEMO_TALLY, {
      charge: () => { clearTimeout(c.minuterie); cadre.classList.remove('attend'); },
      recu: () => { if (c.envoyee) return; c.envoyee = true; mesurer('demo-envoyee', { source }); dire(T.merci, true); },
    });
    c.minuterie = setTimeout(() => dire(T.panne, false), ATTENTE);
    D.showModal(); D.scrollTop = 0; $('demo-fermer').focus({ preventScroll: true });
    mesurer('demo-ouverte', { source });
  },
};
