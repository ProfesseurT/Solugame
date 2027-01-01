// Tournée générale : boucle de jeu, assemblage du monde, des personnages et de l'interface.
import './chunks.js'; // (avant modeles.js : les shaders d'origine, pour la maquette de l'accueil)
import * as relief from './relief.js';
import * as THREE from 'three';
import { construireMonde, BRUME, SOLEIL } from './monde.js';
import { forger } from './tuffeau.js'; // la roche des falaises : ses textures, forgées par la carte graphique
import { UNI, compacter, indexer, MAT, B, RENDU, BRUME_PLEINE } from './modeles.js';
import { Collisions } from './collisions.js';
import { tracteur, van, voiture, voitureConduite, camionConduit, allumerPhares, geoCartonOuvert, casserVitres, jeterVitres, VITRES, modelesVoitures, affinerVoiture, electrique, COULEURS_E } from './engins.js';
import { perso, HEROS, tirerApparence } from './perso.js';
import { Pieton, Passant, ECART } from './pieton.js';
import { Tracteur, Voiture, natureSol, boutsD, boutDe, BOUTS, TEMPERAMENTS } from './vehicules.js';
import { Camera } from './camera.js';
import { Controles } from './controles.js';
import { Hud } from './hud.js';
import { Telephone } from './telephone.js';
import { Gps, COULEUR_GPS } from './gps.js';
import { PC } from './pc.js';
import { Mission, COULEUR } from './mission.js';
// le bureau, les jours d'après la tournée ; les livraisons du jour des invitations (mission 4) et le château
import { Journees } from './journees.js';
import { JOURNEES as JX, REPOS } from './textes.js';
import { fusion, C as Cyl, texturePeinte, libererIndexeur } from './modeles.js';
import { PAS_CARTON } from './engins.js';
import { Bornes } from './bornes.js'; // (les bornes de recharge, les électriques branchées)
import { housseSport, tasHousse } from './engins.js'; // (la Vrille, cachée dans la grange du moulin : sa bâche)
import { SPORT } from './textes.js';
import { VELOS as PAROLES_VELO } from './textes.js'; // (le joueur à vélo, après un choc : conduire)
import { enjambeur, deplierEnjambeur } from './enjambeur.js';
import { remorque, Attelage, peutAtteler, etapesAttelerAide, etapesDeteler, habillerPalox, parPoses, chariot, placerChariot, voirChariot, asseoir as asseoirChariot, descendre as descendreChariot, etapesMonterChariot, etapesDescendreChariot, Navette, Dechargement, transpalette, TRANSPALETTE, placerCharge, montrerCharge, CHARGE_MARC, montrerCiterne, niveauCiterne } from './remorque.js';
import { Traitement } from './mission2.js';
import { Habillage } from './mission3.js';
import { son } from './audio.js';
import { CADENCE } from './outils.js'; // (la cadence d'après l'écran : boucle)
import { hasard, lisse, $, ouvert, ouvertLe, dateJeu, jourDe, heureDe, majuscule, typographie, quandDomaine, nomDomaine, nommerDomaine, domaine } from './outils.js';
import { Pilote, Secours, croisiere } from './pilote.js';
import { Gestes, pileCartons } from './gestes.js';
import { FIN, DIALOGUES, CHOCS_VOITURE, VOITURES as REPLIQUES, CARS as REPLIQUES_CAR, TRAITEMENT, HABILLAGE, PHYTO, LP_URL, MISSIONS, CHIEN, CHAT, CHATTE, GUIDE_VEHICULE as GV, PORTES, PORTES_MISSION as PM, PORTES_ORDI, VRAC as VX } from './textes.js';
import { Paliers, appareilModeste, boutDeVue } from './qualite.js';
import { Rendu } from './rendu.js';
import { Miroir } from './miroir.js';
import { LEVEE } from './relief.js';
import { Bout } from './nationale.js'; // (la nationale : le bout des routes)
import { Particules, Taches, Traces, EffetsVehicule } from './particules.js';
import { Meteo, ETAT as TEMPS, tempsA } from './meteo.js'; // la météo d'hiver : un temps par jour, la neige, le givre, la brume
import { Bureau } from './bureau.js';
import { Solumatic } from './solumatic.js';
import { CaveVisite } from './caves.js'; // la cave de tuffeau qu'on visite
import { Embouteilleuse, Recul, LIGNE } from './embouteilleuse.js'; // le camion de mise en bouteille (mission 6)
import { Eglise } from './eglise.js'; // l'église Saint-Vincent : entrer, la vie, la caméra sous les voûtes
import { Chai } from './chai.js';
import { Verres } from './verres.js';
import { Rencontres } from './rencontres.js';
import { Taille } from './taille.js';
import { Travaux } from './travaux.js';
import { Clients } from './clients.js';
import { Parvis } from './parvis.js';
import { Fete } from './fete.js';
import { Chien } from './chien.js';
import { Chat, Chatte } from './chat.js';
import { Maison, MONDE_MAISON, LIT, CANAPE, BITS as BITS_M, dansMaison, PIECES as PIECES_M, PIECES_HAUT as PIECES_HAUT_M, PORTES as PORTES_M, PORTES_HAUT as PORTES_HAUT_M, POSTE as POSTE_M, pieceDe, PANIER_CHIEN, ETAGE as ETAGE_M, ESCALIER as ESCALIER_M } from './maison.js'; // la maison du domaine, visitable
import { Tonnellerie } from './tonnellerie.js';
import { Cooperative, machineConduite } from './cooperative.js';
import { MA_PARTIE as MP } from './textes.js'; // (la confirmation d'une carte de mission : parCarte)
import { EnginsPretes } from './engins-pretes.js'; // (les chariots élévateurs et le gerbeur qu'on prend et qu'on rend)
import { CUMA, ENGINS } from './textes.js'; // (les machines de la coopérative : machines)
import { Village } from './village.js';
import { Habitants } from './habitants.js';
import { Services } from './services-vie.js';
import { VieClos } from './clos.js';
import { VieIlot } from './ilot.js';
import { VieLoire } from './loire.js'; // (la Loire : les bateaux qui dansent, la gerbe d'eau et le frein de qui y entre)
import { Quartier, ouvertQ } from './quartier.js';
import { Chariots } from './chariots.js';
import { Souterrain } from './souterrain.js';
import { Rive } from './rive.js'; // la rive sud : la Loire et la falaise qu'on entend, les lanternes la nuit
import { Manege } from './manege.js';
import { Tunnel } from './tunnel.js';
import { modeleCar, porteDehors } from './autocar.js';
import { Restaurateurs } from './restaurateurs.js';
import { Velos, VeloJoueur, modeleVelo, gareProche, prendreGare, GARES, precompilerOmbre } from './velos.js';
import { Ecole } from './ecole.js';
import { Mobilier } from './mobilier.js';
import { PortesOuvertes } from './mission4.js';
import { succes } from './succes.js'; // le carnet : les succès et les statistiques
import { Vrac, RECUL } from './mission5.js';
import { Visiteurs } from './portes.js';
import { Chocs, dimsMaillage } from './chocs.js';
import { Piste } from './piste.js';
import { SAUVE } from './sauvegarde.js';
import { inscription } from './inscription.js';
import { maPartie } from './partie.js';
import { Photo } from './photo.js';
import { partage, carteMission, CARTE, polices as policesPartage } from './partage.js';
import { PARTAGE } from './textes.js';
import { SECOURS } from './textes.js'; // (le dernier recours : secourir)
import { MISE as MX } from './textes.js';
import { Mise, CHARIOT6 } from './mission6.js'; // (la mission 6, la mise en bouteille)
import { TRAVAUX_DOMAINE, OBJECTIFS } from './textes.js'; // (la ligne des travaux du domaine, à l'accueil : missionsAccueil)
import { Bilan } from './bilan.js'; // (le bilan du soir : dormir)
import { demo } from './demo.js'; // (« Demander une démonstration » : À propos, la dernière carte, la borne de Solumatic)
import { mesure, mesurer } from './mesure.js'; // (la mesure d'audience, éteinte tant que UMAMI_ID est vide)
import { OUTILS, A_PROPOS, VERSION } from './textes.js'; // (les quatre outils : la dernière carte du jeu, montrerFin ; « À propos », aPropos)
import { Reseau, longueur, ecart } from './reseau.js';
import { lod } from './lod.js';
import { Envois } from './envois.js';
import { Chargement, pause } from './chargement.js';
import { creerMaquette, batirMaquette } from './maquette.js';
import { peindreIcone, peindreNom } from './lettres.js';
import { PANNE } from './panne.js'; // (le garde-fou : une erreur qui se répète, la carte graphique perdue, le stockage refusé)

/* Tout ce qui suit se fait dans demarrer(), une fonction asynchrone (Teddy, 12/12/2026 : « barre de chargement au début pour
   éviter d'attendre pour rien ») : la construction du monde s'arrête de temps en temps (await charge.etape(...)) pour que le
   navigateur affiche où l'on en est (chargement.js). Le code n'est pas indenté d'un cran de plus : c'est le corps du module,
   comme avant ; seules les étapes rendent la main, avant que la page n'écoute quoi que ce soit (les contrôles, le clavier). */
async function demarrer() {

const T0 = performance.now(); // mesures du démarrage (banc d'essai)
const charge = new Chargement(T0); // la barre de chargement de l'accueil
// Toucher « Jouer » pendant le chargement : la demande est retenue (le toucher arrive à la prochaine étape où l'on rend la
// main), la partie part dès que tout est prêt (demarrerPartie)
let pretAJouer = false, demandee = null;
let boutonJouer = () => demarrerPartie('jouer'); // (une autre mission que celle proposée : parCarte, plus bas)
// (28/12/2026) touché dès la première seconde, quand ce script n'a pas fini de se dérouler : on le retient, la partie part toute
// seule ; le dernier des deux boutons touchés l'emporte
let scriptFini = false;
const retenir = m => { demandee = m; charge.attendre(); $('jouer-libre').setAttribute('aria-pressed', String(m === 'domaine')); };
$('jouer').disabled = false;
$('jouer').addEventListener('click', () => (scriptFini ? boutonJouer() : retenir('jouer')));
$('jouer-libre').addEventListener('click', () => (scriptFini ? demarrerPartie('domaine') : retenir('domaine')));
// Les six cartes de mission sont écrites dans la page (index.html : elles s'affichent avant le script, l'accueil ne bouge
// pas quand il arrive) ; sous la quatrième, « Rejouer la caisse » et le meilleur service (missionsAccueil)
{ const k = $('mi-caisse'); if (k) k.textContent = MISSIONS.caisse.bouton; }
// Polices : la feuille de Google Fonts est préchargée sans bloquer la page (une feuille de style bloquante retenait tout le
// script du jeu jusqu'à son arrivée, une à deux secondes sur un réseau mobile lent). Le texte s'affiche aussitôt, la police
// arrive ensuite (display=swap). Les panneaux du décor sont dessinés avec des polices du système.
{ const l = $('polices'); if (l) l.rel = 'stylesheet'; }
typographie(document.body); // (les espaces insécables de la typographie française, à l'affichage : outils.js)
const tactile = matchMedia('(pointer: coarse)').matches;
const stocke = { lire(k) { try { return localStorage.getItem(k); } catch (_) { return null; } }, ecrire(k, v) { try { localStorage.setItem(k, v); } catch (_) { /* navigation privée */ } } };
/* La maquette du pays (maquette.js, 26/12/2026) : l'accueil, puis la carte de fin d'une mission. Elle a son propre moteur de
   rendu, créé avant le monde (elle s'affiche pendant qu'il se construit) et rendu à la carte graphique dès que la partie
   part (lancer) ; montrerFin en refait une. Sans WebGL ou si elle échoue, le nom du jeu dessiné dans la page reste. */
const IDM = MISSIONS.liste.map(M => M.id);
const ouverteM = i => i === 0 || !!SAUVE.gagnees[IDM[i - 1]] || !!SAUVE.gagnees[IDM[i]];
const ETAT_M = { ouverte: IDM.map((_, i) => ouverteM(i)), gagnee: IDM.map(id => !!SAUVE.gagnees[id]), choisie: 0, perso: (stocke.lire('tournee-generale-heros') || '').startsWith('vigneronne') ? 1 : 0, vue: 'accueil' };
let maquette = null, choisirMission = i => { ETAT_M.choisie = i; maquette?.etat(); }, prendrePerso = () => {};
function poserMaquette(ou) {
  maquette?.detruire(); maquette = null;
  try { maquette = creerMaquette($(ou), ETAT_M, { choisir: i => choisirMission(i), prendre: k => prendrePerso(k) }); } catch (e) { console.info('maquette : ' + e.message); $(ou).replaceChildren(); }
  return maquette;
}
try { maquette = await charge.mener(batirMaquette($('scene'), ETAT_M, { choisir: i => choisirMission(i), prendre: k => prendrePerso(k) })); } catch (e) { console.info('maquette : ' + e.message); $('scene').replaceChildren(); }
if (maquette) { maquette.externe = true; maquette.etat(); $('accueil').classList.add('pret'); }
await charge.etape('maquette');

/* ------------------------------------------------------------------ rendu */
const canvas = $('vue');
let renderer, rendu;
try {
  // Anticrénelage (MSAA 4x). Sur ordinateur, toujours, aussi sur un écran haute densité (09/12/2026 ; Teddy : « je vois par
  // exemple des sintillements quand on conduit ») : ce qui scintillait encore en roulant, ce sont les arêtes (branches,
  // vignes, touffes, bords des toits, petits objets lointains), que la densité seule n'efface pas ; l'image y part d'un
  // rapport de 1,5 au lieu de 2 (qualite.js : depart), que la résolution adaptative monte s'il reste de la marge. Mesuré
  // (banc crenelage, M1, 1280 x 800 à double densité, palier haut, cinq vues derrière le van) : le scintillement vu à
  // l'échelle du pixel CSS 0,83 -> 0,59 (les pixels qui scintillent de plus de 10 niveaux 1,16 % -> 0,22 %), la carte
  // graphique 13,3 -> 10,6 ms par image, l'image finie 18,6 -> 17,0 ms. Sur téléphone, oui, sauf sur un appareil
  // modeste : l'image y est calculée moins fine que l'écran (1,25 à 1,6 fois les pixels CSS sur un écran à 3), ses marches
  // se voyaient (fils, piquets, bords des toits sur le ciel) ; leurs cartes graphiques à tuiles résolvent le MSAA dans la
  // tuile, sans mémoire de plus (mesuré sous Chrome, M1, 390 x 844 : environ 0,8 ms de carte graphique de plus par image aux
  // paliers moyen et faible, un cinquième ; si c'est trop, la résolution adaptative baisse le ratio, qualite.js). ?aa=1 ou
  // ?aa=0 l'impose (essais : mesurer ce qu'il coûte).
  const aa = new URLSearchParams(location.search).get('aa');
  renderer = new THREE.WebGLRenderer({ canvas, antialias: aa ? aa === '1' : tactile ? !appareilModeste() : true, stencil: false, powerPreference: 'high-performance' });
  RENDU.aa = renderer.getContext().getContextAttributes().antialias; // (les lettres découpées, modeles.js)
  forger(renderer, tactile);
  // le post-traitement (rendu.js, 24/12/2026) : il reprend l'image du canevas, qui garde son anticrénelage ; ?post=0 le
  // coupe (essais)
  rendu = new Rendu(renderer, { aa: RENDU.aa, coupe: new URLSearchParams(location.search).get('post') === '0' || !window.WebGL2RenderingContext });
} catch (e) {
  $('erreur').hidden = false;
  throw e;
}
renderer.shadowMap.enabled = true;
renderer.shadowMap.autoUpdate = false; // la carte d'ombre n'est recalculée que lorsqu'on le demande (voir boucle)
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.CustomToneMapping; // tons neutres + étalonnage heure dorée (modeles.js)
renderer.toneMappingExposure = 1.06;

const scene = new THREE.Scene();
rendu.scene = scene;
scene.fog = new THREE.Fog(BRUME, 60, 290);
const camera = new THREE.PerspectiveCamera(60, 1, 0.3, 1300);
lod.camera = camera; // les niveaux de détail (lod.js) se comptent depuis cette caméra
const col = new Collisions();
const t0Monde = performance.now();
await charge.etape('amorce');
// (monde.js : construireMonde s'arrête avant chaque morceau du monde ; on rend la main au navigateur de temps en temps)
const etapesMonde = construireMonde(scene, col, { mobile: tactile });
let etapeMonde;
while (!(etapeMonde = etapesMonde.next()).done) await charge.etape(etapeMonde.value);
const monde = etapeMonde.value;
// le décor ne bouge plus : ses matrices sont calculées une fois pour toutes (le ciel, lui, suit la caméra)
for (const o of scene.children) if (o !== monde.ciel) o.traverse(x => { if (x.isMesh || x.isLine) { x.updateMatrix(); x.matrixAutoUpdate = false; } });
const mesures = { debut: Math.round(T0), construction: Math.round(performance.now() - t0Monde) };
const L = monde.lieux;

/* La météo d'hiver (meteo.js) : le temps du jour, d'après le jour du jeu ; créée avant les paliers (ses flocons sont
   compilés avec le reste, leur nombre suit le palier). Ce qui la retient (rien ne tombe autour du traitement ni des portes
   ouvertes) et la buée sont branchés plus bas, les missions créées. */
const meteo = new Meteo({ scene, emettre: null, sec: () => false, calme: () => false });
meteo.abriter(monde.lieux.abris); // (sous un toit, pas de flocons : le hangar, le préau, la halle du chai porte ouverte)
/* ------------------------------------------------------------------ paliers de qualité (qualite.js) */
const paliers = new Paliers({
  renderer, rendu, scene, camera, monde, tactile, mesures, redimensionner,
  // réglages propres au jeu : au-delà de 1,4 fois la fin de la brume (qualite.js boutDeVue) tout est couleur de brume, inutile de le dessiner
  regler(q) { monde.ciel.scale.setScalar(boutDeVue(q) * 0.9 / 800); regarder(vueDedans, vueLoin); taches.mat.opacity = q.tache; meteo.regler(q); monde.noel.regler(q); monde.hiver.regler(q); }, // (dedans, la vue garde sa portée : chez Solumatic, tout le bâtiment)
});
// Jusqu'où la caméra dessine : loin dehors (la brume du palier) ; dans le bureau du chai, la pièce seulement (le monde
// extérieur, derrière les murs, n'est pas dessiné, ni le ciel) ; chez Solumatic, tout le bâtiment (loin), et de plus près
// (la caméra frôle les cloisons : son plan proche à 8 cm)
let vueDedans = false, vueLoin = 16, vueMaison = false; // (vueMaison : dans la maison du domaine, le monde reste dessiné, la caméra plus près des murs)
function regarder(dedans = vueDedans, loin = 16) {
  vueDedans = dedans; if (dedans) vueLoin = loin;
  camera.far = dedans ? vueLoin : boutDeVue(paliers.q); camera.near = dedans && vueLoin > 20 ? 0.08 : vueMaison ? 0.1 : 0.3; camera.updateProjectionMatrix();
  monde.ciel.visible = !dedans;
  // (dans l'église, plus longue que la brume n'est loin : la brume repoussée au-delà du chevet ; eglise.js)
  // (la brume du matin, la neige qui tombe : le brouillard se rapproche ; meteo.js)
  if (scene.fog) { const q = paliers.q, b = dedans && vueLoin > q.brume[0], k = dedans ? 0 : TEMPS.brume; scene.fog.near = b ? vueLoin * 1.5 : q.brume[0] * (1 - 0.72 * k); scene.fog.far = b ? vueLoin * 3 : q.brume[1] * (1 - 0.6 * k); }
}
// Chez Solumatic, l'extérieur n'est ni dessiné ni calculé : on retire de la scène tout ce qui n'est pas l'intérieur (la
// lumière, le personnage, la porte d'entrée, ceux qui y travaillent, les taches de contact restent) et on le remet en
// sortant (solumatic.js : passer, derrière le fondu au noir). Le rendu ne parcourt plus le monde, la carte d'ombre n'est
// plus refaite, la vie du bourg attend (bourg : seuls l'œnologue, l'étiqueteur et Marc continuent, la mission 3 en
// dépend).
let isoles = null;
const GARDES = new Set();
function isoler(oui, avec) { // (avec : ce qui reste en plus, les véhicules entrés dans les Caves du domaine, souterrain.js)
  if (oui && !isoles) {
    isoles = scene.children.filter(o => !GARDES.has(o) && !(avec && avec.includes(o)));
    scene.remove(...isoles);
  } else if (!oui && isoles) { scene.add(...isoles); isoles = null; }
}
// Repère de la lumière (le même que celui de la caméra d'ombre) : on cale son centre sur la grille de texels
const LX = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), SOLEIL).normalize();
const LY = new THREE.Vector3().crossVectors(SOLEIL, LX);
const DIR = new THREE.Vector3(), CIBLE = new THREE.Vector3();
let nOmbre = 0, xOmbre = 0, zOmbre = 0; // (là où était ce qu'on suit quand la carte d'ombre a été refaite : avantRendu)

const rnd = hasard(7);
const pick = a => a[Math.floor(rnd() * a.length)];

/* ------------------------------------------------------------------ marque de mission */
const marque = new THREE.Group();
{
  const anneau = new THREE.Mesh(new THREE.RingGeometry(2.3, 2.85, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: COULEUR, transparent: true, opacity: 0.9, depthWrite: false }));
  anneau.position.y = 0.14;
  const fleche = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.2, 4).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: COULEUR }));
  const faisceau = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 70, 18, 1, true).translate(0, 35, 0),
    new THREE.MeshBasicMaterial({ color: '#ffb36b', transparent: true, opacity: 0.17, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }));
  marque.add(anneau, fleche, faisceau);
  marque.userData = { anneau, fleche };
  marque.visible = false;
  scene.add(marque);
}

/* ------------------------------------------------------------------ particules et ombres de contact (particules.js) */
const particules = new Particules(scene, camera, rnd), emettre = particules.emettre;
const taches = new Taches(scene);
// le parvis du chai : ceux qui y travaillent, le chien, les moineaux ; cle : ce qu'ils disent suit le jour et l'état (audit du
// 28/11/2026 : la tournée qui a pris la nuit, les invitations pas encore parties, le lendemain de la fête, puis les jours d'après)
const parvis = new Parvis({ scene, camera, emettre, cle: jour => {
  const Q = jeu.portes, j = jourDe(jeu.minutes);
  if (jour === 'tournee') return j > 0 ? 'tourneeMatin' : jour;
  if (jour === 'portes') return Q && !Q.invitationsParties ? 'portesAvant' : jour;
  // (le lendemain de la fête, ou le premier jour où ils reviennent travailler : ils ne travaillent pas le dimanche)
  if (jour === 'portesApres') { if (!Q || Q.jourJ === null) return jour; let d = Q.jourJ + 1; while (d < Q.jourJ + 5 && !parvis.heures(d * 1440 + 600)) d++; return j > d ? 'libre' : jour; }
  return jour;
} });
const tonnellerie = new Tonnellerie({ scene, camera, emettre }); // la tonnellerie de la zone d'activités : le feu, ceux qui y travaillent
const cooperative = new Cooperative({ scene, camera, emettre, col, lieux: L }); // la coopérative : ceux qui y travaillent, le chariot, le tracteur de la CUMA, le portail
const traces = new Traces(scene);
const effets = new EffetsVehicule(particules, traces, col, rnd); // fumée, traces, feuilles, gravillons du véhicule conduit

await charge.etape('vehicules');
/* ------------------------------------------------------------------ personnages, tracteur, voitures */
let choixHeros = stocke.lire('tournee-generale-heros') || 'vigneron';
if (!HEROS[choixHeros]) choixHeros = 'vigneron';
let joueur = new Pieton(perso(HEROS[choixHeros]));
joueur.pousser = pousserJoueur; // (hors des véhicules et des voitures, dans son update : plus bas)
joueur.gene = geneSaut; // (sauter, enjamber : saut.js ; pas à travers le chat ni le chien)
scene.add(joueur.m.groupe);
joueur.placer(L.depart.x, L.depart.z, L.depart.h);

// Les véhicules du joueur : le tracteur et le van du domaine (on livre avec l'un ou l'autre), et les voitures qu'il a
// empruntées (ou volées, en mode WTF). tr (physique) et tm (modèle) désignent le véhicule courant : celui qu'on conduit,
// ou le dernier conduit. VEH_CARTE : repérés sur la mini-carte quand on est à pied ; OBSTACLES : ce que voient les
// voitures de la départementale (le joueur, puis chaque véhicule, avec son emprise).
class Electrique extends Tracteur { constructor(modele, genre) { super(modele, genre); this.T = TEMPERAMENTS.electrique; this.elec = true; } } // (audio.js, vehicules.js : elec)
const VEHICULES = [], VEH_CARTE = [], OBSTACLES = [null], LOINS = []; // (LOINS : cachés au-delà de la brume, voirLoin)
function creerVehicule(genre, modele, lieu, poste, Physique = Tracteur) {
  scene.add(modele.groupe); LOINS.push(modele.groupe);
  if (modele.elec && Physique === Tracteur) Physique = Electrique; // (une voiture électrique : engins.js)
  const p = new Physique(modele, genre);
  p.placer(lieu.x, lieu.z, lieu.h, lieu.y); // (lieu.y : une voiture garée sur la colline, au-dessus du tunnel de la Garenne)
  p.pos.veh = p;
  const v = { genre, m: modele, p, poste };
  VEHICULES.push(v); OBSTACLES.push(p.pos);
  if (genre !== 'velo') VEH_CARTE.push(p); // (un vélo laissé quelque part n'est pas repéré sur la mini-carte)
  for (const a of VEHICULES) a.p.autres = VEHICULES.filter(b => b !== a).map(b => b.p); // on ne se traverse pas
  return v;
}
// poste de conduite pour l'animation (van, voitures) : assise, plancher, volant (centre, rayon, inclinaison de la jante)
const posteDe = m => ({ assise: m.dims.assise, plancher: m.dims.plancher, volant: m.volantCentre, rayon: m.volantRayon, inclinaison: m.volantInclinaison, plafond: m.plafond, debout: m.debout });
const vTracteur = creerVehicule('tracteur', tracteur(), L.tracteur, null);
const mVan = van();
const vVanD = creerVehicule('van', mVan, L.van, posteDe(mVan));
// l'enjambeur (enjambeur.js), garé dans la cour, les bras de son pulvérisateur repliés : c'est lui qui pulvérise (mission 2)
const mEnj = enjambeur(); deplierEnjambeur(mEnj, 0);
const vEnjambeur = creerVehicule('enjambeur', mEnj, L.enjambeur, posteDe(mEnj));
let veh = vTracteur, tr = veh.p, tm = veh.m;
// La remorque de palox du Clos 2025 (mission 3 ; remorque.js) ; seul le tracteur la tire. Rangée vide sous le hangar
// (L.remorque.range) ; Marc la sort, chargée, devant le domaine pour la mission 3 (jeu.remorque.preparer).
// Posée, c'est une boîte du décor ; attelée, elle suit le tracteur (Attelage.maj, à chaque image) et repousse les piétons.
const mRem = remorque();
scene.add(mRem.groupe); LOINS.push(mRem.groupe);
const att = new Attelage(mRem, col);
att.poser(L.remorque.range.x, L.remorque.range.z, L.remorque.range.h); att.vider();
OBSTACLES.push(att.pos); // les voitures de la départementale la voient
// (pour contourner à pied, gestes.js : la remorque attelée fait corps avec son tracteur, emprise)
const remorqueContour = { p: att, m: mRem, genre: 'remorque' };
// Le chariot élévateur de l'imprimerie : à sa place dans la cour ; il décharge les palox (Dechargement)
const mChariot = chariot();
scene.add(mChariot.groupe);
placerChariot(mChariot, L.entrepot.chariot, col);
let dech = null;
// Le transpalette du domaine (un gerbeur électrique : remorque.js), rangé dans le hangar ; à la fin de la mission 3, Marc
// rentre avec lui les palox au chai (jeu.marc, plus bas)
const mTP = transpalette();
scene.add(mTP.groupe);
placerChariot(mTP, L.transpalette, col);
let dechChai = null;
const pilote = new Pilote(); // conduite assistée au doigt (pilote.js)

const HAUTS = ['#c0392b', '#2e86de', '#27ae60', '#8e44ad', '#f39c12', '#16a085', '#d35400', '#7f8c8d', '#e84393', '#34495e', '#f1ece2'];
const BAS = ['#2c3e50', '#34495e', '#5d4037', '#455a64', '#1e272e', '#6d4c41', '#8a7f6a'];
// Un passant tiré au sort (r : le tirage au sort, celui du jeu par défaut ; oa : options de l'apparence, perso.js
// tirerApparence : age, assis, canne...). Il prend à r autant de tirages qu'avant, dans le même ordre (ce qui est tiré
// ensuite, trajets compris, ne bouge pas) ; ils servent de graine à son apparence, tirée à part (teint, cheveux, âge,
// silhouette, et dehors en décembre : manteau, doudoune, écharpe, bonnet). Une tenue de travail (un tablier, une tenue
// imposée) reste telle quelle, portée par un jeune ou un adulte.
const unPassant = (extra = {}, r = rnd, oa = {}) => {
  const pk = a => a[Math.floor(r() * a.length)];
  const g0 = r(), g1 = r(), g2 = r(), g3 = r(), haut = pk(HAUTS), bas = pk(BAS);
  let g4 = r(); if (g4 >= 0.2) g4 += r();
  const g5 = r(), g6 = r();
  const ra = hasard(Math.floor(g0 * 2147483647) ^ Math.floor(g1 * 65536) << 15 ^ Math.floor((g2 + g3 + g4 + g5 + g6) * 1e6));
  const travail = !!(extra.tablier || extra.tenue);
  return perso({ haut, bas, ...tirerApparence(ra, { hiver: !travail, actif: travail, ...oa }), ...extra });
};
// Les habitants du bourg (passants, clients, figurants assis) ne se voient pas depuis l'accueil : ils sont créés juste
// après la première image 3D, ou au plus tard au lancement de la partie. Le bouton Jouer s'allume d'autant plus tôt.
// Même ordre de création qu'avant (mêmes tirages au sort, mêmes tenues) ; les gens de la rue, ajoutés ensuite, ont leur
// propre tirage au sort (ils ne changent rien aux autres).
const passants = [], assis = [];
// les trottoirs de la départementale dans le bourg, la rue de la place : les gens de la rue y vont et viennent
const RUES = [[28, 3.9, 152, 5.9], [28, 3.9, 152, 5.9], [28, 3.9, 152, 5.9], [28, 14.2, 152, 16.6], [28, 14.2, 152, 16.6], [28, 14.2, 152, 16.6],
  [93.2, -27, 96.8, 1], [93.2, -27, 96.8, 1]].map(([x0, z0, x1, z1]) => ({ x0, z0, x1, z1 }));
let caches = null; const rendreCaches = () => { if (caches) for (const o of caches) o.layers.mask = 1; caches = null; }; // (roder cache le monde le temps de le dessiner par lots : la partie qui part avant la fin le retrouve entier, tout de suite)
let peuple = false, gensPas = null; // (peuple : tout le monde est là)
// les clients, devant chez eux (ils se tournent vers vous quand vous approchez), et des figurants assis
const CLIENTS_3D = {
  // (les traits, perso.js : un caviste âgé à la barbe blanche, un barman au dégradé, une cheffe aux tresses...)
  cave: { age: 'aine', voute: 0.5, peau: '#e8b896', cheveux: '#dedbd4', coiffure: 'chauve', barbe: 'pleine', haut: '#f0ece4', col: '#f0ece4', bas: '#2f2f35', tablier: '#3b2a26', lunettes: true, lunettesC: '#5a3a22' },
  bar: { peau: '#523326', cheveux: '#17120f', nature: 'crepu', coiffure: 'degrade', barbe: 'courte', iris: '#1f1612', haut: '#1f3b4d', col: '#f2d488', bas: '#2c2c30', tablier: '#e9e3d6' },
  treille: { femme: true, peau: '#724b36', cheveux: '#22170f', nature: 'crepu', coiffure: 'tresses', attache: true, iris: '#3b2a1e', haut: '#f4f1ea', col: '#f4f1ea', bas: '#34343a', tablier: '#f4f1ea' },
  // l'épicier en retard de paiement, devant sa boutique, le chèque prêt
  epicerie: { peau: '#e4b38a', cheveux: '#5a4a3a', coiffure: 'court', barbe: 'moustache', haut: '#7a5c3f', col: '#e9e1cf', bas: '#2f3440', tablier: '#2f4a6b' },
  // le patron de l'Auberge du Moulin, le prospect, en veste de cuisine
  auberge: { peau: '#c5926c', cheveux: '#17120f', coiffure: 'degrade', haut: '#f4f1ea', col: '#f4f1ea', bas: '#2f2f35', tablier: '#5a6b2f' },
  // mission 3 : Hélène, l'œnologue, en blouse blanche ; Julien, l'étiqueteur de l'imprimerie, en bleu de travail ; Marc,
  // le salarié du domaine, en salopette verte
  labo: { femme: true, peau: '#f0c8a0', cheveux: '#3b2a1a', coiffure: 'chignon', haut: '#f4f6f8', col: '#f4f6f8', bas: '#3a3f4a', tablier: '#f4f6f8', lunettes: true },
  entrepot: { peau: '#d9a27e', cheveux: '#2b1d0e', coiffure: 'court', barbe: true, tenue: 'salopette', haut: '#3c5a8a', col: '#e9e1cf', bas: '#3c5a8a', chapeau: 'casquette', chapeauC: '#e84e1b' },
  caves: { peau: '#8d5a3b', cheveux: '#1d140c', coiffure: 'chignon', tenue: 'salopette', haut: '#2f5d50', col: '#e9e1cf', bas: '#2f5d50', bottes: true, foulard: '#d9b23a' }, // Sabine, qui tient les Caves du domaine (missions 3 et 6)
  // mission 6 : Fabien et Nina, de L'Embouteillade, au canard de leur camion
  fabien: { peau: '#e3b48c', cheveux: '#5a3a22', coiffure: 'court', barbe: true, tenue: 'salopette', haut: '#1f6f78', col: '#f0e6d2', bas: '#1f6f78', chapeau: 'casquette', chapeauC: '#c9862f' },
  nina: { femme: true, peau: '#8a5a3c', cheveux: '#1b130d', coiffure: 'queue', haut: '#c9862f', col: '#f0e6d2', bas: '#1f6f78', tablier: '#1f6f78' },
  salarie: { peau: '#e0ac69', cheveux: '#7a5230', coiffure: 'court', tenue: 'salopette', haut: '#5a6b2f', col: '#e9e1cf', bas: '#5a6b2f', chapeau: 'casquette', chapeauC: '#2f4a6b' },
  // mission 4 : Gilles, l'agent municipal (le matériel du comité des fêtes, sur la place), en veste de travail bleu marine
  mairie: { age: 'aine', peau: '#c68a5e', cheveux: '#9a9a9a', coiffure: 'court', barbe: 'moustache', haut: '#2f4a6b', col: '#e0b13a', bas: '#2f3440', chapeau: 'casquette', chapeauC: '#2f4a6b' },
  // mission 5 : Sylvain, le caviste de la réception de la coopérative (la veste bleue et les bottes de la coopérative)
  caviste5: { peau: '#b07a52', cheveux: '#2b1d0e', coiffure: 'court', barbe: 'moustache', tenue: 'veste', haut: '#2f4a6b', bas: '#2f3a4a', chaussures: '#2f4a32', bottes: true, chapeau: 'casquette', chapeauC: '#7a2232', lunettes: false },
};
// Le bourg dort la nuit (audit de cohérence, 28/11/2026 : « à 2 h 30, deux clients attablés au Bar Le Cep fermé ») : chacun
// ses heures dehors, décalées d'un passant à l'autre (sorti entre 7 h et 8 h 30, rentré entre 19 h 20 et 21 h 30) ; on
// arrive et l'on rentre hors de la vue (vuCam) ; les attablés de la terrasse du bar suivent ses heures, l'aîné du banc le
// jour seulement ; un conducteur qui nous a laissé sa voiture s'en va pour de bon une fois hors de la vue (fin)
function heuresPassant(p, i) { p.h0 = 7 * 60 + ((i * 37) % 95); p.h1 = 19 * 60 + 20 + ((i * 53) % 130); }
const VCAM = new THREE.Vector3();
function vuCam(x, z) {
  const dx = x - camera.position.x, dz = z - camera.position.z, d = Math.hypot(dx, dz);
  if (d > 90) return false;
  if (d < 10) return true;
  camera.getWorldDirection(VCAM);
  return (dx * VCAM.x + dz * VCAM.z) / d > 0.3;
}
function horairesBourg() {
  const hm = heureDe(jeu.minutes);
  for (let i = passants.length - 1; i >= 0; i--) {
    const p = passants[i];
    if (p.fin && temps > p.fin && p.ecrase <= 0 && !vuCam(p.p.pos.x, p.p.pos.z)) {
      scene.remove(p.p.m.groupe); p.p.m.maillage.geometry.dispose(); if (p.cri) { p.cri.vu = false; p.cri.el.remove(); hud.etiquettes.splice(hud.etiquettes.indexOf(p.cri), 1); }
      passants.splice(i, 1); continue;
    }
    const voulu = p.fin > 0 || (hm >= p.h0 && hm < p.h1);
    if (voulu !== p.present && !vuCam(p.p.pos.x, p.p.pos.z)) { p.present = voulu; p.p.m.groupe.visible = voulu; if (!voulu && p.cri) p.cri.vu = false; }
  }
  for (const p of assis) {
    const banc = p.surBanc, voulu = banc ? hm >= 8 * 60 && hm < 18 * 60 : ouvert(jeu.minutes, 'commerce');
    if (voulu !== p.m.groupe.visible && !vuCam(p.m.groupe.position.x, p.m.groupe.position.z)) { p.m.groupe.visible = voulu; if (!voulu && p.etq) p.etq.vu = false; }
  }
}
// (d'un coup : la partie part avant la fin ; sinon, au chargement, un personnage à la fois : ouvrir)
function peupler() { if (!peuple) { gensPas ||= peuplerPas(); while (!gensPas.next().done); } }
function* peuplerPas() {
  for (let i = 0; i < 7; i++) {
    yield;
    const p = new Passant(unPassant({}, rnd, { canne: true }), L.place, rnd);
    scene.add(p.p.m.groupe);
    p.bulle = 0; p.cri = hud.etiquette('Hé !', 'bulle'); p.p.etq = p.cri;
    heuresPassant(p, i);
    passants.push(p);
  }
  const client3D = id => {
    const p = new Pieton(perso(CLIENTS_3D[id])), l = L.figurants[id];
    scene.add(p.m.groupe); p.placer(l.x, l.z, l.h);
    clients.ajouter(p, l, id);
  };
  for (const id of ['cave', 'bar', 'treille']) { yield; client3D(id); }
  for (const s of [L.banc, ...L.terrasse.slice(0, 2)]) {
    yield;
    const p = new Pieton(unPassant({}, rnd, s === L.banc ? { age: 'aine', assis: true, chapeau: 'beret' } : { assis: true }));
    p.assis = true;
    p.m.groupe.position.set(s.x, -0.34, s.z); p.m.groupe.rotation.y = s.h;
    p.sync(0, 0); p.pos.copy(p.m.groupe.position); p.etq = hud.etiquette('', 'bulle');
    p.surBanc = s === L.banc; // (le banc : le jour ; la terrasse : les heures du bar)
    scene.add(p.m.groupe); assis.push(p);
  }
  client3D('epicerie'); // créés en derniers : les autres gardent leurs tirages au sort (tenues)
  yield;
  client3D('auberge');
  // les gens de la rue
  const rr = hasard(31);
  for (const zone of RUES) {
    yield;
    const p = new Passant(unPassant({}, rr, { canne: true }), zone, rr);
    scene.add(p.p.m.groupe);
    p.bulle = 0; p.cri = hud.etiquette('Hé !', 'bulle'); p.p.etq = p.cri;
    heuresPassant(p, passants.length);
    passants.push(p);
  }
  // les conducteurs des voitures de la départementale
  for (const vo of voitures) { yield; asseoirConducteur(vo); }
  yield;
  parvis.peupler(hud); // le rinceur et la porteuse du parvis du chai (tenues fixées : rien ne change pour les autres)
  yield;
  tonnellerie.peupler(hud); // le cercleur, le chauffeur, la rouleuse de la tonnellerie (tenues fixées)
  yield;
  cooperative.peupler(hud); // les cavistes, le mécanicien, le laveur, la vendeuse, le cariste, le tractoriste de la coopérative (tenues fixées)
  // l'œnologue devant son labo, l'étiqueteur devant l'entrepôt de l'imprimerie (mission 3), créés en derniers
  for (const [id, l] of [['labo', L.figurants.labo], ['entrepot', L.entrepot.figurant], ['salarie', L.remorque]]) {
    yield;
    const p = new Pieton(perso(CLIENTS_3D[id]));
    scene.add(p.m.groupe); p.placer(l.x, l.z, l.h);
    gens3.ajouter(p, l, id);
  }
  // Sabine, au dépôt des Caves du domaine (missions 3 et 6), après les autres
  { const l = { x: -11.1, z: 393.4, h: Math.PI / 2 }, p = new Pieton(perso(CLIENTS_3D.caves)); scene.add(p.m.groupe); p.placer(l.x, l.z, l.h); GARDES.add(p.m.groupe); gens3.ajouter(p, l, 'caves'); const f = gens3.liste[3]; f.l0 = l; f.porte = L.souterrain.porteGardien || { x: l.x + Math.sin(l.h + Math.PI) * 1.6, z: l.z + Math.cos(l.h + Math.PI) * 1.6, rot: l.h, loin: 0.35 }; }
  // l'équipe de L'Embouteillade (mission 6), en derniers : Fabien, Nina ; cachés tant que le camion n'est pas là
  for (const id of ['fabien', 'nina']) { yield; const p = new Pieton(perso(CLIENTS_3D[id])); scene.add(p.m.groupe); p.placer(-90, -40, 0); p.m.groupe.visible = false; gens3.ajouter(p, { x: -90, z: -40, h: 0 }, id); gens3.liste[gens3.liste.length - 1].etat = 'dedans'; }
  habillage.c.oeno = gens3.liste[0]; habillage.c.etiq = gens3.liste[1]; habillage.c.salarie = gens3.liste[2];
  // Marc n'est là que le jour de l'habillage, la remorque préparée (jeu.remorque.preparer) ; le soir, il rentre à la maison
  // du domaine, par la cour (clients.js : horaires ; son chemin dépend d'où il attend)
  { const f = gens3.liste[2]; f.etat = 'dedans'; f.p.m.groupe.visible = false; f.porte = PORTE_MAISON; f.chemin = DU_CHAI; }
  yield;
  village.creerVoitures(); // les deux voitures qui montent au château, en derniers (rien ne change pour les autres)
  // l'agent municipal (mission 4), en tout dernier : il n'est dehors que la veille des portes ouvertes, à côté du matériel
  // du comité des fêtes ; le reste du temps, à la mairie (clients.js : sa porte, son chemin)
  {
    yield;
    const p = new Pieton(perso(CLIENTS_3D.mairie)), P4 = L.portesOuvertes, l = P4.agent;
    scene.add(p.m.groupe); p.placer(l.x, l.z, l.h);
    gens4.ajouter(p, l, 'mairie');
    const f = gens4.liste[0]; f.porte = P4.porteMairie; f.chemin = P4.cheminMairie; f.etat = 'dedans'; p.m.groupe.visible = false;
  }
  // Sylvain, le caviste de la réception (mission 5), après tous les autres : il ne sort de la cuverie que pendant la scène
  // de la coopérative (mission5.js : coop), le reste du temps caché
  {
    yield;
    const p = new Pieton(perso(CLIENTS_3D.caviste5));
    scene.add(p.m.groupe); p.placer(169.4, -300.4, 0); p.m.groupe.visible = false;
    caviste5 = { p, gestes: new Gestes({ jeu, scene, col, acteur: p }) };
  }
  voirPortes();
  peuple = true;
}
// Un conducteur au volant d'une voiture de la départementale (son propre tirage au sort) ; on le voit par les vitres ;
// tenue : celle de son métier (le conducteur du car : autocar.js, UNIFORME)
const rConducteurs = hasard(53), rPietons = hasard(59);
function asseoirConducteur(vo, r = rConducteurs, tenue = {}) {
  const p = new Pieton(unPassant(tenue, r, { assis: true })), P = vo.mesh.userData.poste;
  vo.mesh.add(p.m.groupe); p.m.groupe.position.copy(P.siege);
  p.assis = true; p.poste = P; p.volant = 0; p.m.maillage.castShadow = false;
  p.caler();
  vo.conducteur = p;
}
// Il descend de la voiture qu'on lui prend (v : sa jumelle, où il est déjà assis) : il ouvre sa portière et descend, et
// nous la laisse ouverte ; en mode WTF, on lui a ouvert la portière et il en tombe (gestes.js : tomber). Puis il devient
// un passant du bas-côté de sa voie : il nous la prête de bon cœur, ou il s'enfuit en criant au voleur. sorti() : il a
// quitté son siège ; debout() : il est sur ses pieds, à l'écart.
const GESTES_PNJ = []; // les gestes en cours des autres (main.js les fait avancer : bourg)
function conducteurDescend(p, v, sorti, debout, autour = false, R = REPLIQUES) {
  const G = new Gestes({ jeu, scene, col, acteur: p }), vole = jeu.wtf;
  G.lancer(vole ? G.tomber(v, sorti) : G.etapesDescendre(v, sorti, false), () => {
    debout?.();
    const x = p.pos.x, z = p.pos.z;
    const zone = autour ? { x0: x - 6, z0: z - 6, x1: x + 6, z1: z + 6 } : z > 10 ? { x0: x - 30, z0: 14.4, x1: x + 30, z1: 16.6 } : { x0: x - 30, z0: 3.9, x1: x + 30, z1: 5.9 };
    const pa = new Passant(p.m, zone, rPietons);
    pa.p.placer(x, z, p.h); pa.fin = temps + 120; // (il s'en va pour de bon, deux minutes plus tard, hors de la vue)
    pa.cri = hud.etiquette('', 'bulle'); pa.p.etq = pa.cri; pa.bulle = 4;
    if (vole) {
      const ex = x - joueur.pos.x, ez = z - joueur.pos.z, l = Math.hypot(ex, ez) || 1;
      pa.fx = ex / l; pa.fz = ez / l; pa.fuite = 2.2;
      hud.bulle(pa.cri, pick(R.volee), 2.4);
    } else hud.bulle(pa.cri, pick(R.pretee), 3.2);
    passants.push(pa);
  });
  GESTES_PNJ.push(G);
}
// les modèles de toutes les voitures, garées et qui roulent (leur ombre de contact : majTaches)
const voituresM = [];
/* Les voitures garées qu'on prend (Teddy, 01/12/2026 : « tu vas rendre TOUTES les voitures possible à conduire. partout. ») :
   personne dedans, « Prendre la voiture » (en mode WTF, « Voler la voiture ») ; le camion de livraison aussi. Elles
   viennent de plusieurs sources (SOURCES_GAREES) : chacune rend ses véhicules garés (liste() : des objets { x, z, h, y,
   couleur, nom, genre } ; genre : 'voiture' ou 'camion' ; m : son maillage, s'il en a un à elle, qui donne alors sa couleur
   et son modèle ; pris : déjà pris) et sait en retirer un du monde quand on le prend (prise(g) : son maillage, ou ses
   triangles dans le décor fusionné ; sa boîte de collision ; sa tache de contact). Une source de plus (un autre module :
   ses voitures garées) : sourceGarees({ liste, prise }). On prend sa place : une jumelle qu'on conduit (prendreVoiture). */
const SOURCES_GAREES = [];
const sourceGarees = s => { SOURCES_GAREES.push(s); return s; };
// Les voitures garées qui ont leur maillage à elles, immobiles, et leur boîte de collision : le parking du domaine, le
// bourg, le hameau, l'imprimerie, Solumatic, le Relais de la Croisée, le village du château (y : sur son plateau) ; et
// celles qu'on a prises puis laissées loin (laisser : redevenues garées, plus légères)
const GAREES = []; pilote.garees = GAREES; // (la conduite assistée, attelée, passe à côté : pilote.js)
function voitureGaree(x, z, h, c, y = 0, nom, tournee = false) {
  if (!nom && !tournee) { const e = electrique(x, z, c); if (e) [c, nom] = e; } // (une voiture du démarrage sur quatre : engins.js)
  const m = voiture(c, nom); m.position.set(x, y, z); m.rotation.y = h; m.receiveShadow = true; m.name = 'voiture garée';
  scene.add(m); voituresM.push(m);
  // (sa boîte : sa carrosserie, celle que lui donne un choc, chocs.js dimsMaillage, 3 cm en retrait des pare-chocs et 2 cm
  // des flancs ; lissage du 09/12/2026 : 3,9 x 1,75 m pour toutes, on entrait à pied de 20 à 30 cm dans les pare-chocs
  // d'une berline ou d'un break de 4,5 m)
  const [hw, hl, oc] = dimsMaillage(m), W = 2 * hw - 0.04, Lg = 2 * hl - 0.06, cx = x + Math.sin(h) * oc, cz = z + Math.cos(h) * oc;
  let b;
  if (tournee) b = col.boiteO(cx, cz, W, Lg, h);
  else { const t = Math.abs(Math.sin(h)) > 0.5; b = col.boiteC(cx, cz, t ? Lg : W, t ? W : Lg); }
  b.haut = false; col.etager(b, y); // (sur la colline, au-dessus du tunnel de la Garenne : à son étage seulement)
  const g = { m, x, z, h, y, boite: b, genre: 'voiture' };
  GAREES.push(g);
  return g;
}
for (const [x, z, r, c, y = 0] of [...L.garees, ...L.chateau.garees]) voitureGaree(x, z, r, c, y);
// (celles des hameaux du nord, hameaux.js : après toutes les autres, leurs numéros ne bougent pas ; dessinées de près seulement)
for (const [x, z, r, c, y = 0] of L.hameaux.garees) lod.ajouter(voitureGaree(x, z, r, c, y).m, { portee: 190 });
// (26/12/2026 : celles des faubourgs du sud-ouest, faubourgs.js, à la suite)
for (const [x, z, r, c, y = 0] of L.faubourgs.garees) lod.ajouter(voitureGaree(x, z, r, c, y).m, { portee: 120 }); // (120 m : pas dessinées depuis la cour du domaine)
// (celles des services de la commune, services.js : après celles des hameaux)
for (const [x, z, r, c, y = 0] of L.services.garees) lod.ajouter(voitureGaree(x, z, r, c, y).m, { portee: 120 });
// (27/12/2026 : celles du Clos du Bourg, clos.js, à la suite)
for (const [x, z, r, c, y = 0] of L.closBourg.garees) lod.ajouter(voitureGaree(x, z, r, c, y).m, { portee: 85 });
// (27/12/2026 : celles des Hauts du Bourg et de la Garenne, nord.js, à la suite ; nom : la camionnette du menuisier)
for (const [x, z, r, c, y = 0, nom] of L.nord.garees) lod.ajouter(voitureGaree(x, z, r, c, y, nom).m, { portee: 110 });
// (27/12/2026 : celles du Midi, midi.js, à la suite)
for (const [x, z, r, c, y = 0] of L.midi.garees) lod.ajouter(voitureGaree(x, z, r, c, y).m, { portee: 115 });
// (28/12/2026 : celles du faubourg de la Croix, croix.js, à la suite ; dans les cours, aucune sur la départementale)
for (const [x, z, r, c, y = 0] of L.croix.garees) lod.ajouter(voitureGaree(x, z, r, c, y).m, { portee: 110 });
// (28/12/2026 : celles de l'îlot des Vendangeurs, ilot.js, à la suite)
for (const [x, z, r, c, y = 0] of L.ilot.garees) lod.ajouter(voitureGaree(x, z, r, c, y).m, { portee: 90 });
for (const [x, z, r, c, y = 0] of L.loire.garees) lod.ajouter(voitureGaree(x, z, r, c, y).m, { portee: 90 }); // (la levée : loire.js ; à la suite)
for (const [x, z, r, c, y = 0] of L.nationale.garees) lod.ajouter(voitureGaree(x, z, r, c, y).m, { portee: 110 }); // (29/12/2026 : devant les maisons de la nationale, nationale.js ; à la suite)
for (const [x, z, r, c, y = 0] of L.solumatic.garees) lod.ajouter(voitureGaree(x, z, r, c, y).m, { portee: 110 }); // (31/12/2026 : cinq de plus sur le parking de Solumatic ; à la suite)
// (celles du démarrage, chacune son nom : la sauvegarde dit lesquelles ont quitté leur place, instantaneMonde ; de même les
// figées du quartier, les camions et la Vrille, plus bas)
const GAREES0 = GAREES.slice();
GAREES0.forEach((g, i) => { g.id = 'g' + i; });
const SRC_GAREES = sourceGarees({
  liste: () => GAREES,
  prise(g) {
    GAREES.splice(GAREES.indexOf(g), 1); col.retirer(g.boite);
    scene.remove(g.m); voituresM.splice(voituresM.indexOf(g.m), 1); jeterVitres(g.m);
    const k = village.garees.indexOf(g.m); if (k >= 0) village.garees.splice(k, 1); // (le village du château les cachait de loin)
  },
});
// Un véhicule figé dans le décor fusionné (P : ses morceaux, notés par monde.js, Grille : userData.plage), effacé sans rien
// redessiner d'autre : ses indices sur un même sommet (des triangles vides), seule leur plage repart à la carte graphique ;
// ses textes dans l'atlas (P.atlas : le nom aux portières) et ses vitres transparentes (P.vitres : quartier.js, un maillage
// à part) réunis en un point ; sa boîte de collision retirée ; sa tache de contact transparente (le maillage des taches :
// monde.js)
function effacerDuDecor(P) {
  for (const mo of P.morceaux) { const ix = mo.m.geometry.index, a = ix.array; a.fill(a[mo.i0], mo.i0, mo.i0 + mo.n); ix.addUpdateRange(mo.i0, mo.n); ix.needsUpdate = true; }
  for (const S of [P.atlas, P.vitres]) if (S) for (const mo of S.morceaux) { const at = mo.m.geometry.attributes.position, a = at.array, i0 = mo.i0 * 3, n = mo.n * 3; for (let i = 3; i < n; i++) a[i0 + i] = a[i0 + i % 3]; at.addUpdateRange(i0, n); at.needsUpdate = true; }
  if (P.boite) col.retirer(P.boite);
  const at = monde.parvis4.ao && monde.parvis4.ao.geometry.attributes.color;
  if (at && P.contact) { const [a0, a1] = P.contact, s = at.itemSize; for (let i = a0; i < a1; i++) at.array[i * s + 3] = 0; at.addUpdateRange(a0 * s, (a1 - a0) * s); at.needsUpdate = true; }
}
// les voitures garées du quartier des Varennes, figées dans le décor (quartier.js : le parking du supermarché, la rue)
L.quartier.garees.forEach((g, i) => { g.id = 'q' + i; });
const SRC_QUARTIER = sourceGarees({ liste: () => L.quartier.garees, prise(g) { g.pris = true; if (g.parti) g.parti = false; else effacerDuDecor(g.P); } }); // (partie à la fermeture : déjà effacée, elle ne reviendra pas)
/* Le parking du Grand Panier, magasin fermé (01/01/2027 : il gardait ses sept voitures toute la nuit). Les voitures des
   clients (quartier.js : client, de 1 à 5 ; deux restent, ou celles qui sont branchées : le personnel) repartent une à une
   dans le dernier quart d'heure et reviennent dans la première heure, loin du joueur ou hors de sa vue (comme
   laisserVoitures), une par seconde au plus. Partie, elle n'est ni prise ni poussée : rien dans la sauvegarde (ot), son
   nom (q0...) ne bouge pas ; effacée comme une voiture prise, mais ce qu'effacerDuDecor écrase est gardé (P.sauf, une fois)
   pour la remettre. Prise ou poussée (pris), elle ne revient pas ; sa place occupée (un véhicule du joueur, une voiture
   laissée là), elle attend. */
function cacherFigee(P) {
  const ao = monde.parvis4.ao && monde.parvis4.ao.geometry.attributes.color;
  if (!P.sauf) P.sauf = {
    ix: P.morceaux.map(mo => mo.m.geometry.index.array.slice(mo.i0, mo.i0 + mo.n)),
    vi: P.vitres.morceaux.map(mo => mo.m.geometry.attributes.position.array.slice(mo.i0 * 3, (mo.i0 + mo.n) * 3)),
    ao: ao && P.contact ? Array.from({ length: P.contact[1] - P.contact[0] }, (_, i) => ao.array[(P.contact[0] + i) * ao.itemSize + 3]) : null,
  };
  effacerDuDecor(P);
}
function remettreFigee(P) {
  const S = P.sauf;
  P.morceaux.forEach((mo, k) => { const ix = mo.m.geometry.index; ix.array.set(S.ix[k], mo.i0); ix.addUpdateRange(mo.i0, mo.n); ix.needsUpdate = true; });
  P.vitres.morceaux.forEach((mo, k) => { const at = mo.m.geometry.attributes.position; at.array.set(S.vi[k], mo.i0 * 3); at.addUpdateRange(mo.i0 * 3, mo.n * 3); at.needsUpdate = true; });
  if (P.boite) col.remettre(P.boite);
  const at = monde.parvis4.ao && monde.parvis4.ao.geometry.attributes.color;
  if (at && S.ao) { const a0 = P.contact[0], s = at.itemSize; S.ao.forEach((v, i) => { at.array[(a0 + i) * s + 3] = v; }); at.addUpdateRange(a0 * s, S.ao.length * s); at.needsUpdate = true; }
}
function parkingMagasin(ego, cp, VUE) {
  for (const g of L.quartier.garees) {
    if (!g.client || g.pris) continue;
    const la = ouvertQ(jeu.minutes + 3 * g.client, 'supermarche') && ouvertQ(jeu.minutes - 11 * g.client, 'supermarche');
    if (la !== g.parti) continue;
    const d = Math.hypot(g.x - ego.x, g.z - ego.z), dc = Math.hypot(g.x - cp.x, g.z - cp.z), vu = dc < 8 || ((g.x - cp.x) * VUE.x + (g.z - cp.z) * VUE.z) / dc > 0.45;
    if (d < 50 || (d < 120 && vu)) continue;
    if (la) {
      if (VEHICULES.some(v => Math.hypot(v.p.pos.x - g.x, v.p.pos.z - g.z) < 4.5) || GAREES.some(o => Math.hypot(o.x - g.x, o.z - g.z) < 4.5)) continue;
      remettreFigee(g.P); g.parti = false;
    } else { cacherFigee(g.P); g.parti = true; }
    return;
  }
}
// celles de la coopérative, figées de même (cooperative.js : devant le caveau, le parking du personnel)
L.cooperative.garees.forEach((g, i) => { g.id = 'k' + i; }); // (k : la première lettre de chaque source est à elle, reprendreMonde)
const SRC_COOP = sourceGarees({ liste: () => L.cooperative.garees, prise(g) { g.pris = true; effacerDuDecor(g.P); } });
// Les camions de livraison garés, figés dans le décor (monde.js : lieux.camions ; le Relais de la Croisée, la tonnellerie, le
// supermarché des Varennes) : le camion qu'on conduit (engins.js : camionConduit) porte leur chargement et leur nom aux
// portières (l'atlas des enseignes : sa matière). Son tempérament (genre 'camion') : un porteur de 7,5 t chargé, lourd et
// lent à partir comme le car, mais plus court (4 m d'empattement) : il braque plus court, roule un peu plus vite ; d'après
// celui du car (vehicules.js n'en sait rien d'autre)
TEMPERAMENTS.camion = { ...TEMPERAMENTS.car, vmax: 16, acc: 1.9, frein: 5.8, alat: 4.2, braqMax: 0.6, volant: 9, rapports: [0, 3.8, 7.8, 12, 99], ressorts: 0.85, avant: 0.45, giration: 0.6, susp: { f: 1.5, fAr: 1.9, z: 0.3, deb: 0.08, barre: 0.3 } }; // (la dérive, vehicules.js : chargé, un peu plus lourd de l'avant que le car ; son frein de parc ne bloque pas les roues, l'ESP veille)
for (const g of L.camions) g.modele = () => camionConduit(g.couleur, { nu: g.nu, charge: g.charge(), noms: g.noms, x: g.x, z: g.z, h: g.h, matNoms: monde.panneaux[0].material });
L.camions.forEach((g, i) => { g.id = 'c' + i; });
const SRC_CAMIONS = sourceGarees({ liste: () => L.camions, prise(g) { g.pris = true; effacerDuDecor(g.P); } });
/* La Vrille, la voiture de sport cachée (Teddy, 01/12/2026 : « tu vas aussi cacher une bagnole de sport ultra bien
   configurée quelque part. héhé. » ; engins.js : MODELES.sport ; monde.js : grangeDuMoulin). Pour le jeu, une voiture comme
   les autres (genre 'voiture' : l'étiquette, la montée, les poteaux qu'elle renverse, laissée loin elle redevient une
   voiture garée, et l'on peut la reprendre) ; elle a sa physique (Sportive : son tempérament, sa croisière au doigt), sa
   caméra et son moteur (camera.js, audio.js : tr.sport), sa montée, plus basse (gestes.js : MONTEES.sport).
   Son tempérament, d'après celui d'une voiture (vehicules.js, la tenue de route : chaque champ y est expliqué ; vehicules.js
   n'en sait rien d'autre ; les chiffres : le banc sport, scripts/essai.mjs) :
   - propulsion, vive mais progressive : acc 9,6 m/s² au départ, qui baisse à mesure qu'on approche de vmax (80 : une
     asymptote ; la résistance de l'air du jeu l'arrête à 56 m/s, 202 km/h, assez pour la départementale, 880 m) ; 0 à
     100 km/h en 3,4 s, 200 km/h en 16 s ; six rapports (le son : le dernier finit à 57 m/s) ;
   - des freins puissants : 10,5 m/s², de 100 à 0 en 32 m (l'ABS garde le volant, elle freine droit) ;
   - de l'adhérence : mu 1,35 (des pneus de sport ; la voiture : 1,2), 1,28 g à la limite ; alat 10,5 (1,07 g : ce que la
     conduite tient sans peine) ; une direction directe (braqMax 0,56, volant 7) ;
   - basse (hauteur 0,17 : peu de report de charge, elle reste à plat), l'avant léger (48 % : moteur en retrait), des pneus
     raides (pneu 13 : réponse vive, le pic vers 8 degrés), l'arrière qui tient un peu plus (arriere 1,08 : à 200 km/h, un
     changement de file franc ne la fait pas glisser), une glisse qui garde de l'adhérence (muGlisse 0,7 : on la tient à
     l'accélérateur et au contre-braquage, 4,5 s sans décrocher ; le pied levé, l'arrière raccroche) ;
   - au frein à main, l'arrière part en douceur, comme une voiture (giration 0,63, frMain 1,5 : 45 degrés à 0,73 s, jamais
     plus de 32 en un quart de seconde ; plus vive, giration 0,55 et frMain 1,8, elle pivotait de 35 degrés en un quart de
     seconde) ; un ESP de sport (esp 0,7 : il laisse un peu plus faire avant de rattraper ; coupé au frein à main comme les
     autres) ; une suspension ferme (ressorts 0,38 : la caisse bouge peu) ; perdue dans les vignes. */
TEMPERAMENTS.sport = { ...TEMPERAMENTS.voiture, vmax: 80, vmaxVigne: 2.2, vmaxAr: 6, vmaxArVigne: 1.4, acc: 9.6, accAr: 3.4, frein: 10.5, alat: 10.5, braqMax: 0.56, volant: 7,
  rapports: [0, 9, 16, 24, 33, 44, 57], resVigne: 2.6, ressorts: 0.38,
  mu: 1.35, muGlisse: 0.7, avant: 0.48, hauteur: 0.17, giration: 0.63, pneu: 13, arriere: 1.08, esp: 0.7, freinAr: 0.85, frMain: 1.5,
  susp: { f: 2.1, fAr: 2.3, z: 0.5, deb: 0.06, barre: 1.4 } }; // (la suspension, vehicules.js SUSP : ferme, bien amortie, peu de course)
// Sa physique : celle des véhicules du joueur, son tempérament, sa croisière au doigt (16 m/s, plus vite vers le haut :
// pilote.js, conduire). Lancée vite, un pas d'image peut dépasser l'épaisseur d'un mur (à 56 m/s et 20 images/s, 2,8 m) :
// elle avance alors en plusieurs pas, jamais plus de 0,7 m chacun (le choc le plus fort de l'image est gardé : vehicules.js,
// update ; en mode sport, 246 km/h, jusqu'à huit pas).
/* Les machines de la coopérative et de la CUMA (Teddy, 12/12/2026 : « il faut pouvoir utiliser les machines la bas, les
   voler quoi » ; cooperative.js : machines, machineConduite). Leur genre à elles (etroit, vendangeuse, enjambeurC,
   elevateur : ni une mission, ni la place d'un véhicule du domaine ne les confond avec le tracteur ou l'enjambeur du
   domaine) ; leur physique, celle de leur famille (MACHINE_FAMILLE : la caméra, le son, le mode sport), réglée par leur
   tempérament (vehicules.js : TEMPERAMENTS) ; le chariot élévateur tourne par ses roues arrière (son origine à l'essieu
   avant : arriere, tourné à l'envers). */
const MACHINE_FAMILLE = { etroit: 'tracteur', vendangeuse: 'enjambeur', enjambeurC: 'enjambeur', elevateur: 'tracteur', gerbeur: 'tracteur' };
const MACHINE_G = new Set(Object.keys(MACHINE_FAMILLE));
let tTalon = 0; // (le dernier talonnage entendu)
class Machine extends Tracteur {
  constructor(modele, genre) { super(modele, MACHINE_FAMILLE[genre]); this.T = TEMPERAMENTS[genre] || this.T; this.elec = !!modele.elec; }
  sync(dt, t) {
    super.sync(dt, t);
    const A = this.m.arriere;
    if (A) for (let k = 0; k < 2; k++) { A.pivots[k].rotation.y = -this.braq; A.roues[k].rotation.x = this.rotR; }
  }
}
class Sportive extends Tracteur {
  constructor(modele, genre) { super(modele, genre); this.T = TEMPERAMENTS.sport; this.croisiere = 16; this.sport = true; }
  nPas(dt) { const n = Math.min(5, Math.ceil(Math.abs(this.v) * dt / 0.7)); return this.ms > 0 ? Math.max(n, super.nPas(dt)) : n; }
}
/* La grange du moulin : la Vrille y attend sous sa bâche, figée dans le décor (monde.js : L.sport, une voiture garée de
   plus). Quand on la prend : elle et sa bâche s'effacent du décor (sa boîte, sa tache aussi), sa jumelle prend sa place ;
   la bâche s'envole vers l'arrière et retombe en tas au fond de la grange (un maillage, le temps de l'envol, puis le tas),
   les deux vantaux s'ouvrent en grand (ils quittent le décor : deux maillages, sur leurs charnières ; leurs boîtes
   retirées), une bannière dit son nom (la première fois). Hors de ce moment, rien n'est calculé ; le tas et les vantaux ne
   sont dessinés que de près (moins de 140 m). */
const GRANGE = { t: -1, housse: null, tas: null, vantaux: [], vue: false }, SPORT_L = [L.sport];
L.sport.id = 's';
// la bâche tombée en tas au fond de la grange
function tasGrange(g) { GRANGE.tas = new THREE.Mesh(compacter(tasHousse()), MAT); GRANGE.tas.position.set(g.x - 0.2, g.y, g.z - 3.3); GRANGE.tas.castShadow = true; scene.add(GRANGE.tas); }
const SRC_SPORT = sourceGarees({
  liste: () => SPORT_L,
  // (reprise : une partie reprise où on l'avait déjà prise, reprendreMonde ; la grange telle qu'on l'a laissée, d'un coup :
  // la bâche en tas, les vantaux grands ouverts, sans bruit ni bannière)
  prise(g, reprise = false) {
    g.pris = true; effacerDuDecor(g.P);
    const G = g.grange;
    effacerDuDecor(G.PP);
    GRANGE.vantaux = G.portes.map(p => { col.retirer(p.boite); const m = new THREE.Mesh(compacter(p.geo), MAT); m.position.set(p.x, 0, p.z); m.rotation.y = reprise ? p.ouvert : p.a; m.castShadow = true; scene.add(m); return { m, a0: p.a, a1: p.ouvert }; });
    if (reprise) { tasGrange(g); GRANGE.vue = true; return; }
    GRANGE.housse = new THREE.Mesh(compacter(housseSport()), MAT); GRANGE.housse.position.set(g.x, g.y, g.z); GRANGE.housse.castShadow = true; scene.add(GRANGE.housse);
    GRANGE.t = 0;
    son.jouer('envoi'); son.jouer('portiere');
    if (!GRANGE.vue) { GRANGE.vue = true; hud.banniere(SPORT.banniere[0], SPORT.banniere[1], 4.5); }
  },
});
function grange(dt) {
  const g = L.sport, cp = camera.position, pres = Math.hypot(cp.x - g.x, cp.z - g.z) < 140;
  for (const v of GRANGE.vantaux) v.m.visible = pres;
  if (GRANGE.tas) GRANGE.tas.visible = pres;
  if (GRANGE.t < 0) return;
  GRANGE.t += dt;
  const t = GRANGE.t;
  // la bâche : soulevée, puis tirée vers l'arrière, elle s'affaisse et retombe en tas au fond (1,4 s)
  if (GRANGE.housse) {
    const H = GRANGE.housse, u = lisse(Math.min(1, Math.max(0, (t - 0.2) / 1.2)));
    H.position.set(g.x, g.y + 0.3 * Math.min(1, t / 0.2) * (1 - u), g.z - 3.1 * u);
    H.scale.set(1 + 0.04 * u, 1 - 0.82 * u, 1 - 0.55 * u);
    H.rotation.z = 0.12 * Math.sin(u * Math.PI);
    if (t > 1.4) { scene.remove(H); H.geometry.dispose(); GRANGE.housse = null; tasGrange(g); }
  }
  // les vantaux s'ouvrent en grand (1,8 s) et claquent contre la façade
  const k = lisse(Math.min(1, t / 1.8));
  for (const v of GRANGE.vantaux) v.m.rotation.y = v.a0 + (v.a1 - v.a0) * k;
  if (t > 1.8) { son.jouer('claque'); GRANGE.t = -1; }
}
// les voitures de la départementale, avec leur conducteur (assis à la première image : peupler)
const voitures = [];
function creerVoiture(x, sens, vmax, c, nom) {
  const m = voiture(c, nom, true);
  scene.add(m); voituresM.push(m);
  const vo = new Voiture(m, x, sens, vmax); vo.teinte = new THREE.Color(c).getHex(); // éclats de carrosserie à sa couleur
  voitures.push(vo);
  return vo;
}
[[-120, 1, 11], [60, -1, 10.5], [230, 1, 12], [-260, -1, 11.5]].forEach(([x, s, v], i) => creerVoiture(x, s, v, ['#d64541', '#f2efe6', COULEURS_E.puce[0], '#6c8f4e'][i], i === 2 ? 'puce' : undefined)); // (la troisième : une électrique)

// géométries finies : indexées (véhicules, voitures, cartons : chaque sommet calculé une fois), attributs compactés (deux
// fois moins de mémoire et de lectures pour la carte graphique). Le terrain (morceaux d'un même tampon) reste tel quel.
// Aussi pour ce qui arrive en cours de partie (une voiture qu'on prend).
const FINIES = new WeakSet(); // (faible : une géométrie jetée, les phares d'une voiture rendue, n'y reste pas)
function finir(racine) {
  racine.traverse(o => {
    if (!o.geometry || FINIES.has(o.geometry)) return;
    FINIES.add(o.geometry);
    if (!o.geometry.index && !o.isSkinnedMesh && o.geometry.drawRange.count === Infinity && o.material && (o.material.flatShading || o.material.facettes)) indexer(o.geometry, true);
    compacter(o.geometry);
  });
}
await charge.etape('finitions');
for (const o of [...scene.children]) { finir(o); const p = charge.souffle(); if (p) await p; } // (un morceau à la fois : la page garde la main)
mesures.persos = Math.round(performance.now() - T0);

/* ------------------------------------------------------------------ jeu */
const cam = new Camera(camera);
cam.toits = L.toits; // (sous le toit du hangar, la caméra reste sous la charpente)
const hud = new Hud(monde.carte, tactile); hud.nationales = L.nationale.trace;
const ctrl = new Controles(canvas, $('stick'));
cam.lier(ctrl);
// (01/01/2027) à pied, le tracteur, l'enjambeur ou le van entre la caméra et soi : elle passe par-dessus ou vient devant,
// comme pour un camion garé (camera.js : corps ; collisions.js : masque). La hauteur du véhicule qui couvre ce point, 0 sinon.
const H_CORPS = { tracteur: 3.3, enjambeur: 4, van: 2.5, camion: 3.2, car: 3.2 };
cam.corps = (x, z, y) => {
  let H = 0;
  for (let i = 0; i < VEHICULES.length; i++) {
    const v = VEHICULES[i], h = H_CORPS[v.genre] || 0, e = v.p;
    if (h <= H || Math.abs(x - e.pos.x) > 4.5 || Math.abs(z - e.pos.z) > 4.5 || Math.abs(y - e.pos.y) > 2.5) continue;
    const ax = Math.sin(e.h), az = Math.cos(e.h), off = e.d.off, r2 = e.d.r * e.d.r;
    for (let k = 0; k < off.length; k++) { const dx = x - e.pos.x - ax * off[k], dz = z - e.pos.z - az * off[k]; if (dx * dx + dz * dz < r2) { H = h; break; } }
  }
  return H;
};

let dejaConduit = false;
// (31/12/2026) Marcher n'était appris qu'à l'accueil, dans « Comment jouer », replié. Une fois par séance, à pied, dehors,
// quand la mission envoie quelque part et que le joueur n'a pas bougé depuis 6 s : un sous-titre (les mots de « Comment
// jouer »), rien à toucher. Qui a déjà marché ne le voit jamais.
let dejaMarche = false, tImmobile = 0;
const MARCHE0 = { x: 1e9, z: 0 };
function apprendreAMarcher(dt) {
  if (dejaMarche || etat !== 'jeu' || jeu.libre) return;
  if (jeu.auVolant) { dejaMarche = true; return; } // (il a su aller jusqu'à un véhicule)
  const p = joueur.pos;
  if (MARCHE0.x > 1e8) { MARCHE0.x = p.x; MARCHE0.z = p.z; }
  if (Math.hypot(p.x - MARCHE0.x, p.z - MARCHE0.z) > 1.5 && !gestes.actif) { dejaMarche = true; return; }
  const M = mission.horsActif ? mission : enCours();
  if (jeu.dedans || gestes.actif || tel.ouvert || pc.ouvert || jeu.finVue || !(jeu.guide || M.cible)) { tImmobile = 0; return; }
  if ((tImmobile += dt) > 6 && !hud.parle) { dejaMarche = true; hud.dire(DIALOGUES.marcher(tactile)); } // (entre deux répliques, pas par-dessus)
}
const reseau = new Reseau(L.reseau); // routes et chemins : l'itinéraire d'un point à un autre (mission.js, pilote.js)
// Le même pour le tracteur attelé (missions 3 et 6, jusqu'aux Caves du domaine) : les rues étroites du centre (le goulet de la rue des
// Vendangeurs, 4,5 m entre deux maisons d'équerre sur la départementale, la Serpette, les Sarments, le Clos du Bourg) et la rampe des Mariniers
// (d'équerre au bas, entre deux murs) // comptent cinq fois leur longueur (la remorque y raclait l'angle d'une maison, y restait coincée contre un potelet) : on descend à la Loire par la rue des Carriers ou par la rocade est
const reseauAttele = new Reseau(L.reseau);
for (const S of reseauAttele.seg) {
  const A = reseauAttele.n[S.a], B = reseauAttele.n[S.b], dans = P => (P.x > 14 && P.x < 125 && P.z > 9.5 && P.z < 132) || (Math.abs(P.x - 43.7) < 5 && P.z > 137 && P.z < 219.5);
  if (dans(A) && dans(B) && Math.max(A.z, B.z) > 12) { S.l *= 5; for (const [i, j] of [[S.a, S.b], [S.b, S.a]]) for (const v of reseauAttele.adj[i]) if (v.to === j) v.w = S.l; }
}
const jeu = {
  // longueur de la tournée des arrêts ids, au départ du domaine (sortie du chai) : écran Tournée du bureau
  longueurTournee(ids) {
    let l = 0, a = { x: L.route0[0], z: L.route0[1] };
    for (const id of ids) { const b = L.arrets[id]; l += longueur(reseau.itineraire(a, b)); a = b; }
    return l;
  },
  hud, lieux: L, vehicules: VEHICULES, reseau, reseauAttele,
  // ce que le personnage contourne à pied (gestes.js) : les véhicules, et la remorque quand elle est attelée (posée, elle
  // est une boîte du décor)
  get aContourner() { return att.attelee ? [...VEHICULES, remorqueContour] : VEHICULES; },
  get tr() { return tr; }, get tm() { return tm; }, get veh() { return veh; },
  basculerRadio() {
    const on = son.basculerRadio();
    stocke.ecrire('tournee-generale-radio', on ? 'on' : 'off');
    if (this.auVolant) hud.radio(on, tactile);
    return on;
  },
  libre: false, // (« Rejoindre mon domaine » : aucune mission ne court)
  auVolant: false, ventes: 0, minutes: 15 * 60, heureTxt: '15:00', // (01/01/2027, Teddy : « avance à 15H » : à 17 h 40, les boutiques fermant à 19 h 30, la tournée ne finissait pas le premier soir)
  // Mode WTF (Réglages ; décision de Teddy du 23/11/2026) : on vole les voitures, et l'on aplatit les passants (un gag :
  // ils se relèvent en râlant). Sinon, on emprunte une voiture à son conducteur, on prend une voiture garée (Teddy,
  // 01/12/2026 : toutes les voitures se conduisent, partout). Gardé d'une partie à l'autre.
  wtf: stocke.lire('tournee-generale-wtf') === 'on',
  basculerWtf() {
    this.wtf = !this.wtf; stocke.ecrire('tournee-generale-wtf', this.wtf ? 'on' : 'off');
    if (this.wtf) succes.gagner('wtf');
    hud.dire(DIALOGUES.wtf(this.wtf));
    return this.wtf;
  },
  get choixHeros() { return choixHeros; },
  get joueur() { return joueur; },
  distance(p) { const o = this.auVolant ? tr.pos : joueur.pos; return Math.hypot(o.x - p.x, o.z - p.z); },
  // devant la grande porte du chai, dans son axe, ou déjà dedans (mission.js : le chargement commence)
  get devantChai() { return chai.devant(this.auVolant ? tr.pos : joueur.pos); },
  changerHeros(h) {
    if (h === choixHeros || !HEROS[h] || gestes.actif) return;
    choixHeros = h; stocke.ecrire('tournee-generale-heros', h);
    const ancien = joueur;
    joueur = new Pieton(perso(HEROS[h])); joueur.pousser = pousserJoueur; joueur.gene = geneSaut;
    joueur.pos.copy(ancien.pos); joueur.h = ancien.h; joueur.assis = ancien.assis;
    // (ce qu'il faisait : au volant, son poste de conduite, sans quoi il se retrouvait dans la pose du tracteur, à travers
    // le siège d'une voiture ou du van ; au téléphone ; assis ; ce qu'il porte, les cartons ou le chat, change de bras)
    for (const k of ['poste', 'telephone', 'clavier', 'clavierZ', 'siege', 'y0', 'baisse', 'volant', 'passager', 'table', 'danse', 'caresseBras', 'outil', 'v']) joueur[k] = ancien[k];
    if (chariots.j === ancien) chariots.j = joueur; // (le chariot du Grand Panier tenu à la poignée)
    if (ancien.porte) { joueur.porte = ancien.porte; ancien.porte = null; if (joueur.porte.parent === ancien.m.groupe) joueur.m.groupe.add(joueur.porte); }
    ancien.m.groupe.removeFromParent();
    ancien.m.groupe.traverse(o => { if (o.isSkinnedMesh) { o.geometry.dispose(); o.skeleton.dispose(); } });
    if (this.auVolant && veh.genre === 'velo') { tm.incline.add(joueur.m.groupe); joueur.velo = tr.Vp; } // (en selle : velos.js)
    else if (this.auVolant) { tm.caisse.add(joueur.m.groupe); joueur.m.groupe.position.copy(tm.siege); joueur.m.groupe.rotation.set(0, 0, 0); joueur.caler(); } // (caler : la tête sous le toit, d'après sa taille à lui)
    else scene.add(joueur.m.groupe);
    joueur.sync(0, temps);
    for (const b of document.querySelectorAll('.perso')) b.setAttribute('aria-pressed', String(b.dataset.h === h.replace('2', ''))); // (l'autre apparence compte)
    ETAT_M.perso = h.startsWith('vigneronne') ? 1 : 0; maquette?.etat(); // (sa figurine se peint)
  },
  finVue: false,
  tactile,
  // la carte de fin d'une mission (F : textes.js, FIN ou TRAITEMENT.finCarte), avec la prévente du registre après la 2
  // (la tournée finie un matin, après une nuit dormie : la journée de traitement commence tout de suite, sans renvoyer
  // se coucher à 8 h ; les cartes de l'accueil, 8 et 9 décembre, restent justes : continuer, traitementCeMatin)
  finDemo() {
    const h = heureDe(this.minutes), matin = h >= 5 * 60 && h < 13 * 60 && jourDe(this.minutes) >= 1;
    mission.matin = matin;
    montrerFin(h >= 18 * 60 || h < 5 * 60 ? FIN : { ...FIN, texte: matin ? FIN.texteMatin : FIN.texteJour }, false, 'tournee');
  },
  // une mission gagnée (sauvegarde.js : on pourra la rejouer depuis le téléphone) ; la mission du moment
  gagner(id) { SAUVE.gagner(id); if (!SAUVE.clos) succes.mission(id, SAUVE.gagnees); sauver(); },
  get enCoursId() { return mise.actif ? 'mise' : vrac.actif ? 'vrac' : portesOuvertes.actif ? 'portes' : habillage.actif ? 'habillage' : traitement.actif ? 'traitement' : 'tournee'; },
  finMission2() { montrerFin(TRAITEMENT.finCarte, true, 'traitement'); },
  // (la mission 3 finie : rentrer dormir, les portes ouvertes se préparent au réveil)
  finMission3() { montrerFin({ ...HABILLAGE.finCarte, texte: HABILLAGE.finCarte.texte + PM.apres3 }, false, 'habillage'); },
  finMission4() { montrerFin(PM.finCarte, false, 'portes'); },
  finMission5() { montrerFin(VX.finCarte, false, 'vrac'); },
  finMission6() { montrerFin(MX.finCarte, false, 'mise'); },
};
hud.minutesJeu = () => jeu.minutes; // (« Bonsoir » le soir dans les répliques écrites d'avance : hud.saluer ; pas « heure » : c'est l'affichage de l'heure, qu'elle remplaçait, l'heure de l'écran figée à 17:40 du 09/12 au 18/12/2026)
// la carte de fin d'une mission : son lien (la prévente du registre après la 2, viticode.fr après la 3)
let finQuand = 0; // (l'heure du jeu où la carte de fin s'est montrée : la carte à partager, partagerFin)
let finDe = null; // la mission de la carte de fin (la question d'après : inscription.js)
// un outil de Solumatic, en ligne à toucher : son nom, une phrase, son lien sourcé (la dernière carte, « À propos »)
function lienOutil(o, texte) {
  const a = document.createElement('a'), b = document.createElement('b'), t = document.createElement('span');
  a.className = 'outil ' + o.id; a.href = o.url; a.target = '_blank'; a.rel = 'noopener';
  b.textContent = o.nom; t.textContent = texte; a.append(b, t);
  return a;
}
function montrerFin(F, phyto, id) {
  finDe = id; mesurer('mission-gagnee', { mission: id });
  $('fin-sur').textContent = F.sur; $('fin-titre').textContent = F.titre; $('fin-texte').textContent = F.texte; $('fin-h').textContent = F.h;
  $('fin-suite').replaceChildren(...F.suite.map(s => { const li = document.createElement('li'); li.textContent = s; return li; }));
  const cta = $('fin-cta'), lien = phyto ? { t: PHYTO.cta, u: LP_URL, c: 'bt cyan' } : F.cta ? { t: F.cta, u: F.url, c: 'bt viticode' } : null;
  cta.hidden = !lien;
  if (lien) { cta.textContent = lien.t; cta.href = lien.u; cta.className = lien.c; cta.style.setProperty('--f', F.fond || ''); cta.style.color = F.fond ? 'var(--encre)' : ''; } // (fond : la couleur de l'appli, Vitisoft pour la mission 4)
  if (phyto) $('fin-phyto').textContent = PHYTO.titre + ' ' + (PHYTO.court || PHYTO.texte);
  $('fin-phyto').hidden = !phyto;
  // la dernière carte du jeu (F.bilan, F.apres : textes.js MISE.finCarte) : les quatre outils, ce qu'on en a fait, leur
  // lien ; puis ce qui reste à faire au domaine
  $('fin-bilan').hidden = !F.bilan; $('fin-apres').hidden = !F.apres;
  if (F.bilan) { $('fin-bilan-h').textContent = F.bilan.h; $('fin-bilan-pied').textContent = F.bilan.pied; $('fin-outils').replaceChildren(...OUTILS.map(o => lienOutil(o, o.vecu))); }
  if (F.apres) { $('fin-apres-h').textContent = F.apres.h; $('fin-apres-l').replaceChildren(...F.apres.suite.map(s => { const li = document.createElement('li'); li.textContent = s; return li; })); }
  $('continuer').textContent = F.bouton;
  $('fin-partage').textContent = PARTAGE.mission.bouton; $('fin-partage').hidden = !PARTAGE.mission.textes[id];
  finQuand = jeu.minutes;
  $('fin-carnet').textContent = succes.ligne; // (le carnet : succes.js)
  $('fin').hidden = false; jeu.finVue = true; ctrl.relacher();
  document.querySelector('.carte-fin').scrollTop = 0;
  // la maquette revient : la part gagnée se peint jusqu'à la cave
  IDM.forEach((m, i) => { ETAT_M.ouverte[i] = ouverteM(i); ETAT_M.gagnee[i] = !!SAUVE.gagnees[m] || m === id; });
  ETAT_M.choisie = Math.max(0, IDM.indexOf(id)); ETAT_M.vue = 'fin';
  poserMaquette('fin-scene')?.vue('fin');
}
await charge.souffle();
const tel = new Telephone(jeu);
// Le GPS du téléphone (gps.js, 26/12/2026) : la carte, les lieux, « Y aller ». Sa destination (gps.nav) prend la balise,
// l'itinéraire et la conduite assistée tant qu'elle est active (NAV, relu à chaque image) ; la mission n'en est jamais
// cassée : son objectif reste affiché, le bon véhicule aussi (guider), sa balise reste sur les cartes, elle avance comme
// d'habitude quand on arrive où elle veut. Le guidage s'efface à l'arrivée, à « Arrêter le guidage », quand on dort et
// quand une autre mission commence ; il se tait dans les rangs de la mission 2 (le guidage de l'enjambeur). Pas gardé
// dans la sauvegarde.
const gps = new Gps({ jeu, plan: monde.plan, vehs: VEH_CARTE, sol: relief.sol, couleurMission: COULEUR });
jeu.gps = gps;
let NAV = null, navVu = null, missionGps = null;
// toucher la mini-carte, la touche G, le bouton Vue de la manette : on sort son téléphone sur le GPS (le même geste que la
// poche : joueur.telephone) ; déjà dessus, on le range
function sortirGps() {
  if (etat !== 'jeu' || !$('fin').hidden || pc.ouvert || photo.actif || manege.tour || !mission.peutFermer()) return;
  son.jouer('tap');
  if (tel.ouvert && tel.app === 'gps') tel.fermer(); else tel.ouvrir('gps');
}
// Le carnet (succes.js) : son bandeau ne tombe jamais sur un geste, un appel, un écran de mission ni une réplique
const SUCCES_V = { genre: '', sport: false, ms: 0, derive: 0, v: 0 }, SUCCES_S = { x: 0, z: 0, volant: null, dedans: false, tunnel: false, minutes: 0 };
succes.brancher({ hud, son, gagnees: SAUVE.essai ? null : SAUVE.gagnees, calme: () => etat === 'jeu' && !gestes.actif && !tel.ouvert && !pc.ouvert && !jeu.finVue && !joueur.service && !hud.parle && hud.tBan <= 0 });
jeu.succes = succes;
const mission = new Mission(jeu);
const journees = new Journees(jeu); // (Le bureau, les jours d'après la tournée : journees.js)
jeu.journees = journees;
// La mission 2 (mission2.js) : le pulvérisateur de l'enjambeur (ses bras se déplient dans les parcelles du jour)
const pulve = mEnj.pulve;
const traitement = new Traitement(jeu, { monde, particules, pulve, deplier: (P, k) => deplierEnjambeur(mEnj, k), v: new THREE.Vector3(), rnd: hasard(97) });
jeu.traitement = traitement;
// La mission 3 (mission3.js) : la remorque de palox du Clos 2025 et le chariot élévateur de l'imprimerie (jeu.remorque,
// jeu.chariot, plus bas)
const habillage = new Habillage(jeu, {});
// la mission 4, les portes ouvertes (mission4.js) et ses visiteurs (portes.js : créés plus bas, avec le reste du monde)
const portesOuvertes = new PortesOuvertes(jeu, {});
/* La météo et les missions (meteo.js) : on ne traite pas par mauvais temps, et Claire a dit « il fait sec jusqu'à » (le
   surlendemain) : de la veille du traitement à son surlendemain, et tant qu'il n'est pas fini, rien ne tombe et rien ne
   reste au sol ; la veille et le jour des portes ouvertes non plus. Le jour du traitement et le jour J : ni brume ni givre. */
{
  const enTraitement = () => traitement.actif && traitement.etape !== 'dodo' && traitement.etape !== 'libre';
  meteo.c.sec = j => (traitement.actif && j >= traitement.jour0 - 1 && (j <= traitement.jour0 + 2 || enTraitement()))
    || (portesOuvertes.jourJ !== null && portesOuvertes.jourJ !== undefined && (j === portesOuvertes.jourJ || j === portesOuvertes.jourJ - 1))
    || (mise.actif && !mise.interv && j === jourDe(jeu.minutes)); // (la mise en bouteille se fait dans la cour, au sec : mission6.js)
  meteo.c.calme = j => (enTraitement() && j >= traitement.jour0) || j === portesOuvertes.jourJ;
  meteo.c.emettre = emettre;
}
const souffles = []; // ceux dont on voit la buée, le matin : le joueur à pied, les passants (meteo.maj)
jeu.portes = portesOuvertes;
jeu.habillage = habillage;
// la mission 5, le vin en vrac (mission5.js) : au réveil après les portes ouvertes ; ce qu'elle fait dans le monde passe
// par jeu.vracMonde (plus bas)
const vrac = new Vrac(jeu, null);
jeu.vrac = vrac;
// la mission 6, la mise en bouteille (mission6.js) : au réveil après le vin en vrac ; dans le monde : jeu.miseMonde (plus bas)
const mise = new Mise(jeu, null);
jeu.mise = mise;
// La remorque et le chariot, pour la mission 3 (mission3.js)
jeu.remorque = {
  get ici() { return att.pos; },          // la remorque (au domaine : où Marc attend)
  approche: L.remorque.approche,         // où le tracteur vient se mettre devant le timon (la balise pour atteler)
  get attelee() { return att.attelee; },
  peutAtteler: () => jeu.auVolant && veh.genre === 'tracteur' && peutAtteler(tr, att),
  // atteler avec l'aide de f (Marc au domaine, Julien à l'imprimerie : une entrée de gens3) ; virage : une manœuvre avant
  // de reculer sur l'anneau (à l'imprimerie, le lendemain)
  // (apres : ce que fait Marc une fois l'attelage fait, au lieu de rentrer chez lui : mission 4, la veille)
  atteler(f, fin, virage = null, apres = null) {
    const v = veh; couperMoteur(); ctrl.relacher();
    gestes.lancer(etapesAttelerAide(gestes, v, att, f.gestes, {
      manoeuvre: virage ? parPoses([[tr.pos.x, tr.pos.z, tr.h], virage]) : null, couper: couperMoteur,
      cadre: (a, b) => gestes.cadrerEntre(a, b, v),
      lancer: (etapes, fait) => {
        f.etat = 'range'; f.gestes.g = null; f.p.salut = false; f.p.regard = null; f.p.m.groupe.visible = true;
        f.gestes.lancer(etapes, () => {
          f.etat = 'dehors'; f.l = { x: f.p.pos.x, z: f.p.pos.z, h: f.p.h }; fait();
          // Marc, au domaine : il a fini d'aider, il rentre à la maison (Teddy, 25/11/2026)
          // (par le portail, puis à l'est de l'arbre de la cour)
          if (f === gens3.liste[2] && apres) apres(f);
          else if (f === gens3.liste[2]) { const G = f.gestes; f.etat = 'range'; G.lancer([...G.allerA(() => VERS_MAISON[0], () => Math.PI), ...G.allerA(() => VERS_MAISON[1], () => Math.PI), ...G.allerA(() => VERS_MAISON[2], () => -2.6), ...G.entrer(PORTE_MAISON)], () => { f.etat = 'dedans'; }); }
        });
      },
    }), fin);
  },
  // dételer, la remorque posée à la place depot (le tracteur avance tout seul pour l'y mettre)
  deteler(depot, fin) { const v = veh; couperMoteur(); ctrl.relacher(); gestes.lancer(etapesDeteler(gestes, v, att, { couper: couperMoteur, sorti: aPied, installe: () => auVolant(v), depot }), fin); },
  // rangée vide sous le hangar (le matin de l'habillage, avant que Marc la prépare ; le lendemain de la mission 3) ; le
  // transpalette à côté ; Marc pas là
  ranger() {
    const R = L.remorque.range;
    att.poser(R.x, R.z, R.h); att.vider();
    rendreEngin('eT'); placerChariot(mTP, L.transpalette, col);
    const f = gens3.liste[2]; if (f) { f.etat = 'dedans'; f.p.m.groupe.visible = false; }
  },
  // préparée par Marc : vide, à sa place au bord de l'allée (les six palox se chargent aux Caves ; plein : une partie reprise,
  // déjà chargés) ; il attend à côté, côté allée, près du timon
  preparer(plein = false) {
    att.poser(L.remorque.x, L.remorque.z, L.remorque.h); habillerPalox(mRem, false); if (plein) att.recharger(); else att.vider();
    jeu.souterrain.montrerPalox(plein ? 0 : 6, true);
    const f = gens3.liste[2], P = att.versMonde(2.0, 0, 2.2, { x: 0, y: 0, z: 0 });
    if (f) { f.l = { x: P.x, z: P.z, h: att.h + Math.PI / 2 }; f.p.placer(P.x, P.z, f.l.h); f.etat = 'dehors'; f.p.m.groupe.visible = true; f.ferme = false; f.chemin = VERS_MAISON; }
  },
  // l'habillage fini : les palox habillés rechargés à l'imprimerie, la remorque tournée vers la sortie ; Julien à côté ;
  // le hangar vide
  habillee() {
    const R = L.entrepot.retour;
    att.poser(R.x, R.z, R.h);
    // (une partie reprise : le déchargement d'abord refait d'un coup, puis les palox remis sur la remorque)
    rendreEngin('eJ');
    if (!dech) { dech = new Dechargement({ ch: mChariot, att, L: L.entrepot, conducteur: null, col, scene, vite: VITE_CHARIOT }); dech.finir(); }
    dech.vider(); placerChariot(mChariot, L.entrepot.chariot, col);
    att.recharger(); habillerPalox(mRem, true);
    const f = gens3.liste[1];
    if (f.p.assis) descendreChariot(f.p, mChariot, scene);
    const P = att.versMonde(-2.2, 0, 3.4, { x: 0, y: 0, z: 0 });
    f.gestes.g = null; f.l = { x: P.x, z: P.z, h: att.h - Math.PI / 2 }; f.p.placer(P.x, P.z, f.l.h); f.etat = 'dehors'; f.p.m.groupe.visible = true;
  },
};
// Marc et le transpalette (mission 3, Teddy, 25/11/2026 : « à la fin, Marc vient aider à décharger la remorque dans le chai
// avec le transpalette ») : quand on reprend la remorque à l'imprimerie (on est loin), il sort le transpalette du hangar et
// attend devant le chai ; la remorque posée, il rentre les six palox au chai (remorque.js : Dechargement, L.chai : on les
// pose devant les cuves, deux par pile), debout sur la plateforme, les mains au timon ; puis il en descend.
const PORTE_MAISON = { x: L.maison.x, z: L.maison.z - 0.2, rot: 0, loin: 0.35 }; // (la porte de la maison du domaine, façade au sud ; Marc s'efface sur le seuil, sans traverser la porte fermée : la maison se visite, maison.js)
const VERS_MAISON = [{ x: -90.6, z: -30.5 }, { x: -90.6, z: -38.5 }, { x: -94.2, z: -52.5 }]; // de l'allée à la porte : le portail, la cour
const DU_CHAI = [{ x: -94.2, z: -52.5 }]; // de devant le chai à la porte : la cour, au sud de l'arbre
const CHAI3 = {
  chariot: { x: -84.6, z: -50.6, h: -Math.PI / 2 }, chai: { dehors: { x: -78.6, z: -52.1 }, retour: { x: -73.4, z: -50.2 } },
  stock: [-56.5, -55.1, -53.7].flatMap(z => [0, 0.78].map(y => ({ x: -68.5, y, z, h: Math.PI / 2 }))),
};
jeu.marc = {
  // il attend devant le chai, sur le transpalette
  attendre() {
    const f = gens3.liste[2], P = CHAI3.chariot;
    rendreEngin('eT'); placerChariot(mTP, P, col); mTP.groupe.visible = true;
    f.gestes.g = null; f.etat = 'pilote'; f.p.m.groupe.visible = true; f.p.outil = TRANSPALETTE.mains;
    this.surPlateforme(0, 0);
  },
  // la remorque posée : il rentre les palox ; fin quand le dernier est posé (il descend, à côté de la grande porte)
  decharger(fin) {
    if (gens3.liste[2].etat !== 'pilote') this.attendre();
    dechChai = new Dechargement({ ch: mTP, att, L: CHAI3, conducteur: null, col, scene, vite: 3.4, habille: true });
    this.fin = fin;
  },
  // debout sur la plateforme : le personnage suit le transpalette (pas d'enfant : il marche après), les mains au timon
  surPlateforme(dt, t) {
    const f = gens3.liste[2], p = f.p, g = mTP.groupe, h = g.rotation.y, P = TRANSPALETTE.pied;
    p.pos.set(g.position.x + Math.sin(h) * P.z, 0, g.position.z + Math.cos(h) * P.z); p.h = p.hv = h; p.v = 0; p.maj = true;
    p.sync(dt, t); p.m.groupe.position.y += 0.15; // (sur la plateforme)
  },
  maj(dt, t) {
    if (!dechChai || dechChai.fini) return;
    dechChai.maj(dt, t);
    this.surPlateforme(dt, t);
    if (dechChai.fini) {
      // il descend, va devant la grande porte, se tourne vers la cour
      const f = gens3.liste[2], G = f.gestes, D = { x: -78.4, z: -50.6 };
      f.p.outil = null; f.etat = 'range';
      G.lancer([...G.allerA(() => D, () => -Math.PI / 2)], () => { f.etat = 'dehors'; f.l = { x: D.x, z: D.z, h: -Math.PI / 2 }; f.chemin = DU_CHAI; });
      const fin = this.fin; this.fin = null; if (fin) fin();
    }
  },
  // une partie reprise, la mission finie : les palox au chai, le transpalette garé dedans
  ranges() {
    rendreEngin('eT');
    dechChai = new Dechargement({ ch: mTP, att, L: CHAI3, conducteur: null, col, scene, vite: 3.4, habille: true });
    dechChai.finir();
  },
};
// le carton ouvert du chai, près de la palette (mission 3) : on y prend une bouteille, l'échantillon pour le labo
const CARTON3 = { x: L.palette.x, y: 0.36, z: L.palette.z + 1.05 }; // (le haut des bouteilles)
jeu.carton = CARTON3;
await charge.souffle();
const cartonOuvert = new THREE.Mesh(geoCartonOuvert(), MAT);
cartonOuvert.position.set(CARTON3.x, relief.sol(CARTON3.x, CARTON3.z), CARTON3.z); cartonOuvert.castShadow = true; cartonOuvert.receiveShadow = true; cartonOuvert.visible = false;
scene.add(cartonOuvert);
// Julien (l'étiqueteur) va à son chariot, y monte par le marchepied et s'assoit (comme l'agent municipal de la mission 4 ;
// avant, il s'y retrouvait assis d'un coup), rentre les six palox près de la ligne, en descend (remorque.js) ; son moteur
// (audio.js chariot : le ralenti, plus fort quand il roule, l'hydraulique des fourches ; avant, le chariot roulait sans bruit)
const VITE_CHARIOT = 2.5;
const moteurChariot = (x, z, roule, leve) => { const c = camera.position, k = Math.max(0, 1 - Math.hypot(x - c.x, z - c.z) / 45); son.chariot(k * k, roule, leve); };
jeu.chariot = {
  get fini() { return !!dech && dech.fini; },
  get avancement() { return dech ? dech.avancement : 0; },
  finir() { if (dech && !dech.fini) { dech.finir(); finDechargement(); } }, // (parti dormir avant le dernier palox : mission3.js habille)
  lancer() {
    const f = gens3.liste[1], G = f.gestes, C = L.entrepot.chariot, P = { x: C.x + 1.1, z: C.z };
    rendreEngin('eJ'); // (pris, il lui revient)
    f.etat = 'range'; G.g = null; f.p.salut = false; f.p.regard = null;
    G.lancer([...G.allerA(() => P, () => -Math.PI / 2), ...etapesMonterChariot(G, mChariot), {
      action: () => { asseoirChariot(f.p, mChariot); f.p.baisse = undefined; dech = new Dechargement({ ch: mChariot, att, L: L.entrepot, conducteur: f.p, col, scene, vite: VITE_CHARIOT }); dech.moteur = moteurChariot; },
    }]);
  },
};
/* Les Caves du domaine (missions 3 et 6 ; lieux.souterrain, souterrain.js) : Sabine, qui tient le dépôt (gens3 : 3), et son
   chariot élévateur. La remorque reste attelée, le joueur au volant ; la navette (remorque.js : Navette) va des places au
   plateau (charger), ou du plateau aux places des palox neufs (deposer). La scène se regarde de côté, trois fois plus vite
   doigt posé (gestes.cadre). */
const mCaves = chariot('#2f7a6b');
mCaves.groupe.name = 'chariot des Caves'; scene.add(mCaves.groupe);
let navette = null;
// la caméra du chargement aux Caves : posée au fond du dépôt, entre les palox et la remorque (souterrain.js : vue ; la caméra
// qui suit passerait derrière la remorque)
const VUE_DEPOT = new THREE.Vector3(), REG_DEPOT = new THREE.Vector3();
function vueDepot() {
  const c = cam.c, haut = c.aspect < 0.8, y = L.souterrain.y || 0;
  VUE_DEPOT.set(-9.9, y + 3.5, haut ? 416.5 : 414); REG_DEPOT.set(-10.7, y + 1.1, 400);
  if (haut) { const g = mCaves.groupe.position; REG_DEPOT.x += (g.x - REG_DEPOT.x) * 0.7; REG_DEPOT.z += (g.z - REG_DEPOT.z) * 0.6; } // (l'image est étroite : le regard suit le chariot)
  c.position.copy(VUE_DEPOT); c.lookAt(REG_DEPOT); if (Math.abs(c.fov - cam.fovBase) > 0.02) { c.fov = cam.fovBase; c.updateProjectionMatrix(); }
  cam.fovPose = c.fov; cam.fovPlus = 0; cam.pos.copy(c.position); cam.regard.copy(REG_DEPOT); cam.pret = false;
  return true;
}
placerChariot(mCaves, L.souterrain.chariot, col, relief.sol(L.souterrain.chariot.x, L.souterrain.chariot.z, 0) + 0.5);
jeu.caves = {
  get navette() { return navette; },
  charger(fin) { this.jouer({ f: gens3.liste[3], ch: mCaves, P: L.souterrain.palox, chariot: L.souterrain.chariot, stock: L.souterrain.stock, sens: 1, montrer: n => jeu.souterrain.montrerPalox(n, true) }, fin); },
  deposer(fin) { this.jouer({ f: gens3.liste[3], ch: mCaves, P: L.souterrain.paloxNeufs, chariot: L.souterrain.chariot, stock: L.souterrain.stock, sens: -1, montrer: n => jeu.souterrain.montrerNeufs(n) }, fin); },
  // o : { f : celui qui conduit (gens3), ch : son chariot, P : les places, chariot : la place du chariot, stock : où s'arrête le
  // tracteur, sens, montrer }
  jouer(o, fin) {
    const v = veh, { f, ch } = o, S = o.stock, C = o.chariot, dx = S.x - tr.pos.x, dz = S.z - tr.pos.z, av = dx * Math.sin(tr.h) + dz * Math.cos(tr.h), e = [];
    couperMoteur(); ctrl.relacher(); jeu.souterrain.ouvrir();
    // le tracteur finit d'avancer tout seul jusqu'à sa place ; passé trop loin ou trop de travers : derrière un fondu
    if (Math.hypot(dx, dz) > 1.2 || Math.cos(tr.h - S.h) < 0.98) {
      if (av > 1.5 && Math.cos(tr.h - S.h) > 0.7) { const pts = parPoses([[tr.pos.x, tr.pos.z, tr.h], [S.x, S.z, S.h]]); e.push(gestes.rouler(v, pts, 1.2 + Math.hypot(dx, dz) / 2.2)); }
      else e.push(...jeu.vracMonde.fondu(() => jeu.vracMonde.placer(S)));
    }
    let fait = false; const cave = S === L.souterrain.stock;
    e.push({ action: () => {
      couperMoteur(); if (cave) jeu.souterrain.vue = vueDepot;
      let mx = 0, mz = 0; for (const q of o.P) { mx += q.x / o.P.length; mz += q.z / o.P.length; }
      gestes.cadrerEntre({ x: att.pos.x, z: att.pos.z }, { x: mx, z: mz }, v);
      const G = f.gestes, c = Math.cos(C.h), s = Math.sin(C.h), P = { x: C.x + 1.1 * c, z: C.z - 1.1 * s };
      f.etat = 'range'; G.g = null; f.p.salut = false; f.p.regard = null; f.p.m.groupe.visible = true;
      G.lancer([...G.allerA(() => P, () => C.h - Math.PI / 2), ...etapesMonterChariot(G, ch), { action: () => {
        asseoirChariot(f.p, ch); f.p.baisse = undefined;
        navette = new Navette({ ch, att, P: o.P, chariot: C, sens: o.sens, conducteur: f.p, col, vite: 2.6, montrer: o.montrer, moteur: moteurChariot });
        navette.son = n => son.jouer(n);
      } }]);
    } }, { maj: (dt, t) => {
      gestes.immobile(dt, t);
      if (f.etat === 'range' && f.gestes.actif && gestes.vite > 1) f.gestes.update(dt * (1 - 1 / gestes.vite), t); // (accélérée, celle qui conduit aussi)
      if (navette && !navette.fini) { navette.maj(dt, t); if (navette.fini) { f.gestes.lancer([...etapesDescendreChariot(f.gestes, ch, scene), ...f.gestes.allerA(() => f.l0, () => f.l0.h)], () => { f.etat = 'dehors'; f.l = { ...f.l0 }; }); fait = true; } }
      return fait;
    } }, { action: () => { navette = null; if (cave) { jeu.souterrain.vue = null; cam.pret = false; } } });
    gestes.lancer(e, fin);
  },
};
// Le camion de mise en bouteille (mission 6 : mission6.js, embouteilleuse.js) : il recule de la départementale jusqu'à la cour,
// le flanc gauche vers la cour, l'arrière près de la porte du chai
const camion6 = new Embouteilleuse(scene);
const RECUL6 = new Recul([[-116, 8.2], [-106, 9.4], [-98, 9.4], ...Array.from({ length: 13 }, (_, i) => { const a = i / 12 * Math.PI / 2; return [-98 + 8.2 * Math.sin(a), 1.2 + 8.2 * Math.cos(a)]; }), [-89.9, -34.5], [-88.7, -43.5], [-88.7, -48.3]]);
// déchargement fini (ou repris fini) : Julien descend de son chariot, près des palox
function finDechargement() {
  const f = gens3.liste[1];
  if (f.p.assis) descendreChariot(f.p, mChariot, scene);
  f.etat = 'range'; f.gestes.g = null; f.p.m.groupe.visible = true;
}
// l'œnologue et l'étiqueteur (créés dans peupler) : comme les clients, ils se tournent vers vous et font signe ; leur
// affaire faite (l'échantillon donné, les cartons livrés), ils rentrent au labo ou à l'entrepôt (clients.js)
L.portes.entrepot = L.entrepot.porte;
// (leurs heures d'ouverture : le labo, l'imprimerie, le domaine ; outils.js, HORAIRES ; mission3.js)
// (Marc : aussi la veille des portes ouvertes, la remorque sortie et pas encore attelée ; mission4.js)
// (et pendant qu'il range la cour ou installe la fête avec nous : fete.js ; le lendemain, le matériel à rendre)
const gens3 = new Clients({ jeu, scene, col, mission: { fait: id => habillage.fait(id), arretDe: id => id, deposes: [],
  horaire: id => habillage.horaire(id), occupe: id => habillage.occupeAvec(id) || vrac.occupeAvec(id) || mise.occupeAvec(id) || (id === 'salarie' && (portesOuvertes.occupe || portesOuvertes.marcSoir || fete.marcOccupe)),
  veut: id => habillage.veut(id) || vrac.veut(id) || mise.veut(id) || (id === 'salarie' && portesOuvertes.actif && (portesOuvertes.etape === 'materiel' || portesOuvertes.etape === 'lendemain') && (portesOuvertes.materiel === 'aucun' || portesOuvertes.materiel === 'demonte') && !portesOuvertes.attelee) } });
// l'agent municipal de la mission 4 (créé dans peupler) : dehors la veille des portes ouvertes, à côté du matériel du
// comité des fêtes sur la place ; le matériel chargé, il rentre à la mairie (clients.js ; mission4.js : fait, veut)
const gens4 = new Clients({ jeu, scene, col, mission: { fait: id => portesOuvertes.fait(id), arretDe: id => id, deposes: [],
  horaire: id => portesOuvertes.horaire(id), occupe: () => portesOuvertes.occupeAvec(), veut: id => portesOuvertes.veut(id) } });
// la mission qui mène la balise, l'itinéraire et l'objectif
const enCours = () => (mise.actif ? mise : vrac.actif ? vrac : portesOuvertes.actif ? portesOuvertes : habillage.actif ? habillage : traitement.actif ? traitement : mission);
await charge.souffle();
const clients = new Clients({ jeu, scene, col, mission }); // devant leur boutique, puis dedans (clients.js)
const pc = new PC(jeu);
const gestes = new Gestes({ jeu, scene, col, porte: monde.porteBureau }); // monter, descendre, porter les cartons, le bureau du chai (gestes.js)
// La mission 5 dans le monde (mission5.js : w) : la citerne sur la remorque de palox (remorque.js : citerneVrac ; la même
// remorque, le même attelage), Marc (gens3), Sylvain le caviste de la réception (créé dans peupler), le ticket du
// pont-bascule et la jauge (index.html : #ticket), les fondus au noir de la scène de la coopérative
let caviste5 = null;
const CITERNE = { x: -64, z: -71, h: -Math.PI / 2 }; // (vide, le matin : devant le hangar, le timon vers la cour)
jeu.vracMonde = {
  att, scene,
  get marc() { return gens3.liste[2]; },
  get caviste() { return caviste5; },
  citerneLieu: { x: -74.4, z: -75.2 }, // (la balise : sur le chemin du hangar, à côté de la citerne)
  niveau: k => niveauCiterne(mRem, k),
  relacher: () => ctrl.relacher(),
  couper: () => { couperMoteur(); ctrl.relacher(); },
  // atteler : le tracteur se met devant le timon (une manœuvre en marche avant ; mal tourné pour elle, derrière un fondu),
  // recule, Marc aide, puis attend là
  atteler(fin) {
    const V = [-78.2, CITERNE.z, CITERNE.h], bien = tr.pos.z < CITERNE.z - 3 && Math.cos(tr.h) > 0.5 && tr.pos.x < -70;
    const go = virage => jeu.remorque.atteler(gens3.liste[2], fin, virage, f => { f.etat = 'dehors'; f.l = { x: f.p.pos.x, z: f.p.pos.z, h: f.p.h }; });
    if (bien) go(V); else { couperMoteur(); ctrl.relacher(); gestes.lancer(this.fondu(() => { veh.p.placer(...V); joueur.sync(0, temps); cam.pret = false; }), () => go(null)); }
  },
  // Marc posé d'un coup (derrière un fondu) ; le soir, il rentre par la cour
  marcA(P) { const f = gens3.liste[2]; f.gestes.g = null; f.p.placer(P.x, P.z, P.h); f.p.m.groupe.visible = true; f.etat = 'dehors'; f.l = { ...P }; f.chemin = [{ x: -90.5, z: -53.5 }, VERS_MAISON[2]]; },
  // dételer : la citerne vide posée devant le chai (le tracteur avance tout seul jusqu'à sa place)
  deteler(fin) { jeu.remorque.deteler(L.remorque.chai, fin); },
  // le tracteur et sa citerne posés d'un coup (derrière un fondu) : la remorque dans l'axe, la caméra sans glisser
  placer(P) { veh.p.placer(P.x, P.z, P.h); att.aligner(); joueur.sync(0, temps); cam.pret = false; },
  recadrer() { cam.pret = false; },
  // une caméra de la scène (c : le point regardé et son cap, gestes.cadre), prise d'un coup derrière un fondu
  cadrer(c) { gestes.cadre = c; cam.yaw = c.h; cam.pret = false; },
  // les étapes d'un fondu au noir, l'action au milieu
  fondu: action => [
    { action: () => $('fondu').classList.add('noir') },
    { duree: 0.7, maj: (dt, t) => gestes.immobile(dt, t) },
    { action },
    { duree: 0.5, maj: (dt, t) => gestes.immobile(dt, t) },
    { action: () => $('fondu').classList.remove('noir') },
  ],
  // le ticket du pont-bascule (titre null : caché) : ses lignes [libellé, valeur]
  ticket(titre, lignes = []) { ticket5(titre, lignes, null); },
  // la jauge de la citerne (k : de 0 à 1 ; null : cachée)
  jauge(k) { if (k === null) ticket5(null); else ticket5(VX.jauge.titre, [[VX.jauge.volume, VX.jauge.hl(k * VX.vin.hl)]], k); },
  // la citerne au réveil du jour du vrac (ou d'une reprise) : vide, sortie devant le hangar, Marc à côté ; pleine, attelée au
  // tracteur devant le chai, là où on l'a remplie
  sortir(plein) {
    if (att.attelee) att.deteler();
    att.poser(CITERNE.x, CITERNE.z, CITERNE.h); att.vider();
    montrerCiterne(mRem, true); niveauCiterne(mRem, plein ? 1 : 0);
    if (plein) { vTracteur.p.placer(RECUL.x, RECUL.z, RECUL.h); att.atteler(vTracteur.p); att.aligner(); }
    const f = gens3.liste[2], P = att.versMonde(2.0, 0, plein ? 2.2 : -1.6, { x: 0, y: 0, z: 0 });
    if (f) { f.gestes.g = null; f.p.outil = null; f.l = { x: P.x, z: P.z, h: att.h + Math.PI / 2 }; f.p.placer(P.x, P.z, f.l.h); f.etat = ouvert(jeu.minutes, 'domaine') ? 'dehors' : 'dedans'; f.p.m.groupe.visible = f.etat === 'dehors'; f.ferme = f.etat === 'dedans'; f.chemin = plein ? [{ x: -90.5, z: -53.5 }, VERS_MAISON[2]] : [{ x: -80.2, z: -65 }, { x: -86.5, z: -56 }, VERS_MAISON[2]]; f.porte = PORTE_MAISON; }
  },
  // livrée : la citerne vide posée devant le chai
  poserAuChai() {
    if (att.attelee) att.deteler();
    const C = L.remorque.chai; att.poser(C.x, C.z, C.h); att.vider();
    montrerCiterne(mRem, true); niveauCiterne(mRem, 0);
  },
  // la mission finie, la nuit : la remorque rangée vide sous le hangar, sans la citerne
  ranger() { if (att.attelee) att.deteler(); jeu.remorque.ranger(); montrerCiterne(mRem, false); niveauCiterne(mRem, 0); },
};
const ticket5 = (titre, lignes, k) => {
  const T = $('ticket');
  if (!T) return;
  T.hidden = !titre;
  if (!titre) return;
  T.querySelector('.tk-t').textContent = titre;
  T.querySelector('.tk-l').replaceChildren(...lignes.map(([a, b, c]) => { const r = document.createElement('p'); if (c) r.className = c; const x = document.createElement('span'); x.textContent = a; const y = document.createElement('b'); y.textContent = b; r.append(x, y); return r; }));
  const J = T.querySelector('.tk-jauge'); J.hidden = k === null; if (k !== null) J.firstElementChild.style.transform = `scaleX(${Math.max(0, Math.min(1, k)).toFixed(3)})`;
  T.classList.toggle('jauge', k !== null);
};
vrac.w = jeu.vracMonde;
// La mission 6 dans le monde (mission6.js : w) : le camion et son chemin de recul, Marc, Fabien et Nina (gens3, créés dans
// peupler), leur chariot, les fondus et le ticket de la mission 5
const mNina = chariot('#c9862f'); mNina.groupe.name = 'chariot de L\'Embouteillade'; mNina.groupe.visible = false; scene.add(mNina.groupe);
jeu.miseMonde = {
  scene, col, att, E: camion6, RECUL: RECUL6, DEPART: new Recul([[-196, 8.2], [-146, 8.2], [-133, 5.2], [-117, 5.2]]), // (replié, il attend au bord de la route, puis s'en va vers l'ouest)
  ch: mNina, chariotLa: false,
  obstacles: [{ x: 9999, y: 0, z: 9999 }, { x: 9999, y: 0, z: 9999 }], nuit: () => nuitA(jeu.minutes), // (ce que voient les voitures de la départementale)
  lieuVin: { x: -80, z: -50.6 }, // (la balise : à côté de Marc)
  get marc() { return gens3.liste[2]; }, get fabien() { return gens3.liste[4]; }, get nina() { return gens3.liste[5]; },
  chariot(la) { this.chariotLa = la; if (la) placerChariot(mNina, CHARIOT6, col); else { if (mNina.boite) { col.retirer(mNina.boite); mNina.boite = null; } mNina.groupe.visible = false; } },
  marcA: P => jeu.vracMonde.marcA(P), couper: () => jeu.vracMonde.couper(), relacher: () => ctrl.relacher(), fondu: a => jeu.vracMonde.fondu(a), recadrer: () => { cam.pret = false; },
  heure(m) { jeu.minutes = m; horloge(0); },
  ticket(titre, lignes = [], k = null) { ticket5(titre, lignes, k); },
  // le passage du camion, dégagé : un véhicule du domaine laissé là rentre à sa place, un autre est rangé derrière le hangar
  liberer() {
    let n = 0;
    for (const v of VEHICULES) {
      const p = v.p.pos, l = L[v.genre];
      if (p.x < -103 || p.x > -82.5 || p.z < -57 || p.z > 6) continue;
      if (l && l.h !== undefined) v.p.placer(l.x, l.z, l.h); else v.p.placer(-63 + 3.4 * n++, -72, Math.PI);
    }
  },
};
mise.w = jeu.miseMonde; OBSTACLES.push(...jeu.miseMonde.obstacles);
// la palette des commandes du jour dans le chai : les piles prévues par la mission, en carré (mission.js les montre signées)
{
  const pal = new THREE.Group(); pal.position.set(L.palette.x, 0, L.palette.z); scene.add(pal);
  const off = [[-0.3, -0.25], [0.3, -0.25], [-0.3, 0.25], [0.3, 0.25]];
  mission.palette = mission.pilesPrevues().map((p, i) => {
    const g = pileCartons(p.n); g.position.set(off[i][0], L.palette.y + 0.14, off[i][1]); g.visible = false; pal.add(g); // montrée une fois signée
    return { ...p, groupe: g };
  });
}
// Les commandes hors tournée (restaurateurs.js : commandes ; mission.js : extras, paletteH) : leurs piles sur les deux
// palettes posées à l'ouest de celle du jour (monde.js, la halle), quatre piles chacune ; une commande entière ou rien,
// dans l'ordre des signatures (la suivante attend qu'une place se libère) ; chargée, ses piles s'en vont. Vérifié deux fois
// par seconde ; rien tant qu'aucune commande n'est signée.
const PAL_H = [[-1.75, -0.25], [-1.15, -0.25], [-1.75, 0.25], [-1.15, 0.25], [-3.2, -0.25], [-2.6, -0.25], [-3.2, 0.25], [-2.6, 0.25]];
let tPalH = 0;
function paletteHors(dt) {
  if ((tPalH -= dt) > 0) return;
  tPalH = 0.5;
  const E = mission.extras, H = mission.paletteH;
  if (!E.length && !H.length) return;
  const pal = mission.palette[0].groupe.parent;
  for (let i = H.length - 1; i >= 0; i--) {
    const x = H[i], c = mission.client(x.client);
    if (c && c.statut === 'signee' && x.groupe.visible) continue;
    pal.remove(x.groupe); x.groupe.dispose(); H.splice(i, 1);
  }
  const libres = PAL_H.map((_, i) => i).filter(i => !H.some(x => x.slot === i));
  for (const c of E) {
    if (c.statut !== 'signee') { c.surPalette = false; continue; }
    if (c.surPalette && H.some(x => x.client === c.id)) continue;
    c.surPalette = false;
    if (Math.ceil(c.cartons / 3) > libres.length) break;
    for (let k = c.cartons; k > 0; k -= 3) {
      const n = Math.min(3, k), slot = libres.shift(), g = pileCartons(n);
      g.position.set(PAL_H[slot][0], L.palette.y + 0.14, PAL_H[slot][1]); pal.add(g);
      H.push({ client: c.id, n, groupe: g, slot });
    }
    c.surPalette = true;
  }
}
// Les véhicules vidés au réveil (une autre mission commence) : ce qui est chargé des commandes hors tournée y reste
function viderCartons(v) {
  const P = mission.places[v.genre];
  let n = 0;
  if (v.m.cartons) v.m.cartons.forEach((c, i) => { const h = !!(P && P[i] && mission.estHors(P[i])); c.visible = h; if (h) n++; else if (P) P[i] = null; });
  v.p.charge = n;
}
jeu.tel = tel; jeu.mission = mission; jeu.pc = pc; jeu.gestes = gestes;
// assis au portable du bureau du chai : l'appli que la mission en cours attend (son icône mise en évidence, pc.js) :
// Viticode quand le bulletin du labo est là et la fiche pas encore envoyée (mission 3), Gamma 2 pour le DAE des palox
// (avant de partir ; au retour, l'accuser), Vitisoft quand les palox habillés sont rangés au chai et le DAE du retour
// apuré (l'intervention d'habillage) ; Soluphyto quand une parcelle traitée attend sa saisie
// (mission 2) ; sinon Vitisoft ou Le bureau (mission.js : ouvrirPC)
jeu.appliPC = () => {
  const v = mission.ouvrirPC(), H = habillage, R = traitement, Q = portesOuvertes;
  if (travaux.caveau.enAttente) return 'vitisoft'; // (les visiteurs du caveau : leur facture, à la caisse)
  if (mise.actif) return mise.intervAFaire ? 'vitisoft' : v; // (mission 6 : l'intervention « Mise en bouteille »)
  if (vrac.actif && vrac.aFairePC) return 'vitisoft'; // (mission 5 : la facture, le DAE, l'envoi de la facture électronique, la DRM)
  // (mission 4 : Vitisoft ou Brevo, d'après l'ordinateur, pc.js : appliPortes ; la caisse s'ouvre à sa table, pas ici)
  if (Q.actif) { const a = pc.appliPortes ? pc.appliPortes() : Q.appli; if (a && a !== 'caisse') return a; }
  if (H.actif && H.bulletin && !H.envoye) return 'viticode';
  if (H.daeAFaire || H.apurerAFaire) return 'gamma'; // (le DAE des palox dans Gamma 2 : à l'aller, puis au retour)
  if (H.intervAFaire) return 'vitisoft';
  if (R.actif && R.aNoter.length) return 'phyto';
  return v;
};

// étiquettes posées dans le monde
const etqVelo = hud.action('Prendre le vélo'); // (un vélo garé, ou celui d'un cycliste : veloProche)
const etqMonter = hud.action('Monter'), etqServir = hud.action('Servir un verre'), etqDescendre = hud.action('Descendre'), etqPrendre = hud.action('Emprunter la voiture'), etqCar = hud.action('Emprunter le car');
const etqEchantillon = hud.action('Prendre un échantillon'); // mission 3 : le carton ouvert du chai
const etqPompe = hud.action(VX.pompe.action); // mission 5 : la pompe à vin, à côté de la grande porte du chai
const etqMise = hud.action(''); // mission 6 : ce qu'on fait à pied, et « Stop ! », « La retirer ! » (mission6.js : offre, etiquetteJeu)
const etqPresenter = hud.action(''); // les restaurateurs du coin : « Présenter nos vins » (restaurateurs.js)
const etqCible = hud.etiquette('', 'cible');
// le bureau du chai (bureau.js) : ses étiquettes, le chèque posé sur le bureau en bois
await charge.souffle();
const bureau = new Bureau({ jeu, monde, scene, gestes, hud, ctrl, cam, mission, pc, tel, regarder });
// les bureaux de Solumatic, dans la zone d'activités (solumatic.js) : la porte d'entrée, ceux qui y travaillent
for (const o of [monde.soleil, monde.soleil.target, monde.hemi, monde.interieurSolu, monde.porteSolu.parent, joueur.m.groupe, taches.im]) GARDES.add(o);
const solu = new Solumatic({ jeu, monde, scene, gestes, hud, ctrl, cam, tel, son, camera, regarder, isoler, emettre, garder: o => GARDES.add(o) });
// l'église Saint-Vincent (eglise.js) : sa porte, son dedans (l'extérieur retiré de la scène, comme chez Solumatic), ceux qui y
// viennent, l'orgue
await charge.souffle();
const eglise = new Eglise({ jeu, monde, scene, gestes, hud, ctrl, cam, tel, son, camera, renderer, regarder, isoler, garder: o => GARDES.add(o) });
// la cave de tuffeau des Caves-Blanches (caves.js) : sa porte, sa galerie, sa caméra
const caveT = new CaveVisite({ jeu, monde, scene, col, camera, gestes, hud, ctrl, cam, tel, regarder, isoler, garder: o => GARDES.add(o) });
const ETQ_ACTION = [...bureau.etiquettes, ...solu.etiquettes, ...eglise.etiquettes, ...caveT.etiquettes, etqEchantillon, etqPompe, etqMise, etqServir, etqPresenter, etqMonter, etqDescendre, etqPrendre, etqVelo, etqCar]; // celles qui se touchent (toucher)

/* ------------------------------------------------------------------ mission 4, les portes ouvertes (mission4.js)
   Ce qui se voit et les gestes (jeu.portesMonde) : la veille, la remorque vide que Marc a sortie, la palette du comité des
   fêtes devant la mairie et l'agent municipal qui la pose sur la remorque au chariot élévateur (fete.js : levage ; le
   lendemain, il la reprend de même), l'installation dans la cour, meuble par
   meuble, avec Marc (fete.js : aussi la cour rangée avant, et le lendemain) ; le jour J, les cartons de plateaux de
   Clémence, chargés dans le van et portés au pied du buffet, le portable du
   bureau porté jusqu'à la table de la caisse, la caisse (l'ordinateur ouvert à la table, debout à la place du vendeur),
   Marc qui sort du chai et prend la caisse, le temps qui saute à 10 h. Le décor (monde.js : decorPortes) n'est montré, et
   ses boîtes de collision posées, que pendant la mission (voirPortes, d'après l'état de mission4.js). */
const D4 = monde.decorPortes, P4 = L.portesOuvertes;
// les lumières de bal de la piste, la nuit de la soirée (piste.js ; la tache ronde des guirlandes allumées)
const piste = new Piste({ scene, camera, lieux: L, carte: P4.lumieres.mesh.material.map });
// les cartons de plateaux de Clémence, sur le trottoir devant La Table de Clémence (le jour J, tant qu'on ne les a pas
// chargés) ; les colonnes du van où ils sont rangés (gestes.js : charger)
await charge.souffle();
const palClemence = new THREE.Group();
palClemence.position.set(P4.plateaux.x, relief.sol(P4.plateaux.x, P4.plateaux.z), P4.plateaux.z); palClemence.visible = false; scene.add(palClemence);
const PILES4 = [-0.28, 0.28].map(z => { const g = pileCartons(3); g.position.set(0, 0.14, z); palClemence.add(g); return g; });
const colsVan = [];
// le portable du bureau, fermé, dans les bras ; où il est pris (le bureau du chai) et posé (la table de la caisse)
const GEO_PORTABLE = compacter(B(0.33, 0.035, 0.24, '#2b2d33', 0, 0.0175, 0));
const TENIR_PORTABLE = new THREE.Vector3(0, 0.98, 0.3);
const SUR_BUREAU = new THREE.Vector3(L.bureau.portable.x - 0.1, 0.8, L.bureau.portable.z), SUR_CAISSE = new THREE.Vector3(P4.caisse.x + 0.1, 0.8, P4.caisse.z);
// à côté de la table de la caisse : où l'on se tient quand Marc prend la place, où Marc attend pendant le supplément ;
// la grande porte du chai, d'où sort Marc
const COTE_CAISSE = { x: -80.7, z: -55.3 }, MARC_COTE = { x: -79.0, z: -55.3 }, PORTE_CHAI = { x: -78.4, z: -51.0 };
// Ce qui se voit d'après l'état de la mission : le décor (et ses boîtes), le buffet garni, le portable posé (ou sur le
// bureau du chai), les cartons de Clémence, la palette du matériel et le chariot de la mairie (fete.js : mairie)
const AVANT4 = ['avant', 'message', 'ciblage', 'campagne', 'courrier', 'relances', 'semaine']; // (avant la veille : le parvis tel qu'en semaine)
function voirPortes() {
  const Q = portesOuvertes, ici = Q.actif && !Q.range, decor = ici && Q.materiel === 'installe';
  // le parvis du chai (fete.js) : la veille, personne n'y travaille, puis il est rangé ; de même le jour J ; le lendemain,
  // tout revient. Le décor de la fête : posé meuble par meuble à l'installation (on n'y touche pas pendant), puis tout.
  fete.voir(!ici || AVANT4.includes(Q.etape) ? 'normal' : Q.rangee ? 'range' : 'absents', Q.materiel === 'installation' ? null : decor ? 'tout' : 'rien');
  D4.plateaux.visible = decor && Q.plateaux === 'buffet';
  D4.portable.visible = decor && Q.portable === 'pose';
  monde.portableBureau.visible = !(ici && (Q.portable === 'pose' || Q.portable === 'porte'));
  const pal = ici && (Q.etape === 'traiteur' || Q.etape === 'portable') && Q.plateaux === 'aucun';
  if (pal && !palClemence.visible) for (const g of PILES4) g.visible = true;
  palClemence.visible = pal;
  fete.mairie(ici && Q.etape === 'materiel' && Q.materiel === 'aucun' ? 'veille' : Q.actif && Q.etape === 'lendemain' && Q.materiel === 'demonte' ? 'lendemain' : 'rien');
}
// Marc range le tracteur et la remorque après l'installation (fete.js) : quand on ne les regarde pas, ou au réveil
function rangerTracteur(force = false) {
  if (!fete.tracteurARanger || (jeu.auVolant && veh === vTracteur)) return;
  if (!force && (fete.vu(vTracteur.p.pos.x, vTracteur.p.pos.z) || fete.vu(att.pos.x, att.pos.z))) return;
  fete.tracteurARanger = false;
  if (att.attelee) att.deteler();
  const R = L.remorque.range; att.poser(R.x, R.z, R.h); att.vider();
  vTracteur.p.placer(L.tracteur.x, L.tracteur.z, L.tracteur.h);
}
// Marc à la caisse (après la relève, ou une partie reprise)
function marcCaisse() {
  const f = gens3.liste[2], V0 = P4.caisse.vendeur;
  f.gestes.g = null; f.p.outil = null; f.p.placer(V0.x, V0.z, V0.h); f.p.m.groupe.visible = true;
  f.etat = 'dehors'; f.l = { x: V0.x, z: V0.z, h: V0.h }; f.ferme = false; f.chemin = DU_CHAI;
}
// le matin du jour J (ou d'une reprise) : les véhicules à leur place, Marc à la maison (ou à la caisse, s'il l'a prise)
function preparerJourJ() {
  for (const v of VEHICULES) { const l = L[v.genre]; if (l && l.h !== undefined) v.p.placer(l.x, l.z, l.h); }
  const f = gens3.liste[2];
  if (portesOuvertes.releve) marcCaisse(); else { f.etat = 'dedans'; f.p.m.groupe.visible = false; }
}
jeu.portesMonde = {
  get marc() { return gens3.liste[2]; },
  get agent() { return gens4.liste[0]; },
  get clemence() { return restos.get(P4.traiteur); },
  get fete() { return fete; }, // (fete.js : la cour rangée, l'installation, le lendemain)
  voir: voirPortes,
  // la veille, au réveil : les véhicules à leur place ; la remorque vide au bord de l'allée ; Marc sur le parvis pour
  // ranger la cour avec nous (fete.js), ou, la cour déjà rangée, à côté de la remorque ; le matériel sur la place, l'agent
  // municipal à côté
  veille() {
    for (const v of VEHICULES) { const l = L[v.genre]; if (l && l.h !== undefined) v.p.placer(l.x, l.z, l.h); }
    att.poser(L.remorque.x, L.remorque.z, L.remorque.h); att.vider();
    fete.raz();
    if (portesOuvertes.rangee) this.marcRemorque(); else fete.rangerDebut(() => portesOuvertes.rangeeFaite());
    this.agentDehors();
    voirPortes();
  },
  // Marc à côté de la remorque, au bord de l'allée (comme pour l'habillage)
  marcRemorque() {
    const f = gens3.liste[2], P = att.versMonde(2.0, 0, 2.2, { x: 0, y: 0, z: 0 });
    f.gestes.g = null; f.p.outil = null; f.l = { x: P.x, z: P.z, h: att.h + Math.PI / 2 }; f.p.placer(P.x, P.z, f.l.h);
    f.etat = 'dehors'; f.p.m.groupe.visible = true; f.ferme = false; f.chemin = VERS_MAISON;
  },
  // l'agent municipal dehors, à côté du matériel, sur la place
  agentDehors() {
    const a = gens4.liste[0], A = P4.agent;
    if (a) { a.gestes.g = null; a.l = { x: A.x, z: A.z, h: A.h }; a.p.placer(A.x, A.z, A.h); a.etat = 'dehors'; a.p.m.groupe.visible = true; a.ferme = false; a.t = 0; }
  },
  // la cour rangée : Marc va à la remorque, par le portail (il y attend qu'on vienne en tracteur)
  marcVersRemorque() {
    const f = gens3.liste[2], G = f.gestes, P = att.versMonde(2.0, 0, 2.2, { x: 0, y: 0, z: 0 }), h = att.h + Math.PI / 2;
    f.etat = 'range'; G.g = null; f.p.porte = null;
    G.lancer([...G.allerA(() => VERS_MAISON[1], () => Math.PI).slice(0, 1), ...G.allerA(() => VERS_MAISON[0], () => Math.PI).slice(0, 1), ...G.allerA(() => P, () => h)],
      () => { f.etat = 'dehors'; f.l = { x: P.x, z: P.z, h }; f.chemin = VERS_MAISON; });
  },
  // Marc attelle (on reste au volant) ; puis il rentre chez lui, ou la veille, il va ranger le reste de la cour au chai
  atteler(fin) {
    const veille = portesOuvertes.etape === 'materiel';
    jeu.remorque.atteler(gens3.liste[2], fin, null, veille ? f => {
      const G = f.gestes; f.etat = 'range'; fete.porteOuverte = true;
      G.lancer([...G.allerA(() => VERS_MAISON[1], () => Math.PI).slice(0, 1), ...G.allerA(() => ({ x: -86.5, z: -50.6 }), () => Math.PI / 2).slice(0, 1), ...G.allerA(() => PORTE_CHAI, () => Math.PI / 2).slice(0, 1), ...G.allerA(() => ({ x: -73.6, z: -51.6 }), () => Math.PI / 2).slice(0, 1)],
        () => { f.etat = 'dedans'; f.p.m.groupe.visible = false; fete.porteOuverte = false; });
    } : null);
  },
  // À la mairie : on reste au volant ; l'agent municipal pose la palette du matériel sur la remorque, au chariot élévateur
  // de la mairie, d'un seul voyage (fete.js : levage), puis fait signe ; la caméra cadre la palette et sa place sur la
  // remorque. fin() : tout est chargé. Le lendemain (rendre), il la reprend et la pose au sol devant la mairie (elle y reste,
  // et le chariot, jusqu'à ce qu'on s'éloigne). levagePossible(sens) : la remorque est-elle arrêtée où le chariot passe ?
  // (null, ou ce qui ne va pas : remorque.js, poseLevage)
  chargerMateriel(fin) { this.levage(1, fin); },
  rendre(fin) { this.levage(-1, fin); },
  levagePossible(sens) { const r = fete.possible(sens); return r.ok ? null : r.raison; },
  levage(sens, fin) {
    const v = veh, a = gens4.liste[0];
    couperMoteur(); ctrl.relacher();
    let fait = false;
    const G = fete.levage(a, sens, () => { fait = true; });
    gestes.lancer([{ maj: (dt, t) => { gestes.immobile(dt, t); return fait; } }], fin);
    gestes.cadre = G.cadre;
  },
  // Dans la cour : on descend du tracteur ; Marc sort du chai ; debut() : à nous, on installe avec lui (fete.js) ; fin() :
  // tout est posé (il range ensuite le tracteur et la remorque, et rentre chez lui)
  installer(debut, fin) {
    const v = veh;
    couperMoteur(); ctrl.relacher();
    gestes.lancer([...gestes.etapesDescendre(v, aPied)], () => {
      fete.installerDebut(() => {
        fin();
        const f = gens3.liste[2], G = f.gestes;
        f.etat = 'range';
        G.lancer([{ duree: 2.5, maj: (dt, t) => G.immobile(dt, t) }, ...G.allerA(() => DU_CHAI[0], () => Math.PI), ...G.entrer(PORTE_MAISON)], () => { f.etat = 'dedans'; f.chemin = DU_CHAI; });
      });
      debut();
    });
  },
  // le lendemain, au réveil : tout revient sur le parvis (fete.js) ; le matériel démonté par Marc, chargé sur la remorque au
  // bord de l'allée, Marc à côté ; l'agent municipal l'attend, sur la place (rendu : la remorque vide, rangée)
  lendemain() {
    for (const v of VEHICULES) { const l = L[v.genre]; if (l && l.h !== undefined) v.p.placer(l.x, l.z, l.h); }
    fete.raz(); fete.tracteurARanger = false;
    parvis.lendemain('portesApres');
    if (portesOuvertes.materiel === 'rendu') jeu.remorque.ranger();
    else {
      att.poser(L.remorque.x, L.remorque.z, L.remorque.h); att.vider(); placerCharge(mRem, CHARGE_MARC.x, CHARGE_MARC.z, CHARGE_MARC.cote); montrerCharge(mRem.materiel, true);
      this.marcRemorque(); this.agentDehors();
    }
    voirPortes();
  },
  // les colonnes vides du van (les plateaux en prennent deux ; les cartons d'un prospect du coin peuvent y être déjà)
  colonnesVan() { const v = VEHICULES.find(x => x.genre === 'van'); let n = 0; for (let c = 0; c < 6; c++) if (!v.m.cartons[3 * c].visible) n++; return n; },
  // Chez Clémence : on descend du van, on porte ses deux piles de cartons dans le van, on remonte (gestes.js : charger,
  // dans les colonnes encore vides : celles d'un prospect du coin restent où elles sont)
  chargerPlateaux(fin) {
    const v = veh;
    couperMoteur(); ctrl.relacher();
    colsVan.length = 0;
    for (const g of PILES4) g.visible = true;
    gestes.charger(v, PILES4.map(g => ({ groupe: g, client: P4.traiteur, n: 3 })), { sorti: aPied, place: (c, p) => colsVan.push({ c, n: p.n }), installe: () => auVolant(v) }, [],
      [{ action: () => { v.p.charge += colsVan.reduce((n, x) => n + x.n, 0); palClemence.visible = false; fin(); } }]);
  },
  // Au buffet : on descend, on porte les cartons au pied du buffet (gestes.js : decharger) ; déballés, les plateaux sont
  // sur le buffet ; on referme la porte coulissante du van. Seulement les plateaux : les cartons d'un prospect restent.
  dechargerBuffet(fin) {
    const v = veh, posees = [], Pl = mission.places.van || [];
    const cols = colsVan.length ? colsVan.slice() : [0, 3, 1, 4, 2, 5].filter(c => !Pl[3 * c]).slice(0, 2).map(c => ({ c, n: 3 }));
    jeu.decharger(P4.depot, cols, p => posees.push(p), () => {
      for (const p of posees) scene.remove(p);
      v.p.charge = Math.max(0, v.p.charge - cols.reduce((n, x) => n + x.n, 0)); colsVan.length = 0;
      portesOuvertes.plateaux = 'buffet'; voirPortes();
      gestes.lancer(v.m.coulissante ? [...gestes.auVehicule(v, Object.keys(v.m.chargeur)[0]), ...gestes.fermerCote(v)] : [], fin);
    });
  },
  // Au bureau du chai : devant le bureau en bois, on prend le portable (il disparaît du bureau) ; on le garde dans les bras
  prendrePortable(fin) {
    const B0 = L.bureau, o = gestes.objet('portable', GEO_PORTABLE, 0.16);
    ctrl.relacher();
    gestes.lancer([...gestes.allerA(() => B0.devant, () => B0.chaise.h), gestes.prendreObjet(o, w => w.copy(SUR_BUREAU), TENIR_PORTABLE, () => { monde.portableBureau.visible = false; })],
      () => { portesOuvertes.portable = 'porte'; voirPortes(); fin(); });
  },
  // À la table de la caisse : à la place du vendeur, on le pose et on l'ouvre
  poserPortable(fin) {
    const V0 = P4.caisse.vendeur, o = gestes.objet('portable', GEO_PORTABLE, 0.16);
    ctrl.relacher();
    gestes.lancer([...gestes.allerA(() => V0, () => V0.h), gestes.poserObjet(o, w => w.copy(SUR_CAISSE), () => { portesOuvertes.portable = 'pose'; voirPortes(); })], fin);
  },
  // « Tenir la caisse » : à la place du vendeur, l'ordinateur s'ouvre sur la caisse de Vitisoft, plein écran (pc.js :
  // ouvrir('caisse')) ; le supplément (stats) : Marc laisse la place le temps qu'on s'y mette, l'ordinateur s'ouvre de même
  // (pc.js : à l'étape stats, Vitisoft sur les Statistiques)
  tenirCaisse(stats, fin) {
    const V0 = P4.caisse.vendeur, f = gens3.liste[2];
    ctrl.relacher();
    if (stats && f.p.m.groupe.visible && f.etat !== 'dedans' && Math.hypot(f.p.pos.x - V0.x, f.p.pos.z - V0.z) < 1.5) {
      const G = f.gestes;
      f.etat = 'range'; G.g = null;
      G.lancer([...G.allerA(() => MARC_COTE, () => -2.4)], () => { f.etat = 'dehors'; f.l = { x: MARC_COTE.x, z: MARC_COTE.z, h: -2.4 }; });
      hud.dire(PM.dialogues.stats);
    }
    gestes.lancer([...gestes.allerA(() => V0, () => V0.h)], () => { const neuf = !portesOuvertes.caisseLancee; fin(); pc.ouvrir('caisse', neuf); }); // (neuf : la première fois, par Vitisoft et son menu)
  },
  // la relève : on s'écarte de la table ; Marc sort du chai et prend la place du vendeur (fin : il y est)
  marcVient(fin) {
    const f = gens3.liste[2], G = f.gestes, V0 = P4.caisse.vendeur;
    ctrl.relacher();
    gestes.lancer([...gestes.allerA(() => COTE_CAISSE, () => 0.5)]);
    f.gestes.g = null; f.p.outil = null; f.p.placer(PORTE_CHAI.x, PORTE_CHAI.z, Math.PI); f.p.m.groupe.visible = true; f.etat = 'range'; f.ferme = false;
    G.lancer([...G.allerA(() => V0, () => V0.h)], () => { f.etat = 'dehors'; f.l = { x: V0.x, z: V0.z, h: V0.h }; f.chemin = DU_CHAI; fin(); });
  },
  // le supplément fini (on se lève) : on s'écarte, Marc reprend sa place
  marcReprend() {
    const f = gens3.liste[2], G = f.gestes, V0 = P4.caisse.vendeur;
    if (!f.p.m.groupe.visible || f.etat === 'dedans') return;
    gestes.lancer([...gestes.allerA(() => COTE_CAISSE, () => 0.5)]);
    f.etat = 'range'; G.g = null;
    G.lancer([{ duree: 0.7, maj: (dt, t) => G.immobile(dt, t) }, ...G.allerA(() => V0, () => V0.h)], () => { f.etat = 'dehors'; f.l = { x: V0.x, z: V0.z, h: V0.h }; });
    hud.dire(PM.dialogues.marcReprend);
  },
  // le temps saute jusqu'à min (minutes du jeu), derrière un court fondu au noir (en avance, les portes ouvrent à 10 h)
  sauterA(min, fin) {
    ctrl.relacher();
    gestes.lancer([
      { action: () => $('fondu').classList.add('noir') },
      { duree: 0.8, maj: (dt, t) => gestes.immobile(dt, t) },
      { action: () => { if (jeu.minutes < min) { jeu.minutes = min; horloge(0); } } },
      { duree: 0.4, maj: (dt, t) => gestes.immobile(dt, t) },
      { action: () => $('fondu').classList.remove('noir') },
    ], fin);
  },
};
// les étiquettes de la mission 4 : prendre le portable (au bureau du chai), le poser, tenir la caisse (à la table)
const etqPortable = hud.action(PM.etiquettes.prendre), etqPoser = hud.action(PM.etiquettes.poser), etqCaisse = hud.action(PM.etiquettes.caisse);
ETQ_ACTION.push(etqPortable, etqPoser, etqCaisse);
// la soirée des portes ouvertes (portes.js) : sur la piste, « Danser » ; on danse en rythme avec la musique (anim.js :
// poseDanse, le battement de visiteurs), le pas change toutes les deux mesures ; on s'arrête en marchant (ou de la même
// touche)
const etqDanser = hud.action(PM.etiquettes.danser); ETQ_ACTION.push(etqDanser);
const DANSE_J = { s: 0, b: 0, a: 0, d: 0.8, sc: 0, sp: 0, k: 1 };
let mesJ = -1, danseDite = false;
// (sur la piste, même tout près de la porte de la maison : pendant la soirée, danser passe avant ; la porte ne sert qu'après
// 21 h, la soirée finie : mission4.js, refusDormir)
const dansable = () => !jeu.dedans && !jeu.auVolant && !joueur.danse && !joueur.service && !gestes.actif && visiteurs.dansable(joueur.pos.x, joueur.pos.z);
function danser() {
  ctrl.relacher();
  joueur.danse = DANSE_J; DANSE_J.a = 0; DANSE_J.s = 0; mesJ = -1;
  portesOuvertes.aDanse = true; succes.gagner('danse');
  if (!danseDite) { danseDite = true; hud.dire(PM.dialogues.danse); }
}
const presPortable = () => jeu.dedans === 'bureau' && portesOuvertes.portablePrenable && !bureau.porteDedans && Math.hypot(joueur.pos.x - L.bureau.devant.x, joueur.pos.z - L.bureau.devant.z) < 1.4;
const presCaisse = () => !jeu.dedans && !jeu.auVolant && Math.hypot(joueur.pos.x - P4.caisse.vendeur.x, joueur.pos.z - P4.caisse.vendeur.z) < 2.3;
const posable = () => portesOuvertes.portablePosable && presCaisse();
const tenable = () => portesOuvertes.caisseTenable && portesOuvertes.portable === 'pose' && presCaisse();
// l'étiquette de la cour (fete.js : « Ranger le nettoyeur », « Poser la brouette », « Prendre une table »...)
const etqFete = hud.action(''); ETQ_ACTION.push(etqFete);
// le portable parti sur le parvis (le jour J) : plus de « S'asseoir au portable » au bureau du chai
{ const d = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(bureau), 'chaise'); Object.defineProperty(bureau, 'chaise', { get() { return !portesOuvertes.portableAilleurs && d.get.call(this); } }); }
// se lever de la caisse (pc.js : lever ; échap) : la mission le sait (mission4.js : quitterCaisse) ; sinon, le bureau du chai
{ const leverBureau = jeu.leverPortable; jeu.leverPortable = () => { if (portesOuvertes.aLaCaisse) portesOuvertes.quitterCaisse(); else if (maison.auPoste) maison.lever(); else leverBureau(); }; } // (ou l'ordinateur de la maison)
// Le chien du domaine (chien.js) : il vit dans la cour, s'écarte de tout véhicule qui roule vers lui, se laisse caresser,
// dort à la maison. mobiles : ce qui peut rouler (les véhicules du joueur, la remorque, le transpalette de Marc) ; gens :
// ce qu'il ne traverse pas (le joueur à pied, les ouvriers du parvis, Marc)
const EMPRISE_TP = [[-0.55, 0.55, -0.8, 2.25]];
await charge.souffle();
const chien = new Chien({
  scene, camera, hud, son, col, parvis, modele: () => joueur.m.maillage,
  mobiles(f) {
    for (let i = 0; i < VEHICULES.length && i < 14; i++) { const v = VEHICULES[i]; f(i, v.p.pos.x, v.p.pos.z, v.p.h, v.m.dims.emprise); }
    f(14, att.pos.x, att.pos.z, att.h, mRem.dims.emprise);
    f(15, mTP.groupe.position.x, mTP.groupe.position.z, mTP.groupe.rotation.y, EMPRISE_TP);
  },
  gens(f) {
    if (!jeu.auVolant && avecChat() && joueur.m.groupe.visible && !joueur.caresse) f(joueur.pos.x, joueur.pos.z, 0.32);
    for (let i = 0; i < parvis.ouvriers.length; i++) { const o = parvis.ouvriers[i]; if (o.present) f(o.p.pos.x, o.p.pos.z, 0.32); }
    const marc = gens3.liste[2]; if (marc && marc.p.m.groupe.visible) f(marc.p.pos.x, marc.p.pos.z, 0.34);
  },
});
parvis.chien = chien;
// Le chat du domaine (chat.js) : il partage avec le chien ce qui roule et ceux qu'il ne traverse pas ; capots : le tracteur
// et le van (le capot tiède où il va dormir) ; dire : une réplique du joueur ; lacher : il saute des bras
const VEH_CAPOT = [vTracteur, vVanD];
let monteDans = null; // (le véhicule où l'on monte : le chat saute du capot)
const reglageChat = (qui) => ({ // (les mêmes branchements pour les deux chats)
  scene, camera, hud, son, col, parvis, chien, modele: () => joueur.m.maillage,
  mobiles: (f) => chien.c.mobiles(f), gens: (f) => chien.c.gens(f),
  capots(f) {
    for (const v of VEH_CAPOT) { const i = VEHICULES.indexOf(v); f(i, v.m.groupe, v.genre, jeu.auVolant && veh === v || gestes.actif && monteDans === v); }
  },
  dire: (t) => hud.bulle(qui().etqJ, t, 2.6),
  lacher: () => { const o = qui().porteur; if (joueur.porte === o) joueur.porte = null; o.visible = false; },
});
const chat = new Chat(reglageChat(() => chat));
// Esca, la chatte noire (Teddy, 26/12/2026) : la même classe, sa robe, ses coins, son caractère (chat.js : Chatte)
const chatte = new Chatte(reglageChat(() => chatte)); chatte.autre = chat; chat.autre = chatte;
const chats = [chat, chatte];
const chatPorte = () => (chat.porte ? chat : chatte.porte ? chatte : null); // (celui qu'on tient : un seul à la fois)
// celui qu'on peut prendre, le plus près s'ils sont deux
function chatPrenable(p) {
  const a = chat.action(p), b = chatte.action(p);
  return a && b ? (Math.hypot(p.x - chat.x, p.z - chat.z) <= Math.hypot(p.x - chatte.x, p.z - chatte.z) ? chat : chatte) : a ? chat : b ? chatte : null;
}
parvis.chats = chats;
// la maison du domaine, visitable (maison.js) : sa porte, ses pièces, son lit (on y dort), la caméra dedans, ce qui y vit
// (la phrase du premier passage : dite une fois pour toutes, gardée dans le navigateur)
const CLE_MAISON = 'tournee-generale-maison'; let maisonDite = stocke.lire(CLE_MAISON) === '1';
await charge.souffle();
const maison = new Maison({ jeu, scene, gestes, hud, ctrl, cam, son, camera, tel, chats, monde: MONDE_MAISON,
  regarder: oui => { vueMaison = oui; regarder(false); }, refus: () => portesOuvertes.refusDormir, dormir: fin => dormir(fin), pc,
  refusCanape: () => refusCanape(), sePoser: fin => sePoser(fin), semaine: () => portesOuvertes.actif && portesOuvertes.etape === 'semaine',
  premiere: () => { if (maisonDite) return; maisonDite = true; if (!SAUVE.essai) stocke.ecrire(CLE_MAISON, '1'); hud.dire(REPOS.premiere); },
  lampesDehors: () => solu.lum, bas: () => paliers.q.bas, // (UNI.uLampes rendu à Solumatic quand l'intérieur n'est plus dessiné ; les petits objets cachés aux paliers bas)
  // (l'ordinateur de la maison : le chèque se dépose d'abord au bureau du chai ; le jour J, l'ordinateur est sur le parvis)
  refusPoste: () => (mission.chequeADeposer ? [{ txt: 'D\'abord le chèque : je le dépose au bureau du chai.' }] : portesOuvertes.portableAilleurs ? [{ txt: 'Pas maintenant : on m\'attend pour les portes ouvertes.' }] : null) });
ETQ_ACTION.push(...maison.etiquettes);
const avecChat = () => !jeu.dedans || jeu.dedans === 'maison'; // (le chat : dehors, ou dans la maison, où il entre aussi)
// la veille et le lendemain des portes ouvertes, côté monde (fete.js) : la cour rangée, l'installation, le matériel rendu
const fete = new Fete({ jeu, scene, col, monde, hud, gestes, parvis, chien, camera, son, att, mRem, marc: () => gens3.liste[2], agent: () => gens4.liste[0], rendreEngin: id => rendreEngin(id),
  accel: () => (gestes.cadre && (ctrl.id !== null || ctrl.kx || ctrl.ky) ? 3 : 1) });
// Les engins qu'on prend et qu'on rend (engins-pretes.js) ; ceux qui s'en servent : Julien (il décharge, ou il est dessus),
// l'agent municipal, Marc
const pretes = new EnginsPretes({ col, sol: relief.sol, tonnellerie: L.enginTonnellerie, julien: mChariot, gerbeur: mTP,
  // (celui de la cour de la tonnellerie : ses triangles, sa boîte, sa tache de contact, effacés puis remis)
  effacer(e, pris) {
    cooperative.voirMachine(e, !pris);
    const at = monde.parvis4.ao && monde.parvis4.ao.geometry.attributes.color, P = e.P;
    if (!at || !P.contact) return;
    const [a0, a1] = P.contact, s = at.itemSize; P.alpha = P.alpha || Array.from({ length: a1 - a0 }, (_, i) => at.array[(a0 + i) * s + 3]);
    for (let i = a0; i < a1; i++) at.array[i * s + 3] = pris ? 0 : P.alpha[i - a0];
    at.addUpdateRange(a0 * s, (a1 - a0) * s); at.needsUpdate = true;
  }, pont: { x: 113, z: -340.4, y: relief.sol(113, -340.4) },
  mairie: () => fete.cm && (fete.cm.sorti || fete.cm.ch.pris) ? fete.cm.ch : null, creerMairie: () => fete.chariot.ch,
  occupe: { eJ: () => (!!dech && !dech.fini) || !!gens3.liste[1]?.p.assis || (gens3.liste[1]?.etat === 'range' && !!gens3.liste[1].gestes.g),
    eM: () => !!fete.lev || !!fete.agentVite, eT: () => (!!dechChai && !dechChai.fini) || gens3.liste[2]?.etat === 'pilote' } });
pretes.etq = hud.etiquette('', 'bulle');
const etqCaresser = hud.action('Caresser le chien'); ETQ_ACTION.push(etqCaresser);
const etqChat = hud.action(CHAT.etiquettes.prendre); ETQ_ACTION.push(etqChat);
const etqChariot = hud.action('Pousser le chariot'); ETQ_ACTION.push(etqChariot); // (les chariots du Grand Panier : chariots.js)
for (const v of voitures) v.cri = hud.etiquette('Tût tût !', 'bulle');
// le village du château qui vit (village.js) : ses terrasses, ses touristes, ses deux voitures qui montent et
// redescendent (comme celles de la départementale : un conducteur, des phares, on les emprunte) ; AUTOS : toutes les
// voitures qui roulent, pour les chocs du véhicule qu'on conduit et la conduite assistée
const rVillage = hasard(61);
await charge.souffle();
const village = new Village({
  scene, camera, hud, lieux: L, unPassant, emettre,
  voiture: c => { const m = voiture(c, undefined, true); scene.add(m); voituresM.push(m); return m; },
  conducteur: vo => asseoirConducteur(vo, rVillage),
  passantVit: (p, dt, danger, ecraseur) => passantVit(p, dt, danger, ecraseur),
});
village.garees = GAREES.filter(g => g.m.position.y > 20 && Math.hypot(g.x - relief.CHATEAU.x, g.z - relief.CHATEAU.z) < 150).map(g => g.m); // (les voitures garées du château : cachées de loin, comme ses gens)
// le quartier des Varennes (quartier.js) : ses habitants, ses clients, ceux qui attendent le car ; le car de la ligne 12 (les
// voitures le voient : OBSTACLES ; le véhicule qu'on conduit et la conduite assistée aussi : AUTOS)
const rQuartier = hasard(67);
// les chariots du Grand Panier (chariots.js ; Teddy, 09/12/2026 : « on doit pouvoir les pousser en voiture ou a pied ») :
// ceux des abris, ceux laissés sur le parking, ceux des clients (le quartier les leur donne), l'employé qui les range
await charge.souffle();
const chariots = new Chariots({ scene, camera, hud, col, son, unPassant, passantVit: (p, dt, danger, ecraseur) => passantVit(p, dt, danger, ecraseur), lieux: L.quartier });
const CHARIOTS_C = { t: 0, minutes: 0, joueur: null, aPied: true, vehicules: [], autos: [], conduit: null, danger: null, ecraseur: false, geste: false, dedans: false };
const quartier = new Quartier({ scene, camera, hud, lieux: L, unPassant, passantVit: (p, dt, danger, ecraseur) => passantVit(p, dt, danger, ecraseur), conducteur: (vo, tenue) => asseoirConducteur(vo, rQuartier, tenue), autres: () => village.voitures, voitures, son: nom => son.jouer(nom), chariots });
for (const car of quartier.cars) { OBSTACLES.push(car); finir(car.mesh); }
// (ce qui roule sur la départementale, pour qui doit le laisser passer : les voitures, et le car quand il y est ; l'école,
// les visiteurs des portes ouvertes)
const VOIT_DEP = [...voitures];
// le tunnel de la Garenne (tunnel.js) : l'intérieur dessiné de près, les phares et l'écho du moteur sous la voûte
const tunnel = new Tunnel(monde.tunnel);
// les Caves du domaine (souterrain.js) : le portail, les salles, la caméra ; on y entre à pied et en véhicule
await charge.souffle();
const GENANTS = [], GENANTS_C = () => { GENANTS.length = 0; for (const v of VEHICULES) if (v.m.groupe.parent && !(jeu.auVolant && v.p === tr)) GENANTS.push(v.m.groupe.position); return GENANTS; }; // (les véhicules posés là : les tracteurs des Caves s'arrêtent)
const souterrain = jeu.souterrain = new Souterrain({ leger: tactile, ombres: () => !!paliers.q.ombres && renderer.shadowMap.enabled, matBal: piste.mesh.material, jeu, monde, scene, col, camera, cam, hud, gestes, ctrl, son, regarder, isoler, emettre, remorque: att, bas: paliers.q.bas, libre: () => !tel.ouvert && !pc.ouvert && etat === 'jeu' && !jeu.finVue && !joueur.service, finir, garder: o => GARDES.add(o),
  vehicules: () => [marque, mRem.groupe, mChariot.groupe, ...VEHICULES.map(v => v.m.groupe).filter(g => g.parent === scene && souterrain.dedans(g.position.x, g.position.z, g.position.y))], moteurChariot, genants: () => GENANTS_C(),
  cible: () => (NAV ? NAV.lieu : jeu.guide ? jeu.guide.lieu : enCours().cible) }); // (où l'on va : la télécommande du portail)
const rive = jeu.rive = new Rive({ son, jeu, souterrain, brume: L.loire.sud?.brume });
ETQ_ACTION.push(...souterrain.etiquettes);
// le manège de la place (manege.js) : il tourne, s'illumine, on y monte (facultatif ; un tour est un geste : ni sauvegarde ni téléphone)
await charge.souffle();
const manege = new Manege({ jeu, monde, scene, camera, cam, hud, gestes, ctrl, son, bas: paliers.q.bas, vehicule: () => tr, libre: () => !tel.ouvert && !pc.ouvert && etat === 'jeu' && !jeu.finVue });
ETQ_ACTION.push(...manege.etiquettes);
// les restaurateurs du coin (restaurateurs.js) : huit tenanciers devant leur restaurant, à découvrir à pied ; le bureau les
// relance, ils commandent (ou pas) ; des missions cachées, hors des trois missions
const restos = new Restaurateurs({ jeu, scene, hud, camera, col });
if (SAUVE.essai === 'tout') restos.toutFait(); // (le jeu fini, les treize prospects aussi : sauvegarde.js, ESSAI)
jeu.restos = restos;
// (Sabine et son chariot restent quand l'extérieur quitte la scène : missions 3 et 6)
GARDES.add(mCaves.groupe);
// les poteaux et les panneaux qu'on renverse en véhicule, les services techniques qui les remettent (mobilier.js ; Teddy,
// 01/12/2026) ; ses agents, les voitures de la départementale les voient (OBSTACLES)
await charge.souffle();
const mobilier = new Mobilier({ scene, camera, col, hud, son, emettre, reseau, passantVit: (p, dt, danger, ecraseur) => passantVit(p, dt, danger, ecraseur),
  secouer: k => { cam.secousse = Math.max(cam.secousse, k); try { navigator.vibrate?.(Math.round(15 + 30 * k)); } catch (_) { /* rien */ } } });
OBSTACLES.push(...mobilier.obstacles);
// sa camionnette, garée pendant le travail : on la prend aussi, comme toute voiture (l'équipe finit alors à pied)
sourceGarees({ liste: () => mobilier.camionnettes, prise: c => mobilier.prendre(c) });
const MOBILIER_C = { t: 0, minutes: 0, ego: null, danger: null, ecraseur: false, vehicules: VEHICULES };
const AUTOS = [];
// les cyclistes (velos.js) : sur la départementale, dans le bourg, vers le château, sur le chemin des Grands Champs ; les
// voitures les voient (OBSTACLES : elles ralentissent, les doublent), le véhicule qu'on conduit et la conduite assistée
// aussi (AUTOS, à chaque image)
await charge.souffle();
const velos = new Velos({ scene, camera, hud, col, son });
for (const c of velos.cyclistes) OBSTACLES.push(c);
const PIETONS = []; // (ceux que les cyclistes évitent : les passants du bourg, les touristes du château)
// les habitants du Vieux Bourg, des Caves-Blanches et du Clos des Varennes (habitants.js) : créés en approchant, leur
// propre tirage au sort ; ils s'écartent des véhicules comme les passants du bourg
await charge.souffle();
const habitants = new Habitants({ scene, camera, hud, lieux: L, unPassant, passantVit: (p, dt, danger, ecraseur) => passantVit(p, dt, danger, ecraseur), garees: () => GAREES, son });
// ce qui vit autour des services (services-vie.js : vitrines, croix de la pharmacie, projecteurs et ballon du stade, feu du château d'eau)
const servicesVie = new Services({ scene, camera, lieux: L.services, habitants, son });
const vieIlot = new VieIlot({ scene, camera, lieux: L.ilot }); // (l'îlot des Vendangeurs : les baies de la médiathèque, les guirlandes de la place ; ilot.js)
const vieLoire = new VieLoire({ lieux: L.loire, emettre: (...a) => particules.emettre(...a), son, secousse: k => { cam.secousse = Math.max(cam.secousse, k); } }); // (la Loire : loire.js)
const vieClos = new VieClos({ scene, camera, lieux: L.closBourg, habitants }); // (le Clos du Bourg : vitrines, jeux du square, guirlandes ; clos.js)
const VELOS_C = { t: 0, minutes: 0, ego: null, joueur: null, conduit: null, vehicules: VEHICULES, remorque: att, voitures, autres: village.voitures, cars: quartier.cars, passants: PIETONS, pousser: (p, r) => horsDesVehicules(p, r), wtf: false };
// l'école des Tilleuls (ecole.js) : ses enfants, ses adultes, les parents ; créés quand on approche. Dans la rue, chacun
// est un obstacle pour les voitures de la départementale (OBSTACLES) et pour le véhicule qu'on conduit et sa conduite
// assistée (AUTOS : une voiture immobile, sans emprise) : on ne leur roule jamais dessus, même en mode WTF
await charge.souffle();
const ecole = new Ecole({ scene, camera, lieux: L });
// les visiteurs des portes ouvertes (mission 4, le jour J ; portes.js)
// (les invités qui viennent goûter : Gilles, l'agent municipal ; Hugues Ravenel, le propriétaire du château ; Clémence, le
// traiteur ; leur apparence d'ailleurs dans le jeu, lue quand la cour se prépare)
const visiteurs = new Visiteurs({ jeu, scene, camera, col, hud, son, lieux: L, invites: () => ({ gilles: CLIENTS_3D.mairie, hugues: PROPRIO, clemence: restos.get(P4.traiteur)?.F.perso }) });
jeu.visiteurs = visiteurs;
// leurs voitures garées sur le parking du domaine (le jour J) : on les prend aussi ; leurs propriétaires repartent à pied
const SRC_VISITEURS = sourceGarees({ liste: () => visiteurs.garees(), prise: pl => visiteurs.prendreVoiture(pl) });
const VISITEURS_C = { t: 0, minutes: 0, ego: null, joueur: null, aPied: true, danger: null, pousser: (p, r) => horsDesVehicules(p, r), voitures: VOIT_DEP }; // (voitures : celles de la départementale, qu'une voiture de visiteur laisse passer avant de s'y engager)
OBSTACLES.push(...ecole.obstacles);
/* ------------------------------------------------------------------ les chocs entre véhicules (chocs.js ; Teddy, 01/12/2026 :
   « gros point : tu vas activer le choc avec les autres bagnoles : je veux une vraie physique d'une voiture qui percute et
   recule / avance en fonction de la vraie physique. »)
   Chaque véhicule est un corps (sa boîte, sa masse) : les véhicules du joueur (celui qu'on conduit : sa physique à lui reçoit
   l'impulsion), les voitures de la départementale et du château, les cars, toutes les voitures garées (SOURCES_GAREES : à
   leur maillage, celles des visiteurs, la camionnette des services techniques ; figées dans le décor, celles du quartier des
   Varennes et les camions : touchées, elles deviennent une voiture garée à son maillage, ou un véhicule du joueur, puis on
   les pousse : convertirFigee). Ce qui a quitté sa place est un obstacle pour ceux qui roulent (OBSTACLES) ; un corps lâché
   repousse les passants (horsDesVehicules). Après le véhicule qu'on conduit, avant les voitures qui roulent (miseAJour). */
await charge.souffle();
const chocs = new Chocs({
  col, obstacles: OBSTACLES, garees: SOURCES_GAREES,
  vu: (x, z) => vuCam(x, z),
  conduit: v => jeu.auVolant && v === veh,
  // (on ne le pousse pas : celui que mène un geste ; le tracteur garé, sa remorque attelée)
  fixe: v => (gestes.roule && v === veh) || (att.attelee && v === vTracteur && !(jeu.auVolant && v === veh)),
  ego: () => jeu.auVolant ? null : joueur.pos,
  convertir: (g, S) => convertirFigee(g, S),
  choc: (a, b, k, x, z) => chocVu(a, b, k, x, z),
  klaxon: c => { const o = c.src; if (o.cri && Math.hypot(o.x - camera.position.x, o.z - camera.position.z) < 50) { son.jouer('klaxon'); hud.bulle(o.cri, 'Tût tût !', 1.6); } },
});
chocs.source('joueur', () => VEHICULES);
chocs.source('dep', () => voitures);
chocs.source('tour', () => village.voitures);
chocs.source('car', () => quartier.cars);
// Un véhicule figé dans le décor, touché (g, de la source S) : retiré du décor comme quand on le prend (S.prise), sa
// jumelle à sa place : une voiture garée à son maillage (GAREES), ou, s'il a son modèle à lui (un camion), un véhicule du
// joueur qu'on n'a pas encore conduit
const bornes = new Bornes({ scene, lod, son, garees: () => [].concat(...SOURCES_GAREES.map(S => S.liste())) }); // (les câbles des bornes de recharge)
function convertirFigee(g, S) {
  if (g.pris || g.parti) return null;
  const { couleur, nom } = g;
  S.prise(g);
  if (g.modele || g.genre === 'camion') {
    const m = g.modele ? g.modele() : voitureConduite(couleur, nom);
    finir(m.groupe);
    const v = creerVehicule(g.genre === 'camion' ? 'camion' : 'voiture', m, { x: g.x, z: g.z, h: g.h }, posteDe(m), nom === 'sport' ? Sportive : undefined); // (la Vrille poussée dans sa grange : sa physique à elle, comme prise : prendreGaree)
    v.prise = { couleur, nom, src: g.id }; // (src : d'où il vient, sauvegarde : un camion y reprend son chargement)
    v.aPrendre = true; // (poussé, jamais pris : « Prendre le camion », pas « Monter dans le camion » ; monter)
    return { type: 'joueur', src: v };
  }
  const n = voitureGaree(g.x, g.z, g.h, couleur, g.y ?? 0, nom, true);
  finir(n.m);
  return { type: 'garee', src: n };
}
// Un choc (chocs.js) entre deux véhicules, ou contre un mur (b : null), k de 0 à 1 (la vitesse d'approche) : la tôle qui se
// froisse (plus fort de près, plus grave pour un tracteur, un camion, un car), des étincelles, des éclats de carrosserie à
// leurs couleurs (au-delà d'une touchette), du verre (un gros choc) ; au volant, la caméra secouée et le téléphone qui
// vibre ; le conducteur d'une voiture heurtée râle
const LOIN_CHOC = 70;
/* Les vitres qui éclatent (Teddy, 23/12/2026 : « ils peuvent éclater éventuellement » ; engins.js : casserVitres). Un gros
   choc entre deux véhicules (SEUIL_VITRE : 6 m/s d'approche, 22 km/h ; un frôlement, une touchette, une voiture qu'on
   pousse ne cassent rien) : chaque voiture touchée perd la vitre du côté du choc (le pare-brise, la lunette, un côté :
   d'après le point de contact, dans le repère de sa caisse) ; des éclats de verre en jaillissent et retombent (la réserve
   des particules), le verre se brise (audio.js : verre). Un gag, personne n'est blessé. Les voitures seulement (garées,
   de la départementale, du château, prises ; pas le van, le tracteur, les camions, les cars). Ce qui est cassé suit la
   voiture : prise (sa jumelle), laissée (redevenue garée), enregistrée (instantaneMonde : ga, pr) ; une voiture de la
   départementale qui repart au bout de sa route revient entière (une autre voiture). */
const SEUIL_VITRE = 0.5, ECLAT = new THREE.Vector3(), VERRES = [0xd6eef5, 0xffffff, 0xa9d3e6, 0xc4e2ee];
const voitureDe = c => { const m = c.type === 'garee' ? c.src.m : c.type === 'dep' || c.type === 'tour' ? c.src.mesh : c.type === 'joueur' ? c.src.m.corps : null; return m && m.userData.verre ? m : null; };
function eclater(c, x, z, k, d) {
  const m = voitureDe(c);
  if (!m) return;
  const dx = x - c.x, dz = z - c.z, s = Math.sin(c.h), co = Math.cos(c.h), lz = dx * s + dz * co, lx = dx * co - dz * s;
  const v = Math.abs(lz) * c.hw >= Math.abs(lx) * c.hl ? (lz > 0 ? VITRES.av : VITRES.ar) : lx > 0 ? VITRES.g : VITRES.d;
  if (!casserVitres(m, v, ECLAT) || d > LOIN_CHOC) return;
  m.updateWorldMatrix(true, false); m.localToWorld(ECLAT);
  son.verre((0.5 + 0.5 * k) * (1 - d / LOIN_CHOC));
  const R = Math.random, ex = ECLAT.x - c.x, ez = ECLAT.z - c.z, l = Math.hypot(ex, ez) || 1, ys = relief.sol(ECLAT.x, ECLAT.z, ECLAT.y) + 0.04;
  for (let i = 0; i < 18; i++) emettre(ECLAT.x + (R() - 0.5) * 0.9, ECLAT.y + (R() - 0.5) * 0.4, ECLAT.z + (R() - 0.5) * 0.9, ex / l * (0.8 + 2.4 * R()) + (R() - 0.5) * 2.5, 1.2 + R() * 2.6, ez / l * (0.8 + 2.4 * R()) + (R() - 0.5) * 2.5, 1.5 + R() * 0.8, VERRES[i & 3], 0.16 + R() * 0.16, 9, ys);
}
function chocVu(a, b, k, x, z) {
  const cp = camera.position, d = Math.hypot(x - cp.x, z - cp.z);
  if (b && k >= SEUIL_VITRE && a.genre !== 'velo' && b.genre !== 'velo') { eclater(a, x, z, k, d); eclater(b, x, z, k, d); }
  if (d > LOIN_CHOC) return;
  // (le vélo du joueur contre une voiture : un coup sourd, la tôle à peine, quelques étincelles, ni éclats ni verre)
  const velo = a.genre === 'velo' || (b && b.genre === 'velo');
  son.froisse(k * (velo ? 0.5 : 1) * (1 - d / LOIN_CHOC), velo ? 0 : Math.min(1, Math.max(0, (Math.max(a.m, b ? b.m : 0) - 1500) / 5000)));
  const y = relief.sol(x, z) + 0.55, R = Math.random;
  for (let i = 0, n = velo ? Math.round(4 * k) : 3 + Math.round(12 * k); i < n; i++) emettre(x, y + R() * 0.3, z, (R() - 0.5) * 7 * k, 1 + R() * 2.5 * k, (R() - 0.5) * 7 * k, 0.25 + R() * 0.25, R() < 0.5 ? 0xffd27a : 0xffa43a, 0.22, 9);
  if (k > 0.12 && !velo) for (let i = 0, n = 2 + Math.round(10 * k); i < n; i++) { const c = b && R() < 0.5 ? b : a; emettre(x + (R() - 0.5), y, z + (R() - 0.5), (R() - 0.5) * 4 * k, 1.2 + R() * 2.5 * k, (R() - 0.5) * 4 * k, 1.4, R() < 0.75 ? c.teinte : 0x2a2a2e, 0.5, 9); }
  if (k > 0.5 && !velo) for (let i = 0; i < 6; i++) emettre(x + (R() - 0.5), y + 0.4, z + (R() - 0.5), (R() - 0.5) * 3, 1 + R() * 2, (R() - 0.5) * 3, 1.2, 0xd6eef5, 0.3, 9);
  const moi = c => c && c.type === 'joueur' && c.src === veh && jeu.auVolant;
  if (moi(a) || moi(b)) {
    cam.secousse = Math.max(cam.secousse, 0.15 + 0.85 * k);
    if (k > 0.2) try { navigator.vibrate?.(Math.round(20 + 60 * k)); } catch (_) { /* rien */ }
  }
  rale(a, k); rale(b, k);
}
// le conducteur d'une voiture heurtée râle (une fois toutes les quatre secondes au plus)
function rale(c, k) {
  if (!c || (c.type !== 'dep' && c.type !== 'tour') || !c.src.cri || !c.src.conducteur || k < 0.08 || temps - c.tDit < 4) return;
  c.tDit = temps; hud.bulle(c.src.cri, pick(CHOCS_VOITURE), 2.4);
}
// le choix de la radio est gardé d'une partie à l'autre ; son bandeau se touche pour la couper ou la rallumer
son.radioCoupee = stocke.lire('tournee-generale-radio') === 'off';
$('radio').addEventListener('click', e => { e.stopPropagation(); if (jeu.auVolant) { son.jouer('tap'); jeu.basculerRadio(); } });

/* ------------------------------------------------------------------ monter, conduire, descendre ; les gestes de la mission */
// le véhicule à portée de main (le plus proche, à moins de 5 m), ou null
const PCAR = { x: 0, z: 0 };
function vehiculeProche() {
  if (jeu.dedans === 'maison') return null; // (dans la maison : pas à travers ses murs)
  let best = null, dmin = 5;
  // (un vélo : à moins de 1,6 m)
  // (un car : à moins de 2,8 m de sa porte avant)
  for (const v of VEHICULES) { const P = v.genre === 'car' ? porteDehors(v.p.pos.x, v.p.pos.z, v.p.h, PCAR) : v.p.pos, d = Math.hypot(joueur.pos.x - P.x, joueur.pos.z - P.z) + (v.genre === 'velo' ? 3.4 : v.genre === 'car' ? 2.2 : 0); if (d < dmin) { dmin = d; best = v; } }
  return best;
}
// Installé au volant (fin de la montée, gestes.js) : le moteur démarre
function auVolant(v) {
  veh = v; tr = v.p; tm = v.m;
  jeu.auVolant = true;
  ctrl.pad.sport = false; ctrl.sport = ctrl.clav.courir; // (le mode sport de la manette, cliqué à pied : éteint en montant)
  if (v.genre === 'velo') { joueur.v = 0; return; } // (en selle : velos.js, MONTAGE ; ni moteur, ni radio)
  joueur.poste = v.poste; joueur.assis = true; joueur.v = 0; joueur.sync(0, temps);
  son.jouer(v.m.elec ? 'elec-on' : 'moteur-on'); son.radio(true); hud.radio(son.radioAllumee, tactile);
  if (tactile && !dejaConduit) { dejaConduit = true; hud.dire(DIALOGUES.conduite); }
  effets.demarrer(v);
}
// On monte (gestes.js : on va à la portière ou au marchepied, on s'installe), puis le moteur démarre
function monter(v) {
  { const ch = chatPorte(); if (ch) ch.lacher(); } // (un chat dans les bras : il saute)
  if (gestes.actif) return;
  veh = v; tr = v.p; tm = v.m; v.aPrendre = false;
  ctrl.relacher();
  monteDans = v;
  gestes.monter(v, () => { monteDans = null; auVolant(v); });
}
// Le véhicule reste à l'arrêt (il repartait seul), moteur et radio coupés
function couperMoteur() { tr.v = 0; tr.vT = 0; tr.fm = 0; tr.pedale = 0; tr.frein = 0; tr.ms = 0; tr.vHaut = 0; tr.kCroisiere = 1; son.radio(false); son.moteur(false, 0); }
const aPied = () => { jeu.auVolant = false; };
jeu.remplir = (cuve, debut, fin) => {
  const v = veh;
  couperMoteur(); ctrl.relacher();
  gestes.lancer([
    ...gestes.etapesDescendre(v, aPied),
    ...gestes.allerA(() => ({ x: cuve.x + 1.15, z: cuve.z - 1.0 }), () => -Math.PI / 2),
    { action: debut },
    { duree: 2.6, maj: (dt, t) => gestes.immobile(dt, t) },
    ...gestes.etapesMonter(v, () => auVolant(v)),
  ], fin);
};
// On coupe le moteur, puis on descend à gauche (gestes.js)
function descendre() {
  if (gestes.actif) return;
  couperMoteur(); ctrl.relacher(); ctrl.pad.sport = false; ctrl.sport = ctrl.clav.courir; // (le mode sport de la manette s'éteint en descendant)
  gestes.descendre(veh, aPied, () => {});
}
// Les cartons (mission.js) : charger ceux de la palette du chai (chai.js : le véhicule entre, on charge dedans, il
// ressort), décharger ceux d'un client, puis remonter au volant
await charge.souffle();
const chai = new Chai({ jeu, monde, mission, gestes, cam, hud, tactile, conduite: { couperMoteur, auVolant, aPied },
  // on vient charger : la grande porte s'ouvre (la tournée : ce qui est signé ; l'habillage : les cartons du Clos ; un autre
  // jour de livraisons, mission 4 : mission.jour)
  // (les commandes hors tournée aussi, à tout moment : mission.js, extras)
  aCharger: () => mission.enChargement || ((enCours() === mission || !!mission.jour) && (mission.aCharger.length > 0 || mission.etape === 'chargement')) || mission.extras.some(c => c.statut === 'signee' && c.surPalette),
  // (missions 5 et 6 : tant qu'un tuyau va de la cuve à la cour ; porte fermée, il la traversait)
  ouverte: () => (!!dechChai && !dechChai.fini) || fete.porteOuverte || ((jeu.vrac.tuyaux.length > 0 || jeu.mise.tuyaux.length > 0) && jeu.distance(jeu.lieux.chai) < 60) });
meteo.halle = chai; // (dans la halle, pas de flocons : abriMeteo)
// (01/01/2027) Le chargement fini, le doigt encore posé (« Gardez le doigt posé : les cartons vont trois fois plus vite ») :
// sans tournée lancée il n'y a pas d'itinéraire, et le van repartait droit devant lui, hors du domaine. Il reste arrêté
// tant que le doigt, ou la flèche, n'a pas été levé (jeu.tenu : conduire) ; une tournée en cours, ou d'autres cartons
// signés entre-temps sur la palette, il repart comme avant.
jeu.tenu = false;
jeu.charger = (piles, place, fin, dehors) => chai.charger(piles, place, () => { fin(); if ((ctrl.id !== null || ctrl.ky) && !mission.horsActif && !(mission.etape === 'livraisons' && mission.tour.length) && !mission.aCharger.length) jeu.tenu = true; }, dehors);
jeu.passageChai = () => chai.passageLibre();
jeu.decharger = (f, cols, ajout, fin) => { couperMoteur(); gestes.decharger(veh, f, cols, { sorti: aPied, ajout, fin }); };
// À l'épicerie : arrêté devant, on descend, on va au comptoir, l'épicier parle et donne le chèque, on remonte ; à pied, on
// va seulement au comptoir (gestes.js : cheque)
jeu.chercherCheque = (f, dialogue, recu) => {
  const v = jeu.auVolant ? veh : null;
  if (v) couperMoteur();
  gestes.cheque(v, f, { sorti: aPied, installe: () => auVolant(v), dire: fin => hud.dire(dialogue, fin), recu });
};
// Chez le prospect : arrêté devant, on descend et l'on va le voir ; à pied, on y va (gestes.js : aborder). Rend le
// véhicule dont on est descendu (on y remonte après la dégustation), ou null.
jeu.aborder = (f, dialogue) => {
  const v = jeu.auVolant ? veh : null;
  if (v) couperMoteur();
  gestes.aborder(v, f, { sorti: aPied, dire: fin => hud.dire(dialogue, fin) });
  return v;
};
// Au labo (mission 3) : arrêté devant, on descend ; on va voir l'œnologue, elle parle, on lui tend l'échantillon
// (donne()), on remonte ; fin() quand tout est fait. À pied, on y va.
jeu.donner = (f, dialogue, donne, fin) => {
  const v = jeu.auVolant ? veh : null;
  if (v) couperMoteur();
  gestes.donner(v, f, { sorti: aPied, installe: () => auVolant(v), dire: fin2 => hud.dire(dialogue, fin2), donne, fin });
};
// Retourner au volant après une livraison ou une visite : seulement si l'on est encore à côté du véhicule (le bon de
// livraison peut se signer plus tard, ailleurs : au bureau du chai, assis au portable...)
jeu.remonter = v => {
  if (jeu.auVolant || gestes.actif || jeu.dedans || joueur.assis || Math.hypot(joueur.pos.x - v.p.pos.x, joueur.pos.z - v.p.pos.z) > 15) return;
  gestes.remonter(v, () => auVolant(v));
};
/* ------------------------------------------------------------------ les livraisons du jour des invitations (mission 4)
   La journée que la mission 4 ouvre dans mission.js (ouvrirJour ; journees.js) : la palette du chai refaite d'après ses
   commandes, et sur la première pile du château, les flyers et l'affiche des portes ouvertes ; ceux qui attendent une
   livraison ressortent devant chez eux (clients.js : ressortir) ; le propriétaire du château (créé la première fois : un
   aîné en manteau de laine vert, écharpe bordeaux, lunettes) attend devant la tour ouest du châtelet. Au château, le bon
   signé : on lui tend les flyers, puis l'affiche roulée ; il pose l'affiche sur le mur ouest de la cour, les flyers sur la
   table de l'accueil des visites, puis rentre ses cartons (clients.js). L'affiche (peinte une fois, avec la date du jour J
   que disent les invitations : mission4.js, dateJ) et les flyers restent au château. Coût : un personnage de plus, le jour
   des invitations seulement ; l'affiche, un maillage et une texture de 256 x 362, sur la matière de la bâche de Solumatic
   (aucun programme de plus) ; les flyers, un maillage. */
const PROPRIO = { age: 'aine', peau: '#ecc9a8', cheveux: '#cfcac2', coiffure: 'court', barbe: 'courte', tenue: 'manteau', haut: '#3d4a3a', col: '#e9e1cf', bas: '#4a4038', echarpe: '#7d2333', lunettes: true, lunettesC: '#3a3a3a', chaussures: '#4a3424' };
// les flyers (une pile de feuilles, le bandeau bordeaux et or), l'affiche roulée, les deux ensemble (sur la palette, dans ses bras)
const FEUILLES = (x, y, z) => [B(0.15, 0.03, 0.21, '#f2ede2', x, y + 0.015, z), B(0.152, 0.004, 0.212, '#7d2333', x, y + 0.032, z), B(0.11, 0.002, 0.05, '#e0b13a', x, y + 0.035, z - 0.06)];
const ROULEAU = (x, y, z) => [Cyl(0.032, 0.032, 0.44, 8, '#f2ede2', x, y + 0.032, z, 'x'), Cyl(0.034, 0.034, 0.05, 8, '#7d2333', x, y + 0.032, z, 'x')];
const GEO_FLYERS = compacter(fusion(FEUILLES(0, 0, 0))), GEO_ROULEAU = compacter(fusion(ROULEAU(0, 0, 0))), GEO_LOT = compacter(fusion([...FEUILLES(-0.07, 0, 0), ...ROULEAU(0.04, 0.032, 0.03)]));
let proprio = null, affiche = null, flyersPoses = null;
// le propriétaire du château, créé la première fois (rentré chez lui tant qu'il n'attend rien : clients.js)
function proprioLa() {
  if (proprio) return proprio;
  const l = L.figurants.chateau, p = new Pieton(perso(PROPRIO));
  scene.add(p.m.groupe); p.placer(l.x, l.z, l.h);
  clients.ajouter(p, l, 'chateau');
  proprio = clients.liste[clients.liste.length - 1];
  proprio.etat = 'dedans'; p.m.groupe.visible = false;
  return proprio;
}
// la palette du chai, d'après les commandes du jour (signées : montrées) ; les flyers et l'affiche sur la première pile du château
function refairePalette() {
  const pal = mission.palette[0].groupe.parent, off = [[-0.3, -0.25], [0.3, -0.25], [-0.3, 0.25], [0.3, 0.25]];
  for (const p of mission.palette) { pal.remove(p.groupe); p.groupe.dispose(); }
  let lot = false;
  mission.palette = mission.pilesPrevues().slice(0, off.length).map((p, i) => {
    const g = pileCartons(p.n); g.position.set(off[i][0], L.palette.y + 0.14, off[i][1]); pal.add(g);
    g.visible = mission.client(p.client).statut === 'signee';
    if (p.client === 'chateau' && !lot) { lot = true; const o = new THREE.Mesh(GEO_LOT, MAT); o.position.y = (p.n - 1) * PAS_CARTON + 0.14; o.castShadow = true; g.add(o); }
    return { ...p, groupe: g };
  });
}
// l'affiche des portes ouvertes : le bandeau bordeaux, le domaine, le titre, la date du jour J et les heures, le programme,
// la mention sanitaire (textes.js : JOURNEES.affiche)
function peindreAffiche(c, W, H) {
  const A = JX.affiche, bas = 168;
  c.fillStyle = '#f4efe4'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#7d2333'; c.fillRect(0, 0, W, bas); c.fillStyle = '#e0b13a'; c.fillRect(0, bas, W, 4);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#e0b13a'; c.font = 'bold 14px Georgia, serif'; c.fillText(A.domaine, W / 2, 24);
  c.fillStyle = '#f4efe4'; c.font = 'bold 36px Georgia, serif'; A.titre.forEach((t, i) => c.fillText(t, W / 2, 62 + i * 38));
  c.fillStyle = '#7d2333'; c.font = 'bold 22px Georgia, serif'; c.fillText(majuscule(portesOuvertes.dateJ), W / 2, bas + 28);
  c.font = '17px Georgia, serif'; c.fillText(A.heures, W / 2, bas + 52);
  c.fillStyle = '#3b2f2a'; c.font = '14px Arial, sans-serif'; A.lignes.forEach((t, i) => c.fillText(t, W / 2, bas + 82 + i * 19));
  c.font = '9px Arial, sans-serif'; A.mention.forEach((t, i) => c.fillText(t, W / 2, H - 28 + i * 11));
}
// l'affiche sur le mur, les flyers sur la table de l'accueil (créés la première fois)
function montrerAffiche(a, f) {
  if ((a || f) && !affiche) {
    const A = L.chateau.affiche, F = L.chateau.accueil;
    affiche = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.85), new THREE.MeshLambertMaterial({ map: texturePeinte(256, 362, peindreAffiche, 'tot') }));
    affiche.position.set(A.x, A.y, A.z); affiche.rotation.y = A.h; affiche.name = 'affiche des portes ouvertes'; affiche.updateMatrix(); affiche.matrixAutoUpdate = false; scene.add(affiche);
    flyersPoses = new THREE.Mesh(GEO_FLYERS, MAT); flyersPoses.position.set(F.x, F.y, F.z); flyersPoses.rotation.y = 0.18; flyersPoses.name = 'flyers des portes ouvertes';
    flyersPoses.updateMatrix(); flyersPoses.matrixAutoUpdate = false; scene.add(flyersPoses);
  }
  if (affiche) { affiche.visible = a; flyersPoses.visible = f; }
}
jeu.livraisonsMonde = {
  // la journée ouverte (mission4.js : ouvrirLivraisons) : le propriétaire, la palette, ceux qui attendent
  ouvrir() { proprioLa(); refairePalette(); clients.ressortir(mission.ordre); },
  // l'affiche et les flyers au château : les livraisons faites, ou le château livré
  voir() { const ch = mission.jour && mission.client('chateau'), on = portesOuvertes.livre || (!!ch && mission.fait(ch)); montrerAffiche(on, on); },
  // une partie reprise (reprendrePartie) : les piles signées, les cartons chargés, ceux déjà livrés rentrés chez eux
  reprise() {
    const Q = portesOuvertes;
    if (Q.etape === 'livraisons' && Q.livOuverte) {
      for (const p of mission.palette) p.groupe.visible = mission.client(p.client).statut === 'signee';
      for (const v of VEHICULES) {
        const Pl = mission.places[v.genre];
        if (!Pl || !v.m.cartons) continue;
        let n = 0; Pl.forEach((id, i) => { v.m.cartons[i].visible = !!id; if (id) n++; }); v.p.charge = n;
      }
      clients.reprendre(); clients.ressortir(mission.ordre);
    }
    this.voir();
  },
  // Au château, le bon de livraison signé (mission.js : livrer) : les flyers et l'affiche. Rend vrai s'il s'en charge ;
  // fini() quand on peut repartir (on remonte au volant)
  apres(c, fini) {
    if (c.id !== 'chateau') return false;
    const f = proprioLa(), G = f.gestes, P = f.p, F = L.figurants.chateau, A = L.chateau.affiche, Ac = L.chateau.accueil, CH = relief.CHATEAU;
    const oF = gestes.objet('flyers', GEO_FLYERS, 0.08), oR = gestes.objet('rouleau', GEO_ROULEAU, 0.2); // (dans nos bras)
    const pF = G.objet('flyers', GEO_FLYERS, 0.08), pL = G.objet('lot', GEO_LOT, 0.12);                  // (dans les siens)
    const tenir = o => { pF.visible = pL.visible = false; o.visible = true; o.position.set(0, 0.98, 0.3); P.porte = o; };
    const V = new THREE.Vector3(), D = JX.dialogues.flyers(portesOuvertes.dateJ);
    let recu = 0;
    // lui : il nous regarde, prend les flyers puis l'affiche ; il va poser l'affiche au mur, les flyers sur la table (en
    // passant devant la tour ouest), puis il rentre ses cartons (clients.js : ranger)
    f.etat = 'range'; G.g = null; P.salut = false;
    G.lancer([
      { maj: (dt, t) => { P.h = Math.atan2(joueur.pos.x - P.pos.x, joueur.pos.z - P.pos.z); P.regard = V.set(joueur.pos.x, joueur.pos.y + 1.6, joueur.pos.z); G.immobile(dt, t); return recu >= 2 && !hud.parle; } },
      { action: () => { P.regard = null; } },
      ...G.allerA(() => ({ x: CH.x - 4.9, z: CH.z - 17.5 }), () => -0.8),
      ...G.allerA(() => ({ x: A.x, z: A.z - 0.72 }), () => 0),
      { duree: 1.3, maj: (dt, t, u, T) => { G.immobile(dt, t); if (T > 0.7 && pL.visible) { montrerAffiche(true, false); tenir(pF); son.jouer('tap'); } } },
      ...G.allerA(() => ({ x: CH.x - 5.4, z: CH.z - 17.4 }), () => 1),
      ...G.allerA(() => ({ x: Ac.x, z: Ac.z - 0.72 }), () => 0),
      G.poserObjet(pF, w => w.set(Ac.x, Ac.y, Ac.z), () => montrerAffiche(true, true)),
      { duree: 0.5, maj: (dt, t) => G.immobile(dt, t) },
    ], () => { f.etat = 'dehors'; f.t = 0; f.l = { x: P.pos.x, z: P.pos.z, h: P.h }; P.porte = null; });
    // nous : à côté de lui (pas sur les cartons posés), on lui tend les flyers, puis l'affiche roulée
    const v = veh, pt = { x: F.x + 1.0, z: F.z - 0.85 }, ici = () => Math.atan2(P.pos.x - pt.x, P.pos.z - pt.z);
    let dit = false;
    const parler = l => ({ debut: () => { dit = false; hud.dire(l, () => { dit = true; }); }, maj: (dt, t) => { gestes.immobile(dt, t); return dit; } });
    gestes.cadrerEntre(pt, F, v);
    gestes.lancer([
      ...gestes.allerA(() => pt, ici),
      parler([D[0]]),
      gestes.tendreObjet(oF, () => { recu = 1; tenir(pF); }),
      parler([D[1]]),
      gestes.tendreObjet(oR, () => { recu = 2; tenir(pL); son.jouer('succes'); hud.banniere(...JX.bannieres.flyers, 3); }),
      parler(JX.dialogues.affiche),
    ], fini);
    return true;
  },
};
/* ------------------------------------------------------------------ les voitures des autres
   Une voiture de la départementale ou du château arrêtée (on s'est planté devant elle : elle attend), à portée de main : son
   conducteur nous la prête (ou, en mode WTF, on la lui vole). Une voiture garée, personne dedans (SOURCES_GAREES, plus
   haut ; Teddy, 01/12/2026 : « tu vas rendre TOUTES les voitures possible à conduire. partout. ») : on la prend (en mode
   WTF, on la vole) ; le camion de livraison aussi. On prend sa place : une jumelle qu'on conduit (engins.js :
   voitureConduite, camionConduit) remplace celle qui roulait, attendait ou était garée. La départementale retrouve une
   voiture, au loin, 20 s plus tard. */
const REMPLACER = [];
// la distance de (x, z) à la carrosserie d'un véhicule garé g (g.demi : sa demi-largeur, sa demi-longueur ; sinon une voiture)
const DEMI_VOITURE = [0.9, 2.2];
function auBord(g, x, z) {
  const dx = x - g.x, dz = z - g.z, co = Math.cos(g.h), si = Math.sin(g.h), D = g.demi || DEMI_VOITURE;
  return Math.hypot(Math.max(0, Math.abs(dx * co - dz * si) - D[0]), Math.max(0, Math.abs(dx * si + dz * co) - D[1]));
}
const DOMAINE_G = new Set(['van', 'tracteur', 'enjambeur']), COUR_BON = 30; // (m)
function voitureProche() {
  let best = null, dmin = 4.5;
  for (const v of voitures) {
    if (!v.conducteur || Math.abs(v.v) > 0.6) continue;
    const d = Math.hypot(joueur.pos.x - v.x, joueur.pos.z - v.z);
    if (d < dmin) { dmin = d; best = v; }
  }
  for (const v of village.voitures) {
    if (!v.conducteur || Math.abs(v.v) > 0.6) continue;
    const d = Math.hypot(joueur.pos.x - v.x, joueur.pos.z - v.z);
    if (d < dmin) { dmin = d; best = v; }
  }
  // garées : à moins de 2,3 m de leur carrosserie (comptées comme une voiture arrêtée, 2,2 m plus loin)
  const x = joueur.pos.x, z = joueur.pos.z;
  for (const S of SOURCES_GAREES) for (const g of S.liste()) {
    if (g.pris || g.parti || Math.abs(g.x - x) > 9 || Math.abs(g.z - z) > 9) continue;
    const b = auBord(g, x, z), d = b + 2.2;
    if (bonPres < COUR_BON && b > 0.8) continue; // (on cherche le véhicule du domaine, tout près : celle-ci, seulement contre elle)
    if (d < dmin) { dmin = d; best = g; g.src = S; }
  }
  // les machines de la coopérative (pas dans SOURCES_GAREES : ni les chocs, ni la conversion d'une figée ne les voient)
  for (const g of cooperative.machines()) {
    if (Math.abs(g.x - x) > 9 || Math.abs(g.z - z) > 9) continue;
    const d = auBord(g, x, z) + 2.2;
    if (d < dmin) { dmin = d; best = g; }
  }
  // les engins qu'on prend et qu'on rend, ceux qui servent (l'étiquette dit pourquoi) : engins-pretes.js
  for (const g of pretes.liste()) {
    if (Math.abs(g.x - x) > 9 || Math.abs(g.z - z) > 9 || Math.abs(g.y - joueur.pos.y) > 3) continue;
    const d = auBord(g, x, z) + (g.pourquoi ? 3.6 : 2.2);
    if (d < dmin) { dmin = d; best = g; }
  }
  // la voiture d'un visiteur qui repart, arrêtée devant nous (portes.js)
  for (const g of visiteurs.quiRepartent()) {
    const d = auBord(g, x, z) + 2.2;
    if (d < dmin) { dmin = d; best = g; g.src = SRC_VISITEURS; }
  }
  return best;
}
// l'étiquette (etiquettes) : une voiture qu'on nous prête ; une voiture ou un camion garés, qu'on prend ; en mode WTF, on vole
const garee = c => !!c.src;
const libellePrendre = c => c.pourquoi ? c.pourquoi[0] : c.repart && !jeu.wtf ? 'Emprunter la voiture' : MACHINE_G.has(c.genre) ? (jeu.wtf ? 'Voler ' : c.conducteur ? 'Emprunter ' : 'Prendre ') + CUMA.noms[c.genre] : jeu.wtf ? (c.genre === 'camion' ? 'Voler le camion' : 'Voler la voiture') : !garee(c) ? 'Emprunter la voiture' : c.genre === 'camion' ? 'Prendre le camion' : 'Prendre la voiture';
function prendreVoiture(c) {
  if (gestes.actif) return;
  if (c.pourquoi) { hud.dire([{ qui: '', txt: c.pourquoi[1] }]); return; } // (quelqu'un s'en sert, ou il ne roule pas : engins-pretes.js)
  if (MACHINE_G.has(c.genre)) { prendreMachine(c); return; }
  if (garee(c)) { prendreGaree(c); return; }
  const iv = village.voitures.includes(c), mesh = c.mesh, h = mesh.rotation.y, { nom, couleur } = mesh.userData;
  const m = voitureConduite(couleur, nom);
  finir(m.groupe);
  casserVitres(m.corps, mesh.userData.casse); jeterVitres(mesh); // (ses vitres cassées : sa jumelle aussi)
  const v = creerVehicule('voiture', m, { x: c.x, z: c.z, h }, posteDe(m));
  v.prise = { couleur, nom }; // (une voiture prise : laissée loin, elle redevient une voiture garée ; laisserVoitures)
  let libre = false, debout = false, tLibre = 0; // la place du conducteur ; lui, sur ses pieds (depuis tLibre)
  // son conducteur passe dans la jumelle, à sa place (il y attend qu'on vienne lui ouvrir, en mode WTF)
  const p = c.conducteur;
  c.conducteur = null;
  m.caisse.add(p.m.groupe); p.m.groupe.position.copy(m.siege); p.m.groupe.rotation.set(0, 0, 0);
  p.poste = v.poste; p.pos.set(c.x, 0, c.z); p.sync(0, temps);
  if (iv) village.retirer(c); else voitures.splice(voitures.indexOf(c), 1);
  c.cri.vu = false;
  REMPLACER.push({ t: temps + 20, sens: c.sens, vmax: c.vmax, couleur, nom, cri: c.cri, village: iv });
  scene.remove(mesh); voituresM.splice(voituresM.indexOf(mesh), 1);
  veh = v; tr = v.p; tm = v.m;
  ctrl.relacher();
  const monter = () => auVolant(v);
  if (jeu.wtf) {
    // mode WTF : on va jusqu'à sa portière, on l'ouvre, il en tombe ; on monte une fois qu'il s'est relevé et écarté
    gestes.lancer([
      ...gestes.versMontee(v), gestes.portiere(v, 1),
      { action: () => conducteurDescend(p, v, () => { libre = true; }, () => { debout = true; }, iv) },
      { maj: (dt, t, u, T) => { gestes.immobile(dt, t); if (debout && !tLibre) tLibre = T; return (tLibre && T > tLibre + 0.4) || T > 8; } },
      ...gestes.etapesMonter(v, monter, true),
    ]);
    return;
  }
  // sinon il descend, nous laisse la portière ouverte et s'écarte ; puis on monte
  conducteurDescend(p, v, () => { libre = true; }, undefined, iv);
  gestes.lancer([
    { maj: (dt, t, u, T) => { gestes.immobile(dt, t); return (libre && T > 0.6) || T > 8; } },
    ...gestes.etapesMonter(v, monter),
  ]);
}
// Une voiture garée (ou un camion) : elle disparaît du monde (sa source : son maillage, ou ses triangles du décor, sa boîte,
// sa tache), sa jumelle prend sa place, et l'on monte (en mode WTF aussi : personne n'en tombe)
function prendreGaree(g) {
  const camion = g.genre === 'camion', { nom, couleur } = g.m ? g.m.userData : g;
  const m = g.modele ? g.modele() : voitureConduite(couleur, nom);
  finir(m.groupe);
  const debranche = bornes.etapes(g, gestes); // (branchée à une borne : on la débranche d'abord ; bornes.js)
  if (g.m && m.corps) casserVitres(m.corps, g.m.userData.casse); // (ses vitres cassées : sa jumelle aussi)
  g.src.prise(g);
  const v = creerVehicule(camion ? 'camion' : 'voiture', m, { x: g.x, z: g.z, h: g.h, y: g.y }, posteDe(m), nom === 'sport' ? Sportive : undefined); // (la Vrille : sa physique ; y : à son étage)
  v.prise = { couleur, nom, src: g.id }; // (src : d'où elle vient, pour la sauvegarde ; un camion y reprend son chargement)
  veh = v; tr = v.p; tm = v.m;
  ctrl.relacher();
  gestes.lancer([...debranche, ...gestes.etapesMonter(v, () => auVolant(v))]);
}
// Une machine de la coopérative (cooperative.js : machines) : sa jumelle qu'on conduit, là où elle est (machineConduite) ;
// celle du décor s'efface (ses triangles, sa boîte), le tracteur ou le chariot de la coopérative se cachent ; si quelqu'un
// la conduit (le tractoriste arrêté en route, le cariste au quai), il nous la prête et en descend, ou, en mode WTF, on va
// lui ouvrir, il en tombe, se relève et s'enfuit (conducteurCoop) ; puis on monte. Elle revient le lendemain matin
// (rendreMachines).
function prendreMachine(c) {
  const m = machineConduite(c.genre, { pretailleuse: c.pretailleuse, couleur: c.couleur });
  finir(m.groupe);
  const o = PRETE.test(c.id) ? (pretes.prendre(c.id), aQui(c), null) : cooperative.prendre(c);
  const v = creerVehicule(c.genre, m, { x: c.ox, z: c.oz, h: c.h, y: c.y }, posteDe(m), Machine);
  v.prise = { couleur: 0, nom: c.pretailleuse ? 'pretailleuse' : 0, src: c.id }; v.machine = c.id; // (src : la sauvegarde)
  veh = v; tr = v.p; tm = v.m;
  ctrl.relacher();
  const monter = () => auVolant(v);
  if (!o) { gestes.lancer(gestes.etapesMonter(v, monter)); return; }
  // celui qui la conduisait passe dans la jumelle, à sa place
  const p = o.p;
  m.caisse.add(p.m.groupe); p.m.groupe.position.copy(m.siege); p.m.groupe.rotation.set(0, 0, 0);
  p.assis = true; p.poste = v.poste; p.pos.set(c.ox, v.p.pos.y, c.oz); p.sync(0, temps);
  let libre = false, debout = false, tLibre = 0;
  const descend = () => conducteurCoop(o, v, () => { libre = true; }, () => { debout = true; });
  if (jeu.wtf) {
    gestes.lancer([
      ...gestes.versMontee(v), ...(m.porte ? [gestes.portiere(v, 1)] : []),
      { action: descend },
      { maj: (dt, t, u, T) => { gestes.immobile(dt, t); if (debout && !tLibre) tLibre = T; return (tLibre && T > tLibre + 0.4) || T > 8; } },
      ...gestes.etapesMonter(v, monter, true),
    ]);
    return;
  }
  descend();
  gestes.lancer([
    { maj: (dt, t, u, T) => { gestes.immobile(dt, t); return (libre && T > 0.6) || T > 8; } },
    ...gestes.etapesMonter(v, monter),
  ]);
}
// celui qui conduisait une machine de la coopérative en descend (ou en tombe, en mode WTF) ; à terre, la coopérative le
// reprend (cooperative.js : aPied ; il s'éloigne, puis attend sa machine à sa place)
function conducteurCoop(o, v, sorti, debout) {
  const p = o.p, G = new Gestes({ jeu, scene, col, acteur: p }), vole = jeu.wtf;
  G.lancer(vole ? G.tomber(v, sorti) : G.etapesDescendre(v, sorti, false), () => {
    debout?.();
    cooperative.aPied(o, vole);
    hud.bulle(p.etq, pick(vole ? CUMA.volee : CUMA.pretee), vole ? 2.4 : 3.2);
  });
  GESTES_PNJ.push(G);
}
// Le lendemain matin (le jour change, à 6 h, ou l'on a dormi), une machine prise qu'on ne conduit pas revient à sa place :
// la CUMA est venue la chercher, où qu'on l'ait laissée (remise à sa place, on n'y voit pas de différence) ; celui qui
// l'attendait se remet au volant (cooperative.js : rendre)
// (un engin prêté, engins-pretes.js : son numéro commence par e ; tout de suite si une mission en a besoin, rendreEngin)
const PRETE = /^e/, rendreMachine = id => PRETE.test(id) ? pretes.rendre(id) : cooperative.rendre(id);
// celui à qui il est, s'il est là : un mot dans une bulle (en mode WTF, il proteste)
function aQui(c) {
  const f = c.id === 'eJ' ? gens3.liste[1] : c.id === 'eT' ? gens3.liste[2] : null;
  if (!f || !f.p.m.groupe.visible || Math.hypot(f.p.pos.x - c.x, f.p.pos.z - c.z) > 25) return;
  f.p.saluer(); pretes.qui = f.p; hud.bulle(pretes.etq, pick(jeu.wtf ? ENGINS.vole : ENGINS.prete), 3);
}
function rendreEngin(id) {
  const v = VEHICULES.find(w => w.machine === id);
  if (v) {
    if (v === veh) { // (on est dessus : on se retrouve à pied, à côté)
      if (jeu.auVolant) { couperMoteur(); scene.add(joueur.m.groupe); joueur.assis = false; joueur.poste = null; joueur.transition = null; joueur.appuis = null; joueur.placer(tr.pos.x + Math.cos(tr.h) * 1.3, tr.pos.z - Math.sin(tr.h) * 1.3, tr.h); aPied(); }
      veh = vTracteur; tr = veh.p; tm = veh.m;
    }
    retirerVehicule(v);
  }
  pretes.rendre(id);
}
let jourMachines = null;
function rendreMachines() {
  const j = Math.floor((jeu.minutes - 360) / 1440);
  if (jourMachines === null || j <= jourMachines) { jourMachines = j; return; }
  jourMachines = j;
  for (const v of VEHICULES.slice()) {
    if (!v.machine) continue;
    if (v === veh) { if (jeu.auVolant || gestes.actif) continue; veh = vTracteur; tr = veh.p; tm = veh.m; }
    retirerVehicule(v); rendreMachine(v.machine);
    v.m.groupe.traverse(o => { if (o.userData.jetable) o.geometry.dispose(); }); // (ses maillages à lui : cooperative.js, maille)
  }
}
/* Les voitures prises s'accumulent : chacune est un véhicule du joueur (une jumelle à fabriquer, 1 à 2 ms ; sept appels de
   dessin ; ses cercles, que voient les passants, le chien, les voitures). Une voiture prise puis laissée loin (à plus de
   50 m et hors de la vue, ou à plus de 120 m) redevient une voiture garée là où elle est (un maillage, deux appels de
   dessin, une boîte : GAREES), qu'on reprend comme les autres ; au-delà de PRISES_MAX, la plus éloignée, même sous les
   yeux. Pas sur une route où roulent les autres (la départementale, le bourg, la route du château et son tour, la route de
   la Garenne, la rue des Varennes, sa placette et la voie de la gare, l'allée du domaine, le chemin des Grands Champs :
   leurs voitures, les cars, les cyclistes voient les véhicules du joueur, pas les voitures garées) ; jamais le véhicule
   qu'on conduit (ou le dernier conduit). Le camion reste tel quel. */
const PRISES_MAX = 6, VUE = new THREE.Vector3();
let tLaisser = 0;
function surRoute(x, z, y) {
  if (Math.abs(z - 10) < 7.5 || relief.chaussee(x, z, y) || natureSol(x, z) === 'paves') return true;
  if ((x > -93 && x < -87 && z > -36 && z < 8) || (Math.abs(x + 55) < 3 && z > 8 && z < 140)) return true; // (l'allée du domaine, le chemin des Grands Champs)
  const Q = L.quartier.Q, G = Q.gare;
  return (x > Q.xa - 26 && x < Q.xb && Math.abs(z - Q.rz) < Q.demi + 1) || Math.hypot(x - Q.placette.x, z - Q.placette.z) < Q.placette.r + 1 || (x > G.x0 && x < G.x1 && z > G.bord && z < Q.rz);
}
function laisserVoitures(dt) {
  if ((tLaisser -= dt) > 0) return;
  tLaisser = 1;
  const ego = jeu.auVolant ? tr.pos : joueur.pos, cp = camera.position;
  camera.getWorldDirection(VUE);
  parkingMagasin(ego, cp, VUE);
  let n = 0, loin = null, dLoin = 0;
  for (const v of VEHICULES) {
    if (!v.prise || v.genre !== 'voiture') continue;
    n++;
    const x = v.p.pos.x, z = v.p.pos.z;
    if (v === veh || surRoute(x, z, v.p.pos.y)) continue; // (y : sur la colline, au-dessus du tunnel de la Garenne, pas sur sa route)
    const d = Math.hypot(x - ego.x, z - ego.z), dc = Math.hypot(x - cp.x, z - cp.z), vu = dc < 8 || ((x - cp.x) * VUE.x + (z - cp.z) * VUE.z) / dc > 0.45;
    if (d > 120 || (d > 50 && !vu)) { laisser(v); return; } // (une par seconde)
    if (d > dLoin) { dLoin = d; loin = v; }
  }
  if (n > PRISES_MAX && loin) laisser(loin);
}
function laisser(v) {
  const p = v.p;
  const g = voitureGaree(p.pos.x, p.pos.z, p.h, v.prise.couleur, relief.sol(p.pos.x, p.pos.z, p.pos.y), v.prise.nom, true);
  finir(g.m); // (indexée, compactée : comme celles du démarrage ; à son étage, au-dessus du tunnel de la Garenne)
  if (v.m.corps) casserVitres(g.m, v.m.corps.userData.casse); // (ses vitres cassées le restent)
  retirerVehicule(v);
}
// un véhicule du joueur retiré du monde (une voiture laissée : laisser) : de toutes les listes qui le portent
function retirerVehicule(v) {
  const i = VEHICULES.indexOf(v);
  if (i < 0) return;
  VEHICULES.splice(i, 1);
  for (const [l, o] of [[OBSTACLES, v.p.pos], [VEH_CARTE, v.p], [LOINS, v.m.groupe]]) { const k = l.indexOf(o); if (k >= 0) l.splice(k, 1); }
  scene.remove(v.m.groupe); jeterVitres(v.m.corps);
  for (const a of VEHICULES) a.p.autres = VEHICULES.filter(b => b !== a).map(b => b.p);
  const ph = v.m.phares; if (ph) { for (const o of ph.groupe.children) o.geometry.dispose(); ph.flaque.geometry.dispose(); } // (ses phares : à lui seul ; le reste est partagé)
}
/* ------------------------------------------------------------------ les cars (autocar.js, quartier.js ; Teddy, 29/11/2026 :
   « possibilité de voler les bus »)
   Le car de la ligne 12 arrêté (au quai, ou planté devant lui), tout près de sa porte avant : son conducteur nous le prête
   (en mode WTF, on le lui vole : on lui ouvre la porte, il en tombe) ; ses passagers descendent (en mode WTF, ils
   s'enfuient). Aussi le car de la ligne 18 garé au quai A (personne dedans : on le prend) : il disparaît du décor. On prend sa place : un
   car qu'on conduit (autocar.js : modeleCar, sa girouette « HORS SERVICE »), un véhicule du joueur (genre 'car'). Un
   autre car reprend la ligne 12, au loin, vingt secondes plus tard au plus tôt (autocar.js : LigneCar). */
const carProche = () => quartier.carProche(joueur.pos.x, joueur.pos.z);
function prendreCar(c) {
  if (gestes.actif) return;
  const L12 = c.car, m = modeleCar(c.garee ? 18 : 12);
  m.girouette(2); finir(m.groupe);
  const v = creerVehicule('car', m, c.garee ? quartier.retirerCar18(col, monde.parvis4.ao) : { x: L12.x, z: L12.z, h: L12.h }, posteDe(m));
  v.ligne = c.garee ? 18 : 12; // (sa girouette, sa livrée ; la sauvegarde : instantaneMonde)
  veh = v; tr = v.p; tm = v.m;
  ctrl.relacher();
  const monter = () => auVolant(v);
  if (c.garee) { gestes.lancer(gestes.etapesMonter(v, monter)); return; }
  // son conducteur passe dans celui qu'on conduit, à sa place, les portes comme elles étaient ; ses passagers aussi (ils
  // descendent ensuite, un à un : quartier.js, preter)
  const p = L12.conducteur, G = p.m.groupe;
  m.ouvrir(L12.ouv);
  m.caisse.add(G); G.position.copy(m.siege); G.rotation.set(0, 0, 0);
  p.poste = v.poste; p.volant = 0; p.regard = null; p.pos.set(L12.x, 0, L12.z); p.sync(0, temps);
  quartier.preter(L12, m, jeu.wtf);
  let libre = false, debout = false, tLibre = 0;
  if (jeu.wtf) {
    // mode WTF : on va jusqu'à sa porte, on l'ouvre, il en tombe ; on monte une fois qu'il s'est relevé et écarté
    gestes.lancer([
      ...gestes.versMontee(v), gestes.portiere(v, 1),
      { action: () => conducteurDescend(p, v, () => { libre = true; }, () => { debout = true; }, true, REPLIQUES_CAR) },
      { maj: (dt, t, u, T) => { gestes.immobile(dt, t); if (debout && !tLibre) tLibre = T; return (tLibre && T > tLibre + 0.4) || T > 8; } },
      ...gestes.etapesMonter(v, monter, true),
    ]);
    return;
  }
  // sinon il descend, nous laisse la porte ouverte et s'écarte ; puis on monte
  conducteurDescend(p, v, () => { libre = true; }, undefined, true, REPLIQUES_CAR);
  gestes.lancer([
    { maj: (dt, t, u, T) => { gestes.immobile(dt, t); return (libre && T > 0.6) || T > 8; } },
    ...gestes.etapesMonter(v, monter),
  ]);
}
/* ------------------------------------------------------------------ les vélos (Teddy, 28/11/2026 : « permettre au personnage
   de prendre et faire du vélo, tous les vélos »)
   À pied, tout près : un vélo garé (velos.js : GARES ; il disparaît du décor, un vélo qui roule le remplace, à sa place et
   dans sa pose), ou celui d'un cycliste arrêté devant nous (il nous le prête et s'en va à pied ; en mode WTF, on le lui
   vole). Il devient un véhicule du joueur (VeloJoueur) : on le relève, on l'enfourche ; on en descend comme d'un autre
   véhicule (la béquille, ou couché sur le côté) ; on le reprend (« Monter sur le vélo »). Un vélo laissé, un véhicule le
   pousse (il glisse : VELOS_J, glisser). */
const VELOS_J = [];
function veloProche() {
  const g = gareProche(joueur.pos.x, joueur.pos.z);
  if (g) return { gare: g, x: g.x, y: g.y, z: g.z };
  const c = velos.empruntable(joueur.pos.x, joueur.pos.z);
  return c ? { cycliste: c, x: c.x, y: c.y, z: c.z } : null;
}
function prendreVelo(s) {
  if (gestes.actif) return;
  let v;
  if (s.gare) {
    const G = s.gare;
    prendreGare(G, col);
    const m = modeleVelo(G.genre, G.couleur, { panier: G.o.panier, selle2: G.o.selle2 }, true);
    v = creerVehicule('velo', m, { x: G.x, z: G.z, h: G.h }, null, VeloJoueur);
    v.p.poser(G);
    v.gare = GARES.indexOf(G); // (d'où il vient : la sauvegarde l'efface du décor à la reprise, instantaneMonde)
  } else {
    const r = velos.ceder(s.cycliste, jeu.wtf);
    v = creerVehicule('velo', r.m, { x: r.x, z: r.z, h: r.h }, null, VeloJoueur);
    v.p.poser(r);
  }
  VELOS_J.push(v);
  monter(v);
}
function agir() {
  if (taille.actif) { taille.agir(); return; } // (devant le cep : E coupe le bois choisi)
  if (travaux.actif) { travaux.agir(); return; } // (un travail du domaine en cours : E valide le choix, travaux.js)
  if (mise.jeu && etat === 'jeu' && mise.toucher()) return; // (mission 6 : « Stop ! », « La retirer ! », pendant la scène)
  if (manege.tour) { manege.agir(); return; } // (sur le manège : E, descendre)
  if (tel.ouvert || pc.ouvert || jeu.finVue || etat !== 'jeu' || joueur.service || gestes.actif) return; // pas pendant un geste
  if (rencontres.agir()) return; // (on nous pose une question : E, la première réponse ; rencontres.js)
  if (joueur.danse) { joueur.danse = null; return; } // (la soirée : on arrête de danser)
  if (chariots.tenu) { chariots.lacher(); return; } // (un chariot du Grand Panier dans les mains : on le lâche d'abord)
  if (chatPorte()) { actionChat('poser', chatPorte()); return; } // (le chat dans les bras : on le pose d'abord)
  // mission 4 : prendre le portable du bureau, le poser à la table de la caisse, tenir la caisse ; le portable dans les
  // mains, on ne fait rien d'autre que passer une porte (le poser d'abord)
  if (portesOuvertes.actif) {
    if (presPortable()) { portesOuvertes.prendrePortable(); return; }
    if (posable()) { portesOuvertes.poserPortable(); return; }
    if (tenable()) { portesOuvertes.tenirCaisse(); return; }
    if (portesOuvertes.porte && !bureau.porteDehors && !bureau.porteDedans) { hud.dire(PM.dialogues.porteMains); return; }
    // la cour (fete.js) : ranger un objet au chai, le poser ; prendre une table sur la remorque, la poser
    if (!jeu.auVolant && !jeu.dedans) { const fa = fete.action(joueur.pos); if (fa) { ctrl.relacher(); fa.agir(); return; } }
    if (fete.mains) { hud.dire(PM.dialogues.mainsPrises); return; }
  }
  if (bureau.agir()) return; // la porte, le chèque, le portable (bureau.js)
  if (solu.agir()) return; // la porte d'entrée de Solumatic (solumatic.js)
  if (caveT.agir()) return; // la cave de tuffeau (caves.js)
  if (!jeu.auVolant && !jeu.dedans && manege.agir()) return; // le manège de la place (manege.js)
  if (!jeu.auVolant && !jeu.dedans && souterrain.agir()) return; // les Caves du domaine, la galerie murée (souterrain.js, galerie.js)
  if (eglise.agir()) return; // l'église : la porte, un lumignon, un banc (eglise.js)
  if (habillage.echantillonProche) { habillage.prendreEchantillon(); return; } // mission 3 : le carton ouvert du chai
  if (mise.offre) { mise.agir(); return; } // mission 6 : les matières sèches, le vin, le camion, le tuyau, la pompe
  if (vrac.pompeProche) { vrac.remplir(); return; } // mission 5 : la pompe à vin
  if (jeu.auVolant && !jeu.dedans && souterrain.agirPorte()) return; // (la télécommande du portail des Caves)
  if (jeu.auVolant) { if (Math.abs(tr.v) < 1.5) descendre(); return; }
  if (travaux.offre && travaux.agir()) return; // un travail du domaine, le tableau du chai (travaux.js)
  if (verres.servable) { verres.servir(verres.servable); return; }
  if (restos.presentable) { restos.presenter(restos.presentable); return; } // un restaurateur du coin
  if (dansable()) { danser(); return; } // la soirée des portes ouvertes : sur la piste (avant la porte de la maison, toute proche)
  if (maison.agir()) return; // la porte de la maison du domaine, son lit : on y dort (maison.js ; pas pendant la fête : mission4.js)
  if (chien.caressable(joueur.pos)) { caresser(); return; }
  { const ch = !jeu.auVolant && avecChat() && chatPrenable(joueur.pos); if (ch) { actionChat('prendre', ch); return; } }
  if (!jeu.dedans && chariots.agir(joueur, jeu.minutes)) { ctrl.relacher(); return; } // (le pousser, le relever, en prendre un à l'abri)
  const v = vehiculeProche();
  if (v) { monter(v); return; }
  const vl = !jeu.dedans && veloProche();
  if (vl) { prendreVelo(vl); return; }
  const vc = voitureProche();
  if (vc) { prendreVoiture(vc); return; }
  const vb = !jeu.dedans && carProche();
  if (vb) { prendreCar(vb); return; }
  if (taille.cep) { taille.commencer(); return; } // dans un rang du domaine : tailler le cep devant soi (taille.js)
  rencontres.agir(true); // (à la manette, rien d'autre à faire ici : parler à qui est là)
}
// Caresser le chien (chien.js, gestes.js) : on s'agenouille près de lui ; une réplique dans une bulle (son propre tirage)
function caresser() { ctrl.relacher(); succes.compter('caresses'); gestes.caresser(chien, () => hud.bulle(chien.etqJ, CHIEN.caresse[Math.floor(chien.rnd() * CHIEN.caresse.length)], 2.6)); }
// Le chat (chat.js) : le caresser (agenouillé, ou debout s'il est sur le muret), le prendre dans les bras juste après (il se
// laisse faire), le poser devant soi
const TENIR_CHAT = new THREE.Vector3(0, 1.15, 0.25), placeChat = { x: 0, z: 0, h: 0 }, ptChat = new THREE.Vector3();
const repliqueChat = (ch, quoi) => { const L = ch.txt[quoi]; return L[Math.floor(ch.rnd() * L.length)]; };
let chatParle = false; // (dans les bras : ce qu'on lui dit en le caressant, une fois)
const CHAT_ETQ_S = 3.5; // (dans les bras, « Poser le chat » au-dessus de la tête, ces secondes-là ; la réplique vient à 4 s)
function actionChat(ac, chat) {
  ctrl.relacher();
  const o = chat.porteur;
  if (ac === 'prendre') {
    if (o.parent !== joueur.m.groupe) { joueur.m.groupe.add(o); o.scale.setScalar(1 / joueur.m.echelle); }
    chat.debutPrise(joueur.pos.x, joueur.pos.z, placeChat);
    gestes.lancer([...gestes.allerA(() => placeChat, () => placeChat.h), gestes.prendreObjet(o, w => chat.centre(w), TENIR_CHAT, () => { chat.prise(); if (chat !== chatte) succes.gagner('chat'); }, 0.8),
      { action: () => chat.c.dire(repliqueChat(chat, 'bras')) }], () => {});
    return;
  }
  // poser : devant soi, au sol (ou sur le muret, si l'on est contre)
  const h = joueur.h, x = joueur.pos.x + Math.sin(h) * 0.45, z = joueur.pos.z + Math.cos(h) * 0.45;
  gestes.lancer([gestes.poserObjet(o, w => w.set(x, relief.sol(x, z) + 0.11, z), () => { chat.x = x; chat.z = z; chat.pose(); }, 0.8)], () => {});
}
const proj = new THREE.Vector3();
function toucher(tp) {
  if (taille.actif) { taille.toucher(tp, largeur, hauteurE); return; } // (devant le cep : on touche le bois à couper)
  if (travaux.actif) { travaux.toucher(tp); return; } // (un travail du domaine : on touche ses étiquettes)
  if (mise.jeu && mise.toucher()) return; // (mission 6 : toucher n'importe où, c'est « Stop ! » ou « La retirer ! »)
  if (manege.tour && !tel.ouvert) { const e = manege.etq.el, q = e.getBoundingClientRect(); if (!e.hidden && tp.x > q.left - 12 && tp.x < q.right + 12 && tp.y > q.top - 12 && tp.y < q.bottom + 12) manege.agir(); else if (manege.tour.assis) manege.changer(); return; } // (sur le manège : l'étiquette descend, ailleurs on change de vue)
  if (tel.ouvert || pc.ouvert || gestes.actif) return;
  // (01/01/2027) Le bandeau de la radio : une tape courte dessus change de station ou la coupe, comme avant. Il ne prend
  // plus le doigt : au téléphone tenu debout il sort sous le pouce, à l'instant où le jeu dit « Doigt posé : on avance » ;
  // le doigt posé dessus ne faisait pas avancer, et coupait la radio en se levant.
  { const b = $('radio'); if (jeu.auVolant && veh.genre !== 'velo' && b.classList.contains('vu')) { const r = b.getBoundingClientRect(); if (tp.x > r.left && tp.x < r.right && tp.y > r.top && tp.y < r.bottom) { son.jouer('tap'); jeu.basculerRadio(); return; } } }
  if (rencontres.toucher(tp)) return; // (« Parler », une réponse, la bulle de qui parle : rencontres.js)
  for (const e of ETQ_ACTION) {
    if (e.el.hidden) continue;
    const r = e.el.getBoundingClientRect();
    if (tp.x > r.left - 12 && tp.x < r.right + 12 && tp.y > r.top - 12 && tp.y < r.bottom + 12) { agir(); return; }
  }
  // le chat dans les bras, son étiquette partie : toucher le personnage (ou le chat) le pose
  const tenu = chatPorte();
  if (tenu && !jeu.auVolant && avecChat() && !joueur.service) {
    proj.set(joueur.pos.x, joueur.pos.y + 1.15, joueur.pos.z).project(camera);
    const sx = (proj.x + 1) / 2 * largeur, sy = (1 - proj.y) / 2 * hauteurE;
    if (proj.z < 1 && Math.hypot(sx - tp.x, sy - tp.y) < 110) { agir(); return; }
  }
  const v = !jeu.auVolant && !jeu.dedans && !joueur.service && vehiculeProche();
  if (!v) return;
  proj.set(v.p.pos.x, 1.6, v.p.pos.z).project(camera);
  const sx = (proj.x + 1) / 2 * largeur, sy = (1 - proj.y) / 2 * hauteurE;
  if (proj.z < 1 && Math.hypot(sx - tp.x, sy - tp.y) < 95) monter(v);
}

/* ------------------------------------------------------------------ boucle */
let etat = 'accueil', temps = 0, tSon = 0, petSon = 0, pasPrec = 0, tEtq = 0, largeur = 1, hauteurE = 1;
let camLibre = false, minuteAff = -1;
const DANGER = { x: 0, z: 0, v: 0, h: 0, wtf: false };
// le passant en p touche-t-il le véhicule e (l'un de ses deux cercles, à la distance où l'on repousse un passant :
// sinon le pare-chocs le pousserait devant lui sans jamais l'atteindre) ?
function sousVehicule(e, p) {
  const ax = Math.sin(e.h), az = Math.cos(e.h);
  for (const off of e.d.off) if (Math.hypot(p.x - e.pos.x - ax * off, p.z - e.pos.z - az * off) < e.d.r + 0.36) return true;
  return false;
}
// les véhicules du joueur, même garés, sont des obstacles : on repousse un cercle (x, z, r) hors de leurs deux cercles
// (appelé pour chaque passant à chaque image : un véhicule loin du cercle est écarté avant tout calcul d'angle)
function horsDesVehicules(p, r) {
  fete.pousser(p, r); // (le chariot de la mairie, pendant son voyage)
  chocs.repousser(p, r); // (une voiture lâchée par un choc, qui glisse : chocs.js)
  for (let i = 0; i < VEHICULES.length; i++) {
    const e = VEHICULES[i].p, lim = 2.4 + e.d.r + r;
    if (Math.abs(p.x - e.pos.x) > lim || Math.abs(p.z - e.pos.z) > lim || relief.autreEtage(p.x, p.z, p.y, e.pos.y)) continue; // (l'un sur la colline, l'autre dans le tunnel de la Garenne, dessous)
    const ax = Math.sin(e.h), az = Math.cos(e.h);
    for (const off of e.d.off) {
      const cx = e.pos.x + ax * off, cz = e.pos.z + az * off;
      const dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz, R = e.d.r + r;
      if (d2 < R * R) { const d = Math.sqrt(d2) || 0.001; p.x = cx + dx / d * R; p.z = cz + dz / d * R; }
    }
  }
}
// Sauter (Teddy, 18/12/2026 : « on peut enjamber maintenant les barrière, clotures à pied et sauter. (espace) » ; saut.js) :
// à pied seulement (au volant, espace et RB restent le frein à main), dehors (pas dans un bâtiment : plafonds, escaliers),
// les mains libres (rien dans les bras : cartons, chèque, chat, portable ; pas de chariot tenu), hors d'un geste, d'un
// écran, d'une danse, d'un service, d'un banc. Enjamber en avançant contre : joueur.sauteur (réglé à chaque image), et
// avec quelque chose dans les bras, seulement ce qui se passe d'un grand pas (saut.js : H_PAS).
function sauterJ() {
  if (etat !== 'jeu' || jeu.auVolant || jeu.dedans || gestes.actif || tel.ouvert || pc.ouvert || jeu.finVue || !$('fin').hidden) return;
  if (joueur.service || joueur.danse || joueur.assis || joueur.porte || chariots.tenu || eglise.assis) return;
  joueur.bondir(col);
}
function geneSaut(x, z, xb, zb) {
  for (const ch of chats) if (!ch.porte && (Math.hypot(ch.x - x, ch.z - z) < 0.8 || Math.hypot(ch.x - xb, ch.z - zb) < 0.7)) return true;
  return Math.hypot(chien.x - x, chien.z - z) < 0.9 || Math.hypot(chien.x - xb, chien.z - zb) < 0.9;
}

// Le joueur à pied, repoussé hors de ce qui bouge : appelé par son update (pieton.js : pousser), après ses collisions et
// avant sa vitesse réelle et son dessin (Teddy, 09/12/2026 : « le personnage qui tremble quand on court » ; repoussé
// après l'update, il était dessiné dans la voiture et courait sur place)
function pousserJoueur(p, dt) {
  horsDesVehicules(p.pos, p.r);
  if (att.attelee) att.pousser(p.pos, p.r);
  horsDesVoitures();
  velos.pousser(p.pos, p.r); // (on ne traverse pas un vélo)
  if (jeu.dedans === 'solumatic') solu.pousser(p.pos, p.r); // (ni ceux des bureaux de Solumatic, debout ou en marche : solumatic.js)
  // (le car de la ligne 12, arrêté sur la départementale : quartier.js le refait après avoir fait rouler ses cars, pour un
  // car qui avance sur le personnage ; seul, il le repoussait après coup, et l'on courait sur place, dessiné dans le car)
  for (const car of quartier.cars) if (car.etat !== 'absent') quartier.repousser(car, p.pos);
  // (un chariot du Grand Panier : on le pousse en marchant dedans, ou on le tient ; il nous arrête contre un mur. Ici aussi,
  // avant le dessin : après coup, on était dessiné dans le chariot)
  if (dt !== undefined) chariots.pied(p, dt, CHARIOTS_C);
}
// À pied contre une voiture qui roule : on est repoussé (petit saut de côté si elle va vite), elle pile et klaxonne
function horsDesVoitures() {
  const j = joueur;
  for (const v of voitures) {
    for (let k = -1; k <= 1; k += 2) {
      const cx = v.x + k * 1.1 * v.sens, dx = j.pos.x - cx, dz = j.pos.z - v.z, d2 = dx * dx + dz * dz, R = 1.0 + j.r;
      if (d2 >= R * R) continue;
      const d = Math.sqrt(d2) || 0.001;
      j.pos.x = cx + dx / d * R; j.pos.z = v.z + dz / d * R;
      if (v.v > 1.5) { j.sauter(dx / d, dz / d); v.cogner(j, -dx / d, -dz / d, 0.3); }
      else if (!v.klaxon) { v.klaxon = true; son.jouer('klaxon'); hud.bulle(v.cri, 'Tût tût !', 1.6); }
    }
  }
}

/* ------------------------------------------------------------------ servir un verre de vin (verres.js)
   les passants, les figurants assis ; le prospect, le temps de la dégustation (mission.js) */
await charge.souffle();
const verres = new Verres({ jeu, hud, mission, hasard: rnd,
  candidats(f) { for (const p of passants) if (p.present) f(p.p, 2.1); for (const p of assis) if (p.m.groupe.visible) f(p, 2.5); for (const x of clients.liste) if (x.p.servable) f(x.p, 2.4); restos.candidats(f); visiteurs.candidats(f); habitants.candidats(f); travaux.candidats(f); } });
jeu.aubergisteDehors = () => clients.liste.some(x => x.id === 'auberge' && x.p.m.groupe.visible); // (restaurateurs.js : le treizième prospect n'est pas là en double)
jeu.prospectServable = on => { for (const x of clients.liste) if (x.id === 'auberge') x.p.servable = on; };
/* les rencontres (rencontres.js, 27/12/2026) : les gens vous voient, on leur parle, ils se parlent. gens(f) : tous ceux qui
   sont dehors et se voient, f(personne, passant ou null, sorte, rang, objet de son module) */
const ORDRE_MISSIONS = ['tournee', 'traitement', 'habillage', 'portes', 'vrac', 'mise']; // (l'ordre de l'histoire)
const rencontres = new Rencontres({ jeu, hud, son, camera, joueur,
  gens(f) {
    for (let i = 0; i < passants.length; i++) { const p = passants[i]; if (p.present && p.ecrase <= 0) f(p.p, p, 'bourg', i, null); }
    for (let i = 0; i < assis.length; i++) if (assis[i].m.groupe.visible) f(assis[i], null, 'assis', i, null);
    habitants.gens(f);
    for (let i = 0; i < village.gens.length; i++) { const g = village.gens[i]; if (g.present && g.p.m.groupe.visible && g.genre !== 'serveur') f(g.p, g.t && g.t.p ? g.t : null, 'chateau', i, g); }
    for (let i = 0; i < quartier.gens.length; i++) { const g = quartier.gens[i]; if (g.present && g.p.m.groupe.visible && (g.genre !== 'voyageur' || g.etat === 'attend')) f(g.p, g.t && g.t.p ? g.t : null, 'varennes', i, g); }
    for (let i = 0; i < clients.liste.length; i++) { const x = clients.liste[i]; if (x.etat === 'dehors' && x.p.m.groupe.visible && !x.p.servable) f(x.p, null, 'client', i, x); }
    for (let i = 0; i < cooperative.gens.length; i++) { const o = cooperative.gens[i]; if (o.p.m.groupe.visible && !o.p.assis && !o.p.conduite) f(o.p, null, 'coop', i, o); }
  },
  enJeu: () => etat === 'jeu' && !isoles && !jeu.dedans && !photo.actif, geste: () => gestes.actif,
  vehicule: () => (jeu.auVolant ? tr : null), genre: () => veh.genre,
  // (une mission derrière nous dans la partie en cours : avant celle qui court dans l'ordre de l'histoire, ou celle-ci finie
  // (rentrer dormir, le domaine à soi) ; le jeu libre : la tournée de la veille seule ; les portes ouvertes : mission4.js)
  faite: id => { const k = ORDRE_MISSIONS.indexOf(id), n = ORDRE_MISSIONS.indexOf(jeu.enCoursId); return k < n || (k === n && ['dodo', 'libre'].includes(enCours().etape)); }, portes: () => portesOuvertes,
  gagnees: () => SAUVE.gagnees, mission: () => (mise.actif ? 'mise' : vrac.actif ? 'vrac' : portesOuvertes.actif ? 'portes' : habillage.actif ? 'habillage' : traitement.actif ? 'traitement' : 'tournee'),
  chat: () => (chat.porte ? 'chat' : chatte.porte ? 'chatte' : null), bete: i => (i === 0 && chien.g.visible ? chien : null), renverses: () => mobilier.stats.renverses,
  heros: () => choixHeros, garder: () => !SAUVE.fige, manette: () => ctrl.manette });
// la taille de la vigne (taille.js) : à pied dans un rang du domaine, « Tailler » sur le cep devant soi ; une activité libre
await charge.souffle();
const taille = new Taille({ jeu, hud, monde, gestes, col, ctrl, cam, camera, scene, emettre, sol: relief.sol, ego: () => (jeu.auVolant ? tr.pos : joueur.pos), libre: () => !tel.ouvert && !pc.ouvert && etat === 'jeu' });
ETQ_ACTION.push(taille.etq);
// les travaux du domaine (travaux.js) : des missions annexes, au chai, dans les vignes, dans la cour ; jamais en travers de
// la mission en cours (stable), ni dans la cour pendant les portes ouvertes (cour)
const travaux = new Travaux({ taille, jeu, hud, monde, gestes, col, ctrl, cam, camera, scene, emettre, verres, sol: relief.sol, libre: () => !tel.ouvert && !pc.ouvert && etat === 'jeu' && !jeu.finVue,
  // (le jeu libre, 31/12/2026 : aucune mission ne court, la tournée est à l'étape « libre », que mission.stable ne compte pas
  // (il sert aussi à sauver) : les travaux n'y étaient jamais proposés ; seuls un bon, un chèque, un appel les retiennent)
  stable: () => { const M = enCours(); return (M.stable || M.etape === 'debut' || (jeu.libre && M === mission && M.etape === 'libre' && !M.attenteBL && !M.attenteCheque && !M.appelEnCours)) && !chai.auChai; }, cour: () => portesOuvertes.actif && !portesOuvertes.range && portesOuvertes.materiel !== 'aucun', vehicule: g => VEHICULES.find(v => v.genre === g) || null,
  enJeu: () => etat === 'jeu', tabacOuvert: () => ouvertLe(jeu.minutes, 'tabac'), payer: e => { jeu.ventes += e; hud.argent(jeu.ventes); }, pousser: (p, r) => horsDesVehicules(p, r) });
jeu.travaux = travaux; jeu.taille = taille; ETQ_ACTION.push(travaux.etq); // (jeu.taille : le tableau du chai, la jauge du carnet)
const bilan = new Bilan({ jeu, restos, mission, travaux, taille }); // (le bilan du soir : bilan.js ; dormir)

// les actions (touche E, téléphone, son, radio, échap) et les touchers courts sur l'écran
function lireEntrees() {
  if (bilan.ouvert) { if (ctrl.actions.includes('agir')) bilan.fermer(); ctrl.actions.length = 0; ctrl.touchers.length = 0; return; } // (le bilan du soir : A le passe)
  if ($('ma-partie').open || $('a-propos').open || demo.ouverte) { ctrl.actions.length = 0; ctrl.touchers.length = 0; return; } // (la manette n'agit pas derrière « Ma partie » ni « À propos »)
  if (travaux.tableauOuvert) { travaux.manetteTableau(ctrl.actions, ctrl); ctrl.actions.length = 0; ctrl.touchers.length = 0; return; } // (le tableau des travaux, devant soi)
  if (solu.borneOuverte) { solu.accueil.manette(ctrl.actions, ctrl); ctrl.actions.length = 0; ctrl.touchers.length = 0; return; } // (la borne de Solumatic, devant soi : solumatic-visite.js)
  for (const a of ctrl.actions) {
    if (a === 'agir' && !$('fin').hidden) $('continuer').click(); // (le bouton A de la manette sur la carte de fin ; E et Entrée : controles.js)
    else if (a === 'agir') agir();
    else if (a === 'tel' && $('fin').hidden && !pc.ouvert && !manege.tour) tel.basculer();
    else if (a === 'gps') sortirGps();
    else if (a === 'son') son.basculer();
    else if (a === 'radio' && jeu.auVolant && veh.genre !== 'velo' && !tel.ouvert && !pc.ouvert) jeu.basculerRadio(); // (au volant seulement, comme le bandeau : à pied, R la coupait sans rien montrer ; pas de radio à vélo)
    else if (a === 'echap' && tel.ouvert && mission.peutFermer()) tel.fermer();
    else if (a === 'echap' && pc.ouvert) pc.lever(); // (se lever : le bureau du chai, ou la table de la caisse)
    else if ((a === 'echap' || a === 'sauter') && taille.actif) taille.quitter(); // (devant le cep : on range le sécateur)
    else if (a === 'echap' && souterrain.vie.tour) souterrain.vie.quitter(); // (le petit train des Caves : on redescend)
    else if (a === 'echap' && manege.tour) manege.descendre(); // (le manège : on descend)
    else if (a === 'echap' && travaux.actif) travaux.quitter(); // (un travail du domaine : on arrête)
    else if (a === 'sauter') sauterJ();
    else if (a === 'parler' && etat === 'jeu' && !tel.ouvert && !pc.ouvert && !gestes.actif && !joueur.service) rencontres.parler(); // (F : rencontres.js)
  }
  ctrl.actions.length = 0;
  for (const tp of ctrl.touchers) toucher(tp);
  ctrl.touchers.length = 0;
}

// Au volant. Au doigt : doigt posé = on avance. Sur l'itinéraire de la mission, le véhicule le suit tout seul (vitesse
// réglée, arrêt à destination : pilote.js). Glisser sur le côté : on tourne soi-même ; vers le bas : freiner, puis
// reculer ; vers le bas et sur le côté, lancé : frein à main (dérapage) ; vers le haut : un peu plus vite ; doigt levé :
// on s'arrête en douceur. Au clavier et à la manette : à la main.
// (dernier : faux pour les pas de conduite en plus d'une image accélérée : le personnage, les effets et le son ne se
// calculent qu'une fois par image)
// Le bon véhicule (Teddy, 26/11/2026 : « guider sur les véhicules à prendre pour faire certaines missions, sinon ça peut
// devenir complexe, l'enjambeur tout ça ») : la mission en cours dit celui que demande l'étape (vehiculeVoulu : un genre,
// une liste, ou le véhicule où sont les cartons, et pourquoi) ; à pied ou dans un autre, jeu.guide : la balise va sur le
// plus proche de ceux qui conviennent (son nom, l'itinéraire jusqu'à lui), l'objectif dit lequel, où et pourquoi, une
// phrase le rappelle une fois par étape (loin de lui à pied, ou en montant dans un autre)
let guideIt = null, guideDit = '', tGuide = 0;
// (01/01/2027) à pied, le véhicule du domaine que demande la mission est à bonPres mètres (1e9 : aucun) : tout près de lui, dans
// la cour, une voiture garée ne se propose plus que si l'on va jusqu'à elle (voitureProche) ; avant, « Prendre la voiture »
// s'affichait en passant, pendant qu'on cherchait le van
let bonPres = 1e9;
jeu.garerACote = (pts, P) => garerACote(pts, P); // (mission3.js : au bureau du chai en van)
// (31/12/2026) Au volant d'un autre véhicule, on ne se gare pas devant celui qu'il faut : la conduite assistée s'arrêtait à
// 4,2 m de lui, dans l'axe par où il sort (le van dans l'ouverture du hangar, devant l'enjambeur : monté dans l'enjambeur,
// le doigt posé, rien ne bougeait jusqu'au dernier recours). On quitte l'itinéraire une douzaine de mètres avant lui et
// l'on se range sur le côté : une place libre (ni mur, ni véhicule), hors de l'itinéraire (c'est par là qu'il sortira),
// pas devant un autre véhicule du domaine. Rend { route, arret } (l'arrêt un peu plus loin que la place : la conduite
// assistée s'arrête à 4,2 m de lui), ou null (pas de place : comme avant).
const COTE = 4.6;
function garerACote(pts, P) {
  const n = pts.length; if (n < 2) return null;
  // (le long de l'itinéraire, depuis la fin : le point à d mètres et son sens)
  const cum = [0]; for (let i = n - 1; i > 0; i--) cum.push(cum[cum.length - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = cum[cum.length - 1];
  const a = d => { let k = 1; while (k < cum.length - 1 && cum[k] < d) k++; const i = n - 1 - k, A = pts[i], B = pts[i + 1], l = cum[k] - cum[k - 1] || 1, t = Math.min(1, Math.max(0, (cum[k] - d) / l)); return { i, x: A[0] + (B[0] - A[0]) * t, z: A[1] + (B[1] - A[1]) * t, ux: (B[0] - A[0]) / l, uz: (B[1] - A[1]) / l }; };
  const libre = (x, z, h) => {
    const s = Math.sin(h), c = Math.cos(h), y = relief.sol(x, z);
    if (relief.autreEtage(x, z, y, tr.pos.y)) return false;
    for (const o of tr.d.off) if (col.resoudre(V_ESQ.set(x + s * o, 0, z + c * o), tr.d.r + 0.25, false, y)) return false;
    for (const o of VEHICULES) {
      if (o === veh) continue;
      const q = o.p.pos, dx = x - q.x, dz = z - q.z, so = Math.sin(o.p.h), co = Math.cos(o.p.h), lo = dx * so + dz * co, la = dx * co - dz * so;
      if (Math.hypot(dx, dz) < 6 || (lo > 0 && lo < 16 && Math.abs(la) < 3.2)) return false; // (ni contre lui, ni devant lui)
    }
    if (att.pos && !att.attelee && Math.hypot(x - att.pos.x, z - att.pos.z) < 7) return false;
    return true;
  };
  for (const D of [12, 16, 21, 27]) {
    if (total < D + 8) break;
    const R = a(D), R0 = a(D + 7), h = Math.atan2(R.ux, R.uz);
    for (const c of [-1, 1]) { // (à droite d'abord)
      const x = R.x - c * R.uz * COTE, z = R.z + c * R.ux * COTE;
      if (Math.hypot(x - P.x, z - P.z) < 8 || ecart(pts, { x, z }) < COTE - 0.6) continue;
      if (!libre(x, z, h) || !libre((x + R0.x) / 2, (z + R0.z) / 2, h)) continue;
      const route = pts.slice(0, R0.i + 1); route.push([R0.x, R0.z], [x, z], [x + R.ux * 4.4, z + R.uz * 4.4]);
      return { route, arret: { x: x + R.ux * 4.4, z: z + R.uz * 4.4 } };
    }
  }
  return null;
}
function ouEst(v) {
  const p = v.p.pos, H = L.toits[0];
  if (p.x > H.x0 && p.x < H.x1 && p.z > H.z0 && p.z < H.z1) return GV.ou.hangar;
  if (p.x > -116 && p.x < -78 && p.z > -66 && p.z < -28) return GV.ou.cour;
  return GV.ou.loin;
}
function guider(dt) {
  const M = mission.horsActif ? mission : enCours(), w = M && M.vehiculeVoulu; // (une tournée hors tournée : mission.js, horsActif)
  jeu.guide = null; bonPres = 1e9;
  if (!w || jeu.dedans || gestes.actif || etat !== 'jeu') { guideIt = null; hud.guide(null); return; }
  const ok = v => Array.isArray(w.v) ? w.v.includes(v.genre) : typeof w.v === 'string' ? v.genre === w.v : v === w.v;
  if (jeu.auVolant && ok(veh)) { guideIt = null; hud.guide(null); return; }
  const o = jeu.auVolant ? tr.pos : joueur.pos;
  let best = null, dmin = 1e9;
  for (const v of VEHICULES) if (ok(v)) { const d = Math.hypot(v.p.pos.x - o.x, v.p.pos.z - o.z); if (d < dmin) { dmin = d; best = v; } }
  if (!best) { guideIt = null; hud.guide(null); return; }
  if (!jeu.auVolant && DOMAINE_G.has(best.genre)) bonPres = dmin;
  // l'itinéraire jusqu'à lui : refait s'il a bougé ou si l'on s'en écarte
  const P = best.p.pos;
  if ((tGuide -= dt) <= 0 || !guideIt || guideIt.v !== best) {
    tGuide = 0.5;
    if (!guideIt || guideIt.v !== best || Math.hypot(guideIt.x - P.x, guideIt.z - P.z) > 3 || ecart(guideIt.pts, o) > guideIt.e + 25) { guideIt = { v: best, x: P.x, z: P.z, pts: reseau.itineraire(o, P), e: 0 }; guideIt.e = guideIt.pts.length > 1 ? ecart(guideIt.pts, o) : 1e9; } // (e : l'écart au départ ; loin de toute route, il restait au-delà de 25 m et l'itinéraire se refaisait deux fois par seconde)
  }
  // la ligne sous l'objectif : où il est (« L'enjambeur : sous le hangar, derrière le chai ») ; une liste : chacun et où
  const raison = GV.raisons[w.raison] || PM.raisons[w.raison] || '', liste = Array.isArray(w.v) ? w.v : [best.genre];
  const ligne = liste.map(g => { const v = g === best.genre ? best : VEHICULES.find(x => x.genre === g); return v ? GV.ligne(GV.noms[g], ouEst(v)) : ''; }).filter(Boolean).join(' · ');
  if (jeu.auVolant && guideIt.cote === undefined) guideIt.cote = garerACote(guideIt.pts, P); // (au volant d'un autre : se ranger à côté, pas devant lui)
  const cote = jeu.auVolant ? guideIt.cote : null;
  jeu.guide = { v: best, lieu: P, nom: GV.balise[best.genre] || 'Véhicule', route: cote ? cote.route : guideIt.pts, arret: cote ? cote.arret : undefined, ligne };
  hud.guide(ligne);
  // une phrase, une fois par étape et par véhicule voulu : dans un autre véhicule, ou à pied loin de lui
  const cle = (M === mission ? 'm1' : M === traitement ? 'm2' : M === habillage ? 'm3' : M === mise ? 'm6' : M === vrac ? (vrac.livree ? 'm5r' : 'm5') : 'm4') + ':' + M.etape + ':' + liste.join('+');
  if (cle !== guideDit && !hud.parle && !tel.ouvert && !M.attendAnnonce && (jeu.auVolant || dmin > 15)) { // (après l'annonce du jour : mission4.js)
    guideDit = cle;
    hud.dire((jeu.auVolant ? GV.mauvais : GV.pied)(liste.map(g => GV.noms[g]).join(' ou '), raison));
  }
}
const V_ESQ = new THREE.Vector3();
// Le volant au clavier en glisse (Teddy, 01/12/2026 : « ok, on va améliorer le contrebreaquage des voitures. ») : une flèche
// est tout ou rien. Hors glisse, rien ne change (la direction a sa propre vitesse, vehicules.js). En glisse (tr.libre : la
// course de la direction ouverte, vehicules.js), le volant y va en un quart de seconde et revient en un dixième, les deux
// flèches pareil : une petite touche corrige un peu, la flèche tenue va jusqu'au bout ; changer de flèche repart de zéro.
// La manette (le stick) et le doigt sont proportionnels : rien à adoucir. x : la part du clavier, -1..1 ; rend le volant
// -1..1 (même sens). (Teddy, 09/12/2026 : « pour le drift, tu vas pas contrebraquer automatiquement, tu vas laisser le
// jouer faire. » : la flèche de contre-braquage ne commence plus en douceur selon la glisse, sa taille ou sa vitesse ;
// c'est le joueur qui dose, à la touche.)
let volantClavier = 0;
// au doigt, le mode sport : le manche poussé vers le haut au-delà de cette part de son rayon (à pied, on court au-delà de
// 0,82 : pieton.js ; au volant, « un peu plus vite » commence à 0,4)
const SPORT_DOIGT = 0.85;
// (la bulle du joueur à vélo après un choc : conduire)
let criVelo = null;
// Coincé pour de bon (pilote.js : Secours) : un fondu au noir, le véhicule (et sa remorque, droite derrière lui) reposé sur
// sa route un peu plus loin, tourné vers où il va ; Marc l'a dégagé, ou on y est arrivé tout seul. Le doigt relâché.
await charge.souffle();
const secours = new Secours();
const secoursDit = [];
function secourir(but) {
  const v = veh, route = pilote.route && pilote.route.length > 1 ? pilote.route : reseau.itineraire(tr.pos, { x: tr.pos.x + Math.sin(tr.h) * 60, z: tr.pos.z + Math.cos(tr.h) * 60 });
  const libreA = (x, z, h) => {
    const s = Math.sin(h), c = Math.cos(h), y = relief.sol(x, z);
    if (relief.autreEtage(x, z, y, tr.pos.y)) return false;
    for (const o of tr.d.off) if (col.resoudre(V_ESQ.set(x + s * o, 0, z + c * o), tr.d.r, false, y)) return false;
    if (tr.remorque && att.genee(x, z, h, AUTOS)) return false;
    // (personne ni rien d'autre à moins de quelques mètres, de l'avant du véhicule à l'arrière de la remorque)
    const L0 = tr.remorque ? -11 : -4, pres = (p, m) => { const dx = p.x - x, dz = p.z - z, lo = dx * s + dz * c, la = dx * c - dz * s; return lo > L0 - m && lo < 5 + m && Math.abs(la) < 1.4 + m; };
    for (const o of AUTOS) if (pres(o, o.demiCar ? 7 : 2)) return false;
    for (const o of VEHICULES) if (o !== v && pres(o.p.pos, 2)) return false;
    for (const p of passants) if (p.present && pres(p.p.pos, 0.4)) return false;
    return true;
  };
  const P = secours.place(route, tr.pos, but, libreA);
  if (!P) return false;
  tr.v = tr.vT = 0; // (01/01/2027 : le doigt n'est plus relâché : resté posé, il reprend la route après le fondu ; avant, le véhicule restait arrêté tant qu'on ne l'avait pas levé puis reposé, et rien ne le disait)
  gestes.lancer(jeu.vracMonde.fondu(() => {
    tr.placer(P.x, P.z, P.h); if (tr.remorque) att.aligner();
    pilote.demi = null; pilote.i = -1; secours.raz(); joueur.sync(0, temps); cam.yaw = P.h; cam.pret = false;
  }), () => {
    // (ce qu'on en dit, jamais deux fois de suite la même chose)
    const T = tr.remorque && ouvert(jeu.minutes, 'domaine') ? SECOURS.marc : SECOURS.seul;
    let i = Math.floor(Math.random() * T.length); if (T[i] === secoursDit[0]) i = (i + 1) % T.length;
    secoursDit[0] = T[i]; hud.dire([T[i]]);
  });
  jeu.secouru = (jeu.secouru || 0) + 1;
  return true;
}
function auClavier(x, dt) {
  const g = tr.libre || 0;
  if (x === 0) volantClavier -= Math.sign(volantClavier) * Math.min(Math.abs(volantClavier), 10 * dt);
  else { if (x * volantClavier < 0) volantClavier = 0; volantClavier += Math.max(-4 * dt, Math.min(4 * dt, x - volantClavier)); }
  return x + (volantClavier - x) * g;
}
function conduire(dt, dtm, dernier = true) {
  let gaz = 0, braq = 0, fm = false;
  const libre = !tel.ouvert && !pc.ouvert && !jeu.finVue;
  const M = enCours(), G = NAV || jeu.guide; // (le GPS d'abord : gps.js)
  if (gps.halte && ctrl.id === null) gps.halte = false;
  pilote.dt = dtm; // (ses délais et ses décalages suivent le temps de l'image : pilote.js)
  pilote.prendre(G ? G.route : (mission.horsActif ? mission : M).route); // (dans le mauvais véhicule : vers le bon ; une tournée hors tournée : mission.js)
  jeu.pilote = false;
  // mission 2 : l'enjambeur engagé dans un rang fait toute la parcelle tout seul (passages, demi-tours) ; on ne gère que
  // l'avance (Teddy, 24/11/2026) : doigt posé ou flèche du haut, il avance ; glissé vers le bas ou flèche du bas, il
  // freine ; rien, il s'arrête. Le volant (doigt de côté, flèches de côté) ne fait rien.
  const engage = M === traitement && traitement.engage && libre ? pilote.commande(tr, veh.genre, M.cible, AUTOS, col, true) : null;
  if (engage) {
    const avance = ctrl.clavier ? (ctrl.ky < 0 ? 1 : ctrl.ky > 0 ? -1 : 0) : ctrl.id !== null ? (ctrl.jy > 0.45 ? -1 : 1) : 0;
    braq = engage.braq; jeu.pilote = true;
    gaz = avance > 0 ? engage.gaz : tr.v > 0.3 ? (avance < 0 ? -1 : -0.6) : tr.v < -0.3 ? 0.6 : 0;
  }
  else if (ctrl.clavier && libre) {
    // (le clavier : ce qui n'est pas le stick de la manette ; les bancs posent ctrl.kx eux-mêmes, comme des flèches)
    gaz = -ctrl.ky; braq = -Math.max(-1, Math.min(1, auClavier(ctrl.kx - ctrl.pad.x, dtm) + ctrl.pad.x));
    // dans une parcelle du jour, la bouillie prête (mission2.js) : flèche du haut seule, le guidage suit les passages
    if (M === traitement && traitement.guidage && ctrl.ky < 0 && !ctrl.kx) { const auto = pilote.commande(tr, veh.genre, M.cible, AUTOS, col); if (auto) { gaz = auto.gaz; braq = auto.braq; jeu.pilote = true; } }
  }
  else if (ctrl.id !== null && libre) {
    const sx = ctrl.jx, sy = ctrl.jy, ax = Math.abs(sx), tourne = ax > 0.2;
    const volant = tourne ? -Math.sign(sx) * Math.pow((ax - 0.2) / 0.8, 1.2) : 0;
    if (sy > 0.45) { gaz = -Math.min(1, (sy - 0.45) / 0.4); braq = volant; if (ax > 0.5 && sy > 0.55 && (tr.v > (veh.genre === 'velo' ? 2.5 : 6) || tr.gl)) { fm = true; gaz *= 0.3; } } // frein à main : un geste franc, lancé (à vélo, dès 2,5 m/s, et tenu jusqu'au bout du dérapage : velos.js)
    // arrivé où menait le GPS, le doigt encore posé : on reste arrêté (sans guidage, le doigt posé ferait repartir tout
    // droit) ; lever le doigt ou tourner rend la main (gps.js : halte)
    else if (gps.halte && !tourne) { gaz = tr.v > 0.3 ? -0.8 : 0; braq = 0; }
    else {
      gps.halte = false;
      // (en glisse, pilote.js ne prend pas la main : le doigt au milieu, les roues droites ; 09/12/2026)
      const auto = tourne ? null : pilote.commande(tr, veh.genre, G ? G.arret || G.lieu : (mission.horsActif ? mission : M).garage || (mission.horsActif ? mission : M).cible, AUTOS, col); // (garage : rangé à côté du passage, mission3.js)
      if (auto) { gaz = auto.gaz; braq = auto.braq; jeu.pilote = true; }
      else {
        braq = volant;
        // (on ralentit pour tourner, pas en glisse : le doigt de côté y règle l'angle, l'accélérateur la tient ; Teddy,
        // 01/12/2026, le contre-braquage)
        // (le mode sport, le doigt franchement vers le haut : la croisière du véhicule en sport, kCroisiere ; vehicules.js)
        let vc = (tr.croisiere || croisiere(veh.genre)) * (tr.kCroisiere || 1) * (sy < -0.4 ? 1.35 : 1) * (1 - 0.45 * Math.abs(braq) * (1 - (tr.derive || 0))) * (tr.vignes ? 0.45 : 1);
        // (un ralentisseur devant, relief.js BOSSES : la croisière le passe au pas ; le doigt poussé vers le haut, non : on saute)
        if (sy >= -0.4 && veh.genre !== 'velo') vc = Math.min(vc, relief.vitesseBosse(tr.pos.x, tr.pos.z, Math.sin(tr.h), Math.cos(tr.h), 2.2, (tr.d.emp || 2.6) + 1.5));
        gaz = Math.max(-1, Math.min(1, (vc - tr.v) * 0.9));
        // (en glisse, le doigt poussé vers le haut tient l'accélérateur, même lancé à la vitesse de croisière : c'est lui qui
        // tient la glisse ; avant, une voiture assez puissante pour y arriver en glissant, la Vrille, levait le pied et la
        // glisse retombait d'un coup, de 34 à 5 degrés ; doigt de côté sans plus, la croisière, le pied se lève)
        if (sy < -0.4 && tr.derive > 0) gaz = Math.max(gaz, tr.derive);
      }
    }
  } else if (tactile && libre) gaz = tr.v > 0.3 ? -0.5 : 0;
  if (ctrl.fm && libre) fm = true;
  // Le mode sport (Teddy, 01/12/2026 : « tu vas aussi ajouter un mode sport dans les voitures avec le même bouton que courir
  // afin de donner du peps à tous les véhicules » ; vehicules.js : SPORT) : Maj au clavier, le clic du stick gauche à la
  // manette (controles.js), le doigt poussé franchement vers le haut, au-delà du « un peu plus vite » (la conduite assistée
  // garde la main si le doigt ne tourne pas : elle roule alors un peu plus vite, mais ne le demande jamais d'elle-même).
  // Pas dans les rangs de la mission 2 (le guidage de l'enjambeur, ses passages), ni la remorque attelée (sa cinématique).
  const m2 = M === traitement && (traitement.engage || traitement.guidage || traitement.pulverise || traitement.tArret > 0);
  const sport = libre && !m2 && !tr.remorque && (ctrl.sport || (ctrl.id !== null && ctrl.jy < -SPORT_DOIGT));
  // mission 2 : une parcelle finie, l'enjambeur s'arrête tout seul au bout (on la note avant la suivante : mission2.js)
  // (31/12/2026 : et il reste arrêté tant que le doigt, ou la flèche, n'a pas été levé : l'arrêt ne durait que 2,5 s, et
  // le doigt resté posé emmenait l'enjambeur tout droit hors de la vigne, sans balise, 50 m en 15 s)
  if (traitement.tenu && ctrl.id === null && !ctrl.ky && traitement.tArret <= 0) traitement.tenu = false;
  if (M === traitement && (traitement.tArret > 0 || traitement.tenu)) { gaz = tr.v > 0.3 ? -1 : tr.v < -0.3 ? 1 : 0; braq = 0; fm = false; }
  // (le chargement au chai fini, le doigt resté posé : jeu.charger ; levé, ou une tournée lancée : il repart)
  if (jeu.tenu) { if ((ctrl.id === null && !ctrl.ky) || mission.horsActif || (mission.etape === 'livraisons' && mission.tour.length)) jeu.tenu = false; else { gaz = tr.v > 0.3 ? -1 : tr.v < -0.3 ? 1 : 0; braq = 0; fm = false; } }
  mobilier.heurter(tr, veh.genre, dtm); // (un poteau, un panneau sur le chemin : renversé avant que le mur ne réponde, mobilier.js)
  tr.colle = att.attelee || !!tr.remorque || M === traitement || !!tr.sansSaut; // (le saut, vehicules.js : jamais avec une remorque ni pendant le traitement)
  tr.update(dtm, gaz, braq, col, AUTOS, temps, fm, sport ? 1 : 0);
  // le dernier recours (pilote.js : Secours) : coincé pour de bon, on le remet sur sa route ; pas dans les rangs (mission 2)
  if (dernier) {
    if (jeu.retenu) { jeu.retenu = false; secours.raz(); } // (sans DAE, l'attelage ne quitte pas le domaine : ce n'est pas un blocage)
    const C = G ? G.arret || G.lieu : (mission.horsActif ? mission : M).garage || (mission.horsActif ? mission : M).cible, pose = ctrl.id !== null && ctrl.jy <= 0.45;
    const veut = !libre || m2 || veh.genre === 'velo' ? 0 : jeu.pilote && pose ? (!C || Math.hypot(C.x - tr.pos.x, C.z - tr.pos.z) > 7 ? 1 : 0) : Math.abs(gaz) > 0.3 ? 2 : 0;
    if (secours.maj(dt, tr.pos, tr.v, veut, pilote.cede && !pilote.lasse, !!tr.remorque, !!pilote.demi)) secourir(C);
  }
  // (la suspension talonne, sans saut : un dos-d'âne pris trop vite, un trottoir ; un coup sourd, une petite secousse)
  if (tr.talon > 0) { const k = Math.min(1, tr.talon / 5); if (!(tr.atterri > 0) && tr.talon > 1.2 && temps - tTalon > 0.35) { tTalon = temps; son.jouer('choc'); cam.secousse = Math.max(cam.secousse, 0.1 + 0.3 * k); } tr.talon = 0; }
  if (tr.pos.z > 228) vieLoire.rouler(tr, dtm); // (il entre dans la Loire : la gerbe, le frein de l'eau ; loire.js)
  if (tr.atterri > 0) { // il retombe d'un saut : le bruit, la secousse, la poussière sous les roues
    const k = Math.min(1, tr.atterri / 6); tr.atterri = 0;
    son.jouer('choc'); cam.secousse = Math.max(cam.secousse, 0.2 + 0.6 * k);
    try { navigator.vibrate?.(30); } catch (_) { /* rien */ }
    const teinte = tr.sol === 'asphalte' || tr.sol === 'paves' ? 0x8d8a86 : UNI.uNeige.value >= 0.5 ? 0xeef1f4 : 0x9a8468; // (la poussière, ou la neige posée qu'il soulève)
    for (let i = 0, n = 4 + Math.round(10 * k); i < n; i++) emettre(tr.pos.x + (Math.random() - 0.5) * 2, tr.pos.y + 0.15, tr.pos.z + (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 4, 0.6 + Math.random() * 1.6 * k, (Math.random() - 0.5) * 4, 0.9, teinte, 0.5, 6);
    window.dispatchEvent(new CustomEvent('tg-succes', { detail: 'saut' }));
  }
  if (M === traitement) traitement.pas(dtm); // les rampes traitent les rangs qu'elles survolent
  if (!dernier) return;
  if (veh.genre === 'velo') {
    // à vélo (velos.js : la pose est posée par le vélo) ; un choc ; la roue libre qui cliquette
    joueur.pos.copy(tr.pos); joueur.sync(dtm, temps);
    if (tr.chocVu > 0.15) { son.jouer('choc'); cam.secousse = tr.chocVu * 0.6; }
    if ((tSon -= dt) <= 0) { tSon = 0.22; if (tr.roueLibre && tr.v > 1.5) son.roueLibre(0.75, tr.v); }
    tr.effetsGlisse(dtm, particules.emettre, traces); // (le dérapage : la trace, la poussière, le crissement ; velos.js)
    // après un choc (chocs.js, velos.js : reagir) : ce que dit le cycliste, une bulle au-dessus de sa tête (couché, sa tête
    // est à côté du vélo) ; tirée par Math.random (le tirage du jeu, partagé avec les passants, n'en voit rien)
    if (tr.dire) {
      const L = PAROLES_VELO[tr.dire]; tr.dire = null;
      if (!criVelo) criVelo = hud.etiquette('', 'bulle');
      if (L) hud.bulle(criVelo, L[Math.floor(Math.random() * L.length)], 2.2);
    }
    if (criVelo && criVelo.vu) { const s = Math.sin(tr.incl) * 1.9; criVelo.x = tr.pos.x + Math.cos(tr.h) * s; criVelo.y = tr.pos.y + 0.25 + Math.cos(tr.incl) * 1.9; criVelo.z = tr.pos.z - Math.sin(tr.h) * s; }
    return;
  }
  joueur.volant = tr.braq; // les mains suivent la direction
  joueur.pos.copy(tr.pos); joueur.sync(dtm, temps);
  if (tr.chocVu > 0.15) { son.jouer('choc'); cam.secousse = tr.chocVu; try { navigator.vibrate?.(40); } catch (_) { /* rien */ } }
  effets.maj(dtm, veh); // fumée, traces de dérapage, feuilles dans les vignes, gravillons
  if (UNI.uNeige.value >= 0.5) monde.hiver.roues(tr, veh.genre === 'tracteur' ? 0.5 : veh.genre === 'enjambeur' ? 0.28 : 0.24); // (les roues dans la neige posée : hiver.js)
  tSon -= dt;
  // (aussitôt, une pétarade du mode sport : avec ses flammes, vehicules.js et particules.js)
  if (tSon <= 0 || tr.pet !== petSon) { tSon = 0.1; petSon = tr.pet; son.moteur(true, tr.v, tr); }
}

// À pied : le manche (doigt, souris) et le clavier, dans le repère de la caméra ; immobile pendant qu'on sert un verre
const MARCHE = 1.6; // m/s, au clavier sans Maj
function marcher(dtm) {
  let ix = ctrl.jx + ctrl.kx, iy = ctrl.jy + ctrl.ky;
  if (tel.ouvert || pc.ouvert || !$('fin').hidden) ix = iy = 0;
  const force = Math.min(1, Math.hypot(ix, iy));
  if (eglise.assisJ(dtm, force, temps)) return; // (assis sur un banc de l'église : pousser le manche fait se lever)
  // en train de danser (la soirée des portes ouvertes) : en rythme, sur place ; on s'arrête en marchant, ou quand le bal
  // s'arrête
  if (joueur.danse) {
    if (force > 0.15 || !visiteurs.soiree || joueur.service) joueur.danse = null;
    else {
      DANSE_J.b = visiteurs.battement; DANSE_J.a += (1.05 - DANSE_J.a) * Math.min(1, dtm * 1.5);
      const mes = Math.floor(DANSE_J.b / 8);
      if (mes !== mesJ) { if (mesJ >= 0) DANSE_J.s = (DANSE_J.s + 1) % 3; mesJ = mes; }
      joueur.update(dtm, 0, 0, 0, false, col, temps);
      return;
    }
  }
  const fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw);
  let wx = fx * -iy - fz * ix, wz = fz * -iy + fx * ix;
  const wl = Math.hypot(wx, wz) || 1; wx /= wl; wz /= wl;
  // au clavier, les flèches font marcher et Maj courir ; au doigt et à la manette, on marche ou l'on court selon l'appui
  if (joueur.service) joueur.update(dtm, 0, 0, 0, false, col, temps);
  else joueur.update(dtm, wx, wz, force, ctrl.courir, col, temps, chariots.allure(force, ctrl.courir, ctrl.fleches) ?? (ctrl.fleches && !ctrl.courir ? MARCHE : undefined)); // (un chariot tenu : plus lent)
  // un pas chaque fois qu'un pied se pose (la foulée, anim.js, fait deux pas par cycle ; pas en l'air ni en enjambant) ; au
  // saut et à l'enjambée, quand un pied se pose (saut.js : evtPas, plus fort à la réception d'un saut)
  const pp = Math.floor(joueur.anim.ph * 2);
  if (pp !== pasPrec) { pasPrec = pp; if (joueur.v > 0.5 && joueur.wBond < 0.5 && !joueur.franch) son.pas(solPas(), joueur.v); }
  if (joueur.evtPas !== evtPasJ) { evtPasJ = joueur.evtPas; son.pas(solPas(), joueur.evtV); }
}
let evtPasJ = 0;
// (dans la neige posée, le pas crisse et laisse son empreinte : hiver.js)
const solPas = () => { const s = solJoueur(); return !jeu.dedans && monde.hiver.pas(joueur.pos.x, joueur.pos.z, joueur.h, joueur.pos.y) ? 'neige' : s; };
const solJoueur = () => jeu.dedans === 'solumatic' ? solu.sol(joueur.pos.x, joueur.pos.z) : jeu.dedans === 'maison' ? maison.sol(joueur.pos.x, joueur.pos.z) : jeu.dedans === 'cave' ? 'gravier' : natureSol(joueur.pos.x, joueur.pos.z, col, joueur.pos.y);

// La vie du bourg : les passants (ils s'écartent du véhicule qui arrive), les clients (ils se tournent vers vous et font
// signe ; leur affaire faite, ils rangent leurs cartons et rentrent : clients.js), les figurants assis, les verres qu'on
// boit, les voitures de la départementale
// Marc s'écarte d'un véhicule du joueur qui fonce sur lui (Teddy, 25/11/2026 : « il s'échappe si on essaie de l'écraser, en
// criant : attention aux accidents du travail, ça va te coûter cher ») : un saut de côté (clients.js le joue), le cri
function esquiver(f, dt) {
  const p = f.p;
  f.tCri = Math.max(0, (f.tCri || 0) - dt);
  if (p.etq && p.etq.vu) hud.placer(p.etq, p.pos.x, 2.25, p.pos.z, p.m.groupe.visible);
  if (!jeu.auVolant || !p.m.groupe.visible || f.etat === 'dedans' || f.etat === 'pilote' || p.sautT > 0 || Math.abs(tr.v) < 1.6) return;
  const sg = Math.sign(tr.v), fx = Math.sin(tr.h) * sg, fz = Math.cos(tr.h) * sg, rx = p.pos.x - tr.pos.x, rz = p.pos.z - tr.pos.z;
  const devant = rx * fx + rz * fz, cote = rx * fz - rz * fx;
  if (devant < 0 || devant > 3 + Math.abs(tr.v) * 0.9 || Math.abs(cote) > 2.2) return;
  // du côté où il est déjà, s'il y a la place d'atterrir (sinon de l'autre : une remorque, un mur)
  const libre = k => [1.2, 2.4].every(l => !col.resoudre(V_ESQ.set(p.pos.x + fz * k * l, 0, p.pos.z - fx * k * l), 0.34));
  let s = cote >= 0 ? 1 : -1;
  if (!libre(s) && libre(-s)) s = -s;
  p.sauter(fz * s, -fx * s);
  if (!p.etq) p.etq = hud.etiquette('', 'bulle');
  if (f.tCri <= 0) { f.tCri = 5; hud.bulle(p.etq, HABILLAGE.dialogues.marcCri, 2.8); son.jouer('erreur'); }
}
const PARVIS_C = { t: 0, minutes: 0, ego: null, aPied: true, danger: null, pousser: (p, r) => horsDesVehicules(p, r) };
const VILLAGE_C = { t: 0, minutes: 0, ego: null, aPied: true, danger: null, ecraseur: false, geste: false, obstacles: OBSTACLES };
const RESTOS_C = { t: 0, minutes: 0, ego: null, aPied: true, danger: null, pousser: (p, r) => horsDesVehicules(p, r) };
const ECOLE_C = { t: 0, minutes: 0, ego: null, danger: null, voitures: VOIT_DEP }; // (l'école : ils attendent aux passages piétons qu'aucune voiture n'arrive)
// un passant (du bourg, ou un touriste du château) : il s'écarte du véhicule qui arrive (il crie) ; en mode WTF, le
// véhicule lancé lui passe dessus, il s'aplatit (il se relève quelques secondes plus tard)
function passantVit(p, dtm, danger, ecraseur) {
  const r = p.update(dtm, danger, col, temps);
  if (r === 'releve') hud.bulle(p.cri, pick(REPLIQUES.releve), 2.2);
  else if (r) hud.bulle(p.cri, 'Hé !', 1.6);
  if (ecraseur && p.ecrase <= 0 && sousVehicule(tr, p.p.pos) && p.ecraser()) {
    son.jouer('pouet'); son.jouer('choc'); cam.secousse = Math.max(cam.secousse, 0.3); succes.compter('crepes');
    hud.bulle(p.cri, pick(REPLIQUES.ecrase), 1.4);
  }
  if (p.ecrase <= 0) { horsDesVehicules(p.p.pos, 0.34); if (att.attelee) att.pousser(p.p.pos, 0.34); }
  if (p.cri.vu) hud.placer(p.cri, p.p.pos.x, p.p.pos.y + 2.3, p.p.pos.z, true);
}
const klaxonVillage = (v, gros = false) => { son.jouer(gros ? 'klaxonCar' : 'klaxon'); hud.bulle(v.cri, 'Tût tût !', 1.6); }; // (gros : le car)
function bourg(dtm, ego) {
  if (jeu.auVolant) { DANGER.x = tr.pos.x; DANGER.z = tr.pos.z; DANGER.v = tr.v; DANGER.h = tr.h; }
  DANGER.wtf = jeu.wtf;
  const danger = jeu.auVolant ? DANGER : null, ecraseur = jeu.wtf && jeu.auVolant && Math.abs(tr.v) > 2.5 && veh.genre !== 'velo'; // (à vélo, on n'aplatit personne)
  if (!isoles) {
    horairesBourg();
    { let n = 0; for (let i = 0; i < 7 && i < passants.length; i++) if (passants[i].present) n++; son.rumeur(n / 7); } // (la rumeur de la place : ceux qui y sont)
    for (const p of passants) if (p.present) passantVit(p, dtm, danger, ecraseur);
    clients.maj(dtm, temps, ego, jeu.auVolant);
  }
  gens3.maj(dtm, temps, ego, jeu.auVolant);
  { const marc = gens3.liste[2]; if (marc) {
    // (la remorque reprise à l'imprimerie, il attend devant le chai, sur le transpalette ; le soir, il en descend et rentre
    // chez lui ; le matin, il revient, pas sous nos yeux : on est loin, ou c'est le réveil)
    const dom = ouvert(jeu.minutes, 'domaine');
    if (habillage.sms && habillage.attelee && !habillage.marc && marc.etat === 'dedans' && dom && (Math.hypot(ego.x - CHAI3.chariot.x, ego.z - CHAI3.chariot.z) > 40 || $('fondu').classList.contains('noir'))) jeu.marc.attendre();
    if (marc.etat === 'pilote' && !habillage.marc && !dom) { marc.p.outil = null; marc.etat = 'dehors'; marc.l = { x: marc.p.pos.x, z: marc.p.pos.z, h: marc.p.h }; marc.chemin = DU_CHAI; }
    jeu.marc.maj(dtm, temps);
    esquiver(marc, dtm);
  } }
  if (isoles) return; // (chez Solumatic, le bourg attend ; seuls l'œnologue, l'étiqueteur et Marc continuent : la mission 3)
  // l'agent municipal (mission 4) : seulement pendant la mission ; il charge plus vite quand on accélère la scène
  if (portesOuvertes.actif) gens4.maj(dtm * (gestes.cadre && (ctrl.id !== null || ctrl.kx || ctrl.ky) ? 3 : 1), temps, ego, jeu.auVolant);
  // la cour rangée, l'installation, le chariot de la mairie (fete.js) ; le tracteur rangé après l'installation
  if (portesOuvertes.actif || fete.etat !== 'normal') { fete.maj(dtm, temps); rangerTracteur(); }
  PARVIS_C.t = temps; PARVIS_C.minutes = jeu.minutes; PARVIS_C.ego = ego; PARVIS_C.aPied = !jeu.auVolant; PARVIS_C.danger = danger;
  parvis.maj(dtm, PARVIS_C);
  chien.maj(dtm, PARVIS_C);
  // le chat : les portes ouvertes comme le chien ; dans les bras, il saute si l'on monte, entre, ou prend autre chose
  for (const ch of chats) {
    ch.fete = chien.fete;
    if (ch.porte && (jeu.auVolant || !avecChat() || (joueur.porte !== ch.porteur && !gestes.actif))) ch.lacher();
    ch.maj(dtm, PARVIS_C);
  }
  // dans les bras, on le caresse (arrêté : anim.js) ; au bout de quelques secondes, on lui parle
  const tenu = chatPorte(), caresseChat = !!tenu && joueur.porte === tenu.porteur && !gestes.actif;
  joueur.caresseBras = caresseChat; for (const ch of chats) ch.caresseBras = caresseChat && ch === tenu && Math.abs(joueur.vr) < 0.2 ? 1 : 0;
  if (!tenu) chatParle = false; else if (caresseChat && tenu.tPorte > 4 && !chatParle) { chatParle = true; if (tenu === chat) succes.gagner('calin'); tenu.c.dire(repliqueChat(tenu, 'caresse')); }
  tonnellerie.maj(dtm, PARVIS_C);
  taille.maj(dtm, temps); // (la brouette à sarments, là où l'on a taillé : rien sinon)
  travaux.maj(dtm, temps); // (les travaux du domaine : ce qui est posé dans le monde, deux fois par seconde)
  cooperative.maj(dtm, PARVIS_C); // (rien de calculé à plus de 140 m)
  VILLAGE_C.t = temps; VILLAGE_C.minutes = jeu.minutes; VILLAGE_C.ego = ego; VILLAGE_C.aPied = !jeu.auVolant; VILLAGE_C.danger = danger; VILLAGE_C.ecraseur = ecraseur; VILLAGE_C.geste = gestes.actif;
  village.maj(dtm, VILLAGE_C, klaxonVillage);
  quartier.maj(dtm, VILLAGE_C, klaxonVillage); // (le quartier des Varennes : ses gens, le car)
  habitants.maj(dtm, VILLAGE_C); // (le Vieux Bourg et les hameaux du nord : rien de calculé loin d'eux)
  vieIlot.maj(dtm, VILLAGE_C); // (l'îlot des Vendangeurs : ilot.js)
  vieLoire.maj(dtm, camera.position, jeu.auVolant ? null : joueur); // (la Loire : les bateaux, les pas dans l'eau ; loire.js)
  vieClos.maj(dtm, VILLAGE_C); // (le Clos du Bourg : clos.js ; après les habitants, qu'il pose sur les jeux)
  servicesVie.maj(dtm, VILLAGE_C); // (les services : vitrines, croix de la pharmacie, projecteurs, ballon ; services-vie.js)
  ECOLE_C.t = temps; ECOLE_C.minutes = jeu.minutes; ECOLE_C.ego = ego; ECOLE_C.danger = danger;
  ecole.maj(dtm, ECOLE_C);
  VISITEURS_C.t = temps; VISITEURS_C.minutes = jeu.minutes; VISITEURS_C.ego = ego; VISITEURS_C.joueur = jeu.auVolant ? null : joueur; VISITEURS_C.aPied = !jeu.auVolant; VISITEURS_C.danger = danger;
  visiteurs.maj(dtm, VISITEURS_C); // (les visiteurs des portes ouvertes : portes.js)
  RESTOS_C.t = temps; RESTOS_C.minutes = jeu.minutes; RESTOS_C.ego = ego; RESTOS_C.aPied = !jeu.auVolant; RESTOS_C.danger = danger;
  restos.maj(dtm, RESTOS_C); // les restaurateurs du coin, devant leur restaurant
  MOBILIER_C.t = temps; MOBILIER_C.minutes = jeu.minutes; MOBILIER_C.ego = ego; MOBILIER_C.danger = danger; MOBILIER_C.ecraseur = ecraseur;
  mobilier.maj(dtm, MOBILIER_C); // les poteaux renversés qui tombent ; les services techniques (mobilier.js)
  grange(dtm); // la grange du moulin : la bâche qui s'envole, les vantaux qui s'ouvrent (la Vrille, plus haut)
  PIETONS.length = 0; for (const p of passants) if (p.present) PIETONS.push(p.p); for (const g of village.gens) if (g.genre === 'touriste') PIETONS.push(g.p); habitants.pietons(PIETONS);
  VELOS_C.t = temps; VELOS_C.minutes = jeu.minutes; VELOS_C.ego = ego; VELOS_C.joueur = jeu.auVolant || ego === LOIN ? null : joueur; VELOS_C.conduit = jeu.auVolant ? tr : null; VELOS_C.wtf = jeu.wtf;
  velos.maj(dtm, VELOS_C);
  AUTOS.length = 0; for (const v of voitures) AUTOS.push(v); for (const v of village.voitures) AUTOS.push(v); for (const c of velos.cyclistes) if (c.actif) AUTOS.push(c);
  VOIT_DEP.length = 0; for (const v of voitures) VOIT_DEP.push(v); for (const c of quartier.cars) if (c.sens && c.x < 1e5) VOIT_DEP.push(c);
  for (const o of ecole.obstacles) if (o.x < 1e5) AUTOS.push(o);
  for (const v of quartier.autos) if (v.x < 1e5) AUTOS.push(v);
  // les chariots du Grand Panier : poussés par ce qui roule, par nous à pied ; l'employé ; ceux près du véhicule qu'on
  // conduit, dans AUTOS (poussables : vehicules.js heurter les pousse, la conduite assistée passe au pas)
  { const X = CHARIOTS_C; X.t = temps; X.minutes = jeu.minutes; X.joueur = joueur; X.aPied = !jeu.auVolant; X.vehicules = VEHICULES; X.autos = AUTOS; X.conduit = jeu.auVolant ? tr : null; X.danger = danger; X.ecraseur = ecraseur; X.geste = gestes.actif; X.dedans = !!jeu.dedans;
    chariots.maj(dtm, X); for (const o of chariots.autos(X.conduit)) AUTOS.push(o); }
  if (souterrain.vie.livraisons) for (const v of souterrain.vie.livraisons.autos) if (v.x < 1e5) AUTOS.push(v); // (les tracteurs des Caves)
  for (const v of cooperative.autos) if (v.x < 1e5) AUTOS.push(v); // (le tracteur de la CUMA, le chariot de la coopérative)
  for (const p of assis) { if (!p.m.groupe.visible) continue; p.sync(dtm, temps); if (p.etq && p.etq.vu) hud.placer(p.etq, p.m.groupe.position.x, 1.9, p.m.groupe.position.z, true); }
  verres.maj(dtm, temps);
  rencontres.maj(dtm, temps, ego); // (les regards, les saluts, la rencontre en cours, les causettes : rencontres.js ; après tous ceux qu'elle anime)
  OBSTACLES[0] = ego;
  bornes.maj(dtm);
  if (pretes.qui) hud.placer(pretes.etq, pretes.qui.pos.x, pretes.qui.pos.y + 2.4, pretes.qui.pos.z, pretes.etq.t > 0);
  // les gestes des autres (un conducteur qui descend de sa voiture)
  for (let i = GESTES_PNJ.length - 1; i >= 0; i--) { GESTES_PNJ[i].update(dtm, temps); if (!GESTES_PNJ[i].actif) GESTES_PNJ.splice(i, 1); }
  // une voiture prise est remplacée au loin, avec un nouveau conducteur
  for (let i = REMPLACER.length - 1; i >= 0; i--) {
    const r = REMPLACER[i];
    if (temps < r.t) continue;
    REMPLACER.splice(i, 1);
    if (r.village) { village.nouvelleVoiture(r.couleur, 0, r.cri); continue; }
    const vo = creerVoiture(boutDe(r.sens), r.sens, r.vmax, r.couleur, r.nom); vo.cri = r.cri;
    asseoirConducteur(vo);
  }
  boutsD(camera.position.x, scene.fog.far * BRUME_PLEINE + 30); // (d'où elles viennent : toujours au-delà de la brume, ou de derrière la crête ; nationale.js)
  for (const v of voitures) {
    // son conducteur, vu par les vitres : animé de près seulement
    const c = v.conducteur;
    if (c) {
      const dx = v.x - camera.position.x, dz = v.z - camera.position.z, pres = dx * dx + dz * dz < 6400;
      if (c.m.groupe.visible !== pres) c.m.groupe.visible = pres;
      if (pres) { c.pos.set(v.x, Math.max(0, v.mesh.position.y - 0.03), v.z); c.sync(dtm, temps); }
    }
    if (v.update(dtm, OBSTACLES, voitures) && Math.hypot(v.x - ego.x, v.z - ego.z) < 50) { son.jouer('klaxon'); hud.bulle(v.cri, 'Tût tût !', 1.6); }
    // touchée : secousse (vehicules.js), choc, éclats de carrosserie, le conducteur râle
    if (v.cogne) {
      v.cogne = false;
      if (v.choc > 0.3) {
        son.jouer('choc'); son.jouer('klaxon');
        hud.bulle(v.cri, pick(CHOCS_VOITURE), 2.4);
        for (let i = 0; i < 10; i++) emettre(v.x + (rnd() - 0.5) * 1.5, v.mesh.position.y + 0.6 + rnd() * 0.5, v.z + (rnd() - 0.5) * 1.5, (rnd() - 0.5) * 3, 1.5 + rnd() * 2, (rnd() - 0.5) * 3, 1.4, rnd() < 0.5 ? v.teinte : 0x2a2a2e, 0.5, 9);
      }
    }
    if (v.cri.vu) hud.placer(v.cri, v.x, v.mesh.position.y + 2.4, v.z, true);
  }
}

// l'horloge : une minute de jeu toutes les 2 secondes ; le texte n'est refait qu'une fois par minute de jeu ; la nuit
// tombe avec l'heure
function horloge(dtm) {
  jeu.minutes += dtm / 2;
  const m = Math.floor(jeu.minutes);
  if (m === minuteAff) return;
  minuteAff = m;
  jeu.heureTxt = String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  hud.heure(jeu.heureTxt);
  majNuit();
}
// La nuit d'après l'heure : 0 en plein jour (la lumière dorée), 1 en pleine nuit ; le soir tombe de 18 h 40 à 19 h 50, le
// jour se lève de 6 h 20 à 7 h 30. Refaite une fois par minute de jeu.
function nuitA(minutes) {
  const m = ((minutes % 1440) + 1440) % 1440;
  if (m >= 450 && m <= 1120) return 0;
  if (m > 1120 && m < 1190) return lisse((m - 1120) / 70);
  if (m >= 380 && m < 450) return 1 - lisse((m - 380) / 70);
  return 1;
}
// L'heure dorée (modeles.js : uDore ; monde.js : nuit), de 0 (un jour clair de décembre) à 1 : le matin jusque vers 9 h 30,
// le ciel s'éclaircit jusqu'à 10 h 30 ; l'après-midi se dore de 14 h 30 à 16 h 50 (en Anjou, le 8 décembre, le soleil se lève
// vers 8 h 30 et se couche vers 17 h), puis la nuit prend le relais (nuitA). Le départ, à 15 h (17 h 40 jusqu'au 31/12/2026) : encore clair, la tournée se dore en avançant.
function doreA(minutes) {
  const m = ((minutes % 1440) + 1440) % 1440;
  if (m < 570 || m >= 1010) return 1;
  if (m < 630) return 1 - lisse((m - 570) / 60);
  return m < 870 ? 0 : lisse((m - 870) / 140);
}
// où l'on est à l'abri (meteo.js : dedans, pas de flocons ; dans la halle du chai, la caméra au fond, comme dans la maison : la
// neige reste dehors, vue par la porte)
function abriMeteo() { return jeu.dedans || ((meteo.halle && meteo.halle.dansChai) || tunnel.dedans || souterrain.ici ? 'maison' : null); } // (ni dans la halle ni sous le tunnel : pas de flocons)
function majNuit() {
  const n = nuitA(jeu.minutes), d = doreA(jeu.minutes), temps = meteo.heure(jeu.minutes, abriMeteo()); // (le temps qu'il fait : meteo.js)
  if (n !== UNI.uNuit.value || d !== UNI.uDore.value || temps) { monde.nuit(n, d); if (temps) regarder(vueDedans, vueLoin); } // (les phares : phares)
}
// Les phares, la nuit : ceux des voitures de la départementale, et du véhicule qu'on conduit (moteur en marche)
// (et sous la voûte du tunnel de la Garenne, de jour : allumés en y entrant, éteints en sortant ; tunnel.js)
let pharesK = -1;
function phares() {
  const on = UNI.uNuit.value > 0.15, k = Math.max(lisse((UNI.uNuit.value - 0.15) / 0.5), jeu.auVolant ? tunnel.k : 0);
  if (Math.abs(k - pharesK) > 0.01) { pharesK = k; allumerPhares(k); }
  const allumer = (ph, a) => { if (ph.groupe.visible !== a) { ph.groupe.visible = a; ph.flaque.visible = a; } };
  for (const v of voitures) allumer(v.mesh.userData.phares, on);
  for (const v of village.voitures) allumer(v.mesh.userData.phares, on);
  for (const v of VEHICULES) allumer(v.m.phares, (on || tunnel.k > 0.02) && v === veh && (jeu.auVolant || gestes.roule));
  if (veh.m.nuit) veh.m.nuit.visible = on && jeu.auVolant; // (le car qu'on conduit : ses lampes du plafond)
}

/* ------------------------------------------------------------------ rentrer dormir
   Devant la porte de la maison du domaine, « Rentrer dormir » : on entre, fondu au noir, et l'on ressort au matin, 7 h, le
   lendemain (ou le jour même, en pleine nuit après minuit). La journée de travail continue où elle en était. */
// Après la tournée de Noël (mission.js : dodo), le réveil se fait le lendemain matin (Teddy, 24/11/2026) : le tracteur, le
// van et l'enjambeur à leur place ; la mission 2 commence (mission2.js)
let mission2 = false, mission3 = false, mission4 = false, mission5 = false, mission6 = false, reveil4 = null, resAff = true;
function lendemain() {
  mission.aller('libre');
  mission.valider(); clients.reprendre(); // (la tournée derrière nous, jouée ou non : faite ; ses clients rentrés chez eux)
  parvis.lendemain();
  vTracteur.p.placer(L.tracteur.x, L.tracteur.z, L.tracteur.h);
  const vv = VEHICULES.find(v => v.genre === 'van'); vv.p.placer(L.van.x, L.van.z, L.van.h);
  vEnjambeur.p.placer(L.enjambeur.x, L.enjambeur.z, L.enjambeur.h);
  mission2 = true;
}
// La tournée finie un matin (après une nuit dormie) : la journée de traitement commence tout de suite, là où l'on est
function traitementCeMatin() {
  mission.matin = false; mission.aller('libre');
  mission.valider(); clients.reprendre();
  parvis.lendemain(); restos.pont();
  hud.vider(); traitement.demarrer(true); // (le matin même où la tournée finit : on ne dit pas « le lendemain »)
}
// Après la journée de traitement (mission2.js : dodo), le réveil se fait le jeudi (Teddy, 24/11/2026) : les véhicules à
// leur place, vides ; la remorque de palox du Clos 2025 au domaine ; la mission 3 commence (mission3.js)
function surlendemain() {
  mission.aller('libre');
  mission.valider(); clients.reprendre(); // (la tournée derrière nous, jouée ou non : faite ; ses clients rentrés chez eux)
  if (traitement.actif) traitement.aller('libre');
  parvis.lendemain('habillage');
  for (const v of VEHICULES) {
    const l = v.genre === 'tracteur' ? L.tracteur : v.genre === 'van' ? L.van : v.genre === 'enjambeur' ? L.enjambeur : null;
    if (l) v.p.placer(l.x, l.z, l.h);
    viderCartons(v);
  }
  for (const p of mission.palette) p.groupe.visible = false;
  // la remorque rangée vide sous le hangar (Marc la sortira pendant qu'on est au labo) ; les six palox aux Caves ; le carton
  // ouvert du chai
  jeu.souterrain.montrerPalox(6, true);
  jeu.remorque.ranger(); cartonOuvert.visible = true;
  mission3 = true;
}
// Après l'habillage (mission3.js : dodo), le réveil se fait le lendemain : la mission 4, les portes ouvertes (mission4.js) ;
// les véhicules à leur place, vides ; la remorque rangée vide sous le hangar, le carton ouvert du chai rangé
function jourPortes() {
  mission.aller('libre');
  mission.valider(); clients.reprendre(); // (la tournée derrière nous, jouée ou non : faite ; ses clients rentrés chez eux)
  if (traitement.actif) traitement.aller('libre');
  if (habillage.actif) habillage.aller('libre');
  parvis.lendemain('portes');
  for (const v of VEHICULES) {
    const l = L[v.genre];
    if (l && l.h !== undefined) v.p.placer(l.x, l.z, l.h);
    viderCartons(v);
  }
  for (const p of mission.palette) p.groupe.visible = false;
  if (!att.attelee) jeu.remorque.ranger();
  cartonOuvert.visible = false;
  fete.raz(); // (la cour : rien en cours ; fete.js)
  mission4 = true;
}
// le matin du vin en vrac (mission 5 ; mission5.js) : les véhicules à leur place, vides ; la citerne sortie devant le
// hangar, Marc à côté (reprise pleine : attelée devant le chai)
function jourVrac(plein = false) {
  for (const v of VEHICULES) { const l = L[v.genre]; if (l && l.h !== undefined && !(jeu.auVolant && v === veh)) v.p.placer(l.x, l.z, l.h); viderCartons(v); }
  jeu.vracMonde.sortir(plein);
}
// le matin de la mise en bouteille (mission 6 ; mission6.js) : les véhicules à leur place, la remorque rangée, sans la citerne
function jourMise() {
  if (att.attelee) att.deteler();
  for (const v of VEHICULES) { const l = L[v.genre]; if (l && l.h !== undefined && !(jeu.auVolant && v === veh)) v.p.placer(l.x, l.z, l.h); viderCartons(v); }
  jeu.vracMonde.ranger();
}
// L'heure avance d'un coup (la nuit au lit, trois heures sur le canapé) : l'horloge, la lumière ; un nouveau jour, « Ventes
// du jour » repart de zéro. Les professionnels suivent par clients.reveil, appelé à la fin.
function avancerA(minutes) {
  const jour = jourDe(jeu.minutes);
  jeu.minutes = minutes; horloge(0);
  if (jourDe(jeu.minutes) !== jour) { jeu.ventes = 0; hud.argent(0); }
}
const reveilA = m => { const jour = Math.floor(m / 1440); return (m - jour * 1440 >= 420 ? jour + 1 : jour) * 1440 + 420; };
// Le canapé (Teddy, 27/12/2026 : « si on va s'asseoir sur le canap, on se relève 3h après ») : pourquoi on ne s'y pose pas
// maintenant (une phrase), ou null
const SIESTE = 180, heureDite = m => `${Math.floor(m / 60) % 24} h${Math.floor(m) % 60 ? ' ' + String(Math.floor(m) % 60).padStart(2, '0') : ''}`;
function refusCanape() {
  const M = enCours(), m = jeu.minutes, P = portesOuvertes;
  if (mission.appelEnCours) return REPOS.appel;
  if (P.actif) {
    if (P.refusDormir) return P.jourJ === jourDe(m) ? REPOS.jourJ : REPOS.veille;
    // (la nuit d'avant : trois heures de plus et l'on y serait)
    if (P.jourJ !== null && !P.range && jourDe(m) < P.jourJ && jourDe(m + SIESTE) === P.jourJ) return REPOS.demain;
  }
  // un client a signé et attend ses cartons, sa boutique ouverte : trois heures de retard
  if (mission.clients.some(c => (c.statut === 'signee' || c.statut === 'chargee') && mission.ouvertA(c.id)) && (M === mission ? ['journee', 'livraisons', 'chargement'].includes(mission.etape) : mission.jour && P.actif && P.etape === 'livraisons')) return REPOS.livraison;
  // (« stable » compte aussi les gestes, les nôtres compris : aucun quand on demande)
  if (M.actif !== false && !M.stable && M.etape !== 'avant' && M.etape !== 'libre') return REPOS.enCours;
  return null;
}
// Trois heures sur le canapé (fin : on se relève, maison.js). Les attentes comptées en secondes (une signature, le bulletin du
// labo, le BAT...) avancent d'autant avant l'horloge : ce qui serait arrivé dans l'heure arrive pendant le noir, chacun encore à
// l'heure d'avant ; le reste suit l'heure du jeu (les horaires, la nuit, les rappels, le chien, les habitants).
function sePoser(fin) {
  const fini = jeu.minutes + SIESTE, dedans = [];
  hud.dire(REPOS.pose(heureDite(fini)));
  gestes.lancer([
    { duree: 1.3, maj: (dt, t) => gestes.immobile(dt, t) },
    { action: () => { $('fondu').classList.add('noir'); } },
    { duree: 0.7, maj: (dt, t) => gestes.immobile(dt, t) },
    { action: () => {
      const s = SIESTE * 2, moins = (o, ...K) => { for (const k of K) if (o[k] > 0) o[k] = Math.max(0.01, o[k] - s); };
      for (const c of mission.clients) moins(c, 'tSign', 'tRep');
      moins(habillage, 'tBulletin', 'tBat', 'tImprime', 'tSms'); moins(vrac, 'tSign', 'tConfirme');
      for (const r of restos.liste) moins(r, 'tSign');
      if (travaux.caveau.patience > 0) travaux.caveau.patience -= s; // (des visiteurs qu'on a laissés trois heures devant le caveau repartent)
      for (const ch of chats) if (ch.dedans) dedans.push(ch);
    } },
    { duree: 0.7, maj: (dt, t) => gestes.immobile(dt, t) },
    { action: () => {
      const jour = jourDe(jeu.minutes);
      avancerA(Math.max(jeu.minutes, fini));
      for (const ch of dedans) ch.minPrec = jeu.minutes; // (le chat qui était au chaud y est resté)
      clients.reveil(); gens3.reveil(); gens4.reveil();
      hud.banniere(heureDite(jeu.minutes), jourDe(jeu.minutes) !== jour ? `${majuscule(dateJeu(jourDe(jeu.minutes)))}, trois heures ont passé` : 'Trois heures ont passé', 3);
    } },
    { duree: 0.4, maj: (dt, t) => gestes.immobile(dt, t) },
    { action: () => $('fondu').classList.remove('noir') },
    { duree: 0.6, maj: (dt, t) => gestes.immobile(dt, t) },
  ], fin);
}
const presMaison = () => maison.porteDehors;
// au lit (fin : la suite, maison.js : coucher, on se relève) : assis au bord du lit, le noir, la nuit passe, on se réveille
// dans la chambre. Sans fin : le raccourci des essais (window.CL.dormir, versMission2...) : devant la porte, on entre et l'on
// ressort au matin dans la cour, comme avant que la maison se visite.
// Le bilan du soir (bilan.js) : seulement la journée finie, jamais au milieu d'une mission (une nuit pendant la tournée, la
// veille des portes ouvertes : pas de carte) ni sous la carte de fin. Ce qui commence au réveil : les mêmes tests que dormir.
const bilanPermis = () => { const M = enCours(); return !jeu.finVue && (M.etape === 'dodo' || M.etape === 'libre' || !!(jeu.fini && jeu.fini())); };
const suiteMission = () => (mission.etape === 'dodo' ? 'traitement' : traitement.etape === 'dodo' ? 'habillage' : habillage.etape === 'dodo' ? 'portes'
  : vrac.etape === 'avant' && portesOuvertes.actif && portesOuvertes.etape === 'libre' ? 'vrac' : mise.etape === 'avant' && vrac.actif && (vrac.etape === 'libre' || vrac.etape === 'dodo' || vrac.etape === 'fin') ? 'mise' : null);
let saut5 = false; // (la nuit a sauté des jours où la coopérative est fermée : mission 5)
function dormir(fin = null) {
  const P = L.maison, lit = !!fin;
  ctrl.relacher();
  gestes.lancer([
    ...(lit ? [] : gestes.allerA(() => P, () => Math.PI)),
    { action: () => { $('fondu').classList.add('noir'); if (!lit) son.jouer('portiere'); } },
    { duree: 1.1, maj: (dt, t) => gestes.immobile(dt, t) },
    // (01/01/2027) le bilan du soir, sur le noir : la journée, ce qui attend au réveil ; on le passe d'un toucher (bilan.js)
    ...(bilanPermis() ? [{ action: () => { bilan.montrer(suiteMission()); } }, { maj: (dt, t) => { gestes.immobile(dt, t); return !bilan.ouvert; } }, { duree: 0.25, maj: (dt, t) => gestes.immobile(dt, t) }] : []),
    {
      action: () => {
        avancerA(reveilA(jeu.minutes)); succes.compter('nuits');
        // (31/12/2026) la mission 5 suit le calendrier de la coopérative (en semaine, hors jours fériés) : qu'elle commence
        // ce matin ou qu'elle attende encore la coopérative, le week-end ou le jour férié passe d'un coup (mission5.js : reveil)
        saut5 = false;
        if ((vrac.etape === 'avant' && portesOuvertes.actif && portesOuvertes.etape === 'libre') || vrac.attendCoop) { const m5 = vrac.reveil(jeu.minutes); if (m5 > jeu.minutes) { avancerA(m5); saut5 = vrac.actif; } }
        if (!lit) { joueur.placer(L.depart.x, L.depart.z, L.depart.h); cam.yaw = L.depart.h; cam.pret = false; } // sorti dans la cour (dos au mur, la caméra y entrerait)
        else for (const ch of chats) ch.nuitMaison(jeu.minutes); // (au lit : le chat a dormi au pied du lit)
        gps.arreter(true); // (une nuit passe : le guidage du GPS s'efface)
        if (mission.etape === 'dodo') { lendemain(); restos.pont(); } // (l'Auberge du Moulin, rencontrée à la tournée : sa fiche dans Le bureau ; pas en jeu libre, où lendemain sert aussi)
        else if (traitement.etape === 'dodo') surlendemain();
        else if (habillage.etape === 'dodo') jourPortes();
        // la nuit de l'habillage : le tracteur, le van et l'enjambeur rangés dans la cour au réveil (le tracteur est peut-être
        // resté à l'imprimerie)
        else if (habillage.attendNuit) for (const v of VEHICULES) { const l = L[v.genre]; if (l) v.p.placer(l.x, l.z, l.h); }
        // la mission 3 finie : la remorque, vide, et le transpalette rangés sous le hangar pendant la nuit
        else if (habillage.etape === 'libre' && !att.attelee && !portesOuvertes.actif && !vrac.actif) jeu.remorque.ranger(); // (pas pendant les missions 4 et 5, enchaînées sans recharger : le matériel de la mairie ou la citerne disparaissaient de l'allée)
        // la mission 4 : une semaine passe (on se réveille la veille des portes ouvertes), le jour J, les portes ouvertes
        // pas finies qui reprennent, le lendemain (le décor rangé) ; mission4.js : nuitPassee
        reveil4 = null;
        if (portesOuvertes.actif) {
          if (portesOuvertes.etape === 'semaine') { const j1 = Math.max(jourDe(jeu.minutes), portesOuvertes.jourJ - 1); jeu.minutes = j1 * 1440 + 420; horloge(0); }
          reveil4 = portesOuvertes.nuitPassee();
          if (reveil4 === 'veille') jeu.portesMonde.veille();
          else if (reveil4 === 'jourJ' || reveil4 === 'reprise') preparerJourJ();
          else if (reveil4 === 'lendemain') jeu.portesMonde.lendemain();
          // (le matériel rendu, la remorque encore attelée : rangée pendant la nuit, le tracteur aussi ; la palette et le
          // chariot de la mairie rentrés)
          // (pas pendant la mission 5 : la citerne attelée attend le matin, mission5.js)
          if (portesOuvertes.range && portesOuvertes.materiel === 'rendu' && reveil4 !== 'lendemain' && !vrac.actif) { if (att.attelee) att.deteler(); jeu.remorque.ranger(); vTracteur.p.placer(L.tracteur.x, L.tracteur.z, L.tracteur.h); }
          rangerTracteur(true);
          fete.apresMairie = false; voirPortes();
        }
        // la mission 5 (mission5.js) : au réveil après les portes ouvertes finies (la citerne sortie au bord de l'allée,
        // Marc à côté) ; gagnée, la nuit d'après : la remorque rangée sous le hangar, sans la citerne
        if (vrac.etape === 'avant' && portesOuvertes.actif && portesOuvertes.etape === 'libre') { jourVrac(); mission5 = true; }
        else if (vrac.etape === 'dodo' || vrac.etape === 'fin') { vrac.aller('libre'); jeu.vracMonde.ranger(); for (const v of VEHICULES) { const l = L[v.genre]; if (l && l.h !== undefined) v.p.placer(l.x, l.z, l.h); } }
        // la mission 6 (mission6.js) : au réveil après le vin en vrac, gagné la veille ou il y a longtemps (une partie finie à
        // cinq missions) ; gagnée, la nuit d'après : la remorque rangée
        if (mise.etape === 'avant' && vrac.actif && vrac.etape === 'libre') { jourMise(); mission6 = true; }
        else if (mise.etape === 'dodo' || mise.etape === 'fin') { mise.aller('libre'); jourMise(); }
        else if (mise.etape === 'jour' && att.attelee && !mise.posee) { vTracteur.p.placer(L.remorque.x, L.remorque.z + 7.2, L.remorque.h); att.aligner(); }
        else if (mise.etape === 'jour' && mise.posee && att.attelee) jourMise();
        // (la mission 5 en cours, la citerne attelée laissée loin du domaine, la coopérative fermée : au matin, le tracteur et
        // sa citerne au bord de l'allée, la citerne à sa place ; de même les palox de l'habillage, 26/12/2026)
        else if ((vrac.etape === 'jour' || habillage.etape === 'jour') && att.attelee && !vrac.auDomaine(vTracteur.p.pos)) { vTracteur.p.placer(L.remorque.x, L.remorque.z + 7.2, L.remorque.h); att.aligner(); }
        // les professionnels, à 7 h : ceux qui étaient rentrés pour la nuit ressortent (clients.js : reveil)
        clients.reveil(); gens3.reveil(); gens4.reveil();
        bilan.prendre(); // (le relevé du matin : ce soir, le bilan dira ce que la journée a vu)
      },
    },
    { duree: 0.5, maj: (dt, t) => gestes.immobile(dt, t) },
    {
      action: () => {
        $('fondu').classList.remove('noir'); if (!lit) son.jouer('claque');
        if (mission2) { mission2 = false; traitement.demarrer(); } else if (mission3) { mission3 = false; habillage.demarrer(); }
        else if (mission4) { mission4 = false; portesOuvertes.demarrer(); voirPortes(); }
        else if (mission5) { mission5 = false; vrac.demarrer(); }
        else if (mission6) { mission6 = false; mise.demarrer(); }
        else if (habillage.attendNuit) habillage.reveil(); // l'habillage fini pendant la nuit : le message de l'imprimerie
        else if (reveil4 === 'veille' || reveil4 === 'jourJ' || reveil4 === 'lendemain') { /* (la bannière du jour : mission4.js) */ }
        else {
          hud.banniere('Bonjour !', `${majuscule(dateJeu(jourDe(jeu.minutes)))}, 7 h`, 3);
          if (saut5) vrac.rouvert(); // (la mission 5 : des jours fermés ont passé)
          if (enCours() === mission) mission.reveil(); // la tournée pas finie : le bureau dit ce qui reste
        }
      },
    },
  ], fin || undefined);
}

// La balise de la mission et son étiquette (nom, distance) ; les étiquettes d'action : le bureau du chai d'abord (les
// autres s'effacent devant elles), servir un verre, monter, descendre
const HAUT_MONTER = { tracteur: 4.1, van: 3.0, voiture: 2.3, enjambeur: 4.9, velo: 1.75, car: 3.9, camion: 3.6, etroit: 3.0, vendangeuse: 5.8, enjambeurC: 4.9, elevateur: 2.6, gerbeur: 2.6 }; // hauteur de l'étiquette « Monter » (ailleurs : 3,6 m)
function reperes(dt, ego, cible) {
  marque.visible = !!cible && !jeu.dedans;
  if (cible) {
    marque.position.set(cible.x, cible.y || 0, cible.z); // (y : sur le plateau de la coopérative, mission 5)
    const u = marque.userData, k = 1 + Math.sin(temps * 4) * 0.06;
    u.anneau.scale.set(k, 1, k); u.fleche.position.y = 3.2 + Math.sin(temps * 3) * 0.35; u.fleche.rotation.y = temps * 1.6;
    if ((tEtq -= dt) <= 0) {
      tEtq = 0.25;
      etqCible.el.textContent = (NAV ? NAV.nom : jeu.guide ? jeu.guide.nom : (mission.horsActif ? mission : enCours()).nomCible) + ' · ' + Math.round(Math.hypot(cible.x - ego.x, cible.z - ego.z)) + ' m';
    }
  }
  hud.placer(etqCible, cible ? cible.x : 0, 4.6 + (cible && cible.y || 0), cible ? cible.z : 0, !!cible && !tel.ouvert && !jeu.dedans);
  // mission 4 : « Prendre le portable » (au bureau du chai), « Poser le portable », « Tenir la caisse » ou « Voir les
  // statistiques » (à la table de la caisse) ; elles passent devant les autres
  const libre4 = portesOuvertes.actif && !tel.ouvert && !pc.ouvert && !gestes.actif && !joueur.service;
  const pp = libre4 && presPortable(), po = libre4 && posable(), tc = libre4 && !po && tenable();
  // (posée au-dessus de la chaise, comme « S'asseoir au portable » qu'elle remplace : au-dessus du portable, en bout de bureau,
  // elle sortait du cadre de la caméra de la pièce sur un écran de téléphone en hauteur)
  hud.placer(etqPortable, L.bureau.chaise.x, 1.45, L.bureau.chaise.z, pp);
  hud.placer(etqPoser, P4.caisse.x, 1.45, P4.caisse.z, po);
  if (tc) hud.libeller(etqCaisse, portesOuvertes.etape === 'stats' ? PM.etiquettes.stats : PM.etiquettes.caisse);
  hud.placer(etqCaisse, P4.caisse.x, 1.45, P4.caisse.z, tc);
  // la cour (fete.js) : ranger, poser, prendre une table
  const fa = libre4 && !jeu.auVolant && !jeu.dedans ? fete.action(joueur.pos) : null;
  if (fa) hud.libeller(etqFete, fa.txt);
  hud.placer(etqFete, fa ? fa.x : 0, fa ? fa.y : 0, fa ? fa.z : 0, !!fa);
  const egl0 = caveT.maj(dt, temps); // (la cave de tuffeau : ses étiquettes, ses bougies ; caves.js)
  const egl = eglise.maj(dt, temps) || egl0; // (l'église : chaque image, ses étiquettes, ceux qui y viennent, l'horloge, la façade)
  const pcPres = !!manege.offre || !!souterrain.offre || bureau.maj() || solu.maj(dt, temps) || egl || pp || po || tc || !!fa || fete.mains || !!chariots.tenu || !!chatPorte(); // (un chariot, le chat dans les mains : on le lâche, on le pose d'abord)
  verres.chercher(!jeu.auVolant && !tel.ouvert && !pc.ouvert && !joueur.service && joueur.sautT <= 0 && !gestes.actif && !rencontres.enChoix); // (pas pendant qu'on nous pose une question : rencontres.js)
  const servable = verres.servable;
  // un restaurateur du coin, tout près, à pied : « Présenter nos vins » (ou lui parler, déjà rencontré)
  restos.chercher(!jeu.auVolant && !jeu.dedans && !tel.ouvert && !pc.ouvert && !joueur.service && joueur.sautT <= 0 && !gestes.actif && !servable && !pcPres);
  const pr = restos.presentable;
  if (pr) hud.libeller(etqPresenter, restos.libelle(pr));
  hud.placer(etqPresenter, pr ? pr.p.pos.x : 0, pr ? pr.p.pos.y + 2.5 : 0, pr ? pr.p.pos.z : 0, !!pr);
  // la soirée des portes ouvertes : sur la piste, « Danser » (au-dessus de soi) ; avant « Entrer à la maison », la porte
  // est tout près de la piste
  const dz = !pcPres && !servable && !pr && !tel.ouvert && dansable();
  hud.placer(etqDanser, joueur.pos.x, joueur.pos.y + 2.3, joueur.pos.z, dz);
  // la maison du domaine : « Entrer à la maison » devant sa porte, « Sortir » dedans, « Dormir » au bord du lit (pas
  // pendant la fête : mission4.js, refusDormir ; au bord du lit, une phrase dit pourquoi, une fois en arrivant ; maison.js)
  const dodo = maison.maj(dt, temps, dz || (pcPres && !chatPorte()) || !!servable || !!pr); // (le chat dans les bras : on entre avec lui)
  // un travail du domaine, le tableau du chai (travaux.js) : avant le chien, qui suit partout, et avant de monter (le
  // nettoyeur est à côté du tracteur à laver)
  const tv = travaux.chercher(!dodo && !dz && !pcPres && !pr && !servable && !chariots.tenu && !jeu.auVolant && !tel.ouvert && !pc.ouvert && !joueur.service && !gestes.actif && joueur.sautT <= 0 && !jeu.dedans);
  // le chien, tout près, à pied : le caresser (avant de monter dans un véhicule)
  const caresse = !tv && !dodo && !dz && !pcPres && !servable && !pr && !jeu.dedans && !jeu.auVolant && !tel.ouvert && !joueur.service && !gestes.actif && chien.caressable(joueur.pos);
  hud.placer(etqCaresser, chien.x, chien.g.position.y + 1.1, chien.z, caresse);
  // le chat, tout près, à pied : le prendre dans les bras (on l'y caresse) ; dans les bras : le poser
  const libreChat = !tel.ouvert && !joueur.service && !gestes.actif && avecChat() && !jeu.auVolant;
  const tenuC = chatPorte(), qui = tenuC || (libreChat && !tv && !caresse && !dodo && !dz && !pcPres && !servable && !pr ? chatPrenable(joueur.pos) : null);
  const acChat = !qui ? null : tenuC ? (libreChat ? 'poser' : null) : 'prendre';
  if (acChat) hud.libeller(etqChat, qui.txt.etiquettes[acChat]);
  // (par terre : sur son corps, sa bulle au-dessus de lui. Dans les bras, Teddy, 13/12/2026 : « virer le bouton poser le chat
  // qui suit le personnage, on ne voit pas la scène sinon. tu vas mettre le bouton plus haut et il disparaît au bout d'un
  // moment » : au-dessus de la tête, les premières secondes seulement (CHAT_ETQ_S), avant la réplique de la caresse ; E le
  // pose toujours, et au doigt on touche le personnage : toucher)
  if (tenuC) hud.placer(etqChat, joueur.pos.x, joueur.pos.y + 2.2, joueur.pos.z, !!acChat && tenuC.tPorte < CHAT_ETQ_S);
  else { const G = (qui || chat).g.position; hud.placer(etqChat, G.x, G.y + 0.3, G.z, !!acChat); }
  const bete = caresse || !!acChat;
  hud.placer(etqEchantillon, CARTON3.x, CARTON3.y + 0.8, CARTON3.z, habillage.echantillonProche && !tel.ouvert && !pcPres);
  { const o = mise.jeu ? mise.etiquetteJeu : tel.ouvert || pcPres ? null : mise.offre; if (o) hud.libeller(etqMise, o.t); hud.placer(etqMise, o ? o.x : 0, o ? o.y : 0, o ? o.z : 0, !!o); } // (mission 6)
  hud.placer(etqPompe, vrac.pompeLieu.x, 1.5, vrac.pompeLieu.z, vrac.pompeProche && !tel.ouvert);
  // un chariot du Grand Panier (chariots.js) : « Pousser le chariot », « Relever le chariot », « Prendre un chariot » à
  // l'abri ; tenu : « Lâcher le chariot » (avant de monter dans un véhicule, comme dans agir)
  const ch = !jeu.dedans && !jeu.auVolant && !tel.ouvert && !joueur.service && !gestes.actif && (chariots.tenu || (!bete && !dodo && !dz && !pcPres && !servable && !pr)) ? chariots.action(joueur) : null;
  if (ch) hud.libeller(etqChariot, ch.txt);
  hud.placer(etqChariot, ch ? ch.x : 0, ch ? ch.y : 0, ch ? ch.z : 0, !!ch);
  const vp = !tv && !ch && !bete && !dodo && !pcPres && !pr && !jeu.dedans && !jeu.auVolant && !tel.ouvert && !servable && !joueur.service && !gestes.actif ? vehiculeProche() : null;
  if (vp && vp.aPrendre) hud.libeller(etqMonter, (jeu.wtf ? 'Voler ' : 'Prendre ') + (vp.genre === 'camion' ? 'le camion' : 'la voiture')); // (une voiture garée ou un camion poussés par un choc, chocs.js : convertirFigee)
  else if (vp) hud.libeller(etqMonter, vp.genre === 'van' ? 'Monter dans le van' : vp.genre === 'voiture' ? 'Monter dans la voiture' : vp.genre === 'enjambeur' ? 'Monter dans l\'enjambeur' : vp.genre === 'velo' ? 'Monter sur le vélo' : vp.genre === 'car' ? 'Monter dans le car' : vp.genre === 'camion' ? 'Monter dans le camion' : MACHINE_G.has(vp.genre) ? 'Monter dans ' + CUMA.noms[vp.genre] : 'Monter');
  hud.placer(etqMonter, vp ? vp.p.pos.x : 0, vp ? vp.p.pos.y + (HAUT_MONTER[vp.genre] ?? 3.6) : 0, vp ? vp.p.pos.z : 0, !!vp);
  // un vélo garé, ou celui d'un cycliste arrêté devant nous (à emprunter, ou à voler en mode WTF)
  const vl = !vp && !ch && !bete && !pcPres && !pr && !jeu.dedans && !jeu.auVolant && !tel.ouvert && !servable && !joueur.service && !gestes.actif ? veloProche() : null;
  if (vl) hud.libeller(etqVelo, jeu.wtf ? 'Voler le vélo' : vl.gare ? 'Prendre le vélo' : 'Emprunter le vélo');
  hud.placer(etqVelo, vl ? vl.x : 0, vl ? vl.y + (vl.gare ? 1.45 : 2.3) : 0, vl ? vl.z : 0, !!vl);
  // une voiture des autres, à emprunter (ou à voler, en mode WTF) ; une voiture garée, un camion, à prendre (ou à voler)
  // (pas à côté d'un restaurateur qu'on peut aborder : agir() le présente d'abord ; le chien, le vélo et le car non plus ;
  // Ludovic se tient à 4,7 m d'une voiture garée du Grand Panier)
  const vc = !vp && !vl && !ch && !bete && !pcPres && !pr && !jeu.dedans && !jeu.auVolant && !tel.ouvert && !servable && !joueur.service && !gestes.actif ? voitureProche() : null;
  if (vc) hud.libeller(etqPrendre, libellePrendre(vc));
  hud.placer(etqPrendre, vc ? vc.x : 0, (vc && vc.genre === 'camion' ? 3.6 : vc && MACHINE_G.has(vc.genre) ? HAUT_MONTER[vc.genre] : 2.3) + (vc ? vc.y ?? (vc.m ? vc.m.position.y : 0) : 0), vc ? vc.z : 0, !!vc); // (au château : sur son plateau)
  // un car, à sa porte : celui de la ligne 12 arrêté (à emprunter, ou à voler en mode WTF), celui de la ligne 18 garé
  const vb = !vp && !vl && !vc && !ch && !bete && !pcPres && !pr && !jeu.dedans && !jeu.auVolant && !tel.ouvert && !servable && !joueur.service && !gestes.actif ? carProche() : null;
  if (vb) hud.libeller(etqCar, jeu.wtf ? 'Voler le car' : vb.garee ? 'Prendre le car' : 'Emprunter le car');
  hud.placer(etqCar, vb ? vb.x : 0, vb ? vb.y + 3.0 : 0, vb ? vb.z : 0, !!vb);
  // dans un rang d'une parcelle du domaine, à pied, rien d'autre à faire là : « Tailler », sur le cep devant soi (taille.js)
  // (le palissage a son rang à lui, déjà taillé : taille.js rangPalissage ; là, jamais « Tailler la vigne »)
  taille.chercher(!tv && !vp && !vl && !vc && !vb && !ch && !bete && !dodo && !dz && !pcPres && !pr && !servable && !jeu.dedans && !jeu.auVolant && !tel.ouvert && !pc.ouvert && !joueur.service && !gestes.actif && joueur.sautT <= 0);
  { const tc = taille.cep; hud.placer(taille.etq, tc ? tc.x : 0, 1.62, tc ? tc.z : 0, !!tc); }
  hud.placer(etqServir, servable ? servable.pos.x : 0, servable && servable.assis ? 1.9 : 2.5, servable ? servable.pos.z : 0, !!servable && !pcPres);
  rencontres.chercher(!jeu.auVolant && !jeu.dedans && !tel.ouvert && !pc.ouvert && !joueur.service && joueur.sautT <= 0 && !gestes.actif && !pcPres && !pr && !taille.actif); // (« Parler », les réponses : rencontres.js)
  hud.placer(etqDescendre, tr.pos.x, tr.pos.y + (MACHINE_G.has(veh.genre) ? HAUT_MONTER[veh.genre] + 0.1 : veh.genre === 'enjambeur' ? 5.0 : veh.genre === 'velo' ? 2.35 : 3.8), tr.pos.z, jeu.auVolant && !tel.ouvert && Math.abs(tr.v) < 0.8 && !hud.parle && !gestes.actif);
}

// (29/12/2026) le bout des routes (nationale.js : Bout) : la cinématique qui nous ramène dans l'autre sens ; un geste, comme les autres
let tMoteurBout = 0;
await charge.souffle();
const bout = new Bout({
  gestes, joueur, cam, camera, att, voitures, veh: () => (jeu.auVolant ? veh : null), laisses: () => VEHICULES.filter(v => !jeu.auVolant || v !== veh).map(v => v.p.pos).concat(att.attelee ? [] : [att.pos], GAREES), dire: l => hud.dire(l),
  fondu: noir => $('fondu').classList.toggle('noir', noir),
  moteur: p => { if (temps - tMoteurBout > 0.1 || temps < tMoteurBout) { tMoteurBout = temps; son.moteur(true, p.v, p); } },
});
function miseAJour(dt) {
  // derrière le téléphone ou le portable, le monde ralentit ; pas à la caisse des portes ouvertes (mission 4) : les clients
  // avancent dans la file pendant qu'on encaisse
  const dtm = tel.ouvert || (pc.ouvert && pc.ecran !== 'caisse') ? dt * 0.3 : dt;
  // la météo : dès qu'on entre ou qu'on sort, ce qui se voit dedans ; en jeu, dehors, la buée et la première neige
  if (abriMeteo() !== meteo.dedans) majNuit();
  if (!jeu.dedans) {
    if (souffles.length !== passants.length + 1) { souffles.length = 0; souffles.push(null); for (const x of passants) souffles.push(x.p); }
    souffles[0] = jeu.auVolant ? null : joueur;
    meteo.maj(dt, souffles, camera, temps);
  }
  // (sauter, enjamber : à pied, dehors, sans chariot ; un geste qui commence nous repose au sol ; saut.js)
  ctrl.aPied = !jeu.auVolant && !gestes.actif; joueur.sauteur = !jeu.auVolant && !jeu.dedans && !chariots.tenu;
  if (gestes.actif && (joueur.air > 0 || joueur.franch || joueur.enVol || joueur.bondT > 0)) joueur.poser();
  lireEntrees();
  joueur.telephone = tel.ouvert || !!souterrain.galerie.noir; // (dans la galerie murée, il s'en éclaire : galerie.js) le personnage lève son téléphone quand on l'ouvre
  if (maison.auPoste) maison.avant(); else bureau.avant(); // assis au portable : les mains sur le clavier ; après un appel passé depuis le portable, on y revient
  if (etat === 'jeu' && !jeu.dedans && !tel.ouvert && !pc.ouvert && !jeu.finVue) bout.maj(dtm); // (au bout de la route : nationale.js)
  if (gestes.actif) {
    // un geste se joue (monter, descendre, porter les cartons) : il mène le personnage ; le véhicule reste à l'arrêt.
    // Doigt posé ou touche de direction enfoncée : une scène de cartons se joue trois fois plus vite.
    const vite = gestes.cadre && (ctrl.id !== null || ctrl.kx || ctrl.ky) ? 3 : 1;
    gestes.vite = vite; // (ceux qui aident suivent la même allure : jeu.caves)
    gestes.update(dtm * vite, temps);
    if (jeu.auVolant && !gestes.roule) tr.update(dtm, 0, 0, col, AUTOS, temps); // (le véhicule qui roule tout seul : gestes.js)
  } else if (jeu.auVolant) {
    // en traitant les rangs (mission2.js), doigt posé ou touche enfoncée : la scène va trois fois plus vite (trois pas de
    // conduite par image)
    const k = (traitement.pulverise || traitement.engage) && enCours() === traitement && (ctrl.id !== null || ctrl.ky < 0) ? 3 : 1;
    for (let i = 0; i < k; i++) conduire(dt, dtm, i === k - 1);
  }
  else marcher(dtm);
  hud.sport(jeu.auVolant && !gestes.actif && tr.ms > 0.5); // (le témoin du mode sport : conduire)
  // les chocs entre véhicules (chocs.js) : après le véhicule qu'on conduit, avant les voitures qui roulent (bourg) ; pas chez
  // Solumatic (l'extérieur hors de la scène)
  if (!isoles) chocs.maj(dtm, temps);
  // la remorque attelée suit le tracteur (aussi pendant un geste : il recule tout seul pour atteler) ; le chariot de
  // l'imprimerie décharge les palox (mission 3)
  if (att.attelee && jeu.auVolant && !gestes.actif) mobilier.heurterRemorque(att, tr, dtm); // (la remorque attelée renverse aussi : mobilier.js)
  att.maj(dtm, !gestes.roule, AUTOS);
  for (let i = 0; i < VELOS_J.length; i++) { const p = VELOS_J[i].p; if (p.bouge) p.glisser(dtm, temps, col); } // (un vélo laissé, poussé)
  if (dech && !dech.fini) { dech.maj(dtm, temps); if (dech.fini) finDechargement(); }
  const ego = jeu.auVolant ? tr.pos : joueur.pos, cap = jeu.auVolant ? tr.h : joueur.h;
  manege.maj(dt, temps, !!isoles || !!jeu.dedans); // (le manège de la place)
  if (!jeu.dedans) souterrain.maj(dt, ego); // (les Caves du domaine : le portail, l'extérieur retiré quand on est au fond)
  tunnel.maj(dt, ego, camera.position); // (le tunnel de la Garenne : sous la voûte, ni oiseaux ni vent, le moteur résonne, les phares)
  son.ambiance(dt, ego.x, ego.z, jeu.minutes, !jeu.auVolant || veh.genre === 'velo', !!jeu.dedans || tunnel.dedans); // (à vélo, on entend les oiseaux comme à pied)
  son.tunnel(jeu.auVolant ? tunnel.k : 0);
  bourg(dtm, ego);
  if (!gestes.actif && !isoles) { laisserVoitures(dt); rendreMachines(); } // (les voitures prises puis laissées loin : redevenues garées ; pas chez Solumatic, l'extérieur hors de la scène)
  phares();
  if (!isoles) particules.fontaine(dtm, L.fontaine);
  guider(dt); // le bon véhicule pour l'étape en cours (avant la mission : son objectif le reprend)
  apprendreAMarcher(dt);
  enCours().update(dt);
  // les commandes hors tournée quand la journée de la tournée ne se joue pas (mission.js : hors) ; une tournée lancée pour
  // elles mène la balise, l'itinéraire et l'objectif (par-dessus celui de la mission en cours, rendu ensuite)
  mission.hors(dt, enCours() === mission || (portesOuvertes.actif && portesOuvertes.etape === 'livraisons' && portesOuvertes.livOuverte));
  paletteHors(dt);
  // les livraisons de la tournée, une alvéole par arrêt (hud.js)
  hud.etoilesVues(enCours() === mission && !mission.jour && !jeu.libre && !['avant', 'dodo', 'libre'].includes(mission.etape)); // (les étoiles de retard : la tournée seulement)
  // (31/12/2026 : les arrêts de la journée, ceux qui sont faits pleins. Avant, on comptait les livrées parmi mission.tour,
  // qui ne garde que les arrêts restants : une case disparaissait à chaque arrêt, aucune ne se remplissait jamais.)
  { const T = enCours() === mission && mission.etape === 'livraisons' ? mission.ordre : null; let n = 0; if (T) for (const id of T) if (mission.fait(mission.arretDe(id))) n++; hud.alveoles(n, T ? T.length : 0); }
  if (mission.horsActif && enCours() !== mission) { const o = mission.objectifHors; if (o && hud.objTxt !== o) { objHors = o; hud.objectif(o); } }
  else if (objHors) { objHors = null; enCours().objAff = null; }
  // (31/12/2026) aucune mission ne court : l'objectif dit ce qui attend au domaine, par-dessus « Balade libre »
  { const o = objectifLibre(dt); if (o) { if (hud.objTxt !== o) { objLibre = o; hud.objectif(o); } } else if (objLibre) { objLibre = null; enCours().objAff = null; } }
  journees.update(dt); // (Le bureau, les jours d'après la tournée : le jour où commence chaque mission)
  restos.update(dt); // les restaurateurs du coin : relances, signatures, notifications (jamais par-dessus une mission)
  // la ligne d'habillage tourne dès que les premiers palox sont rentrés (mission 3) ; le chariot, dessiné de près
  if (monde.ligne && !isoles) monde.ligne.maj(dtm, (habillage.attendNuit && ouvert(jeu.minutes, 'imprimerie')) || (!!dech && !dech.fini && dech.avancement > 0.15), camera.position.x, camera.position.z); // (l'habillage fini, la nuit : elle s'arrête)
  voirChariot(mChariot, camera.position.x, camera.position.z);
  voirChariot(mTP, camera.position.x, camera.position.z);
  voirChariot(mCaves, camera.position.x, camera.position.z);
  if (jeu.miseMonde.chariotLa) voirChariot(mNina, camera.position.x, camera.position.z);
  mise.vivre(dtm); // (le camion de L'Embouteillade : phares, équipe, le soir ; mission6.js)
  // la barre d'état du téléphone : sans réseau en bas des Grands Champs (mission 2)
  { const res = !traitement.actif || traitement.reseau; if (res !== resAff) { resAff = res; $('tel-res').textContent = res ? '4G' : 'Pas de service'; } }
  tel.update(dt);
  pc.update(dt);
  // le carnet (succes.js) : le bandeau qui attend un moment calme ; quatre fois par seconde, où l'on est et ce qu'on conduit
  SUCCES_S.x = ego.x; SUCCES_S.z = ego.z; SUCCES_S.dedans = jeu.dedans; SUCCES_S.tunnel = tunnel.dedans; SUCCES_S.minutes = jeu.minutes;
  if (jeu.auVolant && !gestes.actif) { const V = SUCCES_V; V.genre = veh.genre; V.sport = !!tr.sport; V.ms = tr.ms || 0; V.derive = tr.derive || 0; V.v = tr.v; SUCCES_S.volant = V; } else SUCCES_S.volant = null;
  succes.maj(dt, SUCCES_S);
  horloge(dtm);
  const MB = mission.horsActif ? mission : enCours(); // (la balise d'une tournée hors tournée : mission.js, horsActif)
  const cibleM = jeu.guide ? jeu.guide.lieu : MB.cible, routeM = jeu.guide ? jeu.guide.route : MB.route;
  // le GPS (gps.js) : une autre mission commence, son guidage s'efface ; pas dans les rangs de la mission 2 ; la balise
  // du monde prend sa couleur
  if (missionGps !== enCours()) { missionGps = enCours(); gps.arreter(true); }
  gps.maj(dt, ego, cap, jeu.auVolant ? veh.genre : null, cibleM, routeM, cibleM ? (jeu.guide ? jeu.guide.nom : MB.nomCible) : '');
  NAV = gps.nav && !(enCours() === traitement && (traitement.engage || traitement.guidage || traitement.pulverise)) ? gps.nav : null;
  if (NAV !== navVu && !!NAV !== !!navVu) { const u = marque.userData, c = NAV ? COULEUR_GPS : COULEUR; u.anneau.material.color.set(c); u.fleche.material.color.set(c); }
  navVu = NAV;
  const cible = NAV ? NAV.lieu : cibleM;
  reperes(dt, ego, cible);
  chai.maj(dt, ego, cap, camera.position); // la grande porte, la halle dessinée de près, dedans ou dehors (chai.js)

  // la caméra : dans le bureau du chai, celle de la pièce ; dans la halle du chai, celle de la halle ; un geste qui se
  // regarde (charger, décharger, le chèque) a son cadre ; sinon, elle suit
  if (camLibre) { /* posée à la main (captures) */ }
  else if (bout.camera()) { /* la cinématique du bout de la route (nationale.js) */ }
  else if (jeu.dedans === 'solumatic') solu.camera(dt);
  else if (jeu.dedans === 'eglise') eglise.camera(dt);
  else if (jeu.dedans === 'cave') caveT.camera(dt);
  else if (jeu.dedans === 'maison') maison.camera(dt);
  else if (jeu.dedans) bureau.camera(dt);
  else if (manege.camera(dt)) { /* posée par le tour de manège (manege.js) */ }
  else if (mise.camera(dt, cam)) { /* posée par la scène de la mise en bouteille (mission6.js) */ }
  else if (travaux.camera(dt)) { /* posée par le travail du domaine en cours (travaux.js) : avant celle de la halle */ }
  else if (souterrain.camera(dt, ego, cap, jeu.auVolant ? tr.v : joueur.v, jeu.auVolant)) { /* dans les Caves du domaine, tenue par la roche */ }
  else if (chai.camera(dt, ego, cap, jeu.auVolant ? tr.v : joueur.v, jeu.auVolant)) { /* dans la halle du chai : la même que dehors, tenue par ses murs */ }
  else if (taille.camera(dt)) { /* posée devant le cep qu'on taille (taille.js) */ }
  else if (gestes.cadre) cam.cadrer(dt, gestes.cadre, col);
  else {
    // en dérive, la caméra suit à moitié la direction où l'on glisse (on voit le véhicule de trois quarts, en travers)
    let capCam = cap;
    if (jeu.auVolant && tr.v > 3 && Math.abs(tr.vT) > 0.8) capCam = cap + Math.atan2(tr.vT, tr.v) * 0.55 * Math.min(1, (Math.abs(tr.vT) - 0.8) / 2.5);
    // (en l'air, vehicules.js : la caméra ne monte qu'à moitié avec le véhicule ; il s'élève dans l'image, l'horizon tient)
    cam.suivre(dt, ego.x, ego.z, capCam, jeu.auVolant ? tr.v : joueur.v, jeu.auVolant, col, jeu.auVolant ? tr : null, ego.y - (jeu.auVolant && tr.haut > 0 ? 0.55 * tr.haut : 0));
  }
  if (!camLibre) { taille.raccord(dt); travaux.raccord(dt); } // (le sécateur rangé, le travail fini : la caméra qui suit reprend sans à-coup)
  hud.carte(ego.x, ego.z, cam.yaw, cap, cibleM, jeu.auVolant ? 1.45 : 2.2, COULEUR, routeM, jeu.auVolant ? null : VEH_CARTE, NAV);
}

// Le cadre d'ombre suit le joueur, décalé vers l'avant de la caméra (rien de perdu derrière elle),
// et se cale sur la grille de texels dans le repère de la lumière (pas de scintillement en marchant).
// La matrice d'ombre ne change que lorsque la carte est recalculée : carte et matrice restent d'accord.
// Dans les Caves du domaine (29/12/2026), la carte d'ombre sert aux lampes : la lumière tombe de la voûte, un peu de biais, 2,5 m
// au-dessus du sol (ce qui est plus haut, les tentures, les suspensions, le coteau, est derrière elle et ne porte pas) ; souterrain-plan.js la lit
const DCAVE = new THREE.Vector3(0.09, 1, 0.06).normalize(), CX = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), DCAVE).normalize(), CY = new THREE.Vector3().crossVectors(DCAVE, CX);
function placerLumiere(x, z, y = 0) {
  monde.ciel.position.copy(camera.position);
  const q = paliers.q;
  if (!q.ombres) return;
  if (jeu.souterrain?.ombre) {
    camera.getWorldDirection(DIR); const sc = monde.soleil.shadow.camera, p = (sc.right - sc.left) / q.ombreTaille, l = Math.hypot(DIR.x, DIR.z) || 1, av = q.boite * 0.3, px = camera.position.x + DIR.x / l * av, pz = camera.position.z + DIR.z / l * av, yc = 4.445;
    const u = Math.round((px * CX.x + yc * CX.y + pz * CX.z) / p) * p, v = Math.round((px * CY.x + yc * CY.y + pz * CY.z) / p) * p, w = px * DCAVE.x + yc * DCAVE.y + pz * DCAVE.z;
    CIBLE.copy(CX).multiplyScalar(u).addScaledVector(CY, v).addScaledVector(DCAVE, w); monde.soleil.target.position.copy(CIBLE); monde.soleil.position.copy(CIBLE).addScaledVector(DCAVE, 3.5); return;
  }
  camera.getWorldDirection(DIR);
  const l = Math.hypot(DIR.x, DIR.z) || 1, av = q.boite * 0.26;
  const sc = monde.soleil.shadow.camera, px = (sc.right - sc.left) / q.ombreTaille, py = (sc.top - sc.bottom) / q.ombreTaille;
  const cx = x + DIR.x / l * av, cz = z + DIR.z / l * av;
  const u = Math.round((cx * LX.x + cz * LX.z) / px) * px, v = Math.round((cx * LY.x + y * LY.y + cz * LY.z) / py) * py, w = cx * SOLEIL.x + y * SOLEIL.y + cz * SOLEIL.z;
  CIBLE.copy(LX).multiplyScalar(u).addScaledVector(LY, v).addScaledVector(SOLEIL, w);
  monde.soleil.target.position.copy(CIBLE);
  monde.soleil.position.copy(CIBLE).addScaledVector(SOLEIL, 100);
}
// Taches de contact de tout ce qui bouge (et des voitures garées)
// Un personnage à plus de 32 m de la caméra n'est plus dessiné dans la carte d'ombre (ses os, deux fois par image) : de
// si loin, sa tache de contact suffit
const OMBRE_PERSO2 = 32 * 32;
// Plus loin que q.persos (100 à 200 m selon le palier : une dizaine de pixels, déjà dans la brume), il n'est plus dessiné
// du tout, ni sa tache. Rend vrai s'il l'est.
const ombrePerso = (m, x, z) => {
  const dx = x - camera.position.x, dz = z - camera.position.z, d2 = dx * dx + dz * dz, L = paliers.q.persos, M = m.maillage, vu = d2 < L * L;
  // (sa forme pas encore à la carte graphique : elle part d'abord, il paraît ensuite ; envois.js. De près, ou la caméra tout
  // juste posée ailleurs, il est là tout de suite)
  if (vu && !envois.partis.has(M.geometry)) {
    if (d2 < 1600 || !envoyer || lod.n - lod.nSaut < 30) envois.partis.add(M.geometry);
    else { envois.pret(M.geometry); M.visible = false; return false; }
  }
  M.castShadow = d2 < OMBRE_PERSO2;
  lod.montrer(M, vu); // (en fondu : lod.js)
  return vu;
};
const TACHES = { tracteur: [1.38, 2.55], van: [1.15, 2.75], voiture: [0.95, 2.05], enjambeur: [1.35, 2.25], velo: [0.28, 0.95], car: [1.45, 6.2], camion: [1.3, 3.6], etroit: [0.8, 2.0], vendangeuse: [1.45, 2.4], enjambeurC: [1.35, 2.25], elevateur: [0.62, 1.5], gerbeur: [0.55, 1.45] }; // demi-largeur, demi-longueur (le van : le fourgon de 4,8 m, 09/12/2026)
function majTaches() {
  const t = taches;
  t.debut();
  if (!jeu.auVolant && joueur.m.groupe.visible) t.poser(joueur.pos.x, joueur.pos.z, 0.42, 0.42, 0, joueur.pos.y);
  if (isoles) { if (souterrain.isole) { souterrain.taches(t); for (const v of VEHICULES) if (v.m.groupe.parent) { const [lx, lz] = TACHES[v.genre], g = v.m.groupe; t.poser(g.position.x, g.position.z, lx, lz, 0, g.position.y, g.quaternion); } } solu.taches(t); eglise.taches(t); t.fin(); return; } // (chez Solumatic, dans l'église : ceux qui y sont, debout)
  manege.taches(t);
  for (const v of VEHICULES) { const [lx, lz] = TACHES[v.genre], g = v.m.groupe; t.poser(g.position.x, g.position.z, lx, lz, 0, g.position.y, g.quaternion); }
  { const g = mRem.groupe; t.poser(g.position.x, g.position.z, 1.2, 3.15, 0, g.position.y, g.quaternion); } // la remorque de palox
  if (mChariot.groupe.visible) { const g = mChariot.groupe; t.poser(g.position.x, g.position.z, 0.62, 1.35, 0, 0, g.quaternion); }
  for (const p of passants) if (p.present && ombrePerso(p.p.m, p.p.pos.x, p.p.pos.z)) t.poser(p.p.pos.x, p.p.pos.z, 0.4, 0.4, 0, p.p.pos.y);
  for (const f of clients.liste) if (clients.dehors(f) && ombrePerso(f.p.m, f.p.pos.x, f.p.pos.z)) t.poser(f.p.pos.x, f.p.pos.z, 0.4, 0.4, 0, f.p.pos.y); // (le propriétaire du château, sur sa colline)
  for (const f of gens3.liste) if (gens3.dehors(f) && ombrePerso(f.p.m, f.p.pos.x, f.p.pos.z)) t.poser(f.p.pos.x, f.p.pos.z, 0.4, 0.4, 0);
  for (const f of gens4.liste) if (gens4.dehors(f) && ombrePerso(f.p.m, f.p.pos.x, f.p.pos.z)) t.poser(f.p.pos.x, f.p.pos.z, 0.4, 0.4, 0);
  for (const p of assis) if (ombrePerso(p.m, p.m.groupe.position.x, p.m.groupe.position.z)) t.poser(p.m.groupe.position.x, p.m.groupe.position.z, 0.45, 0.45, 0);
  velos.taches(t, ombrePerso); // (les vélos et leurs cyclistes)
  for (const m of voituresM) t.poser(m.position.x, m.position.z, 1.1, 2.25, m.rotation.y, m.position.y);
  parvis.taches(t, ombrePerso);
  chien.taches(t, ombrePerso);
  for (const ch of chats) ch.taches(t, ombrePerso);
  tonnellerie.taches(t, ombrePerso);
  cooperative.taches(t, ombrePerso);
  village.taches(t, ombrePerso);
  quartier.taches(t, ombrePerso);
  habitants.taches(t, ombrePerso);
  chariots.taches(t, ombrePerso);
  restos.taches(t, ombrePerso);
  ecole.taches(t, ombrePerso);
  visiteurs.taches(t, ombrePerso);
  t.fin();
}
// Les véhicules du joueur et la remorque, au-delà de la brume, ne se voient plus : ni dessinés, ni leur ombre. La brume
// (modeles.js) se compte dans l'axe de la caméra ; sous 5 m de haut, à 6 m de sa fin, elle couvre déjà tout à moins d'un
// demi-ton près (smoothstep) ; plus haut (sur les collines), elle n'est pleine qu'à 1,4 fois sa fin. R : la
// demi-longueur du plus long (la remorque, timon compris), de la marge.
const AXE = new THREE.Vector3();
function voirLoin() {
  camera.getWorldDirection(AXE);
  const c = camera.position, fin = scene.fog.far, R = 6;
  for (let i = 0; i < LOINS.length; i++) {
    const g = LOINS[i], p = g.position, prof = (p.x - c.x) * AXE.x + (p.y - c.y) * AXE.y + (p.z - c.z) * AXE.z - R;
    const vu = prof < (p.y + 4.6 < 5 ? fin - 6 : fin * BRUME_PLEINE);
    if (g.visible !== vu) g.visible = vu;
  }
  // (27/12/2026) les voitures de la départementale et le car de la ligne 12 aussi (hauts de moins de 5 m : couverts à 6 m de
  // la fin de la brume) : de l'entrée est, les quatre voitures à l'autre bout de la carte faisaient seize appels de dessin
  for (let i = 0; i < voitures.length; i++) {
    const g = voitures[i].mesh, p = g.position, vu = (p.x - c.x) * AXE.x + (p.y - c.y) * AXE.y + (p.z - c.z) * AXE.z - 3 < fin - 6;
    if (g.visible !== vu) g.visible = vu;
  }
  for (const car of quartier.cars) {
    if (car.etat === 'absent') continue;
    const g = car.mesh, vu = (car.x - c.x) * AXE.x - c.y * AXE.y + (car.z - c.z) * AXE.z - 8 < fin - 6;
    if (g.visible !== vu) g.visible = vu;
  }
}
// Tout ce qui précède le dessin d'une image : décor animé, ombre, herbe proche
// Noël au village et l'hiver (noel.js, hiver.js) : l'étape du décor d'après le jour, les lumières d'après l'heure, les
// fumées des cheminées, la neige qui étouffe l'ambiance (audio.js)
const NOEL_C = { minutes: 0, camera, hauteur: 800, dedans: false, sansVue: false, loin: 400, brume: [75, 350] };
let tHiver = 0;
function majNoel() {
  const C = NOEL_C;
  C.minutes = jeu.minutes; C.dedans = !!jeu.dedans || !!isoles; C.sansVue = C.dedans && jeu.dedans !== 'maison'; // (de la maison, on voit dehors par les fenêtres)
  C.hauteur = renderer.domElement.height; C.loin = camera.far;
  if (scene.fog) { C.brume[0] = scene.fog.near; C.brume[1] = scene.fog.far; }
  monde.noel.maj(C);
  manege.eclairer(C, Math.min(1, Math.max(0, temps - tHiver)));
  rive.maj(Math.min(1, Math.max(0, temps - tHiver)), jeu.auVolant ? tr.pos : joueur.pos);
  monde.hiver.maj(Math.min(1, Math.max(0, temps - tHiver)), C); tHiver = temps;
  son.neige(C.dedans ? 0 : TEMPS.neige);
}
// Le flou de mouvement (rendu.js) : au volant, il vient avec la vitesse (de 18 à 50 km/h) ; le véhicule, son conducteur et ce
// qu'il tire restent nets : sa boîte, dans son repère, calculée une fois
const mFlou = new THREE.Matrix4(), bFlou = new THREE.Box3();
function boiteEngin(m) {
  if (m.boiteFlou) return m.boiteFlou;
  const b = new THREE.Box3(); m.groupe.updateWorldMatrix(true, true); const inv = mFlou.copy(m.groupe.matrixWorld).invert().clone();
  m.groupe.traverse(o => { if (!o.isMesh || o.isSkinnedMesh || !o.geometry.attributes.position || !o.castShadow) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b.union(bFlou.copy(o.geometry.boundingBox).applyMatrix4(mFlou.multiplyMatrices(inv, o.matrixWorld))); });
  b.min.x -= 0.2; b.max.x += 0.2; b.min.z -= 0.25; b.max.z += 0.25; b.max.y += 0.9; b.min.y = 0.06;
  return m.boiteFlou = b;
}
function flouter(dt) {
  const F = rendu.flou, v = Math.abs(tr.v);
  F.force = jeu.auVolant && etat === 'jeu' && !jeu.dedans && !camLibre && !photo.actif && !att.attelee ? Math.min(1, Math.max(0, (v - 5) / 9)) : 0;
  F.dt = dt; F.tenu = jeu.auVolant && etat === 'jeu'; if (F.tenu) { F.groupe = tm.groupe; F.boite = boiteEngin(tm); }
  rendu.temporel = !camLibre && !photo.actif ? 1 : 0; // (l'anticrénelage temporel, rendu.js : dans la boucle du jeu seulement)
}
function avantRendu(ego) {
  UNI.uTemps.value = temps;
  majNoel();
  if (!tactile && !paliers.q.bas && !isoles) monde.panorama(renderer, temps); // (le ciel que reflètent les matières : ciel.js)
  // (les poussières dans le soleil : particules.js ; sur ordinateur, dehors, de jour, sans neige ni ciel bouché)
  particules.soleil(tactile || paliers.q.bas || jeu.dedans || isoles || tunnel.dedans ? 0 : (0.3 + 0.5 * UNI.uDore.value) * (1 - UNI.uNuit.value) * (1 - TEMPS.couvert) * (1 - TEMPS.neige));
  if (camLibre) ego = camera.position; // caméra posée à la main (captures) : l'ombre suit ce qu'on regarde
  placerLumiere(ego.x, ego.z, camLibre ? 0 : ego.y);
  voirLoin();
  majTaches();
  if (!isoles) { monde.maj(camera.position.x, camera.position.z); piste.maj(visiteurs, temps); }
  // dans le bureau, la pièce ne reçoit pas d'ombre portée : on ne recalcule pas la carte d'ombre
  const q = paliers.q;
  // Au palier moyen, la carte n'est refaite qu'une image sur deux. Ce qui roule sous la caméra l'attendait une image sur
  // deux : le van à 15 m/s laissait son ombre 25 cm en arrière, et celle qu'il reçoit de lui-même (son hayon, ses flancs au
  // soleil rasant) s'allumait et s'éteignait 30 fois par seconde (Teddy, 09/12/2026 : « je vois par exemple des
  // sintillements quand on conduit » ; mesuré : 1 % de l'image, tout autour du van, de plus de 8 niveaux à chaque image en
  // retard). Elle est refaite dès que ce qu'on suit a bougé d'un demi-texel depuis la dernière (3,5 cm au palier moyen) :
  // à chaque image en roulant ou en courant, une image sur deux en marchant ou à l'arrêt.
  const dx = ego.x - xOmbre, dz = ego.z - zOmbre, demi = 0.5 * q.boite / Math.max(q.ombreTaille, 1), bouge = dx * dx + dz * dz > demi * demi;
  if (q.ombres && (!jeu.dedans || jeu.dedans === 'maison') && (++nOmbre >= q.ombrePas || bouge)) {
    nOmbre = 0; renderer.shadowMap.needsUpdate = true; xOmbre = ego.x; zOmbre = ego.z;
    const c = monde.soleil.shadow.camera;
    monde.ombres(monde.soleil.target.position, c.right, c.top);
  }
}
// Les matrices, avant chaque rendu. three.js (r170) recalcule à chaque image celles de tout ce qui est dans la scène, caché
// ou non : les 18 os de chaque personnage lointain ou derrière une cloison comme les autres (le matrixWorldAutoUpdate que
// perso.js et chien.js font suivre à leur visibilité ne coupe que la matrice du groupe : three.js descend quand même dans
// ses enfants, et les force). On descend soi-même, sans entrer sous ce qui ne se met pas à jour (un personnage, le chien,
// cachés) : ses os seront recalculés dès qu'il se remontrera (ce qu'on lit de ses os ailleurs passe par updateWorldMatrix).
// Le reste à l'identique ; une classe qui a sa propre mise à jour (SkinnedMesh : bindMatrixInverse) la garde. Matrices
// recalculées par image : au bourg 2 250 -> 1 310, sur la place 2 250 -> 1 360, au domaine 2 270 -> 680, au château
// 3 140 -> 1 220.
// Un personnage hors du champ de la caméra et à plus de 32 m (sans ombre portée) n'a pas besoin de ses os : ils ne sont pas
// recalculés ici (lod.js : horsVue ; il est toujours posé, ses os repartent de sa pose du moment en revenant dans le champ,
// 2 m avant le bord de l'image). Au volant d'un véhicule (son parent bouge), il suit toujours.
{
  const MAJ0 = THREE.Object3D.prototype.updateMatrixWorld;
  const descendre = (o, force) => {
    if (o.updateMatrixWorld !== MAJ0) { o.updateMatrixWorld(force); return; }
    if (o.horsVue !== undefined) { o.horsVue = !force && o.parent === scene && lod.horsVue(o); if (o.horsVue) return; }
    if (o.matrixAutoUpdate) o.updateMatrix();
    if (o.matrixWorldNeedsUpdate || force) { o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix); o.matrixWorldNeedsUpdate = false; force = true; }
    const e = o.children;
    for (let i = 0; i < e.length; i++) if (e[i].matrixWorldAutoUpdate !== false) descendre(e[i], force);
  };
  // La scène elle-même ne bouge jamais : sans cela, three.js recalculait sa matrice à chaque image et l'en marquait changée,
  // ce qui forçait tout ce qu'elle contient (le décor figé compris, et les personnages hors du champ : horsVue n'agissait
  // jamais) à refaire sa matrice du monde. Avec horsVue (28/11/2026, palier haut), multiplications de matrices par image,
  // rendu compris : au domaine 1 560 -> 950, sur la place 2 680 -> 1 920, au bourg 3 190 -> 2 600, à l'école 3 010 -> 2 280,
  // au château 2 820 -> 2 570, la cour des portes ouvertes 2 560 -> 1 940.
  scene.matrixAutoUpdate = false;
  scene.updateMatrixWorld = function (force) {
    lod.maj(hauteurE * paliers.ratio, paliers.q); // (la caméra de l'image, avant les personnages et les détails : lod.js)
    if (this.matrixAutoUpdate) this.updateMatrix();
    if (this.matrixWorldNeedsUpdate || force) { this.matrixWorld.copy(this.matrix); this.matrixWorldNeedsUpdate = false; force = true; }
    const e = this.children;
    for (let i = 0; i < e.length; i++) if (e[i].matrixWorldAutoUpdate !== false) descendre(e[i], force);
  };
}
const envois = new Envois(renderer, scene, camera); // (ce qui approche part à la carte graphique un peu en avance : envois.js)
let envoyer = false; // (les envois étalés tournent : en jeu, dehors)
const rendre = () => { const e = envoyer = etat === 'jeu' && !jeu.dedans && !isoles; if (e) envois.avant(paliers.q); renderer.render(scene, camera); if (e) envois.apres(); };

// (31/12/2026) Le seuil de 10,5 ms en jeu est devenu une mesure de l'écran (outils.js : CADENCE) : mêmes cadences à 60, 90 et
// 120 Hz, et 100 images/s au lieu de 50 sur un écran à 100 Hz.
// Cadence : 60 images/s sur un écran à 60 ou 120 Hz (une image sur deux à 120 : le double chaufferait pour rien), 90 sur un
// écran à 90 Hz (le seuil était à 12,5 ms : une image sur deux y passait, 45 images/s seulement), 30 sur l'accueil et derrière le téléphone, 15 derrière le PC et la carte de fin (monde voilé et
// ralenti). Seuils en ms un peu sous l'intervalle visé : on reste calé sur la synchro de l'écran.
let dernier = performance.now();
// Le garde-fou (panne.js, 31/12/2026) : une erreur dans une image ne fige plus le jeu en silence. Une image ratée de temps
// en temps ne coupe rien ; une erreur qui revient à chaque image (une trentaine de suite) arrête la boucle, la partie
// enregistrée si le moment est sûr, et une carte propose de recharger. Une image sautée (uneImage rend false) ne compte pas.
function boucle(maintenant) {
  if (PANNE.arret) return;
  requestAnimationFrame(boucle);
  try { if (uneImage(maintenant) !== false) PANNE.n = 0; } catch (e) { PANNE.rate(e); }
}
function uneImage(maintenant) {
  // (pas d'image : onglet caché, ou les shaders d'un nouveau palier qui compilent ; ce qui a été tapé pendant ce temps n'est pas rejoué d'un coup)
  // (ni la carte graphique reprise par le système : rien n'avance à l'aveugle)
  const pasJeu = CADENCE.pas(maintenant); // (l'intervalle de l'écran, mesuré : outils.js)
  if (document.hidden || !paliers.pret || PANNE.sansCarte) { dernier = maintenant; if (etat === 'jeu') { ctrl.actions.length = 0; ctrl.touchers.length = 0; } return false; }
  const enJeu = etat === 'jeu', voile = enJeu && (pc.ouvert || jeu.finVue);
  const pas = voile ? 60 : !enJeu ? 45 : tel.ouvert ? 29 : pasJeu; // (l'accueil : la sonde seule, espacée, la maquette a ses propres images)
  if (maintenant - dernier < pas) return false;
  const tDebut = performance.now();
  const ms = maintenant - dernier;
  const dt = Math.min(voile ? 0.1 : 0.05, ms / 1000);
  dernier = maintenant;
  // l'appareil photo sorti (photo.js) : le monde est figé, seule la caméra tourne autour de ce qu'on photographie
  if (enJeu && photo.actif) { photo.maj(dt); lod.temps += dt; avantRendu(jeu.auVolant ? tr.pos : joueur.pos); rendre(); ctrl.actions.length = 0; ctrl.touchers.length = 0; return; }
  temps += dt; lod.temps += dt;
  // l'accueil : la maquette couvre le monde et s'anime toute seule. Tant que la sonde de qualité mesure le monde
  // (qualite.js), c'est lui qu'on dessine ici ; ensuite, plus rien
  if (!enJeu && ouverture) return; // (les premiers dessins, menés à petits pas : ouvrir)
  if (!enJeu && maquette && paliers.sonde.finie) { maquette.libre(); vitrine(0); return; }
  if (etat === 'accueil') vitrine(dt);
  else { miseAJour(dt); if ((tSauve += dt) > 4) { tSauve = 0; sauver(); } }
  particules.maj(dt);
  monde.moulin.rotation.x -= dt * 0.35; // les ailes du moulin des Grands Champs
  flouter(dt);
  const ego = etat === 'accueil' ? VISE : etat === 'jeu' && jeu.auVolant ? tr.pos : joueur.pos;
  avantRendu(ego);
  hud.update(dt, camera, largeur, hauteurE);
  // téléphone, PC ou carte de fin : monde voilé, dessiné à cadence réduite (voir plus haut), sans mesure
  // (derrière la carte de fin, la maquette couvre tout : le monde n'est pas dessiné)
  if (enJeu && (tel.ouvert || voile)) { if (!(jeu.finVue && maquette)) rendre(); return; }
  // (les matières des Caves, si la partie est partie avant : en descendant vers la Loire)
  if (souterrain.temoins && !(caves0.reste && !caves0.reste.length && !souterrain.temoins.parent) && ego.z > 120 && (caves0.t -= dt) < 0) { caves0.t = 2; if (caves0.lie) caveSuivante(); else if (!caves0.demande) { caves0.demande = true; lierCaves(); } }
  // les premières images compilent les shaders ; ensuite la sonde mesure le vrai coût d'une image (qualite.js)
  paliers.rendreImage(rendre, tDebut);
  // le programme d'ombre des vélos qui roulent (velos.js), compilé d'avance : une fois la carte d'ombre faite, et de nouveau
  // si sa sorte change (palier)
  const sm = renderer.shadowMap;
  if (sm.enabled && ombreVelo !== sm.type && monde.soleil.shadow.map) { ombreVelo = sm.type; precompilerOmbre(renderer, scene, camera, monde.soleil.shadow.map); }
}
let ombreVelo = -1;

function redimensionner() {
  const el = $('jeu');
  if (!el.clientWidth || !el.clientHeight) return; // (page pas encore mise en page, ou réduite à rien : le rapport de la caméra serait faux)
  largeur = el.clientWidth; hauteurE = el.clientHeight;
  paliers?.ecran();
  renderer.setSize(largeur, hauteurE, false);
  camera.aspect = largeur / hauteurE;
  camera.fov = camera.aspect < 0.8 ? 72 : 60;
  camera.updateProjectionMatrix();
}
// (la fenêtre, la rotation du téléphone, le zoom : une image aussitôt, changer la taille du canevas l'efface ; l'observateur
// voit aussi la taille de #jeu qui n'arrive qu'après « resize » à la rotation, sur iOS)
const retaille = () => {
  const el = $('jeu');
  if (el.clientWidth === largeur && el.clientHeight === hauteurE && (window.devicePixelRatio || 1) === paliers.dpr) return; // (rien n'a changé : retailler effacerait l'image pour rien)
  redimensionner();
  if (paliers.pret && !document.hidden) rendre();
};
addEventListener('resize', retaille);
if (window.ResizeObserver) new ResizeObserver(retaille).observe($('jeu'));
// La carte graphique reprise par le système (onglet longtemps en arrière-plan sur téléphone, mémoire pleine) : les textures
// peintes ont libéré leur copie (atlas.js, modeles.js), on ne peut pas les renvoyer. La partie est enregistrée, et la page
// rechargée au retour du contexte : « Continuer » la reprend.
// (31/12/2026) Tant qu'elle est perdue, la boucle n'avance plus rien et une carte le dit (panne.js) ; si elle ne revient pas,
// la carte propose de recharger.
renderer.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); sauver(); PANNE.perdu(); });
PANNE.sauver = () => sauver(); PANNE.taire = () => son.taire();
renderer.domElement.addEventListener('webglcontextrestored', () => location.reload());
rendu.soleil = monde.soleil; // (ses rayons dans l'air : rendu.js)
if (L.loire.eau && !tactile) rendu.miroirs.push(new Miroir(L.loire.eau, LEVEE.eau)); // (la Loire, un vrai miroir : miroir.js)
// (la piste cirée de la salle des fêtes, aux Caves : elle naît avec la salle, souterrain-decor.js)
if (!tactile) souterrain.surPiste = m => { const q = new Miroir(m, m.userData.y, { U: m.userData.U, vu: c => souterrain.ici && m.parent.visible && Math.hypot(c.position.x - 50, c.position.z - 394.4) < 34 }); q.regler(rendu.pasMiroir); rendu.miroirs.push(q); };
redimensionner();
paliers.appliquer(paliers.q);
// toujours compiler au démarrage (appliquer ne le fait que si le type d'ombre change : sinon l'image restait noire)
if (!paliers.nCompil) paliers.compiler();

/* ------------------------------------------------------------------ l'accueil
   La maquette le couvre (maquette.js). Dessous, le monde se dessine le temps de la sonde de qualité : la cour du domaine,
   là où la partie commence, avec le personnage choisi (posé là pour l'accueil ; lancer le remet au départ). */
const PLAN = { heros: [-92, -56, -0.93], de: [-96.1, 1.65, -53.1], a: [-95.3, 1.5, -53.7], vise: [-92, 1.2, -56], decale: 0.3, decaleV: 0.16 };
const VISE = new THREE.Vector3(), LOIN = { x: 1e4, y: 0, z: 1e4 }; // (personne ne réagit à la caméra de l'accueil)
let pose = false;
function vitrine(dt) {
  if (!pose) { pose = true; joueur.placer(...PLAN.heros); }
  // au clavier et à la manette : Entrée, E ou A lancent ce que propose le grand bouton (controles.js : 'agir' ; rien
  // n'arrive ici quand une fenêtre est ouverte, ses touches ne remontent pas)
  if (ctrl.actions.length) { const agir = ctrl.actions.includes('agir'); ctrl.actions.length = 0; if (agir && !$('ma-partie').open && !$('partage').open && !$('a-propos').open && !demo.ouverte) $('jouer').click(); }
  if (!dt) return;
  cam.plan(PLAN, 0, largeur > hauteurE * 1.15);
  VISE.set(PLAN.vise[0], PLAN.vise[1] - 1.2, PLAN.vise[2]); // (l'ombre suit ce qu'on regarde)
  joueur.sync(dt, temps);
  if (peuple) bourg(dt, LOIN);
}

/* L'ouverture (28/12/2026 ; Teddy : « une vraie stratégie d'ouverture du jeu avec une optimisation maximale [...] sans perdre de
   la qualité [...] afin que la page d'accueil ne rame pas »). Le monde construit (par tranches : chargement.js), il reste, dans
   l'ordre : 1. les gens du bourg, un à la fois, pendant que les shaders compilent en tâche de fond ; 2. les premiers dessins :
   une matière dessinée pour la première fois finit de se compiler sur la carte graphique, une forme lui est envoyée ; tout
   dans une seule image, l'accueil gelait de 1 à 8 s. `roder` les dessine derrière la maquette par petits lots, et attend que la
   carte graphique ait fini (une barrière, sans bloquer la page) avant le suivant ; la taille des lots suit l'appareil. La
   partie commence avec tout déjà prêt : rien n'est retiré de l'image. */
let ouverture = true;
const partie = () => etat !== 'accueil'; // (la partie est partie : CL.jouer, les bancs)
async function carteLibre() { // la carte graphique a tout fini (6 s au plus)
  const gl = renderer.getContext(); if (!gl.fenceSync) return;
  const b = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), t0 = performance.now(); gl.flush();
  while (performance.now() - t0 < 6000 && !partie()) { const r = gl.clientWaitSync(b, 0, 0); if (r === gl.ALREADY_SIGNALED || r === gl.CONDITION_SATISFIED || r === gl.WAIT_FAILED) break; await pause(4); }
  gl.deleteSync(b);
}
async function roder() {
  vitrine(0.016); avantRendu(VISE); scene.updateMatrixWorld(); camera.updateMatrixWorld();
  const F = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)), S = new THREE.Sphere(), vus = new Set(), lots = [];
  const voir = o => {
    if (!o.visible) return;
    if ((o.isMesh || o.isLine || o.isPoints || o.isSprite) && o.layers.mask === 1) {
      const g = o.geometry; if (g && !g.boundingSphere && !o.isSkinnedMesh && !o.isInstancedMesh) g.computeBoundingSphere();
      const s = o.isInstancedMesh || o.isSkinnedMesh ? o.boundingSphere : g && g.boundingSphere;
      const dedans = !o.frustumCulled || !s || F.intersectsSphere(S.copy(s).applyMatrix4(o.matrixWorld)) || (o.castShadow && S.center.distanceTo(VISE) < S.radius + 70);
      if (dedans) {
        const m = [].concat(o.material)[0], cle = m.uuid + (o.isInstancedMesh ? 'i' : '') + (o.isSkinnedMesh ? 'p' : ''), neuf = !vus.has(cle); vus.add(cle);
        let oc = 0; if (g && !vus.has(g.uuid)) { vus.add(g.uuid); for (const k in g.attributes) oc += (g.attributes[k].array || g.attributes[k].data?.array || { byteLength: 0 }).byteLength; oc += g.index ? g.index.array.byteLength : 0; }
        lots.push({ o, cout: (neuf ? 1 : 0.01) + oc / 1.5e6 });
      }
    }
    for (const c of o.children) voir(c);
  };
  voir(scene);
  const objets = caches = lots.map(l => l.o);
  for (const o of objets) o.layers.mask = 0;
  try {
    let budget = 1.5;
    for (let i = 0; i < lots.length && !partie();) {
      const t = performance.now(), i0 = i; let c = 0;
      while (i < lots.length && (i === i0 || c + lots[i].cout <= budget)) { c += lots[i].cout; lots[i++].o.layers.mask = 1; }
      if (renderer.shadowMap.enabled) renderer.shadowMap.needsUpdate = true;
      rendre(); await carteLibre();
      if (!caches) return; // (la partie est partie)
      for (let k = i0; k < i; k++) lots[k].o.layers.mask = 0;
      budget = Math.max(0.5, Math.min(12, budget * Math.max(0.4, Math.min(2, 30 / (performance.now() - t))))); // (30 ms par lot)
      await pause(0);
    }
  } finally { rendreCaches(); }
}
/* Les matières des Caves et de la falaise (31/12/2026 ; souterrain-decor.js : temoin) : leurs cinq programmes, 2 s de premier
   dessin, ne retardent plus « Jouer ». Compilés en tâche de fond puis dessinés un par un derrière l'accueil, la qualité mesurée ;
   la partie commencée avant, ils attendent qu'on descende vers la Loire (boucle), un toutes les deux secondes. */
const caves0 = { reste: null, lie: false, t: 0 };
function caveSuivante() { // un témoin dessiné avec l'image : rend faux quand il n'y en a plus
  const g = souterrain.temoins, L = caves0.reste ||= [...g.children]; for (const o of g.children) o.visible = false;
  if (!L.length) { scene.remove(g); return false; }
  if (!g.parent) scene.add(g);
  L.shift().visible = true; g.updateMatrixWorld(true); return true;
}
const lierCaves = () => renderer.compileAsync(souterrain.temoins, camera, scene).then(() => { caves0.lie = true; }, () => { caves0.lie = true; });
async function preparerCaves() {
  while (!paliers.sonde.finie && !partie()) await pause(60);
  if (partie()) return; await lierCaves();
  while (!partie() && caveSuivante()) { rendre(); await carteLibre(); await pause(30); }
  if (caves0.reste && !caves0.reste.length) { caveSuivante(); mesures.caves = Math.round(performance.now()); }
}
async function ouvrir() {
  try {
    await charge.etape('gens');
    gensPas ||= peuplerPas(); await charge.mener(gensPas, partie); // (la partie partie avant : peupler finit)
    await charge.etape('ombres');
    while (!paliers.pret && !partie()) await pause(8);
    await charge.etape('images');
    if (!partie()) { await roder(); if (!partie()) { avantRendu(VISE); rendre(); await carteLibre(); } }
  } catch (e) { console.error(e); peupler(); }
  paliers.sonde.n = 16; ouverture = false; dernier = performance.now(); // (les shaders ont déjà servi : la sonde commence plus tôt)
  mesures.ouvert = Math.round(performance.now());
  charge.finir(pretAJouer0); preparerCaves();
}

/* ------------------------------------------------------------------ écrans */
for (const b of document.querySelectorAll('.perso')) {
  // vigneron ou vigneronne, en gardant l'apparence choisie dans les Réglages (perso.js : HEROS, vigneron2...)
  b.setAttribute('aria-pressed', String(b.dataset.h === choixHeros.replace('2', '')));
  b.addEventListener('click', () => jeu.changerHeros(b.dataset.h + (choixHeros.endsWith('2') ? '2' : '')));
}
// Jouer : la mission 1 ; ou directement la mission 2 ou la 3 (la tournée prend un bon quart d'heure)
/* Jouer avant la fin du chargement (chargement.js) : on retient la demande, le son et le plein écran partent tout de suite
   (il leur faut le geste du joueur), la partie dès que tout est prêt (pretAJouer0, à la fin de peupler). m : une mission,
   ou 'jouer' (le grand bouton : ce qu'il propose, vu au moment de lancer : missionDuBouton) */
function demarrerPartie(m, rejouee) {
  // la première fois : l'inscription (inscription.js), même pendant le chargement ; puis la partie, sur le geste du joueur
  if (inscription.ouverte) return; // (Entrée sur « Jouer » resté sous la carte d'inscription : la partie partait dessous)
  if (!rejouee && inscription.aDemander()) { inscription.demander(() => demarrerPartie(m)); return; }
  if (pretAJouer) { lancer(m === 'jouer' ? missionDuBouton() : m); return; }
  retenir(m); son.demarrer(); pleinEcran();
}
function pretAJouer0() {
  pretAJouer = true;
  if (demandee) { const m = demandee; demandee = null; demarrerPartie(m); }
}
// Le plein écran à la demande (Teddy, 23/12/2026) : le bouton du HUD sous l'heure, la touche F, les Réglages du téléphone ;
// rien là où le navigateur ne le permet pas (Safari sur iPhone)
const plein = {
  possible: !!(document.fullscreenEnabled && document.documentElement.requestFullscreen),
  get actif() { return !!document.fullscreenElement; },
  basculer() {
    if (!this.possible) return;
    try { (this.actif ? document.exitFullscreen() : document.documentElement.requestFullscreen())?.catch(() => {}); } catch (_) { /* refusé */ }
  },
};
jeu.plein = plein;
$('plein').hidden = !plein.possible;
$('plein').addEventListener('click', e => { e.currentTarget.blur(); son.jouer('tap'); plein.basculer(); });
document.addEventListener('fullscreenchange', () => { $('plein').setAttribute('aria-pressed', String(plein.actif)); $('plein').setAttribute('aria-label', plein.actif ? 'Quitter le plein écran' : 'Plein écran'); });
addEventListener('keydown', e => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.key.toLowerCase() !== 'f' || etat !== 'jeu' || pc.ouvert || (e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) return;
  plein.basculer();
});
/* ------------------------------------------------------------------ l'appareil photo et le partage (photo.js, partage.js)
   cliche(w, h, vue) : l'image du moment, lue juste après le rendu (le canevas n'est lisible qu'à ce moment-là), le milieu
   de l'écran au rapport w / h, sur un canevas de w x h. Si l'écran a moins de pixels que la carte, cette image-là est
   rendue plus fin (le rapport de pixels monté le temps d'un rendu, 6 millions de pixels au plus), puis tout revient.
   vue : { de, vise }, une caméra posée pour cette image seulement (la carte d'une mission finie dans une pièce). */
function cliche(w, h, vue = null) {
  const r = w / h, r0 = renderer.getPixelRatio(), ego = jeu.auVolant ? tr.pos : joueur.pos;
  const r1 = Math.min(w / Math.min(largeur, hauteurE * r), 3, Math.sqrt(6e6 / (largeur * hauteurE))), net = r1 > r0 * 1.05;
  const P0 = camera.position.clone(), Q0 = camera.quaternion.clone(), libre0 = camLibre;
  const out = document.createElement('canvas'); out.width = w; out.height = h;
  try {
    if (vue) { camLibre = true; camera.position.set(...vue.de); camera.lookAt(...vue.vise); }
    if (net) renderer.setPixelRatio(r1);
    avantRendu(ego); rendre();
    const cv = renderer.domElement, cw = Math.min(cv.width, cv.height * r), ch = cw / r;
    out.getContext('2d').drawImage(cv, (cv.width - cw) / 2, (cv.height - ch) / 2, cw, ch, 0, 0, w, h);
  } finally {
    if (net) renderer.setPixelRatio(r0);
    if (vue) { camLibre = libre0; camera.position.copy(P0); camera.quaternion.copy(Q0); }
    if (net || vue) { avantRendu(ego); rendre(); }
  }
  return out;
}
const dateHeure = m => { const h = Math.floor(heureDe(m)); return PARTAGE.carte.quand(dateJeu(jourDe(m)), `${Math.floor(h / 60)} h ${String(h % 60).padStart(2, '0')}`); }; // (les minutes du jeu ne sont pas entières)
const SUJET = { x: 0, y: 0, z: 0, vehicule: false, fixe: false };
const photo = new Photo({
  camera, sol: relief.sol, col, cliche, ctrl,
  sujet: () => { const p = jeu.auVolant ? tr.pos : joueur.pos; SUJET.x = p.x; SUJET.y = p.y; SUJET.z = p.z; SUJET.vehicule = jeu.auVolant; SUJET.fixe = !!jeu.dedans; return SUJET; },
  contexte: () => ({ domaine: nomDomaine(), date: dateHeure(jeu.minutes) }),
  // (ni à l'accueil, ni derrière l'ordinateur, la carte de fin, « Ma partie » ou l'inscription, ni pendant un fondu)
  peut: () => etat === 'jeu' && !pc.ouvert && $('fin').hidden && !$('ma-partie').open && !$('a-propos').open && !demo.ouverte && !inscription.ouverte && !$('fondu').classList.contains('noir'),
  entrer() { if (tel.ouvert) tel.fermer(); ctrl.relacher(); son.jouer('tap'); taille.sansReperes(); },
  sortir() { ctrl.relacher(); ctrl.actions.length = 0; ctrl.touchers.length = 0; dernier = performance.now(); },
});
jeu.photo = () => photo.ouvrir();
// la touche P : sortir l'appareil (le ranger : photo.js, qui prend le clavier tant qu'il est sorti)
addEventListener('keydown', e => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.code !== 'KeyP' || photo.actif || (e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) return;
  if (tel.ouvert && !mission.peutFermer()) return; // (en ligne avec un client : on reste en ligne)
  photo.ouvrir();
});
/* La carte d'une mission gagnée, à partager depuis la carte de fin (« Partager ») : l'image du moment, ou, la mission finie
   dans une pièce (le bureau du chai, la maison), le domaine vu des Perrières, à l'heure qu'il est ; le nom de la mission,
   le jour et l'heure du jeu où elle s'est finie, le compte des missions gagnées (ce que le jeu mesure : ni temps ni note). */
const VUE_DOMAINE = { de: [-143, 8, -95], vise: [-95, 2.5, -53] };
async function partagerFin() {
  const id = finDe, M = MISSIONS.liste.find(m => m.id === id);
  if (!M || partage.ouvert || partageOccupe) return null;
  partageOccupe = true;
  try { return await partagerFin2(id, M); } finally { partageOccupe = false; }
}
let partageOccupe = false; // (deux touchers pendant l'attente des polices faisaient deux cartes)
async function partagerFin2(id, M) {
  const dedans = !!jeu.dedans || chai.dansChai, dehors = jeu.dedans !== 'solumatic' && jeu.dedans !== 'eglise' && jeu.dedans !== 'cave';
  const image = cliche(CARTE.w, CARTE.h, dedans && dehors ? VUE_DOMAINE : null);
  await policesPartage();
  if ($('fin').hidden) return null; // (« Continuer » touché pendant l'attente : pas de partage sur le jeu qui tourne)
  const gagnees = Math.max(1, MISSIONS.liste.filter(m => SAUVE.gagnees[m.id] || m.id === id).length);
  const carte = carteMission(image, { n: MISSIONS.liste.indexOf(M) + 1, mission: M.titre, domaine: nomDomaine(), quand: dateHeure(finQuand), gagnees });
  await partage.montrer({ titre: PARTAGE.mission.titre, image: carte, nom: PARTAGE.mission.fichier(id), texte: PARTAGE.mission.textes[id] });
  return carte;
}
$('fin-partage').addEventListener('click', e => { e.currentTarget.blur(); partagerFin(); });

function pleinEcran() { if (tactile) { try { document.documentElement.requestFullscreen?.().catch(() => {}); } catch (_) { /* refusé */ } } }
function lancer(m) { // 'tournee', 'traitement', 'habillage', 'portes', 'vrac', 'caisse' (la caisse des portes ouvertes, rejouée), 'fin' (le jeu fini : ?fin), ou 'reprendre' (la partie enregistrée)
  // (31/12/2026 : le jeu fini, la partie enregistrée est déjà le domaine sans mission ; « Rejoindre mon domaine » la reprend,
  // au lieu d'ouvrir un autre domaine au 9 décembre qui ne sait rien des six missions. Le jeu libre à part reste pour qui n'a
  // pas fini : il protège la mission en cours.)
  if (m === 'domaine' && jeuFiniEnregistre()) m = 'reprendre';
  peupler();
  mesure.demarrer(); mesurer('partie', { mission: String(m) }); // (mesure.js : après « Jouer » seulement ; 'domaine' : le jeu libre, 'reprendre' : « Continuer »)
  ctrl.actions.length = 0; ctrl.touchers.length = 0; // rien de ce qui a été tapé sur l'accueil n'est rejoué
  son.demarrer();
  if (!document.fullscreenElement) pleinEcran();
  // l'accueil s'efface dans le jeu (index.html : #accueil[hidden], un fondu de 0,3 s, puis il sort de la page) ; le
  // bouchon saute (audio.js)
  // (on plonge dans la part choisie ; puis la maquette rend sa mémoire à la carte graphique)
  { const A = $('accueil'), q = maquette; A.hidden = true; A.inert = true; A.classList.add('plonge'); q?.plonger(); setTimeout(() => { A.classList.add('parti'); q?.detruire(); if (maquette === q) maquette = null; }, 520); son.jouer('bouchon'); }
  $('hud').hidden = false;
  $('fondu').classList.remove('noir', 'lent');
  joueur.placer(L.depart.x, L.depart.z, L.depart.h); joueur.regard = null; // (l'accueil l'avait posé pour son plan)
  etat = 'jeu'; rendreCaches();
  cam.yaw = joueur.h; cam.pret = false;
  if (m === 'reprendre') reprendrePartie(SAUVE.partie);
  else if (m === 'domaine') rejoindreDomaine();
  else if (m === 'caisse') rejouerCaisse();
  else if (m === 'fin') finDuJeu();
  else if (m === 'traitement') { lendemain(); mission2 = false; jeu.minutes = 1440 + 420; horloge(0); traitement.demarrer(); } // le lendemain d'une tournée faite, 7 h
  else if (m === 'habillage') { surlendemain(); mission3 = false; jeu.minutes = 2 * 1440 + 420; horloge(0); habillage.demarrer(); } // le jour d'après, 7 h
  else if (m === 'portes') { jourPortes(); mission4 = false; jeu.minutes = 3 * 1440 + 420; horloge(0); portesOuvertes.demarrer(); voirPortes(); } // le lendemain de l'habillage, 7 h
  else if (m === 'vrac') lancerVrac(); // le lundi après les portes ouvertes, 7 h
  else if (m === 'mise') lancerMise(); // le mardi, 7 h
  else {
    mission.demarrer();
    // (01/01/2027) la première image d'une partie neuve : le van du domaine devant soi, à son nom (avant, le tronc du
    // chêne ; le van, et la balise qui s'y pose une fois les commandes signées, restaient hors du cadre, à droite)
    const v = VEHICULES.find(x => x.genre === 'van');
    if (v) { joueur.placer(L.depart.x, L.depart.z, Math.atan2(v.p.pos.x - L.depart.x, v.p.pos.z - L.depart.z)); cam.yaw = joueur.h; cam.pret = false; }
  }
  // (la tournée derrière nous, dans cette partie ou gagnée un jour : l'Auberge du Moulin est dans Le bureau ; une partie d'avant aussi)
  if (SAUVE.gagnees.tournee || enCours() !== mission || m === 'fin') restos.pont();
  // (la taille et la galerie murée : acquises au domaine, quelle que soit la partie lancée, rejouée ou reprise)
  reprendreAcquis(m === 'reprendre' ? SAUVE.partie && SAUVE.partie.monde : m === 'domaine' ? SAUVE.libre && SAUVE.libre.monde : null);
  bilan.reprendre(m === 'reprendre' ? SAUVE.partie && SAUVE.partie.bj : m === 'domaine' ? SAUVE.libre && SAUVE.libre.bj : null); // (le relevé du matin : le bilan du soir)
  dernier = performance.now();
}

/* ------------------------------------------------------------------ sauvegarde (sauvegarde.js)
   La partie s'enregistre toute seule, toutes les quatre secondes de jeu et quand on quitte la page, à un moment sûr :
   aucun geste en cours (monter, charger, livrer), rien au chai, et la mission dans un état qu'on sait reprendre
   (mission.js, mission2.js : stable, instantane). À l'accueil, « Continuer » la reprend, au domaine. */
/* L'objectif quand aucune mission ne court (31/12/2026 : « Balade libre », « le domaine est à vous », figés pour toujours) : le
   jeu libre et le jeu fini. D'après l'état réel, ce qui presse d'abord (une commande à charger, à facturer, un prospect à
   rappeler ou à voir, les travaux de sa journée), sinon une piste qui change chaque matin (le tableau, la taille, les
   prospects, le carnet). Rien au téléphone ; jamais pendant une mission ni une tournée hors tournée. Relu deux fois par seconde. */
let objLibre = null, objL = null, tObjL = 0;
function objectifLibre(dt) {
  const M = enCours(), hh = heureDe(jeu.minutes);
  // (01/01/2027, l'audit M123-14) une mission finie en pleine journée (son étape « dodo », de 7 h 30 à 17 h 30) disait aussitôt
  // « rentrez dormir » : l'objectif propose d'abord ce qui attend au domaine (la même liste, sans le carnet), « puis rentrez
  // dormir » ; rien à proposer, ou le soir venu : l'objectif de la mission, comme avant. La balise reste sur la maison.
  const dodo = M.etape === 'dodo' && hh >= 450 && hh < 1050 && !jeu.finVue;
  if (!((jeu.libre && M === mission && M.etape === 'libre') || (jeu.fini && jeu.fini()) || dodo) || mission.horsActif) return (objL = null);
  if ((tObjL -= dt) > 0) return objL;
  tObjL = 0.5;
  const o = ceQuiAttend(!dodo);
  return (objL = o && dodo ? OBJECTIFS.puisDormir(o) : o);
}
function ceQuiAttend(carnet) {
  const X = OBJECTIFS.libres, m = jeu.minutes, h = heureDe(m), jour = jourDe(m), ouvre = h >= 450 && h < 1110, appel = h >= 480 && h < 1200;
  let objL = null;
  if (mission.aCharger.length) return (objL = X.charger);
  const f = mission.extras.find(c => c.statut === 'livree');
  if (f) return (objL = X.facturer(f.nom));
  const r = appel && restos.liste.find(x => x.statut === 'a_rappeler' && !restos.aVoir(x));
  if (r) return (objL = X.rappeler(r.F.nom));
  if (ouvre && restos.aVisiter) return (objL = X.visiter);
  const n = ouvre ? travaux.aFaireBureau : 0;
  if (n) return (objL = X.travaux(n));
  const L = [];
  if (ouvre && !travaux.E.t) L.push(X.tableau); else if (ouvre && travaux.liste.some(W => travaux.aFaire(W, m))) L.push(X.tableauLu);
  if (ouvre && taille.parcelles < TRAITEMENT.parcelles.length) L.push(X.taille);
  if (ouvre && restos.liste.some(r => r.statut === 'inconnu' && !r.F.tournee)) L.push(X.prospects); // (l'Auberge du Moulin, celle de la tournée, n'est pas « à découvrir »)
  if (carnet && succes.gagnes < succes.total) L.push(X.carnet(succes.gagnes, succes.total));
  return (objL = L.length ? L[jour % L.length] : null);
}
let tSauve = 0, objHors = null; // (objHors : l'objectif d'une tournée hors tournée, écrit par-dessus celui de la mission)
function sauver() {
  succes.sauver(); // (le carnet, à part : ses compteurs)
  if (SAUVE.refuse && etat === 'jeu') PANNE.stockage(hud); // (le navigateur ne garde rien : le joueur est prévenu, une fois)
  if (etat === 'jeu' && restos.rencontres.length) restos.sauver(); // (les restaurateurs du coin, à part : toujours dans un état sûr)
  if (etat !== 'jeu' || gestes.actif || chai.auChai || chai.dansChai) return;
  sauverAcquis(); // (la taille, la galerie murée : à part, quelle que soit la partie)
  const M = enCours();
  // (le jeu libre : sa place à lui, la mission en cours reste telle qu'on l'a laissée ; pas avec une tournée hors tournée chargée)
  // (31/12/2026 : une commande hors tournée chargée ne suspend plus la sauvegarde du domaine ; à la reprise elle est de
  // nouveau sur la palette, restaurateurs.js, et les véhicules du domaine sont vides)
  if (jeu.libre) { SAUVE.enregistrerLibre({ mission: 'tournee', minutes: jeu.minutes, ventes: jeu.ventes, etat: {}, quand: Date.now(), bureau: journees.instantane(), monde: instantaneMonde(), bj: bilan.instantane() }); return; }
  if (!M.stable) return;
  SAUVE.enregistrer({ mission: jeu.enCoursId, minutes: jeu.minutes, ventes: jeu.ventes, etat: M.instantane(), quand: Date.now(), bureau: journees.instantane(), monde: instantaneMonde(), bj: bilan.instantane() });
  if (SAUVE.refuse) PANNE.stockage(hud); // (dès la première écriture refusée)
}
/* Ce que la partie garde du monde (JOURNAL, lots 44 et 45, « Reste » : les voitures qu'on prend, celles qu'un choc a
   poussées, les poteaux qu'on renverse revenaient tous à leur place) : à la reprise, chacun est où on l'a laissé.
   - ot : les véhicules garés du démarrage qui ont quitté leur place (pris, ou poussés par un choc), par leur nom (g : à leur
     maillage, GAREES0 ; q : figés dans le décor du quartier des Varennes ; c : les camions ; s : la Vrille) : effacés comme
     quand on les prend ;
   - ga : les voitures garées ailleurs qu'à une place du démarrage (prises puis laissées loin, redevenues garées ; poussées
     par un choc ; une figée touchée) : [x, z, cap, couleur, modèle, poussée, hauteur] ; poussée : elle a quitté sa place, un obstacle
     pour ceux qui roulent (chocs.js : orig) ;
   - pr : les véhicules pris, toujours au joueur : [genre, x, z, cap, couleur, modèle, d'où (un camion y reprend son
     chargement), à prendre (un camion poussé jamais pris), ligne (un car), hauteur] ;
   - ve : les vélos pris : [d'où (son numéro dans GARES ; -1 : celui d'un cycliste), genre, couleur, panier, selle, phare, x,
     z, cap, penché, béquille, couché, direction, pédalier, roues, selle réglée, hauteur] ; celui qu'on montait, posé sur sa béquille
     (ou couché) ;
   - mo : les poteaux et les panneaux renversés, pas encore remis (mobilier.js : instantane, reprendre) ;
   - ch : les chariots du Grand Panier, s'ils ont bougé (chariots.js : instantane, reprendre ; les files des abris, ceux
     laissés ailleurs, la place de chacun).
   Les véhicules du domaine restent rangés à leur place (on reprend au domaine, à pied). Rien de tout ça quand une mission
   commence ou se rejoue (la page rechargée repart de zéro) ; une partie plus ancienne, sans ce champ : rien à remettre. Rien
   s'il n'y a rien (le champ absent) ; les nombres au centimètre, les caps au millième. */
const r2 = x => Math.round(x * 100) / 100, r3 = x => Math.round(x * 1000) / 1000;
function instantaneMonde() {
  const ot = [], ga = [], pr = [], ve = [];
  for (const g of GAREES0) if (g.orig || !GAREES.includes(g)) ot.push(g.id);
  for (const l of [L.quartier.garees, L.camions, SPORT_L, L.cooperative.garees]) for (const g of l) if (g.pris) ot.push(g.id);
  for (const g of GAREES) if (!g.id || g.orig) { const u = g.m.userData; const e = [r2(g.x), r2(g.z), r3(g.h), u.couleur, u.nom, g.orig ? 1 : 0, r2(g.y || 0)]; if (u.casse) e.push(u.casse); ga.push(e); } // (casse : ses vitres cassées, engins.js casserVitres ; absent : entières)
  for (const v of VEHICULES) {
    const p = v.p, x = r2(p.pos.x), z = r2(p.pos.z), h = r3(p.h), y = r2(p.pos.y);
    if (v.prise) { const e = [v.genre, x, z, h, v.prise.couleur, v.prise.nom, v.prise.src || 0, v.aPrendre ? 1 : 0, 0, y], ca = v.m.corps ? v.m.corps.userData.casse : 0; if (ca) e.push(ca); pr.push(e); } // (ca : ses vitres cassées)
    else if (v.genre === 'car') pr.push(['car', x, z, h, 0, 0, 0, 0, v.ligne || 12, y]);
    else if (v.genre === 'velo') {
      const m = v.m, o = m.o || {}, bq = !!(m.G && m.G.bequille), monte = p.cavalier || p.tenu;
      // (monté, ou tenu à la main : posé comme on le laisse en descendant, velos.js MONTAGE)
      const pose = monte ? (bq ? [0.1, 1, 0, 0.25] : [-1.36, 0, -1, 0]) : [r3(p.incl), r3(p.beq), p.couche, r3(p.braq)];
      ve.push([v.gare ?? -1, m.genre, m.couleur, o.panier || 0, o.selle2 || 0, o.lumiere ? 1 : 0, x, z, h, ...pose, r3(p.mani), r3(p.roue), r3(p.selleE), y]);
    }
  }
  // (ta : la brouette qui brûle seulement ; les ceps taillés et la galerie murée sont gardés à part de la partie depuis le
  // 31/12/2026 : sauverAcquis)
  const mo = mobilier.instantane(), ch = chariots.instantane(), tf = taille.instantane(), ta = tf && tf.f ? { f: tf.f } : undefined;
  return ot.length || ga.length || pr.length || ve.length || mo.length || ch || ta ? { ot, ga, pr, ve, mo, ch, ta } : undefined;
}
// une machine de la coopérative prise (src : son numéro, cooperative.js : machines ; mT, le tracteur de la CUMA ; mC, le
// chariot élévateur) : retirée du décor ou de la coopérative, sa jumelle là où on l'a laissée
function reprendreMachine(genre, x, z, h, y, nom, src) {
  if (typeof src !== 'string') return;
  if (PRETE.test(src)) {
    if (!pretes.e[src] || pretes.e[src].genre !== genre || !pretes.prendre(src)) return;
    const m = machineConduite(genre, { couleur: pretes.e[src].couleur }); finir(m.groupe);
    const v = creerVehicule(genre, m, { x, z, h, y }, posteDe(m), Machine);
    v.prise = { couleur: 0, nom, src }; v.machine = src;
    return;
  }
  const vivant = src === 'mT' ? 'T' : src === 'mC' ? 'C' : null; // (le tracteur de la CUMA et le chariot : la coopérative peuplée)
  if (vivant && !cooperative.gens.length) return;
  const M = vivant ? { vivant } : L.cooperative.machines.find(m => m.id === src);
  if (!M || M.pris || M.genre && M.genre !== genre) return;
  cooperative.prendre(M);
  const m = machineConduite(genre, { pretailleuse: nom === 'pretailleuse' });
  finir(m.groupe);
  const v = creerVehicule(genre, m, { x, z, h, y }, posteDe(m), Machine);
  v.prise = { couleur: 0, nom, src }; v.machine = src;
}
/* Ce qui est acquis au domaine (31/12/2026) : les ceps taillés et la galerie murée, gardés à part de la partie comme le carnet,
   les travaux et les prospects (sauvegarde.js : acquis). Avant, ils étaient dans le « monde » de la partie : rejouer une
   mission les effaçait, le jeu libre avait les siens. Écrits quand ils changent ; remis au lancement de toute partie
   (lancer). Une partie d'avant, sans la clé : relus dans le « monde » (celui qu'on reprend, sinon le plus avancé des deux). */
let acquisEcrit = '';
function sauverAcquis() {
  const ta = taille.instantane(), gl = souterrain.galerie.instantane();
  if (!ta && !gl) return;
  const o = { ta: ta ? { c: ta.c, b: ta.b, p: ta.p } : undefined, gl }, s = JSON.stringify(o);
  if (s !== acquisEcrit) { acquisEcrit = s; SAUVE.enregistrerAcquis(o); }
}
function reprendreAcquis(M) {
  const A = SAUVE.acquis; let ta = A ? A.ta : null, gl = A ? A.gl : null;
  if (!A) for (const m of [M, SAUVE.partie && SAUVE.partie.monde, SAUVE.libre && SAUVE.libre.monde]) {
    if (!m) continue;
    if (m.ta && m.ta.p && (!ta || (m.ta.c | 0) > (ta.c | 0))) ta = m.ta;
    if (m.gl && (!gl || (m.gl.e | 0) > (gl.e | 0))) gl = m.gl;
  }
  try { souterrain.galerie.reprendre(gl); } catch (_) { /* le mur fermé */ }
  try { taille.reprendre({ ...(ta || {}), f: M && M.ta ? M.ta.f : undefined }); } catch (_) { /* les rangs pas taillés */ }
}
function reprendreMonde(M) {
  if (!M) return;
  // (chacun à part : une entrée qu'une autre version du jeu ne comprend plus est laissée, les autres sont remises)
  const chacun = (l, f) => { for (const e of Array.isArray(l) ? l : []) try { f(e); } catch (_) { /* laissée */ } };
  chacun(M.ot, id => {
    const k = +String(id).slice(1), q = String(id)[0];
    if (q === 'g') { const g = GAREES0[k]; if (g && GAREES.includes(g)) SRC_GAREES.prise(g); }
    else if (q === 'q') { const g = L.quartier.garees[k]; if (g && !g.pris) SRC_QUARTIER.prise(g); }
    else if (q === 'c') { const g = L.camions[k]; if (g && !g.pris) SRC_CAMIONS.prise(g); }
    else if (q === 'k') { const g = L.cooperative.garees[k]; if (g && !g.pris) SRC_COOP.prise(g); }
    else if (id === 's' && !L.sport.pris) SRC_SPORT.prise(L.sport, true);
  });
  chacun(M.ga, ([x, z, h, couleur, nom, poussee, y, casse]) => {
    const g = voitureGaree(x, z, h, couleur, relief.sol(x, z, y), nom, true); // (y : son étage, au-dessus du tunnel de la Garenne ; absent : la route)
    finir(g.m);
    if (casse > 0) casserVitres(g.m, casse);
    if (poussee) g.orig = { x, z, h, boite: null }; // (elle a quitté sa place : chocs.js, obstacle)
  });
  chacun(M.pr, ([genre, x, z, h, couleur, nom, src, aPrendre, ligne, y, casse]) => {
    if (y !== undefined) y = relief.sol(x, z, y); // (à son étage : sur la colline ou sur la route, dessous)
    if (MACHINE_G.has(genre)) { reprendreMachine(genre, x, z, h, y, nom, src); return; } // (une machine de la coopérative)
    if (genre === 'car') {
      const m = modeleCar(ligne === 18 ? 18 : 12);
      m.girouette(2); finir(m.groupe);
      if (ligne === 18 && quartier.car18 && !quartier.car18.pris) quartier.retirerCar18(col, monde.parvis4.ao);
      creerVehicule('car', m, { x, z, h, y }, posteDe(m)).ligne = ligne === 18 ? 18 : 12;
      return;
    }
    const gc = typeof src === 'string' && src[0] === 'c' ? L.camions[+src.slice(1)] : null, camion = genre === 'camion';
    if (camion && !gc) return; // (un camion vient toujours d'un des camions garés : son chargement, son nom)
    const m = camion ? gc.modele() : voitureConduite(couleur, nom);
    finir(m.groupe);
    const v = creerVehicule(camion ? 'camion' : 'voiture', m, { x, z, h, y }, posteDe(m), nom === 'sport' ? Sportive : undefined);
    v.prise = { couleur, nom, src: src || undefined };
    if (aPrendre) v.aPrendre = true;
    if (casse > 0 && m.corps) casserVitres(m.corps, casse);
  });
  chacun(M.ve, ([src, genre, couleur, panier, selle2, lumiere, x, z, h, incl, beq, couche, braq, mani, roue, selleE, y]) => {
    if (y !== undefined) y = relief.sol(x, z, y);
    const G = src >= 0 ? GARES[src] : null;
    if (G) { if (G.pris) return; prendreGare(G, col); }
    const m = modeleVelo(genre, couleur, { panier: panier || null, selle2: selle2 || undefined, lumiere: !!lumiere }, true);
    const v = creerVehicule('velo', m, { x, z, h, y }, null, VeloJoueur), p = v.p;
    p.incl = incl; p.beq = beq; p.couche = couche; p.braq = braq; p.mani = mani; p.roue = roue; p.selleE = selleE; p.chute = 1; p.mur = 0;
    p.sync(0, 0); p.figer();
    if (G) v.gare = src;
    VELOS_J.push(v);
  });
  try { mobilier.reprendre(M.mo); } catch (_) { /* laissés debout */ }
  try { chariots.reprendre(M.ch); } catch (_) { /* à leur place de départ */ }
  for (const a of VEHICULES) a.p.autres = VEHICULES.filter(b => b !== a).map(b => b.p);
}
addEventListener('pagehide', sauver);
document.addEventListener('visibilitychange', () => { if (document.hidden) sauver(); });
// Reprendre la partie enregistrée : l'avancement (mission.js, mission2.js : reprendre), puis ce qui se voit (les piles
// signées sur la palette, les cartons chargés dans leur véhicule, les clients servis rentrés chez eux, le chèque sur le
// bureau, l'argent, les étoiles) ; on est au domaine, à pied, les véhicules à leur place.
function reprendrePartie(P) {
  mise.raz(); mise.etape = 'avant';
  jeu.minutes = P.minutes; jeu.ventes = P.ventes || 0; hud.argent(jeu.ventes);
  journees.reprendre(P.bureau); // (le jour où chaque mission a commencé : les dates de Ma journée)
  // (la mission 5 suit les portes ouvertes, bouclées : leur état d'abord, gardé dans le sien, puis le sien)
  // (la mission 6 suit le vin en vrac, livré : son état est gardé dans le sien, avec celui des portes ouvertes)
  const E5 = P.mission === 'vrac' ? P.etat : P.mission === 'mise' ? P.etat.vrac || {} : null, P4e = E5 ? E5.portes || (P.mission === 'mise' ? portesOuvertes.partieFin().etat : null) : P.etat;
  if (P.mission === 'portes' || (E5 && P4e)) {
    // la mission 4 : ce qui se voit d'après l'état (le décor, le buffet, le portable, la remorque de la veille, Marc à la
    // caisse) ; les plateaux encore dans le van ; les portes rouvertes, la caisse et Marc, aux heures d'ouverture du jour J
    jourPortes(); mission4 = false; horloge(0);
    const Q = portesOuvertes;
    Q.reprendre(P4e);
    jeu.livraisonsMonde.reprise(); // (les livraisons du jour des invitations : la palette, les cartons, le château)
    if (Q.etape === 'materiel' && Q.materiel === 'aucun') jeu.portesMonde.veille();
    if (Q.etape === 'lendemain') jeu.portesMonde.lendemain();
    else if (Q.range) parvis.lendemain('portesApres'); // (la fête passée : le parvis en parle, puis plus ; jourPortes l'avait mis avant la fête)
    if (['traiteur', 'portable', 'caisse', 'degustation', 'soiree', 'stats'].includes(Q.etape) && !Q.range) {
      preparerJourJ();
      if (Q.plateaux === 'van') {
        const v = VEHICULES.find(x => x.genre === 'van');
        colsVan.length = 0; for (const c of [0, 3]) { for (let l = 0; l < 3; l++) v.m.cartons[3 * c + l].visible = true; colsVan.push({ c, n: 3 }); }
        v.p.charge = 6;
      }
      const h = heureDe(jeu.minutes);
      // (la cour déjà pleine : portes.js, ouvrir(true) ; la file de la caisse se reforme au prochain « Tenir la caisse »)
      if (jourDe(jeu.minutes) === Q.jourJ && h >= PORTES.ouverture && h < PORTES.fermeture && !Q.ferme) {
        Q.ouvrirPortes(false); if (Q.releve) visiteurs.releve();
      }
    }
    voirPortes();
    // la mission 5 (mission5.js) : la citerne au bord de l'allée (pleine ou vide, dételée), posée devant le chai une fois
    // livrée, rangée la mission gagnée et la nuit passée
    if (E5) {
      mission5 = false;
      vrac.reprendre(P.mission === 'mise' && !E5.etape ? vrac.partieFin() : E5);
      if (vrac.etape === 'libre') jeu.vracMonde.ranger();
      else if (vrac.livree) jeu.vracMonde.poserAuChai();
      else jourVrac(vrac.remplie);
    }
    if (P.mission === 'mise') { mission6 = false; jourMise(); mise.reprendre(P.etat); }
  } else if (P.mission === 'habillage') {
    surlendemain(); mission3 = false; horloge(0);
    habillage.reprendre(P.etat);
    gens3.reprendre();
    // la remorque : cachée (pas encore préparée), à sa place au domaine, dans la cour de l'imprimerie (les palox rentrés,
    // ou qu'on rentre tout de suite), rechargée des palox habillés, ou posée au chai
    const H = habillage;
    if (H.prete) jeu.remorque.preparer(H.charge); // (Marc à sa place au domaine, au bord de l'allée)
    if (H.rentree) { const C = L.remorque.chai; att.poser(C.x, C.z, C.h); habillerPalox(mRem, true); jeu.marc.ranges(); } // (les palox rentrés au chai par Marc)
    else if (H.sms) jeu.remorque.habillee();
    else if (H.livre) {
      const D = L.entrepot.depot;
      att.poser(D.x, D.z, D.h);
      rendreEngin('eJ'); dech = new Dechargement({ ch: mChariot, att, L: L.entrepot, conducteur: null, col, scene, vite: VITE_CHARIOT });
      dech.finir(); finDechargement();
      const f = gens3.liste[1], S = L.entrepot.stock[0]; f.p.placer(S.x + 1.6, S.z - 1.4, Math.PI / 2);
    }
    if (H.echantillon !== 'aucun') cartonOuvert.visible = true; // (cinq bouteilles sur six : celle du labo est partie)
    // la remorque attelée au départ, Marc est rentré à la maison (il ressort pour le déchargement au chai : jeu.marc)
    if (H.livre || H.sms || H.rentree) { const f = gens3.liste[2]; f.etat = 'dedans'; f.p.m.groupe.visible = false; }
  } else if (P.mission === 'traitement') {
    lendemain(); mission2 = false; horloge(0);
    traitement.reprendre(P.etat);
  } else {
    horloge(0);
    mission.reprendre(P.etat);
    for (const p of mission.palette) p.groupe.visible = mission.client(p.client).statut === 'signee';
    for (const v of VEHICULES) {
      const Pl = mission.places[v.genre];
      if (!Pl || !v.m.cartons) continue;
      let n = 0; Pl.forEach((id, i) => { v.m.cartons[i].visible = !!id; if (id) n++; }); v.p.charge = n;
    }
    clients.reprendre();
    bureau.cheque.visible = ['depose', 'saisi'].includes(mission.retardataire.statut);
    hud.etoiles(mission.etoiles);
  }
  reprendreMonde(P.monde); // (les voitures prises, poussées, les vélos pris, les poteaux renversés : là où on les a laissés)
  joueur.placer(L.depart.x, L.depart.z, L.depart.h); cam.yaw = L.depart.h; cam.pret = false;
  hud.banniere(MISSIONS.reprise, MISSIONS.enCours[libelle(P)], 3);
}
// La caisse des portes ouvertes, rejouée seule (la mission 4 gagnée ; l'app Missions, l'accueil) : une partie faite au jour
// J, 10 h, tout installé, de nouvelles commandes (mission4.js : partieCaisse), reprise comme une partie enregistrée ; les
// portes ouvrent, les clients arrivent ; on est au domaine, la caisse à quelques pas
function rejouerCaisse() {
  const { minutes, etat } = portesOuvertes.partieCaisse();
  reprendrePartie({ mission: 'portes', minutes, ventes: 0, etat, bureau: { tournee: 0, traitement: 1, habillage: 2, portes: 3 } });
  hud.vider(); hud.banniere(...PM.bannieres.rejouerCaisse(dateJeu(portesOuvertes.jourJ)), 4);
  hud.dire([...PM.dialogues.rejouerCaisse, ...PM.dialogues.caisse]);
}
// Le jeu fini (sauvegarde.js : ESSAI, les adresses ?fin et ?fin=tout) : une partie bouclée (mission4.js : partieFin), le
// lundi d'après les portes ouvertes, 8 h, reprise comme une partie enregistrée ; on est au domaine, à pied. Les douze
// prospects : à découvrir, ou tous livrés (?fin=tout : restaurateurs.js, toutFait, dès le démarrage). Rien ne s'enregistre.
function finDuJeu() {
  // les portes ouvertes bouclées (le lundi), le vin en vrac livré ce jour-là, la mise en bouteille le mardi : le lendemain,
  // mercredi 23 décembre, 8 h (mission5.js, mission6.js : partieFin)
  const { minutes, etat } = portesOuvertes.partieFin(), e5 = vrac.partieFin(), e6 = mise.partieFin(minutes + 1440), j = Math.floor(minutes / 1440);
  reprendrePartie({ mission: 'mise', minutes: minutes + 2 * 1440, ventes: 0, etat: { ...e6, vrac: { ...e5, portes: etat } }, bureau: { tournee: 0, traitement: 1, habillage: 2, portes: 3, vrac: j, mise: j + 1 } });
  hud.vider(); hud.banniere(...MISSIONS.fin.banniere(SAUVE.essai), 4);
}
// La mission 5 lancée de l'accueil ou de l'app Missions : les portes ouvertes bouclées (mission4.js : partieFin, le lundi
// 21 décembre), reprises comme une partie enregistrée, à 7 h ; le matin du vrac (la citerne sortie), la mission démarre
function lancerVrac() {
  const { minutes, etat } = portesOuvertes.partieFin();
  reprendrePartie({ mission: 'portes', minutes: minutes - 60, ventes: 0, etat, bureau: { tournee: 0, traitement: 1, habillage: 2, portes: 3 } });
  hud.vider();
  jourVrac(); mission5 = false; vrac.demarrer();
}
// La mission 6 lancée de l'accueil ou de l'app Missions : le vin en vrac livré le lundi, au réveil du mardi 22 décembre
function lancerMise() {
  const { minutes, etat } = portesOuvertes.partieFin(), j = Math.floor(minutes / 1440);
  reprendrePartie({ mission: 'vrac', minutes: (j + 1) * 1440 + 420, ventes: 0, etat: { ...vrac.partieFin(), portes: etat }, bureau: { tournee: 0, traitement: 1, habillage: 2, portes: 3, vrac: j } });
  hud.vider(); jourMise(); mission6 = false; mise.demarrer();
}
/* « Rejoindre mon domaine » (28/12/2026 ; Teddy : « je veux un bouton rejoindre mon domaine (jeu libre) sur cette page d'accueil :
   le joueur choisira son niveau après dans son téléphone s'il veut ») : aucune mission ne court (la tournée derrière nous, celle
   du lendemain pas appelée), un mercredi matin de décembre ; tout le reste vit (les prospects, les travaux, les Caves, la taille).
   Enregistré à part (SAUVE.libre) : la mission en cours se retrouve telle quelle. L'app Missions en lance une quand on veut. */
function rejoindreDomaine() {
  const P = SAUVE.libre;
  lendemain(); mission2 = false; jeu.libre = true; parvis.lendemain('libre');
  jeu.minutes = P ? P.minutes : 1440 + 9 * 60; jeu.ventes = P ? P.ventes : 0; hud.argent(jeu.ventes); horloge(0);
  if (P) { journees.reprendre(P.bureau); reprendreMonde(P.monde); }
  joueur.placer(L.depart.x, L.depart.z, L.depart.h); cam.yaw = L.depart.h; cam.pret = false;
  hud.banniere(...MISSIONS.libre.banniere, 5);
}
// ce qu'on dit de la partie enregistrée (à l'accueil, à la reprise) : la mission, ou rentrer dormir, ou tout est gagné
const libelle = P => (P.mission === 'tournee' && P.etat.etape === 'dodo' ? 'dodo1' : P.mission === 'traitement' && ['dodo', 'libre'].includes(P.etat.etape) ? 'dodo' : P.mission === 'habillage' && ['dodo', 'libre'].includes(P.etat.etape) ? 'dodo3'
  : P.mission === 'portes' && P.etat.etape === 'libre' ? 'libre' : P.mission === 'vrac' && P.etat.etape === 'libre' ? 'libre5' : P.mission === 'vrac' && P.etat.etape === 'dodo' ? 'dodo5' : P.mission === 'mise' && P.etat.etape === 'libre' ? 'libre6' : P.mission === 'mise' && P.etat.etape === 'dodo' ? 'dodo6' : P.mission);
const jeuFiniEnregistre = () => { const P = SAUVE.partie; return !!(P && P.etat && libelle(P) === 'libre6'); };
jeu.fini = () => !jeu.libre && mise.actif && mise.etape === 'libre'; // (les six missions derrière nous, dans cette partie)
// Les missions de l'accueil (Teddy, 25/11/2026 : « les niveaux ne sont pas accessibles dès le début ») : la 1 toujours ;
// chacune des suivantes quand la précédente est gagnée (ou elle-même déjà gagnée). Le grand bouton : « Continuer » la
// partie enregistrée, sinon « Jouer » la première mission ouverte et pas encore gagnée.
const IDS = MISSIONS.liste.map(M => M.id);
const ouverte = (G, i) => i === 0 || !!G[IDS[i - 1]] || !!G[IDS[i]];
let aJouer = IDS[0], choisie = 0, proposee = 0; // (la mission dont la part est devant ; celle que propose le grand bouton)
maPartie.brancher({ sauver, libelle: P => MISSIONS.enCours[libelle(P)] }); // (« Ma partie » : l'accueil et les Réglages du téléphone)
jeu.maPartie = quoi => maPartie.ouvrir(quoi); // (quoi : 'domaine', le nom du domaine sous le doigt)
// « À propos » (31/12/2026) : qui a fait le jeu, les quatre outils et leur lien sourcé, la version ; ouvert du pied de
// l'accueil (« Un jeu de l'équipe Solumatic ») et des Réglages du téléphone. Une fenêtre comme « Ma partie » : rien de ce
// qu'on y fait n'atteint le jeu derrière. « Demander une démonstration » : demo.js (le formulaire dans une carte du jeu).
{
  const D = $('a-propos');
  for (const e of ['keydown', 'keyup', 'pointerdown', 'pointermove', 'pointerup', 'wheel', 'contextmenu']) D.addEventListener(e, x => x.stopPropagation());
  $('apr-h').textContent = A_PROPOS.titre; $('apr-qui').textContent = A_PROPOS.qui; $('apr-outils-h').textContent = A_PROPOS.h; $('apr-visite').textContent = A_PROPOS.visite;
  $('apr-outils').replaceChildren(...OUTILS.map(o => lienOutil(o, o.quoi)));
  demo.bouton($('apr-demo'), 'a-propos', envoyee => { if (envoyee) D.close(); }); // (envoyée : on reprend le jeu, « À propos » se referme aussi)
  demo.bouton($('fin-demo'), 'fin'); // (la dernière carte du jeu : montrerFin, F.bilan)
  $('apr-version').textContent = A_PROPOS.version(VERSION); $('apr-fermer').textContent = A_PROPOS.fermer;
  $('apr-fermer').addEventListener('click', () => D.close());
  $('acc-apropos').textContent = A_PROPOS.lien;
  jeu.aPropos = () => { if (!D.open) D.showModal(); $('apr-fermer').focus({ preventScroll: true }); D.scrollTop = 0; };
  $('acc-apropos').addEventListener('click', jeu.aPropos);
}
// Le nom du domaine change (outils.js : nommerDomaine ; les textes suivent tout seuls, lierDomaine) : ce qui le porte dans le
// monde est repeint à chaud. L'arche et le panneau de direction : leurs deux cases de l'atlas des enseignes, renvoyées à la
// carte graphique (monde.js : Atlas.repeindre) ; le van (engins.js) et l'affiche du château : leur texture repeinte au
// prochain envoi ; le téléphone ouvert (les Réglages) : redessiné.
quandDomaine(() => {
  monde.repeindreDomaine(renderer);
  if (affiche) affiche.material.map.userData.repeindre();
  if (tel.ouvert) tel.afficher();
});
function missionsAccueil() {
  const G = SAUVE.gagnees, P = SAUVE.partie, reprise = !!(P && P.etat);
  const k = IDS.findIndex((id, i) => ouverte(G, i) && !G[id]);
  aJouer = IDS[Math.max(0, k)];
  for (const b of document.querySelectorAll('.mi')) {
    const i = IDS.indexOf(b.dataset.m), M = MISSIONS.liste[i], ok = ouverte(G, i), g = !!G[M.id];
    b.disabled = !ok;
    b.classList.toggle('verrou', !ok); b.classList.toggle('gagnee', g); b.classList.toggle('suivante', ok && !g && !reprise && M.id === aJouer);
    b.setAttribute('aria-label', `${M.n}, ${M.titre} : ${g ? 'gagnée, à rejouer' : ok ? 'à jouer' : `fermée, elle s'ouvre quand la ${MISSIONS.liste[i - 1].n.toLowerCase()} est gagnée`}`);
  }
  // la caisse rejouée : la mission 4 gagnée ; le meilleur service de l'appareil (sauvegarde.js : caisse)
  const kc = $('mi-caisse'), rc = $('mi-rec'), best = meilleurService();
  if (kc) { kc.hidden = !G.portes; rc.hidden = !G.portes || !best; rc.textContent = best || ''; }
  $('acc-carnet').textContent = succes.gagnes ? succes.ligne : ''; // (le carnet : succes.js)
  $('acc-travaux').textContent = travaux.faits ? `${TRAVAUX_DOMAINE.titre} : ${travaux.faits} sur ${travaux.total}` : ''; // (les travaux du domaine : travaux.js)
  // la prévente (le but du jeu), discrète, en bas : les textes de la carte de fin de la mission 2 (textes.js : PHYTO)
  { const a = $('acc-prevente'); a.textContent = PHYTO.titre; a.href = LP_URL; a.hidden = false; }
  // la part devant : la partie en cours, sinon la prochaine mission à jouer
  proposee = Math.max(0, IDS.indexOf(reprise ? P.mission : aJouer));
  for (let i = 0; i < IDS.length; i++) { ETAT_M.ouverte[i] = ouverte(G, i); ETAT_M.gagnee[i] = !!G[IDS[i]]; }
  choisirMission(proposee);
}
// Choisir une mission (la réglette, ou une part de la maquette) : le pays tourne, le grand bouton dit ce qu'il va faire
choisirMission = i => {
  choisie = i; ETAT_M.choisie = i;
  const G = SAUVE.gagnees, P = SAUVE.partie, reprise = !!(P && P.etat), M = MISSIONS.liste[i], g = !!G[M.id], prop = i === proposee,
    ok = ouverte(G, i) || (prop && reprise); // (la partie en cours se continue toujours)
  $('accueil').dataset.m = M.id;
  const b = document.querySelector(`.mi[data-m="${M.id}"]`), d = MISSIONS.quand[i];
  document.querySelector('ol.missions').style.setProperty('--i', i);
  for (const x of document.querySelectorAll('.mi')) x.setAttribute('aria-pressed', String(x === b));
  $('m-nom').textContent = M.titre; $('m-quand').textContent = g ? d + '. Gagnée' : d;
  const J = $('jouer'), t = !ok ? MISSIONS.fermee(i) : prop && reprise ? 'Continuer' : prop && SAUVE.essai ? 'Jouer' : g ? 'Rejouer' : 'Jouer';
  J.setAttribute('aria-disabled', String(!ok)); J.classList.toggle('rose', ok); J.classList.toggle('long', !ok);
  $('jouer-t').textContent = t;
  $('jouer-s').textContent = prop && SAUVE.essai ? MISSIONS.fin[SAUVE.essai] : prop && reprise ? MISSIONS.enCours[libelle(P)] : `${M.n} : ${M.titre}`;
  $('jouer-s').classList.toggle('vh', !(prop && (reprise || SAUVE.essai)));
  $('mi-debut').hidden = !(prop && ok && (reprise || SAUVE.essai));
  maquette?.etat();
};
prendrePerso = k => document.querySelectorAll('.perso')[k].click();
// le meilleur service à la caisse, en une ligne (« Meilleur service : médaille d'argent, 1 correction, 4 min 12 s »), ou ''
function meilleurService() {
  const m = SAUVE.caisse.meilleur, K = PORTES_ORDI.caisse.bilan;
  if (!m) return '';
  const t = m.temps < 60 ? `${m.temps} s` : `${Math.floor(m.temps / 60)} min ${String(m.temps % 60).padStart(2, '0')} s`;
  return MISSIONS.caisse.meilleur(K.medailles[m.medaille].toLowerCase(), m.corrections, t);
}
jeu.meilleurService = meilleurService; // (le téléphone : l'app Missions)
// le grand bouton (son écouteur est posé dès le début : demarrerPartie) : « Continuer » la partie, le jeu fini (?fin), ou la
// première mission ouverte
function missionDuBouton() { return choisie !== proposee ? IDS[choisie] : SAUVE.essai ? 'fin' : SAUVE.partie?.etat ? 'reprendre' : aJouer; }
// Une carte de mission : elle remplace la partie en cours, enregistrée 4 s plus tard ; on le demande d'abord (Teddy, 23/12/2026)
const parCarte = m => {
  const P = SAUVE.partie;
  if (P?.etat && !SAUVE.essai && !inscription.ouverte) maPartie.confirmer(MP.remplacer.titre, MP.remplacer.texte(MISSIONS.enCours[libelle(P)]), MP.remplacer.oui, () => demarrerPartie(m));
  else demarrerPartie(m);
};
$('mi-caisse')?.addEventListener('click', () => parCarte('caisse'));
$('mi-debut').addEventListener('click', () => parCarte(IDS[choisie]));
$('jouer-libre').hidden = !!SAUVE.essai;
// (toute la case se touche, même d'une mission fermée : sa part vient devant, encore en plâtre, et le bouton dit pourquoi)
document.querySelectorAll('ol.missions li').forEach((li, i) => li.addEventListener('click', () => { son.jouer('tap'); choisirMission(i); }));
boutonJouer = () => {
  if (!ouverte(SAUVE.gagnees, choisie) && !(choisie === proposee && SAUVE.partie?.etat)) { choisirMission(IDS.indexOf(aJouer)); return; }
  if (choisie === proposee) demarrerPartie('jouer'); else parCarte(IDS[choisie]);
};
$('poche').addEventListener('click', e => { e.currentTarget.blur(); // (sinon Entrée, plus tard, le rouvrait au lieu d'agir)
  if (etat === 'jeu' && $('fin').hidden && !pc.ouvert && !manege.tour) { son.jouer('tap'); tel.basculer(); } });
$('carte').addEventListener('click', sortirGps); // la mini-carte se touche : le GPS du téléphone (gps.js)
// (la carte de fin se remplit quand elle s'affiche : montrerFin)
// « Continuer » : une question sur ses outils (inscription.js, une fois par mission), la carte de fin dessous, puis la suite
$('continuer').addEventListener('click', () => {
  if (inscription.ouverte) return;
  const suite = () => {
    $('fin').hidden = true; jeu.finVue = false; ctrl.actions.length = 0;
    maquette?.detruire(); maquette = null;
    if (mission.etape === 'dodo' && mission.matin) traitementCeMatin();
  };
  if (inscription.questionPour(finDe)) inscription.questionner(finDe, suite); else suite();
});

document.addEventListener('gesturestart', e => e.preventDefault());
requestAnimationFrame(boucle);
scriptFini = true;
missionsAccueil();
{ const aLancer = SAUVE.aLancer(); if (aLancer) demarrerPartie(aLancer, true); } // une mission rejouée depuis le téléphone : dès que c'est prêt
mesures.script = Math.round(performance.now() - T0);
ouvrir(); // (les gens, les shaders, les premiers dessins : plus haut)
libererIndexeur(); // (le monde est construit : la table de l'indexeur, 4 Mo, rendue ; modeles.js)
mesures.etapes = charge.vus;

// banc de test (simulation sans affichage, mesure du coût d'une image)
window.CL = {
  Boite: THREE.Box3, Vecteur: THREE.Vector3, reseau, preparer: { avant: () => { envoyer = true; envois.avant(paliers.q); }, apres: () => envois.apres() }, // (banc apparitions)
  gps, sortirGps, // (le GPS du téléphone : gps.js ; banc gps)
  jeu, mission, clients, ctrl, camera, renderer, scene, lod, monde, mesures, GAREES, relief, cam, traitement, pulve, parvis, solu, eglise, caveT, souterrain, manege, tonnellerie, cooperative, village, quartier, habitants, servicesVie, vieClos, vieIlot, vieLoire, tunnel, velos, ecole, mTP, get dechChai() { return dechChai; }, get isoles() { return isoles; },
  domaine: { nom: nomDomaine, nommer: nommerDomaine, forme: domaine }, // (le domaine au nom du joueur : outils.js ; banc domaine-nom)
  bilan, bout, gestes, BOUTS, camion6, RECUL6, habillage, gens3, tel, hud, attelage: att, mRem, mChariot, mCaves, get dech() { return dech; }, col, restos, verres,
  perso, tirerApparence, Pieton, unPassant, ECART, // (les personnages : planches de visages, banc diversite ; l'écartement entre passants : banc rencontres)
  // la tournée de Noël faite d'un coup (essais) : on rentre dormir, la mission 2 commence au réveil
  versMission2() { mission.aller('dodo'); joueur.placer(L.maison.x, L.maison.z + 1, Math.PI); dormir(); this.finirGeste(); },
  // rentrer dormir d'un coup (essais) : devant la porte de la maison, le geste joué jusqu'au bout ; 7 h, le lendemain
  dormir() { if (jeu.auVolant) return; joueur.placer(L.maison.x, L.maison.z + 1, Math.PI); dormir(); this.finirGeste(); this.step(2); },
  // remonter dans un véhicule laissé ailleurs (essais) : à côté, d'un côté puis de l'autre, jusqu'à être au volant (dans le
  // bourg, un passant tout près fait passer « Servir un verre » devant « Monter »)
  // monter dans un véhicule comme en le touchant du doigt (toucher : sans passer par agir, qui poserait d'abord le chat
  // qu'on tient)
  // toucher le personnage du doigt (toucher : le chat dans les bras, son étiquette partie, ça le pose)
  toucherJoueur() { proj.set(joueur.pos.x, joueur.pos.y + 1.15, joueur.pos.z).project(camera); ctrl.touchers.push({ x: (proj.x + 1) / 2 * largeur, y: (1 - proj.y) / 2 * hauteurE }); this.step(1); },
  monterTouche(genre) { const v = VEHICULES.find(x => x.genre === genre); joueur.placer(v.p.pos.x + 2.6, v.p.pos.z, -Math.PI / 2); this.step(2); monter(v); this.finirGeste(2400); this.step(2); return jeu.auVolant && veh === v; },
  remonter(genre) {
    const v = genre ? VEHICULES.find(x => x.genre === genre) : veh;
    this.finirGeste();
    for (let k = 0; k < 40 && !(jeu.auVolant && veh === v); k++) {
      // (un car : devant sa porte ; le gros tracteur, 5,4 m de long : plus loin, hors de son emprise)
      const a = k * 0.5, P = v.genre === 'car' ? porteDehors(v.p.pos.x, v.p.pos.z, v.p.h, PCAR) : v.p.pos, R = v.genre === 'car' ? 0.4 + 0.05 * k : v.genre === 'tracteur' ? 3.7 : 2.6;
      joueur.placer(P.x + Math.cos(a) * R, P.z + Math.sin(a) * R, 0); this.step(2);
      if (bureau.porteDehors || presMaison()) continue; // (devant la porte du bureau du chai ou de la maison, agir y entrerait)
      agir(); this.finirGeste(2400); for (let n = 0; n < 600 && joueur.service; n++) this.step(1); this.step(2); // (un geste peut être long : une livraison autour du gros tracteur, par l'arrière)
    }
    return jeu.auVolant && veh === v;
  },
  // la journée de traitement faite d'un coup (essais) : on rentre dormir, la mission 3 commence au réveil
  versMission3() { traitement.etape = 'dodo'; joueur.placer(L.maison.x, L.maison.z + 1, Math.PI); dormir(); this.finirGeste(); },
  // l'habillage fait d'un coup (essais) : on rentre dormir, la mission 4 (les portes ouvertes) commence au réveil
  // (le soir du jeudi 10 décembre au plus tôt, comme après une mission 3 jouée : le réveil, le vendredi 11 ; les portes ouvertes, le samedi 19)
  versMission4() { habillage.etape = 'dodo'; jeu.minutes = Math.max(jeu.minutes, 2 * 1440 + 18 * 60); horloge(0); joueur.placer(L.maison.x, L.maison.z + 1, Math.PI); dormir(); this.finirGeste(); },
  gens4, get colsVan() { return colsVan; }, PILES4, fete, // (la mission 4 : l'agent municipal, les plateaux ; la cour, le chariot de la mairie : fete.js)
  get voitureProche() { return voitureProche(); },
  // les voitures garées qu'on prend (essais : banc garees) : leurs sources, l'étiquette, les laisser redevenir garées
  modelesVoitures, voitureModele: (c, nom, roule = false) => { const m = affinerVoiture(voiture(c, nom, roule)); scene.add(m); finir(m); return m; }, voitureConduite, // (banc carrosseries)
  bornes, pretes, rendreEngin, sourcesGarees: SOURCES_GAREES, sourceGarees, prendreVoiture, libellePrendre, laisserVoitures(dt = 1) { tLaisser = 0; laisserVoitures(dt); }, PRISES_MAX,
  get carProche() { return carProche(); }, prendreCar, // (les cars : banc car)
  // les vélos (essais : banc velo) : celui qu'on peut prendre ici, le prendre, ceux qu'on a pris
  get veloProche() { return veloProche(); }, prendreVelo, velosJ: VELOS_J, gares: GARES,
  portes: portesOuvertes, visiteurs, PORTES_CLIENTS: PORTES.clients.map(c => c.id), // (la mission 4 : mission4.js, portes.js)
  // la mission 5 (mission5.js) : les portes ouvertes bouclées d'un coup (mission4.js : partieFin), on rentre dormir le
  // dimanche soir, le vin en vrac commence au réveil, le lundi 21 décembre
  versMission5() {
    const { minutes, etat } = portesOuvertes.partieFin();
    reprendrePartie({ mission: 'portes', minutes: minutes - 24 * 60 + 13 * 60, ventes: 0, etat, bureau: { tournee: 0, traitement: 1, habillage: 2, portes: 3 } });
    hud.vider(); joueur.placer(L.maison.x, L.maison.z + 1, Math.PI); dormir(); this.finirGeste();
  },
  vrac, get vracMonde() { return jeu.vracMonde; }, get caviste5() { return caviste5; }, lancerVrac, // (CL.attelage : la remorque et sa citerne)
  // la mission 6 (mission6.js) : le vin en vrac livré d'un coup, on rentre dormir le lundi soir ; elle commence au réveil
  versMission6() {
    const { minutes, etat } = portesOuvertes.partieFin(), j = Math.floor(minutes / 1440);
    reprendrePartie({ mission: 'vrac', minutes: j * 1440 + 19 * 60, ventes: 0, etat: { ...vrac.partieFin(), portes: etat }, bureau: { tournee: 0, traitement: 1, habillage: 2, portes: 3, vrac: j } });
    hud.vider(); joueur.placer(L.maison.x, L.maison.z + 1, Math.PI); dormir(); this.finirGeste();
  },
  mise, get miseMonde() { return jeu.miseMonde; }, lancerMise, mNina,
  sauver() { sauver(); return SAUVE.partie; }, SAUVE, lancer, acquis: { sauver: sauverAcquis, reprendre: reprendreAcquis }, // (la taille et la galerie murée, à part de la partie)
 
  get maquette() { return maquette; }, etatMaquette: ETAT_M, choisirMission: i => choisirMission(i), peindreIcone, peindreNom, // (l'accueil et la fin : maquette.js ; scripts/partage.mjs)
  get tr() { return tr; },
  vehicule(genre) { return VEHICULES.find(v => v.genre === genre); },
  machine(id) { return VEHICULES.find(v => v.machine === id); }, // (une machine de la coopérative prise : cooperative.js, machines)
  get etqMonter() { return etqMonter; }, // (« Monter dans ... » : son texte, txt, et s'il est proposé, vu)
  rencontres, // (les rencontres : rencontres.js ; banc rencontres)
  passants() { return passants.map(p => p.p); },
  get gens() { return passants; }, // les passants eux-mêmes (Passant : attente, ecrase...)
  // (les bancs : ce qui se trouve à moins de r mètres du véhicule conduit, pour nommer ce qu'il a touché)
  pres(r) {
    const { x, z } = tr.pos, d = (a, b) => Math.hypot(a - x, b - z), D = (a, b) => `${(a - x).toFixed(1)}, ${(b - z).toFixed(1)}`, o = [];
    for (const v of AUTOS) if (d(v.x, v.z) < r + 4) o.push(`${v.velo ? 'cycliste' : v.demiCar ? 'car' : 'voiture'} (${D(v.x, v.z)}, ${(v.v || 0).toFixed(1)} m/s)`);
    for (const g of GAREES) if (d(g.x, g.z) < r + 2) o.push(`garée (${D(g.x, g.z)})`);
    for (const v of VEHICULES) if (v !== veh && d(v.p.pos.x, v.p.pos.z) < r) o.push(`${v.genre} (${D(v.p.pos.x, v.p.pos.z)})`);
    for (const f of [...gens3.liste, ...gens4.liste]) if (f.p.m.groupe.visible && d(f.p.pos.x, f.p.pos.z) < r) o.push(`quelqu'un (${D(f.p.pos.x, f.p.pos.z)}, ${f.etat})`);
    for (const i of mobilier.liste) if (d(i.x, i.z) < r) o.push(`${i.genre} ${i.etat} (${D(i.x, i.z)})`);
    return o.join(' ; ') || 'rien';
  },
  get pilote() { return pilote; }, secours, // (le dernier recours : pilote.js, Secours)
  get autos() { return AUTOS; }, // (ce que voit la conduite assistée : les bancs, pour dire ce qui la retient)
  voitures() { return voitures; },
  get qualite() { return paliers.q; },
  get pret() { return paliers.pret; },
  get ratio() { return paliers.ratio; },
  palier(nom) { paliers.forcer(nom); }, // impose un palier (essais)
  changerRatio(r) { paliers.changerRatio(r); }, // impose le rapport de pixels (essais : banc crenelage ; après palier, que rien ne le change)
  get paliers() { return paliers; }, panne: PANNE, // (le garde-fou : banc panne)
  get rendu() { return rendu; }, // (le post-traitement : rendu.js ; CL.rendu.voir coupe chaque effet)
  get etat() { return etat; },
  get joueur() { return joueur; },
  jouer() { pretAJouer = true; $('jouer').click(); }, // (essais : sans attendre la fin du chargement)
  teleporter(x, z, h = 0, y = 0) {
    // (dans la maison et téléporté dehors, ou l'inverse : on y est, ou plus)
    if (!jeu.auVolant && (jeu.dedans === 'maison') !== dansMaison(x, z, -0.2) && (!jeu.dedans || jeu.dedans === 'maison')) maison.placer(dansMaison(x, z, -0.2));
    if (jeu.auVolant) tr.placer(x, z, h); else joueur.placer(x, z, h, y); cam.yaw = h; cam.pret = false; // (y : l'étage de la maison)
  },
  // au bord du lit de la maison (essais) : dedans, devant le lit, « Dormir » à portée
  auLit() { this.teleporter(LIT.devant.x, LIT.devant.z, 0, LIT.y); this.step(3); }, // (à l'étage, tourné vers le lit)
  get maison() { return maison; },
  BITS_MAISON: BITS_M, LIT_MAISON: LIT, CANAPE_MAISON: CANAPE, refusCanape, REPOS, chatsM: chats, restosM: restos, travauxM: travaux, PIECES_MAISON: PIECES_M, PIECES_HAUT_MAISON: PIECES_HAUT_M, PORTES_MAISON: PORTES_M, PORTES_HAUT_MAISON: PORTES_HAUT_M, POSTE_MAISON: POSTE_M, pieceMaison: (x, z, y = 0) => pieceDe(x, z, 0, y), dansMaison, ETAGE_MAISON: ETAGE_M, ESCALIER_MAISON: ESCALIER_M, panierChien: PANIER_CHIEN,
  agir,
  // laisse le geste en cours se jouer jusqu'au bout, en comptant les images où le personnage traverse un véhicule
  finirGeste(n = 900) {
    for (let i = 0; i < n && gestes.actif; i++) {
      this.step(1);
      if (bilan.ouvert && !this.garderBilan) bilan.fermer(); // (le bilan du soir : passé comme d'un toucher ; garderBilan : le banc le lit d'abord)
      const g = this.dansVehicule();
      if (g) { this.traversees++; if (this.traverseesVues.length < 6) { const V = VEHICULES.find(v => v.genre === g).p; this.traverseesVues.push({ g, x: +joueur.pos.x.toFixed(2), z: +joueur.pos.z.toFixed(2), v: [+V.pos.x.toFixed(2), +V.pos.z.toFixed(2), +V.h.toFixed(2)], h: jeu.heureTxt, i: gestes.g ? gestes.g.i : -1, n: gestes.g ? gestes.g.etapes.length : 0 }); } }
    }
  },
  traversees: 0, traverseesVues: [], // (les premières images où il traverse un véhicule : pour comprendre un banc qui tombe)
  // le personnage, à pied, est-il dans l'emprise d'un véhicule du domaine ? (il ne doit jamais les traverser)
  dansVehicule(marge = 0.12) {
    if (joueur.assis || joueur.m.groupe.parent !== scene) return null;
    for (const v of VEHICULES) {
      const h = v.p.h, c = Math.cos(h), s = Math.sin(h), dx = joueur.pos.x - v.p.pos.x, dz = joueur.pos.z - v.p.pos.z, x = dx * c - dz * s, z = dx * s + dz * c;
      for (const [x0, x1, z0, z1] of v.m.dims.emprise) if (x > x0 - marge && x < x1 + marge && z > z0 - marge && z < z1 + marge) return v.genre;
    }
    return null;
  },
  get appareil() { return photo; }, partage, partagerFin, cliche, policesPartage, // (l'appareil photo et le partage : banc partage, scripts/partage.mjs)
  // caméra posée à la main pour les captures de vérification
  photo(px, py, pz, tx, ty, tz) { camLibre = px !== undefined; if (camLibre) { camera.position.set(px, py, pz); camera.lookAt(tx, ty, tz); } },
  step(n = 60, dt = 1 / 60) {
    paliers.pret = true; // essais : on n'attend pas la compilation en tâche de fond
    for (let i = 0; i < n; i++) { temps += dt; lod.temps += dt; miseAJour(dt); particules.maj(dt); hud.update(dt, camera, largeur, hauteurE); }
    avantRendu(jeu.auVolant ? tr.pos : joueur.pos);
  },
  // coût de chaque étape d'une image (ms), la dernière colonne = attente de la carte graphique
  profil(n = 120) {
    const T = { jeu: 0, particules: 0, avantRendu: 0, hud: 0, rendu: 0, gpu: 0 }, dt = 1 / 60;
    for (let i = 0; i < n; i++) {
      const a = performance.now(); temps += dt; lod.temps += dt; miseAJour(dt);
      const b = performance.now(); particules.maj(dt);
      const c = performance.now(); avantRendu(jeu.auVolant ? tr.pos : joueur.pos);
      const d = performance.now(); hud.update(dt, camera, largeur, hauteurE);
      const e = performance.now(); rendre();
      const f = performance.now(); paliers.attendreGPU();
      const g = performance.now();
      T.jeu += b - a; T.particules += c - b; T.avantRendu += d - c; T.hud += e - d; T.rendu += f - e; T.gpu += g - f;
    }
    for (const k in T) T[k] = +(T[k] / n).toFixed(3);
    return T;
  },
  // ce que le jeu occupe : objets de la scène, mémoire de la carte graphique (estimée), programmes
  memoire() {
    let objets = 0, auto = 0, maillages = 0;
    const geos = new Set(), texs = new Set();
    scene.traverse(o => {
      objets++; if (o.matrixAutoUpdate) auto++;
      if (o.geometry) { maillages++; geos.add(o.geometry); }
      if (o.material) for (const m of [].concat(o.material)) for (const k of ['map', 'alphaMap', 'normalMap']) if (m[k]) texs.add(m[k]);
    });
    let octGeo = 0, sommets = 0;
    const tampons = new Set(); // des géométries partagent leurs tampons (morceaux du terrain) : comptés une fois
    for (const g of geos) {
      for (const k in g.attributes) { const t = g.attributes[k].array; if (tampons.has(t)) continue; tampons.add(t); octGeo += t.byteLength; if (k === 'position') sommets += g.attributes[k].count; }
      if (g.index && !tampons.has(g.index.array)) { tampons.add(g.index.array); octGeo += g.index.array.byteLength; }
    }
    let octTex = 0;
    // (une texture peinte à l'envoi, sans copie gardée, dit ce qu'elle occupe : modeles.js, texturePeinte ; lire son image la
    // repeindrait)
    for (const t of texs) { if (t.userData.octets) { octTex += t.userData.octets; continue; } const im = t.image; if (im && im.width) octTex += im.width * im.height * 4 * (t.generateMipmaps ? 1.33 : 1); }
    const sm = monde.soleil.shadow.map; if (sm) octTex += sm.width * sm.height * 4;
    const Mo = x => +(x / 1048576).toFixed(1);
    return { objets, matrixAutoUpdate: auto, maillages, geometries: geos.size, sommets, geoMo: Mo(octGeo), texMo: Mo(octTex), programmes: renderer.info.programs.length, tasJSMo: performance.memory ? Mo(performance.memory.usedJSHeapSize) : null };
  },
  bench(n = 120) {
    const t0 = performance.now();
    for (let i = 0; i < n; i++) { temps += 1 / 60; lod.temps += 1 / 60; miseAJour(1 / 60); particules.maj(1 / 60); avantRendu(jeu.auVolant ? tr.pos : joueur.pos); rendre(); }
    paliers.attendreGPU();
    const ms = (performance.now() - t0) / n;
    // une image de plus pour compter aussi la passe d'ombre (comptée avant la remise à zéro de three.js), là où le jeu la fait
    // (dedans, la carte d'ombre n'est pas recalculée : avantRendu)
    const inf = renderer.info; inf.autoReset = false; inf.reset(); renderer.shadowMap.needsUpdate = !!paliers.q.ombres && !jeu.dedans; rendre(); inf.autoReset = true;
    return ms.toFixed(2) + ' ms par image, ' + inf.render.calls + ' appels de dessin, ' + inf.render.triangles + ' triangles (ombres comprises), qualité ' + paliers.q.nom + ', ratio ' + paliers.ratio;
  },
};
window.CL.succes = succes; // le carnet (essais : banc carnet)
window.CL.chien = chien; // le chien du domaine (essais)
window.CL.chat = chat; window.CL.chatte = chatte; // les deux chats du domaine (essais)
window.CL.grange = GRANGE; // la grange du moulin, la Vrille qu'on y prend (essais : banc sport)
window.CL.chariots = chariots; // les chariots du Grand Panier (essais : banc chariots)
window.CL.mobilier = mobilier; // les poteaux et les panneaux renversés, les services techniques (essais : banc poteaux)
window.CL.chocs = chocs; // les chocs entre véhicules (essais : banc chocs)
window.CL.travaux = travaux; // les travaux du domaine (essais : banc travaux)
window.CL.taille = taille; // la taille de la vigne (essais : banc taille)
window.CL.mondeBouge = { oter(v) { if (v === veh) { veh = vTracteur; tr = veh.p; tm = veh.m; } retirerVehicule(v); }, instantane: instantaneMonde, reprendre: reprendreMonde, SEUIL_VITRE }; // ce qui a bougé dans le monde, gardé et remis (essais : banc vitres)
window.CL.piste = piste; // les lumières de bal de la piste (essais : banc soiree)
window.CL.son = son; // le son, la radio et la musique (essais : musique)
window.CL.effets = effets; window.CL.particules = particules; // ce que soulève le véhicule conduit, les flammes du mode sport (essais : modesport)
// le bureau des jours d'après la tournée, les livraisons du jour des invitations, le château (essais : banc livraisons)
// la météo (essais : banc meteo) : l'état, le temps d'une minute (tempsA), forcer(type) ou forcer() pour revenir au calendrier
window.CL.noel = monde.noel; window.CL.hiver = monde.hiver; window.CL.natureSol = (x, z) => natureSol(x, z, col); // (Noël au village, l'hiver : banc noel)
window.CL.meteo = { etat: TEMPS, tempsA, objet: meteo, uni: UNI, forcer(t) { meteo.forcer(t); majNuit(); } };
window.CL.journees = journees; window.CL.livraisons = jeu.livraisonsMonde;
Object.defineProperties(window.CL, { proprio: { get: () => proprio }, affiche: { get: () => affiche }, flyersPoses: { get: () => flyersPoses } });
}
// (une erreur du démarrage remonte comme avant, pas comme une promesse rejetée)
// (31/12/2026 : et une carte le dit, au lieu de « Chargement » pour toujours ; sans WebGL, le message de la page suffit)
demarrer().catch(e => { if ($('erreur').hidden) PANNE.montrer('demarrage'); setTimeout(() => { throw e; }); });
