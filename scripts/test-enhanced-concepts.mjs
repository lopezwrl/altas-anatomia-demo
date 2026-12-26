import fs from 'fs';

const partof = fs.readFileSync('data/cache_partof.txt', 'utf8');
const isa = fs.readFileSync('data/cache_isa.txt', 'utf8');

const GENERIC_CLASSES = new Set([
  'physical anatomical entity',
  'anatomical entity',
  'anatomical structure',
  'material anatomical entity',
  'immaterial anatomical entity',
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
  'organ component',
  'organ component cluster',
  'organ segment',
  'segment of arterial tree organ',
  'segment of arterial trunk',
  'segment of venous tree organ',
  'region of vascular tree organ',
  'segment of thoracic aorta',
  'zone of muscle organ',
  'segment of neural tree organ',
  'segment of organ tree',
  'anatomical cavity',
  'cavity of organ part',
  'anatomical space',
  'trunk',
  'head',
  'face',
  'neck',
  'thorax',
  'abdomen',
  'pelvis',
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
  'anterior chest',
  'chest wall',
  'superficial chest wall',
  'anterior chest wall',
  'anterior superficial chest wall',
  'thoracic segment of trunk',
  'abdominal segment of trunk',
  'pelvic segment of trunk',
  'thigh',
  'left thigh',
  'right thigh',
  'leg',
  'left leg',
  'right leg',
  'foot',
  'left foot',
  'right foot',
  'arm',
  'left arm',
  'right arm',
  'forearm',
  'left forearm',
  'right forearm',
  'hand',
  'left hand',
  'right hand',
  'mediastinum',
  'inferior mediastinum',
  'middle mediastinum',
  'content of thorax',
  'content of abdomen',
  'content of mediastinum',
  'content of inferior mediastinum',
  'content of middle mediastinum',
  'body cavity content',
  'body compartment',
  'compartment of thorax',
  'compartment of abdomen',
  'systemic arterial system',
  'systemic arterial tree',
  'systemic venous system',
  'systemic venous tree',
  'vasculature of body',
  'cardiovascular system',
  'alimentary system',
  'musculoskeletal system',
  'bone organ',
  'muscle organ'
]);

const fjMap = new Map();

for (const line of [...partof.split('\n'), ...isa.split('\n')]) {
  const parts = line.split('\t');
  if (parts.length >= 3) {
    const fma = parts[0].trim();
    const name = parts[1].trim();
    const fj = parts[2].trim();
    if (fj && !GENERIC_CLASSES.has(name.toLowerCase())) {
      if (!fjMap.has(fj)) fjMap.set(fj, []);
      if (!fjMap.get(fj).some(c => c.name.toLowerCase() === name.toLowerCase())) {
        fjMap.get(fj).push({ fma, name });
      }
    }
  }
}

function getBestAnatomicalConcept(fid) {
  const baseFid = fid.replace(/M$/, '');
  let concepts = fjMap.get(fid) || [];
  if (concepts.length === 0 && fid.endsWith('M')) {
    concepts = fjMap.get(baseFid) || [];
  }
  if (concepts.length === 0) return { fma: 'FMA', name: fid };

  // Sort: prefer concepts that have 'right' or 'left' if the mesh has specific laterality,
  // or the most specific anatomical description
  const isLeft = fid.endsWith('M') || fid.endsWith('l') || fid.endsWith('L');
  const sorted = [...concepts].sort((a, b) => {
    const aLower = a.name.toLowerCase();
    const bLower = b.name.toLowerCase();
    const aHasSide = aLower.includes('left') || aLower.includes('right');
    const bHasSide = bLower.includes('left') || bLower.includes('right');
    if (aHasSide && !bHasSide) return -1;
    if (!aHasSide && bHasSide) return 1;
    // Prefer longer/more descriptive name
    return b.name.length - a.name.length;
  });

  return sorted[0];
}

const testFids = [
  'FJ3259', 'FJ3365', // Femur L/R
  'FJ3413', 'FJ3411', 'FJ1932', // Aorta
  'FJ2422', 'FJ2423', 'FJ2425', // Heart
  'FJ1418', 'FJ1418M', // Gluteus maximus
  'FJ1446', 'FJ1446M', // Pectoralis major
  'FJ1467', 'FJ1468', // Deltoid
  'FJ1252', 'FJ1253', 'FJ1254' // Maxilla, mandible, tooth
];

for (const fid of testFids) {
  const best = getBestAnatomicalConcept(fid);
  console.log(`${fid} -> [${best.fma}] "${best.name}"`);
}
