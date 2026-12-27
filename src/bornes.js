// Les bornes de recharge et les voitures électriques branchées (Teddy, 26/12/2026 : « des voitures electriques (certaines,
// pas toutes) »). Quatre endroits où il y en aurait : le parking du Grand Panier, la place du bourg près de la mairie, le
// parking de Solumatic (à la place de son ancienne borne, un simple poteau blanc) et le caveau de la coopérative.
// - construireBornes (monde.js) : leur fût, leur écran, leur trait vert allumé la nuit, la bande verte peinte au bout de
//   leur place ; renversables comme les autres poteaux (mobilier.js), au rang 17 du registre.
// - Bornes (main.js) : le câble. Branché, il va de la borne à la trappe de la voiture (engins.js : priseElec), en traînant
//   au sol ; sinon il pend, enroulé, au flanc de la borne. On prend la voiture : on la débranche d'abord (etapes, un geste) ;
//   un choc, une borne renversée l'arrachent. Rien n'est affiché : ni charge, ni prix, ni puissance.
import * as THREE from 'three';
import { B, C, T, fusion, teinter, compacter, indexer, MAT } from './modeles.js';
import { renversable } from './mobilier.js';
import { priseElec, modeleElec } from './engins.js';

const FUT = '#e9ebe8', SOMBRE = '#2b2f34', VERT = '#58b8a4', PEINT = '#5fa88f', CABLE = '#1d1f22';
// x, z : le fût ; y : son sol ; cap : vers où regarde son écran (vers la place) ; place : [x, z] du bout peint de la place et
// sa largeur ; auto : [x, z] de la voiture qui y est branchée au départ (une électrique garée là : main.js), ou null
export const BORNES = [
  { nom: 'grand-panier', x: -50.75, z: -146.25, y: 0.03, cap: 0, place: [-49.5, -145.75], auto: [-49.5, -143.2] },
  { nom: 'place', x: 119.6, z: -73.7, y: 0, cap: 0, place: null, auto: null },
  { nom: 'solumatic', x: 284.55, z: 76.2, y: 0, cap: Math.PI, place: [285.8, 75.2], auto: [285.8, 73.1] },
  { nom: 'cooperative', x: 143.2, z: -284.0, y: 20.05, cap: Math.PI, place: [141.7, -284.75], auto: [141.7, -287.6] },
];
const H_PRISE = 0.92; // la hauteur de la sortie du câble

export function construireBornes({ bati, contact, plusTard, col, lier, sansHerbe }) {
  for (const b of BORNES) {
    const { x, z, y } = b, s = Math.cos(b.cap), it = renversable('borne', x, z); // (s : 1, l'écran vers le sud ; -1, vers le nord)
    it.rang = 17; b.it = it;
    const f = 0.13 * s, trait = B(0.05, 0.62, 0.012, VERT, x - 0.1, y + 0.72, z + f); teinter(trait, '#bff3df', T.lampe);
    bati.push(...it.geos(
      B(0.42, 0.1, 0.34, '#8f8c85', x, y + 0.05, z), B(0.32, 1.42, 0.24, FUT, x, y + 0.81, z), B(0.34, 0.05, 0.26, SOMBRE, x, y + 1.545, z),
      B(0.26, 0.2, 0.014, SOMBRE, x, y + 1.32, z + f), B(0.18, 0.12, 0.006, '#3f8f86', x, y + 1.33, z + f * 1.06), trait,
      B(0.33, 0.12, 0.245, VERT, x, y + 0.24, z), C(0.055, 0.055, 0.03, 10, SOMBRE, x + 0.06, y + H_PRISE, z + f, 'z'),
      B(0.05, 0.16, 0.1, SOMBRE, x + 0.185, y + 1.12, z)));
    if (b.place) bati.push(B(2.2, 0.01, 0.14, PEINT, b.place[0], y + 0.012, b.place[1]), B(0.5, 0.01, 0.5, PEINT, b.place[0], y + 0.012, b.place[1] + s * 0.5));
    if (contact) { const a0 = contact.a.length; contact.tache(x, z, 0.42, 0.36, 0.3, y + 0.06); it.tache(a0, contact.a.length); }
    if (sansHerbe) sansHerbe.push([x - 0.3, z - 0.3, x + 0.3, z + 0.3]);
    plusTard.push(() => { const q = it.differee([x - 0.2, z - 0.17, x + 0.2, z + 0.17]), k = lier(q, col.boite(...q)); if (y > 1) col.etager(k, y); });
  }
  return BORNES;
}

// un câble : un tube le long des points P (monde), rapporté à (ox, oy, oz)
function tube(P, r = 0.017, n = 26) {
  const c = new THREE.CatmullRomCurve3(P, false, 'centripetal'), g = new THREE.TubeGeometry(c, n, r, 5).toNonIndexed(); g.deleteAttribute('uv');
  return teinter(g, CABLE, 0);
}
export class Bornes {
  // c : { scene, lod, garees: () => les voitures garées (main.js : SOURCES_GAREES), son, sol }
  constructor(c) {
    this.c = c; this.t = 0; this.l = [];
    for (const b of BORNES) {
      const o = { b, g: null, x: 0, z: 0, h: 0, branche: null, range: null, tenu: 0 };
      // enroulé au flanc de la borne : trois boucles, la prise dans son support
      const cx = b.x + 0.215, P = [];
      for (let i = 0; i <= 30; i++) { const a = i / 30 * 3 * Math.PI * 2 + Math.PI / 2; P.push(new THREE.Vector3(cx + 0.012 * Math.sin(i * 1.7), b.y + 0.86 + Math.sin(a) * 0.24, b.z + Math.cos(a) * 0.15)); }
      o.range = this.maille(fusion([tube(P, 0.016, 60), B(0.07, 0.16, 0.07, SOMBRE, cx - 0.02, b.y + 1.13, b.z)]), b);
      if (b.auto) {
        const g = c.garees().find(g => Math.hypot(g.x - b.auto[0], g.z - b.auto[1]) < 0.4), nom = g && (g.m ? g.m.userData.nom : g.nom);
        if (g && modeleElec(nom)) this.brancher(o, g, nom);
      }
      this.l.push(o); this.voir(o);
    }
  }
  maille(g, b) {
    const m = new THREE.Mesh(compacter(indexer(g, true)), MAT); m.name = 'câble de recharge'; m.matrixAutoUpdate = false;
    const G = new THREE.Group(); G.add(m); this.c.scene.add(G); // (le groupe : branché ou non ; le maillage : de près seulement, lod.js)
    G.userData.h = this.c.lod.ajouter(m, { portee: 45, centre: { x: b.x, y: b.y, z: b.z } }); return G;
  }
  brancher(o, g, nom) {
    const b = o.b, [px, py, pz] = priseElec(nom), co = Math.cos(g.h), si = Math.sin(g.h), y0 = g.y || 0;
    const m = (x, y, z) => new THREE.Vector3(g.x + x * co + z * si, y0 + y, g.z + z * co - x * si), V = (x, y, z) => new THREE.Vector3(x, y, z), s = Math.cos(b.cap);
    const A = V(b.x + 0.06, b.y + H_PRISE, b.z + 0.14 * s), E = m(px + 0.1, py, pz), F = m(px + 0.3, 0.03, pz - 0.1), sol = Math.max(b.y, y0) + 0.055;
    const D = V(b.x + 0.08, sol, b.z + 0.42 * s), mx = (D.x + F.x) / 2 + 0.1 * co, mz = (D.z + F.z) / 2 - 0.1 * si;
    F.y = sol;
    const poignee = [m(px + 0.005, py, pz), m(px + 0.12, py, pz)], prise = teinter(new THREE.TubeGeometry(new THREE.LineCurve3(...poignee), 1, 0.034, 7).toNonIndexed(), SOMBRE, 0); prise.deleteAttribute('uv');
    o.branche = this.maille(fusion([tube([A, V(b.x + 0.07, b.y + H_PRISE - 0.06, b.z + 0.26 * s), V(b.x + 0.07, b.y + 0.35, b.z + 0.32 * s), D, V(mx, sol, mz), F, m(px + 0.24, py - 0.2, pz - 0.02), E], 0.017, 40), prise]), b);
    o.g = g; o.x = g.x; o.z = g.z; o.h = g.h; o.prise = m(px + 0.62, 0, pz); o.cap = g.h - Math.PI / 2; o.py = py;
  }
  // ce qui se voit : la borne debout, son câble branché ou enroulé ; renversée, ni l'un ni l'autre
  voir(o) {
    const debout = o.b.it.etat === 'debout';
    o.debout = debout; o.range.visible = debout && !o.g; if (o.branche) o.branche.visible = !!o.g;
  }
  debrancher(o) {
    if (!o.g) return;
    o.g = null; o.tenu = 0;
    if (o.branche) { this.c.scene.remove(o.branche); o.branche.children[0].geometry.dispose(); this.c.lod.retirer(o.branche.userData.h); o.branche = null; }
    this.voir(o);
  }
  de(g) { return this.l.find(o => o.g === g) || null; }
  // quatre fois par seconde : la voiture branchée partie, prise ou bougée (un choc), la borne renversée : le câble se rend
  maj(dt) {
    if ((this.t -= dt) > 0) return;
    this.t = 0.25;
    let L = null;
    for (const o of this.l) {
      if (o.tenu > 0) { o.tenu -= 0.25; continue; } // (on est en train de la débrancher : etapes)
      if (o.g && (L = L || this.c.garees(), o.g.pris || Math.hypot(o.g.x - o.x, o.g.z - o.z) > 0.15 || Math.abs(o.g.h - o.h) > 0.08 || o.b.it.etat !== 'debout' || !L.includes(o.g))) this.debrancher(o);
      if (o.debout !== (o.b.it.etat === 'debout')) this.voir(o);
    }
  }
  // les gestes pour la débrancher avant de monter : aller à la trappe, tendre la main, tirer la prise (gestes.js)
  etapes(g, gestes) {
    const o = this.de(g);
    if (!o) return [];
    const j = () => gestes.j, dy = o.py - 0.02;
    let tire = false;
    o.tenu = 8;
    return [...gestes.allerA(() => o.prise, () => o.cap), {
      duree: 0.85,
      maj: (dt, t, u) => {
        const p = j(), w = Math.sin(Math.PI * Math.min(1, u * 1.05)), s = p.saisir || (p.saisir = { x: 0, y: 0, z: 0, w: 0 });
        s.x = 0.12; s.y = dy / p.m.echelle; s.z = 0.5 - 0.16 * Math.max(0, u - 0.5) * 2; s.w = Math.max(0, w);
        if (u > 0.5 && !tire) { tire = true; this.c.son.jouer('debranche'); this.debrancher(o); }
        if (u >= 1) s.w = 0;
        gestes.immobile(dt, t);
      },
    }];
  }
}
