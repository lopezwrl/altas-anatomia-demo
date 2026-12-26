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

async function run() {
  console.log('Downloading partof_element_parts.txt and isa_element_parts.txt...');
  const [partofData, isaData] = await Promise.all([
    downloadFile('https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/partof_element_parts.txt'),
    downloadFile('https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/isa_element_parts.txt'),
  ]);

  // Read glb mesh names
  const fd = fs.openSync('public/models/corpo-humano.glb', 'r');
  const chunkHeader = Buffer.alloc(8);
  fs.readSync(fd, chunkHeader, 0, 8, 12);
  const chunkLen = chunkHeader.readUInt32LE(0);
  const jsonBuf = Buffer.alloc(chunkLen);
  fs.readSync(fd, jsonBuf, 0, chunkLen, 20);
  fs.closeSync(fd);
  const gltf = JSON.parse(jsonBuf.toString('utf8'));
  const meshNames = new Set(gltf.meshes.map(m => m.name));
  console.log('Total glb meshes:', meshNames.size);

  const fjToInfo = new Map();

  function parseText(txt) {
    const lines = txt.split('\n');
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split('\t');
      if (parts.length >= 3) {
        const conceptId = parts[0].trim();
        const name = parts[1].trim();
        const fj = parts[2].trim();
        if (fj && !fjToInfo.has(fj)) {
          fjToInfo.set(fj, { conceptId, name });
        }
      }
    }
  }

  parseText(partofData);
  parseText(isaData);

  console.log('Total FJ in mapping files:', fjToInfo.size);

  let matched = 0;
  const unmatched = [];
  for (const m of meshNames) {
    if (fjToInfo.has(m)) {
      matched++;
    } else {
      unmatched.push(m);
    }
  }

  console.log(`Matched: ${matched} / ${meshNames.size} (${(matched / meshNames.size * 100).toFixed(1)}%)`);
  if (unmatched.length > 0) {
    console.log('Unmatched count:', unmatched.length, 'Samples:', unmatched.slice(0, 10));
  }
}

run();
