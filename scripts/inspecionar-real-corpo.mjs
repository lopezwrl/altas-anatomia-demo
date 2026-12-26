import fs from 'fs';

const fd = fs.openSync('public/models/corpo-humano.glb', 'r');
const chunkHeader = Buffer.alloc(8);
fs.readSync(fd, chunkHeader, 0, 8, 12);
const chunkLen = chunkHeader.readUInt32LE(0);
const jsonBuf = Buffer.alloc(chunkLen);
fs.readSync(fd, jsonBuf, 0, chunkLen, 20);
fs.closeSync(fd);
const gltf = JSON.parse(jsonBuf.toString('utf8'));

console.log('Total de malhas em corpo-humano.glb: ' + gltf.meshes.length);

const cat = JSON.parse(fs.readFileSync('data/fma_catalog.json', 'utf8'));

// Check what systems are actually present in the meshes
const counts = {};
const samples = {};

for (const m of gltf.meshes) {
  const item = cat[m.name];
  const sis = item ? item.sistema : 'DESCONHECIDO';
  counts[sis] = (counts[sis] || 0) + 1;
  if (!samples[sis]) samples[sis] = [];
  if (samples[sis].length < 10) {
    samples[sis].push(m.name + ' (' + (item ? item.nome.pt : 'sem nome') + ')');
  }
}

console.log('Distribuição das malhas do corpo-humano.glb:', counts);
for (const [sis, lista] of Object.entries(samples)) {
  console.log('\nSistema: ' + sis);
  lista.forEach(x => console.log('  - ' + x));
}
