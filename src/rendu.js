// Le post-traitement : l'image de la scène reprise (recopiée du canevas, qui garde son anticrénelage ; au palier ultra,
// dessinée dans une cible qui donne aussi sa profondeur), puis un seul plein écran qui pose le halo des lumières (fenêtres
// la nuit, réverbères, phares, guirlandes, lumières de bal), l'étalonnage (courbe douce, saturation, teinte chaude aux
// heures dorées, froide la nuit), une vignette légère, un peu de netteté quand la résolution adaptative est basse et, au
// palier ultra, une occlusion ambiante d'après la profondeur. Tout se règle par des uniformes : aucun shader du jeu n'est
// recompilé quand un effet se coupe ou que le palier change. Fiche : .claude/rules/rendu.md.
import * as THREE from 'three';
import { UNI, EXPOSITION, SOLEIL } from './modeles.js';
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
// Les rayons du soleil (27/12/2026, « volumetric light ») : à la moitié de la taille, on avance de la caméra jusqu'à ce que
// voit le pixel (45 m au plus) et l'on demande à la carte d'ombre, à chaque pas, si l'air y est au soleil. Les branches,
// les toits, les gens découpent la lumière dans l'air ; elle vient surtout de face, à contre-jour. Le départ est décalé
// d'un pixel à l'autre (seize décalages, un carré de 4 x 4), le même flou que l'occlusion les réunit.
const RAYONS = TETE + `uniform sampler2D tProf;
uniform sampler2D tOmbre;
uniform vec4 uCam;
uniform mat4 uOmbre; // de la vue de la caméra à la carte d'ombre
uniform vec3 uSol; // le soleil, dans la vue
uniform vec2 uR; // les pas, la densité de l'air
#include <packing>
void main() {
  ivec2 t = textureSize( tProf, 0 ), i = min( ivec2( vUv * vec2( t ) ), t - 1 );
  float d = texelFetch( tProf, i, 0 ).r, z = uCam.z * uCam.w / ( uCam.w - d * ( uCam.w - uCam.z ) );
  vec3 v = vec3( ( vUv * 2.0 - 1.0 ) * uCam.xy, -1.0 );
  float lv = length( v ), fin = min( z * lv, 45.0 ), k = max( dot( v / lv, uSol ), 0.0 ), s = 0.0;
  float phase = 0.06 + 0.25 * k * k + 0.9 * pow( k, 9.0 );
  ivec2 g = ivec2( gl_FragCoord.xy ) & 3;
  float a = ( float( ( ( ( g.x ^ g.y ) & 1 ) << 3 ) | ( ( g.y & 1 ) << 2 ) | ( ( ( g.x ^ g.y ) & 2 ) ) | ( ( g.y & 2 ) >> 1 ) ) + 0.5 ) / 16.0;
  vec4 o0 = uOmbre * vec4( 0.0, 0.0, 0.0, 1.0 ), o1 = uOmbre * vec4( v / lv * fin, 1.0 );
  int n = int( uR.x );
  for ( int j = 0; j < n; j++ ) {
    vec3 q = mix( o0.xyz, o1.xyz, ( float( j ) + a ) / uR.x );
    vec2 b = abs( q.xy * 2.0 - 1.0 );
    // (hors du cadre de la carte d'ombre, on ne sait pas : à moitié)
    s += max( b.x, b.y ) > 0.98 ? 0.5 : step( q.z - 0.0012, unpackRGBAToDepth( texture( tOmbre, q.xy ) ) );
  }
  float zz = min( z / 60.0, 0.9999 ) * 255.0;
  o = vec4( s / uR.x * ( 1.0 - exp( - fin * uR.y ) ) * phase, floor( zz ) / 255.0, fract( zz ), 1.0 );
}`;
// L'anticrénelage temporel (27/12/2026 ; Teddy : « optimise le scintillement, qui est trop fort à mon goût ») : les branches, les
// arêtes, les petites pierres plus fines qu'un pixel s'allumaient et s'éteignaient en avançant. Chaque image, prise à une
// fraction de pixel de la précédente, se mêle à un dixième au passé ; le passé est relu là où ce point du décor était à
// l'écran (sa profondeur, la caméra d'avant), en cubique (il ne s'empâte pas), puis ramené dans les couleurs des neuf pixels
// d'aujourd'hui (la moyenne et l'écart type) : ce qui a bougé ou vient d'apparaître ne traîne pas. Le véhicule conduit
// avance avec la caméra : son passé est au même endroit de l'écran.
const TEMPOREL = TETE + `uniform sampler2D t;
uniform sampler2D tH;
uniform sampler2D tProf;
uniform vec4 uCam;
uniform mat4 uAvant, uEngin;
uniform vec3 uE0, uE1;
uniform vec2 uPas;
uniform float uK;
void main() {
  ivec2 i = ivec2( gl_FragCoord.xy ), f = textureSize( t, 0 ) - 1, ip = i;
  vec3 c = texelFetch( t, i, 0 ).rgb, m1 = vec3( 0.0 ), m2 = vec3( 0.0 );
  float d = 1.0;
  for ( int y = -1; y <= 1; y++ ) for ( int x = -1; x <= 1; x++ ) {
    ivec2 q = clamp( i + ivec2( x, y ), ivec2( 0 ), f );
    vec3 e = texelFetch( t, q, 0 ).rgb; m1 += e; m2 += e * e;
    float p = texelFetch( tProf, q, 0 ).r; if ( p < d ) { d = p; ip = q; }
  }
  // (le voisin le plus proche de nous mène : le bord d'un objet suit l'objet, pas le fond)
  vec2 u = ( vec2( ip ) + 0.5 ) * uPas;
  float z = uCam.z * uCam.w / ( uCam.w - d * ( uCam.w - uCam.z ) );
  vec3 v = vec3( ( u * 2.0 - 1.0 ) * uCam.xy * z, - z ), g = ( uEngin * vec4( v, 1.0 ) ).xyz;
  vec4 a = uAvant * vec4( v, 1.0 );
  vec2 h = vUv + ( all( greaterThan( g, uE0 ) ) && all( lessThan( g, uE1 ) ) ? vec2( 0.0 ) : a.xy / max( a.w, 0.01 ) * 0.5 + 0.5 - u );
  if ( uK >= 1.0 || a.w < 0.05 || any( lessThan( h, vec2( 0.0 ) ) ) || any( greaterThan( h, vec2( 1.0 ) ) ) ) { o = vec4( c, 1.0 ); return; }
  // (Catmull-Rom en cinq lectures filtrées)
  vec2 s = h / uPas, b = floor( s - 0.5 ) + 0.5, w = s - b, w0 = w * ( -0.5 + w * ( 1.0 - 0.5 * w ) ), w1 = 1.0 + w * w * ( -2.5 + 1.5 * w ), w2 = w * ( 0.5 + w * ( 2.0 - 1.5 * w ) ), w3 = w * w * ( -0.5 + 0.5 * w ), wm = w1 + w2;
  vec2 p0 = ( b - 1.0 ) * uPas, p3 = ( b + 2.0 ) * uPas, pm = ( b + w2 / wm ) * uPas;
  vec4 e = vec4( texture( tH, vec2( pm.x, p0.y ) ).rgb, 1.0 ) * ( wm.x * w0.y ) + vec4( texture( tH, vec2( p0.x, pm.y ) ).rgb, 1.0 ) * ( w0.x * wm.y ) + vec4( texture( tH, pm ).rgb, 1.0 ) * ( wm.x * wm.y ) + vec4( texture( tH, vec2( p3.x, pm.y ) ).rgb, 1.0 ) * ( w3.x * wm.y ) + vec4( texture( tH, vec2( pm.x, p3.y ) ).rgb, 1.0 ) * ( wm.x * w3.y );
  vec3 q = max( e.rgb / e.w, 0.0 );
  m1 /= 9.0; vec3 et = 1.25 * sqrt( max( m2 / 9.0 - m1 * m1, 0.0 ) ) + 0.004, k = abs( q - m1 ) / et;
  q = m1 + ( q - m1 ) / max( 1.0, max( k.x, max( k.y, k.z ) ) );
  o = vec4( mix( q, c, uK ), 1.0 );
}`;
// (huit places dans le pixel, bien réparties : la suite de Halton en base 2 et 3)
const BOUGE = [[0, -0.1667], [-0.25, 0.1667], [0.25, -0.3889], [-0.375, -0.0556], [0.125, 0.2778], [-0.125, -0.2778], [0.375, 0.0556], [-0.4375, 0.3889]];
// Le plein écran final. uP : la force du halo, de l'occlusion, de la netteté, de la vignette ; uT : le contraste, la
// saturation, l'heure dorée, la nuit. Tout à zéro (uT.y à 1) : l'image de la scène, telle quelle.
const FINAL = TETE + `uniform sampler2D tScene;
uniform sampler2D tHalo;
uniform sampler2D tOcc;
uniform sampler2D tRayons;
uniform sampler2D tProf;
uniform vec4 uCam;
uniform vec4 uFl; // le flou de mouvement : sa force (0 : rien), la longueur la plus grande
uniform mat4 uAvant; // de la vue de cette image à l'écran de l'image d'avant
uniform mat4 uEngin; // de la vue au véhicule qu'on conduit
uniform vec3 uE0, uE1; // sa boîte
uniform vec4 uRay; // la couleur des rayons du soleil, leur force
uniform vec2 uPas;
uniform vec4 uP;
uniform vec4 uT;
uniform vec3 uPente, uDecal, uGamma; // l'étalonnage (ETALONS)
vec3 vue( vec2 uv ) {
  float d = texture( tProf, uv ).r, z = uCam.z * uCam.w / ( uCam.w - d * ( uCam.w - uCam.z ) );
  return vec3( ( uv * 2.0 - 1.0 ) * uCam.xy * z, - z );
}
// (le véhicule qu'on conduit avance avec la caméra : lui reste net)
bool engin( vec3 v ) { vec3 q = ( uEngin * vec4( v, 1.0 ) ).xyz; return all( greaterThan( q, uE0 ) ) && all( lessThan( q, uE1 ) ); }
void main() {
  vec3 c = texture( tScene, vUv ).rgb;
  bool flou = false;
  if ( uFl.x > 0.0 ) {
    // le flou de mouvement (27/12/2026, « motion blur ») : où ce point du décor était à l'écran l'image d'avant, d'après sa
    // profondeur ; sept lectures le long de ce chemin. Le bord de la route file, l'horizon et le véhicule restent nets
    vec3 v = vue( vUv );
    if ( ! engin( v ) ) {
      vec4 a = uAvant * vec4( v, 1.0 );
      vec2 d = a.w > 0.05 ? ( a.xy / a.w * 0.5 + 0.5 - vUv ) * uFl.x : vec2( 0.0 );
      float l = length( d ); d *= min( 1.0, uFl.y / max( l, 1e-6 ) );
      if ( l > 0.0012 ) {
        float w = 1.0, j = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) - 0.5;
        for ( int i = 1; i < 7; i++ ) {
          vec2 q = vUv + d * ( ( float( i ) + j ) / 6.0 - 0.5 );
          if ( ! engin( vue( clamp( q, 0.001, 0.999 ) ) ) ) { c += texture( tScene, q ).rgb; w += 1.0; }
        }
        c /= w; flou = true;
      }
    }
  }
  if ( uP.z > 0.0 && ! flou ) {
    // la netteté : l'écart du pixel à ses quatre voisins, borné (ni liseré clair ni liseré noir autour des contrastes forts)
    vec3 v = texture( tScene, vUv + vec2( uPas.x, 0.0 ) ).rgb + texture( tScene, vUv - vec2( uPas.x, 0.0 ) ).rgb + texture( tScene, vUv + vec2( 0.0, uPas.y ) ).rgb + texture( tScene, vUv - vec2( 0.0, uPas.y ) ).rgb;
    c = clamp( c + clamp( c - v * 0.25, -0.08, 0.08 ) * uP.z, 0.0, 1.0 );
  }
  // (l'occlusion retient la lumière du ciel, pas celle du soleil : un point déjà très clair, au soleil, en perd moins)
  if ( uP.y > 0.0 ) c *= mix( 1.0, texture( tOcc, vUv - uPas ).r, uP.y * ( 1.0 - 0.55 * smoothstep( 0.45, 0.9, max( c.r, max( c.g, c.b ) ) ) ) );
  if ( uRay.w > 0.0 ) c = 1.0 - ( 1.0 - c ) * ( 1.0 - min( uRay.rgb * ( texture( tRayons, vUv - uPas ).r * uRay.w ), 0.9 ) );
  if ( uP.x > 0.0 ) {
    // le halo s'ajoute « en écran » : une lumière déjà blanche ne brûle pas plus, son tour s'éclaire
    vec3 h = texture( tHalo, vUv ).rgb * uP.x; // (la racine de la lumière : des tons d'écran)
    // (31/12/2026 : une grande surface déjà claire, le portail éclairé de l'église, la bouche du tunnel, recevait son propre
    // halo et perdait ses joints et ses moulures ; un point déjà clair en prend de moins en moins, son tour le garde)
    h *= 1.0 - 0.85 * smoothstep( 0.42, 0.88, max( c.r, max( c.g, c.b ) ) );
    c = 1.0 - ( 1.0 - c ) * ( 1.0 - min( h, 1.0 ) );
  }
  // l'étalonnage, comme au cinéma (27/12/2026, « colour grade ») : la pente (les clairs), le décalage (les ombres), le gamma
  // (les tons moyens), couleur par couleur, d'après l'heure et le temps ; puis une courbe en S douce, la saturation
  c = pow( clamp( c * uPente + uDecal * ( 1.0 - c ), 0.0, 1.0 ), uGamma );
  c = mix( c, c * c * ( 3.0 - 2.0 * c ), uT.x );
  float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
  c = mix( vec3( l ), c, uT.y );
  // la vignette : les coins un peu plus sombres, le regard au centre
  vec2 q = vUv - 0.5;
  c *= 1.0 - uP.w * smoothstep( 0.18, 0.75, dot( q, q ) * 1.6 );
  // (un grain d'un demi-niveau : pas de bandes dans le ciel ni dans la nuit)
  c += ( fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) - 0.5 ) / 255.0;
  o = vec4( c, 1.0 );
}`;

// L'étalonnage de chaque heure et de chaque temps : la pente (rouge, vert, bleu), le décalage des ombres, le gamma (plus de 1 :
// plus sombre), la saturation, la courbe en S. Le jour d'hiver, clair, les ombres à peine froides ; l'heure dorée, des clairs
// chauds contre des ombres bleu ardoise (sans elles, toute l'image virait à l'orange) ; la nuit, un bleu tenu ; la brume, des
// noirs laiteux et peu de couleur ; la neige, propre et froide ; dedans, neutre, un peu chaud. Mêlés par etalonner().
const ETALONS = {
  // (le jour, presque neutre : plus chaud ou plus saturé, les maisons blanches jaunissent, banc caves)
  jour: [1.003, 1, 1.008, -0.002, 0, 0.005, 1, 0.995, 0.99, 1.05, 0.13],
  dore: [1.035, 1, 0.955, -0.012, 0.002, 0.026, 1, 0.99, 0.97, 1.03, 0.17],
  nuit: [0.97, 0.99, 1.03, 0, 0.002, 0.008, 1, 1, 0.985, 1.02, 0.04],
  brume: [0.98, 0.99, 1, 0.016, 0.018, 0.024, 0.98, 0.98, 0.98, 0.9, 0.06],
  neige: [1, 1.01, 1.025, -0.004, 0, 0.012, 0.985, 0.98, 0.97, 0.98, 0.13],
  dedans: [1.01, 1, 0.985, 0, 0, 0.004, 1, 1, 1, 1.06, 0.15],
};
const NEUTRE = [1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], ET = new Float64Array(11);
function etalonner(ton, dore, nuit, abri) {
  const m = (B, k) => { for (let i = 0; i < 11; i++) ET[i] += (B[i] - ET[i]) * k; };
  ET.set(ETALONS.jour); m(ETALONS.dore, dore); m(ETALONS.neige, ETAT.neige * (1 - 0.6 * dore)); m(ETALONS.brume, ETAT.brume * 0.85); m(ETALONS.nuit, nuit);
  if (abri) ET.set(ETALONS.dedans);
  if (ton < 1) m(NEUTRE, 1 - ton);
  return ET;
}
// Ce que fait chaque niveau (QUALITES.post, qualite.js) : 0 rien (la scène droit au canevas, comme avant : aucun coût),
// 1 le halo à trois niveaux, l'étalonnage et la vignette, 2 le halo à quatre niveaux et la netteté (un téléphone au palier
// haut), 3 ce qui lit la profondeur en plus (un ordinateur, dès le palier haut), 4 le même, plus fin (palier ultra).
export class Rendu {
  // aa : le canevas a l'anticrénelage (MSAA 4x), la cible du palier ultra le prend aussi ; coupe : ?post=0 (essais)
  constructor(renderer, { aa = false, coupe = false } = {}) {
    this.r = renderer; this.aa = aa; this.coupe = coupe;
    this.niveau = 0; this.net = 0; this.scene = null; this.passes = 0;
    // (essais : chaque effet se coupe à la main, CL.rendu.voir)
    this.voir = { halo: 1, occlusion: 1, rayons: 1, flou: 1, ton: 1, vignette: 1, nettete: 1, temporel: 1 };
    this.brut = renderer.render.bind(renderer);
    // tout ce qui dessine la scène du jeu au canevas passe par ici (la boucle, les bancs d'essai, les captures)
    // (la nuit voyage dans l'exposition jusqu'à la courbe des tons de toutes les matières : modeles.js, CustomToneMapping)
    renderer.render = (s, c) => { renderer.toneMappingExposure = EXPOSITION + UNI.uNuit.value; if (s === this.scene && renderer.getRenderTarget() === null && this.actif()) this.image(s, c); else this.brut(s, c); };
    // (le véhicule qu'on conduit, donné par main.js à chaque image : flou.force de 0 à 1, flou.dt, flou.groupe, flou.boite)
    this.flou = { force: 0, dt: 1 / 60, groupe: null, boite: null, tenu: false }; // (tenu : on conduit, la boîte est à jour)
    this.avantVP = new THREE.Matrix4(); this.avantPos = new THREE.Vector3(1e9, 0, 0); this.calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.soleil = null; // (la lumière du soleil et sa carte d'ombre, posées par main.js : les rayons)
    this.miroirs = []; this.pasMiroir = 0; // (ceux de la Loire et de la piste cirée des Caves : miroir.js, posés par main.js)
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
    this.mRayons = mat(RAYONS, { tProf: { value: null }, tOmbre: { value: null }, uCam: { value: new THREE.Vector4() }, uOmbre: { value: new THREE.Matrix4() }, uSol: { value: new THREE.Vector3() }, uR: v2() });
    this.mTemps = mat(TEMPOREL, { t: { value: null }, tH: { value: null }, tProf: { value: null }, uCam: { value: new THREE.Vector4() }, uAvant: { value: new THREE.Matrix4() }, uEngin: { value: new THREE.Matrix4() }, uE0: { value: new THREE.Vector3() }, uE1: { value: new THREE.Vector3() }, uPas: v2(), uK: { value: 1 } });
    // (temporel : posé à 1 par la boucle du jeu avant chaque image, repris ici ; une capture, un banc : l'image seule, nette)
    this.temporel = 0; this.passe_ = null; this.nPasse = 0; this.suite = false; this.flottant = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');
    this.mFinal = mat(FINAL, { tScene: { value: null }, tHalo: { value: null }, tOcc: { value: null }, tRayons: { value: null }, tProf: { value: null }, uCam: { value: new THREE.Vector4() }, uFl: { value: new THREE.Vector4() }, uAvant: { value: new THREE.Matrix4() }, uEngin: { value: new THREE.Matrix4() }, uE0: { value: new THREE.Vector3() }, uE1: { value: new THREE.Vector3() }, uRay: { value: new THREE.Vector4() }, uPas: v2(), uP: { value: new THREE.Vector4() }, uT: { value: new THREE.Vector4(0, 1, 0, 0) }, uPente: { value: new THREE.Vector3(1, 1, 1) }, uDecal: { value: new THREE.Vector3() }, uGamma: { value: new THREE.Vector3(1, 1, 1) } });
    this.copie = null; this.cible = null; this.bas = []; this.haut = []; this.occ = null; this.l = 0; this.h = 0; this.prof = false;
    this.taille = new THREE.Vector2();
  }
  actif() { return !this.coupe && this.niveau > 0; }
  // (au niveau 0, un téléphone qui descend de palier : les images de travail rendues à la carte graphique)
  regler(q) { this.niveau = this.coupe ? 0 : q.post || 0; this.pasMiroir = this.niveau >= 4 ? 1 : this.niveau === 3 ? 2 : 0; for (const m of this.miroirs) m.regler(this.pasMiroir); if (!this.niveau) this.liberer(); }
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
    if (prof) this.occ = [petite(2), petite(2, true), petite(2, true)]; // (l'occlusion ou les rayons avant le flou, l'une, les autres)
  }
  liberer() {
    for (const c of [this.cible, this.copie, ...this.bas, ...this.haut, ...(this.occ || []), ...(this.passe_ || [])]) if (c) { c.depthTexture?.dispose(); c.dispose(); }
    this.cible = null; this.copie = null; this.bas = []; this.haut = []; this.occ = null; this.passe_ = null; this.suite = false;
  }
  passe(m, cible) { this.passes++; this.plein.material = m; this.r.setRenderTarget(cible); this.brut(this.sc, this.cam); }
  // L'anticrénelage temporel : l'image d'aujourd'hui mêlée au passé ; rend la texture. Rien du passé si la caméra a sauté
  lisser(camera, l, h, image) {
    if (!this.passe_) this.passe_ = [0, 1].map(() => new THREE.WebGLRenderTarget(l, h, { depthBuffer: false, stencilBuffer: false, generateMipmaps: false, type: THREE.HalfFloatType }));
    const u = this.mTemps.uniforms, t = Math.tan(camera.fov * Math.PI / 360), F = this.flou, i = this.nPasse++ & 1;
    u.t.value = image; u.tH.value = this.passe_[1 - i].texture; u.tProf.value = this.cible.depthTexture; u.uPas.value.set(1 / l, 1 / h); u.uCam.value.set(t * camera.aspect, t, camera.near, camera.far);
    u.uAvant.value.multiplyMatrices(this.avantVP, camera.matrixWorld);
    if (F.tenu) { u.uEngin.value.copy(F.groupe.matrixWorld).invert().multiply(camera.matrixWorld); u.uE0.value.copy(F.boite.min); u.uE1.value.copy(F.boite.max); } else { u.uE0.value.setScalar(1e9); u.uE1.value.setScalar(-1e9); }
    u.uK.value = this.suite && this.avantPos.distanceToSquared(camera.position) < 9 ? 0.1 : 1; this.suite = true;
    this.passe(this.mTemps, this.passe_[i]); return this.passe_[i].texture;
  }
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
    let fait = false; for (const m of this.miroirs) if (m.maj(r, this.brut, scene, camera, l, h)) fait = true;
    scene.matrixWorldAutoUpdate = !fait;
    let image;
    const tp = this.temporel > 0 && n >= 3 && V.temporel > 0 && this.flottant; this.temporel = 0;
    if (this.cible) {
      const e = camera.projectionMatrix.elements, e8 = e[8], e9 = e[9];
      if (tp) { const b = BOUGE[this.nPasse % 8]; e[8] += 2 * b[0] / l; e[9] += 2 * b[1] / h; }
      r.setRenderTarget(this.cible); this.brut(scene, camera); image = this.cible.texture;
      if (tp) { e[8] = e8; e[9] = e9; image = this.lisser(camera, l, h, image); } else this.suite = false;
    }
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
    // les rayons du soleil : dehors, de jour ; plus d'air éclairé dans la brume et à l'heure dorée, aucun sous la neige qui tombe
    const L = this.soleil, carte = L && L.castShadow && L.shadow.map, fr = n >= 3 && carte && !abri ? V.rayons * (1 - nuit) * (1 - ETAT.flocons) * (1 - 0.6 * Math.max(0, ETAT.couvert - ETAT.brume)) : 0;
    if (fr > 0.01) {
      const u = this.mRayons.uniforms, t = Math.tan(camera.fov * Math.PI / 360);
      u.tProf.value = this.cible.depthTexture; u.tOmbre.value = carte.texture; u.uCam.value.set(t * camera.aspect, t, camera.near, camera.far);
      u.uOmbre.value.multiplyMatrices(L.shadow.matrix, camera.matrixWorld); u.uSol.value.copy(SOLEIL).transformDirection(camera.matrixWorldInverse);
      u.uR.value.set(n >= 4 ? 20 : 12, 0.012 + 0.014 * dore + 0.04 * ETAT.brume);
      this.passe(this.mRayons, this.occ[0]);
      const a = this.mAdoucir.uniforms; a.t.value = this.occ[0].texture;
      this.passe(this.mAdoucir, this.occ[2]);
    }
    const u = this.mFinal.uniforms, ton = V.ton;
    u.tScene.value = image; u.tHalo.value = halo > 0 ? this.haut[0].texture : null; u.tOcc.value = occlusion ? this.occ[1].texture : null;
    u.tRayons.value = fr > 0.01 ? this.occ[2].texture : null; u.uRay.value.set(1, 0.93 - 0.2 * dore, 0.8 - 0.38 * dore, fr > 0.01 ? fr * (1.05 - 0.25 * dore) : 0);
    u.uPas.value.set(1 / l, 1 / h);
    u.uP.value.set(halo * (0.42 + 0.4 * nh), occlusion ? (abri ? 0.45 : 0.7) * V.occlusion : 0, n >= 2 ? Math.max(this.net, tp ? 0.3 : 0) * V.nettete : 0, // (l'image mêlée au passé est un peu plus douce)
      0.2 * V.vignette);
    // (la nuit, la courbe en S boucherait les ombres : presque droite ; la saturation un peu relevée le jour seulement :
    // la nuit, la courbe des tons la baisse déjà, à tous les paliers, modeles.js)
    const E = etalonner(ton, dore, nuit, abri);
    u.uPente.value.set(E[0], E[1], E[2]); u.uDecal.value.set(E[3], E[4], E[5]); u.uGamma.value.set(E[6], E[7], E[8]); u.uT.value.set(E[10], E[9], 0, 0);
    // le flou de mouvement : au volant, lancé ; rien si la caméra a sauté, si le joueur préfère moins de mouvement
    const F = this.flou, ff = n >= 3 && F.force > 0.01 && F.boite && !this.calme && this.avantPos.distanceToSquared(camera.position) < 9 ? F.force * V.flou : 0;
    u.uFl.value.set(ff * Math.min(1.5, 1 / 60 / Math.max(F.dt, 0.004)) * 1.0, 0.035, 0, 0); // (la pose : un soixantième de seconde, la même à toute cadence)
    if (ff) {
      const t = Math.tan(camera.fov * Math.PI / 360);
      u.tProf.value = this.cible.depthTexture; u.uCam.value.set(t * camera.aspect, t, camera.near, camera.far);
      u.uAvant.value.multiplyMatrices(this.avantVP, camera.matrixWorld);
      u.uEngin.value.copy(F.groupe.matrixWorld).invert().multiply(camera.matrixWorld); u.uE0.value.copy(F.boite.min); u.uE1.value.copy(F.boite.max);
    } else u.tProf.value = null;
    this.avantVP.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); this.avantPos.copy(camera.position);
    this.passe(this.mFinal, null);
  }
}
