import fs from 'fs';

const fma = JSON.parse(fs.readFileSync('data/fma_catalog.json', 'utf8'));

const fd = fs.openSync('public/models/corpo-humano-organizado.glb', 'r');
const chunkHeader = Buffer.alloc(8);
fs.readSync(fd, chunkHeader, 0, 8, 12);
const chunkLen = chunkHeader.readUInt32LE(0);
const jsonBuf = Buffer.alloc(chunkLen);
fs.readSync(fd, jsonBuf, 0, chunkLen, 20);
fs.closeSync(fd);
const gltf = JSON.parse(jsonBuf.toString('utf8'));
const glbMeshes = gltf.nodes.filter(n => n.mesh !== undefined).map(n => n.name);

function getItems(sys) {
  const items = [];
  const respSpecial = {
    'Trachea_Bronchi': { pt: 'Traqueia e Árvore Brônquica', en: 'Trachea and Bronchial Tree' },
    'Right_Lung_Superior_Lobe': { pt: 'Lobo Superior (Pulmão Direito)', en: 'Right Lung Superior Lobe' },
    'Right_Lung_Middle_Lobe': { pt: 'Lobo Médio (Pulmão Direito)', en: 'Right Lung Middle Lobe' },
    'Right_Lung_Inferior_Lobe': { pt: 'Lobo Inferior (Pulmão Direito)', en: 'Right Lung Inferior Lobe' },
    'Left_Lung_Superior_Lobe': { pt: 'Lobo Superior (Pulmão Esquerdo)', en: 'Left Lung Superior Lobe' },
    'Left_Lung_Inferior_Lobe': { pt: 'Lobo Inferior (Pulmão Esquerdo)', en: 'Left Lung Inferior Lobe' }
  };

  for (const name of glbMeshes) {
    if (respSpecial[name]) {
      if (sys === 'respiratorio') {
        items.push({ id: name, fma: '-', nome_pt: respSpecial[name].pt, nome_en: respSpecial[name].en, regiao: 'torax' });
      }
      continue;
    }
    const cleanId = name.replace(/M$/, '');
    const item = fma[cleanId] || fma[name];
    if (item && item.sistema === sys) {
      items.push({ id: name, fma: item.fma, nome_pt: item.nome?.pt || item.nome_pt, nome_en: item.nome?.en || item.nome_en, regiao: item.regiao });
    }
  }
  return items;
}

const sistemas = ['digestorio', 'urogenital', 'endocrino', 'respiratorio', 'nervoso', 'sensorial'];

for (const s of sistemas) {
  const list = getItems(s);
  console.log(`\n========================================`);
  console.log(`SISTEMA: ${s.toUpperCase()} (Total no modelo: ${list.length})`);
  console.log(`========================================`);
  for (const it of list) {
    console.log(`- [${it.id}] ${it.nome_pt} | EN: ${it.nome_en} | Reg: ${it.regiao || 'N/A'}`);
  }
}
