import fs from 'fs';

const partof = fs.readFileSync('data/cache_partof.txt', 'utf8');
const isa = fs.readFileSync('data/cache_isa.txt', 'utf8');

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

const fjToConcepts = new Map();
for (const line of [...partof.split('\n'), ...isa.split('\n')]) {
  const parts = line.split('\t');
  if (parts.length >= 3) {
    const fma = parts[0].trim();
    const name = parts[1].trim();
    const fj = parts[2].trim();
    if (fj && !GENERIC_CLASSES.has(name.toLowerCase())) {
      if (!fjToConcepts.has(fj)) fjToConcepts.set(fj, []);
      fjToConcepts.get(fj).push({ fma, name });
    }
  }
}

// Read mesh list from GLB
const fd = fs.openSync('public/models/corpo-humano.glb', 'r');
const chunkHeader = Buffer.alloc(8);
fs.readSync(fd, chunkHeader, 0, 8, 12);
const chunkLen = chunkHeader.readUInt32LE(0);
const jsonBuf = Buffer.alloc(chunkLen);
fs.readSync(fd, jsonBuf, 0, chunkLen, 20);
fs.closeSync(fd);
const gltf = JSON.parse(jsonBuf.toString('utf8'));
const meshNames = gltf.meshes.map(m => m.name);

console.log('Total meshes in GLB:', meshNames.length);

const bones = [];
const muscles = [];
const vascular = [];
const others = [];

for (const fid of meshNames) {
  const baseFid = fid.replace(/M$/, '');
  const concepts = fjToConcepts.get(fid) || fjToConcepts.get(baseFid) || [];
  const allNames = concepts.map(c => c.name.toLowerCase()).join(' ');
  const primaryConcept = concepts.length > 0 ? concepts[0] : null;

  if (allNames.includes('bone') || allNames.includes('vertebra') || allNames.includes('rib') || allNames.includes('femur') || allNames.includes('patella') || allNames.includes('tibia') || allNames.includes('fibula') || allNames.includes('humerus') || allNames.includes('radius') || allNames.includes('ulna') || allNames.includes('mandible') || allNames.includes('maxilla') || allNames.includes('skull') || allNames.includes('clavicle') || allNames.includes('scapula') || allNames.includes('pelvis') || allNames.includes('cartilage') || allNames.includes('tooth') || allNames.includes('ilium') || allNames.includes('ischium') || allNames.includes('pubis') || allNames.includes('sternum') || allNames.includes('sacrum') || allNames.includes('coccyx')) {
    bones.push({ fid, concepts });
  } else if (allNames.includes('muscle') || allNames.includes('belly') || allNames.includes('tendon') || allNames.includes('pectoralis') || allNames.includes('deltoid') || allNames.includes('biceps') || allNames.includes('triceps') || allNames.includes('gluteus') || allNames.includes('rectus') || allNames.includes('latissimus') || allNames.includes('trapezius')) {
    muscles.push({ fid, concepts });
  } else if (allNames.includes('artery') || allNames.includes('vein') || allNames.includes('aorta') || allNames.includes('heart') || allNames.includes('cardiac') || allNames.includes('atrium') || allNames.includes('ventricle') || allNames.includes('caval') || allNames.includes('vascular') || allNames.includes('sinus')) {
    vascular.push({ fid, concepts });
  } else {
    others.push({ fid, concepts });
  }
}

console.log('Classified counts:');
console.log(' - Bones:', bones.length);
console.log(' - Muscles:', muscles.length);
console.log(' - Vascular:', vascular.length);
console.log(' - Others (organs, nerves, etc.):', others.length);
