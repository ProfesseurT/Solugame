// Les morceaux de shader de three.js tels qu'il les livre, copiés avant que modeles.js ne les retouche (brume, lumière des
// intérieurs, étalonnage) : la maquette de l'accueil (maquette.js) se dessine avec ceux-là. À importer en premier (main.js).
import * as THREE from 'three';
export const CHUNKS = { ...THREE.ShaderChunk };
