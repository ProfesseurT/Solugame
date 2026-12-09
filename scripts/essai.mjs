// Banc d'essai : ouvre le jeu (index.html construit) dans Chrome sans fenêtre, joue un scénario,
// mesure et fait des captures. Chaque lancement a son propre Chrome : plusieurs essais peuvent tourner en même temps.
//
// Usage : node scripts/essai.mjs <scenario> [LARGEURxHAUTEUR] [dossier]
//   accueil   capture de l'écran d'accueil
//   parcours  joue toute la mission (3 commandes, 3 livraisons, 3 factures) et vérifie chaque étape ; VEHICULE=van : en van
//   souple    la journée à la carte : le chèque seul, une tournée avec ce qui est déjà signé, un arrêt seul, chargement
//             en deux fois (VEHICULE=van : en van)
//   nuit      au clavier, marcher et courir (Maj) ; la nuit qui tombe, les phares ; rentrer dormir, le matin revient
//   course    le personnage qui court, image par image (09/12/2026) : le bassin et la tête au trot et en courant, à 60, 120
//             images/s et aux images irrégulières (ce que saute sa vitesse verticale, à l'écran) ; contre un mur, un seul
//             recul ; contre le tracteur, dessiné là où il est, sans courir sur place ; une foulée de côté (HTML= : avant)
//   voitures  les voitures des autres : conducteurs, emprunt, remplacement, pas de cartons ; mode WTF : vol, passant aplati
//   garees    toutes les voitures se conduisent (01/12/2026) : chaque sorte de voiture garée (domaine, château, imprimerie,
//             Relais de la Croisée, quartier des Varennes figée dans le décor, visiteur des portes ouvertes) et les trois
//             camions de livraison : l'étiquette sans et avec le mode WTF, prise (l'originale effacée : maillage ou triangles
//             du décor, boîte, tache, nom aux portières), sa jumelle à sa place, rouler, descendre, remonter ; une voiture
//             laissée loin redevenue garée ; pas plus de PRISES_MAX voitures prises ; la fermeture des portes ouvertes ;
//             captures
//   chocs     les chocs entre véhicules (chocs.js, 01/12/2026) : par l'arrière à 10 m/s (la quantité de mouvement conservée,
//             l'énergie qui baisse, elle avance, on ralentit), de côté (elle glisse), loin de son centre (elle tourne), trois à
//             la file (le carambolage), poussée vers les maisons (jamais dans un mur), la voiture heurtée qui rejoint sa file
//             et repart, au tracteur une voiture garée poussée (sa boîte la suit, on la prend là) et une figée du quartier (sa
//             jumelle), le car (on rebondit, il bouge à peine), la route du château (elle rejoint son chemin) ; le coût ;
//             captures avant, au choc, après
//   chateau   la route du château : monter en tracteur et en van, le tour, retenu au bord, à pied sur la pente ; la glisse
//   derive    la tenue de route : en voiture sur la départementale, au clavier, au stick et au doigt, le cap et l'angle de
//             glisse image par image (frein à main à 8, 15, 20 m/s, l'ESP coupé ; tout droit ; frein seul ; frein dans un virage,
//             l'ESP qui agit ; un survirage de 12 degrés rattrapé par l'ESP, de 22 où il se coupe ; contre-braquer à temps ;
//             tout lâcher ; la glisse tenue sur l'asphalte, le gravier et l'herbe) ; le van, le tracteur ; le coût d'un pas ;
//             captures
//   contre    le contre-braquage laissé au joueur (09/12/2026) : au neutre en pleine glisse, les roues dans l'axe de la caisse
//             (clavier, stick, doigt posé : la conduite assistée ne prend pas la main) ; le stick tenu, les roues ne bougent
//             pas ; rattraper au clavier à temps, sans et avec l'accélérateur, trop tard, trop longtemps ; tout lâcher,
//             l'accélérateur seul (mesuré) ; la glisse tenue à 30 et 40 degrés au stick, à 30 au doigt, puis redressée ; une
//             glisse posée tenue au clavier ; une petite glisse de 5 degrés (l'ESP en service) ; les bornes (lacet, vitesse) ;
//             captures en plein contre-braquage et au neutre
//   boites    les boîtes aux lettres et les poubelles qu'on renverse (09/12/2026, mobilier.js ; banc poteaux : les poteaux
//             et les panneaux) : le registre, le van sur une poubelle (elle s'envole, son couvercle, les détritus, le papier
//             qui plane, ce qui disparaît), une voiture qui passe, le tracteur sur une boîte aux lettres (sa porte, les
//             lettres, les publicités), une corbeille qui roule, le vélo au pas et lancé, la sauvegarde, le coût, l'équipe
//             qui ramasse et relève ; captures en plein envol, de près et depuis la caméra du jeu
//   sauvegarde la partie enregistrée puis reprise (« Continuer »), une mission gagnée rejouée depuis le téléphone,
//             la mission 2 reprise
//   traitement la mission 2 : rentrer dormir, le lendemain, la bouillie, trois parcelles au guidage, le Registre phyto
//             (refus, enregistrement, sans réseau puis envoyé), la carte de fin
//   habillage la mission 3 : rentrer dormir après le traitement, l'échantillon dans un palox, atteler la remorque (pas en
//             van), le labo en conduite assistée, la fiche Viticode (refus, énergie, test, langue), le QR code
//             personnalisé et envoyé, le BAT, l'imprimerie, dételer, les palox au chariot, le SMS, la carte de fin
//   fermeture la nuit, les professionnels fermés : les clients rentrent à 19 h 30, ce qui se fait seul se fait encore,
//             rentrer dormir, la tournée reprend le matin et se finit, les dates suivent (missions 2 et 3), pas d'appel
//             la nuit, le labo, Marc et l'imprimerie fermés (mission 3), la partie reprise le lendemain
//   aides     les cas limites qui doivent toujours finir : objectif juste, relance du bureau, aides devant un client pas
//             prêt, prospect quitté sans verre, chèque déposé en cours de journée, bon de livraison rouvert
//   conduite  toute la tournée en conduite assistée au doigt (VEHICULE=van : en van)
//   chien     le chien du domaine : il se balade dans la cour ; un véhicule lancé sur lui (couché, debout, assis ; tracteur,
//             van, marche arrière, mené par un geste ; mode WTF aussi) : il fuit, jamais dans l'emprise ; on le caresse ; le
//             soir il rentre, la nuit il est dedans, le matin il ressort ; il ne gêne pas le tracteur sur le chemin du hangar
//   perf      mesure le coût d'une image à plusieurs endroits du monde (et le rythme réel sur 3 s)
//   diversite tout le monde créé, ses traits comptés : teints du très clair au très foncé, toutes les coiffures, foulards,
//             femmes une fois sur deux, jeunes et aînés (voûtés, cannes), barbes, manteaux, doudounes, écharpes,
//             couvre-chefs ; triangles par personnage sous un plafond ; une apparence d'enfant ; visages au soleil, la place
//   velos     les cyclistes : ils roulent sur leurs chemins, les pieds sur les pédales, une voiture ralentit derrière un
//             cycliste et le double de loin, bloqué par le joueur il sonne, met pied à terre et le contourne, un véhicule
//             lancé sur lui (mode WTF compris) : il s'écarte ou saute, jamais touché, et repart ; la conduite assistée le
//             double sans choc ; les vélos garés ; le phare la nuit
//   solumatic les bureaux de Solumatic : les horaires (la nuit personne et la porte fermée, Romane seule qui fume devant
//             l'entrée à 7 h 54 : elle a la clé, la porte s'ouvre, plus de « fermé » à l'écran ; tout le monde à son poste à
//             10 h, Vanessa tous les jours, les derniers qui partent le soir), entrer (l'extérieur retiré, la caméra sous le
//             plafond), les 21 et Vanessa à leur pièce (tous blancs ; Vanessa grande et blonde, à la facturation), leurs
//             noms, les casques des deux plateaux, l'écran de qui n'est pas là
//             éteint, quelqu'un qui part au café et revient se rasseoir (de près : se lever et s'asseoir en 0,6 s, sans saut),
//             le baby-foot, chaque pièce atteignable à pied, la nuit le bureau vide éteint (lampes, écrans, télés), la caméra
//             devant une plante d'angle, ressortir ; captures de chaque pièce (de jour, le soir), de Romane qui fume
//   photo     captures en jeu à des endroits fixes (domaine, route, bourg, place, personnage de près)
//   scintille les scintillements quand on conduit (09/12/2026) : l'ombre au palier moyen en roulant (jamais une image de
//             retard), puis au palier haut ce qui scintille quand l'image glisse d'une fraction de pixel, derrière le van
//             (domaine, route, bourg, le soir) ; une carte par vue. Le seuil : `AA=0 node scripts/essai.mjs scintille 1280x800`
//   horstournee les commandes hors tournée (02/12/2026) : signée par un restaurateur, sa commande devient une livraison
//             (ses piles sur la palette d'à côté au chai, chargées avec la tournée dans ce qui reste de place, le van plein),
//             son arrêt dans l'écran Tournée, livrée dans la tournée, le tenancier rentre ses cartons ; Vitisoft ; le
//             lendemain, une autre mission en cours : l'enjambeur refusé, chargée en van, « Y aller » mène la balise et
//             l'objectif, la nuit il n'est pas là, livrée le matin ; la remorque attelée ; le réassort ; la page rechargée
//   restaurateurs les restaurateurs du coin : rien avant d'aller les voir, « Présenter nos vins », la dégustation, le bureau,
//             la relance (jamais pendant un appel de mission), l'appel, une commande signée, une autre pas, la sauvegarde
//   prospects les prospects cachés qui ne sont pas des restaurants (02/12/2026) : le Grand Panier, la mairie, la tonnellerie,
//             les Volets Bleus ; chacun à sa place, à ses heures, debout, dans aucun mur, « Présenter nos vins », le verre,
//             noté ; les champs de la livraison chez les douze ; les arrêts sur le réseau, à 4 à 12 m ; en van, en conduite
//             assistée, du domaine à chacun, puis aux huit autres (la route du tour) ; captures
//   ecole     l'école des Tilleuls : on n'y entre jamais (à pied, en tracteur, mode WTF), la récréation, la classe, la nuit,
//             le mercredi, la sortie de 16 h 30 (portail, parents), aucune étiquette, des enfants divers, ce qu'elle coûte
//   abords    les abords de Solumatic : le tour du bâtiment par la route (voiture empruntée, van, tracteur : sur sa file,
//             sans choc, revenu au départ), à pied ; la clôture arrête ; la grille ouverte ; la route dans le réseau ; la porte
//             d'entrée proposée ; la place où Romane fume ; aucune voiture garée sur la route ; la devanture dans l'ordre
//             voulu (baie, fenêtres, bâche, fenêtres) ; les lumières la nuit ; captures (devanture, trois quarts, route, dessus,
//             nuit)
//   velo      le vélo du joueur : prendre un vélo garé, le chèque à vélo, pédaler, tourner, freiner, descendre, le reprendre,
//             un vélo couché poussé par le van, la conduite assistée pas bloquée, emprunter le vélo d'un cycliste, la nuit
//   portes    la mission 4 de bout en bout : les invitations, la semaine, la veille (la cour rangée, tracteur, la mairie et
//             son chariot élévateur, on reste au volant, installation meuble par meuble, banderole ; pas de lit tant que la cour n'est pas prête), le jour J (l'annonce
//             avant le véhicule ; pas de lit pendant la fête), le traiteur, le portable, la caisse avec les visiteurs, Marc,
//             la dégustation, la carte de fin, les statistiques pour demain, le lendemain
//   lendemain la veille (comme portes), le jour J abrégé, puis le lendemain : le parvis revenu, le matériel sur la remorque,
//             Marc après l'annonce du jour (les chiffres d'abord), ses tickets jusqu'à 21 h, les statistiques au bureau du
//             chai (dont ceux de Marc), le merci, le matériel rendu à la mairie au chariot, bouclé ; le lundi, le
//             parvis parle encore de la fête ; la sauvegarde et la reprise (le lendemain, une vieille partie au supplément
//             du jour J)
//   portesordi les écrans de l'ordinateur de la mission 4 : ciblage guidé, Brevo (le SMS, sa mention sanitaire, 2 SMS),
//             courrier, relances, caisse (les deux fenêtres des captures, le client au-dessus du portable, rien de faux qui
//             passe, « Facture N° F-2026-... », les ventes du jour HT
//             produit par produit), statistiques (rien que des tickets), le merci aux clients passés en caisse
//   visiteurs les visiteurs des portes ouvertes : la cour, la file de la caisse (pas de buffet sans les plateaux), la
//             dégustation, la fermeture
//   soiree    la soirée des portes ouvertes : à table (de vraies places), les invités venus goûter (Gilles, Hugues Ravenel,
//             Clémence), un verre servi à table, la carte de fin et le temps qui saute, le bal (guirlandes, danseurs, le
//             joueur qui danse, « Danser » avant la porte de la maison, pas de lit avant 21 h), les lumières de la piste
//             (éteintes l'après-midi, allumées le soir, qui suivent la musique, ce qu'elles coûtent ; éteintes à 21 h), la
//             fermeture, les voitures qui repartent
//   ordinateur Viticode et le Registre phyto sur le portable du bureau du chai : quatre icônes, la mission 1 (annonces),
//             une parcelle notée depuis l'ordinateur (mission 2), la fiche Viticode jusqu'à l'imprimerie (mission 3)
//   lissage-jeu les écrans du jeu passés en revue (lissage du 09/12/2026 ; à lancer au téléphone, 360x640 et 390x844, et à
//             l'ordinateur, 1280x720) : l'accueil, l'aide, le HUD, chaque appli du téléphone, l'appel et la commande, le
//             portable et des vues de Vitisoft, le règlement, le navigateur, les missions 2 et 3 écran par écran, les cartes
//             de fin des missions 1 à 3 ; partout, la typographie (aucune espace ordinaire avant « : ; ? ! », dans les
//             guillemets, entre un nombre et ce qu'il compte), rien qui sorte du téléphone, du portable ni de l'écran, le
//             libellé et la valeur des Réglages écartés ; « Continuer » collé en bas d'une carte de fin qui défile ; les
//             étiquettes du monde : jamais deux qui se chevauchent, jamais sur la mini-carte, l'objectif ou l'argent
//             (autour du tracteur, du van et de l'enjambeur, sous le hangar) ; captures lj-*
//   rejouercaisse la caisse des portes ouvertes rejouée seule, la mission 4 gagnée : « Rejouer la caisse » et le meilleur
//             service sur l'accueil et dans l'app Missions ; le jour J à 10 h, tout installé, un nouveau tirage ; les dix
//             clients, le bilan, Marc ; rejouée depuis le téléphone (la page rechargée)
//   musique   la vraie musique (musique.js, musique/) : rien demandé au réseau avant d'écouter ; au volant, un morceau de
//             la station en flux, son titre sur le bandeau, du son (pas des zéros) ; les stations l'une après l'autre,
//             Radio Sarment (ses airs), coupée ; descendu, le fichier lâché ; la sono : l'après-midi la musette, le bal
//             qui enchaîne sur l'électro, le battement qui suit la lecture, la radio qui se tait ; les fichiers absents,
//             les airs composés ; les crédits du téléphone ; les fichiers et leur poids (servis par un petit serveur local)
//   quartier  le quartier des Varennes : la rue dans le réseau (vers le château, elle n'est pas un raccourci), les bâtiments arrêtent ; en van, en conduite
//             assistée, au supermarché, à la placette, à la gare (sens unique, quai B), retour ; la vie un mardi (habitants,
//             clients et chariots, le tabac, les bancs) ; le car de la ligne 12 (au quai, les voyageurs montent, il repart à
//             h 22) ; la nuit, le dimanche ; le coût ; des captures
//   chariots  les chariots du Grand Panier (chariots.js) : le coût devant le supermarché ; des captures (de près, l'abri, de loin,
//             de très loin, la caméra de jeu, l'employé, la nuit) ; à pied en marchant dedans, à la poignée, contre une voiture
//             garée, lâché ; en prendre un dans une file, l'y remettre ; le van à 10 et 3 m/s, relever le renversé, une voiture
//             prise, un vélo ; rien dans une boîte ; un client devant le van ; le car de la ligne 12 ; l'employé ; la nuit ; la sauvegarde
//   tunnel    la route de la Garenne et son tunnel : la route dans le réseau (la placette n'est plus une impasse, le site de
//             Solumatic n'est pas un raccourci), le terrain qui ne traverse ni la chaussée ni la voûte ; en van et en
//             tracteur, en conduite assistée, de la placette à la départementale par le tunnel, puis à l'accès arrière de
//             Solumatic, sans choc, sur sa file, les phares sous la voûte ; à pied (le sol, les murs, la caméra) ; les deux
//             étages (02/12/2026) : la colline traversée au-dessus de la voûte à pied, en tracteur, en voiture, à vélo, sans
//             tomber ni être arrêté, le dessus des têtes, le parapet et les murs en aile qui retiennent au bord, la caméra
//             au-dessus, une voiture laissée là-haut (on en descend sur la colline, garée à son étage, reprise) ; les
//             voitures au carrefour ; la nuit ; le coût (et celui de sol) ; des captures
//   car       les cars : au quai, le car de la ligne 12 s'agenouille, ouvre ses portes, ses passagers descendent, d'autres
//             montent et s'assoient (visibles), son conducteur en tenue ; l'emprunter, le conduire au clavier et en conduite
//             assistée, en descendre, y remonter ; un autre car reprend la ligne ; mode WTF : le voler (le conducteur tombe,
//             les passagers s'enfuient, on en aplatit un), voler le car garé de la ligne 18 ; la nuit ; au bourg, il attend
//             derrière le tracteur arrêté devant l'épicerie, le joueur qui en descend ; le coût ; des captures
//   carfluide les cars sans saccades : un car suivi image par image sur toute sa boucle (cap, tangage, roulis, vitesse,
//             secousse, volant : leurs à-coups, par morceau du chemin), les horaires qui tiennent, l'îlot de la gare jamais
//             touché, ce que coûte le car ; le van arrêté dans sa voie : l'arrêt en douceur, le dépassement ; captures de
//             trois virages (la montée, la rue des Varennes, la sortie de la gare) ; traces.json (image par image)
//   sport     la Vrille, la voiture de sport cachée dans la grange du moulin (01/12/2026) : la grange, la voiture figée sous
//             sa bâche (dessinée de près seulement), vue d'aucune route, l'indice de Gégé ; la prendre (l'étiquette sans et
//             avec le mode WTF, la bâche qui s'envole, les vantaux, la bannière), la tête sous le toit, son moteur, sortir,
//             descendre et remonter ; ses chiffres (0 à 100, pointe, freinage, adhérence, frein à main, glisse tenue, haute
//             vitesse, un mur à pleine vitesse) ; ce qu'elle coûte ; laissée loin et reprise ; captures
//   modesport le mode sport (01/12/2026 ; vehicules.js : SPORT) : chaque véhicule du joueur (tracteur, van, enjambeur, une
//             voiture, la Vrille, le car, un vélo), le 0 à 50, 80 et 100 km/h et la pointe, sans et avec ; la roue libre une
//             fois lâché ; le frein à main, la limite, la glisse au pied ; un mur à fond à 20 images par seconde ; un choc ;
//             les entrées (Maj, le clic du stick gauche, le doigt, la conduite assistée qui ne l'allume pas) ; le témoin ; les
//             pétarades, les flammes, la fumée noire, la danseuse ; la caméra ; le coût ; captures
//   engins    chaque véhicule de près, de six côtés, triangles et appels de dessin ; ENGINS=van,montee : ceux-là ;
//             ENGINS=jeu : le tracteur en jeu ; ENGINS=vanjeu : le van en jeu (l'échelle, sa place, la portière, la route,
//             le chai porte coulissante ouverte et ses 18 cartons, la nuit)
//   eglise    l'église Saint-Vincent (eglise.js, 02/12/2026) : vue de la place, du domaine, du sud, de jour, à l'heure dorée,
//             la nuit (la façade éclairée) ; le réseau, les passants, les cyclistes, les enfants de l'école jamais dedans ;
//             fermée la nuit ; entrer (l'extérieur retiré), l'organiste et l'orgue, la sacristine, ceux qui viennent dans la
//             journée, la nef au clavier, « Allumer un cierge », « S'asseoir », « Se lever », la fermeture de 18 h 30,
//             ressortir (tout revient) ; le coût dedans et dehors ; captures du dedans (la nef, le chœur, l'orgue, les voûtes,
//             les vitraux, la crèche, la Vierge, la croisée) ; depuis le 02/12/2026 (retours 46) : les allées (un chemin de la
//             porte à chaque place et à chaque banc, sans frôler un meuble), sept qui arrivent ensemble (personne dans
//             personne ni dans un meuble, le joueur planté dans l'allée contourné ou attendu, il ne les traverse pas), tout le
//             monde qui repart ; l'orgue rendu hors ligne (crête, niveau, continu, NaN, la nef et le direct, la traîne,
//             étouffé dehors, la mélodie de l'air de Rossat note pour note, ses hauteurs, les heurts de l'harmonie) et en temps
//             réel (la nef, la porte, le tracteur) ; captures de près (un vitrail à 4 m et à 2 m, de biais, la rose, le pied
//             des bancs et des piliers, l'autel, un fidèle qui contourne le joueur)
//   poids     démarrage (ms), mémoire, coût de chaque étape d'une image ; LENT=4 simule un processeur 4 fois plus lent,
//             QUALITE=faible|moyen|haut impose un palier
// Sortie : texte sur la console ; captures dans essais/<dossier>/ ; code 1 si une erreur JS est apparue.
import puppeteer from 'puppeteer-core';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const [scenario = 'parcours', taille = '390x844', dossier = scenario] = process.argv.slice(2);
const [W, H] = taille.split('x').map(Number);
const sortie = join(root, 'essais', dossier);
await mkdir(sortie, { recursive: true });

const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const navigateur = await puppeteer.launch({
  executablePath: CHROME, headless: 'new', protocolTimeout: 600000, // (une mission entière se joue en un appel : sous la charge des bancs en parallèle, plus de 3 min)
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', `--window-size=${W},${H}`],
  defaultViewport: { width: W, height: H, deviceScaleFactor: W < 600 ? 2 : 1, isMobile: W < 600, hasTouch: W < 600 },
});
const page = await navigateur.newPage();
// La typographie de l'affichage (outils.js, typographie : les espaces insécables U+00A0, le gluon U+2060 des numéros de
// facture) ôtée à la lecture : les contrôles comparent le texte de la page (textContent, innerText) à celui de textes.js,
// écrit avec des espaces ordinaires. La fine insécable des milliers (U+202F) reste : toLocaleString('fr-FR') l'écrit aussi.
// Le banc lissage-jeu lit, lui, les nœuds de texte tels qu'ils s'affichent (Text.data).
await page.evaluateOnNewDocument(() => {
  const nu = s => (typeof s === 'string' ? s.replace(/\u00a0/g, ' ').replace(/\u2060/g, '') : s);
  for (const [P, k] of [[Node.prototype, 'textContent'], [HTMLElement.prototype, 'innerText']]) {
    const d = Object.getOwnPropertyDescriptor(P, k);
    Object.defineProperty(P, k, { ...d, get() { return nu(d.get.call(this)); } });
  }
});
const erreurs = [];
page.on('pageerror', e => erreurs.push('pageerror: ' + e.message));
// (l'environnement, pas le jeu : une police de Google Fonts qui ne charge pas faute de réseau, le périphérique audio de la
// machine qui décroche quand dix navigateurs tournent ensemble ; le jeu marche sans les deux)
const HORS_JEU = /Failed to load resource: net::ERR_|AudioContext encountered an error from the audio device/;
page.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !HORS_JEU.test(m.text())) erreurs.push(m.type() + ': ' + m.text()); });
const LENT = Number(process.env.LENT || 1);
if (LENT > 1) await page.emulateCPUThrottling(LENT);
// (HTML : une autre page construite, pour comparer avant et après ; AA=0 ou 1 : l'anticrénelage imposé)
await page.goto('file://' + (process.env.HTML || join(root, 'index.html')) + '?' + [process.env.QUALITE ? 'qualite=' + process.env.QUALITE : '', process.env.AA ? 'aa=' + process.env.AA : ''].filter(Boolean).join('&'), { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction(() => window.CL, { timeout: 180000 }); // (sous la charge des bancs en parallèle, le démarrage peut dépasser une minute)
const ev = (f, ...a) => page.evaluate(f, ...a);
const capture = async nom => { await new Promise(r => setTimeout(r, 250)); await page.screenshot({ path: join(sortie, nom + '.jpg'), type: 'jpeg', quality: 85 }); console.log('capture', join('essais', dossier, nom + '.jpg')); };
const ok = (cond, msg) => { console.log((cond ? 'OK   ' : 'ÉCHEC ') + msg); if (!cond) erreurs.push('échec : ' + msg); };
// La musique (musique/) servie comme GitHub Pages (en-tête CORS, plages d'octets) par un petit serveur local, qui note ce
// qu'on lui demande : le banc musique, et MUSIQUE=1 pour jouer n'importe quel banc avec la vraie musique (sans cela, un
// navigateur piloté ne va pas chercher les fichiers : musique.js, base)
let musiqueLocale = null;
async function serveurMusique() {
  const { createServer } = await import('node:http');
  const { readFileSync } = await import('node:fs');
  const dossier = join(root, 'musique'), demandes = [];
  const serveur = createServer((req, res) => {
    const nom = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '');
    demandes.push(nom);
    let d;
    try { d = readFileSync(join(dossier, nom)); } catch (_) { res.writeHead(404, { 'Access-Control-Allow-Origin': '*' }); res.end(); return; }
    const plage = /bytes=(\d*)-(\d*)/.exec(req.headers.range || ''), h = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'audio/mpeg', 'Accept-Ranges': 'bytes' };
    if (plage) {
      const a = Number(plage[1] || 0), b = plage[2] ? Number(plage[2]) : d.length - 1;
      res.writeHead(206, { ...h, 'Content-Range': `bytes ${a}-${b}/${d.length}`, 'Content-Length': b - a + 1 }); res.end(d.subarray(a, b + 1));
    } else { res.writeHead(200, { ...h, 'Content-Length': d.length }); res.end(d); }
  });
  await new Promise(r => serveur.listen(0, '127.0.0.1', r));
  serveur.unref();
  musiqueLocale = { BASE: `http://127.0.0.1:${serveur.address().port}/`, demandes };
  return musiqueLocale;
}
if (process.env.MUSIQUE) { await serveurMusique(); await ev(B => CL.son.musique.base(B), musiqueLocale.BASE); console.log('la vraie musique, servie par ' + musiqueLocale.BASE); }

if (scenario === 'accueil') {
  await new Promise(r => setTimeout(r, 600));
  await capture('accueil-tot');
  await new Promise(r => setTimeout(r, 3000));
  await capture('accueil');
}

if (scenario === 'parcours') {
  const r = await ev(async VEH => {
    const q = s => document.querySelector(s), m = CL.mission, T = CL.jeu.tel, log = [];
    const clic = s => { const e = q(s); if (!e) throw new Error('absent : ' + s + ' (appli ' + T.app + ', étape ' + m.etape + ')'); if (e.disabled) throw new Error('désactivé : ' + s); e.click(); };
    const saisir = n => { for (let i = 0; i < n; i++) clic('[data-a="qte:1"]'); clic('[data-a="signer"]'); };
    CL.jouer(); CL.step(260);
    // le parvis du chai vit : le rinceur arrose la barrique, la porteuse range les caisses de la remorque
    { const P = CL.parvis, k0 = P.k; CL.step(60 * 25); log.push(['le parvis vit : le jet sur la barrique, ' + (P.k - k0) + ' caisses rangées en 25 s', P.ri.surB > 0.3 && P.k > k0 && P.k - k0 <= 4 && P.chien.g.visible]); }
    // pas d'anachronisme : avant tout appel, ni commande dans le bureau, ni dans Vitisoft ; rien à facturer, rien à encaisser
    const P = CL.jeu.pc, vs = vue => { P.lancer('vitisoft'); P.vue = vue; P.afficher(); return q('#pc-ecran .vs').textContent; };
    log.push(['au départ, Vitisoft n\'a aucune commande, rien à facturer ni à encaisser', vs('commandes').includes('Aucune commande arrivée') && !vs('accueil').includes('Facturer') && !vs('accueil').includes('Saisir le règlement') && !q('#pc-ecran [data-a="regler"]')]);
    P.ouvertes = []; P.fenetre = null;
    q('#poche').click(); clic('[data-a="ouvrir:commande"]');
    log.push(['au départ, le bureau n\'a pas encore de commande', q('#app').textContent.includes('Pas encore de commande')]);
    log.push(['au départ, palette du chai vide', m.palette.every(p => !p.groupe.visible)]);
    clic('[data-a="ouvrir:bureau"]');
    clic('[data-a="rappel:cave"]'); CL.step(900);
    log.push(['quantité à zéro au départ, envoi impossible', m.client('cave').cartons === 0 && q('[data-a="signer"]').disabled]);
    saisir(1);
    log.push(['mauvaise quantité refusée (1 au lieu de 6)', m.client('cave').statut === 'commande']);
    saisir(5);
    log.push(['bonne quantité envoyée (6)', m.client('cave').statut === 'envoyee']);
    clic('[data-a="ouvrir:bureau"]'); clic('[data-a="rappel:treille"]'); CL.step(700); saisir(3);
    clic('[data-a="ouvrir:bureau"]'); clic('[data-a="rappel:bar"]'); clic('[data-a="msg"]');
    CL.step(400); T.action('cmd:bar'); saisir(2);
    log.push(['3 commandes envoyées, on attend encore la tâche du règlement', m.nbEnvoyees === 3 && m.etape === 'journee']);
    clic('[data-a="ouvrir:bureau"]'); clic('[data-a="cheque"]'); CL.step(2);
    log.push(['règlement en retard ajouté à la tournée, on attend encore le prospect', m.retardataire.statut === 'attendu' && m.etape === 'journee']);
    clic('[data-a="prospect"]'); T.fermer(); CL.step(2);
    log.push(['prospect ajouté à la tournée (5 tâches du jour sur 5)', m.prospect.statut === 'attendu' && m.nbTaches === 5 && m.etape === 'journee']);
    log.push(['sur la palette, seulement les cartons des commandes signées', m.palette.every(p => p.groupe.visible === (m.client(p.client).statut === 'signee'))]);
    CL.step(1500);
    log.push(['3 commandes signées, leurs cartons sur la palette du chai', m.clients.every(c => c.statut === 'signee') && m.palette.every(p => p.groupe.visible)]);
    log.push(['signées, elles sont arrivées dans Vitisoft ; pas encore à facturer', (vs('commandes').match(/C-119[456]/g) || []).length === 3 && !vs('accueil').includes('Facturer')]);
    P.vue = 'accueil';
    // VEHICULE=van : la tournée en van au lieu du tracteur
    const genre = VEH;
    { const p = CL.vehicule(genre).p.pos; CL.teleporter(p.x + 2.4, p.z, 0); } // à côté du véhicule choisi
    CL.step(3); CL.agir(); CL.finirGeste();
    log.push(['monté dans ' + (genre === 'van' ? 'le van' : 'le tracteur'), CL.jeu.auVolant && CL.jeu.veh.genre === genre]);
    // garé là où la conduite assistée s'arrête : on descend, on charge la palette, on remonte (gestes.js)
    CL.teleporter(-83.4, -47.4, 2.83); CL.step(30);
    log.push(['chargement commencé (on descend du véhicule)', m.etape === 'chargement' && CL.jeu.gestes.actif]);
    CL.finirGeste(4000); CL.step(5);
    log.push(['chargement fait (' + CL.tr.charge + ' cartons), palette vide, de nouveau au volant, 5 arrêts prêts', m.etape === 'journee' && CL.tr.charge === 11 && m.palette.every(p => !p.groupe.visible) && CL.jeu.auVolant && m.arretsPrets.length === 5]);
    T.ouvrir('tournee');
    log.push(['tournée à 5 arrêts', document.querySelectorAll('#app .arret').length === 5]);
    clic('[data-a="tournee"]');
    log.push(['tournée lancée : 5 arrêts, d\'abord l\'épicerie', m.etape === 'livraisons' && m.tour.length === 5 && m.arretCourant === 'epicerie']);
    { const a = CL.jeu.lieux.arrets.epicerie; CL.teleporter(a.x - 3, a.z, Math.PI / 2); CL.step(30); }
    log.push(['à l\'épicerie, on descend chercher le chèque', CL.jeu.gestes.actif && m.attenteCheque]);
    { let pied = false; for (let n = 0; n < 3000 && CL.jeu.gestes.actif; n++) { CL.step(1); if (!CL.jeu.auVolant) pied = true; } CL.step(5);
      log.push(['chèque récupéré au comptoir, remonté au volant', pied && m.retardataire.statut === 'recupere' && m.arretCourant === 'cave' && CL.jeu.auVolant]); }
    for (const id of ['cave', 'bar', 'treille']) {
      const a = CL.jeu.lieux.arrets[id]; CL.teleporter(a.x + 3, a.z, -Math.PI / 2); CL.step(30); CL.finirGeste(4000); CL.step(10);
      log.push(['cartons posés et bon de livraison ouvert chez ' + id, T.ouvert && T.app === 'bl' && m.blPret]);
      T.encre = 200; q('#bt-livrer').disabled = false; clic('#bt-livrer'); CL.step(10);
      log.push(['livré chez ' + id, m.client(id).statut === 'livree']);
      CL.finirGeste(2000); CL.step(5);
      log.push(['de nouveau au volant après ' + id, CL.jeu.auVolant]);
    }
    log.push(['véhicule vide, 11 cartons posés devant les clients', CL.jeu.tm.cartons.every(c => !c.visible) && m.deposes.reduce((s, p) => s + p.userData.n, 0) === 11]);
    // si la tournée a débordé sur la nuit (19 h 30 : l'Auberge du Moulin ferme ; outils.js, HORAIRES), l'objectif propose
    // ce qui se fait seul ou de rentrer dormir : on dort, la tournée reprend le lendemain matin
    if (m.fermes) {
      log.push([`${CL.jeu.heureTxt} : l'Auberge du Moulin est fermée, l'objectif le dit`, q('#objectif').textContent.startsWith('Il fait nuit')]);
      CL.agir(); CL.finirGeste(); CL.dormir(); CL.remonter(genre);
      log.push(['le lendemain matin, de nouveau au volant, la tournée reprend : l\'Auberge du Moulin', CL.jeu.heureTxt.startsWith('07') && CL.jeu.auVolant && m.arretCourant === 'auberge']);
    }
    // le prospect, aux Grands Champs : on descend, on lui sert un verre, il goûte, la visite est notée dans le bureau
    { const a = CL.jeu.lieux.arrets.auberge; CL.teleporter(a.x, a.z - 4, 0); CL.step(30); }
    log.push(['chez le prospect, Auberge du Moulin', m.prospect.statut === 'visite' && m.cible === null]);
    CL.agir(); CL.finirGeste(); CL.step(5);
    { const f = CL.jeu.lieux.figurants.auberge; CL.jeu.joueur.placer(f.x - 1.6, f.z, Math.PI / 2); } CL.step(5); CL.agir();
    for (let n = 0; n < 2400 && m.prospect.statut !== 'a_rappeler'; n++) CL.step(1);
    T.ouvrir('bureau');
    log.push(['dégustation, visite notée dans le bureau, à rappeler', m.prospect.statut === 'a_rappeler' && m.etape === 'retour' && document.querySelector('#app').textContent.includes('À rappeler')]);
    T.fermer();
    { const p = CL.tr.pos; CL.jeu.joueur.placer(p.x + 2.4, p.z, 0); } CL.step(3); CL.agir(); CL.finirGeste(); CL.step(3);
    // retour : garé devant le bureau du chai, on descend, on entre (porte, fondu), on dépose le chèque, on s'assoit au portable
    const BU = CL.jeu.lieux.bureau;
    CL.teleporter(-81.4, -59.4, Math.PI); CL.step(5); CL.agir(); CL.finirGeste(); CL.step(5);
    CL.jeu.joueur.placer(BU.dehors.x - 0.6, BU.dehors.z, Math.PI / 2); CL.step(5); CL.agir(); CL.finirGeste(); CL.step(5);
    log.push(['entré dans le bureau du chai (porte refermée)', CL.jeu.dedans && Math.abs(CL.monde.porteBureau.rotation.y) < 0.01 && !CL.jeu.pc.ouvert]);
    CL.jeu.joueur.placer(-72.6, -63.4, Math.PI / 2); CL.step(5); CL.agir(); CL.step(5);
    log.push(['chèque déposé sur le bureau, portable pas encore ouvert', m.retardataire.statut === 'depose' && !CL.jeu.pc.ouvert]);
    CL.agir(); CL.finirGeste(); CL.step(5);
    log.push(['assis au portable : le bureau de l\'ordinateur, l\'icône Vitisoft à ouvrir, l\'objectif au-dessus', CL.jeu.pc.ouvert && CL.jeu.pc.fenetre === null && !!q('.pc-ico.conseil[data-a="lancer:vitisoft"]') && q('#pc-obj').textContent.startsWith('Vitisoft') && CL.joueur.assis]);
    clic('[data-a="lancer:bureau"]');
    log.push(['le bureau aussi, dans le navigateur', !!q('#pc .pt-bureau .onglets') && !!q('#pc [data-a="ouvrir:tournee"]')]);
    clic('[data-a="lancer:vitisoft"]');
    log.push(['Vitisoft : le tableau de bord, une facture à l\'échéance dépassée', !!q('#pc .vs .vs-tu.rouge') && q('#pc .vs-tu.rouge b').textContent === '1']);
    clic('[data-a="vue:factures"]'); clic('[data-a="ouvrirReg"]'); clic('[data-a="regler"]');
    log.push(['règlement saisi dans Vitisoft', m.retardataire.statut === 'saisi']);
    clic('[data-a="vue:commandes"]');
    for (const id of ['cave', 'bar', 'treille']) { clic(`[data-a="fac:${id}"]`); clic(`[data-a="env:${id}"]`); CL.step(80); }
    log.push(['3 factures transmises (' + CL.jeu.ventes + ' €)', m.toutTransmis && Math.abs(CL.jeu.ventes - 640.2) < 0.01]);
    clic('[data-a="fermerF:vitisoft"]');
    log.push(['Vitisoft fermé avant la DRM : la mission continue', m.etape === 'pc' && CL.jeu.pc.ouvert && CL.jeu.pc.fenetre !== 'vitisoft']);
    clic('[data-a="lancer:vitisoft"]'); clic('[data-a="vue:drm"]'); clic('[data-a="drm"]'); CL.step(100);
    log.push(['DRM du mois dernier calculée, le pense-bête coché', m.drm === 'faite' && q('.pc-note').querySelectorAll('span.ok').length === 3]);
    clic('[data-a="fermerF:vitisoft"]'); CL.step(560);
    log.push(['carte de fin ; la mission 1 est enregistrée comme gagnée', !q('#fin').hidden && CL.SAUVE.gagnees.tournee === true]);
    // le soir : les ouvriers du parvis sont partis pendant la tournée, les moineaux dorment
    { const P = CL.parvis, h = CL.jeu.minutes % 1440; log.push(['le soir (' + Math.floor(h / 60) + ' h), le parvis est calme : ouvriers partis, moineaux couchés', h < 1110 || (P.ouvriers.every(o => !o.present && !o.p.m.groupe.visible) && P.oiseaux.count === 0)]); }
    log.push(['les clients ont rangé leurs cartons et sont rentrés dans leur boutique', CL.clients.liste.length === 5 && CL.clients.liste.every(f => f.etat === 'dedans' && !f.p.m.groupe.visible) && m.deposes.every(p => !p.visible)]);
    log.push(['pendant les gestes, le personnage ne traverse jamais un véhicule (' + CL.traversees + ' images' + (CL.traversees ? ' : ' + JSON.stringify(CL.traverseesVues) : '') + ')', CL.traversees === 0]);
    return log;
  }, process.env.VEHICULE || 'tracteur').catch(e => [['scénario interrompu : ' + e.message, false]]);
  for (const [msg, c] of r) ok(c, msg);
  await capture('fin');
}

if (scenario === 'souple') {
  // la journée à la carte : on va chercher le chèque seul ; on charge les deux commandes déjà signées et on part en tournée
  // avec elles ; on prend ensuite la troisième, on la charge (deuxième chargement, même véhicule) et on va la livrer seule ;
  // enfin le prospect, seul : tout est fait dehors, retour au bureau du chai
  const r = await ev(async VEH => {
    const q = s => document.querySelector(s), m = CL.mission, T = CL.jeu.tel, J = CL.jeu, L = J.lieux, log = [];
    const clic = s => { const e = q(s); if (!e) throw new Error('absent : ' + s + ' (appli ' + T.app + ', étape ' + m.etape + ')'); if (e.disabled) throw new Error('désactivé : ' + s); e.click(); };
    const saisir = n => { for (let i = 0; i < n; i++) clic('[data-a="qte:1"]'); clic('[data-a="signer"]'); };
    const geste = () => { for (let n = 0; n < 4000 && J.gestes.actif; n++) CL.step(1); CL.step(5); };
    const livrer = id => { const a = L.arrets[id]; CL.teleporter(a.x + 3, a.z, -Math.PI / 2); CL.step(30); CL.finirGeste(4000); CL.step(10); T.encre = 200; q('#bt-livrer').disabled = false; clic('#bt-livrer'); CL.step(10); CL.finirGeste(2000); CL.step(5); };
    const auChai = () => { CL.teleporter(-83.4, -47.4, 2.83); CL.step(30); geste(); };
    // si la journée a débordé sur la nuit (19 h 30 : les clients ferment ; outils.js, HORAIRES) avant un arrêt qu'on va
    // faire seul : l'écran Tournée le dit (pas de « Y aller »), on rentre dormir, et l'arrêt se fait le lendemain matin
    const nuitTombee = (id, ferme) => {
      if (!m.fermes) return;
      T.ouvrir('tournee');
      log.push([`${J.heureTxt} : ${ferme}, l'écran Tournée le dit (pas de « Y aller ») ; on rentre dormir`, !q(`[data-a="aller:${id}"]`) && q('#app').textContent.includes('Fermé') && q('#app .consigne').textContent.includes('demain matin')]);
      T.fermer(); CL.agir(); CL.finirGeste(); CL.dormir(); CL.remonter(VEH);
      log.push(['le lendemain, 7 h : de nouveau au volant, l\'arrêt à faire', J.heureTxt.startsWith('07') && J.minutes > 1440 && J.auVolant && m.arretsPrets.includes(id)]);
    };
    CL.jouer(); CL.step(260);
    q('#poche').click(); clic('[data-a="ouvrir:bureau"]'); clic('[data-a="cheque"]');
    clic('[data-a="ouvrir:tournee"]');
    log.push(['seul le chèque est prêt : tournée d\'un arrêt possible', m.arretsPrets.join() === 'epicerie' && !!q('[data-a="aller:epicerie"]')]);
    clic('[data-a="aller:epicerie"]');
    log.push(['en route pour l\'épicerie seule', m.etape === 'livraisons' && m.tour.join() === 'epicerie' && !T.ouvert]);
    { const p = CL.vehicule(VEH).p.pos; CL.teleporter(p.x + 2.4, p.z, 0); } CL.step(3); CL.agir(); CL.finirGeste();
    { const a = L.arrets.epicerie; CL.teleporter(a.x - 3, a.z, Math.PI / 2); CL.step(30); geste(); }
    log.push(['chèque récupéré, arrêt fini : retour à la journée', m.retardataire.statut === 'recupere' && m.etape === 'journee' && J.auVolant]);
    // deux commandes signées, la troisième pas encore prise
    T.ouvrir('bureau'); clic('[data-a="rappel:cave"]'); CL.step(900); saisir(6);
    clic('[data-a="ouvrir:bureau"]'); clic('[data-a="rappel:treille"]'); CL.step(700); saisir(3); T.fermer();
    CL.step(1500);
    log.push(['deux commandes signées, leurs piles sur la palette', m.client('cave').statut === 'signee' && m.client('treille').statut === 'signee' && m.palette.filter(p => p.groupe.visible).length === 3 && m.cible === L.chai]);
    auChai();
    log.push(['chargées toutes les deux (9 cartons), la troisième pas encore commandée', m.client('cave').statut === 'chargee' && m.client('treille').statut === 'chargee' && m.client('bar').statut === 'a_traiter' && CL.tr.charge === 9]);
    T.ouvrir('tournee');
    log.push(['tournée avec ce qui est signé : 2 arrêts prêts', m.arretsPrets.join() === 'cave,treille' && q('[data-a="tournee"]').textContent.includes('2 arrêts')]);
    clic('[data-a="tournee"]');
    livrer('cave');
    log.push(['livré chez cave, tournée continue vers La Treille', m.client('cave').statut === 'livree' && m.arretCourant === 'treille']);
    livrer('treille');
    log.push(['livré chez La Treille, tournée finie, retour à la journée', m.client('treille').statut === 'livree' && m.etape === 'journee' && J.auVolant]);
    // la troisième commande : message, réponse, saisie, signature ; deuxième chargement, dans les colonnes libres
    T.ouvrir('bureau'); clic('[data-a="rappel:bar"]'); clic('[data-a="msg"]'); CL.step(400); T.action('cmd:bar'); saisir(2); clic('[data-a="ouvrir:bureau"]'); clic('[data-a="prospect"]'); T.fermer();
    CL.step(1500);
    auChai();
    log.push(['deuxième chargement : le bar (2 cartons)', m.client('bar').statut === 'chargee' && CL.tr.charge === 2]);
    nuitTombee('bar', 'le Bar Le Cep est fermé');
    T.ouvrir('tournee'); clic('[data-a="aller:bar"]');
    log.push(['un seul arrêt : le bar', m.tour.join() === 'bar']);
    livrer('bar');
    log.push(['livré chez le bar', m.client('bar').statut === 'livree' && m.etape === 'journee']);
    // le prospect, seul (la nuit tombée : on dort d'abord)
    nuitTombee('auberge', 'l\'Auberge du Moulin est fermée');
    T.ouvrir('tournee'); clic('[data-a="aller:auberge"]');
    { const a = L.arrets.auberge; CL.teleporter(a.x, a.z - 4, 0); CL.step(30); }
    CL.agir(); CL.finirGeste(); CL.step(5);
    { const f = L.figurants.auberge; J.joueur.placer(f.x - 1.6, f.z, Math.PI / 2); } CL.step(5); CL.agir();
    for (let n = 0; n < 2400 && m.prospect.statut !== 'a_rappeler'; n++) CL.step(1);
    log.push(['prospect rencontré : tout est fait dehors, retour au bureau du chai', m.prospect.statut === 'a_rappeler' && m.etape === 'retour' && m.cible === L.pc]);
    log.push(['11 cartons posés devant les clients, véhicule vide', m.deposes.reduce((s, p) => s + p.userData.n, 0) === 11 && CL.vehicule(VEH).m.cartons.every(c => !c.visible)]);
    log.push(['pendant les gestes, le personnage ne traverse jamais un véhicule (' + CL.traversees + ' images' + (CL.traversees ? ' : ' + JSON.stringify(CL.traverseesVues) : '') + ')', CL.traversees === 0]);
    return log;
  }, process.env.VEHICULE || 'tracteur').catch(e => [['scénario interrompu : ' + e.message, false]]);
  for (const [msg, c] of r) ok(c, msg);
}

if (scenario === 'aides') {
  // ce qui garantit qu'on finit : l'objectif juste à chaque instant, la relance du bureau, ce qui manque quand on s'arrête
  // chez un client pas prêt, le prospect qu'on quitte sans lui servir un verre (visite à refaire), le chèque déposé en
  // cours de journée, le bon de livraison qu'on retrouve en rouvrant le téléphone et dont la signature ne s'efface pas
  const r = await ev(async () => {
    const q = s => document.querySelector(s), m = CL.mission, T = CL.jeu.tel, J = CL.jeu, L = J.lieux, log = [];
    const clic = s => { const e = q(s); if (!e) throw new Error('absent : ' + s + ' (appli ' + T.app + ', étape ' + m.etape + ')'); if (e.disabled) throw new Error('désactivé : ' + s); e.click(); };
    const saisir = n => { for (let i = 0; i < n; i++) clic('[data-a="qte:1"]'); clic('[data-a="signer"]'); };
    const geste = () => { for (let n = 0; n < 4000 && J.gestes.actif; n++) CL.step(1); CL.step(5); };
    const objectif = () => q('#objectif').textContent;
    const dit = () => [J.hud.ligne, ...J.hud.file].filter(Boolean).map(l => l.txt).join(' ');
    const silence = () => { J.hud.vider(); CL.step(9 * 60); }; // les répliques en cours se taisent, l'aide peut revenir
    const auChai = () => { CL.teleporter(-83.4, -47.4, 2.83); CL.step(30); geste(); };
    const arret = id => { const a = L.arrets[id]; CL.teleporter(a.x + 3, a.z, -Math.PI / 2); CL.step(30); };
    const appeler = id => { clic(`[data-a="rappel:${id}"]`); for (let n = 0; n < 3000 && T.app === 'appel'; n++) CL.step(1); CL.step(2); };
    try {
    CL.jouer(); CL.step(260);
    log.push(['au départ : « Regardez votre téléphone », pastille sur le téléphone', objectif() === 'Regardez votre téléphone' && T.notif === 'bureau']);
    q('#poche').click(); T.fermer(); CL.step(60);
    log.push(['téléphone refermé sans rien faire : pas de relance tout de suite', !T.notif]);
    CL.step(8 * 60);
    log.push(['relance du bureau : 5 tâches du jour à traiter', T.notif === 'bureau' && m.message === '5 tâches du jour à traiter.']);
    // en tracteur au chai, rien de commandé
    { const p = CL.vehicule('tracteur').p.pos; CL.teleporter(p.x + 2.4, p.z, 0); } CL.step(3); CL.agir(); CL.finirGeste();
    silence(); auChai();
    log.push(['au chai sans commande : « Rien à charger »', dit().includes('Rien à charger') && m.etape === 'journee']);
    silence(); arret('cave');
    log.push(['arrêté devant la Cave du Pressoir sans commande : ce qui manque', dit().includes('pas encore commandé')]);
    silence(); { const a = L.arrets.epicerie; CL.teleporter(a.x - 3, a.z, Math.PI / 2); CL.step(30); }
    log.push(['devant l\'épicerie sans avoir ajouté le passage : ce qui manque', dit().includes('ajoutez d\'abord le passage') && m.retardataire.statut === 'a_planifier']);
    T.ouvrir('bureau'); clic('[data-a="cheque"]'); T.fermer(); CL.step(30);
    log.push(['passage ajouté sur place : on descend chercher le chèque', J.gestes.actif && m.attenteCheque]);
    geste();
    log.push(['chèque récupéré, remonté au volant', m.retardataire.statut === 'recupere' && J.auVolant]);
    // le prospect : on descend le voir ; on s'en va sans lui servir un verre, puis on revient à pied
    T.ouvrir('bureau'); clic('[data-a="prospect"]'); T.fermer();
    { const a = L.arrets.auberge; CL.teleporter(a.x, a.z - 4, 0); CL.step(30); }
    log.push(['chez le prospect, on descend le voir', m.prospect.statut === 'visite' && J.gestes.actif && m.cible === null]);
    geste();
    const f = L.figurants.auberge, jp = J.joueur.pos;
    log.push(['à pied devant lui, à portée de verre ; objectif : servez-lui un verre', !J.auVolant && Math.hypot(jp.x - f.x, jp.z - f.z) < 2.2 && objectif().includes('servez un verre')]);
    J.joueur.placer(f.x - 2, f.z - 30, 0); CL.step(5);
    log.push(['parti sans lui servir un verre : la visite est à refaire', m.prospect.statut === 'attendu' && m.arretsPrets.includes('auberge')]);
    J.joueur.placer(f.x - 3.6, f.z, Math.PI / 2); CL.step(5); geste();
    log.push(['revenu à pied : il nous accueille de nouveau', m.prospect.statut === 'visite' && !J.gestes.actif]);
    CL.agir();
    for (let n = 0; n < 2400 && m.prospect.statut !== 'a_rappeler'; n++) CL.step(1);
    log.push(['il goûte, la visite est notée ; pas de retour au volant (venu à pied)', m.prospect.statut === 'a_rappeler' && !J.auVolant && !J.gestes.actif]);
    // le chèque, déposé au bureau du chai en pleine journée ; le règlement saisi tout de suite dans Vitisoft
    const BU = L.bureau;
    J.joueur.placer(BU.dehors.x - 0.6, BU.dehors.z, Math.PI / 2); CL.step(5); CL.agir(); CL.finirGeste(); CL.step(5);
    J.joueur.placer(-72.6, -63.4, Math.PI / 2); CL.step(5); CL.agir(); CL.step(5);
    log.push(['chèque déposé en cours de journée', m.retardataire.statut === 'depose' && m.etape === 'journee']);
    CL.agir(); CL.finirGeste(); CL.step(5);
    log.push(['assis au portable : l\'icône Vitisoft à ouvrir (le règlement est à saisir)', J.pc.ouvert && !!q('.pc-ico.conseil[data-a="lancer:vitisoft"]')]);
    clic('[data-a="lancer:vitisoft"]'); clic('[data-a="vue:factures"]'); clic('[data-a="ouvrirReg"]'); clic('[data-a="regler"]');
    clic('[data-a="quitter"]'); CL.finirGeste(); CL.step(5);
    log.push(['règlement saisi ; levé du portable, la journée continue', m.retardataire.statut === 'saisi' && !J.pc.ouvert && m.etape === 'journee' && objectif().startsWith('Le bureau')]);
    J.joueur.placer(BU.dedans.x + 0.3, BU.dedans.z, -Math.PI / 2); CL.step(5); CL.agir(); CL.finirGeste(); CL.step(5);
    // la Cave du Pressoir : pendant la saisie, l'objectif donne la quantité ; commande signée puis chargée
    T.ouvrir('bureau'); appeler('cave');
    log.push([`pendant la saisie : « ${objectif()} »`, objectif() === 'Commande de la Cave du Pressoir : saisissez 6 cartons']);
    saisir(6); T.fermer(); CL.step(12 * 60);
    { const p = CL.vehicule('tracteur').p.pos; J.joueur.placer(p.x + 2.4, p.z, 0); } CL.step(3); CL.agir(); CL.finirGeste();
    auChai();
    log.push(['la cave chargée seule', m.client('cave').statut === 'chargee']);
    // La Treille : commande envoyée juste avant la livraison de la cave ; elle signe pendant qu'on fait signer le bon
    T.ouvrir('bureau'); appeler('treille'); saisir(3); T.fermer();
    arret('cave'); CL.finirGeste(4000); CL.step(10);
    log.push(['cartons posés, bon de livraison ouvert', T.ouvert && T.app === 'bl' && m.blPret]);
    T.fermer(); CL.step(5);
    log.push(['bon refermé sans signer : l\'objectif le rappelle', objectif() === 'Faites signer le bon de livraison à la Cave du Pressoir']);
    T.ouvrir('accueil'); T.fermer(); q('#poche').click();
    log.push(['le téléphone rouvert va droit au bon de livraison', T.ouvert && T.app === 'bl']);
    T.encre = 50;
    for (let n = 0; n < 900 && m.client('treille').statut === 'envoyee'; n++) CL.step(1);
    log.push(['La Treille signe pendant la signature du bon : rien ne s\'efface', m.client('treille').statut === 'signee' && T.app === 'bl' && T.encre === 50]);
    T.encre = 200; q('#bt-livrer').disabled = false; clic('#bt-livrer'); CL.step(10); CL.finirGeste(2000); CL.step(5);
    log.push(['livré chez la cave, de nouveau au volant', m.client('cave').statut === 'livree' && J.auVolant]);
    // le bar, puis le reste : tout fait dehors, le chèque déjà déposé : retour au bureau pour Vitisoft
    T.ouvrir('bureau'); clic('[data-a="rappel:bar"]'); clic('[data-a="msg"]'); T.fermer(); CL.step(400); T.ouvrir('bureau'); T.action('cmd:bar'); saisir(2); T.fermer();
    CL.step(15 * 60); auChai();
    log.push(['La Treille et le bar chargés', m.client('treille').statut === 'chargee' && m.client('bar').statut === 'chargee']);
    // la journée a débordé sur la nuit (19 h 30 : les clients ferment ; outils.js, HORAIRES) : arrêté devant le bar, on dit
    // qu'il est fermé et rien ne se livre ; l'objectif propose d'abord ce qui se fait seul (Vitisoft) ; on rentre dormir ; le
    // lendemain, le bureau dit ce qui reste, et l'on livre
    if (m.fermes) {
      silence(); arret('bar'); CL.step(30);
      log.push([`${J.heureTxt}, le bar est fermé : on le dit, rien ne se livre ; l'objectif propose Vitisoft, au bureau du chai`, dit().includes('Le Bar Le Cep est fermé à cette heure-ci') && !J.gestes.actif && m.client('bar').statut === 'chargee'
        && objectif().startsWith('Il fait nuit, les clients sont fermés : au bureau du chai, Vitisoft') && m.cible === L.pc]);
      CL.agir(); CL.finirGeste(); CL.dormir();
      log.push(['rentré dormir : 7 h, le bureau dit ce qui reste (' + m.resume + ')', J.heureTxt === '07:00' && m.resume === 'Ce matin : 2 livraisons.' && T.notif === 'bureau']);
      CL.remonter('tracteur');
    }
    for (const id of ['bar', 'treille']) { arret(id); CL.finirGeste(4000); CL.step(10); T.encre = 200; q('#bt-livrer').disabled = false; clic('#bt-livrer'); CL.step(10); CL.finirGeste(2000); CL.step(5); }
    log.push(['tout est fait dehors, le chèque déjà déposé : « Vitisoft, sur le portable »', m.etape === 'retour' && objectif() === 'Rentrez au bureau du chai : Vitisoft, sur le portable' && m.cible === L.pc]);
    CL.teleporter(-81.4, -59.4, Math.PI); CL.step(5); CL.agir(); CL.finirGeste(); CL.step(5);
    J.joueur.placer(BU.dehors.x - 0.6, BU.dehors.z, Math.PI / 2); CL.step(5); CL.agir(); CL.finirGeste(); CL.step(5);
    log.push(['dans le bureau : « Asseyez-vous au portable »', J.dedans && objectif().startsWith('Asseyez-vous')]);
    J.joueur.placer(-72.6, -63.4, Math.PI / 2); CL.step(5); CL.agir(); CL.finirGeste(); CL.step(5);
    clic('[data-a="lancer:vitisoft"]'); clic('[data-a="vue:commandes"]');
    for (const id of ['cave', 'bar', 'treille']) { clic(`[data-a="fac:${id}"]`); clic(`[data-a="env:${id}"]`); CL.step(80); }
    clic('[data-a="vue:drm"]'); clic('[data-a="drm"]'); CL.step(100);
    log.push(['tout est fait : « fermez Vitisoft »', m.toutFait && objectif() === 'Tout est fait : fermez Vitisoft']);
    clic('[data-a="fermerF:vitisoft"]'); CL.step(560);
    log.push(['carte de fin', !q('#fin').hidden]);
    log.push(['pendant les gestes, le personnage ne traverse jamais un véhicule (' + CL.traversees + ' images' + (CL.traversees ? ' : ' + JSON.stringify(CL.traverseesVues) : '') + ')', CL.traversees === 0]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message, false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await capture('fin');
}

if (scenario === 'voitures') {
  // les voitures des autres : un conducteur dans chacune ; sans le mode WTF, une voiture garée reste fermée ; plantée
  // devant elle, une voiture s'arrête et son conducteur nous la prête (il devient un passant), une autre la remplace au
  // loin ; une voiture ne charge pas de cartons au chai ; mode WTF : une voiture garée se vole, le passant qui voit venir la
  // voiture saute de côté, celui qui a le nez dans son téléphone s'aplatit puis se relève ; le conducteur d'une voiture
  // volée en tombe
  const r = await ev(async () => {
    const q = s => document.querySelector(s), m = CL.mission, T = CL.jeu.tel, J = CL.jeu, log = [];
    const clic = s => { const e = q(s); if (!e) throw new Error('absent : ' + s); e.click(); };
    const saisir = n => { for (let i = 0; i < n; i++) clic('[data-a="qte:1"]'); clic('[data-a="signer"]'); };
    const dit = () => [J.hud.ligne, ...J.hud.file].filter(Boolean).map(l => l.txt).join(' ');
    // de combien la tête (chapeau compris) d'un conducteur dépasse-t-elle sous le toit de sa voiture (négatif : elle passe)
    const depasse = (p, poste) => {
      const mesh = p.m.maillage, pos = mesh.geometry.attributes.position, par = p.m.groupe.parent, V = p.pos.clone();
      CL.scene.updateMatrixWorld(true);
      const inv = par.matrixWorld.clone().invert();
      let ex = -9;
      for (let i = 0; i < pos.count; i++) { V.fromBufferAttribute(pos, i); mesh.applyBoneTransform(i, V); V.applyMatrix4(mesh.matrixWorld).applyMatrix4(inv); if (V.y > 1.1) ex = Math.max(ex, V.y - poste.plafond(V.z)); }
      return ex;
    };
    try {
      CL.jouer(); CL.step(60);
      log.push(['un conducteur dans chaque voiture de la départementale', CL.voitures().length === 4 && CL.voitures().every(v => v.conducteur)]);
      // aucune voiture garée ne mord sur un bâtiment (Teddy, 26/11/2026 : celle du hameau était encastrée dans une maison) :
      // quinze points de son emprise, testés comme la caméra teste les murs
      { const dans = CL.GAREES.filter(g => { const co = Math.cos(g.h), si = Math.sin(g.h); return [-0.85, 0, 0.85].some(lx => [-1.9, -1, 0, 1, 1.9].some(lz => CL.col.dedans(g.x + lx * co + lz * si, g.z + lz * co - lx * si))); });
        log.push([`aucune des ${CL.GAREES.length} voitures garées n'est dans un bâtiment` + (dans.length ? ` (${dans.map(g => g.x.toFixed(1) + ', ' + g.z.toFixed(1)).join(' ; ')})` : ''), CL.GAREES.length >= 16 && !dans.length]); }
      { const ex = CL.voitures().map(v => { const c = v.conducteur; c.m.groupe.visible = true; c.pos.set(v.x, 0, v.z); c.sync(1 / 60, 1); return depasse(c, v.mesh.userData.poste); });
        log.push(['la tête des conducteurs passe sous le toit (' + ex.map(e => (e * 100).toFixed(0)).join(', ') + ' cm)', ex.every(e => e < 0)]); }
      // (Teddy, 01/12/2026 : toutes les voitures se conduisent ; sans le mode WTF, une voiture garée se prend : banc garees)
      { const g = CL.GAREES[0]; J.joueur.placer(g.x + 2.2, g.z, -Math.PI / 2); CL.step(5); }
      log.push(['sans le mode WTF, une voiture garée se prend : « Prendre la voiture »', CL.voitureProche === CL.GAREES[0] && CL.libellePrendre(CL.voitureProche) === 'Prendre la voiture' && !J.auVolant]);
      const v = CL.voitures().find(x => x.sens > 0);
      CL.teleporter(v.x + 30, v.zVoie, -Math.PI / 2);
      for (let i = 0; i < 900 && Math.abs(v.v) > 0.3; i++) CL.step(1);
      CL.step(30);
      log.push(['plantée devant elle, la voiture s\'arrête', Math.abs(v.v) < 0.3]);
      J.joueur.placer(v.x + 0.5, v.z - 2.3, Math.PI); CL.step(5);
      log.push(['à côté : « Emprunter la voiture »', CL.voitureProche === v && [...document.querySelectorAll('.etiquette.action')].some(e => e.textContent.startsWith('Emprunter la voiture'))]);
      const n0 = CL.gens.length;
      CL.agir(); CL.finirGeste(); CL.step(5);
      log.push(['empruntée : au volant, le conducteur est descendu, un passant de plus ; la portière refermée', J.auVolant && J.veh.genre === 'voiture' && CL.voitures().length === 3 && CL.gens.length === n0 + 1 && Math.abs(J.veh.m.porte.rotation.y) < 0.01]);
      { const ex = depasse(J.joueur, J.veh.poste); log.push(['au volant, la tête du personnage passe sous le toit (' + (ex * 100).toFixed(0) + ' cm)', ex < 0]); }
      CL.ctrl.ky = -1; CL.step(150); CL.ctrl.ky = 0;
      log.push(['elle roule (' + CL.tr.v.toFixed(1) + ' m/s)', CL.tr.v > 8]);
      CL.step(60 * 21);
      log.push(['une autre voiture la remplace sur la départementale', CL.voitures().length === 4 && CL.voitures().every(x => x.conducteur)]);
      // au chai en voiture, avec une commande signée sur la palette : rien ne se charge
      T.ouvrir('bureau'); clic('[data-a="rappel:cave"]'); for (let n = 0; n < 3000 && T.app === 'appel'; n++) CL.step(1); CL.step(2); saisir(6); T.fermer();
      CL.step(15 * 60); J.hud.vider(); CL.step(9 * 60);
      CL.teleporter(-83.4, -47.4, 2.83); CL.step(30);
      log.push(['au chai en voiture : rien ne se charge, l\'aide le dit', m.etape === 'journee' && m.client('cave').statut === 'signee' && dit().includes('Une voiture ne porte pas')]);
      CL.agir(); CL.finirGeste(); CL.step(5);
      // mode WTF : voler une voiture garée, aplatir un passant
      J.basculerWtf();
      const g = CL.GAREES[0], ng = CL.GAREES.length;
      J.joueur.placer(g.x + 2.2, g.z, -Math.PI / 2); CL.step(5);
      log.push(['mode WTF : la voiture garée se vole', CL.voitureProche === g]);
      CL.agir(); CL.finirGeste(); CL.step(5);
      log.push(['volée : au volant', J.auVolant && J.veh.genre === 'voiture' && CL.GAREES.length === ng - 1]);
      // un passant qui voit venir la voiture saute de côté ; celui qui a le nez dans son téléphone se fait aplatir
      // (la course traverse la cour vers l'est, entre l'arbre et le muret)
      const E = CL.gens[1];
      CL.teleporter(-104, -40, Math.PI / 2); CL.step(3); E.attente = 99; E.p.placer(-95, -40, 0); // (au sud de l'arbre de la cour)
      // qu'il ne sorte pas son téléphone en attendant (un tirage au hasard) : il doit voir venir la voiture
      { const A = E.p.anim; A.repos = 0; A.envie = 0; A.tEnvie = 99; A.wTel = 0; E.p.telephone = false; }
      let saute = false; CL.ctrl.ky = -1; for (let n = 0; n < 150; n++) { CL.step(1); if (E.p.sautT > 0) saute = true; } CL.ctrl.ky = 0; CL.step(60);
      log.push(['mode WTF : le passant qui la voit venir saute de côté', saute]);
      const G = CL.gens[0];
      CL.teleporter(-104, -40, Math.PI / 2); CL.step(3); G.attente = 99; G.p.telephone = true; G.p.placer(-95, -40, 0); CL.step(40); // dans la cour : pas de circulation
      CL.ctrl.ky = -1; for (let n = 0; n < 300 && G.ecrase <= 0; n++) CL.step(1); CL.ctrl.ky = 0; CL.step(10);
      log.push(['le nez dans son téléphone, il est aplati comme une crêpe', G.ecrase > 0 && G.p.m.groupe.scale.y < 0.3]);
      CL.step(200);
      log.push(['il s\'est relevé', G.ecrase <= 0 && Math.abs(G.p.m.groupe.scale.y - G.p.m.echelle) < 0.01]);
      // voler une voiture qui roule : son conducteur tombe de la voiture, se relève et s'enfuit
      CL.agir(); CL.finirGeste(); CL.step(5); G.p.telephone = false;
      CL.step(60 * 21);
      const w = CL.voitures().find(x => x.sens > 0);
      CL.teleporter(w.x + 30, w.zVoie, -Math.PI / 2);
      for (let i = 0; i < 900 && Math.abs(w.v) > 0.3; i++) CL.step(1);
      CL.step(30); J.joueur.placer(w.x + 0.5, w.z - 2.3, Math.PI); CL.step(5);
      const d = w.conducteur, nv = CL.gens.length;
      CL.agir(); let couche = 0, ecart = null;
      for (let n = 0; n < 900 && J.gestes.actif; n++) {
        CL.step(1); couche = Math.min(couche, d.m.groupe.rotation.x);
        // quand il commence à tomber, où en est le personnage ? (devant la portière, qu'il a ouverte)
        if (ecart === null && d.m.groupe.rotation.x < -0.2) { const v = J.veh, c = v.m.appuis.depart.corps, h = v.p.h, x = v.p.pos.x + c[0] * Math.cos(h) + c[2] * Math.sin(h), z = v.p.pos.z - c[0] * Math.sin(h) + c[2] * Math.cos(h); ecart = Math.hypot(J.joueur.pos.x - x, J.joueur.pos.z - z); }
      }
      CL.step(120);
      log.push(['volée : il ne tombe qu\'une fois le personnage à sa portière (' + (ecart ?? -1).toFixed(2) + ' m)', ecart !== null && ecart < 0.3]);
      log.push(['volée : son conducteur est tombé (' + couche.toFixed(2) + '), s\'est relevé, s\'enfuit', J.auVolant && couche < -1.2 && CL.gens.some(g => g.p.m === d.m) && Math.abs(d.m.groupe.rotation.x) < 0.01]);
      log.push(['pendant les gestes, le personnage ne traverse jamais un véhicule (' + CL.traversees + ' images' + (CL.traversees ? ' : ' + JSON.stringify(CL.traverseesVues) : '') + ')', CL.traversees === 0]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message, false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await capture('fin');
}

if (scenario === 'garees') {
  // Toutes les voitures se conduisent, partout (Teddy, 01/12/2026 : « tu vas rendre TOUTES les voitures possible à conduire.
  // partout. »). Pour chaque sorte de voiture garée (le parking du domaine, le village du château, la voiture du personnel de
  // l'imprimerie, le Relais de la Croisée, une voiture figée du quartier des Varennes, une voiture de visiteur des portes
  // ouvertes, les camions) : à pied tout près, l'étiquette sans le mode WTF (« Prendre ») puis avec (« Voler ») ; on la
  // prend : l'originale a disparu (ni double, ni boîte de collision, ni tache), sa jumelle à sa place, de sa couleur et de
  // son modèle ; on roule quelques mètres, on descend, on remonte, on redescend. Puis : une voiture prise et laissée loin
  // redevient une voiture garée (et se reprend) ; ce que ça coûte ; personne ne traverse un véhicule ; des captures.
  const prep = await ev(() => {
    const J = CL.jeu;
    // les outils du banc (window.GA) : se poser à côté d'un véhicule garé g, là où on peut le prendre ; le prendre ; rouler ;
    // descendre ; remonter
    window.GA = {
      log: [],
      dem: g => g.demi || [0.9, 2.2],
      // un point à pied, à 0,9 m de sa carrosserie (derrière, devant, à gauche, à droite), d'où il est proposé
      seposer(g) {
        const [W, Lg] = this.dem(g), co = Math.cos(g.h), si = Math.sin(g.h);
        const pts = [[0, -Lg - 0.9], [0, Lg + 0.9], [W + 0.9, 0], [-W - 0.9, 0], [W + 0.9, -Lg * 0.6], [-W - 0.9, Lg * 0.6]];
        if (g.genre === 'camion') pts.unshift([W + 0.9, Lg * 0.4], [-W - 0.9, 0]); // (un camion : le flanc du conducteur, à sa portière)
        for (const [lx, lz] of pts) {
          const x = g.x + lx * co + lz * si, z = g.z + lz * co - lx * si;
          CL.teleporter(x, z, Math.atan2(g.x - x, g.z - z)); CL.step(4); // (la caméra derrière soi : l'étiquette à l'écran)
          if (Math.hypot(J.joueur.pos.x - x, J.joueur.pos.z - z) > 0.2) continue; // (repoussé : ce point est dans une boîte du décor)
          if (CL.voitureProche === g && !CL.restos.presentable) return true; // (un prospect tout près passe d'abord : un autre côté)
        }
        return false;
      },
      etiquette(txt) { CL.step(2); return [...document.querySelectorAll('.etiquette.action')].some(e => !e.hidden && e.textContent.startsWith(txt)); },
      // l'étiquette sans le mode WTF, puis avec ; prendre (en mode WTF si wtf) ; au volant de sa jumelle, à sa place
      prendre(nom, g, genre = 'voiture', wtf = false) {
        const Lb = genre === 'camion' ? ['Prendre le camion', 'Voler le camion'] : ['Prendre la voiture', 'Voler la voiture'];
        const pres = this.seposer(g);
        if (J.wtf) J.basculerWtf();
        const e0 = pres && CL.libellePrendre(g) === Lb[0] && this.etiquette(Lb[0]);
        J.basculerWtf(); const e1 = CL.voitureProche === g && CL.libellePrendre(g) === Lb[1] && this.etiquette(Lb[1]);
        if (!wtf) J.basculerWtf();
        J.hud.vider && J.hud.vider();
        this.log.push([`${nom} : à pied tout près, « ${Lb[0]} », en mode WTF « ${Lb[1]} »` + (e0 && e1 ? '' : ` (proche ${pres}, sans ${e0}, WTF ${e1})`), e0 && e1]);
        const { nom: mod, couleur } = g.m ? g.m.userData : g, x = g.x, z = g.z, avant = J.veh;
        CL.agir(); CL.finirGeste(); CL.step(5);
        const v = J.veh, tm = v.m.corps && v.m.corps.userData.nom ? v.m.corps.userData : null; // (un camion : sa couleur, v.prise)
        const ok = J.auVolant && v !== avant && v.genre === genre && J.vehicules.includes(v) && Math.hypot(v.p.pos.x - x, v.p.pos.z - z) < 0.05 && (tm ? tm.nom === mod && tm.couleur === couleur : v.prise.couleur === couleur);
        this.log.push([`${nom} : prise${wtf ? ' (volée)' : ''}, au volant de sa jumelle à sa place (${genre === 'camion' ? 'un camion' : tm ? tm.nom + ' ' + tm.couleur : '?'})`, ok]);
        return v;
      },
      // rouler quelques mètres (en marche arrière d'abord : garées le nez contre un mur), descendre, remonter, redescendre
      rouler(nom, v) {
        const p0 = { x: v.p.pos.x, z: v.p.pos.z }, n = v.genre === 'camion' ? 220 : 110; // (un camion part lentement)
        let d = 0;
        for (const ky of [1, -1]) {
          CL.ctrl.ky = ky; CL.step(n); CL.ctrl.ky = 0;
          for (let i = 0; i < 600 && Math.abs(v.p.v) > 0.2; i++) CL.step(1); // (on la laisse s'arrêter)
          d = Math.hypot(v.p.pos.x - p0.x, v.p.pos.z - p0.z);
          if (d > 2) break;
        }
        CL.agir(); CL.finirGeste(); CL.step(5);
        const pied = !CL.jeu.auVolant;
        const re = CL.remonter(); // (le dernier conduit)
        const re2 = CL.jeu.auVolant && CL.jeu.veh === v;
        CL.agir(); CL.finirGeste(); CL.step(5);
        this.log.push([`${nom} : elle roule (${d.toFixed(1)} m), on en descend, on y remonte, on en redescend`, d > 2 && pied && re && re2 && !CL.jeu.auVolant]);
        this.laissees.push(v);
      },
      laissees: [],
      // une étape du banc : ses erreurs dans le journal, sans arrêter les suivantes
      etape(nom, f) { try { f(); } catch (e) { this.log.push([nom + ' : interrompu, ' + e.message, false]); } },
    };
    CL.jouer(); CL.step(60);
    J.minutes = 1 * 1440 + 10 * 60 + 30; CL.step(2); // (mercredi, 10 h 30 : en plein jour)
    return CL.GAREES.length;
  });
  console.log('voitures garées à leur maillage :', prep);
  // (une étape : une erreur dans la page est un échec, le banc continue)
  const pas = async (f, ...a) => { try { return await ev(f, ...a); } catch (e) { ok(false, 'étape interrompue : ' + String(e.message).split('\n')[0]); return null; } };
  // (une capture : la caméra posée devant (x, z), à d mètres, h de haut)
  const voir = async (nom, x, y, z, dx, dz) => { await ev((x, y, z, dx, dz) => { CL.photo(x + dx, y + 3.2, z + dz, x, y + 0.8, z); CL.step(2); }, x, y, z, dx, dz); await capture(nom); await ev(() => { CL.photo(); }); };

  // 1. le parking du domaine (sous le cèdre) : sans le mode WTF ; capture avant, après
  {
    const g0 = await ev(() => { const g = CL.GAREES[0]; return { x: g.x, y: g.m.position.y, z: g.z }; });
    await voir('domaine-avant', g0.x, g0.y, g0.z, 6, 5);
    await pas(() => {
      const g = CL.GAREES[0], b = g.boite, v = GA.prendre('le parking du domaine', g);
      GA.log.push(['le parking du domaine : l\'originale retirée (ni maillage, ni boîte, ni dans la liste)', !g.m.parent && !CL.col.boites.includes(b) && !CL.GAREES.includes(g)]);
      GA.rouler('le parking du domaine', v);
    });
    await voir('domaine-apres', g0.x, g0.y, g0.z, 6, 5);
  }
  // 2. le village du château (sur son plateau), en mode WTF ; 3. la voiture du personnel de l'imprimerie ; 4. le Relais de la
  // Croisée
  await pas(() => {
    const cas = [
      ['le village du château', g => g.m.position.y > 20, true],
      ['la voiture du personnel de l\'imprimerie', g => g.x > 220 && Math.abs(g.z - 44) < 1, false],
      ['le Relais de la Croisée', g => Math.abs(g.x + 171.4) < 0.2 && Math.abs(g.z - 21.2) < 0.2, false],
    ];
    for (const [nom, f, wtf] of cas) {
      const g = CL.GAREES.find(f);
      if (!g) { GA.log.push([nom + ' : trouvée', false]); continue; }
      const b = g.boite, v = GA.prendre(nom, g, 'voiture', wtf);
      GA.log.push([nom + ' : l\'originale retirée', !g.m.parent && !CL.col.boites.includes(b) && !CL.GAREES.includes(g)]);
      GA.rouler(nom, v);
      if (wtf && CL.jeu.wtf) CL.jeu.basculerWtf();
    }
  });
  // 5. une voiture figée dans le décor du quartier des Varennes : ses triangles effacés, sa boîte, sa tache
  {
    const g0 = await ev(() => { const g = CL.monde.lieux.quartier.garees[0]; return { x: g.x, y: g.y, z: g.z }; });
    await voir('quartier-avant', g0.x, g0.y, g0.z, 5, 6);
    await pas(() => {
      const G = CL.monde.lieux.quartier.garees, g = G[0], P = g.P, ao = CL.monde.parvis4.ao.geometry.attributes.color;
      const plein = P.morceaux.length > 0 && P.morceaux.every(mo => { const a = mo.m.geometry.index.array; for (let i = mo.i0 + 1; i < mo.i0 + mo.n; i++) if (a[i] !== a[mo.i0]) return true; return false; });
      GA.log.push([`le quartier : ${G.length} voitures figées, chacune ses morceaux dans le décor (${P.morceaux.length} pour la première), sa boîte, sa tache`, G.length >= 8 && G.every(q => q.P.morceaux.length && q.P.boite && q.P.contact) && plein]);
      const v = GA.prendre('une voiture figée du quartier des Varennes', g);
      const vide = P.morceaux.every(mo => { const a = mo.m.geometry.index.array; for (let i = mo.i0; i < mo.i0 + mo.n; i++) if (a[i] !== a[mo.i0]) return false; return true; });
      let tache = true; { const [a0, a1] = P.contact; for (let i = a0; i < a1; i++) if (ao.array[i * ao.itemSize + 3] !== 0) tache = false; }
      const autres = G.slice(1).every(q => q.P.morceaux.every(mo => { const a = mo.m.geometry.index.array; for (let i = mo.i0 + 1; i < mo.i0 + mo.n; i++) if (a[i] !== a[mo.i0]) return true; return false; }));
      GA.log.push(['le quartier : la figée effacée du décor (ses triangles vides, sa boîte retirée, sa tache transparente), les autres intactes', g.pris && vide && !CL.col.boites.includes(P.boite) && tache && autres]);
      // (ses vitres : transparentes comme celles de sa jumelle, dans un maillage à part, effacées avec elle ; JOURNAL, lot 44,
      // « Reste » : opaques tant qu'elle était garée)
      const mv = P.vitres && P.vitres.morceaux[0] && P.vitres.morceaux[0].m, pos = mv && mv.geometry.attributes.position.array;
      const vitresVides = !!mv && P.vitres.morceaux.every(mo => { for (let i = 3; i < mo.n * 3; i++) if (pos[mo.i0 * 3 + i] !== pos[mo.i0 * 3 + i % 3]) return false; return true; });
      const vitresAutres = G.slice(1).every(q => q.P.vitres && q.P.vitres.morceaux.length && q.P.vitres.morceaux.every(mo => mo.m === mv && mo.n > 0));
      const vj = []; v.m.groupe.traverse(o => { if (o.isMesh && o.material.transparent && o.material !== CL.monde.panneaux[0].material) vj.push(o.material); });
      GA.log.push([`le quartier : leurs vitres transparentes, de la matière de celles de la jumelle (un maillage pour toutes, ${mv ? mv.geometry.attributes.position.count : 0} sommets), effacées avec elle`, !!mv && !!mv.parent && vj.includes(mv.material) && vitresVides && vitresAutres]);
      GA.rouler('le quartier', v);
    });
    await voir('quartier-apres', g0.x, g0.y, g0.z, 5, 6);
    // une figée et une jumelle côte à côte, de près : les mêmes vitres (la jumelle de la figée prise, posée à côté d'une autre)
    const cote = await pas(() => {
      const G = CL.monde.lieux.quartier.garees, q = G.find(x => !x.pris && Math.abs(Math.sin(x.h)) > 0.5), v = GA.laissees[GA.laissees.length - 1];
      if (!q || !v) return null;
      const co = Math.cos(q.h), si = Math.sin(q.h);
      GA.avant = { v, x: v.p.pos.x, z: v.p.pos.z, h: v.p.h }; // (remise ensuite là où on l'a laissée : à côté d'une figée, elle gênerait de la prendre)
      v.p.placer(q.x + co * 2.6, q.z - si * 2.6, q.h); CL.step(2);
      const mx = q.x + co * 1.3, mz = q.z - si * 1.3, fx = Math.sin(q.h), fz = Math.cos(q.h);
      return { p: [mx + fx * 3.8 - co * 2.2, 2.2, mz + fz * 3.8 + si * 2.2], t: [mx, 0.9, mz] };
    });
    if (cote) {
      await ev(c => { CL.photo(...c.p, ...c.t); CL.step(2); }, cote); await capture('vitres-cote-a-cote');
      await ev(() => { CL.photo(); const A = GA.avant; A.v.p.placer(A.x, A.z, A.h); CL.step(2); });
    }
  }
  // 6. une voiture prise, laissée loin (celle du parking du domaine : on est allé au château) : redevenue une voiture garée
  // (un maillage, une boîte), à sa place, qu'on reprend ; au-delà de PRISES_MAX voitures prises (sept voitures du quartier
  // prises l'une après l'autre, tout près), la plus éloignée redevient garée, même sous les yeux ; jamais celle qu'on conduit
  await pas(() => {
    const J = CL.jeu, v = GA.laissees[0], x = v.p.pos.x, z = v.p.pos.z, h = v.p.h;
    const g = CL.GAREES.find(q => Math.hypot(q.x - x, q.z - z) < 0.01);
    GA.log.push(['la voiture prise au parking du domaine, laissée loin : redevenue une voiture garée à sa place (un véhicule de moins)', !J.vehicules.includes(v) && !v.m.groupe.parent && !!g && Math.abs(g.h - h) < 1e-6 && !!g.m.parent && CL.col.boites.includes(g.boite)]);
    if (g) {
      const v2 = GA.prendre('la voiture laissée', g);
      GA.log.push(['la voiture laissée se reprend, la même (couleur, modèle)', v2.m.corps.userData.couleur === v.m.corps.userData.couleur && v2.m.corps.userData.nom === v.m.corps.userData.nom]);
      CL.agir(); CL.finirGeste(); CL.step(5);
    }
    const N = () => J.vehicules.filter(q => q.prise && q.genre === 'voiture').length, G = CL.monde.lieux.quartier.garees;
    let pris = 0;
    for (const q of G) { if (q.pris || pris >= 7) continue; GA.prendre('le quartier, une de plus', q); pris++; CL.agir(); CL.finirGeste(); CL.step(5); }
    const n0 = N();
    for (let k = 0; k < 6; k++) CL.laisserVoitures();
    GA.log.push([`les voitures prises ne s'accumulent pas : ${n0} prises, ${N()} gardées (au plus ${CL.PRISES_MAX}), celle qu'on vient de conduire gardée`, n0 > CL.PRISES_MAX && N() <= CL.PRISES_MAX && J.vehicules.includes(J.veh)]);
  });
  // 6 bis. les camions de livraison (le Relais de la Croisée, la tonnellerie, le supermarché des Varennes), figés dans le
  // décor : « Prendre le camion » ; pris, ses triangles, son nom aux portières, sa boîte, sa tache effacés, les autres camions
  // intacts ; sa jumelle porte son chargement et son nom (celui du conducteur sur sa portière) ; on la conduit, on en descend
  // par ses marchepieds, on y remonte ; on voit le conducteur par les vitres ; captures
  {
    const C0 = await pas(() => CL.monde.lieux.camions.map(c => ({ x: c.x, z: c.z, h: c.h })));
    for (const [i, nom] of [[2, 'le camion du Relais de la Croisée'], [0, 'le camion de la tonnellerie'], [1, 'le camion du supermarché des Varennes']]) {
      const c = C0 && C0[i];
      if (!c) { ok(false, nom + ' : trouvé'); continue; }
      const dx = Math.sin(c.h) * 3 + Math.cos(c.h) * 8, dz = Math.cos(c.h) * 3 - Math.sin(c.h) * 8;
      await voir('camion' + i + '-avant', c.x, 0, c.z, dx, dz);
      const vu = await pas((i, nom) => {
        const C = CL.monde.lieux.camions, g = C[i], P = g.P, J = CL.jeu, ao = CL.monde.parvis4.ao.geometry.attributes.color;
        const plein = mo => { const a = mo.m.geometry.index.array; for (let k = mo.i0 + 1; k < mo.i0 + mo.n; k++) if (a[k] !== a[mo.i0]) return true; return false; };
        GA.log.push([`${nom} : noté dans le décor (${P.morceaux.length} morceaux, son nom aux deux portières, sa boîte, sa tache)`, P.morceaux.length > 0 && P.morceaux.every(plein) && P.atlas.morceaux.length === 2 && g.noms.length === 2 && !!P.boite && !!P.contact]);
        const v = GA.prendre(nom, g, 'camion');
        const vide = P.morceaux.every(mo => !plein(mo));
        const nomVide = P.atlas.morceaux.every(mo => { const a = mo.m.geometry.attributes.position.array; for (let k = 3; k < mo.n * 3; k++) if (a[mo.i0 * 3 + k] !== a[mo.i0 * 3 + k % 3]) return false; return true; });
        let tache = true; { const [a0, a1] = P.contact; for (let k = a0; k < a1; k++) if (ao.array[k * ao.itemSize + 3] !== 0) tache = false; }
        const autres = C.filter(q => q !== g && !q.pris).every(q => q.P.morceaux.every(plein));
        GA.log.push([`${nom} : l'original effacé du décor (ses triangles, son nom, sa boîte, sa tache), les autres camions intacts`, g.pris && vide && nomVide && tache && !CL.col.boites.includes(P.boite) && autres]);
        let noms = 0; v.m.groupe.traverse(o => { if (o.isMesh && o.material === CL.monde.panneaux[0].material) noms++; });
        const tri = v.m.corps.geometry.index ? v.m.corps.geometry.index.count / 3 : v.m.corps.geometry.attributes.position.count / 3;
        GA.log.push([`${nom} : sa jumelle, son chargement (${Math.round(tri)} triangles) et son nom aux deux portières (${noms}), au volant (genre camion, son tempérament)`, noms === 2 && tri > 1500 && v.genre === 'camion' && !!v.p.T && v.p.T.vmax === 16]);
        GA.camion = v;
        return { x: v.p.pos.x, z: v.p.pos.z, h: v.p.h };
      }, i, nom);
      if (!vu) continue;
      // de près : le conducteur à son volant, vu par la vitre de sa portière (avant de bouger)
      const vx = vu.x + Math.cos(vu.h) * 4.2 + Math.sin(vu.h) * 2.6, vz = vu.z - Math.sin(vu.h) * 4.2 + Math.cos(vu.h) * 2.6, cx = vu.x + Math.sin(vu.h) * 2.5, cz = vu.z + Math.cos(vu.h) * 2.5;
      await ev((vx, vz, cx, cz) => { CL.photo(vx, 2.6, vz, cx, 1.9, cz); CL.step(2); }, vx, vz, cx, cz); await capture('camion' + i + '-conducteur'); await ev(() => CL.photo());
      await pas(nom => {
        const v = GA.camion, J = CL.jeu;
        GA.log.push([`${nom} : le conducteur assis dans la cabine (sous le pavillon)`, J.auVolant && J.joueur.m.groupe.parent === v.m.caisse && v.m.plafond(0) > 2.5]);
        GA.rouler(nom, v);
      }, nom);
      await voir('camion' + i + '-apres', c.x, 0, c.z, dx, dz);
    }
  }
  // 7. une voiture de visiteur des portes ouvertes (mission 4, le jour J) : prise, ses propriétaires repartent à pied ; la
  // fermeture se passe
  {
    const pl0 = await pas(() => {
      const J = CL.jeu, V = CL.visiteurs;
      CL.versMission4(); CL.step(10);
      J.minutes = 4 * 1440 + 10 * 60; CL.step(2);
      CL.teleporter(-86, -47, -Math.PI / 2); CL.step(10); // (dans la cour, le dos au parking : les voitures y arrivent hors de la vue)
      V.ouvrir();
      for (let i = 0; i < 90 && !V.places.some(p => p.m && p.m.visible && !p.roule && p.g); i++) CL.step(60);
      const pl = V.places.find(p => p.m && p.m.visible && !p.roule && p.g);
      return pl ? { k: pl.k, x: pl.x, y: pl.m.position.y, z: pl.z } : null;
    });
    if (!pl0) ok(false, 'une voiture de visiteur garée sur le parking');
    else {
      await voir('visiteur-avant', pl0.x, pl0.y, pl0.z, 5, 6);
      await pas(k => {
        const V = CL.visiteurs, pl = V.places[k], g = pl.g, b = pl.boite;
        const v = GA.prendre('une voiture de visiteur (portes ouvertes)', pl);
        GA.log.push(['la voiture de visiteur : cachée sur sa place, sa boîte fantôme ; ses propriétaires repartiront à pied', !pl.m.visible && b.fantome && !pl.g && g.voiture === -1]);
        GA.rouler('la voiture de visiteur', v);
        // la journée continue jusqu'à la fermeture : ils repartent tous, à pied ou dans leur voiture, sans erreur
        CL.step(60 * 20);
        CL.teleporter(-86, -47, -Math.PI / 2); CL.step(30);
        V.fermer();
        CL.photo(-60, 30, 40, -40, 0, 80); // (la caméra regarde ailleurs : hors de la vue, ils disparaissent)
        for (let i = 0; i < 150 && (V.presents > 0 || V.places.some(p => p.roule)); i++) CL.step(60);
        CL.photo();
        GA.log.push([`la fermeture : tout le monde est reparti, à pied ou en voiture (${V.presents} encore là), les propriétaires de la voiture prise aussi (${g.etat})`, V.presents === 0 && g.etat === 'absent' && !V.places.some(p => p.roule)]);
      }, pl0.k);
      await voir('visiteur-apres', pl0.x, pl0.y, pl0.z, 5, 6);
    }
  }
  // 8. deux voitures de visiteurs poussées hors de leur place par un choc (chocs.js : orig ; JOURNAL, lot 45, « Reste » :
  // elles repartaient de leur place d'origine, d'un coup) : la plus avancée le long de l'allée poussée tout droit, une autre
  // poussée de biais et tournée. À la fermeture, leurs propriétaires vont à elles, là où elles sont ; chacune repart de là
  // (elle rejoint l'allée) ou, si elle ne peut pas (de travers, quelque chose en travers), disparaît hors de la vue avec eux ;
  // jamais l'une ne revient à sa place d'origine sous nos yeux. Captures.
  {
    const r8 = await pas(() => {
      const V = CL.visiteurs, log = [];
      CL.teleporter(-86, -47, Math.PI); CL.step(10); // (dans la cour, le dos au parking : les voitures y arrivent hors de la vue)
      V.ouvrir();
      const prets = () => V.places.filter(p => p.m && p.m.visible && !p.roule && p.g && p.chemin && (p.g.etat === 'cour' || p.g.etat === 'file'));
      for (let i = 0; i < 160 && prets().length < 2; i++) CL.step(60);
      const L2 = prets().sort((a, b) => b.z - a.z);
      if (L2.length < 2) return { log: [['deux voitures de visiteurs garées le long de l\'allée, leurs propriétaires dans la cour', false]] };
      const [pA, pB] = L2;
      CL.teleporter(-80, -52, Math.PI); CL.step(5); // (dans la cour, loin du parking)
      // (comme après un choc, chocs.js : contact puis ecrire ; lâchée, lancée)
      const pousser = (pl, vx, vz, w) => {
        const c = pl.corps; if (!c) return null;
        CL.chocs.lacher(c); c.ex = pl.x; c.ez = pl.z; c.eh = pl.h; c.vx = vx; c.vz = vz; c.w = w;
        for (let i = 0; i < 900 && c.mode !== 'pose'; i++) CL.step(1);
        return c;
      };
      const O = [pA, pB].map(p => ({ x: p.x, z: p.z, h: p.h }));
      pousser(pA, 0, 4.5, 0); pousser(pB, 1.2, 2.5, 5);
      const Pq = [pA, pB].map(p => ({ x: p.x, z: p.z, h: p.h }));
      const dA = Math.hypot(Pq[0].x - O[0].x, Pq[0].z - O[0].z), dB = Math.hypot(Pq[1].x - O[1].x, Pq[1].z - O[1].z), tB = Math.abs(Pq[1].h - O[1].h) * 180 / Math.PI;
      const peutA = !!V.cheminPoussee(pA), peutB = !!V.cheminPoussee(pB);
      log.push([`deux voitures de visiteurs poussées : la plus avancée de ${dA.toFixed(2)} m tout droit (son chemin vers l'allée libre maintenant : ${peutA}), l'autre de ${dB.toFixed(2)} m, tournée de ${tB.toFixed(0)} degrés (${peutB})`, dA > 0.5 && dB > 0.3 && !!pA.orig && !!pB.orig]);
      window.G8 = { pA, pB, O, Pq };
      return { log, x: (Pq[0].x + Pq[1].x) / 2, z: (Pq[0].z + Pq[1].z) / 2 };
    });
    if (r8) {
      for (const [m, c] of r8.log) ok(c, m);
      if (r8.x !== undefined) {
        await voir('visiteur-poussees', r8.x, 0, r8.z, 8, 9);
        // (on regarde le parking : elles repartent sous nos yeux ; une capture quand la plus avancée a fait quelques mètres)
        await pas((x, z) => {
          const V = CL.visiteurs, { pA, pB, O } = G8;
          G8.suivi = [pA, pB].map(() => ({ depart: null, vu0: 1e9, parti: false, fin: false }));
          G8.i = 0; G8.detour = false;
          G8.pas = () => {
            CL.step(1); G8.i++;
            [pA, pB].forEach((pl, k) => {
              const S = G8.suivi[k], R = pl.roule, m = pl.m;
              if (R && R.t <= 0 && !S.depart) S.depart = { x: m.position.x, z: m.position.z, propre: R.C !== pl.chemin };
              if (R) S.parti = true;
              if (m.visible && Math.hypot(m.position.x - O[k].x, m.position.z - O[k].z) < 0.05) S.vu0 = Math.min(S.vu0, G8.i); // (revenue à sa place d'origine, visible)
              if (pl.g && pl.g.etat === 'fin') S.fin = true;
            });
          };
          CL.photo(x + 9, 5, z + 10, x, 0.8, z);
          V.fermer();
          for (let i = 0; i < 60 * 90 && !(pA.roule && pA.roule.s > 4); i++) G8.pas();
          CL.photo(pA.m.position.x + 8, 4.5, pA.m.position.z + 9, pA.m.position.x, 0.8, pA.m.position.z); CL.step(1, 1e-6);
        }, r8.x, r8.z);
        await capture('visiteur-poussee-repart');
        const r9 = await pas(() => {
          const V = CL.visiteurs, { pA, pB, O, Pq } = G8, log = [], suivi = G8.suivi;
          CL.photo(); CL.photo((Pq[0].x + Pq[1].x) / 2 + 9, 5, (Pq[0].z + Pq[1].z) / 2 + 10, (Pq[0].x + Pq[1].x) / 2, 0.8, (Pq[0].z + Pq[1].z) / 2);
          for (let i = 0; i < 60 * 150; i++) {
            G8.pas();
            // (celles qui ne repartent pas par l'allée disparaissent hors de la vue : on regarde ailleurs une fois leurs
            // propriétaires arrivés)
            if (!G8.detour && suivi.some(S => S.fin) && suivi.every(S => S.fin || S.parti)) { G8.detour = true; CL.photo(-60, 30, 40, -40, 0, 80); }
            if (i > 120 && V.presents === 0 && !V.places.some(p => p.roule)) break;
          }
          CL.photo();
          suivi.forEach((S, k) => {
            const nom = k ? 'l\'autre' : 'la plus avancée', P = Pq[k];
            if (S.depart) log.push([`${nom} repart de là où le choc l'a laissée (à ${Math.hypot(S.depart.x - P.x, S.depart.z - P.z).toFixed(2)} m), par son propre chemin vers l'allée, pas de sa place d'origine (à ${Math.hypot(S.depart.x - O[k].x, S.depart.z - O[k].z).toFixed(2)} m)`, S.depart.propre && Math.hypot(S.depart.x - P.x, S.depart.z - P.z) < 0.3]);
            else log.push([`${nom} ne peut pas rejoindre l'allée : ses propriétaires arrivés à elle, elle disparaît hors de la vue avec eux`, S.fin && !pl(k).m.visible]);
            log.push([`${nom} ne revient jamais à sa place d'origine sous nos yeux`, S.vu0 === 1e9]);
          });
          function pl(k) { return k ? pB : pA; }
          log.push([`la fermeture : tout le monde est reparti (${V.presents} encore là), plus aucune voiture qui roule ; les places reprennent leur position et leur boîte`, V.presents === 0 && !V.places.some(p => p.roule) && !pA.orig && !pB.orig && pA.x === O[0].x && pB.z === O[1].z]);
          log.push([`la plus avancée a bien rejoint l'allée`, !!suivi[0].depart]);
          return log;
        });
        if (r9) for (const [m, c] of r9) ok(c, m);
      }
    }
  }
  const r = await ev(() => { GA.log.push(['pendant les gestes, le personnage ne traverse jamais un véhicule (' + CL.traversees + ' images' + (CL.traversees ? ' : ' + JSON.stringify(CL.traverseesVues) : '') + ')', CL.traversees === 0]); return GA.log; });
  for (const [msg, c] of r) ok(c, msg);
  await capture('fin');
}

if (scenario === 'chocs') {
  // Les chocs entre véhicules (chocs.js ; Teddy, 01/12/2026 : « gros point : tu vas activer le choc avec les autres bagnoles :
  // je veux une vraie physique d'une voiture qui percute et recule / avance en fonction de la vraie physique. ») : en voiture,
  // dans une voiture arrêtée par l'arrière à 10 m/s (la quantité de mouvement conservée, l'énergie qui baisse ; elle avance,
  // on ralentit), de côté (elle glisse), loin de son centre (elle tourne), trois voitures à la file (le carambolage) ; la
  // voiture heurtée qui rejoint sa file et repart ; au tracteur, une voiture garée poussée (sa boîte la suit, on la prend
  // là), une voiture figée du quartier des Varennes (sa jumelle à sa place, poussée) ; le car (on rebondit, il bouge à
  // peine, feux de détresse) ; poussée contre les maisons, une voiture n'y entre pas ; ce que ça coûte ; des captures.
  await ev(() => {
    const J = CL.jeu;
    window.CH = {
      log: [],
      ok(m, c) { this.log.push([m, !!c]); },
      V: () => CL.voitures(),
      // une voiture de la départementale arrêtée en x, dans la file du sens donné (sa vitesse de croisière gardée)
      poser(v, x, sens) {
        if (v.corps && v.corps.mode !== 'mene') CL.chocs.oublier(v.corps);
        v.vmax0 = v.vmax0 ?? v.vmax; v.rattacher(sens, 0); v.vmax = 0.001; v.x = x; v.z = v.zVoie; v.hc = v.base;
        v.secX = v.secZ = v.secXv = v.secZv = 0; v.mesh.rotation.set(0, v.base, 0, 'YXZ');
      },
      liberer(v) { v.vmax = v.vmax0 ?? 11; },
      // les autres loin, arrêtées
      ecarter(garder) { CL.voitures().forEach((v, i) => { if (!garder.includes(v)) this.poser(v, 300 + i * 12, 1); }); },
      // le véhicule conduit lancé de (x, z) vers h à v m/s (tenu à cette vitesse jusqu'au premier choc) : les impulsions
      lancer(x, z, h, v, max = 300) {
        CL.teleporter(x, z, h); CL.step(1);
        const T = CL.chocs.trace = [];
        for (let i = 0; i < max && !T.length; i++) { const t = CL.tr; t.v = v; t.vT = 0; t.lacet = 0; CL.step(1); }
        return T;
      },
      // freiner jusqu'à l'arrêt (clavier)
      freiner() { CL.ctrl.ky = 1; for (let i = 0; i < 240 && Math.abs(CL.tr.v) > 0.2; i++) CL.step(1); CL.ctrl.ky = 0; CL.step(2); },
      // la quantité de mouvement et l'énergie, avant et après une impulsion
      bilan(r) {
        const [a1, a2, a3, b1, b2, b3] = r.avant, [A1, A2, A3, B1, B2, B3] = r.apres;
        const P0 = Math.hypot(r.ma * a1 + r.mb * b1, r.ma * a2 + r.mb * b2), dP = Math.hypot(r.ma * (A1 - a1) + r.mb * (B1 - b1), r.ma * (A2 - a2) + r.mb * (B2 - b2));
        const E = v => 0.5 * r.ma * (v[0] ** 2 + v[1] ** 2) + 0.5 * r.Ia * v[2] ** 2 + 0.5 * r.mb * (v[3] ** 2 + v[4] ** 2) + 0.5 * r.Ib * v[5] ** 2;
        // (le moment cinétique autour du point de contact : chaque masse, sa vitesse et sa rotation ; r : avant ou après)
        const L = v => { const [ax, az] = r.pa, [bx, bz] = r.pb, [px, pz] = r.p; return r.ma * ((az - pz) * v[0] - (ax - px) * v[1]) + r.Ia * v[2] + r.mb * ((bz - pz) * v[3] - (bx - px) * v[4]) + r.Ib * v[5]; };
        const L0 = L(r.avant), L1 = L(r.apres);
        return { dP: dP / Math.max(1, P0), E0: E(r.avant), E1: E(r.apres), L0, L1, dL: Math.abs(L1 - L0) / Math.max(1, Math.abs(L0)) };
      },
      // la vitesse le long d'un cap h (vx, vz)
      along: (vx, vz, h) => vx * Math.sin(h) + vz * Math.cos(h),
      // un coin (enfoncé de 3 cm, gardé) d'une boîte de voiture dans une boîte du décor de plus de 8 cm ?
      dansMur(c) {
        const sx = Math.sin(c.h), cz = Math.cos(c.h);
        let pire = 0;
        for (const [l, t] of [[1, 1], [1, -1], [-1, 1], [-1, -1], [0, 1], [0, -1]]) {
          const x = c.x + sx * l * (c.hl - 0.03) + cz * t * (c.hw - 0.03), z = c.z + cz * l * (c.hl - 0.03) - sx * t * (c.hw - 0.03), P = { x, z };
          if (CL.col.resoudre(P, 0.001, true)) pire = Math.max(pire, Math.hypot(P.x - x, P.z - z));
        }
        return pire;
      },
      // prendre une voiture garée (sa jumelle, au volant)
      prendre(g) { g.src = CL.sourcesGarees.find(S => S.liste().includes(g)); CL.prendreVoiture(g); CL.finirGeste(); CL.step(3); return J.veh; },
    };
    CL.jouer(); CL.step(60);
    J.minutes = 1 * 1440 + 10 * 60; CL.step(2); // (mercredi, 10 h : en plein jour)
    // la voiture garée du parking du domaine : on la prend
    CH.prendre(CL.GAREES[0]);
    CH.ok('au volant d\'une voiture prise au parking du domaine, son corps dans les chocs (1 300 kg)', J.auVolant && J.veh.genre === 'voiture' && J.veh.p.corps && J.veh.p.corps.m === 1300);
  });
  const pas = async (f, ...a) => { try { return await ev(f, ...a); } catch (e) { ok(false, 'étape interrompue : ' + String(e.message).split('\n').slice(0, 4).join(' | ')); return null; } };
  const photo = async (nom, p, t) => { await ev((p, t) => { CL.photo(p[0], p[1], p[2], t[0], t[1], t[2]); CL.step(1, 1e-6); }, p, t); await capture(nom); };

  // 1. par l'arrière, à 10 m/s, dans une voiture arrêtée : la quantité de mouvement conservée, l'énergie qui baisse ; elle
  // avance, on ralentit ; captures avant, au choc, après
  await pas(() => { const v = CH.V()[0]; CH.ecarter([v]); CH.poser(v, 0, 1); CL.teleporter(-14, 11.7, Math.PI / 2); CL.step(2); });
  await photo('arriere-avant', [-6, 3.5, 3], [-4, 0.8, 11.7]);
  const r1 = await pas(() => {
    const v = CH.V()[0], T = CH.lancer(-14, 11.7, Math.PI / 2, 10), r = T[0];
    if (!r) { CH.ok('par l\'arrière : le choc a eu lieu', false); return null; }
    const B = CH.bilan(r), va = CH.along(r.apres[0], r.apres[1], Math.PI / 2), vb = CH.along(r.apres[3], r.apres[4], Math.PI / 2);
    CH.ok(`par l'arrière à 10 m/s (${r.a} contre ${r.b}, approche ${(-r.vn).toFixed(2)} m/s, restitution ${r.e.toFixed(2)}) : la voiture heurtée part à ${vb.toFixed(2)} m/s, la nôtre tombe à ${va.toFixed(2)} m/s`, r.b === 'dep' && vb > 4 && vb < 7 && va > 3 && va < 6);
    CH.ok(`par l'arrière : la quantité de mouvement conservée (écart ${(B.dP * 100).toExponential(1)} %), l'énergie baisse (${(B.E0 / 1000).toFixed(1)} kJ -> ${(B.E1 / 1000).toFixed(1)} kJ)`, B.dP < 1e-6 && B.E1 <= B.E0 + 1e-6);
    window.R1 = { x0: v.x };
    return { x: v.x };
  });
  await capture('arriere-choc');
  await pas(() => {
    CL.step(60);
    const v = CH.V()[0];
    CH.ok(`par l'arrière : 1 s après, elle a avancé de ${(v.x - R1.x0).toFixed(2)} m, lâchée (${v.corps.mode}), feux de détresse`, v.x - R1.x0 > 1.5 && v.corps.mode === 'libre' && v.detresse > 0);
  });
  await capture('arriere-apres');
  await ev(() => CL.photo());
  // 7. la voiture heurtée rejoint sa file et repart (sa vitesse rendue) ; on s'arrête derrière
  await pas(() => {
    CH.freiner();
    const v = CH.V()[0]; CH.liberer(v);
    let n = 0; while (n++ < 60 * 30 && v.corps.mode !== 'mene') CL.step(1);
    CL.step(120);
    CH.ok(`par l'arrière : elle reprend sa route (${(n / 60).toFixed(1)} s), dans sa file (z ${v.z.toFixed(2)}), à ${v.v.toFixed(1)} m/s`, v.corps.mode === 'mene' && Math.abs(v.z - v.zVoie) < 0.25 && v.v > 1);
  });

  // 2. de côté, en plein milieu : elle glisse de côté, sans presque tourner ; elle revient dans sa file
  await pas(() => { const v = CH.V()[1]; CH.ecarter([v]); CH.poser(v, -40, -1); CL.teleporter(-40, 22, Math.PI); CL.step(2); });
  await photo('cote-avant', [-48, 4, 2], [-40, 0.8, 9]);
  await pas(() => {
    const v = CH.V()[1], z0 = v.z, h0 = v.hc, T = CH.lancer(-40, 22, Math.PI, 8), r = T[0];
    if (!r) { CH.ok('de côté : le choc a eu lieu', false); return; }
    const B = CH.bilan(r);
    CL.step(90);
    CH.ok(`de côté à 8 m/s, en plein milieu : poussée de ${(z0 - v.z).toFixed(2)} m de côté, tournée de ${(Math.abs(v.hc - h0) * 57.3).toFixed(0)} degrés ; quantité de mouvement (${(B.dP * 100).toExponential(1)} %), énergie ${(B.E0 / 1000).toFixed(1)} -> ${(B.E1 / 1000).toFixed(1)} kJ`, z0 - v.z > 0.6 && Math.abs(v.hc - h0) < 0.35 && B.dP < 1e-6 && B.E1 <= B.E0 + 1e-6);
  });
  await capture('cote-apres');
  await ev(() => CL.photo());
  await pas(() => {
    CH.freiner(); CL.teleporter(-40, 30, Math.PI); CL.step(2);
    const v = CH.V()[1]; CH.liberer(v);
    let n = 0; while (n++ < 60 * 40 && v.corps.mode !== 'mene') CL.step(1);
    CL.step(60);
    CH.ok(`de côté : elle rejoint sa file en douceur (${(n / 60).toFixed(1)} s) et repart (z ${v.z.toFixed(2)}, ${v.v.toFixed(1)} m/s)`, v.corps.mode === 'mene' && Math.abs(v.z - v.zVoie) < 0.25 && v.v > 0.5);
  });

  // 3. loin de son centre (vers l'avant) : elle tourne
  await pas(() => {
    const v = CH.V()[2]; CH.ecarter([v]); CH.poser(v, -70, -1); CL.step(2);
    const h0 = v.hc, T = CH.lancer(-71.6, 22, Math.PI, 8), r = T[0];
    if (!r) { CH.ok('loin de son centre : le choc a eu lieu', false); return; }
    let wMax = 0; for (let i = 0; i < 60; i++) { CL.step(1); wMax = Math.max(wMax, Math.abs(v.corps.w)); }
    CL.step(60);
    const B = CH.bilan(r);
    CH.ok(`loin de son centre (1,6 m vers l'avant) : elle tourne (jusqu'à ${wMax.toFixed(2)} rad/s, ${(Math.abs(v.hc - h0) * 57.3).toFixed(0)} degrés) ; énergie ${(B.E0 / 1000).toFixed(1)} -> ${(B.E1 / 1000).toFixed(1)} kJ`, wMax > 0.5 && Math.abs(v.hc - h0) > 0.25 && B.E1 <= B.E0 + 1e-6);
    CH.freiner();
  });
  await photo('excentre-apres', [-62, 5, 0], [-70, 0.8, 9]);
  await ev(() => CL.photo());

  // 3 bis. la voiture qu'on conduit réagit comme celle qu'elle heurte (Teddy : « une vraie physique ») : par l'arrière à 8 puis
  // 12 m/s, décalé d'un mètre (les deux voitures, de même masse, prennent le choc à un mètre de leur axe) : elles tournent
  // autant l'une que l'autre, juste après et au bout d'une seconde (avant ce lot, la nôtre retrouvait son volant en un
  // dixième de seconde) ; le moment cinétique conservé au choc ; la tenue de route reprend la main sans à-coup. (Depuis le
  // 09/12/2026, l'ESP se coupe quand la nôtre glisse au-delà de 17 degrés et ses roues restent dans l'axe de la caisse : à
  // 12 m/s, le choc la fait glisser jusqu'à 43 degrés, elle tourne de 38 degrés en 1 s, la heurtée de 20 ; 27,6 avant,
  // quand l'ESP et le volant la redressaient : la borne passe de 1,8 à 2 fois.)
  for (const [vit, x0] of [[8, 0], [12, -60]]) {
    await pas((vit, x0) => {
      const v = CH.V()[0]; CH.ecarter([v]); CH.poser(v, x0, 1); CL.step(2);
      const T = CH.lancer(x0 - 14, 12.7, Math.PI / 2, vit), r = T[0], t = CL.tr;
      if (!r) { CH.ok(`décalé à ${vit} m/s : le choc a eu lieu`, false); return; }
      const B = CH.bilan(r), h0 = t.h, hb0 = v.hc, enChoc = t.enChoc;
      // (la glisse de la nôtre la plus grande, l'ESP au plus bas : au-delà de 17 degrés, il se coupe, vehicules.js)
      let bG = 0, eM = 1; const suivre = () => { bG = Math.max(bG, Math.abs(Math.atan2(t.vT, Math.max(1, Math.abs(t.v)))) * 57.3); eM = Math.min(eM, t.esp); };
      for (let i = 0; i < 6; i++) { CL.step(1); suivre(); }
      const w = t.lacet, wb = v.corps.w;
      CL.ctrl.ky = 1; for (let i = 0; i < 54; i++) { CL.step(1); suivre(); } CL.ctrl.ky = 0; // (on freine)
      const dh = Math.abs(t.h - h0) * 57.3, dhb = Math.abs(v.hc - hb0) * 57.3;
      let n = 0, wA = 0; while (t.enChoc && n < 300) { wA = t.lacet; CL.step(1); n++; }
      CH.ok(`décalé à ${vit} m/s : la nôtre tourne comme la voiture heurtée (au choc ${r.apres[2].toFixed(2)} et ${r.apres[5].toFixed(2)} rad/s ; 0,1 s après ${w.toFixed(2)} et ${wb.toFixed(2)} ; en 1 s ${dh.toFixed(1)} et ${dhb.toFixed(1)} degrés ; la nôtre glisse jusqu'à ${bG.toFixed(0)} degrés, l'ESP à ${eM.toFixed(1)} au plus bas)`, enChoc && w / wb > 0.6 && w / wb < 1.6 && dh / dhb > 0.6 && dh / dhb < 2 && dh > 4);
      CH.ok(`décalé à ${vit} m/s : le moment cinétique autour du point de contact conservé (${B.L0.toFixed(0)} -> ${B.L1.toFixed(0)} kg m²/s), la quantité de mouvement aussi (${(B.dP * 100).toExponential(1)} %), l'énergie baisse (${(B.E0 / 1000).toFixed(1)} -> ${(B.E1 / 1000).toFixed(1)} kJ)`, B.dL < 1e-6 && B.dP < 1e-6 && B.E1 <= B.E0 + 1e-6);
      CH.ok(`décalé à ${vit} m/s : la tenue de route reprend la main au bout de ${(1 + n / 60).toFixed(2)} s, sans à-coup (rotation ${Math.abs(t.lacet - wA).toFixed(3)} rad/s d'une image à l'autre)`, !t.enChoc && Math.abs(t.lacet - wA) < 0.05);
      CL.step(60);
    }, vit, x0);
  }
  // 3 ter. arrêté au volant, le tracteur (6 t, roues libres, 7 m/s) nous prend de côté, un mètre devant notre milieu : on est
  // poussé de côté et l'on tourne
  await pas(() => {
    const t = CL.tr; CH.ecarter([]); CL.teleporter(-40, 8.3, -Math.PI / 2); CL.step(5);
    const Tc = CL.vehicule('tracteur'); Tc.p.placer(-41, 0.3, 0); CL.step(2);
    const h0 = t.h, z0 = t.pos.z, Tr = CL.chocs.trace = [];
    CL.chocs.lancer(Tc.p.corps, 0, 7);
    for (let n = 0; n < 200 && !Tr.length; n++) CL.step(1);
    const r = Tr.find(q => q.a === 'joueur' && q.b === 'joueur');
    if (!r) { CH.ok('le tracteur nous prend de côté : le choc a eu lieu', false); return; }
    const B = CH.bilan(r), w0 = t.lacet;
    CL.step(60);
    const dz = t.pos.z - z0, dh = Math.abs(t.h - h0) * 57.3;
    CH.ok(`le tracteur (6 t) nous prend de côté à 7 m/s : poussés de ${dz.toFixed(2)} m de côté, tournés de ${dh.toFixed(0)} degrés en 1 s (${w0.toFixed(2)} rad/s au choc) ; le moment cinétique conservé (${B.L0.toFixed(0)} -> ${B.L1.toFixed(0)})`, dz > 1 && dh > 15 && Math.abs(B.L1 - B.L0) <= 1e-6 * Math.max(1, Math.abs(B.L0)) + 1e-6);
    CL.step(240);
  });
  await photo('tracteur-cote', [-32, 5, 14], [-40, 0.8, 8]);
  await ev(() => { CL.photo(); const Tc = CL.vehicule('tracteur'), Lt = CL.monde.lieux.tracteur; if (Tc.p.corps) CL.chocs.oublier(Tc.p.corps); Tc.p.placer(Lt.x, Lt.z, Lt.h); CL.step(2); }); // (le tracteur rentré au hangar)

  // 4. trois voitures à la file (60 cm entre elles), la dernière heurtée à 12 m/s : le carambolage
  await pas(() => {
    const V = CH.V().slice(0, 3); CH.ecarter(V);
    V.forEach((v, i) => CH.poser(v, -60 + i * 4.8, 1)); CL.teleporter(-80, 11.7, Math.PI / 2); CL.step(2);
    window.R4 = V.map(v => v.x);
  });
  await photo('file-avant', [-62, 4, 1], [-55, 0.8, 11.7]);
  await pas(() => {
    const V = CH.V().slice(0, 3), T = CH.lancer(-80, 11.7, Math.PI / 2, 12);
    CL.step(10);
  });
  await capture('file-choc');
  await pas(() => {
    const V = CH.V().slice(0, 3); CL.step(110);
    const d = V.map((v, i) => v.x - R4[i]);
    CH.ok(`trois à la file, la dernière heurtée à 12 m/s : elles avancent toutes (${d.map(x => x.toFixed(2)).join(', ')} m), la première poussée par la deuxième`, d.every(x => x > 0.3) && V[2].corps.mode !== 'mene');
    CH.ok(`trois à la file : aucune ne traverse l'autre (écart des pare-chocs ${[0, 1].map(i => (V[i + 1].x - V[i].x - 2 * V[i].corps.hl).toFixed(2)).join(', ')} m)`, [0, 1].every(i => V[i + 1].x - V[i].x > 2 * V[i].corps.hl - 0.15));
    CH.freiner();
  });
  await capture('file-apres');
  await ev(() => { CL.photo(); for (const v of CH.V()) CH.liberer(v); });

  // 9. descendue de la rue de la place à 15 m/s, une voiture poussée de côté vers les maisons d'en face : elle n'entre pas
  // dans le mur
  await pas(() => {
    const v = CH.V()[3]; CH.ecarter([v]); CH.poser(v, 95, -1); CL.step(2);
    const T = CH.lancer(95, -22, 0, 15);
    let pire = 0, nb = 0;
    for (let i = 0; i < 180; i++) { CL.step(1); const p = CH.dansMur(v.corps); pire = Math.max(pire, p); if (p > 0.08) nb++; }
    CH.ok(`poussée vers les maisons à 15 m/s (déplacée de ${(v.z - 8.3).toFixed(2)} m) : jamais dans un mur (au pire ${(pire * 100).toFixed(0)} cm, ${nb} images au-delà de 8 cm)`, T.length && v.z - 8.3 > 2 && nb === 0);
    CH.freiner();
  });
  await photo('mur-apres', [102, 4, 2], [95, 0.8, 14]);
  await ev(() => { CL.photo(); CH.liberer(CH.V()[3]); });

  // 5. au tracteur, une voiture garée poussée : elle bouge, sa boîte la suit, elle reste à prendre là où elle est
  const g5 = await pas(() => {
    const J = CL.jeu;
    CL.agir(); CL.finirGeste(); CL.step(5);
    CH.ok('le tracteur repris', CL.remonter('tracteur'));
    // une voiture garée avec 6 m de libre devant elle et 8 m derrière
    const libre = (x, z) => { const P = { x, z }; return !CL.col.resoudre(P, 1.0); };
    const g = CL.GAREES.find(q => { if (q.m.position.y > 5) return false; const s = Math.sin(q.h), c = Math.cos(q.h); for (let d = 3.5; d < 12; d += 1) { if (!libre(q.x - s * d, q.z - c * d)) return false; } for (let d = 3.5; d < 7; d += 1) if (!libre(q.x + s * d, q.z + c * d)) return false; return true; });
    if (!g) { CH.ok('une voiture garée avec de la place devant et derrière', false); return null; }
    window.G5 = { g, x: g.x, z: g.z, h: g.h };
    CL.teleporter(g.x - Math.sin(g.h) * 8.5, g.z - Math.cos(g.h) * 8.5, g.h); CL.step(3);
    return { x: g.x, z: g.z, h: g.h };
  });
  if (g5) {
    await photo('garee-avant', [g5.x + Math.cos(g5.h) * 7, 3.5, g5.z - Math.sin(g5.h) * 7], [g5.x, 0.8, g5.z]);
    await pas(() => {
      const g = G5.g; CL.chocs.trace = [];
      CL.ctrl.ky = -1; for (let i = 0; i < 240 && !CL.chocs.trace.length; i++) CL.step(1);
      CL.step(20); CL.ctrl.ky = 0; CH.freiner(); CL.step(60);
      for (let i = 0; i < 600 && g.corps.mode !== 'pose'; i++) CL.step(1); // (jusqu'à ce qu'elle s'arrête)
      const d = Math.hypot(g.x - G5.x, g.z - G5.z), b = g.boite, bx = (b.x0 + b.x1) / 2, bz = (b.z0 + b.z1) / 2, c = g.corps;
      CH.ok(`au tracteur (6 t), une voiture garée poussée de ${d.toFixed(2)} m ; arrêtée, sa boîte la suit (à ${Math.hypot(bx - c.x, bz - c.z).toFixed(2)} m de sa caisse), elle est toujours garée`, d > 0.3 && CL.col.boites.includes(b) && Math.hypot(bx - c.x, bz - c.z) < 0.3 && CL.GAREES.includes(g) && c.mode === 'pose');
    });
    await photo('garee-apres', [g5.x + Math.cos(g5.h) * 7, 3.5, g5.z - Math.sin(g5.h) * 7], [g5.x, 0.8, g5.z]);
    await pas(() => {
      CL.photo(); const g = G5.g, J = CL.jeu;
      CL.agir(); CL.finirGeste(); CL.step(5);
      // à pied à côté d'elle : on la prend là
      const s = Math.sin(g.h), c = Math.cos(g.h);
      for (const k of [1, -1]) { CL.teleporter(g.x + c * k * 2.1, g.z - s * k * 2.1, g.h); CL.step(4); if (CL.voitureProche === g) break; }
      CH.ok('la voiture poussée se prend là où elle est (« Prendre la voiture »)', CL.voitureProche === g && CL.libellePrendre(g) === 'Prendre la voiture');
      // (on remonte dans le tracteur par derrière : à côté de la voiture, agir la prendrait)
      const t = CL.vehicule('tracteur').p; CL.teleporter(t.pos.x - Math.sin(t.h) * 3.4, t.pos.z - Math.cos(t.h) * 3.4, t.h); CL.step(3); CL.agir(); CL.finirGeste(); CL.step(3);
      CH.ok('remonté dans le tracteur', J.auVolant && J.veh.genre === 'tracteur');
    });
  }

  // 6. une voiture figée du quartier des Varennes : touchée, sa jumelle à sa place, poussée
  await pas(() => {
    const G = CL.monde.lieux.quartier.garees, libre = (x, z) => { const P = { x, z }; return !CL.col.resoudre(P, 1.1); };
    const g = G.find(q => { if (q.pris) return false; const s = Math.sin(q.h), c = Math.cos(q.h); for (let d = 3.5; d < 11; d += 1) if (!libre(q.x - s * d, q.z - c * d)) return false; return true; });
    if (!g) { CH.ok('une voiture figée du quartier avec de la place derrière', false); return; }
    const n0 = CL.GAREES.length, x = g.x, z = g.z;
    CL.teleporter(g.x - Math.sin(g.h) * 8, g.z - Math.cos(g.h) * 8, g.h); CL.step(3);
    CL.chocs.trace = [];
    CL.ctrl.ky = -1; for (let i = 0; i < 240 && !CL.chocs.trace.length; i++) CL.step(1);
    CL.step(15); CL.ctrl.ky = 0; CH.freiner(); CL.step(60);
    const n = CL.GAREES.find(q => Math.hypot(q.x - x, q.z - z) < 4 && CL.GAREES.indexOf(q) >= n0);
    CH.ok(`une voiture figée du quartier, touchée au tracteur : effacée du décor, sa jumelle à sa place, poussée de ${n ? Math.hypot(n.x - x, n.z - z).toFixed(2) : '?'} m`, g.pris && !CL.col.boites.includes(g.P.boite) && n && Math.hypot(n.x - x, n.z - z) > 0.2 && CL.col.boites.includes(n.boite));
  });

  // 6 bis. un camion de livraison figé (le Relais de la Croisée, la tonnellerie, le supermarché), touché au tracteur : il
  // devient un véhicule du joueur à sa place ; à pied tout près, « Prendre le camion » (« Voler le camion » en mode WTF),
  // pas « Monter dans le camion » tant qu'on ne l'a pas pris (JOURNAL, lot 45, « Reste »)
  await pas(() => {
    const C = CL.monde.lieux.camions, libre = (x, z) => !CL.col.resoudre({ x, z }, 1.1), J = CL.jeu;
    const g = C.find(q => { if (q.pris) return false; const s = Math.sin(q.h), c = Math.cos(q.h); for (let d = 5.5; d < 13; d += 1) if (!libre(q.x - s * d, q.z - c * d)) return false; return true; });
    if (!g) { CH.ok('un camion figé avec de la place derrière', false); return; }
    const x = g.x, z = g.z;
    CL.teleporter(g.x - Math.sin(g.h) * 10, g.z - Math.cos(g.h) * 10, g.h); CL.step(3);
    CL.chocs.trace = [];
    CL.ctrl.ky = -1; for (let i = 0; i < 300 && !CL.chocs.trace.length; i++) CL.step(1);
    CL.step(15); CL.ctrl.ky = 0; CH.freiner(); CL.step(30);
    CL.agir(); CL.finirGeste(); CL.step(5);
    const lab = () => { CL.step(2); return [...document.querySelectorAll('.etiquette.action')].filter(e => !e.hidden).map(e => e.textContent).join(' | '); };
    const V = CL.jeu.vehicules.find(q => q.genre === 'camion' && Math.hypot(q.p.pos.x - x, q.p.pos.z - z) < 4);
    if (!V) { CH.ok(`le camion figé touché au tracteur (${g.nom || ''}) : un véhicule du joueur à sa place`, false); return; }
    CL.teleporter(V.p.pos.x + Math.cos(V.p.h) * 2.2, V.p.pos.z - Math.sin(V.p.h) * 2.2, 0); CL.step(5);
    const l0 = lab(); J.basculerWtf(); const l1 = lab(); J.basculerWtf();
    CL.remonter('camion'); const auVolant = J.auVolant && J.veh === V; CL.agir(); CL.finirGeste(); CL.step(5);
    CL.teleporter(V.p.pos.x + Math.cos(V.p.h) * 2.2, V.p.pos.z - Math.sin(V.p.h) * 2.2, 0); CL.step(5);
    const l2 = lab();
    CH.ok(`un camion figé touché au tracteur : à pied, « ${l0} », en mode WTF « ${l1} » ; pris, puis laissé : « ${l2} »`, g.pris && l0.includes('Prendre le camion') && l1.includes('Voler le camion') && auVolant && l2.includes('Monter dans le camion'));
    CL.remonter('tracteur');
  });

  // 8. le car de la ligne 12, arrêté au quai : on lui rentre dedans par l'arrière à 8 m/s ; on rebondit, il bouge à peine
  await pas(() => { CL.agir(); CL.finirGeste(); CL.step(5); CL.remonter('voiture'); });
  const c8 = await pas(() => {
    const J = CL.jeu, Q = CL.quartier;
    J.minutes = 1 * 1440 + 9 * 60 + 50; CL.step(2);
    CL.teleporter(8, -158, Math.PI);
    let c = null;
    for (let n = 0; n < 60 * 500; n++) { CL.step(1); c = Q.cars.find(k => k.etat === 'quai' && k.ouv > 0.5); if (c) break; }
    if (!c) { CH.ok('un car au quai', false); return null; }
    window.C8 = { c, x: c.x, z: c.z };
    return { x: c.x, z: c.z, h: c.h };
  });
  if (c8) {
    await photo('car-avant', [c8.x - Math.sin(c8.h) * 14 + Math.cos(c8.h) * 6, 4, c8.z - Math.cos(c8.h) * 14 - Math.sin(c8.h) * 6], [c8.x - Math.sin(c8.h) * 6, 1, c8.z - Math.cos(c8.h) * 6]);
    await pas(() => {
      // (dans l'axe de sa caisse, au milieu de son arrière : il est arrêté au quai, dans la courbe de la gare)
      const c = C8.c, k = c.corps, h = k.h, T = CH.lancer(k.x - Math.sin(h) * (k.hl + 8.5), k.z - Math.cos(h) * (k.hl + 8.5), h, 8), r = T[0];
      if (!r) { CH.ok('le car : le choc a eu lieu', false); return; }
      const va = CH.along(r.apres[0], r.apres[1], h);
      let dMax = 0; for (let i = 0; i < 120; i++) { CL.step(1); dMax = Math.max(dMax, Math.hypot(c.x - C8.x, c.z - C8.z)); }
      // (au milieu de son arrière, on repartirait à -0,3 m/s ; la bordure du quai nous décale, on le prend sur un coin : on
      // tourne en rebondissant)
      CH.ok(`dans le car (12 t) à 8 m/s : on rebondit (${va.toFixed(2)} m/s dans l'axe, ${Math.abs(r.apres[2]).toFixed(1)} rad/s), il bouge à peine (${(dMax * 100).toFixed(0)} cm au plus), feux de détresse`, r.b === 'car' && va < 1.5 && dMax < 0.5 && c.detresse > 0);
      CH.freiner();
    });
    await photo('car-apres', [c8.x - Math.sin(c8.h) * 14 + Math.cos(c8.h) * 6, 4, c8.z - Math.cos(c8.h) * 14 - Math.sin(c8.h) * 6], [c8.x - Math.sin(c8.h) * 6, 1, c8.z - Math.cos(c8.h) * 6]);
    await ev(() => CL.photo());
  }

  // 10. une voiture de la route du château, arrêtée dans la montée : heurtée par l'arrière à 7 m/s, elle est lâchée, puis
  // rejoint son chemin et remonte
  const t10 = await pas(() => {
    const vt = CL.village.voitures[0], C = vt.C;
    if (vt.corps && vt.corps.mode !== 'mene') CL.chocs.oublier(vt.corps);
    vt.s = 70; vt.v = 0; vt.a = 0; vt.range = 0; vt.detresse = 99; vt.poser(); // (arrêtée : feux de détresse tant qu'on ne la touche pas)
    const i = 56, h = Math.atan2(C.X[70] - C.X[i], C.Z[70] - C.Z[i]);
    CL.teleporter(C.X[i], C.Z[i], h); CL.step(2);
    window.T10 = { vt, x: vt.x, z: vt.z, h };
    return { x: vt.x, y: vt.y, z: vt.z, h };
  });
  if (t10) {
    await photo('chateau-avant', [t10.x + Math.cos(t10.h) * 9 - Math.sin(t10.h) * 6, t10.y + 4, t10.z - Math.sin(t10.h) * 9 - Math.cos(t10.h) * 6], [t10.x - Math.sin(t10.h) * 5, t10.y + 0.8, t10.z - Math.cos(t10.h) * 5]);
    await pas(() => {
      const { vt, h } = T10, T = CH.lancer(CL.tr.pos.x, CL.tr.pos.z, h, 7), r = T[0];
      CL.step(40);
      const d = Math.hypot(vt.x - T10.x, vt.z - T10.z);
      CH.ok(`la route du château : heurtée par l'arrière à 7 m/s dans la montée (${r ? r.b : 'pas de choc'}), elle avance de ${d.toFixed(2)} m, lâchée`, r && r.b === 'tour' && d > 0.8 && vt.corps.mode !== 'mene');
      CH.freiner();
    });
    await capture('chateau-choc');
    await pas(() => {
      const { vt } = T10;
      CL.ctrl.ky = 1; CL.step(60); CL.ctrl.ky = 0; // (on recule un peu)
      let n = 0; while (n++ < 60 * 40 && vt.corps.mode !== 'mene') CL.step(1);
      const s0 = vt.s; CL.step(180);
      CH.ok(`la route du château : elle rejoint son chemin (${(n / 60).toFixed(1)} s) et remonte (${(vt.s - s0).toFixed(1)} m en 3 s)`, vt.corps.mode === 'mene' && vt.s - s0 > 3);
    });
    await ev(() => CL.photo());
  }

  // ce que ça coûte : chocs.js à chaque image, au volant sur la départementale et dans le bourg (les voitures, les cars, les
  // voitures garées), et à pied au domaine (rien d'actif)
  await pas(() => {
    const K = CL.chocs, m0 = K.maj; let T = 0, n = 0, N = 0;
    K.maj = function (dt, t) { const a = performance.now(); m0.call(this, dt, t); T += performance.now() - a; n++; N += this.cands.length; };
    for (const v of CH.V()) CH.liberer(v);
    CL.teleporter(20, 11.7, Math.PI / 2); CL.step(2); CL.ctrl.ky = -1; CL.step(240); CL.ctrl.ky = 0;
    const auVolant = T / n, cands = N / n; T = 0; n = 0;
    CL.agir(); CL.finirGeste(); CL.step(5); CL.teleporter(-99, -55, 0); T = 0; n = 0; CL.step(240);
    const aPied = T / n;
    K.maj = m0;
    CH.ok(`le coût : ${auVolant.toFixed(3)} ms par image au volant dans le bourg (${cands.toFixed(0)} véhicules regardés), ${aPied.toFixed(3)} ms à pied`, auVolant < 0.5 && aPied < 0.2);
  });
  const r = await ev(() => CH.log);
  for (const [msg, c] of r) ok(c, msg);
  await capture('fin');
}

if (scenario === 'chateau') {
  // le village du château qui vit ; la route du château (relief.js) : en tracteur puis en van, on monte jusqu'au tour sans quitter la chaussée, le
  // véhicule posé sur le sol, la caméra jamais sous le relief ; on fait le tour du château ; hors de la route, on est
  // retenu ; à pied, les pieds sur la pente ; en voiture, une glisse se tient à l'accélérateur et au volant
  const r = await ev(async () => {
    const J = CL.jeu, R = CL.relief.ROUTE, sol = CL.relief.sol, C = CL.relief.CHATEAU, log = [];
    const angleDe = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
    const monter = genre => {
      const v = CL.vehicule(genre);
      for (let k = 0; k < 40 && !(J.auVolant && J.veh === v); k++) {
        const a = k * 0.5; J.joueur.placer(v.p.pos.x + Math.cos(a) * 2.6, v.p.pos.z + Math.sin(a) * 2.6, 0); CL.step(2);
        CL.agir(); CL.finirGeste(); CL.step(2);
      }
      return J.auVolant && J.veh === v;
    };
    const descendre = () => { CL.ctrl.kx = 0; CL.ctrl.ky = 1; for (let k = 0; k < 600 && Math.abs(CL.tr.v) > 0.3; k++) CL.step(1); CL.ctrl.ky = 0; CL.step(30); CL.agir(); CL.finirGeste(); CL.step(5); return !J.auVolant; };
    // suivre des points (x, z) de près : 9 m devant, à vmax au plus ; m : mesures
    const suivre = (P, vmax, maxT, m) => {
      let i = 0, T = 0;
      while (T < maxT) {
        const p = CL.tr.pos;
        let best = i, bd = 1e9;
        for (let k = Math.max(0, i - 5); k < Math.min(P.length, i + 40); k++) { const d = Math.hypot(P[k][0] - p.x, P[k][1] - p.z); if (d < bd) { bd = d; best = k; } }
        i = best;
        if (i >= P.length - 12) return true;
        const t = P[Math.min(P.length - 1, i + 9)], err = angleDe(Math.atan2(t[0] - p.x, t[1] - p.z) - CL.tr.h);
        CL.ctrl.kx = -Math.max(-1, Math.min(1, err * 2.5)); CL.ctrl.ky = CL.tr.v < vmax ? -1 : 0;
        CL.step(1); T += 1 / 60;
        m.sol = Math.max(m.sol, Math.abs(CL.tr.pos.y - sol(p.x, p.z)));
        if (CL.camera.position.y < sol(CL.camera.position.x, CL.camera.position.z) + 0.4) m.cam++;
        if (CL.tr.frotte > 0.5) m.chocs++;
        m.ecart = Math.max(m.ecart, bd);
        if (T > 3 && R.y[Math.min(R.n - 1, i)] > 3) m.vmin = Math.min(m.vmin, CL.tr.v);
      }
      return false;
    };
    const route = Array.from({ length: R.n }, (_, k) => [R.x[k], R.z[k]]);
    try {
      CL.jouer(); CL.step(30);
      // le village du château vit (village.js) : trois terrasses, des voitures garées sur le trottoir, à la hauteur du
      // plateau ; de près, ceux qui y déjeunent, les serveurs, les touristes (ils bougent, prennent des photos), le
      // belvédère ; deux voitures qui montent, s'arrêtent devant le joueur (on peut l'emprunter), repartent, s'allument
      // la nuit
      {
        const V = CL.village, LC = J.lieux.chateau, G = () => V.gens, n = k => G().filter(g => g.genre === k).length;
        log.push(['le village : trois terrasses (' + LC.restos.map(q => q.places.length).join(', ') + ' places), ' + LC.garees.length + ' voitures garées sur le trottoir, sur le plateau',
          LC.restos.length === 3 && LC.restos.every(q => q.places.length >= 8 && q.tables.length >= 4) && LC.garees.length >= 4 && LC.garees.every(g => Math.abs(g[4] - C.y) < 0.2) && CL.GAREES.filter(g => g.m.position.y > C.y - 0.5).length === LC.garees.length]);
        J.minutes = 13 * 60; J.joueur.placer(C.x, C.z - 24, 0); CL.step(60 * 2);
        const avant = G().filter(g => g.genre === 'touriste').map(g => [g.p.pos.x, g.p.pos.z]);
        let servi = 0, photo = 0;
        for (let k = 0; k < 100; k++) { CL.step(15); if (G().some(g => g.genre === 'serveur' && g.etat === 'sert')) servi++; if (G().some(g => g.genre === 'touriste' && g.p.telephone)) photo++; }
        const bouge = G().filter(g => g.genre === 'touriste').filter((g, i) => Math.hypot(g.p.pos.x - avant[i][0], g.p.pos.z - avant[i][1]) > 1).length;
        log.push(['de près, le village vit : ' + n('table') + ' attablés, ' + n('serveur') + ' serveurs (à une table ' + servi + ' fois sur 100), ' + n('touriste') + ' touristes (' + bouge + ' ont bougé ; une photo ' + photo + ' fois sur 100), ' + (n('banc') + n('balustrade')) + ' au belvédère',
          n('table') >= 12 && n('serveur') === 3 && n('touriste') >= 12 && bouge >= 8 && servi > 5 && photo > 5 && n('banc') + n('balustrade') === 4]);
        const v = V.voitures[0], s0 = v.s;
        CL.step(60 * 10);
        const roule = v.s - s0, i = Math.min(v.C.n - 1, Math.floor(v.s) + 14);
        J.joueur.placer(v.C.X[i], v.C.Z[i], 0); CL.step(60 * 5);
        const d = Math.hypot(J.joueur.pos.x - v.x, J.joueur.pos.z - v.z), arret = v.v < 0.3, klaxon = v.klaxon;
        // (l'étiquette, ou ce que le jeu proposerait : un touriste tout près fait passer « Servir un verre » devant)
        const emprunte = CL.voitureProche === v || [...document.querySelectorAll('.etiquette.action')].some(e => !e.hidden && e.textContent.startsWith('Emprunter la voiture'));
        J.joueur.placer(C.x, C.z - 24, 0); CL.step(60 * 4);
        log.push(['une voiture monte au château (' + roule.toFixed(0) + ' m en 10 s) ; devant le joueur, elle s\'arrête (à ' + d.toFixed(1) + ' m) et klaxonne, on peut l\'emprunter (' + [arret, klaxon, emprunte].join(' ') + ') ; elle repart (' + v.v.toFixed(1) + ' m/s)', roule > 40 && arret && d > 2.5 && klaxon && emprunte && v.v > 1.5]);
        J.minutes = 21 * 60; CL.step(10);
        log.push(['la nuit, les voitures du château roulent phares allumés', V.voitures.length === 2 && V.voitures.every(w => w.mesh.userData.phares.groupe.visible)]);
        J.minutes = 13 * 60; CL.step(5);
        for (const w of [...V.voitures]) { w.mesh.visible = false; V.retirer(w); } // (les essais de la route qui suivent : la route libre)
      }
      for (const genre of ['tracteur', 'van']) {
        if (!monter(genre)) { log.push([genre + ' : monté', false]); continue; }
        CL.teleporter(-176, 2, Math.PI); CL.step(20);
        const m = { sol: 0, cam: 0, chocs: 0, ecart: 0, vmin: 99 };
        const ok = suivre(route, genre === 'tracteur' ? 12 : 16, 120, m);
        log.push([genre + ' : monté au château (' + CL.tr.pos.y.toFixed(1) + ' m), sur la chaussée (écart ' + m.ecart.toFixed(1) + ' m), posé sur le sol (' + (m.sol * 100).toFixed(0) + ' cm), sans choc, la caméra au-dessus du relief ; au plus lent dans la montée ' + m.vmin.toFixed(1) + ' m/s',
          ok && Math.abs(CL.tr.pos.y - C.y) < 0.3 && m.ecart < 4 && m.sol < 0.15 && m.chocs === 0 && m.cam === 0 && m.vmin > 6]);
        // en roulant, le gyrophare du tracteur tourne ; au freinage, les feux stop s'allument (et rien en marche avant pour le recul)
        { const F = CL.vehicule(genre).m, gyro = genre !== 'tracteur' || F.gyro.visible; CL.ctrl.ky = 1; CL.step(6); const stop = F.feux.stop.visible, recul = F.feux.recul ? F.feux.recul.visible : false; CL.ctrl.ky = 0;
          log.push([genre + ' : ' + (genre === 'tracteur' ? 'le gyrophare tourne en roulant, ' : '') + 'les feux stop s\'allument au freinage', gyro && stop && !recul]); }
        if (genre === 'tracteur') {
          // le tour du château, dans le sens des aiguilles d'une montre vu d'en haut, depuis l'arrivée de la route
          CL.ctrl.ky = 1; for (let k = 0; k < 300 && Math.abs(CL.tr.v) > 0.3; k++) CL.step(1); CL.ctrl.ky = 0;
          CL.teleporter(C.x, C.z - C.tour, Math.PI / 2); CL.step(10);
          const a0 = Math.atan2(CL.tr.pos.z - C.z, CL.tr.pos.x - C.x), tour = Array.from({ length: 220 }, (_, k) => { const a = a0 + k / 200 * Math.PI * 2; return [C.x + Math.cos(a) * C.tour, C.z + Math.sin(a) * C.tour]; });
          const mt = { sol: 0, cam: 0, chocs: 0, ecart: 0, vmin: 99 }, fini = suivre(tour, 9, 60, mt);
          log.push(['le tour du château, sans choc ni sortie (écart ' + mt.ecart.toFixed(1) + ' m, ' + mt.chocs + ' images de frottement, fini ' + fini + ')', fini && mt.chocs === 0 && mt.ecart < 3.5 && mt.cam === 0]);
          // hors de la route : on va dans l'herbe, dans la pente, posé sur le sol
          // (des deux côtés, en biais : un arbre du bord de route peut arrêter d'un côté)
          const k = 300; let ecartSol = 0, dMax = 0;
          for (const cote of [Math.PI / 2 + 0.5, -Math.PI / 2 - 0.5]) {
            CL.teleporter(R.x[k], R.z[k], Math.atan2(R.x[k + 1] - R.x[k], R.z[k + 1] - R.z[k]) + cote); CL.step(5);
            CL.ctrl.kx = 0; CL.ctrl.ky = -1;
            for (let n = 0; n < 240; n++) { CL.step(1); ecartSol = Math.max(ecartSol, Math.abs(CL.tr.pos.y - CL.relief.sol(CL.tr.pos.x, CL.tr.pos.z))); }
            CL.ctrl.ky = 0; CL.step(30);
            dMax = Math.max(dMax, CL.relief.procheRoute(CL.tr.pos.x, CL.tr.pos.z, 200).d);
          }
          const q = { d: dMax };
          log.push(['hors de la route, on roule dans l\'herbe (' + q.d.toFixed(0) + ' m de l\'axe), posé sur la pente (' + (ecartSol * 100).toFixed(0) + ' cm)', q.d > CL.relief.LARGE + 6 && ecartSol < 0.5]);
        }
        log.push([genre + ' : descendu', descendre()]);
        if (genre === 'van') {
          // à pied, contre une maison de la route du château (tournée de biais) : on ne la traverse pas
          const M = J.lieux.maisonsRoute[3], vx = Math.sin(M.rot), vz = Math.cos(M.rot);
          J.joueur.placer(M.x + vx * (M.d / 2 + 3), M.z + vz * (M.d / 2 + 3), M.rot + Math.PI); CL.step(5);
          CL.ctrl.ky = -1; CL.step(240); CL.ctrl.ky = 0; CL.step(5);
          const dx = J.joueur.pos.x - M.x, dz = J.joueur.pos.z - M.z, prof = dx * vx + dz * vz;
          log.push(['à pied, une maison de la route du château arrête (' + J.lieux.maisonsRoute.length + ' maisons ; ' + prof.toFixed(2) + ' m de son centre)', J.lieux.maisonsRoute.length >= 8 && prof > M.d / 2 + 0.2]);
        }
      }
      // à pied sur la pente : les pieds sur le sol
      { const k = 250; J.joueur.placer(R.x[k], R.z[k], Math.atan2(R.x[k + 1] - R.x[k], R.z[k + 1] - R.z[k])); CL.step(3);
        let e = 0; CL.ctrl.ky = -1; for (let n = 0; n < 180; n++) { CL.step(1); e = Math.max(e, Math.abs(J.joueur.m.groupe.position.y - sol(J.joueur.pos.x, J.joueur.pos.z))); } CL.ctrl.ky = 0;
        log.push(['à pied dans la montée, les pieds sur le sol (' + (e * 100).toFixed(0) + ' cm), y compris en montant (' + J.joueur.pos.y.toFixed(1) + ' m)', e < 0.02 && J.joueur.pos.y > 5]); }
      // une voiture (mode WTF : celle d'en face) : frein à main dans un virage, puis on tient la glisse au volant
      { J.basculerWtf(); const g = CL.GAREES[0]; J.joueur.placer(g.x + 2.2, g.z, -Math.PI / 2); CL.step(5); CL.agir(); CL.finirGeste(); CL.step(5);
        // (départ assez à l'ouest : la glisse finit dans l'herbe, avant les rangs du Clos qui la freineraient)
        // (la route dégagée : c'est la tenue de route qu'on mesure, pas la circulation ; une voiture ou un cycliste au point de
        // départ, selon le moment, empêchait de prendre de la vitesse)
        for (const w of CL.voitures()) w.x = w.sens > 0 ? 330 : -330;
        for (const c of CL.velos.cyclistes) if (c.etat === 'roule' && Math.abs(c.z - 10) < 8 && c.x > -260 && c.x < 0) { c.actif = c.present = false; c.x = c.z = 1e5; if (c.m) c.m.groupe.visible = false; }
        CL.teleporter(-185, 11.7, Math.PI / 2); CL.step(5);
        CL.ctrl.ky = -1; for (let k = 0; k < 400 && CL.tr.v < 17; k++) CL.step(1);
        let tenue = 0, bmax = 0, vmin = 99;
        // (mesuré jusqu'au premier choc : la glisse peut finir contre un mur ou un cycliste, selon l'endroit où elle mène ;
        // c'est la tenue de route qu'on vérifie, et elle doit tenir 2,5 s au moins avant. Un cycliste sur le chemin compte
        // comme un choc : il saute de côté, ou la voiture pousse son vélo couché, velos.js, et ne s'arrête plus dessus)
        const cyclistes = () => CL.velos.cyclistes.reduce((a, c) => a + (c.sauts || 0), 0) + CL.velos.pousses;
        let cy0 = -1;
        // (le décor retiré le temps de la glisse, murs, panneaux et rangs de vigne : la tenue de route du 01/12/2026,
        // vehicules.js, tient une glisse plus régulière, sur un arc qui frôle à 2,8 s le panneau au bord de l'allée du
        // domaine, et un frôlement efface la vitesse de côté sans compter comme un choc ; banc derive)
        CL.col.resoudre = () => false; CL.col.rangs = () => false;
        // (depuis le 09/12/2026, c'est le joueur qui contre-braque : celui du banc contre, au stick, qui vise 30 degrés ; il
        // voit la glisse un dixième de seconde en retard et la prolonge d'autant, pointe les roues vers où va la voiture,
        // d'autant plus vers l'extérieur que la glisse s'ouvre vite, corrige vers la cible, dose l'accélérateur ; mesurée de
        // 2 à 5 s, la glisse rattrapée d'abord)
        const K = CL.ctrl, DEG = 180 / Math.PI, vus = []; let vit = 0, I = 0;
        for (let k = 0; k < 300; k++) {
          const tr = CL.tr, beta = Math.atan2(tr.vT, Math.max(1, Math.abs(tr.v))), T = k / 60;
          vus.push(beta * DEG); const j = Math.max(0, vus.length - 7), vu = vus[j], vu1 = vus[Math.max(0, j - 1)]; vit += ((vu1 - vu) * 60 - vit) * 0.25;
          const e = (30 + vu - vit * 0.1) / DEG; I = Math.max(-0.3, Math.min(0.3, I + 0.8 * e / 60));
          const d = vu / DEG - vit * 0.1 / DEG + 0.5 * e + I - 0.2 * vit / DEG, u = Math.max(-1, Math.min(1, d < 0 ? d / 0.75 : d / 0.35));
          const g = Math.max(0, Math.min(1, 0.5 + 0.08 * (30 + vu - vit * 0.1) - 0.02 * vit));
          K.clav.x = K.clav.y = 0; K.clav.fm = false;
          if (T < 0.45) { K.pad.x = -1; K.pad.y = -1; K.pad.fm = true; } else { K.pad.x = -u; K.pad.y = -g; K.pad.fm = false; }
          K.combiner(); CL.step(1);
          if (T > 1.5 && cy0 < 0) cy0 = cyclistes();
          if (T > 1.5 && (tr.chocVu > 0.15 || cyclistes() !== cy0)) break;
          if (T > 2) { if (Math.abs(beta) > 0.3) tenue += 1 / 60; vmin = Math.min(vmin, tr.v); }
          bmax = Math.max(bmax, Math.abs(beta));
        }
        delete CL.col.resoudre; delete CL.col.rangs;
        K.pad.x = K.pad.y = 0; K.pad.fm = false; K.combiner();
        log.push(['en voiture, la glisse se tient à l\'accélérateur, au stick (' + tenue.toFixed(1) + ' s sur 3, à ' + vmin.toFixed(1) + ' m/s au moins), sans tête-à-queue (' + (bmax * 57.3).toFixed(0) + ' degrés au plus)', tenue > 2.2 && vmin > 5 && bmax < 1.3]); }
    } catch (e) { log.push(['scénario interrompu : ' + e.message, false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await capture('fin');
}

if (scenario === 'derive') {
  // La tenue de route (Teddy, 01/12/2026 : « tu vas améliorer le drift et le rendre beaucoup plus réaliste. là, quand je
  // hit le brake, ça part à 90 degré trop vite, efface le paramètrage et recommence » ; vehicules.js) : une voiture lancée sur
  // la départementale ; le cap et l'angle de glisse de l'arrière, image par image. Le frein à main, volant braqué, à 8, 15 et
  // 20 m/s : l'arrière part en douceur (moins de 15 degrés à 0,25 s, 45 jamais avant 0,7 s, jamais plus de 32 degrés en un
  // quart de seconde), l'ESP coupé (Teddy, 09/12/2026 : « ESP coupé en glisse ») ; tout droit : il reste droit et ralentit ;
  // le frein seul tout droit : ni glisse ni trace (l'ABS) ; le frein à fond dans un virage : l'arrière rentre un peu, l'ESP
  // en service le tient ; un survirage franc (l'arrière poussé à 12 puis à 22 degrés) : l'ESP le rattrape sous le seuil, se
  // coupe au-delà ; contre-braquer à temps (le joueur : la voiture ne contre-braque plus d'elle-même, Teddy, 09/12/2026 :
  // « pour le drift, tu vas pas contrebraquer automatiquement, tu vas laisser le jouer faire. ») : il se redresse ; tout
  // lâcher : la voiture tourne et s'arrête, sans toupie ; la glisse tenue à l'accélérateur (le joueur du banc contre, au
  // stick, sur l'asphalte, le gravier et l'herbe ; au clavier, en tapant les flèches ; au doigt, le geste du frein à main
  // puis le doigt de côté) ; le van glisse, le tracteur à peine ; ce que coûte un pas ; des captures en pleine glisse et les
  // traces de pneus. (Le car, qui ne glisse jamais : le banc hors navigateur de la tenue de route, dans le compte rendu du
  // lot du 01/12/2026.)
  const r = await ev(() => {
    const J = CL.jeu, K = CL.ctrl, log = [], courbes = [], DEG = 180 / Math.PI;
    const ang = x => { while (x > Math.PI) x -= 2 * Math.PI; while (x < -Math.PI) x += 2 * Math.PI; return x; };
    // (la route dégagée : c'est la tenue de route qu'on mesure, pas la circulation)
    const degager = () => {
      for (const w of CL.voitures()) w.x = w.sens > 0 ? 330 : -330;
      for (const c of CL.velos.cyclistes) if (c.etat === 'roule' && Math.abs(c.z - 10) < 60 && c.x > -300 && c.x < -40) { c.actif = c.present = false; c.x = c.z = 1e5; if (c.m) c.m.groupe.visible = false; }
    };
    // les entrées par leur vrai chemin (controles.js) : le clavier (ky -1 : accélérer, +1 : freiner ; kx -1 : à gauche ; fm :
    // espace), la manette (le stick kx, la gâchette ky, en continu), le doigt (jx, jy : le manche, repère écran)
    const clavier = (ky, kx, fm) => { K.id = null; K.jx = K.jy = 0; K.pad.x = K.pad.y = 0; K.pad.fm = false; K.clav.x = kx; K.clav.y = ky; K.clav.fm = !!fm; K.combiner(); };
    const manette = (ky, kx) => { K.id = null; K.jx = K.jy = 0; K.clav.x = K.clav.y = 0; K.clav.fm = false; K.pad.x = kx; K.pad.y = ky; K.pad.fm = false; K.combiner(); };
    const doigt = (jx, jy) => { K.clav.x = K.clav.y = 0; K.clav.fm = false; K.pad.x = K.pad.y = 0; K.pad.fm = false; K.combiner(); K.id = 7; K.jx = jx; K.jy = jy; };
    // (au doigt : le volant u, -1..1, positif à gauche, d'après la zone morte et la courbe de main.js, conduire)
    const doigtVolant = (u, jy) => doigt(Math.abs(u) < 0.005 ? 0 : -Math.sign(u) * (0.2 + 0.8 * Math.pow(Math.min(1, Math.abs(u)), 1 / 1.2)), jy);
    const lacher = () => clavier(0, 0, false);
    const betaDe = tr => Math.atan2(tr.vT, Math.max(1, Math.abs(tr.v)));
    // le joueur du banc contre (c'est lui qui contre-braque) : il voit la glisse un dixième de seconde en retard et la
    // prolonge d'autant ; les roues vers où va la voiture, d'autant plus vers l'extérieur que la glisse s'ouvre vite,
    // corrigées vers la glisse voulue (cible, degrés) ; l'accélérateur dosé ; rend le volant u (-1..1, positif à gauche),
    // l'accélérateur g (0..1), l'angle des roues voulu d (rad) et les roues qu'il voit (degrés)
    const joueur = cible => { const vus = [], ro = []; let vit = 0, I = 0; return (b, tr) => {
      vus.push(b * DEG); ro.push(tr.braq * DEG);
      const j = Math.max(0, vus.length - 7), vu = vus[j], vu1 = vus[Math.max(0, j - 1)];
      vit += ((vu1 - vu) * 60 - vit) * 0.25;
      const e = (cible + vu - vit * 0.1) / DEG; I = Math.max(-0.3, Math.min(0.3, I + 0.8 * e / 60));
      const d = vu / DEG - vit * 0.1 / DEG + 0.5 * e + I - 0.2 * vit / DEG;
      const g = Math.max(0, Math.min(1, 0.5 + 0.08 * (cible + vu - vit * 0.1) - 0.02 * vit));
      return { u: Math.max(-1, Math.min(1, d < 0 ? d / 0.75 : d / 0.35)), g, d, roues: ro[j] };
    }; };
    // un essai : lancé à v0 vers l'est sur sa file, une demi-seconde droit devant, puis cmd(t, beta, tr) pose les commandes
    // (t en s ; beta : l'angle de glisse de l'arrière, rad) ; sol : la nature du sol imposée (l'asphalte d'abord : une
    // glisse qui sort de la route ne change pas d'adhérence en chemin) ; arrêté au premier choc
    const essai = (nom, v0, cmd, T, sol = 'asphalte') => {
      degager(); lacher(); J.minutes = 13 * 60;
      CL.teleporter(-185, 11.7, Math.PI / 2); CL.step(2);
      const tr = CL.tr; tr.v = v0; tr.pedale = 0.3;
      for (let k = 0; k < 30; k++) { clavier(tr.v < v0 ? -1 : 0, 0, false); if (sol) tr.sol = sol; CL.step(1); tr.v = v0; }
      const h0 = tr.h, C = { nom, t: [], cap: [], beta: [], v: [], glisse: [], esp: [], coupe: [], r: [], choc: false };
      // (le décor retiré le temps de l'essai, murs, panneaux et rangs de vigne : une glisse tenue court 60 m, et le moindre
      // frôlement, un panneau au bord de l'allée du domaine, efface la vitesse de côté ; on mesure la tenue de route)
      // (et les chocs entre véhicules : une glisse tenue tourne loin, jusqu'au tracteur et au van du domaine)
      const majC = CL.chocs.maj; CL.col.resoudre = () => false; CL.col.rangs = () => false; CL.mobilier.heurter = () => 0; tr.heurter = () => false; CL.chocs.maj = () => {};
      try {
        for (let k = 0; k <= T * 60; k++) {
          cmd(k / 60, betaDe(tr), tr);
          if (sol) tr.sol = sol;
          CL.step(1);
          if (tr.chocVu > 0.15 || tr.frotte > 0.5) { C.choc = k / 60; break; }
          C.t.push(k / 60); C.cap.push(ang(tr.h - h0) * DEG); C.beta.push(betaDe(tr) * DEG); C.v.push(tr.v); C.glisse.push(tr.glisse);
          C.esp.push(tr.esp); C.coupe.push(tr.coupe); C.r.push(tr.lacet * DEG);
        }
      } finally { delete CL.col.resoudre; delete CL.col.rangs; delete CL.mobilier.heurter; delete tr.heurter; CL.chocs.maj = majC; }
      lacher(); CL.step(1);
      courbes.push(C);
      return C;
    };
    const cap = (C, t) => { const i = Math.min(C.t.length - 1, Math.round(t * 60)); return Math.abs(C.cap[i]); };
    const dans = (C, L, t0 = 0, t1 = 99) => C[L].filter((b, i) => C.t[i] >= t0 && C.t[i] <= t1);
    const bmax = (C, t0 = 0, t1 = 99) => Math.max(0, ...dans(C, 'beta', t0, t1).map(Math.abs));
    // le plus grand pas de cap en un quart de seconde, lancé (une glisse qui « part d'un coup »)
    const saut = C => { let m = 0; for (let i = 15; i < C.cap.length; i++) if (C.v[i] > 5) m = Math.max(m, Math.abs(C.cap[i] - C.cap[i - 15])); return m; };
    const quand = (C, d) => { const i = C.cap.findIndex(c => Math.abs(c) >= d); return i < 0 ? 99 : C.t[i]; };
    const fmt = C => [0.25, 0.5, 0.75, 1, 1.5].filter(t => t <= C.t[C.t.length - 1]).map(t => t + ' s ' + cap(C, t).toFixed(0) + '°').join(', ');
    const choc = C => (C.choc !== false ? ' (un choc à ' + C.choc.toFixed(2) + ' s)' : '');
    const f1 = x => x.toFixed(1), f0 = x => x.toFixed(0);
    try {
      CL.jouer(); CL.step(30);
      // une voiture (mode WTF : une voiture garée, prise d'un coup, comme le banc chateau)
      J.basculerWtf(); const g = CL.GAREES[0]; J.joueur.placer(g.x + 2.2, g.z, -Math.PI / 2); CL.step(5); CL.agir(); CL.finirGeste(); CL.step(5);
      log.push(['au volant d\'une voiture', J.auVolant && J.veh && J.veh.genre === 'voiture']);
      // le frein à main, volant à fond (espace et la flèche de gauche, tenus), sans gaz : l'arrière part en douceur, l'ESP
      // coupé dès le frein à main, il ne freine aucune roue et ne coupe pas les gaz. (Le quart de seconde le plus vif : 29 et
      // 30 degrés à 15 et 20 m/s avant le 09/12/2026, 32 et 33 depuis : la poussée qui ramenait l'arrière au-delà de 40
      // degrés de glisse est retirée, le joueur tient tout pour partir en tête-à-queue ; 45 degrés toujours à 0,78 s.)
      for (const v0 of [8, 15, 20]) {
        const C = essai('frein à main et volant, ' + v0 + ' m/s', v0, () => clavier(0, -1, true), 2), t45 = quand(C, 45);
        const esp = Math.max(...dans(C, 'esp', 0.05)), coupe = Math.max(...dans(C, 'coupe', 0.05));
        log.push(['frein à main et volant à fond à ' + v0 + ' m/s : ' + fmt(C) + ' ; 45 degrés à ' + (t45 < 99 ? t45.toFixed(2) + ' s' : 'jamais') + ' ; au plus ' + saut(C).toFixed(0) + ' degrés en un quart de seconde ; l\'ESP à ' + f1(esp) + ', ' + f1(coupe) + ' de son action' + choc(C),
          C.t.length > 60 && cap(C, 0.25) < 15 && cap(C, 0.5) <= 35 && (v0 < 10 || cap(C, 0.5) >= 10) && t45 >= 0.7 && saut(C) <= 34 && esp === 0 && coupe < 0.01]);
      }
      // tout droit, le frein à main seul : il reste droit, ralentit, les roues bloquées laissent leurs traces
      { const C = essai('frein à main tout droit', 15, () => clavier(0, 0, true), 2), dev = Math.max(...C.cap.map(Math.abs));
        log.push(['frein à main tout droit à 15 m/s : droit (' + dev.toFixed(1) + ' degrés), l\'arrière dans l\'axe (' + bmax(C).toFixed(1) + '), ralenti (' + C.v[C.v.length - 1].toFixed(1) + ' m/s à 2 s), les roues bloquées marquent (glisse ' + Math.max(...C.glisse).toFixed(2) + ')' + choc(C),
          C.choc === false && dev < 5 && bmax(C) < 5 && C.v[C.v.length - 1] < 9 && Math.max(...C.glisse) > 0.5]); }
      // tout droit, le frein seul (la flèche du bas) : ni glisse ni trace, l'ABS
      { const C = essai('frein tout droit', 15, () => clavier(1, 0, false), 2), dev = Math.max(...C.cap.map(Math.abs));
        log.push(['frein seul tout droit à 15 m/s : droit (' + dev.toFixed(1) + ' degrés), sans glisse (' + bmax(C).toFixed(1) + ' degrés, traces ' + Math.max(...C.glisse).toFixed(2) + '), arrêté (' + C.v[C.v.length - 1].toFixed(1) + ' m/s)',
          dev < 1 && bmax(C) < 1 && Math.max(...C.glisse) < 0.18 && Math.abs(C.v[C.v.length - 1]) < 0.5]); }
      // un virage à gauche tenu une seconde, puis le frein à fond, le volant gardé : l'arrière rentre un peu, l'ESP reste en
      // service (sous son seuil, 17 degrés pour une voiture) et le tient
      { const C = essai('frein dans un virage', 15, (t, b, tr) => clavier(t < 1 ? (tr.v < 15 ? -1 : 0) : 1, -1, false), 2.5), apres = Math.abs(C.cap[C.cap.length - 1] - C.cap[60]);
        const espMin = Math.min(...dans(C, 'esp', 1)), coupe = Math.max(...dans(C, 'coupe', 1));
        log.push(['frein à fond dans un virage à 15 m/s : l\'arrière rentre de ' + bmax(C, 1).toFixed(0) + ' degrés au plus, ' + apres.toFixed(0) + ' degrés de cap jusqu\'à l\'arrêt ; l\'ESP en service (' + f1(espMin) + ' au moins), il agit (' + f1(coupe) + ' au plus)' + choc(C),
          C.t.length > 90 && bmax(C, 1) < 16 && apres < 90 && espMin === 1 && coupe > 0.05]); }
      // un survirage franc dans un virage tenu (la flèche de gauche, l'accélérateur doux) : l'arrière poussé d'un coup à 12
      // degrés (un cahot), l'ESP en service le rattrape ; à 22 (au-delà de son seuil), il se coupe : le volant tenu dans le
      // virage, la voiture part (mesuré)
      for (const deg of [12, 22]) {
        const C = essai('survirage à ' + deg + ' degrés', 13, (t, b, tr) => {
          if (Math.round(t * 60) === 48) tr.vT = -tr.v * Math.tan(deg / DEG);
          clavier(tr.v < 13 ? -0.4 : 0, -1, false);
        }, 2.3);
        const espMin = Math.min(...dans(C, 'esp', 0.8)), coupe = Math.max(...dans(C, 'coupe', 0.8)), coupeAp = Math.max(...dans(C, 'coupe', 0.85)), b1 = bmax(C, 1.8);
        if (deg === 12) log.push(['l\'arrière poussé à 12 degrés dans un virage : l\'ESP en service (' + f1(espMin) + ' au moins), il agit (' + f1(coupe) + '), la glisse revient à ' + f1(b1) + ' degrés une seconde après' + choc(C),
          espMin === 1 && coupe > 0.05 && b1 < 6]);
        else log.push(['l\'arrière poussé à 22 degrés, le volant tenu dans le virage : l\'ESP coupé (' + f1(espMin) + '), aucune action (' + f1(coupeAp) + '), la glisse jusqu\'à ' + f0(bmax(C, 0.8)) + ' degrés, la voiture tourne de ' + f0(Math.abs(C.cap[C.cap.length - 1] - C.cap[48])) + ' degrés en 1,5 s' + choc(C),
          espMin === 0 && coupeAp < 0.01]);
      }
      // frein à main 0,5 s, puis contre-braquer à temps (le joueur au clavier du banc contre : il voit la glisse avec 0,13 s
      // de retard, l'anticipe d'un quart de seconde, la flèche de droite tant qu'elle dépasse 4 degrés), le pied levé
      { const vus = []; let vit = 0;
        const C = essai('contre-braquer', 15, (t, b) => {
          vus.push(-b * DEG); const j = Math.max(0, vus.length - 9), a = vus[j], a1 = vus[Math.max(0, j - 1)]; vit += ((a - a1) * 60 - vit) * 0.25;
          if (t < 0.5) return clavier(0, -1, true);
          const p = a + vit * 0.25; clavier(0, p > 4 ? 1 : p < -4 ? -1 : 0, false);
        }, 2.5);
        const autre = Math.max(0, ...dans(C, 'beta', 0.5));
        log.push(['frein à main 0,5 s puis contre-braquer à temps : redressé (' + bmax(C, 1.5).toFixed(1) + ' degrés après 1,5 s ; au plus ' + bmax(C, 0, 1.5).toFixed(0) + ' avant), de l\'autre côté ' + autre.toFixed(1) + ' degrés' + choc(C),
          C.t.length > 120 && bmax(C, 1.5) < 6 && autre < 8]); }
      // frein à main 0,5 s, puis tout lâché : la voiture n'est plus redressée par personne ; elle tourne, glisse, s'arrête
      // (mesuré : ni toupie ni vitesse qui monte)
      { const C = essai('tout lâcher', 15, t => clavier(0, t < 0.5 ? -1 : 0, t < 0.5), 3.5), rFin = Math.abs(C.r[C.r.length - 1]);
        log.push(['frein à main 0,5 s puis tout lâché : la glisse jusqu\'à ' + f0(bmax(C)) + ' degrés, la voiture tourne de ' + f0(cap(C, 3.5)) + ' degrés et s\'arrête (' + f1(C.v[C.v.length - 1]) + ' m/s, ' + f1(rFin) + ' degrés/s à 3,5 s)' + choc(C),
          C.choc === false && cap(C, 3.5) < 180 && rFin < 2 && Math.abs(C.v[C.v.length - 1]) < 3 && Math.max(...C.v) <= 15.01]); }
      // la glisse tenue à l'accélérateur, au stick (le joueur, qui vise 30 degrés) : 0,45 s de frein à main, puis le joueur ;
      // mesurée de 2 à 5 s, sur l'asphalte, le gravier et l'herbe
      for (const sol of ['asphalte', 'gravier', 'herbe']) {
        let tenue = 0, vmin = 99; const jr = joueur(30);
        const C = essai('glisse tenue, ' + sol, 17, (t, b, tr) => {
          const c = jr(b, tr);
          if (t < 0.45) clavier(-1, -1, true); else manette(-c.g, -c.u);
          if (t > 2) { if (Math.abs(b) > 0.3) tenue += 1 / 60; vmin = Math.min(vmin, tr.v); }
        }, 5, sol);
        log.push(['la glisse se tient à l\'accélérateur, au stick (' + sol + ') : ' + tenue.toFixed(1) + ' s sur 3 au-delà de 17 degrés, à ' + vmin.toFixed(1) + ' m/s au moins, ' + bmax(C).toFixed(0) + ' degrés au plus, ' + bmax(C, 2).toFixed(0) + ' après 2 s' + choc(C),
          tenue > 2.2 && vmin > 5 && bmax(C) < 60]);
      }
      // au clavier, en tapant les flèches (le même joueur : la flèche qu'il faut tant que les roues sont à plus de 4 degrés
      // de celles qu'il veut ; l'accélérateur au-delà de la mi-course)
      { let tenue = 0; const jr = joueur(30);
        const C = essai('glisse au clavier', 16, (t, b, tr) => {
          const c = jr(b, tr), x = c.d * DEG - c.roues;
          if (t < 0.4) clavier(-1, -1, true); else clavier(c.g > 0.5 ? -1 : 0, x > 4 ? -1 : x < -4 ? 1 : 0, false);
          if (t > 2 && Math.abs(b) > 0.3) tenue += 1 / 60;
        }, 5);
        log.push(['au clavier, en tapant les flèches : la glisse tenue ' + tenue.toFixed(1) + ' s sur 3 au-delà de 17 degrés, ' + bmax(C).toFixed(0) + ' degrés au plus' + choc(C), tenue > 1.8 && bmax(C) < 60]); }
      // au doigt : le geste du frein à main (vers le bas et sur le côté, lancé), puis le doigt de côté et vers le haut (le même
      // joueur : le doigt de côté règle les roues, poussé vers le haut il tient l'accélérateur)
      { let tenue = 0; const jr = joueur(30);
        const C = essai('glisse au doigt', 15, (t, b, tr) => {
          const c = jr(b, tr);
          if (t < 0.4) doigt(-0.8, 0.8); else doigtVolant(c.u, -0.6);
          if (t > 2 && Math.abs(b) > 0.3) tenue += 1 / 60;
        }, 5);
        log.push(['au doigt : le frein à main au geste, puis le doigt de côté : ' + bmax(C).toFixed(0) + ' degrés au plus, la glisse tenue ' + tenue.toFixed(1) + ' s sur 3' + choc(C), bmax(C) > 15 && bmax(C) < 60 && tenue > 1.8]); }
      // ce que coûte la tenue de route : un pas d'image (quatre pas de 1/240 s), lancé en glisse
      { const tr = CL.tr; CL.teleporter(-185, 11.7, Math.PI / 2); tr.v = 15;
        const N = 3000, t0 = performance.now();
        for (let i = 0; i < N; i++) { if (i % 300 === 0) { tr.placer(-185, 11.7, Math.PI / 2); tr.v = 15; } tr.update(1 / 60, 1, 1, CL.col, CL.autos, i / 60, i % 300 < 25 ? 1 : 0); }
        const us = (performance.now() - t0) / N * 1000;
        log.push(['un pas d\'image de la conduite (tenue de route comprise) : ' + us.toFixed(1) + ' µs', us < 60]); }
      // le van glisse (un peu moins qu'une voiture), le tracteur à peine (l'angle de glisse compté lancé, au-dessus de
      // 5 m/s : presque arrêté, il ne veut plus rien dire)
      lacher(); CL.tr.v = 0; CL.step(5); CL.agir(); CL.finirGeste(); CL.step(5);
      const bLance = C => Math.max(0, ...C.beta.filter((b, i) => C.v[i] > 5).map(Math.abs));
      for (const [genre, v0, min, max] of [['van', 15, 10, 70], ['tracteur', 8, 0, 10]]) {
        if (!CL.remonter(genre)) { log.push([genre + ' : remonté', false]); continue; }
        const C = essai('frein à main et volant (' + genre + '), ' + v0 + ' m/s', v0, () => clavier(0, -1, true), 2);
        log.push([genre + ', frein à main et volant à fond à ' + v0 + ' m/s : ' + fmt(C) + ', l\'arrière à ' + bLance(C).toFixed(0) + ' degrés au plus, lancé ; au plus ' + saut(C).toFixed(0) + ' degrés de cap en un quart de seconde' + choc(C),
          C.t.length > 60 && bLance(C) >= min && bLance(C) <= max && cap(C, 0.25) < 15 && saut(C) <= 34]);
        lacher(); CL.tr.v = 0; CL.step(5); CL.agir(); CL.finirGeste(); CL.step(5);
      }
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    lacher();
    // les courbes, tous les dixièmes de seconde : t, cap, angle de glisse de l'arrière, vitesse, l'ESP
    const tab = courbes.map(C => C.nom + (C.choc !== false ? ' (choc à ' + C.choc.toFixed(2) + ' s)' : '') + '\n    ' + C.t.map((t, i) => (i % 6 ? '' : t.toFixed(1) + ' s ' + C.cap[i].toFixed(0) + '°/' + C.beta[i].toFixed(0) + '° ' + C.v[i].toFixed(1) + ' esp' + C.esp[i].toFixed(1) + '/' + C.coupe[i].toFixed(2))).filter(Boolean).join(' | '));
    return { log, tab };
  });
  for (const [msg, c] of r.log) ok(c, msg);
  console.log('courbes (temps, cap depuis le départ / angle de glisse de l\'arrière, vitesse en m/s, l\'ESP en service / son action) :\n  ' + r.tab.join('\n  '));
  // des captures : en pleine glisse, tenue par le joueur au stick (la caméra du jeu, qui suit à moitié la direction où
  // l'on glisse), puis les traces de pneus vues de haut et de côté
  await ev(() => {
    const J = CL.jeu, K = CL.ctrl, DEG = 180 / Math.PI;
    if (!(J.auVolant && J.veh.genre === 'voiture')) { const g = CL.GAREES[0]; J.joueur.placer(g.x + 2.2, g.z, -Math.PI / 2); CL.step(5); CL.agir(); CL.finirGeste(); CL.step(5); }
    for (const w of CL.voitures()) w.x = w.sens > 0 ? 330 : -330;
    CL.col.resoudre = () => false; CL.col.rangs = () => false; // (le décor retiré, comme pour les essais)
    const cl = (ky, kx, fm) => { K.id = null; K.pad.x = K.pad.y = 0; K.clav.x = kx; K.clav.y = ky; K.clav.fm = !!fm; K.combiner(); };
    const pad = (ky, kx) => { K.id = null; K.clav.x = K.clav.y = 0; K.clav.fm = false; K.pad.x = kx; K.pad.y = ky; K.combiner(); };
    J.minutes = 13 * 60; CL.teleporter(-185, 11.7, Math.PI / 2); CL.step(2); CL.tr.v = 17; CL.tr.pedale = 0.3;
    for (let k = 0; k < 30; k++) { cl(-1, 0, false); CL.step(1); CL.tr.v = 17; }
    // (le joueur du banc contre, le même que pour les essais, sans le retard : la capture n'est pas une mesure)
    let I = 0, b0 = 0, vit = 0;
    window.__glisse = () => {
      const b = Math.atan2(CL.tr.vT, Math.max(1, Math.abs(CL.tr.v))) * DEG; vit += ((b0 - b) * 60 - vit) * 0.25; b0 = b;
      const e = (30 + b - vit * 0.1) / DEG; I = Math.max(-0.3, Math.min(0.3, I + 0.8 * e / 60));
      const d = b / DEG - vit * 0.1 / DEG + 0.5 * e + I - 0.2 * vit / DEG, u = Math.max(-1, Math.min(1, d < 0 ? d / 0.75 : d / 0.35));
      pad(-Math.max(0, Math.min(1, 0.5 + 0.08 * (30 + b - vit * 0.1) - 0.02 * vit)), -u); CL.step(1);
    };
    for (let k = 0; k < 27; k++) { cl(-1, -1, true); CL.step(1); }
    for (let k = 0; k < 130; k++) window.__glisse();
  });
  await capture('glisse');
  await ev(() => { for (let k = 0; k < 30; k++) window.__glisse(); });
  await capture('glisse-2');
  await ev(() => { const K = CL.ctrl; K.pad.x = K.pad.y = 0; K.clav.x = 0; K.clav.y = 1; K.combiner(); CL.step(60); K.clav.y = 0; K.combiner(); const p = CL.tr.pos; CL.photo(p.x - 14, 26, p.z + 10, p.x - 14, 0, p.z + 9.9); CL.step(1); });
  await capture('traces-dessus');
  await ev(() => { const p = CL.tr.pos; CL.photo(p.x - 30, 5, p.z + 16, p.x - 12, 0.5, p.z + 4); CL.step(1); });
  await capture('traces-cote');
  await ev(() => { CL.photo(); delete CL.col.resoudre; delete CL.col.rangs; delete window.__glisse; });
}

if (scenario === 'contre') {
  // Le contre-braquage laissé au joueur (Teddy, 09/12/2026 : « pour le drift, tu vas pas contrebraquer automatiquement, tu
  // vas laisser le jouer faire. » ; vehicules.js, Tracteur.pas, la direction ; main.js, conduire et auClavier ; pilote.js).
  // Une voiture lancée à 15 m/s sur la départementale, le frein à main et la flèche de gauche une demi-seconde (l'arrière part
  // à droite, vers 30 degrés), puis un joueur, par le vrai chemin des entrées (controles.js : les flèches du clavier, tout ou
  // rien ; le stick de la manette ; le manche du doigt), qui voit l'angle avec un temps de réaction (0,13 s au clavier, 0,1 s
  // au stick et au doigt). On vérifie : les commandes au neutre, les roues avant droites dans l'axe de la caisse, au clavier,
  // au stick et au doigt posé (la conduite assistée ne prend pas la main), la glisse grande ouverte ; le stick tenu, l'angle
  // des roues ne bouge pas pendant que la glisse se referme ; rattraper au clavier à temps (une glisse de 20 à 30 degrés),
  // trop tard, trop longtemps (ce qui arrive, mesuré) ; tout lâcher (mesuré) ; la glisse tenue à 30 et 40 degrés au stick,
  // à 30 au doigt, puis redressée ; au clavier, une glisse posée tenue ; une petite glisse de 5 degrés ; aucune toupie, aucune
  // vitesse qui s'emballe ; des captures en plein contre-braquage. (COURBES=1 : les courbes ; HTML= une autre page.)
  const r = await ev(() => {
    const J = CL.jeu, C = CL.ctrl, log = [], courbes = [], DEG = 180 / Math.PI;
    const ang = x => { while (x > Math.PI) x -= 2 * Math.PI; while (x < -Math.PI) x += 2 * Math.PI; return x; };
    const degager = () => {
      for (const w of CL.voitures()) w.x = w.sens > 0 ? 330 : -330;
      for (const c of CL.velos.cyclistes) if (c.etat === 'roule' && Math.abs(c.z - 10) < 60 && c.x > -300 && c.x < -40) { c.actif = c.present = false; c.x = c.z = 1e5; if (c.m) c.m.groupe.visible = false; }
    };
    // les entrées par leur vrai chemin : le clavier (x -1 : flèche de gauche ; y -1 : flèche du haut, accélérer ; fm : espace),
    // la manette (le stick : x ; la gâchette d'accélérateur : y -1), le doigt (le manche : jx, jy, repère écran)
    const clavier = (x, y, fm) => { C.id = null; C.jx = C.jy = 0; C.pad.x = C.pad.y = 0; C.pad.fm = false; C.clav.x = x; C.clav.y = y; C.clav.fm = !!fm; C.combiner(); };
    const manette = (x, y) => { C.id = null; C.jx = C.jy = 0; C.clav.x = C.clav.y = 0; C.clav.fm = false; C.pad.x = x; C.pad.y = y; C.pad.fm = false; C.combiner(); };
    const doigt = (jx, jy) => { C.clav.x = C.clav.y = 0; C.clav.fm = false; C.pad.x = C.pad.y = 0; C.pad.fm = false; C.combiner(); C.id = 7; C.jx = jx; C.jy = jy; };
    // (au doigt : le volant u, -1..1, positif à gauche, d'après la zone morte et la courbe de main.js, conduire)
    const doigtVolant = (u, jy) => doigt(Math.abs(u) < 0.005 ? 0 : -Math.sign(u) * (0.2 + 0.8 * Math.pow(Math.min(1, Math.abs(u)), 1 / 1.2)), jy);
    const lacher = () => clavier(0, 0, false);
    const betaDe = tr => Math.atan2(tr.vT, Math.max(1, Math.abs(tr.v)));
    const T0 = 0.5; // (la fin du frein à main : le joueur prend la main)
    // les bornes de tous les essais : le lacet le plus vif (degrés/s) ; la vitesse au-delà du départ sans accélérateur (m/s,
    // elle ne peut que baisser), au-delà de la vitesse de pointe avec ; un nombre qui n'en est pas un
    const B = { lacet: 0, vSans: -99, vAvec: -99, nan: false };
    // un essai : lancé à 15 m/s vers l'est, une demi-seconde droit devant, T0 de frein à main et de flèche de gauche (gaz : la
    // flèche du haut aussi), puis joueur(t, vu, tr, a, vit, o) pose les commandes (t depuis T0 ; ce que le joueur voit, avec
    // son temps de réaction : vu, l'angle de glisse de l'arrière en degrés, négatif : l'arrière à droite ; a, la glisse vue,
    // positive vers la droite, et vit, sa vitesse en degrés par seconde ; o, la rotation de la voiture r (rad/s), sa vitesse
    // v (m/s), ses roues avant (roues, degrés, par rapport à la caisse))
    const essai = (nom, joueur, T, o = {}) => {
      const v0 = o.v0 ?? 15, retard = o.retard ?? 8;
      degager(); lacher(); J.minutes = 13 * 60;
      CL.teleporter(-185, 11.7, Math.PI / 2); CL.step(2);
      const tr = CL.tr; tr.v = v0; tr.pedale = 0.3;
      for (let k = 0; k < 30; k++) { clavier(0, tr.v < v0 ? -1 : 0, false); tr.sol = 'asphalte'; CL.step(1); tr.v = v0; }
      const h0 = tr.h, R = { nom, t: [], cap: [], beta: [], braq: [], r: [], v: [], esp: [], coupe: [], libre: [], pil: [], choc: false }, vus = [];
      // (le décor retiré, murs, rangs de vigne, poteaux et panneaux, les chocs entre véhicules, et ce qui passe sur la
      // route : on mesure la tenue de route, comme le banc derive)
      const majC = CL.chocs.maj; CL.col.resoudre = () => false; CL.col.rangs = () => false; CL.mobilier.heurter = () => 0; tr.heurter = () => false; CL.chocs.maj = () => {};
      let vit = 0, gaz = false;
      const vus2 = [];
      try {
        for (let k = 0; k <= (T0 + T) * 60; k++) {
          const t = k / 60, b = betaDe(tr) * DEG; vus.push(b); vus2.push({ r: tr.lacet, v: tr.v, roues: tr.braq * DEG });
          const j = Math.max(0, vus.length - 1 - retard), vu = vus[j], vu1 = vus[Math.max(0, j - 1)];
          vit += ((vu1 - vu) * 60 - vit) * 0.25; // (la glisse vue qui change, positive quand elle s'ouvre vers la droite)
          if (t < T0) { if (o.debut) o.debut(t, tr); else clavier(-1, o.gaz ? -1 : 0, true); }
          else joueur(t - T0, vu, tr, -vu, vit, vus2[j]);
          tr.sol = 'asphalte';
          CL.step(1);
          if (tr.chocVu > 0.15 || tr.frotte > 0.5) { R.choc = t; break; }
          R.t.push(t - T0); R.cap.push(ang(tr.h - h0) * DEG); R.beta.push(betaDe(tr) * DEG); R.braq.push(tr.braq * DEG); R.r.push(tr.lacet * DEG); R.v.push(tr.v);
          R.esp.push(tr.esp); R.coupe.push(tr.coupe); R.libre.push(tr.libre); R.pil.push(J.pilote);
          if (tr.pedale > 0.02) gaz = true;
          const V = Math.hypot(tr.v, tr.vT);
          B.lacet = Math.max(B.lacet, Math.abs(tr.lacet) * DEG); if (gaz) B.vAvec = Math.max(B.vAvec, V - tr.T.vmax); else B.vSans = Math.max(B.vSans, V - v0);
          if (!Number.isFinite(tr.v + tr.vT + tr.lacet + tr.h + tr.braq + tr.pos.x + tr.pos.z)) B.nan = true;
        }
      } finally { delete CL.col.resoudre; delete CL.col.rangs; delete CL.mobilier.heurter; delete tr.heurter; CL.chocs.maj = majC; }
      lacher(); C.id = null; CL.step(1);
      courbes.push(R);
      return R;
    };
    const entre = (R, t0, t1) => R.beta.filter((b, i) => R.t[i] >= t0 && R.t[i] <= t1);
    // rattraper (l'arrière part à droite : angle négatif) : rattrapé quand il est revenu à 5 degrés ; le balancier : ce qui
    // part de l'autre côté (positif) ; ce qui reste une seconde après ; le nombre de passages d'un côté à l'autre au-delà de
    // 2 degrés ; le cap à la fin
    const rattrapage = (R, d = 0) => {
      const i = R.t.findIndex((t, k) => t >= d && R.beta[k] > -5), tc = i < 0 ? 99 : R.t[i] - d;
      const L = entre(R, d, 99), pic = -Math.min(0, ...L), autre = Math.max(0, ...L), reste = Math.max(0, ...entre(R, d + tc + 1, 99).map(Math.abs));
      let passages = 0, s = 0;
      for (let k = 0; k < R.t.length; k++) if (R.t[k] >= d && Math.abs(R.beta[k]) > 2) { const sg = Math.sign(R.beta[k]); if (s && sg !== s) passages++; s = sg; }
      return { pic, tc, autre, reste, passages, cap: R.cap[R.cap.length - 1], v: R.v[R.v.length - 1] };
    };
    // une glisse tenue vers cible (degrés), de t0 à t1 : l'écart moyen, le plus bas, le plus haut, le temps à moins de 7 degrés
    const tenue = (R, cible, t0 = 1, t1 = 4) => {
      const L = entre(R, t0, t1).map(b => -b);
      if (L.length < (t1 - t0) * 55) return { ecart: 99, min: 0, max: 0, dans: 0 };
      return { ecart: L.reduce((s, b) => s + Math.abs(b - cible), 0) / L.length, min: Math.min(...L), max: Math.max(...L), dans: L.filter(b => Math.abs(b - cible) < 7).length / 60, duree: t1 - t0 };
    };
    // Le joueur au stick ou au doigt (c'est lui qui contre-braque : la voiture ne le fait plus). Il voit avec retard ce que
    // fait la voiture et le prolonge d'un dixième de seconde ; il pointe les roues avant où va la voiture (la glisse qu'il
    // voit : vu), les tourne d'autant plus vers l'extérieur que la glisse s'ouvre vite (amortir la rotation), et corrige
    // vers la glisse voulue (cible, degrés ; proportionnel et intégral) ; rend l'angle des roues voulu (rad, positif : à
    // gauche, dans le virage). Essayé aussi (09/12/2026) : viser où va l'avant de la voiture (la glisse plus ce que la
    // rotation y ajoute), il tient mal (de 0 à 60 degrés et plus, des tête-à-queue) ; viser où va la voiture, c'est le
    // conseil des moniteurs de pilotage
    const PID = cible => { let I = 0; return (vu, vit) => {
      const b = vu / DEG, e = (cible + vu - vit * 0.1) / DEG;
      I = Math.max(-0.3, Math.min(0.3, I + 0.8 * e / 60));
      return b - vit * 0.1 / DEG + 0.5 * e + I - 0.2 * vit / DEG;
    }; };
    // le volant (-1..1) pour cet angle : 43 degrés de course du côté du contre-braquage, environ 20 de l'autre (lim0 et
    // l'ouverture du frein à main : la course vers l'intérieur du virage n'a pas changé)
    const volant = d => Math.max(-1, Math.min(1, d < 0 ? d / 0.75 : d / 0.35));
    // l'accélérateur du joueur (0..1) : à mi-course, plus quand la glisse est sous la cible, moins quand elle la dépasse ou
    // s'ouvre (au stick, la gâchette se dose ; au doigt, deux crans : poussé vers le haut, ou posé, la croisière)
    const GAZ = cible => (a, vit) => Math.max(0, Math.min(1, 0.5 + 0.08 * (cible - a - vit * 0.1) - 0.02 * vit));
    // Le joueur au clavier qui rattrape à temps : il voit la glisse (a, positive vers la droite) et sa vitesse, et anticipe
    // d'un quart de seconde (p) : la flèche de contre-braquage tant que p dépasse 4 degrés d'un côté, rien entre les deux
    const aTemps = (a, vit) => { const p = a + vit * 0.25; return p > 4 ? 1 : p < -4 ? -1 : 0; };
    // Le joueur au clavier, plus fin : il vise les mêmes roues que le joueur au stick (d, rad), et tape la flèche qu'il faut
    // tant que les roues qu'il voit en sont loin de plus de 4 degrés (lâchées, elles reviennent au milieu)
    const touches = (d, o) => { const x = d * DEG - o.roues; return x > 4 ? -1 : x < -4 ? 1 : 0; };
    const f1 = x => x.toFixed(1), f0 = x => x.toFixed(0);
    const dire = (nom, R, x) => nom + ' : rattrapée en ' + f1(x.tc) + ' s (de ' + f0(x.pic) + ' degrés), de l\'autre côté ' + f1(x.autre) + ' degrés, ' + f1(x.reste) + ' une seconde après, ' + x.passages + ' passage(s) d\'un côté à l\'autre, le cap à ' + f0(x.cap) + ' degrés, ' + f1(x.v) + ' m/s' + (R.choc !== false ? ' (choc à ' + f1(R.choc) + ' s)' : '');
    const direT = (nom, cible, x) => nom + ', la glisse tenue à ' + cible + ' degrés : ' + f1(x.ecart) + ' degrés d\'écart en moyenne, de ' + f0(x.min) + ' à ' + f0(x.max) + ', ' + f1(x.dans) + ' s sur ' + x.duree + ' à moins de 7 degrés';
    try {
      CL.jouer(); CL.step(30);
      J.basculerWtf(); const g = CL.GAREES[0]; J.joueur.placer(g.x + 2.2, g.z, -Math.PI / 2); CL.step(5); CL.agir(); CL.finirGeste(); CL.step(5);
      log.push(['au volant d\'une voiture', J.auVolant && J.veh && J.veh.genre === 'voiture']);

      // 1. au neutre, la glisse grande ouverte : les roues avant droites dans l'axe de la caisse (aucun angle ajouté par le
      // jeu), au clavier, au stick et au doigt posé au milieu (la croisière ; la conduite assistée ne prend pas la main)
      for (const [mode, f] of [['au clavier', () => clavier(0, 0, false)], ['au stick', () => manette(0, 0)], ['au doigt posé au milieu', () => doigt(0, -0.3)]]) {
        const R = essai('neutre, ' + mode, f, 1.2);
        // (après 0,25 s : le volant revient du frein à main, 20 degrés vers l'intérieur, à sa vitesse)
        const I = R.t.map((t, i) => i).filter(i => R.t[i] >= 0.25 && Math.abs(R.beta[i]) > 5), roues = Math.max(...I.map(i => Math.abs(R.braq[i]))), glisse = Math.max(...I.map(i => Math.abs(R.beta[i])));
        const pil = I.some(i => R.pil[i]);
        log.push([mode + ', au neutre en pleine glisse (jusqu\'à ' + f0(glisse) + ' degrés) : les roues avant à ' + roues.toFixed(3) + ' degrés de l\'axe de la caisse au plus' + (mode.includes('doigt') ? ', la conduite assistée ' + (pil ? 'a pris la main' : 'ne prend pas la main') : ''),
          glisse > 25 && roues < 0.001 && !pil]);
      }
      // 2. le stick tenu à demi vers la droite (contre-braquage) : les roues restent où il les met, pendant que la glisse se
      // referme (de la fin du frein à main à l'arrière revenu)
      {
        const R = essai('stick tenu', () => manette(0.5, 0), 1.2);
        const iR = R.beta.findIndex((b, i) => R.t[i] > 0.05 && b > -1), I = R.t.map((t, i) => i).filter(i => R.t[i] >= 0.15 && (iR < 0 || i <= iR));
        const L = I.map(i => R.braq[i]), ecart = L.length ? Math.max(...L) - Math.min(...L) : 99;
        log.push(['le stick tenu à demi vers la droite : les roues à ' + f1(L[0]) + ' degrés, ' + ecart.toFixed(3) + ' degrés de variation pendant que la glisse se referme (de ' + f0(-R.beta[I[0]]) + ' à ' + f0(-R.beta[I[I.length - 1]]) + ' degrés, ' + f1(R.t[I[I.length - 1]] - 0.15) + ' s)',
          L.length > 10 && ecart < 0.001 && Math.abs(L[0] + 0.5 * 0.75 * DEG) < 0.5]);
      }
      // 3. au clavier : rattraper à temps (le joueur anticipe d'un quart de seconde et lâche la flèche avant que l'arrière
      // ne soit revenu), le pied levé ; l'accélérateur gardé, le même joueur (mesuré : les roues arrière patinent, l'ESP
      // coupé, la glisse repart), puis un joueur plus fin qui tape les flèches ; puis trop tard (il lâche quand il voit
      // l'arrière revenu à 4 degrés) et trop longtemps (la flèche tenue 1,2 s) : ce qui arrive, mesuré
      { const R = essai('clavier à temps', (t, vu, tr, a, vit) => clavier(aTemps(a, vit), 0, false), 3), x = rattrapage(R);
        log.push([dire('au clavier, rattrapée à temps, le pied levé', R, x), x.pic >= 20 && x.pic <= 40 && x.tc < 1.2 && x.autre < 8 && x.reste < 3 && x.passages <= 2]); }
      { const R = essai('clavier à temps, gaz', (t, vu, tr, a, vit) => clavier(aTemps(a, vit), -1, false), 3, { gaz: true }), x = rattrapage(R);
        log.push([dire('au clavier, le même joueur, l\'accélérateur gardé', R, x), x.tc < 1.4]); }
      { const p0 = PID(0);
        const R = essai('clavier fin, gaz', (t, vu, tr, a, vit, o) => clavier(touches(p0(vu, vit), o), -1, false), 3, { gaz: true, retard: 6 }), x = rattrapage(R);
        const fin = Math.abs(R.beta[R.beta.length - 1]);
        log.push([dire('au clavier, un joueur qui tape les flèches, l\'accélérateur gardé', R, x) + ', ' + f1(fin) + ' degrés à 3 s', x.pic >= 20 && x.pic <= 45 && x.tc < 1.4 && x.autre < 15 && fin < 6]); }
      { let fini = false;
        const R = essai('clavier trop tard', (t, vu) => { if (vu > -4) fini = true; clavier(fini ? 0 : 1, 0, false); }, 3), x = rattrapage(R);
        log.push([dire('au clavier, la flèche lâchée quand l\'arrière est revenu (trop tard, sans plus rien faire)', R, x), x.tc < 1.4]); }
      { const R = essai('clavier trop longtemps', t => clavier(t < 1.2 ? 1 : 0, 0, false), 3), x = rattrapage(R);
        log.push([dire('au clavier, la flèche tenue 1,2 s (trop longtemps, puis plus rien)', R, x), x.tc < 1.4]); }
      // 4. tout lâché juste après le frein à main (ni volant, ni pédale) ; l'accélérateur seul : ce qui arrive, mesuré
      { const R = essai('tout lâché', () => clavier(0, 0, false), 3), x = rattrapage(R), rFin = Math.abs(R.r[R.r.length - 1]);
        log.push(['tout lâché : la glisse jusqu\'à ' + f0(x.pic) + ' degrés, la voiture tourne de ' + f0(Math.abs(x.cap)) + ' degrés et s\'arrête (' + f1(x.v) + ' m/s, ' + f1(rFin) + ' degrés/s à 3 s)', Math.abs(x.cap) < 180 && rFin < 2 && x.v < 3]); }
      { const R = essai('accélérateur seul', () => clavier(0, -1, false), 3, { gaz: true }), x = rattrapage(R), rFin = Math.abs(R.r[R.r.length - 1]);
        log.push(['l\'accélérateur seul, sans volant : la glisse jusqu\'à ' + f0(x.pic) + ' degrés, la voiture tourne de ' + f0(Math.abs(x.cap)) + ' degrés, ' + f1(x.v) + ' m/s, ' + f1(rFin) + ' degrés/s à 3 s', Math.abs(x.cap) < 270 && x.v < 16]); }
      // 5. la glisse tenue à 30 et 40 degrés au stick, à 30 au doigt : la glisse rattrapée après le frein à main (1,5 à 2 s,
      // de 35 à 45 degrés), puis tenue de 2 à 6 s. (À 20 degrés et 15 m/s, elle ne se tient pas à l'accélérateur : les roues
      // arrière ne patinent plus, la voiture tourne en s'agrippant à 6 à 9 degrés ; essayé le 09/12/2026.)
      for (const [mode, cible] of [['manette', 30], ['manette', 40], ['doigt', 30]]) {
        const p = PID(cible), g = GAZ(cible);
        const R = essai(mode + ', ' + cible + ' degrés', (t, vu, tr, a, vit) => {
          const u = volant(p(vu, vit));
          if (mode === 'manette') manette(-u, -g(a, vit)); else doigtVolant(u, -0.6);
        }, 6, { gaz: true, retard: 6 }), x = tenue(R, cible, 2, 6), y = tenue(R, cible, 0, 2);
        log.push([direT(mode === 'manette' ? 'au stick' : 'au doigt', cible, x) + ' (de 2 à 6 s ; avant, de ' + f0(y.min) + ' à ' + f0(y.max) + ')' + (R.choc !== false ? ' (choc)' : ''), x.ecart < 5 && x.dans > 3 && x.max < 50 && x.min > 15 && y.max < 55]);
      }
      // 6. au stick et au doigt : tenue à 30 degrés 2,5 s, puis redressée (le joueur vise une glisse nulle ; au stick, le pied
      // à demi levé ; au doigt, glissé un peu vers le bas, un frein léger, 0,8 s, puis posé), puis tout droit
      for (const mode of ['doigt', 'manette']) {
        const p30 = PID(30), p0 = PID(0), g = GAZ(30);
        const R = essai(mode + ', tenir puis redresser', (t, vu, tr, a, vit) => {
          const u = volant(t < 2.5 ? p30(vu, vit) : p0(vu, vit));
          if (mode === 'manette') manette(-u, t < 2.5 ? -g(a, vit) : -0.3); else doigtVolant(u, t < 2.5 ? -0.6 : t < 3.3 ? 0.5 : 0);
        }, 5, { gaz: true, retard: 6 }), x = rattrapage(R, 2.5);
        log.push([dire((mode === 'manette' ? 'au stick' : 'au doigt') + ', la glisse tenue puis redressée', R, x), x.tc < 1.2 && x.autre < (mode === 'manette' ? 6 : 15) && x.reste < 3]);
      }
      // 7. au clavier : la glisse posée à la cible au stick 2 s, puis le clavier seul 4 s (le joueur qui tape les flèches :
      // il vise les roues du joueur au stick ; l'accélérateur tenu quand le joueur au stick l'aurait plus qu'à mi-course) ;
      // à 40 degrés, le clavier, tout ou rien, la tient moins finement (de 20 à 45 degrés, mesuré le 09/12/2026)
      for (const cible of [30, 40]) {
        const p = PID(cible), g = GAZ(cible);
        const R = essai('clavier, glisse posée à ' + cible + ' degrés', (t, vu, tr, a, vit, o) => {
          const d = p(vu, vit);
          if (t < 2) return manette(-volant(d), -g(a, vit));
          clavier(touches(d, o), g(a, vit) > 0.5 ? -1 : 0, false);
        }, 6, { gaz: true, retard: 6 }), x = tenue(R, cible, 2.5, 6);
        log.push([direT('au clavier, une glisse posée', cible, x) + ' (de 2,5 à 6 s)', x.ecart < (cible === 30 ? 6 : 11) && x.max < 55 && x.min > 15]);
      }
      // 8. une petite glisse (l'arrière poussé à 5 degrés, d'un cahot) dans un virage tenu, et tout droit, le volant lâché :
      // l'ESP en service, elle se referme, la voiture ne part pas
      for (const virage of [true, false]) {
        const R = essai('petite glisse' + (virage ? ' en virage' : ''), () => clavier(virage ? -1 : 0, 0, false), 2, { debut: (t, tr) => { clavier(virage ? -1 : 0, 0, false); if (Math.abs(t - 0.4) < 1e-6) tr.vT = -tr.v * Math.tan(5 / DEG); } });
        const L = R.beta.map(Math.abs), max = Math.max(...L), fin = Math.max(...entre(R, 1, 99).map(Math.abs)), capV = Math.abs(R.cap[R.cap.length - 1] - R.cap[0]);
        log.push(['une petite glisse de 5 degrés' + (virage ? ', le virage tenu' : ', tout droit') + ' : ' + f1(max) + ' degrés au plus, ' + f1(fin) + ' après 1 s, l\'ESP ' + (Math.min(...R.esp) === 1 ? 'en service' : 'coupé') + ', ' + f0(capV) + ' degrés de cap en 2 s', max < 8 && fin < 2 && Math.min(...R.esp) === 1 && (virage || capV < 5)]);
      }
      log.push(['aucune toupie ni vitesse qui s\'emballe, sur tous les essais : le lacet à ' + f0(B.lacet) + ' degrés/s au plus ; sans accélérateur, jamais plus vite qu\'au départ (' + (B.vSans > 0 ? '+' : '') + B.vSans.toFixed(2) + ' m/s au plus) ; avec, ' + f1(-B.vAvec) + ' m/s sous la vitesse de pointe au moins' + (B.nan ? ', UN NOMBRE QUI N\'EN EST PAS UN' : ''), B.lacet < 250 && B.vSans < 0.05 && B.vAvec < 0 && !B.nan]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    lacher(); C.id = null;
    const tab = courbes.map(R => R.nom + (R.choc !== false ? ' (choc à ' + R.choc.toFixed(2) + ' s)' : '') + '\n    ' + R.t.map((t, i) => (i % 6 ? '' : t.toFixed(1) + ' s ' + R.cap[i].toFixed(0) + '°/' + R.beta[i].toFixed(0) + '° r' + R.r[i].toFixed(0) + ' roues' + R.braq[i].toFixed(0) + ' esp' + R.esp[i].toFixed(1) + ' ' + R.v[i].toFixed(1))).filter(Boolean).join(' | '));
    return { log, tab };
  });
  for (const [msg, c] of r.log) ok(c, msg);
  if (process.env.COURBES) console.log('courbes (temps depuis la fin du frein à main, cap / angle de glisse de l\'arrière, lacet en degrés/s, braquage des roues avant par rapport à la caisse, ESP, vitesse) :\n  ' + r.tab.join('\n  '));
  // des captures en plein contre-braquage : la caméra du jeu, puis les roues avant de près (de côté et de dessus)
  await ev(() => {
    const J = CL.jeu, C = CL.ctrl;
    for (const w of CL.voitures()) w.x = w.sens > 0 ? 330 : -330;
    CL.col.resoudre = () => false; CL.col.rangs = () => false; CL.mobilier.heurter = () => 0; CL.tr.heurter = () => false;
    J.minutes = 13 * 60; CL.teleporter(-185, 11.7, Math.PI / 2); CL.step(2); CL.tr.v = 15; CL.tr.pedale = 0.3;
    const cl = (x, y, fm) => { C.id = null; C.pad.x = C.pad.y = 0; C.clav.x = x; C.clav.y = y; C.clav.fm = !!fm; C.combiner(); };
    for (let k = 0; k < 30; k++) { cl(0, -1, false); CL.step(1); CL.tr.v = 15; }
    for (let k = 0; k < 30; k++) { cl(-1, 0, true); CL.step(1); }
    // (la flèche de droite tenue un tiers de seconde : les roues avant vers la droite, contre-braquées par le joueur)
    for (let k = 0; k < 20; k++) { cl(1, 0, false); CL.step(1); }
  });
  await capture('contre');
  // (a : vers l'avant de la voiture, s : vers sa gauche, y : la hauteur ; la caméra puis le point visé)
  const vue = v => ev(v => { const tr = CL.tr, fx = Math.sin(tr.h), fz = Math.cos(tr.h), p = tr.pos, P = (a, s, y) => [p.x + fx * a + fz * s, y, p.z + fz * a - fx * s]; CL.photo(...P(v[0], v[1], v[2]), ...P(v[3], v[4], v[5])); CL.step(1); }, v);
  await vue([6, -5, 4, 1, 0, 0.2]);
  await capture('contre-roues');
  await vue([3.5, 3.5, 5.5, 1.36, 0, 0.2]);
  await capture('contre-dessus');
  // la même glisse, le volant lâché : les roues droites dans l'axe de la caisse, la voiture en travers
  await ev(() => {
    const C = CL.ctrl; CL.photo();
    const cl = (x, y, fm) => { C.id = null; C.pad.x = C.pad.y = 0; C.clav.x = x; C.clav.y = y; C.clav.fm = !!fm; C.combiner(); };
    CL.teleporter(-185, 11.7, Math.PI / 2); CL.step(2); CL.tr.v = 15; CL.tr.pedale = 0.3;
    for (let k = 0; k < 30; k++) { cl(0, -1, false); CL.step(1); CL.tr.v = 15; }
    for (let k = 0; k < 30; k++) { cl(-1, 0, true); CL.step(1); }
    for (let k = 0; k < 20; k++) { cl(0, 0, false); CL.step(1); }
  });
  await vue([3.5, 3.5, 5.5, 1.36, 0, 0.2]);
  await capture('neutre-dessus');
  await ev(() => { CL.photo(); CL.ctrl.clav.x = CL.ctrl.clav.y = 0; CL.ctrl.combiner(); delete CL.col.resoudre; delete CL.col.rangs; delete CL.mobilier.heurter; delete CL.tr.heurter; });
}

if (scenario === 'sauvegarde') {
  // la sauvegarde : une tournée avancée (commande chargée dans le tracteur, une signée sur la palette, une livrée, le chèque
  // récupéré, le prospect ajouté) s'enregistre ; la page rechargée, « Continuer » la reprend telle quelle, au domaine ; la
  // mission 1 gagnée se rejoue depuis le téléphone (app Missions, avec confirmation) ; la mission 2 avancée (une parcelle
  // en partie traitée, le registre) se reprend aussi
  const attendre = () => page.waitForFunction(() => window.CL && !document.querySelector('#jouer').disabled, { timeout: 60000 });
  const r1 = await ev(() => {
    const m = CL.mission, J = CL.jeu, log = [], mi = id => document.querySelector(`.mi[data-m="${id}"]`);
    // une première partie : seule la mission 1 est ouverte, les deux autres attendent que la précédente soit gagnée
    log.push(['accueil, première fois : la mission 1 ouverte, les missions 2 et 3 fermées ; « Jouer » lance la mission 1', !mi('tournee').disabled && mi('traitement').disabled && mi('habillage').disabled
      && mi('traitement').classList.contains('verrou') && mi('habillage').classList.contains('verrou') && document.querySelector('#jouer-t').textContent === 'Jouer' && document.querySelector('#jouer-s').textContent.includes('Mission 1')]);
    mi('habillage').click();
    log.push(['une mission fermée ne se lance pas', !document.querySelector('#accueil').hidden && CL.etat === 'accueil']);
    CL.jouer(); CL.step(260);
    const tr = CL.vehicule('tracteur'), [cave, bar, treille] = m.clients;
    cave.cartons = 6; cave.statut = 'chargee'; cave.veh = tr; m.places.tracteur = [...Array(6).fill('cave'), ...Array(12).fill(null)];
    for (let i = 0; i < 6; i++) tr.m.cartons[i].visible = true;
    bar.cartons = 2; bar.statut = 'signee'; treille.cartons = 3; treille.statut = 'livree';
    m.retardataire.statut = 'recupere'; m.prospect.statut = 'attendu'; m.etoiles = 1; J.minutes = 18 * 60 + 12;
    const P = CL.sauver();
    log.push(['la partie s\'enregistre (tournée, à 18 h 12)', !!P && P.mission === 'tournee' && P.etat.clients[0].s === 'chargee' && P.minutes === 18 * 60 + 12]);
    return log;
  });
  for (const [msg, c] of r1) ok(c, msg);
  await page.reload({ waitUntil: 'load', timeout: 120000 }); await attendre();
  const r2 = await ev(() => {
    const q = s => document.querySelector(s), m = CL.mission, J = CL.jeu, log = [];
    log.push(['à l\'accueil : « Continuer » la tournée en cours ; la mission 2 toujours fermée', q('#jouer-t').textContent === 'Continuer' && q('#jouer-s').textContent.includes('tournée') && q('.mi[data-m="traitement"]').disabled]);
    // (la page a pu tourner quelques secondes avant de se recharger : la sauvegarde faite en la quittant a l'heure d'alors)
    const H = CL.SAUVE.partie.minutes;
    q('#jouer').click(); CL.step(30);
    const tr = CL.vehicule('tracteur'), [cave, bar, treille] = m.clients;
    log.push(['reprise : les commandes où elles en étaient, le chèque, le prospect, l\'heure', cave.statut === 'chargee' && cave.veh === tr && bar.statut === 'signee' && treille.statut === 'livree'
      && m.retardataire.statut === 'recupere' && m.prospect.statut === 'attendu' && Math.abs(J.minutes - H) < 1 && H >= 18 * 60 + 12 && m.etape === 'journee']);
    log.push(['ce qui se voit : 6 cartons dans le tracteur, la commande du bar sur la palette, La Treille rentrée chez elle', tr.m.cartons.filter(c => c.visible).length === 6 && tr.p.charge === 6
      && m.palette.filter(p => p.groupe.visible).every(p => p.client === 'bar') && m.palette.some(p => p.groupe.visible)
      && CL.clients.liste.find(f => f.id === 'treille').etat === 'dedans' && CL.clients.liste.find(f => f.id === 'cave').etat === 'dehors']);
    log.push(['reprise au domaine, à pied', !J.auVolant && Math.hypot(J.joueur.pos.x - J.lieux.depart.x, J.joueur.pos.z - J.lieux.depart.z) < 1]);
    // la mission 1 gagnée : le téléphone propose de la rejouer
    CL.SAUVE.gagner('tournee');
    q('#poche').click(); J.tel.action('ouvrir:missions');
    const t = q('#app').textContent;
    log.push(['le téléphone, app Missions : la tournée gagnée, la journée de traitement à venir', t.includes('Gagnée') && t.includes('À venir') && !!q('#app [data-a="rejouer:tournee"]') && !q('#app [data-a="rejouer:traitement"]')]);
    q('#app [data-a="rejouer:tournee"]').click();
    log.push(['rejouer demande confirmation', !!q('#app [data-a="rejouerOk:tournee"]') && q('#app').textContent.includes('remplacée')]);
    return log;
  });
  for (const [msg, c] of r2) ok(c, msg);
  await Promise.all([page.waitForNavigation({ waitUntil: 'load' }), ev(() => document.querySelector('#app [data-a="rejouerOk:tournee"]').click())]);
  await attendre(); await new Promise(r => setTimeout(r, 300));
  const r3 = await ev(() => {
    const q = s => document.querySelector(s), m = CL.mission, log = [];
    CL.step(300);
    log.push(['la tournée rejouée : lancée tout de suite, du début, la mission gagnée le reste', q('#accueil').hidden && m.clients.every(c => c.statut === 'a_traiter') && m.retardataire.statut === 'a_planifier'
      && Math.floor(CL.jeu.minutes) < 17 * 60 + 50 && CL.SAUVE.gagnees.tournee === true]);
    // la mission 2, avancée : la bouillie prête, les Perrières en partie traitées, une ligne au registre
    CL.versMission2(); CL.step(400);
    const T = CL.traitement, p = T.parcelles[0], q0 = p.q;
    T.messageLu(); T.prete = true; T.aller('traiter');
    for (let x = q0.x0 + 2; x < (q0.x0 + q0.x1) / 2; x += 2.5) p.faites += CL.monde.traiter(p.v, x, (q0.z0 + q0.z1) / 2, 3.6);
    T.registre.unshift({ quand: 'essai', parcelles: ['Les Perrières'], produits: [], cibles: [], stade: '', par: 'essai', statut: 'attente' });
    const P = CL.sauver(), b = p.v.blocs.map(x => Array.from(x.traite).join(''));
    log.push(['la journée de traitement s\'enregistre (' + p.faites + ' travées traitées)', !!P && P.mission === 'traitement' && P.etat.prete && P.etat.parcelles[0].f === p.faites && p.faites > 0]);
    return [log, b, p.faites];
  });
  for (const [msg, c] of r3[0]) ok(c, msg);
  await page.reload({ waitUntil: 'load', timeout: 120000 }); await attendre();
  const r4 = await ev(([b, f]) => {
    const q = s => document.querySelector(s), log = [];
    q('#jouer').click(); CL.step(60);
    const T = CL.traitement, p = T.parcelles[0];
    log.push([`reprise de la mission 2 : la bouillie prête, la parcelle traitée en partie (mêmes travées), le registre (${T.etape}, ${T.prete}, ${p.faites}/${f}, ${T.registre[0] && T.registre[0].par}, ${CL.jeu.minutes})`, T.etape === 'traiter' && T.prete && p.faites === f
      && p.v.blocs.every((x, j) => Array.from(x.traite).join('') === b[j]) && T.registre[0].par === 'essai' && T.registre[0].statut === 'attente' && CL.jeu.minutes > 1440]);
    return log;
  }, [r3[1], r3[2]]);
  for (const [msg, c] of r4) ok(c, msg);
  // la mission 3, avancée : la fiche publiée, le BAT validé, la remorque livrée à l'imprimerie, les palox rentrés ; le SMS
  // pas encore arrivé
  const r5 = await ev(() => {
    const H = CL.habillage, log = [];
    CL.versMission3(); CL.step(300);
    H.messageLu(); H.echantillon = 'depose'; H.bulletin = true;
    for (const k of ['nom', 'millesime', 'appellation', 'lot']) H.remplir(k);
    H.couleur('Rouge'); for (let i = 0; i < 4; i++) H.degre(1); H.ingredient('raisins'); H.bio(); H.ingredient('sulfites');
    for (let i = 0; i < 8; i++) H.valeur('glucides', 1); for (let i = 0; i < 2; i++) H.valeur('sucres', 1);
    H.calculer(); H.publier(); H.telecharger(); H.envoyer(); H.bat = 'recu'; H.accord();
    H.annonce = true; H.livre = true; H.decharge = true; H.minDecharge = CL.jeu.minutes;
    CL.step(60 * 4);
    const P = CL.sauver();
    log.push(['l\'habillage s\'enregistre (fiche publiée, BAT validé, remorque livrée, palox rentrés)', !!P && P.mission === 'habillage' && P.etat.publiee && P.etat.bat === 'ok' && P.etat.livre && P.etat.decharge && P.etat.annonce && !P.etat.sms]);
    return log;
  });
  for (const [msg, c] of r5) ok(c, msg);
  await page.reload({ waitUntil: 'load', timeout: 120000 }); await attendre();
  const r6 = await ev(() => {
    const q = s => document.querySelector(s), H = CL.habillage, J = CL.jeu, L = J.lieux, log = [];
    log.push(['à l\'accueil : « Continuer » l\'habillage ; la tournée gagnée (médaille), la mission 2 ouverte, la 3 fermée (la 2 pas encore gagnée)', q('#jouer-t').textContent === 'Continuer' && q('#jouer-s').textContent.includes('habillage')
      && q('.mi[data-m="tournee"]').classList.contains('gagnee') && !q('.mi[data-m="traitement"]').disabled && q('.mi[data-m="habillage"]').disabled]);
    q('#jouer').click(); CL.step(60);
    const D = L.entrepot.depot, p = J.remorque.ici;
    log.push(['reprise de la mission 3 : la fiche publiée (12,5 % vol, 299,6 kJ), le BAT validé, la remorque dételée dans la cour de l\'imprimerie, les palox rentrés, l\'œnologue rentrée, Marc rentré à la maison ; rentrer dormir',
      H.etape === 'jour' && H.publiee && H.fiche.degre === 12.5 && H.fiche.energie.kj === 299.6 && H.fiche.ingr.has('sulfites') && H.bat === 'ok' && H.livre && H.decharge
      && !J.remorque.attelee && Math.hypot(p.x - D.x, p.z - D.z) < 0.5 && CL.dech && CL.dech.fini && CL.gens3.liste[0].etat === 'dedans' && CL.gens3.liste[2].etat === 'dedans' && H.cible === L.maison && CL.jeu.minutes > 2 * 1440]);
    CL.teleporter(L.maison.x, L.maison.z + 1, Math.PI); CL.step(5); CL.agir(); CL.finirGeste(); CL.step(60 * 6);
    const E = L.entrepot.retour;
    log.push(['rentré dormir : au réveil, le message de l\'imprimerie ; la remorque rechargée, tournée vers la sortie', H.sms && Math.hypot(J.remorque.ici.x - E.x, J.remorque.ici.z - E.z) < 0.5 && CL.dech.stock.count === 0]);
    const P2 = CL.sauver();
    log.push(['et cela s\'enregistre', !!P2 && P2.etat.sms]);
    return log;
  });
  for (const [msg, c] of r6) ok(c, msg);
  // Ce qui a bougé dans le monde (JOURNAL, lots 44 et 45, « Reste » : tout revenait à sa place) : deux voitures prises et
  // laissées ailleurs (celle du parking du domaine, redevenue garée au parking des visiteurs, loin du joueur ; une figée du
  // quartier des Varennes, toujours au joueur), une garée poussée au tracteur, deux poteaux renversés, un vélo garé pris et
  // posé sur sa béquille, le car garé de la ligne 18 volé ; la page rechargée, « Continuer » : chacun à sa place, l'original
  // effacé (jamais en double), le temps qui reste avant l'équipe gardé ; les véhicules du domaine rangés, à pied au domaine ;
  // la partie suivante garde la même chose. Une mission rejouée n'en garde rien. La taille de la partie, avant et après.
  const r7 = await ev(() => {
    const J = CL.jeu, L = J.lieux, M = CL.mobilier, Q = CL.quartier, log = [], E = {};
    try {
      E.taille0 = JSON.stringify(CL.SAUVE.partie).length;
      log.push([`rien n'a bougé : la partie n'a pas de champ monde (${E.taille0} caractères)`, !('monde' in CL.SAUVE.partie)]);
      const descendre = () => { CL.agir(); CL.finirGeste(); CL.step(5); };
      // (à pied à côté d'un véhicule garé g, d'où il est proposé ; puis on le prend)
      const prendre = g => {
        const W = g.demi ? g.demi[0] : 0.9, Lg = g.demi ? g.demi[1] : 2.2, co = Math.cos(g.h), si = Math.sin(g.h);
        for (const [lx, lz] of [[W + 0.9, 0], [-W - 0.9, 0], [0, -Lg - 0.9], [0, Lg + 0.9]]) {
          const x = g.x + lx * co + lz * si, z = g.z + lz * co - lx * si;
          CL.teleporter(x, z, Math.atan2(g.x - x, g.z - z)); CL.step(4);
          if (CL.voitureProche === g) break;
        }
        CL.agir(); CL.finirGeste(); CL.step(3);
        return J.veh;
      };
      // 1. la voiture du parking du domaine, conduite au parking des visiteurs (plus loin : elle y redeviendra garée)
      const gA = CL.GAREES[0];
      E.A0 = { x: gA.x, z: gA.z, c: gA.m.userData.couleur, n: gA.m.userData.nom };
      const vA = prendre(gA);
      CL.teleporter(-94.4, -20.5, 0.2); CL.step(10); descendre();
      E.A = { x: vA.p.pos.x, z: vA.p.pos.z, h: vA.p.h };
      // 2. une voiture garée poussée au tracteur (de la place devant et derrière elle)
      CL.remonter('tracteur');
      const libre = (x, z) => !CL.col.resoudre({ x, z }, 1.0);
      const gC = CL.GAREES.find(q => { if (q.m.position.y > 5 || !q.id) return false; const s = Math.sin(q.h), c = Math.cos(q.h); for (let d = 3.5; d < 12; d += 1) { if (!libre(q.x - s * d, q.z - c * d)) return false; } for (let d = 3.5; d < 7; d += 1) if (!libre(q.x + s * d, q.z + c * d)) return false; return true; });
      E.C0 = { x: gC.x, z: gC.z, id: gC.id };
      CL.teleporter(gC.x - Math.sin(gC.h) * 8.5, gC.z - Math.cos(gC.h) * 8.5, gC.h); CL.step(3);
      CL.chocs.trace = [];
      CL.ctrl.ky = -1; for (let i = 0; i < 240 && !CL.chocs.trace.length; i++) CL.step(1);
      CL.step(20); CL.ctrl.ky = 1; for (let i = 0; i < 240 && Math.abs(CL.tr.v) > 0.2; i++) CL.step(1); CL.ctrl.ky = 0; CL.step(60);
      for (let i = 0; i < 600 && gC.corps.mode !== 'pose'; i++) CL.step(1);
      E.C = { x: gC.x, z: gC.z, h: gC.h };
      log.push([`une voiture garée (${gC.id}) poussée au tracteur de ${Math.hypot(gC.x - E.C0.x, gC.z - E.C0.z).toFixed(2)} m, arrêtée`, Math.hypot(gC.x - E.C0.x, gC.z - E.C0.z) > 0.3 && !!gC.orig && gC.corps.mode === 'pose']);
      descendre(); // (le tracteur laissé là : il sera rangé à la reprise)
      // 3. deux poteaux renversés (comme par un véhicule qui passe : mobilier.js, renverser), couchés
      const p1 = M.liste.find(it => it.genre === 'panneau' && it.etat === 'debout' && Math.hypot(it.x - 24.04, it.z - 16.6) < 0.3);
      const p2 = M.liste.find(it => it.genre === 'reverbere' && it.etat === 'debout');
      for (const it of [p1, p2]) M.renverser(it, 8, 0, it.x - 1.2, it.z, null);
      for (let k = 0; k < 600 && (p1.etat === 'tombe' || p2.etat === 'tombe'); k++) CL.step(1);
      E.P = [p1, p2].map(it => ({ k: it.k, x: it.g.position.x, y: it.g.position.y, z: it.g.position.z, w: it.g.quaternion.w, du: it.du }));
      log.push([`deux poteaux renversés (${p1.genre}, ${p2.genre}), couchés`, p1.etat === 'couche' && p2.etat === 'couche']);
      // 4. un vélo garé contre un mur, pris, posé un peu plus loin sur sa béquille
      const G = CL.gares.find(g => g.genre === 'ville' && g.mur && !g.pris), co = Math.cos(G.h), si = Math.sin(G.h);
      CL.teleporter(G.x - co * 0.75, G.z + si * 0.75, G.h); CL.step(3);
      CL.prendreVelo(CL.veloProche); CL.finirGeste(); CL.step(3);
      const vV = J.veh;
      CL.teleporter(G.x - co * 3, G.z + si * 3, G.h + 0.4); CL.step(10); descendre();
      E.V = { src: CL.gares.indexOf(G), x: vV.p.pos.x, z: vV.p.pos.z, h: vV.p.h, incl: vV.p.incl, beq: vV.p.beq, couche: vV.p.couche };
      log.push([`un vélo garé pris, posé plus loin sur sa béquille (penché ${vV.p.incl.toFixed(2)})`, vV.genre === 'velo' && G.pris && vV.p.beq > 0.9 && !J.auVolant]);
      // 5. le car garé de la ligne 18 (mode WTF), laissé sur la route de la Garenne
      J.basculerWtf();
      const C18 = Q.car18; CL.teleporter(C18.x + Math.sin(C18.h) * 7, C18.z + Math.cos(C18.h) * 7, C18.h); CL.step(3);
      CL.prendreCar({ garee: true }); CL.finirGeste(); CL.step(5);
      CL.teleporter(100, Q.L.Q.rz - 1.6, -Math.PI / 2); CL.step(10); descendre();
      J.basculerWtf();
      const vK = J.vehicules.find(v => v.genre === 'car');
      E.K = vK ? { x: vK.p.pos.x, z: vK.p.pos.z, h: vK.p.h } : null;
      log.push(['le car garé de la ligne 18, volé, laissé sur la route de la Garenne', !!vK && vK.ligne === 18 && C18.pris]);
      // 5 bis. la Vrille, sortie de sa grange (loin : elle y redeviendra garée) ; le camion du Relais de la Croisée, pris et
      // laissé à sa place (un camion reste au joueur)
      const S0 = L.sport, vS = prendre(S0);
      CL.teleporter(S0.x, S0.z + 12, 0); CL.step(10); descendre();
      E.S = { x: vS.p.pos.x, z: vS.p.pos.z, h: vS.p.h, x0: S0.x, z0: S0.z };
      const C2 = L.camions[2], vT = prendre(C2);
      descendre();
      E.T = { x: vT.p.pos.x, z: vT.p.pos.z, h: vT.p.h };
      log.push(['la Vrille sortie de sa grange ; le camion du Relais de la Croisée pris', vS.p.sport && S0.pris && vT.genre === 'camion' && C2.pris && vT.prise.src === 'c2']);
      // 6. une voiture figée du quartier des Varennes, conduite près du domaine : la dernière conduite, elle reste au joueur
      const qB = L.quartier.garees[0];
      const vB = prendre(qB);
      CL.teleporter(-86.8, -14.5, 0.3); CL.step(10); descendre();
      E.B = { x: vB.p.pos.x, z: vB.p.pos.z, h: vB.p.h, c: vB.prise.couleur, n: vB.prise.nom };
      log.push([`une voiture figée du quartier, prise et laissée près du domaine : au joueur, l'originale effacée (${vB.prise.src})`, J.vehicules.includes(vB) && qB.pris && vB.prise.src === 'q0' && vB.genre === 'voiture']);
      // 7. on s'en va loin : la voiture du parking du domaine redevient garée là où on l'a laissée ; la dernière conduite non
      CL.teleporter(60, 12.4, 0); CL.step(3);
      for (let k = 0; k < 3; k++) CL.laisserVoitures();
      log.push([`la voiture du parking du domaine, laissée au parking des visiteurs : redevenue garée là (on est loin), la dernière conduite gardée au joueur`, J.vehicules.every(v => v !== vA) && CL.GAREES.some(q => Math.hypot(q.x - E.A.x, q.z - E.A.z) < 0.02) && J.vehicules.includes(vB)]);
      CL.teleporter(-99, -50, 0); CL.step(5);
      const P = CL.sauver(), Mo = P && P.monde;
      E.taille1 = JSON.stringify(P).length; E.tailleMonde = JSON.stringify(Mo || {}).length; E.monde = Mo;
      log.push([`la partie garde ce qui a bougé (${Mo ? `${Mo.ot.length} originaux effacés, ${Mo.ga.length} garées ailleurs, ${Mo.pr.length} véhicules pris, ${Mo.ve.length} vélo, ${Mo.mo.length} poteaux` : 'rien'}) : ${E.taille0} puis ${E.taille1} caractères (le monde : ${E.tailleMonde})`,
        !!Mo && Mo.ot.length === 5 && Mo.ga.length + Mo.pr.length === 6 && Mo.pr.length >= 3 && Mo.ve.length === 1 && Mo.mo.length === 2 && E.tailleMonde < 2000]);
    } catch (e) { log.push(['interrompu : ' + e.message + ' ' + String(e.stack || '').split('\n').slice(1, 3).join(' / '), false]); }
    return [log, E];
  });
  for (const [msg, c] of r7[0]) ok(c, msg);
  const E7 = r7[1];
  await page.reload({ waitUntil: 'load', timeout: 120000 }); await attendre();
  const r8 = await ev(E => {
    const q = s => document.querySelector(s), J = CL.jeu, L = J.lieux, M = CL.mobilier, Q = CL.quartier, log = [];
    try {
      q('#jouer').click(); CL.step(30);
      const garees = (x, z, d = 0.05) => CL.GAREES.filter(g => Math.hypot(g.x - x, g.z - z) < d);
      const vehs = (x, z, d = 0.05) => J.vehicules.filter(v => Math.hypot(v.p.pos.x - x, v.p.pos.z - z) < d);
      const efface = P => P.morceaux.every(mo => { const a = mo.m.geometry.index.array; for (let i = mo.i0; i < mo.i0 + mo.n; i++) if (a[i] !== a[mo.i0]) return false; return true; });
      // 1. la voiture du parking du domaine, garée au parking des visiteurs
      const gA = garees(E.A.x, E.A.z);
      log.push([`reprise : la voiture du parking du domaine garée au parking des visiteurs, une seule, de sa couleur, de son modèle, sa boîte ; plus rien à sa place du démarrage`,
        gA.length === 1 && gA[0].m.userData.couleur === E.A0.c && gA[0].m.userData.nom === E.A0.n && !!gA[0].m.parent && CL.col.boites.includes(gA[0].boite) && Math.abs(gA[0].h - E.A.h) < 0.002
        && !garees(E.A0.x, E.A0.z, 1).length && !vehs(E.A0.x, E.A0.z, 1).length]);
      // 2. la figée du quartier, au joueur, près du domaine ; l'originale effacée du décor
      const vB = vehs(E.B.x, E.B.z), qB = L.quartier.garees[0];
      log.push([`la voiture du quartier à sa place, au joueur (une seule, ${vB[0] ? vB[0].prise.nom + ' ' + vB[0].prise.couleur : '?'}) ; la figée effacée du décor, sa boîte retirée : pas en double`,
        vB.length === 1 && vB[0].genre === 'voiture' && vB[0].prise && vB[0].prise.couleur === E.B.c && vB[0].prise.nom === E.B.n && Math.abs(vB[0].p.h - E.B.h) < 0.002 && qB.pris && efface(qB.P) && !CL.col.boites.includes(qB.P.boite) && !vehs(qB.x, qB.z, 1).length]);
      // 3. la garée poussée, là où le choc l'a laissée, sa boîte avec elle ; plus rien à sa place
      const gC = garees(E.C.x, E.C.z);
      log.push([`la voiture poussée là où le choc l'a laissée (sa boîte, un obstacle pour ceux qui roulent) ; plus rien à sa place d'avant`,
        gC.length === 1 && !!gC[0].orig && Math.abs(gC[0].h - E.C.h) < 0.002 && CL.col.boites.includes(gC[0].boite) && !garees(E.C0.x, E.C0.z, 0.2).length]);
      // 4. les deux poteaux couchés là où ils sont tombés, cachés du décor, sans boîte ; le temps avant l'équipe gardé
      const P = E.P.map(p => ({ p, it: M.liste[p.k] }));
      log.push([`les deux poteaux couchés là où ils sont tombés (${P.map(({ p, it }) => it.g ? Math.hypot(it.g.position.x - p.x, it.g.position.z - p.z).toFixed(3) : '?').join(', ')} m), cachés du décor, sans boîte ; l'équipe dans le même temps (${P.map(({ p, it }) => Math.round(it.du - p.du)).join(', ')} min d'écart)`,
        P.every(({ p, it }) => it.etat === 'couche' && it.g && it.g.parent && Math.hypot(it.g.position.x - p.x, it.g.position.y - p.y, it.g.position.z - p.z) < 0.01 && Math.abs(it.g.quaternion.w - p.w) < 0.01
          && Math.abs(it.du - p.du) <= 1 && it.boites.every(b => !CL.col.boites.includes(b)) && efface(it.plage)) && M.couches.length === 2]);
      // 5. le vélo sur sa béquille, là où on l'a posé ; le garé effacé du décor
      const G = CL.gares[E.V.src], vV = vehs(E.V.x, E.V.z).find(v => v.genre === 'velo');
      const ix = G.maillage.geometry.index.array, videG = Array.from(ix.subarray(G.i0, G.i0 + G.n)).every(i => i === ix[G.i0]);
      log.push([`le vélo là où on l'a posé, sur sa béquille (penché ${vV ? vV.p.incl.toFixed(2) : '?'}) ; le vélo garé effacé du décor`,
        !!vV && Math.abs(vV.p.incl - E.V.incl) < 0.01 && Math.abs(vV.p.beq - E.V.beq) < 0.01 && vV.p.couche === E.V.couche && G.pris && videG && !CL.col.boites.includes(G.boite) && CL.velosJ.includes(vV)]);
      // 6. le car de la ligne 18 là où on l'a laissé ; le garé effacé du décor
      const vK = E.K && vehs(E.K.x, E.K.z).find(v => v.genre === 'car');
      log.push(['le car de la ligne 18 là où on l\'a laissé, le garé effacé du décor', !!vK && vK.ligne === 18 && Q.car18.pris && efface(Q.car18.P)]);
      // 7. la Vrille là où on l'a laissée (garée, ou au joueur), la grange telle qu'on l'a laissée (la bâche en tas, les vantaux
      // ouverts) ; le camion à sa place, au joueur, son chargement, le figé effacé du décor
      const S0 = L.sport, Gr = CL.grange, s1 = [...garees(E.S.x, E.S.z).filter(g => g.m.userData.nom === 'sport'), ...vehs(E.S.x, E.S.z).filter(v => v.p.sport)];
      log.push([`la Vrille là où on l'a laissée (${s1.length === 1 ? (s1[0].m.userData ? 'garée' : 'au joueur') : s1.length}), la grange ouverte, la bâche en tas, sans bannière ; l'originale effacée du décor`,
        s1.length === 1 && S0.pris && efface(S0.P) && !!Gr.tas && !!Gr.tas.parent && Gr.vantaux.length === 2 && Gr.vantaux.every(v => Math.abs(v.m.rotation.y - v.a1) < 1e-6) && Gr.t < 0 && !Gr.housse]);
      const vT = vehs(E.T.x, E.T.z).filter(v => v.genre === 'camion'), C2 = L.camions[2];
      log.push([`le camion du Relais de la Croisée à sa place, au joueur, son chargement ; le figé effacé du décor`, vT.length === 1 && vT[0].prise.src === 'c2' && vT[0].p.T.vmax === 16 && C2.pris && efface(C2.P) && !CL.col.boites.includes(C2.P.boite)]);
      // les véhicules du domaine rangés, à pied au domaine
      const rang = g => { const v = CL.vehicule(g), l = L[g]; return Math.hypot(v.p.pos.x - l.x, v.p.pos.z - l.z) < 0.2; };
      log.push(['le tracteur, le van, l\'enjambeur rangés à leur place ; à pied, au domaine', rang('tracteur') && rang('van') && rang('enjambeur') && !J.auVolant && Math.hypot(J.joueur.pos.x - L.depart.x, J.joueur.pos.z - L.depart.z) < 1]);
      // la partie suivante garde la même chose
      const P2 = CL.sauver(), M2 = P2 && P2.monde, Mo = E.monde, tri = l => JSON.stringify([...l].sort());
      log.push(['la partie suivante garde la même chose (mêmes originaux effacés, autant de véhicules, le vélo, les poteaux)', !!M2 && tri(M2.ot) === tri(Mo.ot) && M2.ga.length + M2.pr.length === Mo.ga.length + Mo.pr.length && M2.ve.length === 1 && M2.mo.length === 2]);
    } catch (e) { log.push(['interrompu : ' + e.message + ' ' + String(e.stack || '').split('\n').slice(1, 3).join(' / '), false]); }
    return log;
  }, E7);
  for (const [msg, c] of r8) ok(c, msg);
  await capture('reprise-monde');
  // (des captures : les deux voitures laissées près de l'allée, la poussée, le panneau couché, le vélo, le car)
  if (E7.A && E7.C && E7.P && E7.V) {
    const vues = [['reprise-voitures', [E7.A.x + 9, 5, E7.A.z + 10], [(E7.A.x + E7.B.x) / 2, 0.8, (E7.A.z + E7.B.z) / 2]], ['reprise-poussee', [E7.C.x + 6, 3.5, E7.C.z + 6], [E7.C.x, 0.8, E7.C.z]],
      ['reprise-poteau', [E7.P[0].x - 4, 3, E7.P[0].z + 5], [E7.P[0].x + 1, 0.4, E7.P[0].z]], ['reprise-velo', [E7.V.x + 3, 2.2, E7.V.z + 3], [E7.V.x, 0.6, E7.V.z]]];
    if (E7.K) vues.push(['reprise-car', [E7.K.x - 8, 5, E7.K.z + 12], [E7.K.x, 1.2, E7.K.z]]);
    if (E7.S) vues.push(['reprise-grange', [E7.S.x0 + 4, 3.2, E7.S.z0 + 15], [E7.S.x0, 1, E7.S.z0 + 2]]);
    for (const [nom, p, t] of vues) { await ev((p, t) => { CL.photo(p[0], p[1], p[2], t[0], t[1], t[2]); CL.step(2); }, p, t); await capture(nom); }
    await ev(() => CL.photo());
  }
  // rejouer une mission : la page rechargée repart de zéro (rien de ce qui avait bougé)
  await Promise.all([page.waitForNavigation({ waitUntil: 'load' }), ev(() => CL.SAUVE.rejouer('tournee'))]);
  await attendre(); await new Promise(r => setTimeout(r, 300));
  const r9 = await ev(E => {
    const J = CL.jeu, L = J.lieux, M = CL.mobilier, log = [];
    CL.step(60);
    const g0 = CL.GAREES[0], P = CL.sauver();
    log.push(['une mission rejouée repart de zéro : les voitures à leur place du démarrage, les poteaux debout, le vélo garé, le car de la ligne 18 au quai, la Vrille sous sa bâche, le camion du Relais, aucun véhicule de plus ; la partie sans champ monde',
      Math.hypot(g0.x - E.A0.x, g0.z - E.A0.z) < 0.01 && !g0.orig && !L.quartier.garees[0].pris && E.P.every(p => M.liste[p.k].etat === 'debout') && !CL.gares[E.V.src].pris && !CL.quartier.car18.pris
      && !L.sport.pris && !L.camions[2].pris && !CL.grange.tas
      && J.vehicules.length === 3 && (!P || !('monde' in P))]);
    return log;
  }, E7);
  for (const [msg, c] of r9) ok(c, msg);
}

if (scenario === 'traitement') {
  // la mission 2 : après la tournée, on rentre dormir ; au réveil, le lendemain, le message de Claire ; en tracteur, la bouillie
  // à l'aire de remplissage ; les Perrières et le Clos traités au guidage (flèche du haut) ; le Registre phyto refuse ce
  // qui ne correspond pas à ce qui a été fait, puis enregistre ; les Grands Champs, notés sans réseau, partent quand ça
  // capte ; la carte de fin
  const r = await ev(async () => {
    const J = CL.jeu, T = CL.traitement, tel = J.tel, log = [];
    const obj = () => document.querySelector('#objectif')?.textContent || '', toast = () => document.querySelector('#app .ph-toast')?.textContent || '';
    // traiter une parcelle : l'enjambeur posé à son entrée, flèche du haut tenue (le guidage l'engage dans un rang, puis il
    // fait toute la parcelle) ; une fois engagé, la flèche de droite tenue un moment : il ne dévie pas (on ne gère que
    // l'avance) ; rend la parcelle, la durée, l'écart maximal à l'axe du passage pendant le coup de volant, engagé ou non
    const traiter = (id, x, z) => {
      const p = T.parcelles.find(q => q.id === id);
      CL.teleporter(x, z, 0); CL.step(10);
      let n = 0, engage = false, ecartMax = 0, volant = 0; CL.ctrl.ky = -1;
      for (; n < 60 * 200 && !p.traitee; n++) {
        CL.step(1);
        if (T.engage) engage = true;
        // un coup de volant à droite, engagé, au milieu d'un passage
        if (T.engage && volant < 120 && T.pulverise) {
          CL.ctrl.kx = 1; volant++;
          const q = p.q, tr = CL.tr, k = Math.round((tr.pos.x - q.xr) / q.ecart);
          ecartMax = Math.max(ecartMax, Math.abs(tr.pos.x - (q.xr + k * q.ecart)));
        } else CL.ctrl.kx = 0;
      }
      CL.ctrl.ky = 0; CL.ctrl.kx = 0; CL.step(30);
      return [p, n / 60, ecartMax, engage, volant];
    };
    const noter = ids => {
      tel.ouvrir('phyto'); tel.action('rp-nouveau');
      for (const id of ids) tel.action('rp-cocher:' + id);
      tel.action('rp-suite');
      for (let i = 0; i < 3; i++) tel.action('rp-dose:cuivre:1');
      tel.action('rp-suite'); tel.action('rp-suite'); tel.action('rp-cible:Mildiou'); tel.action('rp-suite');
      tel.action('rp-enregistrer');
    };
    try {
      CL.jouer(); CL.step(30);
      log.push(['avant la mission 2, le Registre phyto annonce la mission', (tel.ouvrir('phyto'), document.querySelector('#app').textContent.includes('Mission 2')) && !T.actif]);
      tel.fermer();
      CL.versMission2(); CL.step(300);
      log.push(['au réveil, le lendemain : la mission 2, le message de Claire', T.actif && J.minutes >= 1440 + 420 && J.minutes < 1440 + 480 && tel.notif === 'messages' && obj().includes('Claire')]);
      tel.ouvrir('messages'); tel.action('fil:claire'); tel.fermer(); CL.step(60);
      log.push(['message lu : monter dans l\'enjambeur', T.etape === 'preparer' && obj().includes('enjambeur')]);
      // le tracteur ne pulvérise pas : à l'aire, il faut l'enjambeur
      { const t = CL.vehicule('tracteur').p.pos; CL.teleporter(t.x + 2.4, t.z, 0); } CL.step(3); CL.agir(); CL.finirGeste(); CL.step(3);
      CL.teleporter(-86, -66, Math.PI); CL.step(40);
      log.push(['en tracteur à l\'aire : pas de bouillie, on dit qu\'il faut l\'enjambeur', !T.prete && !J.gestes.actif && document.querySelector('#sous-titre').textContent.includes('enjambeur')]);
      CL.agir(); CL.finirGeste(); CL.step(3);
      const v = CL.vehicule('enjambeur');
      for (let k = 0; k < 40 && !J.auVolant; k++) { const a = k * 0.5; J.joueur.placer(v.p.pos.x + Math.cos(a) * 2.8, v.p.pos.z + Math.sin(a) * 2.8, 0); CL.step(2); CL.agir(); CL.finirGeste(); CL.step(2); }
      CL.teleporter(-86, -66, Math.PI); CL.step(20); CL.finirGeste(3000); CL.step(10); // (l'échelle, en bas et en haut : plus long)
      log.push(['à l\'aire de remplissage, la bouillie est prête ; on est de nouveau au volant de l\'enjambeur', T.prete && T.etape === 'traiter' && J.auVolant && J.veh.genre === 'enjambeur']);
      const [p1, t1, e1, g1, k1] = traiter('perrieres', -147, -116);
      log.push([`Les Perrières traitées (${t1.toFixed(0)} s) : engagé dans un rang, l'enjambeur fait toute la parcelle, à plus de 97 %, puis s'arrête au bout`, p1.traitee && g1 && t1 < 160 && Math.abs(CL.tr.v) < 0.5]);
      log.push([`engagé, le volant ne fait rien : la flèche de droite tenue ${(k1 / 60).toFixed(1)} s, il reste sur le rang (écart ${e1.toFixed(2)} m)`, k1 >= 60 && e1 < 0.6]);
      // une saisie par parcelle (Teddy, 26/11/2026) : on dit laquelle noter et quelle appli ouvrir ; le téléphone vibre,
      // l'icône du Registre phyto est mise en évidence ; la parcelle suivante attend
      log.push(['ensuite : noter Les Perrières, tout de suite (l\'objectif dit le téléphone et l\'appli ; le Registre phyto vibre)', obj().startsWith('Notez Les Perrières dans le Registre phyto') && tel.notif === 'phyto' && !T.cible]);
      tel.ouvrir('accueil');
      log.push(['l\'écran d\'accueil : la notification du Registre phyto, son icône mise en évidence', !!document.querySelector('#app .ph-notif[data-a="ouvrir:phyto"]') && !!document.querySelector('#app .ph-ico.conseil [class~="phyto"]')]);
      tel.fermer();
      { // dans Le Clos sans avoir noté Les Perrières : les rampes restent repliées, on dit de noter d'abord
        const c = T.parcelles.find(q => q.id === 'clos');
        CL.teleporter(-36, -116, 0); CL.step(10); CL.ctrl.ky = -1; CL.step(300); CL.ctrl.ky = 0; CL.step(20);
        log.push(['dans Le Clos sans avoir noté Les Perrières : rien n\'est traité, on dit de noter d\'abord', c.faites === 0 && !T.guidage && T.ouvert < 0.05 && T.aideCle === 'noter']);
      }
      tel.ouvrir();
      const cons = () => document.querySelector('#app .consigne')?.textContent || '';
      log.push(['le téléphone s\'ouvre sur le Registre phyto : la consigne, « Noter un traitement » mis en évidence', tel.app === 'phyto' && cons().includes('Noter un traitement') && !!document.querySelector('#app [data-a="rp-nouveau"].guide')]);
      tel.action('rp-nouveau');
      log.push(['étape 1 : la consigne dit de cocher Les Perrières, mise en évidence', cons().includes('Cochez Les Perrières') && !!document.querySelector('#app .rp-case.guide[data-a="rp-cocher:perrieres"]')]);
      tel.action('rp-cocher:clos'); tel.action('rp-suite');
      const refusP = tel.app === 'phytoP' && toast().includes('pas encore traitée');
      tel.action('rp-cocher:clos'); tel.action('rp-cocher:perrieres');
      const suiteVue = !!document.querySelector('#app [data-a="rp-suite"].guide');
      tel.action('rp-suite');
      const guideDose = cons().includes('1,5 kg/ha') && !!document.querySelector('#app [data-a="rp-dose:cuivre:1"].guide');
      tel.action('rp-dose:synthese:1'); tel.action('rp-suite'); const refusBio = tel.app === 'phytoD' && toast().includes('bio');
      tel.action('rp-dose:synthese:-1'); tel.action('rp-dose:soufre:1'); tel.action('rp-suite'); const refusCuve = tel.app === 'phytoD' && toast().includes('pas dans la cuve');
      tel.action('rp-dose:soufre:-1'); for (let i = 0; i < 2; i++) tel.action('rp-dose:cuivre:1'); tel.action('rp-suite');
      const refusDose = tel.app === 'phytoD' && toast().includes('1,5 kg/ha');
      tel.action('rp-dose:cuivre:1'); tel.action('rp-suite'); tel.action('rp-suite'); tel.action('rp-cible:Oïdium'); tel.action('rp-suite');
      const refusCible = tel.app === 'phytoC' && !!document.querySelector('#app .rp-puce.guide[data-a="rp-cible:Mildiou"]');
      tel.action('rp-cible:Oïdium'); tel.action('rp-cible:Mildiou'); tel.action('rp-suite'); tel.action('rp-enregistrer');
      log.push(['le registre guide chaque écran (la parcelle, le + de la dose, la cible, Suivant quand c\'est juste)', suiteVue && guideDose]);
      log.push(['le registre refuse une parcelle pas traitée, un produit pas bio, le soufre (pas dans la cuve), une mauvaise dose, une autre cible', refusP && refusBio && refusCuve && refusDose && refusCible]);
      log.push(['enregistré : une ligne de plus, Les Perrières seules, envoyée, qui dit qui a saisi et quand ; la suite : Le Clos', T.registre.length === 3 && T.registre[0].parcelles.join() === 'Les Perrières' && T.registre[0].statut === 'envoye' && T.registre[0].par.startsWith('vous') && !/· 0/.test(T.registre[0].quand) && cons().includes('Le Clos')]);
      tel.fermer(); CL.step(30);
      log.push(['le téléphone fermé : direction Le Clos (parcelle 2 sur 3)', obj().includes('Le Clos') && obj().includes('2 sur 3') && !T.aDire]);
      const [p2, t2, e2, g2] = traiter('clos', -36, -116);
      log.push([`Le Clos traité (${t2.toFixed(0)} s), puis à noter`, p2.traitee && g2 && t2 < 160 && obj().startsWith('Notez Le Clos')]);
      tel.ouvrir('phyto'); tel.action('rp-nouveau'); tel.action('rp-cocher:perrieres'); tel.action('rp-suite');
      const refusDeja = tel.app === 'phytoP' && toast().includes('déjà notée');
      tel.action('rp-cocher:perrieres'); tel.fermer(); T.saisie = null;
      noter(['clos']);
      log.push(['Le Clos : Les Perrières refusées (déjà notées), puis Le Clos noté et envoyé', refusDeja && T.registre.length === 4 && T.registre[0].parcelles.join() === 'Le Clos' && T.registre[0].statut === 'envoye']);
      tel.fermer(); CL.step(30);
      const [p3, t3] = traiter('grandschamps', -29, 24);
      log.push([`Les Grands Champs traités (${t3.toFixed(0)} s) ; pas de réseau : la noter quand même, sur place`, p3.traitee && !T.reseau && obj().startsWith('Sans réseau, notez quand même Les Grands Champs') && document.querySelector('#tel-res').textContent === 'Pas de service']);
      tel.ouvrir('phyto'); tel.action('rp-nouveau'); tel.action('rp-cocher:grandschamps'); tel.action('rp-suite');
      for (let i = 0; i < 3; i++) tel.action('rp-dose:cuivre:1');
      tel.action('rp-suite'); tel.action('rp-suite'); tel.action('rp-cible:Mildiou'); tel.action('rp-suite');
      const consSans = cons().includes('Pas de réseau ici');
      tel.action('rp-enregistrer');
      log.push(['sans réseau : la consigne le dit ; noté, en attente d\'envoi ; l\'appli dit qu\'il partira dès que ça capte', consSans && T.registre[0].statut === 'attente' && toast().includes('quand ça capte') && !!document.querySelector('#app .rp-sync.non') && cons().includes('remontez vers la route')]);
      tel.fermer(); CL.step(30);
      log.push(['objectif : remonter vers la route', obj().includes('ça capte')]);
      CL.teleporter(-55, 12, Math.PI); CL.step(200);
      log.push(['le réseau revient : envoyé, la journée de traitement est finie', T.registre[0].statut === 'envoye' && T.etape === 'fin']);
      CL.step(60 * 7);
      log.push(['la carte de fin, avec la prévente du registre ; la mission 2 est enregistrée comme gagnée', J.finVue && document.querySelector('#fin-titre').textContent.includes('Registre phyto') && !document.querySelector('#fin-cta').hidden && CL.SAUVE.gagnees.traitement === true]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message, false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await capture('fin');
}

if (scenario === 'habillage') {
  // la mission 3 (Teddy, 25/11/2026) : après la journée de traitement, on rentre dormir ; au réveil, le message de
  // l'imprimerie ; la remorque pas encore là ; l'échantillon à pied, au carton ouvert du chai ; en van, en conduite
  // assistée, jusqu'au labo ; l'œnologue ; Marc prépare la remorque ; le bulletin ; la fiche Viticode, refusée tant
  // qu'elle ne correspond pas au bulletin, publiée, testée (l'âge, la langue) ; le QR code personnalisé (le titre et la
  // valeur énergétique gardés), téléchargé, envoyé ; le BAT validé ; de retour au domaine, Marc dit que la remorque est
  // prête ; le van ne l'attelle pas ; le tracteur recule, Marc attelle (on reste au volant) ; jusqu'à l'imprimerie, dans
  // la zone d'activités ; on dételle ; Julien rentre les six palox au chariot élévateur ; on rentre dormir ; le message
  // de l'imprimerie (photo, lien de la fiche) ; on va reprendre la remorque, Julien attelle ; on la ramène au chai, on la
  // dételle ; la carte de fin
  // (Marc tutoie, dans tout le jeu : un salarié du domaine, qui travaille avec nous ; ses répliques des missions 3 et 4)
  {
    const T = await import(new URL('../src/textes.js', import.meta.url)), l = [];
    const voir = o => { if (Array.isArray(o)) o.forEach(voir); else if (o && typeof o === 'object') { if (o.qui === 'Marc' && typeof o.txt === 'string') l.push(o.txt); else Object.values(o).forEach(voir); } else if (typeof o === 'function') { for (const a of [[true], [false], ['x', 'y']]) { try { voir(o(...a)); } catch (_) { /* (une réplique qui veut autre chose) */ } } } };
    voir(T.HABILLAGE); voir(T.PORTES_MISSION);
    const vous = l.filter(t => /\b(vous|votre|vos|Venez|Arrêtez|Reculez|Laissez|Prenez)\b/.test(t));
    ok(l.length >= 25 && !vous.length, `Marc tutoie, en mission 3 comme en mission 4 (${l.length} répliques${vous.length ? ' ; au vous : ' + vous.join(' / ') : ''})`);
  }
  const r = await ev(async () => {
    const J = CL.jeu, H = CL.habillage, R = J.remorque, tel = J.tel, L = J.lieux, log = [];
    const obj = () => document.querySelector('#objectif')?.textContent || '', toast = () => document.querySelector('#app .ph-toast')?.textContent || '', app = () => document.querySelector('#app').textContent;
    const dit = () => document.querySelector('#sous-titre').textContent;
    const essai = (a, attendu) => { tel.action(a); return toast().includes(attendu); };
    // conduite assistée au doigt jusqu'à ce que but() soit vrai : durée, chocs, butées de la remorque
    // (arrêté plus de 12 s : bloqué ; sauf le temps où la conduite assistée laisse exprès passer quelqu'un, pilote.cede, 30 s
    // au plus : une voiture et le car qui passent au pas devant le labo, JOURNAL, lot 46)
    const rouler = (but, max = 60 * 150) => {
      const C = CL.ctrl; let t = 0, chocs = 0, butees = 0, arret = 0, cede = 0;
      C.id = 1; C.jx = 0; C.jy = 0;
      for (let k = 0; k < max && !but(); k++) {
        CL.step(1); t += 1 / 60;
        // (la route gardée dégagée : une voiture de la départementale qui revient du bout du monde vers le bourg et le
        // domaine y est renvoyée ; sinon, selon le moment, elle croisait le tracteur au carrefour de la rue de la place et
        // chacun attendait l'autre)
        if (this.libre) for (const w of CL.voitures()) if (w.x > -125 && w.x < 235) w.x = w.sens > 0 ? 330 : -330;
        if (CL.tr.chocVu > 0.15) chocs++;
        if (CL.attelage.bute) butees++;
        if (Math.abs(CL.tr.v) < 0.25 && !J.gestes.actif) { arret += 1 / 60; if (CL.pilote.cede) cede += 1 / 60; } else { arret = 0; cede = 0; }
        if (arret - Math.min(cede, 30) > 12) break;
      }
      C.id = null;
      return { t: Math.round(t), chocs, butees, ok: but() };
    };
    const monterDans = genre => { const v = CL.vehicule(genre), p = v.p.pos; CL.teleporter(p.x + Math.cos(v.p.h) * 2.4, p.z - Math.sin(v.p.h) * 2.4, 0); CL.step(3); CL.agir(); CL.finirGeste(); CL.step(3); return J.auVolant && J.veh.genre === genre; };
    let marc, julien;
    try {
      CL.jouer(); CL.step(30);
      marc = CL.gens3.liste[2]; julien = CL.gens3.liste[1];
      tel.ouvrir('viticode');
      log.push(['avant la mission 3, Viticode l\'annonce', app().includes('mission 3') && !H.actif]);
      tel.fermer();
      CL.versMission2(); CL.step(60); CL.versMission3(); CL.step(300);
      log.push(['au réveil, le jeudi : la mission 3, le message de l\'imprimerie ; la remorque est rangée vide sous le hangar, Marc pas encore là',
        H.actif && J.minutes >= 2 * 1440 + 420 && J.minutes < 2 * 1440 + 480 && !R.attelee && Math.hypot(R.ici.x - L.remorque.range.x, R.ici.z - L.remorque.range.z) < 0.5 && CL.mRem.palox.userData.vu.every(v => !v) && marc.etat === 'dedans' && tel.notif === 'messages' && obj().includes('imprimerie')]);
      tel.ouvrir('messages'); tel.action('fil:imprimerie'); tel.fermer(); CL.step(60);
      log.push(['message lu : l\'échantillon, au chai', H.etape === 'jour' && obj().includes('chai') && H.cible === J.carton]);
      // l'échantillon, à pied, au carton ouvert du chai
      CL.teleporter(J.carton.x - 1.0, J.carton.z, Math.PI / 2); CL.step(10);
      log.push(['au carton ouvert du chai : « Prendre un échantillon »', H.echantillonProche]);
      CL.agir(); CL.finirGeste(); CL.step(5);
      log.push(['échantillon pris ; la balise : le labo', H.echantillon === 'pris' && H.cible === L.arrets.labo && obj().includes('labo')]);
      // en van, en conduite assistée, jusqu'au labo
      log.push(['au volant du van', monterDans('van')]);
      const a = rouler(() => J.gestes.actif && H.occupe);
      log.push([`en van, en conduite assistée jusqu'au labo (${a.t} s) : aucun choc (${a.chocs})`, a.ok && a.chocs === 0]);
      CL.finirGeste(3000); CL.step(60 * 4);
      log.push(['échantillon donné, l\'œnologue le rentre au labo ; pendant ce temps, Marc a préparé la remorque, à sa place', H.echantillon === 'depose' && CL.gens3.liste[0].etat !== 'dehors' && J.auVolant
        && CL.mRem.palox.userData.vu.every(v => v) && Math.hypot(R.ici.x - L.remorque.x, R.ici.z - L.remorque.z) < 0.5 && marc.etat === 'dehors' && obj().includes('Marc')]);
      CL.step(60 * 26);
      log.push(['le bulletin arrive (Messages)', H.bulletin && tel.notif === 'messages' && H.fil === 'labo']);
      tel.ouvrir('messages'); tel.action('fil:labo');
      log.push(['le bulletin : 12,5 % vol, glucides 0,8 g, sucres 0,2 g', app().includes('12,5 % vol') && app().includes('0,8 g') && app().includes('0,2 g')]);
      tel.action('ouvrir:viticode'); tel.action('vc-fiche');
      const refus = [];
      refus.push(essai('vc-publier', 'Remplissez'));
      for (const k of ['nom', 'millesime', 'appellation', 'lot']) tel.action('vc-remplir:' + k);
      tel.action('vc-couleur:Blanc'); refus.push(essai('vc-publier', 'rouge'));
      tel.action('vc-couleur:Rouge'); for (let i = 0; i < 4; i++) tel.action('vc-degre:1');
      refus.push(essai('vc-publier', 'raisins'));
      tel.action('vc-ingr:raisins'); refus.push(essai('vc-publier', 'feuille'));
      tel.action('vc-bio'); refus.push(essai('vc-publier', 'sulfites'));
      tel.action('vc-ingr:sulfites'); tel.action('vc-ingr:gomme'); refus.push(essai('vc-publier', 'Gomme arabique'));
      tel.action('vc-ingr:gomme'); refus.push(essai('vc-publier', 'Glucides'));
      for (let i = 0; i < 8; i++) tel.action('vc-val:glucides:1');
      for (let i = 0; i < 2; i++) tel.action('vc-val:sucres:1');
      refus.push(essai('vc-publier', 'énergie'));
      tel.action('vc-label:Bio'); tel.action('vc-calculer');
      const e = H.fiche.energie;
      log.push(['la fiche refuse ce qui ne correspond pas au bulletin : champs, couleur, raisins, bio, sulfites, un ingrédient en trop, glucides, énergie', refus.length === 8 && refus.every(x => x)]);
      log.push([`l'énergie calculée : ${e.kj} kJ, ${e.kcal} kcal (alcool 29 kJ/g, glucides 17 kJ/g)`, e.kj === 299.6 && e.kcal === 72.24]);
      tel.action('vc-publier'); CL.step(10);
      log.push([`publiée : son QR code (objectif : ${obj()})`, H.publiee && tel.app === 'vcQr' && obj().includes('testez')]);
      tel.action('vc-tester');
      log.push(['« Testez-moi ! » : d\'abord « Avez-vous plus de 18 ans ? »', app().includes('Avez-vous plus de 18 ans')]);
      tel.action('vc-age:oui');
      const fiche = document.querySelector('#app').innerHTML;
      log.push(['la fiche : raisins bio, sulfites en gras, 299,6 kj / 72,24 kcal (en français, la virgule), le label bio', H.testee && fiche.includes('Raisins*') && fiche.includes('<b>Sulfites</b>') && fiche.includes('299,6 kj / 72,24 kcal') && fiche.includes('Agriculture biologique')]);
      tel.action('vc-langues'); tel.action('vc-lg:de');
      log.push(['en allemand : Zutaten, Nährwertdeklaration', app().includes('Zutaten') && app().includes('Nährwertdeklaration')]);
      tel.action('vc-fermer-test'); tel.action('vc-telecharger');
      tel.action('vc-regler:titre:0'); const sansTitre = essai('vc-dl', 'Ingrédients');
      tel.action('vc-regler:titre:1'); tel.action('vc-regler:pied:0'); const sansPied = essai('vc-dl', 'valeur énergétique');
      tel.action('vc-regler:pied:1'); tel.action('vc-regler:couleur:#8e2a3b');
      log.push(['le QR code ne se télécharge pas sans le titre « Ingrédients » ni sans la valeur énergétique', sansTitre && sansPied && !H.telecharge]);
      tel.action('vc-dl');
      log.push(['téléchargé : la feuille de partage, l\'imprimerie', H.telecharge && tel.app === 'vcPartage' && app().includes('Imprimerie Saint-Vincent')]);
      tel.action('vc-envoyer'); CL.step(60 * 6);
      log.push(['envoyé ; le BAT de l\'imprimerie arrive', H.envoye && H.bat === 'recu' && tel.app === 'messages']);
      tel.action('vc-accord'); CL.step(120);
      log.push(['BAT validé ; la balise : la remorque, au domaine', H.bat === 'ok' && H.cible === R.approche && app().includes('j\'imprime')]);
      tel.fermer(); CL.step(5);
      // de retour au domaine, en van : Marc dit que la remorque est prête ; le van ne l'attelle pas
      const c = rouler(() => H.annonce || J.gestes.actif);
      // (s'il s'est arrêté en route : ce qui est autour de lui, et la conduite assistée, pour comprendre)
      const autour = () => { const p = CL.tr.pos; return ` ; arrêté là, cap ${CL.tr.h.toFixed(2)}, demi-tour ${JSON.stringify(CL.pilote.demi)}, ${J.heureTxt} ; autour : ` + CL.autos.filter(o => o && o.x !== undefined && o.x < 1e5 && (o.demiCar || Math.hypot(o.x - p.x, o.z - p.z) < 25)).map(o => `${o.demiCar ? 'car' : o.velo ? 'cycliste' : o.zVoie !== undefined ? 'voiture' : o.veh ? 'véhicule' : 'piéton'} en ${o.x.toFixed(1)}, ${o.z.toFixed(1)} (v ${(o.v ?? 0).toFixed(1)}${o.demiCar ? ', ' + o.etat + (o.obst ? ', retenu par ' + (o.obst.veh ? 'un véhicule' : o.obst.velo ? 'un cycliste' : o.obst.zVoie !== undefined ? 'une voiture' : 'un piéton') + ' en ' + o.obst.x.toFixed(1) + ', ' + o.obst.z.toFixed(1) : '') + ', coincé ' + o.coince.toFixed(0) + ' s' : ''}${o.zVoie !== undefined ? ', dépasse ' + o.dep + (o.obst ? ', retenue par ' + (o.obst.veh ? 'un véhicule' : o.obst.velo ? 'un cycliste' : o.obst.couche ? 'un poteau' : 'quelqu\'un') + ' en ' + o.obst.x.toFixed(1) + ', ' + o.obst.z.toFixed(1) : '') : ''}${o.velo ? ', ' + (o.etat || '') : ''})`).join(' ; ') + ` ; le van à ${CL.tr.v.toFixed(2)} m/s`; };
      log.push([`de retour au domaine en van (${c.t} s, en ${CL.tr.pos.x.toFixed(0)}, ${CL.tr.pos.z.toFixed(0)}) : Marc dit que la remorque est prête${H.annonce ? '' : autour()}`, H.annonce && dit().includes('prête')]);
      CL.teleporter(-90, -9, 0); CL.step(60 * 9);
      log.push(['en van devant le timon : pas d\'attelage, il faut le tracteur', J.auVolant && J.veh.genre === 'van' && !J.gestes.actif && !R.attelee && H.aideCle === 'remorque']);
      CL.agir(); CL.finirGeste(); CL.step(3);
      CL.vehicule('van').p.placer(L.van.x, L.van.z, L.van.h); CL.step(3);
      // le tracteur : arrêté devant le timon, il recule tout seul ; Marc attelle ; on reste au volant
      monterDans('tracteur');
      CL.teleporter(-90, -9, 0); CL.step(30);
      log.push(['en tracteur devant le timon, l\'attelage commence', J.gestes.actif && H.occupe]);
      let descendu = false, timon = 9;
      for (let n = 0; n < 4000 && J.gestes.actif; n++) { CL.step(1); if (!J.auVolant) descendu = true; const A = CL.attelage.anneau({ x: 0, z: 0 }); timon = Math.min(timon, Math.hypot(marc.p.pos.x - A.x, marc.p.pos.z - A.z)); }
      CL.step(10);
      log.push([`attelée par Marc (il est allé au timon : à ${timon.toFixed(1)} m de l'anneau), on est resté au volant ; la balise : l'imprimerie`, R.attelee && H.attelee && !descendu && J.auVolant && J.veh.genre === 'tracteur'
        && timon < 1.2 && ['range', 'dehors'].includes(marc.etat) && H.cible === L.entrepot.depot]);
      const d = rouler(() => J.gestes.actif && H.occupe);
      log.push([`en conduite assistée jusqu'à l'imprimerie, dans la zone d'activités (${d.t} s) : aucun choc, la remorque ne bute pas (${d.chocs}, ${d.butees}) ; on dételle ; Marc, lui, est rentré à la maison${d.ok ? '' : autour()}`, d.ok && d.chocs === 0 && d.butees === 0 && marc.etat === 'dedans' && !marc.p.m.groupe.visible]);
      CL.finirGeste(4000); CL.step(10);
      { const D = L.entrepot.depot, p = R.ici;
        log.push([`dételée dans la cour, à ${Math.hypot(p.x - D.x, p.z - D.z).toFixed(1)} m de sa place ; Julien va à son chariot`, H.livre && !R.attelee && Math.hypot(p.x - D.x, p.z - D.z) < 2.5 && obj().includes('chariot')]); }
      // (Julien monte sur son chariot par le marchepied, la pose debout mêlée à la pose assise ; le moteur du chariot tourne)
      const jul = CL.gens3.liste[1], chariot0 = CL.son.chariot; let monte = 0, sons = 0;
      CL.son.chariot = (...a) => { sons++; return chariot0(...a); };
      let n = 0; for (; n < 60 * 150 && !H.decharge; n++) { CL.step(1); if (jul.p.transition > 0.1 && jul.p.transition < 0.9) monte++; }
      CL.son.chariot = chariot0;
      CL.step(10);
      log.push([`Julien monte sur son chariot (${(monte / 60).toFixed(1)} s, pas d'un coup) ; son moteur s'entend (${sons} fois)`, monte > 20 && sons > 10]);
      log.push([`les six palox rentrés au chariot (${Math.round(n / 60)} s) ; la ligne tourne ; l'habillage prend l'après-midi : rentrer dormir (objectif : ${obj()})`, H.decharge && J.chariot.fini && obj().includes('dormir') && H.cible === L.maison]);
      // rentrer dormir : au réveil, le message de l'imprimerie ; la remorque rechargée, tournée vers la sortie
      CL.agir(); CL.finirGeste(); CL.step(3);
      CL.teleporter(L.maison.x, L.maison.z + 1, Math.PI); CL.step(5); CL.agir(); CL.finirGeste(); CL.step(60 * 6);
      const E = L.entrepot.retour;
      log.push(['au réveil, le vendredi : le message de l\'imprimerie ; la remorque rechargée de palox habillés, tournée vers la sortie ; le tracteur rentré au domaine',
        H.sms && tel.notif === 'messages' && J.minutes >= 3 * 1440 + 420 && Math.hypot(R.ici.x - E.x, R.ici.z - E.z) < 0.5 && Math.abs(CL.attelage.h - E.h) < 0.01
        && Math.hypot(CL.vehicule('tracteur').p.pos.x - L.tracteur.x, CL.vehicule('tracteur').p.pos.z - L.tracteur.z) < 1 && obj().includes('imprimerie')]);
      tel.ouvrir('messages'); tel.action('fil:imprimerie');
      log.push(['le message : la photo de la bouteille habillée, le lien de sa fiche', app().includes('sont habillés') && !!document.querySelector('#app [data-a="vc-tester:sms"]') && !!document.querySelector('#app .bat.photo')]);
      tel.action('vc-tester:sms'); tel.action('vc-age:oui');
      log.push(['le lien du message : la fiche du Clos', app().includes('Ingrédients')]);
      tel.action('vc-fermer-test'); tel.fermer(); CL.step(10);
      // la reprendre : en tracteur, arrêté à l'entrée de la cour ; il se met en travers, recule ; Julien attelle
      monterDans('tracteur');
      const f = rouler(() => J.gestes.actif && H.occupe);
      log.push([`en tracteur jusqu'à l'imprimerie (${f.t} s) : aucun choc (${f.chocs}) ; Julien vient atteler${f.ok ? '' : autour()}`, f.ok && f.chocs === 0]);
      descendu = false;
      for (let k = 0; k < 5000 && J.gestes.actif; k++) { CL.step(1); if (!J.auVolant) descendu = true; }
      CL.step(10);
      log.push([`attelée par Julien, on est resté au volant, le tracteur tourné vers la sortie (cap ${CL.tr.h.toFixed(2)}) ; Marc attend devant le chai, sur le transpalette`, R.attelee && H.attelee && !descendu && Math.cos(CL.tr.h) < -0.95 && julien.etat === 'dehors' && H.cible === L.remorque.chai.arret
        && marc.etat === 'pilote' && Math.hypot(CL.mTP.groupe.position.x + 84.6, CL.mTP.groupe.position.z + 50.6) < 0.5]);
      const g = rouler(() => J.gestes.actif && H.occupe);
      log.push([`jusqu'au chai (${g.t} s) : aucun choc, la remorque ne bute pas (${g.chocs}, ${g.butees}) ; on la pose${g.ok ? '' : autour()}`, g.ok && g.chocs === 0 && g.butees === 0]);
      CL.finirGeste(5000); CL.step(10);
      { const C = L.remorque.chai, p = R.ici;
        log.push([`posée au chai, à ${Math.hypot(p.x - C.x, p.z - C.z).toFixed(1)} m de sa place ; Marc rentre les palox au transpalette, la grande porte s'ouvre`, H.marc && !H.rentree && !R.attelee && Math.hypot(p.x - C.x, p.z - C.z) < 2.5 && H.etape === 'jour' && !!CL.dechChai && obj().includes('Marc')]); }
      // Marc range les six palox au chai : sur le transpalette, les mains au timon ; la mission est gagnée quand c'est fait
      { let n = 0, haut = 0; const D = () => CL.dechChai;
        for (; n < 60 * 240 && !D().fini; n++) { CL.step(1); haut = Math.max(haut, CL.mTP.tablier.position.y); }
        log.push([`Marc a rangé les six palox au chai en ${(n / 60).toFixed(0)} s (fourches montées à ${haut.toFixed(2)} m), deux par pile devant les cuves ; la porte était ouverte ; la mission 3 est gagnée`,
          D().fini && D().stock.count === 6 && haut > 1.1 && H.rentree && !H.marc && H.etape === 'fin' && CL.SAUVE.gagnees.habillage === true && CL.monde.porteChai.k > 0.5]); }
      CL.step(60 * 7);
      log.push(['la carte de fin, avec viticode.fr', J.finVue && document.querySelector('#fin-titre').textContent.includes('Viticode') && !document.querySelector('#fin-cta').hidden && document.querySelector('#fin-cta').href.startsWith('https://viticode.fr')]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await capture('fin');
}

if (scenario === 'nuit') {
  // au clavier, les flèches font marcher et Maj courir ; la nuit tombe avec l'heure ; devant la maison du domaine, on rentre
  // dormir et l'on ressort au matin
  const r = await ev(async () => {
    const J = CL.jeu, log = [], nuit = () => CL.monde.ciel.userData.dome.material.uniforms.uNuit.value;
    const touche = (type, code, key = code) => dispatchEvent(new KeyboardEvent(type, { code, key }));
    try {
      CL.jouer(); CL.step(60);
      CL.teleporter(-93, -58, 0); CL.step(5); // (dans la cour, à l'est de l'arbre)
      touche('keydown', 'ArrowUp'); CL.step(90);
      const marche = CL.joueur.v;
      touche('keydown', 'ShiftLeft', 'Shift'); CL.step(60);
      const course = CL.joueur.v;
      touche('keyup', 'ShiftLeft', 'Shift'); touche('keyup', 'ArrowUp'); CL.step(30);
      log.push(['au clavier : la flèche fait marcher (' + marche.toFixed(1) + ' m/s), Maj courir (' + course.toFixed(1) + ' m/s)', Math.abs(marche - 1.6) < 0.15 && course > 5]);
      log.push(['17 h 40 : la lumière dorée', nuit() === 0]);
      // la zone d'activités : la tonnellerie vit (le feu, le cercleur, la rouleuse) ; on entre chez Solumatic par la façade
      // est (l'extérieur est retiré de la scène, la caméra à hauteur d'homme, ceux qui y travaillent), les cloisons et les
      // meubles arrêtent, quelqu'un de l'équipe va chercher un café, le baby-foot joue ; on ressort, tout revient
      {
        const T = CL.tonnellerie, S = CL.solu, M = CL.monde, LS = M.lieux.solumatic, etq = t => [...document.querySelectorAll('.etiquette.action')].some(e => !e.hidden && e.textContent.startsWith(t));
        CL.teleporter(222.5, -30.5, 0.9); CL.step(60 * 20);
        log.push(['la tonnellerie vit : le cercleur frappe (' + T.ce.coups + ' coups en 20 s), le feu brûle, la rouleuse roule sa barrique (' + T.ro.etat + ')', T.ce.coups >= 18 && T.flammes.visible && T.ro.etat === 'roule' && T.futs.some(f => f.visible)]);
        CL.teleporter(LS.dehors.x + 0.6, LS.dehors.z, -Math.PI / 2); CL.step(20);
        const propose = etq('Entrer chez Solumatic'), n0 = CL.scene.children.length;
        CL.agir(); CL.finirGeste(); CL.step(10);
        const n1 = CL.scene.children.length, c = CL.camera.position, j = CL.joueur.pos, la = S.gens.filter(g => g.etat !== 'absent');
        log.push(['chez Solumatic : « Entrer », dedans, l\'extérieur retiré de la scène (' + n0 + ' -> ' + n1 + ' objets), ' + S.gens.length + ' de l\'équipe, ' + la.length + ' encore là', propose && J.dedans === 'solumatic' && CL.isoles && n1 < 60 && M.interieurSolu.visible && S.gens.length === 22 && la.length >= 4 && la.every(g => g.p.m.groupe.visible || g.dehors)]);
        log.push(['la caméra suit à hauteur d\'homme, sous le plafond (y = ' + c.y.toFixed(2) + ', à ' + Math.hypot(c.x - j.x, c.z - j.z).toFixed(2) + ' m)', c.y > 1.5 && c.y < 2.75 && Math.hypot(c.x - j.x, c.z - j.z) > 0.4]);
        const H = S.P.hall; CL.teleporter((H.x0 + H.x1) / 2, H.z0 + 2.2, Math.PI); CL.step(3);
        touche('keydown', 'ArrowUp'); CL.step(60 * 4); touche('keyup', 'ArrowUp'); CL.step(10);
        const zN = CL.joueur.pos.z;
        log.push(['dedans, on marche dans l\'entrée jusqu\'au banc, qui arrête (z = ' + zN.toFixed(2) + ')', zN > H.z0 + 0.5 && zN < H.z0 + 1.15]);
        const m = la.find(g => g.etat === 'poste' && g.mode === 'assis' && !g.tache), x0 = m && m.home.x, z0 = m && m.home.z;
        if (m) S.envoyer(m.id, 'cafe');
        CL.teleporter(S.V.cibles.atlas[0], S.V.cibles.atlas[1], Math.PI); CL.step(60 * 26);
        const loin = m ? Math.hypot(m.p.pos.x - x0, m.p.pos.z - z0) : 0;
        log.push([(m ? m.e.prenom : 'personne') + ' se lève et va jusqu\'à la cuisine (' + loin.toFixed(1) + ' m de sa place)', m && loin > 6 && !m.p.assis]);
        const deux = S.gens.filter(g => g.etat === 'poste' && g.mode === 'assis' && !g.tache && g !== m), b0 = S.balle.position.z;
        if (deux.length >= 2) S.envoyer(deux[0].id, 'babyfoot', deux[1].id);
        CL.step(60 * 30); // (de la maintenance à Atlas, par les couloirs : 25 m à pied, et l'on se lève d'abord)
        log.push(['au baby-foot, la balle roule', S.balle.visible && Math.abs(S.balle.position.z - b0) > 0.01]);
        CL.teleporter(LS.dedans.x - 0.3, LS.dedans.z, Math.PI / 2); CL.step(10);
        const sortir = etq('Sortir');
        CL.agir(); CL.finirGeste(); CL.step(5);
        log.push(['on ressort : dehors, l\'extérieur revenu (' + CL.scene.children.length + ' objets), le toit, l\'intérieur plus dessiné', sortir && !J.dedans && !CL.isoles && CL.scene.children.length === n0 && M.toitSolu.visible && !M.interieurSolu.visible && CL.joueur.pos.x > LS.seuil.x - 0.2 && CL.joueur.m.groupe.visible]);
        CL.teleporter(-93, -58, 0); CL.step(5);
      }
      J.minutes = 19 * 60 + 15; CL.step(5);
      log.push(['19 h 15 : le soir tombe (' + nuit().toFixed(2) + ')', nuit() > 0.3 && nuit() < 0.9]);
      J.minutes = 21 * 60; CL.step(5);
      const f = CL.scene.fog.color;
      log.push(['21 h : la nuit, la brume bleu nuit', nuit() === 1 && f.b > f.r && f.r < 0.1]);
      const tr = CL.vehicule('tracteur');
      log.push(['la nuit, les voitures roulent phares allumés ; le tracteur garé, éteint', CL.voitures().every(v => v.mesh.userData.phares.groupe.visible && v.mesh.userData.phares.flaque.visible) && !tr.m.phares.groupe.visible]);
      { const p = tr.p.pos; CL.teleporter(p.x + 2.4, p.z, 0); } CL.step(3); CL.agir(); CL.finirGeste(); CL.step(3);
      log.push(['au volant du tracteur, ses phares s\'allument', J.auVolant && tr.m.phares.groupe.visible && tr.m.phares.flaque.visible]);
      CL.agir(); CL.finirGeste(); CL.step(3);
      log.push(['descendu, ils s\'éteignent', !J.auVolant && !tr.m.phares.groupe.visible]);
      CL.teleporter(-100, -56.8, Math.PI); CL.step(20);
      log.push(['devant la maison : « Rentrer dormir »', [...document.querySelectorAll('.etiquette.action')].some(e => !e.hidden && e.textContent.startsWith('Rentrer dormir'))]);
      CL.agir(); CL.finirGeste(); CL.step(5);
      log.push(['on ressort au matin, 7 h, le lendemain', J.heureTxt === '07:00' && J.minutes >= 1440 + 420 && !J.gestes.actif]);
      J.minutes += 40; CL.step(5);
      log.push(['7 h 40 : le jour est revenu, phares éteints', nuit() === 0 && CL.voitures().every(v => !v.mesh.userData.phares.groupe.visible)]);
      // le domaine : le tracteur et l'enjambeur rangés dans le hangar, derrière le chai ; le transpalette dans la troisième
      // travée ; Marc (mission 3) s'écarte en criant quand on fonce sur lui en tracteur
      {
        const L = J.lieux, tr = CL.vehicule('tracteur'), en = CL.vehicule('enjambeur'), dans = (v, l) => Math.hypot(v.p.pos.x - l.x, v.p.pos.z - l.z) < 0.5;
        log.push(['le tracteur, l\'enjambeur et le transpalette rangés dans le hangar', dans(tr, L.tracteur) && dans(en, L.enjambeur) && L.tracteur.z < -80 && Math.hypot(CL.mTP.groupe.position.x - L.transpalette.x, CL.mTP.groupe.position.z - L.transpalette.z) < 0.5]);
        J.remorque.preparer(); const m = CL.gens3.liste[2];
        { const p = tr.p.pos; CL.teleporter(p.x + 2.4, p.z, 0); } CL.step(3); CL.agir(); CL.finirGeste();
        CL.tr.placer(m.p.pos.x + 0.3, m.p.pos.z + 16, Math.PI); CL.step(5);
        CL.ctrl.ky = -1; let saut = false, dmin = 99;
        for (let i = 0; i < 240; i++) { CL.step(1); if (m.p.sautT > 0) saut = true; dmin = Math.min(dmin, Math.hypot(CL.tr.pos.x - m.p.pos.x, CL.tr.pos.z - m.p.pos.z)); }
        CL.ctrl.ky = 0; CL.step(30);
        log.push([`Marc s'écarte du tracteur qui fonce sur lui (au plus près : ${dmin.toFixed(1)} m), en criant`, saut && dmin > 1.6 && m.p.etq && m.p.etq.el.textContent.startsWith('Attention aux accidents du travail')]);
      }
    } catch (e) { log.push(['scénario interrompu : ' + e.message, false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
}

if (scenario === 'conduite') {
  // toute la tournée en conduite assistée au doigt (doigt posé, sans tourner) : VEHICULE=van pour le van
  const r = await ev(VEH => {
    const q = s => document.querySelector(s), m = CL.mission, T = CL.jeu.tel, J = CL.jeu, log = [];
    const saisir = n => { for (let i = 0; i < n; i++) q('[data-a="qte:1"]').click(); q('[data-a="signer"]').click(); };
    CL.jouer(); CL.step(260); q('#poche').click(); q('[data-a="rappel:cave"]').click(); CL.step(900); saisir(6);
    q('[data-a="ouvrir:bureau"]').click(); q('[data-a="rappel:treille"]').click(); CL.step(700); saisir(3);
    q('[data-a="ouvrir:bureau"]').click(); q('[data-a="rappel:bar"]').click(); q('[data-a="msg"]').click(); CL.step(400); T.action('cmd:bar'); saisir(2);
    q('[data-a="ouvrir:bureau"]').click(); q('[data-a="cheque"]').click(); q('[data-a="prospect"]').click(); T.fermer(); CL.step(1500);
    { const p = CL.vehicule(VEH).p.pos; CL.teleporter(p.x + 2.4, p.z, 0); } CL.step(3); CL.agir(); CL.finirGeste(); CL.step(3);
    const C = CL.ctrl; C.id = 1; C.jx = 0; C.jy = 0;
    let t = 0, chocs = 0, arret = 0, bloque = false, nuits = 0;
    for (let k = 0; k < 60 * 400 && m.etape !== 'pc'; k++) {
      if (T.ouvert && T.app === 'bl') { T.encre = 200; q('#bt-livrer').disabled = false; q('#bt-livrer').click(); }
      // 19 h 30 : les clients ferment (outils.js, HORAIRES) ; on lève le doigt, on descend, on rentre dormir ; le matin, on
      // remonte et la tournée reprend où elle en était (l'itinéraire refait depuis là où le véhicule est resté)
      if (m.fermes && !J.gestes.actif && !T.ouvert) {
        C.id = null; for (let n = 0; n < 600 && Math.abs(CL.tr.v) > 0.3; n++) CL.step(1);
        CL.agir(); CL.finirGeste(); CL.dormir(); nuits++;
        CL.remonter(); C.id = 1; arret = 0;
        continue;
      }
      // chez le prospect : descendre, lui servir un verre, attendre qu'il ait goûté, remonter et reposer le doigt
      if (m.prospect.statut === 'visite' && !J.gestes.actif && !T.ouvert) {
        if (J.auVolant) { CL.agir(); CL.finirGeste(); }
        const f = J.lieux.figurants.auberge; J.joueur.placer(f.x - 1.6, f.z, Math.PI / 2); CL.step(5); CL.agir();
        for (let n = 0; n < 2400 && m.prospect.statut !== 'a_rappeler'; n++) CL.step(1);
        { const p = CL.tr.pos; J.joueur.placer(p.x + 2.4, p.z, 0); } CL.step(3); CL.agir(); CL.finirGeste(); C.id = 1;
      }
      if (m.etape === 'journee' && m.arretsPrets.length && !m.aCharger.length && !J.gestes.actif && !T.ouvert) { T.ouvrir('tournee'); q('[data-a="tournee"]').click(); }
      if (m.etape === 'retour' && J.distance(J.lieux.pc) < 6.5 && Math.abs(CL.tr.v) < 0.5) break;
      CL.step(1); t += 1 / 60;
      if (J.gestes.actif && CL.dansVehicule()) CL.traversees++;
      if (CL.tr.chocVu > 0.15) chocs++;
      if (Math.abs(CL.tr.v) < 0.25 && !T.ouvert && !m.attenteBL && !m.attenteCheque && m.etape !== 'chargement') arret += 1 / 60; else arret = 0;
      if (arret > 15) { bloque = true; break; }
    }
    C.id = null;
    log.push(['tournée complète en conduite assistée (' + VEH + ', ' + Math.round(t) + ' s de jeu' + (nuits ? ', reprise au matin après ' + nuits + ' nuit' : '') + ')', !bloque && m.clients.every(c => c.statut === 'livree') && m.retardataire.statut === 'recupere' && J.distance(J.lieux.pc) < 6.5]);
    log.push(['aucun choc en route (' + chocs + ')', chocs === 0]);
    log.push(['le personnage ne traverse jamais un véhicule (' + CL.traversees + ' images)', CL.traversees === 0]);
    return log;
  }, process.env.VEHICULE || 'tracteur').catch(e => [['scénario interrompu : ' + e.message, false]]);
  for (const [msg, c] of r) ok(c, msg);
}

if (scenario === 'eglise') {
  // L'église Saint-Vincent (eglise.js ; Teddy, 01/12/2026 : « une eglise de Loire atlantique majestueuse et authentique ») :
  // vue de la place, de loin et de près, de jour, à l'heure dorée, la nuit (la façade éclairée) ; rien ne gêne les passants,
  // les cyclistes, la conduite assistée autour de la place ; fermée la nuit (on le dit) ; entrer (l'extérieur retiré, la
  // caméra sous les voûtes), marcher dans la nef, regarder le chœur, l'orgue, les vitraux, la crèche ; ceux qui y viennent
  // (l'organiste à sa console, qui joue, la sacristine, un fidèle) ; allumer un lumignon, s'asseoir, se lever ; la
  // fermeture (la sacristine nous raccompagne) ; ressortir (tout revient) ; le coût ; des captures.
  const vue = async (nom, h, cam, j) => { await ev((h, cam, j) => { const J = CL.jeu; J.minutes = Math.floor(J.minutes / 1440) * 1440 + h; if (j) CL.teleporter(...j); CL.step(50); CL.photo(...cam); CL.step(2); }, h, cam, j); await capture(nom); };
  await ev(() => { CL.jouer(); CL.step(60); });
  await vue('place-jour', 660, [86, 1.8, -46, 140, 26, -52], [88, -47, 1.57]);
  await vue('loin-sud', 660, [172, 9, 34, 140, 30, -52], [175, 22, 0]);
  await vue('loin-domaine', 660, [-70, 8, -20, 120, 40, -52], [-72, -22, 1.57]);
  await vue('sud-est', 660, [196, 3, -12, 150, 20, -52], [194, -14, 0]);
  await vue('portail', 660, [109.5, 1.7, -50.2, 117, 5.2, -52], [111, -51, 1.57]);
  await vue('doree', 975, [84, 2.2, -38, 140, 26, -52], [88, -47, 1.57]);
  await vue('nuit', 1290, [84, 2.2, -38, 140, 26, -52], [88, -47, 1.57]);
  await ev(() => CL.photo());
  const r = await ev(async () => {
    const J = CL.jeu, E = CL.eglise, L = J.lieux.eglise, log = [], jour = Math.floor(J.minutes / 1440);
    const heure = h => { J.minutes = jour * 1440 + h; CL.step(40); };
    const boites = CL.col.boites.filter(b => !b.fantome && b.x0 > 111 && b.x1 < 185 && b.z0 > -72 && b.z1 < -33);
    const dansEglise = (x, z, m = 0) => boites.some(b => x > b.x0 - m && x < b.x1 + m && z > b.z0 - m && z < b.z1 + m);
    // le réseau des routes (la conduite assistée) ne passe pas à moins de 3 m de l'église
    const seg = (P, f) => { for (let i = 1; i < P.length; i++) for (let k = 0; k <= 20; k++) { const x = P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k / 20, z = P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k / 20; if (f(x, z)) return true; } return false; };
    log.push(['le réseau des routes (la conduite assistée) passe loin de l\'église', !J.lieux.reseau.some(l => seg(Array.isArray(l) ? l : l.points, (x, z) => dansEglise(x, z, 3)))]);
    // les passants de la place, les cyclistes, les enfants de l'école : deux minutes à 11 h, jamais dans l'église, et ils bougent
    heure(660);
    const P0 = CL.passants().map(p => [p.pos.x, p.pos.z]);
    let dedansP = 0, dedansC = 0, dedansE = 0;
    for (let k = 0; k < 120; k++) {
      CL.step(60);
      for (const p of CL.passants()) if (dansEglise(p.pos.x, p.pos.z)) dedansP++;
      for (const c of CL.velos.cyclistes) if (c.actif && dansEglise(c.x, c.z)) dedansC++;
      for (const g of CL.ecole.gens || []) if (g.p && g.p.m.groupe.visible && dansEglise(g.p.pos.x, g.p.pos.z)) dedansE++;
    }
    const bouges = CL.passants().filter((p, i) => Math.hypot(p.pos.x - P0[i][0], p.pos.z - P0[i][1]) > 1).length;
    log.push([`deux minutes à 11 h : aucun passant, cycliste ni enfant de l'école dans l'église (${dedansP}, ${dedansC}, ${dedansE}) ; ${bouges} passants sur ${P0.length} ont bougé`, dedansP + dedansC + dedansE === 0 && bouges >= P0.length / 2]);
    // fermée la nuit : devant la porte, à 21 h, on ne rentre pas, on le dit
    heure(21 * 60);
    CL.teleporter(L.dehors.x - 0.3, L.dehors.z, Math.PI / 2); CL.step(10);
    const etqF = E.etq.entrer.el.textContent;
    CL.agir(); CL.finirGeste(); CL.step(20);
    log.push([`à 21 h, l'église est fermée : « ${etqF} », on ne rentre pas, la phrase le dit`, !J.dedans && etqF.includes('fermée') && document.querySelector('#sous-titre').textContent.includes('fermée')]);
    // le jour, on entre : la porte, le fondu, l'extérieur retiré de la scène, la caméra sous les voûtes
    heure(10 * 60 + 30);
    const nScene = CL.scene.children.length;
    CL.teleporter(L.dehors.x - 0.3, L.dehors.z, Math.PI / 2); CL.step(10);
    const etqE = !E.etq.entrer.el.hidden && E.etq.entrer.el.textContent;
    CL.agir(); CL.finirGeste(2000); CL.step(60);
    log.push([`à 10 h 30, « ${etqE} » : on entre ; l'extérieur retiré de la scène (${nScene} -> ${CL.scene.children.length} objets), le dedans dessiné`, J.dedans === 'eglise' && !!CL.isoles && CL.scene.children.length < nScene / 3 && CL.monde.eglise.interieur.visible]);
    // l'organiste à la tribune (un mardi à 10 h 30), la sacristine, l'orgue qui joue
    const et = E.etats(), org = et.find(g => g.id === 'organiste'), sac = et.find(g => g.id === 'sacristine');
    log.push([`l'organiste à sa console (${org.mode}), la sacristine dans le chœur (${sac.mode}), l'orgue joue`, org.mode === 'orgue' && org.visible && sac.visible && sac.mode !== 'cache' && E.orgue]);
    // marcher dans la nef, au clavier, jusqu'au milieu : on avance, aucun pilier ni banc traversé
    CL.teleporter(122.5, -52, Math.PI / 2); CL.step(5);
    CL.ctrl.ky = -1; CL.step(60 * 4); CL.ctrl.ky = 0; CL.step(30);
    const jx = CL.joueur.pos.x;
    log.push([`dans l'allée centrale, au clavier, quatre secondes : on avance jusqu'en ${jx.toFixed(1)}, la caméra derrière, sous les voûtes`, jx > 127 && Math.abs(CL.joueur.pos.z + 52) < 1.2 && CL.camera.position.y < 21 && CL.camera.position.y > 1]);
    // les fidèles : chacun vient à son heure, une à deux fois par jour
    let vus = new Set();
    for (let h = 9 * 60; h < 18 * 60; h += 10) { J.minutes = jour * 1440 + h; E.horaires(true); for (const g of E.etats()) if (g.mode !== 'cache') vus.add(g.id); }
    log.push([`dans la journée, ceux qui viennent : ${[...vus].join(', ')}`, ['organiste', 'sacristine', 'f1', 'f2', 'f3', 'f4'].filter(i => vus.has(i)).length >= 5 && vus.has('mamie')]);
    heure(10 * 60 + 45); E.horaires(true); CL.step(30);
    // allumer un lumignon : une flamme de plus
    const on = () => L.lumignons.reduce((n, i) => n + CL.monde.eglise.flammes.geometry.attributes.aOn.array[i], 0), n0 = on();
    CL.teleporter(L.cierge.x - 0.4, L.cierge.z, Math.PI / 2); CL.step(10);
    const etqC = !E.etq.cierge.el.hidden;
    CL.agir(); CL.finirGeste(); CL.step(10);
    log.push([`devant le présentoir, « Allumer un cierge » : un lumignon de plus (${n0} -> ${on()})`, etqC && on() === n0 + 1]);
    // s'asseoir au bout d'un banc, se lever
    const b = L.bancs.find(q => q.bout && q.s > 0 && Math.abs(q.rang - 137.2) < 0.6);
    CL.teleporter(b.x + 0.4, ZC_(L) + 0.6, Math.PI / 2); CL.step(10);
    const etqA = !E.etq.asseoir.el.hidden;
    CL.agir(); CL.finirGeste(); CL.step(30);
    const assis = CL.joueur.assis && !!E.assis;
    CL.agir(); CL.finirGeste(); CL.step(10);
    log.push(['au bout d\'un banc : « S\'asseoir », assis, puis « Se lever »', etqA && assis && !CL.joueur.assis && !E.assis]);
    return log;
    function ZC_(L) { return L.zc; }
  }).catch(e => [['scénario interrompu : ' + e.message, false]]);
  for (const [msg, c] of r) ok(c, msg);
  // Ceux qui y viennent ne traversent rien ni personne (retours 46) : les allées (une grille d'après les collisions du jeu),
  // un chemin de la porte à chaque place et à chaque banc qui ne touche ni banc, ni pilier, ni meuble ; six qui arrivent
  // ensemble par la porte (quatre fidèles vers des bancs, la Vierge, les lumignons ; la grand-mère et son petit-fils vers la
  // crèche ; la sacristine qui va et vient) : jamais l'un dans l'autre, jamais dans un meuble ; le joueur planté dans l'allée
  // centrale : on l'attend ou on le contourne, jamais à moins de 0,5 m ; on ne le traverse pas, il ne les traverse pas.
  const r3 = await ev(() => {
    const J = CL.jeu, E = CL.eglise, A = E.allees, log = [], jour = Math.floor(J.minutes / 1440), ZC = J.lieux.eglise.zc;
    J.minutes = jour * 1440 + 11 * 60 + 20; CL.teleporter(122, ZC, Math.PI / 2); CL.step(20);
    const meubles = CL.col.boites.filter(b => !b.fantome && b.x0 > 117.5 && b.x1 < 175 && b.z0 > ZC - 17 && b.z1 < ZC + 17);
    const dansMeuble = (x, z, m) => meubles.some(b => { if (b.o) { const o = b.o, dx = x - o.cx, dz = z - o.cz; return Math.abs(dx * o.co - dz * o.si) < o.hw + m && Math.abs(dx * o.si + dz * o.co) < o.hd + m; } return x > b.x0 - m && x < b.x1 + m && z > b.z0 - m && z < b.z1 + m; });
    let libres = 0; for (const v of A.b) if (!v) libres++;
    log.push([`les allées : ${A.nx} x ${A.nz} cases de 20 cm, ${libres} libres, prêtes en entrant`, A.pret && libres > 5000]);
    // un chemin de la porte à chaque place, à l'entrée de chaque rang de bancs, et de la sacristie à l'autel
    const P0 = [J.lieux.eglise.dedans.x, J.lieux.eglise.dedans.z - 0.38], buts = [];
    for (const k of ['cierge', 'vierge', 'joseph', 'creche', 'crecheM', 'crecheE', 'autel', 'sac']) for (const q of E.constructor.PLACES[k]) buts.push([k, q[0], q[1]]);
    for (const b of J.lieux.eglise.bancs) if (b.bout && !b.stalle) buts.push(['banc', b.x + 0.5, ZC + Math.sign(b.z - ZC) * 0.5]);
    let sans = [], touche = [], long = 0;
    for (const [k, x, z] of buts) {
      const ch = A.chemin(P0[0], P0[1], x, z);
      if (!ch) { sans.push(k); continue; }
      let px = P0[0], pz = P0[1];
      for (let i = 0; i < ch.length - 1; i++) { const [qx, qz] = ch[i]; for (let s = 0; s <= 20; s++) { const x2 = px + (qx - px) * s / 20, z2 = pz + (qz - pz) * s / 20; if (dansMeuble(x2, z2, 0.2)) { touche.push(k); s = 99; i = 1e9; } } px = qx; pz = qz; long++; }
    }
    log.push([`un chemin de la porte vers ${buts.length} places et rangs de bancs (${sans.length} sans chemin${sans.length ? ' : ' + [...new Set(sans)].join(', ') : ''}), aucun ne frôle un meuble à moins de 20 cm (${touche.length}${touche.length ? ' : ' + [...new Set(touche)].join(', ') : ''})`, !sans.length && !touche.length]);
    // six qui arrivent ensemble, le joueur planté dans l'allée centrale, en x = 137
    // (f1 a son banc au-delà du joueur : il doit passer à côté de lui dans l'allée centrale)
    const BN = J.lieux.eglise.bancs.filter(b => !b.stalle), loin = BN.findIndex(b => b.bout && b.s > 0 && Math.abs(b.rang - 145.75) < 0.2);
    const plan = { f1: { quoi: 'banc', banc: loin }, f2: { quoi: 'banc', banc: 11 }, f3: { quoi: 'vierge' }, f4: { quoi: 'cierge' }, mamie: { quoi: 'creche' }, enfant: { quoi: 'creche', enfant: true }, sacristine: { quoi: 'sacristine' } };
    const vraiVoulu = E.voulu; E.voulu = g => plan[g.id] || null;
    for (const g of E.gens) if (g.id !== 'organiste') E.cacher(g), g.cle = undefined;
    CL.teleporter(138.5, ZC + 0.1, -Math.PI / 2); CL.step(2);
    let dPP = 9, dPJ = 9, dansM = 0, img = 0, vus = 0;
    const qui = new Set();
    for (let k = 0; k < 60 * 85; k++) {
      if (k % 30 === 0) E.horaires();
      CL.step(1); img++;
      if (k === 60 * 25) CL.teleporter(138.5, ZC - 0.62, -Math.PI / 2); // (puis il se range un peu)
      const L = E.gens.filter(g => g.mode !== 'cache' && g.id !== 'organiste'), j = CL.joueur.pos;
      for (const g of L) {
        qui.add(g.id);
        if (g.p.assis) continue;
        const entree = g.mode === 'marche' && (g.k < g.n0 || g.k >= g.n1);
        if (!entree && g.mode === 'marche' && dansMeuble(g.p.pos.x, g.p.pos.z, 0.05)) dansM++;
        dPJ = Math.min(dPJ, Math.hypot(g.p.pos.x - j.x, g.p.pos.z - j.z));
        for (const h of L) if (h !== g && !h.p.assis) dPP = Math.min(dPP, Math.hypot(g.p.pos.x - h.p.pos.x, g.p.pos.z - h.p.pos.z));
      }
      if (L.length >= 7) vus++;
    }
    const et = E.etats().filter(g => g.id !== 'organiste'), fin = et.map(g => `${g.id} ${g.mode}`).join(', ');
    log.push([`sept arrivés par la porte en 85 s (${[...qui].join(', ')}) : ${fin}`, qui.size === 7 && et.filter(g => ['prie', 'genou', 'regarde', 'cierge', 'travail', 'marche'].includes(g.mode)).length === 7 && et.filter(g => g.mode === 'prie').length === 2]);
    log.push([`personne dans personne (au plus près ${dPP.toFixed(2)} m entre deux qui sont debout), personne dans un meuble en marchant (${dansM} images)`, dPP > 0.45 && dansM === 0]);
    const att = et.reduce((n, g) => n + g.contourne + g.attendJ, 0);
    log.push([`le joueur planté dans l'allée : contourné ou attendu (${att} fois), jamais à moins de 0,5 m (au plus près ${dPJ.toFixed(2)} m)`, dPJ > 0.5 && att > 0]);
    // le joueur marche droit sur la grand-mère devant la crèche : il s'arrête contre elle
    const mm = E.gens.find(g => g.id === 'mamie');
    if (mm.mode === 'regarde') {
      CL.teleporter(mm.p.pos.x, mm.p.pos.z - 2.2, 0); CL.ctrl.ky = -1; CL.step(150); CL.ctrl.ky = 0; CL.step(5);
      const d = Math.hypot(CL.joueur.pos.x - mm.p.pos.x, CL.joueur.pos.z - mm.p.pos.z);
      log.push([`le joueur qui marche droit sur la grand-mère s'arrête contre elle (à ${d.toFixed(2)} m ; il était à 2,2 m)`, d > 0.5 && d < 1.0]);
    } else log.push([`la grand-mère devant la crèche (${mm.mode})`, false]);
    // tout le monde repart : ils se lèvent, sortent du rang, repartent par la porte
    E.voulu = () => null; let partis = false;
    CL.teleporter(150, ZC + 7, 0);
    for (let k = 0; k < 60 * 110 && !partis; k++) { if (k % 30 === 0) E.horaires(); CL.step(1); partis = E.gens.every(g => g.mode === 'cache' || g.id === 'organiste'); }
    log.push([`tout le monde repart par la porte (${E.etats().filter(g => g.mode !== 'cache').map(g => g.id + ' ' + g.mode).join(', ') || 'personne'})`, partis]);
    E.voulu = vraiVoulu; for (const g of E.gens) g.cle = undefined; E.horaires(true);
    return log;
  }).catch(e => [['scénario interrompu : ' + e.message, false]]);
  for (const [msg, c] of r3) ok(c, msg);
  // (une capture : un fidèle qui contourne le joueur planté dans l'allée centrale, pour gagner son banc)
  const vu3 = await ev(() => {
    const J = CL.jeu, E = CL.eglise, ZC = J.lieux.eglise.zc, BN = J.lieux.eglise.bancs.filter(b => !b.stalle), loin = BN.findIndex(b => b.bout && b.s > 0 && Math.abs(b.rang - 145.75) < 0.2);
    window.__voulu = E.voulu; E.voulu = g => g.id === 'f1' ? { quoi: 'banc', banc: loin } : null;
    for (const g of E.gens) if (g.id !== 'organiste') E.cacher(g), g.cle = undefined;
    CL.teleporter(133.5, ZC + 0.42, -Math.PI / 2); CL.step(2);
    const f = E.gens.find(g => g.id === 'f1');
    let d = 9;
    for (let k = 0; k < 60 * 45; k++) { if (k % 30 === 0) E.horaires(); CL.step(1); d = Math.hypot(f.p.pos.x - CL.joueur.pos.x, f.p.pos.z - CL.joueur.pos.z); if (f.mode === 'marche' && f.contourne && d < 1.15 && f.p.pos.x > CL.joueur.pos.x - 0.6) break; }
    CL.photo(130.2, 3.0, -48.9, 134.2, 0.9, -52);
    return `${f.mode}, à ${d.toFixed(2)} m du joueur, ${f.contourne || 0} détour(s)`;
  });
  await capture('contourne-joueur');
  console.log('capture : un fidèle qui contourne le joueur (' + vu3 + ')');
  await ev(() => { const E = CL.eglise; E.voulu = window.__voulu; for (const g of E.gens) g.cle = undefined; CL.photo(); E.horaires(true); });
  // L'orgue et la réverbération (retours 46 : jamais écoutés ; ici mesurés, pas écoutés). Rendus hors ligne (OfflineAudioContext,
  // par le même chemin que dans le jeu : audio.js, egliseHorsLigne) : les 45 premières secondes de la répétition, dedans
  // (tout, le direct seul, la nef seule), dehors devant la porte, une impulsion (la traîne), le chant seul (ses hauteurs) ; la
  // mélodie comparée à l'air (Rossat, 1917, Wikisource : le code LilyPond de la page), les heurts de l'harmonie sur les temps ;
  // puis en temps réel, ce qui sort du jeu : dans la nef quand l'organiste joue, devant la porte, au volant du tracteur.
  const r5 = await ev(async () => {
    const H = CL.son.egliseEssais, log = [], dB = v => 20 * Math.log10(v + 1e-12), f1 = v => +v.toFixed(1);
    const st = (buf, t1) => {
      const sr = buf.sampleRate, b = Math.min(buf.length, Math.floor(t1 * sr)), L = buf.getChannelData(0), R = buf.getChannelData(1), W = Math.floor(0.4 * sr), w = [];
      // (aigus : la part de l'énergie au-dessus de 1,2 kHz, trois passe-haut du premier ordre à la suite, 18 dB par octave)
      let c = 0, s = 0, nan = 0, m0 = 0, m1 = 0, n = 0, eh = 0, el = 0;
      const ah = 1 / (1 + 2 * Math.PI * 1200 / sr), hp = [0, 0, 0], xp = [0, 0, 0];
      for (let i = 0; i < b; i++) {
        const l = L[i], r = R[i]; if (!Number.isFinite(l) || !Number.isFinite(r)) { nan++; continue; } c = Math.max(c, Math.abs(l), Math.abs(r)); s += l * l + r * r; m0 += l; m1 += r; n++;
        let x = l; for (let q = 0; q < 3; q++) { hp[q] = ah * (hp[q] + x - xp[q]); xp[q] = x; x = hp[q]; } eh += x * x; el += l * l;
      }
      for (let i = 0; i + W < b; i += W) { let e = 0; for (let j = i; j < i + W; j++) e += L[j] * L[j] + R[j] * R[j]; w.push(10 * Math.log10(e / (2 * W) + 1e-12)); }
      const ws = w.filter(v => v > -60).sort((p, q) => p - q);
      return { crete: f1(dB(c)), rms: f1(10 * Math.log10(s / (2 * n) + 1e-12)), med: f1(ws[Math.floor(ws.length / 2)]), p95: f1(ws[Math.floor(ws.length * 0.95)]), dcL: m0 / n, dcR: m1 / n, nan, aigus: f1(10 * Math.log10(eh / (el + 1e-20) + 1e-12)) };
    };
    const T = 45, t0 = performance.now();
    const [tout, dir, rev, dehors, imp, chant] = await Promise.all([
      H.horsLigne({ jusqua: T }), H.horsLigne({ jusqua: T, reverb: false }), H.horsLigne({ jusqua: T, direct: false }), H.horsLigne({ jusqua: T, dedans: false, k: 1 }),
      H.horsLigne({ impulsion: true, direct: false }), H.horsLigne({ jusqua: 23, voix: [0], reverb: false })]);
    const s = st(tout.buf, T), d = st(dir.buf, T), r = st(rev.buf, T), x = st(dehors.buf, T);
    log.push([`hors ligne (${((performance.now() - t0) / 1000).toFixed(0)} s de calcul), dedans, 45 s et ${tout.notes.length} notes : crête ${s.crete} dBFS, niveau ${s.rms} dBFS (par 0,4 s : médiane ${s.med}, 95 % ${s.p95}), continu ${s.dcL.toExponential(0)} et ${s.dcR.toExponential(0)}, ${s.nan} NaN`, s.crete < -4 && s.nan === 0 && Math.abs(s.dcL) < 1e-3 && Math.abs(s.dcR) < 1e-3]);
    log.push([`dans la nef, le son réverbéré ${r.rms} dB, le direct de l'orgue ${d.rms} dB : la nef ${f1(r.rms - d.rms)} dB au-dessus`, r.rms - d.rms > 1 && r.rms - d.rms < 7]);
    {
      const b = imp.buf, sr = b.sampleRate, L = b.getChannelData(0), R = b.getChannelData(1), e = new Float64Array(b.length);
      for (let i = 0; i < b.length; i++) e[i] = L[i] * L[i] + R[i] * R[i];
      for (let i = b.length - 2; i >= 0; i--) e[i] += e[i + 1];
      const a = db => { for (let i = 0; i < b.length; i++) if (10 * Math.log10(e[i] / e[0] + 1e-30) < db) return i / sr - 0.05; return 99; };
      const T20 = 3 * (a(-25) - a(-5)), T30 = 2 * (a(-35) - a(-5)), t60 = a(-60);
      log.push([`la traîne de la nef : T20 ${T20.toFixed(2)} s, T30 ${T30.toFixed(2)} s (4,6 s voulues), l'énergie à -60 dB au bout de ${t60.toFixed(2)} s`, Math.abs(T30 - 4.6) < 0.4 && t60 > 4.0]);
    }
    log.push([`dehors devant la porte : ${f1(x.rms - s.rms)} dB, plus sourd (au-dessus de 1,2 kHz : ${x.aigus} dB de son énergie, contre ${s.aigus} dB dedans), crête ${x.crete} dBFS`, x.rms - s.rms < -10 && x.aigus < s.aigus - 6]); // (la réponse de la nef est tirée au hasard à chaque rendu : 8,0 à 10,4 dB d'aigus en moins sur sept rendus, 03/12/2026)
    // la mélodie : l'air de Rossat (Wikisource, le code LilyPond : sol majeur, 2/4), note pour note et durée pour durée
    const AIR_R = [[62, 2], [67, 2], [67, 2], [71, 1], [67, 1], [62, 2], [67, 2], [67, 4], [67, 2], [69, 2], [71, 2], [72, 1], [71, 1], [69, 2], [67, 2], [69, 2], [69, 2], [62, 2], [67, 2], [67, 2], [71, 1], [67, 1], [62, 2], [67, 2], [67, 4], [67, 2], [69, 2], [71, 2], [69, 1], [71, 1], [74, 2], [74, 2], [67, 4]];
    const AIR_V = [[71, 2], [71, 1], [71, 1], [74, 2], [74, 2], [71, 2], [71, 2], [74, 4], [71, 2], [71, 1], [72, 1], [74, 2], [72, 2], [71, 2], [69, 2], [67, 2], [62, 2], [71, 2], [71, 1], [71, 1], [74, 2], [74, 2], [71, 2], [71, 2], [74, 4], [71, 2], [74, 2], [74, 2], [74, 1], [74, 1], [72, 2], [71, 2], [69, 4]];
    const pareil = (jeu, air) => { const j = jeu.filter(q => q[0] !== null); return j.length === air.length && j.every((q, i) => q[0] === air[i][0] && (i === air.length - 1 ? q[1] >= air[i][1] : q[1] === air[i][1])); };
    const nomN = n => ['do', 'do#', 'ré', 'ré#', 'mi', 'fa', 'fa#', 'sol', 'sol#', 'la', 'la#', 'si'][n % 12];
    log.push([`la mélodie jouée est l'air de « Il est né le divin Enfant » (Rossat, 1917) : le refrain (${AIR_R.length} notes, ${AIR_R.slice(0, 8).map(q => nomN(q[0])).join(' ')}...) et le couplet (${AIR_V.length} notes), hauteurs et durées (la dernière tenue sur le point d'orgue)`, pareil(tout.refrain, AIR_R) && pareil(tout.couplet, AIR_V)]);
    // les hauteurs entendues : le chant seul, sans la nef, une fréquence par note (autocorrélation), le premier refrain
    {
      const b = chant.buf, sr = b.sampleRate, L = b.getChannelData(0);
      let ok = 0, n = 0, pire = 0;
      for (const q of chant.notes) {
        const i0 = Math.floor((q.t + 0.12) * sr), i1 = Math.floor((q.t + q.d - 0.005) * sr);
        if (i1 - i0 < 800) continue;
        const l0 = Math.floor(sr / 700), l1 = Math.ceil(sr / 230), r = [];
        let m = 0;
        for (let l = l0; l <= l1; l++) { let a = 0, e1 = 0, e2 = 0; for (let i = i0; i + l < i1; i++) { a += L[i] * L[i + l]; e1 += L[i] * L[i]; e2 += L[i + l] * L[i + l]; } r[l] = a / Math.sqrt(e1 * e2 + 1e-20); m = Math.max(m, r[l]); }
        let lb = l0; for (let l = l0 + 1; l < l1; l++) if (r[l] > 0.9 * m && r[l] >= r[l - 1] && r[l] >= r[l + 1]) { lb = l; break; }
        const y0 = r[lb - 1] ?? r[lb], y2 = r[lb + 1] ?? r[lb], dl = (y0 - y2) / (2 * (y0 - 2 * r[lb] + y2) || 1), f = sr / (lb + dl), cents = 1200 * Math.log2(f / (440 * Math.pow(2, (q.n - 69) / 12)));
        n++; if (Math.abs(cents) < 40) ok++; pire = Math.max(pire, Math.abs(cents));
      }
      log.push([`les hauteurs entendues (le chant seul, ${n} notes du premier refrain, autocorrélation) : ${ok} justes à moins de 40 cents (au pire ${pire.toFixed(0)} cents)`, n >= 30 && ok === n]);
    }
    // l'harmonie : sur chaque temps, une note du chant à un demi-ton (seconde mineure, neuvième mineure, septième majeure) d'une
    // voix de l'accompagnement ou de la pédale
    {
      const { R, V, accords } = tout.harmonie, heurts = [];
      for (const [mel, har, nom] of [[tout.refrain, R, 'refrain'], [tout.couplet, V, 'couplet']]) {
        let t = -4;
        for (const [n, du] of mel) { if (n !== null && t >= 0 && t % 4 === 0) { const [ba, ch] = accords[har[t / 4]]; for (const v of [ba, ...ch]) if ([1, 11].includes(((n - v) % 12 + 12) % 12)) heurts.push(`${nom} mesure ${Math.floor(t / 8) + 1} : ${nomN(n)} sur ${har[t / 4]}`); } t += du; }
      }
      log.push([`l'harmonie, sur les temps : ${heurts.length} heurt d'un demi-ton entre le chant et l'accompagnement${heurts.length ? ' (' + heurts.join(', ') + ')' : ''}`, heurts.length === 0]);
    }
    // en temps réel : ce qui sort du jeu (la crête et le niveau de tout le son, sur 4 à 5 s)
    const J = CL.jeu, E = CL.eglise, Lg = J.lieux.eglise, jour = Math.floor(J.minutes / 1440), pause = ms => new Promise(q => setTimeout(q, ms));
    J.minutes = jour * 1440 + 10 * 60 + 40; E.horaires(true); CL.teleporter(140, Lg.zc, Math.PI / 2); CL.step(20);
    await pause(2500);
    const nef = await H.crete(5000);
    CL.teleporter(Lg.dedans.x + 0.3, Lg.dedans.z, -Math.PI / 2); CL.step(10); CL.agir(); CL.finirGeste(2000); CL.step(30);
    CL.teleporter(Lg.dehors.x - 2.5, Lg.dehors.z, -Math.PI / 2); CL.step(10);
    await pause(1500);
    const porte = await H.crete(4000);
    CL.teleporter(-60, -50, 0); CL.step(10); CL.remonter('tracteur'); CL.step(30); CL.ctrl.ky = -1;
    await pause(2500);
    const tracteur = await H.crete(4000);
    CL.ctrl.ky = 0; CL.step(30);
    log.push([`en temps réel (${nef && nef.etat}) : dans la nef, l'orgue (${E.orgue ? 'il joue' : 'il ne joue pas'}) crête ${f1(nef.crete)} dBFS, niveau ${f1(nef.rms)} dB ; au volant du tracteur qui roule, la radio : crête ${f1(tracteur.crete)}, niveau ${f1(tracteur.rms)} ; devant la porte, dehors : niveau ${f1(porte.rms)} dB`, nef.crete < -4 && Math.abs(nef.rms - tracteur.rms) < 5 && porte.rms < nef.rms - 12]);
    return log;
  }).catch(e => [['scénario interrompu : ' + e.message, false]]);
  for (const [msg, c] of r5) ok(c, msg);
  // (de retour dans l'église pour les captures)
  await ev(() => { const J = CL.jeu, L = J.lieux.eglise; if (J.auVolant) { CL.step(90); CL.agir(); CL.finirGeste(2400); CL.step(10); } J.minutes = Math.floor(J.minutes / 1440) * 1440 + 10 * 60 + 50; CL.teleporter(L.dehors.x - 0.3, L.dehors.z, Math.PI / 2); CL.step(10); CL.agir(); CL.finirGeste(2000); CL.step(30); });
  // les captures du dedans : la nef, le chœur, l'orgue et la rose, les vitraux, la crèche, la Vierge et les lumignons, les voûtes
  const dedans = async (nom, cam) => { await ev(cam => { CL.photo(...cam); CL.step(3); }, cam); await capture(nom); };
  await ev(() => { CL.photo(); CL.teleporter(129.5, -52, Math.PI / 2); CL.step(40); });
  await capture('nef-joueur');
  await ev(() => { CL.teleporter(139.5, -59.3, 0); CL.step(5); }); // (le personnage hors des vues posées à la main)
  await dedans('nef-choeur', [129.5, 2.2, -52, 168, 6.5, -52]);
  await dedans('vers-orgue', [150, 2.4, -52, 122, 9, -52]);
  await dedans('voutes', [133, 1.8, -52, 145, 17, -52]);
  await dedans('choeur', [160, 2.6, -52, 172, 5.2, -52]);
  await dedans('vitraux-sud', [134, 2.2, -50, 139, 6.5, -42]);
  await dedans('bas-cote-sud', [127, 1.8, -44.6, 150, 3.5, -47]);
  await dedans('creche', [156.5, 2.2, -45.5, 156.5, 1.8, -38]);
  await dedans('vierge', [162, 2.0, -58, 169, 1.7, -59.5]);
  await dedans('croisee', [148, 3.5, -48, 158, 6, -60]);
  // de près (02/12/2026, retours 46) : un vitrail du bas-côté à 4 m puis à moins de 2 m (les plombs nets, le grain du
  // verre), le même de biais et de loin (rien qui scintille), la rose de la façade depuis la nef ; les ombres douces (le
  // pied des bancs et des piliers, l'autel)
  await dedans('vitrail-pres', [137.6, 3.4, -45.4, 139, 5.9, -42.7]);
  await dedans('vitrail-tres-pres', [138.5, 4.8, -44.4, 139, 5.6, -42.7]);
  await dedans('vitraux-biais', [124, 2.0, -44.2, 150, 6.5, -42.7]);
  await dedans('rose-ouest', [127.4, 13.2, -50.6, 117.5, 16.6, -52]);
  await dedans('bancs-piliers', [133.2, 1.5, -44.6, 138.5, 0.45, -50.5]);
  await dedans('pied-pilier', [133.9, 1.35, -44.4, 136.4, 0.55, -46.7]);
  await dedans('autel', [163.2, 2.3, -51.0, 168.6, 1.2, -52]);
  await ev(() => CL.photo());
  // le coût dedans, puis ressortir (tout revient) ; la fermeture : dedans à 18 h 29, la sacristine raccompagne
  const r2 = await ev(() => {
    const J = CL.jeu, E = CL.eglise, L = J.lieux.eglise, log = [];
    CL.teleporter(131, -52, Math.PI / 2); CL.step(30);
    const c = CL.bench(60);
    log.push(['dedans, dans la nef : ' + c, true]);
    const n = CL.scene.children.length;
    CL.teleporter(L.dedans.x + 0.3, L.dedans.z, -Math.PI / 2); CL.step(10);
    const etqS = !E.etq.sortir.el.hidden;
    CL.agir(); CL.finirGeste(2000); CL.step(30);
    log.push([`« Sortir » : dehors, tout revient (${n} -> ${CL.scene.children.length} objets dans la scène), le dedans caché`, etqS && !J.dedans && !CL.isoles && CL.scene.children.length > n * 3 && !CL.monde.eglise.interieur.visible]);
    const d = CL.bench(60);
    log.push(['dehors, sur le parvis : ' + d, true]);
    J.minutes = Math.floor(J.minutes / 1440) * 1440 + 18 * 60 + 27; CL.step(5);
    CL.teleporter(L.dehors.x - 0.3, L.dehors.z, Math.PI / 2); CL.step(5); CL.agir(); CL.finirGeste(2000); CL.step(30);
    const dedans = J.dedans === 'eglise';
    for (let k = 0; k < 60 * 12 && J.dedans; k++) CL.step(1);
    CL.finirGeste(2000); CL.step(10);
    log.push([`à 18 h 27 on entre ; à 18 h 30, l'église ferme : la sacristine nous raccompagne dehors (${J.heureTxt})`, dedans && !J.dedans && !CL.isoles]);
    return log;
  }).catch(e => [['scénario interrompu : ' + e.message, false]]);
  for (const [msg, c] of r2) ok(c, msg);
  await capture('dehors-apres');
}

if (scenario === 'perf') {
  await ev(() => { CL.jouer(); CL.step(30); });
  await new Promise(r => setTimeout(r, 1500)); // chauffe (compilation des shaders)
  for (const [nom, x, z, h] of [['domaine', -99, -55, 0], ['route', -30, 10, Math.PI / 2], ['bourg', 60, 10, Math.PI / 2], ['place', 95, -30, Math.PI], ['vignes', -130, 60, 0], ['solumatic', 208.5, -38, Math.PI]]) {
    const r = await ev((x, z, h) => { CL.teleporter(x, z, h); CL.step(60); CL.bench(30); return CL.bench(120); }, x, z, h);
    console.log(`${nom.padEnd(8)} ${r}`);
  }
  const ips = await ev(() => new Promise(res => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else res((n / 3).toFixed(0)); }; requestAnimationFrame(f); }));
  console.log('images par seconde réelles (Chrome sans fenêtre) :', ips);
}

if (scenario === 'abords') {
  // Les abords de Solumatic (Teddy, 27/11/2026 : « y'a une route qui fait le tour du bureau avec des arbres de l'autre côté
  // de la route et une clôture » ; la devanture : « à gauche [...] la baie vitrée avec un porche en fibre de verre au dessus,
  // [...] les fenêtres tombent juste après. à droite du panneau, c'est aussi des fenêtres pas des portes fenêtres ») : le
  // tour du bâtiment par la route, depuis la rue, la grille passée, en voiture empruntée, en van et en tracteur (sur sa
  // file, sans choc, revenu au départ) ; le tour à pied ; la clôture arrête, de dedans comme de dehors ; la route dans le
  // réseau ; la porte d'entrée proposée ; la place où Romane fume, libre, et le cendrier ; aucune voiture garée sur la
  // route ; la devanture dans l'ordre voulu ; la nuit, les lumières ; des captures.
  const r = await ev(async () => {
    const J = CL.jeu, LS = J.lieux.solumatic, SI = LS.site, log = [];
    const angleDe = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
    const ecart = (P, x, z) => { let d = 1e9; for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return d; };
    // des points tous les mètres le long d'une ligne
    const echantillons = P => { const o = [P[0]]; for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az))); for (let k = 1; k <= n; k++) o.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]); } return o; };
    const axe = LS.tour(0, 12), file = LS.tour(1.5, 12);
    // le chemin : la rue, la grille, puis la file de droite tout autour, jusqu'au raccord
    const chemin = echantillons([[SI.rue + 1.5, -36], [SI.rue + 1.5, SI.s + 3], ...file.slice(1)]);
    // suivre des points de près (comme le banc chateau) : 7 m devant, à vmax au plus ; m : mesures (chocs : images de
    // frottement ; hors : la plus grande distance à l'axe de la route, une fois sur elle)
    const suivre = (P, vmax, maxT, m) => {
      let i = 0, T = 0;
      while (T < maxT) {
        const p = CL.tr.pos;
        let best = i, bd = 1e9;
        for (let k = Math.max(0, i - 5); k < Math.min(P.length, i + 30); k++) { const d = Math.hypot(P[k][0] - p.x, P[k][1] - p.z); if (d < bd) { bd = d; best = k; } }
        i = best;
        if (i >= P.length - 3) { CL.ctrl.kx = 0; CL.ctrl.ky = 0; return true; }
        // (plus lentement dans les virages : la direction du chemin, 12 m plus loin)
        const t = P[Math.min(P.length - 1, i + 7)], u = P[Math.min(P.length - 1, i + 12)], err = angleDe(Math.atan2(t[0] - p.x, t[1] - p.z) - CL.tr.h);
        const vire = Math.abs(angleDe(Math.atan2(u[0] - t[0], u[1] - t[1]) - Math.atan2(t[0] - P[i][0], t[1] - P[i][1]))) > 0.3, vm = vire ? Math.min(vmax, 4.5) : vmax;
        CL.ctrl.kx = -Math.max(-1, Math.min(1, err * 2.5)); CL.ctrl.ky = CL.tr.v < vm ? -1 : CL.tr.v > vm + 1 ? 1 : 0;
        CL.step(1); T += 1 / 60;
        if (CL.tr.frotte > 0.5) { m.chocs++; if (!m.ou) m.ou = p.x.toFixed(1) + ', ' + p.z.toFixed(1); }
        if (p.z < SI.s) { const h = ecart(axe, p.x, p.z); if (h > m.hors) { m.hors = h; m.loin = p.x.toFixed(1) + ', ' + p.z.toFixed(1); } }
      }
      CL.ctrl.kx = 0; CL.ctrl.ky = 0;
      return false;
    };
    const arreter = () => { CL.ctrl.kx = 0; CL.ctrl.ky = 1; for (let k = 0; k < 600 && Math.abs(CL.tr.v) > 0.3; k++) CL.step(1); CL.ctrl.ky = 0; CL.step(20); };
    const monter = genre => {
      const v = CL.vehicule(genre);
      for (let k = 0; k < 40 && !(J.auVolant && J.veh === v); k++) { const a = k * 0.5; J.joueur.placer(v.p.pos.x + Math.cos(a) * 2.6, v.p.pos.z + Math.sin(a) * 2.6, 0); CL.step(2); CL.agir(); CL.finirGeste(); CL.step(2); }
      return J.auVolant && J.veh === v;
    };
    const descendre = () => { arreter(); CL.agir(); CL.finirGeste(); CL.step(5); return !J.auVolant; };
    // (fini, le véhicule est reposé hors du site, en retour : la suite et les captures ont la route libre)
    const tour = (nom, vmax, retour) => {
      CL.teleporter(SI.rue + 1.5, -36, Math.PI); CL.step(20);
      const m = { chocs: 0, hors: 0 }, fini = suivre(chemin, vmax, 90, m), p = CL.tr.pos, d = Math.hypot(p.x - file[file.length - 1][0], p.z - file[file.length - 1][1]);
      log.push([nom + ' : de la rue, par la grille, le tour du bâtiment par la route, sur sa file (' + m.hors.toFixed(1) + ' m de l\'axe au plus' + (m.hors > 2.6 ? ', en ' + m.loin : '') + '), sans choc (' + m.chocs + (m.ou ? ', en ' + m.ou : '') + '), revenu au départ (à ' + d.toFixed(1) + ' m)', fini && m.chocs === 0 && m.hors < 2.6 && d < 6]);
      arreter(); CL.teleporter(...retour); CL.step(10);
    };
    try {
      CL.jouer(); CL.step(60); J.minutes = 11 * 60; CL.step(2);
      // en voiture : celle d'un conducteur de la départementale, qu'il nous prête
      {
        const v = CL.voitures().find(x => x.sens > 0);
        CL.teleporter(v.x + 30, v.zVoie, -Math.PI / 2);
        for (let i = 0; i < 900 && Math.abs(v.v) > 0.3; i++) CL.step(1);
        CL.step(30); J.joueur.placer(v.x + 0.5, v.z - 2.3, Math.PI); CL.step(5); CL.agir(); CL.finirGeste(); CL.step(5);
        if (J.auVolant && J.veh.genre === 'voiture') tour('en voiture', 9, [196, -24, 0]); else log.push(['en voiture : empruntée', false]);
        descendre();
      }
      // à pied : le tour par la route (à 1 m du trottoir), en courant ; la direction voulue, d'après la caméra (main.js : marcher)
      {
        const P = echantillons(LS.tour(-SI.L / 2 + 1, 12));
        J.joueur.placer(P[0][0], P[0][1], Math.PI / 2); CL.step(10);
        let i = 0, T = 0, bloque = 0;
        while (T < 120 && i < P.length - 2) {
          const p = J.joueur.pos;
          while (i < P.length - 2 && Math.hypot(P[i][0] - p.x, P[i][1] - p.z) < 1.2) i++;
          const t = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(t[0] - p.x, t[1] - p.z) || 1, wx = (t[0] - p.x) / l, wz = (t[1] - p.z) / l, fx = Math.sin(CL.cam.yaw), fz = Math.cos(CL.cam.yaw);
          CL.ctrl.kx = -fz * wx + fx * wz; CL.ctrl.ky = -fx * wx - fz * wz;
          CL.step(1); T += 1 / 60;
          if (T > 1 && J.joueur.v < 0.3) bloque++;
        }
        CL.ctrl.kx = 0; CL.ctrl.ky = 0; CL.step(10);
        const d = Math.hypot(J.joueur.pos.x - P[P.length - 1][0], J.joueur.pos.z - P[P.length - 1][1]);
        log.push(['à pied : le tour du bâtiment (' + T.toFixed(0) + ' s), jamais arrêté (' + bloque + ' images), revenu au départ (à ' + d.toFixed(1) + ' m)', d < 2.5 && bloque < 20 && T < 120]);
      }
      // la clôture arrête : de dedans vers dehors (à l'ouest), de dehors vers dedans (au nord)
      {
        const marche = (x, z, wx, wz, s) => { J.joueur.placer(x, z, Math.atan2(wx, wz)); CL.step(5); for (let k = 0; k < s * 60; k++) { const fx = Math.sin(CL.cam.yaw), fz = Math.cos(CL.cam.yaw); CL.ctrl.kx = -fz * wx + fx * wz; CL.ctrl.ky = -fx * wx - fz * wz; CL.step(1); } CL.ctrl.kx = 0; CL.ctrl.ky = 0; CL.step(5); return J.joueur.pos; };
        const a = marche(SI.cl.o + 1.2, -74, -1, 0, 3).x, b = marche(212, SI.cl.n - 1.2, 0, 1, 3).z;
        log.push(['la clôture arrête, de dedans (x = ' + a.toFixed(2) + ') comme de dehors (z = ' + b.toFixed(2) + ')', a > SI.cl.o + 0.2 && b < SI.cl.n - 0.2]);
        const c = marche(SI.rue, -40, 0, -1, 8).z;
        log.push(['la grille est ouverte : de la rue, on entre à pied (z = ' + c.toFixed(1) + ')', c < SI.park[1] - 1]);
      }
      // (le van et le tracteur, après : chacun finit son tour au raccord de la rue)
      for (const [g, v] of [['van', 8], ['tracteur', 6.5]]) { if (monter(g)) { const l = J.lieux[g]; tour('en ' + g, v, [l.x, l.z, l.h]); descendre(); } else log.push(['en ' + g + ' : monté', false]); }
      // la route est dans le réseau : de la rue à l'arrière du bâtiment, l'itinéraire passe par elle
      {
        const it = J.reseau.itineraire({ x: SI.rue, z: -20 }, { x: (SI.o + SI.e) / 2, z: SI.n }), l = it.reduce((s, p, k) => s + (k ? Math.hypot(p[0] - it[k - 1][0], p[1] - it[k - 1][1]) : 0), 0);
        log.push(['dans le réseau : de la rue à l\'arrière du bâtiment, ' + l.toFixed(0) + ' m par la route du tour', it.length > 4 && l < 125 && it.every(([x, z]) => z > -20.5 || ecart(axe, x, z) < 0.5 || Math.abs(x - SI.rue) < 0.5)]);
      }
      // devant l'entrée : « Entrer chez Solumatic » ; la place où Romane fume, libre (0,6 m), le cendrier à côté
      {
        CL.teleporter(LS.dehors.x + 0.6, LS.dehors.z, -Math.PI / 2); CL.step(20);
        const etq = [...document.querySelectorAll('.etiquette.action')].some(e => !e.hidden && e.textContent.startsWith('Entrer chez Solumatic'));
        const F = LS.fumeur, libre = !CL.col.resoudre({ x: F.x, z: F.z }, 0.6), cendrier = CL.col.resoudre({ x: LS.cendrier.x, z: LS.cendrier.z }, 0.05);
        log.push(['devant l\'entrée : « Entrer chez Solumatic » (' + etq + ') ; la place où Romane fume, libre (' + libre + '), le cendrier à côté (' + cendrier + ')', etq && libre && cendrier]);
      }
      // aucune voiture garée sur la route (quinze points de son emprise, à plus d'un demi-chaussée de l'axe), ni dans le bâtiment
      {
        const G = CL.GAREES.filter(g => g.x > SI.o - 10 && g.x < SI.e + 10 && g.z > SI.n - 10 && g.z < -40);
        const sur = G.filter(g => { const co = Math.cos(g.h), si = Math.sin(g.h); return [-0.9, 0, 0.9].some(lx => [-2.1, -1, 0, 1, 2.1].some(lz => { const x = g.x + lx * co + lz * si, z = g.z + lz * co - lx * si; return ecart(axe, x, z) < SI.L / 2 + 0.1 || CL.col.dedans(x, z); })); });
        log.push([G.length + ' voitures garées chez Solumatic, aucune sur la route', G.length >= 3 && !sur.length]);
      }
      // la devanture, d'ouest en est : la baie, juste après elle des fenêtres, puis des fenêtres sous la bâche, puis des
      // fenêtres à sa droite ; plus de vitrine
      {
        const D = LS.devanture, F = D.fenetres, apres = F.filter(f => f[0] > D.baie[1] && f[1] < D.bache[0]), sous = F.filter(f => (f[0] + f[1]) / 2 > D.bache[0] && (f[0] + f[1]) / 2 < D.bache[1]), droite = F.filter(f => f[0] > D.bache[1]);
        log.push(['la devanture : la baie, ' + apres.length + ' fenêtres juste après (la première à ' + (F[0][0] - D.baie[1]).toFixed(2) + ' m), ' + sous.length + ' sous la bâche, ' + droite.length + ' à sa droite, ' + D.vitrines + ' vitrine',
          D.vitrines === 0 && F[0][0] > D.baie[1] && F[0][0] - D.baie[1] < 1.0 && apres.length >= 1 && sous.length >= 2 && droite.length >= 2 && F.every((f, k) => !k || f[0] > F[k - 1][1])]);
      }
      // la nuit : les lumières (lampadaires, appliques) s'allument ; le jour, elles sont éteintes
      {
        const M = CL.scene.getObjectByName('lumières Solumatic');
        const jour = M && !M.visible;
        J.minutes = 21 * 60; CL.step(5);
        log.push(['les lumières de Solumatic : éteintes le jour, allumées la nuit', jour && M.visible && M.material.opacity > 0.5]);
        J.minutes = 11 * 60; CL.step(5);
      }
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    CL.ctrl.kx = 0; CL.ctrl.ky = 0;
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  // les captures : la devanture de face et de trois quarts, la route, de dessus, la nuit
  for (const [nom, v, h] of [['devanture', [212, 3.2, -45.5, 212, 2.0, -62], 11], ['trois-quarts', [234, 4.5, -47, 214, 1.5, -66], 11], ['route', [189, 2.5, -56, 194, 1.2, -80], 11],
    ['dessus', [212, 120, -75, 212, 0, -75.1], 11], ['nuit', [234, 4.5, -47, 214, 1.5, -66], 21.5]]) {
    await ev((v, h) => { CL.jeu.minutes = h * 60; CL.teleporter(208.5, -40, Math.PI); CL.step(20); CL.photo(...v); CL.step(3); }, v, h);
    await capture(nom);
  }
  await ev(() => CL.photo());
}

if (scenario === 'poids') {
  await page.waitForFunction(() => window.CL && CL.mesures.pret, { timeout: 60000, polling: 50 });
  const m = await ev(() => ({ ...CL.mesures, nav: performance.getEntriesByType('navigation')[0].domInteractive, fcp: (performance.getEntriesByName('first-contentful-paint')[0] || {}).startTime || 0 }));
  console.log(`processeur ralenti x${LENT}`);
  console.log(`démarrage : accueil affiché à ${m.fcp.toFixed(0)} ms, page lue ${m.nav.toFixed(0)} ms, moteur prêt (three.js et modules) ${m.debut} ms, monde construit en ${m.construction} ms, script fini à +${m.script} ms, image 3D prête à ${m.pret} ms`);
  console.log('mémoire accueil', JSON.stringify(await ev(() => CL.memoire())));
  await ev(() => { CL.jouer(); CL.step(30); });
  await new Promise(r => setTimeout(r, 1500));
  for (const [nom, x, z, h] of [['domaine', -99, -55, 0], ['bourg', 60, 10, Math.PI / 2], ['place', 95, -30, Math.PI], ['vignes', -130, 60, 0]]) {
    const r = await ev((x, z, h) => { CL.teleporter(x, z, h); CL.step(60); CL.profil(20); return CL.profil(120); }, x, z, h);
    const tot = Object.values(r).reduce((a, b) => a + b, 0);
    console.log(`${nom.padEnd(8)} total ${tot.toFixed(2)} ms  ` + Object.entries(r).map(([k, v]) => k + ' ' + v.toFixed(2)).join('  '));
  }
  await ev(() => { { const p = CL.vehicule('tracteur').p.pos; CL.teleporter(p.x + 2.2, p.z, 0); } CL.step(3); CL.agir(); CL.finirGeste(); CL.teleporter(-30, 10, Math.PI / 2); CL.ctrl.ky = -1; CL.step(60); });
  const r = await ev(() => { CL.profil(20); return CL.profil(120); });
  console.log(`conduite total ${Object.values(r).reduce((a, b) => a + b, 0).toFixed(2)} ms  ` + Object.entries(r).map(([k, v]) => k + ' ' + v.toFixed(2)).join('  '));
  console.log('mémoire jeu', JSON.stringify(await ev(() => CL.memoire())), 'qualité', await ev(() => CL.qualite.nom + ' ratio ' + CL.ratio));
}

if (scenario === 'fermeture') {
  // Les professionnels ne travaillent pas la nuit (Teddy, 26/11/2026 ; outils.js, HORAIRES) : à 19 h 35, les clients sont
  // rentrés (la cave sous nos yeux, par sa porte) ; l'objectif propose d'abord ce qui se fait seul (charger au chai,
  // Vitisoft), sinon de rentrer dormir, la balise sur la maison ; chez un client fermé, on dit pourquoi et rien ne se
  // livre ; la tournée ne se lance pas ; le bureau n'appelle pas et ne relance pas après 20 h ; les étoiles ne montent pas.
  // On dort : 7 h le lendemain, les clients ressortis, le bureau dit ce qui reste ; pas d'appel avant 8 h ; la tournée
  // reprend. La partie s'enregistre et se reprend (« Continuer ») le lendemain ; la tournée se finit (la carte de fin du
  // jour) ; Vitisoft, le téléphone, la mission 2 et la mission 3 prennent la date du jour. Mission 3 : le labo fermé à
  // 18 h 40, l'échantillon le lendemain ; le BAT n'arrive pas la nuit ; Marc rentré, on n'attelle pas ; l'imprimerie
  // fermée ; le matin, le BAT arrive et Marc attelle.
  const attendre = () => page.waitForFunction(() => window.CL && !document.querySelector('#jouer').disabled, { timeout: 60000 });
  // les petites briques des scénarios (dans la page) : définies une fois, sur window
  const briques = () => {
    const q = s => document.querySelector(s), J = CL.jeu, L = J.lieux, T = J.tel;
    window.B = {
      q, obj: () => q('#objectif').textContent, dit: () => [J.hud.ligne, ...J.hud.file].filter(Boolean).map(l => l.txt).join(' '),
      clic: s => { const e = q(s); if (!e) throw new Error('absent : ' + s + ' (appli ' + T.app + ', étape ' + CL.mission.etape + ')'); if (e.disabled) throw new Error('désactivé : ' + s); e.click(); },
      saisir: n => { for (let i = 0; i < n; i++) B.clic('[data-a="qte:1"]'); B.clic('[data-a="signer"]'); },
      geste: () => { for (let n = 0; n < 4000 && J.gestes.actif; n++) CL.step(1); CL.step(5); },
      silence: () => { J.hud.vider(); CL.step(9 * 60); },
      arret: id => { const a = L.arrets[id]; CL.teleporter(a.x + 3, a.z, -Math.PI / 2); CL.step(30); },
      livrer: id => { B.arret(id); CL.finirGeste(4000); CL.step(10); T.encre = 200; if (!q('#bt-livrer')) throw new Error('pas de bon de livraison chez ' + id + ' : ' + JSON.stringify({ app: T.app, ouvert: T.ouvert, bl: CL.mission.blPret, att: CL.mission.attenteBL, st: CL.mission.client(id).statut, vol: J.auVolant, veh: J.veh.genre, h: J.heureTxt, dit: B.dit(), pos: [CL.tr.pos.x, CL.tr.pos.z], tour: CL.mission.tour })); q('#bt-livrer').disabled = false; B.clic('#bt-livrer'); CL.step(10); CL.finirGeste(2000); CL.step(5); },
      auChai: () => { CL.teleporter(-83.4, -47.4, 2.83); CL.step(30); B.geste(); },
      heure: (j, h, m = 0) => { J.minutes = j * 1440 + h * 60 + m; CL.step(2); },
      // au bureau du chai, assis au portable (le chèque déposé en entrant, s'il y en a un)
      portable: () => {
        const BU = L.bureau;
        if (J.auVolant) { CL.teleporter(-81.4, -59.4, Math.PI); CL.step(5); CL.agir(); CL.finirGeste(); CL.step(5); }
        J.joueur.placer(BU.dehors.x - 0.6, BU.dehors.z, Math.PI / 2); CL.step(5); CL.agir(); CL.finirGeste(); CL.step(5);
        J.joueur.placer(-72.6, -63.4, Math.PI / 2); CL.step(5);
        if (CL.mission.chequeADeposer) { CL.agir(); CL.step(5); }
        CL.agir(); CL.finirGeste(); CL.step(5);
      },
      tuile: () => [...q('#pc .vs-tu.date').children].map(e => e.textContent).join(' '),
      sortirBureau: () => { const BU = L.bureau; J.joueur.placer(BU.dedans.x + 0.3, BU.dedans.z, -Math.PI / 2); CL.step(5); CL.agir(); CL.finirGeste(); CL.step(5); },
    };
  };
  const r1 = await ev(briques).then(() => ev(() => {
    const { q, obj, dit, clic, saisir, silence, arret, auChai, heure, portable, sortirBureau } = B, m = CL.mission, J = CL.jeu, T = J.tel, L = J.lieux, log = [];
    try {
      CL.jouer(); CL.step(260);
      // la cave et La Treille commandent et signent ; le bar attend son appel ; le chèque et le prospect dans la tournée
      q('#poche').click(); clic('[data-a="rappel:cave"]'); CL.step(900); saisir(6);
      clic('[data-a="ouvrir:bureau"]'); clic('[data-a="rappel:treille"]'); CL.step(700); saisir(3);
      clic('[data-a="ouvrir:bureau"]'); clic('[data-a="cheque"]'); clic('[data-a="prospect"]'); T.fermer(); CL.step(1500);
      log.push(['18 h : deux commandes signées, le bar pas encore appelé', m.client('cave').statut === 'signee' && m.client('treille').statut === 'signee' && m.client('bar').statut === 'a_traiter']);
      // 19 h 25, à pied devant la Cave du Pressoir : tout le monde attend dehors ; 19 h 30, ils rentrent
      heure(0, 19, 25);
      { const f = L.figurants.cave; J.joueur.placer(f.x + 5, f.z + 1, -Math.PI / 2); } CL.step(10);
      const cave = CL.clients.liste.find(f => f.id === 'cave'), [oeno, julien] = CL.gens3.liste;
      log.push(['19 h 25 : les cinq clients attendent devant leur boutique, Julien devant l\'imprimerie ; le labo a fermé à 18 h 30', CL.clients.liste.every(f => f.etat === 'dehors' && f.p.m.groupe.visible) && julien.etat === 'dehors' && oeno.etat === 'dedans' && !oeno.p.m.groupe.visible]);
      let vu = false; for (let n = 0; n < 1500 && J.minutes < 19 * 60 + 35; n++) { CL.step(1); if (cave.etat === 'range' && cave.p.m.groupe.visible) vu = true; }
      log.push([`19 h 35 : ils sont rentrés (la cave sous nos yeux, par sa porte ; les autres, loin, d'un coup), Julien aussi`, vu && CL.clients.liste.every(f => f.etat === 'dedans' && !f.p.m.groupe.visible && f.ferme) && julien.etat === 'dedans' && !julien.p.m.groupe.visible]);
      log.push([`la nuit, d'abord ce qui se fait seul : « ${obj()} », la balise au chai`, obj() === 'Il fait nuit : chargez au chai les commandes signées, pour la tournée de demain' && m.cible === L.chai && m.fermes]);
      // la nuit, les étoiles de retard ne montent pas (personne n'attend devant sa boutique fermée)
      { const e0 = m.etoiles; CL.step(60 * 45); log.push([`la nuit, les étoiles de retard ne montent pas (${e0} en 45 s)`, m.etoiles === e0]); }
      // 20 h 05 : le bureau n'appelle plus ; le bouton dit pourquoi et quand ; il ne relance pas
      heure(0, 20, 5);
      T.ouvrir('bureau');
      const ligneBar = [...document.querySelectorAll('#app .rappel')].find(e => e.textContent.includes('Bar Le Cep'));
      log.push(['20 h 05, Ma journée : l\'appel du bar refusé, le bouton dit pourquoi (trop tard) et quand (demain, 8 h)', !q('[data-a="rappel:bar"]') && ligneBar.textContent.includes('Trop tard pour appeler') && ligneBar.querySelector('button[disabled]').textContent === 'Demain, 8 h']);
      m.rappel('bar');
      log.push(['et l\'appel ne part pas (le téléphone le dit)', m.client('bar').statut === 'a_traiter' && !m.appelEnCours && T.app === 'bureau' && q('#app .ph-toast').textContent.includes('Trop tard pour appeler')]);
      T.fermer(); T.notifier(null); CL.step(60 * 12);
      log.push(['la nuit, le bureau ne relance pas (une tâche du jour reste : l\'appel du bar)', !T.notif]);
      // ce qui se fait seul se fait encore : le chargement au chai, en tracteur
      CL.remonter('tracteur'); auChai();
      log.push(['la nuit, au chai : les deux commandes se chargent', m.client('cave').statut === 'chargee' && m.client('treille').statut === 'chargee' && J.auVolant]);
      log.push([`puis Vitisoft : « ${obj()} », la balise au bureau du chai`, obj() === 'Il fait nuit, les clients sont fermés : au bureau du chai, Vitisoft (la DRM)' && m.cible === L.pc && m.nomCible === 'Bureau du chai']);
      // chez un client fermé : on dit pourquoi, rien ne se livre ; la tournée ne se lance pas
      silence(); arret('cave'); CL.step(30);
      log.push([`chez la Cave du Pressoir fermée : « ${dit()} », rien ne se livre`, dit().includes('La Cave du Pressoir est fermée à cette heure-ci. Je repasserai demain matin.') && !J.gestes.actif && !m.attenteBL && m.client('cave').statut === 'chargee']);
      T.ouvrir('tournee');
      log.push(['l\'écran Tournée : les arrêts « Fermé », pas de « Démarrer la tournée », la consigne de la nuit', !q('[data-a="tournee"]') && !q('[data-a^="aller:"]') && document.querySelectorAll('#app .arret .tag').length >= 4 && q('#app').textContent.includes('Fermé') && q('#app .consigne').textContent.startsWith('Il fait nuit')]);
      m.demarrerTournee(); CL.step(5);
      log.push(['la tournée ne se lance pas la nuit (on dit pourquoi)', m.etape === 'journee' && !m.tour.length && dit().includes('la tournée reprend demain matin')]);
      T.fermer();
      // Vitisoft au bureau du chai, la nuit : la DRM du mois dernier
      portable();
      log.push(['au portable, la nuit : l\'icône Vitisoft à ouvrir (la DRM)', J.pc.ouvert && !!q('.pc-ico.conseil[data-a="lancer:vitisoft"]')]);
      clic('[data-a="lancer:vitisoft"]'); clic('[data-a="vue:drm"]'); clic('[data-a="drm"]'); CL.step(100);
      clic('[data-a="vue:accueil"]');
      log.push(['la DRM calculée ; la tuile de la date : mardi 08 décembre', m.drm === 'faite' && B.tuile() === 'mardi 08 décembre']);
      clic('[data-a="quitter"]'); CL.finirGeste(); CL.step(5); sortirBureau();
      log.push([`plus rien à faire seul : « ${obj()} », la balise sur la maison`, obj() === 'Il fait nuit : les clients sont fermés. Rentrez dormir, la tournée reprend demain matin' && m.cible === L.maison && m.nomCible === 'Maison']);
      // on dort : 7 h, le lendemain
      CL.dormir();
      log.push([`7 h, le lendemain : « ${q('#ban-t').textContent} · ${q('#ban-s').textContent} » ; le bureau : « ${m.resume} »`, J.heureTxt === '07:00' && Math.floor(J.minutes) === 1440 + 420 && q('#ban-s').textContent === 'Mercredi 9 décembre, 7 h'
        && m.resume === 'Ce matin : 1 rappel, 2 livraisons, le chèque de l\'Épicerie du Bourg et la visite de l\'Auberge du Moulin.' && T.notif === 'bureau']);
      log.push(['les clients ressortis, à leur place ; Hélène et Julien aussi', CL.clients.liste.every(f => f.etat === 'dehors' && f.p.m.groupe.visible && !f.ferme && Math.hypot(f.p.pos.x - f.l.x, f.p.pos.z - f.l.z) < 0.1) && oeno.etat === 'dehors' && oeno.p.m.groupe.visible && julien.etat === 'dehors']);
      T.ouvrir('accueil');
      log.push([`le téléphone : « ${q('.ph-lieu').textContent} »`, q('.ph-lieu').textContent.startsWith('mercredi 9 décembre')]);
      T.ouvrir('bureau');
      const t = q('#app').textContent;
      log.push(['Ma journée : ce que dit le bureau ce matin ; La Treille silencieuse un jour de plus ; avant 8 h, le bar pas encore (« Dès 8 h »)', t.includes('Ce matin : 1 rappel') && t.includes('rien depuis 39 jours') && t.includes('Trop tôt pour appeler') && !q('[data-a="rappel:bar"]') && [...document.querySelectorAll('#app button[disabled]')].some(b => b.textContent === 'Dès 8 h')]);
      T.fermer();
      log.push([`l'objectif : « ${obj()} »`, obj() === 'Le bureau, écran Tournée : lancez la tournée, ou allez à un arrêt']);
      // la tournée reprend : le chèque, la cave, La Treille, le prospect
      CL.remonter('tracteur');
      T.ouvrir('tournee'); clic('[data-a="tournee"]');
      log.push(['la tournée se lance, le matin : 4 arrêts', m.etape === 'livraisons' && m.tour.length === 4]);
      { const a = L.arrets.epicerie; CL.teleporter(a.x - 3, a.z, Math.PI / 2); CL.step(30); B.geste(); }
      log.push(['le chèque de l\'épicerie', m.retardataire.statut === 'recupere']);
      B.livrer('cave'); B.livrer('treille');
      log.push(['la cave et La Treille livrées', m.client('cave').statut === 'livree' && m.client('treille').statut === 'livree']);
      { const a = L.arrets.auberge; CL.teleporter(a.x, a.z - 4, 0); CL.step(30); }
      CL.agir(); CL.finirGeste(); CL.step(5);
      { const f = L.figurants.auberge; J.joueur.placer(f.x - 1.6, f.z, Math.PI / 2); } CL.step(5); CL.agir();
      for (let n = 0; n < 2400 && m.prospect.statut !== 'a_rappeler'; n++) CL.step(1);
      log.push(['le prospect a goûté, le matin', m.prospect.statut === 'a_rappeler']);
      CL.finirGeste(); CL.step(5);
      const P = CL.sauver();
      log.push([`la partie s'enregistre le lendemain (jour ${Math.floor(P.minutes / 1440)}, ${J.heureTxt})`, !!P && P.minutes > 1440 && P.etat.clients[2].s === 'livree' && P.etat.drm === 'faite']);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  }));
  for (const [msg, c] of r1) ok(c, msg);
  // la partie reprise le lendemain : « Continuer »
  await page.reload({ waitUntil: 'load', timeout: 120000 }); await attendre();
  const r2 = await ev(briques).then(() => ev(() => {
    const { q, obj, dit, clic, saisir, auChai, portable } = B, m = CL.mission, J = CL.jeu, T = J.tel, L = J.lieux, log = [];
    try {
      const H0 = CL.SAUVE.partie.minutes;
      q('#jouer').click(); CL.step(30);
      log.push(['« Continuer » le lendemain : le jour, l\'heure, la tournée où elle en était, le bureau dit ce qui reste ce matin', Math.abs(J.minutes - H0) < 1 && J.minutes > 1440 && m.client('cave').statut === 'livree' && m.client('bar').statut === 'a_traiter'
        && m.drm === 'faite' && m.resume.startsWith('Ce matin : 1 rappel') && CL.clients.liste.find(f => f.id === 'cave').etat === 'dedans' && CL.clients.liste.find(f => f.id === 'bar').etat === 'dehors']);
      // 8 h : le bar s'appelle (un message), répond, commande, signe ; on charge, on livre
      for (let n = 0; n < 60 * 130 && J.minutes < 1440 + 8 * 60; n++) CL.step(1);
      T.ouvrir('bureau'); clic('[data-a="rappel:bar"]'); clic('[data-a="msg"]'); T.fermer(); CL.step(400);
      T.ouvrir('bureau'); T.action('cmd:bar'); saisir(2); T.fermer(); CL.step(1500);
      log.push(['8 h : le bar s\'appelle, commande, signe', m.client('bar').statut === 'signee']);
      CL.remonter('tracteur'); auChai(); B.livrer('bar');
      log.push(['le bar livré : tout est fait dehors, retour au bureau du chai', m.client('bar').statut === 'livree' && m.etape === 'retour']);
      portable();
      clic('[data-a="lancer:vitisoft"]'); clic('[data-a="vue:factures"]'); clic('[data-a="ouvrirReg"]'); clic('[data-a="regler"]');
      clic('[data-a="vue:commandes"]');
      for (const id of ['cave', 'bar', 'treille']) { clic(`[data-a="fac:${id}"]`); clic(`[data-a="env:${id}"]`); CL.step(80); }
      clic('[data-a="vue:factures"]');
      const fac = [...document.querySelectorAll('#pc tr')].find(tr => tr.textContent.includes('F-2026-0127'));
      log.push(['Vitisoft : les factures du jour, le 09/12/2026, échéance le 08/01/2027', !!fac && fac.textContent.includes('09/12/2026') && fac.textContent.includes('08/01/2027') && q('#pc .pc-h').textContent.includes('09/12/2026')]);
      clic('[data-a="vue:accueil"]');
      log.push(['la tuile de la date : mercredi 09 décembre', B.tuile() === 'mercredi 09 décembre']);
      clic('[data-a="fermerF:vitisoft"]'); CL.step(560);
      // (audit de cohérence, 28/11/2026 : la tournée qui a pris la nuit finit un matin ; la journée de traitement commence
      // tout de suite, plus de « rentrez dormir » à 8 h du matin ; les dates suivent les cartes de l'accueil, 9 et 10 décembre)
      log.push([`la tournée finie le lendemain matin : la carte de fin (« ${q('#fin-texte').textContent.split('DRM. ')[1]} »), la mission 1 gagnée`, !q('#fin').hidden && q('#fin-texte').textContent.includes('commence ce matin') && CL.SAUVE.gagnees.tournee === true]);
      q('#continuer').click(); CL.step(100);
      const R = CL.traitement;
      log.push([`la mission 2 tout de suite, le mercredi matin : « ${q('#ban-t').textContent} », « ${dit()} » ; l'objectif : « ${obj()} »`, R.actif && Math.floor(J.minutes / 1440) === 1 && q('#ban-t').textContent === 'Mercredi 9 décembre' && obj().includes('Claire')]);
      if (J.dedans) { const BU = L.bureau; J.joueur.placer(BU.dedans.x + 0.3, BU.dedans.z, -Math.PI / 2); CL.step(5); CL.agir(); CL.finirGeste(); CL.step(5); }
      T.ouvrir('accueil');
      log.push([`le téléphone : « ${q('.ph-lieu').textContent} »`, q('.ph-lieu').textContent.startsWith('mercredi 9 décembre')]);
      T.action('fil:claire');
      log.push(['Claire : il fait sec jusqu\'à vendredi', q('#app').textContent.includes('il fait sec jusqu\'à vendredi')]);
      T.fermer(); CL.step(30);
      // le Registre phyto : une saisie datée du jour, sans l'année
      R.parcelles.find(p => p.id === 'perrieres').traitee = true; R.aller('traiter'); R.prete = true;
      T.ouvrir('phyto'); T.action('rp-nouveau'); T.action('rp-cocher:perrieres'); T.action('rp-suite');
      for (let i = 0; i < 3; i++) T.action('rp-dose:cuivre:1');
      T.action('rp-suite'); T.action('rp-suite'); T.action('rp-cible:Mildiou'); T.action('rp-suite');
      const recap = q('#app').textContent;
      T.action('rp-enregistrer');
      log.push([`le registre : « ${R.registre[0].quand} », « ${R.registre[0].par} », sans l'année`, R.registre[0].quand.startsWith('9 décembre · ') && R.registre[0].par.startsWith('vous, le 9 décembre à') && recap.includes('9 décembre') && !recap.includes('2026') && !q('#app').textContent.includes('2026')]);
      T.fermer();
      // la mission 3, le jour d'après : le jeudi 10 décembre
      CL.versMission3(); CL.step(100);
      log.push([`la mission 3 au réveil : « ${q('#ban-t').textContent} », « ${dit()} »`, CL.habillage.actif && q('#ban-t').textContent === 'Jeudi 10 décembre' && dit().includes('Jeudi 10 décembre. Aujourd\'hui, on habille le Clos 2025')]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  }));
  for (const [msg, c] of r2) ok(c, msg);
  // mission 3 : le labo, Marc et l'imprimerie fermés la nuit ; le matin, tout reprend
  const r3 = await ev(() => {
    const { q, obj, dit } = B, H = CL.habillage, J = CL.jeu, T = J.tel, L = J.lieux, R = J.remorque, log = [];
    const [oeno, julien, marc] = CL.gens3.liste;
    try {
      T.ouvrir('messages'); T.action('fil:imprimerie'); T.fermer(); CL.step(30);
      CL.teleporter(J.carton.x - 1.0, J.carton.z, Math.PI / 2); CL.step(10); CL.agir(); CL.finirGeste(); CL.step(5);
      log.push(['l\'échantillon pris au chai', H.echantillon === 'pris']);
      // 18 h 40 : le labo est fermé
      B.heure(2, 18, 40); CL.step(5);
      CL.remonter('van'); { const a = L.arrets.labo; CL.teleporter(a.x - 3, a.z, Math.PI / 2); CL.step(40); }
      log.push([`18 h 40, au labo : « ${dit()} » ; Hélène est rentrée, l'échantillon reste dans la poche`, dit().includes('Le labo d\'œnologie est fermé à cette heure-ci. J\'y retourne demain matin.') && oeno.etat === 'dedans' && H.echantillon === 'pris' && !J.gestes.actif]);
      log.push([`l'objectif : « ${obj()} », la balise sur la maison`, obj().startsWith('Il fait nuit : le labo d\'œnologie est fermé. Rentrez dormir') && H.cible === L.maison]);
      CL.agir(); CL.finirGeste(); CL.dormir();
      log.push([`7 h, le vendredi 11 : Hélène devant son labo (${J.minutes}, ${oeno.etat}, ${oeno.p.m.groupe.visible}, « ${q('#ban-s').textContent} »)`, Math.floor(J.minutes) === 3 * 1440 + 420 && oeno.etat === 'dehors' && oeno.p.m.groupe.visible && q('#ban-s').textContent === 'Vendredi 11 décembre, 7 h']);
      CL.remonter('van'); { const a = L.arrets.labo; CL.teleporter(a.x - 3, a.z, Math.PI / 2); CL.step(30); } CL.finirGeste(3000); CL.step(60);
      log.push(['le matin, l\'échantillon donné ; Marc prépare la remorque', H.echantillon === 'depose' && marc.etat === 'dehors']);
      CL.step(60 * 26);
      // la fiche Viticode, publiée, le QR code téléchargé ; envoyé à 19 h 40 : l'imprimerie est fermée
      for (const k of ['nom', 'millesime', 'appellation', 'lot']) H.remplir(k);
      H.couleur('Rouge'); for (let i = 0; i < 4; i++) H.degre(1); H.ingredient('raisins'); H.bio(); H.ingredient('sulfites');
      for (let i = 0; i < 8; i++) H.valeur('glucides', 1); for (let i = 0; i < 2; i++) H.valeur('sucres', 1);
      H.calculer(); H.publier(); H.telecharger();
      log.push(['le bulletin arrivé, la fiche publiée', H.bulletin && H.publiee && H.telecharge]);
      B.heure(3, 19, 40); CL.step(10);
      H.envoyer(); CL.step(60 * 8);
      log.push(['19 h 40 : le QR code envoyé, le BAT n\'arrive pas la nuit ; Marc et Julien rentrés', H.envoye && H.bat === 'aucun' && marc.etat === 'dedans' && !marc.p.m.groupe.visible && julien.etat === 'dedans']);
      log.push([`l'objectif : « ${obj()} »`, obj().startsWith('Il fait nuit : Marc est rentré chez lui. Rentrez dormir, il vous aidera à atteler') && H.cible === L.maison]);
      CL.agir(); CL.finirGeste(); CL.remonter('tracteur'); CL.teleporter(-90, -9, 0); CL.step(40);
      log.push([`en tracteur devant le timon : « ${dit()} », pas d'attelage`, dit().includes('Marc est rentré chez lui : on attellera demain matin.') && !J.gestes.actif && !R.attelee]);
      B.silence(); { const D = L.entrepot.depot; CL.teleporter(D.x, D.z + 7, Math.PI); CL.step(40); }
      log.push([`à l'imprimerie : « ${dit()} »`, dit().includes('L\'imprimerie est fermée à cette heure-ci. Je reviendrai demain matin.') && !J.gestes.actif]);
      CL.agir(); CL.finirGeste(); CL.dormir(); CL.step(30);
      log.push(['7 h, le lendemain : le BAT arrive, Marc attend à la remorque, Julien devant l\'imprimerie', H.bat === 'recu' && marc.etat === 'dehors' && marc.p.m.groupe.visible && julien.etat === 'dehors' && julien.p.m.groupe.visible]);
      H.accord(); CL.step(10);
      CL.remonter('tracteur'); CL.teleporter(-90, -9, 0); CL.step(40);
      log.push(['le matin, en tracteur devant le timon : Marc attelle', J.gestes.actif && H.occupe]);
      CL.finirGeste(4000); CL.step(10);
      log.push(['attelée', R.attelee && H.attelee]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r3) ok(c, msg);
}

if (scenario === 'horstournee') {
  // Les commandes hors tournée (Teddy, 02/12/2026 : « impossible de les livrer, et de gérer les tournées ») : une commande
  // signée par un restaurateur du coin a ses piles sur la palette d'à côté au chai ; chargée avec celles de la tournée dans
  // ce qui reste de place (le van plein, la suivante attend) ; son arrêt dans l'écran Tournée ; livrée dans la tournée, le
  // bon signé, le tenancier rentre ses cartons ; facturée et transmise dans Vitisoft ; le lendemain, une autre mission en
  // cours : chargée, « Y aller » mène la balise et l'objectif, livrée, l'objectif de la mission revient ; l'enjambeur, la
  // remorque attelée, la nuit (il n'est pas là) ; la page rechargée : la chargée revient sur la palette, la livrée le reste
  const r = await ev(async () => {
    const q = s => document.querySelector(s), m = CL.mission, T = CL.jeu.tel, J = CL.jeu, L = J.lieux, R = CL.restos, log = [];
    const clic = s => { const e = q(s); if (!e) throw new Error('absent : ' + s + ' (appli ' + T.app + ', étape ' + m.etape + ')'); if (e.disabled) throw new Error('désactivé : ' + s); e.click(); };
    const saisir = n => { for (let i = 0; i < n; i++) clic('[data-a="qte:1"]'); clic('[data-a="signer"]'); };
    const geste = () => { for (let n = 0; n < 4000 && J.gestes.actif; n++) CL.step(1); CL.step(5); };
    const auChai = () => { CL.teleporter(-83.4, -47.4, 2.83); CL.step(30); geste(); };
    const livrer = (id, dx = 3) => { const a = L.arrets[id]; CL.teleporter(a.x + dx, a.z, -Math.PI / 2); CL.step(30); CL.finirGeste(4000); CL.step(10); T.encre = 200; const b = q('#bt-livrer'); if (b) { b.disabled = false; b.click(); } CL.step(10); CL.finirGeste(2000); CL.step(5); };
    // (une commande d'un restaurateur signée d'un coup : comme au bout de l'appel, de la saisie et de la signature en ligne)
    const signer = (id, n) => { const r = R.get(id); r.statut = 'envoyee'; r.gout = 'aime'; r.numero = 'C-' + (1197 + R.nCmd++); r.cartons = r.demande = n; r.signera = true; r.tSign = 0.05; CL.step(45); return r; };
    CL.jouer(); CL.step(260);
    J.minutes = 10 * 60; CL.step(2);
    // la tournée : deux commandes signées (la cave, 6 cartons ; La Treille, 3)
    T.ouvrir('bureau'); clic('[data-a="rappel:cave"]'); for (let i = 0; i < 2000 && m.appelEnCours; i++) CL.step(1); saisir(6);
    clic('[data-a="ouvrir:bureau"]'); clic('[data-a="rappel:treille"]'); for (let i = 0; i < 2000 && m.appelEnCours; i++) CL.step(1); saisir(3); T.fermer();
    for (let i = 0; i < 3000 && !(m.client('cave').statut === 'signee' && m.client('treille').statut === 'signee'); i++) CL.step(1);
    // Enzo, à la pizzeria, signe 4 cartons ; Bernard, à la brasserie, 5
    const enzo = signer('bellavigna', 4);
    const kE = enzo.cmd;
    log.push([`signée, la commande d'Enzo devient une livraison : ${kE && kE.id}, ${kE && kE.cartons} cartons, son arrêt et sa place connus`, !!kE && kE.statut === 'signee' && kE.cartons === 4 && !!L.arrets['h-bellavigna'] && !!L.figurants['h-bellavigna'] && m.client('h-bellavigna') === kE]);
    // (une notification à la fois : celle de la tournée passe devant, la sienne attend dans la file)
    const dit = [R.message, ...R.file.map(x => x.msg)].find(x => /vous attendent au chai/.test(x || ''));
    log.push([`ses deux piles sur la palette d'à côté (${m.paletteH.length}), à charger ; le bureau le dit (« ${dit} »)`, m.paletteH.filter(x => x.client === 'h-bellavigna' && x.groupe.visible).length === 2 && kE.surPalette && m.aCharger.includes(kE) && !!dit]);
    const bernard = signer('mariniers', 5), kB = bernard.cmd;
    T.ouvrir('tournee');
    const tt = q('#app').textContent;
    log.push(['l\'écran Tournée : « Hors tournée », la pizzeria et la brasserie, « À charger au chai »', tt.includes('Hors tournée') && tt.includes('Pizzeria Bella Vigna') && tt.includes('Brasserie des Mariniers') && tt.includes('À charger au chai')]);
    T.fermer();
    CL.remonter('van');
    auChai();
    const V = CL.vehicule('van');
    log.push([`au chai : la tournée et Enzo chargés (${V.p.charge} cartons, 5 colonnes) ; Bernard ne tient pas, il attend sur la palette (« ${J.hud.ligne && J.hud.ligne.txt} »)`, m.client('cave').statut === 'chargee' && m.client('treille').statut === 'chargee' && kE.statut === 'chargee' && kE.veh === V && kB.statut === 'signee' && kB.surPalette && V.p.charge === 13]);
    // la tournée de tout ce qui est prêt : la cave, La Treille, puis la pizzeria
    T.ouvrir('tournee'); clic('[data-a="tournee"]');
    log.push([`la tournée lancée : ${m.tour.join(', ')}`, m.tour.join() === 'cave,treille,h-bellavigna' && m.etape === 'livraisons']);
    livrer('cave'); livrer('treille');
    // (La Treille est à deux pas : arrêté là, la livraison de la pizzeria commence aussitôt)
    log.push([`après La Treille, la tournée continue vers la pizzeria (balise : ${m.nomCible}${m.attenteBL ? ', à deux pas : on y est' : ''})`, m.arretCourant === 'h-bellavigna' && (m.cible === L.arrets['h-bellavigna'] || m.attenteBL === 'h-bellavigna') && m.etape === 'livraisons']);
    { const a = L.arrets['h-bellavigna'], f = L.figurants['h-bellavigna']; CL.teleporter(a.x, a.z, Math.atan2(f.x - a.x, f.z - a.z) + Math.PI / 2); CL.step(30); CL.finirGeste(4000); CL.step(10); }
    log.push([`à la pizzeria : les cartons posés devant Enzo, le bon de livraison s'ouvre (${T.app})`, m.attenteBL === 'h-bellavigna' && m.blPret && T.app === 'bl' && q('#app').textContent.includes(kE.bl)]);
    T.encre = 200; { const b = q('#bt-livrer'); b.disabled = false; b.click(); } CL.step(10); CL.finirGeste(2000); CL.step(5);
    log.push([`le bon signé : livrée (${kE.statut}), la tournée finie, la mission 1 reprend sa journée`, kE.statut === 'livree' && !m.tour.length && m.etape === 'journee' && V.p.charge === 0]);
    for (let i = 0; i < 60 * 40 && enzo.range; i++) CL.step(1);
    log.push(['Enzo rentre ses cartons par sa porte, une pile par voyage, et revient à sa place', !enzo.range && m.deposes.filter(x => x.userData.client === 'h-bellavigna').every(x => !x.visible) && Math.hypot(enzo.p.pos.x - enzo.L.x, enzo.p.pos.z - enzo.L.z) < 0.6]);
    // Vitisoft : la facture, Pennylane
    {
      const P = J.pc, avant = J.ventes; P.ouvrir('vitisoft'); P.lancer('vitisoft'); P.voir('commandes'); P.afficher();
      const b = q(`[data-a="fac:h-bellavigna"]`); if (b) b.click(); CL.step(2);
      const e = q(`[data-a="env:h-bellavigna"]`); if (e) e.click(); for (let i = 0; i < 200 && P.envoi; i++) CL.step(1); CL.step(5);
      P.voir('factures'); P.afficher();
      const fac = q('#pc-ecran .vs').textContent; P.ouvertes = []; P.fenetre = null; P.fermer();
      log.push([`Vitisoft : la commande facturée (${kE.facture}) et transmise, les ventes +${Math.round(J.ventes - avant)} € HT`, kE.statut === 'transmise' && fac.includes(kE.facture) && Math.abs(J.ventes - avant - 4 * 6 * kE.pu) < 0.01]);
    }
    // le lendemain : la journée de traitement en cours ; la commande de Bernard attend toujours au chai
    CL.versMission2(); CL.step(60);
    J.minutes = Math.floor(J.minutes / 1440) * 1440 + 10 * 60; CL.step(2);
    T.ouvrir('bureau'); clic('[data-a="ouvrir:tournee"]');
    const t2 = q('#app').textContent;
    log.push([`le lendemain (la mission 2 en cours) : l'écran Tournée montre la brasserie à charger`, t2.includes('Hors tournée') && t2.includes('Brasserie des Mariniers') && kB.statut === 'signee' && kB.surPalette]);
    T.fermer();
    // l'enjambeur ne porte pas de cartons
    CL.remonter('enjambeur'); CL.teleporter(-83.4, -47.4, 2.83); CL.step(40);
    log.push([`en enjambeur, devant le chai : « ${J.hud.ligne && J.hud.ligne.txt} »`, kB.statut === 'signee' && !J.gestes.actif && J.hud.ligne && /ne porte pas de cartons/.test(J.hud.ligne.txt)]);
    CL.step(60 * 9);
    CL.remonter('van'); auChai();
    log.push([`en van : la commande de Bernard chargée (${V.p.charge} cartons) ; l'étape de la tournée n'a pas bougé (${m.etape})`, kB.statut === 'chargee' && V.p.charge === 5 && !['chargement', 'journee', 'livraisons'].includes(m.etape) && !m.enChargement]);
    T.ouvrir('tournee'); clic('[data-a="aller:h-mariniers"]'); CL.step(3);
    const objT = J.hud.objTxt;
    log.push([`« Y aller » : la balise sur la brasserie, l'objectif « ${objT} », le van voulu`, m.horsActif && m.tour.join() === 'h-mariniers' && /Brasserie des Mariniers/.test(objT) && m.cible === L.arrets['h-mariniers']]);
    // la nuit : Bernard n'est pas là ; arrivé devant, on le dit
    J.minutes = Math.floor(J.minutes / 1440) * 1440 + 21 * 60; CL.step(3);
    { const a = L.arrets['h-mariniers']; CL.teleporter(a.x + 2, a.z, -Math.PI / 2); CL.step(40); }
    const absent = [J.hud.ligne, ...J.hud.file].find(l => l && /pas là à cette heure-ci/.test(l.txt));
    log.push([`à 21 h, devant la brasserie : « ${absent && absent.txt} » ; l'objectif « ${J.hud.objTxt} »`, kB.statut === 'chargee' && !m.attenteBL && !!absent && /demain à 9 h/.test(absent.txt) && /sera là demain à 9 h/.test(J.hud.objTxt)]);
    J.minutes = Math.floor(J.minutes / 1440) * 1440 + 1440 + 10 * 60; CL.step(3);
    livrer('h-mariniers', 2);
    log.push([`le lendemain à 10 h : livrée, la balise et l'objectif rendus à la mission en cours (« ${J.hud.objTxt} »)`, kB.statut === 'livree' && !m.horsActif && !m.tour.length && !/Brasserie/.test(J.hud.objTxt || '')]);
    // la remorque attelée ne passe pas la grande porte (essai : la remorque déclarée attelée)
    const k3 = signer('paulette', 2).cmd;
    CL.remonter('tracteur');
    { const RM = J.remorque; J.remorque = { attelee: true }; CL.teleporter(-83.4, -47.4, 2.83); CL.step(40); J.remorque = RM; }
    log.push([`en tracteur, la remorque attelée : « ${J.hud.ligne && J.hud.ligne.txt} »`, k3.statut === 'signee' && J.hud.ligne && /remorque attelée/.test(J.hud.ligne.txt)]);
    CL.step(60 * 9);
    CL.teleporter(-90, -40, 0); CL.step(5); auChai();
    log.push([`sans remorque, le tracteur charge Paulette (${k3.statut})`, k3.statut === 'chargee']);
    // le réassort : Enzo, livré il y a deux jours, à rappeler ; il recommande, signe : une nouvelle livraison
    T.fermer(); T.notifier(null); R.message = '';
    J.minutes = Math.max(J.minutes, enzo.tRea) + 1; CL.step(60 * 6);
    const rea = enzo.statut === 'a_rappeler' && enzo.motif === 'reassort';
    T.ouvrir('bureau');
    log.push([`deux jours après la livraison, le bureau propose de rappeler Enzo pour le réassort (« ${R.message || (R.file[0] && R.file[0].msg)} »)`, rea && q('#app').textContent.includes('réassort')]);
    T.action('r-appel:bellavigna'); for (let i = 0; i < 4000 && enzo.statut === 'appel'; i++) CL.step(1);
    log.push([`au téléphone, il recommande (${enzo.statut}, ${enzo.numero})`, enzo.statut === 'commande' && enzo.numero !== kE.numero]);
    for (let k = 0; k < enzo.demande; k++) clic('[data-a="r-qte:1"]');
    clic('[data-a="r-signer"]'); T.fermer();
    for (let i = 0; i < 4000 && enzo.statut === 'envoyee'; i++) CL.step(1);
    CL.step(40);
    const k2 = enzo.cmd;
    log.push([`signée : une nouvelle livraison (${k2.numero}, ${k2.bl}), sur la palette ; l'ancienne reste facturée`, k2 !== kE && k2.statut === 'signee' && k2.surPalette && kE.statut === 'transmise' && R.commandes.includes(kE) && R.commandes.includes(k2)]);
    T.ouvrir('bureau'); clic('[data-a="ouvrir:commande"]');
    log.push(['l\'onglet Commandes : les deux commandes d\'Enzo, « À livrer » et « Facturée »', q('#app').textContent.includes(k2.numero) && q('#app').textContent.includes(kE.numero) && q('#app').textContent.includes('À livrer')]);
    T.fermer();
    CL.sauver();
    return log;
  }).catch(e => [['scénario interrompu : ' + e.message, false]]);
  for (const [msg, c] of r) ok(c, msg);
  await capture('hors-tournee');
  // la page rechargée : la commande chargée revient sur la palette, la livrée le reste, la transmise aussi
  await page.reload({ waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => window.CL && !document.querySelector('#jouer').disabled, { timeout: 120000 });
  {
    const s = await ev(() => {
      CL.jouer(); CL.step(120);
      const R = CL.restos, m = CL.mission, k = id => R.get(id).cmd;
      return { p: k('paulette') && k('paulette').statut, sur: k('paulette') && k('paulette').surPalette, b: k('mariniers') && k('mariniers').statut, e: k('bellavigna') && k('bellavigna').statut, n: R.commandes.filter(c => c.r.id === 'bellavigna').length, piles: m.paletteH.filter(x => x.groupe.visible).length, bl: k('paulette') && k('paulette').bl };
    });
    ok(s.p === 'signee' && s.sur && s.piles === 3 && s.b === 'livree' && s.e === 'signee' && s.n === 2, `la page rechargée : Paulette, chargée, revient sur la palette (${s.p}) ; Bernard livrée (${s.b}) ; Enzo : deux commandes, la nouvelle à livrer (${s.e}) ; ${s.piles} piles ; ${s.bl}`);
  }
  // les palettes du chai : celle du jour, et les deux d'à côté (Odile, 5 cartons ; Karim, 3 ; Paulette, 2)
  {
    const n = await ev(() => {
      const R = CL.restos, J = CL.jeu;
      for (const [id, k] of [['tourelles', 5], ['poivriere', 3]]) { const r = R.get(id); r.statut = 'envoyee'; r.gout = 'aime'; r.numero = 'C-' + (1197 + R.nCmd++); r.cartons = r.demande = k; r.signera = true; r.tSign = 0.05; }
      J.minutes = Math.floor(J.minutes / 1440) * 1440 + 11 * 60; CL.step(60);
      CL.teleporter(-70.6, -50.6, Math.PI * 0.85); CL.step(90);
      return CL.mission.paletteH.filter(x => x.groupe.visible).length;
    });
    ok(n === 6, `au chai, sur les palettes d'à côté : ${n} piles (Paulette 1, Enzo 2, Odile 2, Karim 1)`);
    await capture('palettes-chai');
  }
}

if (scenario === 'restaurateurs') {
  // Les restaurateurs du coin (restaurateurs.js) : rien dans le bureau avant d'aller les voir ; « Présenter nos vins » près
  // d'un tenancier ; pas le temps pendant son coup de feu ; la dégustation (le verre servi), sa note dans le bureau, la
  // ligne « Hors mission » ; une relance plus tard, jamais pendant un appel de mission ; l'appel, la commande (mauvaise
  // quantité refusée), signée en ligne, dans Vitisoft ; une autre pas signée, relancée, refusée ; « la semaine prochaine » ;
  // l'état sauvegardé puis repris (la page rechargée) ; la mission 1 se joue toujours
  const visiter = id => ev(id => {
    const R = CL.restos, r = R.get(id), J = CL.jeu;
    J.minutes = Math.floor(J.minutes / 1440) * 1440 + 15 * 60; CL.step(2); // (l'après-midi : ils sont là, et pas dans leur coup de feu)
    CL.teleporter(r.L.x + Math.sin(r.L.h) * 1.8, r.L.z + Math.cos(r.L.h) * 1.8, r.L.h + Math.PI); CL.step(90);
    const etq = [...document.querySelectorAll('.etiquette.action')].find(e => !e.hidden && e.textContent.startsWith('Présenter nos vins'));
    const avant = { presentable: R.presentable === r, etiquette: !!etq };
    CL.agir(); for (let i = 0; i < 2400 && r.visite === 'parle'; i++) CL.step(1);
    CL.step(2); const servable = r.p.servable && CL.jeu.joueur && !!document.querySelector('.etiquette.action:not([hidden])');
    CL.agir(); for (let i = 0; i < 3000 && (r.statut === 'inconnu' || r.statut === 'repasser'); i++) CL.step(1);
    return { ...avant, servable, statut: r.statut, gout: r.gout, note: r.gout ? r.F.notes[r.gout] : '', reste: Math.round(r.tRel - J.minutes) };
  }, id);
  // l'appel d'un restaurateur (la relance arrivée) : jusqu'au bout de la conversation
  const appeler = id => ev(id => {
    const R = CL.restos, r = R.get(id), T = CL.jeu.tel;
    T.ouvrir('bureau'); T.action('r-appel:' + id); CL.step(5);
    const ecran = T.app, ligne = CL.mission.appelEnCours;
    for (let i = 0; i < 4000 && r.statut === 'appel'; i++) CL.step(1);
    return { ecran, ligne, statut: r.statut, app: T.app, demande: r.demande, numero: r.numero };
  }, id);
  const relance = id => ev(id => {
    const R = CL.restos, r = R.get(id), T = CL.jeu.tel;
    // (l'heure de la relance, ou le lendemain à 9 h si elle tombe le soir : le bureau ne relance que pendant leurs heures)
    let t = Math.max(CL.jeu.minutes, r.tRel) + 1; const h = t % 1440;
    if (h < 540 || h >= 1170) t = (Math.floor(t / 1440) + (h >= 1170 ? 1 : 0)) * 1440 + 541;
    T.fermer(); T.notifier(null); CL.jeu.minutes = t; CL.step(20);
    const st = r.statut; CL.step(60 * 4);
    return { st, notif: T.notif, resto: !!T.notifResto, msg: R.message };
  }, id);
  const r1 = await ev(() => {
    const q = s => document.querySelector(s), R = CL.restos, T = CL.jeu.tel, log = [];
    CL.jouer(); CL.step(260);
    log.push(['douze prospects cachés, chacun sa place (quatre devantures au bourg, le relais, trois au château ; le supermarché, la mairie, la tonnellerie, les chambres d\'hôtes)', R.liste.length === 12 && R.liste.every(r => r.L && Number.isFinite(r.L.x)) && ['mariniers', 'bellavigna', 'paulette', 'clemence', 'croisee'].every(id => CL.jeu.lieux.portes[id])]);
    T.ouvrir('bureau');
    log.push(['avant d\'aller les voir : rien dans le bureau, ni dans l\'app Missions, ni balise', !q('#app').textContent.includes('Prospects rencontrés') && !T.missions().includes('Hors mission') && R.liste.every(r => r.statut === 'inconnu') && !R.file.length]);
    T.fermer();
    // le coup de feu de midi : Bernard n'a pas le temps (repassez)
    CL.jeu.minutes = 12 * 60 + 30; CL.step(2);
    const r = R.get('mariniers');
    CL.teleporter(r.L.x, r.L.z + 1.8, Math.PI); CL.step(120);
    CL.agir(); CL.step(30);
    log.push(['à midi et demi, Bernard est dans son coup de feu : « repassez »', r.visite === null && CL.jeu.hud.ligne && /Repassez/.test(CL.jeu.hud.ligne.txt)]);
    for (let i = 0; i < 1500 && CL.jeu.hud.parle; i++) CL.step(1);
    // (Teddy, 28/11/2026) noté dans le bureau : « À repasser voir », vers 14 h ; le bureau sonne quand son service est fini
    T.ouvrir('bureau');
    log.push([`noté dans le bureau : « À repasser voir », « Vers 14 h » ; rien ne sonne encore (${r.statut}, ${R.file.length})`, r.statut === 'repasser' && q('#app').textContent.includes('À repasser voir') && q('#app').textContent.includes('Vers 14 h') && !R.file.length]);
    T.fermer(); T.notifier(null); R.message = '';
    CL.jeu.minutes = 13 * 60 + 50; CL.step(60 * 4);
    const avant = r.sonne || R.file.length > 0;
    T.notifier(null); CL.jeu.minutes = 14 * 60 + 6; CL.step(60 * 5);
    // (une notification à la fois : si celle de la tournée est déjà là, la sienne attend qu'on ouvre le téléphone)
    log.push([`14 h passées : le bureau sonne (« ${R.message || 'en attente'} »), pas avant`, !avant && r.sonne && (/coup de feu est passé/.test(R.message) || R.file.some(x => x.repasser))]);
    T.ouvrir('bureau');
    log.push(['dans le bureau, en haut : à aller voir, son service est fini', q('#app').textContent.includes('Son service est fini') && q('#app').textContent.includes('À aller voir')]);
    T.fermer(); T.notifier(null); R.message = '';
    CL.jeu.minutes = 15 * 60; CL.step(2);
    return log;
  });
  for (const [msg, c] of r1) ok(c, msg);
  {
    const v = await visiter('mariniers');
    ok(v.presentable && v.etiquette, '« Présenter nos vins » sur Bernard, à pied, tout près');
    ok(v.servable && v.statut === 'rencontre' && v.reste >= 60 && v.reste <= 150, `il demande à goûter, on lui sert un verre ; noté dans le bureau (${v.gout} : « ${v.note} »), relance dans ${v.reste} min de jeu`);
  }
  await capture('resto-visite');
  const r2 = await ev(() => {
    const q = s => document.querySelector(s), R = CL.restos, T = CL.jeu.tel, log = [];
    T.ouvrir('bureau');
    log.push(['le bureau : la rubrique des restaurateurs rencontrés, sa note ; l\'app Missions : « Hors mission », 1 sur 12', q('#app').textContent.includes('Prospects rencontrés') && q('#app').textContent.includes('Brasserie des Mariniers') && T.missions().includes('Hors mission') && T.missions().includes('1 sur 12')]);
    T.fermer();
    return log;
  });
  for (const [msg, c] of r2) ok(c, msg);
  // pas de relance pendant un appel de la tournée : l'appel de la Cave du Pressoir ; la relance arrive après
  {
    const a = await ev(() => {
      const R = CL.restos, r = R.get('mariniers'), T = CL.jeu.tel, m = CL.mission;
      T.ouvrir('bureau'); document.querySelector('[data-a="rappel:cave"]').click(); CL.step(5);
      CL.jeu.minutes = r.tRel + 1; CL.step(60 * 5);
      const pendant = { appel: m.appelEnCours, statut: r.statut, resto: !!T.notifResto, msg: R.message };
      for (let i = 0; i < 2000 && m.appelEnCours; i++) CL.step(1);
      // la commande de la cave, préparée (la mission continue) ; le téléphone refermé : la relance arrive
      for (let k = 0; k < 6; k++) document.querySelector('[data-a="qte:1"]').click();
      document.querySelector('[data-a="signer"]').click();
      T.fermer(); CL.step(60 * 4);
      return { pendant, cave: m.client('cave').statut, notif: T.notif, resto: !!T.notifResto, msg: R.message };
    });
    ok(a.pendant.appel === 'cave' && a.pendant.statut === 'a_rappeler' && !a.pendant.resto && !a.pendant.msg, 'pendant l\'appel de la Cave du Pressoir, la relance est due mais rien ne la notifie');
    ok(a.cave === 'envoyee' && a.notif === 'bureau' && a.resto && /Brasserie des Mariniers : à rappeler/.test(a.msg), `la mission 1 continue (commande de la cave envoyée) ; l'appel fini, la relance arrive : « ${a.msg} »`);
  }
  await ev(() => { CL.jeu.tel.ouvrir('accueil'); });
  await capture('resto-relance');
  {
    const c = await appeler('mariniers');
    ok(c.ecran === 'appel' && c.ligne === 'resto:mariniers' && c.statut === 'rencontre' && c.app === 'bureau', 'l\'appel de Bernard (l\'écran d\'appel) : « rappelez-moi la semaine prochaine », une nouvelle relance plus tard');
    const t = await ev(() => { const r = CL.restos.get('mariniers'); return { motif: r.motif, lendemain: Math.floor(r.tRel / 1440) > Math.floor(CL.jeu.minutes / 1440) }; });
    ok(t.motif === 'plusTard' && t.lendemain, 'la relance d\'après : le lendemain, dans la matinée');
  }
  // la pizzeria : commande signée
  await ev(() => { CL.jeu.tel.fermer(); CL.jeu.tel.notifier(null); });
  {
    const v = await visiter('bellavigna');
    ok(v.statut === 'rencontre', `Enzo, à la pizzeria : la dégustation, noté (${v.gout})`);
    const n = await relance('bellavigna');
    ok(n.st === 'a_rappeler' && n.notif === 'bureau' && n.resto, 'sa relance : « ' + n.msg + ' »');
    const c = await appeler('bellavigna');
    ok(c.statut === 'commande' && c.app === 'restoCmd' && c.numero === 'C-1197', `l'appel finit par une commande (${c.demande} cartons), préparée pendant l'appel : ${c.numero}`);
  }
  await capture('resto-commande');
  {
    const s = await ev(() => {
      const q = s => document.querySelector(s), R = CL.restos, r = R.get('bellavigna'), T = CL.jeu.tel;
      const zero = r.cartons === 0 && q('[data-a="r-signer"]').disabled && q('.consigne').textContent.includes(`a demandé ${r.demande} carton`);
      q('[data-a="r-qte:1"]').click(); q('[data-a="r-signer"]').click();
      const refus = r.statut === 'commande';
      for (let k = 1; k < r.demande; k++) q('[data-a="r-qte:1"]').click();
      q('[data-a="r-signer"]').click();
      const envoyee = r.statut === 'envoyee' && q('#app').textContent.includes('sans créer de compte');
      T.fermer(); for (let i = 0; i < 4000 && r.statut === 'envoyee'; i++) CL.step(1);
      const P = CL.jeu.pc; P.lancer('vitisoft'); P.vue = 'commandes'; P.afficher();
      const vs = q('#pc-ecran .vs').textContent; P.ouvertes = []; P.fenetre = null;
      T.ouvrir('bureau');
      return { zero, refus, envoyee, statut: r.statut, vitisoft: vs.includes('C-1197') && vs.includes('Pizzeria Bella Vigna'), note: q('#app').textContent.includes('Elle part dans Vitisoft sans ressaisie') };
    });
    ok(s.zero && s.refus, 'la quantité part de zéro (la consigne rappelle ce qu\'il a dit) ; une mauvaise quantité est refusée');
    ok(s.envoyee && s.statut === 'signee', 'envoyée pour signature (un lien personnel, sans compte), signée en ligne un moment après');
    ok(s.vitisoft && s.note, 'signée, elle est dans Vitisoft (Liste des commandes / BL) sans ressaisie ; le bureau le dit');
  }
  await capture('resto-signee');
  // le relais routier : la commande pas signée, relancée, refusée au téléphone
  await ev(() => { CL.jeu.tel.fermer(); CL.jeu.tel.notifier(null); });
  {
    const v = await visiter('croisee');
    ok(v.statut === 'rencontre', `Gégé, au Relais de la Croisée : la dégustation, noté (${v.gout})`);
    await relance('croisee');
    const c = await appeler('croisee');
    ok(c.statut === 'commande', 'il commande au téléphone (' + c.demande + ' cartons, ' + c.numero + ')');
    const s = await ev(() => {
      const q = s => document.querySelector(s), R = CL.restos, r = R.get('croisee'), T = CL.jeu.tel;
      for (let k = 0; k < r.demande; k++) q('[data-a="r-qte:1"]').click();
      q('[data-a="r-signer"]').click(); T.fermer();
      let attente = 0; for (let i = 0; i < 6000 && r.statut === 'envoyee'; i++) { CL.step(1); attente++; }
      return { statut: r.statut, attente: Math.round(attente / 60) };
    });
    ok(s.statut === 'nonSignee' && s.attente >= 45, `pas signée : restée en attente ${s.attente} s, puis « Pas signée » dans le bureau`);
    const n = await relance('croisee');
    ok(n.st === 'a_rappeler' && /n'a pas signé la commande/.test(n.msg), 'le bureau propose de le relancer : « ' + n.msg + ' »');
    const c2 = await appeler('croisee');
    ok(c2.statut === 'refusee', 'au téléphone, il refuse poliment : « Pas cette fois »');
  }
  // la sauvegarde : la page rechargée, tout est repris (même sans « Continuer »)
  const avant = await ev(() => { CL.sauver(); return CL.restos.liste.map(r => r.id + ':' + r.statut).join(','); });
  await page.reload({ waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => window.CL && !document.querySelector('#jouer').disabled, { timeout: 60000 });
  {
    const r = await ev(() => {
      CL.jouer(); CL.step(60);
      const R = CL.restos, T = CL.jeu.tel; T.ouvrir('bureau');
      const txt = document.querySelector('#app').textContent;
      return { apres: R.liste.map(r => r.id + ':' + r.statut).join(','), bureau: txt.includes('Prospects rencontrés') && txt.includes('Relais de la Croisée'), missions: T.missions().includes('3 sur 12'), mariniers: Math.round(R.get('mariniers').tRel - CL.jeu.minutes) };
    });
    ok(r.apres === avant && r.bureau && r.missions && r.mariniers > 0, `la page rechargée : les restaurateurs repris tels quels (${r.apres}), la relance de Bernard dans ${r.mariniers} min`);
  }
  // la mission 1 se joue toujours : ses rappels, une commande envoyée
  {
    const m = await ev(() => {
      const q = s => document.querySelector(s), m = CL.mission, T = CL.jeu.tel;
      T.ouvrir('bureau'); q('[data-a="rappel:treille"]').click(); for (let i = 0; i < 2000 && m.appelEnCours; i++) CL.step(1);
      for (let k = 0; k < 3; k++) q('[data-a="qte:1"]').click(); q('[data-a="signer"]').click();
      return m.client('treille').statut;
    });
    ok(m === 'envoyee', 'la mission 1 se joue toujours : La Treille appelée, sa commande envoyée');
  }
}

if (scenario === 'prospects') {
  // Les prospects cachés qui ne sont pas des restaurants (Teddy, 02/12/2026 : « rajouter des missions cachées comme ça » ;
  // restaurateurs.js, textes.js RESTAURATEURS, monde.js lieux.restaurateurs) : Ludovic au Grand Panier, Brigitte à la
  // mairie, Hervé à la tonnellerie du Coteau, Solange aux Volets Bleus. Chacun à sa place, à ses heures (outils.js :
  // ouvertLe), debout, dans aucun mur, « Présenter nos vins », le verre servi, noté dans le bureau ; une capture devant son
  // lieu. Les champs que lira la livraison (horaire, livraison, revoir.livree) chez les douze. Les arrêts (arret ; ceux du
  // château : lieux.arretsChateau) sur le réseau, à 4 à 12 m de leur place ; en van, en conduite assistée, du domaine
  // jusqu'à chacun des quatre, puis de l'un à l'autre jusqu'aux huit autres (les antennes de la place, de la mairie, du
  // Relais de la Croisée ; la route du tour, à sens unique), sans choc.
  const NOUVEAUX = ['grandpanier', 'mairie', 'tonnellerie', 'voletsbleus'];
  await ev(() => {
    window.TP = {
      arret(id) { const L = CL.jeu.lieux; return (L.restaurateurs[id] && L.restaurateurs[id].arret) || (L.arretsChateau || {})[id]; },
      // la conduite assistée vers c (comme le banc quartier : TQ.aller)
      aller(c, max = 60 * 180) {
        const J = CL.jeu, M = CL.mission, C = CL.ctrl, R = J.reseau;
        let pts = R.itineraire(CL.tr.pos, c);
        const avant = { route: Object.getOwnPropertyDescriptor(M, 'route'), cible: Object.getOwnPropertyDescriptor(M, 'cible') };
        Object.defineProperty(M, 'route', { configurable: true, get: () => pts });
        Object.defineProperty(M, 'cible', { configurable: true, get: () => c });
        let t = 0, chocs = 0, ou = '', arret = 0;
        C.id = 1; C.jx = 0; C.jy = 0;
        for (let k = 0; k < max; k++) {
          CL.step(1); t++;
          TP.calme();
          if (CL.tr.chocVu > 0.15 || CL.tr.frotte > 0.5) { chocs++; if (!ou) ou = ` (en ${CL.tr.pos.x.toFixed(1)}, ${CL.tr.pos.z.toFixed(1)})`; }
          const d = Math.hypot(CL.tr.pos.x - c.x, CL.tr.pos.z - c.z);
          if (Math.abs(CL.tr.v) < 0.2) arret++; else arret = 0;
          if (d < 7 && arret > 40) break;
          if (k % 30 === 0 && Math.hypot(CL.tr.pos.x - pts[pts.length - 1][0], CL.tr.pos.z - pts[pts.length - 1][1]) > 3 && arret > 600) pts = R.itineraire(CL.tr.pos, c);
        }
        const tombes = [...CL.mobilier.couches, ...(CL.mobilier.tombent || [])], renverses = tombes.length;
        C.id = null; CL.step(20);
        delete M.route; delete M.cible;
        if (avant.route) Object.defineProperty(M, 'route', avant.route);
        if (avant.cible) Object.defineProperty(M, 'cible', avant.cible);
        const d = Math.hypot(CL.tr.pos.x - c.x, CL.tr.pos.z - c.z);
        return { t: (t / 60).toFixed(0), chocs: chocs + ou + (renverses ? `, renversé(s) : ${tombes.map(it => `${it.genre} en ${it.x.toFixed(1)}, ${it.z.toFixed(1)}`).join(' ; ')}` : ''), d: d.toFixed(1), x: CL.tr.pos.x.toFixed(1), z: CL.tr.pos.z.toFixed(1), ok: d < 6.5 && !chocs && !renverses, sansChoc: d < 6.5 && !chocs };
      },
      // l'heure : un mardi, 15 h ; les poteaux renversés par un trajet d'avant remis (mobilier.js : remettre)
      degager() { CL.jeu.minutes = 15 * 60; for (const it of [...CL.mobilier.couches]) CL.mobilier.remettre(it); TP.calme(); },
      // (la circulation tenue à l'écart : ce banc regarde les routes et les arrêts, pas le trafic ; les voitures de la
      // départementale renvoyées au loin, le car de la ligne 12 qui approche retiré, hors de la vue, les deux voitures du
      // château mises de côté, loin, le temps des trajets : elles partagent la route du château et la file du tour avec le van)
      calme() {
        const P = CL.tr.pos;
        for (const w of CL.voitures()) if (Math.abs(w.x - P.x) < 70) w.x = w.sens > 0 ? 330 : -330;
        for (const c of CL.quartier.cars) if (c.etat !== 'absent' && Math.hypot(c.x - P.x, c.z - P.z) < 70) c.absent();
        for (const w of CL.village.voitures) if (!w.horsBanc) { w.horsBanc = w.update; w.update = () => false; w.x = w.z = 1e5; w.mesh.position.set(1e5, 0, 1e5); }
      },
    };
  });
  // les douze, leurs champs, leurs arrêts
  {
    const r = await ev(() => {
      CL.jouer(); CL.step(60); CL.jeu.minutes = 15 * 60; CL.step(5); // (le mardi 8 décembre, 15 h : ouverts, hors de leur coup de feu)
      const R = CL.restos, J = CL.jeu, res = J.reseau, log = [];
      log.push([`douze prospects (${R.liste.map(r => r.id).join(', ')}), chacun sa place`, R.liste.length === 12 && R.liste.every(r => r.L && Number.isFinite(r.L.x))]);
      const champs = R.liste.filter(r => !(typeof r.F.horaire === 'string' && Array.isArray(r.F.livraison?.arrivee) && r.F.livraison.arrivee.every(l => l.qui && l.txt) && Array.isArray(r.F.livraison?.merci) && r.F.livraison.merci.every(l => l.qui && l.txt) && typeof r.F.revoir?.livree === 'string'));
      log.push([`chez les douze : horaire, livraison (arrivée, merci), revoir.livree${champs.length ? ' ; il manque chez ' + champs.map(r => r.id).join(', ') : ''}`, !champs.length]);
      const heures = R.liste.filter(r => !(r.F.horaire in { tenancier: 1, supermarche: 1, mairie: 1, tonnellerie: 1 }));
      log.push(['les horaires : tenancier pour les huit restaurateurs, supermarche, mairie, tonnellerie, tenancier pour les quatre', !heures.length && ['supermarche', 'mairie', 'tonnellerie', 'tenancier'].join() === ['grandpanier', 'mairie', 'tonnellerie', 'voletsbleus'].map(id => R.get(id).F.horaire).join()]);
      for (const r of R.liste) {
        const a = TP.arret(r.id), q = a && res.projeter(a), d = a && Math.hypot(a.x - r.L.x, a.z - r.L.z), sur = q && Math.hypot(q.x - a.x, q.z - a.z);
        log.push([`${r.id} : l'arrêt (${a ? a.x + ', ' + a.z : 'aucun'}) sur le réseau (à ${sur?.toFixed(2)} m), à ${d?.toFixed(1)} m de sa place ; sa porte`, !!a && sur < 1 && d >= 4 && d <= 12 && !!r.L.porte && Number.isFinite(r.L.porte.x)]);
      }
      return log;
    });
    for (const [msg, c] of r) ok(c, msg);
  }
  // leurs heures (outils.js : ouvertLe, d'après leur horaire ; le calendrier, JOURS)
  {
    const { ouvertLe } = await import(join(root, 'src', 'outils.js'));
    const H = await ev(ids => Object.fromEntries(ids.map(id => [id, CL.restos.get(id).F.horaire])), NOUVEAUX);
    const o = (id, m) => ouvertLe(m, H[id]);
    const mardi = NOUVEAUX.map(id => o(id, 15 * 60)), samedi = NOUVEAUX.map(id => o(id, 4 * 1440 + 15 * 60));
    ok(mardi.every(Boolean) && samedi.join() === 'true,false,false,true' && o('grandpanier', 5 * 1440 + 10 * 60) && !o('grandpanier', 5 * 1440 + 15 * 60) && !o('mairie', 17 * 1440 + 10 * 60) && !o('mairie', 18 * 60) && o('tonnellerie', 7 * 60 + 45) && !o('mairie', 7 * 60 + 45),
      'leurs heures : le mardi à 15 h, tous ; le samedi, le supermarché et les chambres d\'hôtes, pas la mairie ni la tonnellerie ; le dimanche, le supermarché le matin seulement ; à Noël et à 18 h, la mairie fermée ; à 7 h 45, la tonnellerie ouverte, pas la mairie');
  }
  // chacun des quatre : à sa place, debout, dans aucun mur, « Présenter nos vins », le verre, noté ; une capture
  for (const id of NOUVEAUX) {
    const v = await ev(id => {
      const R = CL.restos, r = R.get(id), J = CL.jeu, L = r.L;
      J.minutes = 15 * 60; CL.step(2);
      CL.teleporter(L.x + Math.sin(L.h) * 1.9, L.z + Math.cos(L.h) * 1.9, L.h + Math.PI); CL.step(120);
      const p = r.p, place = p && Math.hypot(p.pos.x - L.x, p.pos.z - L.z);
      const t = { x: L.x, z: L.z }; CL.col.resoudre(t, 0.3);
      const mur = Math.hypot(t.x - L.x, t.z - L.z);
      const etq = [...document.querySelectorAll('.etiquette.action')].find(e => !e.hidden && e.textContent.startsWith('Présenter nos vins'));
      const avant = { cree: !!p, present: r.present && !!p && p.m.groupe.visible, place, debout: !!p && !p.assis && p.pos.y - J.joueur.pos.y < 0.5, mur, presentable: R.presentable === r, etiquette: !!etq };
      // la capture : de trois quarts, devant lui, son lieu derrière
      const dx = Math.sin(L.h), dz = Math.cos(L.h), cx = L.x + dx * 5.2 + dz * 2.2, cz = L.z + dz * 5.2 - dx * 2.2;
      CL.photo(cx, (p ? p.pos.y : 0) + 2.1, cz, L.x - dx * 1.5, (p ? p.pos.y : 0) + 1.7, L.z - dz * 1.5); CL.step(2);
      return avant;
    }, id);
    ok(v.cree && v.present && v.place < 0.3 && v.debout, `${id} : il est là, à sa place (à ${v.place?.toFixed(2)} m), debout`);
    ok(v.mur < 0.01, `${id} : dans aucun mur ni aucune boîte (repoussé de ${v.mur.toFixed(3)} m)`);
    ok(v.presentable && v.etiquette, `${id} : « Présenter nos vins », à pied, tout près`);
    await capture('prospect-' + id);
    const n = await ev(id => {
      CL.photo();
      const R = CL.restos, r = R.get(id);
      CL.agir(); for (let i = 0; i < 2400 && r.visite === 'parle'; i++) CL.step(1);
      CL.step(2); const servable = r.p.servable;
      CL.agir(); for (let i = 0; i < 3000 && r.statut === 'inconnu'; i++) CL.step(1);
      const banniere = document.querySelector('#ban-t')?.textContent || '';
      for (let i = 0; i < 600 && CL.jeu.hud.parle; i++) CL.step(1);
      CL.step(60 * 4); // (la bannière passée : la capture suivante sans elle)
      return { servable, statut: r.statut, gout: r.gout, note: r.gout ? r.F.notes[r.gout] : '', banniere };
    }, id);
    ok(n.servable && n.statut === 'rencontre' && n.banniere === 'Prospect rencontré', `${id} : il demande à goûter, on lui sert un verre ; noté dans le bureau (${n.gout} : « ${n.note} » ; la bannière : « ${n.banniere} »)`);
  }
  {
    const b = await ev(() => { const T = CL.jeu.tel; T.ouvrir('bureau'); const txt = document.querySelector('#app').textContent; T.fermer(); return ['Le Grand Panier', 'Mairie du bourg', 'Tonnellerie du Coteau', 'Les Volets Bleus'].filter(n => !txt.includes(n)); });
    ok(!b.length, `les quatre dans le bureau${b.length ? ' ; il manque ' + b.join(', ') : ''}`);
  }
  // en van, en conduite assistée, l'aller et retour : du domaine à chacun des douze, et retour au domaine (sans poteau
  // renversé, sans choc, arrêté à moins de 6,5 m de l'arrêt ; la circulation tenue à l'écart, TP.calme) ; une capture du van
  // arrêté devant chacun des quatre
  await ev(() => {
    const v = CL.vehicule('van'), p = v.p.pos;
    CL.teleporter(p.x + Math.cos(v.p.h) * 2.4, p.z - Math.sin(v.p.h) * 2.4, 0); CL.step(3); CL.agir(); CL.finirGeste(); CL.step(5);
  });
  for (const id of [...NOUVEAUX, 'mariniers', 'bellavigna', 'paulette', 'clemence', 'croisee', 'tourelles', 'chatelet', 'poivriere']) {
    const a = await ev(id => { CL.teleporter(-90, -22, 0); CL.step(10); TP.degager(); return TP.aller(TP.arret(id)); }, id);
    ok(a.ok, `en van, en conduite assistée, du domaine jusqu'à ${id} (${a.t} s ; arrêté à ${a.d} m de l'arrêt, en ${a.x}, ${a.z}) ; aucun choc (${a.chocs})`);
    if (NOUVEAUX.includes(id)) {
      await ev(id => { const L = CL.restos.get(id).L, x = CL.tr.pos.x, z = CL.tr.pos.z; CL.photo(x + (x - L.x) * 0.6 + 4, 9, z + (z - L.z) * 0.6 + 4, (x + L.x) / 2, 0.8, (z + L.z) / 2); CL.step(2); }, id);
      await capture('arret-' + id);
      await ev(() => CL.photo());
    }
    const b = await ev(() => { TP.degager(); return TP.aller({ x: -88, z: -38 }); });
    // (au retour, le demi-tour en trois temps juste après l'arrêt frôle parfois un panneau ou une balise du bord, un coup
    // sur deux ou trois selon la circulation : pilote.js, comme après La Treille dans la mission 1 ; un gag que les services
    // techniques réparent, compté mais pas un échec ; un choc, si)
    ok(b.sansChoc, `et de ${id}, retour au domaine (${b.t} s ; à ${b.d} m) ; aucun choc (${b.chocs})`);
  }
}

if (scenario === 'diversite') {
  // La diversité des adultes (perso.js : tirerApparence) : tout le monde créé (le bourg, le village du château, le quartier
  // des Varennes, les 22 de Solumatic (tous blancs, Teddy, 01/12/2026), les conducteurs, les ouvriers, les clients), puis
  // leurs traits comptés : des teints de très clair à très
  // foncé, toutes les coiffures, des femmes une fois sur deux, des aînés (voûtés, une canne), des barbes, des manteaux et
  // des doudounes, des couvre-chefs dont le foulard ; des triangles sous un plafond
  const r = await ev(() => {
    CL.jouer(); CL.step(30);
    if (!CL.village.prepare) CL.village.preparer();
    while (CL.village.file.length) CL.village.file.shift()();
    while (CL.solu.n < CL.solu.L.gens.length) CL.solu.creer();
    if (!CL.quartier.prepare) CL.quartier.preparer();
    while (CL.quartier.file.length) CL.quartier.file.shift()();
    CL.step(2);
    const ms = new Set(), tris = [];
    const voir = p => { if (p && p.m && p.m.traits && !ms.has(p.m)) { ms.add(p.m); tris.push(p.m.maillage.geometry.index.count / 3); } };
    for (const p of CL.passants()) voir(p);
    for (const g of CL.village.gens) voir(g.p);
    for (const g of CL.solu.gens) voir(g.p);
    for (const g of CL.quartier.gens) voir(g.p);
    for (const v of CL.voitures()) voir(v.conducteur);
    for (const w of [...CL.parvis.ouvriers, ...CL.tonnellerie.ouvriers, ...CL.gens3.liste, ...CL.clients.liste]) voir(w.p);
    const T = [...ms].map(m => m.traits), lum = c => { const x = parseInt(c.slice(1), 16); return (0.3 * (x >> 16) + 0.59 * ((x >> 8) & 255) + 0.11 * (x & 255)) / 255; };
    const n = f => T.filter(f).length, kinds = f => [...new Set(T.map(f).filter(Boolean))];
    // une apparence d'enfant (pour l'école) : ni barbe, ni foulard, ni canne, ni cheveux gris
    let enfantOk = true;
    const lcg = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; // (outils.js : hasard)
    for (let s = 1; s < 200; s++) { const a = CL.tirerApparence(lcg(s * 7919), { enfant: true, hiver: true, canne: true }); if (a.barbe || a.foulard || a.canne || a.voute || /#(6e6a66|9a9894|b9b6b0|dedbd4)/.test(a.cheveux)) enfantOk = false; }
    return { n: T.length, tris, teints: kinds(t => t.peau).length, fonces: n(t => lum(t.peau) < 0.42), tresFonces: n(t => lum(t.peau) < 0.3), clairs: n(t => lum(t.peau) > 0.75),
      coiffures: kinds(t => !t.foulard && t.coiffure), foulards: n(t => t.foulard), femmes: n(t => t.femme), aines: n(t => t.age === 'aine'), jeunes: n(t => t.age === 'jeune'),
      voutes: n(t => t.voute), cannes: n(t => t.canne), barbes: kinds(t => t.barbe === true ? 'courte' : t.barbe), tenues: kinds(t => t.tenue), echarpes: n(t => t.echarpe),
      chapeaux: kinds(t => t.chapeau), gris: n(t => /#(6e6a66|9a9894|b9b6b0|dedbd4)/.test(t.cheveux)), enfantOk };
  });
  const moy = r.tris.reduce((a, b) => a + b, 0) / r.tris.length, max = Math.max(...r.tris);
  console.log(`${r.n} personnes : ${r.femmes} femmes, ${r.jeunes} jeunes, ${r.aines} aînés (${r.voutes} voûtés, ${r.cannes} cannes), ${r.teints} teints (${r.clairs} clairs, ${r.fonces} foncés dont ${r.tresFonces} très foncés)`);
  console.log(`coiffures : ${r.coiffures.join(', ')} ; ${r.foulards} foulards ; barbes : ${r.barbes.join(', ')} ; tenues : ${r.tenues.join(', ')} ; ${r.echarpes} écharpes ; couvre-chefs : ${r.chapeaux.join(', ')}`);
  ok(r.n >= 83, 'tout le monde est compté (' + r.n + ' personnes)'); // (chez Solumatic, l'équipe : 22, au lieu de 34 figurants)
  ok(r.teints >= 12 && r.clairs >= 5 && r.fonces >= 10 && r.tresFonces >= 4, 'des teints du très clair au très foncé : ' + r.teints + ' teints, ' + r.clairs + ' clairs, ' + r.fonces + ' foncés, ' + r.tresFonces + ' très foncés');
  const TOUTES = ['court', 'chauve', 'chignon', 'queue', 'long', 'carre', 'afro', 'crepu', 'degrade', 'tresses', 'locks', 'boucles', 'rase'];
  ok(TOUTES.every(c => r.coiffures.includes(c)) && r.foulards >= 2, 'toutes les coiffures sont dans le monde, et des foulards (' + r.foulards + ') ; manque : ' + (TOUTES.filter(c => !r.coiffures.includes(c)).join(', ') || 'rien'));
  ok(r.femmes / r.n > 0.4 && r.femmes / r.n < 0.6, 'des femmes une fois sur deux (' + Math.round(100 * r.femmes / r.n) + ' %)');
  ok(r.aines / r.n > 0.12 && r.jeunes / r.n > 0.12 && r.voutes >= 3 && r.cannes >= 1 && r.gris >= 8, 'des jeunes et des aînés (' + r.gris + ' aux cheveux gris ou blancs, ' + r.voutes + ' voûtés, ' + r.cannes + ' avec une canne)');
  ok(['courte', 'pleine', 'bouc', 'moustache'].every(b => r.barbes.includes(b)), 'des barbes : courte, pleine, bouc, moustache');
  ok(['manteau', 'doudoune'].every(t => r.tenues.includes(t)) && r.echarpes >= 4 && r.chapeaux.length >= 4, 'décembre : manteaux, doudounes, ' + r.echarpes + ' écharpes, ' + r.chapeaux.length + ' sortes de couvre-chefs');
  ok(max <= 5000 && moy <= 4500, 'triangles par personnage : ' + Math.round(moy) + ' en moyenne, ' + max + ' au plus (plafonds 4 500 et 5 000 : les visages, les mains à doigts, 27/11/2026 ; la tête plus fine, les tabliers, les lacets, 28/11/2026)');
  ok(r.enfantOk, 'une apparence d\'enfant : ni barbe, ni foulard, ni canne, ni dos voûté, ni cheveux gris');
  // de près, quelques visages de tous les teints au soleil, et la place
  await ev(() => {
    const H = -0.55, fx = Math.sin(H), fz = Math.cos(H), px = Math.cos(H), pz = -Math.sin(H), X = -108, Z = -58;
    const lcg = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const L = [0, 3, 6, 9, 12, 14, 16].map((t, i) => CL.tirerApparence(lcg(7 + i * 7919), { teint: t, age: 'adulte', hiver: true, couvreChef: false, foulard: i === 4, femme: i === 4 || undefined }));
    L.forEach((o, i) => { const p = new CL.Pieton(CL.perso(o)); CL.scene.add(p.m.groupe); const k = (i - 3) * 0.6; p.placer(X + px * k, Z + pz * k, H); p.sync(0, 0); for (let j = 0; j < 20; j++) p.sync(1 / 60, j / 60); });
    CL.photo(X + fx * 2.6, 1.62, Z + fz * 2.6, X, 1.45, Z); CL.step(2);
  });
  await capture('visages');
  await ev(() => { CL.photo(); CL.jeu.minutes = 14 * 60; CL.teleporter(100, -36, Math.PI); CL.step(60 * 4); CL.photo(98, 2.4, -14, 94, 1.2, -30); CL.step(2); });
  await capture('place');
}

if (scenario === 'chien') {
  // le chien du domaine (Teddy, 26/11/2026) : il se balade dans la cour ; un véhicule lancé sur lui (couché, debout, assis ;
  // en tracteur, en van, mené par un geste ; en mode WTF aussi) : il se lève et part au galop, jamais dans l'emprise du
  // véhicule ; on le caresse (l'étiquette, le geste à genoux, la main sur lui ; couché, il se met sur le dos) ; la nuit il est
  // rentré, invisible ; le matin il ressort ; il ne gêne ni le tracteur (geste, chemin du hangar) ni la tournée
  const r = await ev(async () => {
    const J = CL.jeu, C = CL.chien, log = [];
    const etq = t => [...document.querySelectorAll('.etiquette.action')].some(e => !e.hidden && e.textContent.startsWith(t));
    // l'écart (m) entre le corps du chien (poitrail, milieu, arrière-train) et l'emprise du véhicule v ; négatif : dedans
    const ecart = v => {
      const h = v.p.h, c = Math.cos(h), s = Math.sin(h), fx = Math.sin(C.h), fz = Math.cos(C.h);
      let m = 1e9;
      for (const o of [0.42, 0, -0.45]) {
        const dx = C.x + fx * o - v.p.pos.x, dz = C.z + fz * o - v.p.pos.z, x = dx * c - dz * s, z = dx * s + dz * c;
        for (const [x0, x1, z0, z1] of v.m.dims.emprise) {
          const ex = Math.max(x0 - x, 0, x - x1), ez = Math.max(z0 - z, 0, z - z1);
          m = Math.min(m, ex || ez ? Math.hypot(ex, ez) : -Math.min(x - x0, x1 - x, z - z0, z1 - z));
        }
      }
      return m;
    };
    // le chien posé en (x, z), cap h, dans une posture (0 debout, 1 assis, 2 couché), tranquille
    const poser = (x, z, h, p) => {
      C.x = x; C.z = z; C.h = h; C.v = 0; C.cible = false; C.menace = false;
      if (p === 2) C.coucher({ x, z, h, p: 0 }, true); else { C.faire(p ? 'assis' : 'debout', 60); C.W.fill(0); C.W[p] = 1; C.post = p; C.file.length = 0; }
      C.duree = 60; C.replacerPieds(); CL.step(30);
    };
    // un véhicule lancé sur lui : on monte, on le pose à d m, droit sur le chien, à fond pendant n images ; rend l'écart le
    // plus petit, s'il a fui, en combien de temps il s'est levé (depuis qu'il fuit), la vitesse du véhicule au plus près
    const foncer = (genre, d, n = 300, recul = false) => {
      // (sur l'allée, du portail vers le chai : il arrive du sud, cap au nord ; en marche arrière, du nord. On monte loin du
      // chien : sinon « Caresser le chien » passe avant « Monter »)
      const v = CL.vehicule(genre), sg = recul ? -1 : 1;
      if (J.auVolant) { CL.agir(); CL.finirGeste(); }
      // (l'autre véhicule rangé à sa place : lancé avant, il a pu s'arrêter là où l'on monte, et l'on y monterait)
      { const a = CL.vehicule(genre === 'van' ? 'tracteur' : 'van'), P = J.lieux[a.genre]; a.p.placer(P.x, P.z, P.h); }
      v.p.placer(C.x, C.z + sg * (d + 6), Math.PI); CL.teleporter(C.x - 2.4, C.z + sg * (d + 6), 0); CL.step(3); CL.agir(); CL.finirGeste();
      if (!J.auVolant || J.veh !== v) throw new Error('pas monté dans ' + genre);
      CL.tr.placer(C.x, C.z + sg * d, Math.PI); CL.step(2);
      let mini = 1e9, fui = -1, leve = -1, t = 0, vp = 0;
      const couche = C.W[0] < 0.2;
      CL.ctrl.ky = recul ? 1 : -1;
      for (let i = 0; i < n; i++) {
        CL.step(1); t += 1 / 60;
        const e = ecart(v); if (e < mini) { mini = e; vp = Math.abs(v.p.v); }
        if (C.etat === 'fuit' && fui < 0) fui = t;
        if (couche && fui >= 0 && leve < 0 && C.W[0] > 0.6) leve = t - fui;
      }
      // on freine jusqu'à l'arrêt, on descend
      for (let i = 0; i < 300 && Math.abs(CL.tr.v) > 0.2; i++) { CL.ctrl.ky = CL.tr.v > 0 ? 1 : -1; CL.step(1); }
      CL.ctrl.ky = 0; CL.step(10);
      CL.agir(); CL.finirGeste(); CL.step(5);
      if (J.auVolant) throw new Error('pas descendu de ' + genre);
      return { mini, fui: fui >= 0, leve, couche, vmax: vp };
    };
    try {
      CL.jouer(); CL.step(120);
      log.push(['le chien est là, dehors, dessiné (' + C.m.nTri + ' triangles, ' + C.m.os.length + ' os)', C.dehors && C.g.visible && C.m.nTri < 9000 && !!CL.scene.getObjectByName('chien')]);
      // il se balade : trois minutes de jeu, le joueur loin (sur la route)
      CL.teleporter(-60, 10, 0); CL.step(5); CL.teleporter(-92, -36, 0); CL.step(5);
      { const etats = new Set(), postures = new Set(); let chemin = 0, x0 = C.x, z0 = C.z, dehors = 0, chai = 0;
        for (let i = 0; i < 60 * 180; i++) {
          CL.step(1);
          etats.add(C.etat); postures.add(C.dominante()); chemin += Math.hypot(C.x - x0, C.z - z0); x0 = C.x; z0 = C.z;
          if (C.x < -113.1 || C.x > -76.2 || C.z < -71.1 || C.z > -34.4) dehors++;
          if (C.x > -76.2 && C.z > -65 && C.z < -39) chai++;
        }
        log.push([`il se balade dans la cour : ${chemin.toFixed(0)} m en 3 min, ${etats.size} activités (${[...etats].join(', ')}), ${postures.size} postures`, chemin > 25 && etats.size >= 4 && postures.size >= 2]);
        log.push(['il ne sort pas de la cour, n\'entre pas dans le chai', dehors === 0 && chai === 0]); }
      // un véhicule lancé sur lui : couché, debout, assis ; en tracteur, en van ; en mode WTF aussi
      for (const [genre, p, wtf, d] of [['tracteur', 2, false, 16], ['tracteur', 0, false, 14], ['tracteur', 1, false, 12], ['van', 2, false, 22], ['van', 0, true, 18], ['tracteur', 2, true, 9], ['van', 1, true, 6]]) {
        J.wtf = wtf; poser(-90, -44, Math.PI * 0.8, p);
        const r = foncer(genre, d);
        const nom = ['debout', 'assis', 'couché'][p];
        log.push([`${genre} lancé sur lui (${nom}, à ${d} m${wtf ? ', mode WTF' : ''}, ${r.vmax.toFixed(1)} m/s au plus près) : ${r.fui ? 'il fuit' : 'il ne fuit pas'}${r.couche ? ', debout en ' + r.leve.toFixed(2) + ' s' : ''}, jamais dans l'emprise (au plus près ${r.mini.toFixed(2)} m)`, r.fui && r.mini > 0.25 && (!r.couche || (r.leve >= 0 && r.leve < 0.6))]);
      }
      J.wtf = false;
      // en marche arrière
      { poser(-90, -44, 0, 2); const r = foncer('tracteur', 5, 360, true); log.push([`tracteur en marche arrière sur lui (${r.vmax.toFixed(1)} m/s) : il fuit, au plus près ${r.mini.toFixed(2)} m`, r.fui && r.mini > 0.25]); }
      // un véhicule mené par un geste (comme l'entrée au chai) : le tracteur roule tout seul sur un chemin qui passe sur lui
      {
        const v = CL.vehicule('tracteur'); poser(-88, -40, 0, 2);
        const pts = []; for (let i = 0; i <= 60; i++) pts.push([-88 - 12 + i * 0.4, -40]);
        v.p.placer(pts[0][0], pts[0][1], Math.PI / 2);
        J.gestes.lancer([J.gestes.rouler(v, pts, 3.5)]);
        let mini = 1e9, fui = false;
        for (let i = 0; i < 300 && J.gestes.actif; i++) { CL.step(1); mini = Math.min(mini, ecart(v)); if (C.etat === 'fuit') fui = true; }
        J.gestes.g = null; J.gestes.roule = false; v.p.v = 0; CL.step(30);
        log.push([`un tracteur mené par un geste passe sur lui : il fuit, au plus près ${mini.toFixed(2)} m`, fui && mini > 0.25]);
      }
      // garde-fou : posé dans l'emprise d'un véhicule (arrêté), il en est sorti aussitôt
      { const v = CL.vehicule('van'); poser(v.p.pos.x, v.p.pos.z, 0, 0); CL.step(2); log.push([`posé sous le van, il en est sorti (écart ${ecart(v).toFixed(2)} m)`, ecart(v) > 0]); }
      // le caresser : debout ou assis, il s'assoit devant nous ; couché, il se met sur le dos
      // (couché, il se met sur le dos sept fois sur dix : son tirage au sort, imposé ici pour essayer les deux)
      for (const [p, sorte] of [[0, 0.5], [2, 0.1], [2, 0.9]]) {
        poser(-95, -40, 0, p); CL.teleporter(C.x + 0.9, C.z + 0.9, -2.4); CL.step(20);
        const propose = etq('Caresser le chien'), rnd = C.rnd;
        C.rnd = () => sorte; CL.agir(); C.rnd = rnd; CL.step(2);
        const surLeDos = C.caresse.dos;
        let genou = 0, main = 9, dos = 0, leche = 0;
        for (let i = 0; i < 600 && J.gestes.actif; i++) {
          CL.step(1);
          const k = CL.joueur.caresse; if (k) genou = Math.max(genou, k.w);
          if (k && k.w > 0.9) { const m = CL.joueur.m.os[9]; const w = m.getWorldPosition(C.teteMonde.clone()); main = Math.min(main, Math.hypot(w.x - C.teteMonde.x, w.z - C.teteMonde.z) - (C.caresse.dos ? 0.3 : 0)); }
          dos = Math.max(dos, C.W[4]); leche = Math.max(leche, C.leche);
        }
        CL.step(10);
        log.push([`le caresser (${!p ? 'debout : il s\'assoit, lèche la main' : surLeDos ? 'couché : il se met sur le dos' : 'couché : il reste couché, lèche la main'}) : « Caresser le chien », à genoux (${genou.toFixed(2)}), la main sur lui (${main.toFixed(2)} m), le geste fini`, propose && genou > 0.95 && main < 0.4 && !J.gestes.actif && !CL.joueur.caresse && (surLeDos ? dos > 0.8 : leche > 0.5) && surLeDos === (p === 2 && sorte < 0.5) && C.etat !== 'caresse']);
      }
      // la nuit : le soir, il rentre à la maison par la porte (invisible) ; le matin, il ressort
      {
        C.faire('debout', 5); J.minutes = Math.floor(J.minutes / 1440) * 1440 + 1194; CL.teleporter(-96, -52, 0); CL.step(5);
        let rentre = false; for (let i = 0; i < 60 * 90 && !rentre; i++) { CL.step(1); rentre = C.etat === 'dedans'; }
        log.push([`le soir (${J.heureTxt}), il rentre à la maison par la porte : invisible`, rentre && !C.g.visible && !C.dehors && Math.abs(C.x + 100) < 0.6]);
        J.minutes += 120; CL.step(30);
        log.push(['la nuit (' + J.heureTxt + '), il est dedans', !C.dehors && !C.g.visible && !etq('Caresser le chien')]);
        J.minutes = (Math.floor(J.minutes / 1440) + 1) * 1440 + 400; CL.step(10);
        log.push(['6 h 40 : encore dedans', !C.dehors && !C.g.visible]);
        let sorti = false; for (let i = 0; i < 60 * 100 && !sorti; i++) { CL.step(1); sorti = C.dehors && C.g.visible; }
        CL.step(60 * 4);
        log.push([`le matin (${J.heureTxt}), il ressort de la maison`, sorti && C.dehors && C.z > -59.5]);
        // on dort (le soir, lui dehors) : au réveil (7 h), il est dedans ; il sort peu après
        J.minutes = Math.floor(J.minutes / 1440) * 1440 + 1080; CL.step(10);
        CL.teleporter(-100, -56.8, Math.PI); CL.step(20); CL.agir(); CL.finirGeste(); CL.step(5);
        log.push(['rentré dormir à 18 h : au réveil (' + J.heureTxt + '), il est encore dedans', J.heureTxt === '07:00' && !C.dehors && !C.g.visible]);
      }
      // il ne gêne pas le tracteur : couché sur le chemin du hangar, le tracteur y passe (mené par un geste) sans choc
      {
        J.minutes = Math.floor(J.minutes / 1440) * 1440 + 600; CL.step(5); C.sortir(); CL.step(60 * 3);
        const v = CL.vehicule('tracteur'); poser(-80.4, -64.5, 0, 2);
        const P = [[-73.75, -84.5], [-73.75, -79.0], [-74.2, -75.6], [-77.0, -72.8], [-79.6, -68.5], [-80.4, -64.0], [-82.0, -60.0], [-86.5, -56], [-86.5, -50.6]], pts = [];
        for (let i = 1; i < P.length; i++) for (let k = 0; k < 10; k++) pts.push([P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k / 10, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k / 10]);
        pts.push(P[P.length - 1]);
        v.p.placer(-73.75, -84.5, 0);
        J.gestes.lancer([J.gestes.rouler(v, pts, 6)]);
        let mini = 1e9, chocs = 0;
        for (let i = 0; i < 500 && J.gestes.actif; i++) { CL.step(1); mini = Math.min(mini, ecart(v)); if (v.p.chocVu > 0.15) chocs++; }
        const fini = !J.gestes.actif && Math.hypot(v.p.pos.x + 86.5, v.p.pos.z + 50.6) < 0.5;
        log.push([`le tracteur passe sur le chemin du hangar où il était couché : il s'écarte (au plus près ${mini.toFixed(2)} m), le tracteur arrive sans choc`, fini && chocs === 0 && mini > 0.25]);
      }
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + e.stack, false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
}

if (scenario === 'velos') {
  // les vélos et les cyclistes (velos.js) : ils roulent sur leurs chemins ; les pieds sur les pédales ; une voiture ralentit
  // derrière un cycliste et le double de loin ; bloqué par le joueur, il freine, sonne, met pied à terre, le contourne ; un
  // véhicule lancé sur lui : il s'écarte ou saute, jamais touché (mode WTF compris) ; les vélos garés ; la conduite
  // assistée double un cycliste sans choc ; le phare la nuit
  const r = await ev(() => {
    const log = [], V = CL.velos, J = CL.jeu, C = V.cyclistes, V3 = CL.camera.position.constructor;
    CL.jouer(); CL.step(120);
    // la caméra suit un cycliste (il est créé en approchant : le vélo, puis le cycliste)
    const suivre = (c, n, dx = 2.6, dy = 1.1) => { for (let k = 0; k < n; k++) { const s = Math.sin(c.h), co = Math.cos(c.h); CL.photo(c.x + co * dx, c.y + dy, c.z - s * dx, c.x, c.y + 0.8, c.z); CL.step(1); } };
    // (les voitures au loin ; les cars de la ligne 12 aussi, partis, la ligne reprend dans deux minutes : autocar.js)
    const loinCars = () => { for (const k of CL.quartier.cars) { if (k.etat !== 'absent') { k.rotFaite = k.rot; k.absent(); } k.attente = 120; } };
    const loinVoitures = () => { for (const w of CL.voitures()) w.x = w.sens > 0 ? -330 : 330; loinCars(); };
    // 1. ils roulent, sur leurs chemins
    const p0 = C.map(c => [c.x, c.z]);
    CL.step(600);
    const actifs = C.filter(c => c.actif), avancent = actifs.filter(c => Math.hypot(c.x - p0[c.i][0], c.z - p0[c.i][1]) > 8).length;
    const surChemin = actifs.every(c => c.etat !== 'roule' || Math.abs(c.dec) <= Math.max(c.ch.G[0], c.ch.D[0]) + 1.4);
    log.push([`${actifs.length} cyclistes à 17 h 40 (sur ${C.length}), ${avancent} ont roulé plus de 8 m en 10 s, tous sur leur chemin`, actifs.length >= 9 && avancent >= actifs.length - 2 && surChemin]);
    log.push(['cinq genres de vélos (ville, course, VTT, électrique, enfant), des casques', new Set(C.map(c => c.genre)).size === 5 && C.filter(c => c.def.casque).length >= 6]);
    // 2. les pieds sur les pédales (la plante du pied sur le dessus de la pédale), qui tournent
    {
      let pire = 0, n = 0, tours = 0;
      for (const i of [0, 1, 7, 8]) {
        const c = C[i]; suivre(c, 50);
        const m0 = c.mani;
        for (let k = 0; k < 90; k++) {
          suivre(c, 1); CL.scene.updateMatrixWorld();
          if (!c.p || c.etat !== 'roule' || !c.vu) continue;
          for (const [pied, pedale, gauche] of [[12, 5, true], [15, 6, false]]) {
            if (gauche && c.pied > 0.02) continue; // (le pied gauche qui va se poser à terre, ou y est, n'est plus sur sa pédale)
            const b = c.p.m.os[pied].localToWorld(new V3(0, -0.08, 0.11)), q = c.m.os[pedale].getWorldPosition(new V3()); q.y += 0.016;
            pire = Math.max(pire, b.distanceTo(q)); n++;
          }
        }
        tours += Math.abs(c.mani - m0) > 3 ? 1 : 0;
      }
      log.push([`les pieds sur les pédales : ${n} mesures, au pire à ${(pire * 100).toFixed(1)} cm ; le pédalier tourne (${tours} sur 4)`, n > 300 && pire < 0.05 && tours >= 3]);
    }
    // 3. une voiture de la départementale derrière un cycliste : elle ralentit, le suit, puis le double à cheval sur la ligne
    {
      const c = C[0], v = CL.voitures().find(w => w.sens > 0);
      // (rien en face pendant l'essai : celles qui vont vers l'ouest partent de derrière lui)
      suivre(c, 10); for (const w of CL.voitures()) w.x = w.sens > 0 ? -330 : c.x - 60; loinCars();
      v.x = c.x - 40; v.z = v.zVoie; v.v = v.vmax; v.dep = 0; v.passe = null; v.suivi = 0;
      let gapMin = 1e9, ralenti = false, double = false, latMin = 1e9;
      for (let k = 0; k < 60 * 25 && !double; k++) {
        suivre(c, 1, -4, 3);
        const dx = c.x - v.x;
        if (Math.abs(v.z - c.z) < 1.6 && dx > 0) gapMin = Math.min(gapMin, dx - 2.1 - 0.95);
        if (dx > 0 && dx < 25 && v.v < v.vmax - 1.5) ralenti = true;
        if (Math.abs(dx) < 3) latMin = Math.min(latMin, Math.abs(v.z - c.z));
        if (v.x > c.x + 6) double = true;
      }
      log.push([`une voiture ralentit derrière le cycliste (au plus près ${gapMin.toFixed(1)} m), puis le double à ${latMin.toFixed(1)} m de côté`, ralenti && double && gapMin > 0.8 && latMin > 2.4]);
    }
    // 4. bloqué par le joueur à pied : il freine, sonne, s'arrête pied à terre, puis le contourne
    {
      const c = C[1]; loinVoitures(); suivre(c, 10);
      const so = V.sonnettes, j = J.joueur;
      j.placer(c.x + Math.sin(c.h) * 16, c.z + Math.cos(c.h) * 16, c.h + Math.PI);
      let dmin = 1e9, arret = false, pied = false, passe = false;
      for (let k = 0; k < 60 * 20 && !passe; k++) {
        suivre(c, 1, -3, 2.5);
        dmin = Math.min(dmin, Math.hypot(c.x - j.pos.x, c.z - j.pos.z));
        if (c.v < 0.05) arret = true;
        if (c.pied > 0.9) pied = true;
        if ((c.x - j.pos.x) * Math.sin(c.h) + (c.z - j.pos.z) * Math.cos(c.h) > 2.5) passe = true;
      }
      log.push([`bloqué par le joueur : il sonne (${V.sonnettes - so} fois), s'arrête pied à terre, puis le contourne sans le toucher (au plus près ${dmin.toFixed(2)} m)`, V.sonnettes > so && arret && pied && passe && dmin > 0.9]);
      j.placer(J.lieux.depart.x, J.lieux.depart.z, 0);
    }
    // 5. un véhicule lancé sur un cycliste : il s'écarte, ou saute (le vélo couché), jamais touché ; il remonte et repart.
    // En mode WTF aussi (personne n'est aplati).
    const monter = () => { const p = CL.vehicule('van').p.pos; CL.teleporter(p.x + 2.4, p.z, 0); CL.step(3); CL.agir(); CL.finirGeste(); };
    monter();
    for (const [i, wtf] of [[1, false], [0, true]]) {
      J.wtf = wtf; loinVoitures();
      const c = C[i];
      suivre(c, 20);
      // (lancé à 14 m/s, 35 m derrière lui, droit sur lui ; on garde l'accélérateur jusqu'à l'avoir dépassé)
      CL.teleporter(c.x - Math.sin(c.h) * 35, c.z - Math.cos(c.h) * 35, c.h); CL.step(1);
      const tr = CL.tr, ct = CL.ctrl; tr.v = 14; ct.ky = -1; ct.kx = 0;
      let dmin = 1e9, saute = false, ecarte = false;
      const t0 = c.touches || 0, x0 = c.x, z0 = c.z;
      for (let k = 0; k < 60 * 6; k++) {
        CL.step(1);
        const ax = Math.sin(tr.h), az = Math.cos(tr.h);
        const px = c.etat === 'roule' ? c.x : c.p.pos.x, pz = c.etat === 'roule' ? c.z : c.p.pos.z;
        for (const o of tr.d.off) dmin = Math.min(dmin, Math.hypot(px - tr.pos.x - ax * o, pz - tr.pos.z - az * o) - tr.d.r - 0.34);
        if (c.etat !== 'roule') saute = true;
        if (Math.abs(c.dec) > 1) ecarte = true;
        if ((tr.pos.x - x0) * ax + (tr.pos.z - z0) * az > 25) ct.ky = 1; // (passé : on freine)
        if (ct.ky > 0 && Math.abs(tr.v) < 0.3) ct.ky = 0;
      }
      ct.ky = 0;
      for (let k = 0; k < 60 * 14 && c.etat !== 'roule'; k++) CL.step(1);
      log.push([`${wtf ? 'mode WTF : ' : ''}un véhicule lancé sur un cycliste : il ${saute ? 'saute de côté' : 'se range'}, jamais touché (au plus près ${dmin.toFixed(2)} m), il repart (${c.etat})`, (saute || ecarte) && dmin > 0 && (c.touches || 0) === t0 && c.etat === 'roule']);
    }
    J.wtf = false;
    // 6. la conduite assistée : derrière un cycliste, elle le suit puis le double (rien n'arrive en face), sans choc
    {
      CL.tr.v = 0; CL.step(2); CL.agir(); CL.finirGeste(); // (on descend du van)
      const p = CL.vehicule('tracteur').p.pos; CL.teleporter(p.x + 2.4, p.z, 0); CL.step(3); CL.agir(); CL.finirGeste();
      CL.mission.etape = 'retour'; CL.mission.itin = null;
      const c = C[2]; loinVoitures();
      c.s = 335 - 60; V.placer(c); // (le cycliste vers l'ouest, en x = 60 ; le tracteur 30 m derrière lui, vers le domaine)
      CL.teleporter(c.x - Math.sin(c.h) * 30, 8.4, c.h); CL.step(2);
      const tr = CL.tr, ct = CL.ctrl; ct.id = 1; ct.jx = 0; ct.jy = 0;
      let chocs = 0, double = false, latMin = 1e9;
      for (let k = 0; k < 60 * 30 && !double; k++) {
        CL.step(1);
        if (tr.chocVu > 0.15) chocs++;
        const lo = (tr.pos.x - c.x) * Math.sin(c.h) + (tr.pos.z - c.z) * Math.cos(c.h);
        if (Math.abs(lo) < 2.5) latMin = Math.min(latMin, Math.abs((tr.pos.x - c.x) * Math.cos(c.h) - (tr.pos.z - c.z) * Math.sin(c.h)));
        if (lo > 6) double = true;
      }
      ct.id = null;
      log.push([`la conduite assistée double un cycliste (à ${latMin.toFixed(2)} m de côté), sans choc (${chocs})`, double && chocs === 0 && latMin > 2.0]);
      CL.agir(); CL.finirGeste();
    }
    // 7. les vélos garés : au bourg (place, épicerie, bar, murs), au château, chez Solumatic, à la tonnellerie ; ils arrêtent
    {
      const G = J.lieux.velos, n = G.reduce((a, g) => a + g.n, 0), q = { x: G[0].x, z: G[0].z };
      log.push([`${n} vélos garés en ${G.length} endroits, un range-vélos arrête qui passe`, G.length >= 8 && n >= 18 && CL.col.resoudre(q, 0.3)]);
    }
    // 8. la nuit, ceux qui roulent encore ont leur phare allumé
    {
      J.minutes = Math.floor(J.minutes / 1440) * 1440 + 1200; CL.step(2);
      const c = C[2]; suivre(c, 30);
      log.push(['la nuit, le phare et le feu arrière allumés', c.actif && !!c.lampe && c.lampe.av.visible && c.lampe.ar.visible]);
    }
    return log;
  }).catch(e => [['scénario interrompu : ' + e.message, false]]);
  for (const [msg, c] of r) ok(c, msg);
  await capture('velos');
}

// La veille des portes ouvertes (mission 4 ; fete.js), de bout en bout, pour les scénarios portes et lendemain (T4 : les
// aides du scénario portes, PRE4). Au réveil, la cour à ranger : Marc rentre ses caisses, le joueur roule le nettoyeur, la
// pompe à vin et la brouette jusqu'au chai (les étiquettes), le reste part quand on ne le regarde plus, Marc va à la
// remorque ; le van refusé, le tracteur, Marc attelle ; à la mairie, l'agent municipal rabat la ridelle et pose la palette
// du matériel sur la remorque au chariot élévateur, d'un seul voyage, on reste au volant (Teddy, 29/11/2026) ; le retour
// (la route dégagée : c'est la mission qu'on vérifie, pas la circulation), l'installation meuble par meuble, avec Marc ; la
// banderole ; le tracteur rangé une fois qu'on ne le regarde plus. Captures : la cour à ranger, le coin rangé du chai, la
// cour rangée, la palette et le chariot devant la mairie, le chariot qui la pose (vu du jeu, de près), la remorque
// chargée, l'installation en cours, la cour installée, la banderole.
const PRE4 = () => {
  window.T4 = {
    obj: () => document.querySelector('#objectif')?.textContent || '',
    dit: () => document.querySelector('#sous-titre').textContent,
    // conduite assistée au doigt jusqu'à ce que but() soit vrai : durée, chocs, butées de la remorque
    rouler(but, max = 60 * 160) {
      const C = CL.ctrl, J = CL.jeu; let t = 0, chocs = 0, butees = 0, arret = 0, ou = '';
      C.id = 1; C.jx = 0; C.jy = 0;
      for (let k = 0; k < max && !but(); k++) {
        CL.step(1); t += 1 / 60;
        // (la route gardée dégagée : une voiture de la départementale qui revient du bout du monde vers le bourg et le
        // domaine y est renvoyée ; sinon, selon le moment, elle croisait le tracteur au carrefour de la rue de la place et
        // chacun attendait l'autre)
        if (this.libre) for (const w of CL.voitures()) if (w.x > -125 && w.x < 235) w.x = w.sens > 0 ? 330 : -330;
        if (CL.tr.chocVu > 0.15) { chocs++; if (!ou) ou = ` (choc en ${CL.tr.pos.x.toFixed(1)}, ${CL.tr.pos.z.toFixed(1)})`; }
        if (CL.attelage.bute) butees++;
        if (Math.abs(CL.tr.v) < 0.25 && !J.gestes.actif) arret += 1 / 60; else arret = 0;
        if (arret > 25) break; // (une voiture qui arrive doucement sur la départementale : on lui cède le passage)
      }
      C.id = null;
      return { t: Math.round(t), chocs: chocs + ou, butees, ok: but() && !chocs, x: CL.tr.pos.x.toFixed(1), z: CL.tr.pos.z.toFixed(1) };
    },
    monterDans(genre) { const v = CL.vehicule(genre), p = v.p.pos; CL.teleporter(p.x + Math.cos(v.p.h) * 2.4, p.z - Math.sin(v.p.h) * 2.4, 0); CL.step(3); CL.agir(); CL.finirGeste(); CL.step(3); return CL.jeu.auVolant && CL.jeu.veh.genre === genre; },
    descendre() { if (CL.jeu.auVolant) { CL.agir(); CL.finirGeste(); CL.step(3); } },
    entrerBureau() { const B = CL.jeu.lieux.bureau; CL.teleporter(B.dehors.x - 0.6, B.dehors.z, Math.PI / 2); CL.step(3); CL.agir(); CL.finirGeste(); CL.step(3); return CL.jeu.dedans === 'bureau'; },
    sortirBureau() { const B = CL.jeu.lieux.bureau; CL.teleporter(B.dedans.x + 0.3, B.dedans.z, -Math.PI / 2); CL.step(3); CL.agir(); CL.finirGeste(); CL.step(3); return !CL.jeu.dedans; },
    vu: e => [...document.querySelectorAll('#etiquettes .etiquette')].some(x => !x.hidden && x.textContent.includes(e)),
    // la route dégagée (la circulation n'est pas ce qu'on vérifie ici) : les voitures de la départementale au loin, les
    // cyclistes ailleurs
    degager() {
      this.libre = true;
      for (const w of CL.voitures()) w.x = w.sens > 0 ? 330 : -330;
      for (const c of CL.velos.cyclistes) { c.actif = c.present = false; c.x = c.z = 1e5; if (c.m) c.m.groupe.visible = false; }
    },
    // où se tenir pour ranger un objet (du côté de sa poignée), et où le poser au chai
    // devant la mairie (fete.js : mairie) : 'veille', la palette au sol, le chariot garé derrière ; 'lendemain', le chariot
    // seul ; 'rien' : ni l'un ni l'autre (et plus de boîte). (Dessinés seulement de près : on lit leurs boîtes.)
    mairie(e) {
      const F = CL.fete, cm = F.cm, S = CL.jeu.lieux.portesOuvertes.materiel;
      if (e === 'rien') return !cm || (!cm.sorti && !cm.ch.groupe.visible && !cm.auSol.visible && !cm.ch.boite && !cm.auSol.userData.boite);
      const g = cm && cm.ch.groupe.position, P = { x: S.x - Math.sin(S.h) * 3.045, z: S.z - Math.cos(S.h) * 3.045 };
      return !!cm && cm.sorti && !!cm.ch.boite && Math.hypot(g.x - P.x, g.z - P.z) < 0.05 && (e === 'veille' ? !!cm.auSol.userData.boite && Math.hypot(cm.auSol.position.x - S.x, cm.auSol.position.z - S.z) < 0.05 : !cm.auSol.userData.boite);
    },
    // le voyage du chariot de la mairie (on vient de s'arrêter, l'agent municipal a commencé), joué jusqu'à arret(L) (L : le
    // voyage en cours, fete.js : lev) ou jusqu'au bout ; ce qu'on y relève (window.LV, depuis levageDebut) : le joueur
    // reste au volant ; une seule prise de la palette ; la ridelle rabattue pendant le voyage, relevée à la fin ; le chariot
    // jamais dans la remorque ni contre le tracteur (le devant de son mât et ses roues avant, hors du plateau)
    levageDebut() { window.LV = { t: 0, descendu: false, prises: 0, avant: false, ridelle: 0, dedans: 0, pres: 9, fin: 0, agent: '' }; },
    levage(arret) {
      const J = CL.jeu, Q = CL.portes, F = CL.fete, att = CL.attelage, ag = CL.gens4.liste[0], W = window.LV;
      for (let n = 0; n < 60 * 90 && Q.occupe; n++) {
        if (arret && arret(F.lev)) break;
        CL.step(1); W.t += 1 / 60;
        if (!J.auVolant) W.descendu = true;
        const L = F.lev, p = !!L && L.porte.visible;
        if (p && !W.avant) W.prises++;
        W.avant = p;
        W.ridelle = Math.max(W.ridelle, ...att.ridelleK);
        if (L) {
          const h = L.h, c = Math.cos(att.h), s = Math.sin(att.h);
          for (const [lx, lz] of [[0.3, 1.05], [-0.3, 1.05], [0.56, 0.92], [-0.56, 0.92]]) {
            const wx = L.x + lx * Math.cos(h) + lz * Math.sin(h), wz = L.z - lx * Math.sin(h) + lz * Math.cos(h), dx = wx - att.pos.x, dz = wz - att.pos.z;
            const rx = dx * c - dz * s, rz = dx * s + dz * c;
            if (Math.abs(rx) < 1.2 && rz > -3.3 && rz < 3.0) W.dedans++;
          }
          const tr = att.tr; if (tr) W.pres = Math.min(W.pres, Math.hypot(L.x - tr.pos.x, L.z - tr.pos.z));
        }
      }
      W.fin = Math.max(...att.ridelleK); W.agent = ag.etat;
      return W;
    },
    // la palette au-dessus du plateau, dans les bras du chariot
    auDessus: L => !!L && L.porte.visible && L.y > 1.2 && L.etapes[L.i] && L.etapes[L.i].t === 'route',
    PRISE: { nettoyeur: [-82.5, -47.6], pompe: [-77.05, -48.35], brouette: [-81.35, -41.9] },
    COIN: { nettoyeur: [-75.1, -50.3], pompe: [-73.9, -50.4], brouette: [-73.3, -48.6] },
  };
};
async function veille4(ev, capture, ok) {
  await ev(PRE4);
  let r = await ev(() => {
    const J = CL.jeu, Q = CL.portes, L = J.lieux, log = [], T = T4, R = J.remorque, F = CL.fete, marc = CL.gens3.liste[2], ag = CL.gens4.liste[0];
    try {
      const vus = Object.values(F.objVu).every(Boolean);
      log.push([`une semaine plus tard, le vendredi 18 décembre, 7 h : la veille ; personne ne travaille sur le parvis, tout y est encore ; Marc rentre les caisses au chai ; la remorque vide au bord de l'allée ; devant la mairie, la palette du matériel et le chariot élévateur garé derrière, l'agent municipal à côté (objectif : ${T.obj()})`,
        Q.etape === 'materiel' && !Q.rangee && Math.floor(J.minutes / 1440) === 10 && J.minutes % 1440 < 7 * 60 + 10 && Math.hypot(R.ici.x - L.remorque.x, R.ici.z - L.remorque.z) < 0.5 && !CL.mRem.materiel.visible
        && F.etat === 'absents' && vus && CL.parvis.ouvriers.every(o => !o.present && !o.p.m.groupe.visible) && marc.etat === 'range' && marc.p.m.groupe.visible && ag.etat === 'dehors' && ag.p.m.groupe.visible && T.mairie('veille')
        && T.obj().includes('Rangez la cour') && !J.guide]);
      // (la veille, de jour, la cour pas prête : pas de lit ; une phrase dit pourquoi)
      const Hd = J.hud, d0 = Hd.dire, dits = []; Hd.dire = function (l, f) { for (const x of l) dits.push(x.txt); return d0.call(this, l, f); };
      const m0 = J.minutes, ancre = J.joueur.pos.clone(), h0 = J.joueur.h; CL.teleporter(L.maison.x, L.maison.z + 1, Math.PI); CL.step(10);
      const etq = T.vu('Rentrer dormir'); CL.agir(); CL.step(30);
      Hd.dire = d0;
      log.push([`la veille, de jour, la cour pas prête : pas de « Rentrer dormir » à la porte de la maison (« ${dits.find(x => x.startsWith('Pas encore')) || dits.join(' / ')} »)`, !etq && !J.gestes.actif && J.minutes - m0 < 10 && Q.etape === 'materiel' && dits.some(x => x.startsWith('Pas encore : demain, ce sont les portes ouvertes'))]);
      CL.teleporter(ancre.x, ancre.z, h0); CL.step(5);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await ev(() => { CL.photo(-87, 6.5, -37, -79, 0, -46); CL.step(2); });
  await capture('veille-cour-a-ranger');
  await ev(() => CL.photo());
  // ranger la cour
  r = await ev(() => {
    const J = CL.jeu, Q = CL.portes, L = J.lieux, log = [], T = T4, R = J.remorque, F = CL.fete, col = CL.col, m0 = J.minutes;
    try {
      // en tracteur devant la remorque avant d'avoir rangé : Marc le rappelle
      T.monterDans('tracteur'); CL.teleporter(-90, -9, 0); CL.step(60 * 3);
      log.push(['en tracteur devant la remorque, la cour pas rangée : Marc demande de ranger d\'abord, pas d\'attelage', J.auVolant && !J.gestes.actif && !R.attelee && Q.aideCle === 'ranger']);
      T.descendre(); CL.vehicule('tracteur').p.placer(L.tracteur.x, L.tracteur.z, L.tracteur.h); CL.step(3);
      const coinI = k => ['nettoyeur', 'pompe', 'brouette'].indexOf(k);
      for (const k of ['nettoyeur', 'pompe', 'brouette']) {
        const O = CL.monde.parvis4.objets[k], [px, pz] = T.PRISE[k];
        // (d'abord bien sorti du chai, où l'on vient de poser l'objet d'avant : sinon la caméra reste dans la halle, chai.js,
        // et sur un téléphone tenu droit l'étiquette du dehors n'est pas dans l'image ; puis tourné vers l'objet)
        CL.teleporter(-85, -45, 0); CL.step(10);
        CL.teleporter(px, pz, Math.atan2(O.x - px, O.z - pz)); CL.step(5);
        const lab = { nettoyeur: 'Ranger le nettoyeur', pompe: 'Ranger la pompe à vin', brouette: 'Ranger la brouette' }[k];
        const vuLab = T.vu(lab);
        CL.agir(); CL.finirGeste(); CL.step(3);
        const pris = F.roule && F.roule.k === k && !F.objVu[k] && O.boites.every(b => !col.boites.includes(b)) && !!J.joueur.porte;
        // on le roule jusqu'au chai : il nous suit, posé au sol, devant nous
        CL.teleporter(-79.5, -51.8, Math.PI / 2); CL.step(20);
        const m = F.roule && F.roule.m, devant = m && Math.hypot(m.position.x - J.joueur.pos.x, m.position.z - J.joueur.pos.z) < 1.4 && m.visible;
        const [cx, cz] = T.COIN[k];
        CL.teleporter(cx, cz, 0.6); CL.step(10);
        const vuPoser = T.vu(lab.replace('Ranger', 'Poser'));
        CL.agir(); CL.finirGeste(); CL.step(3);
        const pose = !F.roule && !J.joueur.porte && F.coinP.vu[coinI(k)] && F.rangement.j.has(k);
        log.push([`${lab} : l'étiquette à côté (${vuLab}), il disparaît du parvis avec sa boîte, on le roule devant soi (${devant}) jusqu'au chai, « ${lab.replace('Ranger', 'Poser')} » (${vuPoser}) : posé dans le coin rangé (objectif : ${T.obj()})`, vuLab && pris && devant && vuPoser && pose]);
      }
      CL.teleporter(-73.6, -52.2, Math.PI / 2); CL.step(20);
      log.push(['au chai, le coin rangé se voit (dessiné avec la halle)', CL.monde.halleChai.visible && F.coin.visible]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  r = await ev(() => {
    const J = CL.jeu, Q = CL.portes, L = J.lieux, log = [], T = T4, R = J.remorque, F = CL.fete, marc = CL.gens3.liste[2];
    try {
      let n = 0; for (; n < 60 * 90 && !Q.rangee; n++) CL.step(1);
      const m = F.coinP.vu.filter(Boolean).length;
      log.push([`la cour rangée : Marc a rentré ses deux piles de caisses (${m} objets au coin rangé du chai, ${CL.parvis.k} caisses encore sur les palettes), attendu ${(n / 60).toFixed(0)} s de plus ; Marc dit le reste (objectif : ${T.obj()})`, Q.rangee && m === 5 && T.obj().includes('tracteur') && J.guide && J.guide.v.genre === 'tracteur']);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await capture('veille-coin-chai');
  r = await ev(() => {
    const J = CL.jeu, Q = CL.portes, L = J.lieux, log = [], T = T4, R = J.remorque, F = CL.fete, marc = CL.gens3.liste[2];
    try {
      CL.teleporter(-86.5, -50.5, Math.PI); CL.step(60 * 18);
      log.push([`Marc va à la remorque, par le portail (à ${Math.hypot(marc.p.pos.x - R.ici.x, marc.p.pos.z - R.ici.z).toFixed(1)} m d'elle) ; le reste du parvis (le chantier, la remorque plateau, les palox...) attend qu'on ne le regarde plus`, marc.etat === 'dehors' && Math.hypot(marc.p.pos.x - R.ici.x, marc.p.pos.z - R.ici.z) < 4 && F.reste]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  // le van refusé, le tracteur, Marc attelle, la mairie
  r = await ev(() => {
    const J = CL.jeu, Q = CL.portes, L = J.lieux, P4 = L.portesOuvertes, log = [], T = T4, R = J.remorque, F = CL.fete, ag = CL.gens4.liste[0];
    try {
      T.monterDans('van'); CL.teleporter(-90, -9, 0); CL.step(60 * 9);
      log.push(['en van devant le timon : pas d\'attelage, il faut le tracteur', J.auVolant && !J.gestes.actif && !R.attelee && Q.aideCle === 'remorque']);
      T.descendre(); CL.vehicule('van').p.placer(L.van.x, L.van.z, L.van.h); CL.step(3);
      T.monterDans('tracteur'); CL.teleporter(-90, -9, 0); CL.step(30);
      log.push(['en tracteur devant le timon : Marc attelle', J.gestes.actif && Q.occupe]);
      let descendu = false;
      for (let n = 0; n < 4000 && J.gestes.actif; n++) { CL.step(1); if (!J.auVolant) descendu = true; }
      CL.step(10);
      log.push([`attelée par Marc, on est resté au volant ; la balise : la mairie (objectif : ${T.obj()})`, R.attelee && Q.attelee && !descendu && Q.cible === P4.mairie && T.obj().includes('mairie')]);
      T.degager();
      const a = T.rouler(() => J.gestes.actif && Q.occupe);
      log.push([`en conduite assistée jusqu'à la place du bourg (${a.t} s, arrêté en ${a.x}, ${a.z}) : aucun choc, la remorque ne bute pas (${a.chocs}, ${a.butees}) ; l'agent municipal charge`, a.ok && a.butees === 0 && ag.etat === 'range']);
      const reste = Object.entries(F.objVu).filter(([k, v]) => v).map(([k]) => k);
      log.push([`pendant ce temps, le reste du parvis est rangé (Marc l'a rentré, on ne le voyait plus : ${reste.length ? reste.join(', ') : 'plus rien'}) ; plus de caisses ; plus personne n'y travaille`, !reste.length && !F.reste && F.etat === 'range' && CL.parvis.cache]);
      CL.step(10);
      log.push([`devant la mairie : la palette au sol, le chariot garé derrière elle ; l'agent municipal y va (objectif : ${T.obj()})`, T.mairie('veille') && T.obj().includes('chariot') && T.obj().includes('volant')]);
      // le voyage du chariot, jusqu'à ce que la palette passe au-dessus du plateau
      T.levageDebut(); T.levage(T.auDessus);
      log.push([`la palette dans les fourches, au-dessus du plateau (${CL.fete.lev ? 'étape ' + CL.fete.lev.i : 'pas de voyage : ' + CL.fete.possible(1).raison})`, T.auDessus(CL.fete.lev)]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await capture('veille-chariot');
  await ev(() => { const L = CL.fete.lev; if (L) { CL.photo(L.x - 4.6, 2.5, L.z - 2.4, L.x, 1.0, L.z + 1.8); CL.step(1); } });
  await capture('veille-chariot-pres');
  await ev(() => CL.photo());
  r = await ev(() => {
    const J = CL.jeu, Q = CL.portes, L = J.lieux, log = [], T = T4, F = CL.fete, cm = F.cm;
    try {
      const W = T.levage();
      CL.step(10);
      const P = CL.mRem.materiel.userData.plages;
      log.push([`la palette posée sur la remorque au chariot élévateur, d'un seul voyage (${W.prises} prise) en ${W.t.toFixed(0)} s, sans descendre du tracteur (${!W.descendu}) ; la ridelle rabattue pendant le voyage (${W.ridelle.toFixed(2)}), relevée ensuite (${W.fin.toFixed(2)}) ; le chariot ni dans la remorque (${W.dedans}) ni contre le tracteur (${W.pres.toFixed(1)} m) ; l'agent municipal à sa place (${W.agent})`,
        Q.materiel === 'charge' && W.prises === 1 && !W.descendu && J.auVolant && W.t < 40 && W.ridelle > 0.99 && W.fin < 0.01 && W.dedans === 0 && W.pres > 3 && W.agent === 'dehors']);
      log.push([`sur la remorque : les seize pièces, les sangles et la palette (${P.nVu}) ; plus rien devant la mairie, le chariot rangé à sa place (balise : la cour ; objectif : ${T.obj()})`,
        P.nVu === 18 && CL.mRem.materiel.visible && !cm.auSol.visible && !cm.auSol.userData.boite && !F.lev && !!cm.ch.boite && Q.cible && Q.cible.x < -85 && Q.cible.z < -45]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await ev(() => { const S = CL.jeu.lieux.portesOuvertes.materiel; CL.photo(S.x - 5.5, 3.2, S.z - 4.5, S.x + 0.5, 0.9, S.z + 2.4); CL.step(2); });
  await capture('veille-mairie-apres');
  await ev(() => CL.photo());
  await ev(() => { const p = CL.attelage.pos; CL.photo(p.x - 2, 5.5, p.z - 9, p.x + 1, 1.2, p.z); CL.step(2); });
  await capture('remorque-chargee');
  await ev(() => CL.photo());
  // le retour, l'installation
  r = await ev(() => {
    const J = CL.jeu, Q = CL.portes, L = J.lieux, log = [], T = T4, F = CL.fete, marc = CL.gens3.liste[2];
    try {
      CL.step(60 * 4);
      T.degager();
      const b = T.rouler(() => J.gestes.actif && Q.occupe);
      log.push([`retour dans la cour (${b.t} s, arrêté en ${b.x}, ${b.z}) : aucun choc, la remorque ne bute pas (${b.chocs}, ${b.butees}) ; on descend du tracteur`, b.ok && b.butees === 0]);
      CL.finirGeste(); CL.step(10);
      window.M4 = J.minutes;
      log.push([`l'installation : à pied, Marc sorti du chai (${marc.etat}), la remorque dans la cour (${CL.attelage.pos.z.toFixed(1)}) (objectif : ${T.obj()})`, Q.materiel === 'installation' && !J.auVolant && marc.etat === 'range' && marc.p.m.groupe.visible && F.installation && F.nMeubles === 0 && T.obj().includes('Installez') && CL.attelage.pos.z < -37]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  r = await ev(() => {
    const J = CL.jeu, Q = CL.portes, L = J.lieux, log = [], T = T4, F = CL.fete, att = CL.attelage;
    try {
      for (let i = 0; i < 3; i++) {
        // à côté de la remorque : « Prendre une table »
        const c = att.versMonde(0, 0, -1.7, { x: 0, y: 0, z: 0 }), s = Math.cos(att.h), z = -Math.sin(att.h);
        CL.teleporter(c.x + s * 2.2, c.z + z * 2.2, 0); CL.step(5);
        if (!T.vu('Prendre une table')) { CL.teleporter(c.x - s * 2.2, c.z - z * 2.2, 0); CL.step(5); }
        const vu = T.vu('Prendre une table'), n0 = CL.mRem.materiel.userData.plages.nVu;
        CL.agir(); CL.finirGeste(); CL.step(5);
        const k = F.tient && F.tient.k, n1 = CL.mRem.materiel.userData.plages.nVu, P = F.place(k), cible = Q.cible;
        CL.teleporter(P.x + 1.9, P.z + 0.6, -1.9); CL.step(5);
        const lab = k === 'caisse' ? 'Poser la table de la caisse' : 'Poser la table', vuP = T.vu(lab), m0 = F.nMeubles;
        CL.agir(); CL.finirGeste(); CL.step(5);
        const ix = F.meubles.ordre.indexOf(k);
        log.push([`« Prendre une table » (${vu}) : sa pièce quitte la remorque (${n0} puis ${n1} : Marc en prend aussi) ; la balise sur sa place ; « ${lab} » (${vuP}) : le meuble apparaît (${k}), avec sa boîte`, vu && n1 < n0 && cible && Math.hypot(cible.x - P.x, cible.z - P.z) < 0.1 && vuP && F.meubles.plages.vu[ix] && !!F.boitesMeubles[ix] && !F.tient]);
      }
      CL.teleporter(-88.6, -45.5, -0.9); CL.step(60 * 4);
      window.N4 = F.nMeubles;
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await ev(() => { CL.photo(-80, 8, -36, -92, 0, -46); CL.step(2); });
  await capture('veille-installation');
  await ev(() => CL.photo());
  r = await ev(() => {
    const J = CL.jeu, Q = CL.portes, L = J.lieux, log = [], T = T4, F = CL.fete;
    try {
      const n4 = window.N4;
      for (let n = 0; n < 60 * 120 && Q.materiel !== 'installe'; n++) CL.step(1);
      CL.step(10);
      const ban = CL.monde.parvis4.banderole.morceaux[0], pa = ban.m.geometry.attributes.position.array, i0 = ban.i0 * 3;
      const banVue = Math.abs(pa[i0] - pa[i0 + 3]) + Math.abs(pa[i0 + 1] - pa[i0 + 7]) > 0.3;
      const Pv = CL.mRem.materiel.userData.plages.vu;
      log.push([`installé avec Marc en ${(J.minutes - window.M4).toFixed(0)} minutes de jeu (${n4} meubles posés pendant nos voyages) : ${L.portesOuvertes.meubles.ordre.length} meubles (${F.nMeubles}), la banderole au portail, sur la remorque la palette vide (sans ses sangles) ; rentrer dormir (objectif : ${T.obj()})`,
        Q.materiel === 'installe' && F.nMeubles === L.portesOuvertes.meubles.ordre.length && banVue && Pv.slice(0, 17).every(v => !v) && Pv[17] && J.minutes - window.M4 < 70 && n4 >= 4 && n4 < L.portesOuvertes.meubles.ordre.length && T.obj().includes('dormir') && Q.cible === L.maison]);
      log.push(['les tables arrêtent : une boîte de collision par meuble', (() => { const t = L.portesOuvertes.tables[1]; CL.teleporter(t[0], t[1], 0); CL.step(5); return Math.hypot(J.joueur.pos.x - t[0], J.joueur.pos.z - t[1]) > 0.5; })()]);
      // le tracteur et la remorque rangés une fois qu'on ne les regarde plus
      CL.teleporter(-99, -57, Math.PI); CL.step(30);
      const tr = CL.vehicule('tracteur').p.pos, R = J.remorque;
      log.push(['on se tourne vers la maison : Marc a rangé le tracteur et la remorque, vide, sous le hangar', Math.hypot(tr.x - L.tracteur.x, tr.z - L.tracteur.z) < 1 && !R.attelee && Math.hypot(R.ici.x - L.remorque.range.x, R.ici.z - L.remorque.range.z) < 0.5 && !F.tracteurARanger]);
      log.push(['la partie s\'enregistre (la cour rangée, le décor installé)', (() => { const P = CL.sauver(); return P && P.etat.etape === 'materiel' && P.etat.materiel === 'installe' && P.etat.rangee === true; })()]);
      CL.teleporter(-88.6, -45.5, -0.9); CL.step(5);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await ev(() => { CL.photo(-80.5, 7.5, -36.5, -92, 0.8, -50); CL.step(2); });
  await capture('cour-installee');
  await ev(() => { CL.step(60 * 3); CL.photo(-90, 2.6, -25, -90, 4.4, -34); CL.step(2); });
  await capture('veille-banderole');
  await ev(() => CL.photo());
}

if (scenario === 'portes') {
  // la mission 4, les portes ouvertes (Teddy, 28/11/2026) : au réveil après l'habillage, les invitations (l'ordinateur
  // piloté par l'API de mission4.js : la recherche multi-critères, la campagne, l'email, le SMS, le courrier, les
  // relances) ; une semaine passe en dormant ; la veille, Marc attelle la remorque vide, à la mairie l'agent municipal
  // charge le matériel du comité des fêtes, retour dans la cour, l'installation (un fondu) ; le jour J, les plateaux de
  // Clémence en van, portés au buffet ; le portable du bureau porté jusqu'à la table de la caisse ; 10 h (le temps saute) ;
  // la caisse (les commandes tirées pour la partie, les dix tickets, un refus, le bilan du service) ; Marc prend la caisse ;
  // la dégustation (cinq invités servis : réglé à la main, portes.js est vide ici) ; la carte de fin ; la soirée (le temps
  // qui saute ; le banc soiree la joue en entier ; les statistiques, ce sera le lendemain) ; 21 h ; le lendemain ; la
  // sauvegarde et la reprise ; l'accueil à quatre cartes
  const pre = () => {
    window.T4 = {
      obj: () => document.querySelector('#objectif')?.textContent || '',
      dit: () => document.querySelector('#sous-titre').textContent,
      // conduite assistée au doigt jusqu'à ce que but() soit vrai : durée, chocs, butées de la remorque
      rouler(but, max = 60 * 160) {
        const C = CL.ctrl, J = CL.jeu; let t = 0, chocs = 0, butees = 0, arret = 0, ou = '';
        C.id = 1; C.jx = 0; C.jy = 0;
        for (let k = 0; k < max && !but(); k++) {
          CL.step(1); t += 1 / 60;
          if (CL.tr.chocVu > 0.15) { chocs++; if (!ou) ou = ` (choc en ${CL.tr.pos.x.toFixed(1)}, ${CL.tr.pos.z.toFixed(1)})`; }
          if (CL.attelage.bute) butees++;
          if (Math.abs(CL.tr.v) < 0.25 && !J.gestes.actif) arret += 1 / 60; else arret = 0;
          if (arret > 25) break; // (une voiture qui arrive doucement sur la départementale : on lui cède le passage)
        }
        C.id = null;
        return { t: Math.round(t), chocs: chocs + ou, butees, ok: but() && !chocs, x: CL.tr.pos.x.toFixed(1), z: CL.tr.pos.z.toFixed(1) };
      },
      monterDans(genre) { const v = CL.vehicule(genre), p = v.p.pos; CL.teleporter(p.x + Math.cos(v.p.h) * 2.4, p.z - Math.sin(v.p.h) * 2.4, 0); CL.step(3); CL.agir(); CL.finirGeste(); CL.step(3); return CL.jeu.auVolant && CL.jeu.veh.genre === genre; },
      descendre() { if (CL.jeu.auVolant) { CL.agir(); CL.finirGeste(); CL.step(3); } },
      // entrer au bureau du chai, en sortir (par la porte)
      entrerBureau() { const B = CL.jeu.lieux.bureau; CL.teleporter(B.dehors.x - 0.6, B.dehors.z, Math.PI / 2); CL.step(3); CL.agir(); CL.finirGeste(); CL.step(3); return CL.jeu.dedans === 'bureau'; },
      sortirBureau() { const B = CL.jeu.lieux.bureau; CL.teleporter(B.dedans.x + 0.3, B.dedans.z, -Math.PI / 2); CL.step(3); CL.agir(); CL.finirGeste(); CL.step(3); return !CL.jeu.dedans; },
      vu: e => [...document.querySelectorAll('#etiquettes .etiquette')].some(x => !x.hidden && x.textContent.includes(e)),
    };
  };
  await ev(pre);
  // le jour des invitations
  let r = await ev(async () => {
    const J = CL.jeu, Q = CL.portes, L = J.lieux, log = [], T = T4;
    try {
      CL.jouer(); CL.step(30);
      // (trois missions 4 déjà commencées sur cet appareil : cette partie tire les commandes de la quatrième ; sauvegarde.js)
      CL.SAUVE.enregistrerCaisse({ parties: 3, meilleur: null });
      CL.versMission4(); CL.step(60 * 6);
      log.push([`au réveil, le vendredi 11 décembre : la mission 4 ; les portes ouvertes le ${Q.dateJ} ; la balise : le bureau du chai (objectif : ${T.obj()})`,
        Q.actif && J.enCoursId === 'portes' && Q.etape === 'ciblage' && Math.floor(J.minutes / 1440) === 3 && Q.jourJ === 11 && Q.dateJ === 'samedi 19 décembre' && Q.cible === L.pc && T.obj().includes('Vitisoft')]);
      log.push([`les commandes de la caisse tirées pour cette partie (tirage ${Q.tirage} : ${Q.commandes.map(c => c.variante).join('')}), la suivante en tirera d'autres`, Q.tirage === 3 && CL.SAUVE.caisse.parties === 4]);
      sessionStorage.setItem('essai-variantes', Q.commandes.map(c => c.variante).join('')); // (comparées après le rechargement)
      log.push(['entré au bureau du chai, assis au portable : l\'ordinateur s\'ouvre sur Vitisoft (l\'icône mise en évidence)', T.entrerBureau() && (() => { const B = L.bureau; CL.teleporter(B.devant.x, B.devant.z, Math.PI / 2); CL.step(3); CL.agir(); CL.finirGeste(); CL.step(3); return J.pc.ouvert && J.pc.conseil === 'vitisoft' && J.appliPC() === 'vitisoft'; })()]);
      const faux = Q.rechercher();
      Q.filtrer('categorie', 'particulier'); const faux2 = Q.rechercher();
      Q.filtrer('zone', 'region');
      log.push([`la recherche multi-critères : refusée tant que les filtres ne sont pas les bons (${faux}, ${faux2}), puis 538 contacts`, faux === 'categorie' && faux2 === 'zone' && Q.compte === 538 && Q.rechercher() === null && Q.selection.total === 538]);
      CL.step(5);
      log.push([`la sélection faite : créer la campagne (objectif : ${T.obj()})`, Q.etape === 'campagne' && J.appliPC() === 'vitisoft' && T.obj().includes('campagne')]);
      Q.ouvrirCampagne(); CL.step(5);
      log.push(['la campagne créée : Brevo (l\'appli de l\'ordinateur)', Q.campagne.ouverte && J.appliPC() === 'brevo']);
      Q.envoyerEmail(); CL.step(5); const sms = T.obj();
      Q.envoyerSms(); CL.step(5);
      log.push([`l'email puis le SMS (objectif entre les deux : ${sms}) ; le courrier, dans Vitisoft`, sms.includes('SMS') && Q.etape === 'courrier' && J.appliPC() === 'vitisoft']);
      Q.envoyerCourrier(); CL.step(5);
      log.push(['le courrier parti : les relances, dans Brevo', Q.etape === 'relances' && J.appliPC() === 'brevo']);
      Q.activerRelances(); CL.step(10);
      // (les livraisons du jour des invitations : le banc livraisons les joue ; ici, faites d'un coup, sans attendre que le
      // bureau avertisse : la suite du banc garde son heure, la circulation du bourg aussi)
      log.push([`la campagne partie : les livraisons du jour, avant d'aller dormir (objectif : ${T.obj()})`, Q.invitationsParties && Q.etape === 'livraisons' && T.obj().includes('campagne est partie')]);
      Q.livrerTout();
      log.push([`livrées : rentrer dormir, réveil la veille des portes ouvertes (objectif : ${Q.objectif})`, Q.livre && Q.etape === 'semaine' && Q.objectif.includes('la veille des portes ouvertes') && Q.cible === L.maison && CL.affiche.visible]);
      J.pc.lever(); CL.step(60);
      log.push(['levé du portable, sorti du bureau', !J.pc.ouvert && T.sortirBureau()]);
      log.push(['la partie s\'enregistre (la mission 4, la campagne envoyée)', (() => { const P = CL.sauver(); return P && P.mission === 'portes' && P.etat.etape === 'semaine' && P.etat.campagne.relances && P.etat.jourJ === 11; })()]);
      CL.dormir(); CL.step(60 * 4);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  // la veille : la cour rangée, atteler, la mairie, le retour, l'installation (veille4, plus haut)
  await veille4(ev, capture, ok);
  // le jour J : le traiteur, le buffet
  r = await ev(async () => {
    const J = CL.jeu, Q = CL.portes, L = J.lieux, P4 = L.portesOuvertes, log = [], T = T4;
    try {
      // (ce qui se dit, dans l'ordre)
      const H = J.hud, d0 = H.dire.bind(H); window.DITS = [];
      H.dire = (l, f) => { for (const x of l) DITS.push((x.qui ? x.qui + ': ' : '') + x.txt); return d0(l, f); };
      CL.dormir(); CL.step(60 * 4);
      log.push([`le samedi 19 décembre, 7 h : le jour J ; les plateaux, chez Clémence, en van (objectif : ${T.obj()})`, Q.etape === 'traiteur' && Math.floor(J.minutes / 1440) === 11 && CL.monde.decorPortes.decor.visible && T.obj().includes('van') && J.guide && J.guide.v.genre === 'van']);
      for (let n = 0; n < 60 * 20 && !DITS.some(x => x.startsWith('Il me faut le van')); n++) CL.step(1);
      const iA = DITS.findIndex(x => x.includes('C\'est le jour des portes ouvertes')), iV = DITS.findIndex(x => x.startsWith('Il me faut le van'));
      log.push([`le jour J : l'annonce du jour d'abord, puis « Il me faut le van » (${iA}, ${iV})`, iA >= 0 && iV > iA]);
      // dormir : pas pendant la fête (une phrase dit pourquoi ; pas d'étiquette « Rentrer dormir »)
      const m0 = J.minutes; CL.teleporter(L.maison.x, L.maison.z + 1, Math.PI); CL.step(5);
      const etq = T.vu('Rentrer dormir'); CL.agir(); CL.step(30);
      log.push([`le jour J, devant la porte de la maison : pas de « Rentrer dormir », on ne dort pas (« ${DITS.filter(x => x.includes('dormir')).pop()} »)`, !etq && !J.gestes.actif && Math.floor(J.minutes / 1440) === 11 && J.minutes - m0 < 10 && DITS.some(x => x.startsWith('Pas question d\'aller dormir : les portes ouvertes durent jusqu\'à 21 h'))]);
      CL.teleporter(-99, -55, 0); CL.step(5);
      T.monterDans('van');
      const a = T.rouler(() => J.gestes.actif && Q.occupe);
      const C = J.portesMonde.clemence;
      log.push([`en van, en conduite assistée jusqu'à La Table de Clémence (${a.t} s, arrêté en ${a.x}, ${a.z}) : aucun choc (${a.chocs}) ; Clémence est là dès 7 h ; on charge`, a.ok && C && C.present && C.p.m.groupe.visible]);
      CL.finirGeste(4000); CL.step(10);
      const v = CL.vehicule('van');
      log.push([`les plateaux dans le van (deux piles de trois cartons) ; la balise : le buffet (objectif : ${T.obj()})`, Q.plateaux === 'van' && v.p.charge === 6 && v.m.cartons.filter(c => c.visible).length === 6 && CL.colsVan.length === 2 && Q.cible === P4.livraison && J.auVolant]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  r = await ev(async () => {
    const J = CL.jeu, Q = CL.portes, L = J.lieux, log = [], T = T4;
    try {
      const b = T.rouler(() => J.gestes.actif && Q.occupe);
      log.push([`retour au domaine, le long du buffet (${b.t} s, arrêté en ${b.x}, ${b.z}) : aucun choc (${b.chocs}) ; on décharge`, b.ok]);
      CL.finirGeste(4000); CL.step(10);
      const v = CL.vehicule('van');
      log.push([`le buffet garni, le van vide, sa porte refermée ; le portable (objectif : ${T.obj()})`, Q.plateaux === 'buffet' && CL.monde.decorPortes.plateaux.visible && v.p.charge === 0 && v.m.cartons.every(c => !c.visible) && v.m.coulissante.position.z > -0.05 && Q.etape === 'portable' && T.obj().includes('portable')]);
      log.push(['la partie s\'enregistre (les plateaux au buffet)', (() => { const P = CL.sauver(); window.P4mid = P && JSON.parse(JSON.stringify(P)); return P && P.mission === 'portes' && P.etat.plateaux === 'buffet' && P.etat.materiel === 'installe' && P.etat.etape === 'portable'; })()]);
      CL.teleporter(-95.5, -42.6, -2.4); CL.step(3);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await ev(() => { CL.photo(-97, 2.4, -43.2, -97, 0.7, -40.6); CL.step(2); });
  await capture('buffet');
  await ev(() => CL.photo());
  // le portable, 10 h, la caisse
  r = await ev(async () => {
    const J = CL.jeu, Q = CL.portes, L = J.lieux, P4 = L.portesOuvertes, log = [], T = T4, B = L.bureau, V = CL.visiteurs;
    try {
      log.push(['au bureau du chai : « Prendre le portable » (et plus « S\'asseoir au portable »)', T.entrerBureau() && (() => { CL.teleporter(B.devant.x, B.devant.z, Math.PI / 2); CL.step(5); return T.vu('Prendre le portable') && !T.vu('asseoir'); })()]);
      CL.agir(); CL.finirGeste(); CL.step(5);
      log.push(['le portable dans les mains, plus sur le bureau', Q.portable === 'porte' && !!J.joueur.porte && !CL.monde.portableBureau.visible && Q.cible === P4.caisse]);
      log.push(['on sort du bureau, le portable dans les mains', T.sortirBureau() && !!J.joueur.porte]);
      const V0 = P4.caisse.vendeur; CL.teleporter(V0.x - 0.2, V0.z + 1.2, Math.PI); CL.step(5);
      log.push(['à la table de la caisse : « Poser le portable »', T.vu('Poser le portable')]);
      const h0 = J.minutes % 1440;
      CL.agir(); CL.finirGeste(); CL.step(5);
      for (let n = 0; n < 600 && (J.gestes.actif || Q.etape !== 'caisse'); n++) CL.step(1);
      CL.step(10);
      log.push([`posé (le portable ouvert sur la table) ; en avance (${Math.floor(h0 / 60)} h ${Math.floor(h0 % 60)}), le temps saute à 10 h : les portes ouvrent, la caisse aussi`, Q.portable === 'pose' && CL.monde.decorPortes.portable.visible && !J.joueur.porte && J.minutes % 1440 >= 600 && J.minutes % 1440 < 610 && Q.etape === 'caisse' && Q.caisse.ouverte && Q.ouvert && V.actif]);
      log.push(['« Tenir la caisse » : l\'ordinateur s\'ouvre sur la caisse, debout à la place du vendeur', T.vu('Tenir la caisse') && (() => { CL.agir(); CL.finirGeste(); CL.step(3); return J.pc.ouvert && J.pc.ecran === 'caisse' && Q.aLaCaisse && Math.hypot(J.joueur.pos.x - V0.x, J.joueur.pos.z - V0.z) < 0.3; })()]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await ev(() => { CL.jeu.pc.fermer(); CL.photo(-77.8, 2.3, -55.4, -80.4, 0.8, -57.2); CL.step(2); });
  await capture('caisse-portable');
  r = await ev(async () => {
    const J = CL.jeu, Q = CL.portes, L = J.lieux, P4 = L.portesOuvertes, log = [], T = T4, V = CL.visiteurs;
    try {
      CL.photo(); J.pc.ouvrir('caisse');
      // les dix clients, de vrais visiteurs (portes.js) : chacun attendu jusqu'au comptoir, dans l'ordre ; un refus, puis les
      // bons tickets (la saisie à l'écran est vérifiée par le banc portesordi)
      let refus = '', bons = 0, ordre = [], attenteMax = 0;
      for (let i = 0; i < 10; i++) {
        let n = 0;
        for (; n < 60 * 90 && !Q.clientCaisse; n++) CL.step(1);
        attenteMax = Math.max(attenteMax, n / 60);
        const C = Q.clientCaisse;
        if (!C) break;
        ordre.push(V.comptoir && V.comptoir.def ? V.comptoir.def.id : '?');
        if (i === 0) refus = Q.encaisser({ lignes: [[C.achats[0][0], C.achats[0][1] + 1]], remise: 0, paiement: C.paiement, ticket: C.ticket }) || '';
        if (Q.encaisser({ lignes: C.achats.map(l => l.slice()), remise: C.remise || 0, paiement: C.paiement, percu: C.percu, ticket: C.ticket }) === null) bons++;
        CL.step(20);
      }
      const voulu = CL.PORTES_CLIENTS.join();
      log.push([`la caisse : les dix clients arrivent au comptoir dans l'ordre (${ordre.join(', ')} ; ${attenteMax.toFixed(0)} s d'attente au plus), une facture fausse refusée (« ${refus} »), les dix bonnes factures ; la relève`, ordre.join() === voulu && refus.length > 0 && bons === 10 && Q.caisse.tickets.length === 10 && Q.etape === 'releve']);
      // le bilan du service sur l'écran de la caisse : Marc attend qu'on le ferme
      for (let n = 0; n < 60 * 4; n++) CL.step(1);
      const bilan = document.querySelector('#pc .cs-bilan');
      log.push([`le bilan du service (${Q.caisse.bilan && Q.caisse.bilan.medaille}, ${Q.caisse.bilan && Q.caisse.bilan.aides} aide) : l'ordinateur reste ouvert dessus`, !!bilan && J.pc.ouvert && Q.etape === 'releve' && Q.caisse.bilan.aides === 1]);
      document.querySelector('#pc [data-a="cs-marc"]')?.click();
      const marc = CL.gens3.liste[2];
      for (let n = 0; n < 60 * 40 && Q.etape === 'releve'; n++) CL.step(1);
      CL.step(10);
      const V0 = P4.caisse.vendeur;
      log.push([`Marc sort du chai et prend la caisse ; l'ordinateur fermé ; la dégustation (objectif : ${T.obj()})`, !J.pc.ouvert && !Q.aLaCaisse && Q.releve && V.marc && marc.p.m.groupe.visible && Math.hypot(marc.p.pos.x - V0.x, marc.p.pos.z - V0.z) < 0.4 && Q.etape === 'degustation' && T.obj().includes('dégustation') && Q.cible === P4.bar]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await ev(() => { CL.photo(-77.2, 2.2, -59.6, -79.6, 1.1, -57.2); CL.step(2); });
  await capture('marc-caisse');
  await ev(() => CL.photo());
  r = await ev(async () => {
    const J = CL.jeu, Q = CL.portes, L = J.lieux, P4 = L.portesOuvertes, log = [], T = T4, V = CL.visiteurs;
    try {
      // de vrais invités au bar de dégustation (portes.js), servis un par un (verres.js)
      const B = P4.bar;
      CL.teleporter(B.x - 3, B.z + 3, Math.PI); CL.step(30);
      let essais = 0, objTrois = '';
      while (V.nServis < 5 && essais < 120) { // (sous la charge, les invités arrivent au bar plus lentement)
        essais++;
        let cible = null;
        for (const v of V.gens) if (v.present && v.p.servable && !v.enfant) { cible = v; break; }
        if (!cible) { CL.step(120); continue; }
        const p = cible.p, a = Math.atan2(p.pos.x - B.x, p.pos.z - B.z);
        CL.teleporter(p.pos.x + Math.sin(a) * 1.1, p.pos.z + Math.cos(a) * 1.1, a + Math.PI); CL.step(3);
        CL.agir();
        for (let i = 0; i < 400 && (J.joueur.service || p.verre > 0); i++) CL.step(1);
        if (V.nServis === 3 && !objTrois) { CL.step(15); objTrois = T.obj(); }
      }
      log.push([`trois invités servis : pas encore (objectif : ${objTrois})`, objTrois.includes('3 sur 5')]);
      CL.step(30);
      log.push([`cinq invités servis (${V.nServis}) : la mission 4 est gagnée`, Q.etape === 'fin' && CL.SAUVE.gagnees.portes === true]);
      // (la feuille de dégustation du bar : une bouteille de chaque cuvée ouverte à 10 h ; les verres servis comptés)
      log.push([`la feuille de dégustation du bar : ${Q.bouteillesDegust.map(([id, q]) => q + ' ' + id).join(', ')} (${Q.degust.verres} verres servis) ; Marc l'a dit à la relève`, Q.degust.bar && Q.degust.verres >= 5 && Q.nBouteilles === 5 && !Q.degust.facture && (window.DITS || []).some(x => x.includes('feuille de dégustation'))]);
      CL.step(60 * 6);
      const cta = document.querySelector('#fin-cta');
      log.push(['la carte de fin : la caisse de Vitisoft, le lien vers la page de la caisse (source du jeu) ; « Continuer : la soirée »', J.finVue && document.querySelector('#fin-titre').textContent.includes('caisse') && !cta.hidden && cta.href === 'https://vitisoft.fr/fonctionnalites/caisse-caveau/?source=jeu-tournee-generale' && Q.etape === 'soiree' && document.querySelector('#continuer').textContent === 'Continuer : la soirée']);
      // la soirée (le banc soiree la joue en entier) : on n'attend pas, le temps saute à la fin de l'après-midi
      document.querySelector('#continuer').click(); CL.step(5); CL.finirGeste(); CL.step(10);
      const h = J.minutes % 1440;
      log.push([`la soirée : le temps saute à ${Math.floor(h / 60)} h ${Math.floor(h % 60)} (objectif : ${T.obj()})`, !J.finVue && h >= 18 * 60 + 29 && h < 18 * 60 + 33 && T.obj().includes('tombée de la nuit')]);
      log.push(['la partie s\'enregistre, la mission gagnée, la soirée', (() => { const P = CL.sauver(); return P && P.mission === 'portes' && P.etat.etape === 'soiree' && CL.SAUVE.gagnees.portes === true; })()]);
      // les statistiques se regardent le lendemain, au bureau du chai (Teddy, 28/11/2026) : plus rien à la caisse ; Vitisoft
      // dit qu'on les regardera demain matin
      const V0 = P4.caisse.vendeur;
      CL.teleporter(V0.x - 0.4, V0.z + 1.4, Math.PI); CL.step(5);
      log.push(['à la caisse, plus de « Voir les statistiques » ni de « Tenir la caisse » : les statistiques, ce sera demain au bureau du chai', !T.vu('Voir les statistiques') && !T.vu('Tenir la caisse')]);
      J.pc.ouvrir('vitisoft'); J.pc.lancer('vitisoft'); J.pc.voir('statistiques'); J.pc.afficher(); CL.step(2);
      log.push(['le jour J, les statistiques de Vitisoft : on les regardera demain matin (rien de compté comme vu)', document.querySelector('#pc-ecran').textContent.includes('demain matin') && !Q.statsVues && !J.pc.statsVues]);
      J.pc.fermer(); J.pc.vue = 'accueil';
      J.minutes = 11 * 1440 + 21 * 60 + 1; CL.step(10);
      log.push([`21 h : la fête finit, les visiteurs repartent ; rentrer dormir (objectif : ${T.obj()})`, Q.ferme && !V.actif && T.obj().includes('Rentrez dormir') && Q.cible === L.maison]);
      // la nuit d'après : le décor rangé, le portable revenu au bureau
      CL.teleporter(-90, -48, 0); CL.step(3); CL.dormir(); CL.step(60);
      log.push([`le lendemain : le décor rangé, le parvis revenu, le portable sur le bureau du chai ; le matériel à rendre, les statistiques (objectif : ${T.obj()})`, Q.etape === 'lendemain' && Q.range && !CL.monde.decorPortes.decor.visible && CL.fete.etat === 'normal' && CL.monde.portableBureau.visible && !CL.monde.decorPortes.plateaux.visible && T.obj().includes('statistiques')]);

      // la reprise : la partie enregistrée au milieu du jour J
      CL.SAUVE.enregistrer(window.P4mid); CL.SAUVE.fige = true; // (plus rien ne s'enregistre d'ici le rechargement)
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  // la page rechargée : l'accueil à quatre cartes, « Continuer » le jour J
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => window.CL && !document.querySelector('#jouer').disabled, { timeout: 180000 });
  await new Promise(res => setTimeout(res, 1500));
  r = await ev(() => {
    const q = s => document.querySelector(s), log = [], mi = q('.mi[data-m="portes"]');
    log.push([`l'accueil : quatre cartes, la quatrième (les portes ouvertes, le 19 décembre) ouverte et gagnée ; « Continuer » (${q('#jouer-s').textContent})`,
      document.querySelectorAll('.mi').length === 4 && !!mi && !mi.disabled && mi.classList.contains('gagnee') && mi.textContent.includes('19') && mi.textContent.includes('portes ouvertes') && q('#jouer-t').textContent === 'Continuer' && q('#jouer-s').textContent.includes('portes ouvertes')]);
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await capture('accueil-quatre');
  await ev(pre);
  r = await ev(async () => {
    const J = CL.jeu, Q = CL.portes, L = J.lieux, log = [], T = T4;
    try {
      CL.jouer(); CL.step(60);
      const D = CL.monde.decorPortes;
      log.push([`reprise : le jour J, le décor installé, le buffet garni, le portable encore au bureau (objectif : ${T.obj()})`, Q.actif && Q.etape === 'portable' && Q.plateaux === 'buffet' && Q.materiel === 'installe' && D.decor.visible && D.plateaux.visible && !D.portable.visible && CL.monde.portableBureau.visible && Math.floor(J.minutes / 1440) === 11 && T.obj().includes('portable')]);
      log.push([`reprise : les mêmes commandes à la caisse (tirage ${Q.tirage} : ${Q.commandes.map(c => c.variante).join('')})`, Q.tirage === 3 && Q.commandes.map(c => c.variante).join('') === sessionStorage.getItem('essai-variantes')]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  // ce que coûte la mission : la cour installée, de jour, des deux côtés
  const mesures = await ev(() => { CL.teleporter(-88.6, -45.5, -0.9); CL.step(30); const a = CL.bench(120); CL.monde.decorPortes.decor.visible = false; const b = CL.bench(120); CL.monde.decorPortes.decor.visible = true; return [a, b]; });
  console.log('la cour installée : ' + mesures[0] + '\nsans le décor : ' + mesures[1]);
}

if (scenario === 'livraisons') {
  // Le bureau au fil des jours et les livraisons du jour des invitations (journees.js ; Teddy, 28/11/2026). D'abord le
  // bureau cohérent : la mission 2 lancée depuis l'accueil sans avoir joué la 1 (ses tâches validées, datées du mardi, aucun
  // bouton d'appel de la tournée ; les clients de la tournée rentrés chez eux), ce qui arrive dans la journée à son heure,
  // Commandes et Tournée sans rien de la tournée ; la mission 3 (hier : la journée de traitement) ; la mission 4. Puis le
  // jour des invitations : la campagne partie (l'API de mission4.js), le bureau avertit d'une commande du château (la
  // notification, la palette du chai, les flyers sur la pile du château) ; l'appel de la Cave du Pressoir (la commande
  // préparée pendant l'appel, signée en ligne) ; le pense-bête de l'ordinateur ; la nuit, dormir ne fait pas passer la
  // semaine (le matin, le bureau dit ce qui reste) ; la partie enregistrée, la page rechargée, « Continuer » ; le chargement
  // au chai ; la tournée lancée ; l'épicerie et la cave livrées ; le château en conduite assistée par sa route (sur sa
  // file, sans choc) ; le bon de livraison, les flyers et l'affiche donnés, posés par le propriétaire, visibles ; la
  // semaine ; repartir du château (la conduite assistée fait demi-tour dans l'allée) ; dormir : la veille, Ma journée garde
  // les trois livraisons ; ce que ça coûte.
  const pre = () => {
    const q = s => document.querySelector(s), J = CL.jeu, L = J.lieux, T = J.tel;
    window.B5 = {
      q, obj: () => q('#objectif')?.textContent || '', dit: () => [J.hud.ligne, ...J.hud.file].filter(Boolean).map(l => l.txt).join(' '),
      app: () => q('#app').textContent,
      clic: s => { const e = q(s); if (!e) throw new Error('absent : ' + s + ' (appli ' + T.app + ', étape ' + CL.mission.etape + ')'); if (e.disabled) throw new Error('désactivé : ' + s); e.click(); },
      saisir: n => { for (let i = 0; i < n; i++) B5.clic('[data-a="qte:1"]'); B5.clic('[data-a="signer"]'); },
      geste: () => { for (let n = 0; n < 6000 && J.gestes.actif; n++) CL.step(1); CL.step(5); },
      silence: () => { J.hud.vider(); for (let n = 0; n < 1200 && J.hud.parle; n++) CL.step(1); },
      monterDans: genre => CL.remonter(genre),
      descendre: () => { if (J.auVolant) { CL.ctrl.ky = 1; for (let k = 0; k < 300 && Math.abs(CL.tr.v) > 0.3; k++) CL.step(1); CL.ctrl.ky = 0; CL.agir(); CL.finirGeste(); CL.step(3); } },
      // conduite assistée au doigt jusqu'à ce que but() soit vrai : durée, chocs, l'écart à la file
      rouler(but, max = 60 * 200) {
        const C = CL.ctrl; let t = 0, chocs = 0, ou = '', arret = 0;
        C.id = 1; C.jx = 0; C.jy = 0;
        for (let k = 0; k < max && !but(); k++) {
          CL.step(1); t += 1 / 60;
          if (CL.tr.chocVu > 0.15) { chocs++; if (!ou) ou = ` (choc en ${CL.tr.pos.x.toFixed(1)}, ${CL.tr.pos.z.toFixed(1)})`; }
          if (Math.abs(CL.tr.v) < 0.25 && !J.gestes.actif) arret += 1 / 60; else arret = 0;
          if (arret > 25) break;
        }
        C.id = null;
        return { t: Math.round(t), chocs: chocs + ou, ok: but() && !chocs, x: CL.tr.pos.x.toFixed(1), z: CL.tr.pos.z.toFixed(1) };
      },
      livrer: id => { const a = L.arrets[id]; CL.teleporter(a.x + 3, a.z, -Math.PI / 2); CL.step(30); CL.finirGeste(4000); CL.step(10); T.encre = 200; if (!q('#bt-livrer')) throw new Error('pas de bon de livraison chez ' + id + ' : ' + JSON.stringify({ app: T.app, bl: CL.mission.blPret, att: CL.mission.attenteBL, st: CL.mission.client(id).statut, h: J.heureTxt, dit: B5.dit() })); q('#bt-livrer').disabled = false; B5.clic('#bt-livrer'); CL.step(10); CL.finirGeste(3000); CL.step(5); },
      auChai: () => { CL.teleporter(-83.4, -47.4, 2.83); CL.step(30); B5.geste(); },
      heure: (j, h, m = 0) => { J.minutes = j * 1440 + h * 60 + m; CL.step(2); },
      vu: e => [...document.querySelectorAll('#etiquettes .etiquette')].some(x => !x.hidden && x.textContent.includes(e)),
    };
  };
  await ev(pre);
  // le bureau cohérent, les missions 2, 3 et 4 lancées sans avoir joué la 1
  let r = await ev(() => {
    const { q, app, obj } = B5, J = CL.jeu, T = J.tel, m = CL.mission, L = J.lieux, log = [];
    try {
      CL.lancer('traitement'); CL.step(60 * 3);
      T.ouvrir('bureau'); let a = app();
      log.push([`mission 2, lancée de l'accueil : la tournée validée (« Hier, mardi 8 décembre », ses trois commandes, le chèque, le prospect), aucun bouton de la tournée`,
        a.includes('Hier, mardi 8 décembre') && a.includes('Commande C-1194 signée en ligne') && a.includes('C-1196') && a.includes('Facture F-2026-0098') && a.includes('Auberge du Moulin') && !q('#app [data-a^="rappel:"]') && !q('#app [data-a="cheque"]') && !q('#app [data-a="prospect"]') && a.includes('le traitement d\'hiver')]);
      log.push(['la tournée faite partout : les clients de la tournée rentrés chez eux, Vitisoft sans rien à faire', CL.clients.liste.filter(f => ['cave', 'bar', 'treille', 'epicerie', 'auberge'].includes(f.id)).every(f => f.etat === 'dedans' && !f.p.m.groupe.visible) && m.retardataire.statut === 'saisi' && m.drm === 'faite']);
      T.fermer(); B5.heure(1, 10, 0); T.ouvrir('bureau'); a = app();
      log.push(['10 h : ce qui s\'est fait ce matin arrive (La Treille rappelée, sa commande signée ; la Cave du Pressoir a réglé sa facture)', a.includes('Rappel passé : du blanc pour le réveillon') && a.includes('F-2026-0127 réglée par virement') && !a.includes('livrée par Marc')]);
      T.action('ouvrir:commande');
      log.push(['Commandes : rien de la tournée ; la commande de La Treille, signée ce matin', app().includes('C-1210') && app().includes('Signée en ligne') && !app().includes('C-1194')]);
      T.action('ouvrir:tournee');
      log.push(['Tournée : pas de tournée aujourd\'hui', app().includes('Pas de tournée aujourd\'hui') && !q('#app [data-a^="aller:"]')]);
      T.action('ouvrir:bureau');
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await capture('bureau-mission2');
  r = await ev(() => {
    const { q, app } = B5, J = CL.jeu, T = J.tel, log = [];
    try {
      T.fermer(); CL.versMission3(); CL.step(60 * 3);
      B5.heure(2, 16, 0); T.ouvrir('bureau'); const a = app();
      log.push(['mission 3 : hier, la journée de traitement (La Treille livrée par Marc) ; aujourd\'hui, deux règlements reçus et un rappel planifié ; avant-hier, la tournée', a.includes('Hier, mercredi 9 décembre') && a.includes('livrée par Marc') && a.includes('F-2026-0128 réglée par carte') && a.includes('rappel planifié') && a.includes('mardi 8 décembre') && a.includes('l\'habillage du Clos 2025') && !q('#app [data-a^="rappel:"]')]);
      T.fermer(); CL.versMission4(); CL.step(60 * 6);
      T.ouvrir('bureau'); const b = app();
      log.push(['mission 4, le jour des invitations : les invitations d\'abord (la consigne), rien à livrer pour l\'instant ; hier, l\'habillage', CL.portes.etape === 'ciblage' && b.includes('Les invitations des portes ouvertes d\'abord') && b.includes('Hier, jeudi 10 décembre') && !q('#app [data-a^="rappel:"]') && !CL.mission.jour]);
      T.fermer();
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  // le jour des invitations : la campagne partie, le bureau avertit
  r = await ev(() => {
    const { q, app, obj, dit } = B5, J = CL.jeu, T = J.tel, m = CL.mission, Q = CL.portes, L = J.lieux, log = [];
    try {
      B5.heure(3, 9, 30);
      Q.filtrer('categorie', 'particulier'); Q.filtrer('zone', 'region'); Q.rechercher(); Q.ouvrirCampagne(); Q.envoyerEmail(); Q.envoyerSms(); Q.envoyerCourrier(); Q.activerRelances();
      CL.step(10);
      const avant = Q.etape === 'livraisons' && !Q.livOuverte;
      CL.step(60 * 4);
      const ch = m.client('chateau'), vis = m.palette.filter(p => p.groupe.visible).map(p => p.client).join(',');
      log.push([`la campagne partie : les livraisons ; un instant plus tard, le bureau avertit (« ${m.message} ») ; le téléphone vibre`, avant && Q.livOuverte && !!m.jour && T.notif === 'bureau' && m.message.includes('Château des Tourelles') && m.message.includes('C-1212') && dit().includes('Le château, là-haut')]);
      log.push([`la palette du chai : les piles signées (${vis}), les flyers et l'affiche sur la première pile du château ; la cave à rappeler`, vis === 'epicerie,chateau,chateau' && m.palette.find(p => p.client === 'chateau').groupe.children.length === 1 && ch.statut === 'signee' && m.client('cave').statut === 'a_traiter']);
      log.push([`l'objectif : « ${obj()} » ; d'abord l'appel : ni balise, ni véhicule à prendre`, obj().includes('appelez la Cave du Pressoir') && !Q.cible && !J.guide && !document.querySelector('#guide-veh:not([hidden])')]);
      T.ouvrir(); const a = app();
      log.push(['le téléphone s\'ouvre sur Le bureau : les trois livraisons, l\'appel de la cave ; hier, l\'habillage', T.app === 'bureau' && a.includes('Château des Tourelles') && a.includes('Épicerie du Bourg') && a.includes('Rappel promis : réassort de Noël, 6 cartons de rouge livrés mardi') && !!q('#app [data-a="rappel:cave"]') && a.includes('Hier, jeudi 10 décembre')]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await capture('bureau-livraisons');
  // la palette du chai : les cartons signés, les flyers et l'affiche roulée sur la pile du château
  await ev(() => { CL.jeu.tel.fermer(); CL.teleporter(-73.4, -49.8, -0.6); CL.step(90); });
  await capture('palette');
  await ev(() => { CL.teleporter(-96, -50, 0); CL.step(30); });
  r = await ev(() => {
    const { q, app, obj, clic, saisir } = B5, J = CL.jeu, T = J.tel, m = CL.mission, Q = CL.portes, L = J.lieux, log = [];
    try {
      // l'ordinateur : Le bureau mis en évidence, le pense-bête des livraisons
      T.fermer(); J.pc.ouvrir(J.appliPC()); CL.step(2);
      const note = q('#pc .pc-note')?.textContent || '';
      log.push([`l'ordinateur : Le bureau mis en évidence, le pense-bête (« ${note} »)`, J.pc.conseil === 'bureau' && note.includes('Rappeler la Cave du Pressoir') && note.includes('Livrer le Château des Tourelles') && note.includes('flyers')]);
      J.pc.fermer();
      // l'appel de la cave : la commande préparée pendant l'appel (la quantité dite), envoyée, signée en ligne
      T.ouvrir('bureau'); clic('[data-a="rappel:cave"]'); CL.step(5);
      const ecran = T.app;
      for (let n = 0; n < 4000 && m.appelEnCours; n++) CL.step(1);
      CL.step(12);
      log.push([`l'appel de la Cave du Pressoir (l'écran d'appel), puis la commande à préparer (objectif : ${obj()})`, ecran === 'appel' && T.app === 'commande' && m.client('cave').statut === 'commande' && obj().includes('saisissez 3 cartons') && obj().startsWith('Commande de la Cave du Pressoir')]);
      clic('[data-a="qte:1"]'); clic('[data-a="signer"]');
      const refus = m.client('cave').statut === 'commande';
      clic('[data-a="qte:1"]'); clic('[data-a="qte:1"]'); clic('[data-a="signer"]');
      log.push(['une mauvaise quantité refusée ; trois cartons, envoyée pour signature', refus && m.client('cave').statut === 'envoyee' && app().includes('sans créer de compte')]);
      T.fermer(); for (let n = 0; n < 3000 && m.client('cave').statut === 'envoyee'; n++) CL.step(1);
      CL.step(2);
      log.push([`signée en ligne : sa pile sur la palette (objectif : ${obj()})`, m.client('cave').statut === 'signee' && m.palette.filter(p => p.groupe.visible).length === 4 && obj().includes('Chargez')]);
      // la nuit : les clients fermés ; dormir ne fait pas passer la semaine, le matin le bureau dit ce qui reste
      B5.heure(3, 20, 30); CL.step(10);
      log.push([`20 h 30 : l'objectif (« ${obj()} »)`, obj().startsWith('Il fait nuit : chargez au chai')]);
      CL.dormir(); CL.step(60 * 2);
      log.push([`dormir : 7 h le lendemain, toujours les livraisons (pas de semaine) ; le bureau dit ce qui reste (« ${m.message} »)`, Math.floor(J.minutes / 1440) === 4 && Q.etape === 'livraisons' && Q.jourJ === 11 && m.etape === 'journee' && m.message.startsWith('Ce matin') && m.message.includes('3 livraisons')]);
      T.ouvrir('bureau');
      log.push(['Ma journée, le lendemain : les livraisons d\'hier continuent', app().includes('Château des Tourelles') && app().includes('Signée en ligne')]);
      T.fermer();
      log.push(['la partie s\'enregistre au milieu des livraisons', (() => { const P = CL.sauver(); return P && P.mission === 'portes' && P.etat.etape === 'livraisons' && P.etat.liv && P.etat.liv.clients[1].s === 'signee' && P.bureau && P.bureau.portes === 3; })()]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  // la page rechargée, « Continuer »
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => window.CL && !document.querySelector('#jouer').disabled, { timeout: 180000 });
  await new Promise(res => setTimeout(res, 800));
  await ev(pre);
  r = await ev(() => {
    const { q, app, obj } = B5, J = CL.jeu, T = J.tel, m = CL.mission, Q = CL.portes, L = J.lieux, log = [];
    try {
      CL.jouer(); CL.step(60);
      const vis = m.palette.filter(p => p.groupe.visible).length;
      log.push([`reprise : les livraisons rouvertes, la cave signée, quatre piles sur la palette (objectif : ${obj()})`, Q.etape === 'livraisons' && Q.livOuverte && !!m.jour && m.client('cave').statut === 'signee' && vis === 4 && obj().includes('Chargez') && J.journees.debuts.portes === 3]);
      // le chargement au chai, en van : les trois commandes
      B5.monterDans('van'); B5.auChai();
      log.push(['au chai, en van : les trois commandes chargées', ['epicerie', 'cave', 'chateau'].every(id => m.client(id).statut === 'chargee') && m.palette.every(p => !p.groupe.visible) && J.auVolant]);
      T.ouvrir('tournee');
      log.push([`l'écran Tournée : l'épicerie, la cave, le château (« ${m.client('chateau').quoi} »)`, app().includes('donner les flyers') && !!q('#app [data-a="tournee"]')]);
      B5.clic('[data-a="tournee"]'); CL.step(5);
      log.push([`la tournée lancée (objectif : ${obj()})`, m.etape === 'livraisons' && m.tour.join(',') === 'epicerie,cave,chateau' && obj().includes('livrez l\'Épicerie du Bourg')]);
      B5.livrer('epicerie'); B5.livrer('cave');
      log.push([`l'épicerie et la cave livrées, leurs bons signés ; ensuite le château (objectif : ${obj()})`, m.client('epicerie').statut === 'livree' && m.client('cave').statut === 'livree' && obj().includes('livrez le Château des Tourelles') && Q.cible === L.arrets.chateau]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  // le château, en conduite assistée
  r = await ev(() => {
    const { q, app, obj, dit } = B5, J = CL.jeu, T = J.tel, m = CL.mission, Q = CL.portes, L = J.lieux, log = [];
    try {
      if (!J.auVolant) CL.remonter('van');
      // (de la cave, sur la départementale : dans la boucle du bourg, posé de travers par le banc, le van frôlait un platane)
      CL.teleporter(40, 8.4, -Math.PI / 2); CL.step(5);
      // (la file : à droite de la route du château, à 1,6 m de son axe ; mesurée en route, loin du tour)
      window.ECART5 = { e: 0, n: 0 };
      const mesurer = () => { const p = CL.tr.pos, E = window.ECART5; if (p.z < -60 && p.z > -300 && Math.hypot(p.x - CL.relief.CHATEAU.x, p.z - CL.relief.CHATEAU.z) > 45) { const k = CL.relief.procheRoute(p.x, p.z, 8); if (k.i >= 0) { E.e += k.d; E.n++; } } };
      const ro = B5.rouler(() => { mesurer(); return CL.tr.pos.z < -150 || J.gestes.actif || !!m.attenteBL; }, 60 * 200);
      log.push([`en conduite assistée, de la départementale à la route du château (${ro.t} s, ${ro.chocs} choc)`, ro.ok && CL.tr.pos.z < -150]);
      window.RO5 = ro;
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await capture('route-chateau');
  r = await ev(() => {
    const { q, app, obj, dit } = B5, J = CL.jeu, T = J.tel, m = CL.mission, Q = CL.portes, L = J.lieux, log = [];
    try {
      const E = window.ECART5, mesurer = () => { const p = CL.tr.pos; if (p.z < -60 && p.z > -300 && Math.hypot(p.x - CL.relief.CHATEAU.x, p.z - CL.relief.CHATEAU.z) > 45) { const k = CL.relief.procheRoute(p.x, p.z, 8); if (k.i >= 0) { E.e += k.d; E.n++; } } };
      const ro = B5.rouler(() => { mesurer(); return J.gestes.actif || !!m.attenteBL; }, 60 * 200), ecart = E.e / Math.max(1, E.n);
      log.push([`la montée jusqu'au château (${ro.t} s, ${ro.chocs} choc, à ${ecart.toFixed(1)} m de l'axe en moyenne : sa file de droite) ; arrivé dans l'allée du châtelet (${ro.x}, ${ro.z})`, ro.ok && m.attenteBL === 'chateau' && Math.hypot(CL.tr.pos.x - L.arrets.chateau.x, CL.tr.pos.z - L.arrets.chateau.z) < 6 && ecart > 0.8 && ecart < 2.4]);
      for (let k = 0; k < 6000 && J.gestes.actif; k++) CL.step(1);
      CL.step(10);
      const P = CL.proprio;
      log.push([`le propriétaire (« ${dit()} »), les cartons posés devant lui ; le bon de livraison à signer`, !!P && P.p.m.groupe.visible && m.blPret && T.ouvert && T.app === 'bl' && m.deposes.filter(x => x.userData.client === 'chateau').length === 2]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await capture('chateau-bl');
  r = await ev(() => {
    const { q, app, obj, dit } = B5, J = CL.jeu, T = J.tel, m = CL.mission, Q = CL.portes, L = J.lieux, log = [];
    try {
      T.encre = 200; q('#bt-livrer').disabled = false; B5.clic('#bt-livrer'); CL.step(10);
      // (jusqu'à ce qu'on lui tende l'affiche roulée : la capture)
      let k = 0; for (; k < 6000 && J.gestes.actif && !(CL.jeu.joueur.porte && CL.jeu.joueur.porte.visible && CL.proprio.p.porte && CL.proprio.p.porte.visible); k++) CL.step(1);
      CL.step(20);
      log.push(['le bon signé : on va le voir, on lui tend les flyers (il les tient), puis l\'affiche roulée', m.client('chateau').statut === 'livree' && J.gestes.actif && k < 6000]);
      log.push([`pendant les flyers, l'objectif : « ${obj()} »`, obj() === 'Donnez les flyers et l\'affiche à Hugues Ravenel']);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await capture('chateau-flyers');
  r = await ev(() => {
    const { q, app, obj, dit } = B5, J = CL.jeu, T = J.tel, m = CL.mission, Q = CL.portes, L = J.lieux, log = [];
    try {
      let tenu = false, ban = '';
      for (let k = 0; k < 6000 && J.gestes.actif; k++) { CL.step(1); if (CL.proprio.p.porte && CL.proprio.p.porte.visible) tenu = true; if (!ban && q('#ban-t').textContent.includes('Château')) ban = q('#ban-s').textContent; }
      log.push([`il les prend (bannière : « ${ban} ») ; on remonte au volant`, tenu && !!ban && J.auVolant]);
      log.push([`tout est livré : la semaine (objectif : ${obj()})`, Q.livre && Q.etape === 'semaine' && m.jour.fini && obj().includes('la veille des portes ouvertes') && Q.cible === L.maison]);
      for (let k = 0; k < 60 * 30 && !(CL.affiche && CL.affiche.visible && CL.flyersPoses && CL.flyersPoses.visible); k++) CL.step(1);
      log.push(['le propriétaire pose l\'affiche sur le mur de la cour, les flyers sur la table de l\'accueil des visites', !!CL.affiche && CL.affiche.visible && CL.flyersPoses.visible]);
      for (let k = 0; k < 60 * 40 && CL.proprio.etat !== 'dedans'; k++) CL.step(1);
      log.push(['puis il rentre ses cartons au château', CL.proprio.etat === 'dedans' && m.deposes.filter(x => x.userData.client === 'chateau').every(x => !x.visible)]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await ev(() => { const A = CL.jeu.lieux.chateau.affiche; CL.photo(A.x + 1.2, A.y + 0.6, A.z - 4.6, A.x + 1.4, A.y - 0.3, A.z + 0.5); CL.step(2); });
  await capture('chateau-affiche');
  await ev(() => { const A = CL.jeu.lieux.chateau.affiche; CL.photo(A.x - 0.4, A.y + 0.1, A.z - 1.6, A.x, A.y, A.z); CL.step(2); });
  await capture('affiche-pres');
  await ev(() => { const F = CL.jeu.lieux.chateau.accueil; CL.photo(F.x + 0.5, F.y + 0.9, F.z - 1.4, F.x, F.y, F.z); CL.step(2); });
  await capture('flyers-table');
  await ev(() => { CL.photo(); CL.step(2); });
  r = await ev(() => {
    const { obj } = B5, J = CL.jeu, T = J.tel, m = CL.mission, Q = CL.portes, L = J.lieux, log = [];
    try {
      // repartir du château : la conduite assistée fait demi-tour dans l'allée et redescend
      if (!J.auVolant) CL.remonter('van');
      const z0 = CL.tr.pos.z, ro = B5.rouler(() => CL.tr.pos.z < L.arrets.chateau.z - 16, 60 * 60);
      log.push([`repartir du château en conduite assistée : demi-tour dans l'allée, ressorti par le portail (${ro.t} s, ${ro.chocs} choc)`, ro.ok]);
      J.hud.vider();
      CL.teleporter(-96, -52, 0); CL.step(3);
      if (J.auVolant) { B5.descendre(); CL.teleporter(-100, -57, Math.PI); CL.step(3); }
      CL.dormir(); CL.step(60 * 4);
      log.push([`dormir : une semaine passe, la veille (le ${Q.date})`, Q.etape === 'materiel' && Math.floor(J.minutes / 1440) === 10]);
      T.ouvrir('bureau'); const a = B5.app();
      // (les livraisons commencées le vendredi 11, finies le samedi 12 au matin : datées du samedi)
      log.push(['Ma journée, la veille : les livraisons dans ce qui a été fait, le samedi 12 (le château, ses flyers et son affiche) ; la tournée, toujours', a.includes('Château des Tourelles') && a.includes('flyers et l\'affiche des portes ouvertes, donnés au propriétaire') && a.includes('samedi 12 décembre') && a.includes('C-1194') && !document.querySelector('#app [data-a^="rappel:"]')]);
      log.push(['l\'affiche et les flyers toujours au château', CL.affiche.visible && CL.flyersPoses.visible]);
      document.querySelector('#app').scrollTop = 520; // (ce qui a été fait)
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await capture('veille-bureau');
  await ev(() => CL.jeu.tel.fermer());
  // ce que ça coûte : au château, l'affiche et les flyers en vue (le village du château tout créé : dix secondes avant),
  // puis cachés, puis de nouveau en vue (le village vit : ses gens bougent d'une mesure à l'autre)
  const mesures = await ev(() => {
    const C = CL.relief.CHATEAU; CL.jeu.minutes = 10 * 1440 + 11 * 60; CL.teleporter(C.x - 3, C.z - 23, 0.3); CL.step(60 * 10);
    const vu = v => { CL.affiche.visible = v; CL.flyersPoses.visible = v; };
    const a = CL.bench(120); vu(false); const b = CL.bench(120); vu(true); const c = CL.bench(120);
    return [a, b, c];
  });
  console.log('au château, avec l\'affiche et les flyers : ' + mesures[0] + '\nsans : ' + mesures[1] + '\navec, de nouveau : ' + mesures[2]);
}

if (scenario === 'lendemain') {
  // La veille et le lendemain des portes ouvertes (mission 4 ; Teddy, 28/11/2026 : « on va ranger le parvis, et tout ce qui
  // dépasse. ça reviendra le lendemain où il faudra rendre le matos et faire les stats ») : les invitations par l'API, la
  // veille entière (veille4), le jour J abrégé (dix tickets encaissés par l'API, cinq invités servis : gagnée ; le scénario
  // portes le joue en vrai), la nuit ; le lendemain : le parvis revenu (les ouvriers aussi), le décor et la banderole
  // rangés, le matériel démonté sur la remorque au bord de l'allée, Marc à côté ; les statistiques au bureau du chai
  // (l'icône de Vitisoft), le merci ; Marc attelle ; à la mairie, l'agent municipal reprend la palette au chariot élévateur,
  // on reste au volant, et il remercie ; bouclé (la facture de dégustation faite au bureau, après le merci) ; le tas rentré
  // quand on s'éloigne ; la nuit d'après, la remorque rangée ; la sauvegarde et la reprise (le
  // lendemain au milieu ; une vieille partie au supplément du jour J, 'stats').
  await ev(PRE4);
  let r = await ev(() => {
    const J = CL.jeu, Q = CL.portes, log = [];
    try {
      CL.jouer(); CL.step(30); CL.versMission4(); CL.step(60 * 6);
      Q.filtrer('categorie', 'particulier'); Q.filtrer('zone', 'region'); Q.rechercher(); Q.ouvrirCampagne(); Q.envoyerEmail(); Q.envoyerSms(); Q.envoyerCourrier(); Q.activerRelances(); CL.step(10);
      Q.livrerTout(); CL.step(10); // (les trois livraisons du jour, faites d'un coup : le scénario livraisons les joue en vrai)
      log.push(['les invitations parties, les livraisons faites : rentrer dormir, une semaine passe', Q.etape === 'semaine']);
      CL.dormir(); CL.step(60 * 4);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await veille4(ev, capture, ok);
  r = await ev(() => {
    const J = CL.jeu, Q = CL.portes, L = J.lieux, log = [], T = T4, F = CL.fete, V = CL.visiteurs;
    try {
      CL.teleporter(-99, -57, 0); CL.step(3); CL.dormir(); CL.step(60 * 3);
      log.push([`le jour J : le parvis toujours rangé, personne n'y travaille, le décor en place, le chien sur sa couverture (fete), le tracteur et la remorque au hangar`, Q.etape === 'traiteur' && F.etat === 'range' && F.nMeubles === L.portesOuvertes.meubles.ordre.length && CL.parvis.ouvriers.every(o => !o.present) && CL.chien.fete
        && Math.hypot(CL.vehicule('tracteur').p.pos.x - L.tracteur.x, CL.vehicule('tracteur').p.pos.z - L.tracteur.z) < 1 && Math.hypot(J.remorque.ici.x - L.remorque.range.x, J.remorque.ici.z - L.remorque.range.z) < 0.5]);
      // le jour J abrégé : dix tickets (encaisser, comme la caisse le ferait), cinq invités servis
      Q.plateaux = 'buffet'; Q.portable = 'pose'; Q.caisse.ouverte = true; J.portesMonde.voir();
      const s0 = V.servi, c0 = V.comptoir; V.servi = () => {}; V.comptoir = { def: {} };
      for (let i = 0; i < 10; i++) { const C = Q.clientCaisse; Q.encaisser({ lignes: C.achats.map(l => l.slice()), remise: C.remise || 0, paiement: C.paiement, percu: C.percu, ticket: C.ticket }); }
      V.servi = s0; V.comptoir = c0;
      Q.releve = true; Q.aller('degustation'); Q.servis0 = 5; CL.step(30);
      log.push([`dix tickets, cinq invités servis : gagnée (${Q.caisse.tickets.length} tickets)`, Q.caisse.tickets.length === 10 && Q.etape === 'fin' && CL.SAUVE.gagnees.portes === true]);
      CL.step(60 * 7); document.querySelector('#continuer').click(); CL.step(5); CL.finirGeste(); CL.step(10); // (la soirée : le temps saute)
      J.pc.ouvrir('vitisoft'); J.pc.lancer('vitisoft'); J.pc.voir('statistiques'); J.pc.afficher(); CL.step(2);
      log.push(['le jour J, Vitisoft : les statistiques, demain matin', document.querySelector('#pc-ecran').textContent.includes('demain matin') && !Q.statsVues]);
      J.pc.fermer(); J.pc.vue = 'accueil';
      // une vieille partie, au supplément du jour J (avant ce lot : l'étape 'stats') : gardée pour la reprise, plus bas
      { const P = CL.sauver(); window.VIEILLE = P && JSON.parse(JSON.stringify(P)); if (window.VIEILLE) { window.VIEILLE.etat.etape = 'stats'; delete window.VIEILLE.etat.rangee; } }
      J.minutes = 11 * 1440 + 19 * 60 + 40; CL.step(5);
      // (ce qui se dit, dans l'ordre)
      const H = J.hud, d0 = H.dire.bind(H); window.DITS = [];
      H.dire = (l, f) => { for (const x of l) DITS.push((x.qui ? x.qui + ': ' : '') + x.txt); return d0(l, f); };
      CL.teleporter(-99, -57, 0); CL.step(3); CL.dormir(); CL.step(60 * 3);
      const R = J.remorque, marc = CL.gens3.liste[2], ag = CL.gens4.liste[0], ban = CL.monde.parvis4.banderole.morceaux[0], pa = ban.m.geometry.attributes.position.array, i0 = ban.i0 * 3;
      const banCachee = Math.abs(pa[i0] - pa[i0 + 3]) + Math.abs(pa[i0 + 1] - pa[i0 + 7]) < 1e-6;
      log.push([`le lendemain, dimanche 20 décembre, 7 h : le décor et la banderole rangés, le parvis revenu (ses objets, leurs boîtes, le coin rangé du chai vide), le chien libre ; le matériel démonté, sanglé sur sa palette, sur la remorque au bord de l'allée, Marc à côté ; l'agent municipal sur la place, le chariot de la mairie garé, la place de la palette libre (objectif : ${T.obj()})`,
        Q.etape === 'lendemain' && Q.materiel === 'demonte' && Math.floor(J.minutes / 1440) === 12 && F.nMeubles === 0 && banCachee && F.etat === 'normal' && Object.values(F.objVu).every(Boolean)
        && Object.values(CL.monde.parvis4.objets).every(O => O.boites.every(b => CL.col.boites.includes(b))) && F.coinP.nVu === 0 && !CL.chien.fete && !CL.parvis.cache
        && Math.hypot(R.ici.x - L.remorque.x, R.ici.z - L.remorque.z) < 0.5 && CL.mRem.materiel.userData.plages.nVu === 18 && marc.etat === 'dehors' && Math.hypot(marc.p.pos.x - R.ici.x, marc.p.pos.z - R.ici.z) < 4
        && ag.etat === 'dehors' && ag.p.m.groupe.visible && T.mairie('lendemain') && CL.monde.portableBureau.visible && T.obj().includes('mairie') && T.obj().includes('statistiques') && Q.cible === L.pc]);
      // Marc attend l'annonce du jour ; sa phrase suit l'ordre guidé (les chiffres au bureau, puis le tracteur) ; il tutoie
      for (let n = 0; n < 60 * 20 && !DITS.some(x => x.startsWith('Marc: Tout est chargé')); n++) CL.step(1);
      const iA = DITS.findIndex(x => x.includes('Le lendemain des portes ouvertes')), iM = DITS.findIndex(x => x.startsWith('Marc: Tout est chargé'));
      log.push([`le lendemain : l'annonce du jour d'abord, puis Marc (« ${DITS[iM]} »), qui renvoie d'abord au bureau (la balise : le bureau du chai)`, iA >= 0 && iM > iA && DITS[iM].includes('Quand tu auras regardé tes chiffres au bureau') && Q.cible === L.pc]);
      // (Marc a tenu la caisse jusqu'à 21 h : ses tickets, à la fermeture ou au réveil ; mission4.js, comblerMarc)
      log.push([`Marc a encaissé jusqu'à 21 h : ${Q.nMarc} factures à lui, à la suite des nôtres (F-2026-0144...), à la fermeture`, Q.nMarc >= 20 && Q.caisse.tickets.length === 10 + Q.nMarc && Q.caisse.tickets[10].par === 'marc' && Q.caisse.tickets[10].n === 11]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await ev(() => { CL.step(60 * 4); CL.photo(-87, 6.5, -37, -79, 0, -46); CL.step(2); });
  await capture('lendemain-parvis');
  await ev(() => { CL.photo(-83, 5.5, -17, -93, 0.8, -23); CL.step(2); });
  await capture('lendemain-remorque');
  await ev(() => CL.photo());
  // les statistiques, au bureau du chai
  r = await ev(() => {
    const J = CL.jeu, Q = CL.portes, L = J.lieux, log = [], T = T4, B = L.bureau;
    try {
      log.push(['au bureau du chai, assis au portable (revenu à sa place) : l\'icône de Vitisoft mise en évidence', T.entrerBureau() && (() => { CL.teleporter(B.devant.x, B.devant.z, Math.PI / 2); CL.step(3); CL.agir(); CL.finirGeste(); CL.step(3); return J.pc.ouvert && J.pc.conseil === 'vitisoft' && J.appliPC() === 'vitisoft'; })()]);
      J.pc.lancer('vitisoft'); J.pc.afficher(); CL.step(3);
      // (7 h 40, le temps de lire : les ouvriers du parvis arrivent, sans qu'on les voie arriver)
      J.minutes = Math.floor(J.minutes / 1440) * 1440 + 7 * 60 + 40; CL.step(60);
      const e = document.querySelector('#pc-ecran').textContent, st = Q.stats;
      log.push([`Vitisoft s'ouvre sur les statistiques des portes ouvertes : ${st.tickets} tickets (dont ${st.marc} par Marc), ${st.ca} €, panier moyen ${st.panier} € ; vues (objectif : ${T.obj()})`, J.pc.vue === 'statistiques' && e.includes('Factures') && e.includes('Remercier les clients') && Q.statsVues && st.tickets === 10 + st.marc && T.obj().includes('emerciez')
        && !e.includes('Visiteurs') && !e.includes('Invités venus') && e.includes('Bouteilles de vin') && e.includes('Clients ciblés venus acheter') && e.includes('Nouvelles fiches clients') && (!st.marc || e.includes(`dont ${st.marc} par Marc`))]);
      window.CLE = J.minutes;
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await capture('lendemain-stats');
  r = await ev(() => {
    const J = CL.jeu, Q = CL.portes, L = J.lieux, log = [], T = T4;
    try {
      document.querySelector('[data-a="po-merci"]').click(); CL.step(3);
      log.push(['« Remercier les clients » : la fenêtre Brevo, sur le merci', J.pc.fenetre === 'brevo']);
      Q.envoyerMerci(); CL.step(10);
      log.push([`le merci parti ; au bureau, la suite : la facture de dégustation (objectif : ${T.obj()})`, Q.merci && Q.degustAFaire && T.obj().includes('dégustation')]);
      // la facture de dégustation (le banc portesordi la joue en détail) : l'icône Caisse, la feuille du bar, le guide jusqu'à A4
      J.pc.fenetre = null; J.pc.afficher(); document.querySelector('#pc [data-a="lancer:caisse"]').click(); CL.step(2);
      let k = 0;
      for (; k < 30 && !Q.degust.facture; k++) { const g = document.querySelector('#pc .guide'); if (!g) break; g.click(); CL.step(1); }
      log.push([`la facture de dégustation : les ${Q.nBouteilles} bouteilles de la feuille du bar, sorties sur une seule facture (${k} touches, ${Q.degust.facture && Q.numero(Q.degust.facture.n)})`, !!Q.degust.facture && Q.degust.facture.lignes.length === 5 && Q.degust.facture.n === Q.caisse.tickets.length + 1]);
      CL.step(60 * 5);
      log.push([`le merci parti, la dégustation sortie ; reste le matériel (objectif : ${T.obj()})`, Q.merci && Q.etape === 'lendemain' && T.obj().includes('tracteur') && J.pc.ecran === 'bureau']);
      log.push(['la partie s\'enregistre (le lendemain, le merci parti, la dégustation sortie, le matériel pas encore rendu)', (() => { const P = CL.sauver(); window.MILIEU = P && JSON.parse(JSON.stringify(P)); return P && P.etat.etape === 'lendemain' && P.etat.materiel === 'demonte' && P.etat.merci && !!P.etat.degust.facture; })()]);
      J.pc.lever(); CL.step(120); CL.finirGeste();
      log.push(['sorti du bureau : la balise sur le tracteur', T.sortirBureau() && (CL.step(10), J.guide && J.guide.v.genre === 'tracteur')]);
      // (le lendemain du samedi des portes ouvertes est un dimanche : les ouvriers du parvis ne travaillent pas ; outils.js, le calendrier)
      log.push(['ce dimanche, les ouvriers du parvis ne travaillent pas (le parvis est revenu, eux restent chez eux)', J.minutes % 1440 >= 450 && CL.parvis.ouvriers.every(o => !o.present)]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  r = await ev(() => {
    const J = CL.jeu, Q = CL.portes, L = J.lieux, P4 = L.portesOuvertes, log = [], T = T4, R = J.remorque, ag = CL.gens4.liste[0];
    try {
      T.monterDans('tracteur'); CL.teleporter(-90, -9, 0); CL.step(30);
      log.push(['en tracteur devant le timon : Marc attelle', J.gestes.actif && Q.occupe]);
      for (let n = 0; n < 4000 && J.gestes.actif; n++) CL.step(1);
      CL.step(10);
      log.push([`attelée ; la balise : la mairie (objectif : ${T.obj()})`, R.attelee && Q.attelee && Q.cible === P4.mairie && T.obj().includes('mairie')]);
      T.degager();
      // (un cycliste du bourg devant le tracteur, sur la boucle, à 30 m de la mairie : la conduite assistée le suit sans le
      // doubler ; avant, elle s'arrêtait en plein dépassement, décalée vers la palette, la remorque trop près pour le chariot
      // de la mairie, et ne repartait plus : JOURNAL, lot 45, tombé deux fois sur huit sous la charge)
      let velo = null;
      const a = T.rouler(() => {
        const p = CL.tr.pos, V = CL.velos;
        if (!velo && p.x > 70 && p.x < 92 && p.z < -45 && Math.hypot(p.x - P4.mairie.x, p.z - P4.mairie.z) < 30) {
          velo = V.liste.find(c => c.def.chemin === 'bourg' && c.actif && c.etat === 'roule') || true;
          if (velo !== true) { velo.s = velo.ch.projeter(p.x + Math.sin(CL.tr.h) * 6, p.z + Math.cos(CL.tr.h) * 6); V.placer(velo); velo.v = velo.vc; }
        }
        return J.gestes.actif && Q.occupe;
      });
      const zR = CL.attelage.pos.z;
      CL.step(10);
      log.push([`en conduite assistée jusqu'à la mairie (${a.t} s, arrêté en ${a.x}, ${a.z}${velo && velo !== true ? ', derrière un cycliste' : ''} ; la remorque en z = ${zR.toFixed(2)}, -53,3 sans cycliste) : aucun choc, la remorque ne bute pas (${a.chocs}, ${a.butees}) ; l'agent municipal va reprendre la palette au chariot (objectif : ${T.obj()})`, a.ok && a.butees === 0 && ag.etat === 'range' && T.obj().includes('chariot') && Math.abs(zR + 53.3) < 0.5]);
      // le voyage du chariot, jusqu'à ce que la palette repasse au-dessus du plateau
      T.levageDebut(); T.levage(T.auDessus);
      log.push([`la palette dans les fourches, au-dessus du plateau (${CL.fete.lev ? 'étape ' + CL.fete.lev.i : 'pas de voyage : ' + CL.fete.possible(-1).raison})`, T.auDessus(CL.fete.lev)]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await capture('lendemain-chariot');
  await ev(() => { const L = CL.fete.lev; if (L) { CL.photo(L.x - 4.6, 2.5, L.z - 2.4, L.x, 1.0, L.z + 1.8); CL.step(1); } });
  await capture('lendemain-chariot-pres');
  await ev(() => CL.photo());
  r = await ev(() => {
    const J = CL.jeu, Q = CL.portes, L = J.lieux, log = [], T = T4, F = CL.fete, cm = F.cm, S = L.portesOuvertes.materiel;
    try {
      const W = T.levage();
      CL.step(10);
      const Pr = CL.mRem.materiel.userData.plages;
      log.push([`la palette reprise au chariot élévateur, d'un seul voyage (${W.prises} prise) en ${W.t.toFixed(0)} s, sans descendre du tracteur (${!W.descendu}) ; la ridelle rabattue (${W.ridelle.toFixed(2)}), relevée (${W.fin.toFixed(2)}) ; le chariot ni dans la remorque (${W.dedans}) ni contre le tracteur (${W.pres.toFixed(1)} m) ; la palette au sol devant la mairie, avec sa boîte ; la remorque vide (${Pr.nVu}) ; il remercie ; bouclé (objectif : ${T.obj()})`,
        Q.materiel === 'rendu' && W.prises === 1 && !W.descendu && J.auVolant && W.t < 40 && W.ridelle > 0.99 && W.fin < 0.01 && W.dedans === 0 && W.pres > 3 && W.agent === 'dehors'
        && cm.auSol.visible && !!cm.auSol.userData.boite && Math.hypot(cm.auSol.position.x - S.x, cm.auSol.position.z - S.z) < 0.05 && Pr.nVu === 0 && !CL.mRem.materiel.visible && Q.etape === 'libre' && T.obj().includes('finies')]);
      log.push(['la partie s\'enregistre (bouclée)', (() => { const P = CL.sauver(); return P && P.etat.etape === 'libre' && P.etat.materiel === 'rendu' && P.etat.merci; })()]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await ev(() => { const S = CL.jeu.lieux.portesOuvertes.materiel; CL.photo(S.x - 5.5, 3.2, S.z - 4.5, S.x + 0.5, 0.9, S.z + 2.4); CL.step(2); });
  await capture('lendemain-mairie');
  await ev(() => CL.photo());
  r = await ev(() => {
    const J = CL.jeu, Q = CL.portes, L = J.lieux, log = [], T = T4, ag = CL.gens4.liste[0];
    try {
      CL.step(60 * 5);
      log.push(['l\'agent municipal rentre à la mairie', ag.etat === 'dedans' || (ag.etat === 'range' && ag.gestes.actif)]);
      T.degager();
      CL.teleporter(-60, 10, -Math.PI / 2); CL.step(60 * 2);
      log.push(['loin de la place, la palette et le chariot de la mairie sont rentrés (plus dessinés, plus de boîtes)', T.mairie('rien')]);
      T.descendre(); CL.teleporter(-99, -57, 0); CL.step(3); CL.dormir(); CL.step(60 * 2);
      const R = J.remorque, tr = CL.vehicule('tracteur').p.pos;
      log.push(['la nuit d\'après : la remorque, vide, et le tracteur rangés sous le hangar ; le domaine est à nous', Q.etape === 'libre' && !R.attelee && Math.hypot(R.ici.x - L.remorque.range.x, R.ici.z - L.remorque.range.z) < 0.5 && Math.hypot(tr.x - L.tracteur.x, tr.z - L.tracteur.z) < 1 && CL.fete.etat === 'normal']);
      // (le dimanche, les ouvriers du parvis ne travaillent pas : le lundi, ils parlent encore de la fête ; le mardi, plus)
      const jP = Math.floor(J.minutes / 1440), P = CL.parvis, cleLundi = P.c.cle(P.jour);
      J.minutes += 1440; const cleMardi = P.c.cle(P.jour); J.minutes -= 1440;
      log.push([`le lundi (jour ${jP}, la fête le jour ${Q.jourJ}), les ouvriers du parvis reviennent et parlent de la fête (${cleLundi}) ; le mardi, plus (${cleMardi})`, jP === Q.jourJ + 2 && cleLundi === 'portesApres' && cleMardi === 'libre']);
      // la reprise : le lendemain, au milieu
      CL.SAUVE.enregistrer(window.MILIEU); CL.SAUVE.fige = true;
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  const vieille = await ev(() => window.VIEILLE);
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => window.CL && !document.querySelector('#jouer').disabled, { timeout: 180000 });
  await new Promise(res => setTimeout(res, 1000));
  await ev(PRE4);
  r = await ev(() => {
    const J = CL.jeu, Q = CL.portes, L = J.lieux, log = [], T = T4, F = CL.fete, R = J.remorque, marc = CL.gens3.liste[2];
    try {
      CL.jouer(); CL.step(60);
      log.push([`reprise du lendemain : le parvis revenu, le décor rangé, le matériel sur la remorque au bord de l'allée, Marc à côté, le merci déjà parti, la dégustation sortie (objectif : ${T.obj()})`,
        Q.actif && Q.etape === 'lendemain' && Q.materiel === 'demonte' && Q.merci && !!Q.degust.facture && !Q.degustAFaire && F.etat === 'normal' && F.nMeubles === 0 && CL.mRem.materiel.userData.plages.nVu === 18 && Math.hypot(R.ici.x - L.remorque.x, R.ici.z - L.remorque.z) < 0.5 && marc.etat === 'dehors' && T.obj().includes('tracteur')]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  // une vieille partie : au supplément du jour J ('stats')
  await ev(P => { CL.SAUVE.enregistrer(P); CL.SAUVE.fige = true; }, vieille);
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => window.CL && !document.querySelector('#jouer').disabled, { timeout: 180000 });
  await new Promise(res => setTimeout(res, 1000));
  await ev(PRE4);
  r = await ev(() => {
    const J = CL.jeu, Q = CL.portes, log = [], T = T4, F = CL.fete;
    try {
      CL.jouer(); CL.step(60);
      log.push([`une vieille partie (le supplément du jour J) : reprise le soir de la fête, la cour rangée, le décor en place (étape ${Q.etape})`, Q.actif && Q.etape === 'soiree' && Q.rangee && F.etat === 'range' && F.nMeubles === J.lieux.portesOuvertes.meubles.ordre.length]);
      J.minutes = Math.floor(J.minutes / 1440) * 1440 + 19 * 60 + 40; CL.step(5);
      CL.teleporter(-99, -57, 0); CL.step(3); CL.dormir(); CL.step(60);
      log.push(['la nuit passe : le lendemain, le matériel à rendre et les statistiques', Q.etape === 'lendemain' && Q.materiel === 'demonte' && F.etat === 'normal']);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  // ce que coûte la veille : la cour rangée et installée, de jour (le scénario portes mesure la cour installée)
  const mesures = await ev(() => { CL.teleporter(-86, -47, -0.9); CL.step(30); return CL.bench(120); });
  console.log('le lendemain, la cour revenue : ' + mesures);
}

if (scenario === 'velo') {
  // le vélo du joueur (velos.js : GARES, VeloJoueur, MONTAGE ; Teddy, 28/11/2026) : prendre un vélo garé (il disparaît du
  // décor, sa boîte avec), le relever, l'enfourcher, pédaler (les pieds sur les pédales), tourner (il penche), freiner
  // (pied à terre), descendre (la béquille ; couché, sans béquille), le reprendre ; emprunter le vélo d'un cycliste arrêté
  // (il s'en va à pied, revient plus loin sur un autre) ; un vélo tombé se pousse en voiture (on n'est pas bloqué, la
  // conduite assistée non plus) ; un vélo laissé aussi ; le phare la nuit ; ce que ça coûte
  const etape = async (nom, f, ...a) => { const r = await ev(f, ...a).catch(e => [['scénario interrompu (' + nom + ') : ' + e.message, false]]); for (const [msg, c] of r) ok(c, msg); };
  await ev(() => { CL.jouer(); CL.step(120); });
  // 1. un vélo garé seul, contre un mur (à l'épicerie) : on le prend, il disparaît du décor
  await etape('garé', () => {
    const log = [], J = CL.jeu, V3 = CL.camera.position.constructor;
    const G = CL.gares.find(g => g.genre === 'ville' && g.mur), co = Math.cos(G.h), si = Math.sin(G.h);
    // (du côté libre : le mur est à sa gauche)
    CL.teleporter(G.x - co * 0.75, G.z + si * 0.75, G.h); CL.step(3);
    const vp = CL.veloProche;
    log.push([`un vélo garé contre un mur, « Prendre le vélo » à côté (${G.genre})`, !!vp && vp.gare === G]);
    const ix = G.maillage.geometry.index.array, avant = new Set(ix.subarray(G.i0, G.i0 + G.n)).size > 100;
    CL.agir(); CL.finirGeste();
    const veh = J.veh, vide = Array.from(ix.subarray(G.i0, G.i0 + G.n)).every(i => i === ix[G.i0]);
    const libre = !CL.col.boites.includes(G.boite);
    log.push([`pris : effacé du décor (${G.n} sommets, plus aucun triangle), sa boîte retirée, un vélo qui roule à sa place`, avant && vide && libre && G.pris && J.auVolant && veh.genre === 'velo']);
    log.push([`en selle : relevé (penche ${veh.p.incl.toFixed(2)}), béquille repliée, la selle à sa hauteur (${veh.p.selleE.toFixed(2)})`, Math.abs(veh.p.incl - 0.12) < 0.06 && veh.p.beq === 0 && veh.p.selleE > 0.05 && J.joueur.velo === veh.p.Vp]);
    // la mission à vélo : le chèque de l'épicerie (on descend, on va au comptoir, on remonte en selle)
    {
      const q = s => document.querySelector(s), T = J.tel, m = CL.mission, a = J.lieux.arrets.epicerie;
      CL.step(140); q('#poche').click(); q('[data-a="ouvrir:bureau"]').click(); q('[data-a="cheque"]').click(); T.fermer(); CL.step(5);
      CL.teleporter(a.x - 3, a.z, Math.PI / 2); CL.step(30);
      for (let n = 0; n < 4000 && CL.jeu.gestes.actif; n++) CL.step(1);
      CL.step(5);
      log.push([`à vélo, le chèque de l'épicerie : descendu, au comptoir, remonté en selle (${m.retardataire.statut})`, m.retardataire.statut === 'recupere' && J.auVolant && J.veh === veh]);
    }
    // 2. pédaler sur la départementale (vers l'est), les pieds sur les pédales
    CL.teleporter(30, 12.4, Math.PI / 2); CL.step(2);
    const tr = CL.tr, ct = CL.ctrl, x0 = tr.pos.x;
    ct.ky = -1; ct.kx = 0;
    let pire = 0, n = 0, vmax = 0;
    for (let k = 0; k < 60 * 6; k++) {
      CL.step(1); vmax = Math.max(vmax, tr.v);
      if (k > 90 && k % 4 === 0) {
        CL.scene.updateMatrixWorld();
        for (const [pied, pedale] of [[12, 5], [15, 6]]) {
          const b = J.joueur.m.os[pied].localToWorld(new V3(0, -0.08, 0.11)), p = tr.m.os[pedale].getWorldPosition(new V3()); p.y += 0.016;
          pire = Math.max(pire, b.distanceTo(p)); n++;
        }
      }
    }
    { const s = Math.sin(tr.h), c = Math.cos(tr.h); CL.photo(tr.pos.x + s * 2.5 + c * 2.2, tr.pos.y + 1.3, tr.pos.z + c * 2.5 - s * 2.2, tr.pos.x, tr.pos.y + 0.8, tr.pos.z); }
    log.push([`on pédale : ${vmax.toFixed(1)} m/s au plus (vélo de ville), ${(tr.pos.x - x0).toFixed(0)} m en 6 s, les pieds sur les pédales (${n} mesures, au pire ${(pire * 100).toFixed(1)} cm), le pédalier tourne`, vmax > 5 && vmax < 7.5 && tr.pos.x - x0 > 20 && pire < 0.05 && n > 100]);
    return log;
  });
  await capture('velo-roule');
  await etape('tourner', () => {
    const log = [], J = CL.jeu, tr = CL.tr, ct = CL.ctrl, veh = J.veh; CL.photo();
    // 3. tourner : il penche dans le virage ; freiner : pied à terre
    const h0 = tr.h; let pench = 0;
    ct.kx = 1; for (let k = 0; k < 50; k++) { CL.step(1); pench = Math.max(pench, Math.abs(tr.incl)); }
    ct.kx = 0; ct.ky = 1; for (let k = 0; k < 60 * 3 && tr.v > 0.05; k++) CL.step(1); ct.ky = 0; CL.step(40);
    log.push([`il tourne (${(Math.abs(h0 - tr.h) * 57).toFixed(0)}°) en penchant (${(pench * 57).toFixed(0)}°) ; freiné, arrêté pied à terre`, Math.abs(h0 - tr.h) > 0.3 && pench > 0.1 && Math.abs(tr.v) < 0.05 && tr.pied > 0.9]);
    // 4. descendre : sur sa béquille ; le reprendre
    CL.agir(); CL.finirGeste();
    log.push([`descendu : debout à côté (${Math.hypot(J.joueur.pos.x - tr.pos.x, J.joueur.pos.z - tr.pos.z).toFixed(2)} m), le vélo sur sa béquille (penche ${tr.incl.toFixed(2)})`, !J.auVolant && tr.beq > 0.99 && Math.abs(tr.incl - 0.1) < 0.02 && !J.joueur.assis && Math.hypot(J.joueur.pos.x - tr.pos.x, J.joueur.pos.z - tr.pos.z) < 1.2]);
    CL.step(10);
    const mv = CL.veloProche, et = document.querySelector('.action:not([hidden])');
    CL.agir(); CL.finirGeste();
    log.push([`repris (« ${et ? et.textContent : '?'} »), en selle`, J.auVolant && J.veh === veh]);
    CL.agir(); CL.finirGeste();
    return log;
  });
  await capture('velo-bequille');
  // 5. un vélo de course (pas de béquille), dans un range-vélos : descendu, on le couche sur le côté
  await etape('course', () => {
    const log = [], J = CL.jeu;
    const G = CL.gares.find(g => !g.pris && (g.genre === 'course' || g.genre === 'vtt')), co = Math.cos(G.h), si = Math.sin(G.h);
    CL.teleporter(G.x + co * 0.7, G.z - si * 0.7, G.h); CL.step(3);
    if (CL.veloProche?.gare !== G) CL.teleporter(G.x - co * 0.7, G.z + si * 0.7, G.h), CL.step(3);
    CL.agir(); CL.finirGeste();
    const veh = J.veh, ok1 = J.auVolant && veh.genre === 'velo' && veh.m.genre === G.genre;
    const ct = CL.ctrl; ct.ky = -1; CL.step(120); ct.ky = 1; CL.step(150); ct.ky = 0; CL.step(20);
    CL.agir(); CL.finirGeste();
    log.push([`un ${G.genre === 'vtt' ? 'VTT' : 'vélo de course'} pris dans un range-vélos, roulé, laissé couché sur le côté (penche ${veh.p.incl.toFixed(2)})`, ok1 && !J.auVolant && Math.abs(Math.abs(veh.p.incl) - 1.36) < 0.02 && veh.p.couche !== 0]);
    CL.photo(veh.p.pos.x + 2.2, veh.p.pos.y + 1.6, veh.p.pos.z + 2.2, veh.p.pos.x, veh.p.pos.y + 0.3, veh.p.pos.z);
    return log;
  });
  await capture('velo-couche');
  // 6. un vélo laissé, le van le pousse : il tombe, glisse, le van n'est pas arrêté
  await etape('pousse-laisse', () => {
    const log = [], J = CL.jeu; CL.photo();
    const b = CL.velosJ[0].p, van = CL.vehicule('van');
    // le vélo au milieu de la cour du domaine, debout sur sa béquille
    b.placer(-95, -45, 0); b.poser({ incl: 0.1, braq: 0.25, roue: 0, mani: 0, selleE: 0.1 }); b.beq = 1; b.sync(0, 0);
    CL.remonter('van'); CL.teleporter(-95, -58, 0); CL.step(2);
    const tr = CL.tr, ct = CL.ctrl, x0 = b.pos.x, z0 = b.pos.z; ct.ky = -1;
    let vmin = 99, passe = false;
    for (let k = 0; k < 60 * 6 && !passe; k++) { CL.step(1); if (tr.pos.z > -50) vmin = Math.min(vmin, tr.v); if (tr.pos.z > -40) passe = true; }
    ct.ky = 1; CL.step(90); ct.ky = 0;
    for (let k = 0; k < 200 && b.bouge; k++) CL.step(1);
    log.push([`un vélo laissé dans la cour, le van le pousse : il tombe (${b.couche ? 'couché' : 'debout'}), glisse de ${Math.hypot(b.pos.x - x0, b.pos.z - z0).toFixed(1)} m ; le van passe (au plus lent ${vmin.toFixed(1)} m/s)`, passe && vmin > 1.5 && b.couche !== 0 && Math.hypot(b.pos.x - x0, b.pos.z - z0) > 1 && !b.bouge]);
    CL.agir(); CL.finirGeste();
    return log;
  });
  // 7. un cycliste tombé : son vélo par terre, le van le pousse sans être bloqué ; la conduite assistée passe au pas
  await etape('pousse-cycliste', () => {
    const log = [], J = CL.jeu, V = CL.velos, C = V.cyclistes;
    for (const w of CL.voitures()) w.x = w.sens > 0 ? -330 : 330;
    const c = C[1], suivre = n => { for (let k = 0; k < n; k++) { CL.photo(c.x + 3, c.y + 2, c.z + 3, c.x, c.y, c.z); CL.step(1); } };
    suivre(30);
    CL.remonter('van');
    const tr = CL.tr, ct = CL.ctrl;
    // il tombe (il a sauté de côté) : le vélo couché au milieu de la route, devant le van
    V.sauter(c, 0, -1, tr); for (let k = 0; k < 90; k++) suivre(1);
    c.sz = 11.2; c.sx = Math.max(-100, Math.min(c.sx, 20)); c.p.placer(c.sx, 13.8, 0);
    const bx = c.sx, bz = c.sz;
    CL.teleporter(bx - 14, 11.4, Math.PI / 2); CL.step(2);
    ct.ky = -1; let vmin = 99, passe = false, n = 0;
    for (let k = 0; k < 60 * 6 && !passe; k++) { CL.step(1); if (tr.pos.x > bx - 6) vmin = Math.min(vmin, tr.v); if (tr.pos.x > bx + 6) passe = true; }
    ct.ky = 1; for (let k = 0; k < 120 && tr.v > 0.2; k++) CL.step(1); ct.ky = 0; CL.step(10);
    const d = Math.hypot(c.sx - bx, c.sz - bz);
    log.push([`un cycliste tombé, son vélo couché sur la route : le van le pousse (${d.toFixed(1)} m) et passe (au plus lent ${vmin.toFixed(1)} m/s) ; personne n'est touché (${c.touches || 0})`, passe && vmin > 1.5 && d > 1 && !(c.touches > 0)]);
    // la conduite assistée : un autre vélo couché sur son chemin, elle ne s'arrête pas pour lui
    for (let k = 0; k < 60 * 20 && c.etat !== 'roule'; k++) CL.step(1);
    V.sauter(c, 0, -1, tr); for (let k = 0; k < 60; k++) CL.step(1);
    c.sz = 8.6; c.sx = Math.max(-60, Math.min(c.sx, 20)); c.p.placer(c.sx, 5.8, 0); // (dans la file de la conduite assistée, vers l'ouest)
    CL.mission.etape = 'retour'; CL.mission.itin = null;
    CL.teleporter(c.sx + 30, 8.4, -Math.PI / 2); CL.step(2);
    ct.id = 1; ct.jx = 0; ct.jy = 0;
    let passeA = false, vminA = 99; const bx2 = c.sx;
    for (let k = 0; k < 60 * 25 && !passeA; k++) { CL.step(1); if (Math.abs(tr.pos.x - bx2) < 8) vminA = Math.min(vminA, tr.v); if (tr.pos.x < bx2 - 8) passeA = true; }
    ct.id = null; ct.ky = 1; for (let k = 0; k < 200 && Math.abs(tr.v) > 0.2; k++) CL.step(1); ct.ky = 0; CL.step(5);
    log.push([`la conduite assistée ne reste pas derrière un vélo couché : elle le contourne, ou le pousse au pas (au plus lent ${vminA.toFixed(1)} m/s)`, passeA && vminA > 0.8 && vminA < 90]);
    CL.agir(); CL.finirGeste();
    return log;
  });
  // 8. le vélo d'un cycliste : arrêté devant nous, il nous le prête et s'en va à pied ; il revient plus loin sur un autre
  await etape('emprunt', () => {
    const log = [], J = CL.jeu, V = CL.velos, C = V.cyclistes;
    for (const w of CL.voitures()) w.x = w.sens > 0 ? -330 : 330;
    const c = C.find(x => x.actif && x.vu !== undefined && x.genre !== 'enfant' && !x.def.suit && x.def.chemin === 'ouest') || C[2];
    for (let k = 0; k < 60 && !(c.vu && c.etat === 'roule'); k++) { CL.photo(c.x + 4, c.y + 2, c.z + 4, c.x, c.y, c.z); CL.step(1); }
    CL.teleporter(c.x + Math.sin(c.h) * 9, c.z + Math.cos(c.h) * 9, c.h + Math.PI); CL.step(1);
    let vp = null;
    for (let k = 0; k < 60 * 12 && !vp; k++) { CL.photo(c.x + 4, c.y + 2, c.z + 4, c.x, c.y, c.z); CL.step(1); const q = CL.veloProche; if (q && q.cycliste === c) vp = q; else if (k % 30 === 0 && Math.hypot(J.joueur.pos.x - c.x, J.joueur.pos.z - c.z) > 2.2) CL.teleporter(c.x + Math.sin(c.h) * 1.9, c.z + Math.cos(c.h) * 1.9, c.h + Math.PI); }
    log.push([`un cycliste arrêté devant nous : « Emprunter le vélo »`, !!vp]);
    if (!vp) return log;
    const m = c.m;
    CL.agir(); CL.finirGeste();
    log.push([`il nous le prête : on roule sur son vélo (le même), lui s'en va à pied`, J.auVolant && J.veh.m === m && c.prete === 1 && !c.m]);
    const ct = CL.ctrl; ct.ky = -1; CL.step(90); ct.ky = 0;
    const p0 = { x: c.p.pos.x, z: c.p.pos.z }; CL.step(240);
    log.push([`il marche (${Math.hypot(c.p.pos.x - p0.x, c.p.pos.z - p0.z).toFixed(1)} m en 4 s ; bloqué, il se rapproche de la route)`, Math.hypot(c.p.pos.x - p0.x, c.p.pos.z - p0.z) > 2]);
    // loin et hors de la vue : il revient sur un autre vélo, plus loin
    CL.teleporter(-150, 10, Math.PI / 2); CL.photo(-150, 3, 10, -140, 1, 10); CL.step(400); CL.photo();
    log.push([`hors de la vue, il revient plus loin sur son chemin (il roule)`, c.prete === 0 && c.etat === 'roule']);
    let refait = false;
    for (let k = 0; k < 60 * 40 && !refait; k++) { CL.photo(c.x + 5, c.y + 3, c.z + 5, c.x, c.y, c.z); CL.step(1); refait = !!c.m && c.vu && c.p.m.groupe.parent === c.m.incline; }
    log.push([`un autre vélo pour lui, de près, et il est dessus`, refait]);
    CL.photo();
    return log;
  });
  // 8 bis. les chocs (chocs.js, 02/12/2026 : le vélo monté est un corps de 100 kg ; velos.js : VeloJoueur.heurte, reagir) :
  // contre le flanc d'une voiture garée du parking du domaine, à 1,6, 3,5 et 6,5 m/s : il rebondit (ce qui revient de la
  // vitesse d'approche), la voiture ne bouge pas (ni lâchée ni poussée), le vélo jamais dedans ; pied à terre au-delà de
  // 2,2 m/s ; au-delà de 5, il se couche avec son cycliste, qui se relève en râlant (les bulles), et l'on repart ; une
  // voiture de la départementale arrive par derrière : elle freine pour lui ; une voiture lancée qui n'a pas freiné (sa
  // vitesse imposée) le pousse et l'écarte, sans être lâchée (elle freine, klaxonne) ; captures (couché contre la voiture,
  // relevé)
  await etape('chocs', () => {
    const log = [], J = CL.jeu, ct = CL.ctrl;
    if (!(J.auVolant && J.veh.genre === 'velo')) { const G = CL.gares.find(g => !g.pris && g.genre === 'ville'); CL.teleporter(G.x + Math.cos(G.h) * 0.7, G.z - Math.sin(G.h) * 0.7, G.h); CL.step(3); CL.agir(); CL.finirGeste(); }
    if (!(J.auVolant && J.veh.genre === 'velo')) return [['à vélo, pour les chocs', false]];
    for (const c of CL.velos.cyclistes) if (c.etat === 'roule') { c.actif = c.present = false; c.x = c.z = 1e5; if (c.m) c.m.groupe.visible = false; }
    J.minutes = Math.floor(J.minutes / 1440) * 1440 + 11 * 60; CL.step(2);
    const tr = CL.tr, g = CL.GAREES[0], lx = Math.cos(g.h), lz = -Math.sin(g.h), hb = Math.atan2(-lx, -lz);
    // (de combien la boîte du vélo, 0,6 x 1,8 m, entre dans celle d'un corps c : ses quatre coins, le milieu de ses deux
    // bouts ; négatif : à distance)
    const dans = c => {
      if (!c) return -9;
      const s = Math.sin(c.h), k = Math.cos(c.h), fx = Math.sin(tr.h), fz = Math.cos(tr.h), b = tr.corps || { hl: 0.9, hw: 0.3 };
      let pire = -9;
      for (const [l, t] of [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0]]) {
        const x = tr.pos.x + fx * l * b.hl + fz * t * b.hw, z = tr.pos.z + fz * l * b.hl - fx * t * b.hw, dx = x - c.x, dz = z - c.z, lo = dx * s + dz * k, la = dx * k - dz * s;
        pire = Math.max(pire, Math.min(c.hl - Math.abs(lo), c.hw - Math.abs(la)));
      }
      return pire;
    };
    const bulles = L => { for (const e of document.querySelectorAll('.etiquette.bulle:not([hidden])')) if (!L.includes(e.textContent)) L.push(e.textContent); };
    // le vélo lancé vers le flanc de la voiture garée, tenu à v jusqu'au choc, puis lâché
    const contre = v => {
      CL.teleporter(g.x + lx * 3.4, g.z + lz * 3.4, hb); CL.step(2);
      const T = CL.chocs.trace = [], g0 = { x: g.x, z: g.z }, R = { v, vn: 0, retour: 0, pire: -9, tombe: 0, pied: 0, incl: 0, fin: 9, dits: [], nan: false };
      for (let k = 0; k < 200; k++) {
        ct.id = null; ct.kx = 0; ct.ky = T.length ? 0 : -1; if (!T.length) tr.v = v;
        CL.step(1);
        if (T.length && !R.vn) R.vn = -T[0].vn;
        if (T.length) R.retour = Math.min(R.retour, tr.v);
        R.pire = Math.max(R.pire, dans(g.corps)); R.incl = Math.max(R.incl, Math.abs(tr.incl));
        if (tr.tombe > 0) R.tombe++; else if (R.tombe && R.fin === 9) R.fin = k / 60;
        if (tr.tPied > 0) R.pied++;
        if (!Number.isFinite(tr.pos.x + tr.pos.z + tr.h + tr.v)) R.nan = true;
        bulles(R.dits);
      }
      R.dg = Math.hypot(g.x - g0.x, g.z - g0.z); R.lachee = !!g.orig || (g.corps && g.corps.mode !== 'pose');
      return R;
    };
    const f = x => x.toFixed(2), dire = R => `à ${R.v} m/s contre une voiture garée (approche ${f(R.vn)} m/s) : il rebondit (${f(R.retour)} m/s), la voiture ne bouge pas (${(R.dg * 100).toFixed(1)} cm, ${R.lachee ? 'lâchée' : 'pas lâchée'}), le vélo dedans au pire ${(R.pire * 100).toFixed(1)} cm`;
    const r1 = contre(1.6), r2 = contre(3.5), r3 = contre(6.5);
    const propre = R => R.vn > 0 && R.retour < -0.2 && R.dg < 0.005 && !R.lachee && R.pire < 0.03 && !R.nan;
    log.push([dire(r1) + ` ; une touchette : ni pied à terre (${r1.pied}) ni chute (${r1.tombe})`, propre(r1) && !r1.pied && !r1.tombe]);
    log.push([dire(r2) + ` ; pied à terre (${(r2.pied / 60).toFixed(1)} s), sans chute, une bulle (${r2.dits.join(' / ')})`, propre(r2) && r2.pied > 20 && !r2.tombe && r2.dits.length >= 1]);
    log.push([dire(r3) + ` ; il se couche avec son cycliste (penché à ${(r3.incl * 57).toFixed(0)} degrés), se relève au bout de ${f(r3.fin)} s en râlant (${r3.dits.join(' / ')})`, propre(r3) && r3.incl > 1.2 && r3.fin < 2.6 && r3.dits.length >= 2]);
    // et l'on repart (le nez contre la voiture : en reculant des pieds, puis en pédalant, tourné de l'autre côté)
    { const fin = !tr.tombe && tr.tPied <= 0; ct.ky = 1; for (let k = 0; k < 60; k++) CL.step(1); const vr = tr.v;
      ct.ky = -1; ct.kx = 1; for (let k = 0; k < 90; k++) CL.step(1); ct.kx = 0; for (let k = 0; k < 60; k++) CL.step(1); const v = tr.v; ct.ky = 1; CL.step(60); ct.ky = 0;
      log.push([`relevé, on repart : on recule des pieds (${f(vr)} m/s), puis on pédale (${f(v)} m/s)`, fin && vr < -0.3 && v > 1.5 && J.auVolant && !tr.tombe]); }
    // une voiture de la départementale arrive par derrière, le vélo arrêté dans sa file : elle freine pour lui
    {
      const V = CL.voitures(), v = V.find(w => w.sens > 0) || V[0];
      V.forEach((w, i) => { if (w !== v) w.x = 300 + i * 15; });
      if (v.corps && v.corps.mode !== 'mene') CL.chocs.oublier(v.corps);
      CL.teleporter(-60, v.zVoie, v.sens > 0 ? Math.PI / 2 : -Math.PI / 2); CL.step(2); tr.v = 0;
      v.rattacher(v.sens, 12); v.x = -60 - v.sens * 45; v.z = v.zVoie;
      const T = CL.chocs.trace = []; let dmin = 99;
      for (let k = 0; k < 360; k++) { ct.ky = 0; CL.step(1); dmin = Math.min(dmin, Math.abs(v.x - tr.pos.x)); }
      log.push([`le vélo arrêté dans la file, une voiture arrive à 43 km/h : elle freine, arrêtée à ${f(dmin)} m (d'un milieu à l'autre), sans le toucher (${T.length} choc)`, dmin > 3 && !T.length]);
      // la même, lancée à 40 km/h, qui n'a pas freiné (sa vitesse imposée jusqu'au choc), le vélo arrêté au bord de sa file
      if (v.corps && v.corps.mode !== 'mene') CL.chocs.oublier(v.corps);
      CL.teleporter(-40, v.zVoie - v.sens * 1.0, v.sens > 0 ? Math.PI / 2 : -Math.PI / 2); CL.step(1); tr.v = 0;
      v.rattacher(v.sens, 11); v.x = -40 - v.sens * 12; v.z = v.zVoie; v.detresse = 0;
      const T2 = CL.chocs.trace = [], p0 = { x: tr.pos.x, z: tr.pos.z }, dits = [];
      let pire = -9, mode = 'mene', det = 0, tombe = 0;
      for (let k = 0; k < 200; k++) {
        ct.ky = 0; if (k < 90 && !T2.length) v.v = 11;
        CL.step(1);
        pire = Math.max(pire, dans(v.corps)); if (v.corps && v.corps.mode !== 'mene') mode = v.corps.mode; det = Math.max(det, v.detresse || 0); if (tr.tombe > 0) tombe++;
        bulles(dits);
      }
      const d = Math.hypot(tr.pos.x - p0.x, tr.pos.z - p0.z);
      log.push([`une voiture lancée à 40 km/h qui n'a pas freiné : le vélo poussé et écarté (${f(d)} m ; approche ${T2[0] ? f(-T2[0].vn) : '?'} m/s), couché puis relevé (${(tombe / 60).toFixed(1)} s), jamais dedans (${(pire * 100).toFixed(1)} cm) ; la voiture pas lâchée (${mode}), elle freine et klaxonne (${dits.join(' / ')})`,
        T2.length > 0 && d > 1 && tombe > 60 && pire < 0.05 && mode === 'mene' && det < 4]);
      V.forEach((w, i) => { w.x = 300 + i * 15; });
    }
    // une capture : couché contre la voiture garée, puis relevé
    CL.teleporter(g.x + lx * 3.4, g.z + lz * 3.4, hb); CL.step(2); CL.chocs.trace = [];
    for (let k = 0; k < 120 && !(tr.tombe > 0.75); k++) { ct.id = null; ct.ky = CL.chocs.trace.length ? 0 : -1; if (!CL.chocs.trace.length) tr.v = 6.5; CL.step(1); }
    ct.ky = 0;
    const s = Math.sin(tr.h), c = Math.cos(tr.h);
    CL.photo(tr.pos.x - s * 3 + c * 3.5, tr.pos.y + 2.2, tr.pos.z - c * 3 - s * 3.5, tr.pos.x, tr.pos.y + 0.5, tr.pos.z);
    return log;
  });
  // (la capture attend un quart de seconde : le jeu tourne ; le relevé, une seconde plus tard)
  await capture('velo-contre-garee');
  await ev(() => { CL.step(50); });
  await capture('velo-releve');
  await ev(() => { CL.photo(); CL.step(60); });
  // 9. la nuit, le feu arrière (et le phare des vélos qui en ont) ; un vélo d'enfant de l'école ; ce que ça coûte
  await etape('nuit', () => {
    const log = [], J = CL.jeu;
    J.minutes = Math.floor(J.minutes / 1440) * 1440 + 1210; CL.step(5);
    const m = J.veh.m;
    log.push(['la nuit, à vélo : le feu arrière allumé (le phare aussi, s\'il en a un)', J.auVolant && m.lampe.ar.visible && (!m.lampe.av || m.lampe.av.visible)]);
    CL.agir(); CL.finirGeste();
    J.minutes = Math.floor(J.minutes / 1440) * 1440 + 1440 + 600; CL.step(5);
    const G = CL.gares.find(g => !g.pris && g.genre === 'enfant'), co = Math.cos(G.h), si = Math.sin(G.h);
    CL.teleporter(G.x + co * 0.6, G.z - si * 0.6, G.h); CL.step(3);
    const q = CL.veloProche; CL.agir(); CL.finirGeste();
    log.push([`un vélo d'enfant du râtelier de l'école se prend aussi`, q && q.gare === G && J.auVolant && J.veh.m.genre === 'enfant']);
    const tr = CL.tr; CL.ctrl.ky = 1; CL.step(60); CL.ctrl.ky = 0;
    CL.teleporter(100, 12.4, Math.PI / 2); CL.step(30);
    CL.ctrl.ky = -1; CL.step(60);
    const b = CL.bench ? CL.bench(120) : null; CL.ctrl.ky = 0;
    log.push([`à vélo dans le bourg : ${b ? JSON.stringify(b) : '?'}`, true]);
    const s = Math.sin(tr.h), c = Math.cos(tr.h);
    CL.photo(tr.pos.x - s * 4 + c * 1.6, tr.pos.y + 1.7, tr.pos.z - c * 4 - s * 1.6, tr.pos.x, tr.pos.y + 0.9, tr.pos.z);
    return log;
  });
  await capture('velo-enfant');
}

if (scenario === 'poteaux') {
  // les poteaux et les panneaux qu'on renverse (mobilier.js ; Teddy, 01/12/2026 : « tout ce qui est poteau ou panneau, tu les
  // fais sauter quand on passe dessus en voiture, y'aura des mecs qui viendront les remplacer des fois ») : le registre ; un
  // panneau de la départementale, une balise de la route du château (une voiture lancée), un réverbère de la place (le van),
  // un poteau électrique (le tracteur, ses fils), un panneau poussé au pas : chacun tombe (sa boîte retirée, son décor caché,
  // un petit maillage couché par terre), le véhicule n'est pas arrêté net ; le réverbère éteint la nuit ; l'équipe des
  // services techniques vient (on regarde) et le relève ; un autre remis sans qu'on regarde ; la conduite assistée passe ;
  // ce que ça coûte ; des captures (debout, qui tombe, couché, l'équipe, remis)
  const etape = async (nom, f, ...a) => { const r = await ev(f, ...a).catch(e => [['scénario interrompu (' + nom + ') : ' + e.message + ' ' + String(e.stack || '').split('\n').slice(1, 4).join(' / '), false]]); for (const [msg, c] of r) ok(c, msg); };
  await ev(() => {
    CL.jouer(); CL.step(120);
    const M = CL.mobilier, J = CL.jeu;
    // les outils du banc, gardés dans la page : trouver un poteau, y lancer le véhicule conduit à une vitesse donnée
    window.P = {
      pres: (genre, x, z, d = 1) => M.liste.find(it => it.genre === genre && Math.hypot(it.x - x, it.z - z) < d),
      // lancé de recul mètres en arrière, dans le sens (dx, dz), jusqu'à la vitesse v ; rend ce qu'on a vu
      lancer(it, dx, dz, recul, v, ox = 0, oz = 0) {
        const tr = CL.tr, ct = CL.ctrl, l = Math.hypot(dx, dz); dx /= l; dz /= l;
        CL.teleporter(it.x - dx * recul + ox, it.z - dz * recul + oz, Math.atan2(dx, dz)); CL.step(2);
        let vAvant = 0, vApres = null, n = 0, t0 = -1, secousse = 0, autres = [];
        const debout0 = new Set(M.liste.filter(x => x.etat === 'debout'));
        for (let k = 0; k < 60 * 12; k++) {
          ct.ky = tr.v < v ? -1 : 0;
          const avant = tr.v; CL.step(1);
          if (t0 < 0 && it.etat !== 'debout') { t0 = k; vAvant = avant; secousse = CL.cam.secousse; }
          if (t0 >= 0 && k === t0 + 12) vApres = tr.v;
          if (t0 >= 0 && k > t0 + 14) break;
        }
        ct.ky = 0;
        for (const x of debout0) if (x !== it && x.etat !== 'debout') autres.push(x.genre);
        return { vAvant, vApres, secousse, autres, touche: t0 >= 0 };
      },
      freiner() { const tr = CL.tr, ct = CL.ctrl; for (let k = 0; k < 300 && Math.abs(tr.v) > 0.1; k++) { ct.ky = tr.v > 0 ? 1 : -1; CL.step(1); } ct.ky = 0; CL.step(5); },
      // couché : plus de boîte, son décor caché (ses indices sur un seul sommet), un maillage par terre, plus haut que le sol
      couche(it) {
        const libre = it.boites.every(b => !CL.col.boites.includes(b));
        const cache = it.plage.morceaux.every(mo => { const a = mo.m.geometry.index.array; for (let i = mo.i0; i < mo.i0 + mo.n; i++) if (a[i] !== a[mo.i0]) return false; return true; });
        const g = it.g; let ymin = 1e9, ymax = -1e9, bas = 0;
        if (g) {
          g.updateMatrixWorld(true); const V = new CL.camera.position.constructor();
          for (const m of g.children) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i += 3) { V.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); ymin = Math.min(ymin, V.y - CL.relief.sol(V.x, V.z)); ymax = Math.max(ymax, V.y - CL.relief.sol(V.x, V.z)); } }
        }
        return { libre, cache, g: !!g && !!g.parent, ymin, ymax, etat: it.etat };
      },
      finir(it) { for (let k = 0; k < 600 && it.etat === 'tombe'; k++) CL.step(1); },
    };
  });
  // 1. le registre
  await etape('registre', () => {
    const log = [], M = CL.mobilier, L = CL.monde.lieux.mobilier.liste, n = {};
    for (const it of L) n[it.genre] = (n[it.genre] || 0) + 1;
    const sans = L.filter(it => !it.plage.morceaux.length), boite = L.filter(it => it.boites.length).length, face = L.filter(it => it.atlas.morceaux.length).length, nuit = L.filter(it => it.nuits.length).length;
    log.push([`le registre : ${L.length} poteaux et panneaux (${Object.entries(n).map(([g, k]) => g + ' ' + k).join(', ')}) ; ${boite} avec leur boîte, ${face} avec leur face dans l'atlas, ${nuit} avec leur flaque la nuit ; dans lieux.mobilier`, L === M.liste && L.length > 150 && !sans.length && n.poteau >= 10 && n.reverbere >= 15 && n.balise >= 10 && nuit >= 30]);
    // rien de renversé : aucun maillage de plus
    log.push(['rien de renversé : aucun maillage de plus dans la scène', !CL.scene.children.some(o => o.name === 'mobilier renversé')]);
    return log;
  });
  // avant : le panneau 50 de l'entrée du bourg, debout
  await ev(() => { CL.photo(16, 2.2, 21, 24, 1.6, 16.6); });
  await capture('poteaux-avant');
  // 2. une voiture (volée, mode WTF) lancée sur le panneau 50 ; puis sur une balise de la route du château, plus vite
  await etape('voiture', () => {
    const log = [], J = CL.jeu, M = CL.mobilier; CL.photo();
    J.basculerWtf();
    const g = CL.GAREES[0]; J.joueur.placer(g.x + 2.2, g.z, -Math.PI / 2); CL.step(5); CL.agir(); CL.finirGeste(); CL.step(5);
    J.basculerWtf();
    log.push(['au volant d\'une voiture', J.auVolant && J.veh.genre === 'voiture']);
    const it = P.pres('panneau', 24.04, 16.6, 0.3);
    const r = P.lancer(it, 1, 0, 16, 11);
    P.finir(it); const c = P.couche(it);
    log.push([`le panneau 50 renversé à ${r.vAvant.toFixed(1)} m/s : la voiture continue (${(r.vApres ?? 0).toFixed(1)} m/s), secouée (${r.secousse.toFixed(2)}) ; sa boîte retirée, son décor caché, couché par terre (de ${c.ymin.toFixed(2)} à ${c.ymax.toFixed(2)} m)`,
      r.touche && r.vAvant > 8 && r.vApres > r.vAvant * 0.75 && r.secousse > 0.05 && c.libre && c.cache && c.g && c.etat === 'couche' && c.ymin > -0.12 && c.ymax < 1.0]);
    log.push([`aucun autre renversé en passant (${r.autres.join(', ') || 'aucun'})`, !r.autres.length]);
    P.freiner();
    // la balise : une voiture lancée vite
    const R = CL.relief.ROUTE, b = M.liste.find(x => x.genre === 'balise' && CL.relief.sol(x.x, x.z) > 6);
    let i0 = 0, d0 = 1e9; for (let i = 0; i < R.n; i++) { const d = Math.hypot(R.x[i] - b.x, R.z[i] - b.z); if (d < d0) { d0 = d; i0 = i; } }
    const tx = R.x[Math.min(R.n - 1, i0 + 3)] - R.x[Math.max(0, i0 - 3)], tz = R.z[Math.min(R.n - 1, i0 + 3)] - R.z[Math.max(0, i0 - 3)];
    const rb = P.lancer(b, tx, tz, 22, 13);
    P.finir(b); const cb = P.couche(b);
    log.push([`une balise de la route du château, à ${rb.vAvant.toFixed(1)} m/s : la voiture continue (${(rb.vApres ?? 0).toFixed(1)} m/s) ; couchée (${cb.etat}, de ${cb.ymin.toFixed(2)} à ${cb.ymax.toFixed(2)} m)`, rb.touche && rb.vApres > rb.vAvant * 0.8 && cb.libre && cb.etat === 'couche' && cb.ymin > -0.15 && cb.ymax < 0.6]);
    P.freiner();
    return log;
  });
  await ev(() => { const it = P.pres('panneau', 24.04, 16.6, 0.3), g = it.g.position; CL.photo(g.x - 5, g.y + 2.4, g.z + 5, g.x + 1, g.y + 0.2, g.z); });
  await capture('poteaux-panneau-couche');
  // 3. le van sur un réverbère de la place : il tombe, s'éteint la nuit
  await etape('reverbere', () => {
    const log = [], J = CL.jeu, M = CL.mobilier; CL.photo();
    CL.agir(); CL.finirGeste(); CL.step(5);
    CL.remonter('van');
    const it = P.pres('reverbere', 111.5, -32, 0.3);
    const r = P.lancer(it, 1, 0, 18, 7, 0, 0.3);
    P.finir(it); const c = P.couche(it);
    log.push([`un réverbère de la place, le van à ${r.vAvant.toFixed(1)} m/s : il continue (${(r.vApres ?? 0).toFixed(1)} m/s), secoué (${r.secousse.toFixed(2)}) ; le réverbère couché (de ${c.ymin.toFixed(2)} à ${c.ymax.toFixed(2)} m)`, r.touche && r.vApres > r.vAvant * 0.6 && r.vApres > 2 && c.libre && c.cache && c.etat === 'couche' && c.ymax < 1.2]);
    // la nuit : sa flaque de lumière éteinte (ses sommets réunis), sa lampe par terre éteinte (plus de T.lampe)
    const fl = it.nuits.length && it.nuits.every(mo => { const a = mo.m.geometry.attributes.position.array; for (let i = 0; i < mo.n * 3; i++) if (a[mo.i0 * 3 + i] !== a[mo.i0 * 3 + (i % 3)]) return false; return true; });
    const lampe = Array.from(it.g.children[0].geometry.attributes.aMat.array).includes(14);
    log.push([`sa flaque de lumière la nuit éteinte (${it.nuits.length} flaque), sa lampe par terre éteinte`, fl && !lampe]);
    P.freiner();
    return log;
  });
  await ev(() => { const g = CL.mobilier.liste.find(it => it.genre === 'reverbere' && it.etat === 'couche').g.position; CL.jeu.minutes = Math.floor(CL.jeu.minutes / 1440) * 1440 + 1290; CL.step(3); CL.photo(g.x - 7, g.y + 3, g.z + 6, g.x + 1, g.y, g.z - 1); });
  await capture('poteaux-reverbere-nuit');
  // 4. le tracteur sur un poteau électrique (lourd : il perd plus, jamais arrêté net) ; ses fils tombent avec lui. Puis un
  // panneau poussé au pas
  await etape('tracteur', () => {
    const log = [], J = CL.jeu, M = CL.mobilier; CL.photo();
    J.minutes = Math.floor(J.minutes / 1440) * 1440 + 600; CL.step(3);
    CL.agir(); CL.finirGeste(); CL.step(5);
    CL.remonter('tracteur');
    const it = M.liste.filter(x => x.genre === 'poteau').sort((a, b) => Math.abs(a.x + 146) - Math.abs(b.x + 146))[0];
    const r = P.lancer(it, 1, 0, 14, 6);
    for (let k = 0; k < 20; k++) CL.step(1);
    window.P.chuteTh = it.chute ? it.chute.th : -1;
    return [[`un poteau électrique, le tracteur à ${r.vAvant.toFixed(1)} m/s : il continue (${(r.vApres ?? 0).toFixed(1)} m/s)`, r.touche && r.vApres > 0.8 && r.vApres > r.vAvant * 0.4]];
  });
  await ev(() => { CL.ctrl.ky = 0; const it = CL.mobilier.liste.filter(x => x.genre === 'poteau').find(x => x.etat !== 'debout'); CL.photo(it.x + 2, 3, it.z + 14, it.x + 3, 3.5, it.z); });
  await capture('poteaux-poteau-tombe');
  await etape('tracteur-2', () => {
    const log = [], M = CL.mobilier;
    const it = M.liste.filter(x => x.genre === 'poteau').find(x => x.etat !== 'debout');
    P.finir(it); const c = P.couche(it);
    const fils = it.fils.length === 2 && it.fils.every(f => { const a = f.m.geometry.attributes.position.array; for (let i = 0; i < f.n * 3; i++) if (a[f.i0 * 3 + i] !== a[f.i0 * 3 + (i % 3)]) return false; return true; });
    log.push([`le poteau électrique couché (au plus haut ${c.ymax.toFixed(2)} m), ses deux travées de fils retirées`, c.libre && c.cache && c.etat === 'couche' && c.ymax < 1.8 && fils]);
    P.freiner();
    // au pas : le panneau du château, poussé à 1 m/s
    const ip = P.pres('panneau', -171.2, 4.36, 0.4);
    const r = P.lancer(ip, -1, 0, 10, 1.1);
    let tChute = 0; for (let k = 0; k < 600 && ip.etat === 'tombe'; k++) { CL.step(1); tChute++; }
    log.push([`un panneau poussé au pas (${r.vAvant.toFixed(1)} m/s) : il se couche lentement (${(tChute / 60).toFixed(2)} s), le tracteur avance encore (${(r.vApres ?? 0).toFixed(1)} m/s)`, r.touche && tChute > 20 && r.vApres > 0.5 && ip.etat === 'couche']);
    CL.ctrl.ky = -1; CL.step(200); P.freiner(); // (plus loin : un véhicule laissé dessus, il attendrait qu'on le déplace)
    return log;
  });
  await ev(() => { const it = CL.mobilier.liste.filter(x => x.genre === 'poteau').find(x => x.etat !== 'debout'), g = it.g.position; CL.photo(g.x - 3, 4, g.z + 9, g.x + 3, 0.5, g.z); });
  await capture('poteaux-poteau-couche');
  // 5. l'équipe des services techniques : un mardi à 10 h, à pied sur la place, on regarde le réverbère couché ; il est dû
  await etape('equipe', () => {
    const log = [], J = CL.jeu, M = CL.mobilier;
    CL.agir(); CL.finirGeste(); CL.step(5);
    // (le van, arrêté sur le réverbère couché : l'équipe attendrait qu'il s'en aille ; on le gare dans la rue)
    CL.remonter('van'); CL.teleporter(60, 11.7, Math.PI / 2); CL.step(2); CL.agir(); CL.finirGeste(); CL.step(5);
    J.minutes = Math.floor(J.minutes / 1440) * 1440 + 600; CL.step(2);
    const it = P.pres('reverbere', 111.5, -32, 0.3), g = it.g.position;
    J.joueur.placer(g.x - 14, g.z - 8, 0.8); CL.step(3);
    CL.photo(g.x - 16, 3.2, g.z - 10, g.x, 0.8, g.z);
    CL.renderer.render(CL.scene, CL.camera); // (le champ de la caméra : lod.js)
    M.forcer(it);
    let equipe = null, vanVu = null;
    for (let k = 0; k < 600 && !equipe; k++) { CL.step(1); if (M.equipe) { equipe = M.equipe; const v = equipe.cv; vanVu = CL.lod.vu(v.x, CL.relief.sol(v.x, v.z) + 1.2, v.z, 2.8); } }
    window.P.it = it;
    if (!equipe) { log.push(['une équipe vient pour le réverbère qu\'on regarde', false]); return log; }
    const v = equipe.cv, dv = Math.hypot(v.x - it.x, v.z - it.z), dr = M.route(v.x, v.z);
    log.push([`une équipe vient : la camionnette garée hors de la vue (${vanVu ? 'vue !' : 'pas vue'}), à ${dv.toFixed(1)} m, à ${dr.toFixed(1)} m de la route la plus proche ; une boîte, et dans camionnettes (${v.m.userData.nom}, ${v.m.userData.couleur})`, !vanVu && dv < 40 && dr >= 4.6 && CL.col.boites.includes(v.boite) && M.camionnettes[0] === v && v.m.userData.nom === 'utilitaire']);
    const A = equipe.A.w, B = equipe.B.w;
    log.push(['deux agents en descendent, en gilet de signalisation, le cône à la main', A.p.m.groupe.visible && B.p.m.groupe.visible && B.p.porte === M.cone]);
    for (let k = 0; k < 60 * 60 && equipe.phase < 3; k++) CL.step(1);
    log.push([`le cône posé (phase ${equipe.phase})`, equipe.phase >= 3 && M.cone.parent === CL.scene && M.cone.visible]);
    return log;
  });
  await ev(() => { const E = CL.mobilier.equipe; if (!E) return; const a = E.A.w.p.pos; CL.photo(a.x - 6, 3, a.z - 6, a.x, 1, a.z); });
  await capture('poteaux-equipe-cone');
  await etape('equipe-2', () => {
    const log = [], M = CL.mobilier, E = M.equipe, it = P.it;
    if (!E) return [['l\'équipe est là', false]];
    let porte = false, rentre = false;
    for (let k = 0; k < 60 * 120 && E.phase < 9; k++) { CL.step(1); if (E.porte) porte = true; if (E.phase === 5 && !it.g.visible) rentre = true; }
    log.push([`ils l'emportent à la camionnette (${M.long(it) ? 'à deux' : 'un seul'}), en rapportent un neuf, le posent à terre (phase ${E.phase})`, porte && rentre && E.phase === 9]);
    for (let k = 0; k < 120; k++) CL.step(1);
    return log;
  });
  await ev(() => { const it = P.it; if (it) CL.photo(it.x - 5, 2.6, it.z - 6, it.x, 1.6, it.z); });
  await capture('poteaux-equipe-releve');
  await etape('equipe-3', () => {
    const log = [], M = CL.mobilier, E = M.equipe, it = P.it;
    if (!E) return [['l\'équipe est là', false]];
    for (let k = 0; k < 60 * 20 && it.etat !== 'debout'; k++) CL.step(1);
    const remis = it.etat === 'debout' && !it.g && it.boites.every(b => CL.col.boites.includes(b)) && it.plage.morceaux.every(mo => mo.orig.every((v, i) => mo.m.geometry.index.array[mo.i0 + i] === v));
    const fl = it.nuits.every(mo => mo.origP.every((v, i) => mo.m.geometry.attributes.position.array[mo.i0 * 3 + i] === v));
    log.push([`relevé, il est remis dans le décor (sa boîte, ses triangles, sa flaque de nuit) ; plus de maillage à lui`, remis && fl]);
    let parti = false;
    for (let k = 0; k < 60 * 90 && !parti; k++) { CL.step(1); parti = !M.equipe; }
    log.push([`ils reprennent le cône, remontent, la camionnette repart hors de la vue (camionnettes : ${M.camionnettes.length})`, parti && !M.camionnettes.length && !M.cone.visible && !CL.scene.children.some(o => o.name === 'camionnette des services techniques')]);
    return log;
  });
  await capture('poteaux-remis');
  // 6. remis sans équipe : loin (le poteau électrique, le panneau du château), ou tout près sans qu'on regarde, une heure
  // plus tard (le panneau 50)
  await etape('sans-equipe', () => {
    const log = [], M = CL.mobilier, J = CL.jeu;
    // (le temps a passé pendant le travail de l'équipe : ceux qui sont loin ont pu être remis déjà, sans équipe)
    const po = M.liste.filter(x => x.genre === 'poteau').sort((a, b) => Math.abs(a.x + 146) - Math.abs(b.x + 146))[0], ch = P.pres('panneau', -171.2, 4.36, 0.4), p50 = P.pres('panneau', 24.04, 16.6, 0.3);
    const n0 = M.stats.equipes, e0 = M.stats.parEquipe;
    J.joueur.placer(60, -10, 0); CL.step(2);
    CL.photo(60, 3, -10, 60, 2, -40); CL.renderer.render(CL.scene, CL.camera); // (vers le nord : ni le panneau 50, ni ceux de l'ouest)
    for (const it of [po, ch]) M.forcer(it);
    CL.step(130);
    log.push([`loin, sans qu'on regarde : le poteau électrique et le panneau du château remis, sans équipe (${po.etat}, ${ch.etat})`, po.etat === 'debout' && ch.etat === 'debout' && M.stats.equipes === n0 && M.stats.parEquipe === e0 && !M.equipe]);
    const fils = po.fils.every(f => f.bas === 0 || f.bas === undefined) && po.fils.every(f => f.origP.every((v, i) => f.m.geometry.attributes.position.array[f.i0 * 3 + i] === v));
    log.push(['ses fils revenus avec lui', fils]);
    const p50l = p50.etat === 'couche'; p50.du = J.minutes - 70; M.tDu = 0; CL.step(70);
    log.push([`tout près (${Math.hypot(CL.camera.position.x - p50.x, CL.camera.position.z - p50.z).toFixed(0)} m) sans le regarder, une heure après : le panneau 50 remis sans équipe (${p50l ? 'couché' : 'déjà remis'}, ${p50.etat})`, p50.etat === 'debout' && M.stats.equipes === n0]);
    return log;
  });
  // 7. la conduite assistée : le van renverse le panneau d'entrée du bourg, puis la conduite assistée passe là, sans s'arrêter
  await etape('assistee', () => {
    const log = [], M = CL.mobilier, J = CL.jeu; CL.photo();
    const auVan = CL.remonter('van');
    const it = P.pres('panneau', 24, 4.2, 0.3);
    log.push([`au volant du van (${J.veh.genre})`, auVan]);
    const r = P.lancer(it, 1, 0, 16, 6, 0, 0.9); // (de l'ouest, en arrivant au bourg)
    P.freiner();
    log.push([`le van renverse le panneau d'entrée du bourg (${r.vAvant.toFixed(1)} m/s)`, r.touche && it.etat !== 'debout']);
    for (const w of CL.voitures()) w.x = w.sens > 0 ? -330 : 330;
    CL.mission.etape = 'retour'; CL.mission.itin = null;
    CL.teleporter(70, 8.4, -Math.PI / 2); CL.step(2);
    const tr = CL.tr, ct = CL.ctrl; ct.id = 1; ct.jx = 0; ct.jy = 0;
    let passe = false, vmin = 99, vmax = 0;
    for (let k = 0; k < 60 * 30 && !passe; k++) { CL.step(1); if (tr.pos.x < 40) { vmin = Math.min(vmin, tr.v); vmax = Math.max(vmax, tr.v); } if (tr.pos.x < 5) passe = true; }
    const ou = `${tr.pos.x.toFixed(1)}, ${tr.pos.z.toFixed(1)}`, couches = M.liste.filter(x => x.etat !== 'debout').map(x => x.genre + ' ' + x.x.toFixed(0) + ', ' + x.z.toFixed(0)).join(' ; ');
    ct.id = null; P.freiner();
    log.push([`la conduite assistée passe devant le panneau couché sans s'arrêter (de ${vmin.toFixed(1)} à ${vmax.toFixed(1)} m/s)${passe ? '' : ' ; arrêtée en ' + ou + ', par terre : ' + (couches || 'rien')}`, passe && vmin > 2]);
    return log;
  });
  // 8. ce que ça coûte
  await etape('cout', () => {
    const log = [], M = CL.mobilier, tr = CL.tr;
    // heurter : à chaque image, pour le véhicule conduit (sans rien toucher, au bourg)
    const x0 = tr.pos.x, z0 = tr.pos.z, v0 = tr.v; tr.pos.set(60, 0, 10); tr.v = 12; tr.vT = 0;
    const t0 = performance.now(); let n = 0; for (let k = 0; k < 20000; k++) n += M.heurter(tr, 'van', 1 / 60);
    const ms = (performance.now() - t0) / 20000; tr.pos.set(x0, 0, z0); tr.v = v0;
    log.push([`heurter : ${(ms * 1000).toFixed(2)} µs par image (rien renversé : ${n})`, ms < 0.02 && n === 0]);
    const couches = M.liste.filter(x => x.etat === 'couche'), it = P.pres('panneau', 24, 4.2, 0.3);
    const g = it.g.position; CL.photo(g.x - 2, 4.5, g.z + 5, g.x + 1.3, 0, g.z);
    const avec = CL.bench(60);
    it.g.visible = false; const sans = CL.bench(60); it.g.visible = true;
    log.push([`par terre (${couches.length}), au bourg : ${avec} ; sans lui : ${sans}`, true]);
    log.push([`renversés ${M.stats.renverses}, remis ${M.stats.remis} (dont ${M.stats.parEquipe} par l'équipe, ${M.stats.equipes} équipe)`, M.stats.renverses >= 6 && M.stats.parEquipe >= 1]);
    return log;
  });
  await capture('poteaux-entree-couche');
  // 9. la remorque attelée renverse aussi (son plateau le long de son cap, à la vitesse du tracteur) ; la camionnette de
  // l'équipe prise par le joueur (main.js : prendreVoiture appellera prendre) : l'équipe finit à pied
  await etape('remorque-prise', () => {
    const log = [], M = CL.mobilier, J = CL.jeu;
    const b = M.liste.find(x => x.genre === 'balise' && x.etat === 'debout' && !x.boites.length);
    const n = M.heurterRemorque({ tr: {}, h: Math.PI / 2, pos: { x: b.x - 2.6, z: b.z } }, { h: Math.PI / 2, v: 4, vT: 0 }, 1 / 60);
    log.push([`la remorque attelée renverse une balise (${n})`, n === 1 && b.etat === 'tombe']);
    P.finir(b);
    // l'équipe pour le panneau d'entrée du bourg (on le regarde, à moins de 150 m)
    const it = P.pres('panneau', 24, 4.2, 0.3), g = it.g.position;
    CL.photo(g.x - 9, 3, g.z + 10, g.x, 0.8, g.z); CL.renderer.render(CL.scene, CL.camera);
    M.forcer(it);
    for (let k = 0; k < 600 && !M.equipe; k++) CL.step(1);
    const E = M.equipe, c = M.camionnettes[0];
    if (!E || !c) return [...log, ['une équipe pour le panneau d\'entrée du bourg', false]];
    for (let k = 0; k < 240; k++) CL.step(1);
    { const a = E.A.w.p.pos; CL.photo(a.x - 8, 3, a.z + 8, a.x, 1, a.z); log.push([`l'équipe au travail, de près : ${CL.bench(60)}`, true]); }
    // la prendre comme toute voiture garée (main.js : sourceGarees) : à pied tout près, « Prendre la voiture »
    if (J.auVolant) { J.veh.p.v = 0; CL.agir(); CL.finirGeste(); CL.step(5); }
    let proche = false;
    for (const s of [1, -1]) {
      CL.teleporter(c.x + Math.cos(c.h) * 2.1 * s, c.z - Math.sin(c.h) * 2.1 * s, c.h); CL.step(3);
      if (CL.voitureProche === c) { proche = true; break; }
    }
    const lib = proche && CL.libellePrendre(c);
    log.push([`à pied à côté de la camionnette : « ${lib} »`, proche && lib === 'Prendre la voiture']);
    if (proche) { CL.prendreVoiture(c); CL.finirGeste(); CL.step(5); } else M.prendre(c);
    log.push([`au volant de la camionnette (${J.veh && J.veh.genre}, ${J.veh && J.veh.prise && J.veh.prise.nom})`, J.auVolant && J.veh.genre === 'voiture' && J.veh.prise && J.veh.prise.nom === 'utilitaire']);
    log.push(['la camionnette prise : retirée de la scène, sa boîte aussi, plus dans camionnettes', !c.m.parent && !CL.col.boites.includes(c.boite) && !M.camionnettes.length]);
    const e0 = M.stats.parEquipe; let fini = false;
    for (let k = 0; k < 60 * 240 && !fini; k++) { CL.step(1); fini = !M.equipe; }
    log.push([`l'équipe finit à pied (le panneau remis : ${it.etat}) et s'en va`, fini && it.etat === 'debout' && M.stats.parEquipe === e0 + 1]);
    return log;
  });
  // 10. ce qui arrête un poteau qui tombe (JOURNAL, lot 44, « Reste » : il se couchait par-dessus une clôture, dans une
  // façade, sur une voiture) : chaque poteau poussé dans huit directions (Mobilier.ou), sa pose finale jamais dans le décor
  // (son axe contre les triangles du décor fusionné, plus haut que 35 cm au-dessus du sol) ni dans une boîte ; le réverbère
  // de la place poussé vers la grille de l'école (avant : couché à travers) ; ce que ça coûte
  await ev(() => {
    const M = CL.mobilier, col = CL.col, sol = CL.relief.sol;
    const decor = CL.scene.children.filter(o => o.isMesh && (o.name === 'décor' || o.name === 'détails') && o.geometry.index);
    const siennes = new Set(); for (const it of M.liste) for (const b of it.boites) siennes.add(b);
    // les triangles du décor près de (x, z) (pas le feuillage : il le traverse)
    P.tris = (x, z, R) => {
      const out = [];
      for (const m of decor) {
        const bb = m.geometry.boundingBox || (m.geometry.computeBoundingBox(), m.geometry.boundingBox);
        if (x + R < bb.min.x || x - R > bb.max.x || z + R < bb.min.z || z - R > bb.max.z) continue;
        const ix = m.geometry.index.array, p = m.geometry.attributes.position.array, ty = m.geometry.attributes.aMat?.array;
        for (let t = 0; t < ix.length; t += 3) {
          const a = ix[t] * 3, b = ix[t + 1] * 3, c = ix[t + 2] * 3;
          if ((a === b && b === c) || (ty && ty[ix[t]] === 8)) continue;
          if (Math.max(p[a], p[b], p[c]) < x - R || Math.min(p[a], p[b], p[c]) > x + R || Math.max(p[a + 2], p[b + 2], p[c + 2]) < z - R || Math.min(p[a + 2], p[b + 2], p[c + 2]) > z + R) continue;
          out.push([p[a], p[a + 1], p[a + 2], p[b], p[b + 1], p[b + 2], p[c], p[c + 1], p[c + 2]]);
        }
      }
      return out;
    };
    // le segment (A, B) coupe-t-il le triangle T ? (Möller-Trumbore : t de 0 à 1, ou -1)
    const coupe = (T, A, B) => {
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], e1 = [T[3] - T[0], T[4] - T[1], T[5] - T[2]], e2 = [T[6] - T[0], T[7] - T[1], T[8] - T[2]];
      const p = [d[1] * e2[2] - d[2] * e2[1], d[2] * e2[0] - d[0] * e2[2], d[0] * e2[1] - d[1] * e2[0]], det = e1[0] * p[0] + e1[1] * p[1] + e1[2] * p[2];
      if (Math.abs(det) < 1e-9) return -1;
      const s = [A[0] - T[0], A[1] - T[1], A[2] - T[2]], u = (s[0] * p[0] + s[1] * p[1] + s[2] * p[2]) / det; if (u < 0 || u > 1) return -1;
      const q = [s[1] * e1[2] - s[2] * e1[1], s[2] * e1[0] - s[0] * e1[2], s[0] * e1[1] - s[1] * e1[0]], v = (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) / det; if (v < 0 || u + v > 1) return -1;
      const t = (e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]) / det; return t >= 0 && t <= 1 ? t : -1;
    };
    const dansB = (b, x, z) => b.o ? (Math.abs((x - b.o.cx) * b.o.co - (z - b.o.cz) * b.o.si) < b.o.hw && Math.abs((x - b.o.cx) * b.o.si + (z - b.o.cz) * b.o.co) < b.o.hd) : (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1);
    // la pose (pied F, direction u, angle th depuis la verticale, longueur h) traverse-t-elle le décor ou une boîte ? (au-delà
    // de 0,5 m du pied : le pied tient dans son socle)
    P.traverse = (it, Fx, Fz, ux, uz, th, h, T) => {
      const yF = it.y0 + sol(Fx, Fz) - sol(it.x, it.z), s = Math.sin(th), c = Math.cos(th);
      const A = [Fx + ux * s * 0.5, yF + c * 0.5, Fz + uz * s * 0.5], B = [Fx + ux * s * h * 0.97, yF + c * h * 0.97, Fz + uz * s * h * 0.97];
      for (const t of T) { const k = coupe(t, A, B); if (k >= 0) { const x = A[0] + (B[0] - A[0]) * k, y = A[1] + (B[1] - A[1]) * k, z = A[2] + (B[2] - A[2]) * k; if (y - sol(x, z) > 0.35) return 'le décor en ' + x.toFixed(1) + ', ' + z.toFixed(1); } }
      for (let u = 0.6; u < h * 0.97; u += 0.3) {
        const x = Fx + ux * s * u, z = Fz + uz * s * u; if (yF + c * u - sol(x, z) > 2.4) continue;
        for (const b of col.cases.get(col.cle(Math.floor(x / 8), Math.floor(z / 8))) || []) if (!b.fantome && !siennes.has(b) && !dansB(b, it.x, it.z) && dansB(b, x, z)) return 'une boîte en ' + x.toFixed(1) + ', ' + z.toFixed(1) + (b.haut ? ' (un bâtiment)' : b.vehicule ? ' (une voiture)' : '');
      }
      return null;
    };
    // la pose réelle d'un poteau couché (son maillage : pied, axe)
    P.pose = it => { const g = it.g, V = new CL.camera.position.constructor(0, 1, 0).applyQuaternion(g.quaternion), l = Math.hypot(V.x, V.z) || 1; return { Fx: g.position.x, Fz: g.position.z, ux: V.x / l, uz: V.z / l, th: Math.acos(Math.max(-1, Math.min(1, V.y))) }; };
    // renversé sans véhicule, poussé vers (dx, dz) ; tombé
    P.renverse = (it, dx, dz, v = 6) => { const ok = M.renverser(it, dx * v, dz * v, it.x - dx * 1.2, it.z - dz * 1.2, null); P.finir(it); return ok; };
  });
  await etape('appui', () => {
    const log = [], M = CL.mobilier, col = CL.col;
    // chaque poteau, huit directions : où il tombe, sa pose ; avant (couché tout droit, glissé de vb²/12), après
    let n = 0, avant = 0, apres = 0, appuis = 0, cotes = 0, coinces = 0, ms = 0, msMax = 0; const ex = [];
    for (const it of M.liste) {
      if (it.etat !== 'debout' || !it.plage.morceaux.length || !M.construire(it)) continue;
      const g = it.g; CL.scene.remove(g); for (const o of g.children) o.geometry.dispose(); it.g = null;
      M.voir(it, false); for (const b of it.boites) col.retirer(b);
      const T = P.tris(it.x, it.z, it.h + 6);
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4, dx = Math.cos(a), dz = Math.sin(a), vb = 3, vy = 0.5, gl0 = vb * vb / 12;
        if (P.traverse(it, it.x + dx * gl0, it.z + dz * gl0, dx, dz, Math.PI / 2, it.h, T)) avant++;
        const t0 = performance.now(), O = M.ou(it, dx, dz, 1, vb, vy), d = performance.now() - t0; ms += d; msMax = Math.max(msMax, d);
        n++;
        if (O.coince) { coinces++; continue; }
        const r = P.traverse(it, it.x + O.dx * O.gl, it.z + O.dz * O.gl, O.dx, O.dz, O.rest, it.h, T);
        if (r) { apres++; if (ex.length < 4) ex.push(`${it.genre} en ${it.x.toFixed(1)}, ${it.z.toFixed(1)} vers ${(a * 180 / Math.PI).toFixed(0)} : ${r}`); }
        else if (!O.couche && O.rest > 0.4 && O.rest < 1.1 && !window.P.penche && it.h > 3) window.P.penche = { it, dx, dz }; // (pour la capture : appuyé, franchement)
        if (!O.couche) appuis++; else if (Math.abs(Math.atan2(dx * O.dz - dz * O.dx, dx * O.dx + dz * O.dz)) > 0.1) cotes++;
      }
      M.voir(it, true); for (const b of it.boites) col.remettre(b);
    }
    // (le seuil : 3 poses sur 1 230 frôlent une boîte dont on ne connaît pas la hauteur, un parterre, une haie : appuyé à son
    // bord supposé, à 1 m ; ou la tête d'un poteau qui frôle de 10 cm une barrière dessinée en fines barres)
    log.push([`chaque poteau poussé dans huit directions (${n} chutes) : dans le décor ou une boîte, avant ${avant}, maintenant ${apres}${ex.length ? ' (' + ex.join(' ; ') + ')' : ''} ; ${n - coinces - appuis} couchés par terre (dont ${cotes} à côté du choc), ${appuis} appuyés contre un obstacle, ${coinces} coincés tout contre un mur (ils restent debout, leur boîte arrête le véhicule) ; ${(ms / n).toFixed(2)} ms par chute (${msMax.toFixed(1)} au plus)`, apres <= 4 && avant > 100 && appuis + cotes > 100 && coinces < n * 0.1]);
    // le réverbère de la place, poussé vers la grille de l'école (2,8 m plus loin) : appuyé, ou à côté ; jamais à travers
    const it = P.pres('reverbere', 111.5, -32, 0.3);
    const ok = it.etat === 'debout' && P.renverse(it, 1, 0), p = ok ? P.pose(it) : null, T = P.tris(it.x, it.z, it.h + 4);
    const r = p ? P.traverse(it, p.Fx, p.Fz, p.ux, p.uz, p.th, it.h, T) : 'pas tombé';
    log.push([`le réverbère de la place poussé vers la grille de l'école : ${p ? (p.th < 1.2 ? 'appuyé, à ' + (p.th * 180 / Math.PI).toFixed(0) + ' degrés de la verticale' : 'couché, à ' + (Math.atan2(p.uz, p.ux) * 180 / Math.PI).toFixed(0) + ' degrés du choc') : ''} ; pas à travers (${r || 'rien'})`, ok && !r]);
    // un poteau qui ne peut que s'appuyer (le premier de la liste) : renversé pour de bon, sa pose
    const Q = window.P.penche;
    if (Q && Q.it.etat === 'debout') {
      const ok2 = P.renverse(Q.it, Q.dx, Q.dz), p2 = ok2 ? P.pose(Q.it) : null, r2 = p2 ? P.traverse(Q.it, p2.Fx, p2.Fz, p2.ux, p2.uz, p2.th, Q.it.h, P.tris(Q.it.x, Q.it.z, Q.it.h + 4)) : 'pas tombé';
      window.P.appui = Q.it;
      log.push([`un ${Q.it.genre} (en ${Q.it.x.toFixed(1)}, ${Q.it.z.toFixed(1)}) poussé là où il ne peut pas se coucher : appuyé contre l'obstacle, à ${p2 ? (p2.th * 180 / Math.PI).toFixed(0) : '?'} degrés de la verticale ; pas à travers (${r2 || 'rien'})`, ok2 && p2.th < 1.15 && !r2]);
    } else window.P.appui = it;
    return log;
  });
  await ev(() => { const it = P.appui, g = it.g.position, c = it.chute; CL.jeu.minutes = Math.floor(CL.jeu.minutes / 1440) * 1440 + 660; CL.step(2); CL.photo(g.x - c.dz * 6 - c.dx * 5, g.y + 9, g.z + c.dx * 6 - c.dz * 5, g.x + c.dx * 1.5, g.y + 1.2, g.z + c.dz * 1.5); });
  await capture('poteaux-appui');
  // 11. ce que voient ceux qui roulent (COUCHES) : le panneau de l'entrée du bourg couché en travers de la voie vers l'ouest ;
  // une voiture de la départementale s'arrête devant, le contourne par la voie d'en face, libre, et revient ; jamais à
  // travers. Puis le car de la ligne 12 ; puis la conduite assistée (on ne passe jamais dessus)
  await ev(() => {
    // la place d'un véhicule (milieu x, z, cap ax, az ; demi-longueur L, demi-largeur W) touche-t-elle le poteau couché o ?
    P.touche = (o, x, z, ax, az, L, W) => {
      const n = Math.max(1, Math.ceil(Math.hypot(o.x1 - o.x0, o.z1 - o.z0) / 0.25));
      for (let q = 0; q <= n; q++) { const ex = o.x0 + (o.x1 - o.x0) * q / n - x, ez = o.z0 + (o.z1 - o.z0) * q / n - z; if (Math.abs(ex * ax + ez * az) < L && Math.abs(ex * az - ez * ax) < W) return true; }
      return false;
    };
  });
  await etape('voiture-poteau', () => {
    const log = [], M = CL.mobilier, J = CL.jeu;
    if (J.auVolant) { CL.tr.v = 0; CL.agir(); CL.finirGeste(); CL.step(5); }
    J.joueur.placer(-99, -55, 0); CL.step(3); // (le joueur loin, au domaine)
    // (un jour où le car roule, plus bas : pas un dimanche, jour 0 un mardi ; ni Noël, ni le jour de l'An)
    let d = Math.floor(J.minutes / 1440) + 1; while (d % 7 === 5 || d === 17 || d === 24) d++; // (le lendemain : le temps ne recule pas, le car n'a pas déjà fait sa rotation)
    J.minutes = d * 1440 + 660; CL.step(2);
    const it = P.pres('panneau', 24, 4.2, 0.3);
    if (it.etat !== 'debout') { for (let k = 0; k < 60 * 60 && it.etat !== 'debout'; k++) CL.step(1); }
    const ok = P.renverse(it, 0, 1, 5), o = it.obs;
    it.du = 1e9; window.P.entree = it; // (pas remis pendant l'essai : le temps saute plus bas)
    log.push([`le panneau de l'entrée du bourg couché vers la route (de ${o ? o.z0.toFixed(1) : '?'} à ${o ? o.z1.toFixed(1) : '?'}) : ceux qui roulent le voient (COUCHES)`, ok && !!o && CL.mobilier.liste.includes(it) && o.z1 > 6.6]);
    // une voiture vers l'ouest lancée vers lui, rien en face
    for (const v of CL.voitures()) { v.x = v.sens > 0 ? -330 : 330; v.dep = 0; v.z = v.zVoie; v.passe = null; }
    for (const c of CL.velos.cyclistes) if (c.etat === 'roule' && Math.abs(c.z - 10) < 6) { c.actif = c.present = false; c.x = c.z = 1e5; if (c.m) c.m.groupe.visible = false; }
    const V = CL.voitures().find(v => v.sens < 0); V.x = it.x + 70; V.v = V.vmax; V.a = 0; V.arret = 0; V.immobile = 0;
    let touche = 0, arretee = false, double = false, vu = false;
    for (let k = 0; k < 60 * 70 && V.x > it.x - 25; k++) {
      CL.step(1);
      if (P.touche(o, V.x, V.z, -1, 0, 2.1, 0.86)) touche++;
      if (V.v < 0.3 && V.x > it.x) arretee = true;
      if (V.dep === 2) double = true;
      if (!vu && V.dep === 2 && V.x < it.x + 6 && V.x > it.x + 1) { vu = true; break; } // (à sa hauteur : la capture, puis la suite)
    }
    window.P.V = { V, touche, arretee, double };
    CL.photo(it.x - 14, 7.5, 9.5, it.x + 3, 0.3, 9);
    return log;
  });
  await capture('poteaux-voiture-contourne');
  await etape('voiture-poteau-2', () => {
    const log = [], it = P.entree, o = it.obs, S = P.V, V = S.V;
    for (let k = 0; k < 60 * 70 && V.x > it.x - 25; k++) {
      CL.step(1);
      if (P.touche(o, V.x, V.z, -1, 0, 2.1, 0.86)) S.touche++;
      if (V.dep === 2) S.double = true;
    }
    // (la voie d'en face libre de loin, elle le contourne en ralentissant, sans s'arrêter ; elle ne s'arrête devant que si
    // quelque chose arrive en face, le car par exemple : l'un ou l'autre, jamais dessus)
    log.push([`une voiture de la départementale s'arrête devant (${S.arretee}), le contourne par la voie d'en face (${S.double}), passe (x = ${V.x.toFixed(0)}) ; jamais dessus (${S.touche} images)`, S.double && V.x < it.x - 20 && S.touche === 0]);
    // (ce que coûte, à une voiture, de regarder devant elle avec un poteau couché sur la route, et sans)
    const obs = CL.quartier.CTX.obstacles, Vs = CL.voitures(), z = V.zVoie, n = 20000;
    let t0 = performance.now(); for (let k = 0; k < n; k++) V.ecart(obs, Vs, z); const avec = (performance.now() - t0) / n;
    const sauve = CL.mobilier.couches.slice(), lst = [...CL.mobilier.tombent]; CL.mobilier.couches.length = 0; CL.mobilier.tombent.length = 0; CL.mobilier.majCouches();
    t0 = performance.now(); for (let k = 0; k < n; k++) V.ecart(obs, Vs, z); const sans = (performance.now() - t0) / n;
    CL.mobilier.couches.push(...sauve); CL.mobilier.tombent.push(...lst); CL.mobilier.majCouches();
    log.push([`ce que coûte à une voiture de regarder devant elle : ${(avec * 1000).toFixed(2)} µs avec le poteau couché, ${(sans * 1000).toFixed(2)} µs sans`, true]);
    return log;
  });
  // (le car : un panneau à l'est, hors du bourg, le long de sa voie, à plus de 90 m du bout de la départementale, d'où il
  // doublerait sans avoir de quoi finir ; dans le bourg, il ne double pas tant que quelqu'un marche au bord du trottoir d'en
  // face, et un essai pouvait attendre longtemps)
  await etape('car-poteau', () => {
    const log = [], J = CL.jeu, Q = CL.quartier, it = P.pres('panneau', 302.8, 4.3, 0.5);
    const tombe = it && it.etat === 'debout' && P.renverse(it, 0, 1, 5), o = it && it.obs;
    if (!tombe || !o || o.z1 < 6.6 || o.z1 > 9) return [[`le panneau de l'est couché dans la voie du car (${o ? o.z1.toFixed(1) : '?'})`, false]];
    it.du = 1e9;
    for (const v of CL.voitures()) { v.x = v.sens > 0 ? -330 : 330; v.dep = 0; v.z = v.zVoie; v.passe = null; }
    for (const k of CL.velos.cyclistes) if (k.etat === 'roule' && Math.abs(k.z - 10) < 6) { k.actif = k.present = false; k.x = k.z = 1e5; if (k.m) k.m.groupe.visible = false; }
    // le car de la rotation suivante, apparu au bout est, avancé jusqu'à 80 m du panneau (dans la voie vers l'ouest)
    const c = Q.cars[0], C = c.C, A = Math.floor(J.minutes / 60) + 1, A0 = A % 2 ? A + 1 : A;
    if (c.etat !== 'absent') c.absent(); // (encore sur la rotation d'avant)
    J.minutes = A0 * 60 + 17 - C.TT[C.iQuai] / 2 + 0.3; CL.step(2);
    let n = 0; while (c.rot !== A0 && n++ < 1200) CL.step(1);
    if (c.etat !== 'route') return [[`le car de ${A0 % 24} h 22 en route (${c.etat}, ${J.heureTxt}, jour ${Math.floor(J.minutes / 1440)})`, false]];
    let s = 0; for (let i = 0; i < C.n; i++) if (C.SENS[i] < 0 && C.X[i] < it.x + 80) { s = i; break; }
    c.s = s; c.v = 8; c.a = 0; c.dep = 0; c.dec = 0; c.decV = 0; c.decF = 0; c.retenu = false; c.coince = 0; c.poser();
    let touche = 0, arrete = false, double = false;
    // (la voie d'en face gardée libre pendant l'essai : les voitures vers l'est retenues au bout ouest ; sinon, selon où
    // elles en étaient, le car attendait sa fenêtre plus d'une minute et s'en allait, coincé, hors de la vue. Le car qui
    // attend ce qui vient en face : bancs carfluide et habillage)
    const Vs = CL.voitures();
    for (let k = 0; k < 60 * 120 && c.x > it.x - 25 && c.etat === 'route'; k++) {
      for (const v of Vs) if (v.sens > 0 && v.x < it.x - 250) v.x = -330;
      CL.step(1);
      if (P.touche(o, c.x, c.z, c.ax, c.az, 6.05, 1.3)) touche++;
      if (c.v < 0.3 && c.x > it.x) arrete = true;
      if (c.dep === 2) double = true;
    }
    { const n = 5000, t0 = performance.now(); for (let k = 0; k < n; k++) c.ecartCouches(1e9); log.push([`ce que coûte au car de chercher les poteaux couchés sur son chemin (${CL.mobilier.couches.length} par terre) : ${((performance.now() - t0) / n * 1000).toFixed(2)} µs`, true]); }
    log.push([`le car de la ligne 12 s'arrête devant (${arrete}), le double (${double}), passe (x = ${c.x.toFixed(0)}${c.x > it.x - 20 ? ', ' + c.etat + ', ' + c.v.toFixed(1) + ' m/s, retenu par ' + (c.obst ? (c.obst.couche ? 'un poteau' : c.obst.velo ? 'un cycliste' : c.obst.zVoie !== undefined ? 'une voiture' : 'quelqu\'un') + ' en ' + c.obst.x.toFixed(1) + ', ' + c.obst.z.toFixed(1) : 'rien') : ''}) ; jamais dessus (${touche} images)`, arrete && double && c.x < it.x - 20 && touche === 0]);
    return log;
  });
  await etape('assistee-poteau', () => {
    const log = [], J = CL.jeu, it = P.entree, o = it.obs;
    if (!o) return [['le panneau est encore couché', false]];
    for (const v of CL.voitures()) v.x = v.sens > 0 ? -330 : 330;
    CL.remonter('van'); CL.mission.etape = 'retour'; CL.mission.itin = null;
    CL.teleporter(70, 8.4, -Math.PI / 2); CL.step(2);
    const tr = CL.tr, ct = CL.ctrl, E = tr.m.dims.emprise[0], L = Math.max(-E[2], E[3]), W = Math.max(-E[0], E[1]); ct.id = 1; ct.jx = 0; ct.jy = 0;
    let touche = 0, vmin = 99, passe = false, decal = 0;
    for (let k = 0; k < 60 * 40 && !passe; k++) {
      CL.step(1);
      if (P.touche(o, tr.pos.x, tr.pos.z, Math.sin(tr.h), Math.cos(tr.h), L, W)) touche++;
      if (tr.pos.x < 40 && tr.pos.x > it.x) vmin = Math.min(vmin, tr.v);
      decal = Math.max(decal, CL.pilote.decal);
      if (tr.pos.x < it.x - 15) passe = true;
    }
    ct.id = null; P.freiner();
    log.push([`la conduite assistée : le panneau couché dépasse dans sa file ; elle le contourne (décalée de ${decal.toFixed(2)} m), ou s'arrête devant ; jamais dessus (${touche} images ; ${passe ? 'passée' : 'arrêtée devant'}, ${vmin.toFixed(1)} m/s au plus lent)`, touche === 0 && (passe || vmin < 0.3)]);
    return log;
  });
  // 12. une voiture du château, une balise couchée en travers de sa file : elle s'arrête, la contourne par l'autre file (rien
  // ne descend), revient ; jamais dessus
  await etape('chateau-poteau', () => {
    const log = [], M = CL.mobilier, J = CL.jeu, R = CL.relief.ROUTE, Vg = CL.village;
    if (J.auVolant) { CL.tr.v = 0; CL.agir(); CL.finirGeste(); CL.step(5); }
    J.joueur.placer(-99, -55, 0); CL.step(3);
    // une balise debout, sur le bord droit de la montée (son côté, d'après la route : à droite de qui monte), sur la pente
    let b = null, dir = null;
    for (const x of M.liste) {
      if (x.genre !== 'balise' || x.etat !== 'debout' || CL.relief.sol(x.x, x.z) < 4) continue;
      let i0 = 0, d0 = 1e9; for (let i = 2; i < R.n - 2; i++) { const d = Math.hypot(R.x[i] - x.x, R.z[i] - x.z); if (d < d0) { d0 = d; i0 = i; } }
      const tx = R.x[i0 + 2] - R.x[i0 - 2], tz = R.z[i0 + 2] - R.z[i0 - 2], l = Math.hypot(tx, tz), nx = -tz / l, nz = tx / l; // (la droite de qui monte)
      if ((x.x - R.x[i0]) * nx + (x.z - R.z[i0]) * nz > 2.5 && d0 < 5) { b = x; dir = [-nx, -nz]; break; }
    }
    if (!b) return [['une balise sur le bord droit de la montée', false]];
    P.renverse(b, dir[0], dir[1], 4);
    const o = b.obs; b.du = 1e9;
    if (!o) return [['la balise couchée', false]];
    // la voiture du château la plus basse, 40 m avant la balise ; l'autre au loin, sur le tour
    const [vo, autre] = [...Vg.voitures].sort((a, c) => a.s - c.s), C = vo.C;
    let sB = 0, dB = 1e9; for (let i = 0; i < C.n; i++) { const d = Math.hypot(C.X[i] - o.x, C.Z[i] - o.z); if (d < dB) { dB = d; sB = i; } }
    if (sB > C.L / 2) return [['la balise sur le chemin de la montée', false]];
    if (autre) { autre.s = sB + 260; autre.v = 0; autre.poser(); }
    vo.s = Math.max(0, sB - 40); vo.v = 6; vo.a = 0; vo.range = 0; vo.dec = vo.decV = vo.decBut = 0; vo.detresse = 0; vo.poser();
    let touche = 0, arretee = false, decMax = 0;
    for (let k = 0; k < 60 * 60 && vo.s < sB + 15; k++) {
      CL.step(1);
      if (P.touche(o, vo.x, vo.z, vo.ax, vo.az, 2.1, 0.95)) touche++;
      if (vo.v < 0.3 && vo.s < sB) arretee = true;
      decMax = Math.max(decMax, vo.dec);
    }
    log.push([`une voiture du château, une balise couchée dans sa file (${o.r.toFixed(2)} m de demi-largeur) : elle s'arrête (${arretee}), la contourne par l'autre file (décalée de ${decMax.toFixed(1)} m), passe (${vo.s > sB + 14}) ; jamais dessus (${touche} images)`, arretee && decMax > 0.8 && vo.s > sB + 14 && touche === 0]);
    return log;
  });
}

if (scenario === 'boites') {
  // les boîtes aux lettres et les poubelles qu'on renverse (mobilier.js, particules.js Debris ; Teddy, 09/12/2026 : « les
  // boites aux lettres ne se detruisent pas : il faut et poubelles aussi avec un effet de lettre ou detritus qui volent » ;
  // qui les remet ? « Comme les poteaux ») : le registre (dix boîtes aux lettres, huit poubelles, sept corbeilles ; leur porte,
  // leur couvercle ; après les poteaux, pour les parties enregistrées ; rien près d'un arrêt de livraison) ; le van sur une
  // poubelle du bourg (elle s'envole en tournoyant, le couvercle s'ouvre, les détritus jaillissent, le papier plane, les
  // canettes roulent ; ce qui ne reste pas disparaît) ; le tracteur sur une boîte aux lettres de la route du château (la porte,
  // les lettres et les publicités) ; le van sur une corbeille du square (elle roule) ; le vélo, au pas puis lancé ; une voiture
  // de la départementale passe ; l'équipe ramasse et relève (la poubelle, la boîte aux lettres) ; la sauvegarde ; le coût ;
  // des captures en plein envol, de près et depuis la caméra du jeu
  const etape = async (nom, f, ...a) => { const r = await ev(f, ...a).catch(e => [['scénario interrompu (' + nom + ') : ' + e.message + ' ' + String(e.stack || '').split('\n').slice(1, 4).join(' / '), false]]); for (const [msg, c] of r) ok(c, msg); };
  await ev(() => {
    CL.jouer(); CL.step(120);
    const M = CL.mobilier, J = CL.jeu, D = M.debris;
    // les sons demandés (audio.js : renverse), notés
    window.SONS = []; const s0 = CL.son.renverse; CL.son.renverse = function (n, k) { SONS.push(n); return s0.call(this, n, k); };
    // (le suivi des morceaux, à chaque pas des débris : les captures laissent tourner le jeu entre deux appels, rien n'est
    // perdu)
    const maj0 = D.maj; D.maj = function (dt) { maj0.call(this, dt); if (window.P && P.suivi && P.suivi.on) P.suivre(P.suivi.it, false, dt); };
    J.minutes = Math.floor(J.minutes / 1440) * 1440 + 600; CL.step(2); // (un mardi, 10 h)
    window.P = {
      pres: (genre, x, z, d = 1) => M.liste.find(it => it.genre === genre && Math.hypot(it.x - x, it.z - z) < d),
      // le véhicule conduit lancé de recul mètres en arrière, dans le sens (dx, dz), décalé de (ox, oz), jusqu'à v ; il
      // s'arrête 14 images après le choc
      lancer(it, dx, dz, recul, v, ox = 0, oz = 0) {
        const tr = CL.tr, ct = CL.ctrl, l = Math.hypot(dx, dz); dx /= l; dz /= l;
        CL.teleporter(it.x - dx * recul + ox, it.z - dz * recul + oz, Math.atan2(dx, dz)); CL.step(2);
        let vAvant = 0, vApres = null, t0 = -1; const autres = [], debout0 = new Set(M.liste.filter(x => x.etat === 'debout'));
        P.suivi = null; SONS.length = 0;
        for (let k = 0; k < 60 * 14; k++) {
          ct.ky = tr.v < v ? -1 : 0;
          const avant = tr.v; CL.step(1);
          if (t0 < 0 && it.etat !== 'debout') { t0 = k; vAvant = avant; P.tDit = tr.tDit; P.suivre(it, true); }
          if (t0 >= 0 && k === t0 + 6) vApres = tr.v;
          if (t0 >= 0 && k >= t0 + 6) break;
        }
        ct.ky = 0;
        for (const x of debout0) if (x !== it && x.etat !== 'debout') autres.push(x.genre);
        return { vAvant, vApres, autres, touche: t0 >= 0 };
      },
      // ce qu'on suit, image par image, après un choc : la plus grande hauteur de l'objet, son ouverture, ce qui vole (de
      // chaque morceau : quand il touche le sol, sa vitesse de descente une fois l'élan passé)
      suivre(it, debut, dt = 1 / 60) {
        if (debut) P.suivi = { on: true, it, t: 0, haut: 0, ouv: 0, vol: !!it.chute.vol, n0: D.n, nMax: 0, airMax: 0, papierMax: 0, m: new Map(), sons: [] };
        const S = P.suivi; S.t += debut ? 0 : dt;
        if (it.g) { const y = it.g.position.y - CL.relief.sol(it.g.position.x, it.g.position.z); S.haut = Math.max(S.haut, y); }
        if (it.chute) S.ouv = Math.max(S.ouv, it.chute.ouv || 0);
        const c = D.compter(); S.nMax = Math.max(S.nMax, c.n); S.airMax = Math.max(S.airMax, c.air); S.papierMax = Math.max(S.papierMax, c.papierAir);
        for (const L of D.listes) for (const p of L) {
          if (p.it !== it && !S.m.has(p)) continue;
          let e = S.m.get(p);
          if (!e) { e = { nom: p.nom, t0: S.t, tSol: -1, y: p.y, haut: p.y - p.gy, vys: [], pr: [] }; S.m.set(p, e); }
          if (e.tSol < 0 && (p.tombe || p.mode !== 0)) e.tSol = S.t - e.t0; // (il touche le sol, la première fois)
          if (p.mode === 0) { e.haut = Math.max(e.haut, p.y - p.gy); if (S.t - e.t0 > 0.9 && dt > 0) e.vys.push((p.y - e.y) / dt); e.pr.push(p.pr); }
          e.y = p.y;
        }
      },
      // les morceaux suivis : combien de chaque sorte, en combien de temps ils touchent le sol (le papier, le reste), leur
      // descente une fois l'élan passé, leur hauteur
      bilan() {
        const S = P.suivi, par = {}, papier = [], lourd = [], vys = [], hauts = [];
        let balance = 0;
        for (const e of S.m.values()) {
          par[e.nom] = (par[e.nom] || 0) + 1;
          const pap = ['lettre', 'kraft', 'pub', 'papier', 'sac'].includes(e.nom);
          if (e.tSol >= 0 && e.t0 < 0.05 && (pap || ['canette', 'bouteille', 'trognon', 'noir'].includes(e.nom))) (pap ? papier : lourd).push(e.tSol); // (lancés au choc : le papier, ce qui est lourd)
          if (pap) { vys.push(...e.vys); hauts.push(e.haut); let s = 0; for (let i = 1; i < e.pr.length; i++) if (Math.sign(e.pr[i]) !== Math.sign(e.pr[i - 1])) s++; if (s >= 2) balance++; }
        }
        const moy = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN;
        return { par, n: S.m.size, tPapier: moy(papier), tLourd: moy(lourd), vy: moy(vys), haut: hauts.length ? Math.max(...hauts) : 0, balance, papiers: papier.length };
      },
      freiner() { const tr = CL.tr, ct = CL.ctrl; for (let k = 0; k < 300 && Math.abs(tr.v) > 0.1; k++) { ct.ky = tr.v > 0 ? 1 : -1; CL.step(1); } ct.ky = 0; CL.step(5); },
      // couché : plus de boîte, son décor caché (porte comprise), un maillage par terre
      couche(it) {
        const cache = m => m.every(mo => { const a = mo.m.geometry.index.array; for (let i = mo.i0; i < mo.i0 + mo.n; i++) if (a[i] !== a[mo.i0]) return false; return true; });
        return { libre: it.boites.every(b => !CL.col.boites.includes(b)), cache: cache(it.plage.morceaux) && (!it.ab || cache(it.ab.plage.morceaux)), g: !!it.g && !!it.g.parent, etat: it.etat };
      },
      // remis : sa boîte, ses triangles (porte comprise), plus de maillage, plus rien par terre à lui
      remis(it) {
        const ori = m => m.every(mo => !mo.orig || mo.orig.every((v, i) => mo.m.geometry.index.array[mo.i0 + i] === v));
        let n = 0; for (const L of D.listes) for (const p of L) if (p.it === it) n++;
        return it.etat === 'debout' && !it.g && it.boites.every(b => CL.col.boites.includes(b)) && ori(it.plage.morceaux) && (!it.ab || ori(it.ab.plage.morceaux)) && n === 0;
      },
      restes: it => D.restes(it, []).length,
      // la caméra posée de l'autre côté de l'objet couché, à l'opposé du véhicule conduit, à d mètres, h plus haut
      vue(it, d, h) {
        const g = it.g.position, tr = CL.tr.pos; let ux = g.x - tr.x, uz = g.z - tr.z; const l = Math.hypot(ux, uz) || 1; ux /= l; uz /= l;
        CL.photo(g.x + ux * d - uz * 1.5, g.y + h, g.z + uz * d + ux * 1.5, g.x - ux * 0.5, g.y + 0.2, g.z - uz * 0.5);
      },
      // l'angle d'ouverture de sa porte, de son couvercle (le maillage)
      ouv: it => it.gAb ? 2 * Math.acos(Math.min(1, Math.abs(it.gAb.quaternion.w))) : 0,
    };
  });
  // 1. le registre
  await etape('registre', () => {
    const log = [], M = CL.mobilier, L = M.liste, l = CL.monde.lieux, n = {};
    const N = L.filter(it => ['boite', 'poubelle', 'corbeille'].includes(it.genre));
    for (const it of N) n[it.genre] = (n[it.genre] || 0) + 1;
    const sans = N.filter(it => !it.plage.morceaux.length || !it.boites.length || !it.boites.every(b => CL.col.boites.includes(b)));
    const portes = N.filter(it => it.ab && it.ab.plage.morceaux.length);
    const k0 = L.findIndex(it => N.includes(it)), ordre = L.slice(k0).every(it => N.includes(it)) && L.every((it, k) => it.k === k);
    log.push([`le registre : ${n.boite} boîtes aux lettres, ${n.poubelle} poubelles, ${n.corbeille} corbeilles (${N.length}) ; toutes avec leur décor et leur boîte posée ; ${portes.length} avec leur porte ou leur couvercle à part ; rangées après les ${k0} poteaux et panneaux (leurs numéros de sauvegarde n'ont pas bougé)`,
      n.boite === 10 && n.poubelle === 8 && n.corbeille === 7 && !sans.length && portes.length === 18 && ordre && k0 >= 150]);
    // rien près de là où l'on s'arrête pour livrer (la tournée, les douze prospects, le château) ni d'une porte de client
    const pts = [...Object.values(l.arrets), ...Object.values(l.portes || {}), ...Object.values(l.arretsChateau || {}), ...Object.values(l.restaurateurs || {}).map(r => r && r.arret).filter(Boolean)].filter(p => p && p.x !== undefined);
    let dmin = 1e9, pire = null;
    for (const it of N) for (const p of pts) { const d = Math.hypot(it.x - p.x, it.z - p.z); if (d < dmin) { dmin = d; pire = it; } }
    log.push([`aucune à moins de 3 m d'un arrêt de livraison ou d'une porte de client (${pts.length} lieux ; la plus proche à ${dmin.toFixed(1)} m : ${pire && pire.genre} en ${pire && pire.x.toFixed(1)}, ${pire && pire.z.toFixed(1)})`, dmin > 3]);
    log.push(['rien de renversé : rien de plus dessiné (les trois instances de débris cachées, aucun débris)', M.debris.n === 0 && M.debris.ims.every(m => !m.visible) && !CL.scene.children.some(o => o.name === 'mobilier renversé')]);
    return log;
  });
  // au repos (rien de renversé), à pied devant une poubelle du bourg : ce que coûte une image
  await etape('repos', () => {
    const it = P.pres('poubelle', 96.5, 17.8, 0.3);
    CL.jeu.joueur.placer(it.x - 6, it.z - 5, 0.8); CL.step(3); CL.photo(it.x - 7, 2.4, it.z - 6, it.x, 0.8, it.z);
    window.P.repos = CL.bench(60);
    CL.photo(it.x - 4.5, 2.2, it.z - 4.5, it.x + 0.5, 0.6, it.z);
    return [[`au repos, devant une poubelle du bourg : ${P.repos}`, true]];
  });
  await capture('boites-poubelle-avant');
  // 2. le van sur la poubelle de la rangée sud (96,5), lancé à 9 m/s le long du trottoir
  await etape('van-poubelle', () => {
    const log = [], M = CL.mobilier, J = CL.jeu, D = M.debris;
    const auVan = CL.remonter('van');
    const it = P.pres('poubelle', 96.5, 17.8, 0.3);
    const r = P.lancer(it, 1, 0, 14, 9, 0, -0.9);
    const c = it.chute;
    window.P.van = { it, r, sons: [...SONS], vol: c && !!c.vol, T: c && c.T, tours: c && c.vol ? (c.om * c.T - c.rest) / (2 * Math.PI) : 0 };
    log.push([`le van à ${r.vAvant.toFixed(1)} m/s sur la poubelle : il continue (${(r.vApres ?? 0).toFixed(1)} m/s) ; elle s'envole (${P.van.vol ? 'en ' + P.van.T.toFixed(2) + ' s, ' + P.van.tours.toFixed(0) + ' tour en plus' : 'non'}) ; aucun autre renversé (${r.autres.join(', ') || 'aucun'})`,
      auVan && r.touche && r.vApres > r.vAvant * 0.85 && P.van.vol && !r.autres.length]);
    log.push([`au choc : ${D.compter().air} détritus en l'air ; les sons : ${SONS.join(', ')}`, D.compter().air >= 8 && SONS.includes('bac') && SONS.includes('papiers')]);
    // (de près : derrière, au ras de la façade, la poubelle qui s'envole de ce côté, le van qui file à côté)
    { const g = it.g.position; CL.photo(it.x - 5.5, 1.5, it.z + 0.5, g.x + 0.8, g.y + 0.8, g.z); }
    return log;
  });
  await capture('boites-poubelle-envol');
  await ev(() => { CL.ctrl.ky = 1; CL.photo(); CL.step(1); });
  await capture('boites-poubelle-envol-jeu');
  await etape('van-poubelle-2', () => {
    const log = [], M = CL.mobilier, D = M.debris, it = P.van.it;
    CL.ctrl.ky = 0; P.freiner();
    CL.step(60 * 6);
    const b = P.bilan(), c = it.chute, sons = [...new Set(SONS)];
    log.push([`la poubelle a volé à ${P.suivi.haut.toFixed(2)} m au plus haut ; couchée à ${Math.hypot(it.g.position.x - it.x, it.g.position.z - it.z).toFixed(1)} m de sa place, son couvercle ouvert (${(P.ouv(it) * 180 / Math.PI).toFixed(0)} degrés ; ${(P.suivi.ouv * 180 / Math.PI).toFixed(0)} au plus)`, P.suivi.haut > 0.3 && it.etat === 'couche' && P.ouv(it) > 0.3 && P.couche(it).libre && P.couche(it).cache]);
    log.push([`${b.n} détritus (${Object.entries(b.par).map(([k, v]) => k + ' ' + v).join(', ')}) ; au sol, le papier en ${b.tPapier.toFixed(2)} s en moyenne, les canettes et le reste de lourd en ${b.tLourd.toFixed(2)} s ; le papier plane (${b.vy.toFixed(2)} m/s une fois l'élan passé), monte jusqu'à ${b.haut.toFixed(1)} m, ${b.balance} sur ${b.papiers} se balancent`,
      b.n >= 12 && !(b.tPapier < b.tLourd * 1.3) && b.vy > -1.8 && b.vy < -0.3 && b.haut > 1.5 && b.balance >= 1 && (b.par.canette || 0) + (b.par.bouteille || 0) >= 1]);
    log.push([`les sons : ${sons.join(', ')} (le plastique creux, le couvercle qui claque, les papiers, le sol, une canette)`, ['bac', 'papiers', 'sol'].every(s => sons.includes(s)) && (sons.includes('canette') || sons.includes('plastique')) && sons.includes('couvercle')]);
    window.P.restes0 = P.restes(it);
    log.push([`par terre : ${D.compter().sol} morceaux, dont ${P.restes0} gardés pour l'équipe`, P.restes0 >= 2 && P.restes0 <= 9]);
    P.vue(it, 4.5, 3);
    return log;
  });
  await capture('boites-poubelle-sol');
  // ce qui n'est pas gardé disparaît ; une voiture de la départementale passe sans s'arrêter (la poubelle couchée sur le trottoir)
  await etape('disparus', () => {
    const log = [], M = CL.mobilier, D = M.debris, it = P.van.it;
    for (const v of CL.voitures()) { v.x = v.sens > 0 ? -330 : 330; v.dep = 0; v.z = v.zVoie; v.passe = null; }
    const V = CL.voitures().slice().sort((a, b) => Math.abs(b.zVoie - it.z) - Math.abs(a.zVoie - it.z)).pop(); V.x = it.x - V.sens * 70; V.v = V.vmax; V.a = 0; V.arret = 0; V.immobile = 0;
    let vmin = 99, passe = false, pourquoi = '';
    for (let k = 0; k < 60 * 50; k++) {
      CL.step(1);
      if (Math.abs(V.x - it.x) < 25 && V.v < vmin) { vmin = V.v; const o = V.obst; pourquoi = `en ${(V.x - it.x).toFixed(1)} m, voie ${V.z.toFixed(1)}, ${o ? (o.couche ? 'un couché ' + o.z0.toFixed(1) + ' à ' + o.z1.toFixed(1) : o.veh ? 'un véhicule en ' + o.x.toFixed(1) + ', ' + o.z.toFixed(1) : 'un obstacle en ' + (o.x ?? 0).toFixed(1) + ', ' + (o.z ?? 0).toFixed(1)) : 'rien devant (une voiture ?)'}`; }
      if ((V.x - it.x) * V.sens > 30) passe = true;
    }
    const c = D.compter();
    log.push([`50 s plus tard : ${c.n} morceaux par terre, tous gardés pour l'équipe (${c.gardes}) ; les autres ont disparu (${D.stats.lances} lancés)`, c.n === c.gardes && c.gardes === P.restes0 && c.air === 0]);
    log.push([`une voiture de la départementale passe à côté de la poubelle couchée sans s'arrêter (au plus lent ${vmin.toFixed(1)} m/s${vmin < 4 ? ', ' + pourquoi : ''} ; COUCHES ${it.obs ? 'la voit, de z = ' + it.obs.z0.toFixed(1) + ' à ' + it.obs.z1.toFixed(1) : 'rien'})`, passe && vmin > 4]);
    return log;
  });
  // 3. le tracteur sur une boîte aux lettres de la route du château (la plus basse) : sa porte, les lettres
  await etape('tracteur-boite', () => {
    const log = [], M = CL.mobilier, D = M.debris, R = CL.relief.ROUTE;
    CL.agir(); CL.finirGeste(); CL.step(5);
    const auT = CL.remonter('tracteur');
    const it = M.liste.filter(x => x.genre === 'boite').sort((a, b) => CL.relief.sol(a.x, a.z) - CL.relief.sol(b.x, b.z))[0];
    let i0 = 0, d0 = 1e9; for (let i = 2; i < R.n - 2; i++) { const d = Math.hypot(R.x[i] - it.x, R.z[i] - it.z); if (d < d0) { d0 = d; i0 = i; } }
    const tx = R.x[i0 + 2] - R.x[i0 - 2], tz = R.z[i0 + 2] - R.z[i0 - 2], l = Math.hypot(tx, tz), ux = tx / l, uz = tz / l, nx = it.x - R.x[i0], nz = it.z - R.z[i0], lat = nx * -uz + nz * ux;
    // (sur la chaussée, décalé vers la boîte : le bord du tracteur la touche)
    const s = Math.sign(lat), ox = uz * s * 0.9, oz = -ux * s * 0.9;
    const r = P.lancer(it, ux, uz, 14, 5, ox, oz);
    window.P.boite = { it, sons: [...SONS] };
    log.push([`le tracteur à ${r.vAvant.toFixed(1)} m/s sur une boîte aux lettres : il continue (${(r.vApres ?? 0).toFixed(1)} m/s) ; aucun autre renversé (${r.autres.join(', ') || 'aucun'})`, auT && r.touche && r.vApres > r.vAvant * 0.85 && !r.autres.length]);
    const c = D.compter();
    log.push([`au choc : ${c.air} lettres en l'air ; les sons : ${SONS.join(', ')}`, c.air >= 4 && SONS.includes('boite') && SONS.includes('papiers')]);
    { const y = CL.relief.sol(it.x, it.z); CL.photo(it.x + ux * 2.8 - uz * s * 3.2, y + 2.0, it.z + uz * 2.8 + ux * s * 3.2, it.x + ux * 0.6, y + 1.0, it.z + uz * 0.6); }
    return log;
  });
  await capture('boites-lettres-envol');
  await ev(() => { CL.photo(); CL.step(1); });
  await capture('boites-lettres-envol-jeu');
  await etape('tracteur-boite-2', () => {
    const log = [], M = CL.mobilier, D = M.debris, it = P.boite.it;
    P.freiner();
    CL.step(60 * 6);
    const b = P.bilan();
    log.push([`la boîte aux lettres couchée au pied de son poteau (${Math.hypot(it.g.position.x - it.x, it.g.position.z - it.z).toFixed(2)} m), sa porte ouverte (${(P.ouv(it) * 180 / Math.PI).toFixed(0)} degrés)`, it.etat === 'couche' && Math.hypot(it.g.position.x - it.x, it.g.position.z - it.z) < 0.3 && P.ouv(it) > 0.4 && P.couche(it).cache]);
    log.push([`${b.n} lettres (${Object.entries(b.par).map(([k, v]) => k + ' ' + v).join(', ')}) : une ou deux publicités ; au sol en ${b.tPapier.toFixed(2)} s en moyenne ; elles planent (${b.vy.toFixed(2)} m/s), ${b.balance} sur ${b.papiers} se balancent`, b.n >= 5 && (b.par.pub === 1 || b.par.pub === 2) && b.tPapier > 1.2 && b.vy > -1.8 && b.vy < -0.3]);
    P.vue(it, 4, 2.6);
    return log;
  });
  await capture('boites-lettres-sol');
  // 4. le van sur une corbeille du square du quartier des Varennes : elle s'envole, couchée elle roule
  await etape('corbeille', () => {
    const log = [], M = CL.mobilier, D = M.debris;
    CL.agir(); CL.finirGeste(); CL.step(5);
    CL.remonter('van');
    const it = P.pres('corbeille', -12, -159.3, 0.3) || M.liste.find(x => x.genre === 'corbeille');
    let best = null;
    for (let a = 0; a < 16; a++) { const dx = Math.cos(a * Math.PI / 8), dz = Math.sin(a * Math.PI / 8); const ok = [3, 6, 9, 12].every(d => { const S = new CL.camera.position.constructor(it.x - dx * d, 0, it.z - dz * d); return !CL.col.resoudre(S, 1.3); }); if (ok) { best = [dx, dz]; break; } }
    if (!best) return [['un chemin dégagé jusqu\'à la corbeille', false]];
    const r = P.lancer(it, best[0], best[1], 12, 7, -best[1] * 0.7, best[0] * 0.7);
    P.freiner();
    let roule = 0; for (let k = 0; k < 60 * 4; k++) { CL.step(1); if (it.chute && it.chute.ro) roule = Math.max(roule, Math.abs(it.chute.ro)); }
    log.push([`le van à ${r.vAvant.toFixed(1)} m/s sur une corbeille : couchée (${it.etat}), elle a roulé sur son flanc (${(roule * 180 / Math.PI).toFixed(0)} degrés) ; ${P.bilan().n} détritus ; les sons : ${[...new Set(SONS)].join(', ')}`, r.touche && it.etat === 'couche' && roule > 0.5 && P.bilan().n >= 3 && SONS.includes('corbeille')]);
    P.vue(it, 4.5, 3);
    return log;
  });
  await capture('boites-corbeille');
  // 5. le vélo : au pas, il bute contre la poubelle (rien) ; lancé, il la renverse (« Oups ! »)
  await etape('velo', () => {
    const log = [], M = CL.mobilier, J = CL.jeu;
    CL.agir(); CL.finirGeste(); CL.step(5);
    const G0 = CL.gares.find(g => !g.pris && !g.mur && g.genre !== 'enfant'), co = Math.cos(G0.h), si = Math.sin(G0.h);
    for (const k of [1, -1, 1.4, -1.4]) { CL.teleporter(G0.x - co * 0.75 * k, G0.z + si * 0.75 * k, G0.h); CL.step(3); const q = CL.veloProche; if (q && q.gare === G0) { CL.prendreVelo(q); CL.finirGeste(); CL.step(5); break; } }
    if (!(J.auVolant && J.veh.genre === 'velo')) return [['sur un vélo', false]];
    for (const v of CL.voitures()) { v.x = v.sens > 0 ? -330 : 330; v.dep = 0; v.z = v.zVoie; v.passe = null; }
    // (en biais, de l'autre trottoir : la poubelle de la rangée sud, en 134)
    const it = P.pres('poubelle', 134, 17.8, 0.3), dx = 0.8, dz = 0.6;
    CL.teleporter(it.x - dx * 6, it.z - dz * 6, Math.atan2(dx, dz)); CL.step(2);
    let vmax = 0; for (let k = 0; k < 60 * 6; k++) { CL.ctrl.ky = CL.tr.v < 2.2 ? -1 : 0; CL.step(1); vmax = Math.max(vmax, CL.tr.v); } CL.ctrl.ky = 0;
    log.push([`au pas (${vmax.toFixed(1)} m/s), le vélo bute contre la poubelle : elle reste debout (${it.etat})`, it.etat === 'debout']);
    P.freiner(); CL.step(240);
    const r2 = P.lancer(it, dx, dz, 20, 5.6);
    log.push([`lancé (${r2.vAvant.toFixed(1)} m/s), il la renverse (${it.etat}) ; « Oups ! » (${P.tDit > 2.5})`, r2.touche && r2.vAvant > 4.2 && it.etat !== 'debout' && P.tDit > 2.5]);
    P.freiner();
    for (let k = 0; k < 60 * 3; k++) CL.step(1);
    CL.agir(); CL.finirGeste(); CL.step(5);
    return log;
  });
  // 6. la sauvegarde : ce qui est par terre (la poubelle, son couvercle, ce qui attend l'équipe), gardé puis repris
  await etape('sauvegarde', () => {
    const log = [], M = CL.mobilier, D = M.debris, it = P.van.it;
    const S = JSON.stringify(M.instantane()), e = JSON.parse(S).find(x => x[0] === it.k);
    const liste = () => D.restes(it, []).map(p => [p.nom, p.x, p.z]).sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1]);
    const pose0 = it.g.position.clone(), ouv0 = P.ouv(it), r0 = liste();
    log.push([`la partie garde la poubelle couchée, son couvercle (${e && e[3].ouv}) et ce qui attend l'équipe (${e && e[5] ? e[5].length : 0} morceaux) : ${S.length} caractères pour ${JSON.parse(S).length} objets par terre`, !!e && e[3].ouv > 0.3 && e[5] && e[5].length === P.restes0]);
    // (la page rechargée : tout remis, puis repris)
    const couches = M.liste.filter(x => x.etat === 'couche'); for (const x of couches) M.remettre(x);
    CL.step(60);
    const vide = D.n === 0 && couches.every(x => x.etat === 'debout');
    M.reprendre(JSON.parse(S));
    CL.step(30);
    const r1 = liste(), memes = r0.length === r1.length && r0.every((a, i) => a[0] === r1[i][0] && Math.abs(a[1] - r1[i][1]) < 0.002 && Math.abs(a[2] - r1[i][2]) < 0.002);
    log.push([`reprise : couchée là où elle était (${it.g ? it.g.position.distanceTo(pose0).toFixed(3) : '?'} m), son couvercle ouvert pareil (${(ouv0 * 180 / Math.PI).toFixed(0)} puis ${(P.ouv(it) * 180 / Math.PI).toFixed(0)} degrés), les mêmes morceaux par terre aux mêmes places (${memes ? r1.length + ', à 2 mm près' : JSON.stringify(r0) + ' / ' + JSON.stringify(r1)})`,
      vide && it.etat === 'couche' && it.g && it.g.position.distanceTo(pose0) < 0.01 && Math.abs(P.ouv(it) - ouv0) < 0.02 && memes && P.couche(it).cache]);
    return log;
  });
  // 7. ce que ça coûte : au repos (rien en l'air, rien par terre), puis pendant l'effet (une poubelle renversée)
  await etape('cout', () => {
    const log = [], M = CL.mobilier, D = M.debris, J = CL.jeu, tr = CL.tr;
    if (P.suivi) P.suivi.on = false; // (le suivi du banc ne compte pas)
    // heurter : à chaque image, pour le véhicule conduit (sans rien toucher, au bourg)
    const x0 = tr.pos.x, z0 = tr.pos.z, v0 = tr.v; tr.pos.set(60, 0, 10); tr.v = 12; tr.vT = 0;
    const t0 = performance.now(); let n = 0; for (let k = 0; k < 20000; k++) n += M.heurter(tr, 'van', 1 / 60);
    const hm = (performance.now() - t0) / 20000; tr.pos.set(x0, 0, z0); tr.v = v0;
    // le même cadrage qu'au repos, devant une autre poubelle de la rangée sud ; renversée vers la rue, à 8 m/s
    const it = P.pres('poubelle', 52, 17.8, 0.3);
    J.joueur.placer(it.x - 6, it.z - 5, 0.8); CL.step(3); CL.photo(it.x - 7, 2.4, it.z - 6, it.x, 0.8, it.z);
    const repos = CL.bench(120);
    M.renverser(it, 0, -8, it.x, it.z + 1.2, null);
    const nMax = D.compter().n;
    let tm = 0, ni = 0; const maj0 = D.maj; D.maj = function (dt) { const a = performance.now(); maj0.call(this, dt); tm += performance.now() - a; ni++; };
    const effet = CL.bench(120);
    D.maj = maj0;
    log.push([`au repos (le même cadrage, rien de renversé) : ${repos} ; pendant l'effet (une poubelle renversée, ${nMax} morceaux lancés, ${D.compter().air} encore en l'air après deux secondes) : ${effet} ; les débris : ${(tm / Math.max(1, ni) * 1000).toFixed(1)} µs par image, ${D.ims.filter(m => m.visible).length} appels de dessin ; heurter ${(hm * 1000).toFixed(2)} µs par image (${n})`, n === 0]);
    log.push([`renversées ${M.stats.renverses}, ${D.stats.lances} morceaux lancés en tout`, M.stats.renverses >= 5]);
    return log;
  });
  // (le van, arrêté près de la poubelle couchée : l'équipe attendrait qu'il s'en aille ; on le gare dans la rue)
  await ev(() => { CL.remonter('van'); CL.teleporter(60, 11.7, Math.PI / 2); CL.step(2); CL.agir(); CL.finirGeste(); CL.step(5); });
  // 8. l'équipe : la poubelle de la rangée sud (96,5), regardée de près à 10 h un jour ouvré : le cône, ils ramassent, elle
  // est relevée, roulée à sa place ; remise
  await etape('equipe-poubelle', () => {
    const log = [], M = CL.mobilier, J = CL.jeu, it = P.van.it;
    let d = Math.floor(J.minutes / 1440) + 1; while (d % 7 === 4 || d % 7 === 5 || d === 17 || d === 24) d++; J.minutes = d * 1440 + 600;
    for (const x of M.liste) if (x.etat === 'couche' && x !== it) M.remettre(x); // (les autres, loin : remis)
    const g = it.g.position;
    J.joueur.placer(g.x - 9, g.z - 6, 0.8); CL.step(3);
    CL.photo(g.x - 10, 3.5, g.z - 8, g.x, 0.6, g.z); CL.renderer.render(CL.scene, CL.camera);
    M.forcer(it);
    let E = null; for (let k = 0; k < 600 && !E; k++) { CL.step(1); E = M.equipe; }
    if (!E) return [['une équipe vient pour la poubelle', false]];
    window.P.E = E; const r0 = P.restes(it);
    let ramasses = 0, releve = false, roule = 0, p0 = null, cone = false;
    for (let k = 0; k < 60 * 60 && !(E.sa >= 3 && E.sb >= 2); k++) { CL.step(1); if (E.sb >= 2) cone = true; if (E.sa === 2) releve = true; }
    log.push([`une équipe vient (phase ${E.phase}) : le cône posé (${cone}) ; ils ramassent (${r0 - P.restes(it)} sur ${r0} déjà) ; A relève la poubelle (${releve}) et la roule vers sa place`, E.phase === 30 && cone && releve && M.cone.parent === CL.scene]);
    { const a = E.A.w.p.pos; CL.photo(a.x - 4, 2.4, a.z - 4.5, a.x + 0.3, 0.7, a.z); }
    return log;
  });
  await capture('boites-equipe-releve');
  await etape('equipe-poubelle-2', () => {
    const log = [], M = CL.mobilier, E = P.E, it = P.van.it;
    let roule = false;
    for (let k = 0; k < 60 * 120 && it.etat !== 'debout'; k++) { CL.step(1); if (E.sa === 3) roule = true; }
    log.push([`roulée jusqu'à sa place (${roule}), tout ramassé (${P.restes(it)}), remise dans le décor : son couvercle, sa boîte, ses triangles ; plus de maillage à elle`, P.remis(it) && M.stats.parEquipe >= 1]);
    let parti = false; for (let k = 0; k < 60 * 120 && !parti; k++) { CL.step(1); parti = !M.equipe; }
    log.push(['ils reprennent le cône et repartent', parti]);
    return log;
  });
  await ev(() => { const it = P.van.it; CL.photo(it.x - 3, 1.8, it.z - 3.5, it.x, 0.5, it.z); });
  await capture('boites-poubelle-remise');
  // 9. la boîte aux lettres : renversée là où on la regarde ; l'équipe ramasse les lettres, la relève à deux sur son pied
  await etape('equipe-boite', () => {
    const log = [], M = CL.mobilier, J = CL.jeu, D = M.debris;
    const it = M.liste.filter(x => x.genre === 'boite').sort((a, b) => CL.relief.sol(a.x, a.z) - CL.relief.sol(b.x, b.z))[1];
    J.joueur.placer(it.x + 3, it.z + 3, 0); CL.step(3);
    const R = CL.relief.ROUTE; let i0 = 0, d0 = 1e9; for (let i = 0; i < R.n; i++) { const d = Math.hypot(R.x[i] - it.x, R.z[i] - it.z); if (d < d0) { d0 = d; i0 = i; } }
    const nx = it.x - R.x[i0], nz = it.z - R.z[i0], l = Math.hypot(nx, nz) || 1;
    M.renverser(it, nx / l * 4, nz / l * 4, it.x - nx / l * 1.2, it.z - nz / l * 1.2, null);
    for (let k = 0; k < 60 * 8; k++) CL.step(1);
    const r0 = P.restes(it), y = CL.relief.sol(it.x, it.z);
    J.joueur.placer(it.x - nx / l * 9, it.z - nz / l * 9, 0); CL.step(3);
    CL.photo(it.x - nx / l * 10 + 2, y + 3.5, it.z - nz / l * 10 + 2, it.x, y + 0.5, it.z); CL.renderer.render(CL.scene, CL.camera);
    M.forcer(it);
    let E = null; for (let k = 0; k < 600 && !E; k++) { CL.step(1); E = M.equipe; }
    if (!E) return [['une équipe vient pour la boîte aux lettres', false]];
    let leve = false; for (let k = 0; k < 60 * 120 && !(E.sa === 7 && E.ta > 1.2); k++) { CL.step(1); if (E.sa === 7) leve = true; }
    window.P.bl = it;
    log.push([`une équipe vient pour la boîte aux lettres (${r0} morceaux à ramasser) : ils ramassent tout (${P.restes(it)}), puis la relèvent à deux sur son pied (${leve})`, leve && P.restes(it) === 0]);
    CL.photo(it.x - nx / l * 4 + 1.5, y + 2, it.z - nz / l * 4 + 1.5, it.x, y + 0.9, it.z);
    return log;
  });
  await capture('boites-equipe-boite');
  await etape('equipe-boite-2', () => {
    const log = [], M = CL.mobilier, it = P.bl;
    for (let k = 0; k < 60 * 20 && it.etat !== 'debout'; k++) CL.step(1);
    log.push([`la boîte aux lettres remise (sa porte refermée, sa boîte, ses triangles)`, P.remis(it)]);
    let parti = false; for (let k = 0; k < 60 * 120 && !parti; k++) { CL.step(1); parti = !M.equipe; }
    log.push([`l'équipe repart (renversées ${M.stats.renverses}, remises ${M.stats.remis}, dont ${M.stats.parEquipe} par l'équipe)`, parti && M.stats.parEquipe >= 2]);
    return log;
  });
}

if (scenario === 'sport') {
  // La Vrille, la voiture de sport cachée (Teddy, 01/12/2026 : « tu vas aussi cacher une bagnole de sport ultra bien
  // configurée quelque part. héhé. » ; engins.js : MODELES.sport ; monde.js : grangeDuMoulin ; main.js : Sportive). La
  // grange du moulin : sur la carte, la grange seule ; l'intérieur vu d'aucune route (le chemin des Grands Champs, sa
  // placette, la départementale, la route du château, la rue des Varennes : d'aucun de leurs points on ne voit la voiture,
  // les murs la cachent, la porte donne sur les champs) ; la voiture et sa bâche figées dans le décor, dessinées de près
  // seulement ; l'étiquette sans et avec le mode WTF ; la prendre (la bâche qui s'envole, les vantaux qui s'ouvrent, la
  // bannière) ; le conducteur assis, la tête sous le toit ; sortir de la grange. Ses chiffres, au clavier, sur la
  // départementale dégagée : le 0 à 100 km/h, la vitesse de pointe, le freinage de 100 à 0, l'adhérence en virage, le frein
  // à main, la glisse tenue à l'accélérateur, la tenue à haute vitesse (droit devant, un changement de file), un mur à
  // pleine vitesse (pas traversé). Ce qu'elle coûte. Des captures (dans sa grange, de près de six côtés, en roulant, la nuit).
  const etape = async (nom, f, ...a) => { const r = await ev(f, ...a).catch(e => [['scénario interrompu (' + nom + ') : ' + e.message + ' ' + String(e.stack || '').split('\n').slice(1, 4).join(' / '), false]]); for (const [msg, c] of r) ok(c, msg); };
  await ev(() => {
    CL.jouer(); CL.step(60);
    const J = CL.jeu; J.minutes = 1 * 1440 + 10 * 60 + 30; CL.step(2); // (mercredi, 10 h 30)
    window.SP = {
      g: CL.monde.lieux.sport,
      // les commandes au clavier (ky -1 : accélérer, +1 : freiner ; kx -1 : à gauche ; fm : frein à main)
      clavier(ky, kx, fm) { const c = CL.ctrl; c.id = null; c.jx = c.jy = 0; c.pad.x = c.pad.y = 0; c.ky = ky; c.kx = kx; c.fm = !!fm; },
      // (la manette : le stick kx et la gâchette ky, en continu, par le vrai chemin, controles.js)
      manette(ky, kx) { const c = CL.ctrl; c.id = null; c.jx = c.jy = 0; c.clav.x = c.clav.y = 0; c.clav.fm = false; c.pad.x = kx; c.pad.y = ky; c.pad.fm = false; c.combiner(); },
      // le joueur du banc contre (09/12/2026 : c'est lui qui contre-braque, la voiture ne le fait plus) : il voit la glisse
      // un dixième de seconde en retard et la prolonge d'autant ; les roues vers où va la voiture, d'autant plus vers
      // l'extérieur que la glisse s'ouvre vite, corrigées vers la glisse voulue (cible, degrés) ; l'accélérateur dosé. Rend
      // le volant u (-1..1, positif à gauche), l'accélérateur g (0..1), l'angle des roues voulu d (rad), les roues qu'il voit
      // (Kd : d'autant plus vers l'extérieur que la glisse s'ouvre vite ; au doigt sur la Vrille, il amortit plus : 0,35)
      joueur(cible, Kd = 0.2) { const vus = [], ro = [], DEG = 180 / Math.PI; let vit = 0, I = 0; return tr => {
        vus.push(Math.atan2(tr.vT, Math.max(1, Math.abs(tr.v))) * DEG); ro.push(tr.braq * DEG);
        const j = Math.max(0, vus.length - 7), vu = vus[j], vu1 = vus[Math.max(0, j - 1)];
        vit += ((vu1 - vu) * 60 - vit) * 0.25;
        const e = (cible + vu - vit * 0.1) / DEG; I = Math.max(-0.3, Math.min(0.3, I + 0.8 * e / 60));
        const d = vu / DEG - vit * 0.1 / DEG + 0.5 * e + I - Kd * vit / DEG;
        return { u: Math.max(-1, Math.min(1, d < 0 ? d / 0.75 : d / 0.35)), g: Math.max(0, Math.min(1, 0.5 + 0.08 * (cible + vu - vit * 0.1) - 0.02 * vit)), d, roues: ro[j] };
      }; },
      lacher() { this.clavier(0, 0, false); },
      // la départementale dégagée (ni voitures, ni cyclistes) ; le décor retiré le temps d'un essai (on mesure la voiture)
      degager() {
        for (const w of CL.voitures()) w.x = w.sens > 0 ? 330 : -330;
        for (const c of CL.velos.cyclistes) if (c.etat === 'roule') { c.actif = c.present = false; c.x = c.z = 1e5; if (c.m) c.m.groupe.visible = false; }
      },
      // (et les poteaux du bord de la route, qu'une glisse irait renverser : mobilier.js)
      sansDecor(f) { CL.col.resoudre = () => false; CL.col.rangs = () => false; CL.mobilier.heurter = () => 0; try { return f(); } finally { delete CL.col.resoudre; delete CL.col.rangs; delete CL.mobilier.heurter; } },
      // sur la départementale, file vers l'est (z = 11,7), à v m/s ; au bout, on revient 340 m en arrière sans rien changer
      lancer(x, v) { this.degager(); this.lacher(); CL.teleporter(x, 11.7, Math.PI / 2); CL.step(2); const tr = CL.tr; tr.v = v; tr.sol = 'asphalte'; return tr; },
      boucle(tr) { if (tr.pos.x > 170) { tr.pos.x -= 340; this.degager(); } }, // (les voitures de la départementale, qui font le tour, renvoyées au loin)
      beta: tr => Math.atan2(tr.vT, Math.max(1, Math.abs(tr.v))),
    };
  });
  // 1. la grange, la voiture sous sa bâche
  await etape('la grange', () => {
    const { g } = SP, G = g.grange, M = G.murs, log = [];
    log.push([`la Vrille à sa place (${g.x}, ${g.z.toFixed(2)}), dans la grange du moulin (x de ${M.x0} à ${M.x1}, z de ${M.z0} à ${M.z1})`, g.x > M.x0 && g.x < M.x1 && g.z > M.z0 && g.z < M.z1]);
    // figée dans le décor (ses triangles, sa bâche), parmi les détails fins (un maillage à part, dessiné de près) ; sa boîte
    const mo = g.P.morceaux, plein = mo.length > 0 && mo.every(m => { const a = m.m.geometry.index.array; for (let i = m.i0 + 1; i < m.i0 + m.n; i++) if (a[i] !== a[m.i0]) return true; return false; });
    SP.detail = mo[0] && mo[0].m;
    log.push([`la voiture et sa bâche dans le décor (${mo.length} morceau(x), ${mo.reduce((s, m) => s + m.n, 0) / 3} triangles, maillage « ${SP.detail && SP.detail.name} »), sa boîte`, plein && SP.detail.name === 'détails fins' && CL.col.boites.includes(g.P.boite)]);
    // pas un véhicule du joueur (ni sur la mini-carte)
    log.push(['pas un véhicule du joueur avant qu\'on la prenne (rien sur la mini-carte)', !CL.jeu.vehicules.some(v => v.prise && v.prise.nom === 'sport')]);
    // vue d'aucune route : de chaque point des routes voisines vers les coins et le milieu de la voiture, la ligne sort de la
    // grange par un mur (pas par la porte, au sud, qui donne sur les champs)
    const PO = G.porte, routes = [];
    for (let x = -200; x <= 200; x += 5) routes.push(['la départementale', x, 11.7], ['la départementale', x, 8.3]);
    for (let z = 14; z <= 126; z += 4) routes.push(['le chemin des Grands Champs', -55, z]);
    for (let x = -69; x <= -42; x += 3) for (let z = 124; z <= 142; z += 3) routes.push(['la placette du hameau', x, z]);
    for (const Lg of CL.monde.lieux.reseau) {
      const pts = Array.isArray(Lg) ? Lg : Lg.points;
      for (let i = 1; i < pts.length; i++) {
        const [ax, az] = pts[i - 1], [bx, bz] = pts[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 4));
        for (let k = 0; k < n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; if (Math.hypot(x - g.x, z - g.z) < 400) routes.push(['le réseau des routes', x, z]); }
      }
    }
    const cibles = [[g.x, g.z], [g.x - 0.95, g.z - 2.2], [g.x + 0.95, g.z - 2.2], [g.x - 0.95, g.z + 2.2], [g.x + 0.95, g.z + 2.2]];
    let vus = 0, n = 0, porte = [];
    for (const [nom, x, z] of routes) for (const [cx, cz] of cibles) {
      n++;
      // où la ligne quitte le rectangle de la grange (de la voiture vers la route)
      const dx = x - cx, dz = z - cz; let t = Infinity, cote = '';
      if (dx > 0) { const u = (M.x1 - cx) / dx; if (u < t) { t = u; cote = 'est'; } } else if (dx < 0) { const u = (M.x0 - cx) / dx; if (u < t) { t = u; cote = 'ouest'; } }
      if (dz > 0) { const u = (M.z1 - cz) / dz; if (u < t) { t = u; cote = 'sud'; } } else if (dz < 0) { const u = (M.z0 - cz) / dz; if (u < t) { t = u; cote = 'nord'; } }
      const sx = cx + dx * t;
      if (cote === 'sud' && sx > PO.x0 && sx < PO.x1) { vus++; if (porte.length < 3) porte.push(nom + ' ' + x.toFixed(0) + ', ' + z.toFixed(0)); }
    }
    log.push([`vue d'aucune route : ${n} lignes de vue (${routes.length} points de route, cinq points de la voiture), ${vus} par la porte` + (porte.length ? ' (' + porte.join(' ; ') + ')' : ''), vus === 0]);
    // dessinée de près seulement : de la départementale, au-dessus de la grange, à 150 m, son maillage n'est pas dessiné
    CL.teleporter(g.x, 11.7, Math.PI); CL.photo(g.x, 4, 20, g.x, 1, g.z); CL.step(2); CL.renderer.render(CL.scene, CL.camera);
    const loin = SP.detail.visible;
    CL.photo(g.x + 3, 2, g.z + 9, g.x, 0.8, g.z); CL.step(2); CL.renderer.render(CL.scene, CL.camera);
    const pres = SP.detail.visible;
    CL.photo();
    log.push([`dessinée de près seulement (à ${(Math.hypot(0, g.z - 20)).toFixed(0)} m : ${loin ? 'dessinée' : 'cachée'} ; à 9 m : ${pres ? 'dessinée' : 'cachée'})`, !loin && pres]);
    // l'indice : Gégé, devant le Relais de la Croisée, le lance aux passants (textes.js : SPORT.indice, son accroche)
    const gege = CL.restos.liste.find(r => r.id === 'croisee'), ind = gege && gege.F.accroche.find(a => /grange du moulin/.test(a));
    log.push([`l'indice, dans ce que Gégé lance aux passants : « ${ind} »`, !!ind]);
    return log;
  });
  // des captures : la grange de dehors, la porte entrouverte (le nez jaune sous la bâche), la bâche de près
  for (const [nom, v] of [['grange', [8, 3, 13, 0, 1.6, -1]], ['grange-porte', [-0.6, 1.6, 6.5, 0, 0.8, 0]], ['grange-bache', [2.6, 2.4, 2.8, 0, 0.6, 0]], ['grange-nuit', [-0.6, 1.6, 6.5, 0, 0.8, 0]]]) {
    await ev((nom, v) => { const g = SP.g; if (nom === 'grange-nuit') CL.jeu.minutes = 1440 + 22 * 60; CL.teleporter(g.x + 5, g.z + 9, Math.PI); CL.photo(g.x + v[0], v[1], g.z + v[2], g.x + v[3], v[4], g.z + v[5]); CL.step(3); }, nom, v);
    await capture('sport-' + nom);
  }
  await ev(() => { CL.photo(); CL.jeu.minutes = 1 * 1440 + 10 * 60 + 30; CL.step(2); });
  // 2. la prendre : l'étiquette sans et avec le mode WTF ; la bâche, les vantaux, la bannière ; au volant, la tête sous le toit
  await etape('la prendre', () => {
    const { g } = SP, J = CL.jeu, log = [];
    CL.teleporter(g.x - 0.5, g.z + 3.55, Math.PI); CL.step(4); // (entré par le vantail entrouvert, devant son nez)
    const pres = CL.voitureProche === g;
    if (J.wtf) J.basculerWtf();
    const e0 = pres && CL.libellePrendre(g); CL.step(2);
    const vuE0 = [...document.querySelectorAll('.etiquette.action')].some(e => !e.hidden && e.textContent.startsWith('Prendre la voiture'));
    J.basculerWtf(); const e1 = CL.voitureProche === g && CL.libellePrendre(g); CL.step(2);
    const vuE1 = [...document.querySelectorAll('.etiquette.action')].some(e => !e.hidden && e.textContent.startsWith('Voler la voiture'));
    J.basculerWtf();
    log.push([`à pied devant son nez, entré par le vantail entrouvert : « ${e0} », en mode WTF « ${e1} »`, e0 === 'Prendre la voiture' && e1 === 'Voler la voiture' && vuE0 && vuE1]);
    SP.trav = CL.traversees;
    const t0 = performance.now(); CL.agir(); const ms = performance.now() - t0;
    SP.msPrise = ms;
    CL.step(30);
    const H = CL.grange.housse && CL.grange.housse.parent && CL.grange.housse.position.z < g.z - 0.05; // (déjà tirée vers l'arrière)
    const ban = document.getElementById('ban-t').textContent;
    log.push([`prise (${ms.toFixed(1)} ms : la jumelle à fabriquer, la bâche et les vantaux) : la bannière « ${ban} », la bâche qui s'envole`, ban === 'La Vrille' && !!H]);
    const mo = g.P.morceaux, vide = mo.every(m => { const a = m.m.geometry.index.array; for (let i = m.i0; i < m.i0 + m.n; i++) if (a[i] !== a[m.i0]) return false; return true; });
    log.push(['l\'originale et sa bâche effacées du décor (ses triangles vides, sa boîte retirée), plus proposée', g.pris && vide && !CL.col.boites.includes(g.P.boite) && CL.voitureProche !== g]);
    CL.finirGeste(); CL.step(150);
    const P = g.grange.portes, ouvertes = P.every(p => !CL.col.boites.includes(p.boite));
    const V = CL.grange.vantaux, tas = CL.grange.tas;
    log.push([`les vantaux ouverts en grand (à ${V.map(v => Math.abs(v.m.rotation.y * 180 / Math.PI).toFixed(0)).join(' et ')} degrés), leurs boîtes retirées ; la bâche en tas au fond (${tas ? (g.z - tas.position.z).toFixed(1) + ' m derrière elle' : 'pas de tas'})`, ouvertes && V.length === 2 && V.every(v => Math.abs(v.m.rotation.y) > 2.8) && !!tas && !CL.grange.housse]);
    const v = J.veh, p = CL.joueur;
    log.push([`au volant de la Vrille (${v.genre}, ${v.prise && v.prise.nom}, sa physique : vmax ${v.p.T.vmax}, mu ${v.p.T.mu})`, J.auVolant && v.genre === 'voiture' && v.prise.nom === 'sport' && v.p.sport && v.p.T.vmax === 80]);
    // la tête sous le toit : enfoncé dans le baquet de ce qu'il faut (creux), sans buter sur la borne (0,25)
    log.push([`assis dans le baquet, la tête sous le toit (enfoncé de ${(p.creux * 100).toFixed(0)} cm, le siège à ${v.m.dims.assise} m, le toit à ${v.m.plafond(v.m.siege.z).toFixed(2)} m au-dessus de lui)`, p.creux < 0.249]);
    // son moteur (audio.js : moteurSport) : au ralenti, à fond, un rapport qui change, le pied levé haut dans les tours
    let err = null;
    try { const e = { genre: 'voiture', sport: true, regime: 0.15, effort: 0.2, rapport: 1, pedale: 0, sol: 'gravier' }; CL.son.moteur(true, 0, e); Object.assign(e, { regime: 0.9, effort: 1, rapport: 3, pedale: 1 }); CL.son.moteur(true, 30, e); Object.assign(e, { rapport: 2, pedale: 0.1 }); CL.son.moteur(true, 28, e); } catch (x) { err = x.message; }
    log.push([`son moteur à elle joue sans erreur (ralenti, pleine charge, rétrogradage, pétarades)${err ? ' : ' + err : ''}`, !err]);
    return log;
  });
  await ev(() => { const g = SP.g; CL.photo(g.x + 2.2, 1.45, g.z + 0.9, g.x + 0.35, 0.85, g.z - 0.25); CL.step(2); });
  await capture('sport-volant');
  // 3. sortir de la grange, au clavier : droit devant, par la porte, sans choc
  await etape('sortir', () => {
    const { g } = SP, J = CL.jeu, tr = CL.tr, log = [];
    let choc = 0;
    for (let k = 0; k < 240; k++) { SP.clavier(k < 150 ? -0.6 : 1, 0, false); CL.step(1); choc = Math.max(choc, tr.chocVu); }
    SP.lacher(); CL.step(30);
    log.push([`sortie de la grange par la porte, droit devant (z ${tr.pos.z.toFixed(1)}, sans choc : ${choc.toFixed(2)})`, tr.pos.z > g.grange.murs.z1 + 2.5 && choc < 0.15]);
    // en descendre (sa montée à rebours), y remonter : jamais au travers de la voiture
    CL.agir(); CL.finirGeste(); CL.step(5);
    const pied = !J.auVolant, re = CL.remonter('voiture') && J.veh.p.sport;
    log.push([`on en descend, on y remonte (MONTEES.sport), sans jamais traverser la voiture (${CL.traversees - SP.trav} images, la prise comprise)`, pied && re && CL.traversees === SP.trav]);
    return log;
  });
  await ev(() => { const g = SP.g, p = CL.tr.pos; CL.photo(p.x + 7, 2.2, p.z + 6, p.x, 0.7, p.z - 0.5); CL.step(2); });
  await capture('sport-sortie');
  // 4. ses chiffres, sur la départementale dégagée
  await etape('les chiffres', () => {
    const log = [], DEG = 180 / Math.PI;
    const R = SP.sansDecor(() => {
      const o = {};
      // le 0 à 100 km/h (27,8 m/s), au clavier, à fond ; la vitesse de pointe (60 s à fond)
      let tr = SP.lancer(-170, 0); tr.pedale = 0; tr.v = 0; CL.step(1);
      let t = 0, t100 = null, t200 = null, vmax = 0;
      for (let k = 0; k < 60 * 60; k++) {
        SP.clavier(-1, 0, false); tr.sol = 'asphalte'; CL.step(1); SP.boucle(tr); t += 1 / 60;
        if (t100 === null && tr.v >= 27.78) t100 = t;
        if (t200 === null && tr.v >= 200 / 3.6) t200 = t;
        vmax = Math.max(vmax, tr.v);
      }
      o.t100 = t100; o.vmax = vmax; o.t200 = t200;
      // la tenue à haute vitesse : lancée à 50 m/s, droit devant 5 s (la dérive de côté, le cap), puis un changement de file
      tr = SP.lancer(-170, 50); tr.pedale = 1;
      let dCap = 0, vT = 0, h0 = tr.h;
      for (let k = 0; k < 300; k++) { SP.clavier(-1, 0, false); tr.sol = 'asphalte'; CL.step(1); SP.boucle(tr); dCap = Math.max(dCap, Math.abs(tr.h - h0)); vT = Math.max(vT, Math.abs(tr.vT)); }
      o.droit = { v: tr.v, dCap: dCap * DEG, vT };
      let bmax = 0, z0 = tr.pos.z;
      for (let k = 0; k < 150; k++) { SP.clavier(-1, k < 21 ? -1 : k < 42 ? 1 : 0, false); tr.sol = 'asphalte'; CL.step(1); SP.boucle(tr); bmax = Math.max(bmax, Math.abs(SP.beta(tr))); }
      o.file = { v: tr.v, dz: tr.pos.z - z0, bmax: bmax * DEG, glisse: tr.glisse };
      // le freinage de 100 à 0 (la flèche du bas)
      tr = SP.lancer(-150, 27.78); tr.pedale = 0.3;
      for (let k = 0; k < 20; k++) { SP.clavier(0, 0, false); tr.sol = 'asphalte'; CL.step(1); tr.v = 27.78; }
      let x0 = tr.pos.x, tb = 0, devB = 0; const hB = tr.h;
      for (let k = 0; k < 60 * 6 && tr.v > 0.05; k++) { SP.clavier(1, 0, false); tr.sol = 'asphalte'; CL.step(1); tb += 1 / 60; devB = Math.max(devB, Math.abs(tr.h - hB)); }
      o.frein = { d: tr.pos.x - x0, t: tb, dev: devB * DEG };
      // l'adhérence en virage : à 22 m/s, le volant qui tourne peu à peu (3 s), l'accélérateur qui tient la vitesse ;
      // l'accélération de côté la plus forte avant que les pneus ne glissent
      tr = SP.lancer(-150, 22); let aMax = 0, aGlisse = 0;
      for (let k = 0; k < 240; k++) { const kx = -Math.min(1, k / 180); SP.clavier(tr.v < 22 ? -1 : 0, kx, false); tr.sol = 'asphalte'; CL.step(1); tr.v = Math.max(tr.v, 21.5); const a = Math.abs(tr.v * tr.lacet); if (tr.glisse < 0.3) aMax = Math.max(aMax, a); aGlisse = Math.max(aGlisse, a); }
      o.lat = { aMax, aGlisse };
      // le frein à main, volant à fond, à 18 m/s, sans gaz (2 s) : le cap image par image
      for (const v0 of [12, 18, 24]) {
        tr = SP.lancer(-150, v0); const h0 = tr.h, C = [], V = []; let b = 0;
        for (let k = 0; k < 120; k++) { SP.clavier(0, -1, true); tr.sol = 'asphalte'; CL.step(1); let d = tr.h - h0; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; C.push(Math.abs(d) * DEG); V.push(tr.v); if (tr.v > 3) b = Math.max(b, Math.abs(SP.beta(tr)) * DEG); }
        let saut = 0; for (let i = 15; i < C.length; i++) if (V[i] > 5) saut = Math.max(saut, Math.abs(C[i] - C[i - 15]));
        const i45 = C.findIndex(c => c >= 45);
        o['fm' + v0] = { c25: C[14], c50: C[29], c75: C[44], c100: C[59], c150: C[89], b, saut, t45: i45 < 0 ? 99 : (i45 + 1) / 60, v: tr.v };
      }
      // à la limite, en butée de volant et à fond, à 20 m/s (2 s) : l'accélération de côté, l'arrière qui pousse, l'ESP
      tr = SP.lancer(-150, 20); { let a = 0, b = 0; for (let k = 0; k < 120; k++) { SP.clavier(-1, -1, false); tr.sol = 'asphalte'; CL.step(1); a = Math.max(a, Math.abs(tr.v * tr.lacet)); if (tr.v > 3) b = Math.max(b, Math.abs(SP.beta(tr)) * DEG); } o.butee = { a, b, v: tr.v }; }
      // la glisse tenue à l'accélérateur, au stick (le joueur du banc contre, qui vise 30 degrés) : 0,45 s de frein à main,
      // à fond, puis le joueur ; mesurée de 2 à 6 s (la glisse rattrapée d'abord). (Les chocs entre véhicules retirés le
      // temps de ces essais : une glisse tenue 6 s depuis x = -150 tourne jusqu'au domaine, où dorment le tracteur et le van.)
      const majC = CL.chocs.maj, heurterC = tr.heurter; CL.chocs.maj = () => {}; tr.heurter = () => false;
      for (const [nom, v0, sol] of [['tenue', 20, 'asphalte'], ['tenueGravier', 17, 'gravier']]) {
        tr = SP.lancer(-150, v0); let tenue = 0, vmin = 99, bm = 0, tete = false; const jr = SP.joueur(30);
        for (let k = 0; k < 360; k++) {
          const b = SP.beta(tr), t = k / 60, c = jr(tr);
          if (t < 0.45) SP.clavier(-1, -1, true); else SP.manette(-c.g, -c.u);
          tr.sol = sol; CL.step(1);
          if (t > 2) { if (Math.abs(b) > 0.3) tenue += 1 / 60; vmin = Math.min(vmin, tr.v); }
          if (t > 1) bm = Math.max(bm, Math.abs(b) * DEG);
          if (tr.v < -0.5) tete = true;
        }
        o[nom] = { tenue, vmin, bm, tete };
      }
      // la glisse tenue 2,5 s, puis le pied levé et le joueur qui redresse (il vise une glisse nulle) : l'arrière raccroche
      tr = SP.lancer(-150, 20); { let b15 = 0, bm = 0; const j30 = SP.joueur(30), j0 = SP.joueur(0); for (let k = 0; k < 330; k++) { const b = SP.beta(tr), t = k / 60, c30 = j30(tr), c0 = j0(tr); if (t < 0.45) SP.clavier(-1, -1, true); else if (t < 2.5) SP.manette(-c30.g, -c30.u); else SP.manette(0, -c0.u); tr.sol = 'asphalte'; CL.step(1); if (t > 2.5) bm = Math.max(bm, Math.abs(b) * DEG); if (t > 4) b15 = Math.max(b15, Math.abs(b) * DEG); } o.raccroche = { b15, bm, v: tr.v }; }
      // au clavier, en tapant les flèches (le même joueur : la flèche qu'il faut tant que les roues sont à plus de 4 degrés
      // de celles qu'il veut ; l'accélérateur au-delà de la mi-course)
      tr = SP.lancer(-150, 16); { let tenue = 0, bm = 0; const jr = SP.joueur(30); for (let k = 0; k < 300; k++) { const b = SP.beta(tr), t = k / 60, c = jr(tr), x = c.d * DEG - c.roues; if (t < 0.4) SP.clavier(-1, -1, true); else SP.clavier(c.g > 0.5 ? -1 : 0, x > 4 ? -1 : x < -4 ? 1 : 0, false); tr.sol = 'asphalte'; CL.step(1); if (t > 2 && Math.abs(b) > 0.3) tenue += 1 / 60; if (t > 1) bm = Math.max(bm, Math.abs(b) * DEG); } o.akoups = { tenue, bm }; }
      CL.chocs.maj = majC; tr.heurter = heurterC;
      return o;
    });
    SP.lacher(); CL.step(10);
    SP.chiffres = R;
    log.push([`0 à 100 km/h en ${R.t100.toFixed(2)} s, 200 km/h en ${R.t200 ? R.t200.toFixed(1) + ' s' : 'jamais'} ; vitesse de pointe ${R.vmax.toFixed(1)} m/s (${(R.vmax * 3.6).toFixed(0)} km/h)`, R.t100 > 3.1 && R.t100 < 3.9 && R.vmax > 50 && R.vmax < 60]);
    log.push([`à ${(R.droit.v * 3.6).toFixed(0)} km/h, droit devant 5 s : le cap bouge de ${R.droit.dCap.toFixed(2)} degré, ${R.droit.vT.toFixed(2)} m/s de côté au plus`, R.droit.dCap < 0.5 && R.droit.vT < 0.2]);
    log.push([`un changement de file à ${(R.file.v * 3.6).toFixed(0)} km/h (0,35 s de volant à fond, puis l'autre) : ${Math.abs(R.file.dz).toFixed(1)} m de côté, l'arrière à ${R.file.bmax.toFixed(1)} degrés au plus`, R.file.v > 45 && R.file.bmax < 5 && Math.abs(R.file.dz) > 0.5]);
    log.push([`freinage de 100 à 0 : ${R.frein.d.toFixed(1)} m en ${R.frein.t.toFixed(2)} s, droit (${R.frein.dev.toFixed(2)} degré)`, R.frein.d > 28 && R.frein.d < 40 && R.frein.dev < 1]);
    log.push([`adhérence en virage : ${R.lat.aMax.toFixed(1)} m/s² (${(R.lat.aMax / 9.81).toFixed(2)} g) sans glisser, ${R.lat.aGlisse.toFixed(1)} au plus`, R.lat.aMax > 9.5]);
    for (const v0 of [12, 18, 24]) {
      const F = R['fm' + v0];
      log.push([`frein à main et volant à fond à ${v0} m/s : ${F.c25.toFixed(0)}° à 0,25 s, ${F.c50.toFixed(0)}° à 0,5 s, ${F.c75.toFixed(0)}° à 0,75 s, ${F.c100.toFixed(0)}° à 1 s, ${F.c150.toFixed(0)}° à 1,5 s ; 45° à ${F.t45 < 99 ? F.t45.toFixed(2) + ' s' : 'jamais'} ; au plus ${F.saut.toFixed(0)}° en un quart de seconde, l'arrière à ${F.b.toFixed(0)}° au plus (lancée) ; ${F.v.toFixed(1)} m/s à 2 s`,
        F.c25 < 15 && F.c50 <= 35 && (v0 < 15 || F.c50 > 10) && F.t45 >= 0.7 && F.saut <= 35]);
    }
    log.push([`à la limite (à fond, en butée de volant, 20 m/s) : ${R.butee.a.toFixed(1)} m/s² (${(R.butee.a / 9.81).toFixed(2)} g), l'arrière à ${R.butee.b.toFixed(0)}° au plus, ${R.butee.v.toFixed(1)} m/s à 2 s`, R.butee.a > 10.5 && R.butee.b < 30]);
    log.push([`la glisse tenue à l'accélérateur, au stick (20 m/s, de 2 à 6 s) : ${R.tenue.tenue.toFixed(1)} s sur 4 au-delà de 17°, ${R.tenue.bm.toFixed(0)}° au plus après 1 s, ${R.tenue.vmin.toFixed(1)} m/s au moins${R.tenue.tete ? ', un tête-à-queue' : ''}`, R.tenue.tenue > 3.4 && R.tenue.bm < 75 && R.tenue.vmin > 5 && !R.tenue.tete]);
    log.push([`sur le gravier (17 m/s) : ${R.tenueGravier.tenue.toFixed(1)} s sur 4 au-delà de 17°, ${R.tenueGravier.bm.toFixed(0)}° au plus après 1 s, ${R.tenueGravier.vmin.toFixed(1)} m/s au moins`, R.tenueGravier.tenue > 3 && R.tenueGravier.bm < 75 && !R.tenueGravier.tete]);
    log.push([`la glisse tenue 2,5 s puis le pied levé, le joueur qui redresse : l'arrière raccroche (${R.raccroche.bm.toFixed(0)}° au lever de pied, ${R.raccroche.b15.toFixed(1)}° 1,5 s après), ${R.raccroche.v.toFixed(1)} m/s`, R.raccroche.b15 < 6]);
    log.push([`au clavier, en tapant les flèches (16 m/s, comme le banc derive) : la glisse tenue ${R.akoups.tenue.toFixed(1)} s sur 3 au-delà de 17°, ${R.akoups.bm.toFixed(0)}° au plus après 1 s`, R.akoups.tenue > 1.8 && R.akoups.bm < 70]);
    return log;
  });
  // 4 bis. au doigt (02/12/2026), par le vrai chemin des entrées (controles.js : le manche ; main.js : conduire) : la
  // croisière (le doigt posé, puis vers le haut) ; le geste du frein à main (vers le bas et sur le côté, lancée), puis le
  // doigt levé ; le geste puis le doigt de côté et vers le haut, tenu sans corriger (depuis le 09/12/2026, la voiture ne
  // contre-braque plus d'elle-même : sans joueur qui rattrape, elle part en tête-à-queue ; mesuré, sans toupie ni vitesse
  // qui s'emballe) ; la glisse tenue à 30 et 40 degrés par le joueur du banc contre (0,1 s de réaction) ; tenue puis
  // redressée. (Avant le 02/12/2026 : la Vrille, assez puissante pour atteindre sa croisière en glissant, levait le pied et
  // la glisse retombait d'un coup : à 30 degrés, 8,3 degrés d'écart, 2 s sur 3 dans la cible.)
  await etape('au doigt', () => {
    const log = [], C = CL.ctrl, DEG = 180 / Math.PI, tr = CL.tr;
    const doigt = (jx, jy) => { C.clav.x = C.clav.y = 0; C.clav.fm = false; C.pad.x = C.pad.y = 0; C.pad.fm = false; C.combiner(); C.id = 7; C.jx = jx; C.jy = jy; };
    const doigtVolant = (u, jy) => doigt(Math.abs(u) < 0.005 ? 0 : -Math.sign(u) * (0.2 + 0.8 * Math.pow(Math.min(1, Math.abs(u)), 1 / 1.2)), jy);
    const lever = () => { C.id = null; C.jx = C.jy = 0; };
    // (la route dégagée, le décor et les autres corps retirés : on mesure la tenue de route)
    const essai = (joueur, T, v0 = 18) => SP.sansDecor(() => {
      const maj = CL.chocs.maj, heurter = tr.heurter; CL.chocs.maj = () => {}; tr.heurter = () => false;
      try {
        SP.lancer(-185, v0); tr.pedale = 0.3;
        for (let k = 0; k < 30; k++) { SP.clavier(tr.v < v0 ? -1 : 0, 0, false); tr.sol = 'asphalte'; CL.step(1); tr.v = v0; }
        // (cap : ce dont la voiture a tourné depuis le départ, tours compris)
        const R = { t: [], b: [], v: [], r: [], cap: [] }, vus = [];
        let hP = tr.h, cum = 0;
        for (let k = 0; k <= (0.4 + T) * 60; k++) {
          const t = k / 60; vus.push(SP.beta(tr) * DEG);
          if (t < 0.4) doigt(-0.8, 0.8); else joueur(t - 0.4, vus[Math.max(0, vus.length - 7)], tr);
          tr.sol = 'asphalte'; CL.step(1);
          let d = tr.h - hP; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; cum += d; hP = tr.h;
          R.t.push(t - 0.4); R.b.push(SP.beta(tr) * DEG); R.v.push(tr.v); R.r.push(tr.lacet * DEG); R.cap.push(cum * DEG);
        }
        return R;
      } finally { CL.chocs.maj = maj; tr.heurter = heurter; lever(); SP.lacher(); CL.step(1); }
    });
    const entre = (R, t0, t1) => R.b.filter((b, i) => R.t[i] >= t0 && R.t[i] <= t1);
    const f = x => x.toFixed(1);
    // la croisière : le doigt posé presque droit, puis vers le haut
    for (const [jy, nom] of [[0, 'posé'], [-0.6, 'vers le haut']]) {
      const vm = SP.sansDecor(() => { SP.lancer(-185, 0); let m = 0; for (let k = 0; k < 400; k++) { doigt(0.21, jy); tr.sol = 'asphalte'; CL.step(1); m = Math.max(m, tr.v); } lever(); return m; });
      log.push([`au doigt, ${nom} : la croisière à ${f(vm)} m/s`, jy ? vm > 19 && vm < 24 : vm > 14.5 && vm < 17.5]);
    }
    // (ce que fait une glisse laissée à elle-même : la glisse la plus grande, ce dont la voiture tourne, la rotation la plus
    // vive, la vitesse la plus haute, la rotation et la vitesse à la fin)
    const bilan = R => ({ max: Math.max(...R.b.map(Math.abs)), cap: Math.max(...R.cap.map(Math.abs)), r: Math.max(...R.r.map(Math.abs)), vmax: Math.max(...R.v), rFin: Math.abs(R.r[R.r.length - 1]), vFin: R.v[R.v.length - 1] });
    // le geste du frein à main, puis le doigt levé (plus personne ne tient le volant : les roues droites dans l'axe)
    { const R = essai(() => lever(), 3), B = bilan(R);
      log.push([`le geste du frein à main à 18 m/s (vers le bas et sur le côté), puis le doigt levé : la glisse jusqu'à ${f(B.max)} degrés, la voiture tourne de ${f(B.cap)} degrés et s'arrête (${f(B.vFin)} m/s, ${f(B.rFin)} degrés/s à 3 s)`, B.max > 10 && B.cap < 180 && B.rFin < 2 && B.vmax < 18.5]); }
    // le geste, puis le doigt de côté et vers le haut, tenu sans corriger : les roues dans le virage, l'accélérateur ; la
    // voiture tourne en rond en glissant tant qu'on tient (ce que fait une propulsion, l'ESP coupé), sans s'emballer
    for (const jx of [-0.5, -0.8]) {
      const R = essai(() => doigt(jx, -0.6), 3), B = bilan(R);
      log.push([`le geste, puis le doigt tenu de côté (${jx}) et vers le haut 3 s, sans corriger : la glisse jusqu'à ${f(B.max)} degrés, la voiture tourne de ${f(B.cap)} degrés, la rotation à ${f(B.r)} degrés/s au plus, ${f(B.vmax)} m/s au plus (${f(B.vFin)} à 3 s)`, B.r < 250 && B.vmax < 18.5 && B.cap < 720 && Number.isFinite(B.cap + B.vFin)]);
    }
    // la glisse tenue à 30 degrés (le joueur du banc contre, qui amortit plus : le doigt de côté règle les roues, poussé vers
    // le haut quand il voudrait l'accélérateur à plus de 60 %, posé sinon : au doigt, l'accélérateur ne se dose pas). Plus
    // grossière qu'au stick (2,5 degrés d'écart au stick, mesuré le 09/12/2026). À 40 degrés, ce joueur ne la tient pas au
    // doigt : la Vrille, trop puissante pour la croisière, part vers 70 degrés.
    { const cible = 30, jr = SP.joueur(cible, 0.35), R = essai((t, vu, tr) => { const c = jr(tr); doigtVolant(c.u, c.g > 0.6 ? -0.6 : 0); }, 6), L = entre(R, 2, 6).map(b => -b);
      const ecart = L.reduce((s, b) => s + Math.abs(b - cible), 0) / L.length, dans = L.filter(b => Math.abs(b - cible) < 7).length / 60;
      log.push([`au doigt, la glisse tenue à ${cible} degrés : ${f(ecart)} degrés d'écart en moyenne, de ${(Math.min(...L)).toFixed(0)} à ${(Math.max(...L)).toFixed(0)}, ${f(dans)} s sur 4 à moins de 7 degrés (de 2 à 6 s)`, ecart < 9 && dans > 1.5 && Math.max(...L) < 50 && Math.min(...L) > 10]); }
    // tenue à 30 degrés 2,5 s, puis redressée (le joueur vise une glisse nulle, le doigt posé)
    { const j30 = SP.joueur(30, 0.35), j0 = SP.joueur(0, 0.35);
      const R = essai((t, vu, tr) => { const c30 = j30(tr), c0 = j0(tr); doigtVolant(t < 2.5 ? c30.u : c0.u, t < 2.5 ? (c30.g > 0.6 ? -0.6 : 0) : 0); }, 5);
      const i = R.t.findIndex((t, k) => t >= 2.5 && R.b[k] > -5), tc = i < 0 ? 99 : R.t[i] - 2.5, autre = Math.max(0, ...entre(R, 2.5, 9)), reste = Math.max(...entre(R, 2.5 + tc + 1, 9).map(Math.abs));
      log.push([`tenue à 30 degrés puis redressée : rattrapée en ${f(tc)} s, de l'autre côté ${f(autre)} degrés, ${f(reste)} une seconde après`, tc < 1.2 && autre < 15 && reste < 3]); }
    return log;
  });
  // 5. un mur à pleine vitesse, à 20 images par seconde : il n'est pas traversé (la Vrille avance en plusieurs pas)
  await etape('le mur', () => {
    const log = [], tr = SP.lancer(-150, 0), g = SP.g, M = g.grange.murs;
    // vers le mur nord de la grange (0,5 m d'épaisseur), lancée à 55 m/s, par pas de 1/20 s
    CL.teleporter(g.x + 2.5, M.z0 - 40, 0); tr.v = 55; tr.pedale = 1;
    let z = tr.pos.z, dedans = false, choc = 0;
    for (let k = 0; k < 40; k++) { SP.clavier(-1, 0, false); CL.step(1, 1 / 20); choc = Math.max(choc, tr.chocVu); if (tr.pos.z > M.z0 + M.e) dedans = true; z = tr.pos.z; if (Math.abs(tr.v) < 1) break; }
    SP.lacher(); tr.v = 0; CL.step(5);
    log.push([`lancée à 55 m/s contre le mur nord de la grange, 20 images par seconde : arrêtée devant (z ${z.toFixed(1)}, le mur en ${M.z0}), un choc (${choc.toFixed(2)})`, !dedans && choc > 0.15]);
    return log;
  });
  // 6. des captures : de près de six côtés (en plein jour, sur l'herbe devant la grange), en roulant, la nuit
  await ev(() => { const g = SP.g, J = CL.jeu; SP.lacher(); CL.teleporter(g.x + 14, g.z + 14, 0.6); CL.tr.v = 0; CL.step(20); J.minutes = 1440 + 11 * 60; CL.step(2); });
  for (const [nom, ang, d, y] of [['avant', 0.55, 6.2, 1.5], ['face', 0, 6.5, 1.0], ['cote', Math.PI / 2, 6.4, 1.2], ['arriere', Math.PI + 0.6, 6.2, 1.6], ['dos', Math.PI, 6.3, 1.1], ['dessus', 0.9, 3.2, 6.5]]) {
    await ev((ang, d, y) => { const p = CL.tr.pos, h = CL.tr.h + ang; CL.photo(p.x + Math.sin(h) * d, y, p.z + Math.cos(h) * d, p.x, 0.55, p.z); CL.step(2); }, ang, d, y);
    await capture('sport-' + nom);
  }
  await ev(() => { const p = CL.tr.pos, h = CL.tr.h + 0.9; CL.photo(p.x + Math.sin(h) * 1.7, 0.45, p.z + Math.cos(h) * 1.7, p.x + Math.sin(CL.tr.h) * 1.3 + 0.8, 0.35, p.z + Math.cos(CL.tr.h) * 1.3); CL.step(2); });
  await capture('sport-roue');
  await ev(() => { CL.photo(); const tr = SP.lancer(-120, 40); for (let k = 0; k < 90; k++) { SP.clavier(-1, 0, false); CL.step(1); } });
  await capture('sport-route');
  // (en pleine glisse, tenue à 30 degrés par le joueur du banc au stick, comme l'étape des chiffres : depuis le 09/12/2026,
  // le volant compte par rapport à la caisse, l'ancien pilote qui le posait d'après la glisse menait la Vrille sur le trottoir)
  await ev(() => { const majC = CL.chocs.maj; CL.chocs.maj = () => {}; const tr = SP.lancer(-150, 20), jr = SP.joueur(30); for (let k = 0; k < 120; k++) { const c = jr(tr); if (k < 27) SP.clavier(-1, -1, true); else SP.manette(-c.g, -c.u); tr.sol = 'asphalte'; CL.step(1); } CL.chocs.maj = majC; });
  await capture('sport-glisse');
  await ev(() => { SP.lacher(); CL.jeu.minutes = 1440 + 22 * 60; const tr = SP.lancer(-60, 12); for (let k = 0; k < 90; k++) { SP.clavier(-0.4, 0, false); CL.step(1); } });
  await capture('sport-nuit');
  await ev(() => { const p = CL.tr.pos, h = CL.tr.h; SP.clavier(1, 0, false); CL.step(40); SP.lacher(); CL.photo(p.x + Math.sin(h) * 7 + 2, 1.3, p.z + Math.cos(h) * 7, p.x, 0.6, p.z); CL.step(2); });
  await capture('sport-nuit-face');
  await ev(() => { const p = CL.tr.pos, h = CL.tr.h; SP.clavier(1, 0, false); CL.step(10); CL.photo(p.x - Math.sin(h) * 7 + 2, 1.3, p.z - Math.cos(h) * 7, p.x, 0.6, p.z); CL.step(2); });
  await capture('sport-nuit-feux');
  // 7. ce qu'elle coûte : dans la grange, au volant ; de la départementale (la grange au loin : rien de plus)
  await etape('le coût', () => {
    const log = [], g = SP.g, J = CL.jeu;
    SP.lacher(); CL.photo(); J.minutes = 1440 + 11 * 60;
    CL.teleporter(g.x, g.z + 1, Math.PI); CL.tr.v = 0; CL.step(30);
    log.push([`au volant de la Vrille, dans sa grange : ${CL.bench(60)}`, true]);
    CL.teleporter(-16, 11.7, Math.PI / 2); CL.step(30);
    log.push([`sur la départementale, la grange à 150 m : ${CL.bench(60)} ; le maillage de la voiture cachée : rien (elle est prise)`, true]);
    const tr = CL.tr, N = 2000, t0 = performance.now();
    for (let i = 0; i < N; i++) { if (i % 200 === 0) { tr.placer(-150, 11.7, Math.PI / 2); tr.v = 40; } tr.update(1 / 60, 1, 0, CL.col, CL.autos, i / 60, 0); }
    log.push([`un pas d'image de sa conduite, à 40 m/s : ${((performance.now() - t0) / N * 1000).toFixed(1)} µs ; la jumelle fabriquée en ${SP.msPrise.toFixed(1)} ms (la prise : bâche et vantaux compris)`, true]);
    return log;
  });
  // 8. laissée loin, elle redevient une voiture garée (main.js : laisser) ; reprise, elle a toujours sa physique
  await etape('laissée', () => {
    const log = [], J = CL.jeu, g = SP.g;
    CL.teleporter(g.x + 3, g.z + 16, 0); CL.tr.v = 0; CL.step(10); CL.agir(); CL.finirGeste(); CL.step(5);
    CL.teleporter(-99, -55, 0); CL.step(5); CL.remonter('tracteur'); CL.agir(); CL.finirGeste(); CL.step(5); // (jamais celle qu'on a conduite en dernier : on a repris le tracteur)
    CL.laisserVoitures(); CL.step(2);
    const gv = CL.GAREES.find(x => x.m.userData.nom === 'sport');
    log.push([`laissée à 240 m, le tracteur conduit depuis : une voiture garée (${gv ? gv.m.userData.couleur : 'aucune'}), plus un véhicule du joueur`, !!gv && !J.vehicules.some(v => v.prise && v.prise.nom === 'sport')]);
    if (!gv) return log;
    CL.teleporter(gv.x + 2.3, gv.z, -Math.PI / 2); CL.step(4);
    const lab = CL.voitureProche === gv && CL.libellePrendre(gv);
    CL.agir(); CL.finirGeste(); CL.step(5);
    log.push([`reprise (« ${lab} ») : au volant, sa physique à elle (vmax ${J.veh.p.T.vmax}, ${J.veh.p.sport ? 'Sportive' : 'une voiture'})`, lab === 'Prendre la voiture' && J.auVolant && J.veh.p.sport && J.veh.p.T.vmax === 80]);
    return log;
  });
}

if (scenario === 'modesport') {
  // Le mode sport (Teddy, 01/12/2026 : « tu vas aussi ajouter un mode sport dans les voitures avec le même bouton que courir
  // afin de donner du peps à tous les véhicules » ; vehicules.js : SPORT ; velos.js : SPRINT ; main.js : conduire). Pour
  // chaque véhicule du joueur (le tracteur, le van, l'enjambeur, une voiture prise, la Vrille, le car, un vélo), sur la
  // départementale dégagée, au clavier : le 0 à 50, à 80 et à 100 km/h (ou ce qu'il atteint), la vitesse de pointe, sans et
  // avec le mode sport ; sans lui, le tempérament de toujours. En voiture : lâché à pleine vitesse, il ralentit en roue libre
  // (sans le frein des vignes) ; le frein à main et la limite en mode sport (pas de tête-à-queue gratuit), la glisse à
  // l'accélérateur ; un choc en mode sport (la quantité de mouvement conservée). Un mur pris à fond, à 20 images par seconde
  // (la voiture, la Vrille, le vélo : jamais au travers). Les entrées : Maj au clavier, le clic du stick gauche (une manette
  // simulée ; X reste le frein à main), le doigt poussé franchement vers le haut (la conduite assistée ne l'allume jamais
  // d'elle-même, et le garde). Le témoin du HUD. Les pétarades et les flammes d'un moteur à essence (aucun programme de
  // plus), la fumée noire d'un diesel, le vélo en danseuse. Le coût. Des captures (le témoin, la caméra sans et avec, les
  // flammes, la Vrille la nuit, le tracteur, le vélo, le témoin sur un téléphone).
  const etape = async (nom, f, ...a) => { const r = await ev(f, ...a).catch(e => [['scénario interrompu (' + nom + ') : ' + e.message + ' ' + String(e.stack || '').split('\n').slice(1, 4).join(' / '), false]]); for (const [msg, c] of r) ok(c, msg); };
  await ev(() => {
    CL.jouer(); CL.step(60);
    const J = CL.jeu; J.minutes = 1 * 1440 + 10 * 60 + 30; CL.step(2); // (mercredi, 10 h 30)
    window.MS = {
      chiffres: {},
      // les commandes au clavier (ky -1 : accélérer, +1 : freiner ; kx -1 : à gauche ; fm : frein à main ; sport : Maj)
      clavier(ky, kx, fm, sport) { const c = CL.ctrl; c.id = null; c.jx = c.jy = 0; c.ky = ky; c.kx = kx; c.fm = !!fm; c.sport = !!sport; },
      doigt(jx, jy) { const c = CL.ctrl; c.kx = c.ky = 0; c.fm = false; c.sport = false; c.id = 7; c.jx = jx; c.jy = jy; },
      lacher() { this.clavier(0, 0, false, false); },
      temoin: () => !document.getElementById('sport').hidden,
      // la départementale dégagée (ni voitures, ni cyclistes) ; le décor retiré le temps d'une mesure (on mesure le véhicule)
      degager() {
        for (const w of CL.voitures()) w.x = w.sens > 0 ? 330 : -330;
        for (const c of CL.velos.cyclistes) if (c.etat === 'roule') { c.actif = c.present = false; c.x = c.z = 1e5; if (c.m) c.m.groupe.visible = false; }
      },
      sansDecor(f) { CL.col.resoudre = () => false; CL.col.rangs = () => false; CL.mobilier.heurter = () => 0; try { return f(); } finally { delete CL.col.resoudre; delete CL.col.rangs; delete CL.mobilier.heurter; } },
      // sur la départementale, file vers l'est (z = 11,7), à v m/s ; au bout, 340 m en arrière sans rien changer d'autre
      lancer(x, v) { this.degager(); this.lacher(); CL.teleporter(x, 11.7, Math.PI / 2); CL.step(2); const tr = CL.tr; tr.v = v; tr.sol = 'asphalte'; return tr; },
      boucle(tr) { if (tr.pos.x > 170) { tr.pos.x -= 340; this.degager(); } },
      beta: tr => Math.atan2(tr.vT, Math.max(1, Math.abs(tr.v))),
      // la place où l'on a pris le véhicule (on l'y rend avant d'en descendre : hors de la route des essais)
      noter() { const tr = CL.tr; this.place = { x: tr.pos.x, z: tr.pos.z, h: tr.h }; },
      descendre() {
        const J = CL.jeu; if (!J.auVolant) return;
        const tr = CL.tr, p = this.place; this.lacher(); tr.v = 0;
        if (p) CL.teleporter(p.x, p.z, p.h);
        CL.step(3); CL.agir(); CL.finirGeste(); CL.step(3);
      },
      // à fond pendant T secondes, sans ou avec le mode sport (allumé une seconde avant, à l'arrêt) : les temps, la pointe
      mesurer(sport, T = 35) {
        return this.sansDecor(() => {
          const tr = this.lancer(-170, 0); tr.pedale = 0;
          if (sport) for (let k = 0; k < 60; k++) { this.clavier(0, 0, false, true); tr.sol = 'asphalte'; CL.step(1); tr.v = 0; }
          const o = { t50: null, t80: null, t100: null, vmax: 0, msMin: 9, propre: true };
          let t = 0;
          for (let k = 0; k < 60 * T; k++) {
            this.clavier(-1, 0, false, sport); tr.sol = 'asphalte'; CL.step(1); this.boucle(tr); t += 1 / 60;
            if (o.t50 === null && tr.v >= 50 / 3.6) o.t50 = t;
            if (o.t80 === null && tr.v >= 80 / 3.6) o.t80 = t;
            if (o.t100 === null && tr.v >= 100 / 3.6) o.t100 = t;
            o.vmax = Math.max(o.vmax, tr.v); o.msMin = Math.min(o.msMin, tr.ms);
            // (sans le mode sport : rien n'a bougé, le tempérament est celui du véhicule, le niveau à zéro)
            if (!sport && (tr.ms !== 0 || (tr.Te && tr.Te !== tr.T) || tr.kCroisiere !== 1)) o.propre = false;
          }
          o.ms = tr.ms; o.v = tr.v;
          return o;
        });
      },
      // les deux mesures d'un véhicule, et leur ligne
      comparer(nom, gain) {
        const a = this.mesurer(false), b = this.mesurer(true), f = x => x === null ? 'jamais' : x.toFixed(1) + ' s', k = x => (x * 3.6).toFixed(0);
        this.chiffres[nom] = { sans: a, avec: b };
        const g = b.vmax / a.vmax - 1;
        // (plus vif : il atteint 50 km/h plus tôt, ou, s'il n'y arrive pas, 90 % de sa pointe d'avant plus tôt)
        return [`${nom} : 0 à 50 km/h ${f(a.t50)} -> ${f(b.t50)}, 0 à 80 ${f(a.t80)} -> ${f(b.t80)}, 0 à 100 ${f(a.t100)} -> ${f(b.t100)} ; pointe ${k(a.vmax)} -> ${k(b.vmax)} km/h (${g >= 0 ? '+' : ''}${(g * 100).toFixed(0)} %) ; sans le mode sport, le tempérament de toujours ; avec, son niveau ${b.msMin.toFixed(2)} au plus bas`,
          a.propre && b.msMin > 0.95 && g > gain[0] && g < gain[1] && (a.t50 === null || (b.t50 !== null && b.t50 < a.t50))];
      },
      // un mur pris à fond, en mode sport, à 20 images par seconde : le mur nord de la grange du moulin (0,5 m d'épaisseur)
      mur(v0, d = 25) {
        const g = CL.monde.lieux.sport, M = g.grange.murs, tr = CL.tr, sols = new Set();
        this.lacher(); CL.teleporter(g.x + 2.5, M.z0 - d, 0); CL.step(2); tr.ms = 1; tr.v = v0; tr.pedale = 1;
        let z = tr.pos.z, dedans = false, choc = 0, vAv = 0;
        for (let k = 0; k < 80; k++) {
          this.clavier(-1, 0, false, true); vAv = tr.v; sols.add(tr.sol); CL.step(1, 1 / 20); choc = Math.max(choc, tr.chocVu);
          if (tr.pos.z > M.z0 + M.e) dedans = true;
          z = tr.pos.z; if (tr.chocVu > 0.1 || (k > 3 && Math.abs(tr.v) < 1)) break;
        }
        this.lacher(); tr.v = 0; CL.step(5);
        return { z, dedans, choc, z0: M.z0, v: vAv, sols: [...sols].join(', ') };
      },
      // une voiture de la départementale arrêtée dans sa file (banc chocs : CH.poser)
      poser(v, x, sens) {
        if (v.corps && v.corps.mode !== 'mene') CL.chocs.oublier(v.corps);
        v.vmax0 = v.vmax0 ?? v.vmax; v.rattacher(sens, 0); v.vmax = 0.001; v.x = x; v.z = v.zVoie; v.hc = v.base;
        v.secX = v.secZ = v.secXv = v.secZv = 0; v.mesh.rotation.set(0, v.base, 0, 'YXZ');
      },
      liberer() { for (const v of CL.voitures()) v.vmax = v.vmax0 ?? v.vmax; },
    };
  });
  // 1. le tracteur, le van, l'enjambeur (du domaine) : sans et avec le mode sport
  await etape('tracteur, van, enjambeur', () => {
    const log = [];
    for (const [genre, nom, gain] of [['tracteur', 'le tracteur', [0.1, 0.25]], ['van', 'le van', [0.15, 0.35]], ['enjambeur', 'l\'enjambeur', [0.05, 0.2]]]) {
      MS.descendre();
      if (!CL.remonter(genre)) { log.push([nom + ' : au volant', false]); continue; }
      MS.noter();
      log.push(MS.comparer(nom, gain));
    }
    return log;
  });
  // 2. les entrées, au volant du van : Maj au clavier, le clic du stick gauche (une manette simulée), le doigt ; le témoin
  await etape('les entrées', () => {
    const log = [], J = CL.jeu, C = CL.ctrl, temoin = MS.temoin;
    MS.descendre(); CL.remonter('van'); MS.noter();
    const tr = CL.tr;
    // au clavier : Maj tenu (le bouton qui fait courir), la flèche du haut
    MS.degager(); MS.lacher(); CL.teleporter(-120, 11.7, Math.PI / 2); CL.step(5);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift', code: 'ShiftLeft' }));
    const maj = C.sport && C.courir;
    for (let k = 0; k < 90; k++) { C.id = null; C.ky = -1; C.kx = 0; CL.step(1); }
    const msMaj = tr.ms, vuMaj = temoin();
    window.dispatchEvent(new KeyboardEvent('keyup', { key: 'Shift', code: 'ShiftLeft' }));
    for (let k = 0; k < 90; k++) { C.id = null; C.ky = -1; C.kx = 0; CL.step(1); }
    const msApres = tr.ms, vuApres = temoin();
    log.push([`au clavier, Maj tenu (le bouton qui fait courir) : le mode sport (${maj}), son niveau ${msMaj.toFixed(2)} en 1,5 s, le témoin « SPORT » allumé ; Maj lâché : ${msApres.toFixed(2)} 1,5 s après, le témoin éteint`, maj && msMaj > 0.95 && vuMaj && msApres === 0 && !vuApres && !C.sport]);
    // à la manette (simulée) : le clic du stick gauche (L3, bouton 10) l'allume, un autre l'éteint ; X (bouton 2) reste le frein
    // à main, sans le mode sport
    const gp0 = navigator.getGamepads, B = Array.from({ length: 17 }, () => ({ value: 0 })), pad = { connected: true, axes: [0, 0, 0, 0], buttons: B };
    navigator.getGamepads = () => [pad];
    try {
      const lire = () => C.lireManette();
      B[7] = { value: 1 }; lire(); // (RT : accélérer)
      B[10] = { value: 1 }; lire(); B[10] = { value: 0 }; lire();
      const l3 = C.sport && C.pad.sport;
      for (let k = 0; k < 60; k++) { lire(); C.id = null; CL.step(1); }
      const msPad = tr.ms, vuPad = temoin(), accel = C.ky < 0;
      B[2] = { value: 1 }; lire(); const xFm = C.fm, xSport = C.sport; B[2] = { value: 0 }; lire();
      B[10] = { value: 1 }; lire(); B[10] = { value: 0 }; lire();
      const off = !C.sport;
      for (let k = 0; k < 90; k++) { lire(); C.id = null; CL.step(1); }
      log.push([`à la manette : un clic du stick gauche (L3) l'allume (${l3}), la gâchette accélère (${accel}), niveau ${msPad.toFixed(2)}, le témoin ${vuPad ? 'allumé' : 'éteint'} ; X : le frein à main (${xFm}), le mode sport gardé (${xSport}) ; un autre clic l'éteint (${off}, niveau ${tr.ms.toFixed(2)} 1,5 s après)`, l3 && accel && msPad > 0.95 && vuPad && xFm && xSport && off && tr.ms === 0]);
      // allumé à pied, il s'éteint en montant ; allumé au volant, il s'éteint en descendant
      B[7] = { value: 0 }; lire(); tr.v = 0; CL.step(5);
      B[10] = { value: 1 }; lire(); B[10] = { value: 0 }; lire();
      MS.descendre(); const pied = C.pad.sport === false && !C.sport;
      B[10] = { value: 1 }; lire(); B[10] = { value: 0 }; lire(); const aPied = C.pad.sport;
      CL.remonter('van'); const monte = !C.pad.sport && !C.sport;
      log.push([`la manette : le mode sport s'éteint en descendant (${pied}) ; cliqué à pied (${aPied}), éteint en montant (${monte})`, pied && aPied && monte]);
    } finally { navigator.getGamepads = gp0; C.lireManette(); }
    MS.noter();
    // au doigt : posé sans tourner, la conduite assistée mène (vers le bureau du chai) sans jamais allumer le mode sport ;
    // poussé franchement vers le haut (au-delà de 0,85), le mode sport, la conduite assistée toujours aux commandes, un peu
    // plus vite ; vers le haut sans plus (0,6), « un peu plus vite », sans le mode sport
    const m = CL.mission, e0 = m.etape; m.etape = 'retour'; m.itin = null;
    MS.degager(); CL.teleporter(60, 11.7, -Math.PI / 2); CL.step(3);
    let pilote = 0, msMax = 0, chocs = 0;
    for (let k = 0; k < 60 * 6; k++) { MS.doigt(0, -0.2); CL.step(1); if (J.pilote) pilote++; msMax = Math.max(msMax, tr.ms); if (tr.chocVu > 0.15) chocs++; }
    const v1 = tr.v, vu1 = temoin();
    log.push([`au doigt, posé sans tourner : la conduite assistée mène (${(pilote / 60).toFixed(1)} s sur 6, ${v1.toFixed(1)} m/s), le mode sport jamais allumé (niveau ${msMax} au plus, le témoin ${vu1 ? 'allumé' : 'éteint'})`, pilote > 300 && msMax === 0 && !vu1]);
    pilote = 0; let vMax = 0, msD = 0;
    for (let k = 0; k < 60 * 4; k++) { MS.doigt(0, -0.95); CL.step(1); if (J.pilote) pilote++; vMax = Math.max(vMax, tr.v); msD = tr.ms; if (tr.chocVu > 0.15) chocs++; }
    const vu2 = temoin(), k2 = tr.kCroisiere;
    log.push([`au doigt, poussé franchement vers le haut : le mode sport (niveau ${msD.toFixed(2)}, le témoin ${vu2 ? 'allumé' : 'éteint'}), la conduite assistée toujours aux commandes (${(pilote / 60).toFixed(1)} s sur 4), sa croisière ×${k2.toFixed(2)} (${vMax.toFixed(1)} m/s au plus) ; aucun choc (${chocs})`, msD > 0.95 && vu2 && pilote > 200 && k2 > 1.15 && chocs === 0]);
    for (let k = 0; k < 60 * 2; k++) { MS.doigt(0, -0.6); CL.step(1); }
    log.push([`au doigt, vers le haut sans plus (0,6 : « un peu plus vite ») : pas de mode sport (niveau ${tr.ms})`, tr.ms === 0 && !temoin()]);
    MS.lacher(); m.etape = e0; m.itin = null; tr.v = 0; CL.step(5);
    // à pied, pas de témoin
    MS.descendre(); log.push(['à pied, pas de témoin', !temoin()]);
    return log;
  });
  // 3. une voiture prise (le parking du domaine) : ses chiffres, la roue libre, le frein à main, la limite, la glisse au pied
  await etape('une voiture', () => {
    const log = [], J = CL.jeu, DEG = 180 / Math.PI;
    MS.descendre();
    const g = CL.GAREES[0]; J.joueur.placer(g.x + 2.2, g.z, -Math.PI / 2); CL.step(5); CL.agir(); CL.finirGeste(); CL.step(5);
    if (!(J.auVolant && J.veh.genre === 'voiture')) return [['au volant d\'une voiture prise', false]];
    MS.noter();
    log.push(MS.comparer('une voiture', [0.15, 0.35]));
    const R = MS.sansDecor(() => {
      const o = {};
      // lâché à pleine vitesse (le pied gardé, puis levé) : la roue libre, sans le frein des vignes
      let tr = MS.lancer(-170, 0);
      for (let k = 0; k < 60 * 25; k++) { MS.clavier(-1, 0, false, true); tr.sol = 'asphalte'; CL.step(1); MS.boucle(tr); }
      const vS = tr.v; let dMax = 0, vA = tr.v;
      for (let k = 0; k < 60 * 3; k++) { MS.clavier(-1, 0, false, false); tr.sol = 'asphalte'; CL.step(1); MS.boucle(tr); dMax = Math.max(dMax, (vA - tr.v) * 60); vA = tr.v; }
      o.lache = { vS, v3: tr.v, dMax, ms: tr.ms };
      for (let k = 0; k < 60 * 20; k++) { MS.clavier(-1, 0, false, false); tr.sol = 'asphalte'; CL.step(1); MS.boucle(tr); }
      o.lache.v20 = tr.v; o.lache.vH = tr.vHaut;
      // le frein à main, volant à fond, sans gaz, à 15 et 20 m/s : sans, puis avec le mode sport
      for (const v0 of [15, 20]) for (const sp of [false, true]) {
        tr = MS.lancer(-150, v0); if (sp) tr.ms = 1;
        const h0 = tr.h, C = [], V = []; let b = 0, recule = false;
        for (let k = 0; k < 120; k++) { MS.clavier(0, -1, true, sp); tr.sol = 'asphalte'; CL.step(1); let d = tr.h - h0; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; C.push(Math.abs(d) * DEG); V.push(tr.v); if (tr.v > 3) b = Math.max(b, Math.abs(MS.beta(tr)) * DEG); if (tr.v < -0.5) recule = true; }
        let saut = 0; for (let i = 15; i < C.length; i++) if (V[i] > 5) saut = Math.max(saut, Math.abs(C[i] - C[i - 15]));
        const i45 = C.findIndex(c => c >= 45);
        o['fm' + v0 + (sp ? 's' : '')] = { c25: C[14], c50: C[29], c100: C[59], fin: C[119], b, saut, t45: i45 < 0 ? 99 : (i45 + 1) / 60, recule };
      }
      // à la limite : à fond, en butée de volant, à 20 m/s (2 s) ; sans, puis avec
      for (const sp of [false, true]) {
        tr = MS.lancer(-150, 20); if (sp) tr.ms = 1; let a = 0, b = 0, recule = false;
        for (let k = 0; k < 120; k++) { MS.clavier(-1, -1, false, sp); tr.sol = 'asphalte'; CL.step(1); a = Math.max(a, Math.abs(tr.v * tr.lacet)); if (tr.v > 3) b = Math.max(b, Math.abs(MS.beta(tr)) * DEG); if (tr.v < -0.5) recule = true; }
        o['butee' + (sp ? 's' : '')] = { a, b, v: tr.v, recule };
      }
      // la glisse au pied (sans frein à main) : à 12 m/s, à fond, le volant à gauche une seconde, puis le volant au neutre
      // quand l'arrière est à 0,4 rad, plus à droite au-delà ; sans, puis avec (une propulsion en mode sport : les roues
      // arrière patinent). (Depuis le 09/12/2026, le volant au neutre, ce sont les roues dans l'axe de la caisse, plus vers
      // où va la voiture, et l'ESP ne se coupe qu'au-delà de 17 degrés : l'arrière monte à 7 degrés en mode sport, comme
      // avant, l'ESP le rattrape.)
      for (const sp of [false, true]) {
        tr = MS.lancer(-150, 12); if (sp) tr.ms = 1; let bm = 0, tenue = 0, recule = false, patin = 0;
        for (let k = 0; k < 60 * 4; k++) { const bb = MS.beta(tr), t = k / 60; MS.clavier(-1, t < 1 ? -1 : -Math.max(-1, Math.min(1, (bb + 0.4) * 2)), false, sp); tr.sol = 'asphalte'; CL.step(1); bm = Math.max(bm, Math.abs(bb) * DEG); if (t > 1 && Math.abs(bb) > 0.15) tenue += 1 / 60; if (tr.v < -0.5) recule = true; patin = Math.max(patin, tr.patin); }
        o['pied' + (sp ? 's' : '')] = { bm, tenue, recule, patin, v: tr.v };
      }
      return o;
    });
    MS.lacher(); CL.step(5);
    const L = R.lache;
    log.push([`lâché à ${(L.vS * 3.6).toFixed(0)} km/h, le pied gardé : il ralentit en roue libre (${L.dMax.toFixed(2)} m/s² au plus, ${(L.v3 * 3.6).toFixed(0)} km/h 3 s après, ${(L.v20 * 3.6).toFixed(0)} km/h 20 s après, sa pointe ordinaire ; le niveau ${L.ms})`, L.dMax < 2.2 && L.v3 > L.vS - 6 && L.ms === 0 && L.vH === 0 && Math.abs(L.v20 - MS.chiffres['une voiture'].sans.vmax) < 0.6]);
    for (const v0 of [15, 20]) {
      const a = R['fm' + v0], b = R['fm' + v0 + 's'];
      log.push([`frein à main et volant à fond à ${v0} m/s, sans -> avec le mode sport : ${a.c25.toFixed(0)}° -> ${b.c25.toFixed(0)}° à 0,25 s, ${a.c50.toFixed(0)}° -> ${b.c50.toFixed(0)}° à 0,5 s, ${a.fin.toFixed(0)}° -> ${b.fin.toFixed(0)}° à 2 s ; 45° à ${a.t45 < 99 ? a.t45.toFixed(2) : 'jamais'} -> ${b.t45 < 99 ? b.t45.toFixed(2) : 'jamais'} s ; au plus ${a.saut.toFixed(0)}° -> ${b.saut.toFixed(0)}° en un quart de seconde ; jamais en arrière`,
        b.c25 < 18 && b.saut <= 36 && b.t45 >= 0.6 && !b.recule && !a.recule]);
    }
    { const a = R.butee, b = R.butees;
      log.push([`à la limite (à fond, en butée, 20 m/s), sans -> avec : ${(a.a / 9.81).toFixed(2)} -> ${(b.a / 9.81).toFixed(2)} g, l'arrière à ${a.b.toFixed(0)}° -> ${b.b.toFixed(0)}° au plus (l'ESP de sport le laisse glisser un peu plus, le rattrape), ${b.v.toFixed(1)} m/s à 2 s`, b.b < 45 && !b.recule && b.v > 5]); }
    { const a = R.pied, b = R.pieds;
      log.push([`la glisse au pied (12 m/s, à fond, sans frein à main), sans -> avec : l'arrière à ${a.bm.toFixed(0)}° -> ${b.bm.toFixed(0)}° au plus, tenue ${a.tenue.toFixed(1)} -> ${b.tenue.toFixed(1)} s au-delà de 9°, les roues arrière qui patinent ${a.patin.toFixed(2)} -> ${b.patin.toFixed(2)} ; pas de tête-à-queue`, b.bm < 75 && !b.recule && b.bm >= a.bm]); }
    // un mur à fond, en mode sport, à 20 images par seconde
    { const w = MS.mur(MS.chiffres['une voiture'].avec.vmax);
      log.push([`la voiture lancée à ${(w.v * 3.6).toFixed(0)} km/h en mode sport contre le mur nord de la grange, 20 images par seconde (sur ${w.sols}) : arrêtée devant (z ${w.z.toFixed(1)}, le mur en ${w.z0}), un choc (${w.choc.toFixed(2)})`, !w.dedans && w.choc > 0.15]); }
    // un choc en mode sport, par l'arrière dans une voiture arrêtée (chocs.js) : la quantité de mouvement conservée
    {
      const V = CL.voitures(), v = V[0];
      V.forEach((w, i) => { if (w !== v) MS.poser(w, 300 + i * 12, 1); });
      MS.poser(v, 0, 1);
      CL.teleporter(-40, 11.7, Math.PI / 2); CL.step(1);
      const T = CL.chocs.trace = [];
      for (let i = 0; i < 300 && !T.length; i++) { const t = CL.tr; t.v = 24; t.vT = 0; t.lacet = 0; t.ms = 1; MS.clavier(-1, 0, false, true); CL.step(1); }
      const r = T[0];
      CL.chocs.trace = null;
      if (!r) log.push(['un choc en mode sport : il a eu lieu', false]);
      else {
        const [a1, a2, a3, b1, b2, b3] = r.avant, [A1, A2, A3, B1, B2, B3] = r.apres;
        const P0 = Math.hypot(r.ma * a1 + r.mb * b1, r.ma * a2 + r.mb * b2), dP = Math.hypot(r.ma * (A1 - a1) + r.mb * (B1 - b1), r.ma * (A2 - a2) + r.mb * (B2 - b2)) / Math.max(1, P0);
        const E = w => 0.5 * r.ma * (w[0] ** 2 + w[1] ** 2) + 0.5 * r.Ia * w[2] ** 2 + 0.5 * r.mb * (w[3] ** 2 + w[4] ** 2) + 0.5 * r.Ib * w[5] ** 2;
        log.push([`un choc en mode sport, par l'arrière à 24 m/s (${r.a} contre ${r.b}) : la quantité de mouvement conservée (écart ${(dP * 100).toExponential(1)} %), l'énergie baisse (${(E(r.avant) / 1000).toFixed(0)} -> ${(E(r.apres) / 1000).toFixed(0)} kJ)`, dP < 1e-6 && E(r.apres) <= E(r.avant) + 1e-6]);
      }
      MS.lacher(); CL.tr.v = 0; CL.step(60); MS.liberer();
    }
    // les pétarades et les flammes : lancé en mode sport, le pied levé haut dans les tours ; aucun programme de plus
    {
      const tr = CL.tr, F = CL.particules.flammes;
      MS.degager(); CL.teleporter(-150, 11.7, Math.PI / 2); CL.step(2); tr.v = 14; tr.ms = 1;
      for (let k = 0; k < 60 * 2; k++) { MS.clavier(-1, 0, false, true); CL.step(1); }
      CL.renderer.render(CL.scene, CL.camera); const prog0 = CL.renderer.info.programs.length;
      // (la plus longue flamme vue, en mètres ; les appels de dessin avec et sans elles, à la même image)
      const pet0 = tr.pet, reg = tr.regime; let flammes = 0, n = 0, lmax = 0, appels = null;
      for (let k = 0; k < 40; k++) {
        MS.clavier(0, 0, false, true); CL.step(1); flammes = Math.max(flammes, F.n); if (F.n) n++;
        for (let i = 0; i < F.n; i++) lmax = Math.max(lmax, F.pool[i].l);
        // (trois rendus : le premier fait aussi la carte d'ombre, que le jeu demande une fois par image)
        if (F.n >= 2 && !appels) { const I = CL.renderer.info; I.autoReset = false; const a = []; for (const vis of [true, true, false]) { F.im.visible = vis; I.reset(); CL.renderer.render(CL.scene, CL.camera); a.push(I.render.calls); } I.autoReset = true; F.im.visible = true; appels = a.slice(1); }
      }
      CL.renderer.render(CL.scene, CL.camera);
      const prog1 = CL.renderer.info.programs.length, pet = tr.pet - pet0, tri = F.im.geometry.attributes.position.count / 3;
      log.push([`le pied levé à ${(tr.v * 3.6).toFixed(0)} km/h, haut dans les tours (régime ${reg.toFixed(2)}) : ${pet} pétarade(s) (${tr.petN} claquement(s)), des flammes au pot (${flammes} à la fois au plus, ${n} images ; la plus longue ${lmax.toFixed(2)} m : la bouffée), en un appel de dessin (${appels ? appels[1] + ' -> ' + appels[0] : '?'} ; ${tri} triangles la flamme), aucun programme de plus (${prog0} -> ${prog1})`,
        pet >= 1 && flammes > 0 && lmax > 1.3 && !!appels && appels[0] - appels[1] === 1 && prog1 === prog0]);
      // ce que coûtent les flammes : leur mise à jour, 24 à la fois
      { const N = 2000; let us = 0; for (let j = 0; j < N; j++) { if (F.n < 24) for (let i = F.n; i < 24; i++) F.emettre(0, 0, 0, i, 0, 0, 1, 0.3, 0.2); const t0 = performance.now(); F.maj(1 / 60); us += performance.now() - t0; } F.n = 0; F.maj(0);
        log.push([`les flammes, 24 à la fois : ${(us / N * 1000).toFixed(1)} µs par image (leur mise à jour)`, us / N < 0.2]); }
      // sans le mode sport : ni pétarade ni flamme
      for (let k = 0; k < 60; k++) { MS.clavier(-1, 0, false, false); CL.step(1); }
      const p1 = tr.pet; let fl = 0;
      for (let k = 0; k < 60; k++) { MS.clavier(0, 0, false, false); CL.step(1); fl = Math.max(fl, F.n); }
      log.push([`sans le mode sport, le pied levé : ni pétarade (${tr.pet - p1}) ni flamme (${fl})`, tr.pet === p1 && fl === 0]);
    }
    return log;
  });
  // des captures : la caméra du jeu sans et avec le mode sport, à la même vitesse ; le témoin ; les flammes
  await ev(() => { CL.photo(); MS.degager(); CL.teleporter(-150, 11.7, Math.PI / 2); CL.step(2); CL.tr.v = 21; for (let k = 0; k < 150; k++) { MS.clavier(-1, 0, false, false); CL.tr.v = 21; CL.step(1); } MS.fov = [CL.camera.fov, CL.cam.dist, Math.abs(CL.camera.position.y - CL.cam.pos.y)]; });
  await capture('modesport-camera-sans');
  await etape('la caméra', () => {
    const tr = CL.tr; let vib = 0;
    for (let k = 0; k < 150; k++) { MS.clavier(-1, 0, false, true); tr.v = 21; CL.step(1); if (k > 90) vib = Math.max(vib, Math.abs(CL.camera.position.y - CL.cam.pos.y)); }
    const [f0, d0, y0] = MS.fov, f1 = CL.camera.fov, d1 = CL.cam.dist;
    return [[`la caméra à 76 km/h, sans -> avec le mode sport : le champ ${f0.toFixed(1)}° -> ${f1.toFixed(1)}°, la distance ${d0.toFixed(1)} -> ${d1.toFixed(1)} m, elle vibre (${(vib * 100).toFixed(1)} cm ; ${(y0 * 100).toFixed(1)} sans)`, f1 > f0 + 4 && d1 < d0 && vib > y0]];
  });
  await capture('modesport-camera-avec');
  // (les flammes : lancé en mode sport, le pied levé, la caméra du jeu deux images après la pétarade, la bouffée ; puis
  // arrêtée, une pétarade de trois claquements vue de près, de jour et de nuit ; les flammes de l'image ralenties cent fois,
  // le temps de la capture : le jeu tourne entre-temps, elles vivent un dixième de seconde)
  // (figer : les flammes de l'image ralenties ; oublier : celles d'une capture d'avant, ralenties, qui filent encore)
  await ev(() => { MS.figer = () => { const F = CL.particules.flammes; for (let i = 0; i < F.n; i++) { F.pool[i].t *= 100; F.pool[i].vie *= 100; } }; MS.oublier = () => { CL.particules.flammes.n = 0; CL.particules.flammes.maj(0); }; });
  await ev(() => { MS.degager(); CL.teleporter(-120, 11.7, Math.PI / 2); CL.step(2); CL.tr.v = 16; CL.tr.ms = 1; for (let k = 0; k < 60; k++) { MS.clavier(-1, 0, false, true); CL.step(1); } const tr = CL.tr, p0 = tr.pet; for (let k = 0; k < 60 && tr.pet === p0; k++) { MS.clavier(0, 0, false, true); CL.step(1); } CL.step(3); MS.figer(); });
  await capture('modesport-flammes');
  const flammesPres = () => ev(() => { const tr = CL.tr; MS.oublier(); MS.clavier(0, 0, false, true); tr.v = 0; CL.step(2); tr.pet++; tr.petN = 3; const s = Math.sin(tr.h), c = Math.cos(tr.h); CL.photo(tr.pos.x - s * 5.5 + c * 2.2, 1.1, tr.pos.z - c * 5.5 - s * 2.2, tr.pos.x - s * 2, 0.4, tr.pos.z - c * 2); CL.step(4); MS.figer(); });
  await flammesPres();
  await capture('modesport-flammes-pres');
  await ev(() => { CL.jeu.minutes = 1440 + 22 * 60; CL.step(20); });
  await flammesPres();
  await capture('modesport-flammes-nuit');
  await ev(() => { CL.photo(); MS.oublier(); MS.lacher(); CL.jeu.minutes = 1440 + 11 * 60; CL.step(10); });
  // 4. la Vrille : ses chiffres, un mur à fond ; la nuit, ses flammes
  await etape('la Vrille', () => {
    const log = [], J = CL.jeu, g = CL.monde.lieux.sport;
    MS.descendre();
    CL.teleporter(g.x - 0.5, g.z + 3.55, Math.PI); CL.step(4); CL.agir(); CL.step(30); CL.finirGeste(); CL.step(150);
    if (!(J.auVolant && J.veh.p.sport)) return [['au volant de la Vrille', false]];
    MS.place = { x: g.x, z: g.z + 9, h: 0 };
    log.push(MS.comparer('la Vrille', [0.1, 0.3]));
    const w = MS.mur(MS.chiffres['la Vrille'].avec.vmax);
    log.push([`la Vrille lancée à ${(w.v * 3.6).toFixed(0)} km/h en mode sport contre le mur nord de la grange, 20 images par seconde (jusqu'à huit pas par image ; sur ${w.sols}) : arrêtée devant (z ${w.z.toFixed(1)}, le mur en ${w.z0}), un choc (${w.choc.toFixed(2)})`, !w.dedans && w.choc > 0.15]);
    // le coût d'un pas d'image de sa conduite, à 40 m/s, sans et avec le mode sport
    const tr = CL.tr, N = 1500, us = [];
    for (const sp of [0, 1]) {
      const t0 = performance.now();
      for (let i = 0; i < N; i++) { if (i % 150 === 0) { tr.placer(-150, 11.7, Math.PI / 2); tr.v = 40; tr.ms = sp; } tr.update(1 / 60, 1, 0, CL.col, CL.autos, i / 60, 0, sp); }
      us.push((performance.now() - t0) / N * 1000);
    }
    tr.ms = 0; tr.v = 0;
    log.push([`un pas d'image de la Vrille à 40 m/s : ${us[0].toFixed(1)} µs sans le mode sport, ${us[1].toFixed(1)} µs avec (un pas de plus au-delà de 0,7 m)`, true]);
    return log;
  });
  await ev(() => { MS.lacher(); MS.oublier(); CL.jeu.minutes = 1440 + 22 * 60; MS.degager(); CL.teleporter(-110, 11.7, Math.PI / 2); CL.step(2); CL.tr.v = 30; CL.tr.ms = 1; for (let k = 0; k < 90; k++) { MS.clavier(-1, 0, false, true); CL.step(1); } const tr = CL.tr, p0 = tr.pet; for (let k = 0; k < 60 && tr.pet === p0; k++) { MS.clavier(0, 0, false, true); CL.step(1); } CL.step(3); MS.figer(); });
  await capture('modesport-vrille-nuit');
  await ev(() => { const tr = CL.tr; MS.oublier(); MS.clavier(0, 0, false, true); tr.v = 0; CL.step(2); tr.pet++; tr.petN = 3; const s = Math.sin(tr.h), c = Math.cos(tr.h); CL.photo(tr.pos.x - s * 4.5 + c * 2.6, 1.1, tr.pos.z - c * 4.5 - s * 2.6, tr.pos.x - s * 2.2, 0.4, tr.pos.z - c * 2.2); CL.step(4); MS.figer(); });
  await capture('modesport-vrille-nuit-pres');
  await ev(() => { CL.photo(); MS.oublier(); });
  await ev(() => { MS.lacher(); CL.tr.v = 0; CL.jeu.minutes = 1440 + 11 * 60; CL.step(10); });
  // 5. le car (de la ligne 18, garé : mode WTF)
  await etape('le car', () => {
    const log = [], J = CL.jeu, Q = CL.quartier;
    MS.descendre();
    if (!J.wtf) J.basculerWtf();
    const C18 = Q.car18, lx = -1.9, lz = 4.9, c = Math.cos(C18.h), s = Math.sin(C18.h);
    for (const g of CL.gens) g.p.placer(g.p.pos.x + 400, g.p.pos.z, 0);
    CL.teleporter(C18.x + lx * c + lz * s, C18.z - lx * s + lz * c, C18.h + Math.PI / 2); CL.step(10);
    CL.agir(); CL.finirGeste(); CL.step(10);
    J.basculerWtf();
    if (!(J.auVolant && J.veh.genre === 'car')) return [['au volant du car', false]];
    MS.noter();
    log.push(MS.comparer('le car', [0.05, 0.2]));
    return log;
  });
  // 6. un vélo (de course, s'il y en a un de garé) : on sprinte en danseuse ; un mur à fond
  await etape('le vélo', () => {
    const log = [], J = CL.jeu;
    MS.descendre();
    const G = CL.gares.find(g => g.genre === 'course' && !g.pris) || CL.gares.find(g => !g.pris && !g.mur), co = Math.cos(G.h), si = Math.sin(G.h);
    for (const k of [1, -1, 1.4, -1.4]) { CL.teleporter(G.x - co * 0.75 * k, G.z + si * 0.75 * k, G.h); CL.step(3); if (CL.veloProche && CL.veloProche.gare === G) break; }
    CL.agir(); CL.finirGeste(); CL.step(5);
    if (!(J.auVolant && J.veh.genre === 'velo')) return [['en selle (' + G.genre + ')', false]];
    MS.noter();
    log.push(MS.comparer('un vélo (' + G.genre + ')', [0.15, 0.4]));
    // en danseuse au sprint, sur le plat
    const tr = MS.lancer(-120, 6); let dan = 0;
    for (let k = 0; k < 120; k++) { MS.clavier(-1, 0, false, true); tr.sol = 'asphalte'; CL.step(1); dan = Math.max(dan, tr.dan); }
    log.push([`au sprint, sur le plat : en danseuse (${dan.toFixed(2)})`, dan > 0.9]);
    const w = MS.mur(MS.chiffres['un vélo (' + G.genre + ')'].avec.vmax, 8);
    log.push([`le vélo lancé à ${(w.v * 3.6).toFixed(0)} km/h au sprint contre le mur de la grange, 20 images par seconde (sur ${w.sols}) : arrêté devant (z ${w.z.toFixed(1)}, le mur en ${w.z0}), un choc (${w.choc.toFixed(2)})`, !w.dedans && w.choc > 0.1]);
    return log;
  });
  // (la caméra posée un peu devant : le temps de la capture, le jeu continue, le vélo avance d'environ 2,5 m)
  await ev(() => { MS.degager(); CL.teleporter(-120, 11.7, Math.PI / 2); CL.step(2); CL.tr.v = 8; for (let k = 0; k < 90; k++) { MS.clavier(-1, 0, false, true); CL.tr.sol = 'asphalte'; CL.step(1); } const tr = CL.tr, s = Math.sin(tr.h), c = Math.cos(tr.h), a = 2.5 + tr.v * 0.25; MS.vVelo = tr.v; CL.photo(tr.pos.x + s * (a + 2.2) + c * 3.2, tr.pos.y + 1.2, tr.pos.z + c * (a + 2.2) - s * 3.2, tr.pos.x + s * a, tr.pos.y + 0.9, tr.pos.z + c * a); CL.step(1); });
  await capture('modesport-velo');
  // 7. le tracteur, sa fumée noire en mode sport (un diesel) ; le témoin sur un téléphone
  await etape('la fumée noire', () => {
    const log = [], P = CL.particules;
    CL.photo(); MS.descendre(); CL.remonter('tracteur'); MS.noter();
    MS.degager(); CL.teleporter(-150, 11.7, Math.PI / 2); CL.step(2);
    const noire = () => { let n = 0; for (let i = 0; i < P.n; i++) { const h = P.pool[i].c.getHex(); if (h === 0x45434a || h === 0x56535c) n++; } return n; };
    let sans = 0, avec = 0;
    for (let k = 0; k < 90; k++) { MS.clavier(-1, 0, false, false); CL.step(1); sans = Math.max(sans, noire()); }
    CL.tr.v = 2; for (let k = 0; k < 90; k++) { MS.clavier(-1, 0, false, true); CL.step(1); avec = Math.max(avec, noire()); }
    log.push([`le tracteur à pleine charge : des bouffées de fumée noire en mode sport (${avec} à la fois), aucune sans (${sans})`, avec > 3 && sans === 0]);
    return log;
  });
  await capture('modesport-tracteur');
  // (la taille d'un téléphone : changer isMobile ou hasTouch rechargerait la page)
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: W < 600, hasTouch: W < 600 });
  await ev(() => { for (let k = 0; k < 40; k++) { MS.clavier(-1, 0, false, true); CL.step(1); } });
  await capture('modesport-temoin-telephone');
  await page.setViewport({ width: W, height: H, deviceScaleFactor: W < 600 ? 2 : 1, isMobile: W < 600, hasTouch: W < 600 });
  await ev(() => { MS.lacher(); CL.tr.v = 0; CL.step(10); });
  // le tableau des chiffres
  const T = await ev(() => MS.chiffres);
  const f = x => x === null || x === undefined ? '-' : x.toFixed(1);
  console.log('les chiffres (sans -> avec le mode sport) : 0 à 50 km/h, 0 à 80, 0 à 100 (s) ; pointe (km/h)');
  for (const [nom, c] of Object.entries(T)) if (c && c.sans) console.log(`  ${nom.padEnd(22)} ${f(c.sans.t50)} -> ${f(c.avec.t50)} | ${f(c.sans.t80)} -> ${f(c.avec.t80)} | ${f(c.sans.t100)} -> ${f(c.avec.t100)} | ${(c.sans.vmax * 3.6).toFixed(0)} -> ${(c.avec.vmax * 3.6).toFixed(0)}`);
}

if (scenario === 'portesordi') {
  // Mission 4, les écrans de l'ordinateur (pc.js, brevo.js, caisse.js ; l'état réglé à la main, sans le déroulé) : le
  // ciblage guidé dans Vitisoft jusqu'à la sélection (refus, compte qui suit les filtres, historique remis), la campagne en
  // un clic (Brevo : l'email personnalisé, la mention, la désinscription ; le SMS et STOP ; les relances refusées avant
  // l'email), le courrier (publipostage, étiquettes, routage), les relances activées, le pense-bête ; la caisse : les
  // commandes tirées pour la partie (deux tirages différents, une reprise qui garde le sien, le guide pour chaque commande
  // du premier client), les deux fenêtres des captures (leurs libellés), le client et la consigne au-dessus du portable, le
  // premier client guidé touche par touche, les neuf autres sans guide (la caisse ne laisse rien passer de faux : espèces
  // sans les billets, un produit qu'il ne prend pas, une mauvaise quantité, une remise en trop, la carte de fidélité
  // oubliée, le mauvais ticket, douze bouteilles à 5 %, un produit en trop, le mauvais règlement, les coffrets qui comptent
  // pour trois ; chaque fois le client le redit et l'aide s'allume), la facturette et sa remise, la facture par mail, le
  // bilan du service (médaille, aides, record) ; les statistiques cohérentes et le merci ; le lendemain, la facture de
  // dégustation (la feuille du bar, l'icône Caisse, le bouton Dégustation, A4) ; captures
  const etape = async (nom, f, ...a) => { const r = await ev(f, ...a).catch(e => [['scénario interrompu (' + nom + ') : ' + e.message, false]]); for (const [msg, c] of r) ok(c, msg); };
  await ev(() => {
    // s'asseoir au portable du bureau du chai (entrer par la porte, la chaise)
    window.ASSIS = () => {
      const J = CL.jeu, BU = J.lieux.bureau;
      CL.finirGeste();
      if (J.auVolant) { CL.tr.v = 0; CL.agir(); CL.finirGeste(); }
      if (!J.dedans) { J.joueur.placer(BU.dehors.x - 0.6, BU.dehors.z, Math.PI / 2); CL.step(5); CL.agir(); CL.finirGeste(); CL.step(5); }
      J.joueur.placer(BU.chaise.x + 0.5, BU.chaise.z, Math.PI / 2); CL.step(5); CL.agir(); CL.finirGeste(); CL.step(5);
      return J.pc.ouvert;
    };
    window.Q = s => document.querySelector('#pc ' + s);
    window.CLIC = s => { const e = Q(s); if (!e) throw new Error('absent du portable : ' + s); if (e.disabled) throw new Error('désactivé : ' + s); e.click(); CL.step(1); };
    window.PC = () => document.querySelector('#pc-ecran').textContent;
    window.GUIDE = () => [...document.querySelectorAll('#pc .guide')].map(e => e.dataset.a);
    // la caisse : le client suivant arrive au comptoir (portes.js le fait venir ; ici, à la main)
    window.SUIVANT = () => { CL.visiteurs.comptoir = { def: null }; CL.visiteurs.comptoir.def = CL.portes.clientCaisse; CL.step(2); return CL.portes.clientCaisse; };
    // saisir une vente au clavier de la caisse : les produits (par Favoris), la quantité au pavé, Produit Suivant ; la remise
    // sur toute la facture (remise : 5, 10 ou 15) ; VALIDER
    window.SAISIR = (achats, remise = 0) => {
      for (const [id, q] of achats) {
        CLIC('[data-a="cs-favoris"]'); CLIC(`[data-a="cs-produit:${id}"]`); CLIC('[data-a="cs-cible"]');
        if (q === 12 || q === 24) CLIC(`[data-a="cs-touche:${q}"]`); else for (const d of String(q)) CLIC(`[data-a="cs-touche:${d}"]`);
        CLIC('[data-a="cs-suivant"]');
      }
      if (remise) CLIC(`[data-a="cs-remise:${remise}"]`);
      CLIC('[data-a="cs-valider"]');
    };
    // la fenêtre Règlement : les billets du client (espèces, au-dessus du portable), le mode, le ticket
    window.REGLER = C => {
      if (C.paiement === 'especes') CLIC('[data-a="cs-billets"]');
      CLIC(`[data-a="cs-mode:${C.paiement}"]`); CLIC(`[data-a="cs-ticket:${C.ticket}"]`);
    };
    // ce que redit le client quand la caisse ne laisse pas passer ; ce qui est au-dessus du portable (le jeu)
    window.REDIT = () => document.querySelector('#pc-jeu .cs-redit')?.textContent || '';
    window.JEU = () => document.querySelector('#pc-jeu').textContent;
    CL.jouer(); CL.step(120);
  });
  // 1. la préparation : le ciblage guidé dans Vitisoft
  await etape('ciblage', () => {
    const log = [], P4 = CL.portes, pc = CL.jeu.pc;
    P4.actif = true; P4.etape = 'ciblage';
    log.push(['assis au portable du bureau du chai', ASSIS()]);
    log.push(['l\'icône de Vitisoft mise en évidence ; le pense-bête des invitations, rien de coché', !!Q('.pc-ico.conseil[data-a="lancer:vitisoft"]') && Q('.pc-note').textContent.includes('Les invitations') && !Q('.pc-note .ok')]);
    log.push(['pc.appliPortes() dit Vitisoft', pc.appliPortes() === 'vitisoft']);
    CLIC('[data-a="lancer:vitisoft"]');
    log.push(['Vitisoft s\'ouvre sur Clients / contacts : la recherche multi-critères, la consigne, « Particuliers » mis en évidence', pc.vue === 'clients' && PC().includes('Recherche multi-critères') && !!Q('.vs-consigne') && GUIDE().join() === 'po-filtre:categorie:particulier']);
    CLIC('[data-a="vue:accueil"]');
    log.push(['ailleurs dans Vitisoft : la consigne dit le menu, « Clients / contacts » mis en évidence', Q('.vs-consigne').textContent.includes('Clients / contacts') && GUIDE().includes('vue:clients')]);
    CLIC('[data-a="vue:clients"]');
    const c0 = P4.compte;
    CLIC('[data-a="po-rechercher"]');
    log.push([`Rechercher trop tôt : pas de sélection, le filtre à corriger est dit (« ${Q('.pc-toast').textContent} »)`, !P4.selection && Q('.pc-toast').textContent.includes('Catégorie')]);
    CLIC('[data-a="po-filtre:categorie:particulier"]');
    log.push([`le compte suit les filtres (${c0} puis ${P4.compte}) ; la zone mise en évidence`, P4.compte < c0 && PC().includes(P4.compte.toLocaleString('fr-FR')) && GUIDE().join() === 'po-filtre:zone:region' && Q('.vs-consigne').textContent.includes('Pays de la Loire')]);
    CLIC('[data-a="po-filtre:zone:region"]');
    CLIC('[data-a="po-filtre:historique:recents"]');
    log.push(['l\'historique changé : la consigne le fait remettre à « Tous »', GUIDE().join() === 'po-filtre:historique:tous' && Q('.vs-consigne').textContent.includes('Tous')]);
    CLIC('[data-a="po-filtre:historique:tous"]');
    log.push([`les bons filtres : ${P4.compte} contacts, Rechercher mis en évidence`, P4.compte === 538 && GUIDE().join() === 'po-rechercher']);
    CLIC('[data-a="po-rechercher"]');
    log.push(['la sélection : 538 contacts, 312 e-mail, 246 SMS, 226 courrier ; « Créer la campagne » mis en évidence', !!P4.selection && ['538', '312', '246', '226'].every(n => PC().includes(n)) && GUIDE().join() === 'po-campagne']);
    log.push(['le pense-bête coche le ciblage', Q('.pc-note').textContent.includes('Cibler') && Q('.pc-note .ok')?.textContent.includes('Cibler')]);
    return log;
  });
  await capture('po-clients');
  // 2. la campagne : Brevo, l'email, le SMS
  await etape('campagne', () => {
    const log = [], P4 = CL.portes, pc = CL.jeu.pc;
    P4.etape = 'campagne';
    CLIC('[data-a="po-campagne"]');
    log.push(['« Créer la campagne » : un clic, la fenêtre Brevo devant, sur l\'invitation par email', P4.campagne.ouverte && pc.fenetre === 'brevo' && !!Q('.bv-fenetre .bv-nom') && pc.brevo.onglet === 'email' && !!Q('.pc-ico[data-a="lancer:brevo"]')]);
    const t = PC();
    log.push([`l'email personnalisé : « Bonjour Anne, », la date (${pc.dateJ}), la mention sanitaire, la désinscription, Envoyer mis en évidence`, t.includes('Bonjour Anne,') && t.includes(pc.dateJ) && t.includes('L\'abus d\'alcool est dangereux') && t.includes('Se désinscrire') && GUIDE().join() === 'bv-email']);
    log.push(['aucun {prenom} ni {date} oublié', !/\{(prenom|date)\}/.test(t)]);
    CLIC('[data-a="bv-contact"]');
    log.push(['contact suivant : l\'aperçu change de prénom', PC().includes('Bonjour Pierre,')]);
    CLIC('[data-a="bv-onglet:relances"]');
    log.push(['les relances avant l\'email : Activer impossible, on dit pourquoi', Q('[data-a="bv-relances"]').disabled && PC().includes('envoyez-la d\'abord') && GUIDE().includes('bv-onglet:email')]);
    CLIC('[data-a="bv-onglet:email"]'); CLIC('[data-a="bv-email"]');
    log.push(['email envoyé : « Envoyée », le SMS mis en évidence', P4.campagne.email && Q('.bv-statut.ok') && GUIDE().join() === 'bv-onglet:sms']);
    CLIC('[data-a="bv-onglet:sms"]');
    log.push(['le SMS : la date, STOP, Envoyer mis en évidence', PC().includes('STOP') && PC().includes(pc.dateJ) && GUIDE().join() === 'bv-sms']);
    // (la mention sanitaire, comme dans l'email et la lettre ; plus de 160 caractères en alphabet GSM : 2 SMS par contact,
    // au compteur et dans la consigne)
    log.push([`le SMS : la mention sanitaire, ${Q('.bv-car')?.textContent}, la consigne le dit`, Q('.bv-bulle')?.textContent.includes('L\'abus d\'alcool est dangereux pour la santé') && /\d+ caractères · 2 SMS/.test(Q('.bv-car')?.textContent || '') && PC().includes('2 SMS par contact') && PC().includes('246 contacts avec un numéro de mobile (492 SMS)')]);
    CLIC('[data-a="bv-sms"]');
    log.push(['SMS envoyé ; la consigne renvoie à Vitisoft pour le courrier, sa fenêtre mise en évidence dans la barre', P4.campagne.sms && Q('.bv-consigne').textContent.includes('courrier') && GUIDE().join() === 'tache:vitisoft']);
    CLIC('[data-a="bv-onglet:email"]');
    return log;
  });
  await capture('po-brevo-email');
  await ev(() => { CLIC('[data-a="bv-onglet:sms"]'); }); // (le SMS envoyé : la mention, le compteur)
  await capture('po-brevo-sms');
  await ev(() => { CLIC('[data-a="bv-onglet:email"]'); });
  // 3. le courrier, puis les relances
  await etape('courrier', () => {
    const log = [], P4 = CL.portes, pc = CL.jeu.pc;
    P4.etape = 'courrier';
    CLIC('[data-a="tache:vitisoft"]');
    log.push(['de retour dans Vitisoft : « Créer le courrier » mis en évidence', pc.fenetre === 'vitisoft' && GUIDE().join() === 'po-courrier']);
    CLIC('[data-a="po-courrier"]');
    const t = PC();
    log.push(['le publipostage : la lettre (date, mention), les étiquettes d\'expédition, 226 courriers ; « Envoyer en routage » mis en évidence', t.includes('Invitation') && t.includes(pc.dateJ) && t.includes('Étiquettes d\'expédition') && t.includes('226') && !!Q('.po-lettre') && Q('.po-planche').children.length >= 4 && GUIDE().join() === 'po-routage']);
    return log;
  });
  await capture('po-courrier');
  await etape('relances', () => {
    const log = [], P4 = CL.portes, pc = CL.jeu.pc;
    CLIC('[data-a="po-routage"]');
    log.push(['envoyé en routage ; la consigne dit les relances, Brevo mis en évidence dans la barre', P4.campagne.courrier && PC().includes('routage postal') && GUIDE().join() === 'tache:brevo']);
    P4.etape = 'relances';
    CLIC('[data-a="tache:brevo"]'); CLIC('[data-a="bv-onglet:relances"]');
    log.push(['les relances : une semaine avant aux non-ouvreurs, la veille à tous ; Activer mis en évidence', PC().includes('Une semaine avant') && PC().includes('La veille') && GUIDE().join() === 'bv-relances']);
    CLIC('[data-a="bv-relances"]');
    log.push(['relances activées : les invitations sont toutes parties', P4.campagne.relances && P4.invitationsParties && Q('.bv-statut.ok').textContent === 'Active']);
    CLIC('[data-a="reduire"]');
    log.push(['le pense-bête : les cinq lignes cochées', Q('.pc-note').querySelectorAll('.ok').length === 5]);
    log.push(['plus rien à faire sur l\'ordinateur', pc.aFaire() === null && pc.appliPortes() === null]);
    return log;
  });
  await capture('po-brevo-relances-fini');
  await ev(() => { CLIC('[data-a="quitter"]'); CL.step(30); });
  // 4. la caisse. Les commandes de la partie (mission4.js : tirer) : deux tirages donnent des commandes différentes, les
  // dix clients restent les mêmes, chaque tirage a des remises de valeurs différentes, une partie reprise garde son
  // tirage ; le premier client est guidé jusqu'au ticket quelle que soit sa commande
  await etape('tirages', () => {
    const log = [], P4 = CL.portes, cs = CL.jeu.pc.caisse, cle = L => L.map(c => c.id + JSON.stringify(c.achats) + c.paiement + c.ticket).join('|');
    const t = [0, 1, 2].map(n => cle(P4.tirer(n)));
    log.push([`les commandes changent d'une partie à l'autre (tirages 0, 1, 2 : ${[0, 1, 2].map(n => P4.tirer(n).map(c => c.variante).join('')).join(', ')})`, t[0] !== t[1] && t[1] !== t[2] && t[0] !== t[2]]);
    log.push(['les dix clients gardent qui ils sont, dans le même ordre', P4.commandes.map(c => c.id).join() === CL.PORTES_CLIENTS.join()]);
    let ok = true, ex = '';
    for (let n = 0; n < 30; n++) { const r = P4.tirer(n).map(c => c.remise), v = new Set(r.filter(Boolean)); if (r.filter(Boolean).length < 3 || v.size < 2) ok = false; if (n === 3) ex = r.join(' '); }
    log.push([`chaque partie a plusieurs remises, de valeurs différentes (30 tirages ; le quatrième : ${ex})`, ok]);
    P4.tirer(7); const o = JSON.parse(JSON.stringify(P4.instantaneCommun())), avant = cle(P4.commandes);
    P4.tirer(0); P4.reprendreCommun(o);
    log.push([`une partie reprise garde son tirage (${P4.tirage})`, P4.tirage === 7 && cle(P4.commandes) === avant]);
    // le guide du premier client, pour chacune de ses commandes possibles (sans encaisser) : jusqu'au ticket, sans une
    // erreur (la caisse ne laisse rien passer de faux : aucune aide comptée)
    const essais = [], K = P4.caisse, ouv = K.ouverte;
    K.ouverte = true; CL.visiteurs.comptoir = { def: null };
    for (let v = 0; v < 3; v++) {
      let n = 0; while (n < 50 && P4.tirer(n)[0].variante !== v) n++;
      const C = P4.commandes[0]; cs.vider();
      let k = 0, g = cs.guide(C);
      for (; k < 40 && !g.cle.startsWith('cs-ticket'); k++) { cs.action(g.cle.split(':')); g = cs.guide(C); }
      essais.push(`commande ${v} : ${k} touches`);
      if (!(g.cle === 'cs-ticket:' + C.ticket && cs.reglement && cs.remise === C.remise && cs.mode === C.paiement && K.nAides === 0)) ok = false;
    }
    cs.vider(); P4.tirer(0); K.ouverte = ouv; CL.visiteurs.comptoir = null;
    log.push([`le premier client guidé jusqu'au ticket, quelle que soit sa commande, sans une aide (${essais.join(', ')})`, ok]);
    return log;
  });
  // le premier client guidé
  await etape('caisse premier client', () => {
    const log = [], P4 = CL.portes, pc = CL.jeu.pc;
    P4.etape = 'caisse'; P4.caisse.ouverte = true; window.V0 = CL.jeu.ventes; // (les ventes du jour avant la caisse)
    pc.ouvrir('caisse');
    log.push(['pc.ouvrir(\'caisse\') : la caisse en plein écran, pas le bureau d\'icônes ; « Se lever » reste', pc.ouvert && pc.ecran === 'caisse' && !!Q('.cs-win') && !Q('.pc-icones') && !!Q('[data-a="quitter"]')]);
    log.push(['sans client : « En attente du client suivant », au-dessus du portable', JEU().includes('En attente du client suivant')]);
    const C = SUIVANT();
    // les écrans de la capture : les mêmes libellés, aux mêmes places
    const t = PC(), titre = Q('.cs-win .win-titre');
    log.push(['la fenêtre « Sélection des produits » de la capture : sa barre de titre (réduire, agrandir, fermer), la flèche rouge, Favoris, Rech universelle, Produits déjà ajoutés, TOTAL TTC, les onglets, Vente au carton, Code barre, Quantité, le pavé, les tarifs, VALIDER, Produit Suivant, Offert, Dégustation',
      titre.textContent.includes('Sélection des produits') && titre.querySelectorAll('button').length === 3 && !!Q('.cs-ret') && ['Favoris', 'Rech universelle :', 'Produits déjà ajoutés', 'TOTAL TTC :', 'Carton', 'CRD', 'N° Lot', 'NB P', 'TVA', 'Vente au carton', 'Code barre :', 'Quantité', 'Supp', 'Tarif unitaire :', 'Tarif remisé :', 'VALIDER', 'Produit Suivant', 'Offert', 'Dégus'].every(x => t.includes(x))
      && document.querySelectorAll('#pc .cs-pave button').length === 15 && document.querySelectorAll('#pc .cs-grille .cs-t').length === 6]);
    // ce qui est au jeu sort de la fenêtre de Vitisoft : au-dessus du portable
    log.push([`le client au comptoir, au-dessus du portable (pas dans Vitisoft) : ${C.nom}, ce qu'il dit, sa fiche ; la consigne, la famille ROUGES mise en évidence`,
      JEU().includes(C.nom) && JEU().includes(C.dit) && !t.includes(C.nom) && !t.includes(C.dit) && !!document.querySelector('#pc-jeu .cs-consigne') && !document.querySelector('#pc-ecran .consigne') && GUIDE().join() === 'cs-famille:rouges']);
    log.push([`sa fiche client remonte au comptoir : « ${document.querySelector('#pc-jeu .cs-fiche')?.textContent} » ; l'affichette des remises à côté`, document.querySelector('#pc-jeu .cs-fiche')?.textContent === 'Client connu' && !!document.querySelector('#pc-jeu .cs-affichette')]);
    CLIC('[data-a="cs-fenetre:fermer:sel"]');
    log.push([`le jour J, la croix de la fenêtre ne ferme pas la caisse (« ${document.querySelector('.pc-toast').textContent} »)`, pc.ecran === 'caisse' && document.querySelector('.pc-toast').textContent.includes('Se lever')]);
    // suivre le guide jusqu'au produit choisi (capture), puis jusqu'au ticket
    CLIC('[data-a="cs-famille:rouges"]');
    log.push(['les produits de la famille, « Cuvée du Clos, rouge » mis en évidence', GUIDE().join() === 'cs-produit:closRouge' && !!Q('.cs-grille.produits')]);
    CLIC('[data-a="cs-produit:closRouge"]');
    log.push(['la quantité : 2 au pavé mis en évidence ; le tarif unitaire et le tarif remisé du produit', GUIDE().join() === 'cs-touche:2' && Q('.cs-tarifs').textContent.includes('12,00')]);
    CLIC('[data-a="cs-touche:2"]');
    log.push(['« Produit Suivant » mis en évidence', GUIDE().join() === 'cs-suivant']);
    CLIC('[data-a="cs-suivant"]'); CLIC('[data-a="cs-famille:bulles"]'); CLIC('[data-a="cs-produit:cremant"]');
    const c = document.querySelector('#pc-jeu .cs-consigne')?.textContent || '';
    log.push([`la ligne ajoutée, le total suit (${Q('.cs-total b').textContent}) ; pas de remise pour elle, rien à toucher : VALIDER mis en évidence (« ${c} »)`, Q('.cs-lignes').children.length === 1 && Q('.cs-total b').textContent.startsWith('24,00') && GUIDE().join() === 'cs-valider' && c.includes('Pas de remise') && !document.querySelector('#pc .cs-rm.on')]);
    return log;
  });
  await capture('po-caisse-selection');
  await etape('caisse premier client, le règlement', () => {
    const log = [], P4 = CL.portes, cs = CL.jeu.pc.caisse;
    CLIC('[data-a="cs-valider"]');
    const t = Q('.cs-reg').textContent;
    log.push(['VALIDER : la facture validée, la fenêtre « Règlement » de la capture (Facture N°, Net à Payer, Montant Perçu, Restant du, PAIEMENT MULTIPLE, Voir / annuler règlements, N° Ticket CB, les points, les sept modes, Modèle standard, Banque, A4, Facturette, Par mail, Générer un avoir équivalent, Sortir) ; plus de remise à y choisir',
      cs.reglement && Q('.cs-reg .win-titre').textContent.includes('Règlement') && ['Facture N°', 'F-2026-0134', 'Net à Payer :', 'Montant Perçu :', 'Restant du :', 'PAIEMENT MULTIPLE', 'Voir / annuler', 'N° Ticket CB :', 'Ce client dispose maintenant de : 1837', 'Points', 'Modèle standard', 'Banque', 'A4', 'Facturette', 'Par mail', 'Générer', 'Sortir'].every(x => t.includes(x))
      && document.querySelectorAll('#pc .cs-mode').length === 7 && !t.includes('Sans remise') && !document.querySelector('#pc .cs-reg .cs-rm') && GUIDE().join() === 'cs-mode:carte']);
    CLIC('[data-a="cs-sortir"]');
    log.push([`Sortir : la facture validée ne se modifie plus (« ${document.querySelector('.pc-toast').textContent} »)`, cs.reglement && document.querySelector('.pc-toast').textContent.includes('ne se modifie plus')]);
    return log;
  });
  await capture('po-caisse-reglement');
  await etape('caisse premier client, la facture', () => {
    const log = [], P4 = CL.portes;
    let n = 0;
    while (P4.caisse.i === 0 && n++ < 6) { const g = GUIDE(); if (g.length !== 1) throw new Error('guide : ' + g.join()); CLIC(`[data-a="${g[0]}"]`); }
    log.push([`le premier client servi en suivant le guide jusqu'au bout (${n} touches : CARTE, Facturette), sans une aide`, P4.caisse.i === 1 && P4.caisse.tickets.length === 1 && n === 2 && P4.caisse.nAides === 0]);
    log.push(['la facturette sort : le domaine, les lignes, le total, le règlement (sans remise : pas de ligne de remise) ; « Facture N° F-2026-0134 »', !!Q('.cs-facturette') && PC().includes('TOTAL TTC') && PC().includes('Carte') && !PC().includes('Remise 0') && Q('.cs-facturette').textContent.includes('Facture N° F-2026-0134') && !PC().includes('TK-')]);
    // (les ventes du jour, HT : du vin à 20 % de TVA ; le HUD le dit)
    { const t = P4.caisse.tickets[0], ht = Math.round(t.total / 1.2 * 100) / 100;
      log.push([`les ventes du jour, HT : ${t.total} € TTC de vin, +${(CL.jeu.ventes - V0).toFixed(2)} € HT (« ${document.querySelector('#argent small').textContent} »)`, Math.abs(CL.jeu.ventes - V0 - ht) < 0.005 && document.querySelector('#argent small').textContent === 'Ventes du jour HT']); }
    return log;
  });
  await new Promise(r => setTimeout(r, 900)); // (la facturette s'imprime en animation)
  await capture('po-caisse-facturette');
  // 5. les neuf autres, sans guide : il faut les écouter ; une erreur, la caisse ne laisse pas passer, le client redit, l'aide
  // du jeu s'allume pour lui
  await etape('caisse client 2, espèces', () => {
    const log = [], P4 = CL.portes, cs = CL.jeu.pc.caisse;
    CL.step(220);
    log.push(['la facture rangée, l\'écran vidé : en attente du client suivant', !Q('.cs-facturette') && JEU().includes('En attente du client suivant') && !Q('.cs-lignes li')]);
    const C = SUIVANT();
    log.push([`${C.nom} : pas de consigne ni de mise en évidence, sa phrase reste affichée`, !document.querySelector('#pc-jeu .cs-consigne') && GUIDE().length === 0 && JEU().includes(C.dit)]);
    SAISIR(C.achats);
    log.push(['la facture validée : « Facture N° F-2026-0135 » ; le client tend ses billets, au-dessus du portable', PC().includes('F-2026-0135') && !!document.querySelector('#pc-jeu [data-a="cs-billets"]') && JEU().includes('50')]);
    CLIC('[data-a="cs-mode:especes"]');
    log.push([`ESPECES sans prendre ses billets : refusé, le client le redit (« ${REDIT()} »), l'aide s'allume (les billets mis en évidence)`, !cs.mode && REDIT().includes('50') && GUIDE().join() === 'cs-billets' && P4.caisse.aides.especes === 1]);
    CLIC('[data-a="cs-billets"]');
    log.push(['ses billets pris : le montant perçu (50,00 €), restant du 0,00 € ; le rendu (11,00 €), au-dessus du portable ; ESPECES mis en évidence', Q('.cs-montants').textContent.includes('50,00') && Q('.cs-montants').textContent.includes('Restant du :0,00') && JEU().includes('Rendu : 11,00') && GUIDE().join() === 'cs-mode:especes']);
    return log;
  });
  await capture('po-caisse-especes');
  await etape('caisse clients 2 et 3', () => {
    const log = [], P4 = CL.portes, cs = CL.jeu.pc.caisse;
    CLIC('[data-a="cs-mode:especes"]'); CLIC('[data-a="cs-ticket:facturette"]');
    log.push(['encaissé : le rendu sur la facturette', P4.caisse.i === 2 && PC().includes('Rendu') && P4.caisse.tickets[1].rendu === 11]);
    // client 3 : nouveau, un carton de six Clos 2025 ; un mauvais produit, une mauvaise quantité, une remise en trop
    const C = SUIVANT();
    log.push([`${C.nom} au comptoir : « ${document.querySelector('#pc-jeu .cs-fiche')?.textContent} »`, document.querySelector('#pc-jeu .cs-fiche')?.textContent === 'Nouveau client']);
    CLIC('[data-a="cs-favoris"]'); CLIC('[data-a="cs-produit:closRouge"]'); CLIC('[data-a="cs-touche:6"]'); CLIC('[data-a="cs-suivant"]');
    log.push([`un produit qu'il ne prend pas : la caisse ne le laisse pas passer, ${C.nom} le dit (« ${REDIT()} ») ; l'aide s'allume : « Le Clos 2025, rouge » mis en évidence`, !Q('.cs-lignes li') && REDIT().includes('Cuvée du Clos, rouge') && GUIDE().join() === 'cs-produit:clos2025' && !!document.querySelector('#pc-jeu .cs-consigne')]);
    return log;
  });
  await capture('po-caisse-aide-produit');
  await etape('caisse client 3, la suite', () => {
    const log = [], P4 = CL.portes, cs = CL.jeu.pc.caisse, C = P4.clientCaisse;
    CLIC('[data-a="cs-produit:clos2025"]'); CLIC('[data-a="cs-cible"]'); CLIC('[data-a="cs-touche:5"]'); CLIC('[data-a="cs-suivant"]');
    log.push([`une mauvaise quantité (5) : refusée (« ${REDIT()} »), Supp mis en évidence`, !Q('.cs-lignes li') && REDIT().includes('6') && REDIT().includes('5') && GUIDE().join() === 'cs-supp']);
    CLIC('[data-a="cs-supp"]'); CLIC('[data-a="cs-touche:6"]'); CLIC('[data-a="cs-suivant"]');
    log.push(['six : la ligne passe', Q('.cs-lignes').children.length === 1 && Q('.cs-total b').textContent.startsWith('93,00')]);
    CLIC('[data-a="cs-remise:10"]');
    log.push(['la remise sur toute la facture, avant VALIDER : 10 %, le total suit (83,70 €)', Q('.cs-total b').textContent.startsWith('83,70') && Q('.cs-rem')?.textContent.includes('Remise 10 %')]);
    CLIC('[data-a="cs-valider"]');
    log.push([`10 % pour six bouteilles : VALIDER refusé, ${C.nom} n'y a pas droit (« ${REDIT()} ») ; la remise mise en évidence pour l'enlever`, !cs.reglement && REDIT().includes('aucune remise') && REDIT().includes('12 bouteilles') && GUIDE().join() === 'cs-remise:10']);
    CLIC('[data-a="cs-remise:10"]'); CLIC('[data-a="cs-valider"]'); CLIC(`[data-a="cs-mode:${C.paiement}"]`); CLIC(`[data-a="cs-ticket:${C.ticket}"]`);
    log.push([`encaissé : facture par mail, nouvelle fiche client ; trois aides comptées pour ${C.nom} (produits, quantités, remise)`, P4.caisse.i === 3 && !!Q('.cs-mail') && PC().includes('Nouvelle fiche client') && P4.caisse.nAides === 4 && P4.caisse.aides.produits === 1 && P4.caisse.aides.quantite === 1 && P4.caisse.aides.remise === 1]);
    return log;
  });
  await etape('caisse client 4, la carte de fidélité', () => {
    const log = [], P4 = CL.portes, cs = CL.jeu.pc.caisse;
    CL.step(200);
    const C = SUIVANT();
    log.push([`${C.nom} au comptoir : « ${document.querySelector('#pc-jeu .cs-fiche')?.textContent} »`, document.querySelector('#pc-jeu .cs-fiche')?.textContent === 'Client connu · Carte de fidélité']);
    SAISIR(C.achats);
    log.push([`la carte de fidélité oubliée : VALIDER refusé, ${C.nom} la réclame (« ${REDIT()} »), 5 % mis en évidence`, !cs.reglement && REDIT().includes('carte de fidélité') && REDIT().includes('5 %') && GUIDE().join() === 'cs-remise:5']);
    CLIC('[data-a="cs-remise:5"]');
    log.push(['5 % sur toute la facture : la remise et le total suivent (54,00 € → 51,30 €)', Q('.cs-rem').textContent.includes('Remise 5 %') && Q('.cs-rem').textContent.includes('-2,70') && Q('.cs-total b').textContent.startsWith('51,30')]);
    return log;
  });
  await capture('po-caisse-remise');
  await etape('caisse client 4, encaissé', () => {
    const log = [], P4 = CL.portes, C = P4.clientCaisse;
    CLIC('[data-a="cs-valider"]');
    log.push(['la fenêtre Règlement : le net à payer remisé (51,30 €)', Q('.cs-montants').textContent.includes('51,30')]);
    CLIC(`[data-a="cs-mode:${C.paiement}"]`); CLIC(`[data-a="cs-ticket:${C.ticket}"]`);
    log.push(['la facturette, son sous-total et sa remise (la carte de fidélité)', P4.caisse.i === 4 && P4.caisse.tickets[3].remise === 5 && P4.caisse.tickets[3].total === 51.3 && PC().includes('Sous-total') && PC().includes('Remise 5 %') && PC().includes('Carte de fidélité')]);
    return log;
  });
  await new Promise(r => setTimeout(r, 900));
  await capture('po-caisse-facturette-remise');
  await etape('caisse clients 5 à 10', () => {
    const log = [], P4 = CL.portes, cs = CL.jeu.pc.caisse;
    let C;
    // client 5 : le mauvais ticket, puis le bon
    C = SUIVANT(); SAISIR(C.achats); CLIC(`[data-a="cs-mode:${C.paiement}"]`); CLIC('[data-a="cs-ticket:facturette"]');
    log.push([`mauvais ticket : refusé, ${C.nom} veut le sien par mail (« ${REDIT()} »)`, P4.caisse.i === 4 && REDIT().includes('mail') && GUIDE().join() === 'cs-ticket:mail']);
    CLIC('[data-a="cs-ticket:mail"]');
    log.push(['parti par mail', P4.caisse.i === 5]);
    // client 6 : douze bouteilles (la touche 12) : 10 %, pas 5
    C = SUIVANT(); SAISIR(C.achats, 5);
    log.push([`douze bouteilles, 5 % : VALIDER refusé (« ${REDIT()} »)`, !cs.reglement && REDIT().includes('12') && REDIT().includes('10 %')]);
    CLIC('[data-a="cs-remise:10"]');
    log.push(['10 % : 144,00 € → 129,60 €', Q('.cs-total b').textContent.startsWith('129,60')]);
    CLIC('[data-a="cs-valider"]'); REGLER(C);
    log.push([`${C.nom}, douze bouteilles à la touche 12, 10 %`, P4.caisse.i === 6 && P4.caisse.tickets[5].total === 129.6 && P4.caisse.tickets[5].sousTotal === 144]);
    // client 7 : espèces et facture par mail, sans faute
    C = SUIVANT(); SAISIR(C.achats); REGLER(C);
    log.push([`${C.nom} : espèces, rendu, facture par mail, sans aide`, P4.caisse.i === 7 && P4.caisse.tickets[6].rendu === 7.5 && !REDIT()]);
    // client 8 : le club (15 %) ; un produit en trop, refusé à Produit Suivant
    C = SUIVANT();
    CLIC('[data-a="cs-favoris"]'); CLIC('[data-a="cs-produit:jus"]'); CLIC('[data-a="cs-suivant"]');
    log.push([`un produit en trop : refusé (« ${REDIT()} »)`, !Q('.cs-lignes li') && REDIT().includes('Jus de raisin')]);
    CLIC('[data-a="cs-retour"]'); SAISIR(C.achats, C.remise); REGLER(C);
    log.push([`corrigé : encaissé, la remise du club (15 % : ${P4.caisse.tickets[7]?.total} €)`, P4.caisse.i === 8 && P4.caisse.tickets[7].remise === 15 && P4.caisse.tickets[7].total === 30.6]);
    // client 9 : le mauvais règlement, puis le bon
    C = SUIVANT(); SAISIR(C.achats, C.remise); CLIC('[data-a="cs-mode:carte"]');
    log.push([`mauvais règlement : refusé, ${C.nom} paie par chèque (« ${REDIT()} »)`, !cs.mode && REDIT().includes('chèque') && GUIDE().join() === 'cs-mode:cheque']);
    REGLER(C);
    log.push(['encaissé', P4.caisse.i === 9]);
    // client 10 : quatre coffrets (un coffret compte pour trois bouteilles) : 10 %
    C = SUIVANT(); SAISIR(C.achats);
    log.push([`quatre coffrets sans remise : VALIDER refusé, ${C.nom} compte (« ${REDIT()} »)`, !cs.reglement && REDIT().includes('coffret compte pour trois') && REDIT().includes('10 %')]);
    CLIC('[data-a="cs-remise:10"]'); CLIC('[data-a="cs-valider"]'); REGLER(C);
    log.push([`les dix clients encaissés (${P4.caisse.tickets.length} factures, F-2026-0134 à F-2026-0143)`, P4.caisse.i === 10 && P4.caisse.tickets.length === 10 && P4.numero(P4.caisse.tickets[9].n) === 'F-2026-0143']);
    CL.step(220);
    const b = Q('.cs-bilan')?.textContent || '', B = P4.caisse.bilan;
    log.push([`après la dixième : le bilan du service (${B && B.medaille}, ${B && B.aides} aides, ${B && B.temps} s)`, !!B && !!Q('.cs-bilan') && b.includes('Médaille de bronze') && b.includes('Aides du jeu') && b.includes('la remise ×4') && b.includes('Factures')
      && b.includes(B.ca.toLocaleString('fr-FR', { minimumFractionDigits: 2 })) && b.includes('Dans Vitisoft') && !!Q('[data-a="cs-marc"]') && B.aides === 10]);
    log.push(['l\'ordinateur reste ouvert sur le bilan (Marc attend qu\'on le ferme) ; au-dessus, la caisse dit que Marc arrive', CL.jeu.pc.ouvert && CL.portes.etape === 'releve' && JEU().includes('Marc arrive')]);
    log.push(['le meilleur service gardé dans le navigateur', (() => { const m = CL.SAUVE.caisse.meilleur; return m && m.medaille === 'bronze' && m.corrections === 10; })()]);
    // un service sans aide, en 100 s : l'or, nouveau record (sans toucher au bilan montré)
    const K = P4.caisse, n0 = K.nAides, t0 = K.temps; K.nAides = 0; K.temps = 100;
    const or = P4.faireBilan(); K.nAides = n0; K.temps = t0;
    log.push([`un service sans aide en 1 min 40 s : ${or.medaille}, nouveau record`, or.medaille === 'or' && or.record && CL.SAUVE.caisse.meilleur.medaille === 'or']);
    return log;
  });
  await new Promise(r => setTimeout(r, 1300)); // (la carte et la médaille arrivent en animation)
  await capture('po-caisse-bilan');
  await etape('caisse, Marc', () => {
    const log = [];
    log.push(['le pense-bête de la caisse (sur le bureau de l\'ordinateur) : 10 sur 10', CL.jeu.pc.penseBete(CL.mission).includes('10 sur 10')]);
    CLIC('[data-a="cs-marc"]'); CL.step(10);
    log.push(['« Laisser la caisse à Marc » : l\'ordinateur se ferme ; plus rien au-dessus du portable', !CL.jeu.pc.ouvert && document.querySelector('#pc-jeu').hidden]);
    return log;
  });
  // 6. les statistiques et le merci
  await etape('statistiques', () => {
    const log = [], P4 = CL.portes, pc = CL.jeu.pc, s = P4.stats;
    // (les ventes du jour, HT, produit par produit : le vin, le crémant, les coffrets, le verre gravé à 20 % ; le jus de
    // raisin et le confit à 5,5 % ; la remise d'un ticket répartie sur ses lignes)
    { const TVA = { jus: 5.5, confit: 5.5 }, T = P4.caisse.tickets; let ht = 0, cinq = 0;
      for (const t of T) { let h = 0; for (const [id, q] of t.lignes) { const ttc = P4.sousTotal([[id, q]]) / 100; h += ttc * t.total / t.sousTotal / (1 + (TVA[id] || 20) / 100); if (TVA[id]) cinq++; } ht += Math.round(h * 100) / 100; }
      log.push([`les ventes du jour, HT, produit par produit : +${(CL.jeu.ventes - V0).toFixed(2)} € (attendu ${ht.toFixed(2)} € ; ${cinq} lignes à 5,5 %), pas le TTC divisé par 1,2 (${(s.ca / 1.2).toFixed(2)} €)`, Math.abs(CL.jeu.ventes - V0 - ht) < 0.02 && cinq > 0 && Math.abs(ht - s.ca / 1.2) > 0.5]); }
    // (les statistiques arrivent le lendemain matin, au bureau du chai : mission4.js, statsPretes)
    P4.etape = 'lendemain'; P4.range = true;
    pc.ouvrir(CL.jeu.appliPC()); pc.lancer('vitisoft'); pc.afficher();
    log.push(['le lendemain, au bureau du chai, le portable s\'ouvre sur Vitisoft, Analyse > Statistiques', pc.ecran === 'bureau' && pc.fenetre === 'vitisoft' && pc.vue === 'statistiques' && !!Q('.vs-menu button.on[data-a="vue:statistiques"]')]);
    const t = PC();
    // (rien que des chiffres tirés des tickets : ni visiteurs, ni invités venus ; les clients du fichier, ciblés par les
    // invitations, et les nouvelles fiches, des tickets par mail des nouveaux)
    log.push([`les chiffres : ${s.tickets} tickets, ${s.ca} € TTC, panier moyen ${s.panier} €, ${s.bouteilles} bouteilles de vin, ${s.cibles} clients ciblés venus acheter, ${s.fiches} nouvelles fiches`,
      t.includes('Factures') && t.includes(s.ca.toLocaleString('fr-FR', { minimumFractionDigits: 2 })) && t.includes('Panier Moyen') && t.includes('Bouteilles de vin') && t.includes('Clients ciblés venus acheter') && t.includes('Nouvelles fiches clients')
      && !t.includes('Visiteurs') && !t.includes('Invités venus') && s.tickets === 10 && s.cibles === 8 && s.fiches === 2]);
    log.push([`les ventes par familles en barres (${document.querySelectorAll('#pc .po-barre').length}) ; la campagne : envoyés par canal, ouvertures, clics`, document.querySelectorAll('#pc .po-barre').length === Object.keys(s.parFamille).length && ['312', '246', '226', '61 %', '19 %'].every(x => t.includes(x))]);
    // cohérentes avec les tickets faits : le chiffre d'affaires (la somme des tickets), les remises (sous-total moins total),
    // les familles après remise (leur somme fait le chiffre d'affaires, au centime), le panier moyen
    const T = P4.caisse.tickets, cent = x => Math.round(x * 100), somme = f => T.reduce((a, x) => a + f(x), 0);
    const fam = Object.values(s.parFamille).reduce((a, k) => a + cent(k.ca), 0);
    log.push([`cohérentes avec les tickets : ${s.ca} € (somme des tickets), ${s.remises} € de remises sur ${s.nRemises} tickets, les familles font ${fam / 100} €, panier ${s.panier} €`,
      cent(s.ca) === somme(x => cent(x.total)) && cent(s.remises) === somme(x => cent(x.sousTotal) - cent(x.total)) && s.nRemises === T.filter(x => x.remise).length
      && fam === cent(s.ca) && s.panier === Math.round(s.ca * 100 / T.length) / 100 && cent(s.ca) === 65920 && cent(s.remises) === 4230
      && t.includes('Remises accordées') && t.includes('42,30') && t.includes('remises déduites')]);
    log.push(['« Remercier les clients » mis en évidence ; le pense-bête « Après les portes ouvertes »', GUIDE().join() === 'po-merci' && PC().includes('Après les portes ouvertes')]);
    return log;
  });
  await capture('po-stats');
  await etape('merci', () => {
    const log = [], P4 = CL.portes, pc = CL.jeu.pc, n = P4.stats.destinataires;
    CLIC('[data-a="po-merci"]');
    // (aux clients passés en caisse dont on a l'adresse e-mail : huit des dix, Robin et Lefebvre n'en ont pas ; l'aperçu pour
    // Anne Martin, accordé : « passée »)
    log.push([`le merci dans Brevo : ${n} clients passés en caisse, l'aperçu (« Merci d'être passée »), Envoyer mis en évidence`, pc.fenetre === 'brevo' && pc.brevo.onglet === 'merci' && n === 8 && PC().includes(n + ' clients passés en caisse') && PC().includes('Merci d\'être passée aux portes') && GUIDE().join() === 'bv-merci']);
    log.push(['l\'invitation, une fois les portes ouvertes passées : ouvertures et clics', (() => { CLIC('[data-a="bv-onglet:email"]'); const r = PC().includes('61 %'); CLIC('[data-a="bv-onglet:merci"]'); return r; })()]);
    CLIC('[data-a="bv-merci"]');
    log.push(['merci envoyé : la mission le sait (portes.merci), plus rien à faire', P4.merci && pc.aFaire() === null && PC().includes('Merci envoyé')]);
    return log;
  });
  await capture('po-brevo-merci');
  // 6 bis. le lendemain, la facture de dégustation (Teddy, 29/11/2026 : « sortir les bouteilles de dégustation dans la
  // caisse avec une seule facture en dégustation au domaine de toutes les bouteilles notées ») : la feuille du bar (une
  // bouteille de chaque cuvée, le Clos 2025 suivant les verres servis), l'icône Caisse du bureau de l'ordinateur, le bouton
  // Dégustation, les bouteilles une à une (un produit ou une quantité qui n'est pas sur la feuille : refusé), A4
  await etape('dégustation, la feuille', () => {
    const log = [], P4 = CL.portes, pc = CL.jeu.pc;
    P4.degust.bar = true; P4.degust.verres = 8; // (le jour J : huit verres servis, deux bouteilles du Clos 2025)
    const f = P4.bouteillesDegust.map(([id, q]) => id + ' ' + q).join(', ');
    log.push([`la feuille de dégustation du bar : ${f} (${P4.nBouteilles} bouteilles)`, P4.nBouteilles === 6 && P4.bouteillesDegust[0][0] === 'clos2025' && P4.bouteillesDegust[0][1] === 2 && P4.degustAFaire]);
    CLIC('[data-a="reduire"]');
    log.push(['le merci parti, la suite : l\'icône Caisse du bureau de l\'ordinateur mise en évidence ; le pense-bête dit la facture de dégustation et liste les bouteilles de la feuille', pc.aFaire()?.app === 'caisse' && !!Q('.pc-ico.conseil[data-a="lancer:caisse"]') && Q('.pc-note').textContent.includes('La facture de dégustation (6 bouteilles)') && Q('.pc-note').textContent.includes('2 Le Clos 2025, rouge') && document.querySelectorAll('#pc .pc-note .sous').length === 5]);
    CLIC('[data-a="lancer:caisse"]');
    CLIC('[data-a="cs-fenetre:fermer:sel"]');
    log.push(['le lendemain, la croix de la caisse ramène au bureau de l\'ordinateur ; l\'icône la rouvre', pc.ecran === 'bureau' && !!Q('.pc-icones') && document.querySelector('#pc-jeu').hidden]);
    CLIC('[data-a="lancer:caisse"]');
    const j = JEU();
    log.push(['la caisse s\'ouvre ; au-dessus du portable, la feuille de dégustation du bar (les six bouteilles) ; « Dégustation » mis en évidence', pc.ecran === 'caisse' && j.includes('Feuille de dégustation du bar') && j.includes('Le Clos 2025') && j.includes('Crémant du Clos') && GUIDE().join() === 'cs-degustation']);
    // (avant le bouton Dégustation : la caisse refuse de valider)
    CLIC('[data-a="cs-favoris"]'); CLIC('[data-a="cs-produit:closRouge"]'); CLIC('[data-a="cs-valider"]');
    log.push([`VALIDER sans le bouton Dégustation : refusé (« ${REDIT()} »)`, !pc.caisse.reglement && REDIT().includes('Dégustation')]);
    CLIC('[data-a="cs-degustation"]');
    log.push(['« Dégustation » : la facture va au client Dégustation au domaine, les lignes à 0,00 €', PC().includes('Dégustation au domaine') && Q('.cs-total b').textContent.startsWith('0,00') && Q('.cs-lignes').textContent.includes('Dégustation')]);
    CLIC('[data-a="cs-famille:rouges"]'); CLIC('[data-a="cs-produit:clos2025"]'); CLIC('[data-a="cs-suivant"]');
    log.push([`une mauvaise quantité : refusée, la feuille dit deux (« ${REDIT()} »)`, Q('.cs-lignes').children.length === 1 && REDIT().includes('2 bouteilles')]);
    CLIC('[data-a="cs-touche:2"]'); CLIC('[data-a="cs-suivant"]');
    CLIC('[data-a="cs-favoris"]'); CLIC('[data-a="cs-produit:coffret"]'); CLIC('[data-a="cs-suivant"]');
    log.push([`un produit qui n'est pas sur la feuille : refusé (« ${REDIT()} »)`, Q('.cs-lignes').children.length === 2 && REDIT().includes('pas sur la feuille')]);
    return log;
  });
  await capture('po-degust-feuille');
  await etape('dégustation, la facture', () => {
    const log = [], P4 = CL.portes, pc = CL.jeu.pc;
    let n = 0;
    while (!pc.caisse.reglement && n++ < 20) { const g = GUIDE(); if (g.length !== 1) throw new Error('guide : ' + g.join()); CLIC(`[data-a="${g[0]}"]`); }
    const t = Q('.cs-reg').textContent;
    log.push([`la feuille saisie en suivant le guide (${n} touches) ; VALIDER : la fenêtre Règlement, rien à payer, A4 mis en évidence`, pc.caisse.reglement && t.includes('F-2026-0144') && Q('.cs-montants').textContent.includes('0,00') && GUIDE().join() === 'cs-ticket:a4']);
    CLIC('[data-a="cs-mode:carte"]');
    log.push(['un mode de règlement : rien à encaisser', document.querySelector('.pc-toast').textContent.includes('Rien à encaisser')]);
    CLIC('[data-a="cs-ticket:facturette"]');
    log.push([`une facturette : refusée (« ${REDIT()} »)`, !P4.degust.facture && REDIT().includes('A4')]);
    CLIC('[data-a="cs-ticket:a4"]');
    const a = Q('.cs-a4')?.textContent || '';
    log.push(['A4 : la facture de dégustation sort, une seule, toutes les bouteilles de la feuille, Dégustation au domaine, 0,00 € ; elle ne compte pas dans les ventes', !!P4.degust.facture && P4.degust.facture.n === 11 && a.includes('FACTURE') && a.includes('F-2026-0144') && a.includes('Dégustation au domaine') && a.includes('Le Clos 2025') && a.includes('0,00')
      && P4.stats.tickets === 10 && P4.caisse.tickets.length === 10 && !P4.degustAFaire]);
    log.push(['le pense-bête coche la facture de dégustation', pc.penseBete(CL.mission).includes('class="ok">La facture de dégustation')]);
    return log;
  });
  await new Promise(r => setTimeout(r, 1000));
  await capture('po-degust-a4');
  await etape('dégustation, retour au bureau', () => {
    const log = [], P4 = CL.portes, pc = CL.jeu.pc;
    CL.step(60 * 5);
    log.push(['la facture montrée, la caisse se referme : le bureau de l\'ordinateur, plus d\'icône Caisse, plus rien au-dessus du portable', pc.ecran === 'bureau' && !Q('[data-a="lancer:caisse"]') && document.querySelector('#pc-jeu').hidden]);
    log.push(['la partie garde la facture de dégustation', (() => { const o = JSON.parse(JSON.stringify(P4.instantaneCommun())); return o.degust.facture && o.degust.facture.n === 11 && o.degust.verres === 8 && o.degust.bar; })()]);
    return log;
  });
  // 7. ce que coûtent ces écrans : redessiner (à chaque touche seulement), et l'ordinateur ouvert sur la caisse, à chaque
  // image (un client qui arrive, le ticket qui disparaît)
  await etape('mesures', () => {
    const pc = CL.jeu.pc, P4 = CL.portes, moy = (n, f) => { const t0 = performance.now(); for (let i = 0; i < n; i++) f(); return (performance.now() - t0) / n; };
    const brevo = moy(40, () => pc.afficher());
    pc.lancer('vitisoft'); pc.voir('statistiques'); const stats = moy(40, () => pc.afficher());
    pc.voir('clients'); const clients = moy(40, () => pc.afficher());
    // (un client au comptoir, le temps de mesurer : le deuxième, en espèces)
    const K = P4.caisse, i0 = K.i; K.i = 1; CL.visiteurs.comptoir = { def: null };
    P4.etape = 'caisse'; pc.ecran = 'caisse'; const caisse = moy(40, () => pc.afficher());
    // la fenêtre Règlement ouverte (les billets du client, le rendu) ; le bilan du service
    const cs = pc.caisse; cs.lignes = [{ id: 'coffret', q: 1 }]; cs.reglement = true; cs.percu = 50;
    const reglement = moy(40, () => pc.afficher()); cs.vider(); K.i = i0; CL.visiteurs.comptoir = null;
    cs.bilanVu = false; const bilan = moy(40, () => pc.afficher()); cs.bilanVu = true;
    const image = moy(2000, () => pc.update(1 / 60));
    pc.ecran = 'bureau'; P4.etape = 'lendemain'; pc.afficher();
    const f = x => x.toFixed(2).replace('.', ',');
    return [[`redessiner l'écran : caisse ${f(caisse)} ms, règlement ${f(reglement)} ms, bilan ${f(bilan)} ms, Clients / contacts ${f(clients)} ms, statistiques ${f(stats)} ms, Brevo ${f(brevo)} ms ; ouvert sur la caisse, ${f(image * 1000)} µs par image`, Math.max(caisse, reglement, bilan, clients, stats, brevo) < 12 && image < 0.05]];
  });
  await ev(() => { CLIC('[data-a="quitter"]'); CL.step(10); });
}

if (scenario === 'ordinateur') {
  // Viticode et le Registre phyto sur le portable du bureau du chai aussi (pc.js ; Teddy, 28/11/2026 : « accessibles et
  // utilisables depuis l'ordinateur, dans toutes les missions ») : quatre icônes ; mission 1, leurs écrans d'annonce ;
  // mission 2, une parcelle notée dans le registre depuis l'ordinateur (l'icône mise en évidence, les refus, l'export, le
  // téléphone voit la même saisie) ; mission 3, la fiche Viticode créée, testée, téléchargée et envoyée depuis
  // l'ordinateur ; captures
  const etape = async (nom, f, ...a) => { const r = await ev(f, ...a).catch(e => [['scénario interrompu (' + nom + ') : ' + e.message, false]]); for (const [msg, c] of r) ok(c, msg); };
  await ev(() => {
    // s'asseoir au portable du bureau du chai (entrer par la porte, la chaise) ; se lever
    window.ASSIS = () => {
      const J = CL.jeu, BU = J.lieux.bureau;
      CL.finirGeste(); // (se lever du portable : le geste joué jusqu'au bout)
      if (J.auVolant) { CL.tr.v = 0; CL.agir(); CL.finirGeste(); }
      if (!J.dedans) { J.joueur.placer(BU.dehors.x - 0.6, BU.dehors.z, Math.PI / 2); CL.step(5); CL.agir(); CL.finirGeste(); CL.step(5); }
      J.joueur.placer(BU.chaise.x + 0.5, BU.chaise.z, Math.PI / 2); CL.step(5); CL.agir(); CL.finirGeste(); CL.step(5);
      return J.pc.ouvert;
    };
    window.CLIC = s => { const e = document.querySelector('#pc ' + s); if (!e) throw new Error('absent du portable : ' + s); e.click(); CL.step(1); };
    window.PC = () => document.querySelector('#pc-ecran').textContent;
    CL.jouer(); CL.step(120);
  });
  // 1. la tournée de Noël : quatre icônes ; Viticode et le registre annoncent leur mission
  await etape('mission 1', () => {
    const log = [], J = CL.jeu, q = s => document.querySelector('#pc ' + s);
    log.push(['assis au portable du bureau du chai', ASSIS()]);
    log.push(['quatre icônes : Vitisoft, Le bureau, Viticode, Registre phyto', ['vitisoft', 'bureau', 'viticode', 'phyto'].every(a => !!q(`.pc-ico[data-a="lancer:${a}"]`))]);
    CLIC('[data-a="lancer:viticode"]');
    log.push(['Viticode dans le navigateur, son écran d\'annonce (mission 3)', !!q('.nav-fenetre .pt-bureau .ap-tete.viticode') && PC().includes('mission 3')]);
    CLIC('[data-a="lancer:phyto"]');
    log.push(['le Registre phyto aussi, son annonce et le lien de la prévente', !!q('.pt-bureau .ap-tete.phyto') && PC().includes('Mission 2') && !!q('.pt-bureau a[href*="source=jeu-tournee-generale"]')]);
    CLIC('[data-a="tache:bureau"]'.replace('tache:bureau', 'lancer:bureau'));
    log.push(['Le bureau et Vitisoft sont toujours là, chacun sa fenêtre dans la barre', !!q('.pt-bureau .onglets') && q('.pc-taches').children.length === 3]);
    CLIC('[data-a="tache:viticode"]');
    log.push(['revenu à Viticode : là où on l\'avait laissé', !!q('.pt-bureau .ap-tete.viticode')]);
    CLIC('[data-a="quitter"]'); CL.step(60);
    return log;
  });
  // 2. la journée de traitement : une parcelle traitée, notée depuis l'ordinateur
  await etape('mission 2', () => {
    const log = [], J = CL.jeu, T = CL.traitement, tel = J.tel, q = s => document.querySelector('#pc ' + s);
    CL.versMission2(); CL.step(300);
    tel.ouvrir('messages'); tel.action('fil:claire'); tel.fermer(); CL.step(30);
    // (la bouillie prête, Les Perrières traitées : la saisie attend)
    const p = T.parcelles.find(x => x.id === 'perrieres'), n0 = T.registre.length;
    T.prete = true; T.etape = 'traiter'; p.traitee = true; T.notifier('phyto'); CL.step(15); // (l'objectif : dix fois par seconde)
    log.push([`l'objectif dit le téléphone ou l'ordinateur du bureau du chai (« ${document.querySelector('#objectif').textContent} »)`, document.querySelector('#objectif').textContent.includes('ordinateur du bureau du chai')]);
    ASSIS();
    log.push(['assis au portable : l\'icône du Registre phyto mise en évidence, le pense-bête dit la parcelle à noter', !!q('.pc-ico.conseil[data-a="lancer:phyto"]') && q('.pc-note').textContent.includes('Noter Les Perrières')]);
    CLIC('[data-a="lancer:phyto"]');
    log.push(['le registre dans le navigateur : la consigne, « Noter un traitement » mis en évidence ; la notification du téléphone vue', PC().includes('Les Perrières : touchez') && !!q('.pt-bureau [data-a="rp-nouveau"].guide') && tel.notif !== 'phyto']);
    CLIC('[data-a="rp-nouveau"]'); CLIC('[data-a="rp-suite"]');
    log.push(['rien de coché : l\'appli le refuse, ici aussi', T.saisie.etape === 'parcelles' && (q('.ph-toast')?.textContent || '').length > 3]);
    CLIC('[data-a="rp-cocher:perrieres"]'); CLIC('[data-a="rp-suite"]');
    for (let i = 0; i < 3; i++) CLIC('[data-a="rp-dose:cuivre:1"]');
    CLIC('[data-a="rp-suite"]'); CLIC('[data-a="rp-suite"]'); CLIC('[data-a="rp-cible:Mildiou"]'); CLIC('[data-a="rp-suite"]');
    log.push(['les cinq écrans de la saisie, jusqu\'à « Vérifier »', T.saisie && T.saisie.etape === 'recap' && PC().includes('5 sur 5')]);
    CLIC('[data-a="rp-enregistrer"]'); CL.step(5);
    log.push([`enregistré depuis l'ordinateur : Les Perrières notées, une ligne de plus au registre (${T.registre.length - n0})`, p.notee && T.registre.length === n0 + 1 && T.registre[0].statut !== 'attente']);
    log.push(['la consigne dit de se lever du portable (pas de fermer le téléphone)', PC().includes('Levez-vous du portable')]);
    CLIC('[data-a="rp-export"]');
    const ret = q('.pt-bureau .ap-ret[data-a="ouvrir:phyto"]');
    log.push(['l\'export pour un contrôle, et le retour au registre', PC().includes('Stat\'Phyto') && !!ret]);
    if (ret) CLIC('.pt-bureau .ap-ret[data-a="ouvrir:phyto"]');
    CLIC('[data-a="quitter"]'); CL.step(30);
    tel.ouvrir('phyto');
    log.push(['sur le téléphone, le même registre : la saisie faite au bureau', document.querySelector('#app').textContent.includes('Les Perrières') && document.querySelector('#app').textContent.includes('Envoyé')]);
    tel.fermer(); CL.step(60);
    log.push(['levé du portable : on dit la suite (Le Clos, en enjambeur)', document.querySelector('#sous-titre').textContent.includes('Le Clos') || T.cible !== null]);
    return log;
  });
  // 3. l'habillage : la fiche Viticode, du bulletin à l'imprimerie, depuis l'ordinateur
  await etape('mission 3', () => {
    const log = [], J = CL.jeu, H = CL.habillage, tel = J.tel, q = s => document.querySelector('#pc ' + s);
    CL.versMission3(); CL.step(300);
    H.messageLu(); H.echantillon = 'depose'; H.bulletin = true; CL.step(5);
    ASSIS();
    log.push(['le bulletin arrivé, assis au portable : l\'icône de Viticode mise en évidence, le pense-bête Viticode', !!q('.pc-ico.conseil[data-a="lancer:viticode"]') && q('.pc-note').textContent.includes('Créer la fiche')]);
    CLIC('[data-a="lancer:viticode"]'); CLIC('[data-a="vc-fiche"]');
    log.push(['la fiche, avec la consigne du bulletin, et le retour à la liste', PC().includes('12,5 % vol') && !!q('.pt-bureau .ap-ret[data-a="ouvrir:viticode"]')]);
    CLIC('[data-a="vc-publier"]');
    log.push(['incomplète : l\'appli la refuse et dit pourquoi', !H.publiee && (q('.ph-toast')?.textContent || '').length > 3]);
    for (const k of ['nom', 'millesime', 'appellation', 'lot']) CLIC(`[data-a="vc-remplir:${k}"]`);
    CLIC('[data-a="vc-couleur:Rouge"]'); for (let i = 0; i < 4; i++) CLIC('[data-a="vc-degre:1"]');
    CLIC('[data-a="vc-ingr:raisins"]'); CLIC('[data-a="vc-bio"]'); CLIC('[data-a="vc-ingr:sulfites"]');
    for (let i = 0; i < 8; i++) CLIC('[data-a="vc-val:glucides:1"]');
    for (let i = 0; i < 2; i++) CLIC('[data-a="vc-val:sucres:1"]');
    CLIC('[data-a="vc-label:Bio"]'); CLIC('[data-a="vc-calculer"]'); CLIC('[data-a="vc-publier"]');
    log.push(['publiée depuis l\'ordinateur : son QR code', H.publiee && !!q('.pt-bureau .vc-qr')]);
    CLIC('[data-a="vc-tester"]'); CLIC('[data-a="vc-age:oui"]');
    log.push(['« Testez-moi ! » : la fiche côté consommateur', H.testee && PC().includes('viticode.fr/fiche-produit') && PC().includes('Ingrédients')]);
    CLIC('[data-a="vc-fermer-test"]'); CLIC('[data-a="vc-telecharger"]'); CLIC('[data-a="vc-dl"]');
    log.push(['téléchargé : le fichier dans les téléchargements de l\'ordinateur, à envoyer à l\'imprimerie', H.telecharge && PC().includes('Dans vos téléchargements') && !!q('[data-a="vc-envoyer"]')]);
    CLIC('[data-a="vc-envoyer"]'); CL.step(5);
    log.push(['envoyé à l\'imprimerie depuis l\'ordinateur ; on reste dans Viticode, sa réponse viendra sur le téléphone', H.envoye && PC().includes('Envoyé à l\'imprimerie') && (q('.ph-toast')?.textContent || '').includes('téléphone')]);
    CLIC('[data-a="quitter"]'); CL.step(30);
    tel.ouvrir('viticode');
    log.push(['sur le téléphone, la même fiche : publiée', document.querySelector('#app').textContent.includes('Publiée')]);
    tel.fermer();
    return log;
  });
  // captures : le bureau de l'ordinateur, le registre, Viticode
  await ev(() => { ASSIS(); CLIC('[data-a="lancer:phyto"]'); });
  await capture('ordi-registre');
  await ev(() => { CLIC('[data-a="lancer:viticode"]'); });
  await capture('ordi-viticode');
  await ev(() => { CLIC('[data-a="reduire"]'); });
  await capture('ordi-bureau');
}

if (scenario === 'visiteurs') {
  // Les visiteurs des portes ouvertes (mission 4, portes.js), sans le reste de la mission : la cour telle qu'elle est (le
  // décor de l'événement est posé par la mission). Avant 10 h personne ; les portes ouvertes, la cour se remplit (une
  // vingtaine au plus, des voitures garées sur le parking, des enfants, des apparences variées) ; personne dans un mur ni
  // sous un véhicule ; la caisse : les dix clients dans l'ordre, chacun repart avec ses achats ; la relève, chez Marc ;
  // cinq invités servis au bar (leur réplique) ; un tracteur qui fonce dans la cour (ils s'écartent) ; fermer, ils
  // repartent tous ; la nuit, personne ; ce que ça coûte.
  const PO = await ev(() => {
    // (la base commune, 5fa68dd : monde.js pose lieux.portes puis le remplace par les portes des boutiques ; tant que la
    // mission ne l'a pas renommé, l'implantation est remise ici sous un autre nom, portes.js la trouve)
    // (monde.js pose maintenant lieux.portesOuvertes : on ne le remplace plus ; remplacé avant que le jeu ne se peuple, il
    // n'avait ni l'agent municipal ni les tables, et peupler s'arrêtait en route, une fois sur deux selon l'accueil)
    const L = CL.monde.lieux;
    if (!(L.portes && L.portes.caisse) && !(L.portesOuvertes && L.portesOuvertes.caisse)) L.portesOuvertes = { ...L.portesOuvertes,
      caisse: { x: -80.4, z: -57.2, h: Math.PI / 2, vendeur: { x: -79.5, z: -57.2, h: -Math.PI / 2 }, file: [[-81.6, -57.2], [-82.6, -57.3], [-83.6, -57.5], [-84.6, -57.8], [-85.6, -58.2], [-86.6, -58.6]] },
      bar: { x: -92.6, z: -51.4, h: 0, places: [[-91.2, -50.2], [-91.0, -52.6], [-92.6, -53.4], [-94.2, -52.8], [-94.4, -50.0], [-92.8, -49.4]] },
      buffet: { x: -97.0, z: -40.6, h: 0, places: [[-95.6, -41.8], [-97.0, -42.0], [-98.4, -41.8]] },
      sono: { x: -104.6, z: -41.2, h: Math.PI / 4 }, entree: { x: -90.6, z: -35.2 },
      parking: [[-94.4, -26.5, 0], [-94.4, -20.5, 0], [-94.4, -14.5, 0], [-86.8, -26.5, Math.PI], [-86.8, -20.5, Math.PI], [-86.8, -14.5, Math.PI], [-112.4, -52.0, -Math.PI / 2]],
      mairie: { x: 95, z: -77, h: Math.PI }, traiteur: 'clemence',
    };
    return !(L.portes && L.portes.caisse) && !(L.portesOuvertes && L.portesOuvertes.agent);
  });
  if (PO) console.log('note : lieux.portes (monde.js) est remplacé par les portes des boutiques ; implantation remise sous lieux.portesOuvertes pour l\'essai');
  // (window.VI : quelques mesures partagées entre les étapes)
  const r1 = await ev(() => {
    const log = [], V = CL.visiteurs, J = CL.jeu, col = CL.col;
    // personne dans un mur (le centre, à 70 % de son rayon d'une boîte du décor), personne sous un véhicule (son emprise)
    window.VI = {
      mur() { let n = 0; for (const v of V.gens) if (v.present && v.p.sautT <= 0) { const q = { x: v.p.pos.x, z: v.p.pos.z }; col.resoudre(q, v.r * 0.7); if (Math.hypot(q.x - v.p.pos.x, q.z - v.p.pos.z) > 0.01) n++; } return n; },
      sous() {
        let n = 0;
        for (const ve of J.vehicules) {
          const h = ve.p.h, c = Math.cos(h), s = Math.sin(h);
          for (const v of V.gens) if (v.present) {
            const dx = v.p.pos.x - ve.p.pos.x, dz = v.p.pos.z - ve.p.pos.z, x = dx * c - dz * s, z = dx * s + dz * c;
            for (const [x0, x1, z0, z1] of ve.m.dims.emprise) if (x > x0 && x < x1 && z > z0 && z < z1) n++;
          }
        }
        return n;
      },
      // tant de secondes de jeu, en comptant les visiteurs dans un mur ou sous un véhicule
      // (tMax : l'image de jeu la plus longue, sans le rendu)
      jouer(s) {
        let m = 0, so = 0;
        for (let i = 0; i < 60 * s; i++) { const a = performance.now(); CL.step(1); this.tMax = Math.max(this.tMax || 0, performance.now() - a); if (i % 10 === 0) { m = Math.max(m, this.mur()); so = Math.max(so, this.sous()); } }
        this.m = Math.max(this.m || 0, m); this.so = Math.max(this.so || 0, so);
      },
    };
    CL.jouer(); CL.step(30);
    J.minutes = 4 * 1440 + 9 * 60 + 40; CL.step(2); // (samedi 12 décembre, 9 h 40)
    CL.teleporter(-86, -47, -Math.PI / 2); CL.step(10);
    // ce que coûte une image dans la cour, sans visiteurs (au palier haut, au palier faible ; jeu : la part du processeur
    // pour le jeu, sans le rendu)
    VI.mesurer = () => { const o = {}; for (const q of ['haut', 'faible']) { CL.palier(q); CL.step(30); CL.bench(30); o[q] = CL.bench(150) + ', jeu ' + CL.profil(120).jeu + ' ms'; } return o; };
    VI.sans = VI.mesurer();
    // (le décor de l'événement, posé par la mission : s'il n'est pas là, des boîtes à sa place, pour vérifier qu'on ne
    // traverse pas les tables : le bar, le buffet, la table de la caisse, la sono)
    const PL = (() => { const L = CL.monde.lieux; return L.portes && L.portes.caisse ? L.portes : L.portesOuvertes; })();
    const q = { x: PL.bar.x, z: PL.bar.z };
    if (!col.resoudre(q, 0.05)) {
      col.boiteC(PL.bar.x, PL.bar.z, 1.6, 1.0); col.boiteC(PL.buffet.x, PL.buffet.z, 2.6, 0.9);
      col.boiteC(PL.caisse.x, PL.caisse.z, 0.7, 1.3); col.boiteC(PL.sono.x, PL.sono.z, 0.9, 0.9);
      log.push(['(le décor de l\'événement absent : quatre boîtes à la place du bar, du buffet, de la caisse et de la sono)', true]);
    }
    V.ouvrir(); VI.jouer(10);
    log.push(['portes ouvertes à 9 h 40 : personne avant 10 h', V.actif && V.presents === 0]);
    J.minutes = 4 * 1440 + 10 * 60; CL.step(2);
    let pic = 0, enfants = 0; const voitures = new Set(), vus = new Set();
    for (let k = 0; k < 9; k++) { VI.jouer(5); pic = Math.max(pic, V.presents); enfants = Math.max(enfants, V.gens.filter(v => v.present && v.enfant).length); for (const p of V.places) if (p.m?.visible) voitures.add(p.k); for (const v of V.gens) if (v.present) vus.add(v); }
    const okBoites = V.places.every(p => p.boite.fantome === !p.m?.visible);
    log.push([`10 h : la cour se remplit, ${V.presents} visiteurs au bout de 45 s (au plus ${pic}), ${enfants} enfants, ${voitures.size} voitures garées sur le parking (leur boîte de collision avec elles)`, V.presents >= 12 && pic <= 22 && enfants >= 1 && voitures.size >= 1 && okBoites]);
    const A = [...vus].map(v => v.ap), teints = new Set(A.map(a => a.teint)), coif = new Set(A.map(a => a.coiffure)), ages = new Set(A.map(a => a.age)), f = A.filter(a => a.femme).length;
    log.push([`des visiteurs variés : ${A.length} vus, ${teints.size} teints, ${coif.size} coiffures, âges ${[...ages].join(', ')}, ${f} femmes`, teints.size >= 6 && coif.size >= 5 && ages.size >= 3 && f >= 3 && A.length - f >= 3]);
    log.push([`ils vont au bar (${V.bar.filter(s => s.pris).length} places prises), au buffet, au chêne, flânent`, V.groupes.some(g => g.act === 'bar') && V.groupes.some(g => g.act && g.act !== 'bar')]);
    log.push([`sans le décor de l'événement (ni tables ni piste), personne ne s'assoit ni ne danse dans le vide (${V.assis} assis, ${V.danseurs} danseurs)`, CL.monde.decorPortes.decor.visible || (V.assis === 0 && V.danseurs === 0)]);
    log.push(['personne dans un mur, personne sous un véhicule', VI.m === 0 && VI.so === 0]);
    // (les plateaux de Clémence pas encore au buffet : personne n'y va ; mission4.js, plateaux ; portes.js, buffetGarni)
    { const Q = CL.portes, a0 = Q.actif, p0 = Q.plateaux; Q.actif = true; Q.plateaux = 'aucun';
      for (const g of V.groupes) if (g.etat === 'cour' && g.act === 'buffet') V.choisir(g);
      let pris = 0; for (let k = 0; k < 20; k++) { VI.jouer(1); pris = Math.max(pris, V.groupes.filter(g => g.act === 'buffet').length + V.buffet.filter(s => s.pris).length); }
      log.push([`le buffet sans les plateaux de Clémence : personne n'y va (${pris})`, pris === 0 && !V.buffetGarni]);
      Q.actif = a0; Q.plateaux = p0; }
    log.push([`l'image de jeu la plus longue pendant que la cour se remplit (créations en étapes, arrivées, champs de distance ; sans le rendu) : ${VI.tMax.toFixed(1)} ms`, true]);
    CL.teleporter(-86, -47, -Math.PI / 2); VI.jouer(1);
    const avec = VI.mesurer(), n = V.presents;
    log.push([`ce que ça coûte, au même endroit de la cour : sans visiteurs, haut ${VI.sans.haut} ; faible ${VI.sans.faible}`, true]);
    log.push([`avec ${n} visiteurs : haut ${avec.haut} ; faible ${avec.faible}`, true]);
    CL.palier('haut');
    return log;
  });
  for (const [msg, c] of r1) ok(c, msg);
  await ev(() => { CL.photo(-80, 17, -25, -96, 0, -47); CL.step(3); });
  await capture('portes-cour');
  await ev(() => { CL.photo(-83, 4.5, -10, -91, 0.5, -24); CL.step(3); });
  await capture('portes-parking');
  await ev(() => { CL.photo(-88.4, 2.6, -47.6, -93.5, 0.9, -52.2); CL.step(3); });
  await capture('portes-bar');
  // la caisse : les dix clients dans l'ordre ; chacun repart avec ses achats (la file capturée au troisième)
  const caisse = (k0, k1) => ev((k0, k1) => {
    const log = [], V = CL.visiteurs, P = V.clients.map(g => g.def);
    CL.photo(-89.5, 3.2, -52.5, -82.5, 0.9, -57.8); CL.step(2);
    if (!k0) { V.ouvrirCaisse(); VI.ordre = []; VI.attentes = []; VI.emporte = []; }
    const { ordre, attentes, emporte } = VI;
    for (let k = k0; k < k1; k++) {
      let t = 0;
      while (!V.comptoir && t < 90 * 60) { CL.step(1); t++; }
      attentes.push(+(t / 60).toFixed(1));
      if (!V.comptoir) {
        // (ce qui bloque : la file, le client attendu)
        const g = V.clients[V.iCaisse], f = v => `${v.g.def ? v.g.def.id : 'v' + v.i} ${v.etat} (${v.p.pos.x.toFixed(1)}, ${v.p.pos.z.toFixed(1)}) vers (${v.tx.toFixed(1)}, ${v.tz.toFixed(1)})`;
        log.push([`bloqué au client ${V.iCaisse} (${g.def.id}, ${g.etat}, prochain ${V.prochain}) ; file : ${V.file.map(f).join(' ; ')} ; lui : ${g.membres.map(f).join(' ; ')}`, false]);
        break;
      }
      if (k === 2) window.VI.fileVue = V.file.length;
      ordre.push(V.comptoir.def.id);
      const v = V.comptoir;
      VI.jouer(1.5);
      V.servi({});
      CL.step(2);
      emporte.push(!!(v.accessoire?.visible || (v.pile?.visible && v.p.porte)));
    }
    if (k1 < 10) { VI.jouer(4); return log; }
    const bon = ordre.join(',') === P.map(d => d.id).join(',');
    log.push([`les dix clients au comptoir, dans l'ordre de PORTES.clients (${ordre.join(', ')}) ; attente avant chacun : ${attentes.join(', ')} s`, bon && Math.max(...attentes) < 45]);
    log.push([`chacun repart avec ses achats (sac, coffret ou cartons) : ${emporte.filter(Boolean).length} sur 10`, emporte.every(Boolean)]);
    log.push(['la file se forme (' + (VI.fileVue || 0) + ' personnes derrière le comptoir au troisième client)', (VI.fileVue || 0) >= 2]);
    log.push(['après le dixième : plus personne au comptoir', !V.comptoir && V.iCaisse === 10]);
    return log;
  }, k0, k1);
  // (le premier client arrivé au comptoir : il dit bonjour)
  const bonjour = await ev(() => {
    const V = CL.visiteurs;
    CL.photo(-85.5, 2.4, -54.5, -81.2, 1.2, -57.4); CL.step(2);
    V.ouvrirCaisse();
    for (let t = 0; t < 90 * 60 && !V.comptoir; t++) CL.step(1);
    CL.step(10);
    return [...document.querySelectorAll('.etiquette.bulle')].filter(e => !e.hidden).map(e => e.textContent).join(' | ');
  });
  ok(bonjour.includes('Bonjour'), `le premier client au comptoir dit bonjour (« ${bonjour} »)`);
  await capture('portes-comptoir');
  for (const [msg, c] of await caisse(0, 2)) ok(c, msg);
  await capture('portes-file');
  for (const [msg, c] of await caisse(2, 10)) ok(c, msg);
  // une capture de la file pendant qu'elle est là : on la reforme avec la relève (chez Marc)
  const r3 = await ev(() => {
    const log = [], V = CL.visiteurs;
    V.releve();
    let file = 0;
    for (let i = 0; i < 240 && V.nMarc < 2; i++) { VI.jouer(1); file = Math.max(file, V.file.length); }
    log.push([`après la relève, des visiteurs passent chez Marc, attendent et repartent servis (${V.nMarc} servis, file de ${file} au plus)`, V.marc && V.nMarc >= 2 && V.nServis === 0]);
    return log;
  });
  for (const [msg, c] of r3) ok(c, msg);
  // la dégustation : cinq invités servis au bar (verres.js), chacun sa réplique
  const r4 = await ev(() => {
    const log = [], V = CL.visiteurs, J = CL.jeu, TX = new Set(), bulles = [];
    J.portes.etape = 'degustation';
    CL.photo();
    const L = V.L.bar;
    CL.teleporter(L.x - 3, L.z + 3, Math.PI); CL.step(30);
    let essais = 0;
    // (sous la charge des autres bancs, le jeu tourne en temps réel entre deux appels : on laisse le temps aux invités de
    // venir au bar)
    while (V.nServis < 5 && essais < 90) {
      essais++;
      // un invité au bar qu'on peut servir (pas un enfant)
      let cible = null;
      for (const v of V.gens) if (v.present && v.p.servable && !v.enfant) { cible = v; break; }
      if (!cible) { VI.jouer(2); continue; }
      const p = cible.p, a = Math.atan2(p.pos.x - L.x, p.pos.z - L.z);
      CL.teleporter(p.pos.x + Math.sin(a) * 1.1, p.pos.z + Math.cos(a) * 1.1, a + Math.PI); CL.step(3);
      const n0 = V.nServis;
      CL.agir();
      for (let i = 0; i < 400 && (J.joueur.service || p.verre > 0); i++) { CL.step(1); for (const e of document.querySelectorAll('.etiquette.bulle')) if (!e.hidden && e.textContent) TX.add(e.textContent); }
      if (V.nServis > n0) bulles.push(cible.enfant);
    }
    const repliques = [...TX];
    log.push([`cinq invités servis au bar de dégustation (${V.nServis}) ; jamais un enfant ; leurs répliques : « ${repliques.slice(0, 4).join(' » « ')} »`, V.nServis === 5 && bulles.every(e => !e) && repliques.length >= 2]);
    log.push(['le personnage ne boit jamais (le verre est chez l\'invité)', !J.joueur.verre]);
    return log;
  });
  for (const [msg, c] of r4) ok(c, msg);
  // un tracteur qui fonce dans la cour pleine : ils s'écartent, personne sous ses roues
  const r5 = await ev(() => {
    const log = [], V = CL.visiteurs, J = CL.jeu;
    const t = CL.vehicule('tracteur').p.pos; CL.teleporter(t.x + 2.2, t.z, 0); CL.step(3); CL.agir(); CL.finirGeste();
    VI.m = 0; VI.so = 0;
    let sauts = 0;
    for (const [x, z, h] of [[-90, -37, Math.PI], [-86, -40, -2.6], [-99, -38.5, Math.PI * 0.95]]) {
      CL.teleporter(x, z, h); CL.step(2); CL.ctrl.ky = -1;
      for (let i = 0; i < 200; i++) { CL.step(1); if (i % 4 === 0) { VI.so = Math.max(VI.so, VI.sous()); sauts += V.gens.filter(v => v.present && v.p.sautT > 0).length ? 1 : 0; } }
      CL.ctrl.ky = 0; CL.step(40);
    }
    log.push([`en tracteur, à fond dans la cour pleine (trois passages) : ${sauts > 0 ? 'ils sautent de côté' : 'personne sur le chemin'}, personne sous ses roues`, J.auVolant && VI.so === 0]);
    CL.agir(); CL.finirGeste();
    return log;
  });
  for (const [msg, c] of r5) ok(c, msg);
  // fermer : ils repartent tous ; la nuit, personne
  const r6 = await ev(() => {
    const log = [], V = CL.visiteurs, J = CL.jeu;
    CL.teleporter(-86, -47, -Math.PI / 2); CL.step(30);
    // fermer : ils repartent tous (hors de la vue, ils disparaissent avec leur voiture)
    V.fermer();
    CL.photo(-60, 30, 40, -40, 0, 80); // (la caméra regarde ailleurs)
    for (let i = 0; i < 150 && (V.presents > 0 || V.places.some(p => p.roule)); i++) CL.step(60); // (les voitures garées le long de l'allée repartent en roulant)
    const reste = V.presents, vv = V.places.filter(p => p.m?.visible || !p.boite.fantome), voit = vv.length;
    // (ce qui reste, pour comprendre : à qui est la voiture, où elle en est de son chemin, ce qui l'entoure)
    const qui = vv.map(p => `${p.k}:${p.g ? (p.g.invite ? p.g.invite.id : p.g.def ? p.g.def.id : 'groupe') + '/' + p.g.etat + '/' + p.g.voiture : 'personne'}`).join(' ');
    log.push([`fermer : ils repartent tous (${reste} encore là), les voitures avec eux (${voit}${voit ? ' : ' + qui + ' ; ' + vv.map(p => `${p.k} pos=${p.m.position.x.toFixed(1)},${p.m.position.z.toFixed(1)} s=${p.roule && p.roule.s.toFixed(1)} v=${p.roule && p.roule.v.toFixed(2)} route=${p.chemin && p.chemin.route.toFixed(1)} len=${p.chemin && p.chemin.len.toFixed(1)} arret=${p.roule && p.roule.arret.toFixed(1)}`).join(' ') + ' ; joueur ' + CL.jeu.joueur.pos.x.toFixed(1) + ',' + CL.jeu.joueur.pos.z.toFixed(1) + ' ; véhicules ' + CL.jeu.vehicules.map(v => v.genre + '@' + v.p.pos.x.toFixed(1) + ',' + v.p.pos.z.toFixed(1)).join(' ') + ' ; voitures dép. ' + (CL.voitures ? CL.voitures().map(v => v.x.toFixed(0) + '/' + v.sens).join(' ') : '?') : ''})`, reste === 0 && voit === 0 && !V.actif]);
    CL.photo(); CL.teleporter(-86, -47, -Math.PI / 2); CL.step(30);
    // la nuit : personne (même portes ouvertes)
    V.ouvrir(); J.minutes = 4 * 1440 + 15 * 60; CL.step(2); for (let i = 0; i < 20; i++) CL.step(60);
    const jour = V.presents;
    J.minutes = 4 * 1440 + 22 * 60 + 30; CL.step(3);
    log.push([`ouvertes à 15 h (${jour} visiteurs), la nuit à 22 h 30 (la fête finie à 21 h) : personne`, jour > 0 && V.presents === 0 && V.places.every(p => !p.m?.visible)]);
    V.fermer();
    return log;
  });
  for (const [msg, c] of r6) ok(c, msg);
}

if (scenario === 'soiree') {
  // La soirée des portes ouvertes (mission 4 ; portes.js, mission4.js ; Teddy, 28/11/2026 : « des gens qui s'installent à
  // table et d'autres qui dansent quand la soirée commence à arriver ») : la partie reprise le jour J, la dégustation en
  // cours (la cour remplie, Marc à la caisse) ; l'après-midi, des visiteurs attablés à de vraies places (face à la table, à
  // la bonne hauteur, une assiette devant eux, jamais dans une table), un verre servi à table, jamais à un enfant ; cinq
  // invités servis : la carte de fin, « Continuer : la soirée », le temps saute à la fin de l'après-midi ; à la tombée de
  // la nuit, les guirlandes, le bal (l'objectif mène à la piste) ; des danseurs en mouvement sur la piste (en couple, entre
  // amis, les enfants qui sautent), ceux qui regardent, plus de monde à table ; le joueur danse (« Danser ») et s'arrête en
  // marchant ; la partie s'enregistre ; 21 h : la fête finit, ils repartent, leurs voitures descendent l'allée phares
  // allumés, Marc rentre chez lui, l'objectif dit de rentrer dormir ; personne dans un mur ni sous un véhicule ; ce que ça
  // coûte. Les lumières de la piste (piste.js ; Teddy, 29/11/2026 : « tu ajoutes des lumières de fête sur la piste de
  // danse ») : leur matériel posé avec la sono (les pieds dans les collisions), éteintes et sans calcul l'après-midi ;
  // allumées à la tombée de la nuit, les éclats de la boule sur les pavés et la façade, couleurs et mouvements qui suivent
  // la musique ; un appel de dessin de plus, leur calcul, l'image avec et sans ; éteintes à 21 h, plus rien de calculé.
  await ev(() => {
    CL.jouer(); CL.step(30);
    CL.versMission4(); CL.step(60);
    const Q = CL.portes, J = CL.jeu;
    Q.selection = { total: 538 }; for (const k of ['ouverte', 'email', 'sms', 'courrier', 'relances']) Q.campagne[k] = true;
    Q.caisse.ouverte = true; Q.caisse.i = 10;
    Q.jourJ = Math.floor(J.minutes / 1440) + 1; Q.materiel = 'installe'; Q.plateaux = 'buffet'; Q.portable = 'pose'; Q.releve = true; Q.servis = 0; Q.etape = 'degustation';
    CL.SAUVE.enregistrer({ mission: 'portes', minutes: Q.jourJ * 1440 + 16 * 60, ventes: 0, etat: Q.instantane(), quand: Date.now() });
    CL.SAUVE.fige = true;
  });
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => window.CL && !document.querySelector('#jouer').disabled, { timeout: 180000 });
  await new Promise(res => setTimeout(res, 1500));
  let r = await ev(() => {
    const log = [], V = CL.visiteurs, J = CL.jeu, Q = CL.portes, col = CL.col, P4 = J.lieux.portesOuvertes;
    const etq = e => [...document.querySelectorAll('#etiquettes .etiquette')].some(x => !x.hidden && x.textContent.includes(e));
    // (window.SO : les vérifications partagées entre les étapes)
    window.SO = {
      etq, obj: () => document.querySelector('#objectif')?.textContent || '',
      assis: () => V.gens.filter(v => v.present && v.mode === 2),
      danseurs: () => V.gens.filter(v => v.present && v.mode === 4),
      // personne dans un mur (sauf ceux qui sont assis, dans l'emprise de leur table), personne sous un véhicule
      mur() { let n = 0; for (const v of V.gens) if (v.present && v.p.sautT <= 0 && !v.mode) { const q = { x: v.p.pos.x, z: v.p.pos.z }; col.resoudre(q, v.r * 0.7); if (Math.hypot(q.x - v.p.pos.x, q.z - v.p.pos.z) > 0.01) n++; } return n; },
      sous() {
        let n = 0;
        for (const ve of J.vehicules) {
          const h = ve.p.h, c = Math.cos(h), s = Math.sin(h);
          for (const v of V.gens) if (v.present) {
            const dx = v.p.pos.x - ve.p.pos.x, dz = v.p.pos.z - ve.p.pos.z, x = dx * c - dz * s, z = dx * s + dz * c;
            for (const [x0, x1, z0, z1] of ve.m.dims.emprise) if (x > x0 && x < x1 && z > z0 && z < z1) n++;
          }
        }
        return n;
      },
      // chacun assis à sa place : le corps posé sur la place (au centimètre), à la hauteur du sol sous le banc, le banc et
      // la table à leur hauteur, tourné vers la table ; une place, une personne ; son assiette devant lui
      places() {
        const A = this.assis(), M = new THREE_M(), vus = new Set();
        let ok = 0;
        for (const v of A) {
          const s = v.siege, g = v.p.m.groupe, p = v.p;
          V.couverts.getMatrixAt(s.i, M);
          const bon = Math.hypot(g.position.x - s.x, g.position.z - s.z) < 0.01 && Math.abs(g.position.y - s.y0) < 0.001 && Math.abs(p.y0 + p.siege - 0.4925) < 0.001
            && (v.enfant ? p.table === null : Math.abs(p.y0 + p.table.h - 0.784) < 0.001) && Math.abs(Math.atan2(Math.sin(g.rotation.y - s.h), Math.cos(g.rotation.y - s.h))) < 0.01
            && s.pris === v && !vus.has(s) && V.sieges.includes(s) && M.elements[0] !== 0;
          vus.add(s); if (bon) ok++;
        }
        return { n: A.length, ok };
      },
      // ce qui bouge chez les danseurs : le bassin (anim.js : poseDanse), d'une image à l'autre ; leur battement suit la
      // musique qu'on entend (audio.js : son horloge, en temps réel) : on attend un quart de seconde, en jouant
      async bouge(liste) {
        const D = liste || this.danseurs(), a = D.map(v => [v.p.m.os[0].position.y, v.p.m.os[0].rotation.z, v.p.m.os[4].quaternion.clone(), v.p.m.os[7].quaternion.clone()]);
        for (let i = 0; i < 20; i++) { CL.step(1); await new Promise(r => setTimeout(r, 17)); }
        return D.filter((v, i) => { const o = v.p.m.os, [y, rz, qg, qd] = a[i]; return Math.abs(o[0].position.y - y) + Math.abs(o[0].rotation.z - rz) + o[4].quaternion.angleTo(qg) + o[7].quaternion.angleTo(qd) > 0.01; }).length;
      },
      jouer(s) { let m = 0, so = 0; for (let i = 0; i < 60 * s; i++) { const a = performance.now(); CL.step(1); const d = performance.now() - a; if (d > (this.tMax || 0)) { this.tMax = d; this.quand = CL.jeu.heureTxt; } if (i % 10 === 0) { m = Math.max(m, this.mur()); so = Math.max(so, this.sous()); } } this.m = Math.max(this.m || 0, m); this.so = Math.max(this.so || 0, so); },
    };
    window.THREE_M = CL.camera.matrix.constructor;
    // la reprise (« Continuer ») : le jour J, la dégustation ; la cour remplie, Marc à la caisse
    CL.jouer(); CL.step(60);
    log.push([`la partie reprise le jour J à 16 h, la dégustation : les portes ouvertes, Marc à la caisse, la cour remplie (${V.presents} visiteurs)`, Q.etape === 'degustation' && Q.ouvert && V.actif && V.marc && V.presents >= 10 && CL.monde.decorPortes.decor.visible]);
    // les lumières de la piste : leur matériel posé avec la sono (les deux pieds arrêtent qui passe) ; éteintes l'après-midi,
    // rien de calculé
    { const PI = CL.piste, pieds = PI.R.pieds.filter(p => { const q = { x: p.x, z: p.z }; return col.resoudre(q, 0.1); }).length;
      log.push([`l'après-midi, les lumières de la piste éteintes (allumées à ${PI.allumee}, ${PI.mesh.visible ? 'dessinées' : 'cachées'}, ${PI.nMaj} images calculées) ; leurs deux pieds posés avec la sono (${pieds} dans les collisions)`, PI.allumee === 0 && !PI.mesh.visible && PI.nMaj === 0 && pieds === 2]); }
    // (ce qui se dit, dans l'ordre)
    { const H = J.hud, d0 = H.dire.bind(H); window.DITS = []; H.dire = (l, f) => { for (const x of l) DITS.push((x.qui ? x.qui + ': ' : '') + x.txt); return d0(l, f); }; }
    // ceux qui avaient promis de venir goûter : à 16 h, Gilles et Hugues Ravenel sont déjà là (Clémence, en fin d'après-midi)
    const inv = id => V.invites.find(g => g.invite.id === id);
    log.push([`16 h : les invités venus goûter (${V.invites.filter(g => g.etat === 'cour').map(g => g.invite.tx.qui).join(', ')}), à l'apparence de leur personnage ; Clémence pas encore`,
      inv('gilles')?.etat === 'cour' && inv('hugues')?.etat === 'cour' && inv('clemence')?.etat === 'absent' && inv('gilles').chef.o.chapeau === 'casquette' && inv('hugues').chef.o.echarpe === '#7d2333']);
    { const v = inv('gilles').chef; CL.teleporter(v.p.pos.x + 1.6, v.p.pos.z + 1.6, 0); CL.step(30); }
    log.push([`près de Gilles : « ${DITS.find(x => x.startsWith('Gilles:')) || '...'} »`, DITS.some(x => x.startsWith('Gilles: Je passe en voisin'))]);
    CL.teleporter(-89.5, -46, -Math.PI / 2); SO.jouer(40);
    const pl = SO.places(), enf = SO.assis().filter(v => v.enfant);
    log.push([`l'après-midi, des visiteurs à table : ${pl.n} assis, ${pl.ok} à une vraie place (posés sur le banc, à sa hauteur, face à la table, une assiette devant eux), dont ${enf.length} enfants`, pl.n >= 3 && pl.ok === pl.n]);
    log.push([`personne dans un mur (hors des assis, à leur table), personne sous un véhicule`, SO.m === 0 && SO.so === 0]);
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  // (Gilles, venu goûter : à l'apparence de l'agent municipal de la veille)
  await ev(() => { const v = CL.visiteurs.invites.find(g => g.invite.id === 'gilles').chef, p = v.p.pos; CL.photo(p.x + 2.2, 1.7, p.z + 1.6, p.x, 1.2, p.z); CL.step(3); });
  await capture('soiree-invite-gilles');
  await ev(() => { const v = SO.assis()[0], s = v.siege; CL.photo(s.ax + Math.sin(s.h + 2.4) * 2.6, 1.6, s.az + Math.cos(s.h + 2.4) * 2.6, s.x, 0.75, s.z); CL.step(3); });
  await capture('soiree-table');
  // (le matériel des lumières de la piste, posé avec la sono, éteint l'après-midi)
  await ev(() => { CL.photo(-99.6, 1.7, -45.5, -99.6, 1.6, -56); CL.step(3); });
  await capture('soiree-piste-jour');
  // un verre servi à table (un adulte assis), jamais à un enfant
  r = await ev(() => {
    const log = [], V = CL.visiteurs, J = CL.jeu, Q = CL.portes;
    CL.photo();
    let servi = null, enfantServable = false, label = false;
    for (let essai = 0; essai < 30 && !servi; essai++) {
      for (const v of SO.assis()) if (v.enfant && v.p.servable) enfantServable = true;
      const v = SO.assis().find(v => !v.enfant && v.p.servable);
      if (!v) { SO.jouer(2); continue; }
      const s = v.siege; CL.teleporter(s.ax, s.az, s.h); CL.step(4);
      label = label || SO.etq('Servir un verre');
      const n0 = V.nServis; CL.agir();
      for (let i = 0; i < 400 && (J.joueur.service || v.p.verre > 0); i++) CL.step(1);
      if (V.nServis > n0) servi = v;
    }
    log.push([`à table, « Servir un verre » à un adulte assis : il boit son verre (${V.nServis} servi), toujours à sa place ; aucun enfant à servir`, !!servi && label && servi.mode === 2 && !enfantServable && !J.joueur.verre]);
    // les autres invités, au bar ou à table, jusqu'à cinq
    for (let essai = 0; essai < 80 && Q.etape === 'degustation'; essai++) {
      const v = V.gens.find(v => v.present && v.p.servable && !v.enfant);
      if (!v) { SO.jouer(2); continue; }
      const p = v.p, s = v.siege;
      if (s) CL.teleporter(s.ax, s.az, s.h); else { const B = V.L.bar, a = Math.atan2(p.pos.x - B.x, p.pos.z - B.z); CL.teleporter(p.pos.x + Math.sin(a) * 1.1, p.pos.z + Math.cos(a) * 1.1, a + Math.PI); }
      CL.step(3); CL.agir();
      for (let i = 0; i < 400 && (J.joueur.service || p.verre > 0); i++) CL.step(1);
      CL.step(10);
    }
    log.push([`cinq invités servis (${V.nServis}) : la mission 4 est gagnée`, Q.etape === 'fin' && CL.SAUVE.gagnees.portes === true]);
    CL.step(60 * 6);
    log.push([`la carte de fin, puis « ${document.querySelector('#continuer').textContent} »`, J.finVue && document.querySelector('#continuer').textContent === 'Continuer : la soirée' && Q.etape === 'soiree']);
    const h0 = J.minutes % 1440;
    document.querySelector('#continuer').click(); CL.step(5); CL.finirGeste(); CL.step(30);
    const h1 = J.minutes % 1440;
    log.push([`on n'attend pas la soirée : un fondu, le temps saute de ${Math.floor(h0 / 60)} h ${Math.floor(h0 % 60)} à ${Math.floor(h1 / 60)} h ${Math.floor(h1 % 60)} ; l'objectif : « ${SO.obj()} »`, h0 < 18 * 60 && h1 >= 18 * 60 + 29 && h1 < 18 * 60 + 33 && SO.obj().includes('tombée de la nuit') && !V.soiree]);
    log.push([`à ${Math.floor(h1 / 60)} h ${Math.floor(h1 % 60)}, la nuit tombant : la cour est remplie, plus de monde à table (${SO.assis().length})`, V.presents >= 10 && SO.assis().length >= 4]);
    // Clémence, venue entre ses deux services : dans la cour, plus devant son restaurant
    const cl = V.invites.find(g => g.invite.id === 'clemence'), R = CL.restos.get('clemence');
    log.push([`${Math.floor(h1 / 60)} h ${Math.floor(h1 % 60)} : Clémence est venue goûter (${cl && cl.etat}), elle n'est plus devant son restaurant`, !!cl && cl.invite.venu && cl.etat === 'cour' && !CL.restos.voulu(R, J.minutes)]);
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  // (Clémence, venue entre ses deux services)
  await ev(() => { const v = CL.visiteurs.invites.find(g => g.invite.id === 'clemence').chef, p = v.p.pos; CL.photo(p.x + 2.2, 1.7, p.z + 1.6, p.x, 1.2, p.z); CL.step(3); });
  await capture('soiree-invite-clemence');
  await ev(() => CL.photo());
  // à la tombée de la nuit : les guirlandes, le bal, la piste
  r = await ev(async () => {
    const log = [], V = CL.visiteurs, J = CL.jeu, Q = CL.portes, P4 = J.lieux.portesOuvertes, G = P4.lumieres;
    const off = !G.mesh.visible;
    SO.m = 0; SO.so = 0;
    CL.teleporter(-91, -47, -Math.PI / 2);
    for (let i = 0; i < 25 && !V.soiree; i++) SO.jouer(1);
    SO.jouer(1);
    const dit = document.querySelector('#sous-titre').textContent;
    log.push([`18 h 40, la tombée de la nuit : les guirlandes s'allument (éteintes avant : ${off}), le bal (« ${dit.slice(0, 60)}... ») ; l'objectif mène à la piste (« ${SO.obj()} »)`, V.soiree && off && G.mesh.visible && Q.cible === P4.piste && SO.obj().includes('danser')]);
    const PI = CL.piste, k0 = PI.allumee;
    log.push([`avec le bal, les lumières de la piste s'allument (${k0.toFixed(2)}, en fondu)`, k0 > 0 && PI.mesh.visible]);
    SO.jouer(80);
    // (sous la charge des bancs en parallèle, les groupes arrivent plus tard sur la piste : on leur laisse le temps)
    for (let i = 0; i < 8 && SO.danseurs().filter(v => v.danse.s !== 4).length < 4; i++) SO.jouer(20);
    const D = SO.danseurs(), dansent = D.filter(v => v.danse.s !== 4), couples = dansent.filter(v => v.danse.s === 3 && v.danse.d < 1.2), mains = D.filter(v => v.danse.s === 4), enf = dansent.filter(v => v.enfant);
    const Qp = P4.piste, surPiste = dansent.every(v => v.g.bord || (Math.abs(v.p.pos.x - Qp.x) < Qp.dx + 0.7 && Math.abs(v.p.pos.z - Qp.z) < Qp.dz + 0.7)); // (un enfant qui regarde saute au bord : pas sur la piste)
    const bougent = await SO.bouge(), pl = SO.places();
    const groupes = [...new Set(D.map(v => v.g))].map(g => `${g.bord ? 'regarde' : g.couple ? 'couple' : 'groupe'} ${g.membres.map(v => 'bpBcms'[v.danse.s] + (v.enfant ? '*' : '')).join('')}`).join(', ');
    log.push([`sur la piste : ${dansent.length} danseurs (${couples.length} en couple, les mains dans celles de l'autre ; ${enf.length} enfants), ${mains.length} qui regardent en tapant dans leurs mains (${groupes}) ; ${bougent} sur ${D.length} en mouvement d'une image à l'autre`, dansent.length >= 4 && surPiste && bougent >= Math.min(D.length, 4)]);
    log.push([`le soir, on danse et l'on reste à table : ${pl.n} assis, ${pl.ok} à une vraie place`, pl.n >= 2 && pl.ok === pl.n]);
    // les lumières suivent la musique : face à la piste, ce que jouent les projecteurs, les derbys, la boule, à un temps au
    // moins d'écart (la musique qu'on entend avance en temps réel : on joue en attendant)
    {
      CL.photo(-99.6, 1.7, -45.5, -99.6, 1.6, -56); CL.step(2);
      const a = { c: [...PI.cPar], n: PI.nTps, rot: PI.rot, ang: PI.angle, b: V.battement, p: PI.pos.slice() }, nr = PI.reflets;
      for (let i = 0; i < 240 && (i < 40 || PI.nTps === a.n); i++) { CL.step(1); await new Promise(r => setTimeout(r, 17)); } // (au moins un temps)
      const dc = PI.cPar.reduce((s, v, i) => s + Math.abs(v - a.c[i]), 0), db = V.battement - a.b;
      let bouge = 0; for (let i = 0; i < PI.pos.length; i++) bouge = Math.max(bouge, Math.abs(PI.pos[i] - a.p[i]));
      log.push([`les lumières, pleinement allumées (${PI.allumee}), suivent la musique : ${db.toFixed(2)} temps joués, ${PI.nTps - a.n} temps comptés, les projecteurs qui changent (${dc.toFixed(2)}), les derbys qui tournent (${(PI.rot - a.rot).toFixed(2)} rad), la boule aussi (${(PI.angle - a.ang).toFixed(2)} rad) ; ${nr} éclats de la boule sur les pavés et la façade, qui bougent`,
        PI.allumee === 1 && PI.mesh.visible && PI.nTps > a.n && dc > 0.02 && PI.rot !== a.rot && PI.angle > a.ang && nr >= 40 && bouge > 0.05]);
      CL.photo();
    }
    log.push(['personne dans un mur, personne sous un véhicule', SO.m === 0 && SO.so === 0]);
    log.push(['la partie s\'enregistre pendant la soirée', (() => { CL.SAUVE.fige = false; const P = CL.sauver(); CL.SAUVE.fige = true; return P && P.mission === 'portes' && P.etat.etape === 'soiree'; })()]);
    // ce que coûte une image le soir, dans la cour (la piste, les tables, les guirlandes allumées ; jeu : la part du
    // processeur pour le jeu, sans le rendu)
    CL.teleporter(-91, -47, -Math.PI / 2); CL.step(10);
    const o = {}; for (const q of ['haut', 'faible']) { CL.palier(q); CL.step(30); CL.bench(30); o[q] = CL.bench(150) + ', jeu ' + CL.profil(120).jeu + ' ms'; }
    CL.palier('haut');
    log.push([`ce que coûte la soirée, au milieu de la cour (${V.presents} visiteurs, ${SO.danseurs().length} sur la piste, ${SO.assis().length} à table) : haut ${o.haut} ; faible ${o.faible}`, true]);
    // ce que coûtent les lumières de la piste, face à elle : un appel de dessin (la même image, avec et sans) ; leur calcul ;
    // l'image avec et sans (le monde vit entre les deux mesures)
    {
      CL.photo(-99.6, 1.7, -45.5, -99.6, 1.6, -56); CL.step(5);
      const appels = () => { const inf = CL.renderer.info; inf.autoReset = false; inf.reset(); CL.renderer.render(CL.scene, CL.camera); inf.autoReset = true; return inf.render.calls; };
      appels(); const a1 = appels(); PI.mesh.visible = false; const a0 = appels(); PI.mesh.visible = true; // (la première : la carte d'ombre)
      const t0 = performance.now(); for (let i = 0; i < 300; i++) PI.maj(V, PI.t + 1 / 60); const tm = (performance.now() - t0) / 300;
      const m = {}; for (const c of [false, true]) { PI.coupe = c; CL.step(120); CL.bench(20); m[c ? 'sans' : 'avec'] = CL.bench(120); }
      PI.coupe = false; CL.step(120); CL.photo();
      log.push([`ce que coûtent les lumières de la piste, face à elle (palier haut) : ${a1 - a0} appel de dessin de plus, leur calcul ${tm.toFixed(3)} ms par image ; avec : ${m.avec} ; éteintes : ${m.sans}`, a1 - a0 === 1 && PI.allumee === 1]);
    }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  // (les mesures d'avant font avancer l'heure du jeu selon la charge de la machine : sans borne, la nuit passait parfois
  // 21 h, la fête finie, avant la danse ; au plus 20 h 20)
  await ev(() => { const J = CL.jeu; J.minutes = Math.min(J.minutes + 50, Math.floor(J.minutes / 1440) * 1440 + 20 * 60 + 20); CL.step(60 * 6); CL.photo(-95.6, 2.0, -49.6, -99.6, 1.0, -54.8); CL.step(3); });
  await capture('soiree-piste');
  await ev(() => { CL.photo(-80, 13, -32, -96, 0, -48); CL.step(3); });
  await capture('soiree-cour');
  // le joueur danse : « Danser » sur la piste, en rythme ; il s'arrête en marchant
  r = await ev(async () => {
    const log = [], V = CL.visiteurs, J = CL.jeu, Q = CL.portes, Qp = J.lieux.portesOuvertes.piste;
    CL.photo(); CL.teleporter(Qp.x + 1.2, Qp.z - 0.2, Math.PI); CL.step(20);
    const lab = SO.etq('Danser');
    CL.agir(); CL.step(60 * 3);
    const j = CL.joueur, n = await SO.bouge([{ p: j }]), dy = n;
    log.push([`« Danser » sur la piste (étiquette : ${lab}) : le joueur danse (${!!j.danse}), en rythme (${dy ? 'le corps bouge' : 'immobile'}) ; l'objectif : « ${SO.obj()} »`, lab && !!j.danse && Q.aDanse && dy === 1 && SO.obj().includes('servez un verre')]);
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await ev(() => { const p = CL.joueur.pos; CL.photo(p.x - 1.2, 1.6, p.z + 3.4, p.x, 1.0, p.z); CL.step(3); });
  await capture('soiree-joueur');
  // les lumières de la piste (on a dansé : la balise de l'objectif n'y est plus) : face à elle, depuis la cour, au pied de
  // la boule à facettes
  await ev(() => { CL.photo(-99.6, 1.7, -45.5, -99.6, 1.6, -56); CL.step(3); });
  await capture('soiree-lumieres');
  await ev(() => { CL.photo(-86, 5, -40, -99.6, 1.0, -54.5); CL.step(3); });
  await capture('soiree-lumieres-cour');
  await ev(() => { CL.photo(-97.5, 1.6, -51.5, -99.8, 2.9, -54.8); CL.step(3); });
  await capture('soiree-boule');
  r = await ev(() => {
    const log = [], J = CL.jeu, j = CL.joueur;
    CL.photo(); CL.ctrl.ky = -1; CL.step(30); CL.ctrl.ky = 0; CL.step(10);
    log.push(['il marche : il ne danse plus', !j.danse]);
    // (au bord de la piste, côté maison, tout près de la porte : « Danser » passe avant « Rentrer dormir »)
    CL.teleporter(-100, -56.4, Math.PI); CL.step(20);
    const danse = SO.etq('Danser'), dodo = SO.etq('Rentrer dormir');
    CL.agir(); CL.step(30);
    log.push([`au bord de la piste, côté maison : « Danser » (${danse}), pas « Rentrer dormir » (${dodo}) ; on danse`, danse && !dodo && !!j.danse && !J.gestes.actif]);
    CL.ctrl.ky = -1; CL.step(20); CL.ctrl.ky = 0; CL.step(5);
    // (à la porte de la maison, avant 21 h : pas de lit, une phrase dit pourquoi)
    const m0 = J.minutes; CL.teleporter(J.lieux.maison.x, J.lieux.maison.z + 1, Math.PI); CL.step(10);
    const etq = SO.etq('Rentrer dormir'); CL.agir(); CL.step(30);
    log.push([`la soirée, à la porte de la maison (${J.heureTxt}) : pas de « Rentrer dormir », on ne dort pas avant 21 h`, !etq && !J.gestes.actif && J.minutes - m0 < 10 && DITS.some(x => x.startsWith('Pas question d\'aller dormir'))]);
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  // 21 h : la fête finit ; ils repartent, leurs voitures descendent l'allée, phares allumés ; Marc rentre chez lui
  r = await ev(() => {
    const log = [], V = CL.visiteurs, J = CL.jeu, Q = CL.portes, marc = CL.gens3.liste[2];
    CL.teleporter(-91, -40, Math.PI); CL.step(5);
    J.minutes = Q.jourJ * 1440 + 20 * 60 + 59.6; CL.step(120);
    log.push([`21 h : la sono se tait, les invités repartent (${V.presents}) ; l'objectif : « ${SO.obj()} », la balise sur la maison`, !V.actif && Q.ferme && !V.soiree && SO.obj().includes('Rentrez dormir') && Q.cible === J.lieux.maison]);
    { const PI = CL.piste, n0 = PI.nMaj; CL.step(30);
      log.push([`21 h : les lumières de la piste éteintes avec la musique (${PI.allumee}, ${PI.mesh.visible ? 'dessinées' : 'cachées'}), plus rien de calculé (${PI.nMaj - n0} images)`, PI.allumee === 0 && !PI.mesh.visible && PI.nMaj === n0]); }
    CL.photo(-84, 4, -10, -92, 0.5, -24);
    SO.smax = 0; SO.phares = false; SO.m = 0; SO.so = 0;
    for (let t = 0; t < 40 && !V.places.some(p => p.roule && p.roule.s > 6); t++) { SO.jouer(1); for (const p of V.places) if (p.roule && p.roule.s > 0) { SO.smax = Math.max(SO.smax, p.roule.s); if (p.m.userData.phares.groupe.visible) SO.phares = true; } }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await ev(() => { const p = CL.visiteurs.places.find(p => p.roule && p.roule.s > 0); if (p) CL.photo(p.m.position.x + 6, 2.2, p.m.position.z + 12, p.m.position.x, 0.8, p.m.position.z); CL.step(2); });
  await capture('soiree-depart');
  r = await ev(() => {
    const log = [], V = CL.visiteurs, marc = CL.gens3.liste[2];
    let smax = SO.smax, phares = SO.phares, partis = 0, t = 0;
    for (; t < 160 && (V.presents > 0 || V.places.some(p => p.m && p.m.visible)); t++) {
      SO.jouer(1);
      for (const p of V.places) if (p.roule && p.roule.s > 0) { smax = Math.max(smax, p.roule.s); if (p.m.userData.phares.groupe.visible) phares = true; }
      if (t === 100) { SO.tMaxAvant = SO.tMax; SO.quandAvant = SO.quand; CL.photo(60, 40, 120, 60, 0, 200); } // (on regarde ailleurs : ceux qui restent disparaissent hors de la vue ; la caméra qui saute si loin fait travailler le reste du monde : mesuré avant)
    }
    partis = V.places.filter(p => !p.m || !p.m.visible).length;
    log.push([`les voitures descendent l'allée, phares allumés (la plus loin à ${smax.toFixed(0)} m sur son chemin) ; au bout de ${t} s, tout le monde est parti (${V.presents}), les voitures aussi (${partis} places vides sur ${V.places.length})`, smax > 20 && phares && V.presents === 0 && partis === V.places.length]);
    log.push([`Marc a fermé la caisse et il est rentré chez lui (${marc.etat})`, marc.etat === 'dedans']);
    log.push(['personne dans un mur, personne sous un véhicule pendant le départ', SO.m === 0 && SO.so === 0]);
    log.push([`l'image de jeu la plus longue de la soirée (sans le rendu) : ${(SO.tMaxAvant ?? SO.tMax).toFixed(1)} ms, à ${SO.quandAvant ?? SO.quand}`, true]);
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
}

if (scenario === 'ecole') {
  // L'école des Tilleuls et ses enfants (ecole.js) : l'école existe ; on n'y entre jamais (à pied, en tracteur, en mode
  // WTF) ; la récréation (des enfants qui jouent, qui bougent : balançoires, toboggan, corde, ronde, ballon) ; personne dans
  // la cour pendant la classe (les élèves aux fenêtres), la nuit, après la garderie, le samedi ; moins d'enfants le mercredi ;
  // la sortie de 16 h 30 (le portail s'ouvre, ils le passent, rejoignent leurs parents et disparaissent chez eux) ; des
  // enfants divers ; aucune étiquette près d'eux ; un véhicule ne leur roule jamais dessus ; ce que coûte l'école
  const r = await ev(async () => {
    const log = [], E = CL.ecole, J = CL.jeu, Z = CL.monde.lieux.ecole.zone, loin = () => CL.photo(60, 40, 120, 60, 0, 200);
    const dansZ = (x, z, m = 0) => x > Z.x0 - m && x < Z.x1 + m && z > Z.z0 - m && z < Z.z1 + m;
    const aller = (j, h, m) => { loin(); J.minutes = j * 1440 + h * 60 + m; CL.step(40); CL.photo(112, 6, -26, 124, 0.5, -24); CL.step(6); };
    const visibles = () => E.gens.filter(e => e.m.groupe.visible);
    const dansCour = () => E.enfants.filter(e => e.m.groupe.visible && dansZ(e.p.pos.x, e.p.pos.z));
    CL.jouer(); CL.step(30);
    CL.teleporter(108, -20, Math.PI / 2); J.minutes = 10 * 60 + 2; CL.photo(112, 6, -26, 124, 0.5, -24); CL.step(150);
    log.push(['l\'école existe : son bâtiment (il arrête la caméra), son enceinte, ' + E.chemins.length + ' chemins jusqu\'aux maisons, ' + E.gens.length + ' personnes créées en approchant', CL.col.dedans(137.5, -24.8) && E.chemins.length >= 12 && E.enfants.length === 24 && E.adultes.length === 3 && E.parents.length >= 8]);
    // on n'y entre jamais : un point de l'enceinte est toujours repoussé dehors ; à pied, on bute dessus tout autour
    {
      let dedans = 0;
      for (let x = Z.x0 + 0.4; x < Z.x1; x += 1.3) for (let z = Z.z0 + 0.4; z < Z.z1; z += 1.3) { const p = { x, z }; CL.col.resoudre(p, 0.34); if (dansZ(p.x, p.z, -0.3)) dedans++; }
      log.push(['aucun point de l\'enceinte où l\'on puisse se tenir (portail compris)', dedans === 0]);
      const j = CL.joueur; let entre = 0;
      for (const [x, z, h] of [[112.6, -33, Math.PI / 2], [112.6, -20, Math.PI / 2], [112.6, -12, Math.PI / 2], [112.6, -37.5, Math.PI / 2 + 0.4], [130, -7.2, Math.PI], [144.4, -24, -Math.PI / 2], [128, -40.0, 0]]) {
        j.placer(x, z, h);
        for (let i = 0; i < 240; i++) { j.update(1 / 60, Math.sin(h), Math.cos(h), 1, true, CL.col, i / 60); if (dansZ(j.pos.x, j.pos.z, -0.2)) entre++; }
      }
      log.push(['à pied, en courant vers l\'école de sept côtés (le portail, la grille, les murs) : on reste dehors', entre === 0]);
      CL.teleporter(108, -20, Math.PI / 2); CL.step(2);
    }
    // la récréation de 10 h : la cour pleine, des enfants qui bougent et qui jouent
    {
      CL.photo(112, 6, -26, 124, 0.5, -24); CL.step(600);
      // qui bouge : il se déplace, ou sa pose change (il saute, se balance, pousse sa bille, balance les jambes...)
      // (des mouvements qui reviennent : la corde, la balançoire ; on regarde tous les quarts de seconde)
      const n = dansCour().length, sw = [], pose = e => [e.m.groupe.position.x, e.m.groupe.position.y, e.m.groupe.position.z, ...[0, 2, 3, 4, 7, 10, 11, 13, 14].flatMap(k => e.m.os[k].quaternion.toArray())];
      let avant = E.enfants.map(pose); const bouge = new Set();
      for (let i = 0; i < 90; i++) {
        CL.step(1); sw.push(E.balancoires[0].rotation.z, E.balancoires[1].rotation.z);
        if (i % 15 === 14) { const P = E.enfants.map(pose); E.enfants.forEach((e, k) => { if (e.m.groupe.visible && P[k].some((v, q) => Math.abs(v - avant[k][q]) > 0.04)) bouge.add(e); }); avant = P; }
      }
      const bougent = bouge.size;
      const jeux = Object.entries(E.jeux).filter(([k, j]) => j.membres.length).map(([k, j]) => k + ' ' + j.membres.length).join(', ');
      const nJeux = Object.values(E.jeux).filter(j => j.membres.length && j.nom !== 'balade').length;
      log.push([`10 h 05, la récréation : ${n} enfants dans la cour, ${bougent} bougent ou jouent en 1,5 s ; les jeux : ${jeux}`, n >= 18 && bougent >= n * 0.6 && nJeux >= 6]);
      log.push(['une balançoire se balance (le siège avec l\'enfant)', Math.max(...sw) - Math.min(...sw) > 0.3]);
      // l'après-midi, d'autres jeux : la corde à sauter tourne (un enfant saute), la ronde tourne en se tenant la main
      const jeuxMatin = jeux;
      J.minutes = 15 * 60 + 2; CL.step(700);
      const C = E.jeux.corde, R = E.jeux.ronde, jeuxAprem = Object.entries(E.jeux).filter(([k, j]) => j.membres.length).map(([k, j]) => k + ' ' + j.membres.length).join(', ');
      log.push(['15 h, d\'autres jeux qu\'à 10 h (' + jeuxAprem + ') ; la corde tourne, un enfant saute ; la ronde se tient la main', jeuxAprem !== jeuxMatin
        && (!C.membres.length || (E.cordeM.visible && C.membres.length >= 3)) && (!R.membres.length || R.membres.filter(e => e.pret).every(e => e.J.mg && e.J.md)) && (C.membres.length + R.membres.length > 0)]);
      log.push(['adultes qui surveillent : ' + E.adultes.filter(a => a.m.groupe.visible && dansZ(a.p.pos.x, a.p.pos.z)).length, E.adultes.filter(a => a.m.groupe.visible && dansZ(a.p.pos.x, a.p.pos.z)).length >= 2]);
      // aucune étiquette près d'eux (ni « Servir un verre », ni rien) ; ce ne sont pas des passants (le mode WTF ne les voit pas)
      const nPassants = CL.passants().filter(p => E.gens.some(e => e.p === p)).length;
      log.push(['ce ne sont pas des passants (ni verre, ni mode WTF)', nPassants === 0]);
      // ce que coûte l'école, devant la grille, en pleine récréation
      CL.photo(); CL.teleporter(110.5, -24, Math.PI / 2); CL.step(30);
      E.coupe = true; CL.step(5); CL.bench(30); const sans = CL.bench(120);
      E.coupe = false; CL.step(60); CL.bench(30); const avec = CL.bench(120);
      log.push(['récréation, devant la grille : sans les enfants ' + sans + ' ; avec : ' + avec, true]);
    }
    // la classe : la cour vide (les élèves aux fenêtres) ; la nuit, après la garderie, le samedi : personne ; le mercredi,
    // le centre de loisirs, moins d'enfants
    aller(0, 9, 10); log.push(['9 h 10, la classe : personne dans la cour, les élèves aux fenêtres', dansCour().length === 0 && E.classes.userData.tex.offset.y === 0.5]);
    aller(0, 12, 30); const midi = dansCour().length; log.push(['12 h 30, après la cantine : ' + midi + ' enfants dans la cour', midi >= 18]);
    aller(0, 17, 45); const garderie = dansCour().length; log.push(['17 h 45, la garderie : ' + garderie + ' enfants (le début de la mission 1)', garderie > 0 && garderie < 12]);
    aller(0, 18, 45); log.push(['18 h 45, la garderie finie : personne', visibles().filter(e => e.genre !== 'parent').length === 0]);
    aller(0, 21, 0); log.push(['21 h, la nuit : personne, ni dans la cour, ni dans la rue', visibles().length === 0]);
    aller(1, 10, 0); const mercredi = dansCour().length; log.push(['mercredi 10 h, le centre de loisirs : ' + mercredi + ' enfants', mercredi > 3 && mercredi < midi]);
    aller(4, 10, 30); log.push(['samedi : personne', visibles().length === 0]);
    // les arrivées du matin : la garderie à 7 h 45, des enfants sur les chemins ; 8 h 25 : presque tous là
    aller(2, 7, 45); const garderieMatin = dansCour().length, rue = E.enfants.filter(e => e.phase === 'aller').length;
    aller(2, 8, 26); const presque = dansCour().length;
    log.push([`jeudi 7 h 45, la garderie : ${garderieMatin} enfants dans la cour, ${rue} en chemin ; 8 h 26 : ${presque} dans la cour`, garderieMatin > 0 && garderieMatin < 8 && rue > 0 && presque >= 18]);
    // la sortie de 16 h 30 : les parents attendent devant le portail ; il s'ouvre, les enfants le passent, rejoignent leur
    // parent (les petits lui donnent la main) et rentrent chez eux par les trottoirs
    {
      loin(); J.minutes = 2 * 1440 + 16 * 60 + 26; CL.step(40);
      CL.photo(104, 3.2, -38, 113, 1.0, -31.5); CL.step(10);
      let ouv = 0, main = 0, parents = 0;
      for (let i = 0; i < 60 * 40; i++) { CL.step(1); ouv = Math.max(ouv, E.ouverture); if (i % 30 === 0) { main = Math.max(main, E.enfants.filter(e => e.phase === 'retour' && e.p.jeu && (e.J.md || e.J.mg)).length); parents = Math.max(parents, E.parents.filter(p => p.phase === 'attente' && p.m.groupe.visible).length); } }
      const partis = E.enfants.filter(e => e.phase === 'retour' || e.phase === 'maison').length;
      log.push([`16 h 30 : ${parents} parents attendent devant le portail, il s'ouvre (${ouv.toFixed(2)}), ${partis} enfants l'ont passé, ${main} tenant la main de leur parent`, parents >= 3 && ouv > 0.9 && partis >= 8 && main >= 1]);
      // pas d'étiquette : à pied, au milieu des enfants qui sortent
      CL.photo(); CL.teleporter(111.6, -33.8, Math.PI / 2); CL.step(60);
      const etq = [...document.querySelectorAll('.etiquette.action')].filter(e => !e.hidden).map(e => e.textContent);
      log.push(['à pied au milieu des enfants qui sortent : aucune étiquette' + (etq.length ? ' (' + etq.join(', ') + ')' : ''), etq.length === 0]);
      loin(); J.minutes = 2 * 1440 + 17 * 60 + 52; CL.step(40); CL.photo(112, 6, -26, 124, 0.5, -24); CL.step(6);
      const restes = E.enfants.filter(e => e.m.groupe.visible && !e.def.garderieSoir).length;
      log.push(['17 h 52 : ceux qui sont rentrés ont disparu (chez eux) ; restent ceux de la garderie (' + E.enfants.filter(e => e.m.groupe.visible).length + ')', restes === 0 && E.enfants.filter(e => e.phase === 'maison').length >= 14]);
    }
    // un véhicule ne leur roule jamais dessus (mode WTF compris) : on fonce en tracteur sur un enfant qui rentre chez lui
    {
      J.wtf = true;
      loin(); J.minutes = 2 * 1440 + 16 * 60 + 38; CL.step(40);
      CL.photo(); const t = CL.vehicule('tracteur').p.pos; CL.teleporter(t.x + 2.2, t.z, 0); CL.step(3); CL.agir(); CL.finirGeste();
      // en tracteur, à fond sur la grille et le portail, de quatre endroits du parvis et de la place : il bute dehors
      let dedansV = 0;
      for (const [x, z, h] of [[105, -14, Math.PI / 2], [105, -24, Math.PI / 2], [104, -33, Math.PI / 2], [107, -38.4, Math.PI / 2 + 0.3]]) {
        CL.teleporter(x, z, h); CL.step(2); CL.ctrl.ky = -1;
        for (let i = 0; i < 240; i++) { CL.step(1); if (dansZ(CL.tr.pos.x, CL.tr.pos.z, 0.3)) dedansV++; }
        CL.ctrl.ky = 0; CL.step(20);
      }
      log.push(['en tracteur (mode WTF), à fond sur la grille et le portail : on bute dehors', dedansV === 0 && J.auVolant]);
      let k = null;
      for (let i = 0; i < 40 && !k; i++) { CL.step(30); k = E.enfants.find(e => e.phase === 'retour' && e.m.groupe.visible && !dansZ(e.p.pos.x, e.p.pos.z, 2)); }
      let dmin = 1e9, aplati = false;
      if (k) {
        const P = E.surChemin(k.ch, k.ch.L - k.s - 0.5, 0, -1, { x: 0, z: 0, h: 0 }), h = P.h, x = k.p.pos.x - Math.sin(h) * 7, z = k.p.pos.z - Math.cos(h) * 7;
        CL.teleporter(x, z, h); CL.step(2); CL.ctrl.ky = -1;
        for (let i = 0; i < 240; i++) { CL.step(1); const tr = CL.tr; dmin = Math.min(dmin, Math.hypot(tr.pos.x - k.p.pos.x, tr.pos.z - k.p.pos.z)); if (Math.abs(k.m.groupe.scale.y - k.m.echelle) > 1e-6) aplati = true; }
        CL.ctrl.ky = 0;
      }
      log.push([`mode WTF, en tracteur droit sur un enfant qui rentre : il reste à ${dmin.toFixed(2)} m, jamais aplati`, !!k && dmin > 1.0 && !aplati]);
      J.wtf = false;
    }
    // des enfants divers : tous les âges, filles et garçons, tous les teints, des coiffures de toutes sortes
    {
      const D = E.enfants.map(e => e.def), peaux = new Set(D.map(d => d.peau)), coif = new Set(D.map(d => d.coiffure));
      const h = D.map(d => d.hauteur), f = D.filter(d => d.femme).length;
      log.push([`des enfants divers : ${D.length} de ${Math.min(...D.map(d => d.age))} à ${Math.max(...D.map(d => d.age))} ans (${Math.min(...h).toFixed(2)} à ${Math.max(...h).toFixed(2)} m), ${f} filles et ${D.length - f} garçons, ${peaux.size} teints, coiffures : ${[...coif].join(', ')}`,
        peaux.size >= 9 && f >= 10 && D.length - f >= 10 && Math.min(...h) < 1.0 && Math.max(...h) > 1.4 && ['afro', 'tresses', 'couettes', 'nattes', 'boucles'].every(c => coif.has(c))]);
    }
    return log;
  });
  for (const [m, okk] of r) ok(okk, m);
  await ev(() => { CL.photo(124, 26, -12, 124, 0, -24); CL.jeu.minutes = 10 * 60 + 5; CL.step(300); });
  await capture('ecole-recreation');
}

if (scenario === 'solumatic') {
  // Les bureaux de Solumatic (solumatic.js) : les horaires, puis dedans, pièce par pièce
  await ev(() => { CL.jouer(); CL.step(60); });
  // 1. la nuit (mardi, 23 h) : personne, la porte fermée, l'étiquette dit pourquoi et quand l'équipe arrive
  let r = await ev(() => {
    const S = CL.solu, LS = CL.monde.lieux.solumatic, J = CL.jeu;
    J.minutes = 23 * 60; CL.teleporter(LS.dehors.x + 0.6, LS.dehors.z, -Math.PI / 2); CL.step(40);
    const etq = [...document.querySelectorAll('.etiquette.action')].filter(e => !e.hidden).map(e => e.textContent).join(' | ');
    CL.agir(); CL.step(2);
    const H = J.hud, st = [H.ligne, ...H.file].filter(Boolean).map(l => l.txt).find(t => /Solumatic/.test(t)) || '';
    return { etq, st, ouverte: S.ouverte, dedans: J.dedans, la: S.gens.filter(g => g.etat !== 'absent').length };
  });
  ok(!r.ouverte && !r.dedans && r.la === 0 && /Fermé · l'équipe arrive demain à 7 h \d\d/.test(r.etq) && /fermé à cette heure-ci/.test(r.st), `la nuit, personne ; la porte reste fermée (« ${r.etq} » ; « ${r.st} »)`);
  await capture('solu-nuit-porte');
  // 2. le lendemain, mercredi, 7 h 54 : Romane seule, dehors, qui fume devant l'entrée ; elle a la clé, la porte est
  // ouverte ; le « fermé » entendu la veille (1.) n'est plus à l'écran, l'étiquette propose d'entrer
  r = await ev(() => {
    const S = CL.solu, LS = CL.monde.lieux.solumatic, J = CL.jeu, H = J.hud;
    J.minutes = 1440 + 7 * 60 + 54; CL.teleporter(LS.dehors.x + 1.6, LS.dehors.z - 0.8, -2.2); CL.step(30);
    const sousTitre = [H.ligne, ...H.file].filter(Boolean).map(l => l.txt).join(' | ');
    const etq = [...document.querySelectorAll('.etiquette.action')].filter(e => !e.hidden).map(e => e.textContent).join(' | ');
    CL.step(210);
    const ro = S.romane, autres = S.gens.filter(g => g !== ro && g.etat !== 'absent').length;
    CL.photo(LS.dehors.x + 4.6, 2.2, LS.dehors.z + 5.0, ro.p.pos.x, 1.3, ro.p.pos.z); CL.step(2);
    return { ro: ro && ro.etat, dehors: ro && ro.dehors, vu: ro && ro.p.m.groupe.visible, fume: ro && ro.p.fume, autres, ouverte: S.ouverte, x: ro.p.pos.x, z: ro.p.pos.z, bulle: ro.etq.el.textContent, sousTitre, etq };
  });
  ok(r.ro === 'fume' && r.dehors && r.vu && r.fume && r.autres === 0 && r.ouverte, `7 h 54 : Romane seule, dehors, fume devant l'entrée (${r.x.toFixed(1)}, ${r.z.toFixed(1)}) ; elle a la clé, la porte est ouverte`);
  ok(!/fermé/.test(r.sousTitre) && /Entrer chez Solumatic/.test(r.etq), `7 h 54 : plus de « fermé » à l'écran (« ${r.sousTitre} »), l'étiquette propose d'entrer (« ${r.etq} »)`);
  ok(/^Romane : /.test(r.bulle), `elle salue qui passe, avec son prénom (« ${r.bulle} »)`);
  await capture('solu-romane-fume');
  await ev(() => CL.photo());
  // 3. 10 h : tout le monde à son poste, dans sa pièce, Vanessa comprise (le mercredi aussi : elle fait la facturation,
  // tous les jours ; Teddy, 01/12/2026) ; tous blancs, elle grande et blonde
  r = await ev(() => {
    const S = CL.solu, J = CL.jeu; J.minutes = 1440 + 10 * 60; S.horaires(true); CL.step(60);
    // (les écrans de chacun : allumés, le voile replié)
    const A = S.voileE.geometry.attributes.position.array, deplie = id => (S.ecransDe[id] || []).every(k => Math.hypot(A[k * 12] - A[k * 12 + 3], A[k * 12 + 2] - A[k * 12 + 5]) > 0.1);
    const fem = S.gens.filter(g => g.e.silhouette === 'femme' && g.id !== 'vanessa'), va = S.gens.find(g => g.id === 'vanessa');
    return { gens: S.etats().map(e => ({ ...e, piece: S.piece(e.x, e.z), voulue: S.gens.find(g => g.id === e.id).e.piece })),
      ecrans: Object.keys(S.ecransDe).length, allumes: S.gens.filter(g => S.ecransDe[g.id]).every(g => S.allumes[g.id] && !deplie(g.id)), lum: S.lum,
      teints: S.gens.map(g => g.ap.teint), foulards: S.gens.filter(g => g.ap.foulard).length, natures: [...new Set(S.gens.map(g => g.ap.nature))],
      vaTaille: va.ap.taille, vaCheveux: va.ap.cheveux, blond: '#c4a26a', tailleMax: Math.max(...fem.map(g => g.ap.taille)), vaEcrans: (S.ecransDe.vanessa || []).length };
  });
  {
    ok(r.gens.length === 22 && r.gens.every(g => g.etat === 'poste' && g.piece === g.voulue), `mercredi, 10 h : les 22 à leur poste, dans leur pièce, Vanessa à Saturne (${r.gens.filter(g => g.piece !== g.voulue || g.etat !== 'poste').map(g => g.id + ' ' + g.etat + ' ' + g.piece).join(', ') || 'tous'})`);
    ok(r.ecrans >= 21 && r.allumes && r.lum === 1 && r.vaEcrans === 2, `les écrans de ${r.ecrans} postes allumés (Vanessa : ${r.vaEcrans}, les factures de Vitisoft et la messagerie) ; les lampes allumées (${r.lum})`);
    ok(r.teints.every(t => t <= 5) && r.foulards === 0 && r.natures.every(n => n === 'lisse' || n === 'boucle'), `tous blancs : les teints ${r.teints.join(', ')} (les six plus clairs), cheveux ${r.natures.join(', ')}`);
    ok(r.vaCheveux === r.blond && r.vaTaille > r.tailleMax, `Vanessa blonde (${r.vaCheveux}) et la plus grande des femmes de l'équipe (${r.vaTaille} contre ${r.tailleMax.toFixed(3)} au plus)`);
  }
  // 4. le jeudi, Vanessa est là ; on entre : l'extérieur retiré, la caméra sous le plafond
  r = await ev(() => {
    const S = CL.solu, LS = CL.monde.lieux.solumatic, J = CL.jeu;
    J.minutes = 2 * 1440 + 10 * 60; CL.teleporter(LS.dehors.x + 0.6, LS.dehors.z, -Math.PI / 2); CL.step(30);
    const n0 = CL.scene.children.length; CL.agir(); CL.finirGeste(); CL.step(30);
    const c = CL.camera.position, v = S.gens.find(g => g.id === 'vanessa');
    return { dedans: J.dedans, n0, n1: CL.scene.children.length, isoles: !!CL.isoles, cy: c.y, va: v.etat, vapiece: S.piece(v.p.m.groupe.position.x, v.p.m.groupe.position.z), vu: v.p.m.groupe.visible,
      casques: S.gens.filter(g => g.casque).map(g => g.id), plateaux: S.gens.filter(g => ['atelier', 'soleil'].includes(g.e.piece)).length };
  });
  ok(r.dedans === 'solumatic' && r.isoles && r.n1 < 70, `jeudi, 10 h : on entre, l'extérieur retiré de la scène (${r.n0} -> ${r.n1} objets)`);
  ok(r.cy > 1.4 && r.cy < 2.75, `la caméra à hauteur d'homme, sous le plafond de 3 m (y = ${r.cy.toFixed(2)})`);
  ok(r.va === 'poste' && r.vapiece === 'saturne' && r.vu, 'Vanessa est là le jeudi aussi, à Saturne');
  ok(r.casques.length === 8 && r.plateaux === 8, `les casques-micros des deux plateaux (${r.casques.join(', ')})`);
  // 5. leurs noms : en passant près de chacun, une bulle qui commence par son prénom ; ceux qui sont en ligne
  r = await ev(() => {
    const S = CL.solu, noms = new Set(), parle = new Set();
    for (const g of S.gens) {
      if (g.etat !== 'poste') continue;
      const q = g.p.m.groupe.position, lv = (g.home.lever || []).find(([a, b]) => S.grille.libre(a, b));
      if (lv) CL.teleporter(lv[0], lv[1], 0); else continue;
      S.tBulle = 0; g.tParle = 0; CL.step(8);
      if (g.etq.el.textContent.startsWith(g.e.prenom + ' : ')) noms.add(g.id);
      void q;
    }
    for (let i = 0; i < 60 * 40; i++) { CL.step(1); for (const g of S.gens) if (g.parle) parle.add(g.id); }
    return { noms: [...noms], parle: [...parle] };
  });
  ok(r.noms.length >= 20, `en passant près d'eux, chacun salue avec son prénom (${r.noms.length} sur 22)`);
  ok(r.parle.filter(id => ['clement', 'cindy', 'hugo', 'lorette', 'raphael', 'ophelie', 'emma', 'emilie'].includes(id)).length >= 5, `sur les plateaux, on parle au casque, pas tous à la fois (${r.parle.join(', ')})`);
  // 6. quelqu'un part au café et revient se rasseoir ; deux autres jouent au baby-foot
  r = await ev(() => {
    const S = CL.solu, g = S.gens.find(o => o.id === 'nathan'), h = g.home;
    S.envoyer('nathan', 'cafe'); S.envoyer('dylan', 'babyfoot', 'kevin');
    let loin = 0, auCafe = false, b0 = S.balle.position.z, balle = false;
    const P = S.P.atlas; CL.teleporter(S.V.cibles.atlas[0], S.V.cibles.atlas[1] + 1.5, Math.PI);
    for (let i = 0; i < 60 * 90; i++) { CL.step(1); const q = g.p.pos; loin = Math.max(loin, Math.hypot(q.x - h.x, q.z - h.z)); if (g.tache && g.tache.type === 'cafe' && g.tache.arrive) auCafe = true; if (Math.abs(S.balle.position.z - b0) > 0.05) balle = true; if (auCafe && g.mode === 'assis' && g.siege === h && i > 600) break; }
    void P;
    return { loin, auCafe, rassis: g.mode === 'assis' && g.siege === h, piece: S.piece(g.p.m.groupe.position.x, g.p.m.groupe.position.z), balle };
  });
  ok(r.auCafe && r.loin > 8 && r.rassis && r.piece === 'jupiter', `Nathan va au café de Mars (jusqu'à ${r.loin.toFixed(1)} m de sa place) et revient se rasseoir à Jupiter`);
  ok(r.balle, 'deux autres jouent au baby-foot d\'Atlas : la balle roule');
  // 6 b. de près (Teddy, 28/11/2026 : « debout à côté de sa chaise, il saute dessus ») : se lever (en se redressant, un pas
  // en avant), marcher, revenir, s'asseoir (en se tournant, en se baissant) : 0,6 s chacun, le corps ne saute jamais
  r = await ev(() => {
    const S = CL.solu, g = S.gens.find(o => o.id === 'nathan'), q = g.p.m.groupe.position, h = g.home.h;
    S.tAct = 1e9; // (personne d'autre ne part pendant ce temps)
    CL.teleporter(q.x + Math.sin(h + 2.2) * 3.2, q.z + Math.cos(h + 2.2) * 3.2, h + 2.2 + Math.PI); CL.step(12);
    const modes = [g.mode], corps = () => (g.p.assis ? g.p.m.groupe.position : g.p.pos);
    S.envoyer('nathan', 'cafe');
    let px = corps().x, pz = corps().z, saut = 0, tLeve = 0, tAssoit = 0, tr = 0;
    for (let i = 0; i < 60 * 120; i++) {
      CL.step(1);
      const b = corps(), d = Math.hypot(b.x - px, b.z - pz); px = b.x; pz = b.z;
      if (g.vu) saut = Math.max(saut, d);
      if (modes[modes.length - 1] !== g.mode) modes.push(g.mode);
      if (g.mode === 'leve') tLeve++; if (g.mode === 'assoit') { tAssoit++; tr = Math.max(tr, g.p.transition || 0); }
      if (i > 300 && g.mode === 'assis' && g.siege === g.home) break;
    }
    S.tAct = 10;
    return { modes, saut, tLeve, tAssoit, tr };
  });
  ok(r.modes.join(' ').startsWith('assis leve marche') && r.modes.includes('assoit') && r.modes[r.modes.length - 1] === 'assis', `de près, Nathan se lève, marche, revient et s'assoit : ${r.modes.join(' > ')}`);
  ok(r.tLeve >= 30 && r.tLeve <= 45 && r.tAssoit >= 30 && r.tAssoit <= 45 && r.tr > 0.9 && r.saut < 0.06, `se lever en ${(r.tLeve / 60).toFixed(2)} s, s'asseoir en ${(r.tAssoit / 60).toFixed(2)} s ; le corps ne saute jamais (au plus ${(r.saut * 100).toFixed(1)} cm d'une image à l'autre)`);
  // 7. chaque pièce atteignable à pied : le joueur, mené depuis l'entrée par les couloirs et les portes, sans se coincer
  // (le chemin cherché parmi tout ce qui arrête dans le bâtiment, collisions.js ; rien du dehors ne doit y être resté :
  // signalé à part, et mis de côté le temps de la marche, qui ne juge que l'intérieur)
  r = await ev(() => {
    const S = CL.solu, LS = CL.monde.lieux.solumatic, res = {}, Q = { x0: S.P.atelier.x0, x1: S.P.atelier.x1 };
    const B = S.V.boites, dans = b => b.x1 > S.bords.x0 && b.x0 < S.bords.x1 && b.z1 > S.bords.z0 && b.z0 < S.bords.z1;
    const bs = CL.col.boites.filter(b => !b.fantome && dans(b));
    const miennes = new Set(B.map(b => b.map(v => v.toFixed(3)).join())), mT = new Set(S.V.tournees.map(t => t[0].toFixed(3) + ',' + t[1].toFixed(3)));
    const etrangeres = bs.filter(b => b.o ? !mT.has(b.o.cx.toFixed(3) + ',' + b.o.cz.toFixed(3)) : !miennes.has([b.x0, b.z0, b.x1, b.z1].map(v => v.toFixed(3)).join()) && !(b.x1 - b.x0 > 0.25 && b.z1 - b.z0 > 0.25 && (b.x0 <= S.bords.x0 + 0.01 || b.x1 >= S.bords.x1 - 0.01 || b.z0 <= S.bords.z0 + 0.01 || b.z1 >= S.bords.z1 - 0.01) && (b.x1 - b.x0 < 0.31 || b.z1 - b.z0 < 0.31)));
    for (const b of etrangeres) b.fantome = true;
    const G = S.grilleDe(bs.filter(b => !b.o && !b.fantome).map(b => [b.x0, b.z0, b.x1, b.z1]), bs.filter(b => b.o && !b.fantome).map(b => [b.o.cx, b.o.cz, 2 * b.o.hw, 2 * b.o.hd, Math.atan2(b.o.si, b.o.co)]), 0.36, 0.1);
    for (const [k, [bx, bz]] of Object.entries(S.V.cibles)) {
      CL.teleporter(LS.dedans.x, LS.dedans.z, -Math.PI / 2);
      const ch = G.chemin(LS.dedans.x, LS.dedans.z, bx, bz), j = CL.joueur;
      if (!ch) { res[k] = 'pas de chemin'; continue; }
      let i = 0, n = 0;
      for (; n < 60 * 60 && i < ch.length; n++) {
        const [tx, tz] = ch[i], dx = tx - j.pos.x, dz = tz - j.pos.z, d = Math.hypot(dx, dz);
        if (d < (i === ch.length - 1 ? 0.3 : 0.4)) { i++; continue; }
        j.update(1 / 60, dx / d, dz / d, 0.3, false, CL.col, n / 60);
      }
      res[k] = i >= ch.length ? 'ok' : `coincé en (${j.pos.x.toFixed(1)}, ${j.pos.z.toFixed(1)})`;
    }
    for (const b of etrangeres) b.fantome = false;
    CL.teleporter(LS.dedans.x, LS.dedans.z, -Math.PI / 2); CL.step(5);
    void Q;
    const D = S.bords, hors = (x, z) => !(x > D.x0 - 0.05 && x < D.x1 + 0.05 && z > D.z0 - 0.05 && z < D.z1 + 0.05);
    const rejetees = B.filter(([a, b, c, d]) => hors(a, b) || hors(c, d)).length + S.V.tournees.filter(([cx, cz]) => hors(cx, cz)).length;
    return { res, rejetees, etrangeres: etrangeres.map(b => [b.x0, b.z0, b.x1, b.z1].map(v => v.toFixed(1)).join(', ')) };
  });
  ok(r.rejetees === 0, `aucune boîte de l'intérieur hors des murs (monde.js ne les pose pas) : ${r.rejetees}`);
  ok(r.etrangeres.length === 0, `rien du dehors n'arrête dans le bâtiment (${r.etrangeres.length} : ${r.etrangeres.join(' | ')})`);
  ok(Object.values(r.res).every(v => v === 'ok') && Object.keys(r.res).length >= 15, 'chaque pièce atteignable à pied depuis l\'entrée : ' + Object.entries(r.res).map(([k, v]) => k + ' ' + v).join(', '));
  // 8. les captures de chaque pièce, à hauteur d'homme ; ce que ça coûte
  const pieces = {
    entree: ['hall', 0.5, 0.5, -1.9], support: ['atelier', 0.18, 0.15, 2.4], soleil: ['soleil', 0.75, 0.82, -2.2], atlas: ['atlas', 0.15, 0.85, 1.6],
    atlas2: ['atlas', 0.85, 0.82, -2.4], mars: ['mars', 0.85, 0.15, 3.0], terre: ['terre', 0.2, 0.45, 1.57], venus: ['venus', 0.2, 0.5, 1.57],
    mercure: ['mercure', 0.9, 0.8, -1.6], neptune: ['neptune', 0.8, 0.85, -2.8], uranus: ['uranus', 0.18, 0.85, 2.6], saturne: ['saturne', 0.85, 0.88, -2.4],
    jupiter: ['jupiter', 0.82, 0.88, -2.0], jupiter2: ['jupiter', 0.8, 0.22, 3.0], moyens: ['moyens', 0.45, 0.85, -1.9],
  };
  const couts = {};
  for (const [nom, [k, u, v, h]] of Object.entries(pieces)) {
    couts[nom] = await ev((k, u, v, h) => { const q = CL.solu.P[k]; CL.teleporter(q.x0 + u * (q.x1 - q.x0), q.z0 + v * (q.z1 - q.z0), h); CL.step(60); return CL.bench(30); }, k, u, v, h);
    await capture('solu-' + nom);
  }
  for (const [k, b] of Object.entries(couts)) console.log('     ' + k + ' : ' + b);
  {
    const m = Object.values(couts).map(b => +b.match(/(\d+) appels/)[1]), t = Object.values(couts).map(b => +b.match(/(\d+) triangles/)[1]);
    ok(Math.max(...m) <= 34 && Math.max(...t) < 250000, `dedans, au plus ${Math.max(...m)} appels de dessin et ${Math.max(...t)} triangles (ombres comprises)`);
  }
  // 9. le soir : les derniers s'en vont par la porte d'entrée (on les voit marcher jusqu'à elle), puis plus personne
  r = await ev(() => {
    const S = CL.solu, J = CL.jeu;
    J.minutes = 2 * 1440 + 18 * 60 + 25; S.horaires(true); CL.step(2);
    const avant = S.gens.filter(g => g.etat !== 'absent').map(g => g.id);
    const H = S.P.hall; CL.teleporter(H.x0 + 1.0, (H.z0 + H.z1) / 2, -Math.PI / 2);
    let vus = new Set();
    for (let i = 0; i < 60 * 70; i++) { CL.step(1); for (const g of S.gens) if (g.tache && g.tache.type === 'sortir' && g.mode === 'marche' && g.p.m.groupe.visible) vus.add(g.id); }
    J.minutes = 2 * 1440 + 18 * 60 + 50; CL.step(60 * 30);
    // le bureau vide, la nuit : écrans et lampes éteints (des veilleuses), les dalles et les télés éteintes
    J.minutes = 2 * 1440 + 22 * 60; CL.step(60);
    return { avant, vus: [...vus], apres: S.gens.filter(g => g.etat !== 'absent').length, ouverte: S.ouverte,
      lum: S.lum, dalles: S.voileD.visible, eteints: Object.values(S.allumes).filter(v => !v).length, ecrans: Object.keys(S.ecransDe).length };
  });
  ok(r.avant.length >= 1 && r.vus.length >= 1, `18 h 25 : encore là ${r.avant.join(', ')} ; on voit partir vers la porte : ${r.vus.join(', ')}`);
  ok(r.apres === 0 && !r.ouverte, '18 h 50 : plus personne, le bureau ferme');
  ok(r.lum === 0 && r.dalles && r.eteints === r.ecrans, `22 h, le bureau vide : les lampes éteintes (${r.lum}), les dalles et les télés aussi, ${r.eteints} écrans éteints sur ${r.ecrans}`);
  await capture('solu-soir-vide');
  // la caméra dans un angle à plante (Teddy, 28/11/2026 : les plantes bloquaient la vue) : elle s'arrête devant le feuillage
  r = await ev(() => {
    const S = CL.solu, q = S.P.atelier, J = CL.jeu; J.minutes = 2 * 1440 + 10 * 60; S.horaires(true);
    CL.teleporter(q.x1 - 0.5 - 1.6, q.z1 - 0.5 - 1.6, Math.atan2(-1, -1)); CL.step(120);
    const c = CL.camera.position, dans = S.V.plantes.filter(([x, z, r]) => Math.hypot(c.x - x, c.z - z) < r).length;
    return { dans, d: CL.cam.dCol, plantes: S.V.plantes.length };
  });
  ok(r.dans === 0 && r.plantes >= 10, `dos à l'angle du ficus de la maintenance, la caméra reste hors des feuillages (${r.plantes} grandes plantes ; recul ${r.d.toFixed(2)} m)`);
  await capture('solu-angle-plante');
  // 10. on ressort : les objets du dehors reviennent
  r = await ev(() => {
    const LS = CL.monde.lieux.solumatic, J = CL.jeu; CL.teleporter(LS.dedans.x - 0.3, LS.dedans.z, Math.PI / 2); CL.step(10);
    CL.agir(); CL.finirGeste(); CL.step(10);
    return { dedans: J.dedans, isoles: !!CL.isoles, n: CL.scene.children.length, toit: CL.monde.toitSolu.visible };
  });
  ok(!r.dedans && !r.isoles && r.toit, `on ressort même fermé : dehors, les objets du dehors revenus (${r.n} objets)`);
}

if (scenario === 'design') {
  // les écrans du jeu, aux mêmes moments d'un essai à l'autre (le tour design : captures avant et après) : le HUD à pied et
  // au volant, la bannière avec un sous-titre, le téléphone et chacune de ses applis, le portable du bureau du chai et
  // Vitisoft, le bon de livraison, la carte de fin, la nuit ; mission 2 et 3 : le registre et Viticode au téléphone
  const pas = async (nom, f, ...a) => {
    const r = await ev(f, ...a).catch(e => 'interrompu : ' + e.message);
    if (r) { ok(false, nom + ' ' + r); return; }
    if (nom.startsWith('fin')) await new Promise(t => setTimeout(t, 1100)); // (la carte et sa médaille arrivées)
    await capture('d-' + nom);
  };
  await ev(() => { CL.jouer(); CL.step(240); });
  await pas('hud-pied', () => { const M = CL.jeu.lieux.maison; CL.teleporter(M.x + 0.6, M.z + 2.4, Math.PI); CL.step(40); });
  await pas('hud-parle', () => { const H = CL.jeu.hud; H.dire([{ qui: 'Marc', txt: 'Les commandes de Noël sont dans le bureau. Appelle d\'abord la Cave des Arches.' }]); H.banniere('Nouvelle tâche', 'Rappeler la Cave des Arches'); CL.step(20); });
  await pas('tel-accueil', () => { CL.jeu.hud.vider(); CL.step(400); CL.jeu.tel.ouvrir('accueil'); CL.step(5); });
  for (const app of ['bureau', 'missions', 'reglages', 'messages', 'phyto', 'viticode']) await pas('tel-' + app, a => { CL.jeu.tel.ouvrir(a); CL.step(5); }, app);
  await pas('tel-commande', () => { const T = CL.jeu.tel; T.ouvrir('bureau'); document.querySelector('#app [data-a="rappel:cave"]')?.click(); CL.step(900); });
  await pas('tel-commande-refus', () => { const q = s => document.querySelector('#app ' + s); q('[data-a="qte:1"]').click(); q('[data-a="signer"]').click(); CL.step(3); });
  await pas('tel-tournee', () => { const T = CL.jeu.tel, m = CL.mission; for (const id of ['cave', 'bar', 'treille']) { m.client(id).statut = 'signee'; } T.ouvrir('tournee'); CL.step(5); });
  await pas('hud-volant', () => { CL.jeu.tel.fermer(); const p = CL.vehicule('tracteur').p.pos; CL.teleporter(p.x + 2.4, p.z, 0); CL.step(3); CL.agir(); CL.finirGeste(); CL.teleporter(-30, 10, Math.PI / 2); CL.ctrl.ky = -1; CL.step(60); CL.ctrl.ky = 0; CL.jeu.basculerRadio(); CL.jeu.basculerRadio(); CL.step(2); });
  await pas('pc-bureau', () => {
    const J = CL.jeu, BU = J.lieux.bureau;
    if (J.auVolant) { CL.tr.v = 0; CL.teleporter(-81.4, -59.4, Math.PI); CL.step(5); CL.agir(); CL.finirGeste(); }
    J.joueur.placer(BU.dehors.x - 0.6, BU.dehors.z, Math.PI / 2); CL.step(5); CL.agir(); CL.finirGeste(); CL.step(5);
    J.joueur.placer(BU.chaise.x + 0.5, BU.chaise.z, Math.PI / 2); CL.step(5); CL.agir(); CL.finirGeste(); CL.step(5);
    if (!J.pc.ouvert) return 'pas assis au portable';
  });
  await pas('pc-vitisoft', () => { document.querySelector('#pc [data-a="lancer:vitisoft"]').click(); CL.step(2); });
  await pas('pc-factures', () => { document.querySelector('#pc [data-a="vue:factures"]').click(); CL.step(2); });
  await pas('pc-reglement', () => { document.querySelector('#pc [data-a="ouvrirReg"]')?.click(); CL.step(2); });
  await pas('pc-navigateur', () => { document.querySelector('#pc [data-a="lancer:bureau"]').click(); CL.step(2); });
  await pas('fin', () => { document.querySelector('#pc [data-a="quitter"]')?.click(); CL.step(30); CL.jeu.finDemo(); CL.step(5); });
  await pas('nuit', () => {
    document.querySelector('#continuer').click(); CL.jeu.minutes = Math.floor(CL.jeu.minutes / 1440) * 1440 + 22 * 60; CL.finirGeste();
    const J = CL.jeu, BU = J.lieux.bureau, M = J.lieux.maison;
    if (J.dedans) { J.joueur.placer(BU.dedans ? BU.dedans.x : -73, BU.dedans ? BU.dedans.z : -61.4, 0); CL.step(5); CL.agir(); CL.finirGeste(); CL.step(5); }
    CL.teleporter(M.x + 0.6, M.z + 2.4, Math.PI); CL.step(120);
  });
  await pas('tel-phyto-saisie', () => {
    const J = CL.jeu, T = CL.traitement, tel = J.tel;
    CL.versMission2(); CL.step(300); tel.ouvrir('messages'); tel.action('fil:claire'); tel.fermer(); CL.step(30);
    const p = T.parcelles.find(x => x.id === 'perrieres'); T.prete = true; T.etape = 'traiter'; p.traitee = true; T.notifier('phyto'); CL.step(15);
    tel.ouvrir('phyto'); document.querySelector('#app [data-a="rp-nouveau"]').click(); CL.step(2);
  });
  await pas('hud-m2', () => { CL.jeu.tel.fermer(); CL.step(30); });
  await pas('tel-vcfiche', () => {
    const J = CL.jeu, H = CL.habillage, tel = J.tel;
    CL.versMission3(); CL.step(300); H.messageLu(); H.echantillon = 'depose'; H.bulletin = true; CL.step(5);
    tel.ouvrir('viticode'); document.querySelector('#app [data-a="vc-fiche"]').click(); CL.step(2);
  });
  await pas('fin-m2', () => { CL.jeu.tel.fermer(); CL.jeu.finMission2(); CL.step(5); });
}

if (scenario === 'lissage-jeu') {
  // Les écrans du jeu passés en revue (Teddy, 09/12/2026 : « repérer tous les petits détails de structures, d'incohérences
  // de jeux et de design ») : à chaque écran, ce qui se voit est contrôlé (LJ, plus bas) ; les captures (lj-*) pour l'œil.
  // La typographie se lit dans les nœuds de texte tels qu'ils s'affichent (Text.data : la lecture de textContent, elle, rend
  // des espaces ordinaires, en tête de ce fichier).
  await ev(() => {
    const vu = el => {
      if (!el.isConnected) return false;
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return false;
      for (let e = el; e && e !== document.documentElement; e = e.parentElement) { if (e.hidden) return false; const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false; }
      return true;
    };
    const nom = el => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).join('.') : '');
    const court = el => (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 50);
    window.LJ = {
      // une espace ordinaire avant « : ; ? ! », dans les guillemets, entre un nombre et ce qu'il compte, dans les milliers
      // (outils.js, typo, les rend insécables à l'affichage)
      typo() {
        const out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), RE = /\S [:;?!»]|« |\d \d{3}(?!\d)|\d [\p{L}€%]/u;
        for (let n = w.nextNode(); n; n = w.nextNode()) {
          const p = n.parentElement, m = RE.exec(n.data);
          if (m && p && !/^(STYLE|SCRIPT|TEXTAREA)$/.test(p.tagName) && vu(p)) out.push(nom(p) + ' « ' + n.data.slice(Math.max(0, m.index - 20), m.index + 8) + ' »');
        }
        return out;
      },
      // ce qui sort de son cadre en largeur (le téléphone, le portable, l'écran), sauf dans ce qui défile ou coupe exprès ;
      // le téléphone, penché à l'ordinateur, est mesuré droit
      deborde(racine, cadre) {
        const t = document.querySelector('#tel'), tr0 = t.style.transform, tn0 = t.style.transition;
        t.style.transition = 'none'; t.style.transform = 'none';
        const C = cadre.getBoundingClientRect(), out = [];
        for (const el of racine.querySelectorAll('*')) {
          if (!vu(el)) continue;
          const r = el.getBoundingClientRect();
          if (r.left >= C.left - 1 && r.right <= C.right + 1) continue;
          let coupe = false;
          for (let e = el.parentElement; e && e !== racine.parentElement; e = e.parentElement) { const s = getComputedStyle(e); if (s.overflowX !== 'visible') { const R = e.getBoundingClientRect(); if (R.left >= C.left - 1 && R.right <= C.right + 1) { coupe = true; break; } } }
          if (!coupe) out.push(nom(el) + ' [' + Math.round(r.left - C.left) + ' .. ' + Math.round(r.right - C.left) + ' sur ' + Math.round(C.width) + '] ' + court(el));
        }
        t.style.transform = tr0; t.style.transition = tn0;
        return out;
      },
      // les lignes des Réglages : le libellé et la valeur écartés (« Radio des véhicules » et « Radio Sarment »)
      reglages() {
        const out = [];
        for (const b of document.querySelectorAll('#app .reg')) { const [a, c] = b.children; if (!a || !c || !vu(c)) continue; const A = a.getBoundingClientRect(), Cc = c.getBoundingClientRect(); if (Math.min(A.bottom, Cc.bottom) - Math.max(A.top, Cc.top) > 2 && Cc.left - A.right < 8) out.push(court(a) + ' / ' + court(c) + ' (' + (Cc.left - A.right).toFixed(1) + ' px)'); }
        return out;
      },
      // les étiquettes du monde visibles : deux qui se chevauchent ; une sur le HUD du haut
      etiquettes() {
        const e = [...document.querySelectorAll('#etiquettes .etiquette')].filter(x => !x.hidden && vu(x)), out = [];
        const inter = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2;
        for (let i = 0; i < e.length; i++) for (let j = i + 1; j < e.length; j++) if (inter(e[i].getBoundingClientRect(), e[j].getBoundingClientRect())) out.push('« ' + court(e[i]) + ' » sur « ' + court(e[j]) + ' »');
        const hud = ['carte', 'obj-bloc', 'statut'].map(id => document.getElementById(id)).filter(x => x && vu(x));
        for (const x of e) if (!x.classList.contains('bulle')) for (const h of hud) if (inter(x.getBoundingClientRect(), h.getBoundingClientRect())) out.push('« ' + court(x) + ' » sur #' + h.id);
        return out;
      },
      visibles() { return [...document.querySelectorAll('#etiquettes .etiquette')].filter(x => !x.hidden && vu(x)).map(court); },
      // tout ce qu'on contrôle sur l'écran affiché
      ecran() {
        const r = [], tel = document.querySelector('#tel.ouvert #app'), pc = document.querySelector('#pc:not([hidden])');
        for (const x of LJ.typo()) r.push('typographie : ' + x);
        if (tel) { for (const x of LJ.deborde(tel, tel)) r.push('sort du téléphone : ' + x); for (const x of LJ.reglages()) r.push('Réglages collés : ' + x); }
        // à l'ordinateur, le téléphone ouvert à droite : le sous-titre à côté, pas dessous
        const st = document.querySelector('#sous-titre.vu');
        if (tel && st && innerWidth >= 820 && vu(st) && (st.textContent || '').trim()) {
          const t = document.querySelector('#tel'), tr0 = t.style.transform, tn0 = t.style.transition;
          t.style.transition = 'none'; t.style.transform = 'none';
          const A = st.getBoundingClientRect(), B = t.getBoundingClientRect();
          t.style.transform = tr0; t.style.transition = tn0;
          if (A.right > B.left + 2 && A.left < B.right && A.bottom > B.top && A.top < B.bottom) r.push('sous-titre sous le téléphone : « ' + court(st) + ' » (' + Math.round(A.right - B.left) + ' px)');
        }
        if (pc) for (const x of LJ.deborde(pc, document.documentElement)) r.push('sort de l\'écran (portable) : ' + x);
        for (const x of LJ.deborde(document.querySelector('#hud'), document.documentElement)) r.push('sort de l\'écran (HUD) : ' + x);
        for (const x of LJ.etiquettes()) r.push('étiquettes : ' + x);
        return r;
      },
    };
    window.ASSIS = () => {
      const J = CL.jeu, BU = J.lieux.bureau;
      CL.finirGeste();
      if (J.auVolant) { CL.tr.v = 0; CL.agir(); CL.finirGeste(); }
      if (!J.dedans) { J.joueur.placer(BU.dehors.x - 0.6, BU.dehors.z, Math.PI / 2); CL.step(5); CL.agir(); CL.finirGeste(); CL.step(5); }
      J.joueur.placer(BU.chaise.x + 0.5, BU.chaise.z, Math.PI / 2); CL.step(5); CL.agir(); CL.finirGeste(); CL.step(5);
      return J.pc.ouvert;
    };
    window.CLIC = s => { const e = document.querySelector('#pc ' + s); if (!e) throw new Error('absent du portable : ' + s); e.click(); CL.step(1); };
    window.TC = s => { const e = document.querySelector('#app ' + s); if (!e) throw new Error('absent du téléphone : ' + s); e.click(); CL.step(1); };
  });
  // un écran : on y va (f), on le contrôle, on le capture
  const pas = async (nom, f, ...a) => {
    const r = await ev(f, ...a).catch(e => 'interrompu : ' + e.message);
    if (r) { ok(false, nom + ' : ' + r); return; }
    // (une bannière arrive agrandie d'une fois et demie et se pose en 0,36 s, une étiquette arrive en fondu : on les attend)
    await new Promise(t => setTimeout(t, 450));
    const fautes = await ev(() => LJ.ecran());
    ok(!fautes.length, nom + (fautes.length ? ' : ' + fautes.slice(0, 6).join(' | ') + (fautes.length > 6 ? ' (et ' + (fautes.length - 6) + ' de plus)' : '') : ''));
    if (nom.startsWith('fin')) {
      await new Promise(t => setTimeout(t, 1100)); // (la carte et sa médaille arrivées)
      // une carte plus haute que l'écran : « Continuer » collé à 10 px du bas, dans son pied de bord à bord (rien du texte
      // qui défile ne passe à côté ni dessous) ; ou, s'il ne s'est pas collé, à sa place, le bas de la carte en vue
      const c = await ev(() => {
        const f = document.querySelector('#fin'), p = document.querySelector('.fin-pied'), C = document.querySelector('.carte-fin');
        if (f.scrollHeight <= f.clientHeight + 2) return null;
        f.scrollTop = 0;
        const r = p.getBoundingClientRect(), k = C.getBoundingClientRect();
        return { bas: Math.round(innerHeight - r.bottom), g: Math.round(r.left - k.left), d: Math.round(k.right - r.right), carte: Math.round(innerHeight - k.bottom) };
      });
      if (c) ok(((c.bas >= 8 && c.bas <= 12) || c.carte >= 0) && c.g <= 2 && c.d <= 2, `${nom} : la carte défile, « Continuer » à ${c.bas} px du bas (le bas de la carte à ${c.carte} px), son pied à ${c.g} et ${c.d} px des bords de la carte`);
    }
    await capture('lj-' + nom);
  };
  // la typographie elle-même (outils.js, typo) : ce qu'elle rend, et rien de plus quand on la repasse
  {
    const r = await ev(async () => {
      const p = document.createElement('p'); document.body.appendChild(p);
      const essais = [['Prévente : 4,99 € HT/mois', 'Prévente\u00a0: 4,99\u00a0€ HT/mois'], ['« Continuer » ?', '«\u00a0Continuer\u00a0»\u00a0?'], ['3 500 comptes', '3\u202f500\u00a0comptes'],
        ['à 7 h 30 ; le F-2026-0098 !', 'à 7\u00a0h\u00a030\u00a0; le F-\u20602026-\u20600098\u00a0!'], ['17:42, 12,5%', '17:42, 12,5%']];
      const out = [];
      for (const [a, b] of essais) {
        p.textContent = a; await new Promise(t => setTimeout(t, 0));
        const d1 = p.firstChild.data; p.firstChild.data = d1; await new Promise(t => setTimeout(t, 0));
        out.push([a, d1 === b && p.firstChild.data === b]);
      }
      p.remove();
      return out;
    });
    for (const [a, c] of r) ok(c, `la typographie de « ${a} » (insécables, gluon du tiret ; repassée, rien ne change)`);
  }
  await new Promise(t => setTimeout(t, 2500));
  await pas('accueil', () => { });
  await pas('aide', () => { const d = document.querySelector('#aide details') || document.querySelector('details'); if (d) d.open = true; });
  await ev(() => { const d = document.querySelector('details[open]'); if (d) d.open = false; CL.jouer(); CL.step(240); });
  // mission 1 : le HUD, le téléphone et chaque appli
  await pas('hud', () => { const M = CL.jeu.lieux.maison; CL.teleporter(M.x + 0.6, M.z + 2.4, Math.PI); CL.step(40); });
  for (const app of ['accueil', 'bureau', 'commande', 'tournee', 'viticode', 'phyto', 'messages', 'missions', 'reglages', 'credits']) await pas('tel-' + app, a => { CL.jeu.hud.vider(); CL.jeu.tel.ouvrir(a); CL.step(3); }, app);
  // (une réplique longue, le téléphone ouvert : à l'ordinateur, elle passait à moitié sous le téléphone)
  await pas('tel-sous-titre', () => { CL.jeu.hud.dire([{ qui: '', txt: 'Pour le QR code, il me faut les valeurs du labo : un échantillon à l\'œnologue d\'abord, puis la fiche dans Viticode.' }]); CL.jeu.tel.ouvrir('viticode'); CL.step(30); });
  await pas('tel-appel', () => { CL.jeu.hud.vider(); CL.step(60); CL.jeu.tel.ouvrir('bureau'); TC('[data-a="rappel:cave"]'); CL.step(200); });
  await pas('tel-commande-cave', () => { CL.step(700); });
  await pas('tel-tournee-prete', () => { const m = CL.mission; for (const id of ['cave', 'bar', 'treille']) m.client(id).statut = 'signee'; CL.jeu.tel.ouvrir('tournee'); CL.step(3); });
  // les étiquettes du monde, la balise sur le véhicule : autour du tracteur, du van et de l'enjambeur, sous le hangar
  // (une étiquette apparaît en fondu, image après image : chaque place est vue après quelques images dessinées)
  {
    await ev(() => { CL.jeu.tel.fermer(); CL.step(30); });
    const out = [], vus = new Set();
    for (const g of ['tracteur', 'van', 'enjambeur']) {
      for (const [dx, dz] of [[3.7, 0], [-3.7, 0], [0, 4], [0, -4], [2.6, 2.6]]) for (let k = 0; k < 8; k += 2) {
        await ev((g, dx, dz, k) => { const p = CL.vehicule(g).p.pos; CL.teleporter(p.x + dx, p.z + dz, k * Math.PI / 4); CL.step(36); }, g, dx, dz, k);
        await new Promise(t => setTimeout(t, 250));
        const r = await ev(() => ({ v: LJ.visibles(), e: LJ.etiquettes() }));
        for (const v of r.v) if (!/ · \d+ m$/.test(v)) vus.add(v);
        for (const x of r.e) out.push(g + ' (' + dx + ', ' + dz + ', cap ' + k + ') : ' + x);
      }
    }
    ok([...vus].some(v => v.startsWith('Monter')), 'autour des véhicules du domaine, « Monter » proposé (' + [...vus].join(', ') + ')');
    ok(!out.length, 'autour des véhicules du domaine, sous le hangar : aucune étiquette sur une autre ni sur le HUD du haut' + (out.length ? ' : ' + out.slice(0, 5).join(' | ') : ''));
  }
  // (à 3,7 m à l'est du tracteur, sous le hangar, « Monter dans l'enjambeur » : ramenée en haut de l'écran, elle couvrait
  // l'objectif)
  await pas('etiquette-enjambeur', () => { const p = CL.vehicule('tracteur').p.pos; CL.teleporter(p.x + 3.7, p.z, 0); CL.step(40); });
  // le portable du bureau du chai : le bureau de l'ordinateur, chaque vue de Vitisoft, le navigateur
  await pas('pc-bureau', () => { if (!ASSIS()) return 'pas assis au portable'; });
  await pas('pc-vitisoft', () => { CLIC('[data-a="lancer:vitisoft"]'); });
  for (const v of ['factures', 'commandes', 'drm', 'clients']) await pas('pc-' + v, v => { CLIC(`[data-a="vue:${v}"]`); }, v);
  await pas('pc-reglement', () => { CL.mission.retardataire.statut = 'depose'; CLIC('[data-a="vue:factures"]'); CLIC('[data-a="ouvrirReg"]'); });
  for (const a of ['bureau', 'viticode', 'phyto']) await pas('pc-nav-' + a, a => { CLIC(`[data-a="lancer:${a}"]`); }, a);
  await pas('fin-m1', () => { CLIC('[data-a="quitter"]'); CL.step(30); CL.jeu.finDemo(); CL.step(5); });
  // mission 2 : le registre, la saisie en cinq écrans, l'export
  // (levé du portable, sorti du bureau du chai : sinon la caméra de la pièce resterait, le joueur dans la cour)
  await pas('m2-hud', () => {
    document.querySelector('#continuer').click(); CL.step(5);
    const J = CL.jeu, BU = J.lieux.bureau;
    if (J.dedans) { J.joueur.placer(BU.dedans.x + 0.3, BU.dedans.z, -Math.PI / 2); CL.step(5); CL.agir(); CL.finirGeste(); CL.step(5); }
    if (J.dedans) return 'toujours au bureau du chai';
    CL.versMission2(); CL.step(300);
  });
  await pas('m2-claire', () => { CL.jeu.tel.ouvrir('messages'); CL.jeu.tel.action('fil:claire'); CL.step(2); });
  await pas('m2-phyto', () => { const T = CL.traitement, p = T.parcelles.find(x => x.id === 'perrieres'); T.prete = true; T.etape = 'traiter'; p.traitee = true; T.notifier('phyto'); CL.step(15); CL.jeu.tel.ouvrir('phyto'); CL.step(2); });
  await pas('m2-phytoP', () => { TC('[data-a="rp-nouveau"]'); });
  await pas('m2-phytoD', () => { TC('[data-a="rp-cocher:perrieres"]'); TC('[data-a="rp-suite"]'); });
  await pas('m2-phytoS', () => { for (let i = 0; i < 3; i++) TC('[data-a="rp-dose:cuivre:1"]'); TC('[data-a="rp-suite"]'); });
  await pas('m2-phytoC', () => { TC('[data-a="rp-suite"]'); });
  await pas('m2-phytoR', () => { TC('[data-a="rp-cible:Mildiou"]'); TC('[data-a="rp-suite"]'); });
  await pas('m2-registre', () => { TC('[data-a="rp-enregistrer"]'); CL.step(3); });
  await pas('m2-export', () => { TC('[data-a="rp-export"]'); });
  await pas('fin-m2', () => { CL.jeu.tel.fermer(); CL.jeu.finMission2(); CL.step(5); });
  // mission 3 : les messages, la fiche Viticode, le QR code, le test, la personnalisation, l'envoi
  await pas('m3-hud', () => { document.querySelector('#continuer').click(); CL.versMission3(); CL.step(300); });
  await pas('m3-labo', () => { const H = CL.habillage; H.messageLu(); H.echantillon = 'depose'; H.bulletin = true; CL.step(5); CL.jeu.tel.ouvrir('messages'); CL.jeu.tel.action('fil:labo'); });
  await pas('m3-imprimerie', () => { CL.jeu.tel.ouvrir('messages'); CL.jeu.tel.action('fil:imprimerie'); });
  await pas('m3-fiche', () => { CL.jeu.tel.ouvrir('viticode'); TC('[data-a="vc-fiche"]'); });
  await pas('m3-fiche-remplie', () => {
    for (const k of ['nom', 'millesime', 'appellation', 'lot']) TC(`[data-a="vc-remplir:${k}"]`);
    TC('[data-a="vc-couleur:Rouge"]'); for (let i = 0; i < 4; i++) TC('[data-a="vc-degre:1"]');
    TC('[data-a="vc-ingr:raisins"]'); TC('[data-a="vc-bio"]'); TC('[data-a="vc-ingr:sulfites"]');
    for (let i = 0; i < 8; i++) TC('[data-a="vc-val:glucides:1"]');
    for (let i = 0; i < 2; i++) TC('[data-a="vc-val:sucres:1"]');
    TC('[data-a="vc-label:Bio"]'); TC('[data-a="vc-calculer"]'); document.querySelector('#app').scrollTop = 99999;
  });
  await pas('m3-qr', () => { TC('[data-a="vc-publier"]'); });
  await pas('m3-test', () => { TC('[data-a="vc-tester"]'); TC('[data-a="vc-age:oui"]'); });
  await pas('m3-langues', () => { TC('[data-a="vc-langues"]'); });
  await pas('m3-perso', () => { TC('[data-a="vc-lg:de"]'); TC('[data-a="vc-fermer-test"]'); TC('[data-a="vc-telecharger"]'); });
  await pas('m3-partage', () => { TC('[data-a="vc-dl"]'); });
  await pas('m3-envoye', () => { TC('[data-a="vc-envoyer"]'); CL.step(5); });
  await pas('fin-m3', () => { CL.jeu.tel.fermer(); CL.jeu.finMission3(); CL.step(5); });
  if (erreurs.length) console.log('(lissage-jeu : ' + erreurs.length + ' écart(s) relevé(s))');
}

if (scenario === 'marchejoueur') {
  // La démarche du joueur dans le jeu (Teddy, 28/11/2026 : « il fait des fentes avant, c'est pas jouable ») : au clavier
  // (1,6 m/s), au doigt (2,6 m/s : le petit trot), en courant (Maj), en tournant, en s'arrêtant, en montant la route du
  // château ; vu de côté (la caméra suit, devancée de ce que le joueur parcourt avant la capture). Aucune erreur attendue.
  await ev(() => { CL.jouer(); CL.step(30); for (const w of CL.voitures()) w.x = w.sens > 0 ? -330 : 330; CL.teleporter(-10, 9.6, Math.PI / 2); CL.step(5); });
  const suite = async (nom, n, regle) => {
    for (let i = 0; i < n; i++) {
      await ev(regle => {
        const ct = CL.ctrl; (new Function('ct', 'CL', regle))(ct, CL); CL.step(4);
        const j = CL.joueur, h = j.hv, v = Math.max(0, j.vr) * 0.3, fx = Math.sin(h), fz = Math.cos(h);
        const x = j.pos.x + fx * v, z = j.pos.z + fz * v, y = j.pos.y;
        CL.photo(x + Math.cos(h) * 3.4 + fx * 0.4, y + 1.05, z - Math.sin(h) * 3.4 + fz * 0.4, x, y + 0.85, z);
      }, i === 0 ? regle : '');
      await capture(`${nom}-${i}`);
    }
  };
  await suite('clavier', 6, 'ct.clav.courir = false; ct.kx = 0; ct.ky = -1;');
  await suite('arret', 4, 'ct.ky = 0;');
  await suite('doigt', 6, 'ct.id = 1; ct.jx = 0; ct.jy = -0.5;');
  await suite('course', 6, 'ct.id = null; ct.jx = 0; ct.jy = 0; ct.ky = -1; ct.clav.courir = true;');
  await suite('arret-course', 5, 'ct.ky = 0; ct.clav.courir = false;');
  await suite('virage', 5, 'ct.ky = -1; ct.kx = 1;');
  await suite('arret2', 3, 'ct.ky = 0; ct.kx = 0;');
  // la route du château (une pente de 11 %)
  await ev(() => { CL.photo(); const R = CL.relief.ROUTE, i = Math.floor(R.n * 0.4), h = Math.atan2(R.x[i + 1] - R.x[i], R.z[i + 1] - R.z[i]); CL.teleporter(R.x[i], R.z[i], h); CL.step(5); });
  await suite('pente', 5, 'ct.ky = -1;');
  await ev(() => { const ct = CL.ctrl; ct.ky = 0; ct.kx = 0; CL.photo(); CL.step(5); });
}

if (scenario === 'course') {
  // Le personnage qui court (Teddy, 09/12/2026 : « le personnage qui tremble quand on court »), image par image, par le vrai
  // chemin des entrées : au doigt (3 et 3,4 m/s : le trot ; force 0,65 et 0,8), en courant au clavier (Maj, 5,6 m/s), à la
  // marche au clavier (1,6 m/s, pour voir qu'elle n'a pas bougé), sur la départementale, à 60 images/s, à 120, et à des
  // images irrégulières (17 et 33 ms ; la suite 8, 17, 17, 33, 17, 8, 17, 25 ms). On mesure la hauteur du bassin (os) :
  // son amplitude, sa vitesse verticale et ce qu'elle saute d'une image à l'autre (la foulée lâchait le bassin d'un coup :
  // de 2,6 à 3,8 m/s d'une image à l'autre, à chaque pas) ; à l'écran (la caméra du jeu), la seconde différence du bassin
  // et de la tête (pixels). Puis courir contre un mur, le manche tenu 4 s : un seul recul (il en refaisait un toutes les
  // 0,6 s), et il ne court pas sur place ; courir contre le tracteur garé : dessiné là où il est (il l'était dans le
  // tracteur, repoussé après coup), sans courir sur place. Des captures de côté, une foulée image par image (5,6 m/s).
  // (HTML= une autre page construite : la même mesure sur la version d'avant.)
  // (la départementale dégagée : ni voitures, ni cars de la ligne 12 ; l'un d'eux sur le chemin du joueur l'arrête, et sa
  // foulée avec : la vitesse réelle la plus basse de chaque essai est notée)
  await ev(() => {
    CL.jouer(); CL.step(30); window.requestAnimationFrame = () => 0;
    for (const w of CL.voitures()) w.x = w.sens > 0 ? -330 : 330;
    for (const car of CL.quartier.cars) { car.absent(); car.attente = 1e9; }
  });
  const ENTREES = {
    marche: "ct.touches.add('h'); ct.clav.courir = false; ct.majClavier();",
    trot: 'ct.id = 1; ct.jx = 0; ct.jy = -0.65;',
    trot2: 'ct.id = 1; ct.jx = 0; ct.jy = -0.8;',
    course: "ct.touches.add('h'); ct.clav.courir = true; ct.majClavier();",
  };
  const CADENCES = { '60': [1000 / 60], '120': [1000 / 120], '17/33': [1000 / 60, 1000 / 30], 'irr': [8.3, 16.7, 16.6, 33.3, 16.7, 8.4, 16.7, 25] };
  const mesurer = (entree, dts) => ev((entree, dts) => {
    const ct = CL.ctrl, j = CL.joueur, cam = CL.camera, V3 = cam.position.constructor, v = new V3();
    ct.touches.clear(); ct.clav.courir = false; ct.id = null; ct.jx = ct.jy = 0; ct.majClavier();
    for (const w of CL.voitures()) w.x = w.sens > 0 ? -330 : 330; // (elles reviennent : à chaque essai, au loin)
    CL.photo(); CL.teleporter(-60, 9.6, Math.PI / 2); CL.step(5);
    (new Function('ct', 'CL', entree))(ct, CL);
    CL.step(90);
    const yb = [], dt = [], sb = [], st = [], vs = [];
    const ecran = p => { v.copy(p).project(cam); return (1 - v.y) / 2 * innerHeight; };
    for (let i = 0; i < 240; i++) {
      const d = dts[i % dts.length] / 1000;
      CL.step(1, d);
      cam.updateMatrixWorld(); j.m.groupe.updateMatrixWorld(true);
      j.m.os[0].getWorldPosition(v); yb.push(v.y); sb.push(ecran(v));
      j.m.os[3].getWorldPosition(v); st.push(ecran(v));
      dt.push(d); vs.push(j.vr);
    }
    ct.touches.clear(); ct.clav.courir = false; ct.id = null; ct.jx = ct.jy = 0; ct.majClavier(); CL.step(30);
    let saut = 0, vmax = 0, ymin = 1e9, ymax = -1e9, prec = null;
    for (let i = 1; i < yb.length; i++) {
      const w = (yb[i] - yb[i - 1]) / dt[i];
      vmax = Math.max(vmax, Math.abs(w)); if (prec !== null) saut = Math.max(saut, Math.abs(w - prec)); prec = w;
      ymin = Math.min(ymin, yb[i]); ymax = Math.max(ymax, yb[i]);
    }
    const d2 = a => { let s = 0, m = 0; for (let i = 1; i < a.length - 1; i++) { const x = a[i + 1] - 2 * a[i] + a[i - 1]; s += x * x; m = Math.max(m, Math.abs(x)); } return [Math.sqrt(s / (a.length - 2)), m]; };
    return { saut, vmax, amp: ymax - ymin, sb: d2(sb), st: d2(st), v: vs.reduce((s, x) => s + x, 0) / vs.length, vmin: Math.min(...vs) };
  }, entree, dts);
  const res = {};
  for (const [nom, entree] of Object.entries(ENTREES)) for (const [cad, dts] of Object.entries(CADENCES)) {
    if (nom === 'marche' && cad !== '60') continue;
    const r = res[nom + ' ' + cad] = await mesurer(entree, dts);
    console.log(`${(nom + ' ' + cad).padEnd(14)} ${r.v.toFixed(2)} m/s (au moins ${r.vmin.toFixed(2)}) : bassin ${(r.amp * 100).toFixed(1)} cm, vitesse verticale ${r.vmax.toFixed(2)} m/s, saut d'une image à l'autre ${r.saut.toFixed(2)} m/s ; à l'écran (seconde différence, px) bassin ${r.sb[0].toFixed(2)} / ${r.sb[1].toFixed(1)}, tête ${r.st[0].toFixed(2)} / ${r.st[1].toFixed(1)}`);
  }
  // (une foulée sans à-coup : à 60 images/s, une vitesse verticale qui ne saute pas de plus de 1 m/s d'une image à l'autre ;
  // aux images irrégulières, où une image de 33 ms en double l'écart, 1,6 m/s ; avant : 1,7 à 3,8 m/s)
  for (const nom of ['trot', 'trot2', 'course']) {
    ok(res[nom + ' 60'].saut < 1 && res[nom + ' 120'].saut < 1, `${nom} : le bassin ne saute pas d'une image à l'autre (60 et 120 images/s : ${res[nom + ' 60'].saut.toFixed(2)} et ${res[nom + ' 120'].saut.toFixed(2)} m/s)`);
    ok(res[nom + ' 17/33'].saut < 1.6 && res[nom + ' irr'].saut < 1.6, `${nom} : ni aux images irrégulières (${res[nom + ' 17/33'].saut.toFixed(2)} et ${res[nom + ' irr'].saut.toFixed(2)} m/s)`);
    ok(res[nom + ' 60'].amp > 0.02 && res[nom + ' 60'].amp < 0.07, `${nom} : le bassin monte et descend encore (${(res[nom + ' 60'].amp * 100).toFixed(1)} cm)`);
  }
  // contre un mur (le nord de la cour du domaine), le manche tenu 4 s
  const mur = await ev(() => {
    const ct = CL.ctrl, j = CL.joueur;
    CL.photo(); CL.teleporter(-100, -36, Math.PI); CL.step(5);
    ct.touches.add('h'); ct.clav.courir = true; ct.majClavier();
    let chocs = 0, avant = 0, va = 0, n = 0;
    for (let i = 0; i < 300; i++) { CL.step(1); if (j.choc > avant) chocs++; avant = j.choc; if (i >= 180) { va = Math.max(va, j.anim.va); n++; } }
    ct.touches.clear(); ct.clav.courir = false; ct.majClavier(); CL.step(30);
    return { chocs, va, x: j.pos.x, z: j.pos.z };
  });
  console.log(`mur : ${mur.chocs} recul(s) en 5 s, arrêté en (${mur.x.toFixed(1)}, ${mur.z.toFixed(1)}), allure de l'animation au plus ${mur.va.toFixed(2)} m/s`);
  ok(mur.chocs === 1, `contre un mur, le manche tenu : un seul recul (${mur.chocs})`);
  ok(mur.va < 0.5, `bloqué contre le mur, il ne court pas sur place (${mur.va.toFixed(2)} m/s)`);
  // contre le tracteur garé, posé en travers de la départementale
  const trac = await ev(() => {
    const ct = CL.ctrl, j = CL.joueur, e = CL.vehicule('tracteur').p;
    window.__trac = [e.pos.x, e.pos.z, e.h]; e.placer(-20, 9.6, 0); CL.photo(); CL.teleporter(-27, 9.6, Math.PI / 2); CL.step(5);
    ct.touches.add('h'); ct.clav.courir = true; ct.majClavier();
    let ecart = 0, dedans = 0, va = 0;
    for (let i = 0; i < 180; i++) {
      CL.step(1);
      const g = j.m.groupe.position; ecart = Math.max(ecart, Math.hypot(g.x - j.pos.x, g.z - j.pos.z));
      const ax = Math.sin(e.h), az = Math.cos(e.h);
      for (const off of e.d.off) dedans = Math.max(dedans, e.d.r + j.r - Math.hypot(g.x - e.pos.x - ax * off, g.z - e.pos.z - az * off));
      if (i >= 120) va = Math.max(va, j.anim.va);
    }
    ct.touches.clear(); ct.clav.courir = false; ct.majClavier(); CL.step(30);
    return { ecart, dedans, va };
  });
  console.log(`tracteur : dessiné à ${(trac.ecart * 1000).toFixed(1)} mm de là où il est, au plus ${(trac.dedans * 100).toFixed(1)} cm dans le tracteur, allure de l'animation au plus ${trac.va.toFixed(2)} m/s`);
  ok(trac.ecart < 0.001 && trac.dedans < 0.01, 'contre le tracteur : dessiné là où il est, pas dedans');
  ok(trac.va < 0.5, `contre le tracteur : il ne court pas sur place (${trac.va.toFixed(2)} m/s)`);
  // une foulée vue de côté, image par image (la caméra suit en x)
  await ev(() => {
    const ct = CL.ctrl; CL.jeu.minutes = 12 * 60; CL.vehicule('tracteur').p.placer(...window.__trac);
    CL.photo(); CL.teleporter(-60, 9.6, Math.PI / 2); CL.step(5);
    ct.touches.add('h'); ct.clav.courir = true; ct.majClavier(); CL.step(90);
  });
  for (let i = 0; i < 12; i++) {
    // (la boucle du jeu est arrêtée pour ces essais : l'image est rendue ici)
    await ev(() => { CL.step(1); const j = CL.joueur, x = j.pos.x, y = j.pos.y, z = j.pos.z; CL.photo(x, y + 1.0, z + 4.2, x, y + 0.9, z); CL.renderer.render(CL.scene, CL.camera); });
    await capture(`foulee-${i}`);
  }
  await ev(() => { const ct = CL.ctrl; ct.touches.clear(); ct.clav.courir = false; ct.majClavier(); CL.photo(); CL.step(5); });
}

if (scenario === 'photo') {
  await ev(() => { CL.jouer(); CL.step(30); });
  const vues = {
    domaine: [-84, 4, -36, -99, 1.5, -58], route: [-20, 3.2, 13, 40, 3, 8], bourg: [10, 3.2, 13, 60, 3, 6],
    place: [88, 4.5, -30, 82, 3, -66], vignes: [-118, 3, 22, -140, 1, 60],
  };
  for (const [nom, v] of Object.entries(vues)) { await ev(v => { CL.photo(...v); CL.step(2); }, v); await capture(nom); }
  await ev(() => { const j = CL.joueur; j.placer(-96, -47, 0.5); CL.step(2); CL.photo(j.pos.x + 1.2, 1.75, j.pos.z + 2.4, j.pos.x, 1.15, j.pos.z); });
  await capture('personnage');
  await ev(() => { CL.photo(); { const p = CL.vehicule('tracteur').p.pos; CL.teleporter(p.x + 2.2, p.z, 0); } CL.step(3); CL.agir(); CL.finirGeste(); CL.teleporter(-30, 10, Math.PI / 2); CL.ctrl.ky = -1; CL.step(90); CL.ctrl.ky = 0; });
  await capture('conduite');
}

if (scenario === 'scintille') {
  // Les scintillements quand on conduit (Teddy, 09/12/2026 : « je vois par exemple des sintillements quand on conduit »).
  // 1. L'ombre n'a jamais une image de retard sur ce qui roule : le van à 15 m/s sur la départementale, au palier moyen (à
  //    l'arrêt, la carte d'ombre n'y est refaite qu'une image sur deux), chaque image rendue comparée à la même avec la carte
  //    refaite pour elle (avant : une image sur deux, 1 % de l'image, autour du van, à plus de 8 niveaux).
  // 2. Ce qui scintille encore quand l'image glisse d'une fraction de pixel : au palier haut, derrière le van, la caméra
  //    décalée de 4 x 4 quarts de pixel (setViewOffset) ; entrelacées, les 16 images donnent l'image 4 fois plus fine, sa
  //    moyenne sur chaque pixel décalé est l'image parfaitement filtrée ; l'écart de l'image rendue à celle-là, d'une phase à
  //    l'autre (son écart type, en niveaux de luminance sur 255), est ce qui scintille. Une carte par vue (rouge : ce qui
  //    scintille). Le seuil (domaine, sans circulation) n'est vérifié qu'à 1280 x 800 sans anticrénelage (AA=0 : un Mac à
  //    écran haute densité) : 2,15 avant le 09/12/2026, 1,88 après.
  const { writeFile } = await import('node:fs/promises');
  await page.waitForFunction(() => CL.mesures && CL.mesures.pret, { timeout: 240000, polling: 50 });
  await ev(() => { CL.jouer(); CL.step(30); });
  ok(await ev(() => { CL.step(5); return CL.remonter('van'); }), 'au volant du van');
  // 1. l'ombre au palier moyen, en roulant
  await ev(() => { CL.palier('moyen'); CL.jeu.minutes = 960; CL.teleporter(-120, 11.7, Math.PI / 2); CL.step(30); CL.ctrl.ky = -1; for (let i = 0; i < 400 && CL.tr.v < 15; i++) CL.step(1); });
  const ombre = await ev(() => {
    const R = CL.renderer, gl = R.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, n = W * H, res = [];
    const lire = () => { R.render(CL.scene, CL.camera); const b = new Uint8Array(n * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, b); return b; };
    for (let i = 0; i < 6; i++) {
      CL.ctrl.ky = -0.35; CL.step(1);
      const a = lire(), S = CL.monde.soleil, c = S.shadow.camera; R.shadowMap.needsUpdate = true; CL.monde.ombres(S.target.position, c.right, c.top);
      const b = lire();
      let s = 0, n8 = 0; for (let p = 0; p < n; p++) { const d = Math.abs(a[p * 4] - b[p * 4]) + Math.abs(a[p * 4 + 1] - b[p * 4 + 1]) + Math.abs(a[p * 4 + 2] - b[p * 4 + 2]); s += d; if (d > 24) n8++; }
      res.push({ moy: s / n / 3, n8: n8 / n * 100 });
    }
    CL.ctrl.ky = 0;
    return { v: CL.tr.v, q: CL.qualite.nom, pas: CL.qualite.ombrePas, res };
  });
  console.log(`  palier ${ombre.q} (carte refaite une image sur ${ombre.pas} à l'arrêt), ${ombre.v.toFixed(1)} m/s : ` + ombre.res.map(r => `${r.moy.toFixed(3)} (${r.n8.toFixed(2)} %)`).join(', '));
  ok(ombre.res.every(r => r.moy < 0.05 && r.n8 < 0.05), 'en roulant, l\'ombre est celle de l\'image (écart à la carte refaite : moins de 0,05 niveau, moins de 0,05 % des pixels à plus de 8)');
  // 2. ce qui scintille, au palier haut
  await ev(() => { CL.palier('haut'); CL.step(5); });
  const AA = await ev(() => CL.renderer.getContext().getContextAttributes().antialias);
  for (const [nom, x, z, h, min] of [['domaine', -95, -30, Math.PI, 720], ['route', -30, 10.5, Math.PI / 2, 720], ['bourg', 62, 10.5, Math.PI / 2, 720], ['route-soir', -30, 10.5, Math.PI / 2, 1060]]) {
    const r = await ev((x, z, h, min) => {
      CL.jeu.minutes = min; CL.teleporter(x, z, h); CL.step(120);
      const R = CL.renderer, gl = R.getContext(), cam = CL.camera, sc = CL.scene;
      const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, k = 1 / R.getPixelRatio(), cw = W * k, ch = H * k, n = W * H, buf = new Uint8Array(n * 4);
      const rendu = (dx, dy) => { cam.setViewOffset(cw, ch, dx * k, dy * k, cw, ch); R.render(sc, cam); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, buf); const l = new Uint8Array(n); for (let i = 0, j = 0; i < n; i++, j += 4) l[i] = (0.2126 * buf[j] + 0.7152 * buf[j + 1] + 0.0722 * buf[j + 2] + 0.5) | 0; return l; };
      const J = [];
      for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) J[b * 4 + a] = rendu(a / 4, b / 4);
      // (le sens des décalages dans le tampon : un pixel entier, vers la droite ou la gauche, le haut ou le bas)
      const X1 = rendu(1, 0), Y1 = rendu(0, 1); cam.clearViewOffset();
      const ecart = (A, B, d) => { let s = 0; for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) { const p = y * W + x; s += Math.abs(A[p] - B[p + d]); } return s; };
      const sx = ecart(X1, J[0], 1) < ecart(X1, J[0], -1) ? 1 : -1, sy = ecart(Y1, J[0], W) < ecart(Y1, J[0], -W) ? 1 : -1;
      const fl = new Float32Array(n);
      for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
        const p = y * W + x;
        let s1 = 0, s2 = 0;
        for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) {
          // (le pixel centré sur l'échantillon : 5 x 5 points, de -2 à +2 quarts, ceux du bord comptés pour moitié)
          let m = 0;
          for (let j = 0; j < 5; j++) { const bb = b + j + 2, jb = (bb & 3) * 4, py = (y + sy * ((bb >> 2) - 1)) * W, wj = j === 0 || j === 4 ? 0.5 : 1; for (let i = 0; i < 5; i++) { const aa = a + i + 2; m += wj * (i === 0 || i === 4 ? 0.5 : 1) * J[jb + (aa & 3)][py + x + sx * ((aa >> 2) - 1)]; } }
          const e = J[b * 4 + a][p] - m / 16; s1 += e; s2 += e * e;
        }
        fl[p] = Math.sqrt(Math.max(s2 / 16 - (s1 / 16) * (s1 / 16), 0));
      }
      let som = 0, n10 = 0; for (let p = 0; p < n; p++) { som += fl[p]; if (fl[p] > 10) n10++; }
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c2 = cv.getContext('2d'), im = c2.createImageData(W, H);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const s = (H - 1 - y) * W + x, d = y * W + x, g = J[0][s] * 0.35, t = Math.min(1, fl[s] / 16);
        im.data[d * 4] = g + (255 - g) * t; im.data[d * 4 + 1] = g * (1 - t); im.data[d * 4 + 2] = g * (1 - t); im.data[d * 4 + 3] = 255;
      }
      c2.putImageData(im, 0, 0);
      return { moy: som / n, n10: n10 / n * 100, w: W, carte: cv.toDataURL('image/png') };
    }, x, z, h, min);
    await writeFile(join(sortie, 'scintille-' + nom + '.png'), Buffer.from(r.carte.split(',')[1], 'base64'));
    console.log(`  ${nom.padEnd(10)} scintillement ${r.moy.toFixed(3)}, ${r.n10.toFixed(2)} % des pixels à plus de 10 niveaux (${r.w} px, anticrénelage ${AA ? 'oui' : 'non'}) ; carte : essais/${dossier}/scintille-${nom}.png`);
    if (nom === 'domaine' && r.w === 1280 && !AA) ok(r.moy < 2, `domaine, au palier haut sans anticrénelage : scintillement ${r.moy.toFixed(2)} (2,15 avant le 09/12/2026, 1,88 après ; moins de 2)`);
  }
  await capture('scintille');
}

if (scenario === 'engins') {
  // Les véhicules de près (design) : chacun posé sur le lot à vendre de la zone d'activités (à plat, dégagé), vu de trois
  // quarts avant, de profil, de trois quarts arrière et de près, de jour ; les voitures de chaque silhouette ; le camion de
  // la tonnellerie ; la circulation au bourg et au château ; la nuit, les phares. Mesures : triangles et appels de dessin par
  // véhicule. ENGINS=van,citadine : seulement ceux-là.
  const seul = process.env.ENGINS ? process.env.ENGINS.split(',') : null, veut = n => !seul || seul.includes(n);
  const S = [194, -30]; // le studio
  await ev(() => { CL.jouer(); CL.step(60); CL.jeu.minutes = 12 * 60; CL.step(5); });
  await new Promise(r => setTimeout(r, 1500));
  // ce que coûte un objet : triangles (visibles) et appels de dessin
  const cout = () => ev(nom => {
    const o = window.__obj; let tri = 0, appels = 0;
    o.traverse(m => {
      if (!m.isMesh || !m.visible) return;
      let p = m.parent; while (p && p !== o) { if (!p.visible) return; p = p.parent; }
      const g = m.geometry, n = g.index ? Math.min(g.index.count, g.drawRange.count) : Math.min(g.attributes.position.count, g.drawRange.count);
      tri += (n / 3) * (m.isInstancedMesh ? m.count : 1); appels++;
    });
    return `${nom} : ${Math.round(tri)} triangles, ${appels} appels de dessin`;
  }, '');
  // vues autour d'un objet posé en (x, z), cap h ; L : sa longueur, H : sa hauteur
  const vues = async (nom, L, H) => {
    const V = { avant: [0.8, 0.45, 0.9], profil: [1, 0.3, 0], arriere: [-0.8, 0.45, -0.9], pres: [0.55, 0.35, 0.55], face: [0.12, 0.12, 1], dos: [-0.12, 0.16, -1] };
    for (const [k, [a, b, c]] of Object.entries(V)) {
      await ev((a, b, c, L, H, k) => {
        const g = window.__obj, h = g.rotation.y, x = g.position.x, z = g.position.z, y = g.position.y, d = k === 'pres' ? L * 0.75 + 1 : k === 'face' || k === 'dos' ? L * 0.55 + 1.6 : L * 1.15 + 2.2;
        // (a : vers l'avant, c : sur le côté gauche ; dans le repère du véhicule)
        const fx = Math.sin(h), fz = Math.cos(h), lx = Math.cos(h), lz = -Math.sin(h);
        const ex = (fx * c + lx * a), ez = (fz * c + lz * a), n = Math.hypot(ex, ez) || 1;
        const px = x + ex / n * d, pz = z + ez / n * d, py = y + H * 0.5 + b * d;
        const vx = k === 'pres' ? x + fx * L * 0.3 : x, vz = k === 'pres' ? z + fz * L * 0.3 : z;
        CL.photo(px, py, pz, vx, y + H * 0.4, vz); CL.step(2);
      }, a, b, c, L, H, k);
      await capture(nom + '-' + k);
    }
  };
  const vehicules = [['tracteur', 4.6, 3.2], ['van', 4.8, 2.0], ['enjambeur', 4.8, 4.4]];
  for (const [genre, L, H] of vehicules) {
    if (!veut(genre)) continue;
    await ev((genre, S) => { const v = CL.vehicule(genre); v.p.placer(S[0], S[1], 0.6); CL.step(3); window.__obj = v.m.groupe; CL.teleporter(S[0] + 12, S[1] + 12, 0); CL.step(3); }, genre, S);
    console.log(await cout().then(t => t.replace(/^ :/, genre + ' :')));
    await vues(genre, L, H);
    await ev((genre) => { const v = CL.vehicule(genre); v.p.placer(-200 - Math.random() * 20, -150, 0); CL.step(2); }, genre);
  }
  // ce que coûtent les voitures en jeu (ENGINS=mesure) : au palier moyen, au bourg et sur la départementale (la
  // circulation), au château (ses voitures garées, ses deux voitures qui montent) ; trois mesures par endroit, la médiane
  if (seul && seul.includes('mesure')) {
    // fabriquer une voiture (une couleur jamais vue : rien en cache), en jeu : 24 voitures, le temps de chacune
    console.log('mesure fabrication : ' + await ev(() => {
      const t = [];
      for (let k = 0; k < 24; k++) { const c = '#' + (0x102030 + k * 0x050709).toString(16).padStart(6, '0'), a = performance.now(); const m = CL.village.c.voiture(c); t.push(performance.now() - a); m.parent.remove(m); }
      t.sort((a, b) => a - b);
      return `médiane ${t[12].toFixed(2)} ms par voiture, la plus longue ${t[23].toFixed(2)} ms`;
    }));
    await ev(() => { CL.palier('moyen'); CL.step(5); });
    for (const [nom, x, z, h] of [['bourg', 60, 10, Math.PI / 2], ['route', -30, 10, Math.PI / 2], ['château', null, null, 0]]) {
      const res = [];
      for (let k = 0; k < 3; k++) res.push(await ev((x, z, h) => {
        if (x === null) { const g = CL.GAREES.find(g => g.m.position.y > 20); x = g.x + 6; z = g.z + 6; h = Math.atan2(-6, -6); }
        CL.teleporter(x, z, h); CL.step(120); CL.bench(20); return CL.bench(120);
      }, x, z, h));
      const ms = res.map(r => parseFloat(r)).sort((a, b) => a - b)[1];
      console.log(`mesure ${nom.padEnd(8)} médiane ${ms.toFixed(2)} ms ; ${res.map(r => r.split(', qualité')[0]).join(' | ')}`);
    }
  }
  // monter et descendre (ENGINS=montee) : le personnage à gauche du véhicule, agir ; captures pendant la montée, assis,
  // pendant la descente ; caméra fixe de trois quarts à gauche
  if (seul && seul.includes('montee')) for (const genre of ['tracteur', 'van', 'enjambeur']) {
    if (seul.length > 1 && !seul.includes(genre)) continue;
    const pose = await ev((genre, S) => {
      const v = CL.vehicule(genre); v.p.placer(S[0], S[1], 0.6); CL.step(3);
      const h = v.p.h, lx = Math.cos(h), lz = -Math.sin(h), fx = Math.sin(h), fz = Math.cos(h);
      const loc = (x, z) => [S[0] + x * lx + z * fx, S[1] + x * lz + z * fz];
      const [px, pz] = loc(1.7, genre === 'enjambeur' ? -0.4 : 0.1);
      CL.joueur.placer(px, pz, h - Math.PI / 2); CL.step(3);
      const [cx, cz] = loc(4.2, 2.6), [tx, tz] = loc(0.6, 0);
      window.__cam = [cx, genre === 'enjambeur' ? 3.4 : 2.2, cz, tx, genre === 'enjambeur' ? 2.2 : 1.1, tz];
      CL.photo(...window.__cam); CL.agir(); CL.step(1);
      return CL.jeu.auVolant;
    }, genre, S);
    for (let i = 0; i < 4; i++) { await ev(i => { CL.step(i === 0 ? 14 : 22); CL.photo(...window.__cam); }, i); await capture(`montee-${genre}-${i}`); }
    await ev(() => { CL.finirGeste(); CL.step(10); CL.photo(...window.__cam); });
    const assis = await ev(() => CL.jeu.auVolant);
    await capture(`montee-${genre}-assis`);
    await ev(() => { CL.agir(); CL.step(30); CL.photo(...window.__cam); }); await capture(`montee-${genre}-descente`);
    await ev(() => { CL.finirGeste(); CL.step(5); });
    console.log(`${genre} : au volant ${assis ? 'oui' : 'NON'}${pose ? ' (déjà avant)' : ''}, traversées ${await ev(() => CL.traversees)}`);
    await ev(genre => { CL.photo(); const v = CL.vehicule(genre); v.p.placer(-200 - Math.random() * 20, -150, 0); CL.step(2); }, genre);
  }
  // le tracteur en jeu (ENGINS=jeu ; Teddy, 01/12/2026 : « on veut un gros tracteur de compet ») : à côté du van et du
  // personnage (l'échelle), au volant derrière lui sur la départementale (la caméra qui le suit), la remorque attelée, dans
  // sa travée du hangar, au chai (la grande porte), la nuit (phares, feux, gyrophare)
  if (seul && seul.includes('jeu')) {
    const T = await ev(() => { const v = CL.vehicule('tracteur'); return [v.p.pos.x, v.p.pos.z, v.p.h]; });
    await ev(S => {
      const t = CL.vehicule('tracteur'), v = CL.vehicule('van');
      t.p.placer(S[0], S[1], 0.6); v.p.placer(S[0] + Math.cos(0.6) * 3.6, S[1] - Math.sin(0.6) * 3.6, 0.6);
      CL.joueur.placer(S[0] - Math.cos(0.6) * 2.2 + Math.sin(0.6) * 0.5, S[1] + Math.sin(0.6) * 2.2 + Math.cos(0.6) * 0.5, 0.6 - Math.PI / 2); CL.step(4);
      CL.photo(S[0] + Math.sin(0.6) * 9 - Math.cos(0.6) * 6, 2.6, S[1] + Math.cos(0.6) * 9 + Math.sin(0.6) * 6, S[0] + Math.cos(0.6) * 0.8, 1.3, S[1] - Math.sin(0.6) * 0.8); CL.step(2);
    }, S);
    await capture('jeu-echelle');
    await ev(S => { CL.photo(S[0] + Math.cos(0.6) * 12, 2.0, S[1] - Math.sin(0.6) * 12, S[0], 1.4, S[1]); CL.step(2); }, S); await capture('jeu-cote-van');
    await ev(S => { const v = CL.vehicule('van'), L = CL.jeu.lieux.van; v.p.placer(L.x, L.z, L.h); CL.photo(); CL.step(2); }, S);
    // au volant, sur la départementale, vers l'est : la caméra qui le suit
    const pret = await ev(() => {
      for (const w of CL.voitures()) w.x = w.sens > 0 ? 330 : -330;
      CL.vehicule('tracteur').p.placer(-40, 8.4, Math.PI / 2); CL.step(2);
      const ok = CL.remonter('tracteur'); CL.tr.placer(-40, 8.4, Math.PI / 2); CL.step(30);
      CL.ctrl.ky = -1; CL.step(150); return ok;
    });
    console.log('au volant du tracteur : ' + (pret ? 'oui' : 'NON'));
    await capture('jeu-route');
    await ev(() => { CL.ctrl.ky = 0; CL.ctrl.kx = -1; CL.ctrl.ky = -1; CL.step(50); }); await capture('jeu-virage');
    await ev(() => { CL.ctrl.kx = 0; CL.ctrl.ky = 1; CL.step(120); CL.ctrl.ky = 0; CL.step(10); }); await capture('jeu-arret');
    // la remorque attelée, derrière lui (vue de côté, puis la caméra qui suit)
    await ev(() => {
      const t = CL.tr; t.placer(-20, 8.4, Math.PI / 2); CL.step(2);
      CL.attelage.poser(-20 - 2.2 - 5.0, 8.4, Math.PI / 2); CL.mRem.groupe.visible = true; CL.attelage.recharger(); CL.attelage.atteler(t); CL.step(4);
      CL.photo(-24, 3.2, 1.0, -22, 1.2, 8.4); CL.step(2);
    });
    await capture('jeu-remorque');
    await ev(() => { CL.photo(); CL.ctrl.ky = -1; CL.step(120); }); await capture('jeu-remorque-route');
    await ev(() => { CL.ctrl.ky = 1; CL.step(120); CL.ctrl.ky = 0; CL.attelage.deteler(); CL.attelage.poser(-210, -160, 0); CL.step(2); });
    // dans sa travée du hangar, vu de la cour ; devant la grande porte du chai, puis dedans (la porte : 3,6 m)
    await ev(T => { CL.tr.placer(T[0], T[1], T[2]); CL.step(3); CL.photo(T[0] + 3, 2.4, T[1] + 13, T[0], 1.6, T[1]); CL.step(3); }, T);
    await capture('jeu-hangar');
    await ev(() => { CL.tr.placer(-79, -52, Math.PI / 2); CL.step(60); CL.photo(-86, 3.5, -47, -76, 2, -52); CL.step(2); }); await capture('jeu-porte-chai');
    await ev(() => { CL.tr.placer(-70.2, -52, Math.PI / 2); CL.step(30); CL.photo(); CL.step(30); }); await capture('jeu-chai');
    // la nuit : phares, feux, gyrophare (il roule)
    await ev(() => { CL.jeu.minutes = 22 * 60; CL.tr.placer(-40, 8.4, Math.PI / 2); CL.step(30); CL.ctrl.ky = -1; CL.step(90); }); await capture('jeu-nuit');
    await ev(() => { CL.ctrl.ky = 0; CL.step(2); const t = CL.tr; CL.photo(t.pos.x + 9, 2.2, t.pos.z + 3, t.pos.x, 1.4, t.pos.z); CL.ctrl.ky = 1; CL.step(3); }); await capture('jeu-nuit-feux');
    await ev(() => { CL.ctrl.ky = 0; CL.photo(); CL.jeu.minutes = 12 * 60; CL.step(5); });
  }
  // le van en jeu (ENGINS=vanjeu ; Teddy, 09/12/2026 : « tu vas améliorer le design du van et te positionner sur un renault
  // trafic 2009 », « Blanc, aux couleurs du domaine ») : à côté du tracteur et du personnage (l'échelle), à sa place dans la
  // cour, au volant sur la départementale (la caméra qui le suit), au chai la porte coulissante ouverte et ses 18 cartons,
  // la portière du conducteur ouverte, la nuit (phares, feux, feux stop)
  if (seul && seul.includes('vanjeu')) {
    await ev(S => {
      const t = CL.vehicule('tracteur'), v = CL.vehicule('van');
      v.p.placer(S[0], S[1], 0.6); t.p.placer(S[0] - Math.cos(0.6) * 4.2, S[1] + Math.sin(0.6) * 4.2, 0.6);
      CL.joueur.placer(S[0] + Math.cos(0.6) * 1.9 + Math.sin(0.6) * 1.2, S[1] - Math.sin(0.6) * 1.9 + Math.cos(0.6) * 1.2, 0.6 + Math.PI / 2); CL.step(4);
      CL.photo(S[0] + Math.sin(0.6) * 10 + Math.cos(0.6) * 5, 2.4, S[1] + Math.cos(0.6) * 10 - Math.sin(0.6) * 5, S[0] - Math.cos(0.6) * 1.2, 1.3, S[1] + Math.sin(0.6) * 1.2); CL.step(2);
    }, S);
    await capture('vanjeu-echelle');
    // à sa place dans la cour (main.js : L.van), vu de la cour
    await ev(() => { CL.vehicule('tracteur').p.placer(-200, -150, 0); const v = CL.vehicule('van'), L = CL.jeu.lieux.van; v.p.placer(L.x, L.z, L.h); CL.step(3); CL.photo(-100, 3, -30, -108, 1, -37.5); CL.step(2); });
    await capture('vanjeu-place');
    // la portière du conducteur ouverte (le geste de la montée, arrêté au milieu)
    await ev(S => {
      const v = CL.vehicule('van'); v.p.placer(S[0], S[1], 0.6); CL.step(3);
      const h = v.p.h, lx = Math.cos(h), lz = -Math.sin(h), fx = Math.sin(h), fz = Math.cos(h);
      const loc = (x, z) => [S[0] + x * lx + z * fx, S[1] + x * lz + z * fz];
      const [px, pz] = loc(1.7, 0.1); CL.joueur.placer(px, pz, h - Math.PI / 2); CL.step(3);
      CL.agir(); CL.step(40);
      const [cx, cz] = loc(3.6, 2.4), [tx, tz] = loc(0.7, 0.3); CL.photo(cx, 1.9, cz, tx, 1.1, tz); CL.step(1);
    }, S);
    await capture('vanjeu-portiere');
    await ev(() => { CL.finirGeste(); CL.step(10); CL.agir(); CL.step(2); CL.finirGeste(); CL.step(5); CL.photo(); });
    // au volant, sur la départementale, vers l'est : la caméra qui le suit
    const pret = await ev(() => {
      for (const w of CL.voitures()) w.x = w.sens > 0 ? 330 : -330;
      CL.vehicule('van').p.placer(-40, 8.4, Math.PI / 2); CL.step(2);
      const ok = CL.remonter('van'); CL.tr.placer(-40, 8.4, Math.PI / 2); CL.step(30);
      CL.ctrl.ky = -1; CL.step(150); return ok;
    });
    console.log('au volant du van : ' + (pret ? 'oui' : 'NON'));
    await capture('vanjeu-route');
    await ev(() => { CL.ctrl.kx = -1; CL.step(50); }); await capture('vanjeu-virage');
    await ev(() => { CL.ctrl.kx = 0; CL.ctrl.ky = 1; CL.step(120); CL.ctrl.ky = 0; CL.step(10); });
    // au chai, dedans jusqu'à la palette : la porte coulissante ouverte, les 18 cartons chargés (vue du fond de la halle,
    // puis par la porte ouverte)
    await ev(() => {
      CL.tr.placer(-70.2, -52, Math.PI / 2); CL.step(30);
      const m = CL.vehicule('van').m; m.coulissante.position.set(-0.06, 0, -(m.glisse ?? 0.78)); for (const c of m.cartons) c.visible = true; CL.step(3);
    });
    await capture('vanjeu-chai');
    await ev(() => { const t = CL.tr, h = t.h, lx = Math.cos(h), lz = -Math.sin(h), fx = Math.sin(h), fz = Math.cos(h);
      CL.photo(t.pos.x - lx * 3.2 - fx * 0.6, 1.8, t.pos.z - lz * 3.2 - fz * 0.6, t.pos.x - fx * 0.4, 0.95, t.pos.z - fz * 0.4); CL.step(2); });
    await capture('vanjeu-cartons');
    await ev(() => { const m = CL.vehicule('van').m; m.coulissante.position.set(0, 0, 0); for (const c of m.cartons) c.visible = false; CL.photo(); CL.step(2); });
    // la nuit : phares en roulant, puis les feux de l'arrière au freinage
    await ev(() => { CL.jeu.minutes = 22 * 60; CL.tr.placer(-40, 8.4, Math.PI / 2); CL.step(30); CL.ctrl.ky = -1; CL.step(90); }); await capture('vanjeu-nuit');
    await ev(() => { CL.ctrl.ky = 0; CL.step(2); const t = CL.tr; CL.photo(t.pos.x + 7, 1.8, t.pos.z + 5, t.pos.x, 0.9, t.pos.z); CL.step(2); }); await capture('vanjeu-nuit-avant');
    await ev(() => { const t = CL.tr; CL.photo(t.pos.x - 8, 1.8, t.pos.z + 3, t.pos.x, 1, t.pos.z); CL.ctrl.ky = 1; CL.step(3); }); await capture('vanjeu-nuit-feux');
    await ev(() => { CL.ctrl.ky = 0; CL.photo(); CL.jeu.minutes = 12 * 60; CL.step(5); });
  }
  if (veut('remorque')) {
    await ev(S => { CL.attelage.poser(S[0], S[1], 0.6); CL.mRem.groupe.visible = true; CL.step(3); window.__obj = CL.mRem.groupe; CL.teleporter(S[0] + 12, S[1] + 12, 0); CL.step(3); }, S);
    console.log((await cout()).replace(/^ :/, 'remorque :'));
    await vues('remorque', 8.4, 2.0);
    await ev(() => { CL.attelage.poser(-210, -160, 0); CL.step(2); });
  }
  for (const [nom, k] of [['chariot', 'mChariot'], ['transpalette', 'mTP']]) {
    if (!veut(nom)) continue;
    await ev((k, S) => { const m = CL[k]; m.groupe.position.set(S[0], 0, S[1]); m.groupe.rotation.y = 0.6; m.groupe.visible = true; m.groupe.updateMatrixWorld(true); window.__obj = m.groupe; CL.teleporter(S[0] + 12, S[1] + 12, 0); CL.step(3); }, k, S);
    console.log((await cout()).replace(/^ :/, nom + ' :'));
    await vues(nom, 3.2, 2.2);
    await ev(k => { CL[k].groupe.position.set(-220, 0, -170); }, k);
  }
  // les voitures : une de chaque silhouette (une couleur qui la donne : engins.js, voiture), créée et posée au studio
  const NOMS = ['citadine', 'suv', 'berline', 'break', 'citadine', 'utilitaire', 'suv'];
  const modeleDe = c => { const v = parseInt(c.slice(1), 16); return NOMS[((Math.imul(v, 3266489917) >>> 0) >>> 15) % NOMS.length]; };
  const CAND = ['#d64541', '#f2efe6', '#3867a8', '#6c8f4e', '#e9e6de', '#5c6f8a', '#8a3a32', '#d8cfa6', '#2f4a6b', '#c9cdd2', '#1f2a3a', '#3b3f46', '#c9a23a', '#4f6272'];
  for (const nom of ['citadine', 'berline', 'break', 'utilitaire', 'suv']) {
    if (!veut(nom) && !veut('voitures')) continue;
    const c = CAND.find(c => modeleDe(c) === nom);
    if (!c) { console.log(nom + ' : aucune couleur'); continue; }
    const info = await ev((c, S) => {
      const m = CL.village.c.voiture(c);
      m.position.set(S[0], 0, S[1]); m.rotation.y = 0.6; m.updateMatrixWorld(true);
      window.__obj = m; CL.teleporter(S[0] + 12, S[1] + 12, 0); CL.step(3);
      m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox;
      return { L: bb.max.z - bb.min.z, H: bb.max.y, W: bb.max.x - bb.min.x, nom: m.userData.nom };
    }, c, S);
    console.log(`${info.nom} (${c}) : ${info.L.toFixed(2)} x ${info.W.toFixed(2)} x ${info.H.toFixed(2)} m`);
    console.log((await cout()).replace(/^ :/, nom + ' :'));
    await vues(nom, info.L, info.H);
    await ev(() => { window.__obj.parent.remove(window.__obj); CL.step(2); });
  }
  if (veut('camion')) {
    await ev(() => { CL.teleporter(225, -28, 0); CL.photo(224.5, 3.2, -26.5, 217.6, 1.4, -34.6); CL.step(3); }); await capture('camion-avant');
    await ev(() => { CL.photo(211, 2.6, -40, 217.6, 1.2, -34.6); CL.step(3); }); await capture('camion-arriere');
    await ev(() => { CL.photo(219.2, 1.3, -41.2, 217.6, 0.8, -37.9); CL.step(3); }); await capture('camion-plaque');
    await ev(() => { CL.teleporter(-175, 24, 0); CL.step(3); CL.photo(-193, 2.2, 23.5, -185, 1.1, 18.6); CL.step(3); }); await capture('camion-relais');
  }
  if (veut('circulation')) {
    await ev(() => { CL.teleporter(60, 10, Math.PI / 2); CL.photo(62, 2.4, 2.6, 90, 1.0, 9); CL.step(240); }); await capture('bourg-circulation');
    await ev(() => { const c = CL.jeu.lieux.chateau; const g = CL.GAREES.find(g => g.m.position.y > 20); CL.teleporter(g.x + 6, g.z + 6, 0); CL.step(5); CL.photo(g.x + 7, g.m.position.y + 2.2, g.z + 7, g.x, g.m.position.y + 0.6, g.z); CL.step(3); }); await capture('chateau-garees');
  }
  if (veut('nuit')) {
    await ev(() => { CL.jeu.minutes = 22 * 60; CL.teleporter(60, 10, Math.PI / 2); CL.photo(62, 2.4, 2.6, 90, 1.0, 9); CL.step(300); }); await capture('nuit-bourg');
    await ev(() => { const v = CL.voitures()[0]; CL.photo(v.x + (v.sens > 0 ? 14 : -14), 1.8, v.z + 3, v.x, 0.7, v.z); CL.step(2); }); await capture('nuit-voiture');
  }
}

if (scenario === 'rendu') {
  // Le rendu comparé avant et après un changement de matière, de lumière ou d'anticrénelage : les mêmes points de vue, à
  // l'heure du départ (17 h 40), à midi, le matin, la nuit ; un mur, une rue, un toit de près ; le chai dedans, le château.
  // HEURES=17.67,12 : les heures voulues (par défaut 17 h 40 et midi, puis la nuit au bourg).
  await ev(() => { CL.jouer(); CL.step(30); });
  const heure = h => ev(h => { const j = CL.jeu; j.minutes = Math.floor(j.minutes / 1440) * 1440 + Math.round(h * 60); CL.step(3); }, h);
  const sol = (x, z) => ev((x, z) => CL.relief.sol(x, z), x, z);
  const yC = await sol(-222, -232), yV = await sol(-262, -262), yB = await sol(-262, -250);
  const vues = {
    domaine: [-84, 4, -36, -99, 1.5, -58], route: [-20, 3.2, 13, 40, 3, 8], bourg: [10, 3.2, 13, 60, 3, 6],
    place: [88, 4.5, -30, 82, 3, -66], vignes: [-118, 3, 22, -140, 1, 60],
    mur: [57.6, 1.7, 5.4, 60.5, 2.6, 1.5], rue: [91, 1.25, 12.5, 99, 0.2, 8.5], toits: [96, 9.5, 24, 118, 5, 4],
    parvis: [-86.5, 2.2, -44, -79, 0.6, -49], soleil: [-60, 2.2, -20, -135, 25, 35], dessus: [10, 60, 95, -30, 0, -20],
    chateau: [-222, yC + 4, -232, -280, 38, -285], village: [-262, yV + 1.8, -262, -285, 33, -285], belvedere: [-262, yB + 16, -250, -120, 0, -90],
  };
  const heures = (process.env.HEURES || '17.67,12').split(',').map(Number);
  for (const h of heures) {
    await heure(h);
    const suffixe = h === 17.67 ? '' : '-' + String(h).replace('.', 'h');
    for (const [nom, v] of Object.entries(vues)) { await ev(v => { CL.photo(...v); CL.step(2); }, v); await capture(nom + suffixe); }
  }
  await ev(() => { const j = CL.joueur; j.placer(-96, -47, 0.5); CL.step(2); CL.photo(j.pos.x + 1.2, 1.75, j.pos.z + 2.4, j.pos.x, 1.15, j.pos.z); });
  await capture('personnage');
  // dans le chai : on y entre à pied (la caméra se pose au fond de la halle)
  await ev(() => { CL.photo(); CL.teleporter(-72, -48, Math.PI / 2); CL.step(30); });
  await capture('chai');
  await heure(21.5);
  for (const nom of ['bourg', 'place', 'rue', 'domaine']) { await ev(v => { CL.photo(...v); CL.step(2); }, vues[nom]); await capture(nom + '-nuit'); }
}

if (scenario === 'rejouercaisse') {
  // La caisse des portes ouvertes rejouée seule (Teddy, 28/11/2026 : « que le joueur aime recommencer la mission et
  // utiliser la caisse de Vitisoft ») : avant la mission 4 gagnée, pas de bouton ; gagnée (et un meilleur service gardé sur
  // l'appareil), l'accueil montre « Rejouer la caisse » sous la carte 4 et le meilleur service ; un clic : le jour J, 10 h,
  // tout installé (le décor, le buffet garni, le portable sur la table de la caisse), les portes ouvertes, un nouveau tirage
  // des commandes ; « Tenir la caisse », les dix vrais clients au comptoir, le bilan (la phrase dit où rejouer), Marc prend
  // la relève ; la mission reste gagnée ; l'app Missions : « Rejouer la caisse » et le meilleur service ; confirmé, la page
  // se recharge, la caisse repart à 10 h avec le tirage suivant.
  const attendre = async () => { await page.waitForFunction(() => window.CL && !document.querySelector('#jouer').disabled, { timeout: 180000 }); await new Promise(res => setTimeout(res, 1200)); };
  let r = await ev(() => {
    const q = s => document.querySelector(s), log = [];
    log.push(['avant la mission 4 gagnée : pas de « Rejouer la caisse » sur l\'accueil', !!q('#mi-caisse') && q('#mi-caisse').hidden && q('#mi-rec').hidden]);
    for (const id of ['tournee', 'traitement', 'habillage', 'portes']) CL.SAUVE.gagner(id);
    CL.SAUVE.effacerPartie();
    CL.SAUVE.enregistrerCaisse({ parties: 2, meilleur: { medaille: 'argent', corrections: 1, temps: 252, ca: 640 } }); // (corrections : les aides, sous leur ancien nom)
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await page.reload({ waitUntil: 'load' }); await attendre();
  r = await ev(() => {
    const q = s => document.querySelector(s), log = [];
    log.push([`la mission 4 gagnée : sous la carte 4, « ${q('#mi-caisse').textContent} » et « ${q('#mi-rec').textContent} »`, !q('#mi-caisse').hidden && q('#mi-caisse').textContent === 'Rejouer la caisse'
      && !q('#mi-rec').hidden && q('#mi-rec').textContent === 'Meilleur service : médaille d\'argent, 1 aide, 4 min 12 s' && q('.mi[data-m="portes"]').classList.contains('gagnee')]);
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await capture('accueil-rejouer-caisse');
  r = await ev(() => {
    const J = CL.jeu, Q = CL.portes, V = CL.visiteurs, D = CL.monde.decorPortes, log = [];
    // (les répliques et les bannières, dans l'ordre)
    const H = J.hud, d0 = H.dire.bind(H), b0 = H.banniere.bind(H); window.DITS = [];
    H.dire = (l, f) => { for (const x of l) DITS.push((x.qui ? x.qui + ': ' : '') + x.txt); return d0(l, f); };
    H.banniere = (a, b, t) => { DITS.push('[' + a + ' | ' + b + ']'); return b0(a, b, t); };
    document.querySelector('#mi-caisse').click(); CL.step(60 * 2);
    const h = J.minutes % 1440, ban = DITS.find(x => x.startsWith('[Rejouer la caisse'));
    log.push([`« Rejouer la caisse » : le ${Q.dateJ}, ${J.heureTxt} ; la caisse ouverte, le décor installé, le buffet garni, le portable sur la table de la caisse, les portes ouvertes ; tirage ${Q.tirage} (${ban})`,
      Q.actif && Q.etape === 'caisse' && Math.floor(J.minutes / 1440) === 11 && h >= 600 && h < 606 && Q.caisse.ouverte && Q.caisse.i === 0 && Q.caisse.tickets.length === 0
      && Q.materiel === 'installe' && Q.plateaux === 'buffet' && Q.portable === 'pose' && D.decor.visible && D.plateaux.visible && D.portable.visible && !CL.monde.portableBureau.visible
      && Q.ouvert && V.actif && Q.tirage === 2 && CL.SAUVE.caisse.parties === 3 && !!ban && DITS.some(x => x.includes('dix nouvelles commandes'))]);
    log.push([`l'objectif : « ${document.querySelector('#objectif').textContent} » ; la balise sur la caisse`, document.querySelector('#objectif').textContent.includes('Tenir la caisse') && Q.cible === J.lieux.portesOuvertes.caisse]);
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await new Promise(res => setTimeout(res, 1500)); // (le fondu, en temps réel)
  await ev(() => { const P4 = CL.jeu.lieux.portesOuvertes; CL.teleporter(P4.caisse.vendeur.x - 3, P4.caisse.vendeur.z + 4, Math.PI * 0.8); CL.step(30); });
  await capture('rejouer-caisse-10h');
  r = await ev(() => {
    const J = CL.jeu, Q = CL.portes, V = CL.visiteurs, P4 = J.lieux.portesOuvertes, log = [];
    const vu = e => [...document.querySelectorAll('#etiquettes .etiquette')].some(x => !x.hidden && x.textContent.includes(e));
    const V0 = P4.caisse.vendeur; CL.teleporter(V0.x - 0.2, V0.z + 1.2, Math.PI); CL.step(5);
    log.push(['à la table de la caisse : « Tenir la caisse »', vu('Tenir la caisse')]);
    CL.agir(); CL.finirGeste(); CL.step(3);
    log.push(['l\'ordinateur s\'ouvre sur la caisse', J.pc.ouvert && J.pc.ecran === 'caisse' && Q.aLaCaisse]);
    let ordre = [], bons = 0;
    for (let i = 0; i < 10; i++) {
      let n = 0;
      for (; n < 60 * 90 && !Q.clientCaisse; n++) CL.step(1);
      const C = Q.clientCaisse;
      if (!C) break;
      ordre.push(V.comptoir && V.comptoir.def ? V.comptoir.def.id : '?');
      if (Q.encaisser({ lignes: C.achats.map(l => l.slice()), remise: C.remise || 0, paiement: C.paiement, percu: C.percu, ticket: C.ticket }) === null) bons++;
      CL.step(20);
    }
    log.push([`les dix clients au comptoir, dans l'ordre (${ordre.join(', ')}), dix factures (F-2026-0134 à F-2026-0143)`, ordre.join() === CL.PORTES_CLIENTS.join() && bons === 10 && Q.caisse.tickets.map(t => t.n).join() === '1,2,3,4,5,6,7,8,9,10' && Q.numero(Q.caisse.tickets[9].n) === 'F-2026-0143' && Q.etape === 'releve']);
    for (let n = 0; n < 60 * 4; n++) CL.step(1);
    const b = document.querySelector('#pc .cs-bilan'), t = b ? b.textContent : '';
    log.push([`le bilan du service (${Q.caisse.bilan && Q.caisse.bilan.medaille}) : la phrase dit où rejouer la caisse`, !!b && t.includes('Rejouer la caisse') && t.includes('app Missions') && t.includes('accueil')]);
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await capture('rejouer-caisse-bilan');
  r = await ev(() => {
    const J = CL.jeu, Q = CL.portes, log = [];
    document.querySelector('#pc [data-a="cs-marc"]')?.click();
    for (let n = 0; n < 60 * 40 && Q.etape === 'releve'; n++) CL.step(1);
    CL.step(10);
    log.push([`la suite : Marc prend la caisse, la dégustation (objectif : ${document.querySelector('#objectif').textContent}) ; la mission reste gagnée`, Q.releve && Q.etape === 'degustation' && CL.SAUVE.gagnees.portes === true]);
    const q = s => document.querySelector(s);
    q('#poche').click(); J.tel.action('ouvrir:missions'); CL.step(2);
    const a = q('#app').textContent;
    log.push([`l'app Missions : « Rejouer la caisse » et le meilleur service (${(a.match(/Meilleur service[^.]*s/) || [''])[0]})`, !!q('#app [data-a="rejouer:caisse"]') && a.includes('Meilleur service :') && !!q('#app [data-a="rejouer:portes"]')]);
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await ev(() => { for (const c of [document.querySelector('#app'), document.querySelector('#app .ap-corps'), document.querySelector('#app .ms:last-of-type')?.parentElement]) if (c) c.scrollTop = c.scrollHeight; });
  await capture('missions-rejouer-caisse');
  r = await ev(() => {
    const q = s => document.querySelector(s), log = [];
    q('#app [data-a="rejouer:caisse"]').click(); CL.step(1);
    log.push(['« Rejouer la caisse » demande confirmation', !!q('#app [data-a="rejouerOk:caisse"]') && q('#app').textContent.includes('Le jour J, 10 h') && q('#app').textContent.includes('remplacée')]);
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await capture('missions-rejouer-caisse-confirme');
  await Promise.all([page.waitForNavigation({ waitUntil: 'load' }), ev(() => document.querySelector('#app [data-a="rejouerOk:caisse"]').click())]);
  await attendre();
  r = await ev(() => {
    const J = CL.jeu, Q = CL.portes, log = [];
    CL.step(60 * 2);
    log.push([`rejouée depuis le téléphone : lancée tout de suite, le ${Q.dateJ} à ${J.heureTxt}, la caisse ouverte, le tirage suivant (${Q.tirage})`, document.querySelector('#accueil').hidden && Q.etape === 'caisse' && Q.caisse.i === 0
      && Math.floor(J.minutes / 1440) === 11 && J.minutes % 1440 < 606 && Q.tirage === 3 && CL.SAUVE.caisse.parties === 4 && CL.SAUVE.gagnees.portes === true]);
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
}

if (scenario === 'fin') {
  // Le jeu fini, pour l'essayer (Teddy, 03/12/2026 : « accéder au jeu terminé sans avoir à refaire tout le jeu, avec et sans
  // les missions cachées » ; sauvegarde.js : ESSAI ; mission4.js : partieFin ; restaurateurs.js : toutFait ; main.js :
  // finDuJeu). La partie de l'appareil d'abord (une mission gagnée, une partie en cours, des prospects, un meilleur service) ;
  // l'adresse ?fin : l'accueil (les quatre missions gagnées, « Jouer · Le jeu fini »), le lundi d'après les portes ouvertes,
  // 8 h, la mission 4 bouclée comme une partie jouée jusqu'au bout (les valeurs d'une partie du banc lendemain : 34 tickets
  // dont 24 de Marc, la dégustation facturée en 35, le matériel rendu, le merci parti ; la cour revenue, la remorque et le
  // tracteur rangés), les douze prospects à découvrir (Brigitte : « Présenter nos vins ») ; ?fin=tout : les douze rencontrés,
  // leurs commandes livrées, facturées, transmises (le bureau, Vitisoft, l'app Missions ; « Parler à Brigitte ») ; une
  // mission rejouée depuis le téléphone (la page rechargée garde l'adresse) ; jamais rien d'écrit : la partie de l'appareil,
  // revenue sans ?fin, est celle d'avant.
  const ADR = q => 'file://' + (process.env.HTML || join(root, 'index.html')) + '?' + [q, process.env.QUALITE ? 'qualite=' + process.env.QUALITE : '', process.env.AA ? 'aa=' + process.env.AA : ''].filter(Boolean).join('&');
  const attendre = async () => { await page.waitForFunction(() => window.CL && !document.querySelector('#jouer').disabled, { timeout: 180000 }); await new Promise(res => setTimeout(res, 1200)); };
  const CLES = ['tournee-generale-partie', 'tournee-generale-restos', 'tournee-generale-caisse'];
  const lire = () => ev(K => JSON.stringify(K.map(k => localStorage.getItem(k))), CLES);
  // la partie de l'appareil
  await ev(K => {
    localStorage.setItem(K[0], JSON.stringify({ v: 1, gagnees: { tournee: true }, partie: { mission: 'traitement', minutes: 1440 + 600, ventes: 0, etat: { etape: 'x' }, quand: 1 } }));
    localStorage.setItem(K[1], JSON.stringify({ v: 1, n: 0, nl: 0, r: {} }));
    localStorage.setItem(K[2], JSON.stringify({ v: 1, parties: 5, meilleur: { medaille: 'or', corrections: 0, temps: 200, ca: 500 } }));
  }, CLES);
  const avant = await lire();
  // les vérifications communes aux deux adresses : la mission 4 bouclée, le lundi, la cour revenue
  const VERIF = () => {
    const J = CL.jeu, Q = CL.portes, L = J.lieux, K = Q.caisse, log = [], q = s => document.querySelector(s);
    const jour = Math.floor(J.minutes / 1440), h = J.minutes % 1440, T = K.tickets, marc = T.filter(t => t.par === 'marc').length, S = Q.stats;
    log.push([`le ${Q.date}, ${J.heureTxt} (jour ${jour}) ; la mission 4 bouclée (${Q.etape}), le jour J le ${Q.dateJ} ; « ${q('#objectif').textContent} »`,
      q('#accueil').hidden && jour === 13 && h >= 480 && h < 490 && Q.actif && Q.etape === 'libre' && Q.jourJ === 11 && q('#objectif').textContent.includes('finies') && J.enCoursId === 'portes']);
    log.push([`comme une mission 4 jouée jusqu'au bout : ${T.length} tickets (dont ${marc} de Marc, F-2026-0134 à ${Q.numero(T.length)}), la dégustation facturée (${Q.degust.facture && Q.numero(Q.degust.facture.n)}, ${Q.nBouteilles} bouteilles), le matériel ${Q.materiel}, le merci parti, les invitations et les trois livraisons faites`,
      T.length === 34 && marc === 24 && T.slice(0, 10).every((t, k) => t.par === 'joueur' && t.client === CL.PORTES_CLIENTS[k]) && T.every((t, k) => t.n === k + 1) && Q.degust.facture?.n === 35 && Q.nBouteilles === 5
      && Q.materiel === 'rendu' && Q.merci && !Q.degustAFaire && Q.range && Q.ferme && Q.releve && Q.livre && Q.invitationsParties && Q.caisse.nAides === 0 && S.tickets === 34 && S.marc === 24 && S.ca > 0]);
    const R = J.remorque, tr = CL.vehicule('tracteur').p.pos, P = CL.parvis, D = CL.monde.decorPortes;
    log.push([`la cour revenue : le décor des portes ouvertes rangé, la remorque vide et le tracteur sous le hangar, le portable sur le bureau du chai, les ouvriers du parvis parlent de la fête (${P.c.cle(P.jour)})`,
      CL.fete.etat === 'normal' && !D.decor.visible && !R.attelee && Math.hypot(R.ici.x - L.remorque.range.x, R.ici.z - L.remorque.range.z) < 0.5 && Math.hypot(tr.x - L.tracteur.x, tr.z - L.tracteur.z) < 1
      && CL.monde.portableBureau.visible && P.c.cle(P.jour) === 'portesApres']);
    log.push([`au domaine, à pied ; les ventes du jour à zéro (${J.ventes}) ; les débuts des missions (${JSON.stringify(J.journees.instantane())})`, !J.auVolant && Math.hypot(J.joueur.pos.x - L.depart.x, J.joueur.pos.z - L.depart.z) < 1.5 && J.ventes === 0 && J.journees.debut('tournee') === 0 && J.journees.debut('portes') === 3]);
    return log;
  };
  // Brigitte, l'adjointe aux fêtes (la mairie, du lundi au vendredi) : ce que dit l'étiquette à côté d'elle, à 9 h 30
  const BRIGITTE = () => {
    const R = CL.restos, r = R.get('mairie'), J = CL.jeu, L = r.L;
    J.minutes = Math.floor(J.minutes / 1440) * 1440 + 9 * 60 + 30; CL.step(2);
    CL.teleporter(L.x + Math.sin(L.h) * 1.9, L.z + Math.cos(L.h) * 1.9, L.h + Math.PI); CL.step(120);
    const e = [...document.querySelectorAll('.etiquette.action')].find(x => !x.hidden);
    return { etq: e ? e.textContent : '', presentable: R.presentable === r, present: !!r.p && r.present };
  };

  // ?fin
  await page.goto(ADR('fin'), { waitUntil: 'load', timeout: 120000 }); await attendre();
  let r = await ev(() => {
    const q = s => document.querySelector(s), log = [], M = [...document.querySelectorAll('.mi')];
    log.push([`?fin, l'accueil : « ${q('#jouer-t').textContent} · ${q('#jouer-s').textContent} » ; les quatre missions gagnées, ouvertes ; « Rejouer la caisse », sans le meilleur service de l'appareil`,
      q('#jouer-t').textContent === 'Jouer' && q('#jouer-s').textContent === 'Le jeu fini · les prospects à découvrir' && M.length === 4 && M.every(b => b.classList.contains('gagnee') && !b.disabled)
      && !q('#mi-caisse').hidden && q('#mi-rec').hidden && CL.SAUVE.essai === 'fin' && CL.SAUVE.partie === null && CL.restos.rencontres.length === 0]);
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await capture('fin-accueil');
  r = await ev(new Function(`
    const H = CL.jeu.hud, b0 = H.banniere.bind(H); window.BAN = [];
    H.banniere = (a, b, t) => { BAN.push(a + ' | ' + b); return b0(a, b, t); };
    CL.jouer(); CL.step(60);
    return (${VERIF.toString()})();`));
  for (const [msg, c] of r) ok(c, msg);
  r = await ev(() => [[`la bannière : « ${BAN[BAN.length - 1]} »`, BAN[BAN.length - 1] === 'Le jeu fini | Essai : rien ne s\'enregistre sur cet appareil']]);
  for (const [msg, c] of r) ok(c, msg);
  await new Promise(res => setTimeout(res, 1500)); // (le fondu, en temps réel)
  await capture('fin-domaine');
  r = await ev(() => {
    const J = CL.jeu, q = s => document.querySelector(s), log = [];
    q('#poche').click(); J.tel.action('ouvrir:missions'); CL.step(2);
    const a = q('#app').textContent, g = (a.match(/Gagnée ✓/g) || []).length;
    log.push([`l'app Missions : les quatre gagnées (${g}), chacune à rejouer ; pas de ligne « Hors mission » (aucun prospect rencontré)`, g === 4 && document.querySelectorAll('#app [data-a^="rejouer:"]').length === 5 && !a.includes('Hors mission')]);
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await capture('fin-missions');
  r = await ev(new Function(`
    const J = CL.jeu, log = []; J.tel.basculer(); CL.step(2);
    const b = (${BRIGITTE.toString()})();
    log.push(['les prospects à découvrir : Brigitte, à la mairie, le lundi à 9 h 30 : « ' + b.etq + ' »', b.present && b.presentable && b.etq.startsWith('Présenter nos vins') && CL.restos.liste.every(r => r.statut === 'inconnu') && CL.mission.extras.length === 0]);
    // rien ne s'écrit : la sauvegarde de toutes les 4 s, quitter la page
    for (let k = 0; k < 60 * 12; k++) CL.step(1);
    CL.sauver(); dispatchEvent(new Event('pagehide'));
    return log;`));
  for (const [msg, c] of r) ok(c, msg);
  ok(await lire() === avant, '?fin : rien d\'écrit sur l\'appareil (la partie, les prospects, la caisse comme avant)');

  // ?fin=tout
  await page.goto(ADR('fin=tout'), { waitUntil: 'load', timeout: 120000 }); await attendre();
  r = await ev(new Function(`
    const q = s => document.querySelector(s), log = [];
    log.push(['?fin=tout, l\\'accueil : « ' + q('#jouer-s').textContent + ' »', q('#jouer-s').textContent === 'Le jeu fini · les prospects aussi' && CL.SAUVE.essai === 'tout']);
    CL.jouer(); CL.step(60);
    return [...log, ...(${VERIF.toString()})()];`));
  for (const [msg, c] of r) ok(c, msg);
  r = await ev(() => {
    const J = CL.jeu, R = CL.restos, m = CL.mission, q = s => document.querySelector(s), log = [];
    const E = m.extras, num = E.map(c => c.numero), fac = E.map(c => c.facture);
    log.push([`les douze prospects rencontrés, leurs commandes signées (${num[0]} à ${num[11]}), livrées, facturées (${fac[0]} à ${fac[11]}), transmises ; aucune à livrer, pas de réassort en attente`,
      R.liste.length === 12 && R.rencontres.length === 12 && R.liste.every(r => r.statut === 'signee' && r.cmd && r.cmd.statut === 'transmise' && !r.tRea && r.cmd.cartons === r.F.demande)
      && E.length === 12 && E.every(c => c.statut === 'transmise' && Number.isFinite(c.jourF) && c.jourF === c.jourL && c.jourL <= 10) && m.horsALivrer.length === 0 && new Set(num).size === 12 && num[0] === 'C-1197']);
    q('#poche').click(); J.tel.action('ouvrir:bureau'); CL.step(2);
    const lignes = [...document.querySelectorAll('#app .rappel.resto')], tags = lignes.map(l => l.querySelector('.tag')?.textContent);
    log.push([`le bureau, « Prospects rencontrés » : ${lignes.length} lignes, ${tags.filter(t => t === 'Facturée').length} « Facturée »`, lignes.length === 12 && tags.every(t => t === 'Facturée')]);
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await capture('fin-tout-bureau');
  r = await ev(() => {
    const J = CL.jeu, q = s => document.querySelector(s), log = [];
    J.tel.action('ouvrir:missions'); CL.step(2);
    const a = q('#app').textContent;
    log.push([`l'app Missions : « Hors mission », ${(a.match(/\d+ sur 12/) || [''])[0]}`, a.includes('Hors mission') && a.includes('12 sur 12')]);
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  r = await ev(new Function(`
    const J = CL.jeu, log = []; J.tel.basculer(); CL.step(2);
    const b = (${BRIGITTE.toString()})();
    log.push(['Brigitte, déjà rencontrée et livrée : « ' + b.etq + ' »', b.present && b.presentable && b.etq.startsWith('Parler à')]);
    return log;`));
  for (const [msg, c] of r) ok(c, msg);
  // une mission rejouée depuis le téléphone : la page rechargée garde ?fin=tout, la mission 1 commence, rien d'écrit
  await ev(() => { const J = CL.jeu; document.querySelector('#poche').click(); J.tel.action('ouvrir:missions'); CL.step(2); J.tel.action('rejouer:tournee'); CL.step(1); });
  await Promise.all([page.waitForNavigation({ waitUntil: 'load' }), ev(() => document.querySelector('#app [data-a="rejouerOk:tournee"]').click())]);
  await attendre();
  r = await ev(() => {
    const J = CL.jeu, log = [];
    CL.step(60);
    log.push([`rejouée depuis le téléphone : la mission 1 tout de suite (${J.enCoursId}, ${CL.mission.etape}), l'adresse gardée (${location.search}), toujours un essai, les quatre gagnées, les douze prospects livrés`,
      document.querySelector('#accueil').hidden && J.enCoursId === 'tournee' && CL.mission.etape !== 'libre' && location.search.includes('fin=tout') && CL.SAUVE.essai === 'tout'
      && Object.keys(CL.SAUVE.gagnees).length === 4 && CL.restos.signees.length === 12]);
    for (let k = 0; k < 60 * 8; k++) CL.step(1);
    CL.sauver(); dispatchEvent(new Event('pagehide'));
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  ok(await lire() === avant, '?fin=tout et la mission rejouée : rien d\'écrit sur l\'appareil');

  // sans ?fin : la partie de l'appareil, telle qu'avant
  await page.goto(ADR(''), { waitUntil: 'load', timeout: 120000 }); await attendre();
  r = await ev(() => {
    const q = s => document.querySelector(s), log = [], G = CL.SAUVE.gagnees;
    log.push([`sans ?fin : « ${q('#jouer-t').textContent} · ${q('#jouer-s').textContent} » ; gagnée : ${Object.keys(G).join(', ')} ; aucun prospect ; le meilleur service de l'appareil (${q('#mi-rec').textContent || 'rien'})`,
      CL.SAUVE.essai === null && q('#jouer-t').textContent === 'Continuer' && q('#jouer-s').textContent === 'La journée de traitement, en cours' && Object.keys(G).join() === 'tournee'
      && CL.restos.rencontres.length === 0 && q('#mi-caisse').hidden && CL.SAUVE.caisse.parties === 5]);
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
}

if (scenario === 'musique') {
  const { readFileSync, readdirSync, statSync } = await import('node:fs');
  const dossier = join(root, 'musique'), { BASE, demandes } = musiqueLocale || await serveurMusique();
  const dormir = ms => new Promise(r => setTimeout(r, ms));
  const attendreQue = async (f, ms = 15000, ...a) => { try { await page.waitForFunction(f, { timeout: ms, polling: 100 }, ...a); return true; } catch (_) { return false; } };
  // les fichiers : ceux du catalogue, et rien d'autre ; le poids
  {
    const cat = await ev(() => CL.son.musique.MORCEAUX.map(m => m.f + '.mp3')), mp3 = readdirSync(dossier).filter(f => f.endsWith('.mp3'));
    const total = mp3.reduce((s, f) => s + statSync(join(dossier, f)).size, 0), credits = readFileSync(join(dossier, 'CREDITS.md'), 'utf8');
    ok(cat.length === mp3.length && cat.every(f => mp3.includes(f)), `musique/ : les ${cat.length} fichiers du catalogue, rien d'autre`);
    ok(total <= 15 * 1024 * 1024, `musique/ : ${(total / 1048576).toFixed(1)} Mo au plus 15`);
    ok(await ev(() => CL.son.musique.MORCEAUX.every(m => m.bpm > 60 && m.t0 >= 0 && m.t0 < 60 / m.bpm && m.pas <= 150)), 'chaque morceau a son tempo et son premier temps');
    const manque = (await ev(() => CL.son.musique.MORCEAUX.map(m => [m.titre, m.page]))).filter(([t, u]) => !credits.includes(t) || !credits.includes(u));
    ok(!manque.length, 'CREDITS.md nomme chaque morceau et sa page' + (manque.length ? ' (manque : ' + manque.map(m => m[0]).join(', ') + ')' : ''));
  }
  await page.waitForFunction(() => window.CL && !document.querySelector('#jouer').disabled, { timeout: 180000 });
  let r = await ev(B => {
    const log = [], M = CL.son.musique;
    CL.jouer(); CL.step(60);
    log.push(['un banc (navigateur piloté) : pas de fichiers, la radio joue ses airs', M.radio && M.radio.etat === 'vide']);
    M.base(B);
    log.push(['les deux éléments audio : en flux (preload none), aucun fichier', M.radio.el.preload === 'none' && M.sono.el.preload === 'none' && !M.radio.morceau && !M.sono.morceau]);
    return log;
  }, BASE);
  for (const [m, c] of r) ok(c, m);
  await dormir(1500);
  ok(demandes.length === 0, `à pied, rien n'est demandé au réseau (${demandes.length} demandes)`);
  // au volant : la station de départ (Sarment Musette), un morceau en flux, son titre sur le bandeau
  ok(await ev(() => CL.remonter('tracteur')), 'au volant du tracteur');
  ok(await attendreQue(() => CL.son.musique.radio.etat === 'joue'), 'la radio joue un vrai morceau (' + await ev(() => CL.son.musique.radio.etat) + ')');
  await dormir(600); await ev(() => CL.step(2));
  r = await ev(() => {
    const L = CL.son.musique.radio, m = L.morceau, b = document.querySelector('#radio');
    return { g: m && m.genre, t: m && m.titre, a: m && m.auteur, nom: b.querySelector('b').textContent, ligne: b.querySelector('span').textContent, vu: b.classList.contains('vu'), synth: CL.son.musique.synth, ct: L.el.currentTime };
  });
  ok(r.g === 'musette' && !r.synth, `Sarment Musette : « ${r.t} », ${r.a} (${r.ct.toFixed(1)} s lues)`);
  ok(r.vu && r.nom === 'Sarment Musette' && r.ligne.includes(r.t) && r.ligne.includes(r.a), `le bandeau : « ${r.nom} / ${r.ligne.replace('\n', ' / ')} »`);
  await capture('musique-bandeau');
  const n1 = new Set(demandes).size;
  ok(n1 === 1, `un seul fichier demandé (${[...new Set(demandes)].join(', ')})`);
  const nv = await ev(() => CL.son.musique.niveau('radio'));
  ok(nv > -45, `du son sort de la radio (${nv.toFixed(1)} dB : pas des zéros, l'en-tête CORS suffit)`);
  // les stations l'une après l'autre
  for (const [id, nom] of [['electro', 'Sarment Électro'], ['rock', 'Sarment Rock']]) {
    await ev(() => CL.jeu.basculerRadio());
    ok(await attendreQue(g => CL.son.musique.radio.etat === 'joue' && CL.son.musique.radio.morceau.genre === g, 15000, id), `la station suivante : ${nom}`);
    await dormir(300); await ev(() => CL.step(2));
    r = await ev(() => ({ nom: document.querySelector('#radio b').textContent, ligne: document.querySelector('#radio span').textContent, t: CL.son.musique.radio.morceau.titre }));
    ok(r.nom === nom && r.ligne.includes(r.t), `le bandeau : « ${r.nom} / ${r.ligne.replace('\n', ' / ')} »`);
  }
  const nvReel = await ev(() => CL.son.musique.niveau('radio'));
  await ev(() => CL.jeu.basculerRadio());
  await dormir(2500);
  r = await ev(() => ({ synth: CL.son.musique.synth, etat: CL.son.musique.radio.etat, nom: document.querySelector('#radio b').textContent }));
  const nvSynth = await ev(() => CL.son.musique.niveau('radio'));
  ok(r.synth && r.etat !== 'joue' && r.nom === 'Radio Sarment', `Radio Sarment : ses airs composés (${r.etat})`);
  ok(Math.abs(nvReel - nvSynth) < 4, `la radio : un vrai morceau ${nvReel.toFixed(1)} dB, ses airs ${nvSynth.toFixed(1)} dB`);
  await ev(() => CL.jeu.basculerRadio()); await ev(() => CL.step(2));
  r = await ev(() => ({ on: CL.son.radioAllumee, nom: document.querySelector('#radio b').textContent, synth: CL.son.musique.synth }));
  ok(!r.on && r.nom === 'Radio coupée' && !r.synth, 'puis coupée');
  await ev(() => CL.jeu.basculerRadio());
  ok(await attendreQue(() => CL.son.musique.radio.etat === 'joue' && CL.son.musique.radio.morceau.genre === 'musette'), 'puis de nouveau Sarment Musette');
  // la sono des portes ouvertes (portes.js l'appelle ; ici, à la main) : l'après-midi la musette, la radio se tait
  await ev(() => { window.__sono = [1, 0]; window.__iv = setInterval(() => CL.son.sono(window.__sono[0], window.__sono[1]), 100); });
  ok(await attendreQue(() => CL.son.musique.sono.etat === 'joue'), 'la sono joue');
  r = await ev(() => ({ g: CL.son.musique.sono.morceau.genre, radio: CL.son.musique.radio.etat, reel: CL.son.musique.reel }));
  ok(r.g === 'musette' && r.reel && r.radio === 'pause', `l'après-midi, la musette ; la radio se tait (${r.radio}) : un seul morceau à la fois`);
  await dormir(1000);
  const nvJour = await ev(() => CL.son.musique.niveau('jour', 2500));
  // le soir : le bal commence par la musette, le battement suit la lecture
  await ev(() => { window.__sono[1] = 1; });
  ok(await attendreQue(() => CL.son.musique.sono.etat === 'joue' && CL.son.musique.sono.limite === 100), 'le bal du soir commence');
  await dormir(500);
  const nvSoir = await ev(() => CL.son.musique.niveau('soir', 2500));
  const b1 = await ev(() => { const L = CL.son.musique.sono, m = L.morceau; return { b: CL.son.battement(), r: (L.el.currentTime - m.t0) * m.pas / 60, pas: m.pas, g: m.genre, t: performance.now() }; });
  await dormir(2000);
  const b2 = await ev(() => { const L = CL.son.musique.sono, m = L.morceau; return { b: CL.son.battement(), r: (L.el.currentTime - m.t0) * m.pas / 60, t: performance.now() }; });
  const attendu = (b2.t - b1.t) / 1000 * b1.pas / 60, ecart = (b2.b - b1.b) - attendu;
  ok(b1.g === 'musette' && Math.abs(ecart) < 0.25, `le battement avance avec la lecture : ${(b2.b - b1.b).toFixed(2)} pas en ${((b2.t - b1.t) / 1000).toFixed(2)} s à ${b1.pas.toFixed(1)} pas/min (attendu ${attendu.toFixed(2)})`);
  ok(Math.abs((b2.b - b2.r) - Math.round(b2.b - b2.r)) < 0.02, `le battement tombe sur les temps du morceau (décalé de ${(b2.b - b2.r).toFixed(3)} pas)`);
  // le bal enchaîne : au bout de 100 s, le morceau s'efface et l'électro suit (on saute à 101 s)
  await ev(() => { CL.son.musique.sono.el.currentTime = 101; });
  ok(await attendreQue(() => CL.son.musique.sono.etat === 'joue' && CL.son.musique.sono.morceau.genre === 'electro', 20000), 'le bal enchaîne : l\'électro après la musette');
  const b3 = await ev(() => CL.son.battement());
  ok(b3 > b2.b, `le battement ne revient pas en arrière (${b2.b.toFixed(1)} puis ${b3.toFixed(1)})`);
  await capture('musique-sono');
  // la sono se tait : la radio reprend son morceau
  await ev(() => { window.__sono[0] = 0; });
  ok(await attendreQue(() => CL.son.musique.radio.etat === 'joue'), 'la sono se tait, la radio reprend');
  await ev(() => clearInterval(window.__iv));
  // descendu : la radio se tait, puis lâche son fichier
  await ev(() => { CL.agir(); CL.finirGeste(); CL.step(10); });
  r = await ev(() => ({ volant: CL.jeu.auVolant, etat: CL.son.musique.radio.etat }));
  ok(!r.volant && r.etat === 'pause', `descendu : la radio en pause (${r.etat})`);
  await dormir(21000);
  r = await ev(() => ({ etat: CL.son.musique.radio.etat, src: CL.son.musique.radio.el.getAttribute('src'), sono: CL.son.musique.sono.etat }));
  ok(r.etat === 'vide' && !r.src && r.sono === 'vide', `20 s plus tard, les fichiers sont lâchés (radio ${r.etat}, sono ${r.sono})`);
  const n2 = demandes.length;
  await dormir(1000);
  ok(demandes.length === n2, 'plus rien n\'est demandé au réseau');
  // les fichiers ne viennent pas : la radio retombe sur ses airs, en silence
  await ev(() => CL.son.musique.base('http://127.0.0.1:9/'));
  ok(await ev(() => CL.remonter('tracteur')), 'de nouveau au volant, les fichiers introuvables');
  ok(await attendreQue(() => CL.son.musique.synth, 15000), 'la radio retombe sur ses airs (Radio Sarment)');
  await ev(() => CL.step(2));
  r = await ev(() => ({ nom: document.querySelector('#radio b').textContent, etat: CL.son.musique.radio.etat }));
  ok(r.nom === 'Radio Sarment' && r.etat === 'vide', `le bandeau : « ${r.nom} »`);
  await ev(() => { window.__sono = [1, 0]; window.__iv = setInterval(() => CL.son.sono(window.__sono[0], window.__sono[1]), 100); });
  await dormir(2500);
  const nvJourS = await ev(() => CL.son.musique.niveau('jour', 2500));
  await ev(() => { window.__sono[1] = 1; }); await dormir(2500);
  const nvSoirS = await ev(() => CL.son.musique.niveau('soir', 2500));
  ok(await ev(() => !CL.son.musique.reel && CL.son.battement() >= 0), 'la sono aussi : le bal composé en code, son battement');
  ok(Math.abs(nvJour - nvJourS) < 8 && Math.abs(nvSoir - nvSoirS) < 8, `la sono, un vrai morceau à côté des airs composés : l'après-midi ${nvJour.toFixed(1)} dB (airs ${nvJourS.toFixed(1)} dB), le soir ${nvSoir.toFixed(1)} dB (airs ${nvSoirS.toFixed(1)} dB)`);
  await ev(() => { clearInterval(window.__iv); CL.son.sono(0); });
  await ev(() => { CL.son.sono(0); CL.son.musique.base(undefined); });
  // les crédits, dans les Réglages du téléphone
  r = await ev(() => {
    const T = CL.jeu.tel; T.ouvrir('reglages');
    const reg = document.querySelector('#app').textContent;
    document.querySelector('#app [data-a="credits"]').click();
    const cr = [...document.querySelectorAll('#app .cr')], liens = [...document.querySelectorAll('#app .cr a')];
    return { reg: reg.includes('Radio des véhicules') && reg.includes('Crédits musique'), n: cr.length, liens: liens.length, by: liens.filter(a => a.href.includes('/by/4.0')).length, zero: liens.filter(a => a.href.includes('/zero/1.0')).length, txt: document.querySelector('#app').textContent };
  });
  ok(r.reg, 'Réglages : la radio (sa station) et « Crédits musique »');
  ok(r.n === 14 && r.liens === 26 && r.by === 6 && r.zero === 7 && r.txt.includes('Valse du Clos'), `Crédits musique : 13 morceaux (licence et page de chacun : ${r.by} CC BY 4.0, ${r.zero} CC0) et les airs du jeu`);
  await capture('musique-credits');
  await ev(() => CL.jeu.tel.fermer());
}

if (scenario === 'quartier') {
  // Le quartier des Varennes (quartier.js ; Teddy, 29/11/2026 : « une nouvelle route derrière le domaine, en retrait, avec
  // un joli supermarché inclu dans une petite zone d'habitations à immeubles, pas très hautes. avec un tabac et une gare de
  // bus ») : le décor (la rue dans le réseau, pas un raccourci vers le château ; les bâtiments arrêtent) ; en van, en conduite assistée, du
  // domaine au parking du supermarché, à la placette (le demi-tour), à la gare (le sens unique, le quai B), et retour, sans
  // choc ; la vie un mardi à 10 h 30 (habitants, clients et leurs chariots, le tabac, les bancs du square) ; le car de la
  // ligne 12 (il arrive au quai B, les voyageurs y montent, il part à h 22 et s'en va) ; la nuit (personne, les vitrines
  // éteintes, plus de car) ; le dimanche après-midi (le supermarché fermé, pas de car) ; ce que ça coûte ; des captures.
  const Ld = () => CL.jeu.lieux.quartier;
  await ev(() => {
    window.TQ = {
      // la conduite assistée vers c (la mission en cours lui donne sa balise et son itinéraire : remplacés le temps d'aller)
      aller(c, max = 60 * 150) {
        const J = CL.jeu, M = CL.mission, C = CL.ctrl, R = J.reseau;
        let pts = R.itineraire(CL.tr.pos, c);
        const avant = { route: Object.getOwnPropertyDescriptor(M, 'route'), cible: Object.getOwnPropertyDescriptor(M, 'cible') };
        Object.defineProperty(M, 'route', { configurable: true, get: () => pts });
        Object.defineProperty(M, 'cible', { configurable: true, get: () => c });
        let t = 0, chocs = 0, ou = '', arret = 0, loinRue = 0;
        C.id = 1; C.jx = 0; C.jy = 0;
        for (let k = 0; k < max; k++) {
          CL.step(1); t++;
          if (CL.tr.chocVu > 0.15 || CL.tr.frotte > 0.5) { chocs++; if (!ou) ou = ` (en ${CL.tr.pos.x.toFixed(1)}, ${CL.tr.pos.z.toFixed(1)}, en ${CL.tr.v < 0 ? 'reculant' : 'avançant'})`; }
          const d = Math.hypot(CL.tr.pos.x - c.x, CL.tr.pos.z - c.z);
          if (Math.abs(CL.tr.v) < 0.2) arret++; else arret = 0;
          if (d < 7 && arret > 40) break;
          if (k % 30 === 0 && J.reseau && Math.hypot(CL.tr.pos.x - pts[pts.length - 1][0], CL.tr.pos.z - pts[pts.length - 1][1]) > 3 && arret > 600) pts = R.itineraire(CL.tr.pos, c);
        }
        C.id = null; CL.step(20);
        delete M.route; delete M.cible;
        if (avant.route) Object.defineProperty(M, 'route', avant.route);
        if (avant.cible) Object.defineProperty(M, 'cible', avant.cible);
        const d = Math.hypot(CL.tr.pos.x - c.x, CL.tr.pos.z - c.z);
        return { t: (t / 60).toFixed(0), chocs: chocs + ou, d: d.toFixed(1), x: CL.tr.pos.x.toFixed(1), z: CL.tr.pos.z.toFixed(1), ok: d < 8 && !chocs };
      },
      // le personnage poussé hors d'un bâtiment (la collision du décor)
      dehors(x, z) { const p = { x, z }; return CL.col.resoudre(p, 0.3) && Math.hypot(p.x - x, p.z - z) > 0.5; },
      presents: genre => CL.quartier.gens.filter(g => g.present && (!genre || g.genre === genre)).length,
    };
  });
  let r = await ev(() => {
    const J = CL.jeu, L = J.lieux.quartier, log = [];
    try {
      CL.jouer(); CL.step(60); J.minutes = 10 * 60 + 2; CL.step(5);
      const Q = L.Q, I = L.immeubles;
      // le décor : la rue dans le réseau (un itinéraire du domaine au supermarché la prend), pas un raccourci (du domaine au château,
      // on ne passe pas par elle)
      const it = J.reseau.itineraire({ x: -90, z: -1 }, L.supermarche), parRue = it.some(([x, z]) => Math.abs(z - Q.rz) < 1 && x > -140);
      const ch = J.reseau.itineraire({ x: -90, z: -1 }, J.lieux.arrets.chateau), sansRue = !ch.some(([x, z]) => Math.abs(z - Q.rz) < 1 && x > -140);
      log.push([`la rue des Varennes dans le réseau : du domaine au supermarché, l'itinéraire la prend (${it.length} points) ; vers le château, aucun ne passe par elle`, parRue && sansRue]);
      // les bâtiments arrêtent : le supermarché, chaque immeuble, la gare (ses abris)
      const S = Q.sup, bats = [['le supermarché', (S.x0 + S.x1) / 2, (S.z0 + S.z1) / 2], ...I.map(b => [b.nom, (b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2])];
      const passent = bats.filter(([n, x, z]) => !TQ.dehors(x, z)).map(([n]) => n);
      log.push([`les bâtiments arrêtent : le supermarché et les ${I.length} immeubles (${passent.length ? 'on traverse : ' + passent.join(', ') : 'aucun ne se traverse'})`, !passent.length]);
      log.push([`les lieux du quartier : le supermarché, la gare, le tabac, la placette ; ${I.length} immeubles de deux ou trois étages (${I.map(b => b.n + 1).join(', ')} niveaux)`, ['supermarche', 'gare', 'tabac', 'placette', 'J'].every(k => L[k]) && I.length === 5 && I.every(b => b.n >= 2 && b.n <= 3)]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  // en van, en conduite assistée
  r = await ev(() => {
    const J = CL.jeu, L = J.lieux.quartier, log = [];
    try {
      const v = CL.vehicule('van'), p = v.p.pos; CL.teleporter(p.x + Math.cos(v.p.h) * 2.4, p.z - Math.sin(v.p.h) * 2.4, 0); CL.step(3); CL.agir(); CL.finirGeste(); CL.step(5);
      log.push(['au volant du van', J.auVolant && J.veh.genre === 'van']);
      for (const w of CL.voitures()) w.x = w.sens > 0 ? 330 : -330;
      let a = TQ.aller(L.supermarche);
      log.push([`du domaine au parking du supermarché, en conduite assistée : la route du château, la rue des Varennes, l'allée du parking (${a.t} s, arrêté à ${a.d} m, en ${a.x}, ${a.z}) ; aucun choc (${a.chocs})`, a.ok]);
      a = TQ.aller(L.placette);
      log.push([`jusqu'à la placette, au bout de la rue (${a.t} s, à ${a.d} m) ; aucun choc (${a.chocs})`, a.ok]);
      J.minutes = Math.floor(J.minutes / 60) * 60 + 35; CL.step(2); // (le car est reparti)
      a = TQ.aller(L.gare);
      log.push([`demi-tour, puis la gare routière par l'est, le long des quais (sens unique) jusqu'au quai B (${a.t} s, à ${a.d} m, en ${a.x}, ${a.z}) ; aucun choc (${a.chocs})`, a.ok && CL.tr.pos.z < L.Q.gare.ilot[1]]);
      a = TQ.aller({ x: -88, z: -38 });
      log.push([`et retour au domaine, par la sortie ouest de la gare et la route du château (${a.t} s, à ${a.d} m) ; aucun choc (${a.chocs})`, a.ok]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  // la placette, où l'on fait demi-tour : le van arrêté en travers (le joueur au volant), le car de 10 h 22 qui y va (la
  // route de la Garenne, vers le tunnel) l'attend à son bord, sans klaxonner, et passe quand le van s'en va
  r = await ev(() => {
    const J = CL.jeu, L = J.lieux.quartier, Q = CL.quartier, log = [], P = L.Q.placette;
    try {
      J.minutes = 7 * 1440 + 10 * 60 + 12; CL.teleporter(P.x + 1.5, P.z - 0.5, 0.6); CL.step(30);
      let n = 0, c = null;
      while (n++ < 60 * 200) { CL.step(1); c = Q.cars.find(k => k.rot === 7 * 24 + 10 && k.etat === 'depart'); if (c && c.s > c.C.zones[0].i - 25) break; }
      const Zo = c.C.zones[0];
      let klaxon = false, vMax = 0, avant = -1e9;
      // (arrêté au bout de 13 s : à 25 m du bord, il freine en douceur, 0,8 m/s², et finit sans à-coup ; carfluide)
      for (let k = 0; k < 60 * 25; k++) { CL.step(1); if (c.klaxon) klaxon = true; if (k > 60 * 13) vMax = Math.max(vMax, c.v); avant = Math.max(avant, c.x + c.ax * 6); }
      log.push([`le van arrêté en travers de la placette : le car de la ligne 12 (vers le tunnel) l'attend à son bord (son avant en x = ${avant.toFixed(1)}, le bord en ${(P.x - P.r).toFixed(1)} ; ${c.zoneAttente ? 'il attend' : c.etat}), sans klaxonner (${klaxon})`, c.zoneAttente && avant < P.x - P.r + 0.5 && vMax < 0.3 && !klaxon]);
      CL.teleporter(P.x - 30, L.Q.rz - 1.6, -Math.PI / 2); CL.step(10); // (le van s'en va, sur l'autre file)
      const s0 = c.s;
      n = 0; while (n++ < 60 * 20 && c.x < P.x + P.r + 8) CL.step(1);
      log.push([`le van parti, il traverse la placette et prend la route de la Garenne (${(n / 60).toFixed(1)} s, ${(c.s - s0).toFixed(0)} m)`, c.x > P.x + P.r + 8 && c.etat === 'depart']);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  // la vie, un mardi matin
  r = await ev(() => {
    const J = CL.jeu, L = J.lieux.quartier, log = [], Q = CL.quartier;
    try {
      CL.agir(); CL.finirGeste(); CL.step(5);
      J.minutes = 10 * 60 + 30; CL.teleporter(-50, -127, Math.PI); CL.step(60 * 4);
      const n = TQ.presents(), hab = TQ.presents('habitant'), cli = Q.gens.filter(g => g.genre === 'client' && g.present), chariots = cli.filter(g => g.p.outil).length;
      const x0 = cli.map(g => g.p.pos.x + ',' + g.p.pos.z).join(';'); CL.step(60 * 6); const bouge = cli.map(g => g.p.pos.x + ',' + g.p.pos.z).join(';') !== x0;
      log.push([`un mardi, 10 h 30 : ${n} personnes dans le quartier (${hab} habitants, ${cli.length} clients du supermarché dont ${chariots} poussent un chariot, ils vont et viennent : ${bouge}), ${TQ.presents('banc')} sur les bancs du square, ${TQ.presents('lecteur')} lecteur au tabac`,
        n >= 10 && hab >= 5 && cli.length >= 2 && chariots >= 1 && bouge && TQ.presents('banc') === 2 && TQ.presents('lecteur') === 1]);
      log.push(['les vitrines allumées : le supermarché et le tabac sont ouverts', L.vitrines.etat.super === 1 && L.vitrines.etat.tabac === 1]);
      const p = J.joueur.pos; log.push([`personne au milieu de la chaussée de la rue ni dans un bâtiment`, Q.gens.filter(g => g.present && !g.p.assis).every(g => { const q = { x: g.p.pos.x, z: g.p.pos.z }; return !CL.col.resoudre(q, 0.2) || Math.hypot(q.x - g.p.pos.x, q.z - g.p.pos.z) < 0.25; })]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await ev(() => { CL.photo(-20, 22, -104, -50, 0, -150); CL.step(2); });
  await capture('quartier-ensemble');
  await ev(() => { CL.photo(-56, 4.5, -124, -61, 2.4, -152); CL.step(2); });
  await capture('quartier-supermarche');
  await ev(() => { CL.photo(-17, 2.4, -129, -24, 2.1, -146); CL.step(2); });
  await capture('quartier-tabac');
  await ev(() => { CL.photo(36, 11, -121, 6, 4, -143); CL.step(2); });
  await capture('quartier-residence');
  await ev(() => CL.photo());
  // le car de la ligne 12
  r = await ev(() => {
    const J = CL.jeu, L = J.lieux.quartier, log = [], Q = CL.quartier;
    let car = Q.car;
    try {
      // (on attend dans le square, loin de son chemin)
      // (le car de 12 h 22 ; on vient au quai quand il entre dans la rue : ceux qui attendent sont arrivés hors de la vue)
      CL.teleporter(8, -158, Math.PI); J.minutes = 11 * 60 + 40; CL.step(10);
      let n = 0, venu = false;
      while (n++ < 60 * 60 * 3) { CL.step(1); car = Q.cars.find(c => c.rot === 12) || car; if (!venu && car.rot === 12 && car.etat === 'route' && car.s > car.C.iQuai - 110) { venu = true; CL.teleporter(-104, -132, Math.PI); } if (car.rot === 12 && car.etat === 'quai') break; }
      const tArr = J.minutes, monte = Q.gens.filter(g => g.genre === 'voyageur' && !g.assis);
      log.push([`le car de la ligne 12 monte la route du château, entre dans la rue et la gare, s'arrête au quai B (arrivé à ${Math.floor(tArr / 60) % 24} h ${String(Math.floor(tArr % 60)).padStart(2, '0')}, ${(n / 60).toFixed(0)} s après 10 h 58)`, car.etat === 'quai' && Math.hypot(car.x - L.gare.x, car.z - (L.Q.gare.bord + 1.42)) < 5]);
      const attendaient = monte.filter(g => g.present).length;
      n = 0; while (car.etat === 'quai' && n++ < 60 * 60 * 2) CL.step(1);
      const tDep = J.minutes % 60, partis = monte.filter(g => !g.present).length;
      log.push([`ceux qui attendaient debout (${attendaient}) sont montés dans le car avant qu'il reparte (${partis} sur ${monte.length})`, partis === monte.length && attendaient >= 1]);
      log.push([`il repart à h 22, ou dès qu'il a laissé monter (au quai à ${Math.floor(tArr % 60)} min, reparti à ${Math.floor(tDep)} min)`, car.etat === 'depart' && (tArr % 60 >= 22 ? tDep - tArr % 60 < 6 : tDep >= 22 && tDep < 24)]);
      // (jusqu'au milieu du tunnel : une capture)
      const G = CL.relief.GARENNE;
      n = 0; while (car.etat !== 'absent' && n++ < 60 * 60 * 6) { CL.step(1); if (CL.relief.sousVoute(car.x, car.z) && CL.relief.axeTunnel(car.x, car.z).s > G.L * 0.45) break; }
      window.CARTUNNEL = { car, n };
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await ev(() => { const c = window.CARTUNNEL.car, fx = Math.sin(c.h), fz = Math.cos(c.h); CL.photo(c.x + fx * 16 - fz * 1.5, 2.4, c.z + fz * 16 + fx * 1.5, c.x, 1.6, c.z); CL.step(2); });
  await capture('quartier-car-tunnel');
  await ev(() => CL.photo());
  r = await ev(() => {
    const J = CL.jeu, log = [], car = window.CARTUNNEL.car;
    let n = window.CARTUNNEL.n;
    try {
      while (car.etat !== 'absent' && n++ < 60 * 60 * 6) CL.step(1);
      log.push([`il sort de la gare vers l'est, prend la route de la Garenne et son tunnel, et s'en va (${car.etat}, ${(n / 60).toFixed(0)} s), sans rien heurter (feux de détresse : ${car.detresse > 0})`, car.etat === 'absent' && !(car.detresse > 0)]);
      // le prochain : au quai, pour la capture
      J.minutes = Math.floor(J.minutes / 60) * 60 + 58; CL.step(5);
      n = 0; while (car.etat !== 'quai' && n++ < 60 * 60 * 3) CL.step(1);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await ev(() => { const c = CL.quartier.car; CL.photo(c.x + 9, 4.5, c.z + 9, c.x, 1.6, c.z); CL.step(2); });
  await capture('quartier-gare-car');
  await ev(() => CL.photo());
  // la ligne 12, une boucle (autocar.js ; Teddy, 29/11/2026) : il arrive de l'est dans la voie z = 8,3, traverse le bourg,
  // tourne à droite dans la route du château, monte au quai B ; au départ, il sort de la gare à gauche, file vers l'est sur
  // sa file jusqu'à la placette, prend la route de la Garenne et son tunnel (ses phares allumés sous la voûte, de jour),
  // cède le passage avant la départementale (une voiture qu'on lance vers lui : il l'attend), tourne à gauche dans la voie
  // z = 11,7, disparaît au bout est ; sans heurter personne
  r = await ev(() => {
    const J = CL.jeu, Q = CL.quartier, log = [], voit = CL.voitures();
    try {
      // (un mardi ; on regarde d'ailleurs : le car de 10 h 22 apparaît au bout est, hors de la vue)
      J.minutes = 7 * 1440 + 9 * 60 + 20; CL.teleporter(8, -158, Math.PI); CL.step(10);
      let n = 0, c = null;
      while (n++ < 60 * 120 && !(c = Q.cars.find(k => k.rot === 7 * 24 + 10 && k.etat !== 'absent'))) CL.step(1);
      const x0 = c ? c.x : 0, z0 = c ? c.z : 0;
      log.push([`le car de 10 h 22 apparaît au bout est de la départementale, hors de la vue, dans la voie z = 8,3 (en ${x0.toFixed(0)}, ${z0.toFixed(1)})`, !!c && x0 > 250 && Math.abs(z0 - 8.3) < 0.3]);
      // (on le suit de loin : de quoi voir le bourg et le carrefour)
      let ecartVoie = 0, tourne = false, detresse = 0, chocs = 0, double = 0;
      const chocV = () => { for (const v of voit) if (v.cogne || v.detresse > 0) chocs++; };
      n = 0;
      while (n++ < 60 * 400 && c.etat === 'route') {
        CL.step(1); chocV(); detresse = Math.max(detresse, c.detresse);
        if (c.sens < 0 && c.dep === 0 && c.x < 300 && c.x > -150) ecartVoie = Math.max(ecartVoie, Math.abs(c.z - 8.3));
        if (c.dep) double++;
        if (c.x < -173 && c.x > -176 && c.z < -6 && Math.abs(c.h) > 2.9) tourne = true;
      }
      log.push([`il roule vers l'ouest dans sa voie (à ${ecartVoie.toFixed(2)} m de son axe au plus${double ? ', il a doublé un cycliste' : ''}), tourne à droite dans la route du château, sur sa file, et monte au quai B (${c.etat})`, ecartVoie < 0.3 && tourne && c.etat === 'quai']);
      n = 0; while (n++ < 60 * 200 && c.etat !== 'depart') CL.step(1);
      // la sortie de la gare, la rue vers l'est (sur sa file), la route de la Garenne, le tunnel
      const C = c.C, xc = C.X[C.iCede], zE = CL.quartier.L.Q.rz + 1.6, rE = C.morceaux.rueEst, G = CL.relief.GARENNE;
      let rue = 0, voute = 0, phares = 0, garenne = 9;
      n = 0;
      while (n++ < 60 * 300 && c.etat === 'depart' && !(c.s > C.iCede - 1.5 && c.v < 0.3)) {
        CL.step(1); chocV(); detresse = Math.max(detresse, c.detresse);
        if (c.s > rE[0] + 4 && c.s < rE[1]) rue = Math.max(rue, Math.abs(c.z - zE));
        if (CL.relief.sousVoute(c.x, c.z)) { voute++; if (c.phares.groupe.visible) phares++; }
        if (c.s > rE[1]) garenne = Math.min(garenne, CL.relief.procheGarenne(c.x, c.z, 9));
      }
      log.push([`au départ, il sort de la gare à gauche et file vers l'est sur sa file (à ${rue.toFixed(2)} m de son axe au plus), prend la route de la Garenne (à ${garenne.toFixed(1)} m de son axe au plus près : pas sur l'autre file ? ${garenne > 1}) et passe sous la voûte (${(voute / 60).toFixed(1)} s), ses phares allumés de jour (${voute ? Math.round(phares / voute * 100) : 0} %)`, rue < 0.3 && voute > 60 * 6 && phares === voute && garenne > 1]);
      // au carrefour de la départementale : une voiture lancée vers le carrefour, de l'est, dans la voie z = 8,3 : il l'attend
      const w = voit.find(v => v.sens < 0);
      w.x = xc + 45; w.z = w.zVoie; w.v = w.vmax; w.dep = 0;
      let attendu = true, passee = false;
      n = 0; while (n++ < 60 * 60 && !c.cedeFait) { CL.step(1); chocV(); if (w.x < xc - 9) passee = true; }
      attendu = passee;
      const tCede = c.tCede;
      if (c.etat === 'absent') log.push([`(disparu : ${c.pourquoi}, en ${c.s.toFixed(0)})`, false]);
      log.push([`au bout de la route de la Garenne, il s'arrête avant la départementale (l'avant à ${(-(C.Z[C.iCede] + 6) + 6.6).toFixed(1)} m de la voie, en x = ${xc.toFixed(1)}) et cède le passage : la voiture qui arrive passe d'abord (${passee}), puis il tourne (${tCede.toFixed(1)} s d'attente)`, attendu && c.cedeFait && C.Z[C.iCede] + 6.05 < 6.6 && Math.abs(xc - G.S.x + 1.6) < 0.3]);
      let voie = 0, xMax = -1e9;
      n = 0;
      while (n++ < 60 * 300 && c.etat !== 'absent') {
        CL.step(1); chocV(); detresse = Math.max(detresse, c.detresse);
        if (c.sens > 0 && c.dep === 0 && c.x > G.S.x + 12) voie = Math.max(voie, Math.abs(c.z - 11.7));
        xMax = Math.max(xMax, c.x < 1e5 ? c.x : xMax);
      }
      log.push([`il tourne à gauche dans la voie z = 11,7 (à ${voie.toFixed(2)} m de son axe au plus) et disparaît au bout est (vu jusqu'en x = ${xMax.toFixed(0)} ; ${c.etat}, ${c.pourquoi}, à ${J.heureTxt})`, voie < 0.3 && xMax > 440 && c.etat === 'absent' && c.pourquoi === 'au bout']);
      log.push([`sans heurter personne : ni feux de détresse (${detresse.toFixed(1)}), ni voiture touchée (${chocs})`, detresse === 0 && chocs === 0]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  // la nuit ; le dimanche
  r = await ev(() => {
    const J = CL.jeu, L = J.lieux.quartier, log = [], Q = CL.quartier, car = Q.car;
    try {
      // (de nuit, loin, puis on revient : ils sont partis hors de la vue)
      J.minutes = Math.floor(J.minutes / 1440) * 1440 + 23 * 60; CL.teleporter(-90, -20, 0); CL.step(60 * 3);
      CL.teleporter(-50, -127, Math.PI); CL.step(60 * 2);
      log.push([`la nuit (23 h) : personne dans le quartier (${TQ.presents()}), les vitrines éteintes, plus de car (${car.etat})`, TQ.presents() === 0 && L.vitrines.etat.super < 0.2 && L.vitrines.etat.tabac < 0.2 && car.etat === 'absent']);
      J.minutes = 5 * 1440 + 14 * 60; CL.teleporter(-90, -20, 0); CL.step(60 * 3); // (le dimanche 13 décembre, 14 h)
      CL.teleporter(-50, -127, Math.PI); CL.step(60 * 2);
      log.push([`le dimanche, 14 h : le supermarché et le tabac fermés (${TQ.presents('client')} client), pas de car (${car.etat}) ; des habitants se promènent (${TQ.presents('habitant')})`, TQ.presents('client') === 0 && L.vitrines.etat.super < 0.2 && car.etat === 'absent' && TQ.presents('habitant') >= 3]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await ev(() => { CL.jeu.minutes = 4 * 1440 + 21 * 60; CL.step(30); CL.photo(-30, 9, -112, -55, 1, -150); CL.step(2); });
  await capture('quartier-nuit');
  await ev(() => CL.photo());
  // ce que ça coûte, un mardi à 10 h 30, dans la rue, regardant le supermarché ; et du domaine
  const mesures = await ev(() => {
    const J = CL.jeu; J.minutes = 7 * 1440 + 10 * 60 + 30; CL.teleporter(-50, -127, Math.PI); CL.step(60 * 6);
    const a = CL.bench(120); CL.teleporter(-99, -55, Math.PI); CL.step(60 * 2); const b = CL.bench(120);
    return [a, b];
  });
  console.log('dans le quartier, un mardi à 10 h 30 : ' + mesures[0] + '\nau domaine : ' + mesures[1]);
}

if (scenario === 'chariots') {
  // Les chariots du Grand Panier (chariots.js ; Teddy, 09/12/2026 : « les chariots du supermarché qui sont transparent, on
  // doit pouvoir les pousser en voiture ou a pied ») : le modèle (en instances, la grille dans le shader) ; les laissés, dans
  // aucune boîte ; à pied, en marchant dedans, puis à la poignée (« Pousser le chariot », les mains dessus, « Lâcher le
  // chariot ») contre une voiture garée ; à l'abri, en prendre un et le ranger ; le van à 10 m/s (renversé, « Relever le
  // chariot ») et au pas (poussé devant) ; une voiture prise ; contre une voiture garée, lancé ; le car de la ligne 12 et une
  // voiture de la départementale qui l'écartent sans s'arrêter ; les clients et le leur (le van arrive : ils s'écartent
  // avec) ; l'employé qui ramène les éparpillés ; la sauvegarde (la page rechargée, « Continuer ») ; la nuit ; des captures
  // (de près, la caméra de jeu, de loin, la nuit) ; le coût.
  await ev(() => {
    const f = x => +x.toFixed(2);
    window.TC = {
      f,
      marcher(wx, wz, s, fleches = true) { CL.ctrl.fleches = fleches; for (let k = 0; k < s * 60; k++) { const fx = Math.sin(CL.cam.yaw), fz = Math.cos(CL.cam.yaw); CL.ctrl.kx = -fz * wx + fx * wz; CL.ctrl.ky = -fx * wx - fz * wz; CL.step(1); } CL.ctrl.kx = 0; CL.ctrl.ky = 0; CL.ctrl.fleches = false; CL.step(5); },
      // ce qui reste d'un chariot dans une boîte (un mur, une voiture garée, un abri), en mètres
      dansBoite(c) {
        let m = 0;
        for (const k of [-1, 1]) {
          const o = c.couche ? c.s * 0.5 : 0, P = { x: c.x + Math.cos(c.h) * o + Math.sin(c.h) * k * (c.couche ? 0.22 : 0.25), z: c.z - Math.sin(c.h) * o + Math.cos(c.h) * k * (c.couche ? 0.22 : 0.25) }, x0 = P.x, z0 = P.z;
          CL.col.resoudre(P, (c.couche ? 0.42 : 0.3) - 0.03, false, c.y); m = Math.max(m, Math.hypot(P.x - x0, P.z - z0));
        }
        return f(m);
      },
      libres: () => CL.chariots.liste.filter(c => c.etat === 'libre'),
      // posé là, immobile
      poser(c, x, z, h) { c.x = x; c.z = z; c.h = h; c.vx = c.vz = c.w = 0; c.couche = false; c.phi = 0; c.phiV = 0; c.sale = true; c.dort = true; c.y = CL.relief.sol(x, z, 0.03); },
      // les sons des chariots (audio.js chariotCourses), comptés par sorte
      sons: {},
      espion() { const s = CL.son; if (!s.chariotCourses) return; const f0 = s.chariotCourses.bind(s); s.chariotCourses = (nom, k, v) => { if (k > 0.02) TC.sons[nom] = (TC.sons[nom] || 0) + 1; return f0(nom, k, v); }; },
      // lancé contre lui, au volant (genre), de (x, z) au cap h, à la vitesse v (puis freiner) ; rend la vitesse au contact
      lancer(c, x, z, h, v, max = 360) {
        CL.teleporter(x, z, h); CL.step(3);
        let au = 0;
        for (let k = 0; k < max; k++) { CL.ctrl.ky = Math.abs(CL.tr.v) < v ? -1 : 0; CL.step(1); if (!au && Math.hypot(c.vx, c.vz) > 0.4) { au = Math.abs(CL.tr.v); break; } }
        CL.ctrl.ky = 1; CL.step(70); CL.ctrl.ky = 0; CL.step(240);
        return f(au);
      },
    };
    TC.espion();
    const v = CL.vehicule('van').p; TC.van0 = { x: v.pos.x, z: v.pos.z, h: v.h };
  });
  // (le coût devant le supermarché : un mardi à 10 h 30, dans l'allée du parking, face aux abris et au magasin)
  const cout = await ev(() => {
    const J = CL.jeu, o = {};
    CL.jouer(); CL.step(60); J.minutes = 7 * 1440 + 10 * 60 + 30; CL.teleporter(-60, -136, Math.PI); CL.step(60 * 6);
    for (const q of ['haut', 'moyen']) { CL.palier(q); CL.step(30); CL.bench(30); o[q] = CL.bench(150) + ', jeu ' + CL.profil(120).jeu + ' ms'; }
    CL.palier('haut');
    return o;
  });
  for (const q in cout) console.log(`devant le supermarché (${q}) : ${cout[q]}`);
  // des captures (un mardi à 10 h 30) : de près, l'abri, de loin, de très loin (la grille ni ne scintille ni ne disparaît)
  const vues = [
    ['chariots-pres', [-51.6, 1.6, -136.7], [-53.4, 0.6, -140.2]],
    ['chariots-abri', [-57.2, 1.9, -136.8], [-60.3, 0.7, -141.5]],
    ['chariots-loin', [-30, 6, -112], [-55, 0.8, -140]],
    ['chariots-tresloin', [-5, 14, -80], [-55, 0.8, -140]],
  ];
  await ev(() => { TC.aPlace = CL.chariots.places.map(p => p.occ); }); // (les chariots laissés, chacun par sa place du démarrage)
  for (const [nom, P, V] of vues) { await ev((P, V) => { CL.photo(...P, ...V); CL.step(2); }, P, V); await capture(nom); }
  // la caméra de jeu : à la poignée, dans l'allée
  await ev(() => {
    const J = CL.jeu, C = CL.chariots, c = C.liste[TC.aPlace[3]];
    CL.photo(); J.joueur.placer(c.x - Math.sin(c.h) * 1.1, c.z - Math.cos(c.h) * 1.1, c.h); CL.step(3); CL.agir(); CL.step(30);
    TC.marcher(1, 0, 1.5); TC.marcher(0, 1, 1); CL.step(20);
  });
  await capture('chariots-jeu');
  await ev(() => { const C = CL.chariots; CL.agir(); CL.step(30); C.poser(C.liste[TC.aPlace[3]], 3); CL.step(5); });
  let r = await ev(() => {
    const J = CL.jeu, C = CL.chariots, log = [], f = TC.f;
    try {
      J.minutes = 7 * 1440 + 10 * 60 + 30; CL.teleporter(-58, -134, Math.PI); CL.step(90); // (un mardi à 10 h 30)
      const nR = C.rangs.map(r => r.l.length), libres = TC.libres(), dans = libres.filter(c => TC.dansBoite(c) > 0.01);
      log.push([`47 chariots, un seul modèle en instances (le corps plein et son ombre, la grille et les rabats sans ombre, les roulettes, les courses : ${C.maillages.map(m => m.count).join(', ')}) ; 34 emboîtés dans les quatre files des deux abris (${nR.join(', ')}), 11 laissés sur le parking, dans aucune boîte (${dans.map(c => c.i).join(', ') || 'aucun'}), 2 aux clients`,
        C.liste.length === 47 && nR.join() === '9,8,10,7' && libres.length === 11 && !dans.length && !C.corps.material.transparent && C.corps.castShadow
        && C.mGrille.material.transparent && C.mGrille.material.depthWrite && !C.mGrille.castShadow && !C.rabats.castShadow]);
      // 1. en marchant dedans (au clavier, 1,6 m/s), vers l'ouest : il roule devant, puis s'arrête de lui-même
      const c = C.liste[TC.aPlace[3]]; TC.poser(c, -55, -138.3, 0.3);
      J.joueur.placer(-54.1, -138.3, -Math.PI / 2); CL.step(5);
      TC.marcher(-1, 0, 3);
      const d1 = f(-55 - c.x), roule = !c.dort; CL.step(60 * 4);
      log.push([`à pied, en marchant dedans 3 s (à 1,6 m/s) : poussé de ${d1} m devant soi, il roule encore un peu (${roule}) puis s'arrête de lui-même (${c.dort}) ; personne dans personne (${f(Math.hypot(c.x - J.joueur.pos.x, c.z - J.joueur.pos.z))} m)`, d1 > 3.5 && roule && c.dort && Math.hypot(c.x - J.joueur.pos.x, c.z - J.joueur.pos.z) > 0.6]);
      // 2. à la poignée : « Pousser le chariot », les mains dessus, on le pousse vers l'est, plus lentement
      TC.poser(c, -58, -138.3, Math.PI / 2); J.joueur.placer(-59.6, -138.1, Math.PI / 2); CL.step(5);
      const e1 = C.action(J.joueur), t1 = e1 && e1.txt; CL.agir(); CL.step(30);
      const tenu = C.tenu === c, mains = !!J.joueur.outil && Math.abs(J.joueur.outil.d[1] * J.joueur.m.echelle - 1.02) < 0.01;
      const x0 = c.x; let vmax = 0; CL.ctrl.fleches = true;
      for (let k = 0; k < 180; k++) { const fx = Math.sin(CL.cam.yaw), fz = Math.cos(CL.cam.yaw); CL.ctrl.kx = -fz; CL.ctrl.ky = -fx; CL.step(1); vmax = Math.max(vmax, J.joueur.v); }
      CL.ctrl.kx = CL.ctrl.ky = 0; CL.ctrl.fleches = false; CL.step(5);
      const devant = f((c.x - J.joueur.pos.x) * Math.sin(J.joueur.h) + (c.z - J.joueur.pos.z) * Math.cos(J.joueur.h)), t2 = C.action(J.joueur) && C.action(J.joueur).txt;
      log.push([`« ${t1} » ; tenu, les mains sur la poignée (à 1,02 m du sol) : ${tenu && mains} ; 3 s au clavier vers l'est : ${f(c.x - x0)} m, à ${f(vmax)} m/s au plus (1,4 voulu), le chariot à ${devant} m devant soi, tourné comme soi ; « ${t2} »`,
        t1 === 'Pousser le chariot' && tenu && mains && c.x - x0 > 3 && vmax < 1.6 && devant > 0.9 && devant < 1.15 && Math.abs(Math.sin(c.h - J.joueur.h)) < 0.05 && t2 === 'Lâcher le chariot']);
      // contre une voiture garée (rang A, en x = -50,25) : il s'y arrête, et nous avec
      CL.ctrl.fleches = true;
      for (let k = 0; k < 60 * 8 && J.joueur.pos.x < -50.5; k++) { const fx = Math.sin(CL.cam.yaw), fz = Math.cos(CL.cam.yaw); CL.ctrl.kx = -fz; CL.ctrl.ky = -fx; CL.step(1); }
      CL.ctrl.kx = CL.ctrl.ky = 0; CL.ctrl.fleches = false;
      TC.marcher(0, 1, 4);
      const contre = TC.dansBoite(c), zj = f(J.joueur.pos.z);
      log.push([`poussé contre une voiture garée (rang A) : il s'y arrête (${contre} m dedans), et nous derrière lui (z = ${zj})`, contre < 0.02 && C.tenu === c && J.joueur.pos.z < -136.4]);
      CL.agir(); CL.step(30);
      log.push([`« Lâcher le chariot » : les mains libres, il reste là`, !C.tenu && !J.joueur.outil && c.etat === 'libre']);
      // 3. à l'abri : en prendre un (le dernier emboîté), le remettre en le poussant droit dedans
      const R0 = C.rangs[0], n0 = R0.l.length;
      J.joueur.placer(R0.x, R0.zb + 0.8, Math.PI); CL.step(5);
      const t3 = C.action(J.joueur) && C.action(J.joueur).txt; CL.agir(); CL.step(60);
      const sorti = C.tenu, n1 = R0.l.length, rabat = f(C.liste[R0.l[R0.l.length - 1]].rabat);
      TC.marcher(0, -1, 2); CL.step(60);
      const n2 = R0.l.length, der = C.liste[R0.l[R0.l.length - 1]], avant = C.liste[R0.l[R0.l.length - 2]];
      log.push([`« ${t3} » : le dernier de la file sorti (${n0} puis ${n1}), tenu, le rabat de celui de devant retombé (${rabat}) ; poussé droit dans la file, il s'y emboîte (${n2}), lâché, le rabat de celui de devant levé (${f(avant.rabat)})`,
        t3 === 'Prendre un chariot' && !!sorti && n1 === n0 - 1 && rabat === 0 && n2 === n0 && der === sorti && der.etat === 'rang' && !C.tenu && avant.rabat > 1.2]);
      // 4. le van, lancé à 10 m/s dans l'allée : il part, se renverse, reste couché, dans aucune boîte ; « Relever le chariot »
      CL.remonter('van'); CL.step(10);
      const c4 = C.liste[TC.aPlace[4]]; TC.poser(c4, -58, -138.3, 0);
      const s0 = { ...TC.sons }, v4 = TC.lancer(c4, -38, -138.3, -Math.PI / 2, 10);
      log.push([`le van à ${v4} m/s : il le projette (à ${f(-58 - c4.x)} m), le renverse (${c4.couche}), il ne traverse rien (${TC.dansBoite(c4)} m) ; un bruit de ferraille (${(TC.sons.choc || 0) - (s0.choc || 0)}), sa chute (${(TC.sons.tombe || 0) - (s0.tombe || 0)})`,
        v4 > 8 && Math.abs(c4.x + 58) > 6 && c4.couche && TC.dansBoite(c4) < 0.02 && (TC.sons.choc || 0) > (s0.choc || 0) && (TC.sons.tombe || 0) > (s0.tombe || 0)]);
      // 5. le van au pas (3 m/s) : il le pousse devant lui, debout, et passe
      const c5 = C.liste[TC.aPlace[0]]; TC.poser(c5, -58, -138.3, Math.PI / 2);
      const v5 = TC.lancer(c5, -48, -138.3, -Math.PI / 2, 3, 600);
      log.push([`le van à ${v5} m/s : il le pousse devant lui (${f(-58 - c5.x)} m), sans le renverser (${!c5.couche}), dans aucune boîte (${TC.dansBoite(c5)} m)`, v5 > 2 && v5 < 4 && c5.x < -59 && !c5.couche && c5.phi === 0 && TC.dansBoite(c5) < 0.02]);
      CL.ctrl.ky = 1; CL.step(60); CL.ctrl.ky = 0; CL.agir(); CL.finirGeste(); CL.step(10);
    } catch (e) { log.push(['interrompu : ' + e.message + ' ' + String(e.stack || '').split('\n').slice(1, 3).join(' / '), false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  // relever le renversé, à pied ; une voiture prise ; les clients ; le car de la ligne 12
  r = await ev(() => {
    const J = CL.jeu, C = CL.chariots, Q = CL.quartier, log = [], f = TC.f;
    try {
      // 6. « Relever le chariot » : celui que le van a renversé
      const c4 = C.liste[TC.aPlace[4]];
      const P4 = { x: c4.x, z: c4.z };
      for (const [dx, dz] of [[0, 1.1], [0, -1.1], [1.1, 0], [-1.1, 0], [0.8, 0.8], [-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8]]) { J.joueur.placer(P4.x + dx, P4.z + dz, Math.atan2(-dx, -dz)); CL.step(3); const a = C.action(J.joueur); if (a && a.ch === c4) break; }
      const e6 = C.action(J.joueur), t6 = e6 && e6.ch === c4 && e6.txt;
      CL.agir(); CL.step(90);
      log.push([`« ${t6} » : il est debout (${!c4.couche}, ${f(c4.phi)}), sur ses roulettes, dans aucune boîte (${TC.dansBoite(c4)} m)`, t6 === 'Relever le chariot' && !c4.couche && c4.phi === 0 && c4.etat === 'libre' && TC.dansBoite(c4) < 0.02]);
      // 7. une voiture garée du parking, prise : lancée à 7 m/s sur un chariot (le van rendu à sa place, hors du parking)
      { const v = CL.vehicule('van').p; v.placer(TC.van0.x, TC.van0.z, TC.van0.h); CL.step(2); }
      // (une figée du quartier, rang C : x = -49,45, z = -143,2, nez au nord)
      let g = null;
      for (const k of [1, -1]) { J.joueur.placer(-49.45 - k * 2.1, -143.2, Math.PI); CL.step(4); g = CL.voitureProche; if (g && Math.hypot(g.x + 49.45, g.z + 143.2) < 0.3) break; }
      CL.agir(); CL.finirGeste(); CL.step(10);
      const prise = J.auVolant && J.veh.genre === 'voiture';
      const c7 = C.liste[TC.aPlace[6]]; TC.poser(c7, -58, -138.3, 2.2);
      const s0 = { ...TC.sons }, v7 = TC.lancer(c7, -40, -138.3, -Math.PI / 2, 7);
      log.push([`une voiture du parking prise (${prise}), à ${v7} m/s : le chariot part (à ${f(Math.hypot(c7.x + 58, c7.z + 138.3))} m), ${c7.couche ? 'renversé' : 'debout'}, dans aucune boîte (${TC.dansBoite(c7)} m) ; la ferraille (${(TC.sons.choc || 0) - (s0.choc || 0)})`,
        prise && v7 > 5 && Math.hypot(c7.x + 58, c7.z + 138.3) > 4 && TC.dansBoite(c7) < 0.02 && (TC.sons.choc || 0) > (s0.choc || 0)]);
      // tous les libres, après ces chocs : dans aucune boîte, sur le sol
      const dans = TC.libres().filter(c => TC.dansBoite(c) > 0.02 || Math.abs(c.y - CL.relief.sol(c.x, c.z, c.y)) > 0.05);
      log.push([`après les chocs, aucun chariot dans une voiture garée, un mur, un abri, ni sous le sol (${dans.map(c => c.i + ' en ' + f(c.x) + ', ' + f(c.z)).join(' ; ') || 'aucun'})`, !dans.length]);
      // 7 bis. à vélo (un vélo garé du quartier, pris) : lancé à 4 m/s sur un chariot, il le pousse (la voiture remise à sa place)
      CL.ctrl.ky = 1; CL.step(40); CL.ctrl.ky = 0; CL.agir(); CL.finirGeste(); CL.step(10);
      { const w = CL.vehicule('voiture'); if (w) w.p.placer(-49.45, -143.2, Math.PI); CL.step(2); }
      const G = CL.gares.filter(g => !g.pris).sort((a, b) => Math.hypot(a.x + 60, a.z + 140) - Math.hypot(b.x + 60, b.z + 140))[0];
      if (!G || Math.hypot(G.x + 60, G.z + 140) > 70) log.push([`un vélo garé près du supermarché (${G ? f(G.x) + ', ' + f(G.z) : 'aucun'})`, false]);
      else {
        const co = Math.cos(G.h), si = Math.sin(G.h);
        for (const k of [0.75, -0.75, 1.1, -1.1]) { J.joueur.placer(G.x - co * k, G.z + si * k, G.h); CL.step(3); if (CL.veloProche) break; }
        CL.prendreVelo(CL.veloProche); CL.finirGeste(); CL.step(5);
        const aVelo = J.auVolant && J.veh.genre === 'velo';
        const cV = C.liste[TC.aPlace[2]]; TC.poser(cV, -58, -138.3, 1.9);
        const vV = TC.lancer(cV, -46, -138.3, -Math.PI / 2, 4, 600);
        log.push([`à vélo (${aVelo}), à ${vV} m/s : le chariot poussé (à ${f(Math.hypot(cV.x + 58, cV.z + 138.3))} m), dans aucune boîte (${TC.dansBoite(cV)} m)`, aVelo && vV > 2.5 && Math.hypot(cV.x + 58, cV.z + 138.3) > 0.8 && TC.dansBoite(cV) < 0.02]);
        const velo = J.veh;
        CL.ctrl.ky = 1; CL.step(40); CL.ctrl.ky = 0; CL.agir(); CL.finirGeste(); CL.step(10);
        if (velo && velo.genre === 'velo') { velo.p.placer(G.x, G.z, G.h); CL.step(2); } // (reposé à l'arceau : l'allée dégagée, pour l'employé)
      }
      // 8. les clients et leur chariot : le van qui arrive sur l'un d'eux, il s'écarte avec
      CL.remonter('van'); CL.step(5);
      J.minutes = 7 * 1440 + 10 * 60 + 40; CL.teleporter(-58, -134, Math.PI); CL.step(60 * 3);
      let vus = [], essai = null;
      for (let e = 0; e < 8 && !essai; e++) {
      if (e) CL.step(60 * 2);
      vus = C.clients.filter(c => !c.cache);
      // (ils vont et viennent devant le magasin, z = -148,5 : le van arrive par une allée du parking, ou le long de la façade)
      for (const ch of vus) {
        for (let a = 0; a < 16 && !essai; a++) {
          const ux = Math.sin(a * Math.PI / 8), uz = Math.cos(a * Math.PI / 8), x = ch.x + ux * 10, z = ch.z + uz * 10, P = { x, z };
          CL.col.resoudre(P, 1.8, false, 0); if (Math.hypot(P.x - x, P.z - z) > 0.01) continue;
          let libre = true; for (let s = 2; s < 9 && libre; s += 0.5) { const Q2 = { x: ch.x + ux * s, z: ch.z + uz * s }; CL.col.resoudre(Q2, 0.9, false, 0); if (Math.hypot(Q2.x - ch.x - ux * s, Q2.z - ch.z - uz * s) > 0.01) libre = false; }
          if (libre) essai = { ch, x, z, h: Math.atan2(-ux, -uz) };
        }
        if (essai) break;
      }
      }
      if (!essai) log.push([`un client avec son chariot devant le magasin, abordable en van (${vus.map(c => f(c.x) + ', ' + f(c.z)).join(' ; ')})`, false]);
      else {
        const ch = essai.ch, t = ch.client, p0 = { x: t.p.pos.x, z: t.p.pos.z }, v = CL.tr;
        CL.teleporter(essai.x, essai.z, essai.h); CL.step(3);
        let dmin = 9, fuit = false, colle = 0, ecart = 0;
        for (let k = 0; k < 60 * 4; k++) {
          CL.ctrl.ky = Math.abs(v.v) < 4 ? -0.7 : 0; CL.step(1);
          if (t.fuite > 0 || t.p.sautT > 0) fuit = true;
          const ax = Math.sin(v.h), az = Math.cos(v.h);
          for (const off of v.d.off) dmin = Math.min(dmin, Math.hypot(ch.x - v.pos.x - ax * off, ch.z - v.pos.z - az * off) - v.d.r);
          const E = t.p.m.echelle, d = 0.5 * E + 0.53;
          ecart = Math.max(ecart, Math.hypot(ch.x - t.p.pos.x - Math.sin(t.p.h) * d, ch.z - t.p.pos.z - Math.cos(t.p.h) * d));
        }
        CL.ctrl.ky = 1; CL.step(60); CL.ctrl.ky = 0; CL.step(30);
        log.push([`le van à 4 m/s sur un client et son chariot : il s'écarte (${fuit}, de ${f(Math.hypot(t.p.pos.x - p0.x, t.p.pos.z - p0.z))} m), son chariot avec lui, toujours dans ses mains (${f(ecart)} m), jamais sous le van (le plus près : ${f(dmin)} m du bord)`,
          fuit && ecart < 0.05 && dmin > 0]);
      }
      CL.agir(); CL.finirGeste(); CL.step(10);
      // 9. le car de la ligne 12 : à son départ du quai B, un chariot sur la rue devant lui (z = -123,4) ; il ne s'arrête pas,
      // l'écarte, passe ; le chariot dans aucune boîte
      // (le van rendu à sa place, la voiture prise remise à la sienne : l'allée dégagée, pour l'employé)
      { const v = CL.vehicule('van').p; v.placer(TC.van0.x, TC.van0.z, TC.van0.h); const w = CL.vehicule('voiture'); if (w) w.p.placer(-49.45, -143.2, Math.PI); }
      J.joueur.placer(-62, -133, 0); J.minutes = 7 * 1440 + 11 * 60 + 40; CL.step(10);
      let car = null, n = 0;
      while (n++ < 60 * 60 * 3) { CL.step(1); car = Q.cars.find(c => (c.etat === 'route' || c.etat === 'depart') && c.ax > 0.9 && c.x > -84 && c.x < -70 && Math.abs(c.z + 123.4) < 1); if (car) break; }
      if (!car) log.push(['le car de la ligne 12 repart du quai B vers l\'est', false]);
      else {
        const c9 = C.liste[TC.aPlace[9]]; TC.poser(c9, car.x + 18, car.z + 0.4, 0.7);
        let vMin = 99, vAv = car.v, freine = 0, n2 = 0, dmin = 9;
        while (n2++ < 60 * 12 && car.x < c9.x + 12) {
          CL.step(1); if (car.v < vAv - 0.02) freine++; vAv = car.v; vMin = Math.min(vMin, car.v);
          for (let k = -1; k <= 1; k += 0.5) dmin = Math.min(dmin, Math.hypot(c9.x - car.x - k * 4.3 * car.ax, c9.z - car.z - k * 4.3 * car.az) - 1.45);
        }
        CL.step(60 * 3);
        log.push([`le car de la ligne 12, reparti du quai B : un chariot sur la rue devant lui ; il ne freine pas pour lui (${freine} images où il ralentit, ${f(vMin)} m/s au plus bas), l'écarte (le plus près : ${f(dmin)} m de ses flancs, ${c9.couche ? 'renversé' : 'debout'}), passe ; le chariot dans aucune boîte (${TC.dansBoite(c9)} m), hors de son chemin (à ${f(Math.abs(c9.z + 123.4))} m de son axe ou derrière lui)`,
          freine < 3 && dmin > -0.1 && car.x > c9.x + 5 && TC.dansBoite(c9) < 0.02 && !(car.detresse > 0)]);
      }
    } catch (e) { log.push(['interrompu : ' + e.message + ' ' + String(e.stack || '').split('\n').slice(1, 3).join(' / '), false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  // 10. l'employé du Grand Panier (un mardi à 14 h) : ceux qui traînent remis à leur place, sauf un, renversé dans l'allée ;
  // il vient, le relève, le pousse jusqu'à une file, l'y emboîte, revient à son poste
  r = await ev(() => {
    const J = CL.jeu, C = CL.chariots, log = [], f = TC.f;
    try {
      CL.teleporter(-58, -133, Math.PI); J.minutes = 7 * 1440 + 14 * 60; CL.step(60);
      // (l'employé lâche ce qu'il ramenait, retourne à son poste ; ceux qui traînent remis à leur place)
      C.employeLache(null); CL.step(60 * 8);
      TC.aPlace.forEach((i, k) => { if (C.liste[i].etat === 'libre') C.poser(C.liste[i], k); });
      // (un de ceux du parking : l'employé a pu en ramener aux abris pendant les essais d'avant)
      const c = TC.libres().find(c => c.place >= 0); TC.poser(c, -55, -138.6, 0.6); c.couche = true; c.phi = Math.PI / 2; c.s = 1; c.abandon = 0;
      TC.cE = c; TC.etatsE = [];
      let n = 0, der = '';
      while (n++ < 60 * 60) { CL.step(1); const g = C.employe; if (!g) continue; const s = g.etat; if (s !== der) { der = s; TC.etatsE.push(s); } if (s === 'pousse' && g.ch === c) break; }
      const g = C.employe, p = g && g.t.p;
      TC.photoE = p && [p.pos.x, p.pos.z, p.h];
      log.push([`l'employé (gilet jaune) va au chariot renversé, le relève et le prend par la poignée (${TC.etatsE.join(', ')})`, !!g && g.etat === 'pousse' && g.ch === c && !c.couche && c.etat === 'employe' && TC.etatsE.includes('releve')]);
      if (p) { const fx = Math.sin(p.h), fz = Math.cos(p.h); CL.photo(p.pos.x + fx * 4 - fz * 2.5, 2.2, p.pos.z + fz * 4 + fx * 2.5, p.pos.x + fx * 0.6, 0.8, p.pos.z + fz * 0.6); CL.step(2); }
    } catch (e) { log.push(['interrompu : ' + e.message + ' ' + String(e.stack || '').split('\n').slice(1, 3).join(' / '), false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await capture('chariots-employe');
  r = await ev(() => {
    const J = CL.jeu, C = CL.chariots, log = [], f = TC.f, c = TC.cE, g = C.employe;
    try {
      CL.photo();
      let n = 0, der = 'pousse', dans = 0;
      while (n++ < 60 * 90) { CL.step(1); if (c.etat === 'employe' && n % 10 === 0) dans = Math.max(dans, TC.dansBoite(c)); if (g.etat !== der) { der = g.etat; TC.etatsE.push(der); } if (c.etat === 'rang' && g.etat === 'poste') break; }
      const r = C.rangs[c.rang];
      log.push([`il le pousse sans rien traverser (${dans} m), l'emboîte dans une file (${c.etat}, ${r ? r.l.length : '?'} chariots), revient à son poste (${TC.etatsE.join(', ')}, ${(n / 60).toFixed(0)} s)`, c.etat === 'rang' && !!r && r.l[r.l.length - 1] === c.i && g.etat === 'poste' && dans < 0.02]);
    } catch (e) { log.push(['interrompu : ' + e.message + ' ' + String(e.stack || '').split('\n').slice(1, 3).join(' / '), false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  // 11. la nuit (21 h : le supermarché fermé) : ni employé ni clients ; deux chariots laissés là, l'un renversé ; la partie
  // enregistrée
  const E = await ev(() => {
    const J = CL.jeu, C = CL.chariots, log = [], f = TC.f, E = {};
    try {
      CL.teleporter(-99, -50, 0); J.minutes = 7 * 1440 + 21 * 60; CL.step(60 * 3);
      const [a, b] = TC.libres().filter(c => c.place >= 0);
      TC.poser(a, -52.2, -133.6, 1.1); TC.poser(b, -63.0, -137.9, 2.0); b.couche = true; b.phi = Math.PI / 2; b.s = -1;
      C.change = true; // (posés à la main : la partie les garde)
      CL.teleporter(-57, -131, Math.PI); CL.step(60 * 2);
      const g = C.employe, cl = C.clients.filter(c => !c.cache);
      log.push([`la nuit (21 h) : pas d'employé (${!!g && g.present}), pas de client ni de chariot de client (${cl.length}) ; les chariots laissés restent où ils sont`, (!g || !g.present) && !cl.length && Math.hypot(a.x + 52.2, a.z + 133.6) < 0.01 && b.couche]);
      const P = CL.sauver(), M = P && P.monde && P.monde.ch;
      E.a = [a.i, a.x, a.z, a.h]; E.b = [b.i, b.x, b.z, b.h, b.s]; E.r = C.rangs.map(r => r.l.join(',')); E.M = M; E.n = JSON.stringify(M || {}).length;
      E.libres = TC.libres().map(c => [c.i, +c.x.toFixed(3), +c.z.toFixed(3), c.couche ? 1 : 0]);
      log.push([`la partie garde les chariots (${E.n} caractères : ${M ? M.l.length : 0} hors des files, les quatre files)`, !!M && M.l.length === E.libres.length && M.r.length === 4 && E.n < 1500]);
      CL.photo(a.x - 3.3, 1.6, a.z + 2.6, a.x, 0.4, a.z - 0.2); CL.step(2);
    } catch (e) { log.push(['interrompu : ' + e.message + ' ' + String(e.stack || '').split('\n').slice(1, 3).join(' / '), false]); }
    E.log = log;
    return E;
  });
  for (const [msg, c] of E.log) ok(c, msg);
  await capture('chariots-nuit');
  await ev(() => { CL.photo(); CL.teleporter(-57, -131, Math.PI); CL.step(30); });
  await capture('chariots-nuit-jeu');
  // 12. la page rechargée, « Continuer » : chacun à sa place, le renversé toujours couché, les files les mêmes
  await page.reload({ waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => window.CL && !document.querySelector('#jouer').disabled, { timeout: 180000 });
  r = await ev(E => {
    const J = CL.jeu, C = CL.chariots, log = [];
    try {
      document.querySelector('#jouer').click(); CL.step(30);
      const a = C.liste[E.a[0]], b = C.liste[E.b[0]], libres = C.liste.filter(c => c.etat === 'libre').map(c => [c.i, +c.x.toFixed(3), +c.z.toFixed(3), c.couche ? 1 : 0]);
      // (la partie garde les positions au centimètre)
      const memes = libres.length === E.libres.length && libres.every((l, k) => l[0] === E.libres[k][0] && Math.abs(l[1] - E.libres[k][1]) < 0.006 && Math.abs(l[2] - E.libres[k][2]) < 0.006 && l[3] === E.libres[k][3]), files = C.rangs.map(r => r.l.join(',')).join('|') === E.r.join('|');
      log.push([`reprise (« Continuer ») : les chariots laissés à leur place (${memes}), le renversé couché du même côté (${b.couche}, ${b.s}), les files les mêmes (${files}) ; leurs caps (${a.h.toFixed(3)} pour ${E.a[3].toFixed(3)}, ${b.h.toFixed(3)} pour ${E.b[3].toFixed(3)})`,
        memes && files && Math.abs(a.h - E.a[3]) < 0.002 && b.couche && b.s === E.b[4] && Math.abs(b.h - E.b[3]) < 0.002]);
      J.minutes = 7 * 1440 + 10 * 60 + 30; CL.teleporter(-99, -50, 0); CL.step(30);
    } catch (e) { log.push(['interrompu : ' + e.message + ' ' + String(e.stack || '').split('\n').slice(1, 3).join(' / '), false]); }
    return log;
  }, E);
  for (const [msg, c] of r) ok(c, msg);
}

if (scenario === 'tunnel') {
  // La route de la Garenne et son tunnel (relief.js : GARENNE, EST ; tunnel.js ; Teddy, 29/11/2026 : « tu vas rejoindre
  // cette nouvelle route en passant par un tunnel pour arriver à la grande route au fond et aussi à un accès à Solumatic par
  // derrière [...] et le tunnel tu vas le chiader ») : la route dans le réseau (la placette n'est plus une impasse, le tunnel
  // est sur le chemin de la départementale, le site de Solumatic n'est pas un raccourci) ; en van et en tracteur, en
  // conduite assistée, de la placette à la départementale par le tunnel, puis jusqu'à l'accès arrière de Solumatic, sans
  // choc, sur la file de droite, les phares allumés sous la voûte, la caméra dessous ; à pied : le sol sous la voûte, sur le
  // trottoir, les piédroits et les murs en aile arrêtent, du dessus de la colline on ne tombe pas dedans, la caméra sous la
  // voûte ; les voitures de la départementale passent le carrefour ; la nuit (les têtes éclairées) ; ce que ça coûte ; des
  // captures.
  await ev(() => {
    window.TT = {
      // la conduite assistée vers c (comme le banc quartier) ; mesure aussi le passage sous la voûte (images, file, caméra,
      // phares)
      aller(c, max = 60 * 150) {
        const J = CL.jeu, M = CL.mission, C = CL.ctrl, R = J.reseau, G = CL.relief.GARENNE;
        let pts = R.itineraire(CL.tr.pos, c);
        const avant = { route: Object.getOwnPropertyDescriptor(M, 'route'), cible: Object.getOwnPropertyDescriptor(M, 'cible') };
        Object.defineProperty(M, 'route', { configurable: true, get: () => pts });
        Object.defineProperty(M, 'cible', { configurable: true, get: () => c });
        let t = 0, chocs = 0, ou = '', arret = 0, dedans = 0, phares = 0, cam = 0, droite = 0, n = 0;
        C.id = 1; C.jx = 0; C.jy = 0;
        for (let k = 0; k < max; k++) {
          CL.step(1); t++;
          if (CL.tr.chocVu > 0.15 || CL.tr.frotte > 0.5) { chocs++; if (!ou) ou = ` (en ${CL.tr.pos.x.toFixed(1)}, ${CL.tr.pos.z.toFixed(1)})`; }
          const p = CL.tr.pos, A = CL.relief.axeTunnel(p.x, p.z);
          if (CL.relief.sousVoute(p.x, p.z) && A.s > 3 && A.s < G.L - 3) {
            dedans++; if (J.veh.m.phares.groupe.visible) phares++; cam = Math.max(cam, CL.camera.position.y);
            // la file de droite : à droite de l'axe dans le sens où l'on roule
            const sens = Math.sin(CL.tr.h) * (CL.relief.pointAxe(A.s).dx) + Math.cos(CL.tr.h) * CL.relief.pointAxe(A.s).dz > 0 ? 1 : -1;
            n++; if (A.v * sens > 0.5) droite++;
          }
          const d = Math.hypot(p.x - c.x, p.z - c.z);
          if (Math.abs(CL.tr.v) < 0.2) arret++; else arret = 0;
          if (d < 7 && arret > 40) break;
          if (k % 30 === 0 && Math.hypot(p.x - pts[pts.length - 1][0], p.z - pts[pts.length - 1][1]) > 3 && arret > 600) pts = R.itineraire(CL.tr.pos, c);
        }
        C.id = null; CL.step(20);
        delete M.route; delete M.cible;
        if (avant.route) Object.defineProperty(M, 'route', avant.route);
        if (avant.cible) Object.defineProperty(M, 'cible', avant.cible);
        const d = Math.hypot(CL.tr.pos.x - c.x, CL.tr.pos.z - c.z);
        return { t: (t / 60).toFixed(0), chocs: chocs + ou, d: d.toFixed(1), x: CL.tr.pos.x.toFixed(1), z: CL.tr.pos.z.toFixed(1), ok: d < 8 && !chocs, dedans, phares, cam: cam.toFixed(2), droite: n ? droite / n : 0 };
      },
      // l'itinéraire passe-t-il sous la voûte ?
      parTunnel: it => { for (let i = 1; i < it.length; i++) for (let k = 0; k <= 10; k++) { const x = it[i - 1][0] + (it[i][0] - it[i - 1][0]) * k / 10, z = it[i - 1][1] + (it[i][1] - it[i - 1][1]) * k / 10; if (CL.relief.sousVoute(x, z)) return true; } return false; },
      // marcher dans la direction (wx, wz) pendant s secondes (la direction voulue, d'après la caméra)
      marcher(wx, wz, s) { for (let k = 0; k < s * 60; k++) { const fx = Math.sin(CL.cam.yaw), fz = Math.cos(CL.cam.yaw); CL.ctrl.kx = -fz * wx + fx * wz; CL.ctrl.ky = -fx * wx - fz * wz; CL.step(1); } CL.ctrl.kx = 0; CL.ctrl.ky = 0; CL.step(5); return CL.jeu.joueur.pos; },
    };
  });
  let r = await ev(() => {
    const J = CL.jeu, L = J.lieux.tunnel, G = CL.relief.GARENNE, log = [];
    try {
      CL.jouer(); CL.step(60); J.minutes = 10 * 60 + 2; CL.step(5);
      const R = J.reseau, Q = J.lieux.quartier;
      const a = R.itineraire(L.placette, { x: L.carrefour.x - 8, z: 8.3 }), b = R.itineraire({ x: -90, z: -1 }, J.lieux.arrets.chateau);
      log.push([`la route de la Garenne dans le réseau : de la placette des Varennes à la départementale (${a.length} points), par le tunnel (${TT.parTunnel(a)}) ; vers le château, l'itinéraire ne la prend pas (${!b.some(([x, z]) => x > 50 && z < -100)})`, a.length > 10 && TT.parTunnel(a) && !b.some(([x, z]) => x > 50 && z < -100)]);
      const c = R.itineraire(Q.supermarche, { x: 95, z: -30 }), parSolu = c.some(([x, z]) => Math.abs(x - G.acces) < 0.5 && z > -106 && z < -99);
      log.push([`le site de Solumatic n'est pas un raccourci : du supermarché à la place du bourg, l'itinéraire ne passe pas par son accès arrière (${!parSolu})`, !parSolu]);
      const d = R.itineraire({ x: 280, z: 10 }, L.acces), e = R.itineraire({ x: 212, z: -80 }, L.acces);
      log.push([`l'accès arrière : de la départementale, par le tunnel (${TT.parTunnel(d)}) ; du tour de Solumatic, par sa grille (${!TT.parTunnel(e) && e.length < 8})`, TT.parTunnel(d) && !TT.parTunnel(e)]);
      // le terrain : rien au-dessus de la chaussée à l'air libre ; au-dessus du tunnel, la colline couvre la voûte
      const T = CL.relief.TRACE_G;
      let haut = 0, ou = '';
      for (let i = 9; i < T.n - 1; i++) for (const w of [-3.2, 0, 3.2]) {
        const dx = T.x[i + 1] - T.x[i - 1], dz = T.z[i + 1] - T.z[i - 1], l = Math.hypot(dx, dz), x = T.x[i] - dz / l * w, z = T.z[i] + dx / l * w;
        const h = CL.relief.terrain(x, z) - CL.relief.sol(x, z); if (h > haut) { haut = h; ou = `${x.toFixed(1)}, ${z.toFixed(1)}`; }
      }
      log.push([`le terrain ne traverse jamais la chaussée (de la placette au carrefour, tunnel compris : ${haut.toFixed(3)} m au plus${ou ? ', en ' + ou : ''})`, haut < 0.005]);
      let couv = 99;
      for (let s = G.tete + 0.1; s < G.L - G.tete; s += 0.5) for (const v of [-5, -2.5, 0, 2.5, 5]) { const A = CL.relief.pointAxe(s), x = A.x - A.dz * v, z = A.z + A.dx * v; couv = Math.min(couv, CL.relief.formeE(x, z)); }
      log.push([`au-dessus du tunnel, la colline (son terrain dessiné) ne descend jamais sous ${couv.toFixed(1)} m : la voûte (6,5 m à la clé) reste couverte`, couv >= 7.9]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  // en van, puis en tracteur, en conduite assistée
  r = await ev(() => {
    const J = CL.jeu, L = J.lieux.tunnel, log = [];
    try {
      for (const genre of ['van', 'tracteur']) {
        const v = CL.vehicule(genre);
        // (le véhicule d'avant, laissé à l'accès arrière, retourne à sa place : il barrerait la route au suivant)
        if (J.auVolant) { const w = J.veh, l = J.lieux[w.genre]; CL.agir(); CL.finirGeste(); CL.step(5); if (l) w.p.placer(l.x, l.z, l.h); CL.step(2); }
        for (let k = 0; k < 40 && !(J.auVolant && J.veh === v); k++) { const a = k * 0.5; J.joueur.placer(v.p.pos.x + Math.cos(a) * 2.6, v.p.pos.z + Math.sin(a) * 2.6, 0); CL.step(2); CL.agir(); CL.finirGeste(); CL.step(2); }
        if (!(J.auVolant && J.veh === v)) { log.push([`au volant du ${genre}`, false]); continue; }
        CL.teleporter(L.placette.x - 4, L.placette.z, Math.PI / 2); CL.step(30);
        for (const w of CL.voitures()) w.x = w.sens > 0 ? 400 : -400;
        let a = TT.aller({ x: L.carrefour.x - 8, z: 8.3 });
        log.push([`en ${genre}, de la placette à la départementale par le tunnel (${a.t} s, arrêté à ${a.d} m, en ${a.x}, ${a.z}) ; aucun choc (${a.chocs}) ; sous la voûte ${(a.dedans / 60).toFixed(0)} s, sur la file de droite (${(a.droite * 100).toFixed(0)} %), les phares allumés (${a.phares} images sur ${a.dedans}), la caméra sous la voûte (${a.cam} m au plus)`,
          a.ok && a.dedans > 60 * 5 && a.droite > 0.9 && a.phares >= a.dedans - 2 && +a.cam < 5.6]);
        const hors = J.veh.m.phares.groupe.visible;
        log.push([`ressorti de jour, les phares s'éteignent (${!hors})`, !hors || CL.relief.sousVoute(CL.tr.pos.x, CL.tr.pos.z)]);
        a = TT.aller(L.acces);
        log.push([`en ${genre}, de la départementale à l'accès arrière de Solumatic, par le tunnel (${a.t} s, arrêté à ${a.d} m, en ${a.x}, ${a.z}) ; aucun choc (${a.chocs})`, a.ok && a.dedans > 60 * 5]);
      }
      CL.agir(); CL.finirGeste(); CL.step(5);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  // à pied
  r = await ev(() => {
    const J = CL.jeu, G = CL.relief.GARENNE, log = [], R = CL.relief;
    try {
      if (J.auVolant) { CL.agir(); CL.finirGeste(); CL.step(5); }
      const A = R.pointAxe(60), x = A.x, z = A.z;
      J.joueur.placer(x, z, Math.atan2(A.dx, A.dz)); CL.step(30);
      const p = J.joueur.pos, yc = CL.camera.position.y;
      log.push([`à pied, sous la voûte (au milieu du tunnel) : posé sur la chaussée (y = ${p.y.toFixed(2)}), la caméra dessous (${yc.toFixed(2)} m)`, Math.abs(p.y - 0.03) < 0.02 && yc < 5.3 && yc > 1]);
      // vers le piédroit de droite : on monte sur le trottoir, puis le mur arrête
      const dx = -A.dz, dz = A.dx;
      const q = TT.marcher(dx, dz, 4), Aq = R.axeTunnel(q.x, q.z);
      log.push([`vers le piédroit : sur le trottoir (y = ${q.y.toFixed(2)}), arrêté par le mur (à ${(G.demi - Math.abs(Aq.v)).toFixed(2)} m de son parement)`, Math.abs(q.y - 0.15) < 0.02 && Math.abs(Aq.v) < G.demi && Math.abs(Aq.v) > G.demi - 0.6]);
      // le long du tunnel jusqu'à la tête sud
      J.joueur.placer(x - dx * 1.6, z - dz * 1.6, Math.atan2(A.dx, A.dz)); CL.step(10);
      let maxY = 0, mn = 99;
      for (let k = 0; k < 60 * 30 && R.sousVoute(J.joueur.pos.x, J.joueur.pos.z); k++) { const B = R.axeTunnel(J.joueur.pos.x, J.joueur.pos.z), P = R.pointAxe(Math.min(G.L, B.s + 4)), wx = P.x - J.joueur.pos.x, wz = P.z - J.joueur.pos.z, l = Math.hypot(wx, wz) || 1, fx = Math.sin(CL.cam.yaw), fz = Math.cos(CL.cam.yaw); CL.ctrl.kx = -fz * wx / l + fx * wz / l; CL.ctrl.ky = -fx * wx / l - fz * wz / l; CL.step(1); maxY = Math.max(maxY, CL.camera.position.y); mn = Math.min(mn, J.joueur.pos.y); }
      CL.ctrl.kx = 0; CL.ctrl.ky = 0; CL.step(10);
      const Bf = R.axeTunnel(J.joueur.pos.x, J.joueur.pos.z);
      log.push([`à pied jusqu'à la tête sud : ressorti (s = ${Bf.s.toFixed(1)} sur ${G.L.toFixed(0)}), jamais plus bas que la chaussée (${mn.toFixed(2)}), la caméra sous la voûte (${maxY.toFixed(2)} m au plus)`, Bf.s > G.L - 1 && mn > 0 && maxY < 5.3]);
      // les murs en aile : de la tranchée ouest, on ne grimpe pas sur le talus
      J.joueur.placer(G.O.x - 4, G.O.z, -Math.PI / 2); CL.step(10);
      const w = TT.marcher(0, -1, 3);
      log.push([`dans la tranchée ouest, le mur en aile arrête (z = ${w.z.toFixed(2)}, le parement en ${(G.O.z - G.mur).toFixed(1)})`, w.z > G.O.z - G.mur && w.y < 0.3]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  // Les deux étages (relief.js : sol(x, z, y), GARENNE.etage ; collisions.js : sous, sur ; Teddy : sur la colline, on passe
  // au-dessus du tunnel comme partout ailleurs) : à pied, la colline traversée au-dessus de la voûte, en travers de l'axe, près
  // de la tête ouest (nord-sud), au milieu, près de la tête sud (ouest-est), dans les deux sens, sans tomber (jamais sous
  // l'étage, jamais plus bas que la colline) ni être arrêté ; la caméra au-dessus de la colline ; le long du dessus de chaque
  // tête ; vers le bord : le parapet de la tête retient au-dessus de la route, les murs en aile au-dessus de la tranchée ; le
  // car qui passe dessous ne pousse pas le joueur ; une voiture garée sur la colline n'arrête pas qui passe dessous
  await ev(() => {
    const R = CL.relief, G = R.GARENNE;
    // le point (s, v) du repère du tunnel (relief.js : pointAxe ; v à droite de l'axe)
    TT.pt = (s, v) => { const A = R.pointAxe(Math.max(0, Math.min(G.L, s))); return { x: A.x - A.dz * v, z: A.z + A.dx * v, dx: A.dx, dz: A.dz }; };
    // à pied jusqu'à (x, z) (la direction voulue d'après la caméra, à chaque image), en max secondes : arrivé ou non, le plus
    // bas, le plus grand écart à la colline (sol(x, z, 20) : l'étage du haut), la caméra au plus près de la colline
    TT.marcherVers = (x, z, max = 12) => {
      const j = CL.jeu.joueur;
      let bas = 99, ecart = 0, cam = 99, t = 0, arrive = false;
      for (; t < max * 60; t++) {
        const dx = x - j.pos.x, dz = z - j.pos.z, d = Math.hypot(dx, dz);
        if (d < 0.5) { arrive = true; break; }
        const fx = Math.sin(CL.cam.yaw), fz = Math.cos(CL.cam.yaw), wx = dx / d, wz = dz / d;
        CL.ctrl.kx = -fz * wx + fx * wz; CL.ctrl.ky = -fx * wx - fz * wz; CL.step(1);
        bas = Math.min(bas, j.pos.y); ecart = Math.max(ecart, Math.abs(j.pos.y - R.sol(j.pos.x, j.pos.z, 20)));
        const c = CL.camera.position; cam = Math.min(cam, c.y - R.sol(c.x, c.z, 20));
      }
      CL.ctrl.kx = 0; CL.ctrl.ky = 0; CL.step(5);
      return { arrive, t: (t / 60).toFixed(1), bas: bas.toFixed(1), ecart: ecart.toFixed(2), cam: cam.toFixed(2), x: j.pos.x.toFixed(1), z: j.pos.z.toFixed(1), y: j.pos.y.toFixed(2) };
    };
    // au volant, jusqu'à (x, z), au clavier (la flèche du haut, et à gauche ou à droite vers le but) : arrivé ou non, le plus
    // bas, le plus grand écart à la colline, les chocs
    TT.conduireVers = (x, z, max = 30, gaz = 0.7) => {
      const p = CL.tr;
      let bas = 99, ecart = 0, chocs = 0, t = 0, arrive = false;
      for (; t < max * 60; t++) {
        const dx = x - p.pos.x, dz = z - p.pos.z, d = Math.hypot(dx, dz);
        if (d < 2) { arrive = true; break; }
        let e = Math.atan2(dx, dz) - p.h; while (e > Math.PI) e -= 2 * Math.PI; while (e < -Math.PI) e += 2 * Math.PI;
        CL.ctrl.kx = Math.max(-1, Math.min(1, -e * 3)); CL.ctrl.ky = -gaz; CL.step(1);
        bas = Math.min(bas, p.pos.y); ecart = Math.max(ecart, Math.abs(p.pos.y - R.sol(p.pos.x, p.pos.z, 20)));
        if (p.chocVu > 0.15 || p.frotte > 0.5) chocs++;
      }
      CL.ctrl.kx = 0; CL.ctrl.ky = 1; for (let k = 0; k < 120 && Math.abs(p.v) > 0.3; k++) CL.step(1); CL.ctrl.ky = 0; CL.step(5);
      return { arrive, t: (t / 60).toFixed(1), bas: bas.toFixed(1), ecart: ecart.toFixed(2), chocs, x: p.pos.x.toFixed(1), z: p.pos.z.toFixed(1), y: p.pos.y.toFixed(2) };
    };
  });
  r = await ev(() => {
    const J = CL.jeu, R = CL.relief, G = R.GARENNE, log = [];
    try {
      if (J.auVolant) { CL.agir(); CL.finirGeste(); CL.step(5); }
      J.minutes = 11 * 60; CL.step(2);
      // la colline en travers de l'axe : près de la tête ouest (l'axe le long de x : nord-sud), à 30 m, au milieu (le
      // virage), à 90 m et près de la tête sud (l'axe le long de z : ouest-est) ; d'un côté à l'autre, puis retour
      for (const s of [3, 30, 60, 90, G.L - 3]) {
        const a = TT.pt(s, -11), b = TT.pt(s, 11);
        J.joueur.placer(a.x, a.z, 0); CL.step(20);
        const y0 = J.joueur.pos.y, aller = TT.marcherVers(b.x, b.z), retour = TT.marcherVers(a.x, a.z);
        const bon = m => m.arrive && +m.bas > G.etage && +m.ecart < 0.05;
        log.push([`à pied, sur la colline au-dessus de la voûte (s = ${s.toFixed(0)} m, y = ${y0.toFixed(1)}) : traversée d'un côté à l'autre (${aller.arrive ? 'en ' + aller.t + ' s' : 'arrêté en ' + aller.x + ', ' + aller.z}), et retour (${retour.arrive ? 'en ' + retour.t + ' s' : 'arrêté en ' + retour.x + ', ' + retour.z}) ; jamais plus bas que ${Math.min(+aller.bas, +retour.bas).toFixed(1)} m, sur la colline à ${Math.max(+aller.ecart, +retour.ecart).toFixed(2)} m près ; la caméra au moins ${Math.min(+aller.cam, +retour.cam).toFixed(2)} m au-dessus d'elle`,
          bon(aller) && bon(retour) && Math.min(+aller.cam, +retour.cam) > 0.2]);
      }
      // juste au-dessus de la voûte, au milieu : debout sur la colline, la caméra dessus
      {
        const c = TT.pt(60, 0);
        J.joueur.placer(c.x, c.z, Math.atan2(c.dx, c.dz), 50); CL.step(30);
        const p = J.joueur.pos, cm = CL.camera.position;
        log.push([`posé sur la colline juste au-dessus de la voûte (on y vient d'en haut) : y = ${p.y.toFixed(1)} (la colline ${R.sol(p.x, p.z, 20).toFixed(1)}, la chaussée dessous ${R.sol(p.x, p.z).toFixed(2)}) ; la caméra à ${cm.y.toFixed(1)} m, au-dessus de la colline (${R.sol(cm.x, cm.z, 20).toFixed(1)}) ; le tunnel ne le croit pas dedans (${!CL.tunnel.dedans})`,
          Math.abs(p.y - R.sol(p.x, p.z, 20)) < 0.01 && p.y > 20 && cm.y > R.sol(cm.x, cm.z, 20) + 1 && !CL.tunnel.dedans]);
      }
      // le long du dessus de chaque tête (derrière son parapet), d'un côté de la tranchée à l'autre
      for (const [nom, P] of [['ouest', G.O], ['sud', G.S]]) {
        const ou = (u, w) => P === G.O ? { x: P.x - u, z: P.z + w } : { x: P.x + w, z: P.z + u };
        const a = ou(-0.95, -11), b = ou(-0.95, 11);
        J.joueur.placer(a.x, a.z, 0); CL.step(20);
        const m = TT.marcherVers(b.x, b.z), f = J.joueur.pos;
        log.push([`à pied, le long du dessus de la tête ${nom}, de la colline d'un côté à celle de l'autre (${m.arrive ? 'en ' + m.t + ' s' : 'arrêté en ' + m.x + ', ' + m.z}) : jamais plus bas que ${m.bas} m (le dessus de la tête à ${G.haut} m)`, m.arrive && +m.bas > G.haut - 0.6 && f.y > G.haut - 0.6]);
        // vers le bord, au-dessus de la route : le parapet retient
        for (const w of [0, 3.5, -6.6]) {
          const c = ou(-5, w), d = ou(3, w);
          J.joueur.placer(c.x, c.z, 0, 50); CL.step(20);
          const e = TT.marcherVers(d.x, d.z, 5), q = J.joueur.pos, T = R.repereTete(P, q.x, q.z);
          log.push([`de la colline vers le bord de la tête ${nom} (à ${w} m de l'axe) : retenu par le parapet (à ${(-T.u).toFixed(2)} m de la face, y = ${q.y.toFixed(2)}), jamais plus bas que ${e.bas} m`, !e.arrive && T.u < -0.6 && q.y > G.haut - 1 && +e.bas > G.haut - 1]);
        }
        // de la colline, à côté de la tranchée, vers son axe : le mur en aile retient (garde-fou)
        for (const u of [2, P.Lw / 2]) {
          for (const c of [-1, 1]) {
            const g = ou(u, c * 12), h = ou(u, 0);
            J.joueur.placer(g.x, g.z, 0); CL.step(20);
            const y0 = J.joueur.pos.y, e = TT.marcherVers(h.x, h.z, 5), q = J.joueur.pos, T = R.repereTete(P, q.x, q.z);
            log.push([`de la colline vers la tranchée ${nom} (à ${u} m de la tête, côté ${c > 0 ? 'droit' : 'gauche'}, y = ${y0.toFixed(1)}) : retenu derrière le mur en aile (à ${Math.abs(T.w).toFixed(2)} m de l'axe, son dos à ${G.dos} ; y = ${q.y.toFixed(1)}, le haut du mur à ${R.sommetMur(P, c, u).toFixed(1)}, la tranchée à 0), sur la colline à ${e.ecart} m près`, !e.arrive && Math.abs(T.w) > G.dos && +e.ecart < 0.05 && q.y > 1]);
          }
        }
      }
      // le car qui passe dessous ne pousse pas le joueur, sur la colline (quartier.js : repousser)
      {
        const c = TT.pt(40, 0);
        J.joueur.placer(c.x, c.z, 0, 50); CL.step(10);
        // (le car en dessous, le joueur à 30 cm de son axe)
        const car = { x: c.x - c.dz * 0.3, z: c.z + c.dx * 0.3, y: 0.03, ax: c.dx, az: c.dz }, p = J.joueur.pos, x0 = p.x, z0 = p.z;
        CL.quartier.repousser(car, p);
        const bouge = Math.hypot(p.x - x0, p.z - z0);
        const q = { x: c.x, z: c.z, y: 0.03 }; CL.quartier.repousser(car, q);
        log.push([`le car de la ligne 12 qui passe dans le tunnel ne pousse pas le joueur qui est sur la colline au-dessus (${bouge.toFixed(2)} m), il pousse celui qui est sur la route (${Math.hypot(q.x - c.x, q.z - c.z).toFixed(2)} m)`, bouge < 0.01 && Math.hypot(q.x - c.x, q.z - c.z) > 1]);
      }
      // le vrai car de 12 h 22 : reparti du quai B, il passe sous le joueur debout sur la colline, au-dessus de l'axe, sans
      // s'arrêter pour lui (autocar.js : ecart)
      {
        const Q = CL.quartier;
        // (le van et le tracteur, laissés plus haut à l'accès arrière de Solumatic, sur le chemin du car, retournent à leur place)
        for (const g of ['van', 'tracteur']) { const w = CL.vehicule(g), l = J.lieux[g]; if (w && l) w.p.placer(l.x, l.z, l.h); }
        CL.teleporter(8, -158, Math.PI); J.minutes = 12 * 60 + 10; CL.step(10);
        let car = null, n = 0;
        while (n++ < 60 * 60 * 4 && !car) { CL.step(1); car = Q.cars.find(c => c.rot === 12 && c.etat === 'depart') || null; }
        if (!car) log.push([`le car de 12 h 22 reparti du quai B (${Q.cars.map(c => c.rot + ' ' + c.etat).join(', ')})`, false]);
        else {
          const c = TT.pt(60, 0);
          J.joueur.placer(c.x, c.z, 0, 50); CL.step(5);
          const p = J.joueur.pos, x0 = p.x, z0 = p.z;
          let dedans = 0, vmin = 99, obst = 0, bouge = 0;
          for (n = 0; n < 60 * 120; n++) {
            CL.step(1); bouge = Math.max(bouge, Math.hypot(p.x - x0, p.z - z0));
            if (R.sousVoute(car.x, car.z)) { dedans++; vmin = Math.min(vmin, car.v); if (car.obst === p) obst++; } else if (dedans) break;
          }
          log.push([`le car de 12 h 22 passe sous le joueur debout sur la colline (${(dedans / 60).toFixed(0)} s sous la voûte, jamais plus lent que ${vmin.toFixed(1)} m/s, le joueur son obstacle ${obst} images) ; le joueur n'a pas bougé (${bouge.toFixed(2)} m, y = ${p.y.toFixed(1)})`, dedans > 60 * 5 && vmin > 2 && !obst && bouge < 0.01 && p.y > 20]);
        }
        J.minutes = 11 * 60; CL.step(2);
      }
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  // en tracteur, en voiture, à vélo : la colline traversée au-dessus de la voûte (près de la tête ouest, au milieu, près de la
  // tête sud), dans le sens de la pente ; une voiture laissée sur la colline, garée, n'arrête pas qui passe dessous
  r = await ev(() => {
    const J = CL.jeu, R = CL.relief, G = R.GARENNE, log = [];
    try {
      for (const genre of ['tracteur', 'voiture', 'velo']) {
        if (J.auVolant) { CL.agir(); CL.finirGeste(); CL.step(5); }
        // (une voiture garée, prise ; un vélo garé, pris)
        let v = null;
        if (genre === 'voiture') { const g0 = CL.GAREES[0]; for (const [dx, dz] of [[2.6, 0], [-2.6, 0], [0, 3.4], [0, -3.4]]) { CL.teleporter(g0.x + dx, g0.z + dz, 0); CL.step(3); const g = CL.voitureProche; if (g && g.src) { CL.prendreVoiture(g); CL.finirGeste(); CL.step(5); break; } } v = J.auVolant ? J.veh : null; }
        if (genre === 'velo') { const G0 = CL.gares.find(g => !g.pris && !g.mur && g.genre !== 'enfant'), co = Math.cos(G0.h), si = Math.sin(G0.h); for (const k of [1, -1, 1.4, -1.4]) { CL.teleporter(G0.x - co * 0.75 * k, G0.z + si * 0.75 * k, G0.h); CL.step(3); const q = CL.veloProche; if (q && q.gare === G0) { CL.prendreVelo(q); CL.finirGeste(); CL.step(5); break; } } v = J.auVolant ? J.veh : null; }
        if (genre === 'tracteur') { const ok = CL.remonter('tracteur'); v = ok ? J.veh : null; }
        if (!v || !J.auVolant) { log.push([`au volant (${genre})`, false]); continue; }
        for (const s of [4, 45, G.L - 4]) {
          // dans le sens de la pente (du plus haut au plus bas des deux côtés)
          let a = TT.pt(s, -12), b = TT.pt(s, 12);
          if (R.sol(b.x, b.z) > R.sol(a.x, a.z)) [a, b] = [b, a];
          // (un peu avant : il prend son élan sur la colline)
          const h = Math.atan2(b.x - a.x, b.z - a.z);
          CL.tr.placer(a.x, a.z, h); CL.step(20);
          const m = TT.conduireVers(b.x, b.z, 40, genre === 'velo' ? 0.6 : 0.5), va = R.axeTunnel(a.x, a.z).v, vf = R.axeTunnel(CL.tr.pos.x, CL.tr.pos.z).v;
          // (passé de l'autre côté de la voûte et de ses piédroits ; à vélo, la côte d'en face peut l'arrêter)
          const passe = m.arrive || (vf * va < 0 && Math.abs(vf) > G.mur + 0.5);
          log.push([`en ${genre}, la colline au-dessus de la voûte (s = ${s.toFixed(0)} m, de ${R.sol(a.x, a.z).toFixed(1)} à ${R.sol(b.x, b.z).toFixed(1)} m) : traversée (${m.arrive ? 'en ' + m.t + ' s' : 'arrêté de l\'autre côté, à ' + Math.abs(vf).toFixed(1) + ' m de l\'axe, y = ' + m.y}), jamais plus bas que ${m.bas} m (la colline sous ses roues, à ${m.ecart} m près de son milieu), ${m.chocs} images de choc`,
            passe && +m.bas > G.etage && +m.ecart < 1 && !m.chocs]);
        }
        // contre le parapet d'une tête, de la colline : retenu au-dessus de la route, posé sur ses roues (pas le nez dans la
        // tranchée)
        {
          const P = genre === 'velo' ? G.S : G.O, d = TT.pt(P === G.O ? 9 : G.L - 9, 0), e = TT.pt(P === G.O ? -6 : G.L + 6, 0);
          CL.tr.placer(d.x, d.z, Math.atan2(e.x - d.x, e.z - d.z), 50); CL.step(20);
          // (tout droit, 2,5 s : il bute contre le parapet ; ensuite il glisse le long, sans le passer)
          let bas = 99, uMax = -99, tg = 0;
          for (let k = 0; k < 60 * 4; k++) {
            CL.ctrl.kx = 0; CL.ctrl.ky = -0.6; CL.step(1); bas = Math.min(bas, CL.tr.pos.y);
            const p = CL.tr.pos, av = CL.tr.m.D ? CL.tr.m.D.F[2] : CL.tr.d.zAv ?? 1.35, f = R.repereTete(P, p.x + Math.sin(CL.tr.h) * av, p.z + Math.cos(CL.tr.h) * av); // (la roue avant ; un vélo : velos.js, D.F)
            if (Math.abs(f.w) < G.dos) { uMax = Math.max(uMax, f.u); tg = Math.max(tg, Math.abs(CL.tr.solTg)); }
          }
          CL.ctrl.ky = 0; CL.step(30);
          log.push([`en ${genre}, de la colline vers le bord de la tête ${P === G.O ? 'ouest' : 'sud'} : retenu par le parapet (ses roues avant à ${(-uMax).toFixed(2)} m de la face au plus près), jamais plus bas que ${bas.toFixed(2)} m (le dessus de la tête à ${G.haut} m ; le déblai derrière elle penche le véhicule de ${(tg * 180 / Math.PI).toFixed(0)} degrés au plus)`, uMax < -0.62 && bas > G.haut - 0.6]);
        }
        // (laissé sur la colline, au-dessus de la voûte : il y reste ; on en descend sur la colline ; on y remonte)
        if (genre === 'voiture' || genre === 'velo') {
          const c = TT.pt(genre === 'velo' ? 75 : 60, 0);
          CL.tr.placer(c.x, c.z, Math.atan2(c.dx, c.dz), 50); CL.step(20);
          const yv = CL.tr.pos.y; CL.agir(); CL.finirGeste(); CL.step(30);
          const p = J.joueur.pos, yl = CL.tr.pos.y;
          log.push([`${genre === 'velo' ? 'un vélo' : 'une voiture'} arrêté${genre === 'velo' ? '' : 'e'} sur la colline juste au-dessus de la voûte (y = ${yv.toFixed(1)}) : on en descend sur la colline (y = ${p.y.toFixed(1)}), pas dans le tunnel ; laissé${genre === 'velo' ? '' : 'e'} là (y = ${yl.toFixed(1)})`, !J.auVolant && yv > 20 && p.y > 20 && yl > 20]);
          if (genre === 'velo') {
            // on s'éloigne, on revient, on remonte
            TT.marcherVers(c.x + c.dz * 10, c.z - c.dx * 10, 6); TT.marcherVers(c.x + c.dz * 1.2, c.z - c.dx * 1.2, 6);
            CL.agir(); CL.finirGeste(); CL.step(10);
            log.push([`on y revient à pied et l'on remonte sur le vélo, toujours là-haut (au volant : ${J.auVolant}, y = ${CL.tr.pos.y.toFixed(1)})`, J.auVolant && CL.tr.pos.y > 20]);
          }
        }
      }
      if (J.auVolant) { CL.agir(); CL.finirGeste(); CL.step(5); }
      // la voiture laissée là-haut redevient une voiture garée (main.js : laisser, quand on s'en éloigne ; on a pris le vélo
      // depuis) : à son étage ; sa boîte arrête sur la colline, pas sur la route du tunnel, dessous
      {
        const c = TT.pt(60, 0);
        CL.teleporter(-99, -55, 0); CL.step(5); CL.laisserVoitures(); CL.step(5);
        const g = CL.GAREES.find(q => Math.hypot(q.x - c.x, q.z - c.z) < 1);
        let arreteBas = false, arreteHaut = false;
        if (g) { arreteBas = CL.col.resoudre({ x: c.x + 0.2, z: c.z }, 0.3, false, 0.03); arreteHaut = CL.col.resoudre({ x: c.x + 0.2, z: c.z }, 0.3, false, g.y); }
        log.push([`laissée là-haut, elle redevient garée sur la colline (${g ? 'y = ' + g.y.toFixed(1) : 'pas trouvée'}) ; sa boîte arrête sur la colline (${arreteHaut}), pas sur la route du tunnel dessous (${!arreteBas})`, !!g && g.y > 20 && arreteHaut && !arreteBas]);
        // (on la reprend : à son étage, sur la colline)
        if (g) {
          CL.teleporter(-99, -55, 0); CL.step(2);
          J.joueur.placer(c.x + 2.6 * Math.cos(g.h), c.z - 2.6 * Math.sin(g.h), 0, 50); CL.step(5);
          const q = CL.voitureProche; if (q && q.src) { CL.prendreVoiture(q); CL.finirGeste(); CL.step(10); }
          log.push([`reprise là-haut, elle y est toujours (y = ${CL.tr.pos.y.toFixed(1)}, au volant : ${J.auVolant})`, J.auVolant && CL.tr.pos.y > 20]);
          if (J.auVolant) { CL.agir(); CL.finirGeste(); CL.step(5); }
        }
      }
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  // les captures des deux étages : le joueur debout sur la colline juste au-dessus de la voûte (vu de la tranchée ouest, puis
  // par la caméra du jeu), le tracteur qui la franchit, le joueur dans le tunnel
  {
    const poses = [
      ['colline-joueur', 'pied', 6, 0, 0, [244, 7, -112, 274, 10, -116]],
      ['colline-joueur-jeu', 'pied', 30, 0, 1, null],
      ['colline-tracteur', 'tracteur', 5, 0, 0, [246, 6, -104, 274, 11, -116]],
      ['colline-tracteur-jeu', 'tracteur', 5, 0, 1, null],
      ['dedans-joueur', 'pied', 60, 1.6, 0, null],
    ];
    for (const [nom, qui, s, v, sens, vue] of poses) {
      await ev((qui, s, v, sens, vue) => {
        const J = CL.jeu, c = TT.pt(s, v), haut = v === 0 ? 50 : 0, h = Math.atan2(c.dx, c.dz) + (sens ? Math.PI / 2 : 0);
        J.minutes = 11 * 60;
        CL.photo();
        if (qui === 'tracteur') { if (!(J.auVolant && J.veh.genre === 'tracteur')) { if (J.auVolant) { CL.agir(); CL.finirGeste(); CL.step(5); } CL.remonter('tracteur'); } CL.tr.placer(c.x, c.z, h + Math.PI / 2, haut); }
        else { if (J.auVolant) { CL.agir(); CL.finirGeste(); CL.step(5); } J.joueur.placer(c.x, c.z, h, haut); }
        CL.cam.yaw = qui === 'tracteur' ? h + Math.PI / 2 : h; CL.cam.pret = false; CL.step(40);
        if (vue) CL.photo(...vue);
        CL.step(2);
      }, qui, s, v, sens, vue);
      await capture('tunnel-' + nom);
    }
    await ev(() => { CL.photo(); if (CL.jeu.auVolant) { CL.agir(); CL.finirGeste(); CL.step(5); } });
  }
  // les voitures de la départementale passent le carrefour (elles font le tour du monde plus loin : vehicules.js, BOUT_D)
  r = await ev(() => {
    const J = CL.jeu, L = J.lieux.tunnel, log = [];
    try {
      CL.teleporter(L.carrefour.x, -14, 0); CL.step(10);
      const v = CL.voitures().find(w => w.sens > 0); v.x = L.carrefour.x - 60; v.v = v.vmax;
      let passe = false, vue = 0; for (let k = 0; k < 60 * 20; k++) { CL.step(1); if (v.x > L.carrefour.x + 20) passe = true; if (Math.abs(v.x) <= 440.01) vue++; }
      log.push([`une voiture de la départementale passe le carrefour sans s'arrêter (${passe}) ; elle fait le tour du monde à ${440} m`, passe && vue > 0]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  // la nuit : les têtes éclairées ; de jour, éteintes
  r = await ev(() => {
    const J = CL.jeu, log = [], M = CL.scene.getObjectByName('lumières du tunnel');
    J.minutes = 11 * 60; CL.step(5); const jour = !M.visible;
    J.minutes = 21 * 60; CL.step(5); const nuit = M.visible && M.material.opacity > 0.5;
    J.minutes = 11 * 60; CL.step(5);
    log.push([`les têtes du tunnel : éteintes le jour (${jour}), éclairées la nuit (${nuit})`, jour && nuit]);
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  // les captures ; dedans, le point de vue d'après l'axe du tunnel ([s, v, y] : relief.js, pointAxe)
  for (const [nom, v, h] of [['tete-ouest', [244, 5, -110, 268, 4, -116], 11], ['tete-ouest-pres', [258, 2.2, -112, 268, 4.5, -116.5], 11], ['tete-sud', [320, 5, 8, 316, 4, -24], 15],
    ['dedans', [316.5, 2.2, -55, 314, 2.5, -80], 11], ['niche', [[45, 2, 1.8], [37, -4.6, 1.3]], 11], ['issue', [[66, -2, 1.8], [61, 4.6, 1.4]], 11], ['entree', [271, 2.5, -114.5, 290, 2, -110], 11],
    ['acces-solumatic', [208, 6, -125, 208.5, 1, -100], 11], ['panneaux', [205, 2.2, -113.5, 240, 1.8, -111.5], 11], ['carrefour', [300, 6, 20, 316, 1, 0], 11], ['vue-placette', [50, 8, -118, 90, 1, -122], 11], ['nuit', [244, 5, -110, 268, 4, -116], 21.5], ['nuit-dedans', [[8, 1.6, 2.2], [30, 0, 2.5]], 21.5]]) {
    await ev((v, h) => {
      CL.jeu.minutes = h * 60; CL.teleporter(250, -116, Math.PI / 2); CL.step(20);
      if (v.length === 2) { const m = ([s, w, y]) => { const A = CL.relief.pointAxe(s); return [A.x - A.dz * w, y, A.z + A.dx * w]; }; v = [...m(v[0]), ...m(v[1])]; }
      CL.photo(...v); CL.step(3);
    }, v, h);
    await capture('tunnel-' + nom);
  }
  await ev(() => CL.photo());
  // ce que ça coûte : à la tête ouest, sous la voûte, au carrefour ; et du domaine (on ne voit pas le tunnel)
  const mesures = await ev(() => {
    const J = CL.jeu, o = [];
    J.minutes = 11 * 60; CL.step(2);
    for (const [x, z, h] of [[245, -116, Math.PI / 2], [300, -101, 2.4], [316, 0, Math.PI], [-99, -55, Math.PI]]) { CL.teleporter(x, z, h); CL.step(60 * 2); o.push(CL.bench(120)); }
    // (sur la colline, au-dessus de la voûte : on y vient d'en haut ; s'il n'y a pas deux étages, on est dans le tunnel)
    CL.teleporter(300, -101, 2.4); CL.jeu.joueur.placer(300, -101, 2.4, 50); CL.step(60 * 2); o.push(CL.bench(120) + ', y = ' + CL.jeu.joueur.pos.y.toFixed(1));
    // le coût de sol (relief.js), dans le jeu (les dalles comprises) : un million d'appels autour du tunnel, sans hauteur, à
    // l'étage de la route, à celui de la colline (ns par appel)
    const R = CL.relief, N = 1e6, X = new Float64Array(N), Z = new Float64Array(N);
    for (let i = 0; i < N; i++) { X[i] = 240 + Math.random() * 90; Z[i] = -130 + Math.random() * 110; }
    const temps = f => { let a = 0; f(); const t0 = performance.now(); a += f(); return ((performance.now() - t0) / N * 1e6).toFixed(1) + (a > -1 ? '' : '!'); };
    const sansY = () => { let a = 0; for (let i = 0; i < N; i++) a += R.sol(X[i], Z[i]); return a; };
    const bas = () => { let a = 0; for (let i = 0; i < N; i++) a += R.sol(X[i], Z[i], 0.03); return a; };
    const haut = () => { let a = 0; for (let i = 0; i < N; i++) a += R.sol(X[i], Z[i], 12); return a; };
    o.push(`sans hauteur ${temps(sansY)} ns, à l'étage de la route ${temps(bas)} ns, de la colline ${temps(haut)} ns par appel`);
    return o;
  });
  console.log('devant la tête ouest : ' + mesures[0] + '\nsous la voûte : ' + mesures[1] + '\nau carrefour de la départementale : ' + mesures[2] + '\nau domaine : ' + mesures[3] + '\nsur la colline, au-dessus de la voûte : ' + mesures[4] + '\nsol, autour du tunnel : ' + mesures[5]);
  // Le son, rendu hors ligne et mesuré (02/12/2026 : personne ne peut écouter ici). Une seconde page du jeu dont le contexte
  // audio est un OfflineAudioContext (48 kHz, mono) ; la boucle du jeu gelée pendant le rendu : le jeu n'avance que par
  // CL.step, tranche par tranche (0,096 s, 36 quanta), aux arrêts du rendu (suspend). Ni radio, ni ambiance qui change. Le
  // van puis la Vrille : au ralenti, à fond, le pied levé, sans et avec le mode sport ; la Vrille sous la voûte puis dehors ;
  // la réponse de l'écho (le moteur coupé net, un clic d'une milliseconde dans son bus), sous la voûte et dehors ; les
  // pétarades seules, un klaxon, un choc de voitures. Mesuré : crête (aucune saturation), niveau, continu, NaN, fondamentale,
  // centre du spectre, part au-dessus de 1 kHz, les sauts aux changements (la dérivée seconde rapportée à son 99,9e centile :
  // un clic s'en détache), les échos (leurs retards, la décroissance : T60 par l'intégrale de Schroeder).
  {
    const SR = 48000, DUREE = 50, p2 = await navigateur.newPage();
    p2.on('pageerror', e => erreurs.push('pageerror (son hors ligne) : ' + e.message));
    await p2.evaluateOnNewDocument((SR, DUREE) => {
      const OAC = window.OfflineAudioContext;
      window.AudioContext = class extends OAC { constructor() { super(1, SR * DUREE, SR); window.__HL = this; } createMediaElementSource() { return this.createGain(); } resume() { return Promise.resolve(); } reprendre() { return super.resume(); } };
      window.webkitAudioContext = window.AudioContext;
      window.__GEL = false; const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = cb => raf(t => { if (window.__GEL) window.requestAnimationFrame(cb); else cb(t); });
      // (les branchements de chaque nœud, tenus à jour : le moteur doit rester branché à la sortie du tunnel ; 09/12/2026)
      const brancher = AudioNode.prototype.connect, debrancher = AudioNode.prototype.disconnect; window.__ARETES = new WeakMap();
      AudioNode.prototype.connect = function (d, ...r) { let s = window.__ARETES.get(this); if (!s) window.__ARETES.set(this, s = new Set()); s.add(d); return brancher.call(this, d, ...r); };
      AudioNode.prototype.disconnect = function (...a) { const s = window.__ARETES.get(this); if (s) { if (!a.length) s.clear(); else s.delete(a[0]); } return debrancher.apply(this, a); };
    }, SR, DUREE);
    await p2.goto('file://' + (process.env.HTML || join(root, 'index.html')), { waitUntil: 'load', timeout: 120000 });
    await p2.waitForFunction(() => window.CL, { timeout: 180000 });
    const plan = await p2.evaluate(async (SR, DUREE) => {
      const out = [];
      CL.jouer(); CL.step(30);
      const ctx = window.__HL, J = CL.jeu, C = CL.ctrl, son = CL.son;
      if (!ctx) return ['pas de contexte hors ligne'];
      son.ambiance = () => {}; son.radioCoupee = true;
      J.minutes = 1440 + 11 * 60;
      const degager = () => { for (const w of CL.voitures()) w.x = w.sens > 0 ? 330 : -330; for (const c of CL.velos.cyclistes) if (c.etat === 'roule') { c.actif = c.present = false; c.x = c.z = 1e5; if (c.m) c.m.groupe.visible = false; } };
      const clavier = (ky, kx, fm, sport) => { C.id = null; C.jx = C.jy = 0; C.ky = ky; C.kx = kx; C.fm = !!fm; C.sport = !!sport; };
      const Q = 0.096, P = [], marques = {};
      let tt = 0;
      const tranche = (n, f) => { for (let i = 0; i < n; i++) { P.push({ t: tt, f }); tt += Q; } };
      const marque = nom => { marques[nom] = tt; };
      const rouler = (ky, sport, v) => () => { clavier(ky, 0, false, sport); if (v !== undefined) CL.tr.v = v; CL.tr.sol = 'asphalte'; CL.step(6); };
      P.push({ t: 0, f: () => { degager(); CL.remonter('van'); CL.teleporter(-150, 11.7, Math.PI / 2); CL.step(10); } });
      marque('van.ralenti'); tranche(21, rouler(0, false, 0));
      marque('van.fond'); tranche(42, rouler(-1, false));
      marque('van.leve'); tranche(21, rouler(0, false));
      P.push({ t: tt, f: () => { CL.teleporter(-150, 11.7, Math.PI / 2); CL.step(2); CL.tr.v = 0; } });
      marque('van.sport.fond'); tranche(42, rouler(-1, true));
      marque('van.sport.leve'); tranche(21, rouler(0, true));
      P.push({ t: tt, f: () => { const g = CL.monde.lieux.sport; clavier(0, 1, false, false); CL.tr.v = 0; CL.step(30); clavier(0, 0, false, false); CL.agir(); CL.finirGeste(); CL.step(10); CL.teleporter(g.x - 0.5, g.z + 3.55, Math.PI); CL.step(4); CL.agir(); CL.step(30); CL.finirGeste(); CL.step(120); degager(); CL.teleporter(-170, 11.7, Math.PI / 2); CL.step(10); CL.tr.v = 0; } });
      marque('vrille.ralenti'); tranche(21, rouler(0, false, 0));
      marque('vrille.fond'); tranche(42, rouler(-1, false));
      marque('vrille.leve'); tranche(21, rouler(0, false));
      P.push({ t: tt, f: () => { CL.teleporter(-170, 11.7, Math.PI / 2); CL.step(2); CL.tr.v = 0; } });
      marque('vrille.sport.fond'); tranche(42, rouler(-1, true));
      marque('vrille.sport.leve'); tranche(21, rouler(0, true));
      // (la ligne droite du sud, sous la voûte, puis dehors : la tête sud en z = -24)
      P.push({ t: tt, f: () => { clavier(0, 0, false, false); CL.teleporter(314.4, -66, 0); CL.step(30); CL.tr.v = 10; } });
      marque('tunnel.dedans'); tranche(42, rouler(-0.5, false, 10));
      marque('tunnel.dehors'); tranche(31, rouler(-0.5, false, 10));
      const clic = t => { const M = son.noeudsMoteur, b = ctx.createBuffer(1, 48, SR); b.getChannelData(0).fill(0.5); const s = ctx.createBufferSource(); s.buffer = b; s.connect(M.bus); s.start(t); };
      const couper = t => { const M = son.noeudsMoteur; for (const g of [M.mg, M.g2, M.g3, M.rg, M.gg, M.fg, M.cg]) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(0, t); } };
      P.push({ t: tt, f: () => { CL.teleporter(314.4, -50, 0); CL.step(60); CL.tr.v = 0; } });
      tranche(5, () => { CL.tr.v = 0; CL.step(6); });
      P.push({ t: tt, f: () => { couper(ctx.currentTime); son.tunnel(1); } });
      tt += 0.48; marque('ir.dedans'); P.push({ t: tt, f: () => { couper(ctx.currentTime); clic(ctx.currentTime + 0.001); } }); tt += 2.4;
      P.push({ t: tt, f: () => { son.tunnel(0); } });
      tt += 1.44; marque('ir.dehors'); P.push({ t: tt, f: () => { couper(ctx.currentTime); clic(ctx.currentTime + 0.001); } }); tt += 1.92;
      // (une pétarade seule : son.moteur deux fois avec le même état, la seconde avec une pétarade de plus ; le moteur coupé net)
      const pet = (gros, n) => { const e = { genre: gros ? 'voiture' : 'van', sport: gros, pet: 7, petN: n, regime: 0.6, effort: 0, rapport: 3, pedale: 0, ms: 1, sol: 'asphalte' }; son.moteur(true, 20, e); e.pet = 8; son.moteur(true, 20, e); couper(ctx.currentTime); };
      marque('pet.vrille'); P.push({ t: tt, f: () => { couper(ctx.currentTime); pet(true, 4); } }); tt += 1.44;
      marque('pet.van'); P.push({ t: tt, f: () => { couper(ctx.currentTime); pet(false, 4); } }); tt += 1.44;
      marque('klaxon'); P.push({ t: tt, f: () => { couper(ctx.currentTime); son.jouer('klaxon'); } }); tt += 1.44;
      marque('froisse'); P.push({ t: tt, f: () => { couper(ctx.currentTime); son.froisse(0.8, 0); } }); tt += 1.44;
      marque('fin');
      if (tt > DUREE) out.push('le plan dépasse le rendu');
      const qa = t => Math.round(t * SR / 128) * 128 / SR, vus = new Set();
      for (const p of P) {
        const t = qa(p.t);
        if (vus.has(t)) continue;
        vus.add(t);
        const lot = P.filter(q => qa(q.t) === t);
        ctx.suspend(t).then(() => { try { for (const q of lot) q.f(); } catch (e) { out.push('erreur à ' + t.toFixed(2) + ' s : ' + e.message); } ctx.reprendre(); }, e => out.push('arrêt refusé à ' + t + ' : ' + e.message));
      }
      window.__GEL = true;
      const buf = await ctx.startRendering();
      window.__GEL = false;
      window.__BUF = buf.getChannelData(0); window.__MARQUES = marques; window.__VRILLE = !!(J.auVolant && CL.tr.sport);
      return out;
    }, SR, DUREE);
    for (const m of plan) ok(false, 'son hors ligne : ' + m);
    const A = await p2.evaluate(SR => {
      const x = window.__BUF, M = window.__MARQUES, idx = t => Math.max(0, Math.min(x.length, Math.round(t * SR)));
      const fft = (re, im) => { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } } for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a); for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const h = i + k + len / 2, ur = re[i + k], ui = im[i + k], vr = re[h] * cr - im[h] * ci, vi = re[h] * ci + im[h] * cr; re[i + k] = ur + vr; im[i + k] = ui + vi; re[h] = ur - vr; im[h] = ui - vi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } } };
      const seg = (t0, t1) => {
        const a = idx(t0), b = idx(t1), N = 4096, Pw = new Float64Array(N / 2), D = [];
        let pic = 0, s = 0, m = 0, nan = 0, d2 = 0;
        for (let i = a; i < b; i++) { const v = x[i]; if (!Number.isFinite(v)) { nan++; continue; } pic = Math.max(pic, Math.abs(v)); s += v * v; m += v; if (i > a + 1) { const d = Math.abs(v - 2 * x[i - 1] + x[i - 2]); d2 = Math.max(d2, d); D.push(d); } }
        for (let q = a; q + N <= b; q += N / 2) { const re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < N; i++) re[i] = x[q + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1))); fft(re, im); for (let k = 0; k < N / 2; k++) Pw[k] += re[k] * re[k] + im[k] * im[k]; }
        let E = 0, Ec = 0, Eh = 0; for (let k = 1; k < N / 2; k++) { const f = k * SR / N; E += Pw[k]; Ec += Pw[k] * f; if (f > 1000) Eh += Pw[k]; }
        const c = Math.floor((a + b) / 2), W = Math.min(19200, b - a - 2000); let best = 0, lag = 0;
        if (W > 4000) { let e0 = 0; for (let i = 0; i < W; i++) e0 += x[c - W / 2 + i] ** 2; for (let L = Math.floor(SR / 300); L < SR / 25; L++) { let r = 0; for (let i = 0; i < W - L; i += 2) r += x[c - W / 2 + i] * x[c - W / 2 + i + L]; r /= e0 / 2; if (r > best) { best = r; lag = L; } } }
        D.sort((u, v) => u - v);
        return { pic, dB: 20 * Math.log10(Math.sqrt(s / (b - a)) + 1e-12), dc: m / (b - a), nan, centre: E ? Ec / E : 0, aigu: E ? Eh / E : 0, f0: lag ? SR / lag : 0, saut: d2 / (D[Math.floor(D.length * 0.999)] || 1e-12) };
      };
      const R = {};
      for (const [nom, d0, d1] of [['van.ralenti', 0.8, 2.0], ['van.fond', 2.2, 4.0], ['van.sport.fond', 2.2, 4.0], ['van.sport.leve', 0, 1.2], ['vrille.ralenti', 0.8, 2.0], ['vrille.fond', 2.2, 4.0], ['vrille.sport.fond', 2.2, 4.0], ['vrille.sport.leve', 0, 1.2], ['tunnel.dedans', 2.4, 3.2], ['tunnel.dehors', 1.5, 2.9], ['pet.vrille', 0, 0.6], ['pet.van', 0, 0.6], ['klaxon', 0, 0.6], ['froisse', 0, 0.9]]) R[nom] = seg(M[nom] + d0, M[nom] + d1);
      R.tout = seg(0, M.fin);
      // (hors des clics de mesure : le rendu jusqu'à la réponse de l'écho)
      R.jeu = seg(0, M['ir.dedans'] - 0.05);
      const ir = t => {
        const a = idx(t), env = [], H = 96;
        for (let q = a; q < a + SR * 1.4; q += H) { let e = 0; for (let i = 0; i < H; i++) e += x[q + i] ** 2; env.push(10 * Math.log10(e / H + 1e-14)); }
        const pics = []; for (let i = 3; i < env.length - 1; i++) if (env[i] > env[i - 1] && env[i] >= env[i + 1] && env[i] > env[0] - 40) pics.push([i * 2, +(env[i] - env[0]).toFixed(1)]);
        const moy = (t0, t1) => { const L = env.slice(t0 / 2, t1 / 2); return L.reduce((q, v) => q + v, 0) / L.length - env[0]; };
        const fond = env.slice(550, 700).reduce((q, v) => q + Math.pow(10, v / 10), 0) / 150, E = []; let cum = 0;
        for (let i = 549; i >= 0; i--) { cum += Math.max(0, Math.pow(10, env[i] / 10) - fond); E[i] = cum; }
        let i5 = -1, i25 = -1; for (let i = 0; i < 550; i++) { const d = 10 * Math.log10(E[i] / E[0] + 1e-12); if (i5 < 0 && d <= -5) i5 = i; if (i25 < 0 && d <= -25) { i25 = i; break; } }
        return { pics, t60: i5 >= 0 && i25 > i5 ? 3 * (i25 - i5) * 0.002 : 0, d1: moy(100, 300) };
      };
      R.irDedans = ir(M['ir.dedans']); R.irDehors = ir(M['ir.dehors']);
      R.transitions = ['van.sport.fond', 'van.sport.leve', 'vrille.sport.fond', 'vrille.sport.leve', 'tunnel.dedans', 'tunnel.dehors'].map(n => [n, seg(M[n] - 0.05, M[n] + 0.05).saut]);
      // (la sortie du tunnel : la tête sud franchie vers 4 s après le début, à 10 m/s ; une fenêtre d'une demi-seconde)
      R.transitions.push(['sortie du tunnel', seg(M['tunnel.dedans'] + 3.9, M['tunnel.dedans'] + 4.4).saut]);
      R.vrille = window.__VRILLE;
      return R;
    }, SR);
    // Le moteur à la sortie du tunnel (Teddy, 09/12/2026 : « le son de la voiture disparaît quand on sort du tunnel ») : l'écho
    // se débranche 1,5 s après (en temps réel, hors du rendu ci-dessus) ; avant, son disconnect() sans destination coupait
    // aussi le bus du moteur de la sortie
    // (la boucle du jeu gelée : la Vrille est encore sous la voûte, chaque image rebrancherait l'écho)
    const sortie = await p2.evaluate(async () => {
      window.__GEL = true;
      const M = CL.son.noeudsMoteur, dest = () => [...(window.__ARETES.get(M.bus) || [])], attendre = () => new Promise(r => setTimeout(r, 2000));
      CL.son.tunnel(0); await attendre();
      const avant = dest();
      CL.son.tunnel(1); const dedans = dest().length; CL.son.tunnel(0);
      await attendre();
      const apres = dest();
      window.__GEL = false;
      return { avant: avant.length, dedans, apres: apres.length, garde: avant.every(d => apres.includes(d)) };
    });
    ok(sortie.avant > 0 && sortie.dedans > sortie.avant && sortie.garde && sortie.apres === sortie.avant, `à la sortie du tunnel, 2 s après, le moteur reste branché à la sortie (ses branchements : ${sortie.avant} dehors, ${sortie.dedans} sous la voûte, ${sortie.apres} une fois sorti)`);
    await p2.close();
    const f1 = v => v.toFixed(1), f2 = v => v.toFixed(2), f3 = v => v.toFixed(3), cr = o => `crête ${f3(o.pic)}, ${f1(o.dB)} dBFS`;
    const T = A.tout, G = A.jeu;
    ok(T.nan === 0 && Math.abs(T.dc) < 1e-3 && G.pic < 0.9, `le son hors ligne (${DUREE} s à 48 kHz, la Vrille prise : ${A.vrille}) : aucun NaN (${T.nan}), pas de continu (${T.dc.toExponential(1)}), aucune saturation (le jeu : crête ${f3(G.pic)} ; avec les clics de mesure ${f3(T.pic)})`);
    const vs = (a, b, nom) => ok(b.f0 > a.f0 * 1.1 && b.centre > a.centre * 1.08 && b.aigu > a.aigu && b.dB - a.dB > 0 && b.dB - a.dB < 5,
      `${nom} à fond, sans -> avec le mode sport : plus haut (fondamentale ${a.f0.toFixed(0)} -> ${b.f0.toFixed(0)} Hz), plus rauque (centre du spectre ${a.centre.toFixed(0)} -> ${b.centre.toFixed(0)} Hz, au-dessus de 1 kHz ${f1(a.aigu * 100)} -> ${f1(b.aigu * 100)} %), un peu plus fort (${f1(a.dB)} -> ${f1(b.dB)} dBFS ; au ralenti ${f1(A[nom === 'le van' ? 'van.ralenti' : 'vrille.ralenti'].dB)})`);
    vs(A['van.fond'], A['van.sport.fond'], 'le van'); vs(A['vrille.fond'], A['vrille.sport.fond'], 'la Vrille');
    const pv = A['pet.vrille'], pa = A['pet.van'], fr = A.froisse, kl = A.klaxon;
    ok(pv.pic > 0.12 && pv.pic < 0.45 && pa.pic > 0.08 && pa.pic < 0.4 && pv.pic < 1.3 * fr.pic,
      `les pétarades seules, quatre claquements : la Vrille ${cr(pv)}, le van ${cr(pa)} ; on les entend, pas assourdissantes (un choc de voitures : ${cr(fr)} ; un klaxon : ${cr(kl)}) ; le pied levé en mode sport, au-dessus du moteur (le van ${f3(A['van.sport.leve'].pic)}, la Vrille ${f3(A['vrille.sport.leve'].pic)} ; à fond ${f3(A['van.sport.fond'].pic)}, ${f3(A['vrille.sport.fond'].pic)})`);
    const D = A.irDedans, E = A.irDehors, pres = (t, l) => D.pics.find(([ms, db]) => Math.abs(ms - t) <= 4 && db > l);
    ok(!!pres(32, -20) && !!pres(52, -20) && D.t60 > 0.5 && D.t60 < 1.6 && E.d1 < -30 && !E.pics.some(([ms, db]) => ms > 20 && ms < 70 && db > -30),
      `l'écho, sous la voûte : la voûte et les piédroits (les premiers retours ${JSON.stringify(D.pics.slice(0, 6))}, en ms et dB sous le clic ; pour 5,3 m de voûte au-dessus de la tête et 9 m d'un piédroit à l'autre : 31 et 52 ms), T60 ${f2(D.t60)} s ; dehors, rien ne revient (de 100 à 300 ms : ${f1(E.d1)} dB sous le clic, le souffle du vent)`);
    const dd = A['tunnel.dedans'].dB - A['tunnel.dehors'].dB;
    ok(dd > 0.5 && dd < 5, `la Vrille à 36 km/h : sous la voûte ${f1(A['tunnel.dedans'].dB)} dBFS, dehors ${f1(A['tunnel.dehors'].dB)} (+${f1(dd)} dB dedans)`);
    ok(A.transitions.every(([, s]) => s < 3.5), `pas de clic aux changements (le mode sport, le pied levé, l'entrée et la sortie du tunnel : la plus forte dérivée seconde sur son 99,9e centile ${A.transitions.map(([n, s]) => n + ' ' + f1(s)).join(', ')} ; un clic : bien plus de 10)`);
  }
}

if (scenario === 'car') {
  // Les cars (autocar.js, quartier.js ; Teddy, 29/11/2026 : « améliore les bus, avec des conducteurs et des passagers
  // visibles, et possibilité de voler les bus. Tu mettras les détails. ») : au quai B, le car de la ligne 12 s'agenouille,
  // ouvre ses portes, ceux qui arrivent en descendent, ceux qui attendaient montent et s'assoient (visibles par les vitres,
  // de près) ; son conducteur en tenue, les mains au volant ; l'emprunter sans le mode WTF (le conducteur descend et le
  // prête, les passagers descendent), le conduire au clavier, en descendre, y remonter, la conduite assistée ; un autre car
  // reprend la ligne ; en mode WTF, le voler (le conducteur tombe par la porte, les passagers s'enfuient, on en aplatit
  // un), voler le car garé de la ligne 18 (il disparaît du décor, sa boîte aussi) ; la nuit, l'intérieur allumé ; le coût ;
  // des captures.
  await ev(() => {
    window.TC = {
      // la conduite assistée vers c (la mission en cours lui donne sa balise et son itinéraire : remplacés le temps d'aller)
      aller(c, max = 60 * 150) {
        const J = CL.jeu, M = CL.mission, C = CL.ctrl, R = J.reseau;
        let pts = R.itineraire(CL.tr.pos, c);
        const avant = { route: Object.getOwnPropertyDescriptor(M, 'route'), cible: Object.getOwnPropertyDescriptor(M, 'cible') };
        Object.defineProperty(M, 'route', { configurable: true, get: () => pts });
        Object.defineProperty(M, 'cible', { configurable: true, get: () => c });
        let t = 0, chocs = 0, ou = '', arret = 0;
        C.id = 1; C.jx = 0; C.jy = 0;
        for (let k = 0; k < max; k++) {
          CL.step(1); t++;
          if (CL.tr.chocVu > 0.15 || CL.tr.frotte > 0.5) { chocs++; if (!ou) ou = ` (en ${CL.tr.pos.x.toFixed(1)}, ${CL.tr.pos.z.toFixed(1)})`; }
          const d = Math.hypot(CL.tr.pos.x - c.x, CL.tr.pos.z - c.z);
          if (Math.abs(CL.tr.v) < 0.2) arret++; else arret = 0;
          if (d < 9 && arret > 40) break;
        }
        C.id = null; CL.step(20);
        delete M.route; delete M.cible;
        if (avant.route) Object.defineProperty(M, 'route', avant.route);
        if (avant.cible) Object.defineProperty(M, 'cible', avant.cible);
        const d = Math.hypot(CL.tr.pos.x - c.x, CL.tr.pos.z - c.z);
        return { t: (t / 60).toFixed(0), chocs: chocs + ou, d: d.toFixed(1), ok: d < 10 && !chocs };
      },
      // devant la porte avant d'un car (x, z, h : sa place), tourné vers elle (la caméra derrière soi)
      aSaPorte(x, z, h) { const lx = -1.9, lz = 4.9, c = Math.cos(h), s = Math.sin(h); CL.teleporter(x + lx * c + lz * s, z - lx * s + lz * c, h + Math.PI / 2); },
      etiquettes: () => [...document.querySelectorAll('.etiquette.action')].filter(e => !e.hidden && e.style.display !== 'none' && e.style.opacity !== '0').map(e => e.textContent),
      // le car de la rotation A (heure absolue) au quai, ceux qui attendaient montés : on attend dans le square (ceux qui
      // attendent arrivent hors de la vue), on vient au quai quand il entre dans la rue
      auQuai(A, montes = true) {
        const Q = CL.quartier; let n = 0, c = null, venu = false;
        CL.teleporter(8, -158, Math.PI);
        while (n++ < 60 * 400) {
          CL.step(1); c = Q.cars.find(k => k.rot === A);
          if (!venu && c && c.etat === 'route' && c.s > c.C.iQuai - 110) { venu = true; CL.teleporter(-104, -132, Math.PI); }
          if (c && c.etat === 'quai' && c.ouv > 0.99 && (!montes || Q.pret(c))) break;
        }
        return c;
      },
      // les passants du bourg et du quartier, loin (sinon « Servir un verre » passe devant)
      eloigner() { for (const g of CL.gens) g.p.placer(g.p.pos.x + 400, g.p.pos.z, 0); for (const r of CL.quartier.descendus) r.pa.p.placer(r.pa.p.pos.x + 400, r.pa.p.pos.z, 0); },
      dedans: c => c.passagers.filter(p => p.m.groupe.visible).length,
    };
  });
  let r = await ev(() => {
    const J = CL.jeu, Q = CL.quartier, log = [];
    try {
      CL.jouer(); CL.step(60);
      J.minutes = 9 * 60 + 50; CL.step(10);
      // il arrive : ceux qui arrivent sont assis dedans, de près
      let n = 0, c = null, assisVus = 0, venu = false;
      CL.teleporter(8, -158, Math.PI);
      while (n++ < 60 * 400) {
        CL.step(1); c = Q.cars.find(k => k.rot === 10);
        if (!venu && c && c.etat === 'route' && c.s > c.C.iQuai - 110) { venu = true; CL.teleporter(-104, -132, Math.PI); }
        if (c && c.etat === 'route' && c.s > c.C.iQuai - 40) assisVus = Math.max(assisVus, TC.dedans(c));
        if (c && c.etat === 'quai') break;
      }
      log.push([`le car de la ligne 12 arrive au quai B (${c.etat}) ; dedans, ceux qui arrivent, assis et visibles par les vitres en approchant (${assisVus} sur ${c.nArr})`, c.etat === 'quai' && assisVus >= 1 && assisVus === c.nArr]);
      const vg = Q.gens.filter(g => g.genre === 'voyageur' && !g.assis), att = vg.filter(g => g.present).length;
      for (let i = 0; i < 90; i++) CL.step(1);
      log.push([`au quai, il s'agenouille (${c.genou.toFixed(2)}), ses portes s'ouvrent (${c.ouv.toFixed(2)}) ; son conducteur en tenue, à sa place, les mains au volant, vu de près`, c.genou > 0.9 && c.ouv > 0.95 && c.conducteur && c.conducteur.m.groupe.visible && c.conducteur.m.groupe.parent === c.m.caisse]);
      n = 0; while (!Q.pret(c) && n++ < 60 * 60) CL.step(1);
      const desc = Q.descendus.filter(r => r.genre === 'arrivant').length, montes = vg.filter(g => g.etat === 'abord' && g.car === c).length, vis = TC.dedans(c);
      log.push([`ceux qui arrivaient en descendent et s'en vont à pied (${desc}) ; ceux qui attendaient (${att}) montent et s'assoient (${montes}, ${vis} visibles par les vitres)`, desc >= 1 && att >= 1 && montes === att && vis === montes]);
      window.CAR10 = c;
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await ev(() => { const c = window.CAR10, fx = Math.sin(c.h), fz = Math.cos(c.h); CL.photo(c.x + fx * 9.5 + fz * 1.6, 2.2, c.z + fz * 9.5 - fx * 1.6, c.x + fx * 4.4, 1.6, c.z + fz * 4.4); CL.step(1); });
  await capture('car-conducteur');
  await ev(() => { const c = window.CAR10, fx = Math.sin(c.h), fz = Math.cos(c.h); CL.photo(c.x - fz * 5.5 + fx * 1, 2.3, c.z + fx * 5.5 + fz * 1, c.x - fx * 2, 1.6, c.z - fz * 2); CL.step(1); });
  await capture('car-passagers');
  await ev(() => { const c = window.CAR10, fx = Math.sin(c.h), fz = Math.cos(c.h); CL.photo(c.x - fz * 7 + fx * 9, 2.0, c.z + fx * 7 + fz * 9, c.x + fx * 4, 1.3, c.z + fz * 4); CL.step(1); });
  await capture('car-quai');
  await ev(() => CL.photo());
  r = await ev(() => {
    const J = CL.jeu, Q = CL.quartier, log = [], c = window.CAR10;
    try {
      let n = 0; while (c.etat === 'quai' && n++ < 60 * 60) CL.step(1);
      log.push([`il repart à ${J.heureTxt} (h 22), portes fermées (${c.ouv.toFixed(2)}), sans heurter le car garé de la ligne 18 (il déboîte)`, c.etat === 'depart' && Math.floor(J.minutes) % 60 >= 22 && Math.floor(J.minutes) % 60 < 27 && c.ouv < 0.05]); // (à h 22, ou dès que tout le monde est monté : sous la charge des bancs en parallèle, ils montent moins vite)
      // (ses coins et le milieu de ses flancs, image par image, jamais dans le car garé)
      const A = Q.car18;
      let pire = 9;
      for (let i = 0; i < 60 * 12; i++) {
        CL.step(1);
        for (const lo of [-6.05, -3, 0, 3, 6.05]) for (const la of [-1.28, 1.28]) { const x = c.x + c.ax * lo + c.az * la, z = c.z + c.az * lo - c.ax * la; if (x > A.x - 6.1 && x < A.x + 6.1) pire = Math.min(pire, Math.abs(z - A.z) - 1.28); }
      }
      log.push([`il passe le car garé de la ligne 18 à ${pire.toFixed(2)} m au plus près, et sort de la gare`, pire > 0.25 && c.s > c.C.iQuai + 30]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  // l'emprunter (sans le mode WTF), au quai, ses passagers montés : le conducteur descend et le prête, les passagers descendent
  r = await ev(() => {
    const J = CL.jeu, Q = CL.quartier, log = [];
    try {
      const c = TC.auQuai(11);
      TC.eloigner(); TC.aSaPorte(c.x, c.z, c.h); CL.step(5);
      log.push([`à sa porte : « ${TC.etiquettes().join(' / ')} »`, CL.carProche && CL.carProche.car === c && TC.etiquettes().some(t => t.startsWith('Emprunter le car'))]);
      const g0 = CL.gens.length, np = c.passagers.length, conducteur = c.conducteur;
      CL.agir(); CL.finirGeste(); CL.step(90);
      log.push([`emprunté : au volant d'un car (${J.veh.genre}), le conducteur est descendu (un passant de plus : ${CL.gens.length - g0}, debout : ${!conducteur.assis}), ses ${np} passagers aussi (${Q.descendus.length}) ; le car de la ligne a disparu (${c.etat}), la ligne reprendra`, J.auVolant && J.veh.genre === 'car' && CL.gens.length === g0 + 1 && !conducteur.assis && np >= 1 && Q.descendus.length >= np && c.etat === 'absent']);
      log.push([`la porte refermée (${J.veh.m.ouverture.toFixed(2)}), le personnage au volant`, J.veh.m.ouverture < 0.01 && J.joueur.assis && J.joueur.m.groupe.parent === J.veh.m.caisse]);
      log.push(['pendant les gestes, le personnage ne traverse jamais un véhicule (' + CL.traversees + ' images' + (CL.traversees ? ' : ' + JSON.stringify(CL.traverseesVues) : '') + ')', CL.traversees === 0]);
      window.CAR11 = c;
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await capture('car-emprunte');
  // le conduire au clavier (il déboîte du quai), en descendre, y remonter ; la conduite assistée
  r = await ev(() => {
    const J = CL.jeu, Q = CL.quartier, log = [];
    try {
      const v = J.veh, x0 = CL.tr.pos.x;
      // (il déboîte : le car de la ligne 18 est garé devant, au quai A)
      let chocs = 0; const choc = () => { if (CL.tr.chocVu > 0.15 || CL.tr.frotte > 0.5) chocs++; };
      CL.ctrl.ky = -1; CL.ctrl.kx = -1; for (let k = 0; k < 60 * 3; k++) { CL.step(1); choc(); } CL.ctrl.kx = 1; for (let k = 0; k < 60 * 1.6; k++) { CL.step(1); choc(); } CL.ctrl.kx = 0; for (let k = 0; k < 60 * 2; k++) { CL.step(1); choc(); }
      const vit = CL.tr.v; CL.ctrl.ky = 1; CL.step(60 * 2); CL.ctrl.ky = 0; CL.step(60 * 2);
      log.push([`au clavier : il part lentement (${vit.toFixed(1)} m/s en 6,6 s : un car est lourd), déboîte, passe le car garé, s'arrête (à ${(x0 - CL.tr.pos.x).toFixed(1)} m vers l'ouest) ; aucun choc (${chocs})`, vit > 3 && vit < 9 && Math.abs(CL.tr.v) < 0.5 && x0 - CL.tr.pos.x > 12 && !chocs]);
      CL.agir(); CL.finirGeste(); CL.step(10);
      log.push(['on en descend par la porte avant', !J.auVolant && !J.joueur.assis && Math.hypot(J.joueur.pos.x - v.p.pos.x, J.joueur.pos.z - v.p.pos.z) < 7]);
      TC.eloigner();
      log.push(['on y remonte (« Monter dans le car »)', CL.remonter('car') && J.veh === v]);
      CL.teleporter(-62, Q.L.Q.rz + 1.6, Math.PI / 2); CL.step(10);
      const a = TC.aller(J.lieux.quartier.placette);
      log.push([`en conduite assistée, de la rue des Varennes à la placette (${a.t} s, à ${a.d} m) ; aucun choc (${a.chocs})`, a.ok]);
      log.push(['pendant les gestes, le personnage ne traverse jamais un véhicule (' + CL.traversees + ' images' + (CL.traversees ? ' : ' + JSON.stringify(CL.traverseesVues) : '') + ')', CL.traversees === 0]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await capture('car-conduit');
  // un car reprend la ligne, hors de la vue
  r = await ev(() => {
    const J = CL.jeu, Q = CL.quartier, log = [];
    try {
      let n = 0, vu = null;
      const absents = Q.cars.map(k => k.etat === 'absent'), cam = CL.camera.position;
      while (n++ < 60 * 300 && !vu) { CL.step(1); Q.cars.forEach((k, i) => { if (absents[i] && k.etat !== 'absent' && !vu) vu = { d: Math.hypot(k.x - cam.x, k.z - cam.z), vu: Q.vu(k.x, k.z, 150), rot: k.rot, attendu: k === window.CAR11 }; absents[i] = k.etat === 'absent'; }); }
      log.push([`un car reprend la ligne 12 (la rotation de ${vu ? Math.floor(vu.rot % 24) + ' h 22' : '?'}${vu && vu.attendu ? ', le même car, vingt secondes plus tard au moins' : ''}), apparu hors de la vue (à ${vu ? vu.d.toFixed(0) : '?'} m)`, !!vu && !vu.vu]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  // mode WTF : voler le car garé de la ligne 18 ; voler le car de la ligne 12 au quai
  r = await ev(() => {
    const J = CL.jeu, Q = CL.quartier, log = [];
    try {
      CL.agir(); CL.finirGeste(); CL.step(10); // (on descend)
      J.basculerWtf();
      const C18 = Q.car18, P18 = C18.P;
      TC.eloigner(); TC.aSaPorte(C18.x, C18.z, C18.h); CL.step(10);
      log.push([`le car garé de la ligne 18, mode WTF : « ${TC.etiquettes().join(' / ')} »`, CL.carProche && CL.carProche.garee && TC.etiquettes().some(t => t.startsWith('Voler le car'))]);
      const nv = J.vehicules.length;
      CL.agir(); CL.finirGeste(); CL.step(10);
      const ix = P18.morceaux[0].m.geometry.index.array, mo = P18.morceaux[0], vide = P18.morceaux.every(mo => { const a = mo.m.geometry.index.array; return a.slice(mo.i0, mo.i0 + mo.n).every(i => i === a[mo.i0]); });
      log.push([`volé : au volant (${J.veh.genre}, ${J.vehicules.length - nv} véhicule de plus) ; il a disparu du décor (${P18.morceaux.length} morceaux vides : ${vide}, ses textes aussi : ${P18.atlas.morceaux.length + P18.vitrines.morceaux.length}), sa boîte de collision retirée`, J.auVolant && J.veh.genre === 'car' && C18.pris && vide && !CL.col.boites?.includes?.(P18.boite) && void ix === undefined]);
      CL.ctrl.ky = -1; CL.step(60 * 3); CL.ctrl.ky = 0; CL.step(60 * 2);
      log.push([`il roule (à ${Math.hypot(CL.tr.pos.x - C18.x, CL.tr.pos.z - C18.z).toFixed(1)} m de sa place)`, Math.hypot(CL.tr.pos.x - C18.x, CL.tr.pos.z - C18.z) > 3]);
      CL.teleporter(100, Q.L.Q.rz - 1.6, -Math.PI / 2); CL.step(10); // (on le laisse sur la route de la Garenne, sur la file vers l'ouest, la porte côté pré : hors du chemin de la ligne 12, qui file vers l'est)
      CL.agir(); CL.finirGeste(); CL.step(10);
      // le car de la ligne 12 au quai (le prochain), ses passagers montés
      const A = Math.floor((J.minutes - 22) / 60) + 1, c = TC.auQuai(A);
      TC.eloigner(); TC.aSaPorte(c.x, c.z, c.h); CL.step(5);
      log.push([`mode WTF, à la porte du car de la ligne 12 : « ${TC.etiquettes().join(' / ')} »`, CL.carProche && CL.carProche.car === c && TC.etiquettes().some(t => t.startsWith('Voler le car'))]);
      const d = c.conducteur, np = c.passagers.length;
      CL.agir(); let couche = 0, fuient = 0;
      for (let k = 0; k < 900 && J.gestes.actif; k++) { CL.step(1); couche = Math.min(couche, d.m.groupe.rotation.x); fuient = Math.max(fuient, Q.descendus.filter(r => r.pa.fuite > 0).length); }
      CL.step(60);
      log.push([`volé : son conducteur est tombé par la porte (${couche.toFixed(2)}), s'est relevé, s'enfuit ; ses ${np} passagers s'enfuient (${fuient})`, J.auVolant && J.veh.genre === 'car' && couche < -1.2 && Math.abs(d.m.groupe.rotation.x) < 0.01 && np >= 1 && fuient >= 1]);
      // on en aplatit un (le nez dans son téléphone)
      const R = Q.descendus.find(r => r.pa.ecrase <= 0);
      let ecrase = false;
      if (R) {
        CL.ctrl.ky = -1; CL.ctrl.kx = -1; CL.step(60 * 2); CL.ctrl.kx = 0.6; CL.step(60 * 1.2); CL.ctrl.kx = 0; CL.step(30); // (il déboîte du quai)
        const P = R.pa.p, h = CL.tr.h; R.pa.fuite = 0; R.pa.attente = 99; P.telephone = true; P.anim.wTel = 1; P.placer(CL.tr.pos.x + Math.sin(h) * 14, CL.tr.pos.z + Math.cos(h) * 14, 0);
        for (let k = 0; k < 300 && !ecrase; k++) { CL.step(1); if (R.pa.ecrase > 0) ecrase = true; } CL.ctrl.ky = 0; CL.step(60);
      }
      log.push(['mode WTF : un passager qui s\'enfuyait, le nez dans son téléphone, aplati par le car', ecrase]);
      log.push(['pendant les gestes, le personnage ne traverse jamais un véhicule (' + CL.traversees + ' images' + (CL.traversees ? ' : ' + JSON.stringify(CL.traverseesVues) : '') + ')', CL.traversees === 0]);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await capture('car-vole');
  await ev(() => { const A = CL.quartier.car18; CL.photo(A.x - 3, 5, A.z + 14, A.x, 1, A.z); CL.step(1); });
  await capture('car-18-parti');
  await ev(() => CL.photo());
  // la nuit : l'intérieur allumé, les phares
  r = await ev(() => {
    const J = CL.jeu, Q = CL.quartier, log = [];
    try {
      CL.agir(); CL.finirGeste(); CL.step(10);
      J.minutes = 8 * 1440 + 18 * 60 + 45; CL.step(5); // (le mercredi 16 décembre)
      const c = TC.auQuai(Math.floor(J.minutes / 60) + 1, false); for (let i = 0; i < 60; i++) CL.step(1);
      log.push([`${J.heureTxt}, la nuit : au quai, ses lampes allumées (${c.m.nuit.visible}), ses phares (${c.phares.groupe.visible})`, c.m.nuit.visible && c.phares.groupe.visible]);
      window.CAR19 = c;
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  await ev(() => { const c = window.CAR19, fx = Math.sin(c.h), fz = Math.cos(c.h); CL.photo(c.x - fz * 9 + fx * 7, 2.6, c.z + fx * 9 + fz * 7, c.x + fx * 1, 1.5, c.z + fz * 1); CL.step(1); });
  await capture('car-nuit');
  // au bourg, devant l'épicerie, le tracteur de la tournée arrêté au milieu de la chaussée, le joueur qui en descend : le
  // car (vers l'ouest : il ne traverse le bourg qu'à l'aller, il repart par le tunnel de la Garenne) attend derrière, ne le
  // frôle pas, et repart quand le tracteur s'en va
  r = await ev(() => {
    const J = CL.jeu, Q = CL.quartier, log = [];
    try {
      for (const [sens, h, heure] of [[-1, Math.PI / 2, 9 * 60 + 30], [-1, Math.PI / 2, 12 * 60 + 30]]) {
        J.minutes = 9 * 1440 + heure; CL.step(5);
        CL.remonter('tracteur'); CL.teleporter(83, 9.4, h); CL.step(30);
        const loin = k => (k.x - 83) * -sens;
        let c = null, n = 0;
        while (n++ < 60 * 400 && !c) { CL.step(1); c = Q.cars.find(k => k.etat !== 'absent' && k.sens === sens && loin(k) > 14 && loin(k) < 60) || null; }
        if (!c) { log.push([`vers ${sens < 0 ? 'l\'ouest' : 'l\'est'} : aucun car n'est passé`, false]); continue; }
        n = 0; while (n++ < 60 * 30 && loin(c) > 22) CL.step(1);
        CL.traversees = 0; CL.agir(); CL.finirGeste();
        let dmin = 1e9; for (let k = 0; k < 60 * 12; k++) { CL.step(1); dmin = Math.min(dmin, loin(c)); }
        const pied = !J.auVolant, attend = c.v < 0.3, tv = CL.traversees;
        CL.remonter('tracteur'); CL.teleporter(83 - 120 * sens, sens < 0 ? 10.6 : 8.3, h); CL.step(30);
        // (ce qui le retient encore, s'il ne repart pas : pour comprendre un banc qui tombe)
        const x0 = c.x, quoi = o => !o ? 'rien' : o.demiCar ? 'un car' : o.velo ? 'un cycliste' : o.veh ? 'un véhicule du joueur (' + (o.veh.genre || '?') + ')' : o.zVoie !== undefined ? 'une voiture' : 'un piéton';
        let k = 0; for (; k < 60 * 15 && Math.abs(c.x - x0) < 6; k++) CL.step(1);
        const retenu = Math.abs(c.x - x0) < 6 ? ` ; retenu par ${quoi(c.obst)}${c.obst ? ' en ' + c.obst.x.toFixed(1) + ', ' + c.obst.z.toFixed(1) : ''} (${c.etat}, dep ${c.dep}, le joueur en ${CL.joueur.pos.x.toFixed(0)}, ${CL.joueur.pos.z.toFixed(0)})` : '';
        log.push([`vers ${sens < 0 ? 'l\'ouest' : 'l\'est'}, devant l'épicerie : le joueur descend du tracteur arrêté au milieu de la chaussée (${pied}, sans traverser : ${tv} images) ; le car attend derrière (à ${dmin.toFixed(1)} m au plus près, arrêté : ${attend}) et repart quand le tracteur s'en va (6 m en ${(k / 60).toFixed(1)} s${retenu})`,
          pied && tv === 0 && attend && dmin > 8 && !retenu]);
      }
      CL.teleporter(-99, -55, 0); CL.step(30);
    } catch (e) { log.push(['scénario interrompu : ' + e.message + ' ' + (e.stack || '').split('\n')[1], false]); }
    return log;
  });
  for (const [msg, c] of r) ok(c, msg);
  // ce que ça coûte : au quai B, le car, son conducteur et ses passagers de près, vus de la même place ; puis sans car
  const mesures = await ev(() => {
    const J = CL.jeu, Q = CL.quartier;
    J.minutes = 7 * 1440 + 9 * 60 + 50; CL.step(5);
    const c = TC.auQuai(7 * 24 + 10); const fx = Math.sin(c.h), fz = Math.cos(c.h);
    CL.photo(c.x - fz * 7 + fx * 9, 2.0, c.z + fx * 7 + fz * 9, c.x + fx * 4, 1.3, c.z + fz * 4); CL.step(1);
    const a = CL.bench(120), np = c.passagers.length;
    Q.cars.forEach(k => { k.rotFaite = k.rot; k.absent(); }); CL.step(2);
    const b = CL.bench(120);
    CL.photo();
    return [a, np, b];
  });
  console.log(`au quai B, le car, son conducteur et ses ${mesures[1]} passagers de près : ${mesures[0]}\nau quai B, sans car : ${mesures[2]}`);
}

if (scenario === 'carfluide') {
  // Le car qui roule sans saccades (Teddy, 01/12/2026 : « tu améliores les parcours des bus, moins de saccades. ») : un car
  // de la ligne 12 suivi image par image sur toute sa boucle (la départementale, le bourg, la route du château, la rue, la
  // gare et le quai B ; la rue vers l'est, la placette, la route de la Garenne et son tunnel, le cédez-le-passage, la
  // départementale), comme la caméra le voit : sa position, son cap, son tangage, son roulis (le groupe et la caisse), sa
  // vitesse, son accélération, son volant. On cherche les à-coups : le changement de la vitesse de lacet d'une image à
  // l'autre, celui du tangage et du roulis, la secousse (la dérivée de l'accélération), les arrêts et redémarrages hors de
  // ses arrêts (quai, cédez-le-passage, la placette occupée). Puis, devant lui sur la départementale, le van du domaine
  // arrêté dans sa voie : il freine en douceur, s'arrête derrière, le double (le changement de voie, sans coup de volant).
  // Captures : le car dans le virage de la montée et à la sortie de la gare, quatre images de suite.
  // (les champs d'une image : s, v, a, x, y, z, cap, tangage, caisse (tangage, roulis, hauteur), décalage, roues, volant,
  // état, dépassement, tête du conducteur)
  await ev(() => {
    const ETATS = { absent: 0, route: 1, quai: 2, depart: 3 };
    window.TF = {
      // le car c suivi (la caméra à côté de lui, de biais : il ne disparaît pas, son conducteur est animé) ; jusqu'à ce
      // qu'il ait disparu, ou n images ; fin(c) : s'arrêter avant
      suivre(c, n, fin = () => false) {
        const L = [], M = c.m;
        TF.evts = []; let e0 = c.etat;
        for (let k = 0; k < n && c.etat !== 'absent' && !fin(c); k++) {
          if (c.etat !== e0) { TF.evts.push([c.etat, CL.jeu.minutes]); e0 = c.etat; }
          const fx = Math.sin(c.h), fz = Math.cos(c.h);
          CL.photo(c.x + fz * 14 - fx * 6, c.y + 6, c.z - fx * 14 - fz * 6, c.x, c.y + 1.5, c.z);
          CL.step(1);
          if (c.etat === 'absent') break;
          const g = M.groupe, ca = M.caisse, co = c.conducteur;
          const o = c.obst, quoi = !o ? 0 : o.demiCar ? 1 : o.velo ? 2 : o.veh && o.veh !== o ? 3 : o.zVoie !== undefined ? 4 : 5;
          L.push([c.s, c.v, c.a, g.position.x, g.position.y, g.position.z, g.rotation.y, g.rotation.x, ca.rotation.x, ca.rotation.z, ca.position.y, c.dec, M.pivots[0].rotation.y, M.volant.rotation.y, ETATS[c.etat], c.dep, co && co.anim ? co.anim.ry : 0, c.libre ?? 0, quoi, o ? o.x : 0, o ? o.z : 0]);
        }
        return L;
      },
    };
  });
  // les mesures d'une trace : par morceau du chemin, et en tout
  const analyser = (T, C, titre) => {
    const dt = 1 / 60, n = T.length, ang = a => Math.atan2(Math.sin(a), Math.cos(a));
    const mo = Object.entries(C.morceaux), nomDe = s => (mo.find(([, [a, b]]) => s >= a - 0.5 && s <= b + 0.5) || ['?'])[0];
    const S = {}, tout = { n: 0, dw: 0, dp: 0, dr: 0, j: 0, aMin: 0, aMax: 0, acc: 0, dv: 0, arrets: [], ou: {} };
    const pire = (o, k, val, s) => { if (val > o[k]) { o[k] = val; o.ou[k] = s.toFixed(0); } };
    let enMarche = false;
    for (let k = 3; k < n; k++) {
      const [s, v, , x, y, z, h, px, cx, cz] = T[k], P = T[k - 1], Q2 = T[k - 2], R3 = T[k - 3];
      const nom = nomDe(s), o = S[nom] || (S[nom] = { n: 0, dw: 0, dp: 0, dr: 0, j: 0, aMin: 0, aMax: 0, acc: 0, dv: 0, ou: {} });
      // (la vitesse de lacet, de tangage, de roulis, d'une image à l'autre ; leur changement en une image, en rad/s)
      const w = ang(h - P[6]) / dt, w1 = ang(P[6] - Q2[6]) / dt;
      const pt = (px + cx - P[7] - P[8]) / dt, pt1 = (P[7] + P[8] - Q2[7] - Q2[8]) / dt, rl = (cz - P[9]) / dt, rl1 = (P[9] - Q2[9]) / dt;
      // (la secousse, d'après l'abscisse : trois différences ; l'accélération vue, d'après la position du groupe : deux)
      const v0 = (s - P[0]) / dt, v1 = (P[0] - Q2[0]) / dt, v2 = (Q2[0] - R3[0]) / dt, a0 = (v0 - v1) / dt, a1 = (v1 - v2) / dt, j = (a0 - a1) / dt;
      const ax = (x - 2 * P[3] + Q2[3]) / dt / dt, az = (z - 2 * P[5] + Q2[5]) / dt / dt, acc = Math.hypot(ax, az);
      for (const q of [o, tout]) {
        q.n++;
        pire(q, 'dw', Math.abs(w - w1), s); pire(q, 'dp', Math.abs(pt - pt1), s); pire(q, 'dr', Math.abs(rl - rl1), s); pire(q, 'j', Math.abs(j), s); pire(q, 'acc', acc, s);
        pire(q, 'dv', Math.abs(T[k][13] - P[13]) / dt > 0 ? Math.abs((T[k][13] - P[13]) - (P[13] - Q2[13])) / dt : 0, s);
        q.aMin = Math.min(q.aMin, a0); q.aMax = Math.max(q.aMax, a0);
      }
      // (un arrêt : plus de 1,5 m/s, puis moins de 0,15 ; où, dans quel état)
      if (v > 1.5) enMarche = true;
      if (enMarche && v < 0.15) { enMarche = false; tout.arrets.push({ s: +s.toFixed(1), nom, etat: T[k][14], quoi: ['', 'un car', 'un cycliste', 'un véhicule du joueur', 'une voiture', 'un piéton'][T[k][18]], libre: T[k][17], ox: T[k][19], oz: T[k][20] }); }
    }
    console.log(`\n${titre} : ${n} images (${(n / 60).toFixed(0)} s), de s = ${T[0][0].toFixed(0)} à ${T[n - 1][0].toFixed(0)}`);
    console.log('  morceau              images  dlacet  dtangage  droulis  secousse  a min  a max  acc vue  dvolant   (dlacet, dtangage, droulis : rad/s en une image ; secousse : m/s³ ; acc vue : m/s²)');
    if (C.tt) console.log('  temps (prévu, mis) : ' + Object.entries(S).map(([nom, o]) => `${nom} ${C.tt[nom].toFixed(0)} s, ${(o.n / 60).toFixed(0)} s`).join(' ; '));
    for (const [nom, o] of [...Object.entries(S), ['TOUT', tout]]) console.log(`  ${nom.padEnd(20)} ${String(o.n).padStart(6)}  ${o.dw.toFixed(3).padStart(6)}  ${o.dp.toFixed(3).padStart(8)}  ${o.dr.toFixed(3).padStart(7)}  ${o.j.toFixed(1).padStart(8)}  ${o.aMin.toFixed(2).padStart(5)}  ${o.aMax.toFixed(2).padStart(5)}  ${o.acc.toFixed(2).padStart(7)}  ${o.dv.toFixed(2).padStart(7)}   (s : ${o.ou.dw}, ${o.ou.dp}, ${o.ou.dr}, ${o.ou.j}, ${o.ou.acc})`);
    console.log('  arrêts : ' + tout.arrets.map(a => `${a.nom} s ${a.s} (${['absent', 'route', 'quai', 'départ'][a.etat]}${a.quoi ? ', derrière ' + a.quoi + ' en ' + a.ox.toFixed(1) + ', ' + a.oz.toFixed(1) + ', écart ' + a.libre.toFixed(1) : ''})`).join(' ; '));
    return tout;
  };
  // 1. la boucle entière : la rotation de 10 h 22 un mardi, le car 0 apparu au bout est de la départementale
  const boucle = await ev(() => {
    const J = CL.jeu, Q = CL.quartier;
    CL.jouer(); CL.step(60);
    const c = Q.cars[0], C = c.C, debut = 10 * 60 + 17 - C.TT[C.iQuai] / 2;
    J.minutes = debut + 0.3; CL.step(2);
    let n = 0; while (c.rot !== 10 && n++ < 600) CL.step(1);
    // (ce que coûte le car : son update, image par image)
    let tU = 0, nU = 0; const u0 = c.update; c.update = function (...a) { const t = performance.now(), r = u0.apply(this, a); tU += performance.now() - t; nU++; return r; };
    const m0 = J.minutes, T = TF.suivre(c, 60 * 600);
    delete c.update; TF.cout = tU / Math.max(1, nU);
    CL.photo();
    // (au virage de l'embranchement, vers la rue des Varennes : le tour de sa caisse, image par image, à moins de 18 m du
    // noeud, sur la chaussée dessinée ; quartier.js : surJonction. JOURNAL, lot 43, « Reste » : il coupait l'herbe du coin)
    const sur = Q.surJonction, Jn = CL.jeu.lieux.quartier.J, E = c.m.dims.emprise[0]; let horsV = 0, vusV = 0;
    for (const r of T) {
      const x = r[3], z = r[5], h = r[6], sh = Math.sin(h), ch = Math.cos(h);
      if (Math.hypot(x - Jn.x, z - Jn.z) > 26) continue;
      vusV++;
      for (let lz = E[2]; lz <= E[3] + 0.01; lz += 0.5) for (const lx of [E[0], E[1]]) { const px = x + lx * ch + lz * sh, pz = z - lx * sh + lz * ch; if (Math.hypot(px - Jn.x, pz - Jn.z) < 18 && !sur(px, pz)) horsV++; }
    }
    return { T, C: { morceaux: C.morceaux, iQuai: C.iQuai, iCede: C.iCede, L: C.L, tQuai: C.TT[C.iQuai], tL: C.TT[C.L], tt: Object.fromEntries(Object.entries(C.morceaux).map(([k, [a, b]]) => [k, C.TT[b] - C.TT[Math.max(0, a - 1)]])) }, rot: c.rot, pourquoi: c.pourquoi, m0, H: c.H, evts: TF.evts, fin: J.minutes, cout: TF.cout, horsV, vusV };
  });
  const tout = analyser(boucle.T, boucle.C, `la boucle de ${boucle.rot % 24} h 22 (fin : ${boucle.pourquoi})`);
  ok(boucle.T.length > 60 * 60 && boucle.pourquoi === 'au bout', `le car fait toute sa boucle, jusqu'au bout est (${boucle.T.length} images, ${boucle.pourquoi})`);
  // (les horaires tiennent : le temps prévu du chemin, TT, est celui qu'il met ; au quai avant h 22, au bout avant la fin
  // de sa rotation, à six minutes près : le bout dépend de la circulation, au cédez-le-passage et derrière les voitures
  // de la départementale ; deux cars se relaient, et un car en retard ne s'en va qu'après 45 minutes)
  { const hm = m => `${Math.floor(m / 60) % 24} h ${String(Math.floor(m % 60)).padStart(2, '0')}`, B = boucle, arr = (B.evts.find(e => e[0] === 'quai') || [0, 0])[1], dep = (B.evts.find(e => e[0] === 'depart') || [0, 0])[1];
    ok(arr > B.H.arr - 3 && arr < B.H.dep - 1 && dep >= B.H.dep && dep < B.H.dep + 3 && B.fin < B.H.fin + 6, `les horaires tiennent : apparu à ${hm(B.m0)}, au quai à ${hm(arr)} (prévu ${hm(B.H.arr)}), parti à ${hm(dep)} (h 22), au bout à ${hm(B.fin)} (prévu ${hm(B.H.fin)}) ; le chemin prévu en ${B.C.tQuai.toFixed(0)} s jusqu'au quai, ${B.C.tL.toFixed(0)} s en tout`); }
  const imprevus = tout.arrets.filter(a => !(a.etat === 2 || Math.abs(a.s - boucle.C.iCede) < 3));
  ok(imprevus.length === 0, `aucun arrêt hors du quai et du cédez-le-passage (${imprevus.map(a => a.nom + ' s ' + a.s).join(', ') || 'aucun'})`);
  ok(tout.dw < 0.06, `le cap tourne sans à-coup : la vitesse de lacet change d'au plus ${tout.dw.toFixed(3)} rad/s d'une image à l'autre (moins de 0,06)`);
  ok(tout.dp < 0.06 && tout.dr < 0.06, `le tangage et le roulis sans à-coup (${tout.dp.toFixed(3)} et ${tout.dr.toFixed(3)} rad/s d'une image à l'autre, moins de 0,06)`);
  ok(tout.j < 4.5, `la secousse reste douce : ${tout.j.toFixed(1)} m/s³ au plus (moins de 4,5)`);
  ok(tout.aMin > -2.2, `pas de coup de frein : ${tout.aMin.toFixed(2)} m/s² au plus fort (moins de 2,2)`);
  ok(tout.acc < 3.5, `l'accélération vue de la caisse (virages compris) : ${tout.acc.toFixed(2)} m/s² au plus (moins de 3,5 : pas de coup d'un point du chemin à l'autre)`);
  console.log(`ce que coûte le car qui roule (update) : ${boucle.cout.toFixed(4)} ms par image en moyenne`);
  // (dans la gare, sa caisse ne passe jamais sur l'îlot planté, entre la voie des quais et la rue : x de -122 à -90, z de
  // -135,5 à -130,5 ; le tour de la caisse tous les 50 cm, au plus profond)
  { let pire = 0, ou = '';
    for (const r of boucle.T) {
      const [, , , x, , z, h] = r; if (x < -135 || x > -78 || z < -155 || z > -118) continue;
      const sx = Math.sin(h), cz = Math.cos(h);
      for (let lo = -6; lo <= 6.05; lo += 0.5) for (const la of [-1.275, 1.275]) {
        const px = x + sx * lo + cz * la, pz = z + cz * lo - sx * la;
        if (px > -122 && px < -90 && pz > -135.5 && pz < -130.5) { const d = Math.min(px + 122, -90 - px, pz + 135.5, -130.5 - pz); if (d > pire) { pire = d; ou = `${px.toFixed(1)}, ${pz.toFixed(1)}`; } }
      }
    }
    ok(pire < 0.3, `dans la gare, la caisse ne monte pas sur l'îlot planté (${pire.toFixed(2)} m au plus profond${ou ? ', en ' + ou : ''})`); }
  ok(tout.dv < 1.5, `le volant tourne sans à-coup (sa vitesse change d'au plus ${tout.dv.toFixed(2)} rad/s d'une image à l'autre)`);
  ok(boucle.vusV > 100 && boucle.horsV === 0, `au virage de la route du château vers la rue des Varennes, sa caisse reste sur la chaussée (${boucle.horsV} points du tour de la caisse dans l'herbe, sur ${boucle.vusV} images)`);
  // 2. le van du domaine laissé dans sa voie sur la départementale (x = 250, vers l'ouest), le joueur loin : le car de la
  // rotation suivante freine en douceur, s'arrête derrière, attend, le double quand la voie d'en face est libre, se rabat
  const double = await ev(() => {
    const J = CL.jeu, Q = CL.quartier, log = [];
    CL.remonter('van'); CL.teleporter(250, 8.3, -Math.PI / 2); CL.step(30); CL.agir(); CL.finirGeste(); CL.step(10);
    CL.teleporter(-99, -55, 0); CL.step(10);
    const van = CL.vehicule('van'), c = Q.cars[0], C = c.C, A = Math.floor(J.minutes / 60) + 1, A0 = A % 2 ? A + 1 : A;
    J.minutes = A0 * 60 + 17 - C.TT[C.iQuai] / 2 + 0.3; CL.step(2);
    let n = 0; while (c.rot !== A0 && n++ < 1200) CL.step(1);
    // (la place du van dans le repère du car : ses quatre coins, l'écart de côté au plus près)
    const E = van.m.dims.emprise[0], vh = van.p.h, vc = Math.cos(vh), vs = Math.sin(vh), coins = [[E[0], E[2]], [E[1], E[2]], [E[0], E[3]], [E[1], E[3]]].map(([x, z]) => [van.p.pos.x + x * vc + z * vs, van.p.pos.z - x * vs + z * vc]);
    let pres = 9, arretDerriere = 1e9, arrets = 0, enMarche = false, vuDep = false;
    const T = TF.suivre(c, 60 * 240, k => {
      for (const [x, z] of coins) { const ex = x - k.x, ez = z - k.z, lo = ex * k.ax + ez * k.az, la = ex * k.az - ez * k.ax; if (Math.abs(lo) < 6.05) pres = Math.min(pres, Math.abs(la) - 1.275); else if (lo > 0 && Math.abs(la) < 1.275) arretDerriere = Math.min(arretDerriere, lo - 6.05); }
      if (k.v > 1.5) enMarche = true; if (enMarche && k.v < 0.15) { enMarche = false; arrets++; }
      if (k.dep === 2) vuDep = true;
      return vuDep && k.dep === 0 && k.x < van.p.pos.x - 40;
    });
    return { T, C: { morceaux: C.morceaux, iQuai: C.iQuai, iCede: C.iCede, L: C.L }, pres, arretDerriere, arrets, vuDep, x: c.x, rot: c.rot, A0 };
  });
  const td = analyser(double.T, double.C, `le car de ${double.A0 % 24} h 22 derrière le van arrêté dans sa voie`);
  { const { writeFileSync } = await import('node:fs'); writeFileSync(join(sortie, 'traces.json'), JSON.stringify({ boucle: boucle.T, double: double.T })); console.log('traces image par image : ' + join('essais', dossier, 'traces.json')); }
  ok(double.vuDep && double.x < 210, `il double le van arrêté dans sa voie et se rabat (${double.vuDep}, à x = ${double.x.toFixed(0)})`);
  ok(double.arrets <= 1 && td.aMin > -1.6 && td.j < 4.5, `il s'arrête une fois derrière lui (${double.arrets}), en douceur (${td.aMin.toFixed(2)} m/s² au plus fort, secousse ${td.j.toFixed(1)} m/s³), à ${double.arretDerriere.toFixed(1)} m de son pare-chocs`);
  ok(td.dw < 0.06 && double.pres > 0.5, `en le doublant, le cap tourne sans à-coup (${td.dw.toFixed(3)} rad/s d'une image à l'autre), à ${double.pres.toFixed(2)} m du van au plus près`);
  // 3. captures : le virage de la montée, le virage dans la rue des Varennes, la sortie de la gare (quatre images de suite,
  // d'une même place)
  await ev(() => { CL.remonter('van'); CL.teleporter(-99, -50, 0); CL.step(20); CL.agir(); CL.finirGeste(); CL.step(10); });
  // (et le virage de l'embranchement vu de dessus : le car sur l'enrobé, de la route du château au raccord)
  for (const [nom, s0, pas, cam] of [['montee', 610, 8, [-150, 20, 24, -174, 0, 2]], ['rue', 736, 8, [-148, 20, -96, -168, 0, -116]], ['dessus', 736, 6, [-167.5, 46, -116.5, -167.5, 0, -116.51]], ['gare', 876, 8, [-102, 22, -112, -122, 0, -133]]]) {
    for (let k = 0; k < 4; k++) {
      const pret = await ev((s, cam) => {
        const c = CL.quartier.cars[0];
        for (let n = 0; n < 60 * 300 && c.etat !== 'absent' && c.s < s; n++) CL.step(1);
        CL.photo(...cam); CL.step(1);
        return c.etat !== 'absent' && c.s >= s;
      }, s0 + k * pas, cam);
      if (pret) await capture(`carfluide-${nom}-${k + 1}`);
    }
  }
  // 2 bis. le van laissé pour de bon dans la rue des Varennes, sur le chemin du car (après la gare, vers l'est), le joueur
  // loin : le car s'arrête derrière, klaxonne, le double par la voie d'en face (hors de la départementale : JOURNAL, lot 43,
  // « Reste » : il restait derrière jusqu'à s'en aller hors de la vue), se rabat ; jamais dessus ; il ne disparaît pas
  await ev(() => {
    const J = CL.jeu, Q = CL.quartier, c = Q.cars[0], C = c.C, [a, b] = C.morceaux.rueEst;
    let sV = a; while (sV < b && !C.DB[sV]) sV++; sV += 22; // (au début de là où il peut doubler : il a de quoi finir)
    const hV = Math.atan2(C.X[sV + 2] - C.X[sV - 2], C.Z[sV + 2] - C.Z[sV - 2]);
    CL.remonter('van'); CL.teleporter(C.X[sV], C.Z[sV], hV); CL.step(30); CL.agir(); CL.finirGeste(); CL.step(10);
    CL.teleporter(-99, -55, 0); CL.step(10);
    const van = CL.vehicule('van'), A = Math.floor(J.minutes / 60) + 1, A0 = A % 2 ? A + 1 : A;
    if (c.etat !== 'absent') c.absent(); // (encore sur la rotation d'avant)
    J.minutes = A0 * 60 + 17 - C.TT[C.iQuai] / 2 + 0.3; CL.step(2);
    let n = 0; while (c.rot !== A0 && n++ < 1200) CL.step(1);
    // (le car, parti du quai, 70 m avant le van)
    c.etat = 'depart'; c.s = sV - 70; c.v = 6; c.a = 0; c.dep = 0; c.dec = c.decV = c.decF = 0; c.cedeFait = false; c.tDepart = 10; c.retenu = false; c.coince = 0; c.m.girouette(1); c.poser();
    const E = van.m.dims.emprise[0], vh = van.p.h, vc = Math.cos(vh), vs = Math.sin(vh);
    const R = TF.R = { c, van, A0, T: [], pres: 9, arrets: 0, enMarche: false, vuDep: false, cris: 0, alors: false, coins: [[E[0], E[2]], [E[1], E[2]], [E[0], E[3]], [E[1], E[3]], [E[0], 0], [E[1], 0]].map(([x, z]) => [van.p.pos.x + x * vc + z * vs, van.p.pos.z - x * vs + z * vc]) };
    const u0 = c.update; c.update = function (...x) { const r = u0.apply(this, x); if (r) R.cris++; return r; };
    R.fin = k => {
      for (const [x, z] of R.coins) { const ex = x - k.x, ez = z - k.z, lo = ex * k.ax + ez * k.az, la = ex * k.az - ez * k.ax; if (Math.abs(lo) < 6.05) R.pres = Math.min(R.pres, Math.abs(la) - 1.275); }
      if (k.v > 1.5) R.enMarche = true; if (R.enMarche && k.v < 0.15) { R.enMarche = false; R.arrets++; }
      if (k.dep === 2) R.vuDep = true;
      const av = (k.x - R.van.p.pos.x) * k.ax + (k.z - R.van.p.pos.z) * k.az;
      if (k.dep === 2 && !R.alors && Math.abs(av) < 2) { R.alors = true; return true; } // (à sa hauteur : la capture)
      return R.vuDep && k.dep === 0 && av > 25;
    };
    R.T.push(...TF.suivre(c, 60 * 150, R.fin));
    // (vu de sa droite, d'un peu haut : le van, puis le car qui le double)
    CL.photo(c.x - c.az * 13 - c.ax * 6, c.y + 8, c.z + c.ax * 13 - c.az * 6, c.x + c.ax * 2, c.y + 0.5, c.z + c.az * 2);
  });
  await capture('carfluide-double-rue');
  const rue = await ev(() => {
    const R = TF.R, c = R.c;
    // (la suite, à part : pendant la capture, le jeu a tourné tout seul, les deux traces ne se suivent pas)
    const T2 = c.etat !== 'absent' && !(R.vuDep && c.dep === 0) ? TF.suivre(c, 60 * 150, R.fin) : [];
    delete c.update;
    return { T: R.T, T2, C: { morceaux: c.C.morceaux, iQuai: c.C.iQuai, iCede: c.C.iCede, L: c.C.L }, pres: R.pres, arrets: R.arrets, vuDep: R.vuDep, cris: R.cris, absent: c.etat === 'absent', pourquoi: c.pourquoi, passe: (c.x - R.van.p.pos.x) * c.ax + (c.z - R.van.p.pos.z) * c.az, A0: R.A0 };
  });
  const tr2 = analyser(rue.T, rue.C, `le car de ${rue.A0 % 24} h 22 derrière le van laissé dans la rue des Varennes (jusqu'à sa hauteur)`);
  if (rue.T2.length > 4) { const t3 = analyser(rue.T2, rue.C, '(la suite : il le double, se rabat)'); tr2.dw = Math.max(tr2.dw, t3.dw); tr2.j = Math.max(tr2.j, t3.j); }
  ok(rue.vuDep && rue.passe > 20 && !rue.absent, `hors de la départementale aussi, il double le van laissé dans la rue et se rabat (${rue.vuDep}, ${rue.passe.toFixed(0)} m plus loin) ; il ne disparaît pas (${rue.absent ? rue.pourquoi : 'non'})`);
  ok(rue.arrets <= 1 && rue.cris >= 1 && rue.pres > 0.4 && tr2.dw < 0.06 && tr2.j < 4.5, `il s'arrête derrière lui (${rue.arrets}), klaxonne (${rue.cris}), le double à ${rue.pres.toFixed(2)} m au plus près, sans à-coup (${tr2.dw.toFixed(3)} rad/s, secousse ${tr2.j.toFixed(1)} m/s³)`);
  // 2 ter. la porte vue de loin (JOURNAL, lot 43, « Reste » : au-delà de 60 m, l'ouverture de la porte se voyait sans les
  // vantaux) : de loin, le corps se dessine avec ses vantaux fermés (sa plage de dessin jusqu'au bout), de près sans eux (les
  // vrais vantaux, qui s'ouvrent) ; pas d'appel de dessin de plus
  const portes = await ev(() => {
    const c = CL.quartier.cars.find(k => k.etat !== 'absent');
    if (!c) return null;
    const g = c.m.corps.geometry, n = g.index.count, fx = Math.sin(c.h), fz = Math.cos(c.h);
    // (du côté de la porte : la droite du car)
    const voir = (d, y = 2.5) => { CL.photo(c.x - fz * d, c.y + y, c.z + fx * d, c.x, c.y + 1.4, c.z); CL.step(1); return { count: g.drawRange.count, appels: CL.renderer.info.render.calls }; };
    const loin = voir(75), pres = voir(30), loin2 = voir(68, 14); // (la dernière, d'un peu haut : la capture)
    return { n, loin: loin.count === Infinity ? 'tout' : loin.count, pres: pres.count, loin2: loin2.count === Infinity ? 'tout' : loin2.count }; // (Infinity ne passe pas la page)
  });
  ok(portes && portes.loin === 'tout' && portes.pres < portes.n && portes.loin2 === 'tout', `de loin (75 m), la porte du car fermée (le corps dessiné avec ses vantaux fermés : ${portes ? portes.loin : '?'} indices) ; de près (30 m), sans eux (${portes ? portes.pres : '?'} sur ${portes ? portes.n : '?'}) : les vrais vantaux`);
  await capture('carfluide-porte-loin');
  await ev(() => CL.photo());
}

// (TEMPORAIRE, à retirer : JS=... évalué dans la page)

// l'heure du jeu à la fin du banc (les professionnels ferment le soir : un banc qui déborde sur la nuit doit le prévoir)
try { console.log('heure du jeu à la fin : ' + await ev(() => (CL.jeu ? `jour ${Math.floor(CL.jeu.minutes / 1440)}, ${CL.jeu.heureTxt}` : '?'))); } catch (_) { /* page fermée */ }
await navigateur.close();
if (erreurs.length) { console.log('\nERREURS :\n' + [...new Set(erreurs)].join('\n')); process.exit(1); }
console.log('\nAucune erreur.');
