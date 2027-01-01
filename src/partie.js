// « Ma partie » (Teddy, 23/12/2026 : « via un menu : recommencer le jeu de zéro et exporter, importer mon jeu quelque part ») :
// une fenêtre (index.html : #ma-partie, un <dialog>), ouverte à l'accueil et depuis les Réglages du téléphone.
// - exporter : un fichier texte (sur téléphone, la feuille de partage), ou le même contenu copié, à coller où l'on veut ;
// - importer : le fichier ou le texte collé, relu et vérifié en entier avant de toucher à quoi que ce soit, puis confirmé ;
// - recommencer : tout effacer, après confirmation.
// Le format, sa vérification et l'effacement : sauvegarde.js (exporter, lireExport, importer, toutEffacer). Importer et
// recommencer rechargent la page : tout repart de ce qui est gardé.
import { MA_PARTIE as T } from './textes.js';
import { SAUVE } from './sauvegarde.js';
import { nomDomaine, nommerDomaine, DOMAINE_DEFAUT, quandDomaine } from './outils.js';

const $ = id => document.getElementById(id);
const MAX = 2e6; // (caractères : une partie en fait quelques milliers)
let C = null, lu = null; // C : { sauver, libelle } (main.js) ; lu : l'import qui attend sa confirmation

const dire = (t, erreur = false) => { $('mp-dit').textContent = t; $('mp-dit').classList.toggle('non', erreur); };
// « Mission 2 en cours · 1 mission gagnée sur 6 · enregistrée le 23/12/2026 à 14:05 »
function resume({ gagnees, partie }) {
  const n = Object.values(gagnees).filter(Boolean).length;
  if (!n && !partie) return T.vide;
  const d = partie && partie.quand ? new Date(partie.quand) : null;
  return [partie ? C.libelle(partie) : T.sansCours, T.gagnees(n), d && T.quand(d.toLocaleDateString('fr-FR'), d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }))].filter(Boolean).join(' · ');
}
// une question à la place des choix : ce qui va se passer, oui, non
function confirmer(titre, texte, oui, f) {
  $('mp-choix').hidden = true; $('mp-conf').hidden = false; dire('');
  $('mp-conf-h').textContent = titre; $('mp-conf-t').textContent = texte; $('mp-oui').textContent = oui; $('mp-oui').onclick = f;
  $('mp-non').focus();
}
function choix() {
  lu = null; $('mp-conf').hidden = true; $('mp-choix').hidden = false; $('mp-texte').value = ''; $('mp-fichier').value = '';
  $('mp-etat').textContent = SAUVE.essai ? T.essai : resume(SAUVE);
  const rien = !SAUVE.aGarder;
  for (const id of ['mp-exporter', 'mp-copier', 'mp-zero']) $(id).disabled = !!SAUVE.essai || rien;
  for (const id of ['mp-choisir', 'mp-coller', 'mp-texte']) $(id).disabled = !!SAUVE.essai;
  $('mp-domaine').value = nomDomaine(); $('mp-domaine').placeholder = DOMAINE_DEFAUT;
}
// Le nom du domaine (outils.js) : le lien de l'accueil le propose une fois en évidence (neuf : la fenêtre jamais ouverte
// dessus, aucun nom donné), puis le rappelle ; la fenêtre le change, à chaud (un essai du jeu fini : sans rien garder)
const VU = 'tournee-generale-domaine-vu';
const vu = () => { try { return nomDomaine() !== DOMAINE_DEFAUT || !!localStorage.getItem(VU); } catch (_) { return true; } };
function lien() {
  const b = $('bt-domaine'), neuf = !vu();
  b.classList.toggle('neuf', neuf); b.replaceChildren();
  if (neuf) b.textContent = T.domaine.neuf; else { const u = document.createElement('u'); u.textContent = T.domaine.lien(nomDomaine()); b.append(u); }
}
function nommer() {
  const avant = nomDomaine(), n = nommerDomaine($('mp-domaine').value, !SAUVE.essai && !SAUVE.clos);
  $('mp-domaine').value = n; dire(n === avant ? T.domaine.meme : n === DOMAINE_DEFAUT ? T.domaine.defaut(n) : T.domaine.change(n));
}
async function exporter() {
  const d = new Date(), z = n => String(n).padStart(2, '0'), nom = `tournee-generale-${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}.txt`;
  const f = new File([SAUVE.exporter()], nom, { type: 'text/plain' });
  // au doigt, la feuille de partage (Fichiers, mail, message) ; ailleurs, ou si elle échoue, un téléchargement
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })) {
    try { await navigator.share({ files: [f] }); dire(T.partage); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'), u = URL.createObjectURL(f);
  a.href = u; a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(u), 10000);
  dire(T.fichier(nom));
}
async function copier() {
  const t = SAUVE.exporter();
  try { await navigator.clipboard.writeText(t); dire(T.copie); } catch (_) {
    // (le presse-papiers refusé : le texte sélectionné, à copier à la main)
    $('mp-texte').value = t; $('mp-texte').focus(); $('mp-texte').select(); dire(T.copieMain);
  }
}
function proposer(t) {
  let txt = null;
  lu = t.length <= MAX ? SAUVE.lireExport(t) : null;
  if (lu) try { txt = resume(lu); } catch (_) { lu = null; } // (une partie que le jeu ne sait pas nommer : refusée)
  if (!lu) { dire(T.illisible, true); return; }
  confirmer(T.importer.titre, `${txt}. ${SAUVE.aGarder ? T.importer.remplace : T.importer.neuf}`, T.importer.oui, () => {
    if (SAUVE.importer(lu)) location.reload(); else { choix(); dire(T.plein, true); }
  });
}

let seule = false; // la fenêtre ouverte pour une seule question (confirmer)
export const maPartie = {
  brancher(c) {
    C = c;
    const D = $('ma-partie');
    // rien de ce qu'on fait ici n'atteint le jeu derrière (controles.js écoute la page entière)
    for (const e of ['keydown', 'keyup', 'pointerdown', 'pointermove', 'pointerup', 'wheel', 'contextmenu']) D.addEventListener(e, x => x.stopPropagation());
    $('bt-partie').addEventListener('click', () => this.ouvrir());
    $('bt-domaine').addEventListener('click', () => this.ouvrir('domaine'));
    $('mp-domaine-ok').addEventListener('click', nommer);
    $('mp-domaine').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); nommer(); } });
    lien(); quandDomaine(lien);
    $('mp-fermer').addEventListener('click', () => D.close());
    $('mp-exporter').addEventListener('click', exporter);
    $('mp-copier').addEventListener('click', copier);
    $('mp-choisir').addEventListener('click', () => $('mp-fichier').click());
    $('mp-fichier').addEventListener('change', async e => {
      const f = e.target.files[0]; if (!f) return;
      let t = ''; try { if (f.size <= MAX) t = await f.text(); } catch (_) { /* illisible */ }
      e.target.value = ''; proposer(t);
    });
    $('mp-coller').addEventListener('click', () => proposer($('mp-texte').value));
    $('mp-zero').addEventListener('click', () => confirmer(T.zero.titre, T.zero.texte, T.zero.oui, () => { SAUVE.toutEffacer(); location.reload(); }));
    $('mp-non').addEventListener('click', () => { if (seule) { seule = false; D.close(); } else { choix(); dire(''); } });
    D.addEventListener('close', () => { seule = false; $('mp-fermer').hidden = false; $('mp-h').hidden = false; D.classList.remove('nom'); $('mp-h').textContent = T.titre; });
  },
  // une seule question dans la fenêtre (main.js : une carte de mission touchée à l'accueil, une partie en cours) ; oui : f
  confirmer(titre, texte, oui, f) {
    const D = $('ma-partie'); choix(); seule = true; $('mp-fermer').hidden = true; $('mp-h').hidden = true;
    if (!D.open) D.showModal();
    confirmer(titre, texte, oui, () => { seule = false; D.close(); f(); });
  },
  // quoi : 'domaine', le nom du domaine sous le doigt (le lien de l'accueil, les Réglages du téléphone)
  ouvrir(quoi) {
    C.sauver(); choix(); dire(''); const D = $('ma-partie');
    // (01/01/2027) « Votre domaine » : le nom seul, et « Fermer » juste dessous (avant, toute la fenêtre « Ma partie » :
    // exporter, importer, recommencer, et « Fermer » sous le bas d'un téléphone)
    D.classList.toggle('nom', quoi === 'domaine'); $('mp-h').textContent = quoi === 'domaine' ? T.domaine.titre : T.titre;
    if (!D.open) D.showModal(); D.scrollTop = 0;
    if (quoi === 'domaine') { try { localStorage.setItem(VU, '1'); } catch (_) { /* navigation privée */ } lien(); $('mp-domaine').focus(); $('mp-domaine').select(); } else $('mp-fermer').focus();
  },
};
