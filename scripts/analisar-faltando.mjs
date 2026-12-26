import fs from 'fs';

const bones = JSON.parse(fs.readFileSync('data/bones_pt.json', 'utf8'));
const muscles = JSON.parse(fs.readFileSync('data/muscles_pt.json', 'utf8'));
const vascular = JSON.parse(fs.readFileSync('data/vascular_pt.json', 'utf8'));
const organs = JSON.parse(fs.readFileSync('data/organs_pt.json', 'utf8'));
const nervous = JSON.parse(fs.readFileSync('data/nervous_pt.json', 'utf8'));
const cat = JSON.parse(fs.readFileSync('data/fma_catalog.json', 'utf8'));

const todasChaves = new Set([
  ...Object.keys(bones),
  ...Object.keys(muscles),
  ...Object.keys(vascular),
  ...Object.keys(organs),
  ...Object.keys(nervous)
]);

const faltando = Object.entries(cat).filter(([k,v]) => !todasChaves.has(k));

const grupos = {};
for (const [id, item] of faltando) {
  const en = item.nome.en.toLowerCase();
  let tipo = 'Outros Componentes Anatômicos';
  if (en.includes('jaw')) tipo = 'Mandíbula e Maxila (Lower/Upper Jaw)';
  else if (en.includes('neural') || en.includes('nerve')) tipo = 'Estruturas Neurais / Segmentos Nervosos';
  else if (en.includes('lacrimal') || en.includes('eye') || en.includes('ciliar') || en.includes('eyeball') || en.includes('lens') || en.includes('cornea') || en.includes('iris') || en.includes('retina')) tipo = 'Aparelho Visual e Lacrimal (Olho, Glândulas e Ductos Lacrimais)';
  else if (en.includes('ear') || en.includes('tympan') || en.includes('auditory') || en.includes('ossicle')) tipo = 'Aparelho Auditivo (Ouvido e Ossículos)';
  else if (item.sistema === 'muscular') tipo = 'Músculos e Tendões Não Capturados';
  else if (item.sistema === 'cardiovascular') tipo = 'Vasos Sanguíneos Específicos';
  else if (item.sistema === 'esqueletico') tipo = 'Ligamentos, Discos e Articulações Esqueléticas';

  if (!grupos[tipo]) grupos[tipo] = [];
  grupos[tipo].push({ id, pt: item.nome.pt, en: item.nome.en, sis: item.sistema });
}

console.log('=== RELATÓRIO DAS ' + faltando.length + ' ESTRUTURAS QUE ESTAVAM FALTANDO ===\n');
for (const [tipo, lista] of Object.entries(grupos)) {
  console.log(`• ${tipo}: ${lista.length} estruturas`);
  for (const item of lista.slice(0, 8)) {
    console.log(`   - [${item.id}] ${item.pt} (${item.en})`);
  }
  if (lista.length > 8) console.log(`   ... e mais ${lista.length - 8} estruturas.`);
  console.log('');
}
