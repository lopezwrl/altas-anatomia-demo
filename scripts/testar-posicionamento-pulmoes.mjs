import fs from 'fs';

// Verificar coordenadas
const fd1 = fs.openSync('public/models/corpo-humano.glb', 'r');
const chunkHeader1 = Buffer.alloc(8);
fs.readSync(fd1, chunkHeader1, 0, 8, 12);
const chunkLength1 = chunkHeader1.readUInt32LE(0);
const jsonBuf1 = Buffer.alloc(chunkLength1);
fs.readSync(fd1, jsonBuf1, 0, chunkLength1, 20);
fs.closeSync(fd1);
const gltf1 = JSON.parse(jsonBuf1.toString('utf8'));

const cat = JSON.parse(fs.readFileSync('data/fma_catalog.json', 'utf8'));

let minB = [Infinity, Infinity, Infinity];
let maxB = [-Infinity, -Infinity, -Infinity];

for (const m of gltf1.meshes) {
  const info = cat[m.name];
  if (info?.sistema === 'respiratorio') {
    const acc = gltf1.accessors[m.primitives[0].attributes.POSITION];
    if (acc?.min) {
      for (let i = 0; i < 3; i++) {
        if (acc.min[i] < minB[i]) minB[i] = acc.min[i];
        if (acc.max[i] > maxB[i]) maxB[i] = acc.max[i];
      }
    }
  }
}

const centerCorpo = [(minB[0]+maxB[0])/2, (minB[1]+maxB[1])/2, (minB[2]+maxB[2])/2];
console.log('Centro Árvore Brônquica (mm):', centerCorpo);

// Em metros (escala 0.001):
const centerCorpoMetros = centerCorpo.map(v => v * 0.001);
console.log('Centro Árvore Brônquica (metros):', centerCorpoMetros);

// Centro dos Lobos em pulmoes.glb (já calculados com rotação X de 90°):
const centerLobos = [-0.00064, 1.299, 0.0096];
console.log('Centro dos Lobos em pulmoes.glb:', centerLobos);

const offset = [
  centerCorpoMetros[0] - centerLobos[0],
  centerCorpoMetros[1] - centerLobos[1],
  centerCorpoMetros[2] - centerLobos[2]
];

console.log('Offset Exato para casar perfeitamente:', offset);
console.log(`x: \${offset[0].toFixed(4)}, y: \${offset[1].toFixed(4)}, z: \${offset[2].toFixed(4)}`);
