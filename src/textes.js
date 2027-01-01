// Tous les textes affichés dans le jeu.
// Règle de vérité : chaque fait produit ou réglementaire vient d'une source notée ici
// (fiche de faits du 21/11/2026 dans le JOURNAL du dépôt a-vous-de-jouer ; page « le bureau »
// de vitisoft.fr lue le 22/11/2026 ; arbitrages de Teddy). Ne rien ajouter sans source.
// Règlement saisi dans Vitisoft et DRM du mois dernier : demande de Teddy du 22/11/2026 ; le règlement en retard
// est une tâche du jour, que le vigneron ajoute lui-même à sa tournée (et non un client qui appelle) : Teddy, 22/11/2026 ; « Vitisoft exporte
// factures et encaissements vers le logiciel du comptable » et « calcule la DRM, validée dans CIEL » : fiche de faits.

import { eur, majuscule, D, domaine, lierDomaine } from './outils.js';

export const VERSION = 'Démo 1.0';
// La version de la page : l'empreinte de ce qui est construit, posée par scripts/build.mjs à la place de ce mot (les Réglages du
// téléphone, la carte d'erreur, la balise meta « version » ; scripts/publie.mjs la relit en ligne). Lu depuis src/, le mot reste.
export const EMPREINTE = 'empreinte-de-la-page';
// Le garde-fou (panne.js, 31/12/2026) : le jeu arrêté sur une erreur, la carte graphique reprise par le système, le
// navigateur qui ne garde rien (sauvegarde.js : refuse). Des mots simples, rien de technique.
export const PANNE = {
  boucle: { titre: 'Le jeu s\'est arrêté', texte: 'Une erreur l\'a interrompu. Votre partie s\'enregistre toute seule : rechargez la page, puis « Continuer ».' },
  demarrage: { titre: 'Le jeu n\'a pas pu démarrer', texte: 'Une erreur a interrompu le chargement. Rechargez la page ; si cela recommence, essayez un autre navigateur.' },
  affichage: { titre: 'L\'affichage s\'est interrompu', texte: 'Votre appareil a repris la carte graphique. Le jeu se recharge dès que l\'affichage revient ; « Continuer » reprendra votre partie.', tard: 'Votre appareil a repris la carte graphique et ne la rend pas. Rechargez la page, puis « Continuer ».' },
  recharger: 'Recharger',
  stockage: { titre: 'Partie non enregistrée', texte: 'Ce navigateur ne garde rien (navigation privée ou mémoire pleine).' },
};

// Prévente du registre phyto : 4,99 € HT/mois jusqu'au 31/12/2026, ensuite 9,99 € HT/mois.
export const PREVENTE_FIN = Date.UTC(2026, 11, 31, 23, 0, 0); // 1er janvier 2027, 0 h, heure de Paris
export const EN_PREVENTE = Date.now() < PREVENTE_FIN;
// Le bouton : la page de prévente jusqu'au 31/12/2026, ensuite le site de l'appli (Teddy, 31/12/2026)
export const LP_URL = EN_PREVENTE ? 'https://doc.solumatic.fr/registre-phyto-numerique-a-vous-de-jouer-qjxR-F.html?source=jeu-tournee-generale'
  : 'https://soluphyto.fr/?source=jeu-tournee-generale';

// L'adresse publique du jeu (GitHub Pages) : le lien des partages (partage.js) ; la même dans scripts/build.mjs (les
// balises de l'aperçu du lien), le banc `partage` vérifie qu'elles disent pareil
export const URL_JEU = 'https://tournee-generale-solumatic.pages.dev/';
// Le lien que les joueurs partagent (partage.js) : le même, avec une marque qu'on peut compter ; le jeu ne lit pas ce paramètre
export const URL_PARTAGE = URL_JEU + '?source=partage';

// Les quatre outils de Solumatic et leur lien (31/12/2026 : la dernière carte du jeu, main.js montrerFin ; l'écran « À
// propos », main.js aPropos). Chaque adresse porte la source du jeu et répond 200 (vérifié au curl le 31/12/2026).
// `quoi` : ce qu'est l'outil, avec les seuls faits de CLAUDE.md (Le bureau : ni prix, ni date, ni « IA » ; Viticode :
// gratuit, fiches illimitées ; Vitisoft calcule la DRM, validée dans CIEL, et génère les DAE sur Gamma 2 ; Soluphyto :
// pas dit ouvert avant le 1er janvier 2027). `vecu` : ce qu'on en a fait dans les six missions, rien de plus.
const SOURCE_JEU = '?source=jeu-tournee-generale';
export const URL_BUREAU = 'https://vitisoft.fr/fonctionnalites/le-bureau-application-commerciale/' + SOURCE_JEU;
export const URL_VITICODE = 'https://viticode.fr/' + SOURCE_JEU;
export const OUTILS = [
  { id: 'bureau', nom: 'Le bureau', url: URL_BUREAU,
    quoi: 'L\'extension web de Vitisoft pour vendre : qui rappeler, quoi proposer ; la commande se prépare pendant l\'appel, le client la signe sur son téléphone.',
    vecu: 'Les rappels, les commandes signées sur le téléphone des clients, la tournée, la commande de la coopérative.' },
  { id: 'phyto', nom: 'Soluphyto', url: LP_URL,
    quoi: EN_PREVENTE ? 'Le registre phyto sur le téléphone : un traitement se note dans la vigne, même sans réseau. Ouverture le 1er janvier 2027.'
      : 'Le registre phyto sur le téléphone : un traitement se note dans la vigne, même sans réseau.',
    vecu: 'Le traitement de trois parcelles noté dans la vigne, même sans réseau.' },
  { id: 'viticode', nom: 'Viticode', url: URL_VITICODE,
    quoi: 'Les fiches produit et leurs QR codes nutritionnels : gratuit, nombre de fiches illimité.',
    vecu: 'La fiche produit du Clos 2025 et son QR code, envoyé à l\'imprimeur.' },
  { id: 'vitisoft', nom: 'Vitisoft', url: 'https://vitisoft.fr/' + SOURCE_JEU,
    quoi: 'Au domaine : commandes, factures, caisse du caveau, stock ; il génère les DAE sur Gamma 2 et calcule la DRM, que vous validez dans CIEL.',
    vecu: 'Les règlements et les factures, les invitations ciblées, la caisse, le DAE, la DRM, le stock.' },
];
// « Demander une démonstration » (demo.js ; 01/01/2027, Teddy : « tu vas créer un tally juste pour ça, intégré au jeu ») :
// le formulaire Tally de l'espace Solucorp (https://tally.so/r/QodWaX : prénom, nom, domaine ou société, email, téléphone,
// l'outil à voir, un mot ; champs cachés joueur et source), dans une carte du jeu. Vide : plus de bouton nulle part.
// Le mot de merci reprend celui du formulaire (« L'équipe Solumatic vous rappelle ») : aucun délai promis.
export const DEMO_TALLY = 'QodWaX';
export const DEMO = {
  bouton: 'Demander une démonstration',
  titre: 'Demander une démonstration',
  fermer: 'Fermer',
  merci: { titre: 'Merci, c\'est envoyé', texte: 'L\'équipe Solumatic vous rappelle. Vous pouvez reprendre la partie.', bouton: 'Reprendre le jeu' },
  panne: { titre: 'Le formulaire ne répond pas', texte: 'Vérifiez votre connexion, ou ouvrez le formulaire dans un nouvel onglet.', lien: 'Ouvrir le formulaire' },
};
// L'écran « À propos » (l'accueil, les Réglages du téléphone).
export const A_PROPOS = {
  lien: 'Un jeu de l\'équipe Solumatic', // (le pied de l'accueil : il ouvre l'écran)
  reglage: 'À propos',
  titre: 'À propos',
  qui: 'Tournée générale est un jeu de l\'équipe Solumatic, qui édite quatre outils pour les vignerons. Les missions s\'en servent, en version simplifiée.',
  h: 'Nos outils',
  visite: 'Dans le jeu, nos bureaux se visitent : aux Coteaux, à la sortie est du bourg.',
  version: v => `Tournée générale · ${v}`,
  fermer: 'Fermer',
};

const s = n => (n > 1 ? 's' : ''); // pluriel
const liste = a => (a.length > 1 ? a.slice(0, -1).join(', ') + ' et ' + a[a.length - 1] : a[0] || ''); // « a, b et c »

// la notification du matin, et le sous-titre de Ma journée
export const MESSAGE_MATIN = '3 rappels, 1 règlement en retard et 1 prospect aujourd\'hui.';

// Les notifications du bureau (l'aperçu sur l'écran d'accueil du téléphone) ; les relances disent ce qui reste à faire
export const NOTIFS = {
  matin: MESSAGE_MATIN,
  reponse: c => `${c.nom} a répondu : ${c.demande} cartons de crémant.`,
  signee: c => `${c.nom} a signé la commande ${c.numero}.`,
  chargees: (n, prets) => `${n} commande${s(n)} chargée${s(n)} : ${prets} arrêt${s(prets)} prêt${s(prets)}.`,
  prospectNote: p => `${p.nom} : visite notée, à rappeler.`,
  commande: c => `Commande de ${c.nom} à préparer.`,
  taches: n => `${n} tâche${s(n)} du jour à traiter.`,
  prets: n => `${n} arrêt${s(n)} prêt${s(n)} : lancez la tournée.`,
  // au réveil, la journée d'hier pas finie : ce qui reste (« Chaque matin, il vous dit qui rappeler, quoi proposer »)
  reveil: r => `Ce matin : ${liste([
    ...(r.appels ? [`${r.appels} rappel${s(r.appels)}`] : []), ...(r.commandes ? [`${r.commandes} commande${s(r.commandes)} à préparer`] : []),
    ...(r.livraisons ? [`${r.livraisons} livraison${s(r.livraisons)}`] : []), ...(r.cheque ? ['le chèque de l\'Épicerie du Bourg'] : []),
    ...(r.prospect ? ['la visite de l\'Auberge du Moulin'] : []), ...(r.pc ? ['Vitisoft, au bureau du chai'] : []),
  ]) || 'rien de prévu'}.`,
  // (01/01/2027) le sous-titre de Ma journée suit ce qui reste (il restait figé sur le message du matin, les tâches faites)
  reste: r => { const l = liste([
    ...(r.appels ? [`${r.appels} rappel${s(r.appels)}`] : []), ...(r.commandes ? [`${r.commandes} commande${s(r.commandes)} à préparer`] : []),
    ...(r.livraisons ? [`${r.livraisons} livraison${s(r.livraisons)}`] : []), ...(r.cheque ? ['le chèque de l\'Épicerie du Bourg'] : []),
    ...(r.prospect ? ['la visite de l\'Auberge du Moulin'] : []), ...(r.pc ? ['Vitisoft, au bureau du chai'] : []),
  ]); return l ? `Reste : ${l}.` : 'Tout est fait pour aujourd\'hui.'; },
};

export const OBJECTIFS = {
  tel: 'Regardez votre téléphone',
  rappels: n => `Le bureau : traitez les tâches du jour (${n} sur 5)`,
  saisie: c => `Commande ${c.de} : saisissez ${c.demande} carton${s(c.demande)}`,
  // (01/01/2027) une chose à la fois : le véhicule, c'est la ligne du dessous qui le dit (main.js guider) ; aller à un seul
  // arrêt reste possible, l'écran Tournée et la réplique le disent
  chai: 'Chargez les commandes signées au chai',
  tournee: 'Regardez votre téléphone : lancez la tournée',
  signatures: 'Les clients signent leurs commandes sur leur téléphone',
  livrer: nom => `Tournée : livrez ${nom}`,
  bl: nom => `Faites signer le bon de livraison à ${nom}`.replace(' à le ', ' au '), // (« au Bar Le Cep », « au Château des Tourelles »)
  cheque: nom => `Tournée : récupérez le chèque de ${nom}`,
  prospect: nom => `Tournée : passez voir ${nom}, aux Grands Champs`,
  deguster: nom => `Faites goûter le rouge : servez un verre à ${nom}`,
  retour: 'Rentrez au bureau du chai : déposez le chèque sur le bureau',
  retourPC: 'Rentrez au bureau du chai : Vitisoft, sur le portable',
  pcOuvrir: 'Asseyez-vous au portable : tout se fait dans Vitisoft',
  pc: n => `Vitisoft : règlement, factures, DRM (${n} sur 3)`,
  pcFini: 'Tout est fait : fermez Vitisoft',
  dodo: 'Il est tard : rentrez dormir, à la maison du domaine',
  dodoJour: 'La journée de traitement, c\'est demain : rentrez dormir, à la maison du domaine',
  libre: 'Balade libre',
  // (31/12/2026) aucune mission ne court (le jeu libre, le jeu fini) : l'objectif dit ce qui attend, d'après l'état réel
  // (main.js objectifLibre) ; une idée à la fois, ce qui presse d'abord, sinon une piste qui change chaque matin
  libres: {
    charger: 'Au chai : une commande signée à charger',
    facturer: nom => `Au bureau du chai : la commande livrée (${nom}) à facturer dans Vitisoft`,
    rappeler: nom => `Le bureau : ${nom} à rappeler`,
    visiter: 'Le bureau : un client à aller voir',
    travaux: n => (n > 1 ? `Au domaine : ${n} travaux dans votre journée` : 'Au domaine : 1 travail dans votre journée'),
    tableau: 'Marc a noté des travaux au tableau du chai',
    tableauLu: 'Le tableau du chai : des travaux à faire aujourd\'hui',
    taille: 'Décembre : les rangs du domaine attendent le sécateur',
    prospects: 'On dit que des restaurateurs du coin cherchent un vin de Loire',
    carnet: (n, t) => `Le carnet du téléphone : ${n} succès sur ${t}`,
  },
  // (01/01/2027, l'audit M123-14) une mission finie en pleine journée : d'abord ce qui attend au domaine (une ligne de `libres`),
  // puis dormir ; « rentrez dormir » y reste écrit tel quel (main.js : objectifLibre)
  puisDormir: quoi => `${quoi}. Puis rentrez dormir`,
  // la nuit (outils.js : HORAIRES), les clients fermés : d'abord ce qui se fait seul (charger au chai, les tâches du
  // bureau, Vitisoft), sinon rentrer dormir ; le matin, avant 8 h, les clients ne s'appellent pas encore
  nuit: {
    dormir: 'Il fait nuit : les clients sont fermés. Rentrez dormir, la tournée reprend demain matin',
    chai: 'Il fait nuit : chargez au chai les commandes signées, pour la tournée de demain',
    pc: l => `Il fait nuit, les clients sont fermés : au bureau du chai, Vitisoft (${liste(l)})`,
  },
  tot: 'Il est tôt : le bureau appelle les clients à partir de 8 h',
};

// Les bannières (un titre, une ligne)
export const BANNIERES = {
  cheque: r => ['Chèque récupéré', `${eur(r.ttc)} · facture ${r.facture}`],
  prospect: ['Prospect rencontré', 'Visite notée dans le bureau, à rappeler'],
  // (01/01/2027) le bon de livraison signé : ce qui est livré, et ce qu'il reste à en faire (les ventes du jour comptent ce qui est facturé)
  livree: (c, ht) => ['Livraison signée', `${c.cartons} carton${s(c.cartons)} · ${eur(ht)} HT à facturer dans Vitisoft`],
  fin: ht => ['C\'est réglé', `3 commandes livrées et facturées, 1 chèque saisi, 1 prospect à rappeler, la DRM calculée. +${eur(ht)} HT`],
};

// Les trois clients de la tournée (données fictives). Prix HT à la bouteille, 6 bouteilles par carton.
// « demande » : la quantité que le client donne au téléphone ; dans le bureau, la commande part de zéro.
export const CLIENTS = [
  { id: 'cave', ini: 'CP', coul: '#8e2a3b', nom: 'Cave du Pressoir', du: 'la Cave du Pressoir', de: 'de la Cave du Pressoir', lieu: 'Le Bourg',
    note: 'Rappel promis : réassort de Noël, 6 cartons attendus', tag: 'En retard · 3 j', tagJ: j => `En retard · ${3 + j} j`, tagC: 'retard', action: 'Appeler', mode: 'appel', fem: true,
    produit: 'Cuvée du Clos, rouge', demande: 6, pu: 9.5, numero: 'C-1194', bl: 'BL-0412', facture: 'F-2026-0127' },
  { id: 'bar', ini: 'LC', coul: '#1f3b4d', nom: 'Bar Le Cep', du: 'le Bar Le Cep', de: 'du Bar Le Cep', lieu: 'Le Bourg',
    note: 'Prend du crémant chaque fin d\'année, pas encore cette fois', tag: 'Aujourd\'hui', tagC: 'jour', action: 'Proposer', mode: 'message',
    produit: 'Crémant du Clos', demande: 2, pu: 11.5, numero: 'C-1195', bl: 'BL-0413', facture: 'F-2026-0128' },
  { id: 'treille', ini: 'LT', coul: '#2f5d50', nom: 'Restaurant La Treille', du: 'le Restaurant La Treille', de: 'du Restaurant La Treille', lieu: 'Le Bourg',
    note: 'Commande toutes les 3 semaines, rien depuis 38 jours', noteJ: j => `Commande toutes les 3 semaines, rien depuis ${38 + j} jours`, tag: 'Décroche', tagC: 'decroche', action: 'Prendre des nouvelles', mode: 'appel',
    produit: 'Cuvée du Clos, blanc', demande: 3, pu: 8.9, numero: 'C-1196', bl: 'BL-0414', facture: 'F-2026-0129' },
];

// Le client en retard de paiement (données fictives) : la facture d'une commande passée, 4 cartons de rouge
// (24 x 9,50 € HT = 228,00 € HT, TVA 20 % : 273,60 € TTC). C'est une tâche du jour : on ajoute le passage à sa
// tournée, on récupère le chèque.
export const RETARD = {
  id: 'epicerie', ini: 'EB', coul: '#2f4a6b', nom: 'Épicerie du Bourg', du: 'l\'Épicerie du Bourg', lieu: 'Le Bourg', fem: true,
  facture: 'F-2026-0098', ttc: 273.6, detail: '4 cartons de Cuvée du Clos, rouge',
};
// Le prospect de la tournée (données fictives) : un restaurant du hameau des Grands Champs, pas encore client. On ajoute
// la visite à sa tournée, on lui fait goûter le rouge (un geste du jeu : servir un verre), le bureau garde la visite dans
// le fil du client et dira quand le rappeler. Source, page du bureau (vitisoft.fr, lue le 23/11/2026) : « Prospection :
// Cavistes, restaurants, importateurs : suivis jusqu'à la commande. » ; « Le fil du client : appels, notes, factures,
// commandes signées en ligne. » ; « Chaque matin, il vous dit qui rappeler, quoi proposer et pourquoi ». Choix de Teddy
// (23/11/2026) : dégustation puis rappel, pas de commande.
export const PROSPECT = {
  id: 'auberge', ini: 'AM', coul: '#5a6b2f', nom: 'Auberge du Moulin', du: 'l\'Auberge du Moulin', lieu: 'Les Grands Champs', fem: true,
  note: 'Restaurant, pas encore client : passer le voir, lui faire goûter le rouge',
  fil: 'Visite : a goûté la Cuvée du Clos, rouge, pour sa carte d\'hiver. À rappeler.',
};
// Consignes de mission dans les écrans du bureau (c'est le jeu qui parle, pas l'appli) : la quantité dite au téléphone,
// et, tout fait dehors, où se passe la suite
export const CONSIGNE_QTE = c => `${c.nom} a demandé ${c.demande} carton${s(c.demande)}.`;
export const CONSIGNE_RETOUR = 'Tout est fait dehors. La suite se passe dans Vitisoft, sur le portable du bureau du chai.';
// la nuit, l'écran Tournée : les clients sont fermés (outils.js : HORAIRES)
export const CONSIGNE_NUIT = 'Il fait nuit : les clients sont fermés. La tournée reprend demain matin, dès 7 h.';

// la maison : ce que font le lit et le canapé (dit une fois, en entrant), pourquoi on ne s'assoit pas maintenant (main.js : refusCanape)
const reposTxt = txt => [{ qui: '', txt }];
export const REPOS = {
  premiere: reposTxt('Chez moi. Au lit, je me réveille à 7 h le lendemain. Sur le canapé, je me relève trois heures après.'),
  pose: h => reposTxt(`Je me pose un moment. Debout à ${h}.`),
  appel: reposTxt('Pas maintenant : je suis au téléphone.'),
  livraison: reposTxt('Pas le canapé maintenant : un client attend ses cartons. Trois heures de plus, et je suis en retard.'),
  enCours: reposTxt('Pas le canapé maintenant : je finis d\'abord ce que j\'ai commencé.'),
  jourJ: reposTxt('Pas le temps de m\'asseoir : les portes ouvertes, c\'est aujourd\'hui, jusqu\'à 21 h.'),
  veille: reposTxt('Pas le temps de m\'asseoir : demain, ce sont les portes ouvertes, et la cour n\'est pas prête.'),
  demain: reposTxt('Trop tard pour le canapé : demain, ce sont les portes ouvertes. Au lit !'),
};
export const DIALOGUES = {
  intro: [{ qui: '', txt: '15 h. La journée n\'est pas finie.' }], // (le départ de la tournée : main.js, jeu.minutes ; 15 h depuis le 01/01/2027)
  appel: {
    cave: [
      { qui: 'Cave du Pressoir', txt: 'Allô ? Ah, c\'est vous ! Mes 6 cartons pour Noël, ça arrive ?' },
      { qui: 'Vous', txt: 'Je vous prépare la commande pendant qu\'on parle.' },
      { qui: 'Cave du Pressoir', txt: 'Envoyez-la-moi, je la signe sur mon téléphone.' },
    ],
    treille: [
      { qui: 'La Treille', txt: 'Bonjour ! On a été débordés. Il me faudrait 3 cartons de blanc pour les fêtes.' },
      { qui: 'Vous', txt: 'Je vous l\'envoie, vous signez en ligne.' },
    ],
  },
  reponseBar: [{ qui: 'Bar Le Cep', txt: 'Bien vu ! Mettez-moi 2 cartons de crémant.' }],
  signee: c => [{ qui: '', txt: `${c.nom} a signé la commande ${c.numero} sur son téléphone.` }],
  attenteSignature: n => [{ qui: '', txt: `Encore ${n} commande${s(n)} à signer. Patience, les clients relisent.` }],
  rienACharger: [{ qui: '', txt: 'Rien à charger pour l\'instant : les commandes se préparent dans le bureau, sur votre téléphone.' }],
  // un véhicule sans plateau (une voiture empruntée, l'enjambeur) au chai : il ne porte pas de cartons
  sansPlateau: g => [{ qui: '', txt: `${g === 'enjambeur' ? 'L\'enjambeur' : g === 'velo' ? 'Un vélo' : g === 'car' ? 'Un car' : g === 'camion' ? 'Ce camion' : 'Une voiture'} ne porte pas de cartons : prenez le tracteur ou le van.` }],
  wtf: on => [{ qui: '', txt: on ? 'Mode WTF : volez les voitures, aplatissez les passants. Ils se relèvent, promis.' : 'Mode WTF coupé : on emprunte les voitures, les passants s\'écartent.' }],
  aPied: [{ qui: '', txt: 'Les cartons à pied ? Prenez plutôt le tracteur ou le van.' }],
  sansCartons: v => [{ qui: '', txt: v === 'van' ? 'Les cartons sont dans le van.' : 'Les cartons sont sur le tracteur.' }],
  // arrêté devant un client qui n'est pas encore prêt : ce qui manque, et où le faire
  pasPret: {
    commande: c => [{ qui: '', txt: `${c.nom} n'a pas encore commandé : ça se prépare dans le bureau, sur votre téléphone.` }],
    signature: c => [{ qui: '', txt: `${majuscule(c.du || c.nom)} n'a pas encore signé sa commande. Patience, le client relit.` }],
    chai: c => [{ qui: '', txt: `Les cartons ${c.de} attendent au chai : chargez-les d'abord.` }],
    cheque: r => [{ qui: '', txt: `${r.nom} : ajoutez d'abord le passage à la tournée, dans le bureau.` }],
    prospect: p => [{ qui: '', txt: `${p.nom} : ajoutez d'abord la visite à la tournée, dans le bureau.` }],
  },
  charge: [{ qui: '', txt: 'Tout est chargé. Lancez la tournée dans le bureau, ou allez livrer un client.' }],
  chargeEnPartie: n => [{ qui: '', txt: `${n > 1 ? `${n} commandes chargées` : 'Une commande chargée'}. Partez livrer, ou attendez les autres signatures.` }],
  chargeReste: n => [{ qui: '', txt: `${n > 1 ? `${n} commandes chargées` : 'Une commande chargée'}. D'autres viennent d'être signées : elles attendent sur la palette.` }],
  accelerer: tactile => [{ qui: '', txt: tactile ? 'Gardez le doigt posé : les cartons vont trois fois plus vite.' : 'Gardez une flèche enfoncée : les cartons vont trois fois plus vite.' }],
  chequePlanifie: [{ qui: '', txt: 'Passage à l\'Épicerie du Bourg ajouté à la tournée : vous y récupérerez le règlement.' }],
  prospectPlanifie: [{ qui: '', txt: 'Passage à l\'Auberge du Moulin ajouté à la tournée : vous lui ferez goûter le rouge.' }],
  tournee: [{ qui: '', txt: 'Tournée lancée. L\'itinéraire est sur la carte.' }],
  versArret: nom => [{ qui: '', txt: `Direction ${nom}. L'itinéraire est sur la carte.` }],
  tourneeFinie: [{ qui: '', txt: 'Tournée faite. La suite est dans le bureau.' }],
  // (la première étoile de retard : ce qu'elles comptent ; mission.js)
  etoile: [{ qui: '', txt: 'Une étoile de retard : un client a signé et attend ses cartons.' }],
  // (les mots de « Comment jouer », index.html : dits une fois en jeu à qui n'a pas encore bougé ; main.js apprendreAMarcher)
  marcher: tactile => [{ qui: '', txt: tactile ? 'Glissez le doigt n\'importe où pour marcher, plus loin pour courir.' : 'Flèches ou ZQSD : marcher, avec Maj : courir.' }],
  conduite: [{ qui: '', txt: 'Doigt posé : on avance. En mission, le véhicule suit l\'itinéraire tout seul.' }, { qui: '', txt: 'Glissez sur le côté pour tourner vous-même, vers le bas pour freiner et reculer. Lancé, vers le bas et sur le côté : ça dérape.' }],
  arrivee: {
    cave: [{ qui: 'Cave du Pressoir', txt: 'Parfait ! Et la facture ? Depuis le 1er septembre, je reçois les factures électroniques.' }],
    bar: [{ qui: 'Bar Le Cep', txt: 'Juste à temps pour le réveillon. Je signe où ?' }],
    treille: [{ qui: 'La Treille', txt: 'Merci ! Posez-les en cuisine, je signe le bon.' }],
    // (salut : « Bonjour » ou « Bonsoir », selon l'heure : mission.js)
    auberge: salut => [
      { qui: 'Auberge du Moulin', txt: `${salut} ! Vous êtes ${domaine('du')} ? On m'a parlé de votre rouge.` },
      { qui: 'Vous', txt: 'Je vous le fais goûter ?' },
    ],
    epicerie: salut => [
      { qui: 'Vous', txt: `${salut} ! Je passe pour la facture en retard.` },
      { qui: 'Épicerie du Bourg', txt: 'Ah oui, pardon, je l\'avais oubliée ! Voici le chèque : 273,60 €.' },
      { qui: 'Vous', txt: 'Merci, je le saisis dans Vitisoft en rentrant.' },
    ],
  },
  degustation: [
    { qui: 'Auberge du Moulin', txt: 'Il a du fruit, et pas trop de bois. Il irait bien avec ma carte d\'hiver.' },
    { qui: 'Auberge du Moulin', txt: 'Rappelez-moi quand je refais ma carte, d\'ici quelques semaines.' },
    { qui: 'Vous', txt: 'C\'est noté dans le bureau : je vous rappelle.' },
  ],
  chequeDepose: [{ qui: '', txt: 'Chèque posé sur le bureau. Reste à saisir le règlement dans Vitisoft.' }],
  livre: (c, soir) => [{ qui: '', txt: `Bon de livraison ${c.bl} signé par ${c.du}.` }, ...(c.id === 'cave' ? [{ qui: 'Vous', txt: `La facture part ${soir ? 'ce soir' : 'aujourd\'hui'}, depuis Vitisoft.` }] : [])],
  pcTracteur: [{ qui: '', txt: 'Descendez : le bureau du chai est là, sa porte donne sur la cour.' }],
  verre: [{ qui: 'Vous', txt: 'Un verre de Cuvée du Clos ? C\'est la maison qui offre.' }],
  retour: [{ qui: '', txt: 'Tournée terminée. Retour au bureau du chai : le chèque sur le bureau, puis Vitisoft, sur le portable.' }],
  retourPC: [{ qui: '', txt: 'Tournée terminée. Retour au bureau du chai : la suite est dans Vitisoft, sur le portable.' }],
  merci: soir => [{ qui: '', txt: `Trois livraisons, trois factures, un chèque saisi, un prospect à rappeler et la DRM prête pour CIEL. ${soir ? 'Bonne soirée' : 'Bonne journée'} !` }],
  // la nuit (outils.js : HORAIRES, APPELS) : arrivé chez un client fermé, pourquoi et quand repasser (avant 7 h : à
  // l'ouverture) ; la tournée qu'on voudrait lancer ; un appel qu'on voudrait passer (avant 8 h ou après 20 h)
  ferme: (c, tot) => [{ qui: '', txt: `${majuscule(c.du)} est ${c.fem ? 'fermée' : 'fermé'} à cette heure-ci. Je repasserai ${tot ? 'à l\'ouverture, à 7 h' : 'demain matin'}.` }],
  tourneeNuit: [{ qui: '', txt: 'Les clients sont fermés à cette heure-ci : la tournée reprend demain matin.' }],
  appelNuit: tot => (tot ? 'Trop tôt pour appeler un client : le bureau appelle dès 8 h.' : 'Trop tard pour appeler un client : rappel demain, dès 8 h.'),
};

// Les rencontres (rencontres.js ; Teddy, 27/12/2026 : « les interactions avec les gens dans la rue doivent être encore plus
// stylées et réalistes »). On touche « Parler » : la personne s'arrête, se tourne, dit bonjour (elle vous reconnaît la
// deuxième fois), puis une chose juste pour elle, ici, maintenant. Une ligne de `sujets` : [conditions, poids, répliques] ;
// les conditions, séparées par un +, toutes vraies (rencontres.js `vrai` : l'heure, le jour, le temps qu'il fait, Noël,
// les missions gagnées, le véhicule dont on descend, ce qu'on porte, qui parle, où) ; un ! devant : fausse. Le poids : 3 ce
// que vous venez de faire ou portez, 2 à 2,6 le moment (le plus rare d'abord : la neige, la messe, la sortie de l'école),
// 1 la personne et le lieu, 0 le reste ; à poids proches, le hasard choisit. Dans une réplique : {vigneron}
// (vigneron ou vigneronne), {e} (l'accord), {n} (les jours d'ici Noël). Rien sur nos outils, aucune promesse, aucun
// chiffre : le vin, le temps, les voisins, le pays. Des paroles inventées.
export const RENCONTRES = {
  etiquettes: { parler: 'Parler', suite: 'Continuer' },
  bonjour: {
    inconnu: ['Bonjour ! On ne se connaît pas, je crois ?', 'Bonjour. Vous êtes du coin ?', 'Tiens, bonjour ! Vous cherchez quelque chose ?', 'Bonjour ! Belle journée pour traîner dehors.', 'Bonjour, bonjour. Je peux vous aider ?', 'Oui ? Ah, bonjour !'],
    domaine: ['Bonjour ! Vous êtes ' + D.du + ', non ?', 'Ah, bonjour ! ' + D.Le + ', c\'est vous ?', 'Bonjour ! Je vous ai vu{e} passer, vous êtes ' + D.du + '.'],
    connu: ['Tiens, vous revoilà !', 'Rebonjour ! On finit par se connaître.', 'Ah, notre {vigneron} ! Ça va depuis tout à l\'heure ?', 'Encore vous ! Je plaisante, ça fait plaisir.', 'Ah, c\'est vous. Bonjour, bonjour !'],
    ami: ['Mais c\'est notre {vigneron} ! Comment va ?', 'Vous, je vous reconnaîtrais de dos.', 'Ah, ma visite préférée ! Ne le répétez pas aux autres.', 'Tiens, tiens ! On ne se quitte plus, vous et moi.', 'Ah ! Justement, je parlais de vous. En bien.'],
    enfant: ['Bonjour ! T\'es qui, toi ?', 'Bonjour ! C\'est toi qui as le gros tracteur ?', 'Coucou ! Maman dit de pas parler aux inconnus. Mais toi, ça va.'],
    touriste: ['Bonjour ! Vous êtes d\'ici, vous ? Quelle chance.', 'Oh, bonjour ! On visite. C\'est magnifique.', 'Bonjour ! Dites, vous sauriez où l\'on mange bien ?'],
    soir: ['Bonsoir ! Pas encore couché{e} ?', 'Bonsoir. Il fait frisquet, hein ?', 'Bonsoir ! On prend le frais ? Il est servi.'],
    nuit: ['Oh ! Vous m\'avez fait peur. Bonsoir.', 'Bonsoir. Drôle d\'heure pour se promener.'],
    wtf: ['Vous, je vous ai à l\'œil.', 'Ah non, pas vous. Bon. Bonjour quand même.', 'Gardez vos distances, et vos roues aussi.'],
  },
  sujets: [
    // ce que vous venez de faire, ce que vous portez
    ['tracteur', 3, ['Je vous ai entendu{e} arriver. Ce tracteur, on l\'entend depuis la Loire.', 'Belle bête, votre tracteur. Il passe sous le porche de l\'église ? Non, ne répondez pas.', 'Vous le garez comme une voiture, ce tracteur. Chapeau.', 'Mon grand-père avait le même. En plus petit. Et avec un cheval devant.']],
    ['enjambeur', 3, ['C\'est quoi, cet engin sur échasses ? On dirait qu\'il a peur de se mouiller les pieds.', 'L\'enjambeur dans le bourg ! Vous cherchez un rang de vigne sur la place ?', 'Il enjambe aussi les ralentisseurs, votre machin ?']],
    ['van', 3, ['Le van du domaine ! Il y a des cartons dedans, ou c\'est pour la frime ?', 'Il sent bon le carton neuf, votre van. Ça sent la tournée.', 'Vous livrez qui, aujourd\'hui ? Non, ne dites rien, tout se sait ici.']],
    ['voiture', 3, ['Ce n\'est pas la voiture du voisin, ça ? Il vous l\'a prêtée, bien sûr.', 'Tiens, vous avez changé de voiture. Depuis ce matin.', 'Jolie auto. Elle est à vous depuis longtemps ? Depuis cinq minutes, je vois.']],
    ['velo', 3, ['À vélo en décembre ! Vous avez du courage, ou plus d\'essence.', 'Le vélo, c\'est bien. Ça réchauffe, et ça ne réveille personne.', 'Vous avez pensé aux pinces à vélo ? Non ? De mon temps, on y pensait.']],
    ['car', 3, ['Vous conduisez le car, maintenant ? La ligne 12 a de la chance.', 'C\'est vous, le car garé de travers ? Je ne dirai rien.']],
    ['camion', 3, ['Vous faites les livraisons en camion, maintenant ? Ça marche fort, le vin.', 'Un camion ! Vous déménagez la cave ?']],
    ['chat', 3, ['Oh, le beau matou ! Il s\'appelle comment ? Mildiou ? Pour un chat de vigneron, c\'est osé.', 'Il se laisse porter, celui-là ? Le mien me regarde comme si je lui devais de l\'argent.', 'Bonjour, toi ! Oh, il ronronne. Vous lui donnez quoi, du chenin ?', 'Un chat dans les bras, ça réchauffe mieux qu\'une écharpe.']],
    ['chatte', 3, ['Une chatte noire ! Ma grand-mère disait que ça protège les caves.', 'Elle s\'appelle Esca ? Pour des vignerons, vous avez de l\'humour.', 'Elle me regarde comme si je lui devais un loyer.', 'Noire comme un fond de cuve. Elle est belle, dites donc.']],
    ['cartons', 3, ['Vous voulez un coup de main ? Non, je dis ça, j\'ai le dos fragile.', 'Ça pèse, le vin. Surtout quand c\'est pour les autres.', 'Il y en a un pour moi, dans le tas ? Je demande, on ne sait jamais.']],
    ['court', 3, ['Hé, doucement ! Il y a le feu au chai ?', 'Vous courez après quoi ? Le temps ? Il court plus vite que vous.', 'On ne court pas dans le bourg. Enfin si, mais on se fait remarquer.']],
    // le temps qu'il fait
    ['neige', 2.6, ['Il neige ! Regardez-moi ça. Les gamins vont être intenables.', 'De la neige en Anjou. On en parlera encore dans dix ans.', 'La vigne dort sous la neige. Elle a bien raison.', 'Ça tient ! Ma belle-sœur m\'avait dit que ça ne tiendrait pas. Elle a toujours tort.', 'Vous n\'avez pas de bonnet ? Vous allez prendre froid aux idées.']],
    ['neige+aine', 2.6, ['En 1985, on a eu de la neige jusqu\'aux genoux. Enfin, jusqu\'aux miens.', 'Je sors quand même. Ce n\'est pas trois flocons qui vont commander.']],
    ['neige+enfant', 2.6, ['Il neige ! On va faire un bonhomme ! Tu viens ?', 'T\'as vu ? C\'est Noël en avance !']],
    ['blanc+!neige', 2.5, ['Tout blanc ce matin. Le bourg a mis sa nappe du dimanche.', 'Attention où vous mettez les pieds, ça glisse devant la boulangerie.', 'C\'est beau, la neige sur les ardoises. Ça ne dure jamais, c\'est pour ça.']],
    ['givre', 2.6, ['Ça pince, ce matin ! Les vignes sont toutes blanches.', 'Du givre sur les fils de palissage. On dirait des guirlandes, sans la facture.', 'Mon pare-brise m\'a pris dix minutes. Et vous, vos sécateurs, ils sont gelés ?', 'Un froid pareil, ça fait du bien à la vigne. À moi, moins.']],
    ['brume', 2.6, ['On n\'y voit pas à trois rangs. C\'est la Loire qui monte nous dire bonjour.', 'Cette brume ! J\'ai dit bonjour à un poteau, tout à l\'heure.', 'Avec ce brouillard, roulez doucement. Enfin, plus doucement que d\'habitude.', 'La brume du matin, le soleil à midi. C\'est mon père qui le disait. Il se trompait une fois sur deux.']],
    ['beau+matin', 2, ['Un ciel pareil en décembre, il faut en profiter. Demain, on le paiera.', 'Quel soleil ! On se croirait presque en mars. Presque.']],
    ['beau+aprem', 2, ['Belle lumière sur le tuffeau, non ? C\'est l\'heure où le bourg est le plus beau.', 'Il fait doux. Les vignes vont se croire au printemps, les pauvres.']],
    ['voile', 2, ['Temps gris, vin clair. Ça ne veut rien dire, mais ça sonne bien.', 'Un ciel de traîne. Ça finira en crachin ou en rien du tout.']],
    // l'heure et le jour
    ['aube', 2.3, ['Déjà debout ? Remarquez, moi aussi. C\'est l\'âge, ou le pain.', 'Vous êtes matinal{e}. La vigne ne se sauve pas, vous savez.', 'À cette heure-ci, il n\'y a que les boulangers, les vignerons et moi.']],
    ['matin+!dimanche', 2, ['Je vais chercher mon pain. Si je traîne, il ne reste que les baguettes trop cuites.', 'Bonne matinée pour tailler, non ? Je dis ça, je n\'y connais rien.', 'Le café est chaud au Cep. Je dis ça pour rendre service.']],
    ['midi', 2, ['Ça sent les rillauds jusqu\'ici. Vous ne mangez pas, vous ?', 'Midi ! Le bourg se vide, les assiettes se remplissent.', 'À table ! Enfin, moi. Vous, je ne sais pas ce que vous faites.']],
    ['aprem+!dimanche', 2, ['L\'après-midi, c\'est calme. On entend les sécateurs depuis les Perrières.', 'Je fais mon petit tour. Le médecin a dit de marcher, il n\'a pas dit vite.']],
    ['ecole', 2.5, ['C\'est la sortie de l\'école. Dans deux minutes, on ne s\'entend plus.', 'Je vais chercher la petite aux Tilleuls. Elle sort toujours la dernière, elle range tout.', 'Roulez doucement devant l\'école, à cette heure-ci. Enfin, vous le savez.']],
    ['apero', 2.3, ['C\'est l\'heure de l\'apéritif. Vous n\'auriez pas une fillette de blanc sur vous, par hasard ?', 'Un petit verre au Cep ? C\'est moi qui régale. Enfin, la prochaine fois.', 'À cette heure-ci, on ne dit plus bonjour, on dit santé.']],
    ['soir', 2, ['Les fenêtres s\'allument une à une. J\'aime bien cette heure-là.', 'Je rentre, la soupe est sur le feu. Et vous, la journée est finie ?', 'Il fait nuit à cinq heures, on se croit déjà couché.']],
    ['nuit', 2.3, ['Tout le monde dort. Sauf vous, moi, et la chouette.', 'Rentrez donc, vous allez attraper la mort. Et la vigne a besoin de vous.']],
    ['mercredi+!enfant', 2, ['Mercredi, les gamins sont lâchés. Regardez bien avant de reculer.', 'Le mercredi, j\'ai les petits-enfants. Je suis sorti{E} respirer cinq minutes.']],
    ['samedi', 2, ['Samedi ! Tout le monde est de sortie. Même ceux qu\'on ne voit jamais.', 'Le samedi, je fais mes courses au bourg. Au Grand Panier, on me perd.']],
    ['dimanche+!messe', 2, ['Le dimanche, le bourg dort. Sauf le boulanger, heureusement.', 'Dimanche. Poulet rôti, sieste, et on recommence lundi.', 'Vous travaillez le dimanche ? La vigne ne connaît pas les jours, c\'est vrai.']],
    ['messe', 2.5, ['Je file à Saint-Vincent. Le père Anselme n\'attend personne, pas même le bon Dieu.', 'C\'est l\'heure de la messe. Vous venez ? Saint Vincent, c\'est votre patron, après tout.', 'On chante mieux le ventre vide, il paraît. Moi, j\'ai pris un croissant.']],
    // Noël
    ['noel', 2, ['Noël dans {n} jours ! Je n\'ai rien acheté. Comme tous les ans.', 'Plus que {n} jours. Vous avez du pétillant pour le réveillon ? Je demande pour un ami.', 'Vous avez vu le sapin de la place ? Tous les ans, on dit qu\'il penche. Tous les ans, il penche.', 'Dans {n} jours, la dinde. Dans {n} jours et un, les restes.', 'Les guirlandes sont posées. Le bourg est prêt, moi pas.']],
    ['noel+enfant', 2, ['J\'ai commandé un tracteur au père Noël. Un vrai. Comme le tien.', 'Plus que {n} dodos ! J\'ai compté.']],
    ['noel+aine', 2, ['À Noël, j\'ai toute la famille. Il me faut du rouge qui pardonne tout.', 'De mon temps, une orange et on était contents. Aujourd\'hui, il leur faut des écrans.']],
    ['veille', 2.5, ['C\'est le grand soir, ou presque. Vous avez tout livré, j\'espère ?', 'Demain, Noël. Je n\'ai plus qu\'à emballer. Et à acheter.']],
    // ce qu'on a entendu dire
    // (01/01/2027, l'audit ANX-I1) une piste : celui qui nous connaît glisse qu'un commerce du coin cherche un vin (rencontres.js :
    // « piste », listeSujet : les phrases de `pistes`, plus bas, pour le prospect pas encore rencontré le plus proche de lui ;
    // une par jour). La phrase d'ici ne sert que de secours.
    ['piste', 2.4, ['On dit que des restaurateurs du coin cherchent un vin de Loire. Tendez l\'oreille.']],
    ['tournee', 2.2, ['Il paraît que vous avez fait toute la tournée d\'une traite. Le caviste n\'en revient pas.', 'On vous a vu{e} livrer partout. Vous ne vous êtes pas perdu{e}, c\'est déjà ça.', 'L\'épicier a fini par payer, à ce qu\'on dit ? Tout arrive.']],
    ['traitement', 2.2, ['Je vous ai vu{e} dans les rangs, l\'autre matin, perché{e} là-haut. Ça ne donne pas le vertige ?', 'Du bleu sur les ceps, c\'est la bouillie ? Ma grand-mère en mettait sur ses rosiers.', 'Vous notez tout ce que vous faites dans la vigne, il paraît. Moi, je note mes rendez-vous chez le dentiste, et encore.']],
    ['habillage', 2.2, ['On a vu passer la remorque avec les palox. Ça en fait, des bouteilles à habiller.', 'Les nouvelles étiquettes, vous m\'en gardez une ? Je les colle sur le frigo.', 'Il paraît qu\'il y a un petit carré à scanner sur vos bouteilles. Ma petite-fille m\'a montré, c\'est malin.']],
    // (31/12/2026 : les invitations parties ; {jourJ} : le jour de la fête, même décalée ; les tables : une fois chargées)
    ['avantPortes', 2.4, ['C\'est bien {jourJ}, vos portes ouvertes ? J\'ai reçu l\'invitation. Je viens avec ma sœur, elle boit pour deux.', '{JourJ}, on vient chez vous. Prévoyez large, les gens d\'ici ont soif en décembre.']],
    ['tablesPortes', 2.4, ['J\'ai vu les tables de la mairie partir chez vous. Ça va être une belle fête.']],
    ['portes', 2.2, ['Belle fête, vos portes ouvertes ! J\'y étais. J\'y serais encore s\'il restait du monde.', 'Ma sœur a dansé jusqu\'à la fermeture. Je ne l\'avais pas vue comme ça depuis son mariage.', 'On en parle encore, de votre soirée. Surtout ceux qui n\'y étaient pas.']],
    ['mise', 2.2, ['Le gros camion, sur votre parvis, c\'était pour les bouteilles ? On l\'a entendu cliqueter d\'ici.', 'Alors, c\'est en bouteille ? Il n\'y a plus qu\'à attendre, c\'est le plus dur.']],
    ['vrac', 2.2, ['La citerne, sur la route de la coopérative, c\'était vous ? Ça fait du vin, tout ça.', 'Il paraît que la coopérative a pris votre chenin. Ils ont du goût, là-haut.']],
    ['solumatic', 1, ['Vous connaissez les gens de Solumatic, aux Coteaux, à la sortie du bourg ? Ils ont un baby-foot. Ça travaille dur.', 'Les informaticiens des Coteaux, ils viennent déjeuner au bourg. Ils parlent de vignes toute la journée, c\'est curieux.']],
    // qui parle, où
    ['aine', 1, ['J\'ai connu ce bourg sans goudron. On se salissait plus, on se pressait moins.', 'À mon âge, on ne court plus. On arrive quand même, notez.', 'Mon père disait : le chenin, c\'est comme les gens d\'ici, il faut lui laisser le temps.', 'Mes genoux annoncent la pluie. Aujourd\'hui, ils ne disent rien, c\'est bon signe.', 'J\'ai vendangé chez votre grand-père. On mangeait bien, on était mal payés. Les deux se valaient.']],
    ['jeune', 1, ['Y a rien à faire ici le soir. À part le Cep. Et le Cep ferme tôt.', 'Je cherche un boulot pour les vendanges prochaines. Vous prenez du monde ?', 'J\'ai pris ma place pour le car de 17 heures. Si je le rate, c\'est mort jusqu\'à demain.', 'Mon grand-père dit que le vin, c\'est un métier. Moi je dis que c\'est une passion. On a raison tous les deux.']],
    ['enfant', 1, ['Moi, plus tard, je serai vigneron. Ou dinosaure.', 'Tu me fais monter dans le tracteur ? Non ? Même pas un peu ?', 'Le chien du domaine, il mord ? Parce que moi, je l\'ai caressé.', 'Ma maîtresse dit que le raisin, ça pousse sur des arbres. Elle a tort, hein ?']],
    ['touriste', 1, ['On est venus pour le château. On reste pour le vin, je le sens.', 'Vous faites du vin ? Du vrai ? Chérie, viens voir, c\'est quelqu\'un qui fait du vin !', 'Ce tuffeau, cette lumière. Chez nous, tout est gris. Enfin, ici aussi, mais c\'est un beau gris.', 'On cherche une bonne adresse pour ce soir. On nous a parlé d\'une auberge près d\'un moulin.', 'Vous n\'auriez pas une bouteille à vendre, là, tout de suite ? Non ? Dommage.']],
    ['varennes', 1, ['J\'attends le 12. Il est à l\'heure une fois sur deux, et jamais la bonne.', 'Aux Varennes, on a tout sous la main. Sauf le calme du bourg.', 'Je sors du Grand Panier. J\'y allais pour du sel, j\'ai rempli le chariot.', 'Vous ne vendez pas votre vin au supermarché ? Vous avez raison, il faut le mériter.']],
    ['coop', 1, ['Ici, à la coopérative, on ne chôme pas. Même en décembre, il y a toujours une cuve à surveiller.', 'Vous êtes du bourg ? Vous faites votre vin tout seul, alors. Respect, comme disent les jeunes.', 'Si vous cherchez du matériel, voyez la CUMA. On prête, on ne donne pas.']],
    ['habitant', 1, ['Ici, tout le monde se connaît. C\'est pratique, et c\'est fatigant.', 'Vous passez dans le quartier ? Ça nous change des pigeons.', 'On est bien, ici. Ne le dites pas trop fort, ça ferait venir du monde.']],
    ['assis', 1, ['Asseyez-vous donc cinq minutes. La vigne ne poussera pas plus vite si vous restez debout.', 'D\'ici, je regarde passer les gens. C\'est mon feuilleton.', 'Je garde le banc. Il ne s\'en va pas, mais on ne sait jamais.']],
    ['bourg', 1, ['Le bourg change, vous ne trouvez pas ? Des rues neuves derrière la place du Marché, une rocade. On s\'y perd.', 'Vous avez goûté le pain de la boulangerie, ce matin ? Il était comme il faut.', 'Il y a du passage, aujourd\'hui. Tant mieux pour les commerces.', 'La fontaine de la place, elle coule même en hiver. C\'est notre fierté, ne riez pas.']],
    // le reste
    ['', 0, ['Et la vigne, ça va ? Elle dort ? Elle a de la chance.', 'Votre chenin de l\'an dernier, je n\'en ai plus. C\'est un reproche et un compliment.', 'On dit que l\'hiver sera long. On le dit tous les ans, remarquez.', 'Vous taillez quand, cette année ? Mon voisin dit que c\'est trop tôt. Mon autre voisin, que c\'est trop tard.', 'Le vin, c\'est comme les gens : il y en a des bons partout, mais ici un peu plus.', 'Vous saluerez Marc de ma part. Il me doit une revanche à la belote.', 'Bon, je ne vous retiens pas. Enfin si, un peu.', 'Il paraît que le caviste a un nouveau rouge. Il le garde pour les habitués. J\'en suis.', 'Ne travaillez pas trop. Enfin si, travaillez, on a soif.']],
    ['connu', 0, ['Dites, la dernière fois, je ne vous ai pas demandé : il est comment, le millésime ?', 'Je repensais à ce que vous disiez. Enfin, à ce que je disais, plutôt.', 'On se croise souvent. Vous devriez prendre une carte de fidélité.']],
    ['wtf', 1, ['Il y a un fou du volant dans le pays, il paraît. Vous n\'auriez rien vu ?', 'On m\'a aplati un cousin, l\'autre jour. Il s\'en est remis, mais il est vexé.']],
  ],
  // une question, deux réponses à toucher : [conditions, la question, [votre réponse, sa réplique], [votre réponse, sa réplique]]
  // Les pistes (01/01/2027) : un métier, un besoin, d'après ce que chacun dit à sa première visite (RESTAURATEURS :
  // presentation) ; jamais « allez-y », ni ce qu'il commandera, ni combien. Deux par prospect : rien n'est redit.
  pistes: {
    tourelles: ['Au Relais des Tourelles, les touristes réclament un rouge d\'ici. Odile leur sert un vin qui a fait plus de route qu\'eux.', 'Odile, là-haut, au Relais, a un rouge venu de loin sur sa carte de terroir. Ça la chiffonne, je le sais.'],
    poivriere: ['Au Café de la Poivrière, le soir, on demande un verre de blanc devant le belvédère. Karim répond limonade. Ça fait de la peine.', 'Karim a la plus belle vue du château et pas une goutte de vin derrière son comptoir. Cherchez l\'erreur.'],
    chatelet: ['La crêpière du Châtelet sert le cidre de chez elle. Avec les crêpes du dessert, elle verrait bien des bulles du pays.', 'Maëlle, à la crêperie, demande à tout le monde ce qu\'on fait comme bulles par ici. Personne ne sait lui répondre.'],
    mariniers: ['À la Brasserie des Mariniers, Bernard cherche un rouge à mettre en pichet pour son plat du jour. Il en a goûté une dizaine, il ronchonne.', 'Bernard, des Mariniers, jure qu\'on ne trouve plus un vrai rouge de pichet. Je vous le répète comme il le dit.'],
    bellavigna: ['Le pizzaïolo de la Bella Vigna cherche un rouge léger, qui ne se fâche pas avec la tomate. Son père n\'y croit pas.', 'Enzo, à la pizzeria, voudrait un vin d\'ici sur sa carte. Rien que pour voir la tête de son père.'],
    paulette: ['Chez Paulette, le ballon de blanc de l\'apéro fait grimacer les habitués. Elle le sait, ils le lui disent.', 'Paulette a bien connu les anciens de votre domaine. Et son blanc du comptoir, entre nous, mériterait mieux.'],
    clemence: ['À La Table de Clémence, on cherche des bulles pour l\'amuse-bouche. Elle est difficile : elle veut savoir d\'où vient chaque raisin.', 'Clémence, celle qui cuisine les poissons de Loire, n\'a toujours pas trouvé ses bulles. Vingt couverts, mais du beau monde.'],
    croisee: ['Au Relais de la Croisée, sur la départementale, le quart de rouge du menu ne fait pas honneur à la maison. C\'est Gégé lui-même qui le dit.', 'Gégé nourrit les chauffeurs depuis trente ans. Il lui manque un rouge sérieux, pour ceux qui rentrent à pied.'],
    grandpanier: ['Au Grand Panier, la direction veut des vins de la région en tête de gondole. Le rayon, lui, a un kangourou sur ses étiquettes.', 'Le chef du rayon des vins, au supermarché des Varennes, cherche du local pour les fêtes. Il est tout seul dans son rayon, le pauvre.'],
    mairie: ['À la mairie, on prépare le vin d\'honneur des vœux. La dernière fois, les bulles étaient tièdes : tout le monde s\'en souvient.', 'Brigitte, l\'adjointe aux fêtes, cherche des bulles pour les vœux du maire. Pour le discours, personne n\'y peut rien.'],
    tonnellerie: ['Le patron de la tonnellerie nourrit tout son atelier en fin d\'année. La dernière fois, ils ont fini à l\'eau gazeuse. Je dis ça.', 'Hervé fait des barriques depuis trente ans et ne voit jamais le vin qu\'on met dedans. Pour le repas de l\'atelier, il lui en faudrait.'],
    voletsbleus: ['Aux Volets Bleus, les chambres d\'hôtes des Grands Champs, les clients demandent le vin d\'ici. Solange leur sert celui de son cousin et change de sujet.', 'Solange prépare des paniers d\'accueil pour ses chambres. Il y manque une bouteille du coin, à ce qu\'elle dit.'],
  },
  questions: [
    ['', 'Dites-moi franchement : pour le réveillon, plutôt blanc ou plutôt rouge ?', ['Blanc, un chenin.', 'Je le savais ! J\'ai gagné mon pari avec ma voisine. Merci !'], ['Rouge, un cabernet.', 'Ah ! Ma voisine avait raison. Je ne lui dirai pas.']],
    ['', 'Vous qui êtes du métier : il va geler cette nuit ?', ['Sûrement.', 'Je rentre mes géraniums, alors. Enfin, ce qu\'il en reste.'], ['Je ne crois pas.', 'Bon. Je laisse les géraniums dehors. Si ça gèle, je sais où vous habitez.']],
    ['', 'La vigne, en hiver, ça vous laisse un peu tranquille, au moins ?', ['Jamais.', 'C\'est bien ce que je pensais. Vous avez meilleure mine que moi, pourtant.'], ['Un peu.', 'Profitez. Au printemps, on ne vous verra plus qu\'entre deux rangs.']],
    ['', 'Je cherche un cadeau pour mon beau-frère. Il n\'aime rien. Une idée ?', ['Du vin.', 'Évidemment. Vous prêchez pour votre cave. Mais ce n\'est pas bête.'], ['Des chaussettes.', 'Ha ! Il en a déjà de moi. Trois ans de suite. Va pour une quatrième.']],
    ['aine', 'Vous taillez encore à la main, vous, ou avec leurs machines électriques ?', ['À la main.', 'À la bonne heure. Le poignet le soir, c\'est la preuve qu\'on a travaillé.'], ['À l\'électrique.', 'Vous avez raison. Si je recommençais, j\'en prendrais un aussi. Ne le dites à personne.']],
    ['touriste', 'On hésite : on monte au château, ou on descend voir la Loire ?', ['Le château.', 'Merci ! Chérie, il faut monter. Oui, encore.'], ['La Loire.', 'Merci ! On dit qu\'elle est belle en hiver. On vous dira.']],
    ['enfant', 'C\'est vrai que le vin, c\'est juste du jus de raisin qui a vieilli ?', ['À peu près.', 'Alors mon jus de pomme, si je le laisse longtemps, ça fait du cidre ? Trop bien.'], ['C\'est plus compliqué.', 'Les grands disent toujours ça.']],
    ['noel', 'Vous le faites où, vous, le réveillon ? Au domaine ?', ['Au domaine.', 'Entre les cuves ! Ça doit sentir bon. Joyeux Noël d\'avance.'], ['Je ne sais pas encore.', 'À {n} jours de Noël ! Vous êtes pire que moi. Ça me rassure.']],
    ['neige', 'Dites, ça craint quelque chose, la vigne, sous la neige ?', ['Non, elle dort.', 'Tant mieux. Je m\'inquiétais pour elle. On s\'attache.'], ['Un peu.', 'Mince. Je vais y penser toute la nuit, maintenant.']],
    ['connu', 'Je peux vous poser une question indiscrète ? Il est bon, cette année ?', ['Très bon.', 'Vous dites ça tous les ans. Et tous les ans, c\'est vrai, c\'est agaçant.'], ['On verra.', 'La prudence du vigneron. On ne vous changera pas.']],
    ['apero', 'Un doute me prend : à l\'apéritif, on sert le blanc frais ou pas trop ?', ['Frais.', 'C\'est ce que je fais. Mon beau-père dit que je le tue. Je lui dirai que c\'est vous.'], ['Pas trop.', 'Ah. J\'ai des années de glaçons à me faire pardonner.']],
    ['tournee', 'Entre nous : il est sympathique, le patron de l\'auberge du Moulin ?', ['Très.', 'Tant mieux. Il a une tête à ne pas rigoler, mais il cuisine comme un ange.'], ['Il aime surtout le vin.', 'Alors vous allez bien vous entendre.']],
  ],
  // ce que vous dites en partant, ce qu'il répond
  aurevoir: ['Allez, bonne journée !', 'Bon courage pour la suite !', 'Allez, je ne vous retiens pas.', 'À la revoyure !', 'Topette, comme on dit ici !', 'Portez-vous bien !', 'Allez, à bientôt. Et saluez la vigne !', 'Bonne continuation !'],
  aurevoirSoir: ['Bonne soirée !', 'Allez, bonne soirée. Couvrez-vous.', 'Bonsoir, et à demain peut-être !', 'Rentrez bien !'],
  aurevoirNoel: ['Et joyeux Noël, si on ne se revoit pas !', 'Bonnes fêtes, surtout !', 'Allez, joyeuses fêtes au domaine !'],
  coupe: ['Ah, vous êtes pressé{e}. Bon, bon.', 'Eh bien, bonne journée quand même !', 'On reparle de ça plus tard, alors.', 'Allez, filez. Je parlais tout seul, de toute façon.'],
  moi: ['Bonjour !', 'Bonjour, ça va ?', 'Bonjour ! Vous allez bien ?'], moiSoir: ['Bonsoir !', 'Bonsoir, ça va ?'], moiConnu: ['Rebonjour !', 'C\'est encore moi !', 'Bonjour ! Toujours là ?'],
  // en passant, sans s'arrêter : un mot, un signe de tête
  passe: ['Bonjour !', 'Messieurs dames.', 'Bonjour, bonjour.', 'Salut !', 'Belle journée, hein ?', 'Ça va ?', 'Bonjour ! Ça caille.'],
  passeConnu: ['Rebonjour !', 'Ah, re !', 'Encore vous !', 'Ça avance, la journée ?', 'Courage !'],
  passeSoir: ['Bonsoir !', 'Bonsoir, bonsoir.', 'Bonne soirée !'],
  // deux qui se croisent et s'arrêtent : des bribes qu'on capte en passant (chacun la sienne, tour à tour)
  entreEux: [
    ['Alors, ce genou ?', 'Il annonce la pluie. Comme d\'habitude.', 'Il se trompe souvent.', 'Moins que la météo.'],
    ['Tu as vu le prix du beurre ?', 'M\'en parle pas.', 'Je t\'en parle quand même.'],
    ['Et ta fille, elle rentre pour Noël ?', 'Le 24 au soir. Elle repart le 26.', 'C\'est déjà ça.', 'C\'est ce que je me dis.'],
    ['Tu viens samedi ?', 'Si ma femme me lâche.', 'Amène-la.', 'C\'est bien ce qui m\'inquiète.'],
    ['Il a encore gelé chez toi ?', 'Les tuyaux, non. Le chien, oui.'],
    ['Paraît qu\'ils refont la route.', 'Laquelle ?', 'Celle qui est déjà refaite.'],
    ['Tu as goûté le rouge du caviste ?', 'Deux fois. Pour être sûr.', 'Et alors ?', 'Je vais y retourner, pour être certain.'],
    ['Le docteur m\'a dit de marcher.', 'Et alors ?', 'Et alors je marche. Jusqu\'au Cep.'],
    ['Ta belle-mère est repartie ?', 'Pas encore.', 'Courage.', 'Merci.'],
    ['Dis donc, tu as vu le sapin ?', 'Il penche.', 'Il penche tous les ans.', 'C\'est la tradition.'],
    ['Tu prends quoi, pour le réveillon ?', 'Du chenin du domaine.', 'Comme l\'an dernier.', 'On ne change pas un vin qui gagne.'],
    ['Alors, la retraite ?', 'Je n\'ai jamais eu aussi peu de temps.', 'À quoi ?', 'Je ne sais pas, c\'est ça le pire.'],
    ['Il est passé, le facteur ?', 'Passé, oui. Arrêté, non.'],
    ['Tu as fini ta taille ?', 'J\'ai deux rosiers. Oui, j\'ai fini.'],
  ],
  // au téléphone, en marchant : ce qu'on capte
  telephone: ['Non, maman, je ne peux pas te parler, je suis... oui, je t\'écoute.', 'Allô ? Oui. Non. Oui. Mais non !', 'Je te dis que je suis devant la boulangerie. La boulangerie !', 'Tu prends le pain, je prends le vin. Chacun son métier.', 'Attends, ça coupe. Je suis dans le bourg, ça coupe toujours.', 'Mais puisque je te dis qu\'il penche, ce sapin !', 'Je te rappelle, il y a quelqu\'un du domaine qui me regarde.'],
  // les réactions à ce que fait le joueur
  reactions: {
    frein: ['Oh !', 'Hé là !', 'Les freins, ça se dose !', 'Doucement, voyons !', 'On n\'est pas au Mans !', 'Ça sent le pneu jusqu\'ici !'],
    trottoir: ['Le trottoir, c\'est pour les pieds !', 'Hé ! La route, c\'est à côté !', 'On marche, ici, on ne roule pas !', 'Vous avez eu le permis dans une pochette-surprise ?', 'Et les piétons, alors ?'],
    poubelle: ['Bravo ! Les services techniques vous remercient.', 'Ah bah, c\'est malin !', 'Elle ne vous avait rien fait, cette poubelle !', 'C\'est Gilles qui va être content.', 'Et qui c\'est qui ramasse ?'],
    saut: ['Bravo !', 'Oh, la belle bleue !', 'Encore ! Encore !', 'Il a volé ! Tu as vu ? Il a volé !', 'Dix sur dix pour la réception !'],
    tracteur: ['Belle bête !', 'Tiens, le tracteur du domaine.', 'Ça, c\'est du matériel.'],
    chat: ['Oh, le minou !', 'Viens là, mon grand.', 'Il est beau, ce chat.'],
    chatte: ['Oh, la belle noire !', 'Viens là, ma belle.', 'Elle a des yeux, cette chatte...'],
    chien: ['Oh, le bon chien !', 'Viens voir ici, toi.', 'Il est brave, ce chien.'],
    bouscule: ['Hé, doucement !', 'Pardon ? Non, c\'est vous qui dites pardon.', 'Attention, quand même !'],
    parapluie: ['Je n\'ai pas pris le parapluie pour rien !'],
  },
  sansReponse: ['Vous réfléchissez ? Prenez votre temps, j\'ai le mien.', 'Pas d\'avis ? C\'est un avis aussi.', 'Bon. On en reparlera.'],
  // la première fois, à la fin, on se présente (le prénom s'affiche ensuite sur ses bulles) ; {nom} : le sien, {E} : son accord
  presente: ['Moi, c\'est {nom}, au fait.', 'On m\'appelle {nom}. Tout le monde, même le facteur.', 'Au fait : {nom}. Enchanté{E}.', '{nom}. Vous me trouverez toujours par ici.'],
  prenoms: {
    femme: ['Germaine', 'Thérèse', 'Liliane', 'Marcelle', 'Jacqueline', 'Denise', 'Raymonde', 'Lucette', 'Simone', 'Andrée', 'Nicole', 'Arlette'],
    homme: ['René', 'Roger', 'André', 'Hubert', 'Léon', 'Maurice', 'Eugène', 'Gilbert', 'Henri', 'Yves', 'Robert', 'Albert'],
    femmeA: ['Nathalie', 'Karine', 'Valérie', 'Céline', 'Laurence', 'Aïcha', 'Isabelle', 'Corinne', 'Fatou', 'Stéphanie', 'Sophie', 'Mei'],
    hommeA: ['Fabrice', 'Pascal', 'Laurent', 'Mehdi', 'Olivier', 'Christophe', 'Franck', 'Didier', 'Mamadou', 'Sébastien', 'Éric', 'Tuan'],
    femmeJ: ['Léa', 'Manon', 'Lola', 'Clara', 'Jade', 'Lina', 'Sarah', 'Anaïs', 'Camille', 'Yasmine', 'Juliette', 'Chloé'],
    hommeJ: ['Mathis', 'Louis', 'Quentin', 'Yanis', 'Tom', 'Maël', 'Kylian', 'Baptiste', 'Noah', 'Jules', 'Rayan', 'Axel'],
    fille: ['Lou', 'Mila', 'Rose', 'Nina', 'Louise', 'Alya'], garcon: ['Léo', 'Gabin', 'Sacha', 'Arthur', 'Tiago', 'Adam'],
  },
  sousTitre: 'Vous',
};
lierDomaine([RENCONTRES]);

// Ce que disent les passants à qui l'on sert un verre, et les automobilistes qu'on accroche (jamais méchant)
export const REPLIQUES_VERRE = ['Santé !', 'À la vôtre !', 'Fameux, ce rouge !', 'Il a du fruit !', 'Je passerai au domaine !', 'Un vrai velours.', 'Merci, c\'est gentil !'];
export const CHOCS_VOITURE = ['Eh ! Mon pare-chocs !', 'Regardez devant vous !', 'Ma voiture toute neuve !', 'Oh là là !', 'Doucement, le paysan !'];
// Les voitures de la départementale : celui qui prête la sienne ; en mode WTF (Réglages : décision de Teddy du
// 23/11/2026), celui à qui on la vole, et les passants qu'on aplatit (un gag de dessin animé : ils se relèvent en râlant)
export const VOITURES = {
  pretee: ['Prenez-la, mais ramenez-la-moi entière !', 'Les clés sont dessus. Doucement dans les virages !', 'Elle tire un peu à gauche, hein !', 'Pas de souci, je finis à pied.'],
  volee: ['Au voleur !', 'Ma voiture !', 'Hé ! Rendez-la-moi !', 'Revenez ici !'],
  ecrase: ['Aïe !', 'Ouille !', 'Ouch !'],
  releve: ['Chauffard !', 'Ça va pas, non ?!', 'Regardez où vous roulez !', 'Mon dos…', 'Même pas mal !'],
};
// Le car de la ligne 12 (autocar.js, quartier.js) : son conducteur, qui nous le prête ou à qui on le vole (mode WTF) ;
// ses passagers qui s'enfuient (mode WTF)
export const CARS = {
  pretee: ['Prenez-le, je finis ma pause café.', 'Doucement dans les virages, il est long !', 'Ramenez-le à la gare, s\'il vous plaît !', 'Les freins sont un peu secs, hein !'],
  volee: ['Au voleur ! Mon car !', 'Hé ! J\'ai des horaires, moi !', 'Revenez ! Vous n\'avez pas le permis !', 'Arrêtez-le !'],
  fuite: ['Au secours !', 'On nous vole le car !', 'Il est fou !', 'Sauve qui peut !'],
};

// Le bureau (extension web de Vitisoft, sur ordinateur, tablette ou smartphone), sur le téléphone et sur le portable
// du bureau du chai (« Au domaine sur l'ordinateur, au salon sur la tablette, en tournée sur le smartphone »).
// Source : vitisoft.fr/fonctionnalites/le-bureau-application-commerciale (22/11/2026, relue le 23/11/2026).
// Pas de prix, pas de date, pas d'« IA ».
export const BUREAU = {
  commande: 'Préparée pendant l\'appel, au tarif et aux remises du client.',
  aucuneCommande: 'Pas encore de commande aujourd\'hui : elles se préparent pendant l\'appel, depuis Ma journée.',
  envoi: c => `${c.nom} reçoit un lien personnel, propre à cette commande : il la relit, la confirme et la signe sur son téléphone, sans créer de compte.`,
  signee: 'Signée. Elle part dans Vitisoft sans ressaisie, prête à préparer et à facturer.',
  message: 'Message préparé : vous le relisez et le modifiez avant d\'envoyer.',
  // (salut : « Bonjour » ou « Bonsoir », selon l'heure, mission.js ; le soir, le message ne souhaite plus une bonne journée)
  texteMessage: salut => `${salut} ! Comme chaque fin d'année, je vous mets de côté du Crémant du Clos pour les fêtes ? ${salut === 'Bonsoir' ? 'Bonne soirée' : 'Bonne journée'}.`,
  tournee: 'Les arrêts dans l\'ordre, et ce qu\'il y a à faire chez chacun.',
  itineraire: 'Itinéraire suggéré, au départ du domaine',
  rienDePret: 'Rien de prêt pour l\'instant : ajoutez les passages dans Ma journée, chargez au chai les commandes signées.',
  bl: 'Le client signe le bon de livraison, du doigt, sur votre téléphone.',
  prospect: 'Prospection : suivie jusqu\'à la commande. Ce que vous notez reste dans le fil du client.',
};

// Vitisoft, sur le portable du bureau du chai (Vitisoft n'a pas d'appli téléphone : arbitrage de Teddy, 22/11/2026).
// C'est un logiciel installé, une icône sur le bureau de l'ordinateur, pas un onglet du navigateur (Teddy, 24/11/2026).
// Son interface d'après les captures du site (dépôt vitisoft.fr, src/assets/images/captures : dashboard-hero,
// vitisoft-tableau-de-bord-2026, vitisoft-caisse-reglement) : barre « VITISOFT » et nom du domaine, menu à gauche par
// rubriques (libellés recopiés), tableau de bord en tuiles, fenêtre Règlement aux modes de paiement en tuiles.
export const VITISOFT = {
  domaine: D.nom,
  // (la date du tableau de bord, des factures et de leur échéance, à 30 jours : celle du jour du jeu, outils.js dateJeu ;
  // le jour 0, le soir de la tournée, est le mardi 8 décembre 2026)
  mois: 'Novembre 2026', echeanceJ: 30,
  menu: [
    ['Contacts', [['clients', 'Clients / contacts'], ['commerciaux', 'Commerciaux'], ['courtiers', 'Courtiers'], ['transporteurs', 'Transporteurs']]],
    // (Caisse : dans le bandeau de gauche, Teddy, 26/12/2026 ; elle ouvre la caisse caveau, caisse.js)
    ['Factures', [['factures', 'Liste des factures / Règlements'], ['faire', 'Faire une facture'], ['caisse', 'Caisse'], ['remises', 'Règlements / Remises banque'], ['avoirs', 'Avoirs']]],
    ['Commandes / Pro forma', [['commandes', 'Liste des commandes / BL'], ['commande', 'Faire une commande / BL'], ['proforma', 'Pro forma']]],
    // (Interventions : l'entrée de Teddy, 12/12/2026, où se note l'habillage ; le SAV de Vitisoft la range sous « Produits /
    // Gestion des stocks / Interventions » : HABILLAGE.interv, ses sources)
    ['Produits / Stocks', [['produits', 'Produits'], ['interventions', 'Interventions'], ['reservations', 'Réservations'], ['achats', 'Achats'], ['depots', 'Dépôts']]],
    ['Déclarations douanes', [['drm', 'DRM / DMS'], ['capsules', 'Capsules']]],
    ['Analyse', [['statistiques', 'Statistiques'], ['commissions', 'Commissions'], ['comptabilite', 'Comptabilité']]],
  ],
  // ce qu'on peut dire des écrans qui ne sont pas dans la démo (fiche de faits du 21/11/2026)
  fiches: {
    faire: 'Vitisoft fait vos factures au format Factur-X. L\'envoi de la facture électronique passe par une plateforme agréée.',
    comptabilite: 'Votre journal des ventes, TVA comprise, part dans le logiciel de votre comptable.',
  },
  // tableau de bord du domaine fictif : factures de l'exercice avant ce soir, panier moyen ; chiffre d'affaires par mois
  // (en euros), exercice en cours (décembre commencé) et exercice précédent
  facturesAvant: 126, panier: '312,40 €',
  ca: [[9800, 7400, 8900, 10200, 9100, 7600, 8300, 6900, 9400, 11800, 14200, 3100], [9100, 7900, 9600, 9800, 8700, 8100, 7700, 7200, 10100, 12400, 13600, 17900]],
  // factures déjà réglées (données fictives) : numéro, date, client, TTC
  anciennes: [['F-2026-0126', '05/12/2026', 'Vente au caveau', 64.8], ['F-2026-0125', '03/12/2026', 'Vente au caveau', 129.6],
    ['F-2026-0112', '31/10/2026', 'Restaurant La Treille', 213.6]],
  retardDate: '13/10/2026', retardEcheance: '12/11/2026',
  parCheque: 'L\'Épicerie du Bourg a réglé par chèque.',
  arrivees: 'Commandes signées, arrivées du bureau sans ressaisie',
  factureCreee: 'Facture créée au format Factur-X : un PDF lisible, avec ses données que les logiciels savent lire.',
  transmise: 'Envoi de la facture électronique : elle part vers une plateforme agréée.',
  // le bouton de la Liste des commandes / BL et l'envoi en cours (pc.js ; mission 1 et mission 5)
  envoyer: 'Envoi de la facture électronique', envoiEnCours: 'Envoi de la facture électronique...',
  journal: 'Votre journal des ventes, TVA comprise, part dans le logiciel de votre comptable.',
  reglementSaisi: 'Règlement saisi : la facture est soldée. Vos encaissements partent avec vos factures dans le logiciel de votre comptable.',
  drmTitre: 'DRM du mois dernier',
  drm: 'Vitisoft calcule votre DRM. Vous la validez dans CIEL, chaque mois avant le 10.',
  drmFaite: 'DRM calculée, prête à valider dans CIEL.',
  drmValidee: 'Calculée par Vitisoft, validée par vous dans CIEL.', // (fin décembre, missions 5 et 6 : celle de novembre est derrière nous)
  // DRM du domaine fictif, en hectolitres : stock au début du mois, entrées, sorties, stock à la fin du mois
  drmLignes: [['Stock au début du mois', 412.4], ['Entrées', 0], ['Sorties', 21.15], ['Stock à la fin du mois', 391.25]],
  // les tâches n'apparaissent qu'une fois leur raison d'être arrivée : le chèque déposé au bureau, les commandes livrées
  tacheReglement: 'Saisir le règlement de l\'Épicerie du Bourg',
  tacheFactures: n => `Facturer ${n > 1 ? `les ${n} commandes livrées` : 'la commande livrée'}`,
  tacheDrm: 'Calculer la DRM du mois dernier',
  // une commande arrive dans Vitisoft quand le client l'a signée en ligne, pas avant
  aucuneCommande: 'Aucune commande arrivée pour l\'instant. Elles arrivent ici une fois signées en ligne par le client, sans ressaisie.',
  chequeAttendu: 'Le règlement n\'est pas encore arrivé.',
};

export const VITICODE = {
  titre: 'QR codes nutritionnels, gratuits',
  texte: 'Ce qui est obligatoire, c\'est l\'information : ingrédients et déclaration nutritionnelle, pour les vins produits depuis le 8 décembre 2023. Le QR code est une façon de la donner.',
  chiffre: '3 500 comptes Viticode',
  cta: 'Créer mes QR codes sur viticode.fr', // (le lien de l'appli du téléphone, hors mission : URL_VITICODE)
};

export const PHYTO = EN_PREVENTE ? {
  titre: 'Le registre phyto passe au numérique le 1er janvier 2027.',
  texte: 'Soluphyto ouvre le 1er janvier 2027. Prévente : 4,99 € HT/mois jusqu\'au 31/12/2026, ensuite 9,99 € HT/mois.',
  cta: 'Je me préinscris',
} : {
  titre: 'Le registre phyto est numérique depuis le 1er janvier 2027.',
  // (31/12/2026 : après la prévente, le texte ne disait plus que le prix. Ce que fait l'appli : seulement la liste de la
  // page de prévente, en tête du bloc TRAITEMENT ; ouverte depuis le 1er janvier 2027 ; jamais « en règle ».
  // `court` : sur la carte de fin de la mission 2, qui vient de dire tout cela)
  texte: 'Soluphyto est ouvert. Un traitement se note dans la vigne, sur le téléphone ; sans réseau, il est noté, puis envoyé quand ça capte. En cas de contrôle : PDF, format officiel et fiche Stat\'Phyto. 9,99 € HT/mois.',
  court: 'Soluphyto est ouvert : 9,99 € HT/mois.',
  cta: 'Découvrir Soluphyto',
};

export const MESSAGES = [
  { id: 'compta', de: 'Cabinet comptable', apercu: 'Le journal des ventes arrive bien...',
    fil: ['Le journal des ventes arrive bien, TVA comprise. Bonne soirée !'] },
  { id: 'transport', de: 'Transporteur', apercu: 'Je passe après les fêtes prendre les palettes...',
    fil: ['Je passe après les fêtes prendre les palettes pour le Canada. Le DAE sera prêt ?'] },
];

// Mission 4 : les écrans de l'ordinateur (pc.js : Vitisoft, Brevo, la caisse, les statistiques) ; les libellés d'interface
// restent dans pc.js, ce qui touche au produit est ici. Les sources : celles du bloc PORTES (plus bas) ; les libellés de
// Vitisoft recopiés des pages du site (crm-viticole : la recherche multi-critères ; marketing-emailing : publipostage,
// routage postal, étiquettes d'expédition ; caisse-caveau et ses deux captures ; statistiques-pilotage : panier moyen,
// ventes par famille). Les contacts, leurs adresses, les chiffres : fictifs.
export const PORTES_ORDI = {
  // des contacts de la sélection (les particuliers de la région ; données fictives) : l'aperçu du fichier, la
  // personnalisation des emails ({prenom}), la lettre et les étiquettes du courrier (ceux sans adresse e-mail)
  contacts: [
    { prenom: 'Anne', nom: 'Martin', civ: 'Madame', rue: '8 rue du Pressoir', cp: '49000', ville: 'Angers', email: true, mobile: true },
    { prenom: 'Jacques', nom: 'Robin', civ: 'Monsieur', rue: '21 chemin des Caves', cp: '49400', ville: 'Saumur', email: false, mobile: true },
    { prenom: 'Claire', nom: 'Lefebvre', civ: 'Madame', rue: '3 place du Marché', cp: '49300', ville: 'Cholet', email: false, mobile: false },
    { prenom: 'Pierre', nom: 'Bernard', civ: 'Monsieur', rue: '14 rue des Tilleuls', cp: '44000', ville: 'Nantes', email: true, mobile: true },
    { prenom: 'Josiane', nom: 'Leroy', civ: 'Madame', rue: '2 impasse des Vignes', cp: '49400', ville: 'Saumur', email: false, mobile: false },
    { prenom: 'Gérard', nom: 'Petit', civ: 'Monsieur', rue: '37 avenue de la Loire', cp: '72000', ville: 'Le Mans', email: true, mobile: true },
    { prenom: 'Marie', nom: 'Garnier', civ: 'Madame', rue: '5 rue de l\'Église', cp: '53000', ville: 'Laval', email: true, mobile: false },
    { prenom: 'Daniel', nom: 'Chauvin', civ: 'Monsieur', rue: '11 route de Doué', cp: '49700', ville: 'Doué-en-Anjou', email: false, mobile: true },
    { prenom: 'Odette', nom: 'Moreau', civ: 'Madame', rue: '9 rue Basse', cp: '85000', ville: 'La Roche-sur-Yon', email: false, mobile: false },
    { prenom: 'Henri', nom: 'Gautier', civ: 'Monsieur', rue: '18 quai de la Loire', cp: '44600', ville: 'Saint-Nazaire', email: false, mobile: true },
  ],
  // le ciblage (Vitisoft, Contacts > Clients / contacts) : le moteur multi-critères (crm-viticole : « zone géographique,
  // type de vin, millésime, catégorie et historique d'achat » ; type de vin et millésime restent sur « Tous »)
  recherche: 'Recherche multi-critères',
  rechercheNote: 'Le moteur croise zone géographique, type de vin, millésime, catégorie et historique d\'achat.',
  fixes: [['Type de vin', 'Tous'], ['Millésime', 'Tous']],
  compte: 'contacts correspondent', // (après le nombre que donnent les filtres choisis)
  selection: n => `Sélection : ${n} contacts`,
  canaux: [['email', 'avec une adresse e-mail', 'l\'email'], ['sms', 'avec un numéro de mobile', 'le SMS'], ['courrier', 'sans adresse e-mail', 'le courrier']],
  autres: n => `... et ${n} autres.`,
  campagneCreee: 'Campagne créée : la sélection est dans Brevo, sans export ni import.',
  courrierParti: n => `${n} courriers partis en routage postal.`,
  // ce que dit le jeu (une consigne en haut de l'écran) : le filtre encore à changer, puis la suite
  consigne: {
    menu: 'Les invitations vont à tous les particuliers de la région : dans le menu, Contacts, touchez « Clients / contacts ».',
    categorie: 'Tous les particuliers de la région. D\'abord la catégorie : touchez « Particuliers ».',
    zone: 'La région, maintenant : Zone géographique, touchez « Pays de la Loire ».',
    historique: 'On invite tout le monde, clients d\'hier comme d\'aujourd\'hui : Historique d\'achat, remettez « Tous ».',
    rechercher: 'Les filtres sont bons : touchez Rechercher.',
    campagne: n => `${n} contacts. Touchez « Créer la campagne » : la sélection part dans Brevo, pour l'email et le SMS.`,
    brevo: 'L\'email et le SMS se font dans Brevo : sa fenêtre est dans la barre des tâches.',
    courrier: n => `Reste le courrier, pour les ${n} contacts sans adresse e-mail : touchez « Créer le courrier ».`,
    routage: n => `La lettre et les étiquettes sont prêtes : touchez « Envoyer en routage » (${n} courriers).`,
    relances: 'Dernière chose : les relances automatiques par mail, dans Brevo (Automatisations).',
    fini: 'Email, SMS, courrier, relances : les invitations sont parties. Levez-vous du portable.',
    stats: 'Les portes ouvertes en chiffres, tirés des factures de la caisse. Puis touchez « Remercier les clients » : le merci part par mail, dans Brevo.',
    statsMenu: 'Les chiffres des portes ouvertes : dans le menu, Analyse, touchez « Statistiques ».',
    merci: 'Le merci se fait dans Brevo : sa fenêtre est dans la barre des tâches.',
    merciFait: 'Merci envoyé : les portes ouvertes sont bouclées. Levez-vous du portable.',
  },
  refusFiltre: f => `Pas encore : le filtre « ${f} ».`,
  // le pense-bête collé sur le bureau de l'ordinateur
  penseBete: {
    invitations: 'Les invitations', cibler: 'Cibler les particuliers de la région', email: 'L\'email (Brevo)', sms: 'Le SMS (Brevo)',
    courrier: 'Le courrier, en routage', relances: 'Les relances automatiques',
    caisse: 'La caisse', clients: (n, t) => `Encaisser les clients : ${n} sur ${t}`,
    apres: 'Après les portes ouvertes', stats: 'Les statistiques', merci: 'Remercier les clients',
    // (la caisse, le bouton Dégustation : les bouteilles ouvertes au bar, sur une seule facture)
    degust: n => `La facture de dégustation (${n} bouteille${n > 1 ? 's' : ''})`,
  },
  // le courrier (Créer le courrier, depuis la sélection) : le publipostage, les étiquettes, le routage
  courrier: 'Créer le courrier',
  publipostage: n => `Publipostage : une lettre à chacun des ${n} contacts sans adresse e-mail, et son étiquette d'expédition.`,
  signature: D.Le,
  planche: n => `${n} étiquettes`,
  // Brevo (brevo.js)
  brevo: {
    aucune: 'Aucune campagne pour l\'instant. Elle se crée dans Vitisoft, depuis la sélection de Clients / contacts.',
    liste: n => `Liste « Portes ouvertes de Noël » : ${n} contacts, depuis Vitisoft`,
    invitation: 'Invitation aux portes ouvertes',
    invitationSms: 'Invitation aux portes ouvertes, par SMS',
    modele: 'Portes ouvertes (modèle)',
    destEmail: n => `${n} contacts avec une adresse e-mail`,
    // (k : le nombre de SMS par contact, au-delà de 160 caractères : brevo.js, nSms)
    destSms: (n, k = 1) => `${n} contacts avec un numéro de mobile${k > 1 ? ` (${n * k} SMS)` : ''}`,
    expSms: D.exp,
    pied: 'Vous recevez cet e-mail en tant que client ' + D.du + '.',
    emailParti: n => `Envoyée à ${n} contacts.`,
    smsParti: (n, k = 1) => `Envoyé à ${n} contacts${k > 1 ? ` (${n * k} SMS)` : ''}.`,
    relances: 'Relances des portes ouvertes',
    declencheur: n => `Départ : l'invitation par email, envoyée à ${n} contacts. Ensuite, Brevo envoie tout seul :`,
    relancesActives: 'Relances activées : elles partiront toutes seules.',
    relancesSansEmail: 'Les relances suivent l\'invitation par email : envoyez-la d\'abord.',
    merci: 'Merci de votre visite',
    titreMerci: 'Merci de votre visite',
    modeleMerci: 'Remerciement (modèle)',
    destMerci: n => `${n} clients passés en caisse, dont on a l'adresse e-mail`,
    merciParti: n => `Merci envoyé à ${n} clients.`,
    // la consigne en haut de la page
    consigne: {
      email: () => 'L\'invitation part du modèle des portes ouvertes, au prénom de chacun, avec la mention sanitaire et le lien de désinscription. Touchez Envoyer.',
      sms: n => `Le SMS, pour ceux qui ont un mobile : avec la mention sanitaire, comme l'email, et STOP pour ne plus en recevoir. Plus de 160 caractères : ${n} SMS par contact. Touchez Envoyer.`,
      relances: () => 'Les relances partent toutes seules : une semaine avant à ceux qui n\'ont pas ouvert l\'invitation, la veille à tous. Touchez Activer.',
      merci: n => `Le merci, par mail, aux ${n} clients passés en caisse dont on a l'adresse e-mail (les nouveaux l'ont donnée pour leur facture par mail). Touchez Envoyer.`,
    },
    onglet: { email: 'Ouvrez l\'invitation par email (à gauche).', sms: 'L\'email est parti. Passez au SMS (à gauche).', relances: 'Ouvrez les relances : Automatisations (à gauche).', merci: 'Ouvrez le merci (à gauche).' },
    versCourrier: 'Email et SMS partis. Le courrier se fait dans Vitisoft : revenez-y (barre des tâches).',
    versVitisoft: 'La suite se fait dans Vitisoft : revenez-y (barre des tâches).',
    versStats: 'Les chiffres sont dans Vitisoft : Analyse, Statistiques (barre des tâches).',
  },
  // la caisse (caisse.js) : les deux fenêtres de Vitisoft telles que sur les captures ; ce qui est au jeu (le client, ce
  // qu'il dit, sa fiche, ses billets, la consigne, l'affichette des remises, la feuille de dégustation) est au-dessus de
  // l'écran du portable, pas dedans
  caisse: {
    attente: 'En attente du client suivant',
    finie: 'Les dix clients sont passés : Marc arrive pour prendre la caisse.',
    rang: (i, n) => `Client ${i} sur ${n}`,
    choisir: 'Choisissez d\'abord un produit.',
    rien: 'Aucun produit dans la vente.',
    personne: 'Personne au comptoir.',
    // la fiche du client au comptoir (caisse-caveau : « Le client connu remonte au moment de l'encaissement, avec son
    // historique et son tarif ») : client connu, sa carte de fidélité ou le Club ; un nouveau, pas encore de fiche
    fiche: { connu: 'Client connu', carte: 'Carte de fidélité', club: 'Club des amis du Clos', nouveau: 'Nouveau client', titre: 'Fiche client' },
    // les points du client, dans la fenêtre Règlement (« Ce client dispose maintenant de : ... Points » : la capture ; fictifs,
    // un nouveau client n'en a pas ; aucune règle de calcul n'est dite)
    points: { martin: 1837, robin: 412, lefebvre: 2216, diallo: 655, bernard: 1290, karim: 3045, petit: 1764, garnier: 980 },
    // la facture (la fenêtre Règlement de la capture : « Facture N° ») : la série des factures du domaine (les ventes au
    // caveau en sont : VITISOFT.anciennes) ; en A4, en facturette, ou par mail
    factureN: 'Facture N°',
    mail: n => `Facture envoyée par mail : ${n}.`,
    nouveau: n => `Nouvelle fiche client : ${n}.`,
    merci: 'Merci de votre visite, à bientôt au domaine.',
    // la remise sur toute la facture (Teddy, 29/11/2026 : « les remises globales se font avant de valider la facture / 5 10
    // 15 ; et s'il n'y a pas de remise, on n'a pas besoin de mettre dans remise ») : à gauche, au-dessus du total
    remise: 'Remise :',
    // (l'affichette du domaine, à côté de l'écran : le compte de la vente, écrit au crayon)
    compte: n => `Dans cette vente : ${n} bouteille${n > 1 ? 's' : ''} de vin.`,
    // le client tend ses billets (le jeu, au-dessus de l'écran) ; le rendu, que la caisse calcule
    tend: 'vous tend :', prendre: e => `Prendre les ${e} €`, pris: e => `${e} € perçus`, rendu: 'Rendu',
    // ce que l'ordinateur répond aux boutons qui ne servent pas ici
    offert: 'Rien d\'offert sur cette vente : le client paie ses bouteilles.',
    degustPasIci: 'Ce client achète ses bouteilles : le bouton Dégustation, c\'est pour les bouteilles ouvertes au bar.',
    // une facture validée ne se modifie pas (caisse-caveau, la loi de finances 2018 : « Aucune vente enregistrée ne peut
    // être modifiée ni supprimée a posteriori ») : on vérifie avant de valider
    validee: n => `La facture ${n} est validée : elle ne se modifie plus. Encaissez-la.`,
    avoir: 'Une facture validée ne se modifie pas : elle s\'annule par un avoir. Ici, rien à annuler : tout a été vérifié avant de valider.',
    multiple: 'Un seul règlement pour cette facture.',
    voir: 'Aucun règlement à annuler.',
    fermerJourJ: 'La caisse reste ouverte pendant les portes ouvertes : pour quitter, « Se lever », en bas à gauche.',
    rienAEncaisser: 'Rien à encaisser : c\'est une dégustation.',
    // le premier client, guidé touche par touche ; les suivants, il faut les écouter : l'aide revient dès qu'on se trompe
    // (la caisse ne laisse pas passer un mauvais produit, une mauvaise quantité, une remise oubliée ou en trop, le mauvais
    // règlement, les billets pas pris, le mauvais ticket)
    guide: {
      famille: (p, f) => `${p} : touchez la famille ${f}.`,
      retour: (p, f) => `${p} est dans la famille ${f} : la flèche rouge ramène aux familles.`,
      produit: p => `Touchez « ${p} ».`,
      quantite: q => `Quantité : ${q}, au pavé numérique.`,
      suivant: 'Touchez « Produit Suivant » : la ligne s\'ajoute, et l\'on choisit le produit suivant.',
      valider: sans => `${sans ? 'Pas de remise pour ce client (voir l\'affichette) : rien à toucher. ' : ''}Tout y est : touchez VALIDER. Une facture validée ne se modifie plus : on vérifie avant.`,
      remise: (taux, nom) => `Avant de valider, la remise sur toute la facture : ${nom}, ${taux} % (voir l'affichette). Touchez ${taux} %.`,
      sansRemise: taux => `Pas de remise pour ce client : touchez ${taux} % pour l'enlever.`,
      billets: e => `En espèces : le client vous tend ${e} €. Prenez ses billets (au-dessus de l'écran), le montant perçu se remplit.`,
      mode: (comment, touche) => `Règlement ${comment} : touchez ${touche}.`,
      comment: { especes: 'en espèces', cheque: 'par chèque', carte: 'par carte', sans: 'par carte, sans contact' },
      ticket: t => (t === 'mail' ? 'La facture par mail : touchez « Par mail ».' : t === 'a4' ? 'La facture en A4 : touchez « A4 ».' : 'Un ticket papier : touchez « Facturette ».'),
    },
    // la facture de dégustation, le lendemain des portes ouvertes (Teddy, 29/11/2026 : « sortir les bouteilles de
    // dégustation dans la caisse avec une seule facture en dégustation au domaine de toutes les bouteilles notées ») : le
    // bouton Dégustation de la capture ; ce qu'il fait n'est écrit nulle part : un choix du jeu, à valider par Teddy (la
    // facture au client « Dégustation au domaine », à 0,00 €, hors des ventes ; les bouteilles sortent, une seule fois)
    degust: {
      feuille: 'Feuille de dégustation du bar',
      date: d => `Portes ouvertes, ${d}`,
      ligne: 'Dégustation',
      rien: 'Pas de dégustation à sortir pour l\'instant.',
      bouton: 'La facture de dégustation : touchez « Dégustation », en bas à droite. La facture ira au client Dégustation au domaine.',
      dabord: 'D\'abord « Dégustation », en bas à droite : la facture va au client Dégustation au domaine.',
      enTrop: p => `${p} n'est pas sur la feuille de dégustation.`,
      deja: p => `${p} : déjà passé.`,
      quantite: (p, q) => `La feuille dit ${q} bouteille${q > 1 ? 's' : ''} de ${p}.`,
      manque: p => `Il manque ${p} : il est sur la feuille.`,
      remise: 'Pas de remise sur une dégustation.',
      a4: 'La facture de dégustation en A4 : elle se range avec la feuille du bar.',
      imprimer: 'Rien à encaisser. La facture en A4 : touchez « A4 », elle se range avec la feuille du bar.',
      faite: n => `Sorties sur la facture ${n}.`,
    },
    // le bilan du service, après le dixième client (caisse.js) : les chiffres, la médaille, le meilleur service gardé dans
    // le navigateur, ce que fait la caisse (sources en tête du bloc PORTES), de quoi faire mieux
    bilan: {
      titre: 'Le service de la caisse',
      tickets: 'Factures', ca: 'Chiffre d\'affaires TTC', remises: 'Remises accordées', corrections: 'Aides du jeu', temps: 'Temps de service',
      medailles: { or: 'Médaille d\'or', argent: 'Médaille d\'argent', bronze: 'Médaille de bronze' },
      // les médailles : l'or sans aide en 5 minutes au plus, l'argent avec 2 aides au plus en 8 minutes au plus
      seuils: { or: [0, 300], argent: [2, 480] },
      viser: { bronze: 'Pour l\'argent : 2 aides au plus, en moins de 8 minutes.', argent: 'Pour l\'or : aucune aide, en moins de 5 minutes.', or: 'Le service parfait. Et plus vite encore ?' },
      // les aides, par sorte (ce qu'il faut surveiller la prochaine fois)
      sortes: { produits: 'les produits', quantite: 'les quantités', remise: 'la remise', paiement: 'le règlement', especes: 'les espèces', ticket: 'le ticket' },
      aucune: 'aucune',
      record: 'Nouveau record !',
      premier: 'Votre premier service à la caisse : le record à battre.',
      avant: (m, c, t) => `Le précédent : ${m.toLowerCase()}, ${c} aide${c > 1 ? 's' : ''}, ${t}.`,
      meilleur: (m, c, t) => `Votre meilleur service : ${m.toLowerCase()}, ${c} aide${c > 1 ? 's' : ''}, ${t}.`,
      rejouer: 'Les commandes changent à chaque partie. La mission gagnée, « Rejouer la caisse » (dans l\'app Missions du téléphone, ou sur l\'accueil) vous remet au comptoir à 10 h, avec dix nouvelles commandes.',
      appris: 'Dans Vitisoft',
      lecons: [
        'Chaque vente sort du stock, met à jour la fiche client et alimente la compta : pas de carnet à ressaisir lundi.',
        'Caisse, stocks, clients et facturation sont le même logiciel : pas de ressaisie, pas d\'écart d\'inventaire.',
        'Le client connu remonte au moment de l\'encaissement, avec son historique et son tarif.',
        'Historique, catégorie tarifaire et fidélité : la fiche client s\'enrichit à chaque passage en caisse.',
        'Un bouton par moyen de paiement, le ticket ou la facture par mail : une caisse tactile pensée pour le rush du week-end.',
        'Une caisse conforme à la loi de finances 2018 : aucune vente enregistrée ne peut être modifiée ni supprimée après coup. On vérifie avant de valider.',
      ],
      marc: 'Laisser la caisse à Marc',
    },
  },
  // les statistiques des portes ouvertes (Vitisoft, Analyse > Statistiques)
  stats: {
    titre: d => `Portes ouvertes de Noël, ${d}`,
    caisse: 'La caisse',
    familles: 'Ventes par familles de produits',
    remises: (m, n) => `TTC, remises déduites : ${m} sur ${n} facture${n > 1 ? 's' : ''}.`,
    journee: 'La journée',
    campagne: 'La campagne',
    note: 'Les ventes des clients ciblés reviennent dans les statistiques de Vitisoft.',
    remercier: 'Remercier les clients',
    merciFait: n => `Merci envoyé à ${n} clients, par Brevo.`,
    // les tuiles, tirées des factures de la caisse (statistiques-pilotage : nombre de factures, panier moyen, ventes par
    // familles ; marketing-emailing : les ventes des clients ciblés) : celles de Marc comprises
    tuiles: { tickets: 'Factures', marc: n => `dont ${n} par Marc`, ca: 'Chiffre d\'affaires TTC', panier: 'Panier Moyen TTC', remises: 'Remises accordées',
      bouteilles: 'Bouteilles de vin', cibles: 'Clients ciblés venus acheter', fiches: 'Nouvelles fiches clients' },
  },
};

export const FIN = {
  sur: 'Fin de la mission 1',
  titre: 'C\'est ça, Tournée générale.',
  // (31/12/2026 : la carte dit de qui sont les outils, ce qu'ils ont apporté dans la mission (« sans ressaisie » : BUREAU,
  // plus haut), et mène à la page du bureau, la source de ses textes)
  texte: 'Le bureau dans la poche pour vendre et livrer, Vitisoft au domaine pour les règlements, les factures et la DRM : deux outils de Solumatic, comme ce jeu. Les commandes signées par vos clients sont arrivées dans Vitisoft sans ressaisie. Il est tard : rentrez dormir, la journée de traitement vous attend au réveil.',
  // (la tournée finie en journée, le lendemain matin d'une nuit dormie : main.js finDemo)
  // (la tournée finie un matin, après une nuit : la journée de traitement commence tout de suite ; main.js finDemo)
  texteMatin: 'Le bureau dans la poche pour vendre et livrer, Vitisoft au domaine pour les règlements, les factures et la DRM : deux outils de Solumatic, comme ce jeu. Les commandes signées par vos clients sont arrivées dans Vitisoft sans ressaisie. La tournée a débordé sur la matinée : la journée de traitement commence ce matin, Claire vous écrit.',
  texteJour: 'Le bureau dans la poche pour vendre et livrer, Vitisoft au domaine pour les règlements, les factures et la DRM : deux outils de Solumatic, comme ce jeu. Les commandes signées par vos clients sont arrivées dans Vitisoft sans ressaisie. La journée de traitement, c\'est demain : rentrez dormir, elle vous attend au réveil.',
  h: 'La suite',
  suite: [
    'Mission 2 : la journée de traitement, avec Soluphyto',
    'Mission 3 : l\'habillage, avec Viticode et ses QR codes nutritionnels',
    'Mission 4 : les portes ouvertes, avec Vitisoft, Brevo et la caisse',
    // (règle de vérité : ce que fait Vitisoft, CLAUDE.md : il génère DAE et DAES sur Gamma 2 ; la mission 5 le montre)
    'Mission 5 : le vin en vrac, avec la facture et le DAE générés dans Vitisoft, sur Gamma 2',
    'Mission 6 : la mise en bouteille, avec le stock suivi dans Vitisoft',
  ],
  cta: 'Découvrir Le bureau sur vitisoft.fr', url: URL_BUREAU, fond: 'var(--vitisoft)',
  bouton: 'Continuer',
};

/* ---------------------------------------------------------------- mission 2 : la journée de traitement
   Ce que fait Soluphyto, d'après la page de prévente (LP de Teddy du 19/11/2026, reprise sur vitisoft.fr :
   src/data/registre-phyto-demo.ts et registre-phyto.ts, lus le 23/11/2026) : un traitement se note sur place, dans la
   vigne ; on coche les parcelles traitées, le produit et la dose ; le stade est repris du dernier traitement ; la cible ;
   pas de réseau : noté, puis envoyé quand ça capte ; chaque ligne dit qui a saisi, et quand ; l'ETA ou la CUMA saisit
   chez vous ; une erreur se corrige avec motif, rien n'est effacé ; en cas de contrôle : PDF, format officiel et fiche
   Stat'Phyto. Parcelles retrouvées depuis le fichier Telepac. Sur téléphone, tablette et ordinateur, avec le même
   compte : au chai ou au bureau, le registre sur grand écran, on peut y saisir aussi, et l'exporter (vitisoft.fr :
   src/pages/registre-phytosanitaire.astro, lu le 28/11/2026 ; dans le jeu, le portable du bureau du chai, pc.js ;
   Teddy, 28/11/2026 : « accessible et utilisable depuis l'ordinateur aussi, dans toutes les missions »). Aucune promesse de conformité (jamais « en règle ») :
   l'application enregistre, le contenu du registre reste sous la responsabilité de l'exploitant. Le registre devient
   numérique le 1er janvier 2027 (fiche de faits). La mission se passe le lendemain de la tournée de Noël (Teddy,
   24/11/2026), le mercredi 9 décembre si la tournée a fini le soir même (la date suit les jours du jeu : outils.js,
   dateJeu) : aucune année n'est affichée dans l'appli ; avant le 1er janvier 2027
   (EN_PREVENTE), chaque écran dit « aperçu, données fictives, ouverture le 1er janvier 2027 ».
   Le traitement du jour : un passage d'hiver de bouillie bordelaise seule, présenté comme réduisant le mildiou qui passe
   l'hiver (choix de Teddy, 24/11/2026 ; pratique trouvée seulement sur un site de jardinage, aucune source viticole). La
   bouillie bordelaise et le soufre mouillable sont utilisables en agriculture biologique. Doses, parcelles, noms : fictifs. */
export const TRAITEMENT = {
  // (la date du jour : outils.js dateJeu, forme longue pour le téléphone, courte pour le registre)
  // les parcelles du domaine dans le registre (i : leur place dans PARCELLES, monde.js), celles du jour d'abord
  parcelles: [
    { id: 'perrieres', nom: 'Les Perrières', cep: 'Chenin', i: 0, jour: true, reseau: true },
    { id: 'clos', nom: 'Le Clos', cep: 'Cabernet franc', i: 1, jour: true, reseau: true },
    { id: 'grandschamps', nom: 'Les Grands Champs', cep: 'Cabernet franc', i: 6, jour: true, reseau: false },
    { id: 'croix', nom: 'La Croix', cep: 'Chenin', i: 2 },
    { id: 'garenne', nom: 'La Garenne', cep: 'Cabernet franc', i: 5 },
    { id: 'basvignes', nom: 'Le Bas des Vignes', cep: 'Chenin', i: 4 },
  ],
  // les produits de l'armoire, et ce qu'il faut (dose) ; cuve : ce qui va dans la cuve aujourd'hui (la bouillie seule) ;
  // un fongicide de synthèse que le domaine, en bio, n'utilise pas
  produits: [
    { id: 'cuivre', nom: 'Bouillie bordelaise', sous: 'Cuivre · utilisable en bio', dose: 1.5, pas: 0.5, unite: 'kg/ha', bio: true, cuve: true },
    { id: 'soufre', nom: 'Soufre mouillable', sous: 'Soufre · utilisable en bio', dose: 5, pas: 1, unite: 'kg/ha', bio: true, cuve: false },
    { id: 'synthese', nom: 'Fongicide de synthèse', sous: 'Non utilisable en bio', dose: 0, pas: 0.5, unite: 'kg/ha', bio: false },
  ],
  cibles: ['Mildiou', 'Oïdium', 'Black-rot', 'Botrytis'], ciblesDuJour: ['Mildiou'],
  stade: 'Chute des feuilles', stadeDe: 'repris du traitement du 2 décembre',
  // le registre de la campagne avant ce matin (données fictives) ; « par » : qui a saisi
  avant: [
    { quand: '2 décembre · 8 h 40', parcelles: ['La Croix', 'La Garenne', 'Le Bas des Vignes'], produits: ['Bouillie bordelaise · 1,5 kg/ha'], cibles: ['Mildiou'], stade: 'Chute des feuilles', par: 'ETA des Coteaux, le 2 décembre à 11 h 15' },
    { quand: '29 juillet · 7 h 30', parcelles: ['Les Perrières', 'Le Clos', 'Les Grands Champs', 'La Croix'], produits: ['Bouillie bordelaise · 1,5 kg/ha', 'Soufre mouillable · 5 kg/ha'], cibles: ['Mildiou', 'Oïdium'], stade: 'Fermeture de la grappe', par: 'vous, le 29 juillet à 9 h 05' },
  ],
  message: {
    de: 'Claire, conseillère viticole', apercu: 'Le passage d\'hiver, aujourd\'hui...',
    // (sec : le jour de la semaine jusqu'où il fait sec, deux jours après aujourd'hui : telephone.js)
    fil: sec => [
      `Bonjour ! Les feuilles tombent et il fait sec jusqu'à ${sec} : c'est le bon jour pour votre passage d'hiver.`,
      'Bouillie bordelaise seule, à 1,5 kg/ha, pour réduire le mildiou qui passe l\'hiver. Pas de soufre cette fois.',
      'L\'ETA a fait vos trois autres parcelles le 2 : il reste Les Perrières, Le Clos et Les Grands Champs. Notez chaque parcelle dans Soluphyto dès qu\'elle est traitée.',
    ],
  },
  // (le téléphone : touché en bas à droite de l'écran, ou la touche T au clavier)
  objectifs: {
    message: t => `Lisez le message de Claire : téléphone (${t ? 'en bas à droite' : 'touche T'}), appli Messages`,
    enjambeur: 'Montez dans l\'enjambeur : le pulvérisateur y est installé',
    aire: 'En enjambeur, à l\'aire de remplissage : préparez la bouillie',
    // une parcelle à la fois : n sur 3 ; pc, son avancement
    traiter: (nom, n, pc) => pc ? `Traitez ${nom} : ${pc} %` : `En enjambeur, traitez ${nom} (parcelle ${n} sur 3)`,
    noter: (noms, t) => `Notez ${noms} dans Soluphyto (téléphone, ${t ? 'en bas à droite' : 'touche T'} ; ou l'ordinateur du bureau du chai)`,
    noterIci: (noms, t) => `Sans réseau, notez quand même ${noms} : Soluphyto (téléphone, ${t ? 'en bas à droite' : 'touche T'})`,
    envoyer: 'Remontez vers la route : la saisie partira toute seule quand ça capte',
    fin: 'Journée de traitement finie',
    dodo: 'Rentrez dormir : demain, l\'habillage du Clos 2025',
  },
  dialogues: {
    reveil: date => [{ qui: '', txt: `${majuscule(date)}, le lendemain de la tournée.` }, { qui: '', txt: 'Un message de Claire, la conseillère viticole.' }],
    // (31/12/2026) la tournée finie le matin, après une nuit : la journée de traitement commence ce matin même
    reveilMatin: date => [{ qui: '', txt: `${majuscule(date)}. La tournée est bouclée : place à la vigne.` }, { qui: '', txt: 'Un message de Claire, la conseillère viticole.' }],
    luMessage: [{ qui: '', txt: 'La bouillie bordelaise, c\'est du cuivre : utilisable en bio. Le pulvérisateur est sur l\'enjambeur.' }],
    pasEnjambeur: [{ qui: '', txt: 'On pulvérise avec l\'enjambeur : c\'est lui qui porte le pulvérisateur.' }],
    remplir: [{ qui: '', txt: 'De l\'eau et la bouillie bordelaise : les cuves sont prêtes.' }, { qui: '', txt: 'Elles suffisent pour les trois parcelles.' }],
    guidage: tactile => [{ qui: '', txt: tactile ? 'Engagez l\'enjambeur dans un rang : doigt posé, il y va tout seul.' : 'Engagez l\'enjambeur dans un rang : flèche du haut seule, il y va tout seul.' }],
    engage: tactile => [{ qui: '', txt: tactile ? 'Engagé : l\'enjambeur fait toute la parcelle tout seul. Je ne gère que l\'avance, doigt posé.' : 'Engagé : l\'enjambeur fait toute la parcelle tout seul. Je ne gère que l\'avance, flèche du haut.' }],
    // une parcelle finie : on la note tout de suite, avant la suivante (une saisie par parcelle ; Teddy, 26/11/2026)
    parcelleFinie: (nom, t) => [
      { qui: '', txt: `${nom} : traitée. Avant la suivante, je la note dans le registre.` },
      { qui: '', txt: `Le téléphone (${t ? 'en bas à droite' : 'touche T'}), l'appli Soluphyto : une saisie pour cette parcelle.` },
    ],
    sansReseau: (nom, t) => [
      { qui: '', txt: `${nom} : traitée. Ici, pas de réseau.` },
      { qui: '', txt: `Je la note quand même, tout de suite : Soluphyto (${t ? 'le téléphone, en bas à droite' : 'touche T'}). La saisie partira quand ça captera.` },
    ],
    note: suivante => [{ qui: '', txt: `Noté et envoyé. Direction ${suivante}, en enjambeur.` }],
    noteAttente: [{ qui: '', txt: 'Noté sur le téléphone, sans réseau : la saisie partira toute seule quand ça captera.' }, { qui: '', txt: 'Je remonte vers la route.' }],
    dAbord: noms => [{ qui: '', txt: `D'abord, je note ${noms} dans Soluphyto : une saisie par parcelle.` }],
    envoye: [{ qui: '', txt: 'Ça capte : la saisie des Grands Champs est partie toute seule.' }],
    fin: [{ qui: '', txt: 'Trois parcelles traitées en bio, et tout est noté dans le registre.' }],
    pasPrete: [{ qui: '', txt: 'La bouillie n\'est pas prête : d\'abord l\'aire de remplissage.' }],
  },
  app: {
    nouveau: 'Noter un traitement',
    parcelles: 'Parcelles traitées', parcellesNote: 'Retrouvées depuis votre fichier Telepac.',
    produits: 'Produit et dose', stade: 'Stade', cible: 'Cible', recap: 'Vérifier',
    enregistrer: 'Enregistrer', enregistre: 'Enregistré', horsReseau: 'Pas de réseau : noté, envoyé quand ça capte.',
    attente: 'En attente d\'envoi', envoye: 'Envoyé',
    registre: 'Cette campagne', registreNote: 'Chaque ligne dit qui a saisi, et quand.',
    exporter: 'Exporter pour un contrôle', exportNote: 'PDF, format officiel et fiche Stat\'Phyto.', exportOk: 'Export prêt.',
    apercu: 'Aperçu de l\'application, données fictives. Ouverture le 1er janvier 2027.',
    apercuApres: 'Démonstration, données fictives.', // (31/12/2026 : l'histoire se passe en décembre 2026, l'appli ouverte depuis)
    // ce que le téléphone rappelle quand la saisie ne correspond pas à ce qui a été fait
    pasTraitee: (noms, n) => `${noms} : pas encore traitée${n > 1 ? 's' : ''} aujourd'hui.`,
    aucune: 'Cochez les parcelles traitées.',
    pasBio: 'Le domaine est en bio : pas de fongicide de synthèse.',
    pasCuve: p => `${p} : pas dans la cuve aujourd'hui.`,
    dose: (p, d) => `${p} : la dose de la cuve, ${d}.`,
    manque: 'Il manque le produit de la cuve : la bouillie bordelaise.',
    cibleJour: 'La cible : ce que dit Claire, le mildiou.',
    deja: (noms, n) => `${noms} : déjà noté${n > 1 ? 'es' : 'e'} aujourd'hui.`,
    // la notification sur l'écran d'accueil du téléphone, une parcelle traitée
    notif: nom => `${nom} traitée : à noter`,
    // les consignes dans les écrans de l'appli (c'est le jeu qui parle, pas l'appli) : quoi toucher, à chaque étape
    guide: {
      avant: 'Traitez d\'abord une parcelle : la saisie se fait juste après, une par parcelle.',
      accueil: noms => `${noms} : touchez « Noter un traitement ».`,
      parcelles: (noms, n) => `Cochez ${noms} : ${n > 1 ? 'les parcelles' : 'la parcelle'} que vous venez de traiter. Une saisie par parcelle.`,
      produits: (nom, dose) => `Dans la cuve, la ${nom} seule, à ${dose} (le message de Claire) : montez sa dose avec +.`,
      stade: 'Le stade est repris du dernier traitement : rien à changer.',
      cible: 'La cible, d\'après le message de Claire : le mildiou.',
      recap: 'Tout est juste : enregistrez.',
      recapSans: 'Pas de réseau ici : enregistrez quand même. La saisie reste sur le téléphone et partira toute seule quand ça captera.',
      suite: nom => `Noté. Fermez le téléphone : direction ${nom}, en enjambeur.`,
      suiteOrdi: nom => `Noté. Levez-vous du portable : direction ${nom}, en enjambeur.`,
      attente: 'Noté sans réseau. Fermez le téléphone et remontez vers la route : la saisie partira toute seule.',
    },
    attenteNote: n => `${n} saisie${n > 1 ? 's' : ''} en attente : envoyée${n > 1 ? 's' : ''} dès que ça capte.`,
  },
  bannieres: {
    titre: date => [majuscule(date), 'Mission 2 : la journée de traitement'],
    prete: ['Bouillie prête', 'Bouillie bordelaise 1,5 kg/ha'],
    traitee: nom => ['Parcelle traitée', nom],
    note: n => ['Traitement noté', `${n} parcelle${n > 1 ? 's' : ''} dans le registre`],
    attente: ['Noté sans réseau', 'Envoyé quand ça capte'],
    envoye: ['Envoyé', 'Le registre est à jour'],
    fin: ['Journée de traitement finie', '3 parcelles traitées, tout est noté dans le registre'],
  },
  finCarte: {
    sur: 'Fin de la mission 2',
    titre: 'C\'est ça, Soluphyto.',
    // (31/12/2026 : ce que l'appli a apporté, au passé, avec ce qu'on vient de vivre : les Grands Champs sont sans réseau ;
    // « rien à recopier » : la page de prévente, « plus de bon papier à recopier »)
    texte: 'Rien à recopier ce soir : le traitement s\'est noté sur place, dans la vigne, sur le téléphone. Aux Grands Champs, sans réseau, il a été noté, puis il est parti quand ça a capté. Rentrez dormir : demain, l\'habillage du Clos 2025.',
    h: 'Dans l\'application',
    suite: [
      'Vous cochez les parcelles traitées, le produit et la dose',
      'Le stade, repris du dernier traitement',
      'Chaque ligne dit qui a saisi, et quand ; votre ETA ou CUMA saisit chez vous',
      'Une erreur de saisie se corrige avec un motif : rien n\'est effacé',
      'En cas de contrôle : PDF, format officiel et fiche Stat\'Phyto',
      'Sur téléphone, tablette et ordinateur, avec le même compte',
    ],
    bouton: 'Continuer',
  },
};

/* ---------------------------------------------------------------- mission 3 : l'habillage, avec Viticode
   Ce que fait Viticode, d'après viticode.fr (la page d'accueil, ses captures d'écran et la fiche produit d'exemple, lues
   le 24/11/2026) : un site, où l'on se connecte depuis le navigateur de l'ordinateur comme du téléphone (dans le jeu,
   aussi sur le portable du bureau du chai, pc.js ; Teddy, 28/11/2026) ; gratuit, nombre de fiches produit illimité ; la fiche produit (nom du produit, 50 caractères au plus ;
   description ; degré d'alcool ; millésime ; appellation ; lot ; couleur : rouge, blanc, rosé, orange, jaune, aucune) ;
   les ingrédients par catégorie, préchargés (on peut ajouter les siens), ingrédients bio et allergènes ; la déclaration
   nutritionnelle pour 100 ml, la calculatrice de l'énergie (« Calculer mon énergie »), les valeurs à zéro affichées
   comme quantités négligeables ; la consommation responsable (pictogrammes, message) ; une fois la fiche publiée, son QR
   code unique (« Scanner ce QR code avec votre mobile... », Télécharger, Copier) ; la personnalisation du QR code
   (paramétrage du domaine, format Svg, Pdf ou Png, bordures, couleurs ; titre des sections, pied de page de la valeur
   énergétique), à télécharger pour l'imprimeur ; côté consommateur, après le scan : « Avez-vous plus de 18 ans ? »,
   puis la fiche dans sa langue (24 langues européennes) : couleur, alcool, millésime, appellation, ingrédients et
   allergènes, déclaration nutritionnelle, labels (Bio...), consommation responsable ; fiches stockées sans limite de
   temps, aucune donnée collectée sur les consommateurs qui les visitent. « Testez-moi ! » : sous le QR code d'exemple.
   Les catégories et ingrédients de la liste du jeu : un extrait, d'après le règlement délégué (UE) 2019/934 (cité par
   vitisoft.fr) et la fiche d'exemple ; la base préchargée de Viticode n'est pas recopiée.
   La loi : règlement (UE) 2021/2117 (article 119 du règlement 1308/2013 modifié, §4 et §5, lu sur EUR-Lex le
   24/11/2026) : sur l'étiquette, la déclaration nutritionnelle peut se limiter à la valeur énergétique (« E »), la
   déclaration complète et la liste des ingrédients étant fournies par voie électronique, sans information commerciale
   ni collecte de données d'utilisateur ; les allergènes restent sur l'étiquette. Fiche de faits : vins produits depuis
   le 8 décembre 2023 ; QR code possible avec la mention « ingrédients ». C'est l'information qui est obligatoire, pas le
   QR code. L'énergie : coefficients de l'annexe XIV du règlement (UE) 1169/2011 (lu le 24/11/2026) : alcool 29 kJ/g et
   7 kcal/g, glucides 17 kJ/g et 4 kcal/g ; l'éthanol pèse 0,789 g/ml. « 3 500 comptes Viticode » : la page de prévente
   du registre (fiche de faits), jamais additionné aux domaines de Vitisoft.
   La mission (Teddy, 24/11/2026) : un échantillon chez l'œnologue, qui donne les valeurs ; la fiche et le QR code dans
   Viticode, testés sur le téléphone ; l'étiquette envoyée à l'imprimeur-étiqueteur ; les bouteilles tirées-bouchées à
   son entrepôt, pour l'habillage ; puis (Teddy, 24/11/2026) de grosses quantités : six palox sur une remorque, que seul
   le tracteur tire ; puis (Teddy, 25/11/2026) l'échantillon pris au chai, la remorque préparée par un salarié pendant
   qu'on est au labo (il aide à l'atteler), l'imprimerie dans une petite zone d'activités hors du village, son message
   une nuit après (ou six heures), la remorque à aller rechercher et à poser au chai ; puis (Teddy, 12/12/2026) les palox
   rangés au chai, l'intervention d'habillage dans Vitisoft (interv, ses sources) ; puis (Teddy, 13/12/2026) le DAE des
   palox dans Gamma 2, à l'aller et au retour (dae, ses sources). Le lendemain de la journée de
   traitement : jeudi 10 décembre quand chaque mission a tenu dans sa journée (la date suit les jours du jeu : outils.js,
   dateJeu) ; le message de l'imprimerie, le lendemain matin. Les professionnels ne travaillent pas la nuit (Teddy,
   26/11/2026 ; outils.js, HORAIRES) : le labo, Marc, l'imprimerie fermés, ce qui a besoin d'eux attend le matin. Le BAT (bon à tirer) :
   l'épreuve que l'imprimeur fait valider avant d'imprimer. Cuvée, analyse, lot, noms : fictifs. */
export const HABILLAGE = {
  // la cuvée à habiller et son analyse (le bulletin du labo) : degré en % vol, le reste pour 100 ml ; so2 en mg/L
  vin: { nom: 'Le Clos 2025', cuvee: 'Le Clos', millesime: '2025', couleur: 'rouge', appellation: 'Anjou', lot: 'L25CL1', degre: 12.5, glucides: 0.8, sucres: 0.2, so2: 64 },
  domaine: D.nom,
  // Viticode : les couleurs de la fiche, les catégories d'ingrédients et leurs ingrédients (un extrait), les langues
  couleurs: ['Rouge', 'Blanc', 'Rosé', 'Orange', 'Jaune', 'Aucune'],
  categories: [
    { id: 'principaux', nom: 'Ingrédients principaux', ingredients: [{ id: 'raisins', nom: 'Raisins' }, { id: 'mout', nom: 'Moût de raisin concentré' }] },
    { id: 'conservateurs', nom: 'Conservateurs et antioxydants', ingredients: [{ id: 'sulfites', nom: 'Sulfites', allergene: true }, { id: 'ascorbique', nom: 'Acide ascorbique' }, { id: 'sorbate', nom: 'Sorbate de potassium' }] },
    { id: 'stabilisateurs', nom: 'Agents stabilisateurs', ingredients: [{ id: 'citrique', nom: 'Acide citrique' }, { id: 'gomme', nom: 'Gomme arabique' }] },
    { id: 'acidite', nom: 'Régulateurs d\'acidité', ingredients: [{ id: 'tartrique', nom: 'Acide tartrique' }, { id: 'malique', nom: 'Acide malique' }] },
  ],
  // ce qu'il y a dans le vin (dit par l'œnologue) : raisins bio, et le soufre ajouté à la mise en bouteille
  ingredients: ['raisins', 'sulfites'],
  fichier: 'QR code Le Clos 2025.svg',
  imprimerie: 'Imprimerie Saint-Vincent', oeno: 'Hélène', etiqueteur: 'Julien', salarie: 'Marc',
  messages: {
    imprimerie: {
      de: 'Imprimerie Saint-Vincent', apercu: 'L\'habillage du Clos, c\'est aujourd\'hui...',
      fil: [
        'Bonjour ! L\'habillage du Clos 2025, c\'est aujourd\'hui : la ligne est libre cet après-midi.',
        'Il me manque le fichier de la contre-étiquette : le QR code des ingrédients et de la déclaration nutritionnelle.',
        // (le DAE : l'imprimerie est entrepositaire agréé, les palox y voyagent en suspension de droits ; dae, plus bas)
        'Envoyez-le-moi, puis amenez-moi les six palox à l\'entrepôt, sur la remorque, dans la zone d\'activités, à la sortie du bourg, avec son DAE : je suis entrepositaire agréé.',
      ],
      recu: 'Bien reçu ! Voici le BAT (bon à tirer) de la contre-étiquette :',
      accord: 'Bon pour accord !',
      imprime: 'C\'est parti, j\'imprime. Amenez-moi les six palox à l\'entrepôt, avec leur DAE : la ligne d\'habillage vous attend.',
      // le message d'après l'habillage : la photo d'une bouteille habillée, et le lien de sa fiche (Julien l'a scannée)
      termine: 'C\'est fini : les six palox du Clos 2025 sont habillés.',
      // (le DAE du retour : c'est l'imprimerie qui l'émet, la solution « à privilégier » ; on l'apure au chai : dae, plus bas)
      termineFil: ['C\'est fini : les six palox du Clos 2025 sont habillés. Capsule, étiquette, et la contre-étiquette avec votre QR code.', 'J\'ai scanné une bouteille, la fiche s\'ouvre bien :',
        'J\'ai émis le DAE du retour dans Gamma 2 : à l\'arrivée, vous l\'apurez.', 'Les palox sont rechargés sur la remorque, tournée vers la sortie. Passez la prendre avec le tracteur, je vous aide à l\'atteler. Julien'],
    },
    labo: {
      de: 'Laboratoire d\'œnologie', apercu: 'Le bulletin d\'analyse du Clos 2025...',
      intro: 'Bonjour, voici le bulletin d\'analyse du Clos 2025, rouge.',
      fin: 'Ingrédients : raisins (bio) et sulfites, rien d\'autre n\'a été ajouté. Bon habillage ! Hélène', // (31/12/2026 : pas « Bonne mise en bouteille », le Clos 2025 est déjà en bouteille, tiré-bouché)
    },
  },
  // le bulletin d'analyse : les lignes affichées dans Messages (pour 100 ml, sauf mention)
  bulletin: v => [
    ['Titre alcoométrique', `${String(v.degre).replace('.', ',')} % vol`],
    ['Glucides', `${String(v.glucides).replace('.', ',')} g / 100 ml`],
    ['dont sucres', `${String(v.sucres).replace('.', ',')} g / 100 ml`],
    ['Matières grasses, acides gras saturés, protéines, sel', 'négligeables'],
    ['SO2 total', `${v.so2} mg/L`],
  ],
  objectifs: {
    message: 'Lisez le message de l\'imprimerie (Messages)',
    echantillon: 'Au chai, à pied : prenez une bouteille du Clos dans le carton ouvert, l\'échantillon pour le labo',
    labo: 'Apportez l\'échantillon au labo d\'œnologie, dans le bourg',
    retour: 'Rentrez au domaine : Marc sort la remorque',
    tracteur: 'Prenez le tracteur : lui seul tire la remorque de palox',
    atteler: 'En tracteur, arrêtez-vous devant le timon de la remorque : Marc vous aide à atteler',
    // (les Caves du domaine : le dépôt de la falaise, où dorment les palox ; souterrain.js)
    caves: 'Allez chercher les six palox du Clos, en élevage aux Caves du domaine : le pont des Mariniers, puis le grand portail du quai des Troglodytes',
    cavesDedans: 'Avancez jusqu\'au dépôt des Caves : Sabine charge les six palox',
    analyse: 'Le labo analyse le vin : le bulletin arrive sur votre téléphone',
    fiche: 'Viticode : créez la fiche du Clos 2025 avec le bulletin du labo',
    tester: 'Viticode : testez la fiche, « Testez-moi ! »',
    telecharger: 'Viticode : téléchargez le QR code pour l\'imprimeur',
    envoyer: 'Envoyez le QR code à l\'imprimerie',
    bat: 'Messages : validez le BAT de l\'imprimerie',
    entrepot: 'Emmenez les six palox à l\'imprimerie, dans la zone d\'activités après le bourg',
    dechargement: 'Julien rentre les palox au chariot élévateur. Rien ne vous retient ici : l\'habillage prend six heures',
    attente: 'L\'habillage prend six heures : rentrez dormir au domaine, l\'imprimerie vous écrira',
    attenteJour: h => `L'habillage prend six heures : l'imprimerie vous écrit vers ${h}. Patientez loin de l'entrepôt (au domaine, au bourg), ou rentrez dormir`,
    reprendreTracteur: 'Prenez le tracteur et allez chercher la remorque à l\'imprimerie',
    reprendre: 'Allez chercher la remorque à l\'imprimerie : arrêtez-vous à l\'entrée de la cour',
    chai: 'Ramenez la remorque au chai, et dételez-la dans la cour',
    marc: 'Marc rentre les palox au chai, avec le transpalette',
    marcApurer: 'Marc rentre les palox au chai. Pendant ce temps, au bureau du chai : accusez réception du DAE de l\'imprimerie dans Gamma 2',
    // (le DAE des palox dans Gamma 2, au portable du bureau du chai : avant de partir, puis au retour ; dae, plus bas)
    dae: 'Le DAE des palox pour l\'imprimerie : au bureau du chai, dans Gamma 2, sur le portable',
    daeRetour: 'Rentrez au domaine : Marc sort la remorque. Le DAE des palox se fait au bureau du chai, dans Gamma 2',
    daePC: 'Gamma 2 : Créer DAE, Saisir DAE, le DAE des six palox pour l\'imprimerie',
    daeAttelee: 'Pas de départ sans DAE : au bureau du chai, dans Gamma 2, sur le portable',
    apurer: 'Au bureau du chai, sur le portable : accusez réception du DAE de l\'imprimerie dans Gamma 2, puis notez l\'habillage dans Vitisoft',
    apurerPC: 'Gamma 2 : DAE reçus, accusez réception du DAE de l\'imprimerie',
    // (les palox rangés au chai, le DAE apuré : l'intervention d'habillage dans Vitisoft ; interv, plus bas)
    interv: 'Au bureau du chai, notez l\'habillage dans Vitisoft, sur le portable',
    intervPC: 'Vitisoft : Produits / Gestion des stocks / Interventions, Ajouter Intervention',
    finPC: 'L\'habillage est noté dans Vitisoft : levez-vous du portable',
    fin: 'Le Clos 2025 est habillé',
    // la nuit (outils.js : HORAIRES) : ce qui attend un professionnel fermé, quand rien ne reste à faire seul
    nuit: {
      labo: 'Il fait nuit : le labo d\'œnologie est fermé. Rentrez dormir, vous y porterez l\'échantillon demain matin',
      bulletin: 'Le labo est fermé : le bulletin arrivera demain matin. Rentrez dormir',
      bat: 'L\'imprimerie est fermée : le BAT arrivera demain matin. Rentrez dormir',
      marc: 'Il fait nuit : Marc est rentré chez lui. Rentrez dormir, il vous aidera à atteler demain matin',
      imprimerie: 'Il fait nuit : l\'imprimerie est fermée. Rentrez dormir, vous y emmènerez la remorque demain matin',
      caves: 'Il fait nuit : les Caves du domaine sont fermées. Rentrez dormir, vous y chargerez les palox demain matin',
      reprendre: 'Il fait nuit : l\'imprimerie est fermée. Rentrez dormir, vous reprendrez la remorque demain matin',
      chai: 'Il fait nuit : Marc est rentré chez lui. Rentrez dormir, vous poserez la remorque au chai demain matin',
    },
  },
  dialogues: {
    reveil: date => [{ qui: '', txt: `${majuscule(date)}. Aujourd'hui, on habille le Clos 2025 : six palox.` }, { qui: '', txt: 'Un message de l\'imprimerie.' }],
    luMessage: [{ qui: '', txt: 'Pour le QR code, il me faut les valeurs du labo : un échantillon à l\'œnologue d\'abord.' }, { qui: '', txt: 'Il y a un carton du Clos ouvert dans le chai. Pendant ce temps, Marc sortira la remorque : les six palox sont en élevage dans nos Caves, sous le coteau, de l\'autre côté de la Loire.' }],
    echantillon: [{ qui: '', txt: 'Une bouteille du Clos : l\'échantillon pour le labo. Direction le bourg.' }],
    apresLabo: [{ qui: '', txt: 'Le bulletin arrivera sur le téléphone. Je rentre au domaine : la remorque doit être prête.' }],
    prete: [{ qui: 'Marc', txt: 'La remorque est sortie, vide, au bord de l\'allée. Les six palox du Clos ont fini leur élevage aux Caves.' }, { qui: 'Marc', txt: 'Viens avec le tracteur, je t\'aide à l\'atteler.' }],
    preteTracteur: [{ qui: 'Marc', txt: 'La remorque est sortie, vide, au bord de l\'allée. Les six palox du Clos ont fini leur élevage aux Caves.' }, { qui: 'Marc', txt: 'Arrête-toi devant le timon, je te guide.' }],
    // (le DAE pas encore émis : Marc le rappelle)
    preteDae: [{ qui: 'Marc', txt: 'La remorque est sortie, vide, au bord de l\'allée. Les six palox du Clos ont fini leur élevage aux Caves.' }, { qui: 'Marc', txt: 'Fais le DAE pour l\'imprimerie au bureau, puis viens avec le tracteur : je t\'aide à atteler.' }],
    preteTracteurDae: [{ qui: 'Marc', txt: 'La remorque est sortie, vide, au bord de l\'allée. Les six palox du Clos ont fini leur élevage aux Caves.' }, { qui: 'Marc', txt: 'Arrête-toi devant le timon, je te guide. Et pense au DAE : on ne part pas chercher les palox sans lui.' }],
    pasTracteur: [{ qui: '', txt: 'Six palox, c\'est trop lourd : il faut le tracteur pour tirer la remorque.' }],
    pasTracteurRetour: [{ qui: 'Julien', txt: 'Bonjour ! Pour la remorque, il faut le tracteur.' }],
    timon: [{ qui: 'Marc', txt: 'Arrête-toi juste devant le timon, dans son axe.' }],
    marcAide: [{ qui: 'Marc', txt: 'Recule doucement... Stop ! Je lève la béquille et je mets la goupille.' }],
    attelee: [{ qui: 'Marc', txt: 'C\'est attelé ! Bonne route.' }, { qui: '', txt: 'Le bulletin est arrivé : la fiche Viticode, puis les palox à charger aux Caves.' }],
    atteleeAvant: [{ qui: 'Marc', txt: 'C\'est attelé ! Bonne route.' }, { qui: '', txt: 'J\'attends le bulletin du labo pour la fiche Viticode.' }],
    versEntrepot: [{ qui: 'Marc', txt: 'C\'est attelé ! Bonne route.' }, { qui: '', txt: 'Direction l\'imprimerie, dans la zone d\'activités après le bourg.' }],
    // aux Caves du domaine (le dépôt dans la falaise ; Sabine y tient le quai et le chariot) : on y charge les six palox
    versCaves: [{ qui: 'Marc', txt: 'C\'est attelé ! Bonne route.' }, { qui: '', txt: 'Direction les Caves du domaine : le pont des Mariniers, puis le quai des Troglodytes, au pied de la falaise.' }, { qui: '', txt: 'C\'est là-bas que nos bouteilles vieillissent, avant d\'être habillées : une fois tiré, le vin n\'a pas fini de se faire.' }],
    batOkCaves: [{ qui: '', txt: 'Les palox maintenant : aux Caves du domaine, de l\'autre côté du pont des Mariniers.' }],
    batOkEntrepot: [{ qui: '', txt: 'Les palox sont sur la remorque : direction l\'imprimerie, dans la zone d\'activités après le bourg.' }],
    caves: [{ qui: 'Sabine', txt: 'Ah, le Clos 2025 ! Ne bouge pas du volant, je prends le chariot.' }, { qui: 'Sabine', txt: 'Six palox, bouteilles nues. Leur élevage est fini, ils sont prêts à être habillés.' },
      // (l'élevage en bouteille ; Teddy, 27/12/2026 : « tu expliques bien que les bouteilles sont en élevage ». Sources : le cahier des
      // charges du Crémant de Loire, 9 mois au moins sur lies (bulletin officiel du ministère de l'agriculture) ; 12 degrés toute
      // l'année dans les caves de tuffeau : ackerman.fr, langlois-cremantdeloire.fr ; la craie de Champagne : ruinart.com. Aucun
      // chiffre d'hygrométrie : les sources ne s'accordent pas)
      { qui: 'Sabine', txt: 'Ici, la roche fait tout le travail : autour de 12 degrés, été comme hiver. Le vin vieillit doucement, sans coup de chaud.' },
      { qui: 'Sabine', txt: 'L\'air est humide, alors les bouchons ne sèchent pas. Et dans le noir, sans secousse, rien ne dérange le vin.' },
      { qui: 'Sabine', txt: 'Chaque cuvée a son coin et son temps : les rouges, les blancs. Les crémants, eux, sont couchés sur lattes, avec leurs levures : neuf mois au moins, c\'est la règle en Loire.' },
      { qui: 'Sabine', txt: 'On est nombreux à faire ça en Loire, dans le tuffeau. En Champagne, c\'est dans la craie : chaque région a ses caves.' }],
    cavesFini: [{ qui: 'Sabine', txt: 'Le compte y est : six palox. Roule doucement dans la galerie, la sortie est droit devant.' }, { qui: '', txt: 'Direction l\'imprimerie, dans la zone d\'activités après le bourg.' }],
    cavesFiniAvant: [{ qui: 'Sabine', txt: 'Le compte y est : six palox. Roule doucement dans la galerie, la sortie est droit devant.' }, { qui: '', txt: 'Reste la contre-étiquette : l\'imprimerie attend le QR code, puis mon accord sur le BAT.' }],
    cavesSansRemorque: [{ qui: 'Sabine', txt: 'Salut ! Pour les six palox, reviens avec le tracteur et la remorque : à la main, on y est encore demain.' }],
    cavesFermees: tot => [{ qui: '', txt: `Les Caves du domaine sont fermées à cette heure-ci. Je reviendrai ${tot ? 'à l\'ouverture' : 'demain matin'}.` }],
    // le DAE des palox (dae, plus bas) : attelée sans lui, Marc le dit ; partir sans lui, non (jamais d'échappatoire)
    atteleeSansDae: [{ qui: 'Marc', txt: 'C\'est attelé ! Et le DAE pour l\'imprimerie ? Fais-le avant d\'aller chercher les palox.' }, { qui: '', txt: 'Le DAE se fait dans Gamma 2, sur le portable du bureau du chai.' }],
    sansDae: [{ qui: '', txt: 'Pas de DAE, pas de départ : des Caves, je file droit à l\'imprimerie, et les palox y voyagent en suspension de droits. Gamma 2, sur le portable du bureau du chai.' }],
    batOkDae: [{ qui: '', txt: 'Avant de partir, le DAE des palox pour l\'imprimerie : Gamma 2, sur le portable du bureau du chai.' }],
    daeEmis: [{ qui: '', txt: 'Le DAE est émis dans Gamma 2. La remorque, les palox à charger aux Caves, puis l\'imprimerie.' }],
    apure: [{ qui: '', txt: 'Réception accusée : le DAE du retour est apuré. Reste l\'habillage à noter dans Vitisoft.' }],
    labo: [
      { qui: 'Hélène', txt: 'Bonjour ! C\'est l\'échantillon du Clos ?' },
      { qui: 'Vous', txt: 'Oui, pour la déclaration nutritionnelle. Rien d\'ajouté à part le soufre, à la mise.' },
      { qui: 'Hélène', txt: 'Alors en ingrédients : raisins et sulfites. Je lance l\'analyse, le bulletin arrive sur votre téléphone dans la demi-heure.' },
    ],
    sansEchantillon: [{ qui: 'Hélène', txt: 'Bonjour ! Pour l\'analyse, il me faut un échantillon : une bouteille du lot.' }],
    bulletin: [{ qui: '', txt: 'Le bulletin du labo est arrivé. Direction Viticode : sur le téléphone, ou sur l\'ordinateur du bureau du chai.' }],
    publiee: [{ qui: '', txt: 'La fiche est publiée : elle a son QR code. Je la teste.' }],
    teste: [{ qui: '', txt: 'Ce que lira le client en scannant la bouteille, dans sa langue.' }],
    envoye: [{ qui: '', txt: 'Le fichier est parti à l\'imprimerie.' }],
    bat: [{ qui: '', txt: 'Le BAT de l\'imprimerie : la contre-étiquette, avec le QR code.' }],
    batOk: [{ qui: '', txt: 'La remorque maintenant : au domaine, en tracteur.' }],
    pasFichier: [{ qui: 'Julien', txt: 'Salut ! Il me faut d\'abord la contre-étiquette validée : le fichier du QR code, puis le BAT.' }],
    pasRemorque: [{ qui: 'Julien', txt: 'Et les bouteilles ? Il me faut la remorque et ses six palox : revenez avec le tracteur.' }],
    pasPalox: [{ qui: 'Julien', txt: 'Et les bouteilles ? Il me faut les six palox, sur la remorque, avec le tracteur.' }],
    remorqueVide: [{ qui: 'Julien', txt: 'Elle est vide, votre remorque ! Les six palox sont à charger aux Caves du domaine, sur le quai des Troglodytes.' }],
    // (à l'arrivée, l'imprimeur apure le DAE d'aller dans Gamma 2 : rien à faire pour nous ; dae, plus bas)
    entrepot: [{ qui: 'Julien', txt: 'Salut ! Dételez-la là, je prends le chariot.' }, { qui: 'Julien', txt: 'Votre DAE est arrivé dans Gamma 2 : je l\'apure, les six palox sont là.' }],
    // (aujourdhui : la ligne finit avant la fermeture ; sinon, demain matin : mission3.js)
    chariot: aujourdhui => [{ qui: 'Julien', txt: `Je rentre les palox et je lance la ligne. Ça prend six heures : ${aujourdhui ? 'je vous écris quand c\'est fini' : 'elle finira demain matin, je vous écris'}.` }],
    decharge: [{ qui: '', txt: 'Les six palox sont rentrés, la ligne tourne. Il n\'y a plus qu\'à attendre : je rentre au domaine.' }],
    patience: [{ qui: 'Julien', txt: 'La ligne tourne, ça prend six heures. Je vous écris quand c\'est prêt !' }],
    reveilHabille: date => [{ qui: '', txt: `${majuscule(date)}. Un message de l'imprimerie.` }],
    // la nuit : arrivé chez un professionnel fermé, pourquoi et quand revenir (tot : avant 7 h, à l'ouverture)
    laboFerme: tot => [{ qui: '', txt: `Le labo d'œnologie est fermé à cette heure-ci. J'y retourne ${tot ? 'à l\'ouverture' : 'demain matin'}.` }],
    imprimerieFermee: tot => [{ qui: '', txt: `L'imprimerie est fermée à cette heure-ci. Je reviendrai ${tot ? 'à l\'ouverture' : 'demain matin'}.` }],
    marcRentre: [{ qui: '', txt: 'Marc est rentré chez lui : on attellera demain matin.' }],
    marcRentreChai: [{ qui: '', txt: 'Marc est rentré chez lui : je pose la remorque demain matin, il rentrera les palox avec le transpalette.' }],
    sms: [{ qui: '', txt: 'L\'imprimerie : c\'est habillé ! Je vais chercher la remorque, en tracteur.' }],
    julienAide: [{ qui: 'Julien', txt: 'Bonjour ! Mettez-vous en travers, là, et reculez sur le timon. Je m\'occupe de la goupille.' }],
    versChai: [{ qui: 'Julien', txt: 'C\'est bon ! Bonne route, et bonne vente.' }, { qui: '', txt: 'Je la ramène au chai.' }],
    fin: [{ qui: '', txt: 'C\'est noté dans Vitisoft : 3 600 bouteilles du Clos 2025 prêtes à vendre. Et chaque bouteille dit ce qu\'elle contient.' }],
    // Marc, à la fin : il rentre les palox au chai avec le transpalette ; quand on fonce sur lui, il s'écarte en criant
    // (Teddy, 25/11/2026). Marc tutoie, dans tout le jeu : un salarié du domaine, qui travaille avec nous (Teddy, 28/11/2026)
    marcDecharge: [{ qui: 'Marc', txt: 'Laisse, je m\'en occupe : je rentre les palox au chai avec le transpalette.' }],
    marcFini: [{ qui: 'Marc', txt: 'C\'est rangé : les six palox sont au chai. Elles sont belles, ces bouteilles !' }, { qui: 'Marc', txt: 'Reste les papiers, au bureau : le DAE de l\'imprimerie à apurer, et les 3 600 bouteilles habillées à noter dans Vitisoft.' },
      { qui: '', txt: 'Sur le portable du bureau du chai : accuser réception du DAE dans Gamma 2, puis une intervention, du Clos 2025 TB au Clos 2025 habillé.' }],
    // (le DAE du retour déjà apuré pendant qu'il rangeait)
    marcFiniApure: [{ qui: 'Marc', txt: 'C\'est rangé : les six palox sont au chai. Elles sont belles, ces bouteilles !' }, { qui: 'Marc', txt: 'Reste à noter les 3 600 bouteilles habillées dans Vitisoft, au bureau.' }],
    marcCri: 'Attention aux accidents du travail ! Ça va te coûter cher !',
  },
  // l'appli : ce que le jeu rappelle (consignes, pas Viticode) et les refus quand la fiche ne correspond pas au bulletin
  app: {
    consigne: v => `Le bulletin du labo : ${String(v.degre).replace('.', ',')} % vol ; pour 100 ml, glucides ${String(v.glucides).replace('.', ',')} g dont sucres ${String(v.sucres).replace('.', ',')} g, le reste négligeable. Ingrédients : raisins bio et sulfites.`,
    attente: 'Le bulletin du labo n\'est pas encore arrivé : la fiche attendra les valeurs.',
    nom: 'Touchez les champs pour les remplir.',
    degre: v => `Degré d'alcool : le bulletin dit ${String(v.degre).replace('.', ',')} % vol.`,
    couleur: 'La couleur : c\'est un rouge.',
    champs: 'Remplissez le nom, le millésime, l\'appellation et le lot.',
    glucides: v => `Glucides : le bulletin dit ${String(v.glucides).replace('.', ',')} g pour 100 ml.`,
    sucres: v => `Dont sucres : le bulletin dit ${String(v.sucres).replace('.', ',')} g pour 100 ml.`,
    energie: 'Calculez l\'énergie (« Calculer mon énergie ») avec les valeurs saisies.',
    raisins: 'Il manque les raisins.',
    bio: 'Les raisins sont bio : cochez la feuille.',
    sulfites: 'Il manque les sulfites : le soufre ajouté à la mise.',
    enTrop: n => `${n} : pas dans ce vin (l'œnologue l'a dit : raisins et sulfites).`,
    titre: 'Gardez le titre « Ingrédients » : il dit à quoi sert le QR code.',
    pied: 'Gardez le pied de page : la valeur énergétique doit rester sur l\'étiquette.',
    telecharge: 'QR code téléchargé.',
    // sur l'ordinateur du bureau du chai (pc.js) : le fichier dans les téléchargements, envoyé à l'imprimerie, sa réponse
    // sur le téléphone
    telechargeOrdi: 'Dans vos téléchargements',
    envoyerOrdi: qui => `L'envoyer à ${qui}`,
    reponseOrdi: 'Sa réponse arrivera sur le téléphone, dans Messages',
    envoyeOrdi: 'Envoyé à l\'imprimerie : sa réponse arrivera sur le téléphone, dans Messages.',
    copie: 'Lien copié.',
    mineur: 'Cette fiche est réservée aux personnes majeures.',
  },
  /* L'intervention d'habillage dans Vitisoft (mission3.js : intervAFaire, brouillon, noterIntervention, stock ; pc.js : les
     écrans Produits et Interventions). Les écrans et leurs libellés suivent le SAV de Vitisoft, l'article « À propos des
     interventions » (sav.vitisoft.fr/fr/article/a-propos-des-interventions-1oxj7iz, lu le 13/12/2026) : le chemin
     « Produits / Gestion des stocks / Interventions », le bouton « Ajouter Intervention », deux choix, « Sur le stock
     principal » ou « Entre dépôts » ; sur le stock principal, le « produit prélevé », puis le « produit final ajouté »
     (l'exemple du SAV : « votre bouteille habillée »), la date et le titre, puis valider l'intervention ; le principe :
     « prendre une quantité d'un produit A et de la mettre dans le produit B » ; les cas cités : mise en bouteille, mise en
     BIB, étiquetage, « habillage sans matières sèches », dégorgement, déclassement. Il n'y a pas de liste de types
     d'intervention ; le nom du champ de la quantité n'est pas donné (« Quantité », ici) ; ce que fait « Entre dépôts », le
     SAV ne le détaille pas (le jeu ne le montre pas). « TB » (tirées-bouchées) : le mot de Teddy (13/12/2026 : « on passe des
     TB aux bouteilles habillées via une intervention »), pas celui du SAV. L'entrée « Interventions » du menu, sous
     Produits / Stocks : Teddy, 12/12/2026. Ce que fait Vitisoft, seulement ce que dit vitisoft.fr, page de la gestion des
     stocks (dépôt du site, src/pages/fonctionnalites/gestion-stocks-vin.astro, lue le 12/12/2026) : « les habillages sont
     gérés comme des opérations de stock : vous savez ce qui est prêt à vendre et ce qui reste à habiller » ; « Le même vin,
     nu ou habillé, suivi distinctement » (le Clos 2025 TB et le Clos 2025 habillé : deux produits) ; « Mise en bouteille,
     habillage, coffret, dépôt-vente, vente : Vitisoft suit chaque bouteille à chaque étape » ; « La vente décompte le
     stock » (la caisse des portes ouvertes, mission 4, décompte donc ce qu'elle vend). Vitisoft n'a pas d'appli téléphone :
     l'intervention se note sur l'ordinateur seulement. Le stock du domaine, les numéros, les titres et les dates des
     interventions : fictifs (les produits sont ceux de la caisse, PORTES.produits). Un palox (la caisse-palette de 1,2 x 1 m,
     bouteilles couchées, remorque.js) : 600 bouteilles ; les six du Clos 2025 : 3 600 ; le carton ouvert du chai (six
     bouteilles, cinq une fois l'échantillon parti au labo) n'est pas allé à l'imprimerie : il reste TB. */
  interv: {
    vin: 'clos2025', palox: 6, parPalox: 600, carton: 6, max: 6000, // (max : le plus que la saisie propose, dix palox)
    // le stock en bouteilles : [produit, nom, TB, habillées] avant l'habillage (le Clos 2025 : ses palox et le carton,
    // mission3.js : stock)
    stock: [['clos2025', 'Le Clos 2025, rouge', 0, 0], ['closRouge', 'Cuvée du Clos, rouge', 0, 1128], ['closBlanc', 'Cuvée du Clos, blanc', 480, 642],
      ['perrieres', 'Les Perrières 2024, blanc', 1200, 354], ['cremant', 'Crémant du Clos', 0, 516]],
    // le même vin, TB ou habillé : deux produits dans Vitisoft (tb, hab : leurs noms dans la saisie)
    courts: { clos2025: 'Le Clos 2025', closRouge: 'Cuvée du Clos rouge', closBlanc: 'Cuvée du Clos blanc', perrieres: 'Perrières 2024 blanc', cremant: 'Crémant du Clos' },
    tb(id) { return `${this.courts[id]} TB`; },
    hab(id) { return `${this.courts[id]} habillé`; },
    contenant: 'Bouteille 75 cl',
    // les interventions déjà notées : numéro, date, titre, le vin (de TB à habillé), bouteilles ; le numéro et le titre de
    // celle du jour
    anciennes: [['INT-0041', '05/11/2026', 'Habillage du Clos blanc', 'closBlanc', 1200], ['INT-0040', '20/10/2026', 'Habillage des Perrières', 'perrieres', 900]],
    numero: 'INT-0042', titre: 'Habillage du Clos 2025',
    // les libellés des écrans de Vitisoft (pc.js)
    l: {
      chemin: 'Produits / Gestion des stocks / Interventions', titre: 'Interventions', liste: 'Liste des interventions', ajouter: 'Ajouter Intervention',
      ou: 'Intervention', principal: 'Sur le stock principal', depots: 'Entre dépôts', depotsNote: 'Entre dépôts : cette saisie n\'est pas dans le jeu.',
      preleve: 'Produit prélevé', final: 'Produit final ajouté', quantite: 'Quantité', date: 'Date', titreChamp: 'Titre', vide: 'Touchez pour saisir',
      valider: 'Valider l\'intervention', annuler: 'Annuler', numero: 'N°', bouteilles: 'bouteilles', moins: '− 600', plus: '+ 600',
      stock: 'Stock en bouteilles', produit: 'Produit', contenant: 'Contenant', nues: 'TB (tirées-bouchées)', habillees: 'Habillées, prêtes à vendre',
      nuesC: 'TB', habilleesC: 'Habillées', // (au téléphone, la ligne en fiche : l'étiquette courte de chaque chiffre)
    },
    note: 'Les habillages sont des opérations de stock, et la vente décompte le stock : vous savez ce qui est prêt à vendre et ce qui reste à habiller.',
    enregistree: n => `Intervention ${n} validée : le Clos 2025 TB passe au Clos 2025 habillé.`,
    // le jeu qui parle, en haut de Vitisoft (comme la consigne du bulletin dans Viticode)
    consigne: {
      gamma: 'D\'abord Gamma 2 : accusez réception du DAE du retour, onglet « DAE reçus ». Puis l\'intervention, ici.',
      menu: 'Les six palox habillés sont au chai : notez-le dans Produits / Gestion des stocks / Interventions.',
      liste: 'Touchez « Ajouter Intervention ».',
      saisie: q => `Sur le stock principal. Produit prélevé : le Clos 2025 TB, ${q} bouteilles ; produit final ajouté : le Clos 2025 habillé. Le titre, puis « Valider l'intervention ».`,
      fait: 'C\'est noté : le stock dit ce qui est prêt à vendre et ce qui reste à habiller. Levez-vous du portable.',
    },
    // ce qui ne correspond pas : refusé, et le jeu dit pourquoi (comme la fiche Viticode)
    refus: {
      pasPret: 'Les palox habillés ne sont pas encore au chai : l\'habillage se note une fois qu\'ils y sont rangés.',
      gamma: 'D\'abord Gamma 2 : accusez réception du DAE du retour, puis notez l\'habillage.',
      fait: 'L\'habillage du Clos 2025 est déjà noté.',
      mode: 'Choisissez « Sur le stock principal » : l\'habillage du Clos 2025 se note sur le stock du domaine.',
      depots: 'L\'habillage du Clos 2025 se note sur le stock principal : touchez « Sur le stock principal ».',
      preleve: 'Choisissez le produit prélevé : le Clos 2025 TB.',
      autreVin: n => `${n} : pas habillé aujourd'hui. Les six palox de l'imprimerie, c'est le Clos 2025.`,
      qte0: 'La quantité : les bouteilles des six palox.',
      trop: (n, s) => `${n} : il n'y en a que ${s} bouteilles.`,
      qte: (q, total) => `${q} bouteilles : l'imprimerie a habillé les six palox, 600 bouteilles chacun, ${total} en tout. Le carton ouvert du chai reste TB.`,
      final: 'Choisissez le produit final ajouté : le Clos 2025 habillé.',
      autreFinal: n => `${n} : ce n'est pas le même vin. Le Clos 2025 TB devient le Clos 2025 habillé.`,
      titre: 'Donnez un titre à l\'intervention : touchez le champ « Titre ».',
    },
    penseBete: { titre: 'Au retour de l\'imprimerie', apurer: 'Gamma 2 : accuser réception du DAE', ligne: 'Vitisoft : noter l\'habillage du Clos 2025' },
  },
  /* Le DAE des six palox, à l'aller et au retour, dans Gamma 2 (Teddy, 13/12/2026 : « vu que le vin part pour un site
     différent, il faut faire un DAE je crois ? vérifie. et ensuite quand on revient pareil ? » ; il a tranché : le DAE
     d'aller se fait dans Gamma 2, sur le portable du bureau du chai, pas dans Vitisoft). mission3.js : daeAller,
     brouillonDae, verifierDae, emettreDae, retenir, apure, apurerDae ; pc.js : la fenêtre Gamma 2 (gamma...). Sources :
     - la circulaire des douanes du 19 février 2018, NOR CPAD1804153C, « Contributions indirectes : modalités de mise en
       œuvre de l'enlèvement à la propriété, de l'enlèvement en suite d'importation et du travail à façon à l'aide de la
       téléprocédure EMCS-GAMMA », fiche 2 (douane.gouv.fr/sites/default/files/bod/src/dana/da/F_18-006.pdf, lue le
       13/12/2026) : « Des opérateurs traitent des marchandises pour le compte d'entrepositaires agréés récoltants ou
       négociants » ; « Le prestataire de service possède la qualité d'entrepositaire agréé » ; parmi les opérations, le
       « conditionnement à façon : embouteillage, étiquetage, marquage, capsulage ». À l'aller, « l'opérateur expéditeur,
       doit créer dans la téléprocédure GAMMA un document administratif électronique (DAE) à destination du prestataire de
       service. Ce DAE reprend donc les marchandises avant le façonnage. » ; « L'opérateur sélectionne « Saisir DAE » dans
       l'onglet « Créer DAE » » ; « L'opérateur coche « Circulation nationale » et indique en destinataire le numéro
       d'accise du travailleur à façon » ; étape 2, « Informations sur l'expédition » : la mention « travail à façon »
       dans les informations complémentaires relatives au transport (case 16f) ; étape 3, « Informations sur les
       articles » : les articles avant façonnage ; « L'opérateur émet le DAE ». À réception, « l'entrepositaire agréé
       « prestataire de service » apure le DAE dans GAMMA ». Au retour : « Une fois le travail à façon réalisé, le
       travailleur à façon alerte l'opérateur donneur d'ordre. Le travailleur à façon, s'il dispose d'un crédit
       d'expédition associé à son statut d'entrepositaire agréé peut alors créer un nouveau DAE afin d'organiser le retour
       des marchandises vers son client. Cette solution doit être privilégiée. » ; « Le destinataire du mouvement (le
       donneur d'ordre ou un opérateur tiers) apure ce même DAE à réception des marchandises dans son entrepôt. Il inscrit
       alors ces marchandises en entrée dans sa comptabilité matière. »
     - aujourd'hui, Gamma 2 (la circulaire date de GAMMA) : la page des douanes « Échanger des produits soumis à accise en
       régime de suspension des droits » (douane.gouv.fr/demarche/echanger-des-produits-soumis-accise-en-regime-de-
       suspension-des-droits, lue le 13/12/2026) : « L'établissement des DAE s'effectue exclusivement en ligne dans le
       service GAMMA2 » ; « Si vous recevez des produits soumis à accise de la part d'un autre professionnel, vous n'avez
       pas de DAE à préparer » ; il faut « accuser réception de la livraison dans un délai de cinq jours ouvrables ». Gamma 2
       est en service depuis le 25 juin 2025 (le blog Gamma 2 du dépôt vitisoft.fr, en tête du bloc VRAC).
     Le jeu : un écran original et sobre, « Gamma 2 » écrit en clair (ni logo de l'État, ni Marianne, ni charte imitée) ;
     le titre de la première étape (« Circulation et destinataire ») et l'onglet « DAE reçus » sont du jeu (la circulaire
     ne les nomme pas) ; le destinataire choisi par son nom, sans numéro d'accise, et le DAE sans numéro (aucune source n'en
     donne le format, comme à la mission 5). L'imprimerie Saint-Vincent, entrepositaire agréé, son crédit d'expédition et
     son DAE du retour : fiction du jeu. Le volume : 3 600 bouteilles de 75 cl, 27 hL. On dit « les douanes ». Jamais
     d'échappatoire : sans le DAE, les palox ne quittent pas le domaine. */
  dae: {
    nom: 'Gamma 2', sous: 'Produits soumis à accise, en suspension de droits', operateur: D.nom + ', entrepositaire agréé',
    onglets: [['creer', 'Créer DAE'], ['recus', 'DAE reçus']],
    accueil: 'Le document administratif électronique qui accompagne les produits en suspension de droits : sa saisie, étape par étape.',
    saisir: 'Saisir DAE',
    etapes: ['Circulation et destinataire', 'Informations sur l\'expédition', 'Informations sur les articles'],
    nationale: 'Circulation nationale',
    destinataire: 'Destinataire',
    // les entrepositaires agréés proposés : [id, nom, où] (pas de numéro d'accise)
    destinataires: [['imprimerie', 'Imprimerie Saint-Vincent', 'Zone d\'activités, à la sortie du bourg'], ['coop', 'Cave coopérative des Coteaux de la Garenne', 'Au nord des Varennes']],
    noteDest: 'Dans Gamma 2, le destinataire se désigne par son numéro d\'accise ; le jeu le choisit par son nom.',
    infos: 'Informations complémentaires relatives au transport', vide: 'Touchez pour saisir',
    mention: 'Travail à façon : habillage (étiquetage, capsulage)',
    // les articles proposés : les vins TB du chai (interv.stock) ; et le Clos 2025 habillé, pour se tromper
    articles: ['clos2025', 'closBlanc', 'perrieres'],
    article: 'Article', quantite: 'Quantité', enStock: n => `${n} en stock`, volume: v => `${v} hL`,
    precedent: 'Précédent', suivant: 'Suivant', annuler: 'Annuler', emettre: 'Émettre le DAE', attente: 'Gamma 2 enregistre...',
    // le DAE émis (aller) et celui de l'imprimerie (retour) : le récapitulatif
    aller: 'DAE émis', retour: 'DAE de l\'Imprimerie Saint-Vincent',
    lignes: { expediteur: 'Expéditeur', destinataire: 'Destinataire', circulation: 'Circulation', infos: 'Informations complémentaires', articles: 'Articles', etat: 'État' },
    domaine: D.nom, circulation: 'Nationale, en suspension de droits',
    mentionRetour: 'Travail à façon : retour des bouteilles habillées',
    articlesDe: (nom, n, v) => `${nom} : ${n} bouteilles de 75 cl, ${v} hL`,
    etats: { emis: 'Émis', apureImp: 'Apuré par l\'imprimerie', recu: 'À recevoir', apure: 'Réception accusée ✓' },
    accuser: 'Accuser réception',
    aucun: 'Aucun DAE reçu pour l\'instant.', aucunEmis: 'Aucun DAE émis.',
    noteRecu: 'Le destinataire accuse réception de la livraison dans les cinq jours ouvrables : les marchandises entrent alors dans sa comptabilité matière.',
    emisToast: 'DAE émis : les palox peuvent partir pour l\'imprimerie.', apureToast: 'Réception accusée : le DAE du retour est apuré.',
    // le jeu qui parle, en haut de Gamma 2
    consigne: {
      saisir: 'Le DAE des six palox pour l\'imprimerie : touchez « Saisir DAE ».',
      ongletCreer: 'Le DAE des six palox pour l\'imprimerie : onglet « Créer DAE ».',
      etape1: 'Cochez « Circulation nationale », puis le destinataire : l\'imprimerie Saint-Vincent, qui habille les bouteilles à façon.',
      etape2: 'Dans les informations complémentaires relatives au transport, la mention « travail à façon ».',
      etape3: q => `Les articles avant façonnage : le Clos 2025 TB, six palox de 600, ${q} bouteilles. Puis « Émettre le DAE ».`,
      emis: 'Le DAE est émis : les palox peuvent partir. Levez-vous du portable : la remorque, en tracteur, les palox aux Caves, puis l\'imprimerie.',
      ongletRecus: 'Le DAE du retour, émis par l\'imprimerie : onglet « DAE reçus ».',
      apurer: 'Les palox habillés sont au chai : touchez « Accuser réception ».',
      apure: 'Réception accusée. Reste l\'habillage à noter dans Vitisoft.',
      vitisoft: 'Le DAE des palox pour l\'imprimerie se fait dans Gamma 2, le service des douanes : son icône, sur le bureau de l\'ordinateur.',
    },
    // ce qui ne correspond pas : refusé, et le jeu dit pourquoi
    refus: {
      fait: 'Le DAE des six palox est déjà émis.',
      parti: 'Les palox sont partis : leur DAE est derrière vous.',
      nationale: 'Cochez « Circulation nationale » : l\'imprimerie est en France, à la sortie du bourg.',
      destinataire: 'Choisissez le destinataire : l\'imprimerie Saint-Vincent, le travailleur à façon.',
      coop: 'La coopérative ? Les palox vont à l\'imprimerie Saint-Vincent, qui les habille.',
      mention: 'Il manque la mention « travail à façon », dans les informations complémentaires relatives au transport.',
      article: 'Choisissez l\'article : le Clos 2025 TB.',
      habille: 'Les articles avant façonnage : les bouteilles partent TB, nues. C\'est l\'imprimerie qui les habille.',
      autre: n => `${n} : il reste chez nous. Les six palox, c'est le Clos 2025.`,
      qte0: 'La quantité : les bouteilles des six palox.',
      qte: (q, total) => `${q} bouteilles : six palox de 600, ${total} en tout.`,
      aucun: 'L\'imprimerie n\'a pas encore émis le DAE du retour.',
      pasArrive: 'Les palox habillés ne sont pas encore rangés au chai : on accuse réception à l\'arrivée.',
      apure: 'La réception est déjà accusée.',
    },
    penseBete: { titre: 'Dans Gamma 2', destinataire: 'Circulation nationale, vers l\'imprimerie', mention: 'La mention « travail à façon »', articles: 'Le Clos 2025 TB, 3 600 bouteilles : émettre' },
  },
  // la fiche côté consommateur, dans sa langue (la langue du téléphone par défaut)
  langues: {
    fr: { nom: 'Français', couleur: 'Couleur', rouge: 'rouge', alcool: 'Alcool', millesime: 'Millésime', appellation: 'Appellation', ingredients: 'Ingrédients', raisins: 'Raisins', conservateurs: 'Conservateurs et antioxydants', sulfites: 'Sulfites', bio: '(*) Issus de l\'agriculture biologique.', decl: 'Déclaration nutritionnelle (/ 100 ml)', energie: 'Énergie', glucides: 'Glucides', sucres: 'dont Sucres', negl: 'Contient des quantités négligeables de : Matières grasses, Acides gras saturés, Protéines, Sel', labels: 'Labels', labelBio: 'Agriculture biologique', conso: 'Consommation responsable', abus: 'L\'abus d\'alcool est dangereux pour la santé. Toujours consommer avec modération.', age: 'Avez-vous plus de 18 ans ?', oui: 'oui', non: 'non' },
    en: { nom: 'English', couleur: 'Colour', rouge: 'red', alcool: 'Alcohol', millesime: 'Vintage', appellation: 'Appellation', ingredients: 'Ingredients', raisins: 'Grapes', conservateurs: 'Preservatives and antioxidants', sulfites: 'Sulphites', bio: '(*) From organic farming.', decl: 'Nutrition declaration (/ 100 ml)', energie: 'Energy', glucides: 'Carbohydrate', sucres: 'of which sugars', negl: 'Contains negligible amounts of: fat, saturates, protein, salt', labels: 'Labels', labelBio: 'Organic farming', conso: 'Responsible drinking', abus: 'Alcohol abuse is dangerous for your health. Always drink in moderation.', age: 'Are you over 18?', oui: 'yes', non: 'no' },
    de: { nom: 'Deutsch', couleur: 'Farbe', rouge: 'rot', alcool: 'Alkohol', millesime: 'Jahrgang', appellation: 'Ursprungsbezeichnung', ingredients: 'Zutaten', raisins: 'Trauben', conservateurs: 'Konservierungsstoffe und Antioxidationsmittel', sulfites: 'Sulfite', bio: '(*) Aus ökologischer Landwirtschaft.', decl: 'Nährwertdeklaration (/ 100 ml)', energie: 'Energie', glucides: 'Kohlenhydrate', sucres: 'davon Zucker', negl: 'Enthält geringfügige Mengen von: Fett, gesättigten Fettsäuren, Eiweiß, Salz', labels: 'Siegel', labelBio: 'Ökologischer Landbau', conso: 'Verantwortungsvoller Genuss', abus: 'Alkoholmissbrauch ist gesundheitsschädlich. Immer in Maßen genießen.', age: 'Sind Sie über 18 Jahre alt?', oui: 'ja', non: 'nein' },
    it: { nom: 'Italiano', couleur: 'Colore', rouge: 'rosso', alcool: 'Alcol', millesime: 'Annata', appellation: 'Denominazione', ingredients: 'Ingredienti', raisins: 'Uve', conservateurs: 'Conservanti e antiossidanti', sulfites: 'Solfiti', bio: '(*) Da agricoltura biologica.', decl: 'Dichiarazione nutrizionale (/ 100 ml)', energie: 'Energia', glucides: 'Carboidrati', sucres: 'di cui zuccheri', negl: 'Contiene quantità trascurabili di: grassi, acidi grassi saturi, proteine, sale', labels: 'Marchi', labelBio: 'Agricoltura biologica', conso: 'Consumo responsabile', abus: 'L\'abuso di alcol è pericoloso per la salute. Consumare sempre con moderazione.', age: 'Hai più di 18 anni?', oui: 'sì', non: 'no' },
    es: { nom: 'Español', couleur: 'Color', rouge: 'tinto', alcool: 'Alcohol', millesime: 'Añada', appellation: 'Denominación', ingredients: 'Ingredientes', raisins: 'Uvas', conservateurs: 'Conservadores y antioxidantes', sulfites: 'Sulfitos', bio: '(*) Procedentes de la agricultura ecológica.', decl: 'Información nutricional (/ 100 ml)', energie: 'Valor energético', glucides: 'Hidratos de carbono', sucres: 'de los cuales azúcares', negl: 'Contiene cantidades insignificantes de: grasas, grasas saturadas, proteínas, sal', labels: 'Sellos', labelBio: 'Agricultura ecológica', conso: 'Consumo responsable', abus: 'El abuso de alcohol es peligroso para la salud. Consumir siempre con moderación.', age: '¿Tiene más de 18 años?', oui: 'sí', non: 'no' },
  },
  languesNote: 'La fiche s\'affiche dans la langue du téléphone ; 24 langues européennes.',
  bannieres: {
    titre: date => [majuscule(date), 'Mission 3 : l\'habillage'],
    bulletin: ['Bulletin du labo', 'Le Clos 2025, rouge'],
    publiee: ['Fiche publiée', 'Le QR code du Clos 2025'],
    envoye: ['Envoyé', 'Le QR code est chez l\'imprimeur'],
    bat: ['BAT validé', 'La contre-étiquette part à l\'impression'],
    attelee: ['Attelée', 'La remorque, vide, pour les Caves du domaine'],
    charge: ['Chargé', 'Six palox du Clos 2025, bouteilles nues'],
    reprise: ['Attelée', 'Les palox habillés du Clos 2025'],
    livre: ['Livré', 'La remorque est à l\'imprimerie'],
    decharge: ['Palox rentrés', 'La ligne d\'habillage tourne'],
    sms: ['Message', 'Imprimerie Saint-Vincent : c\'est habillé'],
    auChai: ['Au chai', 'Les six palox habillés du Clos 2025'],
    dae: ['DAE émis', 'Les six palox, pour l\'imprimerie'],
    apure: ['DAE apuré', 'Les palox habillés sont rentrés'],
    fin: ['Habillé', 'Le Clos 2025, avec son QR code'],
  },
  finCarte: {
    sur: 'Fin de la mission 3',
    titre: 'C\'est ça, Viticode.',
    // (la dernière phrase : l'intervention d'habillage dans Vitisoft, d'après vitisoft.fr ; interv, plus haut)
    texte: 'Une fiche produit et son QR code, gratuitement. On scanne la bouteille : les ingrédients et la déclaration nutritionnelle, dans sa langue. Sur l\'étiquette, il reste la valeur énergétique et les allergènes. 3 500 comptes Viticode. Et l\'habillage noté dans Vitisoft : vous savez ce qui est prêt à vendre et ce qui reste à habiller.',
    h: 'Dans Viticode',
    suite: [
      'Gratuit, nombre de fiches produit illimité',
      'Les ingrédients préchargés, le bio et les allergènes',
      'La calculatrice de l\'énergie',
      'Le QR code en Svg, Pdf ou Png, pour l\'imprimeur',
      'La fiche en 24 langues européennes, sans données collectées sur les consommateurs',
    ],
    cta: 'Créer mes QR codes sur viticode.fr', url: URL_VITICODE,
    bouton: 'Continuer',
  },
};
// L'énergie de la fiche (pour 100 ml) : l'alcool (degré x 0,789 g/ml) et les glucides, coefficients de l'annexe XIV
export const energie = (degre, glucides) => {
  const alcool = degre * 0.789;
  return { kj: Math.round((alcool * 29 + glucides * 17) * 10) / 10, kcal: Math.round((alcool * 7 + glucides * 4) * 100) / 100 };
};

/* L'équipe de Solumatic (solumatic.js) : les 21 du site et Vanessa. Source : la page « À propos » de vitisoft.fr, bloc
   « L'équipe » (dépôt local vitisoft.fr, src/pages/a-propos.astro, lu le 27/11/2026) : les noms et, quand le site les donne,
   les fonctions (titre). Vanessa fait la facturation, basée dans le bureau des commerciales, Saturne, tous les jours
   (Teddy, 01/12/2026 : « Vanessa grande et blonde qui fait la facturation et elle se base dans le bureau des sales » ; le
   27/11 : « dans le bureau des sales, elles sont 3 + vanessa ») ; le site ne la cite pas, on ne donne que son prénom ; grande
   (taille), blonde (cheveux : une clé de perso.js CHEVEUX), les cheveux longs. Jérémie s'écrit comme Teddy l'écrit
   (le site : « Jeremie »). La place de chacun, d'après Teddy (27/11/2026) : piece (une pièce du plan, solumatic.js : P) ;
   role : ses répliques (SOLUMATIC) et son poste (écrans, casque) ; silhouette : 'femme' ou 'homme' (celles que Teddy
   désigne par « elles » sont des femmes, le patron et l'associé des hommes ; les autres d'après le prénom, à changer ici
   au besoin) ; tenue de bureau d'hiver, sans manteau (perso.js : veste, chemise, pull, gilet, robe, jupe), ses couleurs ;
   le reste (cheveux, âge, taille) est tiré au sort (perso.js : tirerApparence), sans ressemblance cherchée ; le teint
   seulement parmi les plus clairs (Teddy, 01/12/2026 : « attention, tout le monde est blanc » ; solumatic.js : creer).
   Les répliques ne disent jamais « il » ou « elle » d'un collègue. */
export const EQUIPE = [
  { id: 'thomas', prenom: 'Thomas', nom: 'Petit', titre: 'Président de Solugroup', piece: 'uranus', role: 'patron', silhouette: 'homme', tenue: 'veste', haut: '#2c3e66', bas: '#2f2f35', col: '#e9eef4', lunettes: true },
  { id: 'teddy', prenom: 'Teddy', nom: 'Pereira', titre: 'Associé, directeur marketing commercial', piece: 'neptune', role: 'associe', silhouette: 'homme', tenue: 'chemise', haut: '#e9eef4', bas: '#2f3440' },
  { id: 'romane', prenom: 'Romane', nom: 'Bouijoux', titre: '', piece: 'saturne', role: 'commerciale', silhouette: 'femme', tenue: 'pull', haut: '#b8524a', bas: '#2c3e50' },
  { id: 'alice', prenom: 'Alice', nom: 'Fontaine', titre: '', piece: 'saturne', role: 'commerciale', silhouette: 'femme', tenue: 'veste', haut: '#33404f', bas: '#3a3f48' },
  { id: 'camila', prenom: 'Camila', nom: 'Vendramini', titre: '', piece: 'saturne', role: 'commerciale', silhouette: 'femme', tenue: 'gilet', haut: '#d9c7a7', bas: '#2a2d36' },
  { id: 'vanessa', prenom: 'Vanessa', nom: '', titre: 'Facturation', piece: 'saturne', role: 'facturation', silhouette: 'femme', tenue: 'chemise', haut: '#f2ede4', bas: '#1f2430', taille: 1.05, cheveux: 'blond', nature: 'lisse', coiffure: 'long' },
  { id: 'dylan', prenom: 'Dylan', nom: 'Lecomte', titre: 'Manager dév. logiciel', piece: 'jupiter', role: 'dev', silhouette: 'homme', tenue: 'pull', haut: '#2f3e4e', bas: '#3b4a5e', tissuBas: 'jean' },
  { id: 'emeline', prenom: 'Emeline', nom: 'Marchi', titre: 'Dév. logiciel', piece: 'jupiter', role: 'dev', silhouette: 'femme', tenue: 'pull', haut: '#5f7d4e', bas: '#2c3442', tissuBas: 'jean' },
  { id: 'nathan', prenom: 'Nathan', nom: 'Peltier', titre: 'Dév. Web', piece: 'jupiter', role: 'dev', silhouette: 'homme', tenue: 'gilet', haut: '#8a8f96', bas: '#2f3a4c', tissuBas: 'jean' },
  { id: 'kevin', prenom: 'Kevin', nom: 'Lamant', titre: 'Dév. Web', piece: 'jupiter', role: 'dev', silhouette: 'homme', tenue: 'pull', haut: '#7a2e3a', bas: '#30343c', tissuBas: 'jean' },
  { id: 'jeremie', prenom: 'Jérémie', nom: 'Delavault', titre: 'Responsable partenariats', piece: 'jupiter', role: 'partenariats', silhouette: 'homme', tenue: 'chemise', haut: '#a9c1dc', bas: '#2b3340' },
  { id: 'vincent', prenom: 'Vincent', nom: 'Jallerat', titre: 'Manager dév. Web', piece: 'venus', role: 'devweb', silhouette: 'homme', tenue: 'pull', haut: '#3f4a3c', bas: '#2c2f36' },
  { id: 'jessica', prenom: 'Jessica', nom: 'Perochon', titre: 'Intégratrice de données', piece: 'terre', role: 'donnees', silhouette: 'femme', tenue: 'pull', haut: '#6c4f7f', bas: '#24262d' },
  { id: 'charlene', prenom: 'Charlene', nom: 'Terrier', titre: 'Formatrice', piece: 'terre', role: 'formatrice', silhouette: 'femme', tenue: 'gilet', haut: '#c98b5b', bas: '#2f3440' },
  { id: 'ophelie', prenom: 'Ophélie', nom: 'Tessereau', titre: 'Manager support', piece: 'atelier', role: 'manager', silhouette: 'femme', tenue: 'veste', haut: '#41546b', bas: '#262a31' },
  { id: 'clement', prenom: 'Clément', nom: 'Chevallier', titre: 'Opérateurs de maintenance', piece: 'atelier', role: 'support', silhouette: 'homme', tenue: 'pull', haut: '#ef6c26', bas: '#2f3440', tissuBas: 'jean' },
  { id: 'cindy', prenom: 'Cindy', nom: 'Tillet', titre: 'Opérateurs de maintenance', piece: 'atelier', role: 'support', silhouette: 'femme', tenue: 'pull', haut: '#2e6f8e', bas: '#2a2d36' },
  { id: 'hugo', prenom: 'Hugo', nom: 'Rajoye', titre: 'Opérateurs de maintenance', piece: 'atelier', role: 'support', silhouette: 'homme', tenue: 'chemise', haut: '#5d7f99', bas: '#2c3e50' },
  { id: 'lorette', prenom: 'Lorette', nom: 'Chanvalon', titre: 'Opérateurs de maintenance', piece: 'atelier', role: 'support', silhouette: 'femme', tenue: 'gilet', haut: '#9c6b8a', bas: '#25282f' },
  { id: 'raphael', prenom: 'Raphaël', nom: 'Desmard', titre: 'Opérateurs de maintenance', piece: 'atelier', role: 'support', silhouette: 'homme', tenue: 'pull', haut: '#4a5a43', bas: '#33373f', tissuBas: 'jean' },
  { id: 'emma', prenom: 'Emma', nom: 'Pillette', titre: 'Formatrice', piece: 'soleil', role: 'formation', silhouette: 'femme', tenue: 'chemise', haut: '#f4f1ea', bas: '#2b2f3a' },
  { id: 'emilie', prenom: 'Emilie', nom: 'Barbottin', titre: 'Formatrice', piece: 'soleil', role: 'formation', silhouette: 'femme', tenue: 'pull', haut: '#2f5d62', bas: '#2a2d34' },
];

/* Les bureaux de Solumatic (solumatic.js) : ce que dit chacun quand on passe tout près, selon son rôle (EQUIPE) ou ce qu'il
   fait (café, imprimante, baby-foot, réunion, visite) ; la bulle commence par son prénom. Des mots de bureau : on nomme les
   logiciels, sans rien promettre ni chiffrer (règle de vérité, CLAUDE.md) ; jamais « il » ni « elle » d'un collègue, ni
   d'accord qui dise qui parle. Les buts au baby-foot. */
export const SOLUMATIC = {
  bonjour: ['Bonjour ! Bienvenue chez Solumatic.', 'Bonjour ! Vous cherchez quelqu\'un ?', 'Bonne journée !'],
  patron: ['Bienvenue chez Solumatic ! Faites comme chez vous.', 'Bonjour ! La porte est toujours ouverte.', 'Ah, bonjour ! Vous avez vu Atlas ? C\'est là qu\'on se réunit.'],
  associe: ['Bonjour ! Neptune, c\'est mon bureau. Entrez.', 'La réunion est à Mercure, si vous la cherchez.', 'Bonjour ! Je relis un contrat, je suis à vous.'],
  commerciale: ['Bonjour ! Je suis au téléphone avec un domaine, deux minutes.', 'Belle journée pour appeler les vignerons.', 'Je note le rappel dans Le bureau et je suis à vous.', 'Une démonstration ? Je regarde mon agenda.'],
  facturation: ['Bonjour ! Je boucle les factures du jour dans Vitisoft.', 'Une relance de règlement à envoyer, et je suis à vous.', 'La facturation, c\'est ici, au poste du bout.', 'Je pointe les règlements arrivés ce matin.'],
  dev: ['Chut, ça compile.', 'Encore une relecture et je pousse.', 'Ça marche sur mon poste, c\'est déjà ça.', 'Le café ? À Mars, au bout du couloir.', 'Vous avez vu le tableau des tâches ?', 'Un bug ? Montrez-moi ça.'],
  partenariats: ['Bonjour ! Je prépare un rendez-vous avec un partenaire.', 'Les partenariats, c\'est par ici.', 'Un café, et j\'appelle le suivant.'],
  devweb: ['Bonjour ! Le site web, c\'est ici.', 'Je relis une page avant la mise en ligne.', 'On regarde d\'abord sur téléphone, toujours.'],
  donnees: ['J\'importe le fichier d\'un nouveau client : attention, ça défile.', 'Une colonne de plus et tout est à sa place.', 'Les données, c\'est comme la vigne : ça se taille.'],
  formatrice: ['Bonjour ! Je prépare la prochaine formation.', 'Un vigneron m\'attend en visio tout à l\'heure.', 'Le cahier d\'exercices est presque bouclé.'],
  manager: ['Bonjour ! Ici, c\'est le plateau du support.', 'La file d\'appels est calme : on en profite pour les tickets.', 'Chut, l\'équipe est en ligne.'],
  support: ['Support, bonjour ! Je vous écoute.', 'Vous voyez la petite flèche ? Cliquez juste là.', 'Je prends la main sur votre poste, ne touchez plus la souris.', 'Le casque sur les oreilles : je suis en ligne.', 'Je note tout dans le ticket.', 'Redémarrer ? C\'est souvent la première question.'],
  formation: ['Formation à distance en cours : un petit coucou à la caméra ?', 'Partagez votre écran, on regarde ensemble.', 'Vous m\'entendez bien ? Je coupe mon micro une seconde.', 'On passe à l\'exercice suivant.', 'Le voyant est allumé : session en cours.'],
  // ce qu'on fait loin de son poste
  cafe: ['Un café ? La machine est sur le comptoir.', 'On parlait du week-end.', 'Il reste des croissants, servez-vous.', 'Le meilleur moment de la matinée.'],
  imprimante: ['L\'imprimante fait encore des siennes.', 'Bourrage papier, évidemment.', 'Je récupère mes impressions et je file.'],
  reunion: ['On fait le point, on en a pour un moment.', 'Bonjour ! Réunion en cours.', 'Vous restez avec nous ?'],
  passage: ['Deux minutes, on regarde ça ensemble.', 'Je passais en coup de vent.', 'On en reparle au café ?'],
  babyfoot: ['Pas de pissette !', 'Tu joues la gagne ?', 'Attends, je suis en défense.', 'Revanche à midi !'],
  but: ['But !', 'Et un but !', 'Gamelle !'],
  repas: ['Bon appétit !', 'Il reste de la place, installez-vous.', 'On parle de tout, sauf du travail.'],
  // Romane, devant l'entrée, en pause (rien à moraliser)
  fume: ['Bonjour ! Toujours la première arrivée, jamais la première entrée.', 'Deux minutes de pause et je rappelle mon domaine.', 'Il pique, ce matin ! La porte est ouverte, entrez.', 'Ma pause, mon bureau à ciel ouvert.', 'Vous venez pour une démonstration ? J\'arrive tout de suite.'],
  // la porte fermée : personne (les horaires : solumatic.js) ; quand l'équipe arrive (« à 7 h 45 », « demain à 7 h 45 »)
  ferme: quand => `Solumatic est fermé à cette heure-ci : l'équipe arrive ${quand}.`,
  etiquetteFerme: quand => `Fermé · l'équipe arrive ${quand}`,
  // (31/12/2026, l'audit des bureaux) Le lieu dit qui est Solumatic : la plaque de la porte, les quatre grandes affiches de
  // l'entrée. Règle de vérité : chaque ligne vient de CLAUDE.md (Vitisoft : la DRM calculée, les DAE sur GAMMA 2, les
  // factures en Factur-X ; Le bureau : qui rappeler, quoi proposer, ni prix, ni date, ni « IA ») ou des blocs VITICODE et
  // PHYTO (qui bascule seul avec EN_PREVENTE) ; les deux chiffres sur deux affiches distinctes, jamais additionnés.
  // (01/01/2027) « Parler à ... » (touche E, ou l'étiquette) : la première fois, chacun se présente, d'après son titre (EQUIPE)
  // ou son rôle ; ensuite, ses répliques de rôle, plus haut. Rien sur les produits : des métiers. En ligne, on attend.
  parler: prenom => `Parler à ${prenom}`,
  enLigne: ['Un instant, je suis en ligne.', 'Je finis mon appel et je suis à vous.'],
  presente: (e) => `Moi, c'est ${e.prenom}. ${SOLUMATIC.metier[e.titre] || SOLUMATIC.metier[e.role]}`,
  metier: {
    'Président de Solugroup': 'Je préside Solugroup.', 'Associé, directeur marketing commercial': 'Je suis associé : le marketing et le commerce, c\'est chez moi.',
    commerciale: 'Je suis commerciale : j\'appelle les domaines, je leur montre nos outils.', Facturation: 'Je tiens la facturation.',
    'Manager dév. logiciel': 'Je mène l\'équipe qui développe le logiciel.', 'Dév. logiciel': 'Je développe le logiciel.', 'Dév. Web': 'Je développe pour le Web.',
    'Responsable partenariats': 'Je m\'occupe des partenariats.', 'Manager dév. Web': 'Je mène l\'équipe du Web.', 'Intégratrice de données': 'J\'intègre les données des nouveaux clients.',
    Formatrice: 'Je suis formatrice : je forme les domaines à nos outils.', 'Manager support': 'Je mène l\'équipe du support.', 'Opérateurs de maintenance': 'Je suis au support : quand un domaine appelle, je décroche.',
  },
  plaque: ['Accueil', 'Entrez'],
  affiches: {
    vitisoft: { titre: 'Vitisoft', lignes: ['La DRM calculée, les DAE sur GAMMA 2, les factures en Factur-X.'], pied: '2 000 domaines chez Vitisoft' },
    lebureau: { titre: 'Le bureau', lignes: ['Chaque jour : qui rappeler, quoi proposer.'], pied: '' },
    viticode: { titre: 'Viticode', lignes: [VITICODE.titre + '.'], pied: VITICODE.chiffre },
    soluphyto: { titre: 'Soluphyto', lignes: [PHYTO.titre, PHYTO.texte], pied: '' },
  },
  // La borne de l'entrée (solumatic-visite.js : une carte du jeu), à toute heure. Chaque outil : ce qu'il fait (CLAUDE.md,
  // « Règles du client » : Vitisoft, Le bureau, Viticode ; Soluphyto : PHYTO, tel quel, et son bouton vers LP_URL), son
  // chiffre s'il en a un (jamais les deux dans la même fiche), la mission du jeu où on l'essaie.
  borne: {
    etiquette: 'Voir nos outils', titre: 'Solumatic, nos quatre outils', sous: 'Touchez un outil pour voir ce qu\'il fait.', fermer: 'Fermer', dansLeJeu: 'Dans le jeu :',
    visite: 'Faire le tour des bureaux', ecran: ['Nos quatre outils', 'Touchez l\'écran'],
    outils: {
      vitisoft: { nom: 'Vitisoft', texte: ['Vitisoft calcule la DRM, que vous validez dans CIEL.', 'Il génère les DAE et les DAES sur GAMMA 2.', 'Il fait les factures en Factur-X et les envoie vers une plateforme agréée.'],
        chiffre: '2 000 domaines chez Vitisoft', jeu: 'la tournée de Noël, l\'habillage, les portes ouvertes, le vin en vrac.' },
      lebureau: { nom: 'Le bureau', texte: ['Le bureau dit chaque jour qui rappeler et quoi proposer.', 'La commande se prépare pendant l\'appel. Le client la signe sur son téléphone, par un lien personnel, sans compte.', 'Elle arrive dans Vitisoft sans ressaisie.'],
        chiffre: '', jeu: 'la tournée de Noël, le vin en vrac.' },
      viticode: { nom: 'Viticode', texte: ['Viticode : gratuit, fiches illimitées.', 'La fiche se lit en 24 langues, sans données collectées.', 'C\'est l\'information qui est obligatoire, pas le QR code.'],
        chiffre: VITICODE.chiffre, jeu: 'l\'habillage.' },
      soluphyto: { nom: 'Soluphyto', texte: [PHYTO.titre, PHYTO.texte], chiffre: '', jeu: 'la journée de traitement.', cta: PHYTO.cta, url: LP_URL },
    },
  },
  // l'écran d'un développeur montre le jeu lui-même : un clin d'œil, rien de promis
  ecran: { etiquette: 'Regarder l\'écran', moi: 'Attendez. C\'est mon domaine, là, sur l\'écran ?', dev: 'Chut. On teste.' },
  // La visite guidée (solumatic-visite.js) : une commerciale (Alice, sinon Camila, Romane, puis Teddy : personne d'inventé)
  // fait le tour des bureaux, cinq arrêts, deux répliques chacun. Des mots de la maison, aucun chiffre, aucune promesse
  // produit : Le bureau dit qui rappeler et quoi proposer (CLAUDE.md) ; le support décroche, la formation se fait en visio,
  // écran partagé (déjà dits par l'équipe, plus haut) ; « s'écrivent ici » : Jupiter est la pièce du développement (à faire
  // relire par Teddy). Jamais « il » ni « elle » d'un collègue. La dernière réplique : PHYTO.titre, tel quel, puis le nom de
  // l'appli (elle « ouvre ce jour-là » tant que la prévente court, rien de plus ensuite).
  visite: {
    etiquette: 'Faire le tour des bureaux', arreter: 'Arrêter la visite', objectif: p => `Visite des bureaux : suivez ${p}`,
    depart: 'Une visite ? Avec plaisir. Suivez-moi, on en a pour deux minutes.', jArrive: 'Une visite ? J\'arrive, attendez-moi près de la borne.',
    attend: 'Je vous attends.', arret: 'À une prochaine fois !', parti: 'Excusez-moi, on m\'attend. La borne de l\'entrée vous dira la suite.',
    arrets: {
      saturne: ['Saturne, le commerce. Chaque matin, Le bureau nous dit qui rappeler et quoi proposer. Comme le vôtre, au domaine.', 'Au poste du bout, Vanessa tient la facturation.'],
      jupiter: ['Jupiter, le développement. Vitisoft, Le bureau, Viticode et Soluphyto s\'écrivent ici.', 'En passant, regardez l\'écran de Kevin : vous allez reconnaître quelque chose.'],
      atlas: ['Atlas, la grande salle. On s\'y réunit, et on y règle nos comptes au baby-foot.', 'À vous : approchez du baby-foot et jouez un coup.'],
      atelier: ['Le plateau du support. Quand un domaine appelle, c\'est Ophélie et son équipe qui décrochent.', 'Le grand écran, au mur, c\'est la file d\'appels.'],
      soleil: ['Soleil, la formation à distance. Emma et Emilie forment les domaines en visio, écran partagé.', 'Le voyant au-dessus de la porte : une session est en cours.'],
    },
    coup: 'Jouer un coup', but: 'But ! Vous êtes des nôtres.', sansCoup: 'On continue ? Le baby-foot ne bouge pas de là.',
    phyto: `Une dernière chose. ${PHYTO.titre} Notre appli s'appelle Soluphyto${EN_PREVENTE ? ', elle ouvre ce jour-là' : ''}.`,
    finBorne: 'La borne, là, vous montre nos quatre outils. Bonne tournée !', finLoin: 'La borne de l\'entrée vous montre nos quatre outils. Bonne tournée !',
  },
};

// Le parvis de la tonnellerie (tonnellerie.js) : le tonnelier qui cercle, le chauffeur, le rouleur
export const TONNELLERIE = {
  cercleur: ['Attention les oreilles, je cercle !', 'Les cercles, un par un, à la chasse.', 'Du chêne fendu, séché deux ou trois ans dehors.'],
  chauffeur: ['Ne vous approchez pas trop du feu.', 'On chauffe pour cintrer les douelles, puis pour la chauffe.', 'Un peu d\'eau sur le bois, sinon il casse.'],
  rouleur: ['Pardon, je passe avec la barrique !', 'Celle-là part demain chez un vigneron du coin.', 'Elle roule toute seule, il suffit de la guider.'],
};

// La cave coopérative (cooperative.js) : ceux qui y travaillent ; aucun chiffre, aucune promesse (une coopérative inventée)
export const COOPERATIVE = {
  caviste: ['Bonjour ! Je fais le tour des cuves.', 'Les vins de l\'automne se reposent, on surveille les températures.', 'Attention, le sol est mouillé entre les cuves.'],
  cavisteHaut: ['Bonjour, en bas !', 'D\'ici, on voit tout le pays.', 'Je vérifie les chapeaux, un par un.'],
  mecanicien: ['Je prépare le matériel pour la saison.', 'Ce tracteur-là, il a fait toutes les vendanges.', 'Passez au large du pont, s\'il vous plaît.'],
  laveur: ['Attention, ça éclabousse !', 'Les eaux de lavage vont à la cuve de récupération, rien ne part dans le fossé.', 'Un pulvé propre, c\'est un pulvé qui dure.'],
  vendeuse: ['Bonjour ! Le caveau est ouvert, entrez donc.', 'Tous les vins des adhérents sont là.', 'Une dégustation ? C\'est avec plaisir.'],
  cariste: ['Je passe avec la palette !', 'Celle-là part en expédition.', 'Restez bien derrière la ligne jaune.'],
  tractoriste: ['Je pars prétailler chez un adhérent.', 'La CUMA, c\'est le matériel de tout le monde.', 'Je reviens dans un moment, pardon pour le passage.'],
};
// Les machines de la coopérative et de la CUMA qu'on prend (Teddy, 12/12/2026 : « il faut pouvoir utiliser les machines la
// bas, les voler quoi » ; main.js, machines) : leur nom (l'étiquette « Prendre ... », « Voler ... », « Emprunter ... »,
// « Monter dans ... ») ; ce que dit celui qui la prête, ou à qui on la vole (mode WTF), puis en attendant qu'elle revienne
export const CUMA = {
  noms: { gerbeur: 'le gerbeur', etroit: 'le tracteur', vendangeuse: 'la machine à vendanger', enjambeurC: 'l\'enjambeur', elevateur: 'le chariot élévateur' },
  pretee: ['Allez-y, il est à la CUMA. Ramenez-le avant ce soir !', 'Doucement sur les freins, il est réglé serré.', 'Bon, je vous le prête. Faites attention aux rangs.'],
  volee: ['Hé ! C\'est le matériel de la CUMA !', 'Mais revenez ! J\'avais pas fini !', 'Il me l\'a pris, comme ça !'],
  attente: { tractoriste: ['J\'attends mon tracteur, moi.', 'Il revient demain matin, paraît-il.', 'Sans tracteur, pas de prétaille.'], cariste: ['Plus de chariot, je fais une pause.', 'Les palettes attendront qu\'il revienne.', 'Quelqu\'un a vu mon chariot ?'] },
};

// Un visiteur des portes ouvertes à qui l'on emprunte (ou vole) la voiture au moment où il repart (portes.js)
export const VISITEURS_VOITURE = {
  prete: ['Prenez-la, on rentre à pied. Ça nous fera du bien.', 'Bon, d\'accord. Mais pas une rayure !'],
  vole: ['Hé ! Nos cartons sont dans le coffre !', 'Au moins, laissez-nous le vin !'],
};

// Les engins qu'on prend et qu'on rend (engins-pretes.js) : pourquoi pas maintenant, ce qu'on se dit en le touchant ; ce
// qu'en dit celui à qui il est
export const ENGINS = {
  sert: { eJ: ['Julien s\'en sert', 'Julien décharge les palox. Je le prendrai après.'], eM: ['L\'agent municipal s\'en sert', 'Il charge le matériel. Je le prendrai après.'], eT: ['Marc s\'en sert', 'Marc rentre les palox au chai. Je le prendrai après.'] },
  pont: ['Il manque une roue', 'Sur le pont, une roue démontée. Celui-là n\'ira nulle part aujourd\'hui.'],
  prete: ['Prenez-le, mais il me le faut demain matin.', 'Allez-y, doucement avec les fourches.'],
  vole: ['Hé ! Mon chariot !', 'Et je décharge comment, moi ?'],
};

// Le village du château (village.js) : ceux qui déjeunent en terrasse, le serveur, les touristes, le belvédère
export const VILLAGE = {
  attables: ['Joyeuses fêtes !', 'On est bien, en terrasse, même en décembre.', 'Les rillettes sont excellentes, ici.', 'Vous êtes du coin ? Quel beau village.'],
  serveur: ['Je vous installe ? Une table près du chauffage ?', 'Attention, ça passe !', 'La cuisine tourne encore, profitez-en.'],
  touristes: ['Quel château !', 'Vous pourriez nous prendre en photo ?', 'C\'est par où, le belvédère ?', 'Les tours sont magnifiques.'],
  belvedere: ['Quelle vue sur la vallée !', 'On voit les vignes jusqu\'au bourg.', 'Bonjour !'],
};

// Les habitants des nouveaux quartiers (habitants.js) : le Vieux Bourg, les Caves-Blanches, le Clos des Varennes. Des
// bulles courtes quand on passe à pied : « dit » par défaut, sinon le mot de ce qu'ils font (la clé « dire » de leur
// programme). Des prénoms inventés ; rien sur nos outils, aucune promesse ; le vin, le temps, les voisins.
export const HABITANTS = {
  odette: { nom: 'Odette',
    dit: ['Bonjour, mon petit.', 'Vous êtes du domaine, vous. Je vous ai vu naître, ou presque.'],
    banc: ['Je garde le banc. Quelqu\'un doit le faire.', 'D\'ici, je vois tout. Je ne dis rien, mais je vois tout.', 'Les tilleuls, je les ai connus pas plus hauts que vous.', 'Marcel prétend que c\'est son banc. Marcel prétend beaucoup de choses.'],
    messe: ['Je file, le père Anselme commence toujours à l\'heure. C\'est son seul défaut.', 'À la sortie, on parlera de vous. En bien, rassurez-vous.'] },
  jeanne: { nom: 'Jeanne',
    dit: ['Bonjour ! Attention où vous marchez, c\'est propre.'],
    balai: ['Je balaie devant ma porte. Si tout le monde en faisait autant.', 'Les feuilles des tilleuls, c\'est pour ma pomme. Tous les ans.', 'Ne restez pas là, vous allez me refaire des traces.'],
    cierge: ['Un cierge pour la vendange prochaine. On n\'est jamais trop prudent.'],
    cause: ['On ne dit du mal de personne. On constate.', 'Marcel me raconte 1976. Encore.', 'Vous voulez savoir ce qui se passe au bourg ? Asseyez-vous.'],
    messe: ['Je ne chante pas juste, mais je chante fort.'] },
  marcel: { nom: 'Marcel',
    dit: ['Bonjour, jeunesse.'],
    banc: ['De mon temps, on taillait sans gants. On avait tort, remarquez.', 'Ce banc est à moi le matin. Odette a celui d\'en face, c\'est signé nulle part mais c\'est comme ça.', 'J\'attends le facteur. Il ne m\'apporte rien, mais je l\'attends.'],
    cause: ['En 76, la sécheresse. Demandez à Jeanne, elle adore cette histoire.', 'Il va geler cette nuit. Mon genou ne se trompe jamais.', 'Votre chenin, il était bien l\'an dernier. Je dis ça, je ne dis rien.'],
    messe: ['J\'y vais pour l\'orgue. Et pour l\'apéritif d\'après.'] },
  anselme: { nom: 'Père Anselme',
    dit: ['Bonjour, mon enfant.', 'La porte de l\'église est toujours ouverte. Celle du presbytère, c\'est selon.'],
    chemin: ['Je vais ouvrir la sacristie. Madeleine a encore caché les burettes.', 'Je compte les ardoises du chevet en passant. Il en manque toujours une.'],
    breviaire: ['Je lis mon bréviaire. Enfin, je le tiens.', 'La cour du Cloître, cent pas dans un sens, cent dans l\'autre. C\'est ma salle de sport.', 'Saint Vincent, patron des vignerons. Vous êtes entre de bonnes mains.'] },
  facteur: { nom: 'Le facteur',
    dit: ['Bonjour ! Rien pour vous aujourd\'hui, je crois.'],
    tournee: ['Trois boîtes dans la cour, et pas une à la même hauteur.', 'Des calendriers ? J\'en ai. J\'en ai toujours.', 'Les factures arrivent à l\'heure. Les cartes de vœux, c\'est selon.'] },
  gaston: { nom: 'Gaston',
    dit: ['Salut, voisin !'],
    bois: ['Je rentre du bois. La cheminée en mange plus que moi.', 'Du chêne de trois ans. Le reste, ça fume.', 'Qui rentre son bois en décembre l\'a mal compté en septembre. C\'est moi.'],
    barrique: ['Une barrique, ça se roule, ça ne se porte pas. Mon dos confirme.', 'Je la change de cave. Elle était bien là-bas, mais Marthe a ses idées.', 'Dans la roche, il fait la même fraîcheur toute l\'année. On y est mieux qu\'à la maison.'],
    cause: ['Lucien dit que sa grange est plus vieille que ma cave. C\'est faux, et il le sait.', 'On refait le monde. Ça n\'avance pas vite.', 'Le dimanche, on ne roule pas de barrique. On en parle.'] },
  marthe: { nom: 'Marthe',
    dit: ['Bonjour ! Vous montez à la coopérative ?'],
    puits: ['Ce puits a plus de mémoire que tout le hameau.', 'Je vérifie qu\'il y a toujours de l\'eau. Il y en a toujours.'],
    banc: ['Le soleil d\'hiver, il faut le prendre quand il passe.', 'Je surveille Gaston. Il travaille mieux quand on le regarde.', 'Tout ce qui monte à la coopérative passe devant mon banc. Je tiens les comptes.'],
    courrier: ['Des réclames, des réclames, et une carte de ma sœur.'] },
  lucien: { nom: 'Lucien',
    dit: ['Bien le bonjour.'],
    paille: ['Je range la paille avant la pluie. Il ne pleuvra pas, mais je la range.', 'Cette charrette a fait plus de vendanges que vous et moi réunis.', 'Dans la grange, il y a de tout. Je ne sais plus quoi, mais de tout.'],
    courrier: ['Le journal, et rien d\'autre. C\'est très bien comme ça.'],
    cause: ['Ma grange est plus vieille que la cave de Gaston. Il le sait.', 'On regarde passer les citernes. C\'est notre cinéma.'] },
  sylvie: { nom: 'Sylvie',
    dit: ['Bonjour ! Vous cherchez quelqu\'un ?'],
    bacs: ['Le jaune le mardi, le gris le vendredi. Ici, tout le monde le sait, et tout le monde se trompe.', 'Je sors mes poubelles. C\'est le grand rendez-vous de la rue.', 'Si le camion passe avant moi, la journée est fichue.'],
    balai: ['Depuis que la rue continue vers les Merisiers, je balaie aussi les feuilles des voisins.'],
    cause: ['On parle de la haie de thuyas. On ne parle que de ça depuis trois ans.', 'Patrick trouve que sa voiture est sale. Elle brille.'] },
  karim: { nom: 'Nabil',
    dit: ['Bonjour !'],
    voiture: ['On part trois jours. On emporte de quoi tenir trois mois.', 'Le coffre est plein. Il reste la moitié des cartons.', 'Chaque année je dis qu\'on voyagera léger.'],
    sansVoiture: ['Tiens. Elle était garée là ce matin.', 'Ma femme a dû la prêter. Elle prête tout.'] },
  colette: { nom: 'Colette',
    dit: ['Bonjour, bonjour.'],
    courrier: ['Je viens au courrier. C\'est ma promenade.', 'L\'armoire aux lettres, c\'est notre place du village.'],
    banc: ['Ici, avant, c\'était de la vigne. Du gamay. Pas fameux, entre nous.', 'Je regarde le petit faire du vélo. Il tourne mieux que son père.', 'Avant, c\'était une impasse. Maintenant on passe, et on se dit bonjour.'] },
  patrick: { nom: 'Patrick',
    dit: ['Salut !'],
    voiture: ['Je l\'astique tous les samedis. Elle ne sort pas beaucoup, mais elle est propre.', 'Attention à la peinture, elle sèche. Enfin, elle brille.', 'Les tracteurs du coin passent et repassent. Moi je frotte.'],
    balai: ['Je balaie devant chez moi. Demain, ce sera à refaire.', 'Les feuilles de l\'érable du parking finissent toutes ici.'],
    sansVoiture: ['Bon. Je frotterai l\'allée, alors.', 'Quelqu\'un a emprunté ma voiture. Propre, au moins.'],
    cause: ['On parle de la haie de thuyas. Elle dépasse, non ?', 'Sylvie sait toujours quel bac sortir. C\'est notre mémoire.'] },
  theo: { nom: 'Théo',
    trampoline: ['Regardez ! Je touche presque le toit !', 'Encore cent sauts et je rentre. Promis.', 'C\'est mercredi dans ma tête tous les jours.'] },
  // (26/12/2026) les faubourgs du sud-ouest : le Faubourg des Carriers, la Croix-Verte (faubourgs.js)
  fernand: { nom: 'Fernand',
    dit: ['Bonjour, jeune.', 'Ici, c\'est le faubourg. Le bourg, c\'est en face, ils se croient à la ville.'],
    banc: ['Mon grand-père tirait la pierre de ce coteau. Toutes ces maisons, c\'est lui, un peu.', 'Je surveille les voitures. Personne ne me l\'a demandé.', 'Le tuffeau, ça se taille au couteau quand il sort, et ça durcit à l\'air. Comme moi.', 'Du banc, j\'entends le relais. À midi, ça sent le plat du jour jusqu\'ici.'],
    wagonnet: ['Ce wagonnet, je l\'ai poussé. Enfin, mon père. Moi je montais dedans.', 'Ils l\'ont posé là pour faire joli. Il a fait plus que ça, dans sa vie.'] },
  nadia: { nom: 'Nadia',
    dit: ['Bonjour ! Vous montez à la Croix-Verte ?'],
    balai: ['La vigne d\'en face m\'envoie ses feuilles. Je les lui rends.', 'Un trottoir étroit, c\'est vite balayé. C\'est son seul avantage.', 'Attention au bac, il roule tout seul quand ça souffle.'],
    cause: ['On se demande qui a encore renversé un bac. On a notre idée.', 'Bruno retape sa remise. Depuis que je le connais.'] },
  bruno: { nom: 'Bruno',
    dit: ['Salut !'],
    voiture: ['Des cartons pour la brocante. Ma remise déborde, il paraît.', 'Je charge, je décharge, et le dimanche je frotte.', 'Elle a vu du pays, cette voiture. Surtout la départementale.'],
    sansVoiture: ['Elle était là. Je l\'ai garée moi-même.', 'Bon. Quelqu\'un en avait plus besoin que moi.'],
    cause: ['La porte cochère, je la repeins au printemps. Je le dis tous les ans.', 'Nadia balaie pour toute la rue. On lui doit une tournée.'] },
  ginette: { nom: 'Ginette',
    dit: ['Bonjour, mon grand.', 'Asseyez-vous, il y a de la place tout autour.'],
    banc: ['Ce tilleul, on y a dansé dessous. Il n\'a rien dit à personne.', 'Je compte les points des boulistes. Ils trichent tous les deux.', 'L\'eau du puits est bonne. Personne n\'en boit, mais elle est bonne.', 'En été, on ne voit plus le ciel sous ses feuilles. Là, on voit tout.'] },
  raymond: { nom: 'Raymond',
    dit: ['Bonjour ! Vous jouez ?'],
    boules: ['Je tire, Jacky pointe. Enfin, il essaie.', 'Le terrain penche vers la vigne. C\'est pour ça que je perds.', 'On joue l\'apéritif. Ça motive.', 'Regardez-moi ce carreau. Non, pas celui-là, le prochain.'],
    courrier: ['Des réclames, et le bulletin de la commune. Rien de neuf.'] },
  jacky: { nom: 'Jacky',
    dit: ['Salut, la compagnie !'],
    boules: ['Raymond mesure avec son pied. Son pied change de taille selon les jours.', 'Le cochonnet est à moi. Il me porte chance, des fois.', 'Encore une mène et je gagne. Je le sens.', 'Ne marchez pas là, vous allez bouger le jeu.'] },
  mireille: { nom: 'Mireille',
    dit: ['Bonjour ! Beau temps pour un mois de décembre.'],
    balai: ['Je fais mon bout de trottoir. Le reste, c\'est à la commune, il paraît.', 'Les voitures soulèvent tout. Vous roulerez doucement, hein ?'],
    canards: ['Je leur apporte du pain dur. Ne le répétez pas, il paraît qu\'il ne faut pas.', 'Le blanc, c\'est le chef. Le brun fait ce qu\'il veut quand même.', 'Ma mère lavait ses draps ici. Moi, je viens voir les canards.'] },
  bastien: { nom: 'Bastien',
    dit: ['Bonjour !'],
    bacs: ['Le jaune le mardi, le gris le vendredi. Je l\'ai noté sur le frigo.', 'Au fond d\'une impasse, le camion passe en dernier. J\'ai le temps.'],
    voiture: ['Elle est blanche. Dans une impasse avec des vignes autour, c\'est du travail.', 'Je frotte, et lundi elle reprend la départementale.'],
    sansVoiture: ['Tiens, elle n\'est plus là. Elle était propre, pourtant.', 'On me l\'a empruntée. J\'espère qu\'on me la rendra propre.'] },
  // (27/12/2026) le Midi : le boulevard, la résidence, les jardins ouvriers, le clos Marguerite, les maisons de ville (midi.js)
  marius: { nom: 'Marius',
    dit: ['Bonjour ! Vous venez pour des poireaux ?'],
    jardin: ['En décembre, le jardin dort. Moi, je le borde.', 'Je paille. La terre a froid aux pieds, comme tout le monde.', 'Les poireaux, il faut les arracher avant qu\'il gèle fort. Ou après. Ça dépend à qui on demande.', 'Le récupérateur est plein. Pour une fois que la pluie sert.'] },
  gisele: { nom: 'Gisèle',
    dit: ['Bonjour !'],
    jardin: ['Mes choux rouges sont plus beaux que ceux de Marius. Ne lui dites rien.', 'Je nettoie mes planches. Au printemps, je n\'aurai plus d\'excuse.'],
    banc: ['Du banc, je vois tourner le moulin. C\'est ma télévision.', 'Avant le boulevard, on n\'entendait que les ailes. Maintenant, on voit passer du monde.', 'Ce verger est à tout le monde. Les pommes aussi, en principe.'] },
  noemie: { nom: 'Noémie',
    dit: ['Bonjour ! Je suis au deuxième, côté moulin.'],
    bacs: ['Le jaune le mardi, le gris le vendredi. La résidence entière compte sur moi.', 'Deux étages avec un sac dans chaque main. Qui a besoin d\'une salle de sport ?'],
    cartons: ['Encore des cartons. J\'ai emménagé depuis longtemps, pourtant.', 'Je trie. Ce qui part, ce qui reste, et ce qui part vraiment.'] },
  lison: { nom: 'Lison',
    dit: ['Bonjour !'],
    square: ['Le toboggan, ils l\'ont pris dans tous les sens. Sauf le bon.', 'Encore cinq minutes. Je dis ça depuis une demi-heure.', 'Le bonnet, on le garde ! Pardon, je ne parlais pas à vous.'] },
  samir: { nom: 'Samir',
    dit: ['Salut !'],
    garage: ['Elle fait un bruit. Je cherche. Elle aussi.', 'Mon garage est plein, alors je bricole devant. C\'est plus convivial.', 'Le chien surveille les outils. Il en a déjà enterré deux.'],
    sansVoiture: ['Elle ne démarrait pas ce matin. Quelqu\'un a trouvé le truc, on dirait.', 'Bon. Je vais ranger les outils, alors.'] },
  edgar: { nom: 'Edgar',
    dit: ['Bonjour.'],
    courrier: ['Que des publicités. Et une carte de vœux en avance.'],
    balai: ['Les feuilles des tilleuls sont magnifiques. Surtout chez le voisin.', 'Je balaie avant que ça gèle. Après, c\'est du patinage.'] },
  minot: { dit: ['Le dernier au toboggan a perdu !', 'C\'est moi le chat !', 'Regarde, je vole !', 'Non, c\'est mon tour !'] },
  violette: { nom: 'Violette',
    dit: ['Bonjour, mon grand.'],
    banc: ['Huit maisons, huit portes, huit couleurs. La mienne est la plus jolie.', 'On met une laine et on sort. À nos âges, un jardin, ça se regarde assis.', 'Achille raconte toujours la même histoire. Elle est bonne, remarquez.'] },
  achille: { nom: 'Achille',
    dit: ['Mes respects.'],
    balai: ['Mon seuil d\'abord, celui de Violette ensuite. C\'est de la galanterie.'],
    cause: ['Je lui disais justement que l\'hiver sera doux. Elle ne me croit pas.', 'On refait le monde. Le jardin commun est déjà fait.'] },
  bertille: { nom: 'Bertille',
    dit: ['Bonjour !'],
    jardiniere: ['Des jardinières à hauteur de main. Mon dos dit merci.', 'Un peu de thym, un peu de choux. Et tout le monde se sert.'],
    banc: ['J\'attends les mésanges. Elles ont leurs heures, comme moi.'] },
  yvonne: { nom: 'Yvonne',
    dit: ['Bonjour !'],
    bacs: ['Je sors le sac de tout le monde. Ça me fait ma promenade.'],
    balai: ['Un petit chez-soi, c\'est vite balayé. C\'est tout l\'avantage.'],
    seuil: ['Je guette le facteur. Il passe toujours quand je rentre.'] },
  farid: { nom: 'Farid',
    dit: ['Salut !'],
    balai: ['Devant la porte cochère, tout le monde se gare. Alors je balaie, ça les gêne.'],
    cause: ['Avec Léonie, on parle de la rue. Elle va enfin quelque part, cette rue.', 'Les murs de moellons, ça garde le frais l\'été. Et le froid l\'hiver.'] },
  leonie: { nom: 'Léonie',
    dit: ['Bonjour.'],
    courrier: ['Une lettre écrite à la main. Je la garde pour ce soir.'],
    cause: ['Farid veut planter une glycine. Je lui ai dit : une seule.', 'On est bien, ici. Le bourg d\'un côté, les vignes de l\'autre.'] },
  honore: { nom: 'Honoré',
    dit: ['Bonjour, bonjour.'],
    balai: ['Je descends mon escalier, je balaie, je remonte. Voilà ma gymnastique.'],
    trottoir: ['De mon balcon, je vois tous les matchs. Je connais mieux l\'équipe que l\'entraîneur.'] },
  margaux: { nom: 'Margaux',
    dit: ['Bonjour ! Oui, c\'est normal, le toit plat.'],
    courrier: ['Le facteur a mis du temps à trouver la boîte aux lettres. Elle est grise sur gris.'],
    voiture: ['Je la rince. Le gravier, c\'est une idée d\'architecte.'],
    sansVoiture: ['L\'abri est vide. C\'est plus pur, remarquez.'] },
  // (ceux qui flânent : sans prénom)
  // (27/12/2026) le Clos du Bourg (clos.js : leurs heures ; des prénoms inventés, aucun chiffre)
  capucine: { nom: 'Capucine', dit: ['Bonjour ! Touchez, sentez, tout est frais.'],
    balai: ['Le matin, je balaie des pétales. Il y a pire.'], seuil: ['En décembre, on me demande du houx et des roses. Jamais ensemble.', 'Vous avez des vignes ? Moi j\'ai des pivoines. On attend tous les deux le printemps.', 'Une couronne pour la porte du chai ? Ça porte bonheur, à ce qu\'il paraît.'] },
  joel: { nom: 'Joël', dit: ['Bonjour. Le fauteuil est libre, je dis ça.'],
    seuil: ['Un coup de ciseaux avant les fêtes ? Regardez-vous dans la vitrine, et décidez.', 'Je coupe, j\'écoute, je ne répète rien. Enfin, presque rien.'], balai: ['Il en tombe, des cheveux. On pourrait en rembourrer un canapé.'],
    cause: ['Solène me prête des livres. Je les lis entre deux couleurs.', 'Elle dit que je parle trop. Je suis coiffeur, c\'est dans le métier.'] },
  solene: { nom: 'Solène', dit: ['Bonjour ! Entrez au chaud, on peut feuilleter.'],
    cartons: ['Encore un carton de nouveautés. La table n\'est pas extensible, elle.', 'Les beaux livres, c\'est surtout de beaux poids.'], cause: ['Joël connaît la fin de tous les romans. Il les raconte, en plus.'],
    lit: ['Chut. Il me reste deux pages.', 'Je lis dehors, ça fait envie aux passants. C\'est ma vitrine.'] },
  gerard: { nom: 'Gérard', dit: ['Bonjour ! Un petit café ?'],
    balai: ['La terrasse d\'abord, le café ensuite. Dans cet ordre, sinon je m\'assois.'], seuil: ['En terrasse, même en décembre. Les habitués sont increvables.', 'J\'ai mis votre chenin à la carte. Il part mieux que mes blagues.', 'D\'ici, je vois la vigne. Un café qui a vue sur la vigne, ça se mérite.'] },
  yvette: { nom: 'Yvette', dit: ['Bonjour, bonjour.'],
    terrasse: ['Bernard paie le café, je paie la conversation.', 'On est mieux dehors. Dedans, il y a la radio.', 'Avant, ici, c\'était tout en vigne. Maintenant il y a des vitrines, mais ils ont gardé le clos.'] },
  bernard: { nom: 'Roland', dit: ['Salut, la vigne.'],
    terrasse: ['J\'ai vendangé là où vous êtes assis. Enfin, debout.', 'Yvette parle, je bois. Chacun son rôle.', 'Le café refroidit vite. C\'est pour ça que j\'en reprends.'] },
  agathe: { nom: 'Agathe', dit: ['Bonjour ! Vous aimez le chèvre ? Alors entrez.'],
    cartons: ['La livraison du matin. Ne respirez pas trop fort, il y a du bien fait là-dedans.'], seuil: ['Un sainte-maure avec un chenin sec. Je ne vous apprends rien.', 'Je sors prendre l\'air. L\'air me remercie.'] },
  rosalie: { nom: 'Rosalie', dit: ['Coucou, en bas !'],
    balcon: ['Coucou, en bas ! Je vous vois, moi.', 'De mon balcon, j\'ai la rue, le café et les vignes. Je n\'ai pas la télé, pour quoi faire ?', 'Mettez votre écharpe ! Moi j\'ai la mienne, et je suis assise.'] },
  lila: { nom: 'Lila', dit: ['Bonjour !'], jeux: ['Plus haut ! Encore plus haut !', 'Je vois le clocher quand je monte.', 'Je suis pas fatiguée. Du tout.'], gouter: ['On a fini l\'école ! On reste jusqu\'à la nuit.'] },
  noe: { nom: 'Noé', dit: ['Salut !'], jeux: ['Je vais plus haut que Lila.', 'Vous avez un tracteur ? Un vrai ?'], gouter: ['J\'ai des devoirs. Mais pas ici.'] },
  zoe: { nom: 'Zoé', dit: ['Bonjour.'], jeux: ['Ça tourne ! Tout tourne !', 'Vous aussi, vous tournez.'], gouter: ['Encore un tour, et après on rentre. C\'est maman qui l\'a dit.'] },
  gamin: { nom: '', dit: ['Chat ! C\'est toi le chat !', 'On joue à la vendange. Moi je suis le tracteur.', 'Le toboggan, il est glacé. C\'est mieux, ça va plus vite !'] },
  claire: { nom: 'Claire', dit: ['Bonjour.'], jeux: ['Je suis assise, c\'est exceptionnel. Ne le dites à personne.', 'Dix minutes, j\'ai dit. Il y a une heure.'], gouter: ['Le square après l\'école, c\'est sacré. Même quand il gèle.'] },
  // le jardin du Presbytère (jardin.js, 27/12/2026) : le jardinier de la commune, la dame du banc
  isidore: { nom: 'Isidore', dit: ['Bonjour ! Marchez où vous voulez, la pelouse dort jusqu\'en mars.'],
    rateau: ['Les feuilles du tilleul, je les ramasse. Celles du cèdre, il les garde.', 'Avant, il y avait des bureaux ici. Ils sont partis aux Coteaux. Les merles sont revenus.', 'Un jardin, c\'est comme une vigne : on taille l\'hiver, on récolte les compliments l\'été.'],
    fagots: ['Les rosiers sont taillés. Je porte le bois à la cabane, ça fera du petit feu.', 'Vous taillez en Guyot, au domaine ? Moi je taille au sécateur et à l\'instinct.'] },
  leontine: { nom: 'Léontine', dit: ['Bonjour. Asseyez-vous, le banc est à tout le monde.'],
    banc: ['Petite, je venais ici chercher les œufs du presbytère. Il y avait des poules, là, sous le cèdre.', 'D\'ici on voit le chevet de Saint-Vincent. On ne le voyait plus. On le revoit.', 'Le bassin gèle une fois par hiver. Isidore dit que c\'est pour faire joli.'] },
  armand: { nom: 'Armand', dit: ['Bonjour, jeunesse.'],
    banc: ['Je surveille les petits. Ils ne le savent pas, mais je surveille.', 'La fontaine vient du vieux pressoir. Le reste, je l\'ai vu pousser.', 'Le tourniquet, j\'ai essayé. Une fois.'] },
  etienne: { nom: 'Étienne', dit: ['Bonjour ! Vous cherchez la cour ? Vous y êtes.'],
    velo: ['Un vélo, ça se graisse. Comme un pressoir.', 'Elle roulait déjà quand j\'étais gosse, cette bécane.'], bois: ['Je rentre du bois. L\'atelier est beau, mais il est grand.'], cause: ['Blandine et moi, on se partage la cour. Elle a le soleil, j\'ai l\'ombre.'] },
  blandine: { nom: 'Blandine', dit: ['Bonjour ! Entrez par le porche, c\'est ouvert à tout le monde.'],
    bacs: ['Les bacs, c\'est mardi et vendredi. Tout le monde le sait, personne ne le fait.'], cour: ['Sous ce tilleul, on faisait des tonneaux. Maintenant on y fait la sieste.', 'On a mis une guirlande. La cour a rajeuni.'], cause: ['On refait le monde. En commençant par la cour.'] },
  mathieu: { nom: 'Mathieu', dit: ['Bonjour.'], matin: ['Je pars travailler. Enfin, j\'y pense.'], soir: ['Une journée de faite.'],
    voiture: ['Je l\'astique, et il pleuvra demain. C\'est la règle.'], sansVoiture: ['Ma voiture était là. J\'en suis presque sûr.'] },
  delphine: { nom: 'Delphine', dit: ['Bonjour !'], balai: ['Le trottoir est neuf, alors je le garde neuf.'], courses: ['Le fromage, les fleurs, un livre. Je n\'ai pas quitté la rue.'] },
  // (27/12/2026) les Hauts du Bourg, la Garenne (nord.js ; des prénoms inventés, aucun chiffre)
  tanguy: { nom: 'Tanguy',
    dit: ['Salut ! Attention au bois, ça accroche.'],
    camionnette: ['Trois portes à poser aux Varennes. Avec la rue neuve, j\'y suis en deux minutes.', 'Les serre-joints, la colle, le café. Dans cet ordre, sinon j\'oublie le café.', 'La grange, c\'est mon atelier et mon salon. Je mets de la sciure partout.'],
    sansVoiture: ['Ma camionnette ? Elle était là, avec mes outils dedans.', 'Bon. Je livrerai à pied, alors.'],
    retour: ['Tout ce que je n\'ai pas posé, je le rapporte.', 'Une bonne journée. Il me reste tous mes doigts.'],
    balai: ['La cour, on la balaie chacun son samedi. Enfin, surtout moi.'] },
  solange: { nom: 'Armelle',
    dit: ['Bonjour ! Vous venez voir le verger ?'],
    verger: ['Un pommier, ça se taille l\'hiver, comme votre vigne.', 'Les pommes de garde sont à la cave. Celles-là, c\'est pour les merles.', 'Le gui, c\'est joli à Noël, mais mes arbres s\'en passeraient.'],
    ruches: ['Doucement. Elles dorment en boule, on ne frappe pas à la porte.', 'L\'hiver, je leur parle tout bas. Elles me connaissent.'],
    banc: ['D\'ici, on voit vos vignes. C\'est mon calendrier.', 'Avant, derrière le bar, c\'était un cul-de-sac. Maintenant, on passe me dire bonjour.'] },
  aristide: { nom: 'Aristide',
    dit: ['Bonjour, bonjour.', 'La pompe marche encore. Il faut lui demander gentiment.'],
    banc: ['Toute la rue venait tirer l\'eau ici. Les nouvelles aussi.', 'Je regarde passer les voitures. Avant, je regardais pousser l\'herbe.', 'Mon banc, c\'est celui du haut. L\'autre est à qui veut.'] },
  irene: { nom: 'Irène',
    dit: ['Bonjour ! Vous descendez au bourg ?'],
    balai: ['Façade sur la rue, pas de jardin devant. Alors je soigne le trottoir.', 'Les tilleuls de la placette m\'envoient tout. Même en décembre.'],
    cause: ['Avec Blaise, on partage le mur, le toit et les nouvelles.', 'La mairie est au bout de la rue. On entend tout avant tout le monde.'] },
  blaise: { nom: 'Blaise',
    dit: ['Bonjour.'],
    courrier: ['Du courrier pour Irène. Le facteur nous confond, on a la même porte ou presque.'],
    cause: ['Volets bleus, c\'est moi. Volets rouges, c\'est Irène. On a failli se fâcher pour la couleur.', 'Je lui dis que la pompe goutte. Elle me dit que c\'est son charme.'] },
  elodie: { nom: 'Élodie',
    dit: ['Bonjour ! Pardon, je cherche une moufle.'],
    jeux: ['Encore cinq minutes, Malo ! Les cinq minutes durent depuis une heure.', 'C\'est pour le pré qu\'on a choisi les Merisiers. Et pour le banc.', 'Celui qui a mis une bosse au milieu du pré, je lui enverrai la lessive.'],
    ecole: ['Ils descendent à l\'école par la rue des Hauts. Je les regarde jusqu\'au tournant.'] },
  malo: { nom: 'Malo',
    dit: ['Salut !'],
    jeux: ['On dit que le rouge, c\'est de la lave !', 'Je suis monté tout en haut. Maman n\'a pas vu.', 'Tu joues ? T\'es le loup.'] },
  ines: { nom: 'Inès',
    dit: ['Bonjour !'],
    jeux: ['Malo triche, il a touché la lave.', 'Moi, je veux la balançoire de gauche. Elle va plus haut.', 'J\'ai compté les sapins de la rue. J\'ai perdu le compte à la résidence.'] },
  romain: { nom: 'Romain',
    dit: ['Bonjour !'],
    bacs: ['Le jaune le mardi, le gris le vendredi. Et je me trompe le lundi.', 'Si un tracteur passe, je rentre le bac. Question d\'habitude.'],
    balai: ['Mon allée est petite. C\'est pour ça que je l\'aime.'],
    sansVoiture: ['Plus de voiture. Au moins, l\'allée est vite balayée.'],
    soir: ['Le soir, toutes les fenêtres s\'allument une par une. C\'est mieux que la télé.'] },
  hakim: { nom: 'Hakim',
    dit: ['Bonsoir !'],
    car: ['Le car était à l\'heure. Il faut le dire quand ça arrive.', 'Par la sente, je gagne cinq minutes. Et un peu d\'air.', 'Je rentre. Quelqu\'un fait une soupe dans la rue, je la sens d\'ici.'] },
  paulette: { nom: 'Georgette',
    dit: ['Bonjour, bonjour.', 'J\'habite au premier. J\'ai le balcon avec la guirlande.'],
    courrier: ['Une carte de ma sœur. Elle écrit petit, il va me falloir mes lunettes.'],
    banc: ['En avril, sous ces merisiers, on est dans du blanc.', 'De mon balcon, je vois la cave coopérative. De mon banc, je vois tout le monde.'] },
  mathilde: { nom: 'Mathilde',
    dit: ['Bonjour ! Vous cherchez des poireaux ?'],
    potager: ['On paille, on range, on attend. Le potager, c\'est surtout attendre.', 'Six carrés pour toute la rue. Les choux sont à tout le monde, les limaces aussi.', 'L\'épouvantail porte la chemise d\'Octave. Il ne l\'a pas encore reconnue.'],
    cause: ['Octave veut des topinambours. On vote, on est contre.'] },
  octave: { nom: 'Octave',
    dit: ['Bonjour !'],
    balai: ['Trois maisons en bande, trois façons de balayer. La mienne est la bonne.'],
    cause: ['Cet épouvantail a une chemise qui me dit quelque chose.', 'J\'ai apporté du marc de votre pressoir pour le compost. Demandez à Marc.'] },
  // les services de la commune (services.js : leurs heures ; des prénoms inventés, aucun chiffre)
  helene: { nom: 'Hélène', dit: ['Bonjour ! La pharmacie est ouverte, entrez.'],
    balai: ['Un coup de balai avant d\'ouvrir. Les feuilles du tilleul adorent mon seuil.', 'J\'ouvre dans un instant. La croix s\'allume, et c\'est parti.'],
    seuil: ['Je prends l\'air entre deux ordonnances.', 'En décembre, tout le monde tousse. Sauf les vignerons, à les entendre.', 'Couvrez-vous, vous. Conseil de pharmacienne.'] },
  docteur: { nom: 'Le docteur Aubin', dit: ['Bonjour. Vous avez bonne mine, continuez.'],
    pause: ['Ma pause. Dix minutes de banc, c\'est moi qui me les prescris.', 'La salle d\'attente est pleine. Le banc, lui, est libre.'],
    seuil: ['Un peu d\'air, et j\'y retourne.'] },
  huguette: { nom: 'Huguette', dit: ['Bonjour, mon grand.'],
    boucher: ['Deux tranches de jambon, pas trop fines. Je lui dis à chaque fois.', 'Il me garde un os pour le chien de ma voisine.'], ordonnance: ['Je passe à la pharmacie, et après je m\'assois. Dans cet ordre.'],
    banc: ['La pharmacie, le boucher, la poste. Et le banc au milieu : tout est là.', 'D\'ici, je vois qui va à la poste et qui n\'y va pas.', 'Ce banc est mieux que celui d\'Odette. Ne lui répétez pas.'] },
  boucher: { nom: 'Jérôme', dit: ['Bonjour ! Qu\'est-ce que je vous sers ?'],
    balai: ['Le pas de la porte d\'abord, la viande ensuite. L\'ordre, c\'est le métier.'],
    seuil: ['Pour Noël, la volaille, il faut la réserver. Les gens y pensent la veille.', 'Avec mes rillettes, un chenin. Vous voyez, je vous fais de la réclame.', 'Je souffle. À onze heures, il y aura la queue jusqu\'au tilleul.'],
    soir: ['Dernier coup de feu. Il me reste du boudin blanc, si le cœur vous en dit.'] },
  yannick: { nom: 'Yannick', dit: ['Bonjour ! Je file.'],
    tournee: ['Moi aussi, j\'ai ma tournée. Mais mes cartons, c\'est des compresses.', 'L\'infirmier passe, qu\'il pleuve ou qu\'il gèle.'],
    voiture: ['Un coup de chiffon. Je fais tout le canton avec, elle en voit.'],
    sansVoiture: ['Ma voiture ! Et tous mes patients qui m\'attendent !', 'Si vous la croisez, dites-lui que je la cherche.'] },
  aurelie: { nom: 'Aurélie', dit: ['Bonjour.'],
    attente: ['J\'attends mon tour dehors. Dedans, tout le monde tousse.', 'Le docteur a du retard. Il a toujours du retard. Mais il écoute.'] },
  monique: { nom: 'Monique', dit: ['Bonjour !'],
    balai: ['Le comité des fêtes, c\'est d\'abord un balai.', 'Il y a le loto, le repas des aînés, la chorale. Et moi, avec mon balai.'],
    cartons: ['Les guirlandes sont dans les cartons. Enfin, dans l\'un des cartons.', 'Je rentre la décoration. Il en manque toujours une moitié.'],
    seuil: ['Si vous cherchez une salle pour une dégustation, on s\'arrangera.', 'Je prends l\'air. Dedans, ça sent la peinture et le café.'] },
  nadine: { nom: 'Nadine', dit: ['Bonjour ! Le guichet est ouvert.'],
    levee: ['Je relève la boîte. À cette saison, ce sont les cartes de vœux.', 'Tout ça part ce soir. Enfin, tout ce qui est timbré.'],
    seuil: ['Les colis de Noël, je ne vous raconte pas. Si, je vous raconte : il y en a partout.', 'Si vous envoyez du vin, emballez bien. J\'ai vu des drames.'] },
  thierry: { nom: 'Thierry', dit: ['Salut.'],
    dab: ['Un peu de liquide pour le marché. Les producteurs préfèrent.', 'Il me demande mon code. Je ne vous regarde pas, vous ne me regardez pas.'], colis: ['J\'ai un colis à poster. Du vin, bien emballé.'],
    banc: ['Je souffle cinq minutes. Après, il y a l\'entraînement des petits.'] },
  bellanger: { nom: 'Monsieur Bellanger', dit: ['Bonjour. Si ça roule, c\'est que ça marche.'],
    capot: ['Celle-là, elle a une courroie qui chante. Je vais la faire taire.', 'Votre tracteur, je ne touche pas. Chacun son métier.', 'Une voiture, ça s\'écoute. Les gens n\'écoutent plus.'],
    samedi: ['Le samedi, je range l\'atelier. Enfin, je regarde l\'atelier.'],
    sansVoiture: ['Elle était là, cette voiture. Vous ne l\'auriez pas vue partir ?', 'On m\'a pris la voiture d\'un client. Je vais devoir expliquer ça.'] },
  enzo: { nom: 'Mattéo', dit: ['Bonjour !'],
    pieces: ['Le patron veut ses pièces. Tout de suite, comme toujours.', 'Un carton de plaquettes, un carton de filtres. Je fais les kilomètres à pied.'],
    balai: ['L\'apprenti balaie. C\'est écrit nulle part, mais c\'est comme ça.'] },
  pompiste: { nom: 'Lucas', dit: ['Bonjour ! Les pompes sont libres.'],
    balai: ['Je nettoie la piste avant le monde du matin.'],
    seuil: ['Il y a du café à la boutique. Du vrai, presque.', 'Le gonflage est au bout, après l\'atelier. C\'est gratuit, c\'est rare.', 'Vous venez en tracteur ? Aucun problème, l\'auvent est haut.'] },
  cliente: { nom: 'Sandrine', dit: ['Bonjour.'],
    plein: ['Je fais le plein et le pare-brise. Avec ce soleil bas, on ne voit rien.', 'Les essuie-glaces sont morts. Je passe au garage après.'],
    sansVoiture: ['Ma voiture ! Elle était à la pompe il y a une minute.', 'Bon. Je vais rentrer à pied, alors.'] },
  adjudant: { nom: 'L\'adjudant Morvan', dit: ['Bonjour. Tout est calme, et c\'est très bien.'],
    camion: ['Vérification du matin : les niveaux, les tuyaux, l\'échelle. Tous les jours.', 'Il est beau, hein ? On le bichonne.', 'La tour, c\'est pour faire sécher les tuyaux. Les gens croient que c\'est pour la vue.'],
    cause: ['Rien à signaler. C\'est ma phrase préférée.', 'On recrute des volontaires, si le cœur vous en dit.'] },
  sapeur: { nom: 'Lisa', dit: ['Bonjour !'],
    balai: ['L\'aire doit rester propre : le camion sort par là.', 'Volontaire depuis le printemps. Le balai fait partie de la formation.'],
    cause: ['L\'adjudant dit que tout est calme. Il le dit tous les soirs.', 'Le calendrier des pompiers, vous l\'avez pris ?'] },
  suzanne: { nom: 'Suzanne', dit: ['Bonjour.'],
    eau: ['Je remplis l\'arrosoir. Les chrysanthèmes boivent plus qu\'on ne croit.'],
    tombe: ['Un coup de chiffon sur la pierre. Il aimait que ce soit net.', 'Je viens toutes les semaines. On se donne des nouvelles.'],
    recueil: ['Il était vigneron, lui aussi. Il aurait aimé voir vos vignes.'] },
  firmin: { nom: 'Firmin', dit: ['Bonjour, jeune homme. Ou jeune dame, je n\'y vois plus.'],
    recueil: ['Je passe dire bonjour aux copains. Ils sont plus nombreux ici qu\'au café.', 'C\'est calme. On entend les moineaux et le stade, le mercredi.'] },
  coach: { nom: 'Le coach', dit: ['Bonjour. On joue dimanche, venez voir.'],
    entrainement: ['Écartez ! Écartez le jeu !', 'On lève la tête avant de passer. La tête !', 'Vous pouvez taper dans le ballon, on manque de monde au milieu.', 'Ce n\'est pas la taille du terrain qui compte.'] },
  josiane: { nom: 'Josiane', dit: ['Bonjour !'],
    buvette: ['La buvette ouvre pour les petits. Du chocolat chaud, rien de plus fort.', 'C\'est moi qui tiens la buvette. Et les comptes, et les maillots.'],
    gradin: ['Je regarde l\'entraînement. Mon petit-fils est le grand, là-bas. Enfin, le moins petit.'] },
  // (28/12/2026) le faubourg de la Croix : l'entrée de ville, entre l'allée du domaine et le calvaire (croix.js)
  augustin: { nom: 'Augustin', dit: ['Bonjour ! Attention aux étincelles, je bats le fer.'],
    forge: ['Le fer, ça se bat chaud. Les idées aussi.', 'Je refais une grille pour le presbytère. Dix-neuf volutes, toutes pareilles. En principe.', 'L\'arche de votre portail, c\'est mon père qui l\'a forgée. Regardez la grappe, en haut : c\'est sa main.', 'On me demande des girouettes. Des coqs, toujours des coqs. Un jour, je ferai un sanglier.', 'La forge, en décembre, c\'est le seul métier où l\'on n\'a pas froid.'],
    cause: ['Ferdinand veut une grille pour son chai. Il veut surtout un prix d\'ami.', 'On refait le monde. À deux, ça va plus vite.'],
    samedi: ['Le samedi, je range. Enfin, je déplace le désordre.', 'Pas de marteau aujourd\'hui, les voisins dorment. Soi-disant.'] },
  ferdinand: { nom: 'Ferdinand', dit: ['Bonjour ! Alors, on vient voir la concurrence ?'],
    cour: ['Je balaie la cour. Les peupliers ne sont plus là, mais leurs feuilles, si.', 'Entre vignerons, on se prête le matériel et on se cache les bons clients.', 'Votre chenin a bonne réputation, par ici. Je ne dirai rien, je suis jaloux.', 'La taille commence bientôt. Mon dos le sait déjà.'],
    cartons: ['Une commande pour un restaurant. Six cartons, et il faut encore que ça rentre dans le coffre.', 'Je livre moi-même. Le client aime voir la tête de celui qui fait le vin.'],
    cause: ['Augustin me doit une grille depuis la Saint-Vincent. La Saint-Vincent d\'il y a deux ans.', 'On parle du temps. Chez nous, c\'est une conversation sérieuse.'] },
  sidonie: { nom: 'Sidonie', dit: ['Bonjour ! Asseyez-vous donc, il y a de la place.'],
    banc: ['Cette croix, je l\'ai toujours vue là. Les maisons ont poussé autour, comme des champignons.', 'Avant, ici, il n\'y avait que des peupliers et des vaches. Les vaches sont parties les premières.', 'Je compte les cars. Celui de la ligne 12 passe sans s\'arrêter, sauf pour moi.', 'Le forgeron tape, le vigneron râle, le car passe. C\'est mon feuilleton.'] },
  perrine: { nom: 'Perrine', dit: ['Bonjour !'],
    balai: ['Je balaie devant chez moi. Si chacun en faisait autant, le monde serait un trottoir propre.', 'Un trottoir, enfin ! Avant, on marchait dans l\'herbe jusqu\'au bourg.'],
    seuil: ['J\'attends le facteur. Il est toujours en retard d\'une conversation.', 'Je prends l\'air. Dedans, ça sent la soupe.'] },
  gaspard: { nom: 'Gaspard', dit: ['Salut !'],
    car: ['J\'attends le car. Il passe quand il veut, c\'est son charme.', 'Je travaille à la zone d\'activités. En car, j\'ai le temps de me réveiller.'],
    cause: ['Madame Eulalie me raconte la rue. Elle sait tout, elle habite ici depuis toujours.', 'On discute. Elle me donne des nouvelles, je lui porte ses courses.'] },
  eulalie: { nom: 'Eulalie', dit: ['Bonjour, mon petit !'],
    balai: ['Je balaie mon seuil. À mon âge, c\'est ma gymnastique.', 'Ma maison est la plus basse de la rue. Comme ça, le vent passe au-dessus.'],
    cause: ['Ce jeune homme est bien élevé. Il dit bonjour et il essuie ses pieds.', 'Je lui apprends le nom des gens. Il faut bien que quelqu\'un s\'en souvienne.'] },
  hortense: { nom: 'Hortense', dit: ['Bonjour !'],
    porche: ['Sous ce porche, on changeait les chevaux. Maintenant, on y gare les poussettes.', 'Le relais a deux siècles. Les courants d\'air aussi.', 'Je balaie le passage. Les feuilles entrent par un bout et ne ressortent jamais par l\'autre.'],
    bacs: ['Les bacs, c\'est le mardi et le vendredi. Je le sais, c\'est toujours moi.', 'Je sors les bacs de la cour. Par le porche, comme les diligences.'] },
  anatole: { nom: 'Anatole', dit: ['Bonjour. Vous admirez la tourelle ? Tout le monde l\'admire.'],
    courrier: ['Le courrier. Des catalogues, encore des catalogues.', 'J\'attends une lettre de ma sœur. Elle écrit comme elle parle : longtemps.'],
    grille: ['Je regarde passer la route. De ma grille, on voit qui va au bourg et qui en revient.', 'L\'escalier est dans la tourelle. Cinquante-deux marches. Je les compte pour ne pas penser à mes genoux.', 'Mon grand-père a fait bâtir la tourelle pour voir ses vignes. Aujourd\'hui, je vois surtout les vôtres.'] },
  apolline: { nom: 'Apolline', dit: ['Bonjour !'],
    car: ['Le car de la gare routière passe dans dix minutes. Ou dans vingt.', 'Sous l\'abri, on est bien. Il ne manque qu\'un café.'],
    calvaire: ['Je lis au pied du calvaire. C\'est le seul banc du coin qui a le soleil le matin.', 'D\'ici, on voit tout le bourg arriver. Et repartir.'] },
  clotilde: { nom: 'Clotilde', dit: ['Bonjour !'],
    bacs: ['Six logements, trois bacs, et c\'est moi qui les descends. Je note tout.', 'Le bac jaune, c\'est pour le tri. Je le dis à chaque réunion.'],
    calvaire: ['Je viens m\'asseoir là l\'après-midi. Le calvaire ne fait pas de bruit, lui.', 'Avant, l\'entrée du bourg, c\'était ici. Maintenant le panneau est là-bas, près du domaine.'] },
  joueur: { dit: ['Passe ! Passe !', 'Je suis démarqué !', 'On s\'entraîne, là !', 'Tirez-y, pour voir !'] },
  voisin: { dit: ['Bonjour !', 'Il fait frisquet, mais il fait beau.', 'Belle journée pour marcher.', 'Vous allez loin comme ça ?', 'Joyeuses fêtes !', 'On sent Noël qui arrive.', 'Bonne promenade.'] },
  chat: ['Mrrr.', 'Pfff.', 'Miaou.'],
  chien: ['Wouf.', 'Wouf wouf !', 'Mmrrf.'],
  // (28/12/2026) l'îlot des Vendangeurs (ilot.js) : la médiathèque, la place de l'Échiquier, le jardin partagé, la cour des Remises
  ludivine: { nom: 'Ludivine', dit: ['Bonjour ! Entrée libre, on ne paie que ses retards. Et encore.'],
    ouvre: ['J\'ouvre à dix heures. Les habitués sont là à moins cinq.', 'Un ancien chai, vous le saviez ? On y a rangé des livres à la place des barriques.'],
    retours: ['La boîte de retour déborde le mardi. On lit beaucoup, le dimanche, par ici.', 'Celui-là revient avec une feuille de vigne en marque-page. Il vient de chez vous ?'],
    pause: ['Ma pause, c\'est un chapitre. Pas plus, sinon je ne rouvre pas.'],
    seuil: ['On a un rayon sur la vigne. Il sort surtout en hiver, quand vous avez le temps.', 'Samedi, il y a les contes. Les grands ont le droit de rester au fond.'] },
  // (27/12/2026) la levée (loire.js) : Barnabé, l'ancien passeur ; Radegonde, du Relais des Mariniers ; Blandine, qui dessine
  barnabe: { nom: 'Barnabé', dit: ['Bonjour ! Vous venez voir la Loire ? Elle est là, elle passe.'],
    balai: ['Le sable, on le balaie dehors le matin, il rentre le soir.'],
    fleuve: ['Regardez les bancs de sable. Demain, ils seront ailleurs. C\'est elle qui décide.', 'On la dit tranquille. Regardez mieux : elle ne s\'arrête jamais.', 'Le héron, là-bas, il pêche mieux que moi. Et il ne raconte rien.'],
    bateaux: ['La toue cabanée, c\'est une barque avec une chambre. Il y a pire, comme maison.', 'Fond plat, pour passer sur le sable. Ici, un bateau à quille, c\'est un piquet.'] },
  radegonde: { nom: 'Radegonde', dit: ['Bonjour et bienvenue au Relais !'],
    seuil: ['La route devant, la varenne derrière. Ici, on entre par l\'étage et on sort par la cave.', 'Avant, les mariniers attendaient le vent ici. Maintenant, on attend les livraisons.'],
    crues: ['Les traits sur le mur, c\'est jusqu\'où l\'eau est montée. On les regarde, et on range la cave en hauteur.', 'La levée tient. On la remercie, et on ne laisse rien traîner en bas.'] },
  mahaut: { nom: 'Mahaut', dit: ['Bonjour ! Belle lumière, hein ?'],
    dessin: ['Je dessine la rive d\'en face. Le tuffeau change de couleur toutes les dix minutes.', 'Dès que j\'ai fini l\'eau, elle est passée.'] },
  leandre: { nom: 'Léandre', dit: ['Bonjour. Vous jouez ?'],
    echecs: ['Je réfléchis. Norbert dit que je dors. Il se trompe une fois sur deux.', 'Aux échecs comme à la vigne : on taille aujourd\'hui pour le coup d\'après.', 'La tour, il faut la porter à deux mains. C\'est ça, le sport.'] },
  norbert: { nom: 'Norbert', dit: ['Bonjour ! Ne lui soufflez rien, surtout.'],
    echecs: ['Il met dix minutes à bouger un pion. J\'ai le temps de vieillir.', 'Je gagne le matin, il gagne l\'après-midi. On ne joue jamais le soir.', 'Avant, ici, c\'était des rangs de vigne. On a gardé les lignes droites.'] },
  ernestine: { nom: 'Ernestine', dit: ['Bonjour, bonjour.'],
    livres: ['Trois romans par semaine. Ludivine me les met de côté.'],
    banc: ['Je lis dehors tant qu\'il fait jour. En décembre, ça fait court.', 'La médiathèque, c\'est ce qui manquait. Avec un banc devant, c\'est parfait.', 'Je commence toujours par la fin. Comme ça, je suis tranquille.'] },
  maxence: { nom: 'Maxence', dit: ['Bonjour ! Attention aux planches, c\'est fraîchement paillé.'],
    jardin: ['En décembre, on paille, on bêche, on rêve aux tomates.', 'Les trois rangs de vigne, on les a gardés. Vous viendrez nous montrer la taille ?', 'Chacun sa planche, et tout le monde arrose celle du voisin. Ça marche comme ça.'],
    cause: ['Bertrande veut des courges. Moi des fèves. On fera les deux, la terre est patiente.'] },
  bertrande: { nom: 'Bertrande', dit: ['Bonjour ! Vous cherchez la serre ? Suivez la buée.'],
    serre: ['Les semis sont au chaud. Enfin, au moins froid.', 'Je frotte les vitres : en hiver, chaque rayon compte.'],
    compost: ['Le compost, c\'est la cave du jardin. On y met tout, il en sort du bon.', 'Vos sarments broyés, on les prendrait bien, au jardin.'],
    cause: ['Maxence compte ses fèves avant de les semer. C\'est un optimiste.'] },
  coralie: { nom: 'Coralie', dit: ['Bonjour !'],
    place: ['Un qui lit, une qui déplace des tours : je suis tranquille une heure.', 'On a emménagé pour la médiathèque. Et pour le jardin. Et pour l\'échiquier, d\'après ma fille.'],
    bacs: ['Le jour des bacs, toute la rue se dit bonjour en pantoufles.'] },
  timothee: { nom: 'Timothée', dit: ['Bonjour.'],
    lit: ['Chut. C\'est le chapitre où tout se joue.', 'J\'ai le droit d\'emprunter six livres. J\'en ai pris six.', 'Il y a un tracteur dans mon livre. Moins beau que le vôtre.'] },
  philippine: { nom: 'Philippine', dit: ['Bonjour !'],
    pieces: ['Le roi, il est lourd, alors c\'est moi qui commande.', 'Je range les pions par taille. Ils ont tous la même taille.', 'Quand je serai grande, je porterai la tour d\'une seule main.'] },
  severine: { nom: 'Séverine', dit: ['Bonjour !'],
    bacs: ['Deuxième étage, sans ascenseur. Les poubelles, c\'est mon sport.'],
    livres: ['Je rends un livre, j\'en reprends deux. Je ne m\'en sors pas.'],
    cause: ['Hippolyte range sa voiture au garage et la ressort pour la regarder.', 'De mon balcon, je vois la place du Marché. Je sais qui achète quoi.'] },
  hippolyte: { nom: 'Hippolyte', dit: ['Bonjour. Vous avez vu comme elle brille ?'],
    voiture: ['Une remise par maison, cinq portes, cinq couleurs. La mienne, c\'est la grise.', 'Je la lustre le samedi. Le dimanche, je n\'ose plus la sortir.'],
    cause: ['Séverine dit que je parle à ma voiture. Elle exagère. Je lui réponds, c\'est tout.'],
    sansVoiture: ['Tiens. Elle était devant la remise.', 'Quelqu\'un l\'a empruntée. Pourvu qu\'il fasse attention aux portières.'] },
  ambroise: { nom: 'Ambroise', dit: ['Bonjour, voisin !'],
    balai: ['Maison du coin, deux trottoirs à balayer. On me l\'avait caché à la vente.'],
    carrefour: ['Je regarde qui tourne dans la rue neuve. On s\'habitue vite à être un carrefour.', 'Votre tracteur passe bien, dans notre rue ? On l\'a faite assez large, il paraît.'],
    seuil: ['Avant, de ma fenêtre, je voyais la vigne du voisin. Maintenant je vois des voisins.', 'Le poteau sur le trottoir ? Il était là avant nous. On le salue.'] },
  josephine: { nom: 'Joséphine', dit: ['Bonjour !'],
    matin: ['Je pars tôt. Le car n\'attend pas, et le café non plus.'],
    soir: ['Je passe rendre un livre avant la fermeture. Tous les soirs, le même.'],
    affiches: ['Les contes, la chorale, le troc de graines... Il se passe plus de choses ici qu\'en ville.'] },
};

// Les cyclistes (velos.js) : la sonnette, un véhicule qui fonce sur eux, le saut de côté, le vélo relevé
// Mission 4 : ce que disent les visiteurs des portes ouvertes (portes.js). Des bulles courtes, au-dessus de leur tête. Rien
// sur le vin lui-même (aucune promesse produit) : la journée, la cour, le chien, l'invitation reçue. La phrase entière de
// chaque client de la caisse est dans PORTES.clients (l'écran de la caisse).
export const PORTES_VISITEURS = {
  // au comptoir de la caisse, le client dit bonjour (par client : PORTES.clients, id)
  bonjour: {
    martin: 'Bonjour !', robin: 'Bonjour, c\'est pour nous deux !', morel: 'Salut ! C\'est à moi ?', lefebvre: 'Bonjour, comme d\'habitude !',
    diallo: 'Bonjour ! Les enfants, on attend.', bernard: 'Bonjour bonjour !', nguyen: 'Bonjour, je peux ?', karim: 'Bonjour ! On est ensemble.',
    petit: 'Bonjour, belle journée !', garnier: 'Bonjour ! Enfin mon tour.',
  },
  // son ticket fait, il s'en va avec ses achats (et chez Marc, après la relève)
  merci: ['Merci, bonne journée !', 'Merci, et joyeux Noël !', 'Parfait, merci !', 'À bientôt !', 'Merci beaucoup !', 'Bonnes fêtes !'],
  // servis au bar de dégustation, après la première gorgée (verres.js)
  verre: [
    'Tchin ! Et joyeux Noël !', 'Je goûte, c\'est pour la science.', 'Je crache ou je ne crache pas ? Je ne crache pas.',
    'Celui-là, je le note dans mon carnet.', 'On a bien fait de venir !', 'Mon beau-frère dit qu\'il s\'y connaît. Il n\'est pas venu.',
    'À la vôtre, et à cette belle cour !', 'Le chien m\'a fait visiter, il connaît tout le monde.', 'Un verre en décembre, sous un chêne pareil : quel luxe !',
    'Je ne dis rien, je savoure.', 'Je suis venu pour le buffet, je reste pour le verre.', 'Les enfants ont eu du jus de raisin, moi j\'ai la meilleure part.',
  ],
  // au bar, on attend qu'on vienne servir (le joueur passe tout près)
  attente: ['On peut goûter ?', 'C\'est vous qui servez ?', 'Un petit verre pour moi ?', 'On attend le Clos 2025 !', 'Vous servez par ici ?'],
  // en arrivant, ils croisent le joueur : l'invitation reçue (la campagne : l'email, le SMS, le courrier, la relance)
  arrivee: ['On a reçu votre mail, alors on est venus !', 'Le SMS est arrivé pile au bon moment.', 'Votre courrier était sur le frigo depuis une semaine !',
    'Bonjour ! C\'est bien ici, les portes ouvertes ?', 'On a eu le rappel hier soir, on n\'a pas oublié !', 'On vient en voisins !'],
  // ils saluent le joueur qui passe
  salut: ['Bonjour !', 'Bravo pour l\'accueil !', 'Joyeux Noël !', 'Quelle belle cour !', 'Bonjour, merci de nous recevoir !'],
  // les enfants, à leurs parents
  enfant: ['Papa, je peux caresser le chien ?', 'Il est trop grand, cet arbre !', 'Maman, on mange quand ?', 'Regarde, un tracteur !', 'Je peux avoir un jus de raisin ?'],
  // au buffet de Clémence
  buffet: ['C\'est Clémence qui a fait tout ça ?', 'Je reprends juste un petit four.', 'Goûte, c\'est délicieux !', 'On garde de la place pour le dessert.'],
  // un véhicule qui fonce sur eux : un saut de côté
  saut: ['Hé !', 'Holà !', 'Attention !', 'Doucement !'],
  // assis à table, quand le joueur passe ; quand la table trinque
  table: ['Venez, il reste de la place !', 'Les fouées de Clémence, quel régal !', 'On est bien, sous les guirlandes.', 'Merci pour l\'invitation !', 'On reste encore un peu, c\'est trop bien.', 'Les enfants, on ne joue pas avec le pain !'],
  tchin: ['Santé !', 'À la vôtre !', 'Tchin !', 'Joyeux Noël à tous !', 'À la fête !'],
  // le soir, sur la piste ; ceux qui regardent ; les enfants ; le joueur qui danse tout près
  danse: ['Allez, on danse !', 'Elle est entraînante, cette musique !', 'Attention à mes pieds !', 'Encore une !', 'Je n\'avais pas dansé depuis le mariage de ma cousine !'],
  regarde: ['Bravo !', 'Allez, allez !', 'Ils dansent bien, ces deux-là !', 'Je vous rejoins tout à l\'heure.'],
  enfantDanse: ['Regarde, je saute !', 'Encore une danse !', 'Papa, viens danser !', 'C\'est la meilleure fête !'],
  joueurDanse: ['Bravo !', 'Ça, c\'est de la danse !', 'Le domaine danse aussi !', 'Allez, on applaudit !', 'Quelle ambiance !'],
  // le soir, les mêmes en version du soir : saluer, arriver, repartir de chez Marc
  salutSoir: ['Bonsoir !', 'Bravo pour la fête !', 'Joyeux Noël !', 'Quelle belle soirée !', 'Bonsoir, merci de nous recevoir !'],
  arriveeSoir: ['Bonsoir ! On vient pour le bal !', 'Le SMS disait « bal le soir » : nous voilà !', 'On a reçu votre mail, alors on vient danser !', 'Bonsoir ! C\'est bien ici, la soirée ?'],
  merciSoir: ['Merci, bonne soirée !', 'Merci, et joyeux Noël !', 'Parfait, merci !', 'Bonne fin de soirée !'],
  // ceux qui avaient promis de venir goûter (portes.js : INVITES) : Clémence (« en fin d'après-midi, entre mes deux
  // services »), Gilles, l'agent municipal (« Je passerai goûter votre Clos »), Hugues Ravenel, le propriétaire du château
  // (« Je viendrai goûter votre Clos ») ; en arrivant, quand on passe près d'eux, quand on leur sert un verre, au buffet ;
  // Clémence repart avant son service du soir
  invites: {
    clemence: { qui: 'Clémence', bonjour: 'Me voilà, comme promis ! Je me suis échappée entre mes deux services.', verre: 'Votre Clos 2025... Avec mon sandre au beurre blanc, ce serait très juste.',
      buffet: 'Mes fouées ont du succès, on dirait. Ça fait plaisir.', depart: 'Je file : mon service du soir m\'attend. Bravo pour la fête !' },
    gilles: { qui: 'Gilles', bonjour: 'Je passe en voisin, comme promis ! Les tables du comité tiennent le coup ?', verre: 'Fameux, votre Clos ! J\'en parlerai au comité des fêtes.',
      buffet: 'Ça, c\'est un buffet ! Au comité, on fait des sandwichs.' },
    hugues: { qui: 'Hugues Ravenel', bonjour: 'Bonjour ! Votre affiche fait son effet : nos visiteurs du château m\'en ont parlé.', verre: 'Excellent. Il ferait merveille à nos réceptions.',
      buffet: 'Les fouées de La Table de Clémence : vous avez bien choisi.' },
  },
  // à la fermeture, ils disent au revoir
  depart: ['Merci pour cette belle soirée !', 'Bonne nuit, et joyeux Noël !', 'À l\'année prochaine !', 'Merci, quelle fête !', 'On reviendra, c\'est promis !'],
};

export const VELOS = {
  sonnette: ['Dring dring !', 'Pardon, je passe !', 'Attention, vélo !', 'Dring !'],
  attention: ['Hé, doucement !', 'Attention !', 'Oh là !'],
  saute: ['Waouh !', 'Ouh là !', 'Aïe aïe aïe !'],
  chute: ['Non mais ça va pas ?!', 'Eh ! Il y a un vélo !', 'On ne voit pas les cyclistes, ou quoi ?', 'Mon vélo !'],
  repart: ['Bon, il n\'a rien. On repart.', 'Plus de peur que de mal.', 'Les tracteurs, je vous jure !', 'Allez, en selle.'],
  // son vélo couché, poussé par un véhicule (Teddy, 28/11/2026) ; prêté au joueur ; volé (mode WTF)
  pousse: ['Hé ! Mon vélo !', 'Doucement avec mon vélo !', 'Il était là, mon vélo !'],
  prete: ['Tenez, prenez-le. Faites-y attention !', 'Allez-y, je finirai à pied.', 'Prenez-le, je ne suis pas pressé.'],
  vole: ['Au voleur ! Mon vélo !', 'Hé ! Rendez-moi ça !', 'Mon vélo ! Revenez !'],
  // le joueur à vélo, contre une voiture (chocs.js ; velos.js VeloJoueur.reagir ; 02/12/2026) : pied à terre ; couché, en
  // tombant, puis en se relevant (un gag : personne n'a rien)
  oups: ['Oups !', 'Ouh là !', 'Hé, doucement !', 'Pardon, pardon !'],
  tombe: ['Waouh !', 'Ouh là là !', 'Oh non...'],
  releve: ['Rien de cassé. On repart !', 'Ça va, ça va... plus de peur que de mal.', 'Je ne l\'avais pas vue, celle-là !', 'Bon. Personne n\'a rien vu.', 'Même pas mal !'],
  // le dérapage du joueur à vélo (velos.js VeloJoueur.deraper ; Teddy, 12/12/2026) : arrêté pile en travers, le pied posé
  // (de temps en temps) ; trop en travers, lancé : il se couche, puis se relève (un gag : personne n'a rien)
  travers: ['Et pile en travers !', 'Comme à quinze ans !', 'Pas mal, celui-là.', 'Dix sur dix.'],
  derape: ['Ouh là là là !', 'Trop en travers !', 'Oups...'],
  releveDerape: ['Bon, un peu trop en travers.', 'Le dérapage, ça se travaille.', 'Même pas mal !', 'Personne n\'a rien vu ?'],
};

// Les agents des services techniques qui remettent d'aplomb poteaux et panneaux renversés (mobilier.js ; Teddy, 01/12/2026 :
// « y'aura des mecs qui viendront les remplacer des fois ») : en arrivant, quand on passe près d'eux, quand on en renverse
// un autre sous leurs yeux, en relevant le poteau, une fois fini. Rien de méchant : la bêtise reste comique.
export const TRAVAUX = {
  arrivee: ['Services techniques ! On s\'en occupe.', 'Allez, on remet ça d\'aplomb.', 'Bon. Encore un par terre.'],
  encore: ['Encore un !', 'Et de deux...', 'Il ne s\'arrête jamais, celui-là ?', 'On n\'est pas sortis de l\'auberge !'],
  joueur: ['Doucement avec le volant, hein !', 'On le remet droit, ne vous en faites pas.', 'Vous n\'auriez pas vu qui a fait ça ?', 'Le troisième de la semaine !', 'Faites le tour, on travaille.'],
  cone: ['Je mets le cône.', 'Le cône, d\'abord.'],
  lever: ['À trois, on le relève. Un, deux, trois !', 'Il est droit ? Un peu à gauche... voilà.', 'Tiens-le bien, je cale le pied.'],
  fini: ['Et voilà, comme neuf !', 'Allez, au suivant.', 'C\'est reparti.'],
  saute: ['Hé ! On travaille, là !', 'Oh là ! Doucement !'],
  camionnette: ['Hé ! Notre camionnette !', 'Bon... on finira à pied.'],
};

// Les chariots du supermarché des Varennes (chariots.js ; Teddy, 09/12/2026 : « on doit pouvoir les pousser en voiture ou a
// pied ») : les étiquettes ; ce que dit l'employé du Grand Panier qui ramène aux abris ceux qu'on a éparpillés ; ce que
// disent les clients quand un chariot leur arrive dessus
export const CHARIOTS = {
  pousser: 'Pousser le chariot', relever: 'Relever le chariot', prendre: 'Prendre un chariot', lacher: 'Lâcher le chariot',
  employe: {
    va: ['Encore un qui traîne...', 'Allez, on le ramène.', 'Qui a laissé ça là ?'],
    releve: ['Qui l\'a renversé, celui-là ?', 'Un chariot par terre ! On aura tout vu.'],
    range: ['Et un de plus à l\'abri.', 'Rangé !', 'Un de moins sur le parking.'],
    joueur: ['Vous me le rapportez ? Merci !', 'Ah, vous le prenez ? Je vous le laisse.', 'Pas de souci, gardez-le.'],
    saute: ['Hé ! Doucement !', 'Oh là ! Je range, moi !'],
  },
};

// Le parvis du chai (parvis.js) : ce que disent ceux qui y travaillent quand on passe près d'eux, à pied. Le soir de la
// tournée ; le lendemain matin, jour du traitement.
export const PARVIS = {
  rinceur: {
    tournee: ['Salut ! Je finis de rincer les barriques et j\'y vais.', 'Recule un peu, ça éclabousse !', 'Encore deux barriques et c\'est bon pour ce soir.'],
    traitement: ['Bon courage pour le traitement !', 'Je rince les barriques ce matin, elles seront prêtes pour le soutirage.'],
    habillage: ['C\'est aujourd\'hui, l\'habillage du Clos ?', 'Marc sortira la remorque, il faudra le tracteur : les palox sont aux Caves du domaine.'],
    tourneeMatin: ['La tournée continue ce matin ? Bon courage !', 'Recule un peu, ça éclabousse !'],
    portesAvant: ['Des portes ouvertes au domaine ? Je rince les barriques, elles brilleront.', 'Recule un peu, ça éclabousse !'],
    libre: ['Encore une barrique et je fais la pause.', 'Recule un peu, ça éclabousse !'],
  },
  porteuse: {
    tournee: ['Je range les caisses de vendange pour l\'hiver.', 'Bonne tournée ! Les clients vont être contents.', 'Attention, ça glisse près du nettoyeur.'],
    traitement: ['Alors, cette tournée d\'hier ? Bonne journée, et bon traitement !', 'Je range les caisses, la remorque doit repartir.'],
    habillage: ['Le traitement d\'hier s\'est bien passé ? Bon habillage !', 'Pour l\'échantillon du labo, il y a un carton du Clos ouvert dans le chai.'],
    tourneeMatin: ['Encore des livraisons ce matin ?', 'Attention, ça glisse près du nettoyeur.'],
    portesAvant: ['On prépare des portes ouvertes, il paraît ? Je range déjà les caisses.', 'Attention, ça glisse près du nettoyeur.'],
    libre: ['Je range les caisses de vendange pour l\'hiver.', 'Attention, ça glisse près du nettoyeur.'],
  },
};

// Les missions : le téléphone (app Missions : où l'on en est, rejouer une mission gagnée) et l'accueil (Continuer). La
// partie s'enregistre toute seule sur l'appareil (sauvegarde.js).
/* ---------------------------------------------------------------- mission 4 : les portes ouvertes (Teddy, 28/11/2026)
   « Préparer les portes ouvertes avec Vitisoft sur un ordinateur et envoyer les invitations à tous les particuliers de
   la région par email, courrier et SMS (un 360 degrés) ; des filtres dans Vitisoft, guidés ; la campagne créée en un
   clic, une page web Brevo pour l'emailing et les SMS ; un bouton pour le courrier à la liste sélectionnée ; des relances
   automatiques par mail ; un délai ; le matériel (tables, sono) au tracteur, la nourriture chez un traiteur ; le jour J,
   l'ordinateur du bureau sur le parvis pour la caisse : les bons tickets à une dizaine de clients ; puis l'employé prend
   la caisse et l'on fait déguster le vin aux invités. En supplément : les statistiques des portes ouvertes et un mail de
   remerciement à tous ceux qui sont passés. »
   Ce que fait Vitisoft, seulement ce que dit vitisoft.fr (dépôt vitisoft.fr, lu le 28/11/2026) :
   - fonctionnalites/marketing-emailing.astro : « Nouveau millésime, portes ouvertes, salon : vous choisissez vos clients
     dans Vitisoft, Brevo envoie l'email ou le SMS personnalisé. Vos données clients sont toujours à jour, et vous
     n'exportez plus un seul fichier » ; le courrier postal « pour ceux dont vous n'avez pas l'adresse e-mail » :
     publipostage, routage postal, étiquettes d'expédition ; statistiques d'ouverture et de clics ; les ventes des
     clients ciblés reviennent dans les statistiques de Vitisoft ; data/schemas.ts : « Vitisoft cible, Brevo envoie ».
   - fonctionnalites/crm-viticole.astro : la recherche multi-critères (zone géographique, type de vin, millésime,
     catégorie, historique d'achat) ; « Comment savoir quels clients inviter à un salon ? Le moteur multi-critères croise
     zone géographique et historique d'achat ».
   - fonctionnalites/caisse-caveau.astro et ses deux captures (vitisoft-caisse-selection-produits.webp,
     vitisoft-caisse-reglement.webp) : la caisse tactile du caveau, une grande touche par famille, la quantité au pavé
     numérique, tarif unitaire et remise, Valider, Produit suivant ; le règlement (espèces, chèque, carte, carte sans
     contact, bons d'achat, virement, divers), puis A4, facturette ou par mail ; chaque vente sort du stock et met à
     jour la fiche client.
   - fonctionnalites/statistiques-pilotage.astro : panier moyen, nombre de factures, ventes par familles de produits.
   - blog/plan-marketing-communication-vigneron.md : segmenter dans Vitisoft les contacts qui ont une adresse e-mail
     (l'email), un numéro (le SMS) ; le consentement, le RGPD, une option de désabonnement.
   Les relances automatiques par mail : Teddy, 28/11/2026 (Brevo les envoie). La mention sanitaire de la loi Évin dans
   les invitations (Code de la santé publique, L3323-4). Le domaine, ses clients, ses vins, leurs prix, les chiffres
   de la campagne et du fichier : fictifs. Le traiteur : Clémence, de La Table de Clémence (un restaurant du jeu).
   La remise sur toute la facture, en boutons 5, 10 et 15 %, avant de la valider : un choix de Teddy (28/11/2026 : « les
   remises à la fin avant de payer, avec des boutons 5, 10 et 15 %, ça se fera pas au niveau de la sélection du produit » ;
   29/11/2026 : « les remises globales se font avant de valider la facture ; et s'il n'y a pas de remise, on n'a pas besoin
   de mettre dans remise » ; la capture de la caisse met la remise sur chaque produit). Les écrans de la caisse sont ceux
   des deux captures (Teddy, 29/11/2026 : « il faut que les écrans soient les mêmes que Vitisoft ») ; la caisse ne laisse
   pas avancer avec un mauvais produit ou une mauvaise quantité (« il nous aide à prendre le bon ; normalement on ne peut
   pas modifier une facture ») : caisse-caveau.astro, la loi de finances 2018, « Inaltérabilité : aucune vente enregistrée
   ne peut être modifiée ni supprimée a posteriori ». Le bouton Dégustation de la capture : ce qu'il fait n'est écrit nulle
   part ; le jeu en fait la facture des bouteilles ouvertes au bar, au client « Dégustation au domaine », à 0,00 €, hors
   des ventes (Teddy, 29/11/2026 : « sortir les bouteilles de dégustation dans la caisse avec une seule facture en
   dégustation au domaine de toutes les bouteilles notées ») : un choix à valider par Teddy. Les règles des remises (carte de fidélité 5 %, dès 12
   bouteilles de vin 10 %, Club des amis du Clos 15 %, pas de cumul) : la politique commerciale du domaine, fictive,
   choisie pour le jeu (rien n'est dit de Vitisoft). Ce que la caisse apprend (le bilan du service) : caisse-caveau.astro,
   « Chaque vente sort du stock, met à jour la fiche client et alimente votre compta, pas de carnet à ressaisir lundi » ;
   « Caisse, stocks, clients et facturation sont le même logiciel : pas de ressaisie, pas d'écart d'inventaire » ; « Le
   client connu remonte au moment de l'encaissement, avec son historique et son tarif » ; « Historique, catégorie
   tarifaire et fidélité enrichis à chaque passage en caisse » ; « un bouton par moyen de paiement, ticket ou facture par
   mail » ; « Une caisse tactile pensée pour le rush du week-end » ; « Conforme à la loi de finances 2018 », « aucune vente
   enregistrée ne peut être modifiée ni supprimée a posteriori ». */
export const PORTES = {
  domaine: D.nom,
  // de la préparation (le réveil de la mission 4) à la veille des portes ouvertes : une semaine passe ; le jour J est
  // le lendemain de la veille, un samedi si la mission 3 a tenu dans sa journée ; ouvert de 10 h à 21 h, la soirée (le bal)
  // à la tombée de la nuit (main.js : nuitA, le soir tombe dès 18 h 40)
  semaine: 7, ouverture: 10 * 60, fermeture: 21 * 60, soiree: 18 * 60 + 40,
  // le fichier clients et la recherche multi-critères (Vitisoft, Clients / contacts) ; les filtres voulus : tous les
  // particuliers de la région (Teddy) ; le compte affiché suit les filtres (base x coefficients, arrondi)
  fichier: 1240,
  filtres: [
    { id: 'categorie', nom: 'Catégorie', voulu: 'particulier', options: [['tous', 'Toutes', 1], ['particulier', 'Particuliers', 0.655], ['pro', 'Professionnels', 0.2], ['caviste', 'Cavistes et restaurants', 0.145]] },
    { id: 'zone', nom: 'Zone géographique', voulu: 'region', options: [['france', 'Toute la France', 1], ['region', 'Pays de la Loire', 0.662], ['dep', 'Maine-et-Loire', 0.45]] },
    { id: 'historique', nom: 'Historique d\'achat', voulu: 'tous', options: [['tous', 'Tous', 1], ['recents', 'Achat ces trois dernières années', 0.62], ['sommeil', 'En sommeil', 0.21]] },
  ],
  // la liste obtenue : ceux qui ont une adresse e-mail (l'email), un numéro de mobile (le SMS), et ceux qui n'ont pas
  // d'adresse e-mail (le courrier)
  selection: { total: 538, email: 312, sms: 246, courrier: 226 },
  // l'invitation (Brevo, à partir d'un modèle) : {prenom}, {date} (dateJeu, forme longue sans l'année)
  email: {
    objet: 'Portes ouvertes de Noël ' + D.au + ', {date}',
    titre: 'Portes ouvertes de Noël',
    corps: ['Bonjour {prenom},', 'Le domaine vous ouvre ses portes {date}, de 10 h à 21 h.', 'Au programme : dégustation du Clos 2025, tout juste habillé, et le buffet de Clémence, de La Table de Clémence. À la tombée de la nuit, on danse sous les guirlandes.', 'Entrée libre : venez en famille, entre amis.'],
    bouton: 'Je viens', mention: 'L\'abus d\'alcool est dangereux pour la santé. À consommer avec modération.', desinscription: 'Se désinscrire',
  },
  // le SMS : la mention sanitaire entière, comme dans l'email et la lettre (L3323-4 ; en une phrase, « À » majuscule n'est pas
  // dans l'alphabet GSM) ; en alphabet GSM (sans « ë » : un seul
  // caractère hors de cet alphabet et chaque SMS ne compte plus que 70 caractères) : 2 SMS par contact (brevo.js : nSms)
  sms: D.sms + ' : portes ouvertes {date}, de 10 h à 21 h. Dégustation, buffet, bal le soir. L\'abus d\'alcool est dangereux pour la santé, à consommer avec modération. Répondez STOP pour ne plus recevoir de SMS.',
  courrier: { titre: 'Invitation', corps: ['Madame, Monsieur,', D.Le + ' vous invite' + D.nt + ' à ' + D.ses + ' portes ouvertes de Noël, {date}, de 10 h à 21 h : dégustation, buffet du traiteur et bal à la tombée de la nuit.', 'Au plaisir de vous accueillir.'], etiquettes: 'Étiquettes d\'expédition', routage: 'Routage postal' },
  // les relances automatiques, par mail (Brevo)
  relances: [
    { id: 'j7', quand: 'Une semaine avant', qui: 'Ceux qui n\'ont pas ouvert l\'invitation', objet: 'Plus qu\'une semaine : les portes ouvertes de Noël' },
    { id: 'j1', quand: 'La veille', qui: 'Tous les invités', objet: 'C\'est demain : on vous attend au domaine' },
  ],
  // la caisse : les familles (une grande touche de couleur chacune, comme la capture) et les produits, prix TTC au caveau ;
  // leur taux de TVA (le vin, le crémant, les coffrets, le verre gravé : 20 % ; le jus de raisin et le confit de vin, des
  // denrées alimentaires : 5,5 %) : les ventes du jour, HT, se calculent produit par produit (mission4.js : ht)
  familles: [
    { id: 'rouges', nom: 'ROUGES', c: '#8e2a3b', encre: '#fff' }, { id: 'blancs', nom: 'BLANCS', c: '#f2e27a' }, { id: 'bulles', nom: 'CRÉMANT', c: '#b9a6f0' },
    { id: 'coffrets', nom: 'COFFRETS DE NOËL', c: '#7a7a2a', encre: '#fff' }, { id: 'epicerie', nom: 'ÉPICERIE FINE', c: '#c4c4c4' }, { id: 'divers', nom: 'DIVERS', c: '#fbbf72' },
  ],
  produits: [
    { id: 'closRouge', famille: 'rouges', nom: 'Cuvée du Clos, rouge', ttc: 12, tva: 20 },
    { id: 'clos2025', famille: 'rouges', nom: 'Le Clos 2025, rouge', ttc: 15.5, tva: 20 },
    { id: 'closBlanc', famille: 'blancs', nom: 'Cuvée du Clos, blanc', ttc: 11, tva: 20 },
    { id: 'perrieres', famille: 'blancs', nom: 'Les Perrières 2024, blanc', ttc: 13.5, tva: 20 },
    { id: 'cremant', famille: 'bulles', nom: 'Crémant du Clos', ttc: 14, tva: 20 },
    { id: 'coffret', famille: 'coffrets', nom: 'Coffret de Noël, 3 bouteilles', ttc: 39, tva: 20 },
    { id: 'jus', famille: 'epicerie', nom: 'Jus de raisin du domaine', ttc: 6.5, tva: 5.5 },
    { id: 'confit', famille: 'epicerie', nom: 'Confit de vin rouge', ttc: 7, tva: 5.5 },
    { id: 'verre', famille: 'divers', nom: 'Verre gravé du domaine', ttc: 4, tva: 20 },
  ],
  // Les remises du domaine (fictives ; voir les sources en tête du bloc), sur toute la facture, avant de la valider : une
  // seule, la plus forte (pas de cumul). Les bouteilles de vin : rouges, blancs, crémant ; un coffret de Noël en compte
  // trois. L'affichette, collée près de la caisse, les rappelle (caisse.js : à côté de l'écran).
  remises: {
    regles: [
      { id: 'fidelite', taux: 5, nom: 'Carte de fidélité du domaine' },
      { id: 'carton', taux: 10, nom: 'Dès 12 bouteilles de vin' },
      { id: 'club', taux: 15, nom: 'Club des amis du Clos' },
    ],
    carton: 12, // (le nombre de bouteilles de vin à partir duquel la remise de 10 % s'applique)
    affichette: 'Remises du domaine',
    note: 'Un coffret compte pour 3 bouteilles. Pas de cumul : la plus forte.',
  },
  // Les dix clients de la caisse, dans l'ordre où ils se présentent (portes.js les fait venir et les habille : id, fem,
  // coul ; textes PORTES_VISITEURS.bonjour par id). Ce qui ne change pas : qui ils sont (nom, initiales, couleur), nouveau
  // (pas encore dans le fichier : la fiche se crée avec le ticket par mail ; le merci), carte (la carte de fidélité du
  // domaine), club (le Club des amis du Clos), email (une adresse e-mail dans le fichier, comme les contacts de
  // PORTES_ORDI : le merci ; un nouveau la donne à la caisse, pour son ticket par mail). Ce qui change d'une partie à l'autre : leur commande, tirée parmi les leurs
  // (mission4.js : tirer ; la première partie prend la première de chacun) : ce qu'ils disent (dit), ce qu'ils achètent
  // ([produit, quantité]), leur règlement, ce qu'ils donnent en espèces (percu), le ticket (facturette ou par mail). Leur
  // remise se déduit des règles (mission4.js : remiseDe). La difficulté monte doucement, rang après rang : le premier est
  // simple et guidé (sans remise), puis les espèces et le rendu, le ticket par mail, la carte de fidélité, les douze
  // bouteilles, le club, la carte et douze bouteilles (pas de cumul), les coffrets qui comptent pour trois. Montants : avec
  // 5 ou 15 %, un total en euros ronds (pas de demi-centime) ; en espèces, des billets de 5, 10, 20 et 50 €.
  clients: [
    { id: 'martin', nom: 'Mme Martin', ini: 'AM', coul: '#8e2a3b', fem: true, email: true, commandes: [
      { dit: 'Bonjour ! Deux Cuvée du Clos rouge et un Crémant du Clos, s\'il vous plaît. Je paie par carte, et un ticket papier.', achats: [['closRouge', 2], ['cremant', 1]], paiement: 'carte', ticket: 'facturette' },
      { dit: 'Bonjour ! Un Clos 2025 et deux Cuvée du Clos blanc, s\'il vous plaît. Par carte, avec un ticket papier.', achats: [['clos2025', 1], ['closBlanc', 2]], paiement: 'carte', ticket: 'facturette' },
      { dit: 'Bonjour ! Deux Perrières et un jus de raisin pour mon petit-fils, s\'il vous plaît. Par carte, et un ticket papier.', achats: [['perrieres', 2], ['jus', 1]], paiement: 'carte', ticket: 'facturette' },
    ] },
    { id: 'robin', nom: 'M. et Mme Robin', ini: 'JR', coul: '#2f5d50', commandes: [
      { dit: 'Un coffret de Noël, pour ma belle-mère. En espèces : tenez, cinquante euros. Un ticket papier, s\'il vous plaît.', achats: [['coffret', 1]], paiement: 'especes', percu: 50, ticket: 'facturette' },
      { dit: 'Deux crémants et un verre gravé, c\'est pour nous deux. En espèces : voilà quarante euros. Et un ticket papier.', achats: [['cremant', 2], ['verre', 1]], paiement: 'especes', percu: 40, ticket: 'facturette' },
      { dit: 'Un coffret de Noël et un confit de vin rouge. En espèces : voilà cinquante euros. Avec un ticket papier.', achats: [['coffret', 1], ['confit', 1]], paiement: 'especes', percu: 50, ticket: 'facturette' },
    ] },
    { id: 'morel', nom: 'Antoine Morel', ini: 'AM', coul: '#2c3e66', nouveau: true, commandes: [
      { dit: 'Un carton de six Clos 2025 ! Sans contact. C\'est ma première fois ici : le ticket par mail, vous pouvez prendre mon adresse ?', achats: [['clos2025', 6]], paiement: 'sans', ticket: 'mail' },
      { dit: 'Un carton de six Cuvée du Clos rouge. Je paie sans contact. Je ne suis jamais venu : le ticket par mail, s\'il vous plaît.', achats: [['closRouge', 6]], paiement: 'sans', ticket: 'mail' },
      { dit: 'Trois Clos 2025 et trois Perrières, ça me fait un carton. Sans contact. Je suis nouveau : le ticket par mail, prenez mon adresse.', achats: [['clos2025', 3], ['perrieres', 3]], paiement: 'sans', ticket: 'mail' },
    ] },
    { id: 'lefebvre', nom: 'Mme Lefebvre', ini: 'CL', coul: '#6d4c41', fem: true, carte: true, commandes: [
      { dit: 'Quatre Perrières, comme d\'habitude. J\'ai ma carte de fidélité du domaine : ça fait 5 %. Par chèque, avec un ticket papier.', achats: [['perrieres', 4]], paiement: 'cheque', ticket: 'facturette' },
      { dit: 'Six Cuvée du Clos blanc, comme d\'habitude. Voici ma carte de fidélité : 5 %, n\'est-ce pas ? Par chèque, et un ticket papier.', achats: [['closBlanc', 6]], paiement: 'cheque', ticket: 'facturette' },
      { dit: 'Quatre Perrières et un confit de vin rouge. J\'ai ma carte de fidélité, 5 %. Je fais un chèque ; un ticket papier, s\'il vous plaît.', achats: [['perrieres', 4], ['confit', 1]], paiement: 'cheque', ticket: 'facturette' },
    ] },
    { id: 'diallo', nom: 'Famille Diallo', ini: 'FD', coul: '#16a085', email: true, commandes: [
      { dit: 'Deux jus de raisin pour les enfants et deux Cuvée du Clos blanc. Par carte, et le ticket par mail.', achats: [['jus', 2], ['closBlanc', 2]], paiement: 'carte', ticket: 'mail' },
      { dit: 'Trois jus de raisin, un Crémant du Clos et une Cuvée du Clos rouge. Par carte, et le ticket par mail, s\'il vous plaît.', achats: [['jus', 3], ['cremant', 1], ['closRouge', 1]], paiement: 'carte', ticket: 'mail' },
      { dit: 'Un carton de six Cuvée du Clos rouge, un carton de six Cuvée du Clos blanc, et deux jus de raisin pour les enfants. Sans contact ; le ticket par mail.', achats: [['closRouge', 6], ['closBlanc', 6], ['jus', 2]], paiement: 'sans', ticket: 'mail' },
    ] },
    { id: 'bernard', nom: 'M. Bernard', ini: 'PB', coul: '#7a2233', email: true, commandes: [
      { dit: 'Deux cartons de six Cuvée du Clos rouge : douze bouteilles. Par carte, et un ticket papier.', achats: [['closRouge', 12]], paiement: 'carte', ticket: 'facturette' },
      { dit: 'Un carton de six Cuvée du Clos rouge, et un carton de six Cuvée du Clos blanc. Par carte. Un ticket papier, oui.', achats: [['closRouge', 6], ['closBlanc', 6]], paiement: 'carte', ticket: 'facturette' },
      { dit: 'Douze Clos 2025, deux cartons : c\'est pour les fêtes de famille. Je paie par carte, avec un ticket papier.', achats: [['clos2025', 12]], paiement: 'carte', ticket: 'facturette' },
    ] },
    { id: 'nguyen', nom: 'Mme Nguyen', ini: 'LN', coul: '#c8553d', fem: true, nouveau: true, commandes: [
      { dit: 'Un Clos 2025 et un confit de vin rouge. En espèces : je vous donne trente euros. Le ticket par mail, s\'il vous plaît, c\'est ma première visite.', achats: [['clos2025', 1], ['confit', 1]], paiement: 'especes', percu: 30, ticket: 'mail' },
      { dit: 'Deux Perrières et un verre gravé. Voilà quarante euros, en espèces. Le ticket par mail : je ne suis jamais venue.', achats: [['perrieres', 2], ['verre', 1]], paiement: 'especes', percu: 40, ticket: 'mail' },
      { dit: 'Un Crémant du Clos, un jus de raisin et un confit de vin rouge. En espèces : trente euros. Et le ticket par mail, je suis nouvelle.', achats: [['cremant', 1], ['jus', 1], ['confit', 1]], paiement: 'especes', percu: 30, ticket: 'mail' },
    ] },
    { id: 'karim', nom: 'Sophie et Karim', ini: 'SK', coul: '#2e86de', club: true, email: true, commandes: [
      { dit: 'Deux crémants et deux verres gravés, c\'est pour un cadeau. On est membres du Club des amis du Clos ! Sans contact, et un ticket papier.', achats: [['cremant', 2], ['verre', 2]], paiement: 'sans', ticket: 'facturette' },
      { dit: 'Deux Clos 2025 et deux crémants. On est du Club des amis du Clos ! En espèces : voilà soixante euros. Un ticket papier.', achats: [['clos2025', 2], ['cremant', 2]], paiement: 'especes', percu: 60, ticket: 'facturette' },
      { dit: 'Deux coffrets de Noël, un pour chaque famille. On est membres du Club des amis du Clos. Sans contact ; un ticket papier.', achats: [['coffret', 2]], paiement: 'sans', ticket: 'facturette' },
    ] },
    { id: 'petit', nom: 'M. Petit', ini: 'GP', coul: '#5d6b72', carte: true, email: true, commandes: [
      { dit: 'Quatre Clos 2025 et deux Cuvée du Clos blanc. J\'ai la carte de fidélité. Par chèque, et le ticket par mail.', achats: [['clos2025', 4], ['closBlanc', 2]], paiement: 'cheque', ticket: 'mail' },
      { dit: 'Six Clos 2025 et six Cuvée du Clos blanc. Et j\'ai la carte de fidélité ! Par chèque, et le ticket par mail.', achats: [['clos2025', 6], ['closBlanc', 6]], paiement: 'cheque', ticket: 'mail' },
      { dit: 'Un coffret de Noël et trois Cuvée du Clos rouge. Voici ma carte de fidélité. Par chèque ; le ticket par mail.', achats: [['coffret', 1], ['closRouge', 3]], paiement: 'cheque', ticket: 'mail' },
    ] },
    { id: 'garnier', nom: 'Mme Garnier', ini: 'MG', coul: '#b5821f', fem: true, email: true, commandes: [
      { dit: 'Quatre coffrets de Noël, pour toute la famille. Par carte, et par mail pour le ticket.', achats: [['coffret', 4]], paiement: 'carte', ticket: 'mail' },
      { dit: 'Un coffret de Noël et deux Perrières. En espèces : voilà soixante-dix euros. Par mail, pour le ticket.', achats: [['coffret', 1], ['perrieres', 2]], paiement: 'especes', percu: 70, ticket: 'mail' },
      { dit: 'Six Clos 2025 et six crémants : c\'est pour le réveillon. Par carte, et le ticket par mail.', achats: [['clos2025', 6], ['cremant', 6]], paiement: 'carte', ticket: 'mail' },
    ] },
  ],
  // les modes de règlement de la caisse (les identifiants des boutons, comme la capture)
  paiements: { especes: 'Espèces', cheque: 'Chèque', carte: 'Carte', sans: 'Carte sans contact', bons: 'Bons d\'achats', virement: 'Virement', divers: 'Divers' },
  // Ce que redit le client au comptoir quand la caisse ne laisse pas passer (une facture validée ne se modifie plus : tout
  // se vérifie avant, caisse.js ; mission4.js : verifier) : une phrase qui corrige et qui apprend (la règle, ce qui est juste)
  refus: {
    vide: 'Vous n\'avez encore rien passé en caisse.',
    manque: p => `Il manque ${p} : je l'ai demandé.`,
    enTrop: p => `${p} ? Je n'en prends pas.`,
    deja: p => `${p}, c'est déjà passé.`,
    quantite: (p, q, n) => `${p} : j'en prends ${q}, pas ${n}.`,
    // la remise : du = { taux, motif, carte, club, b (bouteilles de vin), coffret } (mission4.js : remiseDe) ; donne : la
    // remise choisie (0, 5, 10, 15)
    remise: (du, donne) => {
      const b = du.b, cof = du.coffret ? ' (un coffret compte pour trois)' : '';
      if (!du.taux) return 'Je n\'ai droit à aucune remise : ni carte de fidélité, ni Club des amis du Clos, et moins de 12 bouteilles de vin.';
      if (du.motif === 'club') return `Et la remise du Club des amis du Clos ? C'est 15 %${b >= 12 ? ', la plus forte : les remises ne se cumulent pas' : ''}.`;
      if (du.motif === 'carton') {
        if (donne === 15) return `15 %, c'est pour le Club des amis du Clos, je n'en suis pas. Avec ${b} bouteilles de vin, c'est 10 %.`;
        if (du.carte) return `J'ai ${b} bouteilles de vin${cof} : dès 12, c'est 10 %. Ma carte de fidélité ne s'y ajoute pas : on prend la plus forte.`;
        return `Ça fait ${b} bouteilles de vin${cof} : dès 12, c'est 10 %, c'est sur l'affichette.`;
      }
      if (donne === 0) return 'Et ma carte de fidélité ? C\'est 5 %, c\'est sur l\'affichette.';
      if (donne === 10) return `10 %, c'est dès 12 bouteilles de vin : j'en ai ${b}${cof}. Avec ma carte de fidélité, c'est 5 %.`;
      return '15 %, c\'est pour le Club des amis du Clos. Moi, j\'ai la carte de fidélité : 5 %.';
    },
    paiement: m => `Je paie ${m}.`,
    percu: (e, rendu) => `Je vous ai donné ${e} € : touchez mes billets, la caisse calcule le rendu (${rendu}).`,
    especes: e => `Je vous tends ${e} € : prenez mes billets d'abord, la caisse calcule le rendu.`,
    ticket: t => (t === 'mail' ? 'Le ticket par mail, s\'il vous plaît.' : t === 'a4' ? 'Une facture A4, s\'il vous plaît.' : 'Un ticket papier, s\'il vous plaît : la facturette.'),
  },
  // La feuille de dégustation du bar, le jour J (un choix du jeu) : à 10 h, Marc a ouvert une bouteille de chaque cuvée du
  // tour de dégustation (tour) et les a notées ; le Clos 2025, celui qu'on sert aux invités (vedette), une bouteille de plus
  // tous les six verres servis (verres : 12,5 cl le verre). Le lendemain, une seule facture, au client « Dégustation au
  // domaine » (caisse.js, le bouton Dégustation), sort toutes les bouteilles notées.
  degustation: { client: 'Dégustation au domaine', tour: ['clos2025', 'closRouge', 'closBlanc', 'perrieres', 'cremant'], vedette: 'clos2025', verres: 6 },
  // les chiffres de la campagne (statistiques d'ouverture et de clics : marketing-emailing ; données fictives) ; ceux de la
  // journée se tirent des tickets (mission4.js : stats)
  bilan: { ouvertures: 0.61, clics: 0.19 },
  // le merci, par mail (Brevo), aux clients passés en caisse dont on a l'adresse e-mail ; {passe} : « passé », « passée »
  // ou « passés », d'après le contact (brevo.js : perso)
  merci: { objet: 'Merci de votre visite ' + D.au, corps: ['Bonjour {prenom},', 'Merci d\'être {passe} aux portes ouvertes de Noël : on a été très heureux de vous faire découvrir le Clos 2025.', 'À très bientôt au domaine.'] },
};

// Le partage (partage.js, photo.js) : l'appareil photo et sa carte postale, la carte d'une mission gagnée. Le texte part
// avec l'image, le lien du jeu au bout (ajouté par partage.js). Entre collègues, on se tutoie. Règle de vérité : rien sur
// nos logiciels ici, seulement le jeu et ce qu'il mesure (la mission, le jour du jeu, le compte des missions gagnées).
export const PARTAGE = {
  app: 'Appareil photo',
  aideDoigt: 'Un doigt : tourner autour. Deux doigts : s\'approcher, monter. Le monde attend.',
  aideSouris: 'Glisser : tourner autour. Molette : s\'approcher. Maj et glisser : monter. Espace : la photo. Échap : ranger.',
  aideFixe: 'À l\'intérieur, on photographie d\'où l\'on est. Dehors, on tourne autour.',
  aideManette: 'Sticks : tourner autour, monter. Gâchettes : s\'approcher, reculer. A : la photo. B : ranger.',
  aideFixeManette: 'À l\'intérieur, on photographie d\'où l\'on est. A : la photo. B : ranger.',
  refus: 'Pas maintenant : finissez d\'abord ce que vous faites.',
  photo: {
    titre: 'Carte postale', fichier: 'tournee-generale-carte-postale.jpg',
    texte: d => `Une carte postale de chez nous, ${d}. Ici, on livre en tracteur et la paperasse tient dans la poche. Viens voir :`,
  },
  // une par mission : ce qu'on a fait, puis le défi
  mission: {
    titre: 'Mission gagnée', fichier: id => `tournee-generale-${id}.jpg`, bouton: 'Défier un collègue',
    textes: {
      tournee: 'Tournée de Noël bouclée en tracteur, et personne n\'a renversé le sapin. Enfin, presque. À toi de faire mieux :',
      traitement: 'Trois parcelles traitées en enjambeur, et tout est noté avant le café. Tu tiens le rang droit, toi ?',
      habillage: 'Six palox de bouteilles emmenés à l\'habillage sans en casser une. Je te laisse essayer en marche arrière :',
      portes: 'Portes ouvertes du domaine : dix clients à la caisse, la sono de la mairie, et j\'ai tenu jusqu\'au bout. À ton tour :',
      vrac: 'Trente hectolitres de chenin livrés à la coopérative, citerne pleine, facture et DAE dans la sacoche. Tu passes le pont-bascule quand, toi ?',
      mise: 'Un camion de seize mètres rentré en marche arrière sur le parvis du chai, et six palox de Clos mis en bouteille. Tu guides mieux que moi ?',
    },
  },
  carte: {
    sur: n => `Mission ${n} gagnée`, compte: n => (n >= 6 ? 'Les six missions gagnées' : `${n} mission${s(n)} gagnée${s(n)} sur 6`),
    quand: (j, h) => `${j}, ${h}`, pied: a => `À ton tour : ${a}`,
  },
  envoye: 'C\'est parti.', fichier: nom => `Image téléchargée : ${nom}`, copie: nom => `Image téléchargée (${nom}), texte copié : collez-le avec.`,
  rate: 'L\'image n\'a pas pu être fabriquée.',
  // les Réglages du téléphone, sur iPhone : le seul plein écran possible
  ios: { titre: 'Plein écran sur iPhone', texte: 'Dans Safari, touchez Partager, puis « Sur l\'écran d\'accueil ». Le jeu s\'ouvre alors en plein écran, comme une appli.', fait: 'Le jeu est sur votre écran d\'accueil : il s\'ouvre en plein écran.' },
};

// « Ma partie » (partie.js ; la fenêtre : index.html, #ma-partie)
export const MA_PARTIE = {
  titre: 'Ma partie', // (le titre de la fenêtre ; « Votre domaine » quand on l'ouvre pour le nom seul : domaine.titre)
  vide: 'Rien d\'enregistré pour l\'instant.', sansCours: 'Pas de mission en cours',
  gagnees: n => `${n} mission${n > 1 ? 's' : ''} gagnée${n > 1 ? 's' : ''} sur 6`, quand: (j, h) => `enregistrée le ${j} à ${h}`,
  essai: 'Vous essayez le jeu fini : rien ne s\'enregistre ici.',
  fichier: nom => `Fichier téléchargé : ${nom}`, partage: 'Partie envoyée.',
  copie: 'Partie copiée : collez-la dans un mail ou une note.', copieMain: 'Copiez le texte sélectionné ci-dessous.',
  illisible: 'Ce n\'est pas une partie de Tournée générale, ou il en manque un bout. Rien n\'a changé.',
  plein: 'Votre navigateur refuse d\'enregistrer (navigation privée ?). Rien n\'a changé.',
  importer: { titre: 'Reprendre cette partie ?', remplace: 'Elle remplace celle de cet appareil.', neuf: 'Vous la continuez sur cet appareil.', oui: 'Reprendre' },
  // une carte de mission touchée à l'accueil alors qu'une partie est en cours (main.js)
  remplacer: { titre: 'Remplacer la partie en cours ?', texte: p => `Votre partie (${p}) sera remplacée par cette mission, sans retour possible. Pour la reprendre, touchez plutôt « Continuer ».`, oui: 'Lancer la mission' },
  // le nom du domaine (outils.js : nommerDomaine) : le lien de l'accueil (neuf : jamais ouvert), ce que dit la fenêtre
  domaine: { lien: n => `Votre domaine : ${n}`, neuf: 'Votre domaine', titre: 'Votre domaine', change: n => `C'est noté : ${n}.`, defaut: n => `Nom remis : ${n}.`, meme: 'C\'est déjà ce nom.', reglage: 'Le nom de votre domaine' },
  zero: { titre: 'Tout recommencer ?', texte: 'Missions gagnées, partie en cours, clients trouvés, record à la caisse : tout est effacé de cet appareil, sans retour possible. Pour pouvoir y revenir, exportez d\'abord votre partie.', oui: 'Tout effacer' },
};

// L'inscription et la question entre deux missions (inscription.js ; les questions elles-mêmes sont dans Tally)
export const INSCRIPTION = {
  debut: {
    sur: 'Avant de commencer', titre: 'À qui les clés ?', texte: 'Quatre réponses pour l\'équipe Solumatic, qui a fait ce jeu, et le tracteur est à vous. Ce navigateur s\'en souviendra.', // (pas de « tard » : on ne joue pas sans s'inscrire ; Teddy, 23/12/2026)
    merci: p => (p ? `Bienvenue, ${p} !` : 'Bienvenue !'), suite: 'Le tracteur est au domaine, le téléphone dans votre poche.', bouton: 'C\'est parti',
    // déjà inscrit, mais pas dans ce navigateur (rien ne le reconnaît ailleurs : l'inscription est gardée ici, pas chez nous)
    deja: {
      lien: 'Je suis déjà inscrit', sur: 'Déjà inscrit',
      titre: 'Ce navigateur ne vous reconnaît pas encore',
      texte: 'Votre inscription est retenue par le navigateur où vous l\'avez faite. Sur un autre appareil, un autre navigateur, ou si ses données ont été effacées, il faut vous présenter une fois. Rien à remplir de nouveau : votre email suffit.',
      champ: 'L\'email de votre inscription', erreur: 'Cette adresse n\'est pas complète : il faut l\'email de votre inscription, en entier.',
      oui: 'C\'est bien moi', non: 'Je ne suis pas encore inscrit',
      merci: 'Content de vous revoir !', suite: 'C\'est retenu : ce navigateur ne vous le demandera plus.',
    },
  },
  question: { sur: 'Entre deux missions', titre: 'Et chez vous ?', tard: 'Passer', merci: 'C\'est noté, merci !', bouton: 'Continuer' },
  // une par mission ; le texte au-dessus du formulaire
  questions: {
    tournee: 'La tournée est faite. Et vos ventes à vous ?',
    traitement: 'Le traitement est noté. Et les vôtres ?',
    habillage: 'Le Clos est habillé. Et vos étiquettes ?',
    portes: 'La fête est finie. Et vos invitations ?',
    vrac: 'Le vin est livré. Et votre DRM ?',
    mise: 'Le vin est en bouteille. Et vos stocks ?',
  },
  panne: { titre: 'Le formulaire ne répond pas.', texte: 'Tant pis, le jeu n\'en a pas besoin.', bouton: 'Continuer' },
};

export const MISSIONS = {
  liste: [
    { id: 'tournee', n: 'Mission 1', titre: 'La tournée de Noël', texte: 'Les commandes au téléphone, les livraisons au bourg, le chèque, la dégustation, puis Vitisoft au bureau du chai.' },
    { id: 'traitement', n: 'Mission 2', titre: 'La journée de traitement', texte: 'Un traitement bio sur trois parcelles, noté dans Soluphyto.' },
    { id: 'habillage', n: 'Mission 3', titre: 'L\'habillage', texte: 'Un échantillon au labo, la fiche et le QR code dans Viticode, le DAE dans Gamma 2, les palox sortis d\'élevage aux Caves du domaine et habillés à l\'entrepôt de l\'imprimerie, puis l\'habillage noté dans Vitisoft.' },
    { id: 'portes', n: 'Mission 4', titre: 'Les portes ouvertes', texte: 'Les invitations ciblées dans Vitisoft et envoyées par Brevo, le matériel et le traiteur, puis la caisse de Vitisoft le jour J ; le lendemain, les chiffres et la facture de dégustation.' },
    { id: 'vrac', n: 'Mission 5', titre: 'Le vin en vrac', texte: 'Trente hectolitres de chenin pour la coopérative : la commande au téléphone, la citerne, la facture et le DAE dans Vitisoft, le pont-bascule à l\'aller et au retour, puis la DRM.' },
    { id: 'mise', n: 'Mission 6', titre: 'La mise en bouteille', texte: 'Le camion d\'embouteillage vient au domaine : on le guide sur le parvis, on branche la cuve, la ligne tourne ; les palox pleins partent en élevage aux Caves du domaine, puis la mise notée dans Vitisoft.' },
  ],
  // l'accueil : le jour et le lieu de la mission choisie ; ce que dit le grand bouton devant une mission fermée
  quand: ['Mardi 8 décembre, le bourg', 'Mercredi 9 décembre, les vignes du domaine', 'Jeudi 10 décembre, le labo et l\'imprimerie', 'Samedi 19 décembre, le parvis du chai', 'Lundi 21 décembre, la coopérative', 'Mardi 22 décembre, la cour du domaine'],
  fermee: i => `Gagnez d'abord la mission\u00a0${i}`,
  note: 'La partie s\'enregistre toute seule sur cet appareil. À l\'accueil, « Continuer » la reprend, au domaine.',
  confirme: t => `Rejouer « ${t} » ? La partie en cours sera remplacée ; les missions gagnées le restent.`,
  // la caisse des portes ouvertes, rejouée seule (mission 4 gagnée) : le jour J à 10 h, tout installé, dix nouvelles
  // commandes ; le meilleur service (sauvegarde.js : caisse)
  caisse: {
    bouton: 'Rejouer la caisse', titre: 'la caisse des portes ouvertes',
    confirme: 'Rejouer la caisse des portes ouvertes ? Le jour J, 10 h : tout est installé, dix clients, dix nouvelles commandes. La partie en cours sera remplacée ; les missions gagnées le restent.',
    texte: 'Le jour J, 10 h : tout est installé, dix clients au comptoir, de nouvelles commandes à chaque fois.',
    meilleur: (m, c, t) => `Meilleur service : ${m}, ${c} aide${c > 1 ? 's' : ''}, ${t}`,
    aucun: 'Pas encore de service à la caisse sur cet appareil.',
  },
  // à l'accueil, sous « Continuer » ; la bannière à la reprise
  enCours: { tournee: 'La tournée de Noël, en cours', traitement: 'La journée de traitement, en cours', dodo1: 'La tournée de Noël finie : rentrez dormir', dodo: 'La journée de traitement finie : rentrez dormir', habillage: 'L\'habillage, en cours', dodo3: 'L\'habillage fini : rentrez dormir', portes: 'Les portes ouvertes, en cours', libre: 'Les portes ouvertes bouclées : rentrez dormir, la mission 5 commence au réveil', vrac: 'Le vin en vrac, en cours', dodo5: 'Le vin en vrac livré : rentrez dormir', libre5: 'Rentrez dormir : la mission 6 commence au réveil', mise: 'La mise en bouteille, en cours', dodo6: 'La mise en bouteille finie : rentrez dormir', libre6: 'Les six missions gagnées : le domaine est à vous' },
  reprise: 'Partie reprise',
  // le jeu libre (« Rejoindre mon domaine », à l'accueil et dans l'app Missions)
  libre: {
    bouton: 'Rejoindre mon domaine', banniere: ['Le domaine est à vous', 'Les missions sont dans le téléphone, app Missions'],
    note: 'Jeu libre : allez où vous voulez. Une mission se lance d\'ici quand vous le souhaitez ; votre domaine vous attend ensuite.',
    aide: 'Le jeu libre, sans mission. Celle-ci reste enregistrée là où vous en êtes.',
    confirme: t => `Jouer « ${t} » ? La mission en cours sera remplacée.`,
  },
  // le jeu fini, pour l'essayer (sauvegarde.js : ESSAI ; les adresses ?fin et ?fin=tout) : sous « Jouer », à l'accueil ; la
  // bannière au lancement
  fin: { fin: 'Le jeu fini : les prospects à découvrir', tout: 'Le jeu fini : les prospects aussi',
    banniere: e => [e === 'tout' ? 'Le jeu fini, prospects compris' : 'Le jeu fini', 'Essai : rien ne s\'enregistre sur cet appareil'] },
};

// Le carnet (succes.js ; l'appli « Carnet » du téléphone) : les succès par clé (titre, une ligne ; indice : ce que montre
// un succès caché tant qu'il n'est pas gagné), les familles dans l'ordre, les statistiques, le bandeau. Règles : jamais de
// crime (le mode WTF reste du dessin animé), le personnage ne boit jamais, aucun chiffre ni promesse produit.
export const CARNET = {
  nom: 'Carnet',
  familles: [['missions', 'Les missions'], ['commerce', 'Le commerce'], ['domaine', 'Le domaine'], ['village', 'Le village'], ['volant', 'Au volant'], ['betes', 'Les bêtes'], ['curiosites', 'Les curiosités']],
  succes: {
    // les missions
    tournee: { titre: 'Tournée générale', texte: 'Boucler la tournée de Noël.' },
    traitement: { titre: 'Trois parcelles, rien d\'oublié', texte: 'Finir la journée de traitement, chaque parcelle notée.' },
    horsreseau: { titre: 'Sans réseau, sans stylo', texte: 'Noter un traitement là où le téléphone ne capte pas.' },
    habillage: { titre: 'Tiré à quatre épingles', texte: 'Finir l\'habillage : la fiche, le QR code, les étiquettes, les palox.' },
    polyglotte: { titre: 'Polyglotte', texte: 'Lire la fiche du vin dans une autre langue.' },
    portes: { titre: 'Portes grandes ouvertes', texte: 'Boucler les portes ouvertes de Noël.' },
    caisseOr: { titre: 'La main sûre', texte: 'Décrocher la médaille d\'or à la caisse des portes ouvertes.' },
    vrac: { titre: 'Trente hectos à bon port', texte: 'Livrer le chenin à la coopérative, les papiers faits.' },
    mise: { titre: 'Mise au domaine', texte: 'Finir la mise en bouteille, les palox rangés aux Caves.' },
    bouchons: { titre: 'L\'œil du bouchon', texte: 'À la mise, attraper chaque bouteille mal bouchée.' },
    cinq: { titre: 'Le grand chelem', texte: 'Gagner les six missions.' },
    // le commerce
    prospects: { titre: 'Carnet d\'adresses', texte: 'Rencontrer les prospects du coin.' },
    signe: { titre: 'Affaire conclue', texte: 'Voir un prospect signer sa première commande.' },
    livres: { titre: 'Le coin est servi', texte: 'Livrer les commandes des prospects.' },
    cartons: { titre: 'Des bras, des cartons', texte: 'Livrer des cartons, pile après pile.' },
    verres: { titre: 'C\'est ma tournée', texte: 'Servir un verre aux gens du pays (vous, vous conduisez).' },
    // le domaine
    nuits: { titre: 'Demain, il fera jour', texte: 'Dormir à la maison du domaine.' },
    maison: { titre: 'Les patins, s\'il vous plaît', texte: 'Entrer dans la maison du domaine.' },
    enjambeur: { titre: 'Haut perché', texte: 'Monter dans l\'enjambeur.' },
    'domaine-nomme': { titre: 'Un nom sur le portail', texte: 'Donner un nom à son domaine.' },
    'taille-cep': { titre: 'Premier coup de sécateur', texte: 'Tailler son premier cep.' },
    'taille-rang': { titre: 'Rang après rang', texte: 'Finir des rangs de taille.' },
    'taille-parcelle': { titre: 'La parcelle au carré', texte: 'Tailler une parcelle entière, jusqu\'au dernier rang.' },
    'tv-ouillage': { titre: 'La part des anges', texte: 'Refaire le niveau des barriques du chai.' },
    'tv-soutirage': { titre: 'Au clair', texte: 'Soutirer une cuve et laisser les lies au fond.' },
    'tv-palissage': { titre: 'Droit comme un piquet', texte: 'Réparer le palissage d\'un rang.' },
    'tv-lavage': { titre: 'Comme neuf', texte: 'Laver le tracteur sur l\'aire.' },
    'tv-caveau': { titre: 'Le sens de l\'accueil', texte: 'Recevoir des visiteurs au caveau. Vous, vous conduisez.' },
    'tv-colis': { titre: 'Sous le sapin', texte: 'Faire partir trois colis de Noël.' },
    tvTous: { titre: 'Le tableau est vide', texte: 'Faire chacun des six travaux du domaine.' },
    tvOr: { titre: 'La belle ouvrage', texte: 'Finir des travaux du domaine sans une faute.' },
    tvFaits: { titre: 'Jamais les mains dans les poches', texte: 'Faire et refaire les travaux du domaine.' },
    // le village
    caves: { titre: 'Sous le coteau', texte: 'Faire un tour dans le petit train des carriers.' },
    galerie: { titre: 'La dernière niche', texte: 'Trouver ce que cache la galerie murée de la rive sud.', indice: 'Dans la falaise, un mur sonne creux.' },
    eglise: { titre: 'Saint-Vincent, patron des vignerons', texte: 'Pousser la porte de l\'église.' },
    lumignon: { titre: 'Une flamme pour le millésime', texte: 'Allumer un lumignon à l\'église.', indice: 'Une petite pièce dans le tronc, près de la Vierge.' },
    solumatic: { titre: 'Chez les gens du logiciel', texte: 'Entrer dans les bureaux de Solumatic.' },
    visite: { titre: 'La visite guidée', texte: 'Faire le tour des bureaux de Solumatic avec l\'équipe.' },
    chateau: { titre: 'La vie de château', texte: 'Monter jusqu\'au château.' },
    tunnel: { titre: 'Au bout du tunnel', texte: 'Traverser le tunnel de la Garenne.' },
    manege: { titre: 'Les chevaux de bois', texte: 'Faire un tour sur le manège de la place.' },
    chariot: { titre: 'Chaque chariot à sa place', texte: 'Ranger un chariot à l\'abri du Grand Panier.' },
    velo: { titre: 'La petite reine', texte: 'Enfourcher un vélo.' },
    // au volant
    kmTracteur: { titre: 'Au pas du tracteur', texte: 'Rouler en tracteur.' },
    sport: { titre: 'Ça décoiffe', texte: 'Passer en mode sport.' },
    glisse: { titre: 'Tout en travers', texte: 'Tenir une glisse trois secondes.' },
    saut: { titre: 'Les quatre roues en l\'air', texte: 'Décoller sur une bosse, et retomber sur ses roues.' },
    vrille: { titre: 'La belle endormie', texte: 'Prendre le volant de la Vrille.', indice: 'Une bâche, au fond d\'une grange, du côté du moulin.' },
    voiture: { titre: 'Je vous la ramène', texte: 'Emprunter une voiture.' },
    cuma: { titre: 'Matériel en commun', texte: 'Prendre une machine de la coopérative ou de la CUMA.' },
    car: { titre: 'Terminus, tout le monde descend', texte: 'Prendre le volant d\'un car.' },
    poteaux: { titre: 'Ça dépasse un peu', texte: 'Renverser du mobilier de rue.' },
    equipe: { titre: 'Ni vu ni connu', texte: 'Laisser les services techniques tout remettre d\'aplomb.' },
    // les bêtes
    caresses: { titre: 'Bon chien', texte: 'Caresser le chien du domaine.' },
    chat: { titre: 'Mildiou dans les bras', texte: 'Prendre le chat dans les bras.' },
    calin: { titre: 'Le seul mildiou qu\'on aime', texte: 'Garder le chat dans les bras le temps d\'un câlin.' },
    cadeau: { titre: 'C\'est pour vous', texte: 'Trouver le cadeau du chat devant la porte.', indice: 'Le chat a ses habitudes, le matin, devant la maison.' },
    // les curiosités
    photo: { titre: 'Souriez', texte: 'Prendre une photo avec le téléphone.' },
    partage: { titre: 'À faire tourner', texte: 'Partager quelque chose du jeu.' },
    danse: { titre: 'Sur la piste', texte: 'Danser à la soirée des portes ouvertes.' },
    neige: { titre: 'Il neige sur les vignes', texte: 'Voir tomber la neige.', indice: 'Ça tombe du ciel, et c\'est de saison.' },
    nuitblanche: { titre: 'Nuit blanche', texte: 'Être encore dehors à trois heures du matin.', indice: 'Le village n\'est pas le même quand tout le monde dort.' },
    retard: { titre: 'Cinq étoiles de retard', texte: 'Faire attendre les clients jusqu\'à la cinquième étoile.', indice: 'Les étoiles ne récompensent pas toujours.' },
    wtf: { titre: 'Qu\'est-ce que...', texte: 'Allumer le mode WTF.', indice: 'Un réglage du téléphone, coupé par défaut.' },
    crepes: { titre: 'Crêpe party', texte: 'Aplatir des passants (ils se relèvent en râlant).', indice: 'Du dessin animé, et seulement en mode WTF.' },
  },
  // les statistiques, dans l'ordre : le compteur (succes.js), son nom, comment il s'écrit ; vide : cachée tant qu'elle est à zéro
  stats: [
    ['kmTracteur', 'En tracteur', 'km'], ['kmPied', 'À pied', 'km'], ['kmVelo', 'À vélo', 'km'], ['kmAutre', 'Au volant du reste', 'km'],
    ['cartons', 'Cartons livrés', ''], ['prospects', 'Prospects rencontrés', ''], ['verres', 'Verres servis', ''],
    ['caresses', 'Caresses au chien', ''], ['nuits', 'Nuits dormies', ''], ['poteaux', 'Mobilier de rue renversé', ''],
    ['equipes', 'Remis d\'aplomb par les services techniques', ''], ['chariots', 'Chariots rangés', ''],
    ['taille-rang', 'Rangs taillés', '', true], ['tvFaits', 'Travaux du domaine faits', '', true], ['crepes', 'Passants aplatis (et relevés)', '', true],
  ],
  km: m => (m < 100 ? '0 km' : `${(m / 1000).toLocaleString('fr-FR', { maximumFractionDigits: m < 100000 ? 1 : 0 })} km`),
  onglets: ['Succès', 'Statistiques'],
  sur: total => `sur ${total}`,
  ligne: (n, total) => `Carnet : ${n} sur ${total}`, // (l'accueil, la carte de fin)
  // (01/01/2027, l'audit ANX-I5) la jauge du domaine, en tête du carnet (telephone.js : domaine) : quatre parts égales, chacune
  // comptée sur l'état réel (les missions gagnées, les prospects livrés au moins une fois, les rangs taillés, les étoiles des six travaux)
  domaine: { titre: p => `Le domaine : ${p} %`, missions: (n, t) => `Missions : ${n} sur ${t}`, prospects: (n, t) => `Prospects livrés : ${n} sur ${t}`, taille: (n, t) => `Rangs taillés : ${n} sur ${t}`, travaux: (n, t) => `Travaux : ${n} étoile${n > 1 ? 's' : ''} sur ${t}`,
    plein: 'Marc : « Le domaine tourne rond. Tu peux lever le pied. »' },
  or: n => (n ? `dont ${n} au plus haut palier` : ''),
  cache: '???', suite: (n, but) => `${n} sur ${but}`, // (un succès à paliers : où l'on en est du palier suivant)
  bandeau: 'Carnet', palier: ['', 'bronze', 'argent', 'or'],
  note: 'Le carnet reste sur cet appareil, même quand on rejoue une mission. « Ma partie », dans les Réglages, l\'exporte avec le reste.',
  noteStats: 'Compté depuis que le carnet existe, toutes parties confondues.',
  essai: 'Vous essayez le jeu fini : ce carnet-ci ne s\'enregistre pas.',
};

// La Vrille, la voiture de sport cachée dans la grange du moulin (Teddy, 01/12/2026 : « tu vas aussi cacher une bagnole de
// sport ultra bien configurée quelque part. héhé. » ; main.js, monde.js : grangeDuMoulin) : une voiture inventée, d'aucune
// marque. La bannière, quand on la prend la première fois (ses chiffres : ceux du banc sport, scripts/essai.mjs) ; l'indice,
// dans ce que Gégé lance aux passants, devant le Relais de la Croisée (RESTAURATEURS, plus bas, son accroche : jamais une
// balise ; le moulin, celui des Grands Champs).
export const SPORT = {
  banniere: ['La Vrille', 'Coupé deux places, propulsion. 0 à 100 km/h en 3,4 s.'],
  indice: 'Paraît qu\'un bolide dort sous une bâche, dans la grange du moulin !',
};

/* ---------------------------------------------------------------- les restaurateurs du coin (restaurateurs.js)
   Des missions cachées, purement commerciales (Teddy, 26/11/2026 : « si on visite un resto, chaque tenancier peut demander
   une dégustation, et le bureau pourra rappeler de manière aléatoire une relance, et une commande signée ou pas des
   restaurateurs ; il faut aller les voir spontanément pour y avoir accès »). Huit restaurants inventés (données fictives),
   chacun son tenancier, ce qu'il sert, ce qu'il cherche ; les vins et leurs prix sont ceux de la tournée (CLIENTS).
   Ce que fait Le bureau, seulement ce que dit sa page (vitisoft.fr/fonctionnalites/le-bureau-application-commerciale, voir
   BUREAU) : il dit chaque jour qui rappeler et quoi proposer ; la commande se prépare pendant l'appel ; le client la signe
   sur son téléphone, par un lien personnel, sans compte ; signée, elle part dans Vitisoft sans ressaisie ; la prospection
   est suivie jusqu'à la commande, la note reste dans le fil du client. Ni prix, ni date, ni « IA » dans ce qu'on dit du
   produit. Une commande pas signée : rien n'est dit d'un refus en ligne ; le bureau propose de relancer, et c'est au
   téléphone que le restaurateur dit non. Les répliques des tenanciers sont drôles et vivantes, sans promesse produit.
   Ce qu'ils disent : accroche (en passant près d'eux, à pied), presentation (« Présenter nos vins »), occupe (pas le temps :
   repassez ; occupe, dans les données : leurs heures de coup de feu, en minutes), aime ou mitige (après le verre), notes
   (le fil du client dans le bureau), proposer (ce que le bureau dit de proposer), appel (commande, plusTard, non ; refus :
   relancé après une commande pas signée), revoir (repassé le voir). */
const dit = (qui, ...l) => l.map(txt => ({ qui, txt }));
export const VINS = {
  rouge: { produit: 'Cuvée du Clos, rouge', pu: 9.5, court: 'rouge' }, blanc: { produit: 'Cuvée du Clos, blanc', pu: 8.9, court: 'blanc' }, cremant: { produit: 'Crémant du Clos', pu: 11.5, court: 'crémant' },
};
export const RESTAURATEURS = {
  liste: [
    { id: 'tourelles', nom: 'Le Relais des Tourelles', du: 'du Relais des Tourelles', lieu: 'Le château', genre: 'Restaurant de terroir', qui: 'Odile', ini: 'RT', coul: '#7a2233',
      vin: 'rouge', ...VINS.rouge, demande: 5, penchant: 0.8, heures: [[720, 840]],
      perso: { femme: true, peau: '#f0c8a0', cheveux: '#a8a8a8', coiffure: 'chignon', tenue: 'chemise', haut: '#f4f1ea', col: '#f4f1ea', bas: '#2f2f35', tablier: '#7a2233', lunettes: true, corpulence: 1.12, taille: 0.92 },
      accroche: ['Bonjour ! Une table au chaud ?', 'Vous avez des bottes de vigneron, vous !'],
      presentation: [...dit('Odile', 'Bonjour ! Odile, du Relais des Tourelles. Vous avez des bottes de vigneron, vous.'),
        ...dit('Vous', 'Le vin de ces bottes-là, c\'est celui ' + D.du + ', en bas, au bourg. Vous voulez voir ce que ça donne en verre ?'),
        ...dit('Odile', 'Les touristes me demandent tous un rouge d\'ici. Le mien vient de loin, et ça se voit sur leur tête.', 'Faites-moi goûter votre rouge.')],
      occupe: dit('Odile', 'Pas maintenant, c\'est le coup de feu ! Repassez après le service, vers deux heures.'),
      aime: dit('Odile', 'Il a du fruit et il sent sa terre. Avec mes rillettes, ça va partir tout seul.', 'Passez-moi un coup de fil, on parlera quantités.'),
      mitige: dit('Odile', 'Il est bon, mais je le voulais plus corsé pour ma matelote. Laissez-moi réfléchir.'),
      notes: { aime: 'A goûté le rouge en terrasse : aime son fruit, pour ses rillettes et sa carte de terroir.', mitige: 'A goûté le rouge : le trouve léger pour ses plats en sauce. Le présenter avec les rillettes.' },
      proposer: 'la Cuvée du Clos, rouge, pour sa carte de terroir',
      appel: {
        commande: n => [...dit('Odile', 'Allô, c\'est Odile, du Relais ! Vos vignes, les touristes les prennent en photo. Autant qu\'ils les boivent.', `Mettez-moi ${n} cartons de rouge.`)],
        plusTard: [...dit('Odile', 'Ah, c\'est vous ! Je refais ma carte la semaine prochaine. Rappelez-moi à ce moment-là.'), ...dit('Vous', 'Bon courage pour la carte. Je note, et je reviens vers vous.')],
        non: [...dit('Odile', 'J\'ai bien réfléchi : mon vin, c\'est mon beau-frère qui me le fait. Vous savez ce que c\'est, la famille.'), ...dit('Vous', 'La famille, ça ne se discute pas. Si votre beau-frère prend sa retraite, pensez à moi.')],
        refus: [...dit('Odile', 'La commande ? Je l\'ai bien reçue. Finalement, je passe mon tour : on ferme trois semaines en janvier.'), ...dit('Vous', 'Pas de souci. On en reparle à la réouverture.')],
      },
      revoir: { attente: 'Je vous attends au téléphone ! Les touristes aussi.', signee: 'Merci pour la commande ! Votre rouge sera à la carte dès qu\'il arrive.', fini: 'Repassez boire un café, quand vous voulez.',
        livree: 'Votre rouge, les touristes le prennent en photo avant de le boire. Moi, je le sers avec les rillettes.' },
      livraison: { arrivee: dit('Odile', 'Ah, le rouge ! Laissez les cartons sur le seuil, je les descends à la cave avant que les touristes ne les voient.'), merci: dit('Odile', 'Je signe, et je l\'écris à la craie sur l\'ardoise, en gros : les touristes adorent prendre l\'ardoise en photo.') },
      horaire: 'tenancier' },
    { id: 'poivriere', nom: 'Café de la Poivrière', du: 'du Café de la Poivrière', lieu: 'Le château', genre: 'Café', qui: 'Karim', ini: 'CP', coul: '#2f4a6b',
      vin: 'blanc', ...VINS.blanc, demande: 3, penchant: 0.6, heures: [[960, 1020]],
      perso: { peau: '#b07a4f', cheveux: '#151515', coiffure: 'court', barbe: true, tenue: 'chemise', haut: '#2f4a6b', col: '#f4f1ea', bas: '#2c2c30', tablier: '#1d1d1d', chapeau: 'casquette', chapeauC: '#2f4a6b', taille: 1.02 },
      accroche: ['Un café ? La machine est chaude !', 'Belle vue, hein ? Et le café est bon.'],
      presentation: [...dit('Karim', 'Salut ! Karim, du Café de la Poivrière. Vous, vous venez me vendre quelque chose : ça se voit au sourire.'),
        ...dit('Vous', 'Démasqué. Je viens ' + D.du + ', au bourg, et je ne repars pas sans vous avoir fait goûter.'),
        ...dit('Karim', 'Le soir, ceux du belvédère me demandent un verre de blanc. Moi, j\'ai du sirop et de la limonade.', 'Allez, servez-moi votre blanc, pour voir.')],
      occupe: dit('Karim', 'Là, c\'est le goûter des touristes, je ne sais plus où donner de la tête ! Repassez après cinq heures.'),
      aime: dit('Karim', 'Frais, net : ça se boit en regardant le soleil se coucher. Mes clients vont rester une heure de plus.', 'Un petit appel dans quelques jours, et on voit combien.'),
      mitige: dit('Karim', 'Pas mal du tout. Mais je suis un café, moi : je ne sais pas si le vin va prendre.'),
      notes: { aime: 'A goûté le blanc : le voit au verre, en fin d\'après-midi, face au belvédère.', mitige: 'A goûté le blanc : hésite à servir du vin dans son café. Commencer petit.' },
      proposer: 'la Cuvée du Clos, blanc, servie au verre',
      appel: {
        commande: n => [...dit('Karim', 'Salut, c\'est Karim ! J\'ai fait goûter votre blanc à deux habitués : ils en redemandent.', `On commence doucement : ${n} cartons de blanc.`)],
        plusTard: [...dit('Karim', 'Je n\'ai pas encore décidé. Rappelez-moi la semaine prochaine, je vous dirai.'), ...dit('Vous', 'Ça marche. Laissez une bouteille en vue, ça aide à réfléchir.')],
        non: [...dit('Karim', 'Franchement ? Je reste sur le café. Mais je vous envoie les touristes qui cherchent un vigneron !'), ...dit('Vous', 'Marché conclu : vous m\'envoyez les touristes, je leur dis où est le bon café.')],
        refus: [...dit('Karim', 'La commande... Désolé, je ne l\'ai pas signée : mon associé a dit non au vin, pour l\'instant.'), ...dit('Vous', 'Pas de souci. Si ça change, vous m\'appelez.')],
      },
      revoir: { attente: 'Alors, ce coup de fil ? Je vous attends !', signee: 'Merci pour la commande ! J\'ai déjà écrit l\'ardoise.', fini: 'Un café, pour la route ?',
        livree: 'Le verre de blanc au coucher du soleil, c\'est devenu un rituel. Les habitués arrivent à l\'heure, maintenant.' },
      livraison: { arrivee: dit('Karim', 'Ah, le blanc ! Posez ça derrière le comptoir, je le mets au frais tout de suite.'), merci: dit('Karim', 'Voilà pour la signature. Ce soir, verre de blanc face au coucher de soleil. Je vais faire payer la vue, aussi.') },
      horaire: 'tenancier' },
    { id: 'chatelet', nom: 'Crêperie du Châtelet', du: 'de la Crêperie du Châtelet', lieu: 'Le château', genre: 'Crêperie', qui: 'Maëlle', ini: 'CC', coul: '#2f5d50',
      vin: 'cremant', ...VINS.cremant, demande: 2, penchant: 0.7, heures: [[720, 840]],
      perso: { femme: true, peau: '#f3cfb0', cheveux: '#b5532e', coiffure: 'carre', tenue: 'pull', haut: '#1f3b5d', col: '#f4f1ea', bas: '#34343a', tablier: '#2f5d50', taille: 0.95 },
      accroche: ['Une galette ? Le billig est chaud !', 'Ça sent bon la crêpe, hein ?'],
      presentation: [...dit('Maëlle', 'Bonjour ! Maëlle, de la Crêperie du Châtelet. Bretonne, mais installée ici depuis douze ans.'),
        ...dit('Vous', 'Moi, c\'est la porte à côté : je viens ' + D.du + '. Vous buvez quoi, avec vos crêpes ?'),
        ...dit('Maëlle', 'Pour les crêpes du dessert, je sers le cidre de chez moi. Des bulles d\'ici, ça plairait aux touristes.', 'Allez, faites-moi goûter vos bulles.')],
      occupe: dit('Maëlle', 'Oh là, j\'ai six galettes sur le feu ! Repassez après le service de midi.'),
      aime: dit('Maëlle', 'Fines, fraîches... Avec une crêpe au beurre salé, c\'est une merveille. Mon grand-père en tomberait de sa chaise.', 'Appelez-moi après le service, je vous en prends.'),
      mitige: dit('Maëlle', 'C\'est bon, mais mes clients viennent aussi pour le cidre. Je ne sais pas.'),
      notes: { aime: 'A goûté le crémant : le veut pour les crêpes du dessert, à la place du cidre breton.', mitige: 'A goûté le crémant : tient à son cidre. Proposer le crémant pour les desserts seulement.' },
      proposer: 'le Crémant du Clos, pour les crêpes du dessert',
      appel: {
        commande: n => [...dit('Maëlle', 'Allô, c\'est Maëlle, de la crêperie ! J\'ai fait une carte « crêpes et bulles d\'ici ».', `Il me faut ${n} cartons de crémant.`)],
        plusTard: [...dit('Maëlle', 'Je ferme quelques jours pour aller voir ma mère à Quimper. Rappelez-moi la semaine prochaine !'), ...dit('Vous', 'Bon voyage ! Je vous rappelle.')],
        non: [...dit('Maëlle', 'J\'ai essayé, mais mes clients veulent du cidre avec leurs crêpes. La tradition, c\'est la tradition.'), ...dit('Vous', 'Le cidre a gagné, je m\'incline. Je repasserai pour une crêpe.')],
        refus: [...dit('Maëlle', 'Je ne l\'ai pas signée, pardon. Je garde mon cidre cet hiver, on verra au printemps.'), ...dit('Vous', 'Pas de souci. Bon service !')],
      },
      revoir: { attente: 'Vous m\'appelez bientôt ? J\'ai une idée de carte !', signee: 'Merci ! « Crêpes et bulles d\'ici », c\'est déjà sur l\'ardoise.', fini: 'Une crêpe, pour la route ?',
        livree: 'Une crêpe au beurre salé et une coupe de vos bulles : on me la demande tous les jours. Mon grand-père est jaloux.' },
      livraison: { arrivee: dit('Maëlle', 'Les bulles ! Posez-les près du billig... non, pas si près. Là, c\'est parfait.'), merci: dit('Maëlle', '« Crêpes et bulles d\'ici », cette fois, c\'est officiel. J\'appelle ma mère.') },
      horaire: 'tenancier' },
    { id: 'mariniers', nom: 'Brasserie des Mariniers', du: 'de la Brasserie des Mariniers', lieu: 'Le Bourg', genre: 'Brasserie', qui: 'Bernard', ini: 'BM', coul: '#22313f',
      vin: 'rouge', ...VINS.rouge, demande: 6, penchant: 0.75, heures: [[720, 840]],
      perso: { peau: '#e8b896', cheveux: '#7a6a58', coiffure: 'court', barbe: true, tenue: 'chemise', haut: '#f4f1ea', col: '#f4f1ea', bas: '#1d1d1d', tablier: '#f4f1ea', corpulence: 1.3, taille: 1.0 },
      accroche: ['Hé ! On a de l\'andouillette, aujourd\'hui !', 'Le plat du jour est sur l\'ardoise !'],
      presentation: [...dit('Bernard', 'Bernard, de la Brasserie des Mariniers ! Mon grand-père menait les gabares sur la Loire. Moi, je mène des assiettes.'),
        ...dit('Vous', 'Et moi, des tonneaux : je viens ' + D.du + '. Il vous manque un vin à table ?'),
        ...dit('Bernard', 'Il me faut un rouge en pichet pour le plat du jour. Un vrai : mes clients ont du goût.', 'Servez-m\'en un verre, on va voir ça.')],
      occupe: dit('Bernard', 'Pas maintenant, j\'ai trente couverts ! Repassez après deux heures, je vous offre le café.'),
      aime: dit('Bernard', 'Ah ! Ça, c\'est un rouge de pichet comme je les aime : il a de la mâche.', 'Un coup de téléphone, et je vous en prends pour la semaine.'),
      mitige: dit('Bernard', 'Il est fin, hein. Trop fin pour mon andouillette, peut-être. Je vais y réfléchir.'),
      notes: { aime: 'A goûté le rouge : le veut en pichet, pour le plat du jour.', mitige: 'A goûté le rouge : le trouve fin pour ses plats. Le proposer pour le pichet du soir.' },
      proposer: 'la Cuvée du Clos, rouge, en pichet pour le plat du jour',
      appel: {
        commande: n => [...dit('Bernard', 'C\'est Bernard ! Les pichets du midi, c\'est votre rouge qu\'il me faut. Mes clients l\'ont goûté, ils le réclament.', `Mettez-m'en ${n} cartons.`)],
        plusTard: [...dit('Bernard', 'J\'ai encore du stock pour la semaine. Rappelez-moi la semaine prochaine, sans faute !'), ...dit('Vous', 'Promis, je vous rappelle.')],
        non: [...dit('Bernard', 'Ma femme a goûté : elle préfère celui de notre fournisseur. Et chez nous, c\'est elle qui décide.'), ...dit('Vous', 'Alors c\'est réglé. Mes respects à madame.')],
        refus: [...dit('Bernard', 'La commande, oui... Je ne l\'ai pas signée. La saison est calme, je fais attention à la trésorerie.'), ...dit('Vous', 'Je comprends. On en reparle au printemps.')],
      },
      revoir: { attente: 'Alors, vous m\'appelez ? Mes pichets vous attendent !', signee: 'Merci ! J\'ai déjà écrit « rouge du Clos » sur l\'ardoise.', fini: 'Passez manger, un midi !',
        livree: 'Vos pichets partent avant le dessert. Ma femme dit que c\'est grâce à son andouillette. On en discute encore.' },
      livraison: { arrivee: dit('Bernard', 'Le rouge des pichets ! Côté cuisine, mon commis va les ranger. Enfin, s\'il se réveille.'), merci: dit('Bernard', 'Et voilà, un beau paraphe. Le plat du jour a enfin le pichet qu\'il mérite.') },
      horaire: 'tenancier' },
    { id: 'bellavigna', nom: 'Pizzeria Bella Vigna', du: 'de la Pizzeria Bella Vigna', lieu: 'Le Bourg', genre: 'Pizzeria', qui: 'Enzo', ini: 'BV', coul: '#2f6b3a',
      vin: 'rouge', ...VINS.rouge, demande: 4, penchant: 0.6, heures: [[720, 840]],
      perso: { peau: '#d4a373', cheveux: '#2b1d0e', coiffure: 'court', barbe: true, tenue: 'chemise', haut: '#f4f1ea', col: '#b8322a', bas: '#3b4150', tablier: '#2f6b3a', corpulence: 0.95, taille: 1.04 },
      accroche: ['Ciao ! Ça sent bon le feu de bois, non ?', 'Une pizza ? Le four est chaud !'],
      presentation: [...dit('Enzo', 'Ciao ! Enzo, de la Pizzeria Bella Vigna. Né à Tours, papa de Naples : je parle avec les mains, pardon.'),
        ...dit('Vous', 'Je viens ' + D.du + ', au bout du bourg. Moi, je parle avec une bouteille : on devrait se comprendre.'),
        ...dit('Enzo', 'Il me faut un rouge léger pour les pizzas. Pas trop de bois : le bois, c\'est pour le four.', 'Papa dit qu\'un vin d\'ici avec une pizza, c\'est un sacrilège. Servez-moi un verre : on va lui prouver qu\'il a tort.')],
      occupe: dit('Enzo', 'Mamma mia, j\'ai douze pizzas au four ! Repassez après le service, après deux heures.'),
      aime: dit('Enzo', 'Fruité, léger, frais... Avec une margherita, c\'est parfait. Papa va devoir s\'excuser.', 'On s\'appelle ? On s\'appelle !'),
      mitige: dit('Enzo', 'Il est bon. Mais je le fais goûter à papa d\'abord : sinon, il va bouder.'),
      notes: { aime: 'A goûté le rouge : léger, sans bois, parfait avec ses pizzas.', mitige: 'A goûté le rouge : doit convaincre son père. Commencer petit, pour essayer.' },
      proposer: 'la Cuvée du Clos, rouge, avec les pizzas',
      appel: {
        commande: n => [...dit('Enzo', 'Pronto ! C\'est Enzo. Papa a goûté votre rouge : il n\'a rien dit, et il a fini la bouteille.', `Mettez-moi ${n} cartons !`)],
        plusTard: [...dit('Enzo', 'Papa n\'a pas encore goûté, il est à Naples jusqu\'à la semaine prochaine. Rappelez-moi après !'), ...dit('Vous', 'Bonnes vacances à votre papa. J\'attends son verdict.')],
        non: [...dit('Enzo', 'Papa a goûté. Il a dit « buono »... et il a commandé du vin de chez lui. Désolé !'), ...dit('Vous', 'Ah, les papas. Dites-lui que je reviendrai le convaincre.')],
        refus: [...dit('Enzo', 'La commande ? Je ne l\'ai pas signée, pardon : papa a refait les comptes, on attend le printemps.'), ...dit('Vous', 'Pas de souci, on en reparle au printemps.')],
      },
      revoir: { attente: 'Vous m\'appelez ? Papa attend de voir !', signee: 'Grazie ! Votre rouge avec la margherita, c\'est l\'idée de l\'année.', fini: 'Une part de pizza, pour la route ?',
        livree: 'Papa a bu votre rouge avec une margherita. Il n\'a rien dit. Chez nous, c\'est un compliment.' },
      livraison: { arrivee: dit('Enzo', 'Ecco ! Posez les cartons ici, loin du four : par là, même le vin aurait chaud.'), merci: dit('Enzo', 'Firmato ! Papa va devoir trinquer avec un vin d\'ici. Je prépare l\'appareil photo.') },
      horaire: 'tenancier' },
    { id: 'paulette', nom: 'Chez Paulette', du: 'de Chez Paulette', lieu: 'La place', genre: 'Bistrot', qui: 'Paulette', ini: 'CP', coul: '#a8452f',
      vin: 'blanc', ...VINS.blanc, demande: 4, penchant: 0.85, heures: [[720, 810]],
      perso: { femme: true, peau: '#ffdbac', cheveux: '#e8e4dc', coiffure: 'chignon', tenue: 'gilet', haut: '#8e2a3b', manches: '#f4f1ea', bas: '#3b3b42', lunettes: true, corpulence: 1.05, taille: 0.9 },
      accroche: ['Bonjour ! Un petit café ?', 'Vous, je vous connais, non ?'],
      presentation: [...dit('Paulette', 'Bonjour ! Paulette, du bistrot. Vous êtes ' + D.du + ', vous ? J\'ai bien connu les anciens du domaine.'),
        ...dit('Vous', 'C\'est bien ça. Et le vin a gardé leur caractère. Il vous tente ?'),
        ...dit('Paulette', 'Mon ballon de blanc de l\'apéro, les habitués font la grimace en le buvant. Et ils me le disent, en plus.', 'Faites-moi goûter le vôtre, allez.')],
      occupe: dit('Paulette', 'Pas maintenant, j\'ai tout le village à déjeuner ! Repassez cet après-midi.'),
      aime: dit('Paulette', 'Oh, qu\'il est bon ! Frais comme un matin de vendanges. Les habitués vont arrêter de grimacer.', 'Vous avez mon numéro ? Il est au-dessus du comptoir. Je vous en prends, c\'est sûr.'),
      mitige: dit('Paulette', 'Il est bon... Mais il me faut l\'avis de Lucien, mon plus vieil habitué. Il goûte tout, Lucien.'),
      notes: { aime: 'A goûté le blanc : le veut pour le ballon de l\'apéro.', mitige: 'A goûté le blanc : attend l\'avis de ses habitués.' },
      proposer: 'la Cuvée du Clos, blanc, pour le ballon de l\'apéro',
      appel: {
        commande: n => [...dit('Paulette', 'Allô ? C\'est Paulette ! Lucien a goûté votre blanc : il dit que c\'est le meilleur depuis son mariage.', `Mettez-moi ${n} cartons, voyons.`)],
        plusTard: [...dit('Paulette', 'Lucien n\'est pas encore venu goûter, il est chez sa fille. Rappelez-moi la semaine prochaine.'), ...dit('Vous', 'Je laisse à Lucien le temps de rentrer, alors.')],
        non: [...dit('Paulette', 'Lucien a dit non. Et quand Lucien dit non, tout le village dit non. Je suis désolée.'), ...dit('Vous', 'On ne discute pas avec Lucien. Saluez-le pour moi.')],
        refus: [...dit('Paulette', 'La commande, je ne l\'ai pas signée. Mon neveu reprend le bistrot en janvier : c\'est lui qui choisira.'), ...dit('Vous', 'Je comprends. Je l\'appellerai en janvier.')],
      },
      revoir: { attente: 'Vous m\'appelez quand, alors ?', signee: 'Merci ! Lucien n\'arrête pas d\'en parler.', fini: 'Un petit café ? C\'est la maison qui offre.',
        livree: 'Les habitués ne grimacent plus à l\'apéro. Lucien a même souri. Deux fois.' },
      livraison: { arrivee: dit('Paulette', 'Oh, mon blanc ! Sous le porte-manteau. Faites vite : Lucien va vouloir le goûter tout de suite.'), merci: dit('Paulette', 'C\'est fait. Lucien dit que j\'ai une belle signature. Il dit ça à tout le monde, remarquez.') },
      horaire: 'tenancier' },
    { id: 'clemence', nom: 'La Table de Clémence', du: 'de La Table de Clémence', lieu: 'Rue de la place', genre: 'Table gastronomique', qui: 'Clémence', ini: 'TC', coul: '#2b2b30',
      vin: 'cremant', ...VINS.cremant, demande: 2, penchant: 0.5, heures: [[540, 900]],
      perso: { femme: true, peau: '#8d5524', cheveux: '#151515', coiffure: 'court', tenue: 'chemise', haut: '#fbfaf6', col: '#fbfaf6', bas: '#1d1d1d', tablier: '#fbfaf6', taille: 0.97, corpulence: 0.9 },
      accroche: ['Bonjour. Vous avez de la terre sur vos bottes : vous faites du vin ?', 'Bonjour. Le menu change chaque semaine.'],
      presentation: [...dit('Clémence', 'Bonjour. Clémence, de La Table de Clémence. Je cuisine les poissons de Loire, et je n\'ai que vingt couverts.'),
        ...dit('Vous', 'Je viens ' + D.du + '. Vingt couverts, vous devez choisir chaque bouteille avec soin.'),
        ...dit('Clémence', 'Je cherche des bulles pour l\'amuse-bouche. Et un domaine qui sait d\'où vient son raisin, parcelle par parcelle.', 'Servez-moi vos bulles. Je serai honnête.')],
      occupe: dit('Clémence', 'Pas avant le service, je suis en pleine mise en place. Repassez cet après-midi, après trois heures.'),
      aime: dit('Clémence', 'Une bulle fine, une belle tension. Avec mon tartare de sandre, ça peut être très juste.', 'Téléphonez-moi. Je veux en parler au calme.'),
      mitige: dit('Clémence', 'Correct. Mais correct, ce n\'est pas ce que je sers. Je vais y repenser.'),
      notes: { aime: 'A goûté le crémant : le voit pour l\'amuse-bouche, avec son tartare de sandre.', mitige: 'A goûté le crémant : exigeante, veut réfléchir. Lui parler des parcelles.' },
      proposer: 'le Crémant du Clos, pour l\'amuse-bouche',
      appel: {
        commande: n => [...dit('Clémence', 'Clémence, de La Table. J\'ai refait mon amuse-bouche autour de votre crémant. C\'est juste.', `Il me faut ${n} cartons.`)],
        plusTard: [...dit('Clémence', 'Je refais mon menu la semaine prochaine. Rappelez-moi à ce moment-là, je saurai.'), ...dit('Vous', 'Prenez le temps qu\'il faut. J\'appellerai.')],
        non: [...dit('Clémence', 'J\'ai fait des essais. Ce n\'est pas l\'accord que je cherche. Merci de votre visite, sincèrement.'), ...dit('Vous', 'J\'aime mieux ça qu\'un oui poli. À une prochaine carte, peut-être.')],
        refus: [...dit('Clémence', 'Je ne l\'ai pas signée. J\'ai changé de menu entre-temps : plus d\'amuse-bouche aux bulles.'), ...dit('Vous', 'Je comprends. Au prochain menu, alors.')],
      },
      revoir: { attente: 'J\'attends votre appel.', signee: 'Merci. Vos bulles ouvriront le menu dès qu\'elles arrivent.', fini: 'Bonne journée.',
        livree: 'Vos bulles ouvrent le menu tous les soirs. Personne n\'a encore trouvé à redire. Moi non plus, ce qui est rare.' },
      livraison: { arrivee: dit('Clémence', 'Posez les cartons en cuisine, à plat, s\'il vous plaît. Pas contre le piano. Merci.'), merci: dit('Clémence', 'Merci. L\'amuse-bouche de ce soir sera juste.') },
      horaire: 'tenancier' },
    { id: 'croisee', nom: 'Le Relais de la Croisée', du: 'du Relais de la Croisée', lieu: 'La départementale', genre: 'Relais routier', qui: 'Gégé', ini: 'RC', coul: '#7a2233',
      vin: 'rouge', ...VINS.rouge, demande: 6, penchant: 0.7, heures: [[705, 840]],
      perso: { peau: '#c68642', cheveux: '#c9c9c9', coiffure: 'chauve', barbe: true, tenue: 'chemise', haut: '#3c5a8a', col: '#3c5a8a', bas: '#2f2f35', tablier: '#f4f1ea', chapeau: 'casquette', chapeauC: '#7a2233', corpulence: 1.35, taille: 1.04 },
      accroche: ['Salut ! Le menu ouvrier, c\'est tous les midis !', 'Garez-vous, il y a de la place !', SPORT.indice], // (l'indice de la Vrille : SPORT, plus haut)
      presentation: [...dit('Gégé', 'Salut ! Gégé, du Relais de la Croisée. Trente ans que je nourris les chauffeurs du coin.'),
        ...dit('Vous', 'On est voisins de route : je viens ' + D.du + '. Vous leur servez quoi, à table ?'),
        ...dit('Gégé', 'Les chauffeurs, c\'est eau et café : ils reprennent la route. Le quart de rouge du menu, c\'est pour ceux qui rentrent à pied.', 'Il me faut un rouge sérieux. Servez-m\'en un verre.')],
      occupe: dit('Gégé', 'Là, c\'est le coup de feu de midi, j\'ai tous les camions de la région ! Repassez vers deux heures.'),
      aime: dit('Gégé', 'Ça, c\'est du rouge honnête. Avec ma blanquette du jeudi, ça va être quelque chose.', 'Tu m\'appelles, on fait affaire. Pardon : vous m\'appelez.'),
      mitige: dit('Gégé', 'Pas mal, pas mal. Mais mes clients sont habitués à l\'autre. Je réfléchis.'),
      notes: { aime: 'A goûté le rouge : le veut pour le quart de vin du menu ouvrier.', mitige: 'A goûté le rouge : ses habitués tiennent à l\'ancien. Le proposer avec le plat du jour.' },
      proposer: 'la Cuvée du Clos, rouge, pour le menu ouvrier',
      appel: {
        commande: n => [...dit('Gégé', 'C\'est Gégé, du Relais ! Votre rouge, les gars le réclament avec la blanquette.', `Envoyez-m'en ${n} cartons.`)],
        plusTard: [...dit('Gégé', 'J\'ai encore deux palettes de l\'ancien à écouler. Rappelez-moi la semaine prochaine.'), ...dit('Vous', 'Deux palettes ! Je vous laisse un peu de temps, alors.')],
        non: [...dit('Gégé', 'Mon fournisseur me fait un prix que je ne peux pas refuser. Mais vous êtes le bienvenu pour déjeuner !'), ...dit('Vous', 'Pour déjeuner, je ne dis jamais non.')],
        refus: [...dit('Gégé', 'La commande ? Pas signée, non. Ma chambre froide a lâché, je l\'ai remplacée : pas cette fois.'), ...dit('Vous', 'Aïe. On en reparle quand ça ira mieux.')],
      },
      revoir: { attente: 'Alors, ce coup de fil ?', signee: 'Merci ! Les gars vont être contents.', fini: 'Le menu ouvrier vous attend, quand vous voulez !',
        livree: 'Ceux qui rentrent à pied réclament votre rouge. Les chauffeurs, eux, en achètent pour la maison.' },
      livraison: { arrivee: dit('Gégé', 'Le rouge du menu ouvrier ! À côté de la chambre froide. La neuve, celle qui ne fait pas de bruit.'), merci: dit('Gégé', 'Tenez, ma griffe. Jeudi, blanquette et votre rouge. Les gars vont en parler sur toute la départementale.') },
      horaire: 'tenancier' },
    /* Les prospects cachés qui ne sont pas des restaurants (Teddy, 02/12/2026 : « rajouter des missions cachées comme ça »),
       le même mécanisme : Ludovic, le chef du rayon des vins du Grand Panier, aux Varennes (une tête de gondole pour les
       fêtes) ; Brigitte, l'adjointe aux fêtes, à la mairie (le vin d'honneur des vœux du maire, en janvier) ; Hervé, le
       patron de la tonnellerie du Coteau (le repas de fin d'année de l'atelier) ; Solange, des Volets Bleus, des chambres
       d'hôtes au hameau des Grands Champs (les paniers d'accueil, sa table d'hôtes). Tout est fictif ; leurs places : monde.js,
       lieux.restaurateurs ; leurs heures : horaire (outils.js : HORAIRES, JOURS) ; rencontre : la bannière, quand il est noté. */
    { id: 'grandpanier', nom: 'Le Grand Panier', du: 'du Grand Panier', lieu: 'Les Varennes', genre: 'Supermarché', qui: 'Ludovic', ini: 'GP', coul: '#1f4a33', rencontre: 'Prospect rencontré',
      vin: 'rouge', ...VINS.rouge, demande: 12, penchant: 0.75, heures: [[540, 630]],
      perso: { peau: '#e8b896', cheveux: '#3b2a1e', coiffure: 'court', barbe: 'bouc', tenue: 'gilet', haut: '#1f4a33', manches: '#f4f1ea', bas: '#2f2f35', badge: '#1f4a33', chaussures: '#20232a', taille: 1.06, corpulence: 0.95 },
      accroche: ['Bonjour ! Les promos de Noël, c\'est à l\'intérieur !', 'Vous cherchez un rayon ? Je les connais tous par cœur. Surtout le mien.'],
      presentation: [...dit('Ludovic', 'Ludovic, chef du rayon des vins du Grand Panier. Enfin, chef : je suis tout seul dans le rayon. Mais j\'ai un badge.'),
        ...dit('Vous', 'Un badge, ça impose. Je viens ' + D.du + ', au bourg : il y a une petite place pour nous, dans ce rayon ?'),
        ...dit('Ludovic', 'Ça tombe bien : pour les fêtes, la direction veut des vins de la région en tête de gondole. Moi, j\'ai trois cartons qui viennent du bout du monde, avec un kangourou sur l\'étiquette.', 'Faites-moi goûter votre rouge. Je vous dirai s\'il mérite la tête de gondole.')],
      occupe: dit('Ludovic', 'Pas maintenant, j\'ai deux palettes de la livraison du matin à mettre en rayon ! Repassez vers dix heures et demie.'),
      aime: dit('Ludovic', 'Ah, ça, c\'est un rouge de tête de gondole ! Je le vois déjà sous la guirlande, entre le foie gras et les chocolats.', 'Je file prévenir la direction. Appelez-moi vite : il m\'en faut pour tout le rayon.'),
      mitige: dit('Ludovic', 'Il est bon. Mais une tête de gondole, il faut que ça parte vite. Et ça, c\'est la direction qui décide.'),
      notes: { aime: 'A goûté le rouge : le veut en tête de gondole pour les fêtes. Une grosse commande.', mitige: 'A goûté le rouge : doit convaincre sa direction. Lui proposer une tête de gondole « vins d\'ici ».' },
      proposer: 'la Cuvée du Clos, rouge, en tête de gondole pour les fêtes',
      appel: {
        commande: n => [...dit('Ludovic', 'C\'est Ludovic, du Grand Panier ! La direction a dit oui : « des vins d\'ici pour Noël ». J\'ai déjà fait la pancarte.', `Il me faut ${n} cartons de rouge. Oui, ${n} : c'est une tête de gondole, pas une étagère.`)],
        plusTard: [...dit('Ludovic', 'La direction fait son plan de Noël la semaine prochaine. Rappelez-moi après : je plaiderai votre cause, avec la pancarte.'), ...dit('Vous', 'Avec la pancarte, on a toutes nos chances. À la semaine prochaine.')],
        non: [...dit('Ludovic', 'La centrale d\'achat a dit non : tout passe par elle. Moi, je voulais. Je l\'ai même dit en réunion, debout.'), ...dit('Vous', 'Debout, en réunion ? Ça, je ne l\'oublierai pas. Merci.')],
        refus: [...dit('Ludovic', 'La commande ? La direction a bloqué la signature : on vient de recevoir trois palettes de mousseux en promotion. Trois.'), ...dit('Vous', 'Je comprends. On en reparle après les fêtes.')],
      },
      revoir: { attente: 'Alors, vous m\'appelez ? La tête de gondole vous attend !', signee: 'Merci ! J\'ai réservé la plus belle tête de gondole, celle près des caisses.', fini: 'Les promos sont à l\'intérieur, si jamais !',
        livree: 'Votre rouge part si vite que je remets le rayon en place toutes les deux heures. Je n\'ai jamais fait autant de sport.' },
      livraison: { arrivee: dit('Ludovic', 'Mes cartons ! Ne bougez plus, je les monte en tête de gondole avant midi.'), merci: dit('Ludovic', 'Reçu cinq sur cinq ! Je refais la pancarte : « Vin d\'ici, vigneron d\'ici ». En majuscules.') },
      horaire: 'supermarche' },
    { id: 'mairie', nom: 'Mairie du bourg', du: 'de la mairie', lieu: 'La place', genre: 'Mairie', qui: 'Brigitte', ini: 'MA', coul: '#3e4f63', rencontre: 'Prospect rencontré',
      vin: 'cremant', ...VINS.cremant, demande: 8, penchant: 0.7, heures: [[630, 720]],
      perso: { femme: true, peau: '#f1c9a5', cheveux: '#6b4a32', coiffure: 'carre', tenue: 'manteau', haut: '#3e4f63', bas: '#2f2f35', echarpe: '#b8322a', lunettes: true, chaussures: '#2a2420', corpulence: 1.0, taille: 0.94 },
      accroche: ['Bonjour ! Vous n\'auriez pas vu passer une guirlande ? Il m\'en manque une.', 'Bonjour ! Belle journée pour accrocher des lampions, vous ne trouvez pas ?'],
      presentation: [...dit('Brigitte', 'Bonjour ! Brigitte, adjointe aux fêtes. Les guirlandes, les lampions, le vin d\'honneur : tout ce qui brille, c\'est moi.'),
        ...dit('Vous', 'Alors on est faits pour s\'entendre : je viens ' + D.du + ', au bout du bourg, et nos bulles brillent aussi.'),
        ...dit('Brigitte', 'Ça tombe bien : je prépare le vin d\'honneur des vœux du maire, en janvier. L\'an dernier, les bulles étaient tièdes et le discours trop long. Pour le discours, je ne peux rien.', 'Faites-moi goûter vos bulles.')],
      occupe: dit('Brigitte', 'Pas maintenant, je file au point du matin avec monsieur le maire ! Repassez après midi.'),
      aime: dit('Brigitte', 'Fines, fraîches, joyeuses ! Avec ça, même le discours paraîtra court.', 'Mon numéro est sur la porte, sous l\'arrêté municipal. Je vous en commande pour les vœux.'),
      mitige: dit('Brigitte', 'Elles sont bonnes. Mais pour la mairie, il me faut l\'accord de la commission des fêtes. Et la commission, c\'est long.'),
      notes: { aime: 'A goûté le crémant : le veut pour le vin d\'honneur des vœux du maire, en janvier.', mitige: 'A goûté le crémant : doit passer par la commission des fêtes. Le lui proposer pour les vœux.' },
      proposer: 'le Crémant du Clos, pour le vin d\'honneur des vœux du maire',
      appel: {
        commande: n => [...dit('Brigitte', 'Brigitte, à la mairie ! La commission des fêtes a goûté vos bulles : elle a dit oui avant la fin de la bouteille.', `Il me faut ${n} cartons de crémant pour les vœux.`)],
        plusTard: [...dit('Brigitte', 'La commission des fêtes se réunit la semaine prochaine. Rappelez-moi après, je vous dirai.'), ...dit('Vous', 'Bonne chance avec la commission. Je note le jour.')],
        non: [...dit('Brigitte', 'Monsieur le maire veut servir du jus de pomme, cette année. Ne me demandez pas pourquoi. Moi, j\'étais pour vous, je l\'ai dit.'), ...dit('Vous', 'Merci quand même. Je garde votre contact pour l\'an prochain.')],
        refus: [...dit('Brigitte', 'La commande, je n\'ai pas pu la signer : le budget des fêtes est parti dans les guirlandes. Elles sont très belles, remarquez.'), ...dit('Vous', 'Pas de souci. On en reparle pour la fête du village.')],
      },
      revoir: { attente: 'Vous m\'appelez ? Les vœux n\'attendent pas !', signee: 'Merci ! Je mettrai vos bulles au frais dès qu\'elles arrivent. Pas comme l\'an dernier.', fini: 'Bonne journée ! Et si vous croisez une guirlande, elle est à moi.',
        livree: 'Vos bulles sont à la cave de la mairie, au frais. Je descends les voir tous les matins. Pour vérifier.' },
      livraison: { arrivee: dit('Brigitte', 'Ah, les bulles ! Laissez-les au pied de l\'escalier, on les descend à la cave, au frais.'), merci: dit('Brigitte', 'Un coup de tampon, et c\'est réglé. Cette année, le vin d\'honneur sera frais. Je le note dans mon carnet des victoires.') },
      horaire: 'mairie' },
    { id: 'tonnellerie', nom: 'Tonnellerie du Coteau', du: 'de la Tonnellerie du Coteau', lieu: 'ZA des Coteaux', genre: 'Tonnellerie', qui: 'Hervé', ini: 'TO', coul: '#5a3f2b', rencontre: 'Prospect rencontré',
      vin: 'rouge', ...VINS.rouge, demande: 3, penchant: 0.85, heures: [[840, 900]],
      perso: { peau: '#d9a882', cheveux: '#8f8a84', coiffure: 'court', barbe: 'moustache', tenue: 'chemise', haut: '#8a3a32', col: '#8a3a32', bas: '#3a3f47', tablier: '#6b4a30', chapeau: 'casquette', chapeauC: '#3a3f47', bottes: true, chaussures: '#3a3a3a', corpulence: 1.22, taille: 1.03 },
      accroche: ['Bonjour ! Attention aux copeaux, ça glisse.', 'Vous venez voir chauffer les barriques ? Ça sent bon, hein ?'],
      presentation: [...dit('Hervé', 'Hervé, le patron de la tonnellerie. Trente ans que je fais des barriques. Le vin qu\'on met dedans, je ne le vois jamais.'),
        ...dit('Vous', 'Il est temps de vous le présenter : je viens ' + D.du + ', et j\'en ai une bouteille avec moi.'),
        ...dit('Hervé', 'Pour le repas de fin d\'année de l\'atelier, il me faut du rouge. Et pas celui de l\'an dernier : on a fini à l\'eau gazeuse.', 'Servez-m\'en un verre, je vais goûter comme un tonnelier : en fermant les yeux et en tapant sur la table.')],
      occupe: dit('Hervé', 'Pas maintenant, on monte une barrique en rose, je ne lâche pas le feu ! Repassez après trois heures.'),
      aime: dit('Hervé', 'Ça, c\'est un rouge bien élevé. Je m\'y connais, en élevage : c\'est moi qui fais les berceaux.', 'Sonnez fort quand vous appelez, avec les marteaux on n\'entend rien. J\'en veux pour le repas de l\'atelier.'),
      mitige: dit('Hervé', 'Il est bon. Mais mes gars sont difficiles : ils goûtent tout comme s\'ils cherchaient une douelle de travers.'),
      notes: { aime: 'A goûté le rouge : le veut pour le repas de fin d\'année de l\'atelier.', mitige: 'A goûté le rouge : ses ouvriers sont exigeants. Le lui proposer pour le repas de l\'atelier.' },
      proposer: 'la Cuvée du Clos, rouge, pour le repas de fin d\'année de l\'atelier',
      appel: {
        commande: n => [...dit('Hervé', 'C\'est Hervé, de la tonnellerie ! J\'ai fait goûter votre rouge aux gars à la pause : ils ont arrêté de taper sur les cercles. C\'est un signe.', `Mettez-m'en ${n} cartons.`)],
        plusTard: [...dit('Hervé', 'On a une grosse livraison de barriques cette semaine. Rappelez-moi la semaine prochaine, quand le camion sera parti.'), ...dit('Vous', 'Je laisse passer le camion, et je rappelle.')],
        non: [...dit('Hervé', 'Un client nous a offert le vin du repas, pour nous remercier de ses barriques. On ne refuse pas un cadeau : ça porte malheur.'), ...dit('Vous', 'Surtout pas de malheur près du feu. Bon appétit à tous !')],
        refus: [...dit('Hervé', 'La commande ? Pas signée, non. Ma comptable dit que le repas de l\'atelier, ce sera des sandwichs, cette année.'), ...dit('Vous', 'Aïe. Bon courage aux gars ! On en reparle l\'an prochain.')],
      },
      revoir: { attente: 'Alors, ce coup de fil ? Les gars attendent !', signee: 'Merci ! Les gars ont déjà fixé la date du repas. Et le menu. Et qui fait la vaisselle.', fini: 'Repassez voir chauffer les barriques, quand vous voulez.',
        livree: 'Vos cartons sont à l\'abri, loin du feu. Les gars passent leur dire bonjour à chaque pause.' },
      livraison: { arrivee: dit('Hervé', 'Ah, voilà le rouge ! Pas trop près des copeaux, je les rentre à l\'atelier, loin du feu.'), merci: dit('Hervé', 'Signé ! Ça me fait drôle de recevoir du vin en cartons. D\'habitude, c\'est moi qui fais les contenants.') },
      horaire: 'tonnellerie' },
    { id: 'voletsbleus', nom: 'Les Volets Bleus', du: 'des Volets Bleus', lieu: 'Les Grands Champs', genre: 'Chambres d\'hôtes', qui: 'Solange', ini: 'VB', coul: '#3d5a8a', rencontre: 'Prospect rencontré',
      vin: 'blanc', ...VINS.blanc, demande: 4, penchant: 0.8, heures: [[600, 720]],
      perso: { femme: true, age: 'aine', peau: '#f3d2b5', cheveux: '#e8e4dc', coiffure: 'chignon', tenue: 'gilet', haut: '#3d5a8a', manches: '#e9e1cf', bas: '#4a4a52', echarpe: '#c8553d', lunettes: true, chaussures: '#4a3424', corpulence: 1.08, taille: 0.9 },
      accroche: ['Bonjour ! Vous cherchez une chambre ? J\'en ai cinq, toutes avec vue sur les vignes.', 'Bonjour ! Vous êtes perdu ? Ici, tout le monde se perd : c\'est le charme.'],
      presentation: [...dit('Solange', 'Bonjour ! Solange, des Volets Bleus : les chambres d\'hôtes, là, derrière moi. Les volets, c\'est moi qui les ai repeints. Deux fois.'),
        ...dit('Vous', 'Le bleu leur va bien. Je viens ' + D.du + ', juste à côté : vos clients goûtent le vin du coin ?'),
        ...dit('Solange', 'Je cherche des bouteilles pour mes paniers d\'accueil et pour ma table d\'hôtes. Mes clients me demandent toujours le vin d\'ici. Je leur sers celui de mon cousin, et je change de sujet.', 'Faites-moi goûter votre blanc, tiens.')],
      occupe: dit('Solange', 'Oh, pas maintenant, j\'ai cinq lits à refaire avant les arrivées ! Repassez après midi.'),
      aime: dit('Solange', 'Qu\'il est frais ! Avec mon fromage de chèvre, mes clients vont vouloir rester une nuit de plus.', 'Donnez-moi deux jours pour trouver des rubans, et appelez : j\'en mets dans tous les paniers.'),
      mitige: dit('Solange', 'Il est bon. Mais si je change de vin, mon cousin va bouder. Et il boude longtemps, mon cousin.'),
      notes: { aime: 'A goûté le blanc : le veut pour ses paniers d\'accueil et sa table d\'hôtes.', mitige: 'A goûté le blanc : sert le vin de son cousin. Lui proposer le blanc pour les paniers d\'accueil.' },
      proposer: 'la Cuvée du Clos, blanc, pour les paniers d\'accueil et la table d\'hôtes',
      appel: {
        commande: n => [...dit('Solange', 'Allô, c\'est Solange, des Volets Bleus ! J\'ai mis votre blanc dans un panier d\'essai : mes clients ont pris une nuit de plus.', `Il m'en faut ${n} cartons. Mon cousin s'en remettra.`)],
        plusTard: [...dit('Solange', 'Je ferme une semaine, le temps de repeindre les volets. Encore. Rappelez-moi après.'), ...dit('Vous', 'Bon courage pour les volets ! Je vous rappelle.')],
        non: [...dit('Solange', 'Mon cousin a appris que j\'avais goûté votre vin. Il est venu avec douze bouteilles et un gâteau. Je ne peux plus rien faire.'), ...dit('Vous', 'Contre un gâteau, je ne peux rien. Embrassez votre cousin.')],
        refus: [...dit('Solange', 'La commande, je ne l\'ai pas signée, pardon. Ma chaudière a rendu l\'âme : mes clients préfèrent avoir chaud que boire frais.'), ...dit('Vous', 'Aïe. Bon courage ! On en reparle au printemps.')],
      },
      revoir: { attente: 'Vous m\'appelez ? Mes paniers sont prêts, il ne manque que le vin !', signee: 'Merci ! J\'ai déjà acheté les rubans pour les paniers.', fini: 'Repassez boire un café, la porte est toujours ouverte.',
        livree: 'Vos bouteilles sont dans les paniers, avec un ruban bleu. Mes clients les prennent en photo avant de les ouvrir.' },
      livraison: { arrivee: dit('Solange', 'Bienvenue ! Dans l\'entrée, s\'il vous plaît. Attention à la marche : elle est plus vieille que moi.'), merci: dit('Solange', 'J\'ai signé dans la case, pour une fois. Je fais les paniers ce soir. Avec un ruban bleu, forcément.') },
      horaire: 'tenancier' },
    // (01/01/2027) Le treizième : l'Auberge du Moulin, le prospect de la tournée (PROSPECT ; DIALOGUES.degustation : il a goûté le
    // rouge et demandé qu'on le rappelle). Pas de première visite : sa fiche s'ouvre au lendemain de la tournée
    // (restaurateurs.js : pont ; tournee), il commande au premier appel ; ce qu'il dit suit la dégustation de la mission 1.
    { id: 'auberge', nom: 'Auberge du Moulin', du: 'de l\'Auberge du Moulin', lieu: 'Les Grands Champs', genre: 'Auberge', qui: 'Mathurin', ini: 'AM', coul: '#5a6b2f', tournee: true,
      vin: 'rouge', ...VINS.rouge, demande: 3, penchant: 1, heures: [[720, 840]],
      perso: { peau: '#c5926c', cheveux: '#17120f', coiffure: 'degrade', haut: '#f4f1ea', col: '#f4f1ea', bas: '#2f2f35', tablier: '#5a6b2f' }, // (main.js : CLIENTS_3D.auberge, le même homme)
      accroche: [], presentation: [], occupe: [], aime: [], mitige: [],
      notes: { aime: 'A goûté le rouge pendant la tournée : il lui trouve du fruit, et pas trop de bois.' }, // (sans « carte d'hiver » : `proposer` le dit déjà, juste avant)
      proposer: 'la Cuvée du Clos, rouge, pour sa carte d\'hiver',
      appel: {
        commande: n => [...dit('Mathurin', 'Mathurin, de l\'Auberge du Moulin. Vous tombez bien : ma carte d\'hiver, je l\'ai refaite plus tôt que prévu, les habitués réclamaient le civet.', `Votre rouge est dessus. Mettez-m'en ${n} cartons, pour commencer.`)],
      },
      revoir: { attente: 'Le civet mijote, la carte s\'écrit. Votre rouge, on en reparle au téléphone.', signee: 'Merci pour la commande. La carte est chez l\'imprimeur, votre rouge est dessus.', fini: 'La porte est ouverte, quand vous passez aux Grands Champs.',
        livree: 'Votre rouge sort avec le civet. À trois tables, on m\'a demandé le nom du domaine.' },
      livraison: { arrivee: dit('Mathurin', 'Ah, le rouge de la tournée ! Par la salle : la cave est sous l\'escalier.'), merci: dit('Mathurin', 'Signé. Ce soir, je l\'ouvre une heure avant le service : il le mérite.') },
      horaire: 'tenancier' },
  ],
  // le personnage, une fois le verre bu et l'avis donné (aime, mitige)
// (un par client, dans l'ordre de la liste ; restaurateurs.js : noter)
  noter: ['Rillettes et vin rouge : c\'est dans le bureau. Je vous fais signe.', 'J\'écris votre nom dans le bureau, à côté du mot « coucher de soleil ».', 'Bulles et beurre salé, je le mets dans le bureau tout de suite.', 'Un pichet, un plat du jour : c\'est noté dans le bureau.', 'Je note tout dans le bureau, même l\'avis de votre papa.', 'Je le mets dans le bureau, avec les amitiés de Lucien.', 'Votre honnêteté, je la note dans le bureau. Mot pour mot.', 'Ça part dans le bureau : menu ouvrier, rouge sérieux.', 'Je vous ajoute dans le bureau. Rayon des vins, monsieur au badge.', 'Une note dans le bureau, et on trinquera aux discours courts.', 'Votre avis va dans le bureau. Les coups sur la table aussi.', 'Dans le bureau, j\'écris : volets bleus, paniers, cousin susceptible.'].map(txt => ({ qui: 'Vous', txt })),
// il attend le lien (à tour de rôle : client et nombre de commandes)
  attendLien: ['Parfait, j\'attends le lien.', 'Envoyez, je garde le téléphone en main.', 'D\'accord, je signe dès que ça sonne.', 'Allez-y, j\'ai mes lunettes.', 'Je surveille mon téléphone.', 'Très bien. Je relis, et je signe.', 'Ça marche, envoyez-moi ça.', 'C\'est entendu, j\'ouvre l\'œil.', 'Envoyez toujours, je m\'essuie les mains.', 'Impeccable. Je vous signe ça du doigt.', 'J\'attends votre message, alors.', 'Bon, où est mon téléphone ? Ah, je suis dessus.', 'Envoyez, je le lis entre deux casseroles.'],
  // le vigneron, quand la première commande se prépare (un par client)
  prepare: ['Je vous prépare la commande pendant qu\'on parle : vous la signez sur votre téléphone.', 'Je la remplis avec vous, là, tout de suite. Vous n\'aurez qu\'à signer sur votre téléphone.', 'Restez en ligne, je l\'écris. La signature se fait sur votre téléphone.', 'Je m\'y mets pendant que vous me racontez la suite. Vous signerez sur votre téléphone.', 'Je note tout ça dans une commande. Un lien, une signature sur le téléphone, et c\'est parti.', 'Ne raccrochez pas, je la prépare. Vous pourrez la relire, puis la signer sur votre téléphone.'],
  parti: 'Vous partez déjà ?',
  presenter: 'Présenter nos vins', // l'étiquette posée sur le tenancier
  // Le bureau : la rubrique des restaurateurs rencontrés (Ma journée), leurs commandes (onglet Commandes)
  aRappeler: 'À rappeler',
  propose: r => `Proposer : ${r.proposer}.`,
  ferme: 'Fermé : à rappeler en journée',
  sansReseau: 'Pas de réseau',
  dira: 'Le bureau vous dira quand le rappeler.',
  plusTardNote: 'A demandé qu\'on le rappelle plus tard.',
  // en plein coup de feu (Teddy, 28/11/2026) : noté dans le bureau, à repasser voir après son service ; le bureau sonne
  repasserDit: [h => dit('Vous', `Pas de souci : je le note dans le bureau, je repasse après votre service, vers ${h}.`), h => dit('Vous', `Je vous laisse à vos assiettes. Je mets ${h} dans le bureau, et je reviens.`), h => dit('Vous', `Bon service ! ${h}, c'est noté dans le bureau.`)],
  encoreOccupe: [h => `Toujours le coup de feu ! Encore un peu de patience : vers ${h}, je suis à vous.`, h => `Vous voyez bien que ça n'arrête pas ! Vers ${h}, promis.`, h => `Encore vous ! Il reste les desserts. Disons ${h}.`],
  revoila: ['Ah, vous revoilà ! Le service est passé, j\'ai cinq minutes pour vous.', 'Vous êtes de parole, vous ! La salle est vide, je vous écoute.', 'Pile à l\'heure : je viens de poser mon torchon.', 'Fini, le coup de feu ! Alors, cette bouteille ?'],
  repasserNote: (r, q) => `En plein coup de feu quand vous êtes passé : repasser après son service (${q}) lui faire goûter le ${r.vin === 'cremant' ? 'crémant' : r.vin}.`,
  repasserPret: r => `Son service est fini : passez à pied, ${({ 'Le château': 'au château', 'Le Bourg': 'au bourg', 'La place': 'sur la place', 'Rue de la place': 'rue de la place', 'Les Grands Champs': 'aux Grands Champs', 'La départementale': 'au relais, sur la départementale', 'Les Varennes': 'aux Varennes', 'ZA des Coteaux': 'dans la zone d\'activités' })[r.lieu] || 'chez lui'}, lui faire goûter le ${r.vin === 'cremant' ? 'crémant' : r.vin}.`,
  surPlace: 'À aller voir',
  vers: h => `Vers ${h}`, desNeuf: 'Dès 9 h', demain: 'Demain, dès 9 h',
  nonNote: 'Pas pour l\'instant : garder le contact.',
  refusNote: c => `Commande ${c.numero} pas signée : pas cette fois.`,
  nonSigneeNote: c => `N'a pas signé la commande ${c.numero} : à relancer.`,
  signeeNote: c => `Commande ${c.numero} signée en ligne : ${c.cartons} carton${s(c.cartons)} de ${c.produit}. Elle part dans Vitisoft sans ressaisie.`,
  statuts: {
    rencontre: ['decroche', 'Rencontré'], repasser: ['jour', 'À repasser voir'], a_rappeler: ['jour', 'À rappeler'], commande: ['jour', 'Commande à préparer'], envoyee: ['decroche', 'Signature en attente'],
    signee: ['ok', 'Signée en ligne'], nonSignee: ['retard', 'Pas signée'], refusee: ['decroche', 'Pas cette fois'], non: ['decroche', 'Pas pour l\'instant'],
  },
  // les notifications du bureau (l'aperçu sur l'écran d'accueil du téléphone)
  notifs: {
    relance: r => (r.motif === 'signature' ? `${r.nom} n'a pas signé la commande ${r.numero} : à relancer.` : `${r.nom} : à rappeler. Proposer ${r.proposer}.`),
    signee: r => `${r.nom} a signé la commande ${r.numero}.`,
    repasser: r => `${r.qui}, ${r.du} : son coup de feu est passé. Repassez lui faire goûter vos vins.`,
    commande: r => `Commande ${r.du} à préparer.`,
  },
  // la consigne du jeu dans la commande (c'est le jeu qui parle, pas l'appli) : la quantité dite au téléphone
  consigne: r => `${r.nom} a demandé ${r.demande} carton${s(r.demande)}.`,
  bannieres: {
    rencontre: r => [r.rencontre || 'Restaurateur rencontré', `${r.nom} · noté dans le bureau`], // (r.rencontre : un prospect qui n'est pas un restaurant)
    repasser: (r, h) => ['À repasser voir', `${r.nom} · vers ${h} · noté dans le bureau`],
    signee: r => ['Commande signée', `${r.nom} · ${r.cartons} carton${s(r.cartons)} · dans Vitisoft`],
  },
};

// Mission 4 : objectifs, dialogues, bannières, carte de fin (mission4.js ; main.js : le matériel, le traiteur, le portable,
// la caisse, Marc). Ce qui touche au produit suit les sources en tête du bloc PORTES ; le domaine, l'agent municipal, les
// plateaux de Clémence : fictifs. Le personnage ne boit jamais : il sert.
const pDate = d => majuscule(d);
const PM_NOMS = { nettoyeur: 'le nettoyeur', pompe: 'la pompe à vin', brouette: 'la brouette' }; // (ce qu'on range au chai, la veille)

export const PORTES_MISSION = {
  agent: 'Gilles', // l'agent municipal, à la mairie (main.js : gens4)
  bannieres: {
    titre: date => [pDate(date), 'Mission 4 : les portes ouvertes'],
    selection: S => ['Recherche multi-critères', `${S.total} particuliers de la région`],
    email: ['Brevo', `L'invitation part par email`],
    sms: ['Brevo', 'Les SMS partent'],
    courrier: ['Vitisoft', 'Le courrier part au routage postal'],
    relances: ['Brevo', 'Les relances partiront toutes seules'],
    semaine: date => ['La veille des portes ouvertes', pDate(date)],
    attelee: ['Remorque attelée', 'Direction la mairie'],
    charge: ['Matériel chargé', 'Tables, bancs et sono'],
    installe: ['La cour', 'Prête pour les portes ouvertes'],
    // la veille : la cour rangée ; le lendemain : le matériel rendu, tout bouclé
    rangee: ['La cour', 'Rangée, place à la fête'],
    lendemain: date => [pDate(date), 'Le lendemain des portes ouvertes'],
    rendu: ['Matériel rendu', 'Merci au comité des fêtes'],
    boucle: ['Les portes ouvertes', 'Bouclées, de A à Z'],
    jourJ: date => [pDate(date), 'Les portes ouvertes de Noël'],
    plateaux: ['Les plateaux de Clémence', 'Chargés dans le van'],
    buffet: ['Le buffet', 'Garni'],
    pose: ['La caisse', 'Le portable en place'],
    ouverture: ['10 h', 'Les portes ouvrent'],
    rejouerCaisse: date => ['Rejouer la caisse', `${pDate(date)}, 10 h`],
    ticket: (i, n) => ['Facture encaissée', `${i} sur ${n}`],
    caisseFinie: ['La caisse', 'Dix factures, dix clients servis'],
    degust: n => ['Facture de dégustation', `${n} bouteille${n > 1 ? 's' : ''} du bar sortie${n > 1 ? 's' : ''}`],
    fin: ['Mission 4 gagnée', 'Les portes ouvertes de Noël'],
    merci: n => ['Brevo', `Le merci part à ${n} clients passés en caisse`],
    soiree: ['En fin d\'après-midi...', 'La soirée des portes ouvertes'],
    bal: ['La nuit tombe', 'Les guirlandes s\'allument : on danse !'],
    fermeture: ['21 h', 'Les invités repartent'],
  },
  objectifs: {
    message: 'Au bureau du chai, sur l\'ordinateur : préparez les invitations dans Vitisoft',
    ciblage: 'Vitisoft, Clients / contacts : la recherche multi-critères, tous les particuliers de la région',
    campagne: 'Créez la campagne depuis la sélection : l\'email et le SMS des invitations, dans Brevo',
    campagneSms: 'Brevo : envoyez aussi le SMS',
    campagneEmail: 'Brevo : envoyez aussi l\'email',
    courrier: 'Vitisoft : le courrier, pour ceux qui n\'ont pas d\'adresse e-mail',
    courrierRecherche: 'Vitisoft : relancez la recherche des particuliers de la région, puis le courrier',
    relances: 'Brevo : programmez les relances automatiques par mail',
    semaine: 'Tout est parti. Rentrez dormir : vous vous réveillerez la veille des portes ouvertes',
    tracteur: 'Prenez le tracteur : Marc a sorti la remorque, au bord de l\'allée',
    retour: 'Rentrez au domaine : Marc sort la remorque',
    atteler: 'En tracteur, arrêtez-vous devant le timon : Marc vous aide à atteler',
    mairie: 'À la mairie, sur la place du bourg : le matériel du comité des fêtes',
    chargement: 'L\'agent municipal pose la palette sur la remorque, au chariot élévateur : restez au volant',
    cour: 'Ramenez le matériel dans la cour du domaine',
    installe: 'Le parvis est prêt. Rentrez dormir : demain, les portes ouvertes',
    // la veille : ranger la cour (fete.js), puis installer
    ranger: n => `Rangez la cour avec Marc : roulez le nettoyeur, la pompe à vin et la brouette jusqu'au chai (${n} sur 3)`,
    rouler: k => `Roulez ${PM_NOMS[k]} jusqu'au chai : posez-${k === 'nettoyeur' ? 'le' : 'la'} dans le coin rangé, à côté de la porte`,
    marcRange: 'Marc rentre les dernières caisses au chai',
    installer: n => `Installez la fête avec Marc : prenez une table sur la remorque et posez-la à sa place (${n} sur 3)`,
    poserTable: caisse => `Posez la table ${caisse ? 'de la caisse, contre le chai' : 'à sa place'} : suivez la balise`,
    marcInstalle: 'Marc finit d\'installer : la sono, le bar, les guirlandes',
    // le lendemain
    lendemain: 'Rendez le matériel à la mairie, en tracteur ; et au bureau du chai, les statistiques des portes ouvertes et la facture de dégustation',
    degustLendemain: 'Au bureau du chai, Vitisoft puis « Caisse » : la facture de dégustation des bouteilles ouvertes au bar',
    rendreTracteur: 'Prenez le tracteur : le matériel est sur la remorque, au bord de l\'allée',
    rendreMairie: 'À la mairie, sur la place du bourg : rendez le matériel du comité des fêtes',
    dechargement: 'L\'agent municipal reprend la palette au chariot élévateur : restez au volant',
    statsLendemain: 'Au bureau du chai, sur l\'ordinateur : les statistiques des portes ouvertes, dans Vitisoft',
    merciLendemain: 'Remerciez par mail les clients passés en caisse : « Remercier les clients », dans Vitisoft, puis Brevo',
    van: 'Prenez le van : les plateaux du traiteur, chez Clémence',
    traiteur: 'En van, chez Clémence (La Table de Clémence, rue de la place) : les plateaux du traiteur',
    buffet: 'Rapportez les plateaux au buffet, dans la cour du domaine',
    portable: 'Au bureau du chai : prenez le portable, pour la caisse',
    poser: 'Posez le portable sur la table de la caisse, contre le chai',
    attente: 'Les portes ouvrent à 10 h',
    tenir: (i, n) => `À la caisse : « Tenir la caisse » et encaissez les visiteurs (${i} sur ${n})`,
    caisse: (i, n) => `La caisse de Vitisoft : encaissez les visiteurs (${i} sur ${n})`,
    releve: 'Marc prend la caisse',
    bilan: 'Le bilan de votre service à la caisse, puis laissez la caisse à Marc',
    degustation: (n, k) => `Au bar de dégustation : servez un verre du Clos aux invités (${n} sur ${k})`,
    fin: 'Les portes ouvertes de Noël',
    stats: 'En supplément : à la caisse, les statistiques des portes ouvertes, dans Vitisoft',
    merci: 'En supplément : remerciez par mail les clients passés en caisse, dans Brevo',
    libre: 'Les portes ouvertes sont bouclées. Rentrez dormir : une nouvelle journée commence au réveil',
    // la soirée (portes.js) : avant le bal, le bal (on danse, on sert à table), les invités partis
    soireeAvant: 'La soirée commence à la tombée de la nuit : profitez de la fête',
    soiree: 'La soirée : dansez, servez un verre aux invités attablés. On ferme à 21 h ; au lit quand vous voulez',
    soireeLit: 'La soirée : un tour de piste sous les guirlandes ? On ferme à 21 h ; au lit quand vous voulez',
    soireeDanse: 'La soirée : un tour de piste ? Allez danser sous les guirlandes, devant la maison',
    soireeFin: 'La fête est finie, les invités repartent. Rentrez dormir',
    // la nuit (outils.js : HORAIRES) : ce qui attend quelqu'un de fermé
    nuit: {
      portes: 'Les visiteurs sont partis. Rentrez dormir : les portes ouvertes reprennent demain',
      marc: 'Il fait nuit : Marc est rentré chez lui. Rentrez dormir, il vous aidera à atteler demain matin ; les portes ouvertes seront décalées d\'un jour',
      mairie: 'Il fait nuit : la mairie est fermée. Rentrez dormir, vous chercherez le matériel demain matin ; les portes ouvertes seront décalées d\'un jour',
      traiteur: 'Il fait nuit : La Table de Clémence est fermée. Rentrez dormir, les portes ouvertes attendront demain',
      traiteurFete: 'La Table de Clémence est fermée. Les portes ouvertes durent jusqu\'à 21 h ; ensuite, rentrez dormir : elles reprendront demain',
      rendreMarc: 'Il fait nuit : Marc est rentré chez lui. Rentrez dormir, vous rendrez le matériel demain matin',
      rendreMairie: 'Il fait nuit : la mairie est fermée. Rentrez dormir, vous rendrez le matériel demain matin',
    },
  },
  dialogues: {
    reveil: (date, dateJ) => [{ qui: '', txt: `${pDate(date)}. Les portes ouvertes de Noël, c'est ${dateJ}, au domaine.` }, { qui: '', txt: 'Les invitations partent aujourd\'hui : au bureau du chai, sur l\'ordinateur, avec Vitisoft.' }],
    selection: S => [{ qui: '', txt: `${S.total} particuliers de la région : ${S.email} ont une adresse e-mail, ${S.sms} un mobile, et ${S.courrier} n'ont pas d'e-mail : pour eux, le courrier.` }],
    campagne: [{ qui: '', txt: 'Brevo s\'ouvre avec la sélection : l\'email et le SMS, sans exporter un seul fichier.' }],
    email: [{ qui: '', txt: 'L\'invitation part par email.' }],
    sms: [{ qui: '', txt: 'Les SMS partent.' }],
    courrier: [{ qui: '', txt: 'Le courrier part au routage, avec ses étiquettes d\'expédition.' }],
    relances: [{ qui: '', txt: 'Les relances partiront toutes seules : une semaine avant à ceux qui n\'ont pas ouvert, la veille à tous.' }],
    semaine: [{ qui: '', txt: 'Email, SMS, courrier, relances : tout est parti. Il n\'y a plus qu\'à préparer la fête.' }],
    // la veille
    veille: date => [{ qui: '', txt: `${pDate(date)}. Demain, les portes ouvertes.` }, { qui: '', txt: 'D\'abord, on fait de la place dans la cour avec Marc ; puis on va chercher les tables et la sono du comité des fêtes, à la mairie.' }],
    marcRange: [{ qui: 'Marc', txt: 'Bonjour ! Roule le nettoyeur, la pompe à vin et la brouette jusqu\'au chai, à côté de la porte ; moi, je rentre les caisses.' }],
    objetRange: k => [{ qui: '', txt: `${majuscule(PM_NOMS[k])} est au chai.` }],
    rangee: [{ qui: 'Marc', txt: 'Merci ! Le reste, le chantier des barriques, la petite remorque et les palox, je le rentre au transpalette pendant que tu vas à la mairie. Prends le tracteur, je t\'attelle la remorque.' }],
    rangerDabord: [{ qui: 'Marc', txt: 'D\'abord, on range la cour : le nettoyeur, la pompe à vin et la brouette, au chai.' }],
    mainsPrises: [{ qui: '', txt: 'J\'ai les mains prises : d\'abord, je le pose.' }],
    installer: [{ qui: 'Marc', txt: 'J\'enlève les sangles, on décharge ! Prends deux tables et celle de la caisse, pose-les à leur place ; moi, je fais le buffet, la sono, le bar et les guirlandes.' }],
    tablePosee: (n, caisse) => [{ qui: '', txt: caisse ? 'La table de la caisse est en place.' : n < 3 ? 'Une table de plus.' : 'Mes tables sont en place.' }],
    prete: [{ qui: 'Marc', txt: 'La remorque est prête, au bord de l\'allée. Viens avec le tracteur, je t\'aide à atteler.' }],
    preteTracteur: [{ qui: 'Marc', txt: 'La remorque est prête. Arrête-toi devant le timon, je te guide.' }],
    pasTracteur: [{ qui: '', txt: 'Pour la remorque, il faut le tracteur.' }],
    timon: [{ qui: 'Marc', txt: 'Arrête-toi juste devant le timon, dans son axe.' }],
    marcAide: [{ qui: 'Marc', txt: 'Recule doucement... Stop ! Je lève la béquille et je mets la goupille.' }],
    attelee: [{ qui: 'Marc', txt: 'C\'est attelé. Direction la mairie : le comité des fêtes nous a sorti son matériel sur la place.' }],
    marcRentre: [{ qui: '', txt: 'Marc est rentré chez lui : on attellera demain matin.' }],
    mairie: qui => [{ qui, txt: 'Bonjour ! Le comité des fêtes vous a tout préparé sur une palette : les tables pliantes, les bancs et la sono. Restez au volant, je vous la pose au chariot.' }],
    charge: qui => [{ qui, txt: 'Voilà, tout y est. Bonnes portes ouvertes ! Je passerai goûter votre Clos.' }],
    mairieFermee: tot => [{ qui: '', txt: `La mairie est fermée à cette heure-ci. J'y retourne ${tot ? 'à l\'ouverture' : 'demain matin'}.` }],
    pasRemorque: qui => [{ qui, txt: 'Bonjour ! Pour tout ce matériel, il faut la remorque, derrière le tracteur.' }],
    // le chariot de la mairie ne peut pas passer d'où la remorque s'est arrêtée (remorque.js : poseLevage) ; rendre : le lendemain
    chariotPlace: (qui, rendre) => [{ qui, txt: rendre ? 'Arrêtez la remorque le long de la place de la palette, pas trop loin : je la reprends au chariot.' : 'Arrêtez la remorque le long de la palette, pas trop loin : je vous la pose au chariot.' }],
    chariotCote: qui => [{ qui, txt: 'La palette est de l\'autre côté de la remorque : faites le tour de la place, que je la prenne de mon côté.' }],
    installe: [{ qui: 'Marc', txt: 'Les tables, la sono, le bar, les guirlandes : tout est en place. Je range le tracteur et la remorque. Demain, il n\'y a plus qu\'à ouvrir !' }],
    installeSeul: [{ qui: '', txt: 'Les tables, les bancs, la sono, les guirlandes : tout est en place. Demain, il n\'y a plus qu\'à ouvrir.' }],
    // le jour J
    jourJ: date => [{ qui: '', txt: `${pDate(date)}. C'est le jour des portes ouvertes : on ouvre à 10 h.` }, { qui: '', txt: 'D\'abord, les plateaux du traiteur, chez Clémence ; puis le portable du bureau, pour la caisse.' }],
    clemence: [{ qui: 'Clémence', txt: 'Bonjour ! Vos plateaux sont prêts : rillettes, fromages de chèvre, fouées. Tout est dans les cartons, chargez !' }],
    clemenceFin: [{ qui: 'Clémence', txt: 'Bonne fête ! Je passerai goûter votre Clos 2025 en fin d\'après-midi, entre mes deux services.' }],
    clemenceFermee: [{ qui: '', txt: 'La Table de Clémence est fermée à cette heure-ci.' }],
    pasVan: [{ qui: 'Clémence', txt: 'Bonjour ! Pour mes plateaux, il faut le van : ils sont fragiles.' }],
    // (le van porte déjà des cartons, ceux d'une commande d'un prospect du coin : il faut deux colonnes libres)
    vanPlein: [{ qui: 'Clémence', txt: 'Oh, votre van est plein ! Mes plateaux prennent deux piles : livrez d\'abord vos cartons, je vous attends.' }],
    buffet: [{ qui: '', txt: 'Les plateaux sont sur le buffet. Maintenant, le portable du bureau, pour la caisse.' }],
    buffetApres: [{ qui: '', txt: 'Les plateaux sont sur le buffet.' }],
    portable: [{ qui: '', txt: 'Le portable du bureau : direction la table de la caisse, contre le chai.' }],
    porteMains: [{ qui: '', txt: 'J\'ai le portable dans les mains : d\'abord, je le pose sur la table de la caisse.' }],
    pose: [{ qui: '', txt: 'Le portable est en place : la caisse de Vitisoft est prête.' }],
    ouverture: [{ qui: '', txt: '10 h : les portes ouvrent. Les premiers visiteurs arrivent.' }],
    caisse: [{ qui: '', txt: 'Chaque client dit ce qu\'il prend et comment il paie : je le saisis dans la caisse et je valide la facture. Validée, elle ne se modifie plus : on vérifie avant.' },
      { qui: '', txt: 'Les remises du domaine sont sur l\'affichette : carte de fidélité 5 %, dès 12 bouteilles 10 %, Club des amis du Clos 15 %. Jamais cumulées.' }],
    caisseFinie: [{ qui: '', txt: 'La dixième facture est partie.' }],
    marcReleve: [{ qui: 'Marc', txt: 'Je prends la caisse. Va leur faire goûter le Clos !' },
      { qui: 'Marc', txt: 'Au bar, j\'ai ouvert une bouteille de chaque cuvée ce matin : c\'est noté sur la feuille de dégustation. Celles que tu ouvres, note-les aussi.' }],
    // (la feuille de dégustation du bar : une autre bouteille du Clos 2025 ouverte, notée)
    bouteille: n => [{ qui: '', txt: `Une autre bouteille du Clos 2025 ouverte : notée sur la feuille de dégustation (${n} pour le Clos).` }],
    degust: n => [{ qui: '', txt: `Les ${n} bouteilles ouvertes au bar sont sorties, sur une seule facture : Dégustation au domaine.` }],
    degustation: [{ qui: '', txt: 'Au bar de dégustation : un verre du Clos 2025 aux invités. Moi, je ne bois pas : je sers.' }],
    fin: [{ qui: '', txt: 'Le Clos 2025 a trouvé ses amateurs.' }],
    stats: [{ qui: 'Marc', txt: 'Tiens, je te laisse la place : regarde un peu ce que ça a donné.' }],
    marcReprend: [{ qui: 'Marc', txt: 'Je reprends la caisse.' }],
    merci: [{ qui: '', txt: 'Le merci est parti aux clients passés en caisse : ceux dont on a l\'adresse e-mail.' }],
    fermeture: [{ qui: '', txt: '21 h : la sono se tait, les derniers invités repartent. Quelle fête !' }],
    // la soirée : le temps qui saute après la carte de fin, le bal, Marc qui garde la caisse le soir
    soiree: [{ qui: '', txt: 'La fête continue : à la tombée de la nuit, on allume les guirlandes et la sono passe au bal.' }],
    bal: [{ qui: '', txt: 'La nuit tombe : les guirlandes s\'allument, la sono passe au bal. Sur la piste, devant la maison, on danse !' }, { qui: 'Marc', txt: 'Je garde la caisse jusqu\'à 21 h. Va danser !' }],
    marcSoir: ['La caisse tourne encore, ce soir !', 'Belle soirée, hein ?', 'Je ferme la caisse à 21 h.', 'Il y a encore du monde, ce soir !'],
    marcFerme: [{ qui: 'Marc', txt: 'Je ferme la caisse. Bonne nuit, et bravo pour la fête !' }],
    danse: [{ qui: '', txt: 'En rythme ! Pour s\'arrêter de danser, il suffit de marcher.' }],
    // dormir : pas pendant la fête (jusqu'à 21 h) ; la veille, pas tant qu'il fait jour et que la cour n'est pas prête ; la
    // veille, la nuit tombée, la fête pas installée : dormir la décale d'un jour (on le dit au réveil)
    pasDormir: [{ qui: '', txt: 'Pas question d\'aller dormir : les portes ouvertes durent jusqu\'à 21 h.' }],
    pasDormirVeille: [{ qui: '', txt: 'Pas encore : demain, ce sont les portes ouvertes. D\'abord, la cour à préparer avec Marc.' }],
    decale: dateJ => [{ qui: '', txt: `La cour n'était pas prête : les portes ouvertes sont décalées d'un jour, ${dateJ}.` }],
    report: [{ qui: '', txt: 'La nuit tombe et la cour n\'est pas prête : si je vais dormir maintenant, les portes ouvertes seront décalées d\'un jour.' }],
    // la caisse rejouée (l'app Missions, l'accueil) : 10 h, de nouveaux clients
    rejouerCaisse: [{ qui: '', txt: 'La caisse, encore une fois : dix clients, dix nouvelles commandes. Le portable est sur la table de la caisse.' }],
    // le lendemain
    lendemain: date => [{ qui: '', txt: `${pDate(date)}. Le lendemain des portes ouvertes.` }, { qui: '', txt: 'Marc a tout démonté ce matin : le matériel du comité des fêtes est sur la remorque, à rendre à la mairie. Et ce matin, au calme, les statistiques de la journée, dans Vitisoft, au bureau du chai.' },
      { qui: '', txt: 'Sans oublier la feuille de dégustation du bar : ses bouteilles sortent dans la caisse, sur une seule facture.' }],
    preteLendemain: chiffres => [{ qui: 'Marc', txt: chiffres ? 'Tout est chargé sur la remorque. Viens avec le tracteur, je t\'attelle.' : 'Tout est chargé sur la remorque. Quand tu auras regardé tes chiffres au bureau, viens avec le tracteur : je t\'attelle.' }],
    atteleeLendemain: [{ qui: 'Marc', txt: 'C\'est attelé. Gilles t\'attend à la mairie.' }],
    rendre: (qui, dimanche) => [{ qui, txt: dimanche ? 'Bonjour ! Je suis de permanence ce dimanche, pour le matériel du comité. Alors, cette fête ? Restez au volant, je reprends la palette au chariot.' : 'Bonjour ! Alors, cette fête ? Restez au volant, je reprends la palette au chariot.' }],
    rendu: qui => [{ qui, txt: 'Tout y est, merci ! Le comité des fêtes vous le prêtera quand vous voudrez.' }],
    boucle: [{ qui: '', txt: 'Le matériel est rendu, le merci est parti, la dégustation est sortie : les portes ouvertes sont bouclées.' }, { qui: '', txt: 'Belle fête. Au lit quand vous voulez : demain, le domaine reprend son cours.' }],
  },
  // le bon véhicule (main.js : guider ; GUIDE_VEHICULE : les noms)
  raisons: { materiel: 'lui seul tire la remorque', traiteur: 'les plateaux tiennent dedans' },
  // les étiquettes posées dans le monde (main.js)
  etiquettes: { prendre: 'Prendre le portable', poser: 'Poser le portable', caisse: 'Tenir la caisse', stats: 'Voir les statistiques', danser: 'Danser',
    ranger: { nettoyeur: 'Ranger le nettoyeur', pompe: 'Ranger la pompe à vin', brouette: 'Ranger la brouette' },
    poserObjet: { nettoyeur: 'Poser le nettoyeur', pompe: 'Poser la pompe à vin', brouette: 'Poser la brouette' },
    prendreTable: 'Prendre une table', poserTable: 'Poser la table', poserCaisse: 'Poser la table de la caisse' },
  // le jour J, les statistiques ouvertes dans Vitisoft (pc.js) : on les regarde le lendemain (c'est le jeu qui le dit : une
  // consigne, pas un texte de Vitisoft)
  statsDemain: 'Les portes ouvertes sont en cours : les statistiques de la journée, on les regardera demain matin, au calme.',
  // la fin de la mission 3, qui propose de rentrer dormir (main.js : finMission3) ; l'objectif d'ici là (mission3.js)
  apres3: ' Rentrez dormir : demain, on prépare les portes ouvertes de Noël.',
  dodo3: 'Le Clos 2025 est habillé. Rentrez dormir : demain, on prépare les portes ouvertes',
  // la carte de fin (sources : en tête du bloc PORTES)
  finCarte: {
    sur: 'Fin de la mission 4',
    titre: 'C\'est ça, la caisse de Vitisoft.',
    texte: 'Les invitations : vos clients choisis dans Vitisoft, l\'email et le SMS envoyés par Brevo, le courrier pour ceux qui n\'ont pas d\'e-mail. Le jour J, la caisse tactile du caveau : chaque vente sort du stock et met à jour la fiche client.',
    h: 'Dans Vitisoft',
    suite: [
      'La recherche multi-critères : zone géographique, catégorie, historique d\'achat',
      'Vitisoft cible, Brevo envoie l\'email ou le SMS personnalisé : plus un seul fichier à exporter',
      'Le courrier postal pour ceux dont vous n\'avez pas l\'adresse e-mail : publipostage, étiquettes, routage',
      'La caisse : une grande touche par famille, la quantité, la remise, le règlement',
      'La facture en A4, en facturette ou par mail',
      'Panier moyen, nombre de factures, ventes par familles de produits',
    ],
    cta: 'Découvrir la caisse sur vitisoft.fr', url: 'https://vitisoft.fr/fonctionnalites/caisse-caveau/?source=jeu-tournee-generale', fond: 'var(--vitisoft)',
    bouton: 'Continuer : la soirée',
  },
  // le parvis du chai en parle aussi (parvis.js : PARVIS[nom][jour], ajoutés plus bas)
  parvis: {
    rinceur: ['Les invitations sont parties ? Je rince les barriques : le jour J, elles brilleront.', 'Recule un peu, ça éclabousse !'],
    porteuse: ['Les invitations sont parties ? Ma voisine a reçu un SMS !', 'Je range les caisses : il faudra de la place dans la cour pour les portes ouvertes.'],
  },
  // le lendemain, ou le premier jour où ils reviennent travailler (pas le dimanche : main.js, parvis ; parvis.js : le jour
  // 'portesApres')
  parvisApres: {
    rinceur: ['Belle fête, ces portes ouvertes ! Les barriques ont repris leur place.', 'Recule un peu, ça éclabousse !'],
    porteuse: ['Ma voisine est venue aux portes ouvertes : elle a adoré le Clos !', 'Tout est revenu à sa place, on dirait qu\'il ne s\'est rien passé.'],
  },
};
// (parvis.js lit PARVIS[nom][jour] : le jour des portes ouvertes, ce qu'en disent ceux qui travaillent sur le parvis)
PARVIS.rinceur.portes = PORTES_MISSION.parvis.rinceur; PARVIS.porteuse.portes = PORTES_MISSION.parvis.porteuse;
PARVIS.rinceur.portesApres = PORTES_MISSION.parvisApres.rinceur; PARVIS.porteuse.portesApres = PORTES_MISSION.parvisApres.porteuse;

// Le chien du domaine (chien.js) : ce qu'on lui dit en le caressant (gestes.js : caresser)
export const CHIEN = {
  caresse: ['Brave chien !', 'Qui c\'est le bon chien ?', 'Allez, une caresse.', 'T\'es un bon gardien, toi.', 'Doucement, doucement...', 'Tu veux des grattouilles ?', 'Tu as bien gardé la cour ?'],
};

// Le chat du domaine (chat.js ; Teddy, 12/12/2026 : « création d'un chat et de toutes les intéractions cools avec ») :
// Mildiou, roux tigré et blanc. Les étiquettes (main.js), ce que dit le joueur (une bulle au-dessus de lui), ce que dit le
// chat (une bulle au-dessus de lui).
export const CHAT = {
  nom: 'Mildiou',
  etiquettes: { prendre: 'Prendre le chat dans les bras', poser: 'Poser le chat' },
  caresse: ['Salut Mildiou.', 'Le seul mildiou qu\'on ne traite pas.', 'Tu ronronnes comme un tracteur, toi.', 'Qui c\'est le plus beau matou ?', 'Mildiou, mon grand...', 'Tu as fait ta tournée, toi aussi ?', 'Doucement, doucement...'],
  bras: ['Oh, le gros pépère.', 'Tu en pèses, un poids.', 'Allez, un petit câlin.', 'Tu sens le foin, toi.'],
  capot: ['Allez, descends du capot, Mildiou.', 'Pardon, il faut que j\'y aille.', 'Le capot n\'est pas un radiateur !'],
  cadeau: ['Une souris... Merci, Mildiou.', 'Oh, un cadeau. Il ne fallait pas.', 'Bon chasseur. Mais non merci.'],
  bulles: { miaou: 'Miaou', mraou: 'Mraou !', mrrp: 'Mrrp ?', feule: 'Pfffch !', ronron: 'Rrrr...' },
};
// Esca, la chatte noire (Teddy, 26/12/2026 : « ajoute une chatte noire dans le domaine » ; chat.js : Chatte). L'esca : une
// maladie du bois de la vigne ; à côté de Mildiou, qui s'en prend aux feuilles.
export const CHATTE = {
  nom: 'Esca',
  etiquettes: { prendre: 'Prendre la chatte dans les bras', poser: 'Poser la chatte' },
  caresse: ['Salut Esca.', 'L\'esca, d\'habitude, on l\'arrache. Toi, on te garde.', 'Alors, princesse, on a bien dormi ?', 'Tu as encore couru les toits cette nuit, toi.', 'Ne dis rien à Mildiou.', 'Noire comme un fond de cuve, et douce avec ça.', 'Doucement, ma belle, doucement...'],
  bras: ['Tu es légère comme une plume.', 'Oh, tu te laisses faire, aujourd\'hui.', 'Viens là, ma belle.', 'Attention à la veste, avec tes griffes.'],
  capot: ['Allez, descends de là, Esca.', 'Pardon, ma belle, il faut que j\'y aille.'],
  bulles: { miaou: 'Mii', mraou: 'Mraa !', mrrp: 'Prrt ?', feule: 'Kssss !', ronron: 'Rrrr...' },
};

// Le bon véhicule (main.js : vehiculeGuide ; Teddy, 26/11/2026 : « guider sur les véhicules à prendre pour faire certaines
// missions, sinon ça peut devenir complexe ») : quand l'étape en demande un (la mission le dit : vehiculeVoulu) et qu'on est
// à pied ou dans un autre, la balise va sur lui, l'objectif dit lequel, où il est et pourquoi, une phrase le rappelle.
export const GUIDE_VEHICULE = {
  noms: { tracteur: 'le tracteur', van: 'le van', enjambeur: 'l\'enjambeur', voiture: 'la voiture' },
  balise: { tracteur: 'Tracteur', van: 'Van', enjambeur: 'Enjambeur', voiture: 'Voiture' },
  ou: { hangar: 'sous le hangar, derrière le chai', cour: 'dans la cour du domaine', loin: 'là où vous l\'avez laissé, suivez la balise' },
  // pourquoi ce véhicule-là
  raisons: {
    charger: 'les commandes signées se chargent au chai',
    cartons: 'les cartons sont dedans',
    pulve: 'c\'est lui qui porte le pulvérisateur',
    remorque: 'lui seul tire la remorque de palox',
    citerne: 'lui seul tire la citerne', // (mission 5 : la citerne de vrac, sur la remorque)
    pleins: 'lui seul tire la remorque de palox', // (mission 6)
  },
  // la ligne sous l'objectif : « L'enjambeur : sous le hangar, derrière le chai » (plusieurs : séparés d'un point)
  ligne: (nom, ou) => `${nom[0].toUpperCase() + nom.slice(1)} : ${ou}`,
  // dit une fois par étape : à pied, loin de lui ; ou en montant dans un autre
  pied: (quoi, raison) => [{ qui: '', txt: `Il me faut ${quoi} : ${raison}.` }],
  mauvais: (quoi, raison) => [{ qui: '', txt: `Pas celui-là : il me faut ${quoi}. ${raison[0].toUpperCase() + raison.slice(1)}.` }],
};

/* ---------------------------------------------------------------- le bureau, les jours d'après la tournée (journees.js)
   La tournée derrière nous (mission.js : valider), Le bureau ne la relance plus : Ma journée montre ses tâches faites, datées
   du jour où elle s'est finie, puis ce qui s'est fait les jours suivants (des rappels, des commandes signées et livrées, des
   règlements reçus, une tâche planifiée : fictifs), chaque chose à son heure. Le jour des invitations des portes ouvertes
   (mission 4), la campagne partie, les livraisons du jour (Teddy, 28/11/2026 : « après la mise en place de la stratégie
   marketing, il faut livrer une cargaison au château là-haut, suite à une commande, donc ton bureau t'avertit que tu dois le
   faire » ; « 2 livraisons de plus (3 en tout) avant d'aller dormir pour les portes ouvertes » ; « quand on arrive au
   château, tu en profites pour distribuer un tas de flyers et une affiche au propriétaire afin d'annoncer les portes
   ouvertes ») : la commande du château, signée en ligne ; celle de l'Épicerie du Bourg, signée en ligne ; le rappel promis à
   la Cave du Pressoir (on appelle, on prépare la commande pendant l'appel, elle la signe, on la livre).
   Ce que fait Le bureau, seulement ce que disent sa page et ses données (vitisoft.fr : fonctionnalites/le-bureau-application-
   commerciale et src/data/bureau.ts, lues le 28/11/2026) : « il vous dit chaque jour qui rappeler, quoi proposer et qui doit
   encore payer » ; Ma journée : chaque client à contacter, avec la raison (« rappel promis lundi, réassort de Noël, 6 cartons
   attendus ») ; les occasions repérées dans vos ventes (un réachat de saison) ; l'argent qui rentre (reste à encaisser, qui
   relancer) ; le fil du client (appels, notes, factures, commandes signées en ligne) ; tâches et travail d'équipe (qui fait
   quoi, pour quand) ; la commande préparée pendant l'appel, signée sur le téléphone du client par un lien personnel, sans
   compte, reprise dans Vitisoft sans ressaisie ; la tournée (les arrêts dans l'ordre : encaisser, livrer, faire signer). Ni
   prix, ni date, ni « IA » dans ce qu'on dit du produit. Le château, son propriétaire, les commandes, leurs numéros et leurs
   montants : fictifs (les vins et leurs prix : ceux de la tournée, CLIENTS). Les flyers et l'affiche : imprimés par
   l'imprimerie Saint-Vincent (celle de l'habillage), arrivés au chai ce jour-là ; l'affiche porte la mention sanitaire de la
   loi Évin (Code de la santé publique, L3323-4), comme les invitations. */
export const JOURNEES = {
  // les cinq tâches de la tournée, faites (d'après CLIENTS, RETARD, PROSPECT : les mêmes numéros, les mêmes montants)
  tournee: {
    commande: c => `Commande ${c.numero} signée en ligne : ${c.demande} carton${s(c.demande)} de ${c.produit}, livrée, bon de livraison ${c.bl} signé`,
    cheque: r => `Facture ${r.facture} en retard : le chèque de ${eur(r.ttc)} récupéré à la tournée, le règlement saisi dans Vitisoft`,
    // (31/12/2026 : « À rappeler » restait là pour toujours, sans bouton ni suite ; la visite est notée, le rappel planifié vient plus bas, dans les faits des jours suivants)
    prospect: 'Visite : a goûté la Cuvée du Clos, rouge, pour sa carte d\'hiver.',
    tags: { commande: 'Livrée', cheque: 'Réglée', prospect: 'Visite notée' },
  },
  // les jours d'après, faits sans qu'on les voie faire (fictifs) : h, l'heure en minutes ; tag, ce que montre le fil
  jours: {
    traitement: [
      { h: 8 * 60 + 50, ini: 'LT', coul: '#2f5d50', nom: 'Restaurant La Treille', lieu: 'Le Bourg', txt: 'Rappel passé : du blanc pour le réveillon. Commande C-1210, 2 cartons de Cuvée du Clos, blanc, signée en ligne', tag: 'Signée en ligne', cmd: { numero: 'C-1210', cartons: 2, produit: 'Cuvée du Clos, blanc' } },
      { h: 9 * 60 + 15, ini: 'CP', coul: '#8e2a3b', nom: 'Cave du Pressoir', lieu: 'Le Bourg', txt: 'Facture F-2026-0127 réglée par virement : 410,40 €', tag: 'Réglée' },
      { h: 16 * 60 + 30, ini: 'LT', coul: '#2f5d50', nom: 'Restaurant La Treille', lieu: 'Le Bourg', txt: 'Commande C-1210 livrée par Marc, bon de livraison BL-0415 signé', tag: 'Livrée', cmd: { numero: 'C-1210', cartons: 2, produit: 'Cuvée du Clos, blanc' } },
    ],
    habillage: [
      { h: 9 * 60 + 40, ini: 'LC', coul: '#1f3b4d', nom: 'Bar Le Cep', lieu: 'Le Bourg', txt: 'Facture F-2026-0128 réglée par carte : 165,60 €', tag: 'Réglée' },
      { h: 11 * 60 + 20, ini: 'LT', coul: '#2f5d50', nom: 'Restaurant La Treille', lieu: 'Le Bourg', txt: 'Facture F-2026-0129 réglée par virement : 192,24 €', tag: 'Réglée' },
      // (01/01/2027 : l'Auberge du Moulin a sa fiche dans « Prospects rencontrés », restaurateurs.js : plus de rappel fictif « d'ici quelques semaines » qui la contredirait)
      { h: 15 * 60, ini: 'EB', coul: '#2f4a6b', nom: 'Épicerie du Bourg', lieu: 'Le Bourg', txt: 'Un rappel planifié après les fêtes : faire le point sur ses rayons', tag: 'Planifié' },
    ],
  },
  // ce que le jeu dit dans Ma journée (une consigne : c'est le jeu qui parle, pas l'appli), selon le jour
  consignes: {
    traitement: 'Aujourd\'hui, le traitement d\'hiver : rien ne presse au bureau.',
    habillage: 'Aujourd\'hui, l\'habillage du Clos 2025 : rien ne presse au bureau.',
    invitations: 'Les invitations des portes ouvertes d\'abord : Vitisoft, sur l\'ordinateur du bureau du chai.',
    portes: 'Les portes ouvertes se préparent : rien ne presse au bureau.',
    fete: 'Aujourd\'hui, les portes ouvertes : le bureau attendra demain.',
    lendemain: 'Le lendemain des portes ouvertes : au bureau du chai, les statistiques, le merci et la facture de dégustation.',
    libre: 'Rien de prévu au bureau aujourd\'hui.',
  },
  // le sous-titre de Ma journée
  resume: {
    rien: 'Pas de rappel aujourd\'hui.',
    // (31/12/2026 : les prospects à rappeler ou à aller voir et les travaux du domaine ajoutés comptent aussi ; chaque part omise à zéro)
    jour: (appels, liv, visites = 0, travaux = 0) => `Aujourd'hui : ${liste([...(appels ? [`${appels} rappel${s(appels)}`] : []), ...(visites ? [`${visites} visite${s(visites)}`] : []), ...(liv ? [`${liv} livraison${s(liv)}`] : []), ...(travaux ? [travaux > 1 ? `${travaux} travaux au domaine` : '1 travail au domaine'] : [])])}.`,
    fini: 'Les livraisons du jour sont faites.',
  },
  // le jour des invitations : les trois livraisons, dans l'ordre de la tournée (mission.js les mène comme celles de la
  // tournée : le statut de départ, la quantité, les numéros) ; note : la raison, dans Ma journée (j : le jour de la semaine
  // où la tournée a livré la cave)
  livraisons: {
    chateau: 'Château des Tourelles', proprio: 'Hugues Ravenel',
    flyersFait: '. Les flyers et l\'affiche des portes ouvertes, donnés au propriétaire', // (le fait, les jours d'après)
    clients: [
      { id: 'epicerie', ini: 'EB', coul: '#2f4a6b', nom: 'Épicerie du Bourg', du: 'l\'Épicerie du Bourg', de: 'de l\'Épicerie du Bourg', lieu: 'Le Bourg', fem: true, statut: 'signee',
        note: 'Commande de Noël signée en ligne : du crémant pour ses paniers garnis', tag: 'Signée en ligne', tagC: 'ok',
        produit: 'Crémant du Clos', demande: 2, pu: 11.5, numero: 'C-1211', bl: 'BL-0416', facture: 'F-2026-0131',
        arrivee: salut => [{ qui: 'Épicerie du Bourg', txt: `${salut} ! Le crémant de mes paniers de Noël. Et la facture, cette fois, je la règle à temps, promis !` }] },
      { id: 'cave', ini: 'CP', coul: '#8e2a3b', nom: 'Cave du Pressoir', du: 'la Cave du Pressoir', de: 'de la Cave du Pressoir', lieu: 'Le Bourg', fem: true, statut: 'a_traiter',
        mode: 'appel', action: 'Appeler', note: j => `Rappel promis : réassort de Noël, 6 cartons de rouge livrés ${j}`, tag: 'Rappel promis', tagC: 'jour',
        produit: 'Cuvée du Clos, rouge', demande: 3, pu: 9.5, numero: 'C-1213', bl: 'BL-0418', facture: 'F-2026-0133',
        appel: [
          { qui: 'Cave du Pressoir', txt: 'Allô ? Vous tombez bien : votre rouge part comme des petits pains, il ne m\'en reste presque plus pour Noël.' },
          { qui: 'Vous', txt: 'Je vous prépare la commande pendant qu\'on parle. Combien ?' },
          { qui: 'Cave du Pressoir', txt: 'Trois cartons. Envoyez-la-moi, je la signe sur mon téléphone.' },
        ],
        arrivee: [{ qui: 'Cave du Pressoir', txt: 'Ah, mon rouge ! Juste à temps : il m\'en restait deux bouteilles en rayon.' }] },
      { id: 'chateau', ini: 'CT', coul: '#5b4a7a', nom: 'Château des Tourelles', du: 'le Château des Tourelles', de: 'du Château des Tourelles', lieu: 'Le château', statut: 'signee',
        note: 'Commande signée en ligne : le crémant de sa réception de Noël. Le propriétaire veut bien annoncer vos portes ouvertes à ses visiteurs', tag: 'Signée en ligne', tagC: 'ok',
        produit: 'Crémant du Clos', demande: 6, pu: 11.5, numero: 'C-1212', bl: 'BL-0417', facture: 'F-2026-0132',
        quoi: 'Livrer 6 cartons, faire signer le bon de livraison ; donner les flyers et l\'affiche des portes ouvertes',
        arrivee: salut => [{ qui: 'Hugues Ravenel', txt: `${salut} ! Le crémant de notre réception. Posez les cartons devant le châtelet, je signe le bon.` }] },
    ],
  },
  // le lendemain des portes ouvertes, la facture de dégustation faite (Ma journée, « Fait »)
  degust: { ini: 'DD', coul: '#8f3a65', nom: 'Dégustation au domaine', lieu: 'Le domaine', tag: 'Sortie', txt: (n, b) => `Facture ${n} : les ${b} bouteilles ouvertes au bar des portes ouvertes, sorties sur une seule facture` },
  notifs: { chateau: c => `${c.nom} : commande ${c.numero} signée en ligne, à livrer aujourd'hui.` },
  dialogues: {
    campagne: [{ qui: '', txt: 'Email, SMS, courrier, relances : la campagne est partie.' }],
    // le bureau avertit (la notification) : la commande du château, les deux autres livraisons, d'où viennent les flyers
    chateau: [
      { qui: '', txt: 'Le téléphone vibre : le bureau. Le château, là-haut, a signé une commande de crémant pour sa réception de Noël.' },
      { qui: '', txt: 'Trois livraisons avant d\'aller dormir : le château, l\'Épicerie du Bourg, et la Cave du Pressoir, à rappeler d\'abord, dans Le bureau.' },
      { qui: '', txt: 'Sur la palette du chai, avec les cartons du château : les flyers et l\'affiche des portes ouvertes, arrivés ce matin de l\'imprimerie Saint-Vincent.' },
    ],
    livre: c => [{ qui: '', txt: `Bon de livraison ${c.bl} signé par ${c.du}.` }],
    // au château, le bon signé : les flyers, puis l'affiche (le propriétaire les pose lui-même)
    flyers: dateJ => [
      { qui: 'Vous', txt: `Et voici des flyers et une affiche : nos portes ouvertes de Noël, ${dateJ}, au domaine.` },
      { qui: 'Hugues Ravenel', txt: 'Donnez ! Les flyers à l\'accueil des visites : nos visiteurs les prendront en passant.' },
    ],
    affiche: [{ qui: 'Hugues Ravenel', txt: 'Et l\'affiche sur le mur, à côté du châtelet : tout le monde passe devant. Je viendrai goûter votre Clos.' }],
    fin: [{ qui: '', txt: 'Trois livraisons, et le château annonce les portes ouvertes. Rentrez dormir : vous vous réveillerez la veille des portes ouvertes.' }],
  },
  objectifs: {
    attente: 'La campagne est partie',
    appel: c => `Le bureau, Ma journée : appelez ${c.du} (rappel promis)`,
    commande: c => `Le bureau : préparez la commande ${c.de}`,
    // au château, le bon signé : les flyers et l'affiche (main.js : livraisonsMonde.apres ; mission.js : apresId)
    flyers: 'Donnez les flyers et l\'affiche à Hugues Ravenel',
  },
  bannieres: {
    flyers: ['Château des Tourelles', 'Les portes ouvertes affichées'],
    fin: ['Trois livraisons', 'Le château annonce les portes ouvertes'],
  },
  // le pense-bête de l'ordinateur (pc.js), ce jour-là
  penseBete: { titre: 'Les livraisons du jour', appel: 'Rappeler la Cave du Pressoir', livrer: c => `Livrer ${c.du}`, flyers: 'Les flyers et l\'affiche au château' },
  // l'écran Tournée, un jour sans livraison ; Ma journée, rien encore aujourd'hui
  tourneeVide: 'Pas de tournée aujourd\'hui : rien à livrer.',
  rienAujourdhui: 'Rien d\'autre pour l\'instant.',
  // l'affiche des portes ouvertes (main.js la peint, avec la date du jour J)
  affiche: { titre: ['PORTES', 'OUVERTES', 'DE NOËL'], domaine: D.maj, heures: 'de 10 h à 21 h', lignes: ['Dégustation du Clos 2025', 'Buffet de La Table de Clémence', 'Bal à la tombée de la nuit', 'Entrée libre'], mention: ['L\'abus d\'alcool est dangereux pour la santé.', 'À consommer avec modération.'] },
};

// (la cave de tuffeau, aux Caves-Blanches ; caves.js) Un usage bien connu du pays : la pierre tirée du coteau a servi à
// bâtir, le creux a servi de cave. Aucun chiffre, aucune date, aucune température.
export const CAVES = {
  nom: 'La cave de tuffeau', sous: 'Les Caves-Blanches',
  etiquettes: { entrer: 'Entrer dans la cave', sortir: 'Sortir', lire: 'Lire la pierre' },
  entree: 'La porte se referme. Il fait frais, tout devient calme ; ça sent la pierre et le bois.',
  gravure: ['Ici, la pierre a d\'abord bâti', 'les maisons. Le creux qu\'elle', 'a laissé garde le vin.'],
  phrase: 'Gravé dans la pierre : « Ici, la pierre a d\'abord bâti les maisons. Le creux qu\'elle a laissé garde le vin. »',
};

/* L'église Saint-Vincent du bourg (eglise.js ; Teddy, 01/12/2026 : « je veux me retrouver dans une eglise de Loire
   atlantique majestueuse et authentique »). Rien ici ne touche à un produit. La paroisse, ses clochers voisins, les noms de
   la plaque aux morts, les horaires des messes et ceux qui viennent à l'église sont inventés. Saint Vincent, diacre et
   martyr, patron des vignerons, est fêté le 22 janvier (le calendrier liturgique). Les messes affichées ne tombent jamais
   ici pendant le jeu (le premier dimanche de janvier, au Bourg) : on n'y trouve jamais une messe qui n'a pas lieu. Les
   heures d'ouverture sont celles du jeu (outils.js : HORAIRES.eglise). L'air que répète l'organiste : « Il est né le divin
   Enfant », un noël traditionnel du domaine public (la mélodie : Rossat, Chansons populaires recueillies dans la Suisse
   romande, 1917, tome 2, sur Wikisource ; audio.js). */
export const EGLISE = {
  etiquettes: { entrer: 'Entrer dans l\'église', sortir: 'Sortir', cierge: 'Allumer un cierge', asseoir: 'S\'asseoir', lever: 'Se lever' },
  ferme: q => `L'église est fermée pour la nuit. Elle rouvre ${q}.`,
  etiquetteFerme: q => `Église fermée (rouvre ${q})`,
  fermeture: [{ qui: 'Madeleine, la sacristine', txt: 'On va fermer l\'église ! Je vous laisse sortir, bonne soirée.' }],
  entree: 'Le silence d\'un coup, l\'odeur de cire et de pierre froide. Tout là-haut, les vitraux.',
  paroisse: ['PAROISSE SAINT-VINCENT', 'DES COTEAUX'],
  horaires: (o, f) => [
    { t: true, txt: 'Église ouverte tous les jours' }, { txt: `de ${o} à ${f}` },
    { t: true, txt: 'Messes de l\'Avent' }, { txt: 'Dim. 13 déc., 10 h 30 : Saint-Hilaire' }, { txt: 'Dim. 20 déc., 10 h 30 : Les Moulins-Neufs' },
    { t: true, txt: 'Noël' }, { txt: 'Jeudi 24 déc., 19 h : Saint-Hilaire' }, { txt: 'Vendredi 25 déc., 10 h 30 : Les Moulins-Neufs' },
    { t: true, txt: 'Au Bourg' }, { txt: 'Le premier dimanche du mois, 10 h 30' },
  ],
  affiches: [['CONCERT DE NOËL', 'Chorale des Coteaux', 'dimanche 27 déc.', '16 h', 'entrée libre'], ['VEILLÉE DE NOËL', 'Contes et chants', 'pour les enfants', 'du catéchisme'], ['DENIER DE L\'ÉGLISE', 'Merci de votre', 'soutien !'], 'Catéchisme : le mercredi,', '10 h, salle paroissiale'],
  plaque: ['ÉGLISE SAINT-VINCENT', 'Rebâtie de 1868 à 1874', 'en granit du pays et tuffeau', 'Saint Vincent, diacre et martyr,', 'patron des vignerons, fêté le 22 janvier'],
  // la plaque aux morts, dans le bas-côté sud (noms inventés)
  morts: { titre: ['LA PAROISSE SAINT-VINCENT', 'À SES ENFANTS', 'MORTS POUR LA FRANCE'], dates: '1914 - 1918', noms: ['BOSSIS Joseph', 'BOURCIER Louis', 'BROCHARD Pierre', 'CHAUVET Henri', 'COUTANT Eugène', 'DOUILLARD Jean', 'GAUDIN Alexis', 'GUÉRIN Auguste', 'LEROUX Marcel', 'LIBEAU Célestin', 'MÉNARD Victor', 'OLLIVIER René', 'PINEAU Émile', 'RETAILLEAU Jules', 'TEMPLIER Ernest', 'VINET François'], fin: 'PRIEZ POUR EUX' },
  exvoto: ['MERCI', 'RECONNAISSANCE À MARIE 1921', 'GRÂCE OBTENUE', 'MERCI SAINT VINCENT 1947'],
  cierge: ['Une pièce dans le tronc. La petite flamme hésite, puis se tient droite.', 'Une pièce tinte au fond du tronc ; le lumignon prend.', 'La mèche crépite, la flamme monte, toute droite.'],
  ciergesPleins: 'Tous les lumignons brûlent déjà.',
  banc: ['Le silence. Au loin, une chaise qui grince.', 'La lumière des vitraux glisse sur les dalles.', 'Tout là-haut, la voûte étoilée du chœur.'],
  // ceux qui y viennent (eglise.js : GENS)
  sacristine: ['Bonjour ! La crèche est montée depuis dimanche ; l\'Enfant Jésus n\'y sera que la nuit de Noël.', 'Je change l\'eau des fleurs : avec le chauffage, elles ne tiennent pas trois jours.', 'Les enfants du catéchisme ont peint le ciel étoilé de la crèche.', 'Vous avez vu le vitrail des vendanges ? Le vigneron, c\'est le donateur.'],
  organiste: 'Là-haut, à la tribune, Lucien répète pour Noël.',
  fideles: ['Bonjour...', 'Chut...', 'Il fait meilleur ici que dehors !', 'Bonne journée...'],
  crechier: 'La mangeoire est encore vide : on y couchera l\'Enfant la nuit de Noël.',
};

/* ---------------------------------------------------------------- les commandes hors tournée (mission.js, restaurateurs.js)
   (Teddy, 02/12/2026 : « il y a un souci de chargement des cartons commandés quand les entreprises à prospecter
   spontanément valident leur devis, impossible de les livrer, et de gérer les tournées ».) Une commande signée par un
   prospect du coin se livre comme celles de la tournée : ses cartons sur la palette d'à côté au chai, chargés dans ce qui
   reste de place, son arrêt dans l'écran Tournée du bureau, le bon de livraison signé au doigt, la facture dans Vitisoft
   (Factur-X, puis l'envoi de la facture électronique : ce que disent déjà les textes de la tournée). Ce qu'on dit du produit : rien de plus
   que la tournée. Ce que disent les prospects en livraison : leur fiche (RESTAURATEURS, livraison), sinon ces mots-ci. */
// Le dernier recours (main.js : secourir) : le véhicule coincé, remis sur la route derrière un fondu. Attelé, aux heures du
// domaine, Marc est venu donner un coup de main ; sinon, on s'en est sorti tout seul.
// (29/12/2026) La nationale (nationale.js) : les panneaux (des villes inventées, sans kilométrage), les lieux du GPS, et ce qu'on
// se dit au bout de la route, après le demi-tour, jamais deux fois de suite la même chose.
export const NATIONALE_T = {
  noms: { ouest: 'Route de Chantebrume', est: 'Route de Vaudrenelle', 'ferme-ouest': 'Ferme des Quatre-Vents', 'ferme-est': 'Ferme de la Grande-Noue', eau: "Château d'eau" },
  panneaux: { est: ['Vaudrenelle', 'toutes directions'], ouest: ['Chantebrume', 'toutes directions'], retour: ['Le Bourg', 'La Garenne'], retourO: ['Le Bourg', 'Le Château'] },
  bout: {
    volant: [
      { qui: '', txt: 'La suite de la route attendra. Les vignes, non.' },
      { qui: '', txt: "Assez d'horizon pour aujourd'hui, on rentre." },
      { qui: '', txt: "J'ai fait demi-tour au rond-point d'après. La route est belle, dans ce sens aussi." },
      { qui: '', txt: "Plus loin, ce n'est plus chez nous. Retour au pays." },
      { qui: '', txt: "Un peu d'air, et me revoilà." },
    ],
    attele: [
      { qui: '', txt: "Demi-tour chez un collègue, dans sa grande cour. L'attelage est droit, on rentre." },
      { qui: '', txt: "Avec ça derrière, on ne va pas au bout du monde. Retour au pays." },
    ],
    velo: [
      { qui: '', txt: 'Les mollets disent non. On rentre.' },
      { qui: '', txt: 'Demi-tour, avec le vent dans le dos cette fois.' },
    ],
    pied: [
      { qui: '', txt: 'À pied, la prochaine ville est bien trop loin. Demi-tour.' },
      { qui: '', txt: "J'ai assez marché, le bourg est de l'autre côté." },
    ],
  },
};

export const SECOURS = {
  marc: [
    { qui: 'Marc', txt: 'Voilà, je t\'ai dégagé l\'attelage. Tu peux repartir.' },
    { qui: 'Marc', txt: 'À deux, ça passe. La remorque est droite derrière toi.' },
    { qui: 'Marc', txt: 'C\'est étroit, ici ! Je t\'ai remis dans l\'axe, tu peux y aller.' },
    { qui: 'Marc', txt: 'Avec une remorque, le demi-tour, c\'est toute une histoire. Allez, la route est à toi.' },
  ],
  seul: [
    { qui: '', txt: 'En manœuvrant doucement, c\'est passé. Me revoilà sur la route.' },
    { qui: '', txt: 'Un peu en avant, un peu en arrière... C\'est dégagé.' },
    { qui: '', txt: 'Ouf, plus rien ne coince. On repart.' },
  ],
};
export const HORS = {
  // (31/12/2026) le bon signé : la facture reste à faire (la commande est déjà dans Vitisoft, sans ressaisie)
  resteFacture: [{ qui: '', txt: 'Livré. Reste la facture : Vitisoft, au bureau du chai.' }],
  // le bureau : la commande signée, ses cartons au chai
  signee: c => `${c.nom} a signé la commande ${c.numero} : ${c.cartons} carton${s(c.cartons)} à livrer, ils vous attendent au chai.`,
  // au chai : ce qui ne passe pas, ce qui ne tient pas
  // (le tracteur attelé reste devant la grande porte : on porte les cartons jusqu'à son plateau ; chai.js, dehors)
  remorque: [{ qui: '', txt: 'Attelé, le tracteur reste devant la grande porte : je porte les cartons jusqu\'au plateau.' }],
  // (le tracteur attelé arrêté contre la porte, ou un véhicule devant : on ne passe pas à pied avec les cartons)
  bouche: [{ qui: '', txt: 'Je ne passe pas par la grande porte avec les cartons : il faut la laisser dégagée, à quelques mètres.' }],
  plein: g => [{ qui: '', txt: `${g === 'tracteur' ? 'Le plateau du tracteur est plein' : 'Le van est plein'} : livrez d'abord ce qu'il porte, puis revenez charger.` }],
  chargePlein: (n, g) => [{ qui: '', txt: `${n > 1 ? `${n} commandes chargées` : 'Une commande chargée'}. ${g === 'tracteur' ? 'Le plateau est plein' : 'Le van est plein'} : le reste attend sur la palette, pour le prochain voyage.` }],
  // chez le prospect : pas là, ou pas à cette heure-ci (quand : « à 9 h », « demain à 9 h », « lundi à 9 h »)
  absent: (c, quand) => [{ qui: '', txt: `${c.qui} n'est pas là à cette heure-ci. Je repasserai ${quand}.` }],
  tourneeAbsents: (cs, quand) => [{ qui: '', txt: cs.length > 1 ? 'Personne n\'est là pour signer à cette heure-ci : la livraison attendra leurs heures.' : `${cs[0].qui} n'est pas là à cette heure-ci : la livraison attendra, ${quand}.` }],
  objectifFerme: (c, quand) => `Livraison ${c.de} : ${c.qui} sera là ${quand}`,
  // ce qu'il dit quand on arrive avec ses cartons, quand il a signé (si sa fiche ne le dit pas)
  arrivee: (qui, salut) => [{ qui, txt: `${salut} ! Mes cartons ! Posez-les là, je vous signe ça.` }],
  merci: qui => [{ qui, txt: 'Merci ! Je les rentre tout de suite.' }],
  revoirLivree: 'Merci encore pour la livraison ! Tout est déjà rangé.',
  // Le bureau : où en est la commande (la rubrique, l'onglet Commandes, l'écran Tournée)
  statuts: { signee: ['jour', 'À livrer'], chargee: ['ok', 'Chargée'], livree: ['ok', 'Livrée'], facturee: ['ok', 'Facturée'], transmise: ['ok', 'Facturée'] },
  fil: {
    signee: c => `Commande ${c.numero} signée en ligne : ${c.cartons} carton${s(c.cartons)} de ${c.produit}. Elle part dans Vitisoft sans ressaisie ; ses cartons attendent au chai.`,
    attente: c => `Commande ${c.numero} signée en ligne : ${c.cartons} carton${s(c.cartons)} de ${c.produit}. Elle part dans Vitisoft sans ressaisie ; ses cartons se préparent au chai.`,
    chargee: (c, g) => `Commande ${c.numero} : ${c.cartons} carton${s(c.cartons)} chargé${s(c.cartons)} dans ${g === 'tracteur' ? 'le tracteur' : 'le van'}. À livrer.`,
    livree: c => `Commande ${c.numero} livrée, bon de livraison ${c.bl} signé. Elle se facture dans Vitisoft.`,
    facturee: c => `Commande ${c.numero} livrée et facturée (${c.facture}).`,
  },
  quoi: c => `Livrer ${c.cartons} carton${s(c.cartons)}, faire signer le bon de livraison`,
  tournee: 'Hors tournée',
  tourneeNote: 'Les commandes signées par les prospects rencontrés : à livrer quand vous voulez.',
  rubrique: 'Prospects rencontrés',
  banniere: c => ['Commande livrée', `${c.nom} · ${c.cartons} carton${s(c.cartons)} · à facturer dans Vitisoft`],
  // (le réassort : reassorts.js)
  // un prospect qui n'est pas un restaurant (RESTAURATEURS : rencontre) occupé quand on passe : ni coup de feu ni service
  occupe: {
    repasserDit: [h => dit('Vous', `Pas de souci : je le note dans le bureau, je repasse vers ${h}.`), h => dit('Vous', `Je vois que ça ne chôme pas. ${h}, je l'écris dans le bureau.`), h => dit('Vous', `Je ne vous retiens pas ! Je note ${h} dans le bureau.`)],
    encoreOccupe: [h => `Toujours pas une minute à moi ! Encore un peu de patience : vers ${h}, je suis à vous.`, h => `Je n'ai que deux mains ! Vers ${h}, elles seront libres.`, h => `Pas encore, pas encore... ${h}, ça vous irait ?`],
    revoila: ['Ah, vous revoilà ! Cette fois, j\'ai cinq minutes pour vous.', 'Vous n\'avez pas oublié ! Venez, on sera au calme.', 'C\'est le bon moment : je viens de finir.', 'Alors, qu\'est-ce que vous m\'apportez de bon ?'],
    repasserNote: (r, q) => `Occupé quand vous êtes passé : repasser (${q}) lui faire goûter le ${r.vin === 'cremant' ? 'crémant' : r.vin}.`,
    repasserPret: r => RESTAURATEURS.repasserPret(r).replace(/^Son service est fini/, 'Libre maintenant'),
    repasser: r => `${r.qui}, ${r.du} : libre maintenant. Repassez lui faire goûter vos vins.`,
  },
};

// La barre de chargement de l'accueil (chargement.js ; Teddy, 12/12/2026) : ce qui se construit, étape par étape (monde.js,
// construireMonde : le nom de chaque étape est celui de ce qui vient ; main.js : la suite)
export const CHARGEMENT = {
  titre: 'Chargement',
  attente: 'Ça démarre dès que c\'est prêt',
  etapes: {
    maquette: 'La maquette du pays',
    amorce: 'Le ciel et la lumière', terrain: 'Les collines', routes: 'Les routes et la cour', vignes: 'Les vignes',
    batiments: 'Le domaine et le chai', restaurateurs: 'Les restaurants du bourg', 'bourg-sud': 'Le bourg', ecole: 'L\'école des Tilleuls',
    chateau: 'Le château', arbres: 'Les arbres', details: 'Les poteaux et les panneaux', entrepot: 'L\'imprimerie',
    zone: 'La zone d\'activités', quartier: 'Les Varennes', tunnel: 'Le tunnel de la Garenne', cooperative: 'La coopérative',
    velos: 'Les vélos', hameau: 'Les Grands Champs', fusion: 'Le décor', herbes: 'Les herbes et les cailloux', carte: 'La mini-carte',
    vehicules: 'Les véhicules', finitions: 'Les finitions', ombres: 'Les ombres et la lumière', images: 'Les premières images', gens: 'Les gens du bourg', pret: 'Prêt',
  },
};

/* ---------------------------------------------------------------- la mission 5, « Le vin en vrac » (mission5.js)
   Teddy, 12/12/2026 : « Le vin en vrac. Livrer une cuve à la coopérative avec une citerne sur remorque, pesée au
   pont-bascule à l'aller et au retour. Vitisoft génère le document des douanes sur Gamma 2. »
   Sources (dépôt vitisoft.fr, lues le 12/12/2026) :
   - src/content/blog/gamma-2-circulation-vins-dae-daes.md : « DAE (Document d'Accompagnement Électronique) : pour les
     produits circulant en suspension de droits (export, vente en vrac, expéditions entre entrepositaires) » ; « Vitisoft
     génère vos documents de circulation à partir de vos factures et de vos mouvements de stock, et alimente Gamma 2 sans
     double saisie » ; Gamma 2 en service depuis le 25 juin 2025 ; « sans accès à Gamma 2, un domaine ne peut plus expédier
     légalement de vin en suspension de droits vers un professionnel » ; la DRM ne passe pas par Gamma 2.
   - src/pages/fonctionnalites/drm-declarations-douanieres.astro : « Les DAE et les DAES sont générés sur GAMMA 2 en DTI+,
     à l'expédition » ; la DRM, Vitisoft la calcule à partir des ventes et des mouvements de stock ; à la fin du mois, on
     la vérifie, on dépose le fichier chez l'interprofession, on la valide dans CIEL (Vitisoft ne transmet rien directement
     aux douanes) ; son édition « détaille en plus les ventes en CRD, en vrac, sous DSA et sous DAE ».
   - src/pages/fonctionnalites/le-bureau-application-commerciale.astro : la commande préparée pendant l'appel, signée par
     le client sur son téléphone, par un lien personnel, sans compte ; elle arrive dans Vitisoft sans ressaisie.
   Les factures : Vitisoft les fait (Factur-X) et les envoie vers une plateforme agréée ; on dit « l'envoi de la facture
   électronique », sans nommer de plateforme (règles du client, CLAUDE.md).
   Fiction du jeu, sans prétention réglementaire : la coopérative qui rachète du vrac pour un assemblage, Bertrand, Sylvain
   et Martine, les 30 hL de chenin 2025, le prix (180 € HT l'hectolitre), les numéros (commande, facture), les poids des
   pesées, la cuve où il part. Le DAE n'a ni numéro ni code dans le jeu (aucune source n'en dit le format). On dit « les
   douanes ». Jamais d'échappatoire : sans DAE, on ne part pas. */
export const VRAC = {
  coop: 'Cave coopérative des Coteaux de la Garenne', coopCourt: 'La coopérative',
  lieu: 'Au nord des Varennes',
  bertrand: { nom: 'Bertrand', ini: 'BG', coul: '#6b4a8a', titre: 'Bertrand, à la coopérative' },
  vin: { nom: 'Chenin 2025', produit: 'Chenin 2025, vin blanc en vrac', hl: 30, pu: 180 },
  commande: 'C-1214',
  // les pesées au pont-bascule (kg) : le tracteur et la citerne pleine, puis vides ; le net, les 30 hL de chenin
  poids: { charge: 10780, vide: 7800 },
  cuve: 12, // (la cuve de la coopérative où part le chenin : fictive)
  // le message de la coopérative (Messages), sa confirmation après la livraison
  message: {
    de: 'Bertrand, coopérative de la Garenne', apercu: 'Il nous manque du chenin pour un assemblage...',
    fil: [
      'Bonjour ! Ici Bertrand, à la cave coopérative des Coteaux de la Garenne.',
      'Il nous manque un peu de chenin pour finir un assemblage : on vous rachèterait 30 hL de votre chenin 2025, en vrac.',
      'Livré aujourd\'hui si vous pouvez, à la réception, avec votre citerne. Appelez-moi à partir de 8 h, on fait la commande au téléphone.',
    ],
    recu: 'Bien reçu, vos 30 hL de chenin...',
    recuFil: n => [`Bien reçu, vos 30 hL de chenin : ils sont dans la cuve ${n}, l'assemblage est sauvé.`, 'Merci pour la réactivité, et à la prochaine ! Bertrand'],
  },
  // Le bureau (téléphone) : la carte du jour, l'appel, la commande
  carte: { sur: 'La coopérative', titre: '30 hL de chenin 2025 en vrac', appeler: 'Appeler Bertrand', ferme: 'Fermée', tot: 'Dès 8 h', demain: quand => `${quand.charAt(0).toUpperCase() + quand.slice(1)}, 8 h`, signee: 'Commande signée : à facturer dans Vitisoft' },
  // (Le bureau, « Fait » : la commande signée, puis livrée ; journees.js)
  fait: { ini: 'BG', coul: '#6b4a8a', nom: 'Cave coopérative des Coteaux de la Garenne', lieu: 'Au nord des Varennes', tags: { signee: 'Signée en ligne', livree: 'Livrée' }, txt: livree => `Commande C-1214 signée en ligne : 30 hL de chenin 2025 en vrac${livree ? ', livrée à la coopérative' : ''}` },
  consigneCmd: 'Bertrand vous en demande 30 hL : réglez la quantité, puis envoyez-lui la commande à signer.',
  noteCmd: 'Vin en vrac, à l\'hectolitre. Livré à la réception de la coopérative, en citerne.',
  appel: [
    { qui: 'Bertrand', txt: 'Allô ? Bertrand, à la coopérative. Alors, ce chenin ?' },
    { qui: 'Vous', txt: 'Trente hectos de chenin 2025, c\'est bon pour nous. Je vous prépare la commande pendant qu\'on parle.' },
    { qui: 'Bertrand', txt: 'Parfait, envoyez-la, je la signe sur mon téléphone. Vous passez au pont-bascule à l\'aller et au retour, comme d\'habitude.' },
  ],
  appelFerme: (tot) => [{ qui: '', txt: tot ? 'La coopérative ouvre à 8 h : Bertrand décroche à ce moment-là.' : 'La coopérative est fermée (de 8 h à 17 h 30, en semaine) : on rappellera Bertrand à l\'ouverture.' }],
  // les dialogues de la journée
  dialogues: {
    reveil: d => [{ qui: '', txt: `${majuscule(d)}. Un message de la coopérative, sur le téléphone.` }],
    lu: [{ qui: '', txt: 'Trente hectos de chenin pour la coopérative. Marc a sorti la citerne devant le hangar : on l\'attelle, on l\'amène au chai pour la remplir, et j\'appelle Bertrand à 8 h.' }],
    signee: [{ qui: '', txt: 'Bertrand a signé : la commande est dans Vitisoft, sans ressaisie. Reste à la facturer, et le DAE.' }],
    marcBonjour: [{ qui: 'Marc', txt: 'Salut ! La citerne est propre. Prends le tracteur, on l\'attelle et on la recule jusqu\'à la porte du chai : le tuyau sera court.' }],
    recule: [{ qui: 'Marc', txt: 'Stop, parfait ! Le tuyau est branché, je tiens la vanne. Va mettre la pompe en marche, à côté de la grande porte.' }],
    remplir: [{ qui: 'Marc', txt: 'Ça vient ! Surveille la jauge.' }],
    versPompe: [{ qui: 'Marc', txt: 'La pompe est à côté de la grande porte : le bouton vert.' }],
    rempli: [{ qui: 'Marc', txt: 'Trente hectos pile. J\'ai fermé la vanne et rangé le tuyau.' }],
    chercher: [{ qui: 'Marc', txt: 'Va chercher le tracteur, juste là, sous le hangar : je t\'aide à atteler.' }],
    marcAide: [{ qui: 'Marc', txt: 'Recule doucement, je te guide.' }],
    atteleeVide: [{ qui: 'Marc', txt: 'C\'est attelé. Amène-la devant la grande porte du chai, je te guide pour reculer.' }],
    pasTracteur: [{ qui: 'Marc', txt: 'Pas avec ça ! La citerne pleine, il faut le tracteur.' }],
    marcRentre: [{ qui: '', txt: 'Marc est rentré chez lui : il revient demain à 7 h pour la citerne.' }],
    // (au réveil, un week-end ou un jour férié passé d'un coup : main.js, dormir)
    rouvre: [{ qui: '', txt: 'La coopérative était fermée ces jours-ci : elle rouvre ce matin, à 8 h.' }],
    // pas de DAE, pas de départ (jamais d'échappatoire)
    sansDae: [{ qui: 'Marc', txt: 'Hé ! Pas de DAE, pas de départ. Le vin voyage en suspension de droits : le DAE se génère dans Vitisoft, au bureau du chai.' }],
    sansFacture: [{ qui: 'Marc', txt: 'Attends ! La commande n\'est pas encore facturée, et sans facture, pas de DAE. Vitisoft, au bureau du chai.' }],
    sansCommande: [{ qui: 'Marc', txt: 'Bertrand n\'a pas encore signé la commande : on ne part pas avec trente hectos sans elle.' }],
    vide: [{ qui: 'Marc', txt: 'Elle est vide ! On la remplit d\'abord.' }],
    factureFaite: [{ qui: '', txt: 'La facture est faite. Maintenant, le DAE : Vitisoft le génère à partir de la facture.' }],
    dae: [{ qui: '', txt: 'Le DAE est généré sur Gamma 2. En route pour la coopérative : le pont-bascule d\'abord.' }],
    daePasAttelee: [{ qui: '', txt: 'Le DAE est prêt. Reste à atteler la citerne, puis la coopérative.' }],
    // la coopérative
    arrivee: [{ qui: 'Martine', txt: 'Bonjour ! Montez sur le pont, avancez jusqu\'au bout et arrêtez-vous au feu.' }],
    pesee1: [{ qui: 'Martine', txt: 'Pesée en charge, c\'est noté. Allez à la réception, devant la cuverie : Sylvain vous attend.' }],
    caviste: [{ qui: 'Sylvain', txt: 'Salut ! Le DAE, il est fait ?' }, { qui: 'Vous', txt: 'Généré ce matin dans Vitisoft : 30 hL de chenin 2025, en vrac.' }, { qui: 'Sylvain', txt: 'Je regarde... trente hectos de chenin, en suspension de droits, de chez vous à chez nous. C\'est bon, je branche.' }],
    pompe: [{ qui: 'Sylvain', txt: 'Ça part en cuve 12. Il est beau, votre chenin.' }],
    vidange: [{ qui: 'Sylvain', txt: 'Vide ! Repassez à la bascule pour la pesée à vide. Bonne route !' }],
    pesee2: [{ qui: 'Martine', txt: 'Pesée à vide. Voilà votre ticket : le net, c\'est le vin livré. Bonne journée !' }],
    retour: [{ qui: '', txt: 'Livré. Retour au domaine : la citerne se pose devant le chai.' }],
    coopFermee: tot => [{ qui: '', txt: tot ? 'La coopérative ouvre à 8 h : la bascule et la réception aussi.' : 'La coopérative est fermée (de 8 h à 17 h 30, en semaine) : on livrera à l\'ouverture.' }],
    pasCiterne: [{ qui: 'Martine', txt: 'Vous venez pour le vrac ? Il me faut la citerne, attelée au tracteur.' }],
    confirme: [{ qui: '', txt: 'Bertrand confirme : les 30 hL sont en cuve. Reste Vitisoft : l\'envoi de la facture électronique, et la DRM.' }],
    posee: [{ qui: '', txt: 'La citerne est posée. Au bureau du chai : l\'envoi de la facture électronique, et la DRM de décembre qui compte la sortie.' }],
    fin: [{ qui: '', txt: 'Trente hectos livrés, facturés, comptés dans la DRM. Rentrez dormir : demain, le Clos blanc attend d\'être mis en bouteille.' }],
    pasPorte: [{ qui: '', txt: 'La citerne d\'abord : posez-la devant le chai, dans la cour.' }],
  },
  objectifs: {
    message: 'Lisez le message de la coopérative (Messages)',
    tot: 'La coopérative ouvre à 8 h : en attendant, attelez la citerne au tracteur, devant le hangar',
    attendre: 'La coopérative ouvre à 8 h : appelez Bertrand à ce moment-là (Le bureau)',
    appeler: 'Appelez Bertrand, à la coopérative, depuis Le bureau',
    commande: 'Le bureau : préparez la commande, 30 hL de chenin 2025',
    signature: 'Bertrand signe la commande sur son téléphone',
    chai: 'Amenez la citerne devant la grande porte du chai',
    pompe: 'Mettez la pompe en marche, à côté de la grande porte du chai',
    remplir: 'La citerne se remplit : 30 hL de chenin',
    tracteur: 'Prenez le tracteur : lui seul tire la citerne',
    atteler: 'En tracteur, allez à la citerne, devant le hangar : Marc vous aide à atteler',
    facture: 'Au bureau du chai, dans Vitisoft : facturez la commande de la coopérative',
    factureSans: 'La commande n\'est pas encore signée : Le bureau, sur le téléphone',
    dae: 'Dans Vitisoft : générez le DAE de la commande, sur Gamma 2',
    coop: 'Emmenez la citerne à la coopérative, au nord des Varennes : le pont-bascule d\'abord',
    // (pendant la scène de la coopérative)
    scene: { pont: 'Le pont-bascule : la pesée en charge', cuve: 'À la réception : Sylvain vide la citerne en cuve', vide: 'Le pont-bascule : la pesée à vide' },
    reprendre: 'Remontez dans le tracteur : la citerne attend, attelée',
    poser: 'Rentrez au domaine : posez la citerne devant le chai, dans la cour',
    vitisoft: 'Au bureau du chai, dans Vitisoft : l\'envoi de la facture électronique, puis la DRM de décembre',
    envoi: 'Dans Vitisoft : l\'envoi de la facture électronique de la coopérative',
    drm: 'Dans Vitisoft, Déclarations douanes : la DRM de décembre et sa sortie en vrac',
    fin: 'Trente hectolitres livrés, facturés, comptés dans la DRM',
    libre: 'Le vin en vrac est livré : rentrez dormir, la mission 6 commence au réveil',
    dodo: 'Le vin en vrac est livré : rentrez dormir, demain on met le Clos blanc en bouteille',
    // la nuit : ce qui attend la coopérative ou Marc, fermés
    nuit: {
      appel: 'La coopérative est fermée : vous appellerez Bertrand à l\'ouverture. Rentrez dormir',
      coop: 'La coopérative est fermée : vous livrerez à l\'ouverture. Rentrez dormir',
      signature: 'La coopérative est fermée : Bertrand signera la commande à l\'ouverture. Rentrez dormir',
      marc: 'Marc est rentré chez lui : la citerne attend demain matin. Rentrez dormir',
    },
  },
  bannieres: {
    titre: d => [`${majuscule(d)}, 7 h`, 'Mission 5 : le vin en vrac'],
    signee: ['Commande signée', 'Elle arrive dans Vitisoft, sans ressaisie'],
    remplie: ['Citerne remplie', '30 hL de chenin 2025'],
    attelee: ['Citerne attelée', 'Direction le chai'],
    facture: ['Facture créée', 'Vente en vrac, en Factur-X'],
    dae: ['DAE généré', 'Sur Gamma 2, à partir de la facture'],
    livree: ['Chenin livré', '30 hL en cuve à la coopérative'],
    posee: ['Citerne posée', 'Devant le chai'],
    transmise: ['Facture envoyée', 'En facture électronique, vers une plateforme agréée'],
    drm: ['DRM de décembre', 'La sortie en vrac sous DAE est comptée'],
    fin: ['Mission 5 gagnée', 'Le vin en vrac'],
  },
  // le ticket du pont-bascule (main.js, index.html : #ticket)
  ticket: {
    titre: 'Pont-bascule · Coteaux de la Garenne',
    charge: 'Pesée en charge', vide: 'Pesée à vide', net: 'Poids net',
    vehicule: 'Tracteur et citerne ' + D.du,
    kg: n => `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} kg`,
  },
  // la jauge de la citerne, pendant qu'on la remplit ou que la coopérative la vide (main.js, index.html : #ticket)
  jauge: { titre: 'Citerne inox · Chenin 2025', volume: 'Dans la citerne', hl: v => `${v.toFixed(1).replace('.', ',')} hL sur 30` },
  // la balise de la citerne (mission5.js)
  etiquette: 'Citerne de vrac',
  pompe: { nom: 'La pompe', action: 'Mettre la pompe en marche' },
  // Vitisoft (pc.js) : la ligne de la commande, la facture, le DAE, la DRM de décembre
  pc: {
    consigne: {
      facturer: 'Liste des commandes / BL : la commande de la coopérative est arrivée, signée. Facturez-la.',
      dae: 'La facture est faite : générez le DAE de la commande, sur Gamma 2.',
      apres: 'Le DAE est prêt. La citerne part à la coopérative : le pont-bascule, la réception.',
      envoi: 'Le chenin est livré : lancez l\'envoi de la facture électronique.',
      drm: 'Déclarations douanes > DRM / DMS : regardez la DRM de décembre, et sa sortie en vrac sous DAE.',
      fini: 'Tout est fait : vous pouvez fermer Vitisoft.',
    },
    pasSignee: 'Bertrand n\'a pas encore signé la commande : elle arrivera ici dès qu\'il l\'aura signée.',
    pasLivree: 'L\'envoi de la facture électronique se fera une fois le chenin livré.',
    facture: {
      titre: 'Facture · vente en vrac', ligne: 'Chenin 2025, vin blanc en vrac', unite: 'hL',
      note: 'Créée à partir de la commande signée, sans ressaisie. Elle est en Factur-X, prête pour l\'envoi de la facture électronique.',
      creer: 'Créer la facture',
    },
    dae: {
      bouton: 'Générer le DAE', attente: 'Vitisoft alimente Gamma 2...', voir: 'Voir le DAE', fait: 'DAE ✓',
      titre: 'DAE · Document d\'accompagnement électronique',
      lignes: f => [
        ['Expéditeur', domaine('nom')],
        ['Destinataire', 'Cave coopérative des Coteaux de la Garenne'],
        ['Produit', 'Chenin 2025, vin blanc en vrac'],
        ['Volume', '30 hL'],
        ['Circulation', 'En suspension de droits : vente en vrac, d\'un entrepositaire à un autre'],
        ['Facture', f],
        ['Transport', 'Citerne sur remorque, tracteur du domaine'],
      ],
      note: 'Généré sur Gamma 2 en DTI+, à l\'expédition, à partir de la facture et du mouvement de stock : sans double saisie.',
    },
    drm: {
      titre: 'DRM de décembre', etat: 'en cours', etatFin: 'prête à la fin du mois',
      texte: 'Vitisoft la calcule à partir de vos ventes et de vos mouvements de stock. À la fin du mois, vous la vérifiez, vous déposez le fichier chez votre interprofession et vous la validez dans CIEL.',
      detail: 'Le détail des sorties',
      ligne: ['Vente en vrac, sous DAE', 'Chenin 2025 · Cave coopérative des Coteaux de la Garenne'],
      crd: 'L\'édition détaille les ventes en CRD, en vrac, sous DSA et sous DAE : celles du caveau et des portes ouvertes y sont aussi.',
      voir: 'Voir le détail des sorties', vu: 'Détail vérifié ✓',
      avant: 'Le chenin n\'est pas encore livré : sa sortie comptera dans la DRM le jour où il part.',
    },
    tache: { facture: 'La commande de la coopérative facturée', dae: 'Le DAE généré sur Gamma 2', envoi: 'L\'envoi de la facture électronique fait', drm: 'La DRM de décembre regardée' },
  },
  // la carte de fin (sources : en tête du bloc)
  finCarte: {
    sur: 'Fin de la mission 5',
    titre: 'Le vrac, sans double saisie.',
    texte: 'La commande préparée pendant l\'appel et signée sur le téléphone de la coopérative ; la facture faite à partir d\'elle ; le DAE généré sur Gamma 2 à partir de la facture ; la DRM qui compte la sortie en vrac. Rien n\'a été saisi deux fois.',
    h: 'Dans Vitisoft',
    suite: [
      'Les DAE et les DAES générés sur Gamma 2 en DTI+, à l\'expédition',
      'Vos documents de circulation faits à partir de vos factures et de vos mouvements de stock',
      'La DRM calculée chaque mois : vous la vérifiez, vous la validez dans CIEL',
      'Son édition détaille les ventes en CRD, en vrac, sous DSA et sous DAE',
      'Les factures en Factur-X et l\'envoi de la facture électronique',
    ],
    cta: 'Découvrir la DRM et les DAE sur vitisoft.fr', url: 'https://vitisoft.fr/fonctionnalites/drm-declarations-douanieres/?source=jeu-tournee-generale', fond: 'var(--vitisoft)',
    bouton: 'Continuer',
  },
  // Ma journée (journees.js), le jour du vrac
  consigne: 'La coopérative rachète 30 hL de chenin en vrac : la commande se prépare pendant l\'appel.',
};

/* ---------------------------------------------------------------- la mission 6, « La mise en bouteille » (mission6.js)
   Teddy, 27/12/2026 : « une mission en fin qui fait intervenir un camion de mise en bouteille à domicile (un gros camion), et
   une fois qu'ils sont mis en bouteille, il faut aller les déposer dans le souterrain ».
   Vitisoft, seulement ce que disent les sources déjà citées en tête de HABILLAGE.interv (l'article du SAV « À propos des
   interventions » et la page de la gestion des stocks, lus le 12 et le 13/12/2026) : la mise en bouteille est un des cas cités
   d'une intervention ; sur le stock principal, un produit prélevé, un produit final ajouté, une date, un titre, valider ;
   « Mise en bouteille, habillage, coffret, dépôt-vente, vente : Vitisoft suit chaque bouteille à chaque étape ».
   Fiction du jeu : L'Embouteillade (aucune entreprise de ce nom trouvée le 27/12/2026), Fabien et Nina, le volume (27 hL, soit
   3 600 bouteilles de 75 cl : le compte juste, sans les pertes d'une vraie mise), les numéros. Aucune dose, aucun réglage,
   aucune règle : ce qui est dit du métier (les matières sèches comptées la veille ou le matin, le vin regardé limpide avant la
   mise, la rinceuse, la tireuse, la boucheuse, les bouteilles couchées en palox) est à faire relire par un vigneron. */
export const MISE = {
  equipe: 'L\'Embouteillade',
  fabien: { nom: 'Fabien', ini: 'FA', coul: '#1f6f78', titre: 'Fabien, L\'Embouteillade' },
  vin: { nom: 'Cuvée du Clos blanc', hl: 27, palox: 6, parPalox: 600 },
  message: {
    de: 'Fabien, L\'Embouteillade', apercu: 'Un chantier s\'est décommandé ce matin...',
    fil: [
      'Bonjour ! Fabien, de L\'Embouteillade, la mise en bouteille à domicile.',
      'Vous étiez sur la liste d\'attente pour votre Clos blanc : un chantier s\'est décommandé, le camion est libre ce matin.',
      'Si votre vin est prêt en cuve, et les bouteilles, les bouchons et les palox sur place, on vient. Appelez-moi à partir de 8 h !',
    ],
    vient: 'C\'est noté, on arrive avec le camion...',
    vientFil: ['C\'est noté : on arrive avec le camion. Prévoyez quelqu\'un pour nous guider sur le parvis du chai, on fait seize mètres de long. Fabien'],
    fini: 'Merci pour l\'accueil, et pour le guidage...',
    finiFil: ['Merci pour l\'accueil ! 3 600 bouteilles, un beau chantier. Laissez-les se reposer un peu, elles viennent de voyager dans nos tuyaux. Fabien et Nina'],
  },
  carte: { sur: 'L\'Embouteillade', titre: 'La mise en bouteille du Clos blanc', appeler: 'Appeler Fabien', tot: 'Dès 8 h', tard: 'Demain, 8 h', pris: 'Rendez-vous pris : le camion arrive', demain: 'Rendez-vous pris : demain matin' },
  appel: tot => [
    { qui: 'Fabien', txt: 'L\'Embouteillade, Fabien, bonjour !' },
    { qui: 'Vous', txt: 'Bonjour. C\'est pour le Clos blanc : le vin est en cuve, les bouteilles et les bouchons sont là. On prend votre créneau !' },
    { qui: 'Fabien', txt: tot ? 'Parfait, on démarre. Une cour, un point d\'eau, une prise, et votre cuve pas trop loin : on s\'occupe du reste.' : 'Pour ce matin, c\'est trop tard, mais demain matin est libre aussi. Une cour, un point d\'eau, une prise, et on s\'occupe du reste.' },
  ],
  appelFerme: tot => [{ qui: '', txt: tot ? 'Fabien a dit à partir de 8 h : il décroche à ce moment-là.' : 'À cette heure-ci, l\'équipe est rentrée. On rappellera demain, à partir de 8 h.' }],
  etiquettes: { verre: 'Compter les bouteilles et les bouchons', vin: 'Regarder le vin avec Marc', guider: 'Guider le camion', stop: 'Stop !', tuyau: 'Brancher le tuyau au camion', pompe: 'Mettre la pompe en marche', retirer: 'La retirer !' },
  lieux: { verre: 'Les bouteilles vides', vin: 'Marc, au chai', guider: 'Le camion à guider', tuyau: 'L\'arrière du camion', pompe: 'La pompe', remorque: 'La remorque de Marc' },
  dialogues: {
    reveil: d => [{ qui: '', txt: `${majuscule(d)}. Un message de L'Embouteillade, sur le téléphone.` }],
    lu: [{ qui: '', txt: 'Le camion peut venir mettre le Clos blanc en bouteille ce matin ! J\'appelle Fabien à 8 h. En attendant : compter les matières sèches, près du portail, et regarder le vin avec Marc.' }],
    verre: [{ qui: '', txt: 'Six palox vides, les bouteilles sous film, les cartons de bouchons : le compte y est pour 3 600.' }],
    vin1: [{ qui: 'Marc', txt: 'Tiens, je viens de le tirer à la cuve. Regarde-moi ça : clair, brillant, pas un trouble.' }, { qui: 'Vous', txt: 'Et le nez est net. Il est prêt : on peut le mettre.' }],
    marcRentre: [{ qui: '', txt: 'Marc est rentré chez lui : il sera là demain, à 7 h.' }],
    pret: [{ qui: '', txt: 'Tout est prêt : le vin, les bouteilles, les bouchons, les palox. Reste à appeler Fabien, depuis Le bureau.' }],
    pris: [{ qui: '', txt: 'Le camion est en route. D\'ici là, tout doit être prêt.' }],
    prisDemain: [{ qui: '', txt: 'Le camion sera là demain matin. On finit de tout préparer, et au lit.' }],
    portail: [{ qui: 'Nina', txt: 'Coucou, c\'est nous ! On est au bout de l\'allée. Quelqu\'un nous guide ? Fabien recule, moi je ne regarde pas.' }],
    guide: [{ qui: '', txt: 'Les plots marquent l\'endroit. Quand l\'arrière y arrive : Stop !' }],
    tot: [{ qui: 'Fabien', txt: 'Déjà ? Il me reste de la place, là. Je continue.' }],
    pile: [{ qui: 'Fabien', txt: 'Au poil ! Vous pouvez venir travailler avec nous.' }],
    bien: [{ qui: 'Fabien', txt: 'C\'est bon, ça ira très bien là.' }],
    tard: [{ qui: 'Fabien', txt: 'J\'ai senti les plots. Ils ont vu pire, et moi aussi.' }],
    tuyau: [{ qui: 'Nina', txt: 'On déplie. Vous nous amenez le tuyau de la cuve ? La prise est derrière, à droite.' }],
    branche: [{ qui: 'Nina', txt: 'Bien serré ! Vous pouvez lancer la pompe, à côté de la grande porte. On vous garde une place à la sortie.' }],
    ligne: [{ qui: 'Fabien', txt: 'Ça tourne ! La rinceuse les retourne, la tireuse les remplit, la boucheuse les bouche.' }],
    sortie: [{ qui: 'Nina', txt: 'À vous l\'œil ! Un bouchon de travers, vous retirez la bouteille.' }],
    vue: [[{ qui: 'Nina', txt: 'Bien vu !' }], [{ qui: 'Nina', txt: 'Et de deux. Vous avez l\'œil.' }], [{ qui: 'Nina', txt: 'Les trois ! Personne ne me les fait toutes, d\'habitude.' }]],
    ratee: [{ qui: 'Nina', txt: 'Hop, je l\'ai. Celle-là voulait partir au réveillon.' }],
    finie: [{ qui: 'Fabien', txt: 'Et voilà, dernière bouteille. Six palox pleins, couchées, bouchées, pas encore habillées.' }, { qui: 'Nina', txt: 'On replie et on libère votre parvis. Attelez la remorque : je vous les charge avec notre chariot.' }],
    chercher: [{ qui: 'Marc', txt: 'La remorque est prête, le long de l\'allée. Va chercher le tracteur, je t\'aide à atteler.' }],
    pasTracteur: [{ qui: 'Marc', txt: 'Pas avec ça ! La remorque, c\'est le tracteur.' }],
    timon: [{ qui: 'Marc', txt: 'Mets-toi devant le timon, dans le sens de l\'allée, et recule : je te guide.' }],
    marcAide: [{ qui: 'Marc', txt: 'Recule doucement, je te guide.' }],
    charge: [{ qui: 'Nina', txt: 'Bougez pas, j\'en ai pour deux minutes.' }],
    chargee: [{ qui: 'Nina', txt: 'Six palox, sanglés. Mettez-les au frais, et laissez-les tranquilles.' }, { qui: 'Fabien', txt: 'Et nous, on file : on nous attend plus haut. Bonnes fêtes !' }],
    chargeeSeule: [{ qui: '', txt: 'Les six palox sont sur la remorque. Direction les Caves du domaine.' }],
    caves: [{ qui: 'Sabine', txt: 'Le blanc tout neuf ! Reste au volant, je te les range au fond, à côté des autres.' },
      { qui: 'Sabine', txt: 'La mise en bouteille, ça le bouscule. Maintenant, il lui faut du calme : son élevage continue ici, couché, au frais.' },
      { qui: 'Sabine', txt: 'Autour de 12 degrés toute l\'année, un air humide pour les bouchons, pas de lumière. Je goûte de temps en temps : c\'est le vin qui dit quand il est prêt.' }],
    cavesFini: [{ qui: 'Sabine', txt: 'Rangés, en élevage. Personne ne les réveille avant l\'habillage. Allez, à bientôt !' }],
    cavesFermees: tot => [{ qui: '', txt: tot ? 'Les Caves du domaine ouvrent à 7 h.' : 'Les Caves du domaine sont fermées à cette heure-ci : Sabine sera là demain, à 7 h.' }],
    cavesSansRemorque: [{ qui: 'Sabine', txt: 'Tu viens déposer ton blanc ? Il me faut la remorque, avec les palox dessus !' }],
    fin: [{ qui: '', txt: 'Le Clos blanc est en bouteille, rangé au frais, compté dans le stock. Rentrez dormir quand vous voulez.' }],
  },
  objectifs: {
    message: 'Lisez le message de L\'Embouteillade (Messages)',
    appeler: 'Appelez Fabien, de L\'Embouteillade, depuis Le bureau',
    verre: 'Comptez les bouteilles et les bouchons, près du portail',
    vin: 'Au chai, regardez le vin avec Marc',
    attendre: 'Fabien répond à partir de 8 h : appelez-le à ce moment-là (Le bureau)',
    arrive: 'Le camion de L\'Embouteillade arrive',
    guider: 'Le camion est au bout de l\'allée : guidez-le sur le parvis du chai, jusqu\'aux plots',
    recule: 'L\'arrière du camion aux plots : « Stop ! »',
    tuyau: 'Branchez le tuyau de la cuve à l\'arrière du camion',
    pompe: 'Mettez la pompe en marche, à côté de la grande porte du chai',
    ligne: 'La ligne tourne : 3 600 bouteilles de Clos blanc',
    retirer: 'À la sortie : retirez les bouteilles mal bouchées',
    tracteur: 'Prenez le tracteur : les six palox pleins vont aux Caves du domaine',
    atteler: 'En tracteur, allez à la remorque, au bord de l\'allée : Marc vous aide à atteler',
    charger: 'Nina charge les six palox',
    caves: 'Déposez les six palox aux Caves du domaine, par le pont des Mariniers',
    cavesDedans: 'Aux Caves : avancez jusqu\'au dépôt, Sabine décharge les palox',
    depose: 'Sabine range les palox',
    reprendre: 'Remontez dans le tracteur : la remorque attend, attelée',
    rechercher: 'Prenez le tracteur : la remorque chargée attend au bord de l\'allée, Marc vous aide à atteler',
    interv: 'Au bureau du chai, dans Vitisoft : notez la mise en bouteille',
    intervPC: 'Dans Vitisoft, Interventions : notez la mise en bouteille du Clos blanc',
    fin: 'Le Clos blanc est en bouteille, rangé et compté',
    dodo: 'La mise en bouteille est finie : rentrez dormir quand vous voulez',
    libre: 'Les six missions sont finies : le domaine est à vous',
    nuit: {
      appel: 'L\'Embouteillade est fermée : vous appellerez Fabien demain matin. Rentrez dormir',
      demain: 'Le camion vient demain matin. Rentrez dormir',
      marc: 'Marc est rentré chez lui : la suite demain matin. Rentrez dormir',
      caves: 'Les Caves du domaine sont fermées : vous déposerez les palox demain matin. Rentrez dormir',
    },
  },
  bannieres: {
    titre: d => [`${majuscule(d)}, 7 h`, 'Mission 6 : la mise en bouteille'],
    pret: ['Tout est prêt', 'Le vin, les bouteilles, les bouchons, les palox'],
    gare: ['Camion en place', 'Le flanc s\'ouvre, la ligne se déplie'],
    ligne: ['3 600 bouteilles', 'Six palox de Clos blanc, tirés, bouchés'],
    chargee: ['Remorque chargée', 'Direction les Caves du domaine'],
    posee: ['Palox rangés', 'En élevage, aux Caves du domaine'],
    fin: ['Mission 6 gagnée', 'La mise en bouteille'],
  },
  // pendant que la ligne tourne (index.html : #ticket)
  jauge: { titre: 'L\'Embouteillade · Clos blanc', bouteilles: 'Bouteilles', retirees: 'Mal bouchées, retirées', n: n => n.toLocaleString('fr-FR') },
  /* L'intervention de mise en bouteille dans Vitisoft (pc.js : interv6 ; mission6.js) : les mêmes écrans que l'habillage
     (HABILLAGE.interv, ses sources) ; le produit prélevé est le vin en cuve, le produit final ajouté les bouteilles TB */
  interv: {
    numero: 'INT-0043', titre: 'Mise en bouteille du Clos blanc', final: 'closBlanc',
    vracs: [['clos', 'Cuvée du Clos blanc, en cuve', 27], ['cabernet', 'Cabernet franc 2025, en cuve', 60], ['chenin', 'Chenin 2025, en cuve', 45]],
    hl: v => `${v.toLocaleString('fr-FR')} hL`,
    enregistree: n => `Intervention ${n} validée : 27 hL du Clos blanc passent en 3 600 bouteilles TB.`,
    consigne: {
      menu: 'Le Clos blanc est en bouteille, aux Caves : notez-le dans Produits / Gestion des stocks / Interventions.',
      liste: 'Touchez « Ajouter Intervention ».',
      saisie: 'Sur le stock principal. Produit prélevé : la Cuvée du Clos blanc, en cuve ; produit final ajouté : la Cuvée du Clos blanc TB, 3 600 bouteilles. Le titre, puis « Valider l\'intervention ».',
      fait: 'C\'est noté : le vin de la cuve est devenu 3 600 bouteilles à habiller, un jour. Levez-vous du portable.',
    },
    refus: {
      pasPret: 'Les palox ne sont pas encore rangés aux Caves : la mise se note une fois le compte fait.',
      fait: 'La mise en bouteille du Clos blanc est déjà notée.',
      mode: 'Choisissez « Sur le stock principal » : la mise se note sur le stock du domaine.',
      depots: 'La mise du Clos blanc se note sur le stock principal : touchez « Sur le stock principal ».',
      preleve: 'Choisissez le produit prélevé : la Cuvée du Clos blanc, en cuve.',
      autreVin: n => `${n} : elle n'a pas bougé. Aujourd'hui, c'est le Clos blanc qui a été mis en bouteille.`,
      qte0: 'La quantité : les bouteilles des six palox.',
      qte: q => `${q} bouteilles : six palox pleins, 600 bouteilles chacun, 3 600 en tout.`,
      final: 'Choisissez le produit final ajouté : la Cuvée du Clos blanc TB.',
      autreFinal: n => `${n} : ce n'est pas ce vin-là. Le Clos blanc de la cuve devient le Clos blanc TB.`,
      titre: 'Donnez un titre à l\'intervention : touchez le champ « Titre ».',
    },
    penseBete: { titre: 'Après la mise', ligne: 'Vitisoft : noter la mise en bouteille du Clos blanc' },
  },
  // la carte de fin (sources : en tête du bloc)
  finCarte: {
    // (31/12/2026 : la dernière carte du jeu est aussi sa conclusion : `bilan`, les quatre outils et ce qu'on en a fait,
    // chacun avec son lien (OUTILS, en tête) ; `apres`, ce qui reste à faire au domaine. Rien que du vécu, aucune promesse)
    sur: 'Fin de la mission 6 : les six missions sont gagnées',
    titre: 'De la cuve à la bouteille, le stock suit.',
    texte: 'Les palox au frais dans le tuffeau, et une seule saisie dans Vitisoft : l\'intervention prélève le vin de la cuve et ajoute les bouteilles au stock.',
    bilan: { h: 'Six journées de vigneron, quatre outils', pied: 'Un jeu de l\'équipe Solumatic.' },
    apres: { h: 'Le domaine est à vous', suite: [
      'Les prospects du coin à découvrir, leurs commandes à livrer',
      'Les travaux du domaine, au tableau du chai',
      'La taille de la vigne, dans les rangs du domaine',
      'Le carnet du téléphone et ses succès',
      'Les bureaux de Solumatic à visiter, aux Coteaux',
    ] },
    h: 'Dans Vitisoft',
    suite: [
      'La mise en bouteille notée comme une intervention : un produit prélevé, un produit final ajouté',
      'Le même vin, nu ou habillé, suivi distinctement',
      'Mise en bouteille, habillage, coffret, dépôt-vente, vente : chaque bouteille suivie à chaque étape',
      'La vente décompte le stock',
    ],
    cta: 'Découvrir la gestion des stocks sur vitisoft.fr', url: 'https://vitisoft.fr/fonctionnalites/gestion-stocks-vin/?source=jeu-tournee-generale', fond: 'var(--vitisoft)',
    bouton: 'Continuer',
  },
  consigne: 'Le camion de L\'Embouteillade vient mettre le Clos blanc en bouteille, sur le parvis du domaine.',
};

/* La taille de la vigne (taille.js), une activité libre (24/12/2026). Ce qui est dit du métier reste très classique et
   attend la relecture d'un vigneron (aucune source écrite n'a été consultée) : on taille l'hiver, quand la vigne est au
   repos ; taille Guyot simple : une baguette (un long bois de l'année gardé près de la tête du cep) et un courson (un
   bois court, coupé à deux yeux) ; la vieille baguette, qui a porté la récolte, est enlevée ; le courson donne les bois
   de l'année suivante, la baguette porte la récolte ; la baguette est pliée et attachée au fil plus tard ; on coupe net ;
   les sarments sont brûlés dans une brouette. Ni chiffre réglementaire, ni date conseillée. */
export const TAILLE = {
  titre: 'Tailler la vigne',
  etiquettes: { tailler: 'Tailler la vigne', finir: 'Finir le rang' },
  // les deux premiers ceps apprennent le geste
  lecon: [
    [{ qui: 'Marc', txt: 'Taille Guyot simple. D\'abord, enlève la vieille baguette : touche le repère, au ras de la tête.' },
      { qui: 'Marc', txt: 'Restent deux bois : garde l\'un entier, c\'est la baguette. Coupe l\'autre au-dessus de son deuxième œil, c\'est le courson.' }],
    [{ qui: 'Marc', txt: 'Pareil : la vieille baguette s\'en va, un bois reste entier, l\'autre est coupé à deux yeux.' }],
  ],
  aide: { doigt: 'Pour ranger le sécateur, faites glisser le doigt.', clavier: 'Au clavier : les flèches choisissent le bois et la hauteur, E coupe, Échap range le sécateur.',
    manette: 'À la manette : le stick ou la croix choisissent le bois et la hauteur, A coupe, B range le sécateur.' },
  verdicts: { bien: 'Bien taillé', court: 'Courson trop court', long: 'Courson trop long', sans: 'Il manque le courson', rien: 'Plus de baguette' },
  conseils: {
    court: 'Le courson se coupe juste au-dessus de son deuxième œil.',
    long: 'Deux yeux suffisent sur le courson.',
    sans: 'Garde un courson à deux yeux : c\'est lui qui donnera les bois de l\'an prochain.',
    rien: 'Il fallait garder un des deux bois entier : la baguette, c\'est elle qui portera la récolte.',
  },
  debloque: { qui: 'Marc', txt: 'Tu as le geste. Touche « Finir le rang » : tu vas jusqu\'aux vingt ceps sans t\'arrêter.' },
  // de temps en temps, après un cep bien taillé
  marc: [
    { qui: 'Marc', txt: 'Une baguette, un courson. Le reste, au sol.' },
    { qui: 'Marc', txt: 'On taille l\'hiver, quand la vigne dort.' },
    { qui: 'Marc', txt: 'Le courson, c\'est lui qui donnera les bois de l\'an prochain.' },
    { qui: 'Marc', txt: 'Belle coupe. Nette, sans écraser le bois.' },
    { qui: 'Marc', txt: 'Les baguettes, on les pliera sur le fil plus tard.' },
    { qui: 'Marc', txt: 'Les sarments, je les brûle dans la brouette. Ça réchauffe les doigts.' },
    { qui: 'Le voisin', txt: 'Ça avance, chez vous ! Moi, j\'en ai encore pour des semaines.' },
  ],
  bannieres: { rang: 'Rang taillé', parcelle: 'Parcelle taillée' },
  finParcelle: { qui: 'Marc', txt: 'Toute la parcelle ! Il n\'y a plus qu\'à tirer les bois.' },
  // (n : les ceps taillés dans ce rang ; tot : ce qu'il en faut, vingt ; marc : le reste du rang, c'est lui)
  compte: (n, tot) => `${n} cep${n > 1 ? 's' : ''} sur ${tot}`,
  rangFini: (nom, n, tot, marc) => `${marc ? 'Marc termine le reste. ' : ''}${nom} : ${n} rang${n > 1 ? 's' : ''} sur ${tot}.`,
  parcelleFinie: nom => `${nom} : tous les rangs sont taillés.`,
};

/* Le GPS du téléphone (gps.js, 26/12/2026). Une appli du jeu, pas un produit : ni marque, ni promesse. Les noms des lieux
   qui ne sont pas déjà plus haut (clients, prospects, parcelles, coopérative, imprimerie) : ceux des enseignes et des
   panneaux du monde (monde.js, quartier.js, eglise.js, ecole.js, vieuxbourg.js, hameaux.js). Les distances et l'heure
   d'arrivée sont calculées (l'itinéraire du réseau, la vitesse du véhicule) ; aucun chiffre n'est écrit ici. */
export const GPS = {
  nom: 'GPS', carte: 'La carte du pays', chercher: 'Chercher un lieu', retour: 'Écran d\'accueil du téléphone', voirCarte: 'Revenir à la carte',
  nord: 'N', tout: 'Voir tout le pays, le nord en haut', plus: 'Zoomer', moins: 'Dézoomer', moi: 'Me recentrer', fermer: 'Fermer',
  categories: { tout: 'Tout', domaine: 'Le domaine', client: 'Clients', commerce: 'Commerces', service: 'Services', sante: 'Santé', sport: 'Sport et loisirs', lieu: 'Lieux', quartier: 'Quartiers', vigne: 'Vignes', rue: 'Rues' },
  genres: { domaine: 'Le domaine', client: 'Client de la tournée', commerce: 'Commerce', service: 'Service', sante: 'Santé', sport: 'Sport et loisirs', lieu: 'Lieu', quartier: 'Quartier', vigne: 'Parcelle du domaine', rue: 'Rue', point: 'Point posé sur la carte' },
  noms: {
    maison: 'La maison', chai: 'Le chai', bureau: 'Bureau du chai', hangar: 'Le hangar', aire: 'Aire de remplissage', domaine: 'Le domaine',
    ecole: 'École des Tilleuls', eglise: 'Église Saint-Vincent', gare: 'Gare routière des Varennes', tabac: 'Tabac presse', labo: 'Laboratoire d\'œnologie',
    solumatic: 'Solumatic', chateau: 'Château des Tourelles', caveau: 'Caveau de la coopérative', cuma: 'Hangar de la CUMA',
    bourg: 'Le Bourg', vieuxBourg: 'Le Vieux Bourg', varennes: 'Les Varennes', za: 'ZA des Coteaux', village: 'Le château', grandsChamps: 'Les Grands Champs',
  },
  rues: {
    departementale: 'La départementale', place: 'Rue de la place', presbytere: 'Rue du Presbytère', chantres: 'Venelle des Chantres', cloitre: 'Cour du Cloître',
    clos: 'Ruelle du Clos', chevet: 'Venelle du Chevet', varennes: 'Rue des Varennes', chateau: 'Route du château', coop: 'Route de la coopérative', garenne: 'Route de la Garenne',
  },
  point: 'Point sur la carte', objectif: 'Objectif', balise: 'la balise', aucun: 'Aucun lieu à ce nom.',
  yAller: 'Y aller', arreter: 'Arrêter le guidage', guidage: 'Guidage en cours',
  distance: m => (m < 995 ? `${Math.max(10, Math.round(m / 10) * 10)} m` : `${(Math.round(m / 100) / 10).toLocaleString('fr-FR')} km`),
  parRoute: d => `${d} par la route`,
  modes: { pied: 'à pied', tracteur: 'en tracteur', van: 'en van', voiture: 'en voiture', enjambeur: 'en enjambeur', velo: 'à vélo', car: 'en car', camion: 'en camion', volant: 'au volant' },
  arriveeVers: (h, mode) => `${h} ${mode}`,
  parti: nom => `C'est parti : ${nom}.`, arrete: 'Guidage arrêté.',
  rappel: nom => `GPS : ${nom}`,
  arrive: 'Vous y êtes', finRoute: 'Fin de la route', aPied: (nom, d) => `${nom} : encore ${d} à pied`,
  touche: 'G',
};

// Le domaine au nom du joueur (outils.js : D, lierDomaine) : chaque texte écrit plus haut avec une place du nom (D.nom,
// D.du, D.au...) reçoit le nom, et le reçoit de nouveau quand il change. Un bloc de plus qui nomme le domaine : l'ajouter ici.
lierDomaine([DIALOGUES, VITISOFT, PORTES_ORDI, HABILLAGE, PORTES, RESTAURATEURS, JOURNEES, VRAC, MISE]);

/* Les visiteurs du caveau (travaux.js : la classe Caveau ; 26/12/2026, Teddy : « tu vas faire aussi attention aux redites,
   les questions seront beaucoup plus variées d'un passage à l'autre » et « je vais pouvoir leur faire une vraie facture avec
   la caisse de Vitisoft »). Seize visites, cinquante-deux questions, des demandes, des avis, des mots d'accueil et des
   paniers tirés parmi les moins servis (travaux.js : choisir) : rien ne revient tant que la réserve n'est pas épuisée. Ce
   qui a servi est gardé par le rang de chaque ligne : AJOUTER TOUJOURS À LA FIN d'une liste, ne jamais en retirer.
   À FAIRE RELIRE PAR UN VIGNERON (aucune source écrite consultée ; du métier très classique, sans chiffre réglementaire ni
   dose, rien sur nos applis) :
   - la vigne : taille en hiver, pleurs et débourrement au printemps, fleur à la fin du printemps, véraison l'été, vendange
     vers septembre et octobre ; le gel de printemps abîme les bourgeons ; une jeune vigne met quelques années à donner ; une
     vieille vigne donne souvent moins ; les sarments souvent broyés sur place ;
   - la cave : couleur du rouge par les peaux, jus clair de la plupart des raisins noirs, levures et sucre, lies, soutirage,
     ouillage, marc, moût, assemblage, pressurage du rouge après la fermentation (souvent) ; tanins des peaux et des pépins ;
   - le crémant : seconde fermentation en bouteille, verre épais pour la pression, muselet ;
   - le service : rouge frais mais pas glacé, blanc bien frais, bouteilles couchées au frais et dans le noir, une bouteille
     ouverte gardée quelques jours rebouchée au frais, un magnum vaut deux bouteilles ; blanc sec et huîtres, blanc de Loire
     et chèvre ;
   - le liège vient de l'écorce du chêne-liège ; le tuffeau est la pierre blanche de la Loire ; le chenin, son cépage blanc.
   Les visiteurs, leurs noms, leurs commandes : fictifs. Les vins, les prix et les remises : PORTES (la même caisse). */
export const CAVEAU = {
  // les vins à la dégustation (les identifiants de PORTES.produits) ; verre : la bouteille dessinée
  vins: {
    closBlanc: { verre: 'blanc', servir: 'Servir la Cuvée blanche', nom: 'la Cuvée du Clos, blanc' },
    perrieres: { verre: 'blanc', servir: 'Servir Les Perrières', nom: 'Les Perrières' },
    closRouge: { verre: 'rouge', servir: 'Servir la Cuvée rouge', nom: 'la Cuvée du Clos, rouge' },
    clos2025: { verre: 'rouge', servir: 'Servir le Clos 2025', nom: 'le Clos 2025' },
    cremant: { verre: 'cremant', servir: 'Servir le crémant', nom: 'le Crémant du Clos' },
  },
  // Qui vient (gens : une à trois personnes ; age : jeune, adulte, aine) ; nom : sur la facture ; fiche : '' (déjà venu),
  // nouveau, carte (la carte de fidélité), club ; paie, ticket : ses habitudes ; bonjour : la raison de sa venue
  visites: [
    { nom: 'M. et Mme Castaing', ini: 'MC', coul: '#8e5a2a', gens: [['Mme Castaing', true, 'adulte'], ['M. Castaing', false, 'adulte']], fiche: 'nouveau', paie: 'carte', ticket: 'facturette',
      appels: ['Il y a quelqu\'un ?', 'On a vu le panneau, c\'est ouvert ?'], bonjour: 'On descend chez mes parents pour Noël. On ne va pas arriver les mains vides.', moi: 'Bonjour, bienvenue au domaine ! On goûte d\'abord ?', adieu: 'Mon père va être content. Bonnes fêtes !', noel: true }, // (noel : plus après le 23 décembre, travaux.js)
    { nom: 'Mme Fauvel', ini: 'OF', coul: '#6c4a7a', gens: [['Mme Fauvel', true, 'aine']], fiche: 'carte', paie: 'cheque', ticket: 'facturette',
      appels: ['Youhou ! C\'est encore moi !', 'Prenez votre temps, je suis à la retraite.'], bonjour: 'C\'est mon tour de recevoir le club de bridge. Elles sont difficiles, vous savez.', moi: 'Alors on va choisir avec soin. Installez-vous.', adieu: 'Si elles se plaignent, je garde tout pour moi.' },
    { nom: 'Manon et Clarisse', ini: 'MC', coul: '#c2577a', gens: [['Clarisse', true, 'jeune'], ['Son amie', true, 'jeune']], fiche: 'nouveau', paie: 'sans', ticket: 'mail',
      appels: ['Coucou ! On peut entrer ?', 'C\'est ici, la dégustation ?'], bonjour: 'On pend la crémaillère samedi, et on n\'y connaît rien du tout.', moi: 'Il n\'y a rien à savoir : on goûte, et vous me dites.', adieu: 'Vous nous avez sauvé la soirée. Merci !' },
    { nom: 'Comité des fêtes des Ateliers Vasseur', ini: 'CV', coul: '#2f6a7a', gens: [['Mme Vasseur', true, 'adulte'], ['Un collègue', false, 'jeune'], ['Un autre collègue', false, 'aine']], fiche: 'nouveau', paie: 'cheque', ticket: 'a4',
      appels: ['Bonjour ! On vient pour l\'entreprise.', 'On est trois, ça ira ?'], bonjour: 'On cherche le vin du repas de fin d\'année. Il faut mettre trois services d\'accord.', moi: 'Trois verres, donc. Voyons qui l\'emporte.', adieu: 'Pour une fois, tout le monde est d\'accord.' },
    { nom: 'M. et Mme Delorme', ini: 'JD', coul: '#4d7a5a', gens: [['M. Delorme', false, 'aine'], ['Mme Delorme', true, 'aine']], fiche: 'nouveau', paie: 'especes', ticket: 'facturette',
      appels: ['Le camping-car ne gêne pas, à l\'entrée ?', 'Bonjour ! On visite la région.'], bonjour: 'On fait la Loire en camping-car, l\'hiver, quand il n\'y a personne.', moi: 'Vous avez choisi la bonne saison pour causer.', adieu: 'On trouvera bien une place sous la banquette.' },
    { nom: 'M. Quéméner', ini: 'YQ', coul: '#3b4f7a', gens: [['M. Quéméner', false, 'aine']], fiche: 'carte', paie: 'cheque', ticket: 'facturette',
      appels: ['Hum. Bonjour.', 'Je ne suis pas pressé.'], bonjour: 'Je goûte, je me tais, et après je décide. C\'est ma méthode.', moi: 'Elle est bonne. Je vous laisse le silence.', adieu: 'Bien. À l\'année prochaine.' },
    { nom: 'M. Aubertin', ini: 'LA', coul: '#7a5a2f', gens: [['M. Aubertin', false, 'adulte'], ['Sa fille', true, 'jeune']], fiche: '', paie: 'carte', ticket: 'mail',
      appels: ['On peut goûter, ma fille et moi ?', 'Bonjour ! On vient fêter quelque chose.'], bonjour: 'Elle vient d\'avoir son diplôme. Ça mérite mieux que du mousseux de supermarché.', moi: 'Félicitations ! On va fêter ça comme il faut.', adieu: 'On trinquera à votre santé. Et à la sienne.' },
    { nom: 'Samuel et Inès', ini: 'SI', coul: '#2a7a4d', gens: [['Samuel', false, 'jeune'], ['Inès', true, 'jeune']], fiche: 'nouveau', paie: 'sans', ticket: 'facturette',
      appels: ['On s\'est un peu perdus, en fait.', 'Bonjour ! On peut poser les sacs ?'], bonjour: 'On fait le sentier des vignes à pied. Il nous reste un peu de place dans le sac.', moi: 'Posez tout, réchauffez-vous. Je sors les verres.', adieu: 'Ça va peser, mais ça vaut la montée.' },
    { nom: 'Chorale des Trois Clochers', ini: 'TC', coul: '#8a3f3f', gens: [['La cheffe de chœur', true, 'adulte'], ['Le ténor', false, 'aine'], ['La soprano', true, 'jeune']], fiche: 'nouveau', paie: 'cheque', ticket: 'a4',
      appels: ['La la la... Il y a un bel écho, ici !', 'On vient pour l\'après-concert.'], bonjour: 'On chante dimanche, et il faut de quoi remercier le public après.', moi: 'Après l\'effort, le réconfort. Par quoi on commence ?', adieu: 'On vous dédiera le dernier chant.' },
    { nom: 'Julie et Thibault', ini: 'JT', coul: '#5a5aa0', gens: [['Thibault', false, 'jeune'], ['Julie', true, 'jeune']], fiche: 'nouveau', paie: 'carte', ticket: 'mail',
      appels: ['Euh, bonjour ? On ne dérange pas ?', 'C\'est notre première dégustation.'], bonjour: 'On n\'ose jamais entrer dans un domaine. On a peur de dire une bêtise.', moi: 'Il n\'y a pas de bêtise. J\'aime ou je n\'aime pas, ça suffit.', adieu: 'C\'était bien plus simple qu\'on croyait !' },
    { nom: 'Les frères Montagnac', ini: 'FM', coul: '#7a2f2f', gens: [['L\'aîné Montagnac', false, 'adulte'], ['Le cadet Montagnac', false, 'adulte']], fiche: '', paie: 'especes', ticket: 'facturette',
      appels: ['Dites-lui, vous, que le rouge c\'est mieux !', 'On vient se départager.'], bonjour: 'Mon frère ne jure que par le blanc. Moi, non. Il nous faut un arbitre.', moi: 'Je sers, je n\'arbitre pas. J\'ai des voisins.', adieu: 'On n\'est toujours pas d\'accord. On reviendra.' },
    { nom: 'Mme Le Goaster', ini: 'AG', coul: '#2f4a5a', gens: [['Mme Le Goaster', true, 'adulte']], fiche: 'club', paie: 'carte', ticket: 'mail',
      appels: ['C\'est votre fidèle cliente !', 'J\'ai le coffre vide, exprès.'], bonjour: 'Ma cave me fait de la peine : il n\'y a plus que des étagères.', moi: 'On ne peut pas laisser ça comme ça. Venez.', adieu: 'Voilà des étagères qui vont retrouver le sourire.' },
    { nom: 'M. et Mme Vandamme', ini: 'PV', coul: '#a06a1f', gens: [['Mme Vandamme', true, 'adulte'], ['M. Vandamme', false, 'aine']], fiche: 'nouveau', paie: 'carte', ticket: 'a4',
      appels: ['Bonjour ! Nous venons de Bruges.', 'Nous avons tout notre temps.'], bonjour: 'Nous venons de Belgique. Chez nous on brasse, alors la vigne, ça nous intrigue.', moi: 'Soyez les bienvenus. Entre artisans, on va se comprendre.', adieu: 'La prochaine fois, nous apporterons la bière.' },
    { nom: 'Familles Roussel et Meyran', ini: 'RM', coul: '#5f7a2f', gens: [['Mme Roussel', true, 'aine'], ['M. Meyran', false, 'aine'], ['Le futur marié', false, 'jeune']], fiche: 'nouveau', paie: 'cheque', ticket: 'mail',
      appels: ['Nos enfants se marient !', 'On est venus en délégation.'], bonjour: 'Les deux familles goûtent ensemble pour le mariage. C\'est plus sûr.', moi: 'Et si vous aimez le même, c\'est bon signe.', adieu: 'Premier accord des deux familles. Ça promet !' },
    { nom: 'M. Lacombe', ini: 'GL', coul: '#4a4a4a', gens: [['M. Lacombe', false, 'aine'], ['Son ancienne élève', true, 'adulte']], fiche: '', paie: 'especes', ticket: 'facturette',
      appels: ['J\'ai une liste de questions.', 'On ne vous dérange pas en pleine leçon ?'], bonjour: 'J\'ai enseigné trente ans. Aujourd\'hui, c\'est vous le professeur.', moi: 'Je ferai de mon mieux. Pas d\'interrogation surprise, hein ?', adieu: 'Très bon cours. Et le travail pratique me plaît.' },
    { nom: 'M. Ferrand', ini: 'NF', coul: '#30506a', gens: [['M. Ferrand', false, 'adulte']], fiche: 'nouveau', paie: 'sans', ticket: 'mail',
      appels: ['J\'ai dix minutes, on peut ?', 'Je sors d\'un rendez-vous, je file au suivant.'], bonjour: 'Je suis en avance pour une fois. Je me suis dit : je m\'arrête.', moi: 'Bonne idée. Posez le téléphone, je sers.', adieu: 'Meilleur rendez-vous de la journée. J\'y vais !' },
  ],
  // ce qu'on demande : pour chaque vin, une façon de le dire
  demandes: {
    closBlanc: ['On commencerait bien par la Cuvée du Clos, le blanc.', 'Votre blanc de tous les jours, c\'est la Cuvée du Clos ?', 'Un peu de Cuvée du Clos blanc, pour voir ?', 'La Cuvée blanche, on m\'en a parlé.', 'Je goûterais la Cuvée du Clos, en blanc.', 'Et la Cuvée blanche, elle est ouverte ?', 'Le blanc du Clos, la cuvée, s\'il vous plaît.', 'On essaie la Cuvée du Clos blanc ?', 'Commençons par le commencement : la Cuvée blanche.', 'Un blanc simple, d\'abord : la Cuvée du Clos.'],
    perrieres: ['Les Perrières, c\'est lequel ? On veut bien.', 'Faites-nous goûter Les Perrières.', 'Et ces Perrières, là, sur le tonneau ?', 'On m\'a dit de ne pas rater Les Perrières.', 'Un fond de Perrières, s\'il vous plaît.', 'Le nom me plaît : Les Perrières.', 'On passerait bien aux Perrières.', 'Les Perrières, ça m\'intrigue.', 'Les Perrières, s\'il vous plaît. Juste un fond.', 'Ce sont Les Perrières, là ? Volontiers.'],
    closRouge: ['Et la Cuvée du Clos, en rouge ?', 'Un peu de Cuvée rouge, on peut ?', 'Côté rouge, on commencerait par la Cuvée.', 'La Cuvée du Clos rouge, s\'il vous plaît.', 'La Cuvée rouge, pour un plat du dimanche ?', 'Je tenterais la Cuvée du Clos, le rouge.', 'Votre Cuvée rouge, elle se goûte bien ?', 'On voudrait voir la Cuvée, version rouge.', 'La Cuvée rouge, avant qu\'il fasse nuit !', 'Passez-nous donc la Cuvée du Clos, en rouge.'],
    clos2025: ['Le Clos 2025, c\'est le petit dernier ? On goûte !', 'Et le Clos 2025, qu\'est-ce que ça donne ?', 'On est venus pour le Clos 2025.', 'Un peu de Clos 2025, s\'il en reste.', 'Vous avez sorti le Clos 2025, non ?', 'Le Clos 2025 me fait de l\'œil.', 'Je veux bien le Clos 2025.', 'Et si on passait au Clos 2025 ?', 'Le Clos 2025, on en a entendu parler.', 'Le Clos 2025, juste pour me faire une idée.'],
    cremant: ['On finit par les bulles ?', 'Et le crémant, on peut ?', 'Les bulles, c\'est pour la fin ?', 'Je ne pars pas sans goûter le crémant.', 'Un doigt de crémant, peut-être ?', 'Le Crémant du Clos, maintenant ?', 'Il reste les bulles, je crois.', 'Pour finir, votre crémant.', 'Il paraît que votre crémant vaut le détour.', 'Allez, le crémant, pour le plaisir des yeux.'],
  },
  erreur: ['Ah, je parlais plutôt de {vin}.', 'Pas celui-là : {vin}.', 'On avait dit {vin}, non ?', 'Tout à l\'heure, peut-être. D\'abord {vin}.', 'Je crois que c\'est la bouteille d\'à côté : {vin}.', 'Bien essayé ! Mais c\'était {vin}.'],
  avis: {
    closBlanc: ['Vif, et bien sec. J\'aime beaucoup.', 'Ça réveille ! C\'est très net.', 'Je le vois bien à l\'apéritif.', 'Simple et bon. C\'est rare.', 'De la fraîcheur, du fruit. Oui.', 'On en reprendrait bien.', 'Il est droit, celui-là. Pas de détour.', 'On dirait une pomme bien croquante.', 'Ça donne faim, dites donc.', 'Voilà, un blanc sans chichis.'],
    perrieres: ['Il est plus ample, celui-là.', 'Oh. Il reste longtemps en bouche.', 'Un blanc de table, un vrai.', 'Ça, avec un poisson, je signe.', 'Il a du caractère. Il me plaît.', 'On sent le caillou, non ?', 'Il prend son temps, et il a raison.', 'C\'est rond et frais à la fois.', 'Je le garderais pour un beau repas.', 'Celui-là, je m\'en souviendrai.'],
    closRouge: ['Du fruit, sans lourdeur.', 'Il est souple, il se boit tout seul.', 'Très gourmand. J\'aime.', 'Voilà un rouge de copains.', 'Il ne fait pas de manières. Tant mieux.', 'Avec une volaille, ce sera parfait.', 'Il sent la cerise, je trouve.', 'Rien qui accroche. C\'est doux.', 'Celui-là, je le vois sur un pot-au-feu.', 'Il met de bonne humeur.'],
    clos2025: ['Il est jeune, mais il promet.', 'Quel nez ! On dirait des fruits noirs.', 'Celui-là, j\'en cacherais bien un peu.', 'Il a de la tenue. Bravo.', 'Il ira loin, je crois.', 'Voilà un vin de fête.', 'Il a encore des choses à dire.', 'Il remplit bien la bouche.', 'On sent que vous l\'avez soigné.', 'J\'y reviendrais volontiers.'],
    cremant: ['Fin, les bulles. Bravo.', 'Ça pétille juste ce qu\'il faut.', 'Il va disparaître vite, à la maison.', 'Léger et frais, tout ce que j\'aime.', 'Ça sent la fête.', 'On oublierait presque l\'heure.', 'Ça chatouille le nez !', 'Une vraie petite fête.', 'C\'est vif, et ça file droit.', 'Il ne pèse pas du tout. Très bien.'],
  },
  // le personnage ne boit jamais : une façon de le dire à chaque visite
  moi: ['Moi, je ne goûte pas : je conduis.', 'Je vous accompagne au verre d\'eau.', 'Pas pour moi : le tracteur m\'attend.', 'Je sers, je ne bois pas. C\'est la règle ici.', 'Je vous laisse mon verre, j\'ai la journée à finir.', 'Rien pour moi, merci : je travaille.', 'Le crachoir est là, si vous reprenez la route.', 'Je m\'en tiens à l\'eau du puits.', 'À vous de juger : moi, je reste sobre.', 'Pas de verre pour moi : je garde les idées claires.', 'Je le connais par cœur, je vous laisse goûter.', 'Je ne bois pas au travail. Dites-moi, vous.'],
  // [la question, la bonne réponse, deux mauvaises, ce qu'on répond si c'est juste, si c'est faux]
  questions: [
    ['Le chenin, c\'est un cépage d\'ici ?', 'Oui, le blanc de la Loire', 'Non, il vient de Bordeaux', 'C\'est un cépage rouge', 'Du chenin de Loire, alors. Parfait.', 'Ah ? Je croyais que c\'était le blanc de la Loire.'],
    ['Et en décembre, vous faites quoi, à la vigne ?', 'On taille, la vigne dort', 'On vendange encore', 'Rien avant le printemps', 'Tailler par ce froid ! Chapeau.', 'Tiens, j\'aurais dit qu\'on taillait, l\'hiver.'],
    ['Les bulles du crémant, elles viennent d\'où ?', 'D\'une fermentation en bouteille', 'On ajoute du gaz', 'C\'est le bouchon', 'Toutes seules, dans la bouteille : c\'est beau.', 'Ah bon ? On m\'avait parlé d\'une fermentation en bouteille.'],
    ['Un vin rouge, sa couleur vient d\'où ?', 'De la peau des raisins', 'De la terre rouge', 'D\'un colorant', 'Des peaux ! Voilà pourquoi ça tache.', 'Il me semblait que c\'étaient les peaux.'],
    ['On peut faire un blanc avec des raisins noirs ?', 'Oui, leur jus est souvent clair', 'Non, c\'est impossible', 'Seulement la nuit', 'Je l\'ignorais. C\'est malin.', 'Pourtant, leur jus est clair, je l\'ai vu.'],
    ['À quoi elles servent, vos barriques ?', 'À élever le vin', 'À presser le raisin', 'À laver les bottes', 'Élever du vin : j\'adore l\'expression.', 'Je pensais qu\'on y élevait le vin.'],
    ['Ouiller, ça veut dire quoi, au juste ?', 'Refaire le niveau des barriques', 'Goûter à l\'aveugle', 'Fermer le portail', 'Pour ne pas laisser d\'air. Je comprends.', 'On m\'avait dit que c\'était remplir les barriques.'],
    ['Et soutirer, c\'est quoi ?', 'Séparer le vin de ses lies', 'Ajouter du sucre', 'Étiqueter les bouteilles', 'Le clair d\'un côté, le trouble de l\'autre.', 'Ce n\'est pas plutôt laisser les lies au fond ?'],
    ['Les lies, ce sont des feuilles ?', 'Non, le dépôt au fond de la cuve', 'Oui, les plus petites', 'Non, des cailloux', 'Un dépôt, d\'accord. Ça fait moins rêver.', 'J\'aurais dit un dépôt, moi.'],
    ['Comment le jus devient du vin ?', 'Les levures mangent le sucre', 'On le fait bouillir', 'On y verse de l\'alcool', 'Des levures gourmandes. Comme moi.', 'Je croyais que c\'étaient les levures.'],
    ['Vous vendangez à quel moment ?', 'Vers septembre, octobre', 'En plein hiver', 'Au mois d\'avril', 'On reviendra vous voir à ce moment-là.', 'Ce n\'est pas plutôt à la rentrée ?'],
    ['La vigne fait des fleurs ? Quand ça ?', 'À la fin du printemps', 'À Noël', 'Après les vendanges', 'De toutes petites fleurs, j\'imagine.', 'J\'aurais parié sur la fin du printemps.'],
    ['Les raisins noirs, ils naissent noirs ?', 'Non, ils se colorent l\'été', 'Oui, dès le bourgeon', 'Non, on les peint', 'La véraison ! Je cherchais le mot.', 'On m\'a montré des grappes vertes en juin, pourtant.'],
    ['Tous ces fils, dans les rangs, à quoi ça sert ?', 'À tenir les rameaux', 'À étendre le linge', 'À arrêter les lapins', 'Ça pousse donc si haut !', 'Je pensais que ça tenait la vigne.'],
    ['Que deviennent les bois que vous coupez ?', 'On les broie souvent sur place', 'On en fait des bouchons', 'On les recolle au printemps', 'Rien ne se perd, alors.', 'Mon voisin les broie dans les rangs, lui.'],
    ['Elle se réveille quand, la vigne ?', 'Au printemps, elle débourre', 'Le soir de Noël', 'Une fois vendangée', 'Débourrer. Je le replacerai.', 'Au printemps, comme tout le monde, non ?'],
    ['Une vigne qui pleure, c\'est grave ?', 'Non, c\'est la sève qui remonte', 'Oui, il faut l\'arracher', 'C\'est qu\'elle a trop bu', 'C\'est presque un poème.', 'Je croyais que c\'était la sève du printemps.'],
    ['Un vieux cep, ça donne plus de raisin ?', 'Souvent moins', 'Dix fois plus', 'Seulement les jours pairs', 'Moins, mais meilleur, je suppose.', 'On m\'a toujours dit que les vieux ceps donnaient moins.'],
    ['Le millésime, c\'est l\'année de quoi ?', 'De la récolte', 'De la vente', 'De la fin du bouchon', 'L\'année du raisin, donc.', 'Ce n\'est pas l\'année de la récolte ?'],
    ['Un assemblage, qu\'est-ce que c\'est ?', 'Plusieurs vins qu\'on marie', 'Du vin et de l\'eau', 'Deux bouteilles collées', 'Un mariage réussi, on dirait.', 'J\'aurais dit un mariage de cuves.'],
    ['Pourquoi on fait tourner le verre ?', 'Pour réveiller les arômes', 'Pour le refroidir', 'Pour le rendre plus sucré', 'Et moi qui en mets sur la manche.', 'Je croyais que c\'était pour les arômes.'],
    ['Chez nous, on range les bouteilles où ?', 'Couchées, au frais, dans le noir', 'Debout sur le radiateur', 'Au soleil, à la fenêtre', 'Le placard sous l\'escalier, alors.', 'Et la cave fraîche et sombre, alors ?'],
    ['Pourquoi il faut les coucher ?', 'Le bouchon reste humide', 'Elles prennent moins la pluie', 'Pour gagner en alcool', 'Un bouchon sec, ça fuit. Logique.', 'Ce n\'est pas pour le bouchon ?'],
    ['Le liège, c\'est quel arbre ?', 'Un chêne, son écorce', 'Un sapin de Noël', 'Un vieux cep', 'Son écorce, seulement ? Pratique.', 'Le chêne-liège, il me semble.'],
    ['Votre rouge, on le sert glacé ?', 'Frais, mais pas glacé', 'Avec deux glaçons', 'Tiède, près du feu', 'Une petite heure au frais, noté.', 'Frais sans être glacé, je dirais plutôt.'],
    ['Et le blanc sec, à quelle fraîcheur ?', 'Bien frais, sans le glacer', 'Chauffé doucement', 'Comme le café', 'Comme l\'air d\'aujourd\'hui, quoi.', 'Mon beau-frère le sort du frais, lui.'],
    ['Avec des huîtres, vous ouvrez quoi ?', 'Un blanc sec, c\'est classique', 'Un chocolat chaud', 'Du sirop de menthe', 'Alors il m\'en faut pour le réveillon.', 'Je resterais sur un blanc sec, moi.'],
    ['Et avec un fromage de chèvre ?', 'Un blanc de Loire', 'Surtout pas de vin d\'ici', 'De la grenadine', 'Le pays avec le pays. Évident.', 'Un blanc de Loire, ça irait bien, non ?'],
    ['C\'est quoi, un vin tranquille ?', 'Un vin sans bulles', 'Un vin sans alcool', 'Un vin qui dort debout', 'Tranquille, comme un dimanche.', 'Ce n\'est pas un vin sans bulles ?'],
    ['Un vin sec, c\'est un vin sans eau ?', 'Non, presque sans sucre', 'Oui, on la retire', 'Non, sans bouteille', 'Voilà un mystère de réglé.', 'Je pensais que c\'était une histoire de sucre.'],
    ['Le dépôt d\'une vieille bouteille, c\'est sale ?', 'Non, il vient du vin, avec l\'âge', 'Oui, il faut la jeter', 'C\'est du sable du puits', 'Je verserai doucement, alors.', 'On m\'a dit que c\'était naturel, avec l\'âge.'],
    ['Les tanins, ça vient d\'où ?', 'Des peaux et des pépins', 'De l\'étiquette', 'Du verre', 'C\'est ce qui accroche la langue.', 'Des peaux, non ? Et des pépins.'],
    ['Pourquoi des verres à pied ?', 'La main ne chauffe pas le vin', 'Ils contiennent plus', 'Ils se cassent moins', 'Je le tenais tout faux, alors.', 'Je croyais que c\'était pour ne pas le chauffer.'],
    ['Ce pot, là, c\'est pour quoi ?', 'Le crachoir : on goûte sans avaler', 'Un vase, pour les fleurs', 'La gamelle du chien', 'Très bien, c\'est moi qui conduis.', 'Ça ressemble à un crachoir, pourtant.'],
    ['Le pressoir, il fait quoi exactement ?', 'Il extrait le jus', 'Il plie les cartons', 'Il chauffe la halle', 'Tout en douceur, j\'espère.', 'Il ne sert pas à sortir le jus ?'],
    ['Le rouge, vous le pressez quand ?', 'Après la fermentation, souvent', 'Avant de le cueillir', 'Au moment de le servir', 'Le temps que les peaux travaillent.', 'Il ne fermente pas d\'abord avec ses peaux ?'],
    ['Le gel, ça fait peur à un vigneron ?', 'Oui, au printemps, sur les bourgeons', 'Non, la vigne adore ça', 'Seulement dans les cuves', 'On pense à vous, les nuits d\'avril.', 'J\'ai vu des bougies dans les vignes, au printemps.'],
    ['Un pied de vigne, ça vit longtemps ?', 'Des dizaines d\'années', 'Deux étés', 'Le temps d\'une récolte', 'Certains sont plus vieux que moi !', 'Il y en a de très vieux, je crois.'],
    ['Si je plante une vigne, je récolte demain ?', 'Il faut attendre quelques années', 'Oui, avec de l\'eau', 'Jamais, c\'est interdit', 'Je vais plutôt acheter le vin.', 'Il faut bien quelques années, non ?'],
    ['Le grand tracteur haut sur pattes, c\'est quoi ?', 'Un enjambeur, il passe sur les rangs', 'Une girafe mécanique', 'Un camion de pompiers', 'Il enjambe. Tout est dans le nom.', 'Il ne passe pas au-dessus des rangs ?'],
    ['Cette pierre blanche, sur les murs ?', 'Du tuffeau, la pierre de Loire', 'Du marbre d\'Italie', 'Du plâtre peint', 'Comme les châteaux. Quelle allure.', 'On dirait bien du tuffeau.'],
    ['Pourquoi il fait si frais, au chai ?', 'Le vin aime une fraîcheur stable', 'La porte est cassée', 'Pour garder les fromages', 'Je comprends ce vin. Moi aussi.', 'J\'aurais dit que le vin aimait ça.'],
    ['Une carafe, pour un vin jeune, ça sert ?', 'Oui, ça lui donne de l\'air', 'Oui, ça ôte l\'alcool', 'Non, c\'est pour l\'eau', 'J\'en ai une au grenier, justement.', 'Ça ne l\'aère pas un peu ?'],
    ['Une bouteille ouverte, ça se garde ?', 'Quelques jours, rebouchée au frais', 'Des années, sans bouchon', 'Une minute', 'Chez moi, la question se pose peu.', 'Quelques jours au frais, on m\'a dit.'],
    ['Un magnum, ça fait combien de bouteilles ?', 'Deux', 'Dix', 'Une demie', 'Deux d\'un coup. J\'aime bien.', 'Ce n\'est pas deux bouteilles en une ?'],
    ['« Mis en bouteille au domaine », c\'est-à-dire ?', 'On embouteille ici, chez nous', 'Le verre est soufflé ici', 'On boit sur place', 'Du cep au carton, sans bouger.', 'Je pensais que le vin était embouteillé ici.'],
    ['Le moût, c\'est une maladie ?', 'Non, le jus avant qu\'il fermente', 'Oui, du bouchon', 'Non, un vieux chapeau', 'Drôle de nom pour du jus.', 'Ce n\'est pas le jus de raisin frais ?'],
    ['La grappe, on la cueille avec quoi ?', 'Au sécateur, ou à la machine', 'À la hache', 'On attend qu\'elle tombe', 'Et le dos s\'en souvient, j\'imagine.', 'J\'ai toujours vu des sécateurs, moi.'],
    ['Le marc, c\'est quelqu\'un ?', 'Ce qui reste après le pressoir', 'Un outil de taille', 'Une sorte de cuve', 'Et moi qui voulais lui dire bonjour !', 'Ce ne sont pas les peaux pressées ?'],
    ['La bouteille de crémant est lourde, non ?', 'Le verre tient la pression', 'Elle est plus remplie', 'Le bouchon est en plomb', 'Rassurant, dans le coffre.', 'C\'est peut-être à cause de la pression ?'],
    ['Et ce petit fil de fer, sur le bouchon ?', 'Il l\'empêche de sauter', 'Il donne du goût', 'C\'est une antenne', 'Je viserai loin du lustre.', 'Sans lui, le bouchon sauterait, non ?'],
    ['On goûte le blanc avant le rouge, pourquoi ?', 'Du plus léger au plus corsé', 'Par ordre alphabétique', 'Le blanc s\'évapore', 'Du coup, on est dans le bon ordre.', 'Ce n\'est pas pour finir par le plus corsé ?'],
  ],
  // Ce qu'ils prennent, d'après l'accueil (1 à 3) : [quel vin de la dégustation (0, 1, 2) ou quel produit, combien]
  paniers: {
    1: [[[0, 3]], [[1, 2]], [[2, 2]], [[0, 1], [1, 1]], [[1, 1], [2, 1]], [[0, 2], ['verre', 2]], [[2, 1], ['jus', 1]], [[1, 3]]],
    2: [[[0, 6]], [[1, 6]], [[0, 3], [1, 3]], [[1, 4], [2, 2]], [[2, 6]], [[0, 4], ['confit', 1]], [['coffret', 1], [1, 3]], [[0, 2], [1, 2], [2, 2]], [[2, 3], ['jus', 2]], [[1, 5], ['verre', 2]], [[0, 5], [2, 1]], [['coffret', 2]]],
    3: [[[0, 6], [1, 6]], [[1, 12]], [[0, 6], [2, 3]], [[1, 6], [2, 6]], [[0, 6], [1, 6], [2, 6]], [['coffret', 2], [1, 6]], [[0, 4], [1, 4], [2, 4]], [[1, 6], ['confit', 2], ['verre', 2]], [[0, 12]], [[2, 6], ['coffret', 1]], [[0, 6], ['jus', 3], [2, 2]], [[1, 8], [2, 2]], [[0, 3], [1, 6], [2, 3]], [['coffret', 3]], [[2, 9], ['verre', 4]], [[1, 6], [0, 3], ['jus', 2]]],
  },
  // la commande, dite : le début, les produits (un, plusieurs), le règlement, la facture
  commande: {
    debut: { 1: ['Ce sera un petit achat aujourd\'hui : {l}.', 'On va rester raisonnables : {l}.', 'Juste de quoi goûter à la maison : {l}.', 'Pour commencer : {l}.'],
      2: ['On vous prend {l}.', 'C\'est décidé : {l}.', 'Alors, pour nous : {l}.', 'Mettez-nous {l}.', 'On repart avec {l}.', 'Je note, vous notez : {l}.'],
      3: ['On s\'est laissé convaincre : {l}.', 'Tout était bon. Alors : {l}.', 'Sortez les cartons ! {L}.', 'On ne va pas se priver : {l}.', 'Vous nous avez gâtés. On prend {l}.', 'Le coffre est grand : {l}.', 'Bon, on se lance : {l}.', 'Vous l\'avez bien mérité : {l}.', 'Faites de la place dans le chai : {l}.', 'Allez, les grands moyens : {l}.'] },
    produits: { closBlanc: ['une Cuvée du Clos blanc', 'Cuvée du Clos blanc'], perrieres: ['une bouteille des Perrières', 'Perrières'], closRouge: ['une Cuvée du Clos rouge', 'Cuvée du Clos rouge'], clos2025: ['un Clos 2025', 'Clos 2025'],
      cremant: ['un Crémant du Clos', 'Crémant du Clos'], coffret: ['un coffret de Noël', 'coffrets de Noël'], jus: ['un jus de raisin', 'jus de raisin'], confit: ['un confit de vin rouge', 'confits de vin rouge'], verre: ['un verre gravé', 'verres gravés'] },
    nombres: ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze'],
    fiche: { nouveau: 'C\'est la première fois.', carte: 'J\'ai la carte de fidélité.', club: 'Je suis du Club des amis du Clos.' },
    paie: { carte: 'Par carte', sans: 'Sans contact', cheque: 'Par chèque', especes: e => `En espèces, voilà ${e} €` },
    ticket: { facturette: 'avec un ticket papier.', mail: 'et la facture par mail.', a4: 'avec une facture A4.' },
  },
  // après la commande : on passe au bureau
  auBureau: ['Très bien. Je passe au bureau faire la facture.', 'C\'est noté. Une minute, je fais la facture au bureau.', 'Parfait. La caisse est au bureau, je reviens.', 'Je vous prépare ça. La facture d\'abord, au bureau.', 'Entendu. Je l\'encaisse au bureau, juste là.', 'Merci ! Le temps de passer en caisse, au bureau.'],
  consigne: 'Au portable du bureau du chai : Vitisoft, puis « Caisse » dans le menu de gauche.',
  etiquette: 'Redemander la commande', balise: 'Le bureau : la facture des visiteurs',
  attente: ['On est bien, ici.', 'Prenez votre temps.', 'On regarde les vignes, ne vous en faites pas.', 'Joli, ce domaine.', 'On vous attend ici.', 'Il est à vous, le chien ?'],
  presse: 'Il va falloir qu\'on y aille, nous.',
  parti: { avant: 'On repassera, il y a du travail ici !', caisse: 'On ne peut plus attendre. On reviendra, promis !' },
  annulee: [{ txt: 'Les visiteurs sont repartis avant la facture. D\'autres passeront.' }],
  merci: ['Merci ! Vos cartons sont prêts.', 'Voilà votre facture. Merci de votre visite !', 'Tout est là. Merci, et bonne route !', 'Merci beaucoup. Revenez quand vous voulez.', 'C\'est réglé. À bientôt au domaine !', 'Merci à vous. Attention à la marche.'],
  leve: 'La facture est faite, la vente est comptée. Levez-vous du portable : ils repartent avec leur vin.',
  penseBete: { titre: 'Les visiteurs du caveau', ligne: nom => `La facture : ${nom}` },
  menu: 'La facture des visiteurs : dans le menu, Factures, touchez « Caisse ».',
  menuJourJ: 'Les clients arrivent : dans le menu, Factures, touchez « Caisse ».',
  menuDegust: 'La facture de dégustation : dans le menu, Factures, touchez « Caisse ».',
  rang: 'Au caveau',
  attendent: 'Personne au comptoir : la caisse est prête.',
  fin: (b, n, e) => `${b} bouteille${b > 1 ? 's' : ''} de vin, facture ${n} : ${e} hors taxe.`,
};

/* Les travaux du domaine (travaux.js), des missions annexes (27/12/2026 ; Teddy : « des missions annexes liées au métier
   de vigneron »). Ce qui est dit du métier reste très classique et attend la relecture d'un vigneron (aucune source écrite
   n'a été consultée) :
   - l'ouillage : le vin s'évapore à travers le bois, on refait le niveau des barriques avec le même vin, jusqu'au ras de la
     bonde, pour ne pas laisser d'air au-dessus du vin ; on rebouche ;
   - le soutirage : on transvase le vin clair d'une cuve à l'autre et on laisse les lies au fond ; on arrête la pompe quand
     le vin se trouble au regard du tuyau ;
   - le palissage : l'hiver, on remplace les piquets cassés, on agrafe les fils, on les retend ;
   - le matériel se lave sur l'aire, l'eau part à la grille ;
   - au caveau : la liste est en tête du bloc CAVEAU, juste au-dessus ;
   - les colis de Noël partent par un point relais (le tabac-presse des Varennes : fictif).
   Ni dose, ni chiffre réglementaire, ni date ; rien n'y est dit de nos applis. Les prix sont ceux du caveau (PORTES_OUVERTES :
   12, 11 et 14 € TTC la bouteille), les ventes du jour comptées hors taxe. */
export const TRAVAUX_DOMAINE = {
  titre: 'Travaux du domaine',
  prix: { rouge: 12, blanc: 11, cremant: 14 },
  vins: { blanc: 'Le blanc', rouge: 'Le rouge', cremant: 'Le crémant' },
  liste: [
    { id: 'ouillage', ini: 'OU', nom: 'L\'ouillage', ou: 'Au chai, devant les barriques', texte: 'Refaire le niveau de cinq barriques, au ras de la bonde.', lieu: 'Le chai : les barriques' },
    { id: 'soutirage', ini: 'SO', nom: 'Le soutirage', ou: 'Au chai, à la pompe', texte: 'Passer le vin clair d\'une cuve à l\'autre et laisser les lies au fond.', lieu: 'Le chai : la pompe' },
    { id: 'palissage', ini: 'PA', nom: 'Le palissage à réparer', ou: 'Aux Perrières, le rang au ruban rouge et blanc', texte: 'Remplacer trois piquets cassés, y agrafer les fils, puis retendre au bout du rang.', lieu: 'Les Perrières : le palissage' },
    { id: 'lavage', ini: 'TR', nom: 'Le tracteur à laver', ou: 'Sur l\'aire, au fond de la cour', texte: 'Amener le tracteur sur l\'aire et le passer au jet.', lieu: 'L\'aire de lavage' },
    { id: 'caveau', ini: 'VI', nom: 'Des visiteurs au caveau', ou: 'Au tonneau, devant le bureau du chai', texte: 'Faire goûter trois vins, répondre aux questions, puis faire la facture à la caisse de Vitisoft, au bureau.', lieu: 'Le tonneau de dégustation' },
    { id: 'colis', ini: 'CO', nom: 'Les colis de Noël', ou: 'Au chai, puis au tabac-presse des Varennes', texte: 'Préparer trois colis, les charger dans le van, les déposer au point relais.', lieu: 'Le chai : les colis de Noël' },
  ],
  // le tableau, sur la façade du chai, à côté de la porte du bureau
  tableau: {
    etiquette: 'Lire le tableau', lieu: 'Le tableau des travaux',
    sous: 'Rien d\'obligé. Ajoute à ta journée ce que tu veux faire : tu le retrouveras dans Le bureau.',
    ajouter: 'Ajouter à ma journée', mis: 'Dans ma journée', demain: 'Fait. À refaire demain, si tu veux.', fermer: 'Fermer',
    ou: 'Où', quand: 'Quand', fait: 'Bilan',
    marc: [{ qui: 'Marc', txt: 'J\'ai noté ce qu\'il y a à faire au tableau. Rien ne presse : quand tu as un moment.' }],
    // (01/01/2027) la taille, une septième fiche sans bouton : où en est chaque parcelle (travaux.js : ficheTaille)
    taille: { nom: 'La taille d\'hiver', texte: 'Quand tu passes dans un rang, sors le sécateur : « Tailler la vigne », sur un cep.', ou: 'Dans les parcelles du domaine',
      rangs: (n, tot) => (n >= tot ? `Les ${tot} rangs sont taillés` : `${n} rang${n > 1 ? 's' : ''} sur ${tot}`), etats: { faire: 'Pas commencée', cours: 'En cours', fait: 'Finie' } },
    rien: [{ qui: 'Marc', txt: 'Tout est fait pour aujourd\'hui. On verra demain.' }],
  },
  etiquettes: {
    ouillage: 'Ouiller les barriques', soutirage: 'Soutirer la cuve', palissage: 'Réparer le palissage', lavage: 'Laver le tracteur', caveau: 'Accueillir les visiteurs',
    colis: 'Préparer les colis', charger: 'Charger les colis dans le van', deposer: 'Déposer les colis',
  },
  balise: (nom, d) => `${nom} · ${d} m`,
  // le tableau et Le bureau (Ma journée) : où en est un travail
  etats: { faire: 'À faire', cours: 'En cours', fait: 'Fait aujourd\'hui' },
  fois: n => (n > 1 ? `Fait ${n} fois` : 'Fait une fois'),
  yAller: 'Y aller',
  mieux: n => `Meilleur bilan : ${n} étoile${n > 1 ? 's' : ''} sur 3`,
  // les travaux ajoutés à sa journée, dans Le bureau ; etapes, ous : ce qu'il reste à faire et où, pour un travail en
  // plusieurs temps (les colis : 1, prêts au chai ; 2, dans le van)
  bureau: {
    titre: 'Au domaine', vide: 'Rien d\'ajouté. Les travaux du moment sont au tableau, sur la façade du chai.', retirer: 'Retirer',
    faits: (n, t) => `${n} sur ${t}`,
    etapes: { colis: [null, 'Les trois colis sont prêts : les charger dans le van.', 'Les colis sont dans le van : les déposer au point relais.'],
      caveau: [null, 'Ils ont choisi : faire leur facture à la caisse de Vitisoft.'] },
    ous: { colis: [null, 'Au chai, devant la grande porte', 'Le tabac-presse des Varennes'], caveau: [null, 'Au bureau du chai'] },
  },
  heures: 'De 7 h 30 à 18 h 30', heuresCaveau: 'De 10 h à 18 h', ferie: 'Jour férié : personne au caveau aujourd\'hui',
  quitter: { doigt: 'Pour arrêter, faites glisser le doigt.', clavier: 'Les flèches choisissent, E valide, Échap arrête.', manette: 'Le stick choisit, A valide, B arrête.' },
  banniere: 'Travail fait',
  bilan: { 3: 'Du beau travail, sans une faute.', 2: 'C\'est fait, et bien fait.', 1: 'C\'est fait. La main viendra.' },
  suite: [
    { qui: 'Marc', txt: 'Une chose de faite. Le reste est au tableau.' },
    { qui: 'Marc', txt: 'Merci. Je te laisse choisir la suite au tableau.' },
  ],
  tout: [{ qui: 'Marc', txt: 'Tout le tableau y est passé. Le domaine tourne rond.' }],
  ouillage: {
    debut: [{ qui: 'Marc', txt: 'Le vin s\'évapore à travers le bois : on refait le niveau, au ras de la bonde, pour ne pas laisser d\'air.' }, { qui: 'Marc', txt: 'Ôte la bonde, verse, et arrête quand le vin arrive au ras.' }],
    oter: 'Ôter la bonde', verser: 'Verser', stop: 'Arrêter', jauge: 'Le niveau dans la barrique',
    compte: (i, n) => `Barrique ${i} sur ${n}`,
    verdicts: { bien: 'Au ras', bas: 'Pas assez', trop: 'Ça déborde' },
    conseils: { bas: 'Il reste de l\'air sous la bonde : verse jusqu\'au ras.', trop: 'Arrête juste avant le bord : le vin perdu ne revient pas.' },
    marc: [{ qui: 'Marc', txt: 'La part des anges. On la leur rend, barrique après barrique.' }],
    fin: (b, n) => `${b} barrique${b > 1 ? 's' : ''} sur ${n} au ras de la bonde.`,
  },
  soutirage: {
    debut: [{ qui: 'Marc', txt: 'Soutirer, c\'est passer le vin clair dans une autre cuve et laisser les lies au fond.' }, { qui: 'Marc', txt: 'Branche le tuyau, ouvre la vanne, lance la pompe. Regarde le vin passer : dès qu\'il se trouble, arrête.' }],
    brancher: 'Brancher le tuyau', ouvrir: 'Ouvrir la vanne', lancer: 'Lancer la pompe', stop: 'Arrêter la pompe', fermer: 'Fermer la vanne',
    jauge: 'Le vin au regard du tuyau', clair: 'clair', trouble: 'trouble',
    verdicts: { bien: 'Clair, sans les lies', tot: 'Arrêté trop tôt', tard: 'Des lies sont passées' },
    conseils: { tot: 'Il restait du vin clair au-dessus des lies : attends que le vin se trouble au regard.', tard: 'Dès que le vin se trouble, on coupe : les lies restent au fond.' },
    marc: [{ qui: 'Marc', txt: 'Le clair d\'un côté, les lies de l\'autre. La cuve, je la rince.' }],
    fin: { bien: 'Le vin est passé clair, les lies sont restées au fond.', tot: 'Le vin est passé, mais il en reste sur les lies.', tard: 'Le vin est passé, avec un peu de lies.' },
  },
  palissage: {
    titre: 'Réparer le palissage',
    debut: [{ qui: 'Marc', txt: 'Trois piquets cassés à remplacer, un par un. Puis le fil à retendre au bout du rang.' }],
    // en haut de l'écran : l'étape (trois piquets, puis le fil), et ce qu'il faut faire maintenant
    etape: (k, n) => (k < n ? `Palissage : piquet ${k + 1} sur ${n}` : 'Palissage : le fil, pour finir'),
    va: 'On va au piquet cassé.', vaT: 'On va au bout du rang.',
    planter: n => (n > 0 ? `Enfonce le piquet neuf : encore ${n} coup${n > 1 ? 's' : ''}.` : 'Le piquet est enfoncé.'),
    agrafes: ['Agrafe le fil du haut.', 'Agrafe le fil du bas.'],
    fait: (k, n) => (k < n ? 'Ce piquet est réparé. Au suivant.' : 'Les trois piquets sont réparés.'),
    tendre: 'Retends le fil, cran par cran, jusqu\'au vert.', assez: 'Il est dans le vert : « C\'est tendu ».', fini: 'Fini. Les trois piquets tiennent, le fil est tendu.',
    frapper: 'Frapper', agrafer: ['Agrafer le fil du haut', 'Agrafer le fil du bas'], cran: 'Un cran', bon: 'C\'est tendu',
    jaugeMasse: 'Frappe quand la barre est dans le vert', jaugeFil: 'La tension du fil',
    verdicts: { bien: 'Bien planté', travers: 'Planté, de travers', tendu: 'Bien tendu', trop: 'Trop tendu' },
    conseils: { travers: 'Attends que la masse soit en haut : le coup porte droit.', trop: 'Trop tendu, le fil tire sur le piquet de tête.' },
    marc: [{ qui: 'Marc', txt: 'Au printemps, les rameaux s\'y accrocheront. Autant que ça tienne.' }],
    fin: (b, n) => `${b} piquet${b > 1 ? 's' : ''} sur ${n} bien droit${b > 1 ? 's' : ''}, les fils agrafés et retendus.`,
  },
  lavage: {
    debut: [{ qui: 'Marc', txt: 'La boue des vignes, on la laisse sur l\'aire : l\'eau part à la grille.' }, { qui: 'Marc', txt: 'Touche la boue pour y porter le jet.' }],
    ou: [{ qui: 'Marc', txt: 'Le tracteur se lave ici, sur l\'aire : amène-le entre les deux murets.' }],
    attele: [{ qui: 'Marc', txt: 'Dételle d\'abord : on lave le tracteur seul.' }],
    charge: [{ qui: 'Marc', txt: 'Décharge d\'abord les cartons : le jet et le carton ne font pas bon ménage.' }],
    jet: 'Passer le jet',
    compte: (i, n) => `Boue : ${i} sur ${n}`,
    marc: [{ qui: 'Marc', txt: 'On le reconnaît, maintenant. Il est orange, en fait.' }],
    fin: 'Le tracteur est propre, la boue est partie à la grille.',
  },
  colis: {
    debut: [{ qui: 'Marc', txt: 'Trois clients ont commandé un colis de Noël. Chaque colis : trois bouteilles, celles du bon.' }, { qui: 'Marc', txt: 'Touche les bouteilles du bon, une par une.' }],
    // (31/12/2026 : c'étaient chaque jour les trois mêmes ; douze clients et douze bons, par lots de trois, un lot par jour
    // (travaux.js : lot), jamais le même deux jours de suite. Des noms inventés. Chaque lot compte trois rouges, trois blancs,
    // trois crémants : la vente reste la même, 92,50 € hors taxe.)
    clients: ['Mme Roux, à Nantes', 'M. Besnard, à Lille', 'Les Dupré, à Lyon',
      'M. Caron, à Rennes', 'Mme Vidal, à Toulouse', 'Les Marchand, à Strasbourg',
      'Mme Perrin, à Bordeaux', 'M. Lemoine, à Dijon', 'Les Guillot, à Brest',
      'Mme Faure, à Clermont-Ferrand', 'M. Renaud, à Reims', 'Les Barbier, à Annecy'],
    bons: [['rouge', 'rouge', 'blanc'], ['rouge', 'blanc', 'cremant'], ['cremant', 'cremant', 'blanc'],
      ['rouge', 'rouge', 'rouge'], ['blanc', 'blanc', 'cremant'], ['cremant', 'cremant', 'blanc'],
      ['rouge', 'rouge', 'cremant'], ['blanc', 'blanc', 'cremant'], ['rouge', 'blanc', 'cremant'],
      ['rouge', 'cremant', 'cremant'], ['rouge', 'rouge', 'blanc'], ['blanc', 'blanc', 'cremant']],
    mots: { rouge: ['rouge', 'rouges'], blanc: ['blanc', 'blancs'], cremant: ['crémant', 'crémants'] },
    bouteilles: { rouge: 'Un rouge', blanc: 'Un blanc', cremant: 'Un crémant' },
    bon: (qui, liste) => `${qui} : ${liste}`,
    erreur: 'Pas celle-là : relis le bon.',
    ferme: 'Colis fermé',
    prets: [{ qui: 'Marc', txt: 'Les trois colis sont prêts. Approche le van de la porte du chai pour les charger.' }],
    vanLoin: [{ qui: 'Marc', txt: 'Le van est trop loin : gare-le devant la porte du chai.' }],
    charges: [{ txt: 'Les colis sont dans le van. Le point relais est au tabac-presse des Varennes.' }],
    vanLoinRelais: [{ qui: 'Marc', txt: 'Les colis sont dans le van : gare-le devant le tabac-presse.' }],
    ferme2: [{ txt: 'Le tabac-presse est fermé. Les colis attendront dans le van.' }],
    depot: [{ qui: 'Le buraliste', txt: 'Trois colis pour le transporteur ? Posez-les là, il passe ce soir.' }, { qui: 'Vous', txt: 'Merci. Ils seront sous le sapin à temps.' }],
    fin: e => `Trois colis partis : ${e} hors taxe.`,
    // (31/12/2026) Noël passé (à partir du 24 décembre) : les mêmes colis, sans Noël ni sapin
    apres: { nom: 'Les colis à expédier', lieu: 'Le chai : les colis à expédier',
      debut: [{ qui: 'Marc', txt: 'Trois clients ont commandé un colis. Chaque colis : trois bouteilles, celles du bon.' }, { qui: 'Marc', txt: 'Touche les bouteilles du bon, une par une.' }],
      depot: [{ qui: 'Le buraliste', txt: 'Trois colis pour le transporteur ? Posez-les là, il passe ce soir.' }, { qui: 'Vous', txt: 'Merci. Bonne fin de journée.' }] },
  },
};

/* Les Caves du domaine (souterrain.js ; 27/12/2026). Tout est inventé : les gens, la fête, le petit train. Les tableaux
   du petit train (28/12/2026, Teddy : « l'histoire des caves de tuffeau de la Loire et de la fabrication du vin »), leurs sources,
   lues le 28/12/2026. Le tuffeau, une craie du Turonien, il y a environ 90 millions d'années, une mer peu profonde, de minuscules
   algues : DREAL Centre-Val de Loire (37-58, Sainte-Radegonde à Chinon) et Wikipédia (« Tuffeau »). Extrait dès l'époque
   gallo-romaine ; Chambord, Chinon, Azay-le-Rideau : Wikipédia. Les gabares, les habitations, les caves à vin et les champignons
   dans les carrières vides : Parc naturel régional Loire-Anjou-Touraine. Le vin : des gestes, sans dose ni durée, à faire
   relire par un vigneron. Sur l'élevage, deux chiffres seulement, avec leur source (27/12/2026) : « autour de 12 degrés » (ackerman.fr et langlois-cremantdeloire.fr, la
   visite de leurs caves de tuffeau) ; « neuf mois au moins » sur lattes (INAO, Crémant de Loire). La Champagne, dans la craie :
   ruinart.com. Aucun chiffre d'hygrométrie : les sources ne s'accordent pas. Le personnage du joueur ne boit pas : on le salue, on lui raconte. */
export const SOUTERRAIN = {
  nom: 'Les Caves du domaine',
  enseignes: { depot: ['Le dépôt'], fetes: ['La salle des fêtes'], gare: ['Le train des carriers', 'visite des galeries'], chais: ['Les chais'], sortie: ['Sortie', 'le quai'], bar: ['Le comptoir'], futs: ['Le chai d\'élevage'], tirage: ['La cave des bouteilles'], atelier: ['L\'atelier'] },
  ardoises: [['Les rouges', 'chacun son temps'], ['Les blancs', 'au frais, au noir'], ['Le crémant', 'sur lattes, avec ses levures'], ['Clos', 'à habiller'], ['Magnums', 'ne pas empiler'], ['Rosé', 'à goûter au printemps'], ['Vieux lots', 'demander à Basile'], ['Foudres', 'on écoute, on attend']],
  tableaux: [
    { titre: 'La taille', lignes: ['Le carrier suit le banc de pierre.', 'Au pic, il dégage le bloc,', 'une saignée après l\'autre.', 'Les traces au mur sont les siennes.'] },
    { titre: 'La grande carrière', lignes: ['On laissait des piliers', 'pour porter le coteau.', 'Le reste partait en blocs,', 'pour les murs du village.'] },
    { titre: 'Le puits d\'eau', lignes: ['L\'eau passe la roche', 'goutte après goutte.', 'On remplissait les seaux ici,', 'hommes et chevaux ensemble.'] },
    { titre: 'D\'abord, une mer', lignes: ['Il y a environ 90 millions d\'années,', 'une mer peu profonde, ici même.', 'De minuscules algues s\'y déposent :', 'elles deviendront le tuffeau.'] },
    { titre: 'Les gabares', lignes: ['Les blocs descendaient à la Loire,', 'puis voyageaient en gabare.', 'Chambord, Chinon, Azay-le-Rideau :', 'des murs de tuffeau.'] },
    { titre: 'Habiter la roche', lignes: ['La carrière vide a servi encore :', 'des maisons, des caves à vin,', 'des champignonnières.', 'Même fraîcheur, hiver comme été.'] },
    { titre: 'La vendange', lignes: ['Le raisin arrive, on le trie.', 'Pour un blanc, on presse aussitôt.', 'Pour un rouge, le jus reste', 'avec les peaux : elles le colorent.'] },
    { titre: 'La fermentation', lignes: ['Les levures mangent le sucre :', 'il devient alcool, un gaz s\'échappe.', 'Dans un rouge, on enfonce les peaux', 'qui remontent : c\'est le pigeage.'] },
    { titre: 'L\'élevage', lignes: ['Le vin se repose et se précise,', 'en cuve, en fût, puis en bouteille.', 'Un fût se garde plein à la bonde :', 'remettre du vin, c\'est ouiller.'] },
    { titre: 'La bulle', lignes: ['Le crémant fermente deux fois :', 'la seconde, dans sa bouteille.', 'Neuf mois au moins sur lattes,', 'puis on le tourne sur les pupitres.'] },
  ],
  elevage: { titre: 'L\'élevage en bouteille', lignes: ['Autour de 12 degrés, été comme hiver.', 'L\'air humide : des bouchons souples.', 'Le noir et le calme font le reste.', 'Rouges et blancs : chacun son temps.', 'Le crémant : sur lattes, avec ses levures,', 'neuf mois au moins.'] },
  horaires: ['Le petit train', 'à toute heure, tous les jours', 'les galeries, en train seulement'],
  vestiaire: 'Vestiaire',
  etiquettes: { parler: 'Parler', monter: 'Monter dans le petit train', danser: 'Danser', ouvrir: 'Ouvrir le portail', fermer: 'Fermer le portail' },
  grille: [{ txt: 'Au-delà de la grille, la visite se fait en petit train. On monte à quai.' }],
  gens: {
    gardien: { nom: 'Basile', dit: ['Bienvenue aux Caves. Le vin dort, on parle doucement.', 'Ici, les bouteilles finissent de s\'élever. La roche garde autour de 12 degrés toute l\'année : pas de coup de chaud, pas de coup de froid.', 'L\'air est humide, et c\'est voulu : un bouchon qui sèche laisse passer l\'air. L\'étiquette, elle, attendra la sortie.', 'En Loire, beaucoup de domaines élèvent leurs bouteilles sous le coteau. En Champagne, c\'est dans la craie. Même idée.', 'Tout ce qui sort est noté, tout ce qui entre aussi. Au crayon.', 'Le tour de l\'îlot se fait toujours dans le même sens. Même en tracteur.', 'Vous entendez ? Rien. C\'est bon signe.'] },
    caviste: { nom: 'La caviste', dit: ['Le crémant repose sur ses lattes, avec ses levures, neuf mois au moins. C\'est là que la bulle se fait fine.', 'Un rouge se fond, un blanc s\'ouvre. Pas au même rythme : chaque cuvée a son coin, et son ardoise.', 'Je passe voir les barriques. Elles ne répondent pas, mais elles écoutent.', 'Un fût, ça se remplit jusqu\'à la bonde. Toujours.', 'Les foudres du fond sont plus vieux que nous deux réunis.'] },
    accueil: { nom: 'Nadège', dit: ['Bonjour ! Le petit train est à quai, montez quand vous voulez.', 'Gardez les bras dans la voiture, la roche ne se pousse pas.', 'Il part à toute heure. Les galeries, c\'est en train ou pas du tout.', 'Le vendredi et le samedi soir, on danse dans la grande salle.'] },
    ouilleur: { nom: 'Germain', dit: ['J\'ouille. Le vin s\'évapore un peu à travers le bois : je remets ce qui manque, jusqu\'à la bonde.', 'Un fût mal rempli, c\'est de l\'air dedans. Et l\'air, le vin n\'aime pas.', 'Chaque ardoise dit le lot. On n\'en déplace pas une.'] },
    maitre: { nom: 'Solène', dit: ['Je passe rang par rang. On goûte, on recrache, on note.', 'Le bois, il faut qu\'on le sente à peine.', 'Les jarres, au fond : de la terre cuite, pas de goût de bois.'] },
    remueuse: { nom: 'Odile', dit: ['Un petit tour, un peu plus penchée : le dépôt descend vers le bouchon.', 'Ne touchez pas aux pupitres, je sais où j\'en suis !', 'Le crémant attend sur lattes, puis il passe par mes mains.'] },
    laveur: { nom: 'Yann', dit: ['Un fût se rince à l\'eau chaude, puis il s\'égoutte. Attention, ça glisse.', 'Celui-là a déjà bien servi. On l\'écoute, on le sent, et il repart.'] },
    mireuse: { nom: 'Agathe', dit: ['Je mire : la bouteille devant la lumière. Le vin doit être net.', 'Les étiquettes, c\'est à la fin. Ici, on vérifie.'] },
    cariste: { nom: 'Rachid', dit: ['Restez sur le côté, je passe !'] },
    quai: { nom: 'Moussa', dit: ['Attention au chariot, reculez un peu !'] },
    livreur1: { nom: 'Fabien', dit: ['Je passe tout doucement, serrez-vous !', 'Ça descend du domaine, ça remonte au domaine. Toute la journée.', 'On me charge, et je repars. Le quai ne reste jamais vide longtemps.'] },
    livreur2: { nom: 'Maëlle', dit: ['Pardon, j\'ai une remorque derrière moi !', 'Les fûts, on les cale sur leur berceau : ça ne roule pas.', 'Bouteilles à l\'aller, fûts au retour. Ou l\'inverse.'] },
    guide: { nom: 'Zélie', dit: ['Je raconte, vous regardez : on fait équipe.', 'Au puits, ouvrez l\'œil : les carriers écrivaient sur les murs.'] },
    conducteur: { nom: 'Léonce', dit: ['Elle démarre au premier coup. Enfin, au deuxième.'] },
    bar: { nom: 'Au comptoir', dit: ['Jus de raisin du domaine pour ceux qui conduisent !', 'La grande salle, c\'est mon salon.'] },
    fete: ['Quelle salle !', 'On ne sent même pas passer l\'hiver.', 'Encore une danse et je m\'assois.', 'Vous avez vu la voûte ?', 'On danse sous le coteau, c\'est fou.'],
    visiteurs: ['Tout ça, à la main ?', 'On se croirait dans une église.', 'Il fait bon, ici.', 'Tu as vu la petite locomotive ?'],
  },
  tour: {
    depart: [{ qui: 'Zélie', txt: 'Bienvenue à bord ! On suit la voie des carriers, celle qui sortait la pierre.' }],
    taille: [{ qui: 'Zélie', txt: 'Ici, la taille. Regardez les traces de pic : chaque trait est un coup donné à la main.' }],
    carriere: [{ qui: 'Zélie', txt: 'Et voilà la grande carrière. La pierre est partie bâtir des maisons ; il est resté ce silence.' }],
    puits: [{ qui: 'Zélie', txt: 'Le puits d\'eau. Elle traverse le coteau, goutte à goutte. Les carriers gravaient des signes tout autour.' }],
    mer: [{ qui: 'Zélie', txt: 'Tout commence sous l\'eau. Il y a environ 90 millions d\'années, une mer peu profonde. Ce qui se dépose au fond deviendra le tuffeau.' }],
    gabare: [{ qui: 'Zélie', txt: 'Une pierre tendre, claire, facile à tailler. On la charge sur les gabares, et la Loire la mène aux chantiers : Chambord, Chinon, Azay-le-Rideau.' }],
    abri: [{ qui: 'Zélie', txt: 'La pierre partie, il reste le creux. On y habite, on y cultive des champignons, et surtout, on y met le vin.' }],
    pressoir: [{ qui: 'Zélie', txt: 'Le vin, justement. À la vendange, le blanc passe tout de suite au pressoir. Le rouge, lui, garde ses peaux.' }],
    cuvier: [{ qui: 'Zélie', txt: 'La fermentation : les levures mangent le sucre, il devient alcool, et ça bulle. Lui, il enfonce les peaux. C\'est le pigeage.' }],
    eleve: [{ qui: 'Zélie', txt: 'Puis on attend. En cuve, en fût, en bouteille. Un fût se remplit jusqu\'à la bonde : c\'est l\'ouillage.' }],
    lattes: [{ qui: 'Zélie', txt: 'Et la bulle ? Le crémant fermente une seconde fois, dans sa bouteille. Neuf mois au moins sur lattes, puis on le tourne.' }],
    fin: [{ qui: 'Zélie', txt: 'Terminus ! Attention à la marche, et bon retour au jour.' }],
  },
};

/* La galerie secrète (galerie.js), une quête annexe : une légende inventée du domaine, sans date. */
export const GALERIE = {
  titre: 'La galerie murée', sous: 'Rive sud, quai des Troglodytes',
  signes: { marteau: 'le marteau', goutte: 'la goutte', grappe: 'la grappe', soleil: 'le soleil' },
  etiquettes: { mur: 'Regarder le mur', pousser: s => `Pousser ${s}`, entrer: 'Entrer dans la galerie', sortir: 'Ressortir', lire: 'Lire la pierre', anneau: 'Tirer l\'anneau', chandelle: 'Allumer la chandelle', poser: 'Poser votre bouteille', noms: 'Lire les noms' },
  basile: [{ qui: 'Basile', txt: 'Sur le vieux plan, il y a une galerie de trop. Personne ne sait où elle mène.' }, { qui: 'Basile', txt: 'Son entrée est murée, tout à l\'est du quai. Quatre pierres dépassent, avec des signes. Trois ouvrent, dans l\'ordre. Lesquelles, ça...' }, { qui: 'Basile', txt: 'Les carriers laissaient des mots : sur une borne du quai, près du pont, au puits (le petit train s\'y arrête), et dans la cave des Caves-Blanches.' }],
  mur: [{ txt: 'Quatre pierres dépassent du mur : un marteau, une goutte, une grappe, un soleil. Elles bougent un peu sous la main.' }, { txt: 'Il doit y avoir un ordre. Le gardien des Caves du domaine en sait peut-être quelque chose.' }],
  indices: {
    quai: 'Gravé sur la borne : « Le marteau est entré le premier. »',
    puits: 'Gravé près du puits : « L\'eau est venue après lui, goutte à goutte. »',
    cave: 'Plus bas, en petit, un autre mot : « La grappe est entrée la dernière. Le soleil, jamais. »',
  },
  resume: { basile: 'Basile : trois des quatre pierres ouvrent, dans l\'ordre.', quai: 'La borne du quai : le marteau, le premier.', puits: 'Le puits : l\'eau après lui.', cave: 'La cave des Caves-Blanches : la grappe en dernier, le soleil jamais.' },
  manque: { quai: 'une borne du quai, près du pont', puits: 'le puits, depuis le petit train', cave: 'la cave des Caves-Blanches' },
  rate: 'Un choc sourd. Les pierres reviennent toutes à leur place.',
  ouvre: [{ txt: 'Quelque chose glisse derrière le mur. Les moellons pivotent d\'un bloc : un courant d\'air, et le noir.' }],
  dedans: [{ txt: 'Vous allumez la lampe du téléphone. La galerie est étroite, elle descend dans la roche.' }],
  grille: [{ txt: 'Une grille barre la galerie. Trois anneaux pendent, chacun au-dessus d\'un bassin.' }, { txt: 'Au mur, un mot gravé : « Celui que l\'eau a choisi. »' }],
  sec: 'L\'anneau ne vient pas. Son bassin est sec.', leve: 'L\'anneau descend, la grille monte. L\'eau goutte toujours, au même endroit.',
  tresor: [{ txt: 'La lumière gagne les murs. Des niches, une bouteille dans chacune, un nom gravé dessous.' }, { txt: 'Ceux qui ont tenu le domaine avant vous. Chacun a laissé une bouteille de sa première vendange.' }],
  noms: ['Anselme', 'Rosine', 'Eugène', 'Marthe', 'Fernand', 'Lucie'], vide: 'La dernière niche est vide. Aucun nom dessous.',
  pose: d => [{ txt: `Vous posez la vôtre. Sous la niche, il reste juste la place d'un nom : ${d}.` }, { txt: 'Au fond de la galerie, un panneau de bois : derrière, la grande salle des fêtes.' }],
  banniere: 'La galerie des anciens', bannTexte: 'Votre bouteille est à sa place, avec les leurs.',
  carte: { fait: 'Trouvée ✓', cours: 'En cours', ouvert: 'Le mur est ouvert : la galerie continue dans le noir.', chercher: l => `À trouver : ${l}.`, pret: 'Les trois signes sont connus : retour au mur, tout à l\'est du quai.', fini: 'Votre bouteille est dans la dernière niche. Le panneau de la salle des fêtes reste ouvert.' },
};

// Le manège de la place (manege.js ; Teddy, 27/12/2026) : inventé, gratuit ; sa foraine, Rosalie. Ses heures : outils.js.
export const MANEGE = {
  nom: 'Le manège de la place', sous: 'Un tour quand on veut, de 10 h à 23 h', enseigne: ['Le Manège', 'aux Sarments'], foraine: 'Rosalie',
  etiquettes: { monter: 'Faire un tour de manège', descendre: 'Descendre du manège' },
  ferme: [{ txt: 'Le manège dort sous ses lumières. Il rouvre à 10 h.' }],
  accueil: ['Un tour ? C\'est la place qui offre.', 'Approchez, il n\'y a pas d\'âge pour les chevaux de bois !', 'Il reste un cheval pour vous.', 'Le soir, c\'est encore plus beau.'],
  depart: 'En selle ! Tenez bien la barre.', fin: 'Alors, ça tourne encore ? Revenez quand vous voulez.',
};

// Le bilan du soir (bilan.js ; 01/01/2027, l'audit des missions secondaires, ANX-I2) : avant de dormir, la journée en
// quelques lignes tirées de l'état réel (les compteurs du carnet, les ventes du jour, les travaux faits), puis ce qui
// attend au réveil. Rien de nos applis n'y est promis ; « Le bureau » y dit qui rappeler (sa page, vitisoft.fr : « Chaque
// matin, il vous dit qui rappeler, quoi proposer et pourquoi »). Ni prix, ni date, ni chiffre qui ne vienne de la partie.
const unOuN = (n, un, plusieurs) => (n > 1 ? `${n} ${plusieurs}` : un);
const quelques = a => (a.length > 3 ? liste([...a.slice(0, 2), unOuN(a.length - 2, 'un autre', 'autres')]) : liste(a));
export const BILAN = {
  sur: 'La journée', reveil: 'Au réveil', bouton: 'Dormir',
  calme: 'Une journée tranquille au domaine.',
  cartons: n => unOuN(n, 'Un carton livré', 'cartons livrés'),
  ventes: e => `Ventes du jour : ${e} HT`,
  signees: noms => (noms.length > 1 ? `${noms.length} commandes signées en ligne : ${quelques(noms)}` : `Une commande signée en ligne : ${noms[0]}`),
  prospects: n => unOuN(n, 'Un prospect rencontré, noté dans Le bureau', 'prospects rencontrés, notés dans Le bureau'),
  travaux: noms => `Au domaine : ${liste(noms.map(x => x.charAt(0).toLowerCase() + x.slice(1)))}`,
  rangs: n => unOuN(n, 'Un rang de vigne taillé', 'rangs de vigne taillés'),
  verres: n => unOuN(n, 'Un verre servi', 'verres servis'),
  succes: n => unOuN(n, 'Un succès de plus au carnet', 'succès de plus au carnet'),
  // au réveil : la mission qui commence (main.js : suiteMission), puis ce que Le bureau et le chai attendent
  suite: { traitement: 'La journée de traitement commence', habillage: 'L\'habillage du Clos 2025 commence', portes: 'Les invitations des portes ouvertes', vrac: 'Le vin en vrac, pour la coopérative', mise: 'La mise en bouteille, sur le parvis' },
  rappeler: noms => `Le bureau : ${quelques(noms)} à rappeler`,
  voir: noms => `Le bureau : ${quelques(noms)} à aller voir`,
  charger: n => unOuN(n, 'Une commande signée à charger au chai', 'commandes signées à charger au chai'),
  facturer: n => unOuN(n, 'Une commande livrée à facturer dans Vitisoft', 'commandes livrées à facturer dans Vitisoft'),
  taille: (nom, n, tot) => `${nom} : ${n} rang${s(n)} taillé${s(n)} sur ${tot}`,
  decouvrir: n => unOuN(n, 'Dans le coin, un prospect reste à découvrir', 'prospects restent à découvrir dans le coin'),
  carnet: (n, t) => `Le carnet : ${n} succès sur ${t}`,
};
