import fs from 'fs';

const partof = fs.readFileSync('data/cache_partof.txt', 'utf8');
const partofInclusion = fs.readFileSync('data/cache_partof_parts_e.txt', 'utf8');

// Build parent-child graph if available or test candidate concept scoring
const fd = fs.openSync('public/models/corpo-humano.glb', 'r');
const chunkHeader = Buffer.alloc(8);
fs.readSync(fd, chunkHeader, 0, 8, 12);
const chunkLen = chunkHeader.readUInt32LE(0);
const jsonBuf = Buffer.alloc(chunkLen);
fs.readSync(fd, jsonBuf, 0, chunkLen, 20);
fs.closeSync(fd);
const gltf = JSON.parse(jsonBuf.toString('utf8'));
const meshNames = gltf.meshes.map(m => m.name);

// Map FJ to partof concepts in order
const fjPartof = new Map();
for (const line of partof.split('\n')) {
  const parts = line.split('\t');
  if (parts.length >= 3) {
    const fma = parts[0].trim();
    const name = parts[1].trim();
    const fj = parts[2].trim();
    if (fj) {
      if (!fjPartof.has(fj)) fjPartof.set(fj, []);
      fjPartof.get(fj).push({ fma, name });
    }
  }
}

// Test on sample FJs
const testFids = [
  'FJ3259', 'FJ3365', // Femur L/R
  'FJ3413', 'FJ3411', 'FJ1932', // Aorta
  'FJ2422', 'FJ2423', 'FJ2425', // Heart chambers
  'FJ1418', 'FJ1418M', // Gluteus maximus
  'FJ1446', 'FJ1446M', // Pectoralis major
  'FJ1467', 'FJ1468', // Deltoid
  'FJ1252', 'FJ1253', 'FJ1254' // Maxilla, mandible, tooth
];

for (const fid of testFids) {
  const baseFid = fid.replace(/M$/, '');
  let list = fjPartof.get(fid) || fjPartof.get(baseFid) || [];
  // Filter out whole body/systems
  const filtered = list.filter(item => {
    const n = item.name.toLowerCase();
    return !['human body', 'body proper', 'cardiovascular system', 'alimentary system', 'systemic arterial system', 'systemic arterial tree', 'vasculature of body', 'trunk', 'head', 'face', 'neck', 'thorax', 'abdomen', 'pelvis', 'upper limb', 'lower limb', 'free upper limb', 'free lower limb', 'right upper limb', 'left upper limb', 'right lower limb', 'left lower limb', 'anterior chest', 'thigh', 'leg', 'foot', 'arm', 'forearm', 'hand', 'chest wall', 'superficial chest wall', 'anterior chest wall', 'anterior superficial chest wall', 'thoracic segment of trunk', 'abdominal segment of trunk'].includes(n);
  });
  console.log(`${fid}:`, filtered);
}
