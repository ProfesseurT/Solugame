// Mission 3 : « L'habillage », le lendemain de la journée de traitement (Teddy, 24/11/2026), le jeudi 10 décembre. Le
// Clos 2025, rouge, attend au domaine en bouteilles tirées-bouchées : six palox (de grosses quantités : Teddy,
// 24/11/2026) ; l'imprimerie Saint-Vincent, dans la zone d'activités à l'est du bourg, l'habille cet après-midi : il lui
// faut la contre-étiquette, avec le QR code des ingrédients et de la déclaration nutritionnelle. Le déroulé (Teddy,
// 25/11/2026) :
// 1. Au chai, à pied : une bouteille du carton ouvert, l'échantillon pour le labo. La remorque n'est pas encore prête.
// 2. Au labo d'œnologie, dans le bourg : on donne l'échantillon à l'œnologue ; son bulletin d'analyse arrive sur le
//    téléphone. Pendant ce temps, Marc, le salarié du domaine, sort la remorque, vide, à sa place, au bord de l'allée ; de
//    retour au domaine, il le dit.
// 3. Dans Viticode (téléphone) : la fiche produit, avec les valeurs du bulletin ; publiée, elle a son QR code ; on la
//    teste ; on personnalise le QR code (le titre « Ingrédients » et le pied de page de la valeur énergétique restent),
//    on le télécharge et on l'envoie à l'imprimerie ; on valide son BAT (Messages).
// 4. (Teddy, 13/12/2026 : le vin part pour un autre site, un entrepositaire agréé : il lui faut un DAE ; textes.js
//    HABILLAGE.dae, ses sources) Au bureau du chai, sur le portable : Gamma 2, dans le navigateur ; Créer DAE, Saisir DAE,
//    Circulation nationale, le destinataire (l'imprimerie, par son nom), la mention « travail à façon », les articles avant
//    façonnage (le Clos 2025 TB, 3 600 bouteilles), Émettre. Placé là, une fois les palox sur la remorque (Marc l'a
//    préparée pendant le labo) et avant l'attelage : le papier précède le départ (le DAE se fait à l'expédition, il reprend
//    les marchandises telles qu'elles partent), et le tracteur attelé part ensuite d'une traite, sans qu'on le laisse au
//    bord de l'allée pour aller au bureau. Attelée sans lui (on peut), elle ne quitte pas le domaine (retenir : jamais
//    d'échappatoire aux douanes) ; Marc le dit.
// 5. En tracteur (lui seul tire la remorque), arrêté devant le timon : il recule tout seul, Marc lève la béquille et met
//    la goupille ; on reste au volant.
// 5 bis. (Teddy, 27/12/2026 : « aller chercher dans le souterrain les pallox de vin avant de les emmener à l'imprimerie »)
//    Aux Caves du domaine, le dépôt creusé dans la falaise, au quai des Troglodytes, de l'autre côté de la Loire : on y
//    entre attelé ; Sabine, qui tient les Caves, pose les six palox de bouteilles nues sur la remorque au chariot (charge).
//    Une partie d'avant : les palox étaient déjà sur la remorque au domaine, elle continue vers l'imprimerie.
// 6. À l'imprimerie : on dételle dans la cour ; Julien, l'étiqueteur, apure le DAE dans Gamma 2 (il le dit) et rentre les
//    palox au chariot élévateur ; la ligne tourne. L'habillage prend l'après-midi : on rentre dormir (ou six heures
//    passent) ; le message de l'imprimerie arrive (la photo d'une bouteille habillée, le lien de sa fiche, le DAE du retour
//    qu'il a émis) : la remorque est rechargée, tournée vers la sortie.
// 7. On va la chercher en tracteur : Julien aide à atteler ; on la ramène au chai, on la dételle ; Marc rentre les palox.
// 8. Au bureau du chai, sur le portable : Gamma 2, DAE reçus, on accuse réception du DAE du retour (on l'apure : les
//    bouteilles entrent dans la comptabilité matière) ; puis (Teddy, 12/12/2026 : « pour l'habillage, il faudrait faire
//    l'intervention dans Vitisoft : habillage » ; 13/12/2026, d'après le SAV : « on passe des TB aux bouteilles habillées
//    via une intervention ») Vitisoft (il n'a pas d'appli téléphone) : Produits / Gestion des stocks / Interventions,
//    « Ajouter Intervention », sur le stock principal, le produit prélevé (le Clos 2025 TB, 3 600 bouteilles), le produit
//    final ajouté (le Clos 2025 habillé), la date et le titre, valider ; refusée quand elle ne correspond pas (le jeu dit
//    pourquoi) ; validée, le stock (Produits) montre le Clos 2025 habillé, prêt à vendre, et ce qui reste TB : c'est fini.
//    Notée à ce moment-là : les bouteilles sont rentrées au chai, comptées, prêtes à vendre (une opération de stock se note
//    quand la marchandise est là), et le bureau est au bout du chai, à quelques pas ; avant les portes ouvertes, où la
//    caisse les vend.
// Pour finir toujours : l'objectif est recalculé d'après l'état ; arrivé quelque part trop tôt, on entend ce qui manque ;
// la fiche ne se publie que si elle correspond au bulletin, et le téléphone dit pourquoi.
// La nuit (Teddy, 26/11/2026 : les professionnels ne travaillent pas la nuit ; outils.js, HORAIRES) : le labo ferme à
// 18 h 30, Marc et l'imprimerie à 19 h 30, tous rouvrent à 7 h. Fermés, ils rentrent chez eux (clients.js) ; arrivé chez
// eux, on entend pourquoi ; le bulletin et le BAT attendent l'ouverture ; la ligne d'habillage ne tourne qu'aux heures
// d'ouverture (six heures de travail, ou une nuit dormie) ; ce qui se fait seul (l'échantillon, la fiche Viticode, le BAT
// à valider) se fait encore, sinon l'objectif dit de rentrer dormir (nuit), et la mission reprend le matin.
// La remorque, le chariot, le carton ouvert du chai passent par main.js (jeu.remorque, jeu.chariot, jeu.carton).
// Après la carte de fin, on rentre dormir (dodo) : la mission 4, les portes ouvertes, commence au réveil (main.js : dormir).
import { HABILLAGE as HX, PORTES_MISSION as PM, energie } from './textes.js';
import { son } from './audio.js';
import { ecart } from './reseau.js';
import { ouvert, minutesOuvertes, heureDe, dateJeu, jourDe, HORAIRES, borne } from './outils.js';
import { DOMAINE } from './mission5.js'; // (le bord du domaine : les palox attelés sans DAE n'en sortent pas, comme la citerne)

const RAPPEL = 8;        // secondes au moins entre deux aides dites en route
const BULLETIN = 25;     // secondes entre l'échantillon donné et le bulletin du labo
const BAT = 5;           // secondes entre l'envoi du fichier et le BAT de l'imprimerie
const HABILLER = 360;    // minutes de travail de la ligne (aux heures d'ouverture) entre le dernier palox rentré et le message de l'imprimerie (sans dormir)
const METIER = { labo: 'labo', entrepot: 'imprimerie', salarie: 'domaine', caves: 'domaine' }; // Hélène, Julien, Marc, Sabine (clients.js : horaire)
const prec = (a, b) => Math.abs(a - b) < 1e-6;
export const nouvelleFiche = () => ({
  nom: '', millesime: '', appellation: '', lot: '', degre: null, couleur: null, ingr: new Set(), bio: false,
  glucides: 0, sucres: 0, energie: null, base: null, negligeable: true, labels: [],
  perso: { domaine: false, format: 'svg', bordures: false, couleur: '#e84e1b', titre: true, pied: true },
});

export class Habillage {
  // c : { oeno, etiq, salarie : les entrées de l'œnologue, de l'étiqueteur et du salarié du domaine (clients.js) } ;
  // jeu : main.js (jeu.remorque, jeu.chariot : la remorque de palox et le chariot élévateur ; jeu.carton : le carton
  // ouvert du chai)
  constructor(jeu, c) {
    this.j = jeu; this.c = c; this.etape = 'avant'; this.t = 0; this.horloge = 0;
    this.lu = false;
    this.echantillon = 'aucun'; // pris (dans la poche), depose (au labo)
    this.bulletin = false; this.tBulletin = 0;
    this.fiche = nouvelleFiche();
    this.publiee = false; this.testee = false; this.telecharge = false; this.envoye = false;
    this.bat = 'aucun'; this.tBat = 0; this.tImprime = 0; // recu, ok
    this.annonce = false;   // Marc a dit que la remorque est prête (elle l'est dès l'échantillon donné)
    this.attelee = false;   // la remorque est attelée au tracteur
    this.charge = false;    // les six palox de bouteilles nues sont sur la remorque (chargés aux Caves du domaine)
    this.livre = false;     // dételée dans la cour de l'imprimerie
    this.decharge = false; this.minDecharge = 0; // les six palox sont dans le hangar (et à quelle heure du jeu)
    this.sms = false; this.smsLu = false; this.tSms = 0; // le message de l'imprimerie : c'est habillé
    this.rentree = false;   // ramenée au chai, les palox rentrés : c'est fini
    this.marc = false;      // posée au chai : Marc rentre les palox au transpalette (main.js : jeu.marc)
    this.daeAller = false;  // le DAE des palox émis dans Gamma 2 (pc.js) : ils peuvent quitter le domaine
    this.brouillonDae = null; // sa saisie en cours : { etape, nationale, dest, mention, article, qte } (pas gardée)
    this.departDit = 0;     // retenu au bord du domaine sans DAE : dit une fois par tentative (retenir)
    this.apure = false;     // le DAE du retour (émis par l'imprimerie) apuré dans Gamma 2 : réception accusée
    this.interv = false; this.minInterv = null; // l'habillage noté dans Vitisoft (pc.js : Interventions), et à quelle heure du jeu
    this.brouillon = null;  // l'intervention en cours de saisie dans Vitisoft : { mode, preleve, qte, final, titre } (pas gardée)
    this.occupe = false;
    this.message = HX.messages.imprimerie.apercu; this.fil = 'imprimerie';
    this.objAff = null; this.itin = null; this.tItin = 0; this.tObj = 0;
    this.tRappel = 0; this.aideCle = null; this.aideT = -1e9; this.dit = false;
  }
  get actif() { return this.etape !== 'avant'; }
  get vin() { return HX.vin; }
  get R() { return this.j.remorque; }
  get prete() { return this.echantillon === 'depose'; } // la remorque, préparée par Marc pendant qu'on est au labo
  // l'habillage en cours : on rentre dormir (main.js : dormir). (31/12/2026 : dès la remorque dételée, sans attendre que
  // Julien ait rentré le dernier palox : 80 s où l'on ne pouvait rien faire ; on peut partir, il finit sans nous.)
  get attendNuit() { return this.livre && !this.sms; }
  // l'œnologue a fait son affaire (clients.js : elle rentre) ; l'étiqueteur et le salarié, eux, restent dehors
  fait(id) { return id === 'labo' ? this.echantillon === 'depose' : false; }
  // Leurs heures d'ouverture (clients.js) : leur métier ; une affaire en cours avec eux (on ne rentre pas au milieu : un
  // geste de la mission, le déchargement au chariot, les palox que Marc rentre au chai) ; le matin, ressortent-ils ?
  // (Hélène, tant qu'elle n'a pas l'échantillon ; Julien, toujours ; Marc, la remorque prête et pas encore attelée)
  horaire(id) { return METIER[id]; }
  ouvertA(id) { return ouvert(this.j.minutes, METIER[id]); }
  occupeAvec(id) { return this.occupe || (id === 'entrepot' && this.livre && !this.decharge) || (id === 'salarie' && this.marc); }
  veut(id) { return id === 'labo' ? !this.fait('labo') : id === 'salarie' ? this.actif && this.prete && !this.attelee && !this.livre && !this.sms : true; }
  get date() { return dateJeu(jourDe(this.j.minutes)); }
  get tot() { return heureDe(this.j.minutes) < HORAIRES.labo[0]; }
  // La nuit : ce qui attend un professionnel fermé, quand rien ne reste à faire seul (l'échantillon au chai, la fiche
  // Viticode, le BAT à valider) : la clé de l'objectif (HX.objectifs.nuit), la balise sur la maison ; sinon null
  get nuit() {
    if (this.etape !== 'jour' || this.occupe || this.marc || this.rentree || (this.livre && !this.sms)) return null;
    const labo = this.ouvertA('labo'), imp = this.ouvertA('entrepot'), dom = this.ouvertA('salarie');
    if (this.sms) return this.attelee ? (dom ? null : 'chai') : (imp ? null : 'reprendre');
    if (this.echantillon === 'aucun') return null;
    if (this.echantillon === 'pris') return labo ? null : 'labo';
    // le bulletin arrivé : la fiche, le QR code, l'envoi, le BAT à valider se font seuls (le BAT, lui, attend l'imprimerie)
    if (this.bulletin && this.bat !== 'ok' && (!this.envoye || this.bat === 'recu' || imp)) return null;
    if (!this.daeAller) return null; // (le DAE dans Gamma 2, au bureau du chai : à toute heure)
    if (!this.attelee) return dom ? null : 'marc';
    if (!this.bulletin) return labo ? null : 'bulletin';
    if (this.bat !== 'ok') return imp ? null : 'bat';
    if (!this.charge) return this.ouvertA('caves') ? null : 'caves';
    return imp ? null : 'imprimerie';
  }

  /* ------------------------------------------------------------ déroulé */
  // au réveil (main.js : dormir), ou lancée depuis l'accueil
  demarrer() {
    this.etape = 'debut'; this.t = 0;
    this.j.hud.banniere(...HX.bannieres.titre(this.date), 4.5);
  }
  aller(e) { this.etape = e; this.t = 0; this.itin = null; }
  // La sauvegarde : où en est la journée, prise hors des gestes ; à la reprise, on est au domaine, à pied, la remorque
  // dételée là où elle doit être (cachée, à sa place au domaine, dans la cour de l'imprimerie, au chai) ; main.js remet
  // ce qui se voit
  get stable() { return ['debut', 'message', 'jour', 'fin', 'dodo', 'libre'].includes(this.etape) && !this.occupe && !this.marc && !this.j.gestes.actif && (!this.livre || this.decharge); }
  instantane() {
    const F = this.fiche;
    return {
      etape: this.etape === 'debut' ? 'message' : this.etape === 'fin' ? 'dodo' : this.etape, lu: this.lu,
      echantillon: this.echantillon, bulletin: this.bulletin, tB: this.tBulletin,
      fiche: { ...F, ingr: [...F.ingr], labels: [...F.labels], perso: { ...F.perso } },
      publiee: this.publiee, testee: this.testee, telecharge: this.telecharge, envoye: this.envoye, bat: this.bat,
      annonce: this.annonce, livre: this.livre, decharge: this.decharge, minD: this.minDecharge, sms: this.sms, smsLu: this.smsLu,
      charge: this.charge, rentree: this.rentree || ['fin', 'dodo', 'libre'].includes(this.etape), interv: this.interv, minI: this.minInterv,
      daeA: this.daeAller, apure: this.apure,
    };
  }
  reprendre(o) {
    this.lu = o.lu; this.echantillon = o.echantillon; this.bulletin = o.bulletin; this.tBulletin = Math.min(o.tB || 0, 10);
    this.fiche = { ...nouvelleFiche(), ...o.fiche, ingr: new Set(o.fiche.ingr), labels: [...(o.fiche.labels || [])], perso: { ...nouvelleFiche().perso, ...o.fiche.perso } };
    this.publiee = o.publiee; this.testee = o.testee; this.telecharge = o.telecharge; this.envoye = o.envoye;
    this.bat = o.bat; this.tBat = 3; this.tImprime = 0;
    this.annonce = !!o.annonce; this.attelee = false; this.livre = !!o.livre;
    // (les palox pris aux Caves ; une partie d'avant elles : la remorque préparée portait déjà les six palox)
    this.charge = o.charge ?? this.prete; this.decharge = !!o.decharge;
    this.minDecharge = o.minD ?? this.j.minutes; this.sms = !!o.sms; this.smsLu = !!o.smsLu; this.rentree = !!o.rentree;
    // (l'intervention dans Vitisoft ; une partie d'avant elle : les palox rentrés, la mission était gagnée)
    this.interv = o.interv ?? this.rentree; this.minInterv = o.minI ?? null; this.brouillon = null;
    // (le DAE des palox ; une partie d'avant lui : les palox partis, il était fait ; l'habillage noté, le retour apuré)
    this.daeAller = o.daeA ?? !!(o.livre || o.sms || o.rentree); this.apure = o.apure ?? this.interv; this.brouillonDae = null; this.departDit = 0;
    this.dit = true;
    this.fil = this.sms ? 'imprimerie' : this.bulletin && !this.envoye ? 'labo' : 'imprimerie';
    // (une partie d'avant la mission 4, l'habillage fini : rentrer dormir, les portes ouvertes au réveil)
    this.aller(o.etape === 'message' && this.lu ? 'jour' : o.etape === 'libre' ? 'dodo' : o.etape);
    if (this.etape === 'message') this.notifier('messages', HX.messages.imprimerie.apercu);
  }
  aider(lignes, cle) {
    if (!lignes || this.tRappel > 0 || (cle === this.aideCle && this.horloge - this.aideT < 25)) return;
    this.j.hud.dire(lignes); this.tRappel = RAPPEL; this.aideCle = cle; this.aideT = this.horloge;
  }
  notifier(app, msg, fil) { this.message = msg || this.message; if (fil) this.fil = fil; this.j.tel.notifier(app); son.jouer('vibre'); }
  // le message de l'imprimerie lu (Messages) : on sait quoi faire ; celui d'après l'habillage : lu
  messageLu() {
    if (this.sms) { this.smsLu = true; return; }
    if (this.lu) return;
    this.lu = true;
    if (this.etape === 'debut' || this.etape === 'message') { this.aller('jour'); this.j.hud.dire(HX.dialogues.luMessage); }
  }

  // La prochaine destination : le chai (l'échantillon, à pied), le labo, le bureau du chai (le DAE dans Gamma 2), la
  // remorque au domaine (l'atteler en tracteur), la cour de l'imprimerie ; la maison (dormir, l'habillage en cours) ;
  // l'imprimerie (la reprendre) ; le chai (la poser) ; le bureau du chai (le DAE du retour, l'intervention dans Vitisoft).
  // Rien une fois dans le bureau du chai, ni tant qu'il reste à faire sur le téléphone avant de partir.
  get prochain() {
    const L = this.j.lieux, R = this.R;
    // (31/12/2026 : pendant que Marc rentre les palox, 85 s, le DAE du retour s'apure déjà : ils sont arrivés au domaine)
    if (this.marc) return this.apure || this.j.dedans === 'bureau' || this.j.pc.ouvert ? null : { lieu: L.pc, nom: 'Bureau du chai' };
    if (this.rentree) return this.interv || this.j.dedans === 'bureau' || this.j.pc.ouvert ? null : { lieu: L.pc, nom: 'Bureau du chai' };
    if (this.nuit) return { lieu: L.maison, nom: 'Maison' }; // (la nuit, plus rien à faire seul : rentrer dormir)
    if (this.sms) return this.attelee ? { lieu: L.remorque.chai.arret, nom: 'Le chai' } : { lieu: L.entrepot.arrivee, nom: 'Imprimerie Saint-Vincent' };
    if (this.livre) return { lieu: L.maison, nom: 'Maison' }; // (dès la remorque dételée : Julien décharge sans nous)
    if (this.echantillon === 'aucun') return { lieu: this.j.carton, nom: 'Le chai' };
    if (this.echantillon === 'pris') return { lieu: L.arrets.labo, nom: 'Labo d\'œnologie' };
    // (le bulletin arrivé : Viticode, sur le téléphone, d'abord ; pas de balise tant que la fiche et le BAT ne sont pas faits,
    // sauf le DAE à faire en attendant le BAT : daeEnAttendant)
    if (this.bulletin && this.bat !== 'ok' && !this.daeEnAttendant) return null;
    // le DAE des palox, au bureau du chai (attelée sans lui aussi : elle ne part pas)
    if (!this.daeAller) return this.j.dedans === 'bureau' || this.j.pc.ouvert ? null : { lieu: L.pc, nom: 'Bureau du chai' };
    // l'atteler : la balise devant le timon (la conduite assistée s'y arrête, alignée)
    if (!this.attelee) return { lieu: R.approche, nom: 'Remorque du Clos' };
    if (this.bat !== 'ok') return null;
    if (!this.charge) return { lieu: L.souterrain.stock, nom: 'Caves du domaine' };
    return { lieu: L.entrepot.depot, nom: 'Imprimerie Saint-Vincent' };
  }
  get cible() {
    if (this.etape === 'dodo') return this.j.lieux.maison; // (rentrer dormir : la mission 4 au réveil)
    if (this.etape !== 'jour' || this.occupe) return null;
    const p = this.prochain;
    return p ? p.lieu : null;
  }
  get nomCible() { if (this.etape === 'dodo') return 'Maison'; const p = this.prochain; return p ? p.nom : ''; }
  // l'itinéraire jusqu'à la balise, refait si l'on s'en écarte (ou si la balise a bougé)
  get route() {
    const c = this.cible;
    if (!c) return null;
    const j = this.j, o = j.auVolant ? j.tr.pos : j.joueur.pos;
    if (!this.itin || this.itin.c !== c || Math.hypot(this.itin.x - c.x, this.itin.z - c.z) > 3 || this.itin.g !== this.aGarer) {
      this.itin = { c, x: c.x, z: c.z, g: this.aGarer, pts: (this.attelee ? j.reseauAttele : j.reseau).itineraire(o, c), garage: null };
      // (31/12/2026) au bureau du chai dans un autre véhicule que le tracteur : rangé à côté du passage. La conduite assistée
      // l'arrêtait devant la porte du bureau, sur le chemin du hangar : le tracteur, qu'il faut ensuite, n'en sortait plus.
      const g = this.aGarer && j.garerACote ? j.garerACote(this.itin.pts, c) : null;
      if (g) { this.itin.pts = g.route; this.itin.garage = g.arret; }
    }
    return this.itin.pts;
  }
  get aGarer() { const j = this.j; return this.cible === j.lieux.pc && j.auVolant && j.veh.genre !== 'tracteur' && !this.attelee; }
  // où la conduite assistée s'arrête, quand ce n'est pas à la balise (main.js : conduire)
  get garage() { return this.aGarer && this.itin && this.itin.garage ? this.itin.garage : null; }
  get enTracteur() { return this.j.auVolant && this.j.veh.genre === 'tracteur'; }
  // Le véhicule qu'il faut (main.js : vehiculeGuide) : le tracteur, pour aller atteler la remorque (au domaine, ou la
  // reprendre à l'imprimerie) ; le labo, à pied ou en n'importe lequel
  get vehiculeVoulu() {
    if (this.etape !== 'jour' || this.occupe || this.nuit || this.rentree || this.marc || this.attelee) return null;
    if (this.bulletin && this.bat !== 'ok' && !this.sms) return null; // (Viticode d'abord, sur le téléphone)
    const p = this.prochain;
    return p && ((p.lieu === this.R.approche && this.annonce) || this.sms) ? { v: 'tracteur', raison: 'remorque' } : null;
  }

  // L'objectif affiché, d'après où en est la journée
  get objectif() {
    const e = this.etape, O = HX.objectifs;
    if (e === 'avant') return null;
    if (e === 'debut' || e === 'message') return O.message;
    if (e === 'fin') return this.j.pc.ouvert ? O.finPC : O.fin; // (l'habillage noté : se lever du portable, puis la carte de fin)
    if (e === 'libre') return O.fin;
    if (e === 'dodo') return PM.dodo3;
    if (this.marc) return this.apure ? O.marc : this.j.pc.ouvert ? O.apurerPC : O.marcApurer;
    // (les palox au chai : le DAE du retour à apurer dans Gamma 2, puis l'intervention dans Vitisoft)
    if (this.rentree) return this.apure ? (this.j.pc.ouvert ? O.intervPC : O.interv) : this.j.pc.ouvert ? O.apurerPC : O.apurer;
    const nuit = this.nuit;
    if (nuit) return O.nuit[nuit];
    if (this.sms) return this.attelee ? O.chai : this.enTracteur ? O.reprendre : O.reprendreTracteur;
    // (l'habillage fini avant la fermeture de l'imprimerie : le message arrive le jour même, vers l'heure dite ; sinon, demain)
    if (this.livre) {
      if (!this.decharge) return O.dechargement;
      const fin = this.minDecharge + HABILLER, finJour = Math.floor(this.minDecharge / 1440) * 1440 + HORAIRES.imprimerie[1];
      return fin <= finJour && this.j.minutes < fin + 60 ? O.attenteJour(`${Math.floor((fin % 1440) / 60)} h`) : O.attente;
    }
    if (this.echantillon === 'aucun') return O.echantillon;
    if (this.echantillon === 'pris') return O.labo;
    // le bulletin arrivé : Viticode d'abord (on est sur le téléphone) ; sinon, la remorque
    if (this.bulletin && this.bat !== 'ok' && !this.daeEnAttendant) {
      if (!this.publiee) return O.fiche;
      if (!this.testee && !this.telecharge) return O.tester;
      if (!this.telecharge) return O.telecharger;
      if (!this.envoye) return O.envoyer;
      return this.bat === 'recu' ? O.bat : O.envoyer;
    }
    // (le DAE, dans Gamma 2 ; pas encore rentré au domaine : Marc prépare la remorque)
    if (!this.daeAller) return this.j.pc.ouvert ? O.daePC : this.attelee ? O.daeAttelee : this.annonce || !this.ouvertA('salarie') ? O.dae : O.daeRetour; // (le soir, Marc rentré : pas « Marc prépare la remorque »)
    if (!this.attelee && !this.annonce) return O.retour;
    if (!this.attelee) return this.enTracteur ? O.atteler : O.tracteur;
    if (!this.bulletin) return O.analyse;
    if (!this.charge) return this.j.souterrain.dedans(this.j.tr.pos.x, this.j.tr.pos.z, this.j.tr.pos.y) ? O.cavesDedans : O.caves;
    return O.entrepot;
  }

  update(dt) {
    const j = this.j, hud = j.hud;
    if (this.etape === 'avant') return;
    this.t += dt; this.horloge += dt;
    this.tRappel = Math.max(0, this.tRappel - dt);
    if (this.itin && (this.tItin -= dt) <= 0) {
      this.tItin = 0.5;
      const o = j.auVolant ? j.tr.pos : j.joueur.pos;
      if (ecart(this.itin.pts, o) > 25) this.itin = null;
    }
    // le bulletin du labo, le BAT de l'imprimerie : ils arrivent pendant qu'on joue, aux heures d'ouverture (la nuit, ils
    // attendent le matin)
    if (this.echantillon === 'depose' && !this.bulletin && (this.tBulletin -= dt) <= 0 && this.ouvertA('labo')) {
      this.bulletin = true;
      this.notifier('messages', HX.messages.labo.apercu, 'labo');
      hud.banniere(...HX.bannieres.bulletin, 3.2); hud.dire(HX.dialogues.bulletin);
      j.tel.rafraichir('v'); j.tel.rafraichir('messages');
    }
    if (this.envoye && this.bat === 'aucun' && (this.tBat -= dt) <= 0 && this.ouvertA('entrepot')) {
      this.bat = 'recu';
      this.notifier('messages', HX.messages.imprimerie.recu, 'imprimerie');
      hud.dire(HX.dialogues.bat);
      j.tel.rafraichir('messages');
    }
    if (this.bat === 'ok' && this.tImprime > 0 && (this.tImprime -= dt) <= 0) { son.jouer('notif'); j.tel.rafraichir('messages'); }
    // le déchargement au chariot (main.js) : les palox rentrés, la ligne tourne ; l'habillage prend l'après-midi
    if (this.livre && !this.decharge && j.chariot.fini) {
      this.decharge = true; this.minDecharge = j.minutes;
      hud.banniere(...HX.bannieres.decharge, 3); hud.dire(HX.dialogues.decharge);
    }
    // sans dormir : six heures de travail plus tard (la ligne ne tourne qu'aux heures d'ouverture), quand on est loin de
    // l'imprimerie (la remorque y est rechargée, sans qu'on le voie)
    if (this.attendNuit && this.decharge && this.ouvertA('entrepot') && minutesOuvertes(this.minDecharge, j.minutes, 'imprimerie') >= HABILLER && j.distance(j.lieux.entrepot.depot) > 90) this.habille(false);
    // le message de l'imprimerie, un peu après (au réveil : le temps de sortir dans la cour)
    if (this.tSms > 0 && (this.tSms -= dt) <= 0) {
      this.notifier('messages', HX.messages.imprimerie.termine, 'imprimerie');
      hud.banniere(...HX.bannieres.sms, 3.2); hud.dire(HX.dialogues.sms);
      j.tel.rafraichir('messages');
    }
    switch (this.etape) {
      case 'debut':
        if (this.t > 1.2 && !this.dit) { this.dit = true; hud.dire(HX.dialogues.reveil(this.date)); this.notifier('messages', HX.messages.imprimerie.apercu, 'imprimerie'); }
        if (this.t > 4) this.aller(this.lu ? 'jour' : 'message');
        break;
      case 'message':
        if (this.t > 25) this.messageLu(); // sans l'avoir ouvert, on sait quand même quoi faire
        break;
      case 'jour': this.jour(); break;
      case 'fin':
        // la carte de fin, puis rentrer dormir : les portes ouvertes se préparent au réveil (main.js : dormir) ; l'habillage
        // noté au portable, la carte attend qu'on s'en soit levé (on regarde le stock d'abord)
        if (this.t > 6 && !j.pc.ouvert && !j.tel.ouvert && !j.gestes.actif) { this.aller('dodo'); j.finMission3(); }
        break;
    }
    // l'objectif : dix fois par seconde (il fabrique des textes), tout de suite après un changement d'étape
    if ((this.tObj -= dt) <= 0 || this.t === dt) {
      this.tObj = 0.1;
      const o = this.objectif;
      if (o && o !== this.objAff) { this.objAff = o; hud.objectif(o); }
    }
  }

  // Dehors : de retour au domaine, Marc dit que la remorque est prête ; à la remorque, on l'attelle (en tracteur) ; au labo,
  // on donne l'échantillon ; dans la cour de l'imprimerie, on dételle, puis le lendemain on la reprend ; au chai, on la
  // pose. Arrêté quelque part trop tôt, on entend ce qui manque.
  jour() {
    const j = this.j, L = j.lieux, R = this.R;
    // les palox attelés sans DAE : ils ne quittent pas le domaine (jamais d'échappatoire aux douanes)
    if (this.attelee && !this.livre && !this.sms && !this.daeAller && this.enTracteur && !this.occupe && !j.gestes.actif) this.retenir();
    if (this.occupe || j.gestes.actif || j.tel.ouvert || j.pc.ouvert) return;
    const v = j.auVolant ? Math.abs(j.tr.v) : 0, lent = j.auVolant && v < 2.5, arrete = !j.auVolant || v < 0.6;
    // la remorque préparée : Marc le dit quand on revient au domaine (s'il est là : la nuit, il est rentré chez lui)
    if (this.prete && !this.annonce && !this.livre && this.c.salarie.etat === 'dehors' && j.distance(R.ici) < 34) {
      this.annonce = true; this.itin = null;
      this.c.salarie.p.saluer?.();
      const D = HX.dialogues; j.hud.dire(this.daeAller ? (this.enTracteur ? D.preteTracteur : D.prete) : this.enTracteur ? D.preteTracteurDae : D.preteDae);
      return;
    }
    // la remorque, à sa place au domaine : en tracteur, devant le timon, on l'attelle (Marc aide) ; avec un autre véhicule,
    // on le dit
    if (this.prete && !this.attelee && !this.livre && j.auVolant && arrete && (j.distance(R.ici) < 14 || j.distance(R.approche) < 6)) {
      if (j.veh.genre !== 'tracteur') this.aider(HX.dialogues.pasTracteur, 'remorque');
      else if (!this.ouvertA('salarie')) this.aider(HX.dialogues.marcRentre, 'remorque'); // (la nuit : Marc est rentré)
      else if (R.peutAtteler()) { this.atteler(); return; }
      else this.aider(HX.dialogues.timon, 'remorque');
    }
    // aux Caves du domaine, attelé : Sabine charge les six palox (une seule fois) ; sans la remorque, elle le dit
    if (this.prete && !this.charge && !this.livre && !this.sms) {
      const S = L.souterrain;
      if (this.attelee && this.enTracteur ? lent && j.distance(S.stock) < 7 : arrete && Math.min(j.distance(S.gardien), j.distance(S.stock)) < 5) {
        if (!this.ouvertA('caves')) { if (arrete) this.aider(HX.dialogues.cavesFermees(this.tot), 'caves'); }
        else if (this.attelee && this.enTracteur) { this.chargerPalox(); return; }
        else this.aider(HX.dialogues.cavesSansRemorque, 'caves');
      }
    }
    // au labo d'œnologie
    {
      const f = L.figurants.labo, d = j.distance(L.arrets.labo), dF = j.distance(f);
      if (this.echantillon !== 'depose' && ((lent && d < 6.5) || (!j.auVolant && (d < 4.5 || dF < 3)))) {
        if (!this.ouvertA('labo')) { if (arrete) this.aider(HX.dialogues.laboFerme(this.tot), 'labo'); }
        else if (this.echantillon === 'pris') { this.donnerEchantillon(); return; }
        else if (arrete) this.aider(HX.dialogues.sansEchantillon, 'labo');
      }
    }
    // dans la cour de l'imprimerie : la livrer ; le lendemain, la reprendre
    {
      const E = L.entrepot, d = j.distance(E.depot), dF = j.distance(E.figurant);
      if (!this.livre && ((lent && d < 8) || (!j.auVolant && dF < 4))) {
        if (!this.ouvertA('entrepot')) { if (arrete) this.aider(HX.dialogues.imprimerieFermee(this.tot), 'entrepot'); }
        else if (this.bat !== 'ok') { if (arrete) this.aider(HX.dialogues.pasFichier, 'entrepot'); }
        else if (!this.attelee) { if (arrete) this.aider(this.charge ? HX.dialogues.pasRemorque : HX.dialogues.pasPalox, 'entrepot'); }
        else if (!this.charge) { if (arrete) this.aider(HX.dialogues.remorqueVide, 'entrepot'); } // (venu avant de passer aux Caves)
        else if (arrete && this.enTracteur) { this.deteler(); return; }
      }
      if (this.sms && !this.attelee && arrete && j.auVolant && j.distance(E.arrivee) < 9) {
        if (!this.ouvertA('entrepot')) this.aider(HX.dialogues.imprimerieFermee(this.tot), 'retour');
        else if (j.veh.genre !== 'tracteur') this.aider(HX.dialogues.pasTracteurRetour, 'retour');
        else { this.reprendreRemorque(); return; }
      }
      if (this.attendNuit && this.decharge && arrete && (j.distance(E.depot) < 12 || dF < 4)) this.aider(HX.dialogues.patience, 'patience');
    }
    // au chai : la poser (Marc rentre les palox ; la nuit, il est rentré chez lui : demain matin)
    if (this.sms && this.attelee && this.enTracteur && lent && j.distance(L.remorque.chai) < 12) {
      if (this.ouvertA('salarie')) { this.deposer(); return; }
      if (arrete) this.aider(HX.dialogues.marcRentreChai, 'chai');
    }
  }

  // Partir sans DAE : les palox attelés restent au domaine (mission5.js DOMAINE, comme la citerne : le tracteur n'en passe
  // pas le bord) ; on dit pourquoi, une fois par tentative
  retenir() {
    const tr = this.j.tr, Z = DOMAINE, p = tr.pos;
    const x = borne(p.x, Z.x0, Z.x1), z = borne(p.z, Z.z0, Z.z1);
    if (x === p.x && z === p.z) { if (p.x > Z.x0 + 6 && p.x < Z.x1 - 6 && p.z > Z.z0 + 6 && p.z < Z.z1 - 6) this.departDit = 0; return; }
    p.x = x; p.z = z;
    tr.v = 0; tr.vT = 0; tr.lacet = 0; tr.sync(0, 0); this.j.retenu = true; // (retenu, pas coincé : main.js, secours)
    if (!this.departDit) {
      this.departDit = 1; this.tRappel = 0; this.aideCle = null;
      son.jouer('erreur');
      this.aider(HX.dialogues.sansDae, 'depart');
    }
  }

  // L'échantillon : à pied, au carton ouvert du chai (main.js : l'étiquette « Prendre un échantillon », agir)
  get echantillonProche() {
    const j = this.j, C = j.carton;
    if (this.etape === 'avant' || this.echantillon !== 'aucun' || j.auVolant || j.gestes.actif) return false;
    return Math.hypot(j.joueur.pos.x - C.x, j.joueur.pos.z - C.z) < 1.6;
  }
  prendreEchantillon() {
    if (!this.echantillonProche) return;
    const j = this.j;
    if (this.etape === 'debut' || this.etape === 'message') { this.lu = true; this.aller('jour'); }
    this.occupe = true;
    j.gestes.echantillon(j.carton, () => {
      this.occupe = false; this.echantillon = 'pris'; this.itin = null;
      son.jouer('succes');
      j.hud.dire(HX.dialogues.echantillon);
    });
  }
  // Atteler : arrêté devant le timon, en tracteur ; il recule tout seul jusqu'à l'anneau, Marc lève la béquille et met la
  // goupille ; on reste au volant (main.js : jeu.remorque.atteler, remorque.js)
  atteler() {
    const j = this.j;
    this.occupe = true;
    j.hud.vider(); j.hud.dire(HX.dialogues.marcAide);
    this.R.atteler(this.c.salarie, () => {
      this.occupe = false; this.attelee = true; this.itin = null;
      son.jouer('succes');
      j.hud.banniere(...HX.bannieres.attelee, 3);
      const D = HX.dialogues; j.hud.dire(!this.daeAller ? D.atteleeSansDae : this.bat === 'ok' ? (this.charge ? D.versEntrepot : D.versCaves) : this.bulletin ? D.attelee : D.atteleeAvant);
    });
  }
  // Aux Caves du domaine : le tracteur attelé s'arrête au dépôt, on reste au volant ; Sabine monte sur son chariot, rabat la
  // ridelle et pose les six palox de bouteilles nues sur la remorque (main.js : jeu.caves ; remorque.js : Navette). La scène
  // va trois fois plus vite doigt posé.
  chargerPalox() {
    const j = this.j, D = HX.dialogues;
    this.occupe = true; this.itin = null;
    j.hud.vider(); j.hud.dire(D.caves);
    j.caves.charger(() => {
      this.occupe = false; this.charge = true; this.itin = null;
      son.jouer('succes');
      j.hud.banniere(...HX.bannieres.charge, 3); j.hud.dire(this.bat === 'ok' ? D.cavesFini : D.cavesFiniAvant);
    });
  }
  // Au labo : arrêté devant, on descend ; on va voir l'œnologue, on parle, on lui tend la bouteille ; elle la rentre au
  // labo (clients.js) ; on remonte. Le bulletin arrive un peu plus tard (update) ; au domaine, Marc prépare la remorque.
  donnerEchantillon() {
    const j = this.j;
    this.occupe = true;
    j.hud.vider();
    j.donner(j.lieux.figurants.labo, HX.dialogues.labo, () => {
      // dans ses mains à elle
      const G = this.c.oeno.gestes, b = G.bouteille(false);
      b.visible = true; b.position.set(0, 0.95, 0.3); this.c.oeno.p.porte = b;
      this.echantillon = 'depose'; this.tBulletin = BULLETIN; this.itin = null;
      this.R.preparer(); // (au domaine, loin d'ici : on ne la voit pas apparaître)
      son.jouer('carton');
    }, () => { this.occupe = false; j.hud.dire(HX.dialogues.apresLabo); });
  }
  // Dans la cour de l'imprimerie : on dételle (béquille, goupille), le tracteur avance un peu ; Julien monte sur son
  // chariot élévateur et rentre les palox (main.js : jeu.chariot) ; l'habillage prend l'après-midi
  deteler() {
    const j = this.j;
    this.occupe = true;
    j.hud.vider(); j.hud.dire(HX.dialogues.entrepot);
    this.R.deteler(j.lieux.entrepot.depot, () => {
      this.occupe = false; this.attelee = false; this.livre = true; this.itin = null;
      son.jouer('succes');
      j.hud.banniere(...HX.bannieres.livre, 3);
      j.chariot.lancer();
      // (six heures de ligne : finies avant la fermeture, ou demain matin)
      const aujourdhui = heureDe(j.minutes) + HABILLER <= HORAIRES.imprimerie[1];
      setTimeout(() => j.hud.dire(HX.dialogues.chariot(aujourdhui)), 1200);
    });
  }
  // L'habillage fini (au réveil, ou six heures plus tard) : la remorque rechargée et tournée vers la sortie (main.js :
  // jeu.remorque.habillee) ; le message de l'imprimerie arrive un peu après
  habille(reveil) {
    if (!this.attendNuit) return;
    // (parti dormir avant le dernier palox : Julien a fini sans nous)
    if (!this.decharge) { this.j.chariot.finir(); this.decharge = true; this.minDecharge = this.j.minutes; }
    this.sms = true; this.tSms = reveil ? 3.5 : 0.5; this.itin = null;
    this.R.habillee();
    if (reveil) setTimeout(() => this.j.hud.dire(HX.dialogues.reveilHabille(this.date)), 1200);
  }
  // au réveil (main.js : dormir)
  reveil() { this.habille(true); }
  // À l'imprimerie, le lendemain : arrêté à l'entrée de la cour, en tracteur ; il va se mettre en travers, recule sur
  // l'anneau ; Julien attelle
  reprendreRemorque() {
    const j = this.j;
    this.occupe = true;
    j.hud.vider(); j.hud.dire(HX.dialogues.julienAide);
    this.R.atteler(this.c.etiq, () => {
      this.occupe = false; this.attelee = true; this.itin = null;
      son.jouer('succes');
      j.hud.banniere(...HX.bannieres.reprise, 3); j.hud.dire(HX.dialogues.versChai);
    }, j.lieux.entrepot.virage);
  }
  // Au chai : le tracteur avance tout seul jusqu'à poser la remorque à sa place, on la dételle ; Marc rentre les six
  // palox au chai avec le transpalette (main.js : jeu.marc ; Teddy, 25/11/2026) ; reste l'intervention dans Vitisoft
  deposer() {
    const j = this.j;
    this.occupe = true;
    j.hud.vider();
    this.R.deteler(j.lieux.remorque.chai, () => {
      this.occupe = false; this.attelee = false; this.marc = true; this.itin = null;
      j.hud.dire(HX.dialogues.marcDecharge);
      j.marc.decharger(() => {
        this.marc = false; this.rentree = true; this.itin = null;
        son.jouer('succes'); j.hud.banniere(...HX.bannieres.auChai, 3); j.hud.dire(this.apure ? HX.dialogues.marcFiniApure : HX.dialogues.marcFini);
      });
    });
  }
  // l'habillage noté dans Vitisoft (noterIntervention) : la mission 3 est gagnée
  finir() {
    const j = this.j;
    if (this.etape !== 'jour') return;
    this.aller('fin'); j.gagner('habillage'); // la mission 3 est gagnée (sauvegarde.js)
    son.jouer('succes');
    j.hud.banniere(...HX.bannieres.fin, 4.5);
    setTimeout(() => j.hud.dire(HX.dialogues.fin), 900);
  }

  /* ------------------------------------------------------------ Viticode (téléphone) */
  // un champ texte touché : le personnage le tape (les valeurs de la cuvée)
  remplir(champ) {
    const F = this.fiche, v = this.vin;
    if (this.publiee) return;
    if (champ === 'nom') F.nom = v.nom; else if (champ === 'millesime') F.millesime = v.millesime;
    else if (champ === 'appellation') F.appellation = v.appellation; else if (champ === 'lot') F.lot = v.lot;
  }
  degre(d) { const F = this.fiche; if (this.publiee) return; F.degre = F.degre === null ? 11 : Math.max(9, Math.min(15, Math.round((F.degre + d * 0.5) * 2) / 2)); }
  couleur(c) { if (!this.publiee) this.fiche.couleur = c; }
  ingredient(id) { const s = this.fiche.ingr; if (this.publiee) return; if (s.has(id)) s.delete(id); else s.add(id); if (id === 'raisins' && !s.has(id)) this.fiche.bio = false; }
  bio() { if (!this.publiee && this.fiche.ingr.has('raisins')) this.fiche.bio = !this.fiche.bio; }
  valeur(k, d) { const F = this.fiche; if (this.publiee) return; F[k] = Math.max(0, Math.min(5, Math.round((F[k] + d * 0.1) * 10) / 10)); }
  negligeable() { if (!this.publiee) this.fiche.negligeable = !this.fiche.negligeable; }
  // « Calculer mon énergie » : d'après le degré et les glucides saisis
  calculer() {
    const F = this.fiche;
    if (this.publiee || F.degre === null) return false;
    F.energie = energie(F.degre, F.glucides); F.base = { degre: F.degre, glucides: F.glucides };
    son.jouer('notif');
    return true;
  }
  // la fiche correspond-elle au bulletin ? null si oui, sinon ce qui ne va pas (le jeu le rappelle)
  verifier() {
    const F = this.fiche, v = this.vin, A = HX.app;
    if (!this.bulletin) return A.attente;
    if (!F.nom || !F.millesime || !F.appellation || !F.lot) return A.champs;
    if (F.couleur !== 'Rouge') return A.couleur;
    if (F.degre === null || !prec(F.degre, v.degre)) return A.degre(v);
    if (!F.ingr.has('raisins')) return A.raisins;
    if (!F.bio) return A.bio;
    if (!F.ingr.has('sulfites')) return A.sulfites;
    for (const C of HX.categories) for (const i of C.ingredients) if (F.ingr.has(i.id) && !HX.ingredients.includes(i.id)) return A.enTrop(i.nom);
    if (!prec(F.glucides, v.glucides)) return A.glucides(v);
    if (!prec(F.sucres, v.sucres)) return A.sucres(v);
    if (!F.energie || !F.base || !prec(F.base.degre, F.degre) || !prec(F.base.glucides, F.glucides)) return A.energie;
    return null;
  }
  publier() {
    if (this.publiee) return null;
    const err = this.verifier();
    if (err) return err;
    this.publiee = true;
    son.jouer('succes');
    this.j.hud.banniere(...HX.bannieres.publiee, 3); this.j.hud.dire(HX.dialogues.publiee);
    return null;
  }
  // la fiche vue côté consommateur (« Testez-moi ! », ou le lien du SMS de la fin)
  vue() {
    if (this.publiee && !this.testee) { this.testee = true; if (this.etape === 'jour') this.j.hud.dire(HX.dialogues.teste); }
  }
  regler(k, val) { const P = this.fiche.perso; if (k in P) P[k] = val; }
  // « Télécharger le QR code » : le titre et le pied de page restent (le jeu le rappelle)
  telecharger() {
    const P = this.fiche.perso;
    if (!P.titre) return HX.app.titre;
    if (!P.pied) return HX.app.pied;
    this.telecharge = true;
    return null;
  }
  // envoyé à l'imprimerie (la feuille de partage du téléphone) : le BAT arrive un peu plus tard
  envoyer() {
    if (!this.telecharge || this.envoye) return;
    this.envoye = true; this.tBat = BAT; this.fil = 'imprimerie';
    son.jouer('envoye');
    this.j.hud.banniere(...HX.bannieres.envoye, 3); this.j.hud.dire(HX.dialogues.envoye);
  }
  // « Bon pour accord » : l'imprimeur imprime, on peut lui amener les bouteilles
  accord() {
    if (this.bat !== 'recu') return;
    this.bat = 'ok'; this.tImprime = 1.5; this.itin = null;
    son.jouer('envoi');
    const D = HX.dialogues; this.j.hud.banniere(...HX.bannieres.bat, 3); this.j.hud.dire(!this.daeAller ? D.batOkDae : !this.attelee ? D.batOk : this.charge ? D.batOkEntrepot : D.batOkCaves);
  }

  /* ------------------------------------------------------------ Gamma 2 (le portable du bureau du chai, le navigateur) */
  // Le DAE des palox (Teddy, 13/12/2026 ; textes.js HABILLAGE.dae, ses sources ; pc.js : la fenêtre Gamma 2) : à l'aller,
  // on le saisit et on l'émet, avant de partir (sans lui, les palox ne quittent pas le domaine : retenir) ; l'imprimeur
  // l'apure à l'arrivée ; au retour, c'est lui qui émet le DAE, et on l'apure (on accuse réception) une fois les palox
  // rangés au chai. Ni numéro d'accise ni numéro de DAE (aucune source n'en donne le format).
  // le DAE d'aller attendu (pc.js, main.js : Gamma 2 mis en évidence) : les palox sur la remorque, pas encore partis
  // le QR code envoyé, le BAT pas encore là (l'imprimerie y travaille, ou elle est fermée) : le DAE des palox se fait en
  // attendant, à toute heure (13/12/2026 : le soir, l'objectif redisait « Envoyez le QR code », déjà envoyé ; banc fermeture)
  get daeEnAttendant() { return this.envoye && this.bat !== 'recu' && this.bat !== 'ok' && !this.daeAller; }
  get daeAFaire() { return this.etape === 'jour' && this.prete && !this.daeAller && !this.livre && !this.sms; }
  // le DAE du retour à apurer : les palox rangés au chai par Marc
  get apurerAFaire() { return this.etape === 'jour' && (this.rentree || this.marc) && !this.apure; } // (dès la remorque posée au chai)
  // (une partie des portes ouvertes reprise : la mission 3 est derrière, ses DAE aussi)
  get apureFait() { return this.apure || !!(this.j.portes && this.j.portes.actif); }
  get daeFait() { return this.daeAller || this.livre || this.sms || this.rentree || this.apureFait; }
  // « Saisir DAE » : la saisie s'ouvre (à toute heure, dès le matin) ; refusée (rend la raison) le DAE émis ou les palox partis
  saisirDae() {
    const R = HX.dae.refus;
    if (this.daeAller) return R.fait;
    if (this.etape !== 'jour' || this.livre || this.sms) return R.parti;
    if (!this.brouillonDae) this.brouillonDae = { etape: 1, nationale: false, dest: null, mention: false, article: null, qte: 0 };
    return null;
  }
  // la saisie : la case « Circulation nationale », le destinataire, la mention, l'article, la quantité (d : un palox de plus
  // ou de moins)
  reglerDae(k, v) {
    const B = this.brouillonDae, X = HX.interv;
    if (!B) return;
    if (k === 'nationale') B.nationale = !B.nationale; else if (k === 'dest') B.dest = v; else if (k === 'mention') B.mention = true;
    else if (k === 'article') B.article = v;
    else if (k === 'qte') B.qte = Math.max(0, Math.min(X.max, B.qte + Math.sign(v) * X.parPalox));
  }
  annulerDae() { this.brouillonDae = null; }
  // les étapes 1 à n de la saisie correspondent-elles ? null si oui, sinon ce qui ne va pas (le jeu le dit)
  verifierDae(n = 3) {
    const B = this.brouillonDae, R = HX.dae.refus, X = HX.interv, q = X.palox * X.parPalox, nb = x => x.toLocaleString('fr-FR');
    if (!B) return this.daeAller ? R.fait : R.parti;
    if (!B.nationale) return R.nationale;
    if (!B.dest) return R.destinataire;
    if (B.dest !== 'imprimerie') return R.coop;
    if (n < 2) return null;
    if (!B.mention) return R.mention;
    if (n < 3) return null;
    if (!B.article) return R.article;
    if (B.article === 'habille') return R.habille;
    if (B.article !== X.vin) return R.autre(X.tb(B.article));
    if (!B.qte) return R.qte0;
    if (B.qte !== q) return R.qte(nb(B.qte), nb(q));
    return null;
  }
  // « Suivant » : l'étape en cours vérifiée ; « Précédent »
  suivantDae() { const B = this.brouillonDae; if (!B) return null; const e = this.verifierDae(B.etape); if (!e) B.etape = Math.min(3, B.etape + 1); return e; }
  precedentDae() { const B = this.brouillonDae; if (B) B.etape = Math.max(1, B.etape - 1); }
  // ce qu'il faut toucher ensuite (pc.js : mis en évidence) : 'nationale', 'dest', 'mention', 'article', 'plus', 'moins',
  // 'suivant', 'emettre'
  get guideDae() {
    const B = this.brouillonDae, X = HX.interv, q = X.palox * X.parPalox;
    if (!B) return null;
    if (B.etape === 1) return !B.nationale ? 'nationale' : B.dest !== 'imprimerie' ? 'dest' : 'suivant';
    if (B.etape === 2) return !B.mention ? 'mention' : 'suivant';
    return B.article !== X.vin ? 'article' : B.qte < q ? 'plus' : B.qte > q ? 'moins' : 'emettre';
  }
  // « Émettre le DAE » (pc.js, après l'attente de Gamma 2) : les palox peuvent partir ; sinon, rend la raison
  emettreDae() {
    if (this.daeAller) return HX.dae.refus.fait;
    const e = this.verifierDae(3);
    if (e) return e;
    this.daeAller = true; this.brouillonDae = null; this.itin = null; this.departDit = 0;
    son.jouer('succes');
    this.j.hud.banniere(...HX.bannieres.dae, 3); this.j.hud.dire(HX.dialogues.daeEmis);
    return null;
  }
  // « Accuser réception » du DAE du retour : possible ? null si oui, sinon la raison (les palox pas encore au chai)
  peutApurer() {
    const R = HX.dae.refus;
    if (this.apureFait) return R.apure;
    if (!this.sms) return R.aucun;
    if (this.etape !== 'jour' || !(this.rentree || this.marc)) return R.pasArrive;
    return null;
  }
  apurerDae() {
    const e = this.peutApurer();
    if (e) return e;
    this.apure = true; this.itin = null;
    son.jouer('succes');
    this.j.hud.banniere(...HX.bannieres.apure, 3); this.j.hud.dire(HX.dialogues.apure);
    return null;
  }

  /* ------------------------------------------------------------ Vitisoft (le portable du bureau du chai) */
  // L'intervention d'habillage (Teddy, 12/12/2026 ; ses écrans d'après le SAV de Vitisoft, 13/12/2026 ; textes.js
  // HABILLAGE.interv, ses sources ; pc.js : les écrans Produits et Interventions) : les six palox rangés au chai, le DAE du
  // retour apuré, on la note dans Vitisoft : du Clos 2025 TB au Clos 2025 habillé ; le stock montre ensuite le Clos 2025
  // habillé, prêt à vendre, et ce qui reste TB. Seulement sur l'ordinateur : Vitisoft n'a pas d'appli téléphone.
  get intervAFaire() { return this.etape === 'jour' && this.rentree && this.apure && !this.interv; }
  // l'habillage du Clos 2025 est-il noté ? (une partie des portes ouvertes reprise : la mission 3 est derrière, l'état de
  // l'habillage n'est pas gardé avec elle)
  get intervFaite() { return this.interv || !!(this.j.portes && this.j.portes.actif); }
  // le jour où il a été noté (sinon, celui d'une partie où tout a tenu : la veille des portes ouvertes, journees.js)
  get jourInterv() { return this.minInterv != null ? jourDe(this.minInterv) : this.j.journees ? this.j.journees.debut('portes') - 1 : 2; }
  // Le stock en bouteilles du domaine (pc.js : Produits) : [produit, nom, TB, habillées]. Le Clos 2025 : ses six palox et
  // le carton ouvert du chai (cinq bouteilles une fois l'échantillon parti au labo), TB, puis les palox habillés ; les
  // ventes de la caisse et la dégustation des portes ouvertes décomptées (« La vente décompte le stock »)
  // (et les bouteilles de la mission 6, une fois la mise notée : mission6.js)
  stock() {
    const X = HX.interv, neuves = this.j.mise ? this.j.mise.misEnStock : 0, P4 = this.j.portes, vendu = {}, fait = this.intervFaite;
    if (P4) for (const t of [...P4.caisse.tickets, ...(P4.degust.facture ? [P4.degust.facture] : [])]) for (const [id, q] of t.lignes) vendu[id] = (vendu[id] || 0) + q;
    const palox = X.palox * X.parPalox, carton = this.echantillon === 'aucun' && !fait ? X.carton : X.carton - 1;
    return X.stock.map(([id, nom, nues, hab]) => {
      if (id === X.vin) { nues = carton + (fait ? 0 : palox); hab = fait ? palox : 0; }
      if (id === 'closBlanc') nues += neuves;
      return [id, nom, nues, Math.max(0, hab - (vendu[id] || 0))];
    });
  }
  // les interventions validées, la plus récente d'abord : [numéro, date, titre, produit prélevé, produit final ajouté,
  // bouteilles]
  interventions() {
    const X = HX.interv, L = X.anciennes.map(([n, d, t, id, q]) => [n, d, t, X.tb(id), X.hab(id), q]);
    if (this.intervFaite) L.unshift([X.numero, dateJeu(this.jourInterv, 'chiffres'), X.titre, X.tb(X.vin), X.hab(X.vin), X.palox * X.parPalox]);
    const m6 = this.j.mise && this.j.mise.ligneInterv; if (m6) L.unshift(m6);
    return L;
  }
  // « Ajouter Intervention » : la saisie s'ouvre ; refusée (rend la raison) tant que les palox ne sont pas rangés au chai,
  // ou le DAE du retour pas apuré
  nouvelleIntervention() {
    const R = HX.interv.refus;
    if (this.interv) return R.fait;
    if (this.etape !== 'jour' || !this.rentree) return R.pasPret;
    if (!this.apure) return R.gamma;
    if (!this.brouillon) this.brouillon = { mode: null, preleve: null, qte: 0, final: null, titre: false };
    return null;
  }
  // la saisie : sur le stock principal ou entre dépôts, le produit prélevé, la quantité (d : +1 ou -1, un palox de plus ou de
  // moins), le produit final ajouté, le titre (touché : le personnage le tape)
  reglerInterv(k, v) {
    const B = this.brouillon, X = HX.interv;
    if (!B) return;
    if (k === 'mode') B.mode = v; else if (k === 'preleve') B.preleve = v; else if (k === 'final') B.final = v; else if (k === 'titre') B.titre = true;
    else if (k === 'qte') B.qte = Math.max(0, Math.min(X.max, B.qte + Math.sign(v) * X.parPalox));
  }
  annulerIntervention() { this.brouillon = null; }
  // ce qu'il faut toucher ensuite (pc.js : mis en évidence) : 'principal', 'preleve', 'plus', 'moins', 'final', 'titre',
  // 'valider'
  get guideInterv() {
    const B = this.brouillon, X = HX.interv, q = X.palox * X.parPalox;
    if (!B) return null;
    return B.mode !== 'principal' ? 'principal' : B.preleve !== X.vin ? 'preleve' : B.qte < q ? 'plus' : B.qte > q ? 'moins' : B.final !== X.vin ? 'final' : !B.titre ? 'titre' : 'valider';
  }
  // la saisie correspond-elle à ce qui a été habillé ? null si oui, sinon ce qui ne va pas (le jeu le dit)
  verifierInterv() {
    const B = this.brouillon, X = HX.interv, R = X.refus, q = X.palox * X.parPalox, nb = n => n.toLocaleString('fr-FR');
    if (!B) return R.pasPret;
    if (B.mode !== 'principal') return B.mode ? R.depots : R.mode;
    if (!B.preleve) return R.preleve;
    const S = this.stock().find(s => s[0] === B.preleve);
    if (B.preleve !== X.vin) return R.autreVin(X.tb(B.preleve));
    if (!B.qte) return R.qte0;
    if (B.qte > S[2]) return R.trop(X.tb(B.preleve), nb(S[2]));
    if (B.qte !== q) return R.qte(nb(B.qte), nb(q));
    if (!B.final) return R.final;
    if (B.final !== X.vin) return R.autreFinal(X.hab(B.final));
    if (!B.titre) return R.titre;
    return null;
  }
  // « Valider l'intervention » : l'habillage noté (la mission est gagnée : finir) ; sinon, rend la raison
  noterIntervention() {
    const R = HX.interv.refus;
    if (!this.intervAFaire) return this.interv ? R.fait : this.etape === 'jour' && this.rentree ? R.gamma : R.pasPret;
    const err = this.verifierInterv();
    if (err) return err;
    this.interv = true; this.minInterv = this.j.minutes; this.brouillon = null; this.itin = null;
    this.finir();
    return null;
  }
}
