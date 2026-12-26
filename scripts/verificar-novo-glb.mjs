import fs from 'fs';

const fd = fs.openSync('public/models/corpo-humano.glb', 'r');
const chunkHeader = Buffer.alloc(8);
fs.readSync(fd, chunkHeader, 0, 8, 12);
const chunkLength = chunkHeader.readUInt32LE(0);
const jsonBuf = Buffer.alloc(chunkLength);
fs.readSync(fd, jsonBuf, 0, chunkLength, 20);
fs.closeSync(fd);
const gltf = JSON.parse(jsonBuf.toString('utf8'));

const requiredMeshes = [
  'Trachea_Bronchi',
  'Right_Lung_Superior_Lobe',
  'Right_Lung_Middle_Lobe',
  'Right_Lung_Inferior_Lobe',
  'Left_Lung_Superior_Lobe',
  'Left_Lung_Inferior_Lobe'
];

for (const name of requiredMeshes) {
  const node = gltf.nodes.find(n => n.name === name);
  const mesh = gltf.meshes.find(m => m.name === name);
  console.log(`Mesh: ${name} -> Node found: ${!!node}, Mesh found: ${!!mesh}`);
  if (mesh) {
    const acc = gltf.accessors[mesh.primitives[0].attributes.POSITION];
    console.log(`   min: [${acc.min.map(v => v.toFixed(1)).join(', ')}] max: [${acc.max.map(v => v.toFixed(1)).join(', ')}]`);
  }
}

// Check skin removal
const hasSkin = gltf.meshes.some(m => m.name === 'FJ2810');
console.log('Skin FJ2810 removed:', !hasSkin);
