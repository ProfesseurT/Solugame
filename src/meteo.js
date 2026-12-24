// La météo d'hiver : un temps par jour, tiré du jour du jeu (le même après « Continuer »), et ce qu'il fait voir : le ciel
// qui se voile (ciel.js lit ETAT), la brume du matin, le givre et la neige posés sur les matières (modeles.js : uGivre,
// uNeige), les flocons autour de la caméra (un seul appel de dessin, tout dans le shader), la buée de la respiration.
// Rien ne touche au jeu : ni la conduite, ni les collisions, ni les tirages au sort.
import * as THREE from 'three';
import { UNI } from './modeles.js';
import { lisse, jourDe, heureDe } from './outils.js';

/* Ce que le temps fait voir, de 0 à 1 (calculé par Meteo.heure, lu par ciel.js, monde.js et main.js) :
   voile (les nuages : 0,25 un beau jour, quelques cumulus ; 1 un ciel bouché), brume (la brume du matin : main.js rapproche
   le brouillard), givre, neige (la couche posée), flocons (ce qui tombe), couvert (ce qui éteint le soleil : ciel.js),
   matin (avant midi : l'aube rosée, pas le crépuscule), type (le temps du jour, pour le dire). */
export const ETAT = { type: 'beau', voile: 0.25, brume: 0, givre: 0, neige: 0, flocons: 0, couvert: 0, matin: false, abri: false }; // (abri : on est dans une pièce éclairée, rendu.js n'y pose pas la teinte de l'heure)
export const TYPES_METEO = ['beau', 'voile', 'brume', 'givre', 'neige'];

/* Le calendrier (le jour 0 est le mardi 8 décembre, outils.js dateJeu ; une partie où tout a tenu) :
   mar 8 beau froid (la tournée) ; mer 9 beau (le traitement : sec, sans vent) ; jeu 10 givre du matin (l'habillage) ;
   ven 11 brume du matin (les invitations) ; sam 12 voilé, la première neige le soir ; dim 13 la neige au matin, elle fond
   vers midi ; lun 14 givre ; mar 15 voilé ; mer 16 neige le matin ; jeu 17 brume ; ven 18 givre (la veille) ; sam 19 beau
   (les portes ouvertes, au sec) ; dim 20 voilé, la neige le soir ; lun 21 la neige au matin (le vin en vrac) ; mar 22 il
   neige (le jeu fini) ; mer 23 beau, sous la neige ; jeu 24 voilé, il neige au réveillon ; ven 25 Noël blanc ; sam 26
   beau ; ensuite la semaine de Noël recommence (du 20 au 26). */
const JOURS_METEO = ['beau', 'beau', 'givre', 'brume', 'voile', 'beau', 'givre', 'voile', 'neige', 'brume', 'givre', 'beau', 'voile', 'beau', 'neige', 'beau', 'voile', 'beau', 'beau'];
// Les chutes de neige : [jour, début, fin (minutes depuis le minuit de ce jour), force des flocons, couche posée, fonte :
// début, fin (minutes depuis le même minuit)]. La couche monte pendant la première moitié de la chute, tient, puis fond.
const CHUTES = [
  [4, 18 * 60 + 30, 26 * 60, 0.8, 1, 34 * 60 + 30, 38 * 60 + 30],   // sam 12 au soir ; fond le dimanche de 10 h 30 à 14 h 30
  [8, 7 * 60 + 30, 11 * 60, 0.6, 0.7, 13 * 60, 16 * 60],            // mer 16 au matin ; fond l'après-midi
  [12, 17 * 60, 25 * 60, 1, 1, 35 * 60, 39 * 60],                   // dim 20 au soir ; fond le lundi de 11 h à 15 h
  [14, 6 * 60, 12 * 60, 0.9, 1, 35 * 60, 40 * 60],                  // mar 22 ; tient jusqu'au mercredi, fond de 11 h à 16 h
  [16, 16 * 60, 26 * 60, 1, 1, 58 * 60, 63 * 60],                   // jeu 24, le réveillon ; Noël blanc ; fond le samedi
];
const CYCLE = [12, 7]; // au-delà du jour 18, la semaine du jour 12 au jour 18 recommence
const rampe = (x, a, b) => lisse((x - a) / (b - a));
const equivalent = j => (j <= CYCLE[0] + CYCLE[1] - 1 ? j : CYCLE[0] + (j - CYCLE[0]) % CYCLE[1]);

/* Le temps à une minute du jeu. sec(j) : vrai les jours où il ne doit rien tomber (main.js : de la veille du traitement au
   surlendemain, Claire dit « il fait sec jusqu'à... » ; la veille et le jour des portes ouvertes) : une chute qui
   commencerait ce jour-là n'a pas lieu, ni sa couche. calme(j) : le jour du traitement et le jour J, ni brume ni givre. */
export function tempsA(minutes, sec = () => false, calme = () => false, o = {}) {
  if (o.force) return forcee(o.force);
  const j0 = jourDe(minutes), h = heureDe(minutes), j = Math.max(0, equivalent(j0)), dj = j0 - j;
  let type = JOURS_METEO[j] || 'beau', flocons = 0, neige = 0;
  for (const [jc, d, f, force, couche, f0, f1] of CHUTES) {
    if (sec(jc + dj)) continue;
    const t = (j - jc) * 1440 + h; // minutes depuis le minuit du jour de la chute
    if (t < d - 40 || t > f1) continue;
    // un jour au sec arrive pendant la chute ou sur sa couche (une partie en retard sur le calendrier) : la chute cesse
    // dans l'heure et demie d'avant minuit, la couche fond en quatre heures (elle disparaissait d'un coup à minuit)
    let tombe = 1, tient = 1;
    for (let js = jc + dj + 1; js <= j0 + 1; js++) if (sec(js)) { const ts = (j0 - js) * 1440 + h; tombe = 1 - rampe(ts, -90, 0); tient = 1 - rampe(ts, 0, 240); break; }
    flocons = Math.max(flocons, force * rampe(t, d - 40, d + 50) * (1 - rampe(t, f - 60, f)) * tombe);
    neige = Math.max(neige, couche * rampe(t, d + 20, d + (f - d) * 0.55) * (1 - rampe(t, f0, f1)) * tient);
  }
  if (calme(j0) && (type === 'brume' || type === 'neige' || type === 'givre')) type = 'beau';
  if (sec(j0) && type === 'neige') type = 'voile';
  // le givre : il se pose dans la nuit, fond de 9 h à 10 h 30 ; la brume : épaisse de 5 h à 9 h, levée à 11 h
  const givre = type === 'givre' ? rampe(h, 30, 200) * (1 - rampe(h, 540, 630)) : 0;
  let brume = type === 'brume' ? rampe(h, 180, 300) * (1 - rampe(h, 540, 660)) : type === 'givre' ? 0.3 * rampe(h, 200, 330) * (1 - rampe(h, 500, 600)) : 0;
  brume = Math.max(brume, 0.5 * flocons);
  // les nuages du jour ; autour de minuit, ceux de la veille passent à ceux du lendemain (de 22 h à 2 h)
  const typeDe = jj => { const t = JOURS_METEO[Math.max(0, equivalent(jj))] || 'beau'; return calme(jj) && t !== 'voile' ? 'beau' : sec(jj) && t === 'neige' ? 'voile' : t; };
  const nuages = (t, hh) => (t === 'voile' ? 0.78 : t === 'brume' ? 0.55 - 0.25 * rampe(hh, 660, 780) : t === 'neige' ? 0.7 : t === 'givre' ? 0.12 + 0.18 * rampe(hh, 600, 720) : 0.3);
  let voile = nuages(type, h);
  if (h >= 1320) voile += (nuages(typeDe(j0 + 1), 0) - voile) * 0.5 * rampe(h, 1320, 1440);
  else if (h < 120) { const hier = nuages(typeDe(j0 - 1), 1439); voile = hier + (voile - hier) * (0.5 + 0.5 * rampe(h, 0, 120)); }
  voile = Math.max(voile, rampe(flocons, 0, 0.6));
  if (flocons > 0.02) type = 'neige';
  return { type, voile, brume, givre, neige, flocons };
}
// Un temps imposé (?meteo=..., CL.meteo.forcer) : le même à toute heure
function forcee(type) {
  return type === 'neige' ? { type, voile: 1, brume: 0.4, givre: 0, neige: 1, flocons: 0.85 }
    : type === 'givre' ? { type, voile: 0.14, brume: 0.25, givre: 1, neige: 0, flocons: 0 }
      : type === 'brume' ? { type, voile: 0.5, brume: 1, givre: 0, neige: 0, flocons: 0 }
        : type === 'voile' ? { type, voile: 0.8, brume: 0, givre: 0, neige: 0, flocons: 0 }
          : { type: 'beau', voile: 0.3, brume: 0, givre: 0, neige: 0, flocons: 0 };
}

/* Les flocons : des carrés tournés vers la caméra, dans un cube de 34 m qui la suit (chaque flocon revient par l'autre
   face : rien à déplacer, tout est dans le shader des sommets, d'après le temps). Un seul appel de dessin, aucun quand il
   ne neige pas ; leur nombre selon le palier (regler), leur part visible selon la force de la chute (uForce). */
const N_FLOCONS = { minimal: 240, faible: 420, moyen: 900, haut: 1800, ultra: 1800 };
// (abris : le test GLSL « ce flocon est sous un toit », d'après sa position dans le monde, cl_w)
const sommetFlocons = (abris = '') => `attribute vec4 aBase;
attribute vec2 aCoin;
uniform float uTemps, uForce;
varying vec2 vCoin;
varying float vA;
const float L = 34.0;
void main() {
  float a = aBase.w, t = uTemps;
  vec3 b = aBase.xyz * L;
  b.y -= t * (1.0 + 0.9 * a);
  b.x += t * 0.45 + 0.4 * sin(t * (0.6 + a) + a * 40.0);
  b.z += t * 0.2 + 0.4 * cos(t * (0.5 + 0.8 * a) + a * 23.0);
  vec3 p = mod(b - cameraPosition, L) - 0.5 * L;
  vec3 cl_w = p + cameraPosition;
  vec4 mv = viewMatrix * vec4(cl_w, 1.0);
  mv.xy += aCoin * (0.02 + 0.022 * fract(a * 7.3));
  vCoin = aCoin;
  // (ceux que la force de la chute ne montre pas, ceux du bord du cube, ceux qui frôlent l'objectif : effacés)
  vA = step(fract(a * 13.7), uForce) * (1.0 - smoothstep(L * 0.36, L * 0.5, length(p))) * smoothstep(0.8, 2.6, -mv.z);
  ${abris}
  gl_Position = vA > 0.0 ? projectionMatrix * mv : vec4(2.0, 2.0, 2.0, 1.0);
}`;
function creerFlocons() {
  const N = N_FLOCONS.haut, base = new Float32Array(N * 4 * 4), coin = new Float32Array(N * 4 * 2), ix = new Uint16Array(N * 6);
  // (son propre tirage : rien de pris à celui du jeu ; les premiers flocons de la liste sont répartis comme les suivants,
  // on peut n'en dessiner que le début)
  let s = 20261224; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < N; i++) {
    const x = rnd(), y = rnd(), z = rnd(), a = rnd();
    for (let k = 0; k < 4; k++) { base.set([x, y, z, a], (i * 4 + k) * 4); coin.set([k % 2 ? 1 : -1, k > 1 ? 1 : -1], (i * 4 + k) * 2); }
    ix.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3], i * 6);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 4 * 3), 3)); // (inutile au shader ; three.js en veut une)
  g.setAttribute('aBase', new THREE.BufferAttribute(base, 4)); g.setAttribute('aCoin', new THREE.BufferAttribute(coin, 2));
  g.setIndex(new THREE.BufferAttribute(ix, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTemps: UNI.uTemps, uForce: { value: 0 }, uTeinte: { value: new THREE.Color(1, 1, 1) } },
    vertexShader: sommetFlocons(),
    fragmentShader: `uniform vec3 uTeinte;
varying vec2 vCoin;
varying float vA;
void main() {
  float r = dot(vCoin, vCoin);
  gl_FragColor = vec4(uTeinte, vA * 0.9 * (1.0 - smoothstep(0.35, 1.0, r)));
  #include <colorspace_fragment>
}`,
    transparent: true, depthWrite: false, fog: false,
  });
  const m = new THREE.Mesh(g, mat);
  m.frustumCulled = false; m.renderOrder = 30; m.name = 'flocons'; m.visible = false; m.matrixAutoUpdate = false;
  return m;
}

export class Meteo {
  // c : { scene, emettre (particules.js), sec(j), calme(j) }
  constructor(c) {
    this.c = c; this.force = TYPES_METEO.includes(new URLSearchParams(location.search).get('meteo')) ? new URLSearchParams(location.search).get('meteo') : null;
    this.flocons = creerFlocons(); c.scene.add(this.flocons);
    this.n = N_FLOCONS.haut; this.minute = NaN; this.dedans = null; this.vue = false; this.tBuee = 0; this.froid = false;
    this.cle = ''; this.halle = null; // (halle : le chai, main.js : sous son toit, pas de flocons)
  }
  // le palier (qualite.js) : le nombre de flocons
  regler(q) { this.n = N_FLOCONS[q.nom] || N_FLOCONS.moyen; this.flocons.geometry.setDrawRange(0, this.n * 6); }
  // Sous un toit, il ne neige pas (monde.js : lieux.abris, [{ x0, z0, x1, z1, y }]) : les flocons qui s'y trouvent sont
  // effacés, dans le shader des sommets. Appelé une fois, le monde construit, avant la compilation des shaders.
  abriter(boites) {
    const f = n => n.toFixed(2), M = this.flocons.material;
    M.vertexShader = sommetFlocons(boites.map(b => `if ( all( greaterThan( cl_w.xz, vec2(${f(b.x0)}, ${f(b.z0)}) ) ) && all( lessThan( cl_w, vec3(${f(b.x1)}, ${f(b.y)}, ${f(b.z1)}) ) ) ) vA = 0.0;`).join('\n  '));
    M.needsUpdate = true;
  }
  // impose un temps (essais, ?meteo=) ; null : celui du calendrier
  forcer(type) { this.force = TYPES_METEO.includes(type) ? type : null; this.minute = NaN; }
  /* À chaque minute de jeu (main.js majNuit) : le temps de l'heure, posé dans ETAT et dans les uniformes. dedans : où l'on
     est (jeu.dedans) ; dans une pièce sans vue sur le dehors, ni neige ni givre sur ses meubles. Rend vrai quand ce que
     voient le ciel et la lumière a changé (main.js refait alors monde.nuit et la portée de la brume). */
  heure(minutes, dedans = null) {
    const m = Math.floor(minutes);
    if (m === this.minute && dedans === this.dedans) return false;
    this.minute = m; this.dedans = dedans; ETAT.abri = !!dedans;
    const e = tempsA(minutes, this.c.sec, this.c.calme, { force: this.force }), h = heureDe(minutes);
    Object.assign(ETAT, e);
    ETAT.matin = h < 720;
    // ce qui éteint le soleil : un ciel bouché, la brume épaisse, la neige qui tombe
    ETAT.couvert = Math.max(lisse((e.voile - 0.5) / 0.5) * 0.85, e.brume * 0.6, e.flocons);
    const abri = dedans && dedans !== 'maison';
    UNI.uNeige.value = abri ? 0 : e.neige; UNI.uGivre.value = abri ? 0 : e.givre;
    const F = this.flocons, n = UNI.uNuit.value;
    F.material.uniforms.uForce.value = e.flocons; F.visible = e.flocons > 0.01 && !dedans;
    F.material.uniforms.uTeinte.value.setRGB(1 - 0.5 * n, 1 - 0.46 * n, 1 - 0.3 * n);
    // la buée : le matin et le soir, plus tard les jours de gel
    this.froid = h < (e.givre > 0 || e.neige > 0 ? 690 : 600) || h > 1050 || e.flocons > 0;
    const cle = [e.voile, e.brume, e.flocons, ETAT.couvert].map(v => v.toFixed(3)).join() + ETAT.matin;
    if (cle === this.cle) return false;
    this.cle = cle; return true;
  }
  /* À chaque image, en jeu, dehors : la neige vue pour la première fois (un succès : un autre module écoute), et la buée
     de la respiration de ceux qui sont près de la caméra (une bouffée toutes les 3,4 s chacun, deux petites particules ;
     à plus de 13 m, rien). gens : des Pieton debout ; cam : la caméra. */
  maj(dt, gens, cam, t) {
    if (!this.vue && (ETAT.flocons > 0.08 || ETAT.neige > 0.3)) { this.vue = true; window.dispatchEvent(new CustomEvent('tg-succes', { detail: 'neige' })); }
    if (!this.froid) return;
    const E = this.c.emettre, cp = cam.position;
    for (let i = 0; i < gens.length; i++) {
      const p = gens[i], ph = (t + i * 0.83) % 3.4;
      if (ph >= dt || !p || p.assis || p.conduite || !p.m.groupe.visible) continue;
      const dx = p.pos.x - cp.x, dz = p.pos.z - cp.z;
      if (dx * dx + dz * dz > 170) continue;
      const sx = Math.sin(p.h), cz = Math.cos(p.h), y = p.pos.y + 1.56 * p.m.groupe.scale.y;
      for (let k = 0; k < 2; k++) E(p.pos.x + sx * (0.2 + 0.06 * k), y + 0.02 * k, p.pos.z + cz * (0.2 + 0.06 * k), sx * (0.3 - 0.1 * k) + p.v * sx, 0.05 + 0.05 * k, cz * (0.3 - 0.1 * k) + p.v * cz, 1.1 + 0.3 * k, 0xe9eef2, 0.2 + 0.08 * k, -0.12, 0.05, i + k * 2.1);
    }
  }
}
