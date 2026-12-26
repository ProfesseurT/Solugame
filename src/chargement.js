// La barre de chargement de l'accueil (Teddy, 12/12/2026 : « barre de chargement au début pour éviter d'attendre pour
// rien »). Avant, le bouton restait grisé sans rien dire pendant que le monde se construisait d'un bloc (2 s sur un Mac,
// 5,6 s au processeur ralenti quatre fois), la page figée.
//
// La barre est le fond du grand bouton : elle se remplit de la couleur du bouton, puis il dit « Jouer ». Avant que le script
// ne tourne (le téléchargement, la lecture du moteur), une animation CSS l'amorce (index.html). Ensuite :
// - la construction est découpée en étapes (monde.js : construireMonde est un générateur qui s'arrête avant chaque morceau ;
//   main.js : demarrer, une fonction asynchrone) ; à chaque étape, on rend la main au navigateur s'il y a plus de 150 ms
//   qu'on ne l'a pas fait (chaque fois coûte une image) : il affiche le nom de ce qui se construit ;
// - entre deux, la barre avance toute seule : une transition de `transform`, jouée par le compositeur, qui continue pendant
//   que le script construit (la page est figée, pas la barre). Elle vise la fin de la phase en cours (le script, puis les
//   shaders, puis les gens du bourg), au rythme de l'appareil : le temps prévu (PROFIL) multiplié par ce que les étapes
//   déjà faites ont pris de plus ou de moins que prévu. Jamais en arrière, jamais de saut.
// - prête (les shaders compilés, le bourg peuplé, une image dessinée) : la barre finit, le bouton s'allume. Toucher
//   « Jouer » ou une mission avant : « Ça démarre dès que c'est prêt », et ça démarre (main.js : demarrerPartie).
import { $ } from './outils.js';
import { CHARGEMENT as TX } from './textes.js';

// Le temps de chaque étape (ms depuis le début du script, main.js T0), mesuré sur un Mac M1 (12/12/2026, 390 x 844, pauses
// comprises ; CL.mesures.etapes le redonne). Les trois phases finissent à 'ombres' (le script fini, les shaders partent), 'gens' (les
// shaders prêts) et 'pret' (le bourg peuplé).
const PROFIL = {
  maquette: 32, amorce: 34, terrain: 40, routes: 95, vignes: 105, batiments: 115, restaurateurs: 145, 'bourg-sud': 150, ecole: 315, chateau: 345,
  arbres: 375, details: 445, entrepot: 445, zone: 450, quartier: 540, tunnel: 610, cooperative: 660, velos: 780, hameau: 785,
  fusion: 845, herbes: 1045, carte: 1130, vehicules: 1165, finitions: 1260, ombres: 1415, gens: 1755, pret: 2205,
};
const FINS = ['ombres', 'gens', 'pret'];
// où est la barre à chaque étape : 8 % d'amorce (index.html), puis le profil
const AMORCE = 0.08, part = nom => AMORCE + (1 - AMORCE) * PROFIL[nom] / PROFIL.pret;
// Rendre la main pas plus souvent que toutes les 250 ms : chaque fois, le navigateur dessine une image de l'accueil (et
// en profite pour ramasser la mémoire). Mesuré au processeur ralenti quatre fois (12/12/2026, quatre essais de chaque) : le
// script fini à 4,6 à 4,9 s sans rendre la main, 4,5 à 5,7 s en la rendant toutes les 250 ou 400 ms ; l'écart est dans le
// bruit de la machine.
const MAIN_TOUS_LES = 250; // ms : rendre la main au navigateur pas plus souvent (une image chaque fois)

// rend la main au navigateur jusqu'après la prochaine image (dans un cadre caché, sans images : 60 ms au plus)
const uneImage = () => new Promise(ok => {
  let f = 0;
  const suite = () => { if (!f) { f = 1; setTimeout(ok, 0); } };
  requestAnimationFrame(suite); setTimeout(suite, 60);
});

export class Chargement {
  constructor(T0) {
    this.T0 = T0; this.bouton = $('jouer'); this.b = $('charge-b'); this.t = $('charge-s');
    this.vus = {}; this.k = 1; this.fin = false; this.attente = false; this.derniere = performance.now(); this.phase = 0;
    // la barre reprend où l'amorce CSS l'a menée (sa transformation lue), sans saut
    const m = getComputedStyle(this.b).transform, a = m && m.startsWith('matrix(') ? parseFloat(m.slice(7)) : 0;
    this.b.style.animation = 'none'; this.b.style.transform = `scaleX(${a})`;
    void getComputedStyle(this.b).transform; // (lu : la transition part de là)
    this.p = a;
  }
  // une étape : nom (PROFIL) de ce qui vient ; rend la main au navigateur s'il le faut (à attendre : await)
  etape(nom) {
    if (this.fin || !(nom in PROFIL)) return null;
    const t = performance.now() - this.T0, prevu = PROFIL[nom];
    this.vus[nom] = Math.round(t);
    // le rythme de l'appareil : ce que les étapes faites ont pris, au regard du profil (après 60 ms prévues, pour ne pas
    // juger sur le bruit du départ ; borné : une étape lente ne fait pas croire à un appareil dix fois plus lent)
    if (prevu > 60 && this.phase === 0) this.k = Math.min(8, Math.max(0.5, t / prevu));
    while (this.phase < FINS.length - 1 && PROFIL[FINS[this.phase]] <= prevu) this.phase++;
    // Après le script, la compilation des shaders (sur la carte graphique) et les gens du bourg suivent moins le rythme du
    // processeur (au processeur ralenti quatre fois : 0,35 s et 0,9 s, contre 0,34 et 0,45 s) : la racine du rythme, et
    // une barre qui ralentit en approchant du but au lieu de s'y arrêter net.
    const vise = FINS[this.phase], apres = this.phase > 0, reste = Math.max(0, PROFIL[vise] - prevu) * (apres ? Math.sqrt(this.k) * 1.4 : this.k);
    this.viser(part(vise), reste, apres ? 'cubic-bezier(.25,.6,.45,1)' : 'linear');
    if (!this.attente) this.t.textContent = TX.etapes[nom];
    if (performance.now() - this.derniere < MAIN_TOUS_LES) return null;
    this.derniere = performance.now();
    return uneImage().then(() => { this.derniere = performance.now(); });
  }
  viser(p, ms, courbe = 'linear') {
    if (p <= this.p + 1e-4) return;
    this.p = p;
    this.b.style.transition = `transform ${Math.max(60, Math.round(ms))}ms ${courbe}`;
    this.b.style.transform = `scaleX(${p.toFixed(4)})`;
  }
  // toucher « Jouer » ou une mission avant que tout soit prêt
  attendre() { this.attente = true; this.t.textContent = TX.attente; }
  // tout est prêt : la barre finit, le bouton s'allume (fait : ce qui suit, une fois la barre pleine)
  finir(fait) {
    if (this.fin) return;
    this.vus.pret = Math.round(performance.now() - this.T0);
    this.fin = true; this.p = 1;
    this.b.style.transition = 'transform 220ms ease-out'; this.b.style.transform = 'scaleX(1)';
    setTimeout(() => { this.bouton.classList.remove('charge'); this.bouton.removeAttribute('aria-busy'); fait?.(); }, 240);
  }
}
