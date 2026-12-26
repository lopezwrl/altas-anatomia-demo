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

async function analyze() {
  const [partofData, isaData] = await Promise.all([
    downloadFile('https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/partof_element_parts.txt'),
    downloadFile('https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/isa_element_parts.txt'),
  ]);

  const fd = fs.openSync('public/models/corpo-humano.glb', 'r');
  const chunkHeader = Buffer.alloc(8);
  fs.readSync(fd, chunkHeader, 0, 8, 12);
  const chunkLen = chunkHeader.readUInt32LE(0);
  const jsonBuf = Buffer.alloc(chunkLen);
  fs.readSync(fd, jsonBuf, 0, chunkLen, 20);
  fs.closeSync(fd);
  const gltf = JSON.parse(jsonBuf.toString('utf8'));
  const meshNames = new Set(gltf.meshes.map(m => m.name));

  const map = new Map();
  function parse(txt) {
    for (const line of txt.split('\n')) {
      const parts = line.split('\t');
      if (parts.length >= 3) {
        const cid = parts[0].trim();
        const name = parts[1].trim();
        const fid = parts[2].trim();
        if (meshNames.has(fid) && !map.has(fid)) {
          map.set(fid, { fma: cid, name: name });
        }
      }
    }
  }
  parse(partofData);
  parse(isaData);

  const systems = {
    esqueletico: 0,
    muscular: 0,
    cardiovascular: 0,
    nervoso: 0,
    digestorio: 0,
    respiratorio: 0,
    urogenital: 0,
    outros: 0
  };

  const sampleBySystem = {
    esqueletico: [],
    muscular: [],
    cardiovascular: [],
    nervoso: [],
    digestorio: [],
    respiratorio: [],
    urogenital: [],
    outros: []
  };

  for (const [fid, item] of map.entries()) {
    const n = item.name.toLowerCase();
    let sys = 'outros';
    if (n.includes('bone') || n.includes('skeleton') || n.includes('cartilage') || n.includes('joint') || n.includes('vertebra') || n.includes('rib') || n.includes('cranium') || n.includes('skull') || n.includes('sternum') || n.includes('sacrum') || n.includes('femur') || n.includes('tibia') || n.includes('fibula') || n.includes('humerus') || n.includes('radius') || n.includes('ulna') || n.includes('scapula') || n.includes('clavicle') || n.includes('mandible') || n.includes('patella') || n.includes('phalanx') || n.includes('metacarpal') || n.includes('metatarsal') || n.includes('tarsal') || n.includes('carpal') || n.includes('tooth') || n.includes('incisor') || n.includes('canine') || n.includes('molar')) {
      sys = 'esqueletico';
    } else if (n.includes('muscle') || n.includes('belly of') || n.includes('tendon') || n.includes('aponeurosis')) {
      sys = 'muscular';
    } else if (n.includes('artery') || n.includes('vein') || n.includes('aorta') || n.includes('heart') || n.includes('atrium') || n.includes('ventricle') || n.includes('sinus') || n.includes('valve') || n.includes('cardiac') || n.includes('vascular') || n.includes('vena') || n.includes('arterial')) {
      sys = 'cardiovascular';
    } else if (n.includes('nerve') || n.includes('brain') || n.includes('cerebrum') || n.includes('cerebellum') || n.includes('spinal cord') || n.includes('ganglion') || n.includes('plexus')) {
      sys = 'nervoso';
    } else if (n.includes('stomach') || n.includes('intestine') || n.includes('colon') || n.includes('duodenum') || n.includes('jejunum') || n.includes('ileum') || n.includes('cecum') || n.includes('liver') || n.includes('gallbladder') || n.includes('pancreas') || n.includes('esophagus') || n.includes('pharynx') || n.includes('tongue')) {
      sys = 'digestorio';
    } else if (n.includes('lung') || n.includes('bronch') || n.includes('trachea') || n.includes('larynx') || n.includes('pleura')) {
      sys = 'respiratorio';
    } else if (n.includes('kidney') || n.includes('ureter') || n.includes('bladder') || n.includes('urethra') || n.includes('testis') || n.includes('ovary') || n.includes('uterus') || n.includes('prostate')) {
      sys = 'urogenital';
    }
    systems[sys]++;
    if (sampleBySystem[sys].length < 5) {
      sampleBySystem[sys].push(`${fid}: ${item.name} (${item.fma})`);
    }
  }

  console.log('Systems breakdown:');
  console.log(JSON.stringify(systems, null, 2));
  console.log('Sample structures:');
  console.log(JSON.stringify(sampleBySystem, null, 2));
}

analyze();
