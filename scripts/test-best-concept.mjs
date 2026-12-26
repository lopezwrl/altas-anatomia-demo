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
  'body proper',
  'trunk',
  'head',
  'face',
  'neck',
  'thorax',
  'abdomen',
  'pelvis',
  'perineum',
  'upper limb',
  'lower limb',
  'free upper limb',
  'free lower limb',
  'left upper limb',
  'right upper limb',
  'left lower limb',
  'right lower limb',
  'left free upper limb',
  'right free upper limb',
  'left free lower limb',
  'right free lower limb',
  'chest',
  'anterior chest',
  'back',
  'thigh',
  'leg',
  'foot',
  'arm',
  'forearm',
  'hand',
  'chest wall',
  'anterior chest wall',
  'superficial chest wall',
  'anterior superficial chest wall',
  'thoracic segment of trunk',
  'abdominal segment of trunk',
  'pelvic segment of trunk'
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
      // Avoid duplicate names
      if (!fjToConcepts.get(fj).some(c => c.name.toLowerCase() === name.toLowerCase())) {
        fjToConcepts.get(fj).push({ fma, name });
      }
    }
  }
}

// Function to choose the best specific anatomical concept
function pickBestConcept(concepts, fid) {
  if (!concepts || concepts.length === 0) return { fma: 'FMA', name: fid };
  // Prefer names that contain specific anatomical keywords
  const sorted = [...concepts].sort((a, b) => {
    const aLen = a.name.length;
    const bLen = b.name.length;
    // Prefer longer, more specific names over generic ones
    return bLen - aLen;
  });
  return sorted[0];
}

const sampleFids = ['FJ3259', 'FJ3365', 'FJ1446', 'FJ1446M', 'FJ1418', 'FJ3413', 'FJ3411', 'FJ1932', 'FJ2422', 'FJ1467', 'FJ1252', 'FJ1253', 'FJ1254'];
for (const fid of sampleFids) {
  const baseFid = fid.replace(/M$/, '');
  const isMirrored = fid.endsWith('M');
  let concepts = fjToConcepts.get(fid) || [];
  if (concepts.length === 0 && isMirrored) {
    // If mirrored mesh, take base concepts and adjust left/right if needed
    concepts = fjToConcepts.get(baseFid) || [];
  }
  const best = pickBestConcept(concepts, fid);
  console.log(`${fid}: [${best.fma}] "${best.name}"`);
}
