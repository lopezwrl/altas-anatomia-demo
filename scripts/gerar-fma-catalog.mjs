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

const MUSCLE_KEYWORDS = [
  'muscle', 'belly', 'tendon', 'aponeurosis', 'levator', 'depressor', 'flexor', 'extensor',
  'abductor', 'adductor', 'rectus', 'oblique', 'transversus', 'sphincter', 'dilator', 'tensor',
  'pronator', 'supinator', 'pectoralis', 'deltoid', 'trapezius', 'latissimus', 'biceps', 'triceps',
  'quadriceps', 'gastrocnemius', 'soleus', 'masseter', 'temporalis', 'pterygoid', 'digastric',
  'mylohyoid', 'geniohyoid', 'sternocleidomastoid', 'sternohyoid', 'omohyoid', 'thyrohyoid',
  'intercostal', 'diaphragm', 'lumbrical', 'interosseus', 'interossei', 'gluteus', 'sartorius',
  'gracilis', 'pectineus', 'tibialis', 'peroneus', 'fibularis', 'quadratus', 'serratus', 'rhomboid',
  'scalene', 'splenius', 'erector spinae', 'multifidus', 'rotatores', 'infraspinatus', 'supraspinatus',
  'subscapularis', 'teres major', 'teres minor', 'brachialis', 'coracobrachialis', 'brachioradialis',
  'anconeus', 'palmaris', 'plantaris', 'popliteus', 'iliopsoas', 'psoas', 'iliacus', 'piriformis',
  'obturator', 'gemellus', 'semitendinosus', 'semimembranosus', 'platysma', 'buccinator', 'risorius',
  'zygomaticus', 'mentalis', 'nasalis', 'procerus', 'corrugator', 'orbicularis'
];

const CARDIO_KEYWORDS = [
  'artery', 'vein', 'aorta', 'atrium', 'ventricle', 'valve', 'sinus', 'portal', 'caval',
  'arterial', 'venous', 'capillary', 'conus', 'bulb', 'anastomosis', 'vasculature', 'heart',
  'coronary', 'pulmonary trunk', 'carotid', 'jugular', 'subclavian', 'iliac', 'femoral',
  'popliteal', 'brachial', 'radial', 'ulnar', 'cephalic', 'basilic', 'saphenous', 'azygos',
  'hemiazygos', 'endocardium', 'myocardium', 'pericardium', 'arteriola', 'venula', 'chordae tendineae'
];

const SKELETAL_KEYWORDS = [
  'bone', 'cartilage', 'joint', 'suture', 'vertebra', 'rib', 'sternum', 'cranium', 'skull',
  'patella', 'femur', 'tibia', 'fibula', 'humerus', 'radius', 'ulna', 'scapula', 'clavicle',
  'ilium', 'ischium', 'pubis', 'calcaneus', 'talus', 'navicular', 'cuboid', 'cuneiform',
  'carpal', 'metacarpal', 'tarsal', 'metatarsal', 'phalanx', 'phalanges', 'sacrum', 'coccyx',
  'tooth', 'teeth', 'incisor', 'canine', 'molar', 'premolar', 'enamel', 'dentin', 'gingiva',
  'mandible', 'maxilla', 'jaw', 'vomer', 'ethmoid', 'sphenoid', 'nasal bone', 'lacrimal',
  'palatine', 'zygomatic', 'hyoid', 'ossicle', 'malleus', 'incus', 'stapes', 'condyle',
  'trochanter', 'tuberosity', 'process', 'spine of', 'crest of', 'foramen', 'fossa', 'articular'
];

const NERVOUS_KEYWORDS = [
  'nerve', 'ganglion', 'plexus', 'brain', 'cerebrum', 'cerebellum', 'medulla', 'pons',
  'spinal cord', 'tract', 'thalamus', 'hypothalamus', 'chiasm', 'optic', 'oculomotor',
  'trochlear', 'trigeminal', 'abducens', 'facial nerve', 'vestibulocochlear', 'glossopharyngeal',
  'vagus', 'accessory nerve', 'hypoglossal', 'sciatic', 'femoral nerve', 'radial nerve',
  'median nerve', 'ulnar nerve'
];

const DIGESTIVE_KEYWORDS = [
  'stomach', 'esophagus', 'intestine', 'colon', 'duodenum', 'jejunum', 'ileum', 'cecum',
  'appendix', 'liver', 'gallbladder', 'pancreas', 'pharynx', 'tongue', 'palate', 'salivary',
  'parotid', 'submandibular', 'sublingual', 'alimentary', 'peritoneum', 'mesentery', 'omentum'
];

const RESPIRATORY_KEYWORDS = [
  'lung', 'trachea', 'bronch', 'larynx', 'epiglottis', 'pleura', 'nasal cavity', 'alveol',
  'vocal fold', 'cricoid', 'thyroid cartilage'
];

const UROGENITAL_KEYWORDS = [
  'kidney', 'ureter', 'bladder', 'urethra', 'testis', 'testicle', 'epididymis', 'prostate',
  'ovary', 'uterus', 'vagina', 'fallopian', 'scrotum', 'seminal', 'vas deferens'
];

function determinarSistema(nomeEn) {
  const n = nomeEn.toLowerCase();
  for (const k of CARDIO_KEYWORDS) {
    if (n.includes(k)) return 'cardiovascular';
  }
  for (const k of MUSCLE_KEYWORDS) {
    if (n.includes(k)) return 'muscular';
  }
  for (const k of NERVOUS_KEYWORDS) {
    if (n.includes(k)) return 'nervoso';
  }
  for (const k of DIGESTIVE_KEYWORDS) {
    if (n.includes(k)) return 'digestorio';
  }
  for (const k of RESPIRATORY_KEYWORDS) {
    if (n.includes(k)) return 'respiratorio';
  }
  for (const k of UROGENITAL_KEYWORDS) {
    if (n.includes(k)) return 'urogenital';
  }
  for (const k of SKELETAL_KEYWORDS) {
    if (n.includes(k)) return 'esqueletico';
  }
  return 'esqueletico';
}

function determinarRegiao(nomeEn) {
  const n = nomeEn.toLowerCase();
  if (n.includes('head') || n.includes('cranium') || n.includes('skull') || n.includes('face') || n.includes('facial') || n.includes('neck') || n.includes('cervical') || n.includes('mandible') || n.includes('maxilla') || n.includes('jaw') || n.includes('tooth') || n.includes('teeth') || n.includes('eye') || n.includes('orbit') || n.includes('ear') || n.includes('nasal') || n.includes('oral') || n.includes('tongue') || n.includes('temporal') || n.includes('occipital') || n.includes('frontal') || n.includes('parietal') || n.includes('carotid') || n.includes('jugular') || n.includes('larynx') || n.includes('pharynx') || n.includes('gingiva')) {
    return 'cabeca-pescoco';
  }
  if (n.includes('thorax') || n.includes('thoracic') || n.includes('chest') || n.includes('rib') || n.includes('costal') || n.includes('sternum') || n.includes('heart') || n.includes('lung') || n.includes('pectoral') || n.includes('aorta') || n.includes('intercostal') || n.includes('mediastin') || n.includes('pericard')) {
    return 'torax';
  }
  if (n.includes('abdomen') || n.includes('abdominal') || n.includes('stomach') || n.includes('liver') || n.includes('hepatic') || n.includes('pancreas') || n.includes('spleen') || n.includes('splenic') || n.includes('kidney') || n.includes('renal') || n.includes('lumbar') || n.includes('mesenter') || n.includes('gastric') || n.includes('duoden') || n.includes('jejun') || n.includes('ileum') || n.includes('cecum') || n.includes('colon') || n.includes('gallbladder')) {
    return 'abdome';
  }
  if (n.includes('pelvis') || n.includes('pelvic') || n.includes('sacrum') || n.includes('coccyx') || n.includes('ilium') || n.includes('iliac') || n.includes('ischium') || n.includes('ischi') || n.includes('pubis') || n.includes('pubic') || n.includes('bladder') || n.includes('perine') || n.includes('testis') || n.includes('ovary') || n.includes('uterus') || n.includes('prostate') || n.includes('rectum')) {
    return 'pelve';
  }
  if (n.includes('arm') || n.includes('shoulder') || n.includes('scapula') || n.includes('clavicle') || n.includes('humerus') || n.includes('humeral') || n.includes('radius') || n.includes('radial') || n.includes('ulna') || n.includes('ulnar') || n.includes('carpal') || n.includes('wrist') || n.includes('hand') || n.includes('finger') || n.includes('brachial') || n.includes('palmar') || n.includes('axillary') || n.includes('biceps brachii') || n.includes('triceps brachii') || n.includes('deltoid')) {
    return 'membro-superior';
  }
  if (n.includes('leg') || n.includes('thigh') || n.includes('hip') || n.includes('femur') || n.includes('femoral') || n.includes('patella') || n.includes('tibia') || n.includes('tibial') || n.includes('fibula') || n.includes('fibular') || n.includes('perone') || n.includes('foot') || n.includes('toe') || n.includes('tarsal') || n.includes('plantar') || n.includes('popliteal') || n.includes('gluteus') || n.includes('sartorius') || n.includes('gastrocnemius') || n.includes('soleus') || n.includes('calcaneus')) {
    return 'membro-inferior';
  }
  return 'tronco';
}

const TERM_DICT_PT = {
  // Lateralidade
  'right': 'direito',
  'left': 'esquerdo',
  'anterior': 'anterior',
  'posterior': 'posterior',
  'superior': 'superior',
  'inferior': 'inferior',
  'medial': 'medial',
  'lateral': 'lateral',
  'intermediate': 'intermédio',
  'superficial': 'superficial',
  'deep': 'profundo',
  'profunda': 'profunda',
  'internal': 'interno',
  'external': 'externo',
  'proximal': 'proximal',
  'distal': 'distal',
  'dorsal': 'dorsal',
  'ventral': 'ventral',
  'palmar': 'palmar',
  'plantar': 'plantar',
  
  // Estruturas gerais
  'muscle': 'músculo',
  'muscles': 'músculos',
  'bone': 'osso',
  'bones': 'ossos',
  'cartilage': 'cartilagem',
  'joint': 'articulação',
  'articulation': 'articulação',
  'ligament': 'ligamento',
  'tendon': 'tendão',
  'aponeurosis': 'aponeurose',
  'fascia': 'fáscia',
  'artery': 'artéria',
  'arteries': 'artérias',
  'vein': 'veia',
  'veins': 'veias',
  'nerve': 'nervo',
  'nerves': 'nervos',
  'trunk': 'tronco',
  'branch': 'ramo',
  'branches': 'ramos',
  'ramus': 'ramo',
  'rami': 'ramos',
  'plexus': 'plexo',
  'ganglion': 'gânglio',
  'valve': 'valva',
  'sinus': 'seio',
  'node': 'linfonodo',
  'gland': 'glândula',
  'organ': 'órgão',
  'system': 'sistema',
  
  // Ossos específicos
  'cranium': 'crânio',
  'skull': 'crânio',
  'frontal bone': 'osso frontal',
  'parietal bone': 'osso parietal',
  'occipital bone': 'osso occipital',
  'temporal bone': 'osso temporal',
  'sphenoid bone': 'osso esfenoide',
  'ethmoid bone': 'osso etmoide',
  'zygomatic bone': 'osso zigomático',
  'maxilla': 'maxila',
  'mandible': 'mandíbula',
  'nasal bone': 'osso nasal',
  'lacrimal bone': 'osso lacrimal',
  'vomer': 'vômer',
  'palatine bone': 'osso palatino',
  'hyoid bone': 'osso hioide',
  'vertebra': 'vértebra',
  'vertebrae': 'vértebras',
  'cervical vertebra': 'vértebra cervical',
  'thoracic vertebra': 'vértebra torácica',
  'lumbar vertebra': 'vértebra lombar',
  'sacrum': 'sacro',
  'coccyx': 'cóccix',
  'rib': 'costela',
  'ribs': 'costelas',
  'sternum': 'esterno',
  'manubrium': 'manúbrio',
  'xiphoid process': 'processo xifoide',
  'clavicle': 'clavícula',
  'scapula': 'escápula',
  'humerus': 'úmero',
  'radius': 'rádio',
  'ulna': 'ulna',
  'hip bone': 'osso do quadril',
  'ilium': 'ílio',
  'ischium': 'ísquio',
  'pubis': 'púbis',
  'femur': 'fêmur',
  'patella': 'patela',
  'tibia': 'tíbia',
  'fibula': 'fíbula',
  'calcaneus': 'calcâneo',
  'talus': 'tálus',
  'tooth': 'dente',
  'teeth': 'dentes',
  'incisor': 'incisivo',
  'canine': 'canino',
  'premolar': 'pré-molar',
  'molar': 'molar',
  'gingiva': 'gengiva',
  'upper jaw': 'maxila',
  'lower jaw': 'mandíbula',
  
  // Órgãos e Vasos
  'aorta': 'aorta',
  'ascending aorta': 'aorta ascendente',
  'arch of aorta': 'arco aórtico',
  'descending aorta': 'aorta descendente',
  'thoracic aorta': 'aorta torácica',
  'abdominal aorta': 'aorta abdominal',
  'heart': 'coração',
  'pulmonary trunk': 'tronco pulmonar',
  'superior vena cava': 'veia cava superior',
  'inferior vena cava': 'veia cava inferior',
  'brain': 'encéfalo',
  'cerebrum': 'cérebro',
  'cerebellum': 'cerebelo',
  'brainstem': 'tronco encefálico',
  'spinal cord': 'medula espinal',
  'lung': 'pulmão',
  'lungs': 'pulmões',
  'trachea': 'traqueia',
  'bronchus': 'brônquio',
  'esophagus': 'esôfago',
  'stomach': 'estômago',
  'duodenum': 'duodeno',
  'jejunum': 'jejuno',
  'ileum': 'íleo',
  'cecum': 'ceco',
  'appendix': 'apêndice',
  'colon': 'cólon',
  'rectum': 'reto',
  'liver': 'fígado',
  'gallbladder': 'vesícula biliar',
  'pancreas': 'pâncreas',
  'spleen': 'baço',
  'kidney': 'rim',
  'kidneys': 'rins',
  'ureter': 'ureter',
  'urinary bladder': 'bexiga urinária',
  'testis': 'testículo',
  'ovary': 'ovário',
  'uterus': 'útero'
};

function traduzirNome(nomeEn) {
  let nome = nomeEn.toLowerCase().trim();

  // If exact in dictionary
  if (TERM_DICT_PT[nome]) {
    return capitalizar(TERM_DICT_PT[nome]);
  }

  // Detect lateralidade
  let lado = '';
  if (nome.includes('right ') || nome.startsWith('right')) {
    lado = ' direito(a)';
    nome = nome.replace(/right\s*/g, '').trim();
  } else if (nome.includes('left ') || nome.startsWith('left')) {
    lado = ' esquerdo(a)';
    nome = nome.replace(/left\s*/g, '').trim();
  }

  // Handle preposition "of" phrases: "A of B" -> "A do B"
  let partes = nome.split(' of ');
  let traduzidas = partes.map(p => {
    let sub = p;
    for (const [k, v] of Object.entries(TERM_DICT_PT)) {
      if (sub === k) return v;
      if (sub.includes(k)) {
        sub = sub.replace(new RegExp(`\\b${k}\\b`, 'g'), v);
      }
    }
    return sub;
  });

  let resultado = '';
  if (traduzidas.length === 2) {
    resultado = `${traduzidas[0]} do(a) ${traduzidas[1]}`;
  } else if (traduzidas.length > 2) {
    resultado = traduzidas.join(' do(a) ');
  } else {
    resultado = traduzidas[0];
  }

  // Common phrase polish
  resultado = resultado
    .replace(/\bfirst\b/g, 'primeiro(a)')
    .replace(/\bsecond\b/g, 'segundo(a)')
    .replace(/\bthird\b/g, 'terceiro(a)')
    .replace(/\bfourth\b/g, 'quarto(a)')
    .replace(/\bfifth\b/g, 'quinto(a)')
    .replace(/\blumbrical\b/g, 'lombrical')
    .replace(/\bpectoralis major\b/g, 'peitoral maior')
    .replace(/\bpectoralis minor\b/g, 'peitoral menor')
    .replace(/\blatissimus dorsi\b/g, 'latíssimo do dorso')
    .replace(/\bcoronary artéria\b/g, 'artéria coronária')
    .replace(/\bramo of\b/g, 'ramo de')
    .replace(/\bartéria of\b/g, 'artéria de')
    .replace(/\bveia of\b/g, 'veia de');

  return capitalizar(resultado.trim() + lado);
}

function capitalizar(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function gerarMetadadosClinicos(nomePt, nomeEn, sistema, regiao) {
  let descricao = `Estrutura anatômica oficial correspondente a ${nomePt} (${nomeEn}). Localizada na região ${regiao.replace('-', ' ')}, desempenha papel fundamental na integridade e fisiologia do ${sistema}.`;
  let funcoes = 'Manutenção da homeostase tecidual, suporte biomecânico e integração sistêmica.';
  let origem = '-';
  let insercao = '-';
  let inervacao = '-';

  if (sistema === 'esqueletico') {
    descricao = `Elemento ósseo/cartilagíneo da arquitetura esquelética humana (${nomePt}). Apresenta matriz óssea mineralizada com canais de Havers e lamelas compactas, proporcionando rigidez, suporte contra gravidade e pontos de fixação para alavancas musculares na região ${regiao.replace('-', ' ')}.`;
    funcoes = 'Suporte estrutural, proteção mecânica de vísceras e tecidos neurais, alavanca articular para locomoção e reserva metabólica mineral de cálcio e fosfato.';
    inervacao = 'Inervação periosteal sensitiva por fibras nociceptivas e vasomotoras simpáticas regionais.';
  } else if (sistema === 'muscular') {
    descricao = `Unidade funcional miofascial contrátil constituída por sarcômeros estriados organizados em feixes musculares paralelos ou penados. Envolvida por bainha de tecido conjuntivo (epimísio/perimísio).`;
    funcoes = 'Contração isométrica e isotônica, geração de força e movimento articular, estabilização postural estática e dinâmica, e termorregulação mecânica.';
    origem = 'Inserção proximal / ponto de ancoragem ósseo fixo regional.';
    insercao = 'Inserção distal através de tendão denso ou aponeurose móvel.';
    inervacao = 'Inervação motora por motoneurônios alfa e gama (placa motora mioneural) e proprioceptiva aferente (fusos neuromusculares e órgãos tendíneos de Golgi).';
  } else if (sistema === 'cardiovascular') {
    descricao = `Componente condutor da circulação sanguínea revestido por endotélio vascular contínuo e túnicas vascular/muscular média e adventícia.`;
    funcoes = 'Transporte e distribuição de fluxo sanguíneo oxigenado/nutritivo ou drenagem venosa de metabólitos, controle da pressão hidrostática e perfusão capilar.';
    origem = 'Origem vascular proximal / tronco nutridor.';
    insercao = 'Leito de distribuição microvascular ou confluência venosa.';
    inervacao = 'Fibras autonômicas vasomotoras da cadeia simpática (vasoconstrição) e parassimpática (vasodilatação endotélio-dependente).';
  } else if (sistema === 'nervoso') {
    descricao = `Estrutura neural condutora e integradora composta por axônios mielinizados, células gliais e matriz perineural.`;
    funcoes = 'Transmissão ultrarrápida de potenciais de ação (aferências sensitivas táteis/proprioceptivas e eferências motoras somatossensoriais).';
    inervacao = 'Axônios eferentes e aferentes com receptores periféricos.';
  } else if (sistema === 'digestorio') {
    descricao = `Órgão do trato gastrointestinal revestido por mucosa especializada, camada muscular lisa circular/longitudinal e serosa peritoneal.`;
    funcoes = 'Digestão mecânica e enzimática, absorção de nutrientes, trânsito peristáltico e secreção de fluidos e hormônios digestórios.';
    inervacao = 'Plexos mioentérico (Auerbach) e submucoso (Meissner) do sistema nervoso entérico, com modulação do nervo vago e simpático esplâncnico.';
  } else if (sistema === 'respiratorio') {
    descricao = `Estrutura das vias aéreas/parênquima pulmonar com epitélio respiratório pseudoestratificado ciliado e arcabouço fibrocartilagíneo.`;
    funcoes = 'Condução, aquecimento e umidificação do ar inspirado, hematose alveolar (troca gasosa O2/CO2) e fonação.';
    inervacao = 'Plexo pulmonar autonômico (vago e troncos simpáticos torácicos).';
  }

  return { descricao, funcoes, origem, insercao, inervacao };
}

async function rebuild() {
  console.log('Recriando catálogo com alta precisão anatômica...');
  const [partofData, isaData, inclusionData] = await Promise.all([
    downloadFile('https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/partof_element_parts.txt'),
    downloadFile('https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/isa_element_parts.txt'),
    downloadFile('https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/partof_inclusion_relation_list.txt'),
  ]);

  const fd = fs.openSync('public/models/corpo-humano.glb', 'r');
  const chunkHeader = Buffer.alloc(8);
  fs.readSync(fd, chunkHeader, 0, 8, 12);
  const chunkLen = chunkHeader.readUInt32LE(0);
  const jsonBuf = Buffer.alloc(chunkLen);
  fs.readSync(fd, jsonBuf, 0, chunkLen, 20);
  fs.closeSync(fd);
  const gltf = JSON.parse(jsonBuf.toString('utf8'));
  const meshNames = gltf.meshes.map(m => m.name);

  const parentOf = new Set();
  for (const line of inclusionData.split('\n')) {
    const parts = line.split('\t');
    if (parts.length >= 4) {
      parentOf.add(parts[0].trim());
    }
  }

  const fjConcepts = new Map();
  function register(txt) {
    for (const line of txt.split('\n')) {
      const parts = line.split('\t');
      if (parts.length >= 3) {
        const cid = parts[0].trim();
        const name = parts[1].trim();
        const fid = parts[2].trim();
        if (fid) {
          if (!fjConcepts.has(fid)) fjConcepts.set(fid, []);
          fjConcepts.get(fid).push({ cid, name });
        }
      }
    }
  }
  register(partofData);
  register(isaData);

  // Existing curated muscles data
  const existingMuscles = JSON.parse(fs.readFileSync('data/muscles.json', 'utf8'));
  const musclesByEnName = new Map();
  for (const m of existingMuscles) {
    if (m.nome && m.nome.en) {
      musclesByEnName.set(m.nome.en.toLowerCase(), m);
    }
  }

  const catalogoFma = {};
  const bonesJson = [];
  const systemCounts = {};

  for (const fid of meshNames) {
    const concepts = fjConcepts.get(fid) || [];
    let best = concepts.find(c => !parentOf.has(c.cid));
    if (!best && concepts.length > 0) {
      best = concepts[concepts.length - 1];
    }

    const enName = best ? best.name : `Anatomical structure ${fid}`;
    const fmaId = best ? best.cid : 'FMA_UNKNOWN';
    let ptName = traduzirNome(enName);
    let laName = capitalizar(enName);
    const sistema = determinarSistema(enName);
    const regiao = determinarRegiao(enName);

    let { descricao, funcoes, origem, insercao, inervacao } = gerarMetadadosClinicos(ptName, enName, sistema, regiao);

    // Cross-reference with curated muscles if applicable
    const matchedMuscle = musclesByEnName.get(enName.toLowerCase());
    if (matchedMuscle) {
      if (matchedMuscle.nome && matchedMuscle.nome.pt) ptName = matchedMuscle.nome.pt;
      if (matchedMuscle.nome && matchedMuscle.nome.la) laName = matchedMuscle.nome.la;
      if (matchedMuscle.origem) origem = matchedMuscle.origem;
      if (matchedMuscle.insercao) insercao = matchedMuscle.insercao;
      if (matchedMuscle.inervacao) inervacao = matchedMuscle.inervacao;
      if (matchedMuscle.acao) funcoes = matchedMuscle.acao;
      if (matchedMuscle.descricao) descricao = matchedMuscle.descricao;
    }

    const item = {
      id: fid,
      fma: fmaId,
      nome: {
        pt: ptName,
        en: capitalizar(enName),
        la: laName
      },
      sistema,
      regiao,
      descricao,
      funcoes,
      origem,
      insercao,
      inervacao
    };

    catalogoFma[fid] = item;
    systemCounts[sistema] = (systemCounts[sistema] || 0) + 1;

    if (sistema === 'esqueletico') {
      bonesJson.push({
        id: fid,
        fma: fmaId,
        nome: item.nome,
        regiao,
        descricao,
        funcoes,
        inervacao
      });
    }
  }

  fs.writeFileSync('data/fma_catalog.json', JSON.stringify(catalogoFma, null, 2), 'utf8');
  fs.writeFileSync('data/bones.json', JSON.stringify(bonesJson, null, 2), 'utf8');

  console.log('✓ Concluído com sucesso!');
  console.log('Distribuição por sistemas:', JSON.stringify(systemCounts, null, 2));
}

rebuild().catch(err => {
  console.error(err);
  process.exit(1);
});
