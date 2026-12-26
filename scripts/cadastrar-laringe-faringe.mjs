import fs from 'fs';

const catPath = 'data/fma_catalog.json';
const organsPath = 'data/organs_pt.json';

const cat = JSON.parse(fs.readFileSync(catPath, 'utf8'));
const organs = JSON.parse(fs.readFileSync(organsPath, 'utf8'));

// Mapeamento anatômico oficial SBA para as peças da Laringe e Faringe identificadas
const airwayUpdates = {
  // Laringe - Cartilagens Principais
  'FJ2769': {
    nomePt: 'Cartilagem Cricoide da Laringe',
    nomeEn: 'Cricoid cartilage',
    nomeLa: 'Cartilago cricoidea',
    fma: 'FMA55102',
    sistema: 'respiratorio',
    regiao: 'pescoco',
    descricao: 'Anel cartilagíneo completo em forma de anel de sinete situado na base da laringe, articulando-se inferiormente com o primeiro anel traqueal e superiormente com a cartilagem tireóide e aritenóides.',
    funcoes: 'Manutenção da perviedade da via aérea laríngea e ancoragem das cordas vocais e músculos laríngeos.'
  },
  'FJ2808': {
    nomePt: 'Cartilagem Tireóide da Laringe',
    nomeEn: 'Thyroid cartilage',
    nomeLa: 'Cartilago thyroidea',
    fma: 'FMA55099',
    sistema: 'respiratorio',
    regiao: 'pescoco',
    descricao: 'Maior cartilagem do esqueleto laríngeo, formada por duas lâminas que se fundem anteriormente formando a proeminência laríngea (pomo de adão).',
    funcoes: 'Proteção anterior das pregas vocais, escudo da via aérea superior e ancoragem de músculos intrínsecos e extrínsecos da fonação.'
  },
  'FJ2770': {
    nomePt: 'Cartilagem Epiglote da Laringe',
    nomeEn: 'Epiglottic cartilage',
    nomeLa: 'Cartilago epiglottica',
    fma: 'FMA55108',
    sistema: 'respiratorio',
    regiao: 'pescoco',
    descricao: 'Cartilagem elástica laminar em forma de folha localizada atrás da raiz da língua e do osso hioide, projetando-se sobre o ádito da laringe.',
    funcoes: 'Mecanismo de oclusão laríngea durante a deglutição, desviando o bolo alimentar para o esôfago e impedindo aspiração pulmonar.'
  },
  'FJ2773': {
    nomePt: 'Cartilagem Aritenóide Esquerda',
    nomeEn: 'Left arytenoid cartilage',
    nomeLa: 'Cartilago arytenoidea sinistra',
    fma: 'FMA55104',
    sistema: 'respiratorio',
    regiao: 'pescoco',
    descricao: 'Cartilagem piramidal par assentada sobre a lâmina posterior da cartilagem cricoide no lado esquerdo.',
    funcoes: 'Fixação e rotação do processo vocal e do processo muscular, controlando a abertura da glote e a tensão das cordas vocais.'
  },
  'FJ2795': {
    nomePt: 'Cartilagem Aritenóide Direita',
    nomeEn: 'Right arytenoid cartilage',
    nomeLa: 'Cartilago arytenoidea dextra',
    fma: 'FMA55104',
    sistema: 'respiratorio',
    regiao: 'pescoco',
    descricao: 'Cartilagem piramidal par assentada sobre a lâmina posterior da cartilagem cricoide no lado direito.',
    funcoes: 'Fixação e rotação do processo vocal e do processo muscular, controlando a abertura da glote e a tensão das cordas vocais.'
  },
  'FJ2775': {
    nomePt: 'Cartilagem Corniculada Esquerda',
    nomeEn: 'Left corniculate cartilage',
    nomeLa: 'Cartilago corniculata sinistra',
    fma: 'FMA55106',
    sistema: 'respiratorio',
    regiao: 'pescoco',
    descricao: 'Pequeno nódulo cartilagíneo cônico que se articula com o ápice da cartilagem aritenóide esquerda.',
    funcoes: 'Suporte estrutural da prega ariepiglótica e prolongamento posterior da fenda glótica.'
  },
  'FJ2792': {
    nomePt: 'Cartilagem Corniculada Direita',
    nomeEn: 'Right corniculate cartilage',
    nomeLa: 'Cartilago corniculata dextra',
    fma: 'FMA55106',
    sistema: 'respiratorio',
    regiao: 'pescoco',
    descricao: 'Pequeno nódulo cartilagíneo cônico que se articula com o ápice da cartilagem aritenóide direita.',
    funcoes: 'Suporte estrutural da prega ariepiglótica e prolongamento posterior da fenda glótica.'
  },
  'FJ2786': {
    nomePt: 'Membrana Tireo-hioidea Esquerda',
    nomeEn: 'Left thyrohyoid membrane',
    nomeLa: 'Membrana thyrohyoidea sinistra',
    fma: 'FMA55141',
    sistema: 'respiratorio',
    regiao: 'pescoco',
    descricao: 'Lâmina fibroelástica que conecta a borda superior da cartilagem tireóide ao osso hioide no lado esquerdo.',
    funcoes: 'Suspensão da laringe ao esqueleto hioídeo e passagem do feixe vasculonervoso laríngeo superior.'
  },
  'FJ2804': {
    nomePt: 'Membrana Tireo-hioidea Direita',
    nomeEn: 'Right thyrohyoid membrane',
    nomeLa: 'Membrana thyrohyoidea dextra',
    fma: 'FMA55141',
    sistema: 'respiratorio',
    regiao: 'pescoco',
    descricao: 'Lâmina fibroelástica que conecta a borda superior da cartilagem tireóide ao osso hioide no lado direito.',
    funcoes: 'Suspensão da laringe ao esqueleto hioídeo e passagem do feixe vasculonervoso laríngeo superior.'
  },
  // Faringe - Músculos Constritores e Rafe
  'FJ2740': {
    nomePt: 'Músculo Constritor Inferior da Faringe Esquerdo',
    nomeEn: 'Left inferior pharyngeal constrictor muscle',
    nomeLa: 'Musculus constrictor pharyngis inferior sinister',
    fma: 'FMA46648',
    sistema: 'respiratorio',
    regiao: 'pescoco',
    descricao: 'Músculo espesso e largo que circunda a laringofaringe, originando-se nas cartilagens cricoide e tireóide.',
    funcoes: 'Constrição e peristalse da laringofaringe durante a deglutição, direcionando o bolo alimentar ao esôfago cervical.'
  },
  'FJ2752': {
    nomePt: 'Músculo Constritor Inferior da Faringe Direito',
    nomeEn: 'Right inferior pharyngeal constrictor muscle',
    nomeLa: 'Musculus constrictor pharyngis inferior dexter',
    fma: 'FMA46648',
    sistema: 'respiratorio',
    regiao: 'pescoco',
    descricao: 'Músculo espesso e largo que circunda a laringofaringe, originando-se nas cartilagens cricoide e tireóide.',
    funcoes: 'Constrição e peristalse da laringofaringe durante a deglutição, direcionando o bolo alimentar ao esôfago cervical.'
  },
  'FJ2743': {
    nomePt: 'Músculo Constritor Médio da Faringe Esquerdo',
    nomeEn: 'Left middle pharyngeal constrictor muscle',
    nomeLa: 'Musculus constrictor pharyngis medius sinister',
    fma: 'FMA46645',
    sistema: 'respiratorio',
    regiao: 'pescoco',
    descricao: 'Músculo em leque da parede faríngea que se origina nos cornos maior e menor do osso hioide e no ligamento estilo-hioideo.',
    funcoes: 'Propulsão do bolo alimentar da orofaringe para a laringofaringe.'
  },
  'FJ2755': {
    nomePt: 'Músculo Constritor Médio da Faringe Direito',
    nomeEn: 'Right middle pharyngeal constrictor muscle',
    nomeLa: 'Musculus constrictor pharyngis medius dexter',
    fma: 'FMA46645',
    sistema: 'respiratorio',
    regiao: 'pescoco',
    descricao: 'Músculo em leque da parede faríngea que se origina nos cornos maior e menor do osso hioide e no ligamento estilo-hioideo.',
    funcoes: 'Propulsão do bolo alimentar da orofaringe para a laringofaringe.'
  },
  'FJ2758': {
    nomePt: 'Músculo Constritor Superior da Faringe',
    nomeEn: 'Superior pharyngeal constrictor muscle',
    nomeLa: 'Musculus constrictor pharyngis superior',
    fma: 'FMA46642',
    sistema: 'respiratorio',
    regiao: 'pescoco',
    descricao: 'Músculo quadrangular que forma a porção superior da parede posterior e lateral da faringe.',
    funcoes: 'Fechamento da nasofaringe contra o palato mole durante a deglutição, impedindo o refluxo de alimentos para a cavidade nasal.'
  },
  'FJ2749': {
    nomePt: 'Rafe Faríngea',
    nomeEn: 'Pharyngeal raphe',
    nomeLa: 'Raphe pharyngis',
    fma: 'FMA55088',
    sistema: 'respiratorio',
    regiao: 'pescoco',
    descricao: 'Cordão fibroso tendíneo vertical na linha média posterior da faringe estendendo-se do tubérculo faríngeo do occipital até o esôfago.',
    funcoes: 'Ponto de inserção dorsal e entrelaçamento de todas as fibras dos músculos constritores da faringe.'
  },
  // Diafragma
  'FJ3131': {
    nomePt: 'Músculo Diafragma',
    nomeEn: 'Diaphragm muscle',
    nomeLa: 'Diaphragma',
    fma: 'FMA13295',
    sistema: 'respiratorio',
    regiao: 'torax',
    descricao: 'Grande músculo estriado em forma de cúpula dupla que separa a cavidade torácica da cavidade abdominal, contendo o centro tendíneo e hiatos.',
    funcoes: 'Principal motor da mecânica ventilatória (inspiração), expandindo o diâmetro vertical da caixa torácica e gerando pressão negativa intrapleural.'
  }
};

let count = 0;
for (const [id, data] of Object.entries(airwayUpdates)) {
  // Update in fma_catalog.json
  cat[id] = {
    id: id,
    fma: data.fma,
    nome: {
      pt: data.nomePt,
      en: data.nomeEn,
      la: data.nomeLa
    },
    sistema: data.sistema,
    regiao: data.regiao,
    descricao: data.descricao,
    funcoes: data.funcoes,
    origem: '-',
    insercao: '-',
    inervacao: 'Nervos laríngeos recorrente e superior (nervo vago X) / Plexo faríngeo.'
  };

  // Update in organs_pt.json
  organs[id] = {
    fmaId: data.fma,
    nomePt: data.nomePt,
    categoria: 'Sistema Respiratório',
    descricao: data.descricao,
    funcao: data.funcoes
  };

  count++;
}

fs.writeFileSync(catPath, JSON.stringify(cat, null, 2), 'utf8');
fs.writeFileSync(organsPath, JSON.stringify(organs, null, 2), 'utf8');

console.log(`✓ ${count} estruturas da Laringe, Faringe e Diafragma cadastradas com sucesso no Sistema Respiratório!`);
