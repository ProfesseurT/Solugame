// Les engins qu'on prend et qu'on rend (Teddy, 26/12/2026 : « On peut vraiment conduire et voler tous les véhicules du
// jeu ») : le chariot élévateur de la tonnellerie (figé dans le décor de sa cour), celui de l'imprimerie (Julien), celui de
// la mairie (les portes ouvertes : fete.js) et le gerbeur du domaine (remorque.js : transpalette, sous le hangar).
// Pris, l'engin quitte le décor (sa boîte, ses triangles ou son groupe) et main.js en met un vrai à sa place, comme une
// machine de la coopérative (machineConduite, Machine) ; il revient le lendemain matin (main.js : rendreMachines), ou tout
// de suite quand une mission en a besoin (main.js : rendreEngin, appelé par ce qui s'en sert). Pendant que quelqu'un s'en
// sert, l'étiquette le dit (pourquoi) et l'on ne le prend pas. Le tracteur levé sur le pont de l'atelier de la CUMA, une
// roue démontée, ne roule pas : l'étiquette le dit aussi.
import { ENGINS } from './textes.js';

export class EnginsPretes {
  // c : { col, sol, camera, effacer(P), tonnellerie : la plage de celui de la cour (monde.js : lieux.tonnellerie.engin),
  // julien, gerbeur : leurs modèles ; mairie() : le sien, ou null tant qu'il n'est pas sorti ; creerMairie() ;
  // occupe : { eJ, eM, eT } : quelqu'un s'en sert-il ? ; pont : { x, y, z } }
  constructor(c) {
    this.c = c; this.l = [];
    this.e = {
      e0: { id: 'e0', genre: 'elevateur', couleur: '#e0b13a', demi: [0.6, 1.6], P: c.tonnellerie.P, pose: c.tonnellerie },
      eJ: { id: 'eJ', genre: 'elevateur', couleur: '#e0b13a', demi: [0.6, 1.6], ch: c.julien },
      eM: { id: 'eM', genre: 'elevateur', couleur: '#4f7a3a', demi: [0.6, 1.6], ch: null },
      eT: { id: 'eT', genre: 'gerbeur', demi: [0.55, 1.5], ch: c.gerbeur },
    };
    this.pont = { id: 'eP', genre: 'etroit', demi: [1.0, 1.8], h: 0, pourquoi: ENGINS.pont, ...c.pont };
  }
  // ceux qu'on peut prendre maintenant, et ceux qui servent (pourquoi : la raison) ; ox, oz : l'origine du vrai (son essieu
  // avant : cooperative.js, machineConduite)
  liste() {
    const l = this.l; l.length = 0;
    for (const k in this.e) {
      const e = this.e[k];
      if (k === 'eM') e.ch = this.c.mairie();
      if (e.pris || (e.ch === null) || (e.ch && !e.P && !e.ch.boite && !this.c.occupe[k]())) continue;
      const g = e.ch ? e.ch.groupe : null, x = g ? g.position.x : e.pose.x, z = g ? g.position.z : e.pose.z, h = g ? g.rotation.y : e.pose.h;
      const s = Math.sin(h), co = Math.cos(h), av = e.genre === 'gerbeur' ? 2.12 : 0.62, m = e.genre === 'gerbeur' ? 0.75 : 0.3;
      e.x = x + s * m; e.z = z + co * m; e.h = h; e.ox = x + s * av; e.oz = z + co * av; e.y = g ? g.position.y : this.c.sol(x, z);
      e.pourquoi = this.c.occupe[k] && this.c.occupe[k]() ? ENGINS.sert[k] : null;
      l.push(e);
    }
    l.push(this.pont);
    return l;
  }
  // pris : il quitte sa place
  prendre(id) {
    const e = this.e[id];
    if (!e || e.pris) return false;
    if (id === 'eM' && !e.ch) e.ch = this.c.creerMairie();
    e.pris = true;
    if (e.P) this.c.effacer(e, true);
    else { e.ch.pris = true; e.ch.groupe.visible = false; if (e.ch.boite) { this.c.col.retirer(e.ch.boite); e.boite = e.ch.boite; e.ch.boite = null; } }
    return true;
  }
  // rendu : à sa place d'avant (ce qui s'en sert le remet ensuite où il le faut)
  rendre(id) {
    const e = this.e[id];
    if (!e || !e.pris) return;
    e.pris = false;
    if (e.P) this.c.effacer(e, false);
    else { e.ch.pris = false; if (e.boite) { if (!e.ch.boite && (id !== 'eM' || this.c.mairie())) { this.c.col.remettre(e.boite); e.ch.boite = e.boite; } e.boite = null; } }
  }
}
