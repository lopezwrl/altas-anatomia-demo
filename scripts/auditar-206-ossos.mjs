import fs from 'fs';

const cat = JSON.parse(fs.readFileSync('data/fma_catalog.json', 'utf8'));

// Check specific canonical bones
const checkList = [
  // Crânio e Face
  { nome: 'Osso Frontal', keys: ['FJ3200'] },
  { nome: 'Osso Parietal (Esq / Dir)', keys: ['FJ3274', 'FJ3380'] },
  { nome: 'Osso Temporal (Esq / Dir)', keys: ['FJ3281', 'FJ3386'] },
  { nome: 'Osso Occipital', keys: ['FJ3309'] },
  { nome: 'Osso Esfenoide', keys: ['FJ3394'] },
  { nome: 'Osso Etmoide', match: 'ethmoid' },
  { nome: 'Mandíbula', keys: ['FJ3289', 'FJ1253'] },
  { nome: 'Maxila (Esq / Dir)', keys: ['FJ3269', 'FJ3375', 'FJ1252'] },
  { nome: 'Osso Zigomático', match: 'zygomatic' },
  { nome: 'Osso Nasal', match: 'nasal bone' },
  { nome: 'Osso Lacrimal', match: 'lacrimal bone' },
  { nome: 'Osso Palatino', match: 'palatine' },
  { nome: 'Vômer', match: 'vomer' },
  { nome: 'Ossículos do Ouvido (Martelo, Bigorna, Estribo)', match: 'malleus|incus|stapes' },
  { nome: 'Osso Hioide', match: 'hyoid' },
  
  // Caixa Torácica
  { nome: 'Costelas (1ª a 12ª bilaterais - 24 costelas)', countRibs: true },
  { nome: 'Esterno (Manúbrio, Corpo, Processo Xifoide)', match: 'sternum|manubrium|xiphoid' },
  { nome: 'Cartilagens Costais', match: 'costal cartilage' },
  
  // Coluna Vertebral
  { nome: 'Vértebras Cervicais (C1 a C7)', match: 'cervical vertebra|atlas|axis' },
  { nome: 'Vértebras Torácicas (T1 a T12)', match: 'thoracic vertebra' },
  { nome: 'Vértebras Lombares (L1 a L5)', match: 'lumbar vertebra' },
  { nome: 'Sacro e Cóccix', match: 'sacrum|coccyx' },
  
  // Membro Superior
  { nome: 'Clavícula (Esq / Dir)', match: 'clavicle' },
  { nome: 'Escápula (Esq / Dir)', match: 'scapula' },
  { nome: 'Úmero (Esq / Dir)', match: 'humerus' },
  { nome: 'Rádio (Esq / Dir)', match: 'radius' },
  { nome: 'Ulna (Esq / Dir)', match: 'ulna' },
  { nome: 'Carpo (Ossos do Punho)', match: 'scaphoid|lunate|triquetrum|pisiform|trapezium|trapezoid|capitate|hamate|carpal' },
  { nome: 'Metacarpos e Falanges da Mão', match: 'metacarpal|proximal phalanx of hand|middle phalanx of hand|distal phalanx of hand' },
  
  // Membro Inferior
  { nome: 'Osso do Quadril / Ilíaco (Ílio, Ísquio, Púbis)', match: 'hip bone|ilium|ischium|pubis' },
  { nome: 'Fêmur (Esq / Dir)', match: 'femur' },
  { nome: 'Patela (Esq / Dir)', match: 'patella' },
  { nome: 'Tíbia (Esq / Dir)', match: 'tibia' },
  { nome: 'Fíbula (Esq / Dir)', match: 'fibula' },
  { nome: 'Tarso (Ossos do Tornozelo / Calcanhar)', match: 'talus|calcaneus|navicular|cuneiform|cuboid|tarsal' },
  { nome: 'Metatarsos e Falanges do Pé', match: 'metatarsal|phalanx of foot' }
];

console.log('=== AUDITORIA RIGOROSA DO ESQUELETO NO MODELO ===\n');
for (const item of checkList) {
  let found = [];
  if (item.keys) {
    found = item.keys.filter(k => cat[k]);
  } else if (item.countRibs) {
    found = Object.entries(cat).filter(([k,v]) => v.sistema === 'esqueletico' && (v.nome.en.toLowerCase().includes('rib') || v.nome.pt.toLowerCase().includes('costela'))).map(([k]) => k);
  } else if (item.match) {
    const re = new RegExp(item.match, 'i');
    found = Object.entries(cat).filter(([k,v]) => v.sistema === 'esqueletico' && (re.test(v.nome.en) || re.test(v.nome.pt))).map(([k]) => k);
  }
  const status = found.length > 0 ? `✓ PRESENTE (${found.length} malhas)` : '✗ NÃO PRESENTE';
  console.log(`${status.padEnd(25)} : ${item.nome}`);
}
