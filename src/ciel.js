// Le ciel de décembre : un dôme dessiné après le décor (seuls les pixels restés vides sont calculés). Le dégradé du zénith à
// l'horizon suit l'heure (l'aube rosée, le jour d'hiver bleu pâle, l'heure dorée, le crépuscule, la nuit bleu profond) ; le
// soleil bas et son halo, la lune et sa lueur, les étoiles qui scintillent, deux couches de nuages doux (un voile haut, des
// cumulus) tirées du bruit des matières, éclairées du côté du soleil, rosies au couchant, grises quand le temps se couvre
// (meteo.js : ETAT). L'horizon a exactement la couleur de la brume : le paysage s'y fond sans couture.
import * as THREE from 'three';
import { SOLEIL, GLSL_BRUME, UNI, BRUIT } from './modeles.js';
import { lisse } from './outils.js';
import { ETAT } from './meteo.js';

const C = h => new THREE.Color(h);
/* Les couleurs du ciel, heure par heure : milieu (au-dessus de l'horizon), zenith, nuL (les nuages au soleil), nuO (leur
   ombre). L'horizon est la brume (monde.js : nuit). CLAIR : un jour d'hiver, de 10 h 30 à 14 h 30 ; DORE : l'heure dorée
   (le matin, l'après-midi) ; AUBE, CREPUSCULE : à mi-chemin de la nuit ; NUIT. Du crème au bleu, sans passer par le mauve. */
const CLAIR = { milieu: C('#b4cbe2'), zenith: C('#5a8ccb'), nuL: C('#ffffff'), nuO: C('#aab7ca') };
const DORE_MATIN = { milieu: C('#f2d6bd'), zenith: C('#7296c8'), nuL: C('#fff1dc'), nuO: C('#c6a9b4') };
const DORE_SOIR = { milieu: C('#f1cda4'), zenith: C('#5f85bd'), nuL: C('#ffe3b6'), nuO: C('#c7909a') };
/* L'aube et le crépuscule (24/12/2026, le ciel prune sur toute sa hauteur) : le milieu du ciel était du même rose que
   l'horizon (la brume de l'heure, entre l'orangé du jour et le bleu de la nuit) et le voile haut rose partout : rien ne
   dégradait, et l'étalonnage bleuissait le tout. Le soleil sous l'horizon, seul le bas du ciel reste chaud : le milieu est
   bleu, le haut bleu sombre, les nuages ne rosissent que du côté du soleil (le shader : cl_crep). */
const AUBE = { milieu: C('#8ea2c8'), zenith: C('#3a5290'), nuL: C('#f6c4ac'), nuO: C('#6b7190') };
const CREPUSCULE = { milieu: C('#5a6c98'), zenith: C('#1d2a52'), nuL: C('#d2957c'), nuO: C('#343c60') };
const NUIT = { milieu: C('#131c3b'), zenith: C('#050a1e'), nuL: C('#34406a'), nuO: C('#131933') };
const GRIS = { milieu: C('#aeb6c0'), zenith: C('#8e98a6'), nuL: C('#d9dde1'), nuO: C('#a2a9b3') };

const DEGRADE = `vec3 cl_degrade(vec3 d) {
  float y = max(d.y, 0.0), k = dot(d, uAstre), s = max(k, 0.0), s2 = s * s, s4 = s2 * s2, s8 = s4 * s4;
  return mix(uMilieu, uZenith, smoothstep(0.1, 0.8, y)) + cl_lueur(uBrume) * (s8 * s2 * 0.3) * smoothstep(-0.04, 0.08, d.y) * (1.0 - uNuit);
}`;
// La taille du panorama (panorama(), plus bas)
const PANO = [256, 128];
export function creerCiel() {
  const groupe = new THREE.Group(), brumeC = new THREE.Color(), brumeE = new THREE.Color(); // (brumeE : la brume en tons d'écran, celle du brouillard)
  // le soleil couchant descend un peu (la lumière, elle, garde sa direction : les ombres s'éteignent avec lui) ; la lune
  // se lève là où est la lumière de la nuit
  const astre = SOLEIL.clone();
  // le repère de la lune (son disque, son croissant)
  const lu = new THREE.Vector3(0, 1, 0).cross(SOLEIL).normalize(), lv = SOLEIL.clone().cross(lu).normalize();
  const V3 = v => `vec3(${v.x.toFixed(4)}, ${v.y.toFixed(4)}, ${v.z.toFixed(4)})`;
  const U = {
    uBrume: { value: brumeC }, uBrumeE: { value: brumeE }, uMilieu: { value: new THREE.Color() }, uZenith: { value: new THREE.Color() },
    uNuL: { value: new THREE.Color() }, uNuO: { value: new THREE.Color() }, uAstre: { value: astre },
    // x : la couverture des cumulus, y : ce qui reste du disque du soleil, z : le voile haut, w : l'opacité des nuages
    uMeteo: { value: new THREE.Vector4(0.25, 1, 0.3, 1) },
    uNuit: { value: 0 }, uBande: { value: 0 }, uDore: UNI.uDore, uTemps: UNI.uTemps, uFin: UNI.uFin, tBruit: { value: BRUIT },
  };
  // le dégradé se calcule aux sommets ; le soleil, la lune, les étoiles et les nuages aux pixels (ceux que le décor laisse)
  const matiere = new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: `varying vec3 vDir;
varying vec3 vCiel;
uniform vec3 uBrume, uMilieu, uZenith, uAstre;
uniform float uNuit, uBande;
${GLSL_BRUME}
${DEGRADE}
void main() {
  vDir = position;
  vec3 d = normalize(position);
  vCiel = cl_degrade(d);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
    fragmentShader: `#ifdef CL_PANO
varying vec2 vU;
uniform vec3 uMilieu, uZenith;
#else
varying vec3 vDir;
varying vec3 vCiel;
#endif
uniform float uNuit, uDore, uTemps, uFin, uBande;
uniform vec3 uBrume, uBrumeE, uNuL, uNuO, uAstre;
uniform vec4 uMeteo;
uniform sampler2D tBruit;
${GLSL_BRUME}
#ifdef CL_PANO
${DEGRADE}
#endif
const vec3 LUNE_U = ${V3(lu)};
const vec3 LUNE_V = ${V3(lv)};
// les cumulus : de grandes masses, des plaques, un grain ; p : le plan des nuages, v : leur dérive
float cl_masse(vec2 p, vec2 v) { return texture(tBruit, p * 0.11 + v).g * 0.56 + texture(tBruit, p * 0.37 + v * 2.3).a * 0.32; }
void main() {
#ifdef CL_PANO
  float az = vU.x * 6.2831853, el = (vU.y - 0.5) * 3.1415927;
  vec3 d = vec3(cos(az) * cos(el), sin(el), sin(az) * cos(el)), c = cl_degrade(d);
#else
  vec3 c = vCiel;
  vec3 d = normalize(vDir);
#endif
  float k = dot(d, uAstre), jour = 1.0 - uNuit, haut = smoothstep(-0.03, 0.03, d.y);
  vec3 lueur = cl_lueur(uBrume);
#ifndef CL_PANO
  if (uNuit > 0.0 && d.y > 0.02) {
    // les étoiles, quand la nuit tombe : une sur quelques centaines de cases du ciel, rondes, d'éclat inégal ; elles
    // scintillent, chacune à son rythme
    vec3 q = floor(d * 240.0), e = fract(d * 240.0) - 0.5;
    float h = fract(sin(dot(q, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
    if (h > 0.9955) {
      float f = fract(h * 131.0), sc = 0.72 + 0.28 * sin(uTemps * (1.5 + 5.0 * f) + f * 60.0);
      c += mix(vec3(0.8, 0.87, 1.0), vec3(1.0, 0.93, 0.8), fract(h * 517.0)) * (1.0 - smoothstep(0.1, 0.42, length(e))) * (0.35 + 0.65 * f) * sc * smoothstep(0.02, 0.3, d.y) * uNuit * uNuit * 1.5;
    }
    // la lune : un croissant épais, sa lueur
    float kl = dot(d, SOLEIL_DIR), nl = smoothstep(0.55, 1.0, uNuit);
    if (kl > 0.9) {
      vec2 pl = vec2(dot(d, LUNE_U), dot(d, LUNE_V)) / 0.03;
      float disque = 1.0 - smoothstep(0.9, 1.0, length(pl)), ombre = 1.0 - smoothstep(0.92, 1.08, length(pl - vec2(0.62, 0.3)));
      float mers = 0.86 + 0.14 * texture(tBruit, pl * 0.09 + 0.4).g;
      c += vec3(0.5, 0.6, 0.85) * (pow(kl, 600.0) * 0.4 + pow(kl, 60.0) * 0.1) * nl;
      c = mix(c, vec3(1.9, 1.92, 2.0) * mers, disque * (1.0 - ombre * 0.93) * nl);
    }
  }
#endif
  if (k > 0.72 && jour > 0.0) {
    // le soleil : son halo, son disque (blanc à midi, doré le soir, rouge en se couchant ; voilé, il pâlit)
    float y = max(d.y, 0.0), vu = uMeteo.y;
    c += lueur * cl_halo(k) * (1.0 - smoothstep(0.0, 0.22, y)) * (1.0 - smoothstep(0.12, 0.75, y)) * jour * (0.4 + 0.6 * vu);
    c += lueur * pow(k, 120.0) * 0.9 * haut * jour * (0.3 + 0.7 * vu);
#ifndef CL_PANO
    vec3 disque = mix(mix(vec3(5.0, 4.75, 4.3), vec3(5.0, 4.0, 2.8), uDore), vec3(4.6, 1.9, 0.8), uNuit * 1.6);
    c = mix(c, mix(lueur * 1.6, disque, vu), smoothstep(0.99885, 0.9992, k) * haut * jour * (0.25 + 0.75 * vu) * (1.0 - smoothstep(0.35, 0.62, uNuit)));
#endif
  }
  if (d.y > 0.01 && uMeteo.w > 0.0) {
    float fond = smoothstep(0.02 + uBande * 0.3, 0.13 + uBande, d.y); // les nuages se fondent dans la brume de l'horizon
    vec2 p = d.xz / (d.y + 0.2);
    float ks = max(dot(d, SOLEIL_DIR), 0.0), ks2 = ks * ks;
    // (à l'aube et au crépuscule, seuls les nuages du côté du soleil prennent sa couleur ; les autres restent dans l'ombre)
    float cl_crep = 4.0 * uNuit * (1.0 - uNuit) * (1.0 - ks2);
    // le voile haut : des traînées étirées, qui dérivent lentement
    vec2 pv = vec2(p.x * 0.8 + p.y * 0.6, p.y * 0.8 - p.x * 0.6);
    float voile = texture(tBruit, pv * vec2(0.045, 0.17) + uTemps * vec2(0.0011, 0.0004)).a * 0.7 + texture(tBruit, pv * vec2(0.15, 0.6) + 0.3).r * 0.3;
    float av = smoothstep(0.62 - 0.5 * uMeteo.z, 0.95 - 0.4 * uMeteo.z, voile) * (0.16 + 0.6 * uMeteo.z);
    c = mix(c, mix(uNuO, uNuL, 0.88 - 0.6 * cl_crep) + lueur * (ks2 * ks2 * 0.25 * jour), av * fond * uMeteo.w);
    // les cumulus : plus clairs du côté du soleil (la masse comparée à ce qu'elle est un peu plus loin vers lui), leur
    // bord qui s'allume quand le soleil est derrière
    vec2 v = uTemps * vec2(0.0042, 0.0016);
    float dn = cl_masse(p, v) + texture(tBruit, p * 1.3 + v * 4.0).r * 0.12;
    float seuil = mix(0.74, 0.2, uMeteo.x), al = smoothstep(seuil, seuil + 0.2, dn);
    if (al > 0.0) {
      float lum = uFin > 0.5 ? clamp(0.55 + (dn - 0.06 - cl_masse(p + SOLEIL_DIR.xz * 0.6, v)) * 3.2, 0.0, 1.0) : clamp(1.25 - (dn - seuil) * 2.2, 0.0, 1.0);
      vec3 cn = mix(uNuO, uNuL, lum * (1.0 - 0.45 * smoothstep(0.25, 0.6, dn - seuil)) * (1.0 - 0.6 * cl_crep));
      cn += lueur * (ks2 * ks2 * ks2 * (1.0 - al) * 1.4 + ks2 * ks2 * 0.18) * jour * uMeteo.y;
      c = mix(c, cn, al * fond * uMeteo.w);
    }
  }
#ifdef CL_PANO
  // (l'horizon dans la brume ; dessous, le sol : la lumière du ciel qu'il renvoie, brune, plus chaude du côté du soleil)
  c = mix(c, cl_brume(uBrume, d), 1.0 - smoothstep(uBande * 0.4, 0.15 + uBande, d.y));
  c = mix(c, dot(uMilieu, vec3(0.3, 0.55, 0.15)) * vec3(0.42, 0.37, 0.29) * (1.0 + 0.35 * k * jour), smoothstep(0.02, -0.08, d.y));
  gl_FragColor = vec4(min(c, vec3(24.0)), 1.0);
#else
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  // L'horizon : la brume, calculée comme le brouillard du paysage (modeles.js : fog_fragment la pose en tons d'écran, après
  // la courbe des tons ; passée par la courbe, celle du ciel était plus sombre le jour, plus saturée la nuit, et sans la
  // même lueur du soleil : des collines noyées se découpaient en clair sur le ciel, un liseré à leur crête)
  // (sa part : toute à l'horizon, plus rien à 9 degrés ; uBande : dans la brume et sous la neige, elle monte plus haut. La
  // caméra du jeu regarde un peu vers le bas : on ne voit guère du ciel que ses quinze premiers degrés, où il n'y avait que
  // cette bande unie, sans un nuage)
  float bas = 1.0 - smoothstep(uBande * 0.4, 0.15 + uBande, d.y);
  if (bas > 0.0) gl_FragColor.rgb = mix(gl_FragColor.rgb, cl_brume(uBrumeE, d), bas);
#endif
}`,
    side: THREE.BackSide, depthWrite: false, fog: false,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(800, 32, 16), matiere);
  /* Le panorama (27/12/2026, « HDRI ») : ce même ciel, nuages, halo et brume compris, peint dans une image panoramique en
     lumière vraie (virgule flottante : le ciel près du soleil y vaut plusieurs fois le blanc), et ses réductions
     successives, de plus en plus floues. Les matières (modeles.js : cl_ciel, UNI.tCiel) y lisent ce qu'elles reflètent, net
     ou flou d'après leur rugosité, et la lumière du ciel de chaque côté. Le disque du soleil, la lune et les étoiles n'y sont
     pas : le soleil a déjà sa lumière et son reflet. Refait une fois par seconde au plus (les nuages dérivent), tout de suite
     quand l'heure ou le temps sautent ; 0,1 ms. Sans images flottantes (de vieux téléphones), rien : l'ancien dégradé. */
  let pano = null, tPano = -1e9, clePano = '', scP = null, camP = null;
  function panorama(r, t) {
    const c = U.uBrume.value, cle = `${Math.round(U.uNuit.value * 40)} ${Math.round(UNI.uDore.value * 25)} ${Math.round(U.uMeteo.value.x * 12)} ${Math.round(c.r * 30)}`;
    if (pano === false || (cle === clePano && t >= tPano && t - tPano < 1)) return;
    if (!pano) {
      if (!r.extensions.has('EXT_color_buffer_float') && !r.extensions.has('EXT_color_buffer_half_float')) { pano = false; return; }
      pano = new THREE.WebGLRenderTarget(PANO[0], PANO[1], { type: THREE.HalfFloatType, format: THREE.RGBAFormat, wrapS: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: false });
      const m = new THREE.ShaderMaterial({
        uniforms: U, depthTest: false, depthWrite: false, fog: false, toneMapped: false,
        vertexShader: 'varying vec2 vU; void main() { vU = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }',
        fragmentShader: '#define CL_PANO\n' + matiere.fragmentShader,
      });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
      const plein = new THREE.Mesh(g, m); plein.frustumCulled = false; scP = new THREE.Scene(); scP.add(plein); camP = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      UNI.tCiel.value = pano.texture; UNI.uPano.value = 1;
    }
    clePano = cle; tPano = t;
    const avant = r.getRenderTarget(); r.setRenderTarget(pano); r.render(scP, camP); r.setRenderTarget(avant);
  }
  dome.renderOrder = 10; dome.frustumCulled = false; dome.name = 'ciel'; groupe.add(dome); groupe.userData.dome = dome;

  const a = new THREE.Color(), b = new THREE.Color(), gris = new THREE.Color();
  /* n : la nuit (0 à 1), d : l'heure dorée (0 à 1), brume : la couleur de la brume de l'heure (monde.js), que le temps
     grise ici (elle sert ensuite au brouillard : l'horizon et le paysage restent raccord). Rend ce que le temps laisse du
     soleil et ajoute au ciel dans la lumière (monde.js : soleil, hemi). */
  const reglage = { soleil: 1, hemi: 1, couvert: 0, gris: new THREE.Color() };
  function regler(n, d, brume) {
    const matin = ETAT.matin, D = matin ? DORE_MATIN : DORE_SOIR, T = matin ? AUBE : CREPUSCULE;
    const couv = ETAT.couvert, jour = 1 - lisse(n);
    const m = (k, c) => {
      a.copy(CLAIR[k]).lerp(D[k], k === 'zenith' ? d * d : d); // (le haut du ciel se dore en dernier)
      if (n < 0.5) a.lerp(T[k], lisse(n * 2)); else a.copy(T[k]).lerp(NUIT[k], lisse(n * 2 - 1));
      // un ciel couvert : gris, aussi clair que l'heure
      const l = 0.35 + 0.65 * jour * jour; b.copy(GRIS[k]).multiplyScalar(l).lerp(NUIT[k], 0.55 * (1 - jour));
      c.copy(a.lerp(b, couv * 0.9));
    };
    m('milieu', U.uMilieu.value); m('zenith', U.uZenith.value); m('nuL', U.uNuL.value); m('nuO', U.uNuO.value);
    // la brume : grisée par le temps couvert, blanchie par la brume du matin et la neige qui tombe
    brumeC.copy(brume);
    const lum = brumeC.r * 0.3 + brumeC.g * 0.55 + brumeC.b * 0.15, k = Math.max(couv * 0.8, ETAT.brume * 0.85);
    gris.setRGB(lum * 0.97, lum, lum * 1.05).lerp(b.setRGB(0.6, 0.63, 0.67).multiplyScalar(0.25 + 0.75 * jour), 0.6 * Math.max(ETAT.brume, ETAT.flocons) * jour);
    // (un gris clair, pas un blanc : plus clair, le ciel et le brouillard ne se raccordent plus à l'horizon)
    brumeC.lerp(gris, k); brume.copy(brumeC); brumeE.copy(brumeC).convertLinearToSRGB();
    U.uNuit.value = n; U.uBande.value = 0.55 * ETAT.brume + 0.2 * ETAT.flocons;
    astre.copy(SOLEIL); astre.y -= 0.4 * lisse(n * 1.6); astre.normalize();
    U.uMeteo.value.set(Math.min(1, ETAT.voile), 1 - lisse((couv - 0.15) / 0.75), Math.max(0, Math.min(1, ETAT.voile * 1.1 - 0.05)), 1);
    reglage.soleil = 1 - 0.8 * couv; reglage.hemi = 1 + 0.3 * couv * jour; reglage.couvert = couv;
    reglage.gris.setRGB(0.8, 0.83, 0.88).lerp(NUIT.nuL, 1 - jour);
    return reglage;
  }
  return { groupe, dome, regler, panorama, U }; // (U : l'eau de la Loire reflète ce ciel : loire.js)
}
