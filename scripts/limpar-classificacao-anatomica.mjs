import fs from 'fs';

const cat = JSON.parse(fs.readFileSync('data/fma_catalog.json', 'utf8'));

let reclassCount = 0;

for (const [id, item] of Object.entries(cat)) {
  const en = (item.nome.en || '').toLowerCase();
  const pt = (item.nome.pt || '').toLowerCase();
  const text = en + ' ' + pt;

  let novoSistema = item.sistema;

  // 1. ESQUELÉTICO (Ossos, costelas, vértebras, crânio, dentes, cartilagens articulares)
  // DEVE VIR COM PRIORIDADE PARA OSSOS
  if (
    text.includes('bone') || text.includes('osso') || text.includes('rib') ||
    text.includes('costela') || text.includes('vertebra') || text.includes('vértebra') ||
    (text.includes('cartilage') && !text.includes('thyroid') && !text.includes('cricoid') && !text.includes('laryng') && !text.includes('trachea')) ||
    (text.includes('cartilagem') && !text.includes('tireoide') && !text.includes('cricoide') && !text.includes('traqueia')) ||
    text.includes('skull') || text.includes('crânio') || text.includes('sacrum') || text.includes('sacro') ||
    text.includes('coccyx') || text.includes('cóccix') || text.includes('mandib') ||
    text.includes('maxil') || text.includes('tooth') || text.includes('teeth') ||
    text.includes('dente') || text.includes('femur') || text.includes('fêmur') ||
    text.includes('tibia') || text.includes('tíbia') || text.includes('fibula') ||
    text.includes('fíbula') || text.includes('patella') || text.includes('patela') ||
    text.includes('humer') || text.includes('úmero') || text.includes('radius') ||
    text.includes('rádio') || text.includes('ulna') || text.includes('scapula') ||
    text.includes('escápula') || text.includes('clavic') || text.includes('clavícula') ||
    text.includes('sternum') || text.includes('esterno') || text.includes('ilium') ||
    text.includes('ischium') || text.includes('pubis') || text.includes('carpal') ||
    text.includes('carpo') || text.includes('tarsal') || text.includes('tarso') ||
    text.includes('metacarp') || text.includes('metatars') || text.includes('phalanx') ||
    text.includes('falange') || text.includes('intervertebral disc') || text.includes('disco intervertebral') ||
    text.includes('joint') || text.includes('articular') || text.includes('sphenoid') || text.includes('esfenoide') ||
    text.includes('ethmoid') || text.includes('etmoide') || text.includes('vomer') || text.includes('vômer') ||
    text.includes('hyoid') || text.includes('hioide') || text.includes('atlas') ||
    text.includes('axis') || text.includes('calcaneus') || text.includes('talus') ||
    text.includes('navicular') || text.includes('cuboid') || text.includes('cuneiform') ||
    text.includes('scaphoid') || text.includes('lunate') || text.includes('triquetr') ||
    text.includes('pisiform') || text.includes('trapezi') || text.includes('capitate') ||
    text.includes('hamate')
  ) {
    novoSistema = 'esqueletico';
  }
  // 2. TEGUMENTAR (Pele, Cabelo, Pelos, Subdivisões superficiais) - DEVE FICAR OCULTO
  else if (
    text.includes('skin') || text.includes('hair') || text.includes('cutis') ||
    text.includes('eyebrow') || text.includes('eyelash') ||
    text.includes('subdivision of head') || text.includes('back of neck') ||
    id === 'FJ2810' || id === 'FJ2812' || id === 'FJ2813' || id === 'FJ2815' || id === 'FJ2811' || id === 'FJ2814' || id === 'FJ3202'
  ) {
    novoSistema = 'tegumentar';
  }
  // 3. CARDIOVASCULAR (Coração, artérias, veias, tronco vascular, cavas)
  else if (
    text.includes('artery') || text.includes('vein') || text.includes('vascular') ||
    text.includes('heart') || text.includes('cardiac') || text.includes('aorta') ||
    text.includes('vena') || text.includes('caval') || text.includes('atrium') ||
    text.includes('ventricle') || text.includes('carotid') || text.includes('subclavian') ||
    text.includes('jugular') || text.includes('celiac trunk') || text.includes('costocervical') ||
    text.includes('thyrocervical') || text.includes('tributary') || text.includes('mediastinum') ||
    text.includes('arteria') || text.includes('veia')
  ) {
    novoSistema = 'cardiovascular';
  }
  // 4. RESPIRATÓRIO (Brônquios, traqueia, laringe, cartilagens respiratórias, pleura, segmentos pulmonares)
  else if (
    text.includes('bronch') || text.includes('trachea') || text.includes('lung') ||
    text.includes('pulmon') || text.includes('pleura') || text.includes('cricoid') ||
    text.includes('thyroid cartilage') || text.includes('larynx') || text.includes('laryngeal') ||
    text.includes('brônquio') || text.includes('traqueia') || text.includes('pulmão')
  ) {
    novoSistema = 'respiratorio';
  }
  // 5. DIGESTÓRIO (Fígado, estômago, intestinos, cólon, reto, pâncreas, baço, ductos biliares/hepáticos, esôfago)
  else if (
    text.includes('liver') || text.includes('stomach') || text.includes('gaster') ||
    text.includes('colon') || text.includes('rectum') || text.includes('reto') ||
    text.includes('ileum') || text.includes('jejunum') || text.includes('duodenum') ||
    text.includes('cecum') || text.includes('appendix') || text.includes('spleen') ||
    text.includes('baço') || text.includes('pancrea') || text.includes('gallbladder') ||
    text.includes('biliary') || text.includes('hepatic duct') || text.includes('cystic duct') ||
    text.includes('esophag') || text.includes('taenia') || text.includes('ileocecal') ||
    text.includes('fígado') || text.includes('estômago') || text.includes('pâncreas')
  ) {
    novoSistema = 'digestorio';
  }
  // 6. UROGENITAL (Rins, ureteres, bexiga, uretra, órgãos genitais)
  else if (
    text.includes('kidney') || /\brim\b|\brins\b/.test(text) || text.includes('renal') ||
    text.includes('ureter') || text.includes('bladder') || text.includes('bexiga') ||
    text.includes('urethra') || text.includes('penis') || text.includes('cavernos') ||
    text.includes('spongios') || text.includes('deferent') || text.includes('prostate') ||
    text.includes('testis') || text.includes('epididym')
  ) {
    novoSistema = 'urogenital';
  }
  // 7. ENDÓCRINO (Glândulas adrenais, pituitária/hipófise, tireoide, etc.)
  else if (
    text.includes('pituitary') || text.includes('adrenal') || text.includes('pineal') ||
    text.includes('gland') || text.includes('thyroid') || text.includes('glândula')
  ) {
    novoSistema = 'endocrino';
  }
  // 8. SENSORIAL / VISÃO / AUDIÇÃO (Olho, ductos lacrimais, retina, córnea)
  else if (
    text.includes('lacrimal') || text.includes('vitreous') || text.includes('cornea') ||
    text.includes('retina') || text.includes('iris') || text.includes('lens') ||
    text.includes('eyeball') || text.includes('ciliar') || text.includes('tarsal plate')
  ) {
    novoSistema = 'sensorial';
  }
  // 9. MUSCULAR (Músculos, tendões, fáscias, aponeuroses)
  else if (
    text.includes('muscle') || text.includes('musculus') || text.includes('músculo') ||
    text.includes('tendon') || text.includes('tendão') || text.includes('aponeur') ||
    text.includes('fascia')
  ) {
    novoSistema = 'muscular';
  }
  // 10. NERVOSO (Encéfalo, nervos, gânglios neurais, medula)
  else if (
    text.includes('nerve') || text.includes('nervoso') || text.includes('nervo') ||
    text.includes('brain') || text.includes('cerebr') || text.includes('cerebel') ||
    text.includes('gyrus') || text.includes('lobe') || text.includes('neural') ||
    text.includes('spinal cord') || text.includes('ganglion')
  ) {
    novoSistema = 'nervoso';
  }

  if (novoSistema !== item.sistema) {
    item.sistema = novoSistema;
    reclassCount++;
  }
}

console.log(`Reclassificados: ${reclassCount} itens.`);

// Salvar catálogo
fs.writeFileSync('data/fma_catalog.json', JSON.stringify(cat, null, 2), 'utf8');

// Atualizar bases individuais
const bones = {};
const muscles = {};
const vascular = {};
const organs = {};
const nervous = {};

for (const [id, item] of Object.entries(cat)) {
  const entrada = {
    fmaId: item.fma || 'FMA',
    nomePt: item.nome.pt,
    categoria: item.sistema === 'esqueletico' ? 'Sistema Esquelético' :
               item.sistema === 'muscular' ? 'Sistema Muscular' :
               item.sistema === 'cardiovascular' ? 'Sistema Cardiovascular' :
               item.sistema === 'nervoso' ? 'Sistema Nervoso' :
               'Vísceras e Órgãos',
    descricao: item.descricao || `Estrutura anatômica: ${item.nome.pt}`,
    funcao: item.funcoes || 'Suporte fisiológico e anatômico.'
  };

  if (item.sistema === 'esqueletico') bones[id] = entrada;
  else if (item.sistema === 'muscular') muscles[id] = entrada;
  else if (item.sistema === 'cardiovascular') vascular[id] = entrada;
  else if (item.sistema === 'nervoso') nervous[id] = entrada;
  else if (['digestorio', 'respiratorio', 'urogenital', 'endocrino', 'sensorial'].includes(item.sistema)) {
    organs[id] = entrada;
  }
}

fs.writeFileSync('data/bones_pt.json', JSON.stringify(bones, null, 2), 'utf8');
fs.writeFileSync('data/muscles_pt.json', JSON.stringify(muscles, null, 2), 'utf8');
fs.writeFileSync('data/vascular_pt.json', JSON.stringify(vascular, null, 2), 'utf8');
fs.writeFileSync('data/organs_pt.json', JSON.stringify(organs, null, 2), 'utf8');
fs.writeFileSync('data/nervous_pt.json', JSON.stringify(nervous, null, 2), 'utf8');

console.log(`Bones: ${Object.keys(bones).length}`);
console.log(`Muscles: ${Object.keys(muscles).length}`);
console.log(`Vascular: ${Object.keys(vascular).length}`);
console.log(`Organs: ${Object.keys(organs).length}`);
console.log(`Nervous: ${Object.keys(nervous).length}`);
