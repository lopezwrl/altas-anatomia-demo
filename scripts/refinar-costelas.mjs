import fs from 'fs';

const bones = JSON.parse(fs.readFileSync('data/bones_pt.json', 'utf8'));
const cat = JSON.parse(fs.readFileSync('data/fma_catalog.json', 'utf8'));

const numMap = {
  'first': '1ª',
  'primeiro': '1ª',
  'second': '2ª',
  'segundo': '2ª',
  'third': '3ª',
  'terceiro': '3ª',
  'fourth': '4ª',
  'quarto': '4ª',
  'fifth': '5ª',
  'quinto': '5ª',
  'sixth': '6ª',
  'seventh': '7ª',
  'eighth': '8ª',
  'ninth': '9ª',
  'tenth': '10ª',
  'eleventh': '11ª',
  'twelfth': '12ª'
};

const romanMap = {
  '1ª': 'I',
  '2ª': 'II',
  '3ª': 'III',
  '4ª': 'IV',
  '5ª': 'V',
  '6ª': 'VI',
  '7ª': 'VII',
  '8ª': 'VIII',
  '9ª': 'IX',
  '10ª': 'X',
  '11ª': 'XI',
  '12ª': 'XII'
};

let atualizados = 0;

for (const [id, item] of Object.entries(cat)) {
  if (item.sistema !== 'esqueletico') continue;
  const en = item.nome.en.toLowerCase();
  const ptRaw = item.nome.pt.toLowerCase();

  let lado = '';
  let ladoLatim = '';
  if (en.includes('left') || ptRaw.includes('esquerdo') || id.endsWith('M') || id.endsWith('l')) {
    lado = 'Esquerda';
    ladoLatim = 'sinistra';
  } else if (en.includes('right') || ptRaw.includes('direito')) {
    lado = 'Direita';
    ladoLatim = 'dextra';
  }

  // Costelas
  if (en.includes('rib') || ptRaw.includes('costela')) {
    let ordinal = '';
    for (const [k, v] of Object.entries(numMap)) {
      if (en.includes(k) || ptRaw.includes(k)) {
        ordinal = v;
        break;
      }
    }

    if (ordinal) {
      const rom = romanMap[ordinal] || '';
      const ehFlutuante = ordinal === '11ª' || ordinal === '12ª' ? ' Flutuante' : '';
      const nomePt = `${ordinal} Costela${ehFlutuante} ${lado} (Costa ${rom} ${ladoLatim})`.trim();

      bones[id] = {
        fmaId: item.fma || 'FMA',
        nomePt,
        categoria: 'Sistema Esquelético',
        descricao: `Osso plano em arco elíptico que forma a parede torácica lateral e posterior (${nomePt}). Articula-se posteriormente com os corpos e processos transversos das vértebras torácicas.`,
        funcao: 'Proteção da cavidade torácica (coração e pulmões), fixação dos músculos intercostais e mecânica respiratória de alça de balde.'
      };
      atualizados++;
    }
  }

  // Cartilagens Costais
  if (en.includes('costal cartilage') || ptRaw.includes('costal cartilagem')) {
    let ordinal = '';
    for (const [k, v] of Object.entries(numMap)) {
      if (en.includes(k) || ptRaw.includes(k)) {
        ordinal = v;
        break;
      }
    }

    if (ordinal) {
      const rom = romanMap[ordinal] || '';
      const nomePt = `${ordinal} Cartilagem Costal ${lado} (Cartilago costalis ${rom} ${ladoLatim})`.trim();

      bones[id] = {
        fmaId: item.fma || 'FMA',
        nomePt,
        categoria: 'Sistema Esquelético',
        descricao: `Segmento de cartilagem hialina resiliente que prolonga as costelas anteriormente até o esterno (${nomePt}).`,
        funcao: 'Confere elasticidade e flexibilidade à parede torácica para expansão respiratória inspiratória sem fraturas por estresse.'
      };
      atualizados++;
    }
  }
}

fs.writeFileSync('data/bones_pt.json', JSON.stringify(bones, null, 2), 'utf8');
console.log(`✓ ${atualizados} costelas e cartilagens costais refinadas com terminologia anatômica oficial exata!`);
