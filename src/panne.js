// Le garde-fou (31/12/2026, l'audit du moteur) : ce qui ne doit jamais laisser le joueur devant une image figée ou un
// « Chargement » sans fin, sans un mot.
// - une erreur dans la boucle (main.js : boucle) : une image ratée de temps en temps ne coupe rien (elle est écrite dans la
//   console, une fois par série) ; SEUIL images ratées de suite, c'est une panne : la partie est enregistrée si le moment
//   est sûr (main.js : sauver), la boucle s'arrête, la carte propose de recharger ;
// - une erreur pendant la construction (main.js : demarrer) : la même carte, au lieu de « Chargement » pour toujours ;
// - la carte graphique reprise par le système (webglcontextlost) : la carte le dit ; « Recharger » s'y ajoute si
//   l'affichage n'est pas revenu au bout de RETOUR ms (revenu, la page se recharge toute seule : main.js).
// La carte est une pièce du jeu (index.html : #panne, un <dialog>) ; elle porte la version de la page (textes.js :
// EMPREINTE, posée par scripts/build.mjs), pour savoir de quelle page vient un retour de joueur.
// Rien ici ne tourne par image : la boucle ne fait que compter (PANNE.n), sans rien allouer.
import { PANNE as T, VERSION, EMPREINTE } from './textes.js';

const SEUIL = 30, RETOUR = 4000;
const $ = id => document.getElementById(id);

export const PANNE = {
  n: 0, // images ratées de suite (remis à zéro par la première image réussie)
  arret: false, // la boucle est arrêtée (une panne)
  sansCarte: false, // la carte graphique est perdue : la boucle n'avance plus rien
  vue: null, // la carte affichée : 'boucle', 'demarrage', 'affichage'
  sauver: null, // (main.js : enregistrer la partie, si le moment est sûr)
  taire: null, // (main.js : couper le son)
  // une image de la boucle a levé une erreur : rend vrai quand c'est une panne (la boucle doit s'arrêter)
  rate(e) {
    if (this.n === 0) console.error('image : ' + (e && e.stack ? e.stack : e));
    if (++this.n < SEUIL || this.arret) return this.arret;
    this.arret = true;
    try { this.sauver?.(); } catch (_) { /* c'est peut-être elle qui tombe : ce qui était enregistré reste */ }
    try { this.taire?.(); } catch (_) { /* tant pis */ }
    this.montrer('boucle');
    return true;
  },
  // la carte : 'boucle' (le jeu s'est arrêté), 'demarrage' (il n'a pas pu démarrer), 'affichage' (la carte graphique perdue)
  montrer(sorte) {
    try {
      const d = $('panne'); if (!d || this.vue === 'boucle' || this.vue === 'demarrage') return;
      this.vue = sorte;
      $('pn-h').textContent = T[sorte].titre; $('pn-t').textContent = T[sorte].texte;
      $('pn-v').textContent = `${VERSION} · ${EMPREINTE}`;
      const b = $('pn-recharger'); b.textContent = T.recharger; b.hidden = sorte === 'affichage';
      b.onclick = () => location.reload();
      d.oncancel = e => e.preventDefault(); // (Échap ne la ferme pas : il n'y a plus rien derrière)
      if (!d.open) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
      if (!b.hidden) b.focus();
    } catch (e) { console.error(e); }
  },
  // le navigateur ne garde rien (sauvegarde.js : refuse ; navigation privée stricte, mémoire pleine, stockage interdit) : le
  // joueur est prévenu une fois, par la bannière du jeu
  prevenu: false,
  stockage(hud) { if (this.prevenu) return; this.prevenu = true; hud.banniere(T.stockage.titre, T.stockage.texte, 7); },
  // la carte graphique reprise : la boucle se tait ; si l'affichage ne revient pas, on propose de recharger
  perdu() {
    this.sansCarte = true; this.montrer('affichage');
    setTimeout(() => { if (this.vue === 'affichage') { $('pn-t').textContent = T.affichage.tard; const b = $('pn-recharger'); b.hidden = false; b.focus(); } }, RETOUR);
  },
};
