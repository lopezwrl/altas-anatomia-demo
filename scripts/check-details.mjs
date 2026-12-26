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

async function check() {
  const [partofData, isaData, partsListE] = await Promise.all([
    downloadFile('https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/partof_element_parts.txt'),
    downloadFile('https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/isa_element_parts.txt'),
    downloadFile('https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/partof_parts_list_e.txt'),
  ]);

  // Check what concept IDs exist for FJ1252, FJ1253, FJ1383, FJ1931...
  console.log('Sample partof_parts_list_e:');
  console.log(partsListE.slice(0, 500));

  function findFJ(txt, target) {
    const results = [];
    for (const line of txt.split('\n')) {
      if (line.includes(target)) results.push(line);
    }
    return results;
  }

  console.log('Matches for FJ1252 in partof_element_parts:', findFJ(partofData, 'FJ1252'));
  console.log('Matches for FJ1252 in isa_element_parts:', findFJ(isaData, 'FJ1252'));
  console.log('Matches for FJ1383 in partof_element_parts:', findFJ(partofData, 'FJ1383'));
  console.log('Matches for FJ1383 in isa_element_parts:', findFJ(isaData, 'FJ1383'));
}

check();
