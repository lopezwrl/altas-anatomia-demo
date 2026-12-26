import fs from 'fs';

// 1. Atualizar data/fma_catalog.json
const cat = JSON.parse(fs.readFileSync('data/fma_catalog.json', 'utf8'));

const novosItensFma = {
  'Trachea_Bronchi': {
    id: 'Trachea_Bronchi',
    fma: 'FMA7394',
    nome: {
      pt: 'Traqueia e Árvore Brônquica Principal',
      en: 'Trachea and Bronchial Tree',
      la: 'Trachea et arbor bronchialis'
    },
    sistema: 'respiratorio',
    regiao: 'torax',
    descricao: 'Via condutora aérea contínua formada pela traqueia com seus anéis cartilagíneos hialinos em C, carina traqueal e os brônquios principais direito e esquerdo, que penetram no hilo pulmonar.',
    funcoes: 'Condução do ar ventilatório, aquecimento, umidificação, depuração mucociliar e ramificação intrapulmonar contínua para os alvéolos.',
    origem: 'Borda inferior da cartilagem cricoide (nível de C6).',
    insercao: 'Bifurcação na carina traqueal (nível de T4-T5) nos brônquios principais direito e esquerdo.',
    inervacao: 'Plexo pulmonar autônomo (ramos do nervo vago [NC X] e troncos simpáticos torácicos).'
  },
  'Right_Lung_Superior_Lobe': {
    id: 'Right_Lung_Superior_Lobe',
    fma: 'FMA7335',
    nome: {
      pt: 'Lobo Superior do Pulmão Direito',
      en: 'Right Lung Superior Lobe',
      la: 'Lobus superior pulmonis dextri'
    },
    sistema: 'respiratorio',
    regiao: 'torax',
    descricao: 'Lobo cranial do pulmão direito que contém o ápice pulmonar, estendendo-se acima da 1ª costela até a fossa supraclavicular. É delimitado inferiormente pela fissura horizontal (lobo médio) e posteriormente pela fissura oblíqua.',
    funcoes: 'Hematose e troca gasosa alveolar dos segmentos apical (BI), posterior (BII) e anterior (BIII).',
    origem: 'Hilo pulmonar direito via brônquio lobar superior direito.',
    insercao: 'Base pleural costovertebral superior e ápice pulmonar.',
    inervacao: 'Plexo pulmonar profundo anterior e posterior.'
  },
  'Right_Lung_Middle_Lobe': {
    id: 'Right_Lung_Middle_Lobe',
    fma: 'FMA7336',
    nome: {
      pt: 'Lobo Médio do Pulmão Direito',
      en: 'Right Lung Middle Lobe',
      la: 'Lobus medius pulmonis dextri'
    },
    sistema: 'respiratorio',
    regiao: 'torax',
    descricao: 'Menor lobo do pulmão direito, com formato em cunha característico na face anterior. Delimitado superiormente pela fissura horizontal e posteroinferiormente pela fissura oblíqua, articulando-se com a parede torácica anterior.',
    funcoes: 'Troca gasosa alveolar dos segmentos lateral (BIV) e medial (BV), além de acomodação cardíaca lateral.',
    origem: 'Brônquio lobar médio derivado do brônquio intermédio.',
    insercao: 'Face costal anterior entre a 4ª e a 6ª cartilagem costal.',
    inervacao: 'Ramos broncopulmonares autonômicos do plexo pulmonar anterior.'
  },
  'Right_Lung_Inferior_Lobe': {
    id: 'Right_Lung_Inferior_Lobe',
    fma: 'FMA7337',
    nome: {
      pt: 'Lobo Inferior do Pulmão Direito',
      en: 'Right Lung Inferior Lobe',
      la: 'Lobus inferior pulmonis dextri'
    },
    sistema: 'respiratorio',
    regiao: 'torax',
    descricao: 'O mais volumoso lobo do pulmão direito, ocupando a maior parte da região posterior e inferior da cavidade pleural direita. Apresenta ampla base côncava repousando sobre a cúpula direita do músculo diafragma.',
    funcoes: 'Principal reservatório de volume corrente respiratório e hematose dos segmentos basais (superior, medial, anterior, lateral e posterior).',
    origem: 'Brônquio lobar inferior direito a partir do brônquio intermédio.',
    insercao: 'Face diafragmática inferior e sulco vertebral posterior.',
    inervacao: 'Ramos hilares posteriores do plexo pulmonar autônomo.'
  },
  'Left_Lung_Superior_Lobe': {
    id: 'Left_Lung_Superior_Lobe',
    fma: 'FMA7338',
    nome: {
      pt: 'Lobo Superior do Pulmão Esquerdo',
      en: 'Left Lung Superior Lobe',
      la: 'Lobus superior pulmonis sinistri'
    },
    sistema: 'respiratorio',
    regiao: 'torax',
    descricao: 'Grande lobo superior do pulmão esquerdo contendo o ápice e a marcante incisura cardíaca na borda anterior (acomodando o ventrículo esquerdo do coração), culminando inferiormente na língula pulmonar (homóloga ao lobo médio direito).',
    funcoes: 'Hematose alveolar dos segmentos apicoposterior (BI+BII), anterior (BIII) e linguais superior (BIV) e inferior (BV).',
    origem: 'Brônquio lobar superior esquerdo.',
    insercao: 'Face costal ântero-superior e cúpula pleural cervical.',
    inervacao: 'Plexo pulmonar esquerdo.'
  },
  'Left_Lung_Inferior_Lobe': {
    id: 'Left_Lung_Inferior_Lobe',
    fma: 'FMA7339',
    nome: {
      pt: 'Lobo Inferior do Pulmão Esquerdo',
      en: 'Left Lung Inferior Lobe',
      la: 'Lobus inferior pulmonis sinistri'
    },
    sistema: 'respiratorio',
    regiao: 'torax',
    descricao: 'Lobo posteroinferior do pulmão esquerdo, separado do lobo superior por uma extensa fissura oblíqua que desce da vértebra T3 até a 6ª articulação costocondral. Repousa diretamente sobre o hemidiafragma esquerdo.',
    funcoes: 'Ventilação basal profunda e hematose dos segmentos basais (superior, anteromedial, lateral e posterior).',
    origem: 'Brônquio lobar inferior esquerdo.',
    insercao: 'Base diafragmática esquerda e recesso costodiafragmático posterior.',
    inervacao: 'Plexo pulmonar esquerdo posterior.'
  }
};

for (const [k, v] of Object.entries(novosItensFma)) {
  cat[k] = v;
}
fs.writeFileSync('data/fma_catalog.json', JSON.stringify(cat, null, 2), 'utf8');

// 2. Atualizar data/organs_pt.json
const organs = JSON.parse(fs.readFileSync('data/organs_pt.json', 'utf8'));
for (const [k, v] of Object.entries(novosItensFma)) {
  organs[k] = {
    fmaId: v.fma,
    nomePt: v.nome.pt,
    categoria: 'Sistema Respiratório',
    descricao: v.descricao,
    funcao: v.funcoes
  };
}
fs.writeFileSync('data/organs_pt.json', JSON.stringify(organs, null, 2), 'utf8');

console.log('✓ fma_catalog.json e organs_pt.json atualizados com os 6 nós respiratórios!');
