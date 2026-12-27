// Le post-traitement : l'image de la scène reprise (recopiée du canevas, qui garde son anticrénelage ; au palier ultra,
// dessinée dans une cible qui donne aussi sa profondeur), puis un seul plein écran qui pose le halo des lumières (fenêtres
// la nuit, réverbères, phares, guirlandes, lumières de bal), l'étalonnage (courbe douce, saturation, teinte chaude aux
// heures dorées, froide la nuit), une vignette légère, un peu de netteté quand la résolution adaptative est basse et, au
// palier ultra, une occlusion ambiante d'après la profondeur. Tout se règle par des uniformes : aucun shader du jeu n'est
// recompilé quand un effet se coupe ou que le palier change. Fiche : .claude/rules/rendu.md.
import * as THREE from 'three';
import { UNI, EXPOSITION } from './modeles.js';
import { ETAT } from './meteo.js';

const SOMMET = `in vec3 position;
out vec2 vUv;
void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4( position.xy, 0.0, 1.0 ); }`;
const TETE = `precision highp float;
in vec2 vUv;
out vec4 o;
`;
// Ce qui rayonne : la part de l'image au-dessus du seuil (uS.x ; uS.y : la largeur du genou), prise à un quart de la
// taille, quatre lectures filtrées qui couvrent chacune 2 x 2 pixels (aucun pixel sauté : un réverbère lointain ne
// clignote pas). L'image est déjà en tons d'écran : mise au carré, à peu près la lumière.
const CLAIR = TETE + `uniform sampler2D t;
uniform vec2 uPas;
uniform vec2 uS;
vec3 lu( vec2 d ) {
  vec3 c = texture( t, vUv + d * uPas ).rgb; c *= c;
  float l = max( c.r, max( c.g, c.b ) );
  return c * smoothstep( uS.x, uS.x + uS.y, l );
}
void main() { o = vec4( sqrt( ( lu( vec2( -1.0, -1.0 ) ) + lu( vec2( 1.0, -1.0 ) ) + lu( vec2( -1.0, 1.0 ) ) + lu( vec2( 1.0, 1.0 ) ) ) * 0.25 ), 1.0 ); }`;
// Réduire de moitié (cinq lectures), puis remonter (huit lectures en losange) en ajoutant le niveau d'en dessous : le
// filtrage « double » (Kawase), large et rond pour très peu de lectures sur de petites images. Les petites images gardent
// la racine de la lumière (8 bits : sans cela, le bas du halo ferait des anneaux) ; on la remet au carré pour la mélanger.
const LIRE = `vec3 lire( sampler2D s, vec2 uv ) { vec3 c = texture( s, uv ).rgb; return c * c; }
`;
const REDUIRE = TETE + LIRE + `uniform sampler2D t;
uniform vec2 uPas;
void main() {
  vec3 c = lire( t, vUv ) * 4.0;
  c += lire( t, vUv + uPas ) + lire( t, vUv - uPas ) + lire( t, vUv + vec2( uPas.x, -uPas.y ) ) + lire( t, vUv + vec2( -uPas.x, uPas.y ) );
  o = vec4( sqrt( c * 0.125 ), 1.0 );
}`;
const MONTER = TETE + LIRE + `uniform sampler2D t;
uniform sampler2D tPlus;
uniform vec2 uPas;
uniform vec2 uK;
void main() {
  vec3 c = lire( t, vUv + vec2( -2.0, 0.0 ) * uPas ) + lire( t, vUv + vec2( 2.0, 0.0 ) * uPas ) + lire( t, vUv + vec2( 0.0, -2.0 ) * uPas ) + lire( t, vUv + vec2( 0.0, 2.0 ) * uPas );
  c += ( lire( t, vUv + vec2( -1.0, 1.0 ) * uPas ) + lire( t, vUv + vec2( 1.0, 1.0 ) * uPas ) + lire( t, vUv + vec2( -1.0, -1.0 ) * uPas ) + lire( t, vUv + vec2( 1.0, -1.0 ) * uPas ) ) * 2.0;
  o = vec4( sqrt( c * ( uK.x / 12.0 ) + lire( tPlus, vUv ) * uK.y ), 1.0 );
}`;
// L'occlusion ambiante (sur ordinateur, dès le palier haut), à la moitié de la taille : la position de chaque pixel retrouvée d'après la
// profondeur, sa normale d'après ses voisins (le plus proche de chaque côté : pas de fausse pente aux silhouettes), huit
// points en spirale dans un rayon de 70 cm, tournés d'un pixel à l'autre ; ce qui dépasse du plan du pixel l'assombrit
// (d'après son angle, et de moins en moins en s'éloignant). Elle s'efface au loin (de 30 à 55 m) : là-bas, un pixel est plus gros que le rayon.
const OCCLUSION = TETE + `uniform sampler2D tProf;
uniform vec2 uPas;
uniform vec4 uCam; // tan(champ / 2) x rapport, tan(champ / 2), proche, loin
uniform int uN; // (les points : 8, 14 au palier ultra)
// (la profondeur part avec l'occlusion, sur deux octets : le flou ne traverse pas les arêtes)
vec4 rendre( float ao, float z ) { float k = min( z / 60.0, 0.9999 ) * 255.0; return vec4( ao, floor( k ) / 255.0, fract( k ), 1.0 ); }
// (chaque lecture au centre d'un pixel de la profondeur : lue à côté, un mur vu de biais se croirait caché par lui-même)
vec3 pos( vec2 uv ) {
  ivec2 t = textureSize( tProf, 0 ), i = clamp( ivec2( uv * vec2( t ) ), ivec2( 0 ), t - 1 );
  float d = texelFetch( tProf, i, 0 ).r, z = uCam.z * uCam.w / ( uCam.w - d * ( uCam.w - uCam.z ) );
  return vec3( ( ( vec2( i ) + 0.5 ) / vec2( t ) * 2.0 - 1.0 ) * uCam.xy * z, -z );
}
void main() {
  vec3 p = pos( vUv );
  float z = -p.z;
  if ( z > 55.0 ) { o = rendre( 1.0, 60.0 ); return; }
  vec3 dx1 = pos( vUv + vec2( uPas.x, 0.0 ) ) - p, dx0 = p - pos( vUv - vec2( uPas.x, 0.0 ) );
  vec3 dy1 = pos( vUv + vec2( 0.0, uPas.y ) ) - p, dy0 = p - pos( vUv - vec2( 0.0, uPas.y ) );
  vec3 dx = abs( dx1.z ) < abs( dx0.z ) ? dx1 : dx0, dy = abs( dy1.z ) < abs( dy0.z ) ? dy1 : dy0;
  vec3 n = cross( dx, dy );
  // (au bord de l'image, le voisin est le pixel lui-même : pas de normale, pas d'occlusion plutôt qu'un pixel indéfini)
  if ( dot( n, n ) < 1e-14 ) { o = rendre( 1.0, z ); return; }
  n = normalize( n );
  // (la marge : la profondeur d'un pixel anticrénelé est celle d'un de ses échantillons, pas de son centre ; sur une
  // surface vue de biais, l'écart suit sa pente)
  float marge = 0.015 + 0.3 * ( abs( dx.z ) + abs( dy.z ) );
  // 70 cm, en part de la hauteur de l'image ; tout près de la caméra (une cuve à un mètre), le rayon se resserre : huit
  // points sur un quart de l'écran ne faisaient que des taches
  float rm = 0.8 * clamp( z / 6.0, 0.2, 1.0 );
  float rayon = min( rm / ( z * uCam.y ) * 0.5, 0.07 );
  // (seize angles, un carré de 4 x 4 pixels : exactement ce que le flou réunit ensuite, il ne reste aucun grain)
  ivec2 g = ivec2( gl_FragCoord.xy ) & 3;
  float a = float( ( ( ( g.x ^ g.y ) & 1 ) << 3 ) | ( ( g.y & 1 ) << 2 ) | ( ( ( g.x ^ g.y ) & 2 ) ) | ( ( g.y & 2 ) >> 1 ) ) * 0.3926991;
  float s = 0.0, N = float( uN );
  for ( int i = 0; i < uN; i++ ) {
    float k = ( float( i ) + 0.5 ) / N, b = a + float( i ) * 2.39996;
    vec2 uv = vUv + vec2( cos( b ) * uCam.y / uCam.x, sin( b ) ) * ( rayon * sqrt( k ) );
    vec3 v = pos( uv ) - p;
    // (ce qui dépasse compte d'après son angle, et de moins en moins en s'éloignant : un tuyau à dix centimètres d'un mur,
    // une poutre sous un plafond ne l'assombrissent qu'à leur contact, pas sur toute la largeur du rayon ; avant, un halo
    // sombre de 70 cm les bordait dans la halle du chai)
    float vv = dot( v, v ), f = max( 1.0 - vv / ( rm * rm * 1.3 ), 0.0 );
    s += max( dot( v, n ) - marge, 0.0 ) * inversesqrt( vv + 0.0004 ) * f * f;
  }
  float ao = clamp( 1.0 - s * 3.6 / N, 0.35, 1.0 );
  o = rendre( mix( ao, 1.0, smoothstep( 30.0, 55.0, z ) ), z );
}`;
// (le grain de l'occlusion fondu : le carré de 4 x 4 pixels où chaque angle passe une fois ; un voisin d'une autre
// profondeur ne compte pas : le coin d'un mur ne déteint pas sur ce qu'on voit derrière)
const ADOUCIR = TETE + `uniform sampler2D t;
void main() {
  ivec2 i = ivec2( gl_FragCoord.xy ), m = textureSize( t, 0 ) - 1;
  vec3 c = texelFetch( t, i, 0 ).rgb;
  float z = c.g * 255.0 + c.b, s = 0.0, w = 0.0;
  for ( int y = -2; y < 2; y++ ) for ( int x = -2; x < 2; x++ ) {
    vec3 v = texelFetch( t, clamp( i + ivec2( x, y ), ivec2( 0 ), m ), 0 ).rgb;
    float k = max( 1.0 - abs( v.g * 255.0 + v.b - z ) / ( 0.6 + 0.05 * z ), 0.0 ) + 0.0001;
    s += v.r * k; w += k;
  }
  o = vec4( s / w );
}`;
// Le plein écran final. uP : la force du halo, de l'occlusion, de la netteté, de la vignette ; uT : le contraste, la
// saturation, l'heure dorée, la nuit. Tout à zéro (uT.y à 1) : l'image de la scène, telle quelle.
const FINAL = TETE + `uniform sampler2D tScene;
uniform sampler2D tHalo;
uniform sampler2D tOcc;
uniform vec2 uPas;
uniform vec4 uP;
uniform vec4 uT;
void main() {
  vec3 c = texture( tScene, vUv ).rgb;
  if ( uP.z > 0.0 ) {
    // la netteté : l'écart du pixel à ses quatre voisins, borné (ni liseré clair ni liseré noir autour des contrastes forts)
    vec3 v = texture( tScene, vUv + vec2( uPas.x, 0.0 ) ).rgb + texture( tScene, vUv - vec2( uPas.x, 0.0 ) ).rgb + texture( tScene, vUv + vec2( 0.0, uPas.y ) ).rgb + texture( tScene, vUv - vec2( 0.0, uPas.y ) ).rgb;
    c = clamp( c + clamp( c - v * 0.25, -0.08, 0.08 ) * uP.z, 0.0, 1.0 );
  }
  // (l'occlusion retient la lumière du ciel, pas celle du soleil : un point déjà très clair, au soleil, en perd moins)
  if ( uP.y > 0.0 ) c *= mix( 1.0, texture( tOcc, vUv - uPas ).r, uP.y * ( 1.0 - 0.55 * smoothstep( 0.45, 0.9, max( c.r, max( c.g, c.b ) ) ) ) );
  if ( uP.x > 0.0 ) {
    // le halo s'ajoute « en écran » : une lumière déjà blanche ne brûle pas plus, son tour s'éclaire
    vec3 h = texture( tHalo, vUv ).rgb * uP.x; // (la racine de la lumière : des tons d'écran)
    c = 1.0 - ( 1.0 - c ) * ( 1.0 - min( h, 1.0 ) );
  }
  // l'étalonnage : une courbe en S douce autour du gris moyen, la saturation, la teinte de l'heure
  c = mix( c, c * c * ( 3.0 - 2.0 * c ), uT.x );
  float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
  c = mix( vec3( l ), c, uT.y );
  c *= mix( vec3( 1.0 ), vec3( 1.035, 1.0, 0.95 ), uT.z * ( 1.0 - uT.w ) ) * mix( vec3( 1.0 ), vec3( 0.97, 0.99, 1.03 ), uT.w );
  // la vignette : les coins un peu plus sombres, le regard au centre
  vec2 q = vUv - 0.5;
  c *= 1.0 - uP.w * smoothstep( 0.18, 0.75, dot( q, q ) * 1.6 );
  // (un grain d'un demi-niveau : pas de bandes dans le ciel ni dans la nuit)
  c += ( fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) - 0.5 ) / 255.0;
  o = vec4( c, 1.0 );
}`;

// Ce que fait chaque niveau (QUALITES.post, qualite.js) : 0 rien (la scène droit au canevas, comme avant : aucun coût),
// 1 le halo à trois niveaux, l'étalonnage et la vignette, 2 le halo à quatre niveaux et la netteté (un téléphone au palier
// haut), 3 ce qui lit la profondeur en plus (un ordinateur, dès le palier haut), 4 le même, plus fin (palier ultra).
export class Rendu {
  // aa : le canevas a l'anticrénelage (MSAA 4x), la cible du palier ultra le prend aussi ; coupe : ?post=0 (essais)
  constructor(renderer, { aa = false, coupe = false } = {}) {
    this.r = renderer; this.aa = aa; this.coupe = coupe;
    this.niveau = 0; this.net = 0; this.scene = null; this.passes = 0;
    // (essais : chaque effet se coupe à la main, CL.rendu.voir)
    this.voir = { halo: 1, occlusion: 1, ton: 1, vignette: 1, nettete: 1 };
    this.brut = renderer.render.bind(renderer);
    // tout ce qui dessine la scène du jeu au canevas passe par ici (la boucle, les bancs d'essai, les captures)
    // (la nuit voyage dans l'exposition jusqu'à la courbe des tons de toutes les matières : modeles.js, CustomToneMapping)
    renderer.render = (s, c) => { renderer.toneMappingExposure = EXPOSITION + UNI.uNuit.value; if (s === this.scene && renderer.getRenderTarget() === null && this.actif()) this.image(s, c); else this.brut(s, c); };
    this.miroir = null; // (le miroir de la Loire : miroir.js, posé par main.js)
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); // (un seul triangle qui déborde de l'écran : pas de diagonale dessinée deux fois)
    this.plein = new THREE.Mesh(g); this.plein.frustumCulled = false;
    this.sc = new THREE.Scene(); this.sc.add(this.plein); this.sc.matrixAutoUpdate = false;
    const mat = (f, u) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: SOMMET, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false });
    const v2 = () => ({ value: new THREE.Vector2() });
    this.mClair = mat(CLAIR, { t: { value: null }, uPas: v2(), uS: v2() });
    this.mReduire = mat(REDUIRE, { t: { value: null }, uPas: v2() });
    this.mMonter = mat(MONTER, { t: { value: null }, tPlus: { value: null }, uPas: v2(), uK: v2() });
    this.mOcc = mat(OCCLUSION, { tProf: { value: null }, uPas: v2(), uCam: { value: new THREE.Vector4() }, uN: { value: 8 } });
    this.mAdoucir = mat(ADOUCIR, { t: { value: null } });
    this.mFinal = mat(FINAL, { tScene: { value: null }, tHalo: { value: null }, tOcc: { value: null }, uPas: v2(), uP: { value: new THREE.Vector4() }, uT: { value: new THREE.Vector4(0, 1, 0, 0) } });
    this.copie = null; this.cible = null; this.bas = []; this.haut = []; this.occ = null; this.l = 0; this.h = 0; this.prof = false;
    this.taille = new THREE.Vector2();
  }
  actif() { return !this.coupe && this.niveau > 0; }
  // (au niveau 0, un téléphone qui descend de palier : les images de travail rendues à la carte graphique)
  regler(q) { this.niveau = this.coupe ? 0 : q.post || 0; this.miroir?.regler(this.niveau >= 4 ? 1 : this.niveau === 3 ? 2 : 0); if (!this.niveau) this.liberer(); }
  // la netteté, d'après ce que la résolution adaptative a retiré : rien tant que l'image garde les trois quarts de la
  // finesse de l'écran (ou du double des pixels CSS : au rapport 1,5 d'un écran à double densité, elle faisait scintiller
  // les arêtes d'un quart de plus, banc crenelage : 0,59 -> 0,73), jusqu'à 0,4 quand elle est bien en dessous
  nettete(ratio, dpr) { this.net = Math.max(0, Math.min(0.4, (0.74 - ratio / Math.min(dpr, 2)) * 2.5)); }
  // Les images de travail, à la taille du canevas (elles suivent la résolution adaptative : vérifié à chaque image, refait
  // seulement quand elle change). D'où vient l'image de la scène :
  //  - la copie (paliers moyen et haut) : la scène est dessinée au canevas, comme avant, puis recopiée dans une texture.
  //    Le canevas garde son anticrénelage, que le navigateur résout au mieux (dans la tuile sur les cartes à tuiles, les
  //    téléphones, les Mac) ; une cible anticrénelée à nous garderait tous ses échantillons en mémoire avant de les
  //    résoudre (mesuré, M1, palier haut, 1280 x 800 : 2 ms de carte graphique de plus par image, contre 0,2 pour la copie) ;
  //  - la cible (palier ultra) : l'occlusion veut la profondeur, que le canevas ne donne pas. Elle est comme le canevas
  //    (tons d'écran, 8 bits ; isXRRenderTarget fait garder à three.js la conversion des tons et des couleurs qu'il réserve
  //    au canevas : les mêmes programmes, la même image ; RGBA8 imposé : la conversion est faite par les shaders, pas une
  //    seconde fois par la carte graphique).
  images(l, h, prof) {
    if (this.l === l && this.h === h && this.prof === prof && (this.cible || this.copie)) return;
    this.liberer();
    this.l = l; this.h = h; this.prof = prof;
    if (prof) {
      const c = this.cible = new THREE.WebGLRenderTarget(l, h, { samples: this.aa ? 4 : 0, depthBuffer: true, stencilBuffer: false, generateMipmaps: false });
      c.isXRRenderTarget = true; c.texture.colorSpace = THREE.SRGBColorSpace; c.texture.internalFormat = 'RGBA8';
      c.depthTexture = new THREE.DepthTexture(l, h); c.depthTexture.type = THREE.UnsignedIntType; c.depthTexture.minFilter = c.depthTexture.magFilter = THREE.NearestFilter;
    } else {
      const t = this.copie = new THREE.FramebufferTexture(l, h);
      t.minFilter = t.magFilter = THREE.LinearFilter;
    }
    const petite = (w, k) => new THREE.WebGLRenderTarget(Math.max(1, Math.round(l / w)), Math.max(1, Math.round(h / w)), { depthBuffer: false, stencilBuffer: false, generateMipmaps: false, format: k ? THREE.RedFormat : THREE.RGBAFormat });
    for (let i = 0, w = 4; i < 4; i++, w *= 2) { this.bas.push(petite(w)); if (i < 3) this.haut.push(petite(w)); }
    if (prof) this.occ = [petite(2), petite(2, true)];
  }
  liberer() {
    for (const c of [this.cible, this.copie, ...this.bas, ...this.haut, ...(this.occ || [])]) if (c) { c.depthTexture?.dispose(); c.dispose(); }
    this.cible = null; this.copie = null; this.bas = []; this.haut = []; this.occ = null;
  }
  passe(m, cible) { this.passes++; this.plein.material = m; this.r.setRenderTarget(cible); this.brut(this.sc, this.cam); }
  image(scene, camera) {
    const r = this.r, V = this.voir, n = this.niveau;
    // l'heure ne teinte que le dehors : dans une pièce éclairée (meteo.js : ETAT.abri ; le bureau, la maison, le chai,
    // l'église, Solumatic), l'image est la même de jour et de nuit, son halo entre celui du jour et celui de la nuit
    const abri = ETAT.abri, nuit = abri ? 0 : UNI.uNuit.value, dore = abri ? 0 : UNI.uDore.value, nh = abri ? 0.45 : nuit;
    this.passes = 0; // (les pleins écrans de cette image : les bancs)
    r.getDrawingBufferSize(this.taille);
    const l = this.taille.x, h = this.taille.y, occlusion = n >= 3 && V.occlusion > 0;
    this.images(l, h, n >= 3);
    // (le miroir d'abord : il met à jour les matrices de la scène et la carte d'ombre, l'image ne les refait pas)
    const fait = this.miroir !== null && this.miroir.maj(r, this.brut, scene, camera, l, h);
    scene.matrixWorldAutoUpdate = !fait;
    let image;
    if (this.cible) { r.setRenderTarget(this.cible); this.brut(scene, camera); image = this.cible.texture; }
    else { this.brut(scene, camera); r.copyFramebufferToTexture(this.copie); image = this.copie; }
    scene.matrixWorldAutoUpdate = true;
    const halo = n >= 1 ? V.halo : 0;
    if (halo > 0) {
      // le jour, seul ce qui est presque blanc rayonne un peu (le ciel près du soleil, un mur de tuffeau en plein soleil) ;
      // la nuit, le seuil descend : les fenêtres, les réverbères, les phares, les guirlandes
      const N = n >= 2 ? 4 : 3, B = this.bas, H = this.haut;
      let u = this.mClair.uniforms; u.t.value = image; u.uPas.value.set(1 / l, 1 / h); u.uS.value.set(0.8 - 0.4 * nh - 0.08 * dore * (1 - nh), 0.22);
      this.passe(this.mClair, B[0]);
      for (let i = 1; i < N; i++) { u = this.mReduire.uniforms; u.t.value = B[i - 1].texture; u.uPas.value.set(0.5 / B[i - 1].width, 0.5 / B[i - 1].height); this.passe(this.mReduire, B[i]); }
      // (en remontant, chaque niveau ajoute le sien : un cœur serré autour de la lumière, une lueur large autour)
      let src = B[N - 1];
      for (let i = N - 2; i >= 0; i--) {
        u = this.mMonter.uniforms; u.t.value = src.texture; u.tPlus.value = B[i].texture; u.uPas.value.set(0.5 / src.width, 0.5 / src.height); u.uK.value.set(i ? 0.6 : 0.7, i ? 0.4 : 0.3);
        this.passe(this.mMonter, H[i]); src = H[i];
      }
    }
    if (occlusion) {
      const u = this.mOcc.uniforms, t = Math.tan(camera.fov * Math.PI / 360);
      u.tProf.value = this.cible.depthTexture; u.uPas.value.set(2 / l, 2 / h); u.uN.value = n >= 4 ? 14 : 8; u.uCam.value.set(t * camera.aspect, t, camera.near, camera.far);
      this.passe(this.mOcc, this.occ[0]);
      const a = this.mAdoucir.uniforms; a.t.value = this.occ[0].texture;
      this.passe(this.mAdoucir, this.occ[1]);
    }
    const u = this.mFinal.uniforms, ton = V.ton;
    u.tScene.value = image; u.tHalo.value = halo > 0 ? this.haut[0].texture : null; u.tOcc.value = occlusion ? this.occ[1].texture : null;
    u.uPas.value.set(1 / l, 1 / h);
    u.uP.value.set(halo * (0.42 + 0.4 * nh), occlusion ? (abri ? 0.45 : 0.7) * V.occlusion : 0, n >= 2 ? this.net * V.nettete : 0, 0.2 * V.vignette);
    // (la nuit, la courbe en S boucherait les ombres : presque droite ; la saturation un peu relevée le jour seulement :
    // la nuit, la courbe des tons la baisse déjà, à tous les paliers, modeles.js)
    u.uT.value.set(ton * 0.16 * (1 - 0.75 * nuit), 1 + ton * 0.07 * (1 - nuit), ton * dore, ton * nuit);
    this.passe(this.mFinal, null);
  }
}
