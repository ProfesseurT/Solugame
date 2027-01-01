// Vérification avant chaque push (npm run verifie) : chaque push sur main met le jeu en ligne.
//  1. construit le jeu (refuse tout tiret cadratin ou demi-cadratin) ;
//  2. joue la mission entière en tracteur et en van, la journée à la carte, les cas limites, les voitures et le mode WTF
//     (390 x 844), le clavier, la nuit et le matin (1280 x 800), la route du château et la glisse (900 x 600), la diversité
//     des personnages, le chien du domaine, les vélos et les cyclistes, l'école et ses enfants (1280 x 800), la mission 2,
//     la mission 3, la sauvegarde, la nuit et les professionnels fermés, les restaurateurs du coin (390 x 844), les abords
//     et l'intérieur de Solumatic, le vélo du joueur, Viticode et le registre sur l'ordinateur, la mission 4, la radio et
//     la sono avec la vraie musique (1280 x 800), en même temps ;
//  3. regarde git : index.html doit aller avec src/ dans le même commit ; musique/ (les fichiers que le jeu va chercher)
//     doit être commité aussi.
// Code 1 si le build ou un parcours échoue, ou si le dernier commit a un index.html en retard sur src/.
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

// Lance un script node du dossier scripts/ et garde sa sortie (affichée seulement en cas d'échec). Six à la fois au plus
// (PARALLELE) : dix-sept Chrome ensemble, le jeu mettait plus d'une minute à démarrer ; huit, des bancs (souple, la
// glisse du château) tombaient parfois sur un état un peu différent, le jeu tournant en temps réel entre deux appels.
const PARALLELE = Number(process.env.PARALLELE || 6);
let enCours = 0;
const attente = [];
const lancer = (args, env = {}) => new Promise(ok => {
  const go = () => {
    enCours++;
    const p = spawn(process.execPath, args, { cwd: root, env: { ...process.env, ...env } });
    let sortie = '';
    p.stdout.on('data', d => { sortie += d; });
    p.stderr.on('data', d => { sortie += d; });
    p.on('close', code => { enCours--; if (attente.length) attente.shift()(); ok({ code, sortie }); });
  };
  if (enCours < PARALLELE) go(); else attente.push(go);
});
const echec = (titre, sortie) => { console.log(`ÉCHEC ${titre}\n\n${sortie.trim()}\n`); process.exit(1); };

const t0 = Date.now();
const b = await lancer(['scripts/build.mjs']);
if (b.code !== 0) echec('build', b.sortie);
console.log('OK   build : ' + (b.sortie.match(/index\.html .*/) || [''])[0]);

const parcours = await Promise.all([
  lancer(['scripts/essai.mjs', 'parcours', '390x844', 'parcours']).then(r => ({ ...r, nom: 'parcours en tracteur' })),
  lancer(['scripts/essai.mjs', 'parcours', '390x844', 'parcours-van'], { VEHICULE: 'van' }).then(r => ({ ...r, nom: 'parcours en van' })),
  lancer(['scripts/essai.mjs', 'souple', '390x844', 'souple']).then(r => ({ ...r, nom: 'journée à la carte' })),
  lancer(['scripts/essai.mjs', 'aides', '390x844', 'aides']).then(r => ({ ...r, nom: 'aides et cas limites' })),
  lancer(['scripts/essai.mjs', 'voitures', '390x844', 'voitures']).then(r => ({ ...r, nom: 'voitures et mode WTF' })),
  lancer(['scripts/essai.mjs', 'nuit', '1280x800', 'nuit']).then(r => ({ ...r, nom: 'clavier, nuit et matin' })),
  lancer(['scripts/essai.mjs', 'chateau', '900x600', 'chateau']).then(r => ({ ...r, nom: 'route du château et glisse' })),
  lancer(['scripts/essai.mjs', 'diversite', '1280x800', 'diversite']).then(r => ({ ...r, nom: 'diversité des personnages' })),
  lancer(['scripts/essai.mjs', 'traitement', '390x844', 'traitement']).then(r => ({ ...r, nom: 'mission 2, journée de traitement' })),
  lancer(['scripts/essai.mjs', 'habillage', '390x844', 'habillage']).then(r => ({ ...r, nom: 'mission 3, l\'habillage' })),
  lancer(['scripts/essai.mjs', 'cavespalox', '844x390', 'cavespalox']).then(r => ({ ...r, nom: 'mission 3, les palox aux Caves : reprises, vieille partie, refus, nuit' })),
  lancer(['scripts/essai.mjs', 'sauvegarde', '390x844', 'sauvegarde']).then(r => ({ ...r, nom: 'sauvegarde, reprise et missions rejouées' })),
  lancer(['scripts/essai.mjs', 'partie', '390x844', 'partie']).then(r => ({ ...r, nom: 'Ma partie : exporter, importer, recommencer' })),
  lancer(['scripts/essai.mjs', 'partage', '390x844', 'partage']).then(r => ({ ...r, nom: 'le partage : aperçu du lien, appareil photo, carte postale, carte de mission' })),
  lancer(['scripts/essai.mjs', 'prevente', '390x844', 'prevente']).then(r => ({ ...r, nom: 'la bascule de la prévente de Soluphyto : avant et après minuit, les textes, les liens' })),
  lancer(['scripts/essai.mjs', 'outils', '390x844', 'outils']).then(r => ({ ...r, nom: 'le parcours vers nos outils : la signature de l\'accueil, « À propos », les six cartes de fin et leurs liens sourcés' })),
  lancer(['scripts/essai.mjs', 'carnet', '390x844', 'carnet']).then(r => ({ ...r, nom: 'le carnet : succès, bandeau, appli, garde' })),
  lancer(['scripts/essai.mjs', 'carnet2', '390x844', 'carnet2']).then(r => ({ ...r, nom: 'le carnet, la suite : les succès joués par le vrai chemin (commerce, village, volant, bêtes, caisse)' })),
  lancer(['scripts/essai.mjs', 'domaine-nom', '1280x800', 'domaine-nom']).then(r => ({ ...r, nom: 'le domaine au nom du joueur (l\'accueil, Ma partie, les textes, le portable, le SMS, l\'arche et le van repeints, l\'export)' })),
  lancer(['scripts/essai.mjs', 'demo', '390x844', 'demo']).then(r => ({ ...r, nom: '« Demander une démonstration » : le formulaire Tally dans une carte du jeu (À propos, dernière carte, borne ; Tally remplacé par une page d\'essai)' })),
  lancer(['scripts/essai.mjs', 'mesure', '390x844', 'mesure']).then(r => ({ ...r, nom: 'la mesure d\'audience : éteinte, rien ne part ; allumée sur de fausses adresses locales, les événements partent' })),
  lancer(['scripts/essai.mjs', 'securite', '390x844', 'securite']).then(r => ({ ...r, nom: 'la sécurité : la politique de la page, le nom du domaine piégé, les imports piégés, le navigateur abîmé, l\'adresse piégée' })),
  lancer(['scripts/essai.mjs', 'panne', '1280x720', 'panne']).then(r => ({ ...r, nom: 'la robustesse : une erreur dans la boucle ou à la construction, la carte graphique perdue, le stockage refusé, le palier qui remonte, la cadence, la version de la page' })),
  lancer(['scripts/essai.mjs', 'fermeture', '390x844', 'fermeture']).then(r => ({ ...r, nom: 'la nuit, les professionnels fermés' })),
  lancer(['scripts/essai.mjs', 'restaurateurs', '390x844', 'restaurateurs']).then(r => ({ ...r, nom: 'les restaurateurs du coin' })),
  lancer(['scripts/essai.mjs', 'reassort', '390x844', 'reassort']).then(r => ({ ...r, nom: 'le réassort des douze prospects : ni redites, ni mêmes quantités, les relances' })),
  lancer(['scripts/essai.mjs', 'horstournee', '390x844', 'horstournee']).then(r => ({ ...r, nom: 'les commandes hors tournée : chargées, livrées, facturées, le réassort' })),
  lancer(['scripts/essai.mjs', 'livraisonsgens', '390x844', 'livraisonsgens']).then(r => ({ ...r, nom: 'livrer au milieu des gens, l\'attelage jamais bloqué' })),
  lancer(['scripts/essai.mjs', 'annexes', '390x844', 'annexes']).then(r => ({ ...r, nom: 'les missions annexes dans toutes les missions : le tracteur attelé, le van du jour J' })),
  lancer(['scripts/essai.mjs', 'maison', '390x844', 'maison']).then(r => ({ ...r, nom: 'la maison du domaine visitable : la porte, les pièces, le lit, le chat et sa chatière' })),
  lancer(['scripts/essai.mjs', 'circuler', '1280x800', 'circuler']).then(r => ({ ...r, nom: 'la maison où l\'on circule, l\'ordinateur de l\'étage' })),
  lancer(['scripts/essai.mjs', 'canape', '390x844', 'canape']).then(r => ({ ...r, nom: 'le canapé, trois heures, et le lit' })),
  lancer(['scripts/essai.mjs', 'prospects', '1280x800', 'prospects']).then(r => ({ ...r, nom: 'les quatre prospects cachés de plus, les arrêts des douze en van' })),
  lancer(['scripts/essai.mjs', 'chien', '1280x800', 'chien']).then(r => ({ ...r, nom: 'le chien du domaine (balade, fuite, caresse, nuit)' })),
  lancer(['scripts/essai.mjs', 'velos', '1280x800', 'velos']).then(r => ({ ...r, nom: 'vélos et cyclistes' })),
  lancer(['scripts/essai.mjs', 'ecole', '1280x800', 'ecole']).then(r => ({ ...r, nom: 'l\'école et ses enfants' })),
  lancer(['scripts/essai.mjs', 'abords', '1280x800', 'abords']).then(r => ({ ...r, nom: 'Solumatic dehors (la route du tour, la devanture)' })),
  lancer(['scripts/essai.mjs', 'solumatic', '1280x800', 'solumatic']).then(r => ({ ...r, nom: 'Solumatic dedans (l\'équipe, ses horaires, la nuit)' })),
  lancer(['scripts/essai.mjs', 'za', '1280x800', 'za']).then(r => ({ ...r, nom: 'la zone d\'activités et le jardin du Presbytère (Solumatic aux Coteaux, l\'allée, le registre, le jardin, le réseau, la conduite assistée)' })),
  lancer(['scripts/essai.mjs', 'velo', '1280x800', 'velo']).then(r => ({ ...r, nom: 'À vélo (prendre, rouler, descendre, emprunter ; un vélo tombé se pousse)' })),
  lancer(['scripts/essai.mjs', 'ordinateur', '1280x800', 'ordinateur']).then(r => ({ ...r, nom: 'l\'ordinateur du bureau du chai (Viticode et le registre, dans les trois missions)' })),
  lancer(['scripts/essai.mjs', 'portes', '1280x800', 'portes']).then(r => ({ ...r, nom: 'mission 4, les portes ouvertes (de bout en bout)' })),
  lancer(['scripts/essai.mjs', 'portesordi', '1280x800', 'portesordi']).then(r => ({ ...r, nom: 'mission 4 : l\'ordinateur (Vitisoft, Brevo, le courrier, la caisse, les statistiques)' })),
  lancer(['scripts/essai.mjs', 'visiteurs', '1280x800', 'visiteurs']).then(r => ({ ...r, nom: 'mission 4 : les visiteurs (la cour, la file de la caisse, la dégustation)' })),
  lancer(['scripts/essai.mjs', 'livraisons', '1280x800', 'livraisons']).then(r => ({ ...r, nom: 'le bureau au fil des jours ; mission 4 : les livraisons du jour des invitations (le château, ses flyers et son affiche)' })),
  lancer(['scripts/essai.mjs', 'lendemain', '1280x800', 'lendemain']).then(r => ({ ...r, nom: 'mission 4 : la veille (la cour rangée, l\'installation) et le lendemain (le matériel rendu, les statistiques)' })),
  lancer(['scripts/essai.mjs', 'soiree', '1280x800', 'soiree']).then(r => ({ ...r, nom: 'mission 4 : la soirée (à table, le bal, le joueur qui danse, la fermeture, les voitures qui repartent)' })),
  lancer(['scripts/essai.mjs', 'rejouercaisse', '390x844', 'rejouercaisse']).then(r => ({ ...r, nom: 'mission 4 : rejouer la caisse (l\'accueil, l\'app Missions, le jour J à 10 h, un nouveau tirage)' })),
  lancer(['scripts/essai.mjs', 'fin', '390x844', 'fin']).then(r => ({ ...r, nom: 'le jeu fini (?fin, ?fin=tout) : les six missions bouclées, les prospects à découvrir ou livrés, rien d\'écrit sur l\'appareil' })),
  lancer(['scripts/essai.mjs', 'quartier', '390x844', 'quartier']).then(r => ({ ...r, nom: 'le quartier des Varennes (la rue, le supermarché, la gare et son car, le tabac, la résidence ; la vie, la nuit, le dimanche)' })),
  lancer(['scripts/essai.mjs', 'car', '1280x800', 'car']).then(r => ({ ...r, nom: 'les cars (le quai B, les passagers, emprunter, conduire, voler les cars des lignes 12 et 18, la nuit)' })),
  lancer(['scripts/essai.mjs', 'musique', '1280x800', 'musique']).then(r => ({ ...r, nom: 'la vraie musique (la radio et ses stations, la sono, le battement, les airs composés quand les fichiers manquent, les crédits)' })),
  lancer(['scripts/essai.mjs', 'tunnel', '1280x800', 'tunnel']).then(r => ({ ...r, nom: 'la route de la Garenne et son tunnel (le réseau, en van et en tracteur jusqu\'à la départementale et à la grille du jardin du Presbytère, à pied, la voûte, la nuit)' })),
  lancer(['scripts/essai.mjs', 'derive', '900x600', 'derive']).then(r => ({ ...r, nom: 'la dérive (frein à main, frein en virage, contre-braquer, la glisse tenue à l\'accélérateur, sur l\'enrobé, le gravier et l\'herbe)' })),
  lancer(['scripts/essai.mjs', 'contre', '900x600', 'contre']).then(r => ({ ...r, nom: 'le contre-braquage (rattraper sans balancier au clavier, une petite touche, la glisse tenue au stick, au doigt et au clavier)' })),
  lancer(['scripts/essai.mjs', 'poteaux', '390x844', 'poteaux']).then(r => ({ ...r, nom: 'les poteaux et les panneaux renversés, les services techniques qui les remettent, leur camionnette prise' })),
  lancer(['scripts/essai.mjs', 'sport', '900x600', 'sport']).then(r => ({ ...r, nom: 'la Vrille, cachée dans la grange du moulin (la trouver, la prendre, ses chiffres, ses glisses, la nuit)' })),
  lancer(['scripts/essai.mjs', 'eglise', '900x600', 'eglise']).then(r => ({ ...r, nom: 'l\'église Saint-Vincent (fermée la nuit, entrer, l\'orgue, ceux qui y viennent, un cierge, un banc, la fermeture, ressortir ; rien ne gêne la place)' })),
  lancer(['scripts/essai.mjs', 'garees', '390x844', 'garees']).then(r => ({ ...r, nom: 'toutes les voitures se prennent (garées, figées dans le décor, des visiteurs, les camions)' })),
  lancer(['scripts/essai.mjs', 'carfluide', '390x844', 'carfluide']).then(r => ({ ...r, nom: 'le car sans à-coup (le cap, le tangage, les arrêts, doubler le van)' })),
  lancer(['scripts/essai.mjs', 'chocs', '900x600', 'chocs']).then(r => ({ ...r, nom: 'les chocs entre véhicules (par l\'arrière, de côté, loin du centre, à la file, une voiture garée et une figée poussées, le car, les murs ; la voiture heurtée qui reprend sa route)' })),
  lancer(['scripts/essai.mjs', 'vitres', '900x600', 'vitres']).then(r => ({ ...r, nom: 'les vitres des voitures (figées prises ou poussées : aucune vitre restée à leur place, celles des voisines intactes ; l\'éclatement au-delà de 6 m/s, la vitre du côté du choc ; l\'état qui suit la voiture, enregistré et remis)' })),
  lancer(['scripts/essai.mjs', 'taille2', '390x844', 'taille2']).then(r => ({ ...r, nom: 'la taille jouée de travers (le téléphone, Échap et une photo en pleine taille, « Finir le rang » deux fois, la nuit, la neige, la mission 2, dormir puis « Continuer »)' })),
  lancer(['scripts/essai.mjs', 'taille', '390x844', 'taille']).then(r => ({ ...r, nom: 'la taille de la vigne (l\'étiquette dans un rang du domaine, le geste au doigt et au clavier, les verdicts, le cep qui change à l\'image, « Finir le rang », la mission 2, la sauvegarde)' })),
  lancer(['scripts/essai.mjs', 'modesport', '900x600', 'modesport']).then(r => ({ ...r, nom: 'le mode sport (chaque véhicule sans et avec, Maj, le stick, le doigt, le témoin, les flammes, un mur à fond)' })),
  // (09/12/2026 : le joueur qui court, les boîtes aux lettres et poubelles, les scintillements, les chariots, la coopérative, les lisseurs)
  lancer(['scripts/essai.mjs', 'course', '390x844', 'course']).then(r => ({ ...r, nom: 'le joueur qui court sans trembler (le bassin, repoussé avant le dessin, le recul contre un mur)' })),
  lancer(['scripts/essai.mjs', 'saut', '390x844', 'saut']).then(r => ({ ...r, nom: 'sauter et enjamber : espace, les barrières, clôtures et murets bas franchis, les murs non, jamais dans l\'obstacle ni sous le sol ; au doigt ; au volant, le frein à main' })),
  lancer(['scripts/essai.mjs', 'maisons-eglise', '390x844', 'maisons-eglise']).then(r => ({ ...r, nom: 'les maisons derrière l\'église (la rue du Chevet : six maisons, leurs boîtes aux lettres et poubelles, les poteaux, les murs ; rien sur une route ; les numéros d\'avant)' })),
  lancer(['scripts/essai.mjs', 'quartier-eglise', '390x844', 'quartier-eglise']).then(r => ({ ...r, nom: 'le Vieux Bourg, autour de l\'église (douze grandes maisons d\'époque, la mini-carte, le registre et le tirage du monde, rien sur les chaussées, le réseau, les murs, le tour à pied, le van dans les rues, la nuit)' })),
  lancer(['scripts/essai.mjs', 'boites', '390x844', 'boites']).then(r => ({ ...r, nom: 'les boîtes aux lettres et poubelles renversées (les lettres, les détritus, l\'équipe qui ramasse, la sauvegarde)' })),
  lancer(['scripts/essai.mjs', 'scintille', '1280x800', 'scintille'], { AA: '0' }).then(r => ({ ...r, nom: 'les scintillements (l\'ombre en roulant, les matières fondues au loin)' })),
  lancer(['scripts/essai.mjs', 'chariots', '390x844', 'chariots']).then(r => ({ ...r, nom: 'les chariots du Grand Panier (poussés à pied et à la poignée, heurtés, rangés, l\'employé, la sauvegarde)' })),
  lancer(['scripts/essai.mjs', 'cooperative', '390x844', 'cooperative']).then(r => ({ ...r, nom: 'la cave coopérative et sa CUMA (la route, le terrain, la vie, la nuit, le coût vu du bourg)' })),
  lancer(['scripts/essai.mjs', 'manege', '1280x720', 'manege']).then(r => ({ ...r, nom: 'le manège de la place (sa place libre, monter, trois tours, descendre, abréger, la sauvegarde, ses heures, ses lumières la nuit, l\'orgue, le coût)' })),
  lancer(['scripts/essai.mjs', 'noel', '1280x720', 'noel']).then(r => ({ ...r, nom: 'Noël au village et l\'hiver (le décor au fil des jours, hors des passages, les lumières éteintes le jour et allumées la nuit, les cheminées, les traces et le bonhomme seulement sous la neige, le coût)' })),
  lancer(['scripts/essai.mjs', 'saut', '900x600', 'saut']).then(r => ({ ...r, nom: 'le saut des véhicules (rien sur le plat, on décolle dans les collines, on retombe, jamais avec une remorque)' })),
  lancer(['scripts/essai.mjs', 'post', '1280x720', 'post']).then(r => ({ ...r, nom: 'le post-traitement et le palier ultra (actif aux paliers moyen, haut et ultra, rien au palier faible, ni noir ni brûlé de jour et de nuit, le halo, l\'occlusion, la cible suit la résolution adaptative, rien de recompilé, la sonde, le téléphone)' })),
  // (27/12/2026, le lot du moteur) le budget : appels de dessin, triangles, mémoire, allocations, construction sous leurs plafonds
  lancer(['scripts/essai.mjs', 'premiere', '1280x720', 'premiere']).then(r => ({ ...r, nom: 'la première visite (peu de grands textes à compiler, aucun programme refait d\'un palier à l\'autre)' })),
  lancer(['scripts/essai.mjs', 'budget', '1280x720', 'budget']).then(r => ({ ...r, nom: 'le budget du moteur (à points de vue et paliers fixes, appels de dessin, triangles, mémoire, allocations par image et construction sous leurs plafonds)' })),
  lancer(['scripts/essai.mjs', 'apparitions', '1280x720', 'apparitions']).then(r => ({ ...r, nom: 'le paysage en roulant (lod.js, envois.js : rien ne paraît d\'un coup, les envois à la carte graphique étalés)' })),
  lancer(['scripts/essai.mjs', 'hameaux', '1280x720', 'hameaux']).then(r => ({ ...r, nom: 'les hameaux du nord (les Caves-Blanches au pied du coteau, le Clos des Varennes : maisons posées au sol, registre, chaussées, réseau, murets enjambés, mobilier renversé et remis, voitures, nuit)' })),
  lancer(['scripts/essai.mjs', 'nord', '1280x720', 'nord']).then(r => ({ ...r, nom: 'le nord de la ville (la rue des Hauts, les Hauts du Bourg, la rue des Merisiers, la Garenne : maisons, registre, chaussées, réseau, van, tracteur et remorque dans les deux sens)' })),
  lancer(['scripts/essai.mjs', 'caves', '1280x720', 'caves']).then(r => ({ ...r, nom: 'les caves de tuffeau et les maisons blanches (chaque entrée dans le terrain, son seuil, hors des chaussées, des vignes et du couloir du tremplin, à pied ; la cave visitée : entrer, le fond, la chambre, la pierre, la caméra, sortir, la colline au-dessus ; un tiers des habitations blanches ; le coût)' })),
  lancer(['scripts/essai.mjs', 'croix', '1280x720', 'croix']).then(r => ({ ...r, nom: 'le faubourg de la Croix (l\'entrée de ville, de l\'allée du domaine au calvaire : bâtiments, tournières libres, registre, chaussée et allée, trottoir continu, peupliers, murs et porche, caméra, voitures des cours, nuit, repères, personne ne traverse, le van, le tracteur et le tracteur attelé en conduite assistée, mobilier)' })),
  lancer(['scripts/essai.mjs', 'faubourgs', '1280x720', 'faubourgs']).then(r => ({ ...r, nom: 'les faubourgs du sud-ouest (le Faubourg des Carriers, la Croix-Verte : maisons sur un sol à plat, registre, chaussées, réseau, murs et murets, voitures, nuit, repères, le van en conduite assistée, mobilier renversé et remis)' })),
  lancer(['scripts/essai.mjs', 'midi', '1280x720', 'midi']).then(r => ({ ...r, nom: 'le Midi (le boulevard de la Croix-Verte à l\'avenue du Stade : habitations, registre, chaussée, réseau, décor et boîtes, nuit, vie, le van et le tracteur en conduite assistée, mobilier)' })),
  lancer(['scripts/essai.mjs', 'habitants', '1280x720', 'habitants']).then(r => ({ ...r, nom: 'les habitants des nouveaux quartiers (le Vieux Bourg, les Caves-Blanches, le Clos des Varennes : la journée, la nuit, le dimanche, personne dans un mur, un verre servi, les fenêtres, les bêtes, la caméra dos à une façade, ce qu\'on renverse et les murets, le van)' })),
  lancer(['scripts/essai.mjs', 'services', '1280x720', 'services']).then(r => ({ ...r, nom: 'le quartier du Stade (services.js : la rue des Vendangeurs, la station, la place du Marché, la salle des fêtes, le cimetière, le centre de secours, le stade, le château d\'eau : bâtiments, registre, chaussées, réseau, décor à hauteur du corps, heures, vie, entraînement, conduite assistée, camion des pompiers, mobilier renversé et remis)' })),
  // (27/12/2026 : les bancs des lots du 24 au 27 qui n'étaient pas dans la liste)
  lancer(['scripts/essai.mjs', 'clos', '1280x720', 'clos']).then(r => ({ ...r, nom: 'le Clos du Bourg (clos.js : la rue du Pressoir et la rue des Treilles, bâtiments, commerces, square, cour des Tonneliers, réseau, conduite assistée, mobilier)' })),
  lancer(['scripts/essai.mjs', 'ilot', '1280x720', 'ilot']).then(r => ({ ...r, nom: 'l\'îlot des Vendangeurs (ilot.js : la rue des Sarments et la rue de la Serpette, la médiathèque, la place de l\'Échiquier, le jardin partagé, la cour des Remises, réseau, conduite assistée, mobilier)' })),
  lancer(['scripts/essai.mjs', 'loire', '1280x720', 'loire']).then(r => ({ ...r, nom: 'la Loire (loire.js : la levée et ses trois rampes, les maisons, l\'eau à pied, en véhicule, avec la remorque, la conduite assistée)' })),
  lancer(['scripts/essai.mjs', 'rive', '1280x720', 'rive']).then(r => ({ ...r, nom: 'les matières, le miroir, les ombres, les lueurs et les sons de la rive sud' })),
  lancer(['scripts/essai.mjs', 'rivesud', '1280x720', 'rivesud']).then(r => ({ ...r, nom: 'la rive d\'en face (rivesud.js : le pont, la falaise, la voie verte, à pied et en conduite assistée)' })),
  ...['pied', 'facades', 'vehicules', 'train', 'quete', 'cout'].map(P => lancer(['scripts/essai.mjs', 'souterrain', '1280x720', 'souterrain-' + P], { PART: P }).then(r => ({ ...r, nom: 'les Caves du domaine : ' + P + ' (souterrain.js)' }))),
  lancer(['scripts/essai.mjs', 'livraisons-caves', '1280x720', 'livraisons-caves']).then(r => ({ ...r, nom: 'les livraisons des Caves (souterrain-livraisons.js : quatre voyages, le portail, la roche, quelqu\'un devant, le véhicule du joueur, le soir)' })),
  lancer(['scripts/essai.mjs', 'bilan', '390x844', 'bilan']).then(r => ({ ...r, nom: 'le bilan du soir (la carte avant de dormir, jamais au milieu d\'une mission, le relevé du matin gardé)' })),
  lancer(['scripts/essai.mjs', 'saccade', '1280x720', 'saccade']).then(r => ({ ...r, nom: 'la conduite assistée par à-coups (60 et 20 images par seconde, cadence irrégulière) ; attelé, tourner à gauche devant une voiture' })),
  lancer(['scripts/essai.mjs', 'libre', '1280x720', 'libre']).then(r => ({ ...r, nom: '« Rejoindre mon domaine » (le jeu libre, sa sauvegarde à part, les missions prises dans le téléphone)' })),
  lancer(['scripts/essai.mjs', 'chaisuivi', '1280x720', 'chaisuivi']).then(r => ({ ...r, nom: 'la caméra qui suit dans la halle du chai (chai.js, camera.js)' })),
  lancer(['scripts/essai.mjs', 'gps', '390x844', 'gps']).then(r => ({ ...r, nom: 'le GPS du téléphone (gps.js : la carte, la recherche, l\'itinéraire, la durée du trajet, le rappel)' })),
  lancer(['scripts/essai.mjs', 'gravite', '900x600', 'gravite']).then(r => ({ ...r, nom: 'le moteur de gravité (les suspensions, le vol, l\'atterrissage, les ralentisseurs, le tremplin, la butte)' })),
  lancer(['scripts/essai.mjs', 'tousvehicules', '390x844', 'tousvehicules']).then(r => ({ ...r, nom: 'tous les véhicules du jeu se prennent (l\'inventaire de la scène ; approcher, monter, rouler 20 m, descendre, dans les deux modes ; les missions récupèrent les leurs)' })),
  lancer(['scripts/essai.mjs', 'electrique', '1280x800', 'electrique']).then(r => ({ ...r, nom: 'les voitures électriques (leur part, leur son, aucune fumée, leur couple, les bornes et leur câble)' })),
  lancer(['scripts/essai.mjs', 'carrosseries', '1280x720', 'carrosseries']).then(r => ({ ...r, nom: 'les carrosseries des voitures (dix modèles garés, roulants et conduits, leurs cotes, les deux niveaux de détail)' })),
  lancer(['scripts/essai.mjs', 'rencontres', '390x844', 'rencontres']).then(r => ({ ...r, nom: 'les rencontres (rencontres.js : le regard, le salut, l\'écart, parler aux passants, les conversations entre eux, les bulles)' })),
  lancer(['scripts/essai.mjs', 'travaux', '390x844', 'travaux']).then(r => ({ ...r, nom: 'les travaux du domaine (travaux.js : les six missions annexes du métier, le tableau du chai, les tâches du bureau, les succès, la sauvegarde)' })),
  // (12/12/2026 : le chat du domaine, le dérapage à vélo)
  lancer(['scripts/essai.mjs', 'chat', '1280x800', 'chat']).then(r => ({ ...r, nom: 'le chat du domaine (sa vie, la touche E : dans les bras et caressé, le toit du hangar, le capot tiède, les moineaux, le chien, les véhicules, la nuit, le cadeau)' })),
  lancer(['scripts/essai.mjs', 'chatte', '1280x800', 'chatte']).then(r => ({ ...r, nom: 'Esca, la chatte noire (ses coins, dans les bras, à deux avec Mildiou, le chien giflé, la maison, jamais au même endroit)' })),
  lancer(['scripts/essai.mjs', 'velo-derapage', '1280x800', 'velo-derapage']).then(r => ({ ...r, nom: 'le dérapage à vélo (frein à main, le pied posé, la trace, le crissement, la chute, la conduite assistée)' })),
  lancer(['scripts/essai.mjs', 'cuma', '1280x720', 'cuma']).then(r => ({ ...r, nom: 'la CUMA (les balises et panneaux de la route de la coopérative renversés et remis, les machines prises, empruntées, volées, rendues le matin, la sauvegarde)' })),
  lancer(['scripts/essai.mjs', 'embouteillage', '844x390', 'embouteillage']).then(r => ({ ...r, nom: 'mission 6, la mise en bouteille (le rendez-vous, le camion guidé, le tuyau, la ligne, les Caves du domaine, l\'intervention dans Vitisoft, la nuit, la reprise)' })),
  lancer(['scripts/essai.mjs', 'vrac', '1280x800', 'vrac']).then(r => ({ ...r, nom: 'mission 5, le vin en vrac (Le bureau, la citerne, la facture et le DAE dans Vitisoft, le pont-bascule, la réception, la DRM, la nuit, la reprise)' })),
  lancer(['scripts/essai.mjs', 'lissage-coeur', '1280x720', 'lissage-coeur']).then(r => ({ ...r, nom: 'lissage du cœur du monde (rien qu\'on traverse, rien qui flotte)' })),
  lancer(['scripts/essai.mjs', 'lissage-peripherie', '1280x720', 'lissage-peripherie']).then(r => ({ ...r, nom: 'lissage de la périphérie et de la coopérative (rien qu\'on traverse, rien qui flotte, le terrain sous les routes)' })),
  lancer(['scripts/essai.mjs', 'lissage-gens', '1280x800', 'lissage-gens']).then(r => ({ ...r, nom: 'lissage des gens et des véhicules (les conducteurs, les montées, personne dans un mur)' })),
  lancer(['scripts/essai.mjs', 'lissage-jeu', '390x844', 'lissage-jeu']).then(r => ({ ...r, nom: 'lissage du jeu et de ses écrans (la typographie, rien qui déborde, les étiquettes)' })),
  lancer(['scripts/essai.mjs', 'lissage-rendu', '1280x800', 'lissage-rendu'], { MINUTES: '8' }).then(r => ({ ...r, nom: 'lissage du rendu (aucun programme compilé tard, aucun gel, la mémoire stable sur 8 minutes de jeu)' })),
  // (23/12/2026 : l'inscription et les questions entre les missions, sans rien envoyer à Tally)
  lancer(['scripts/essai.mjs', 'inscription', '390x844', 'inscription']).then(r => ({ ...r, nom: 'l\'inscription et les questions entre les missions (Tally remplacé par une page d\'essai)' })),
  lancer(['scripts/essai.mjs', 'inscription-sans', '390x844', 'inscription-sans']).then(r => ({ ...r, nom: 'jouer sans s\'inscrire, et quand Tally ne répond pas' })),
  // (18/12/2026 : les surfaces qui scintillent, deux faces au même endroit)
  lancer(['scripts/essai.mjs', 'scintillement', '1280x800', 'scintillement']).then(r => ({ ...r, nom: 'les surfaces qui scintillent (dehors, le bureau du chai, la maison, Solumatic, la CUMA, l\'église : deux faces au même endroit)' })),
  // (24/12/2026 : le ciel et la météo d'hiver)
  lancer(['scripts/essai.mjs', 'meteo', '1280x800', 'meteo']).then(r => ({ ...r, nom: 'le ciel et la météo d\'hiver (le calendrier, les jours au sec, la neige, le givre, la brume, les flocons)' })),
]);
// (23/12/2026 : tous les résultats, pas seulement jusqu'au premier échec : ceux d'après restaient inconnus, et le compte
// rendu d'une vérification disait « tout passe sauf un » sans le savoir ; le détail des échecs vient après la liste)
// (28/12/2026 : l'ouverture de la page, seule, après tous les autres : ses gels se mesurent en temps réel)
parcours.push({ ...(await lancer(['scripts/essai.mjs', 'ouverture', '390x844', 'ouverture'])), nom: 'l\'ouverture de la page (aucun gel long, la barre qui avance, le bouton touché avant la fin)' });
const rates = parcours.filter(r => r.code !== 0 || !r.sortie.includes('Aucune erreur.'));
for (const r of parcours) console.log(rates.includes(r) ? `ÉCHEC ${r.nom}` : `OK   ${r.nom} : ${(r.sortie.match(/^OK /gm) || []).length} étapes, aucune erreur`);
if (rates.length) {
  console.log(`\n${rates.length} banc${rates.length > 1 ? 's' : ''} en échec sur ${parcours.length} :`);
  for (const r of rates) console.log(`\n===== ${r.nom}\n\n${r.sortie.trim().split('\n').filter(l => !/^OK |^capture /.test(l)).join('\n')}\n`);
  process.exit(1);
}

// Ce que git voit après le build : fichiers du jeu modifiés depuis le dernier commit.
const modifies = execFileSync('git', ['status', '--porcelain', '--', 'src', 'scripts', 'index.html', 'musique', 'package.json', 'package-lock.json'], { cwd: root, encoding: 'utf8' })
  .split('\n').filter(Boolean).map(l => l.slice(3));
const duree = `(${Math.round((Date.now() - t0) / 1000)} s)`;
if (!modifies.length) {
  console.log(`\nPrêt à pousser : le dernier commit est vérifié ${duree}.`);
} else if (modifies.length === 1 && modifies[0] === 'index.html') {
  // src/ est commité mais pas l'index.html qui va avec : pousser mettrait en ligne une version en retard.
  console.log('\nÉCHEC index.html : le dernier commit contient src/ sans l\'index.html reconstruit. L\'ajouter au commit avant de pousser.');
  process.exit(1);
} else {
  console.log(`\nTout est vert ${duree}. Pas encore poussable : à commiter ensemble avant de pousser :\n  ${modifies.join('\n  ')}`);
}
