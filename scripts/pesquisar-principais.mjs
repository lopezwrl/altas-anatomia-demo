import https from 'https';
import fs from 'fs';

function downloadFile(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => resolve(data));
      res.on('error', reject);
    });
  });
}

async function search() {
  const [partofData, isaData] = await Promise.all([
    downloadFile('https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/partof_element_parts.txt'),
    downloadFile('https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/isa_element_parts.txt'),
  ]);

  const allLines = [...partofData.split('\n'), ...isaData.split('\n')];
  
  function findTerms(terms) {
    const map = new Map();
    for (const line of allLines) {
      const parts = line.split('\t');
      if (parts.length >= 3) {
        const fma = parts[0].trim();
        const name = parts[1].trim();
        const fj = parts[2].trim();
        for (const t of terms) {
          if (name.toLowerCase().includes(t.toLowerCase())) {
            if (!map.has(fj)) map.set(fj, []);
            map.get(fj).push({ fma, name });
          }
        }
      }
    }
    return map;
  }

  console.log('Search for Skull bones:');
  const skull = findTerms(['frontal bone', 'parietal bone', 'occipital bone', 'temporal bone', 'sphenoid bone', 'mandible', 'maxilla', 'zygomatic', 'nasal bone']);
  for (const [fj, list] of skull.entries()) {
    console.log(fj, list[list.length - 1]);
  }

  console.log('\nSearch for Main Long Bones & Spine:');
  const longBones = findTerms(['femur', 'tibia', 'fibula', 'humerus', 'radius', 'ulna', 'clavicle', 'scapula', 'sternum', 'sacrum', 'patella', 'hip bone', 'ilium', 'ischium', 'pubis', 'vertebra']);
  for (const [fj, list] of longBones.entries()) {
    console.log(fj, list[list.length - 1]);
  }

  console.log('\nSearch for Major Muscles:');
  const muscles = findTerms(['biceps', 'triceps', 'deltoid', 'pectoralis', 'latissimus', 'rectus abdominis', 'gluteus', 'trapezius', 'masseter', 'temporalis', 'quadriceps', 'rectus femoris', 'sartorius', 'gastrocnemius', 'soleus']);
  for (const [fj, list] of muscles.entries()) {
    console.log(fj, list[list.length - 1]);
  }

  console.log('\nSearch for Major Vascular:');
  const vascular = findTerms(['aorta', 'pulmonary trunk', 'vena cava', 'carotid artery', 'jugular vein', 'subclavian', 'femoral artery', 'femoral vein', 'brachial artery', 'heart', 'coronary artery', 'atrium', 'ventricle of heart']);
  for (const [fj, list] of vascular.entries()) {
    console.log(fj, list[list.length - 1]);
  }
}

search();
