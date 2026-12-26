import https from 'https';
import fs from 'fs';

async function fetchFull(name) {
  return new Promise((resolve, reject) => {
    https.get(`https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/${name}`, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => resolve(d));
      res.on('error', reject);
    });
  });
}

const GENERIC_CLASSES = new Set([
  'physical anatomical entity',
  'anatomical entity',
  'anatomical structure',
  'material anatomical entity',
  'cardinal organ part',
  'organ region',
  'organ zone',
  'organ',
  'solid organ',
  'cavitated organ',
  'organ with cavitated organ parts',
  'nonparenchymatous organ',
  'human body',
  'body proper'
]);

async function run() {
  const [partof, isa] = await Promise.all([
    fetchFull('partof_element_parts.txt'),
    fetchFull('isa_element_parts.txt')
  ]);

  const fd = fs.openSync('public/models/corpo-humano.glb', 'r');
  const chunkHeader = Buffer.alloc(8);
  fs.readSync(fd, chunkHeader, 0, 8, 12);
  const chunkLen = chunkHeader.readUInt32LE(0);
  const jsonBuf = Buffer.alloc(chunkLen);
  fs.readSync(fd, jsonBuf, 0, chunkLen, 20);
  fs.closeSync(fd);
  const gltf = JSON.parse(jsonBuf.toString('utf8'));
  const meshNames = gltf.meshes.map(m => m.name);

  const fjToConcepts = new Map();
  for (const line of [...partof.split('\n'), ...isa.split('\n')]) {
    const parts = line.split('\t');
    if (parts.length >= 3) {
      const fma = parts[0].trim();
      const name = parts[1].trim();
      const fj = parts[2].trim();
      if (!GENERIC_CLASSES.has(name.toLowerCase())) {
        if (!fjToConcepts.has(fj)) fjToConcepts.set(fj, []);
        fjToConcepts.get(fj).push({ fma, name });
      }
    }
  }

  const sampleBones = new Set();
  const sampleMuscles = new Set();
  const sampleVascular = new Set();

  for (const fid of meshNames) {
    const baseFid = fid.replace(/M$/, '');
    const concepts = fjToConcepts.get(fid) || fjToConcepts.get(baseFid) || [];
    if (concepts.length > 0) {
      const specific = concepts[concepts.length - 1].name;
      const allText = concepts.map(c => c.name.toLowerCase()).join(' ');
      if (allText.includes('bone') || allText.includes('vertebra') || allText.includes('rib') || allText.includes('femur') || allText.includes('patella') || allText.includes('tibia') || allText.includes('fibula') || allText.includes('humerus') || allText.includes('radius') || allText.includes('ulna') || allText.includes('mandible') || allText.includes('cartilage') || allText.includes('tooth')) {
        sampleBones.add(specific);
      } else if (allText.includes('muscle') || allText.includes('belly') || allText.includes('tendon')) {
        sampleMuscles.add(specific);
      } else if (allText.includes('artery') || allText.includes('vein') || allText.includes('aorta') || allText.includes('heart') || allText.includes('caval')) {
        sampleVascular.add(specific);
      }
    }
  }

  console.log('Sample Bone terms (30):', [...sampleBones].slice(0, 30));
  console.log('\nSample Muscle terms (30):', [...sampleMuscles].slice(0, 30));
  console.log('\nSample Vascular terms (30):', [...sampleVascular].slice(0, 30));
}

run();
