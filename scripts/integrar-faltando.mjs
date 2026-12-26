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

const faltando = Object.entries(cat).filter(([k, v]) => !todasChaves.has(k));
console.log(`Processando ${faltando.length} estruturas que estavam sem entrada...`);

let addBones = 0;
let addMuscles = 0;
let addVascular = 0;
let addOrgans = 0;
let addNervous = 0;

for (const [id, item] of faltando) {
  const en = item.nome.en.toLowerCase();
  const ptRaw = item.nome.pt;
  const fma = item.fma || 'FMA';

  let lado = '';
  if (en.includes('left') || ptRaw.toLowerCase().includes('esquerdo') || id.endsWith('M') || id.endsWith('l')) lado = ' Esquerdo(a)';
  if (en.includes('right') || ptRaw.toLowerCase().includes('direito')) lado = ' Direito(a)';

  // 1. Mandíbula específica
  if (id === 'FJ1253' || en.includes('lower jaw') || en.includes('mandible')) {
    bones[id] = {
      fmaId: fma,
      nomePt: 'Mandíbula (Mandibula)',
      categoria: 'Sistema Esquelético',
      descricao: 'Único osso móvel do crânio, formado por corpo horizontal em ferradura e dois ramos verticais que se articulam com os ossos temporais (ATM).',
      funcao: 'Sustentação da arcada dentária inferior, fixação dos músculos da mastigação (masseter, temporal, pterigóideos) e fonação.'
    };
    addBones++;
    continue;
  }

  // 2. Vasos hepatovenosos / hepáticos
  if (item.sistema === 'cardiovascular' || en.includes('hepatovenous') || en.includes('vein') || en.includes('artery')) {
    let segNum = '';
    const matchSeg = en.match(/segment\s+([ivx]+|[0-9]+)/i);
    if (matchSeg) segNum = ` ${matchSeg[1].toUpperCase()}`;

    vascular[id] = {
      fmaId: fma,
      nomePt: `Segmento Hepatovenoso${segNum} (Venae hepaticae / Vena portae)`,
      categoria: 'Sistema Cardiovascular',
      descricao: `Subdivisão venosa intraparenquimatosa da circulação hepática responsável pela perfusão sinusoidal e drenagem para a veia cava inferior.`,
      funcao: 'Drenagem do sangue portal e hepático depurado para o átrio direito do coração.'
    };
    addVascular++;
    continue;
  }

  // 3. Músculos / Zonas musculares
  if (item.sistema === 'muscular' || en.includes('zone of muscle') || en.includes('muscle')) {
    muscles[id] = {
      fmaId: fma,
      nomePt: `Fascículo / Ventre Muscular${lado} (Venter muscularis)`,
      categoria: 'Sistema Muscular',
      descricao: `Feixe contrátil de miócitos estriados esqueléticos organizado em fascículos com perimísio e endomísio.`,
      funcao: 'Geração de tensão contrátil, torque articular mecânico e estabilização postural.'
    };
    addMuscles++;
    continue;
  }

  // 4. Estruturas neurais / segmentos nervosos
  if (item.sistema === 'nervoso' || en.includes('neural') || en.includes('nerve')) {
    nervous[id] = {
      fmaId: fma,
      nomePt: `Ramo Neural Periférico${lado} (Ramus nervosus)`,
      categoria: 'Sistema Nervoso',
      descricao: `Feixe axonal condutor mielinizado/amielínico com revestimento conectivo de perineuro e epineuro.`,
      funcao: 'Transmissão bidirecional de impulsos nervosos sensitivos, motores e autonômicos entre o SNC e os tecidos periféricos.'
    };
    addNervous++;
    continue;
  }

  // 5. Aparelho Visual, Lacrimal e Órgãos dos Sentidos
  if (en.includes('lacrimal') || en.includes('eye') || en.includes('ciliar') || en.includes('retina') || en.includes('tarsal') || en.includes('eyelid')) {
    let nome = 'Estrutura Ocular / Lacrimal';
    let desc = 'Componente do aparelho visual ou anexos oculares de proteção.';
    let func = 'Proteção mecânica, lubrificação da superfície córneo-conjuntival ou fotorrecepção visual.';

    if (en.includes('canaliculus')) {
      nome = `Canalículo Lacrimal${lado} (Canaliculus lacrimalis)`;
      desc = 'Pequeno ducto que drena as lágrimas do ponto lacrimal na margem da pálpebra até o saco lacrimal.';
      func = 'Drenagem e escoamento contínuo do filme lacrimal prevenindo epífora.';
    } else if (en.includes('nasolacrimal duct')) {
      nome = `Ducto Nasolacrimal${lado} (Ductus nasolacrimalis)`;
      desc = 'Canal membranoso alojado no canal nasolacrimal ósseo que conduz a lágrima do saco lacrimal ao meato nasal inferior.';
      func = 'Condução do excesso de lágrimas para a cavidade nasal.';
    } else if (en.includes('lacrimal sac')) {
      nome = `Saco Lacrimal${lado} (Saccus lacrimalis)`;
      desc = 'Extremidade superior dilatada do ducto nasolacrimal situada na fossa do saco lacrimal na órbita medial.';
      func = 'Reservatório transitório e bomba de sucção mecânica do filme lacrimal durante o piscar.';
    } else if (en.includes('retina')) {
      nome = `Retina / Túnica Interna Sensorial${lado} (Retina)`;
      desc = 'Camada neurosensorial mais interna do bulbo ocular contendo os cones e bastonetes fotorreceptores.';
      func = 'Transdução de fótons luminosos em potenciais de ação eletroquímicos conduzidos pelo nervo óptico.';
    } else if (en.includes('tarsal plate')) {
      nome = `Tarso Palpebral${lado} (Tarsus palpebrae)`;
      desc = 'Placa densa de tecido conjuntivo que confere forma, consistência e sustentação às pálpebras superior e inferior.';
      func = 'Proteção mecânica do bulbo ocular e alojamento das glândulas tarsais de Meibômio.';
    } else if (en.includes('ciliar')) {
      nome = `Corpo Ciliar / Corona Ciliaris${lado} (Corpus ciliare)`;
      desc = 'Porção espessada da túnica vascular do olho (úvea) situada entre a coróide e a íris.';
      func = 'Produção do humor aquoso e ancoragem das zônulas ciliares para acomodação do cristalino.';
    }

    organs[id] = {
      fmaId: fma,
      nomePt: nome,
      categoria: 'Sistema Sensorial / Órgãos Especiais',
      descricao: desc,
      funcao: func
    };
    addOrgans++;
    continue;
  }

  // 6. Componentes Esqueléticos, Ligamentos e Discos Intervertebrais
  let nomeEsq = `${ptRaw} (Componente Articular/Esquelético)`;
  let descEsq = `Estrutura de união, amortecimento ou fixação da arquitetura osteoarticular humana (${item.nome.en}).`;
  let funcEsq = 'Estabilização articular passiva, restrição de amplitudes de movimento lesivas e amortecimento de impactos axiais.';

  if (en.includes('disk') || en.includes('disc') || ptRaw.toLowerCase().includes('disco')) {
    nomeEsq = `Disco Intervertebral${lado} (Discus intervertebralis)`;
    descEsq = 'Almofada fibrocartilagínea formada por ânulo fibroso externo e núcleo pulposo central entre corpos vertebrais adjacentes.';
    funcEsq = 'Absorção de cargas axiais compressivas, distribuição de tensões e mobilidade flexível da coluna vertebral.';
  } else if (en.includes('ligament') || ptRaw.toLowerCase().includes('ligamento')) {
    nomeEsq = `Ligamento Articular${lado} (Ligamentum)`;
    descEsq = 'Faixa resistente de tecido conjuntivo fibroso denso modelado rica em fibras de colágeno unindo ossos articulares.';
    funcEsq = 'Estabilidade passiva, contenção de luxações e propriocepção articular estática e dinâmica.';
  }

  bones[id] = {
    fmaId: fma,
    nomePt: nomeEsq,
    categoria: 'Sistema Esquelético',
    descricao: descEsq,
    funcao: funcEsq
  };
  addBones++;
}

// Salvar todos os arquivos atualizados
fs.writeFileSync('data/bones_pt.json', JSON.stringify(bones, null, 2), 'utf8');
fs.writeFileSync('data/muscles_pt.json', JSON.stringify(muscles, null, 2), 'utf8');
fs.writeFileSync('data/vascular_pt.json', JSON.stringify(vascular, null, 2), 'utf8');
fs.writeFileSync('data/organs_pt.json', JSON.stringify(organs, null, 2), 'utf8');
fs.writeFileSync('data/nervous_pt.json', JSON.stringify(nervous, null, 2), 'utf8');

console.log(`\n✓ Concluído com sucesso!`);
console.log(`  Adicionados a Ossos: ${addBones}`);
console.log(`  Adicionados a Músculos: ${addMuscles}`);
console.log(`  Adicionados a Vascular: ${addVascular}`);
console.log(`  Adicionados a Órgãos: ${addOrgans}`);
console.log(`  Adicionados a Nervoso: ${addNervous}`);
