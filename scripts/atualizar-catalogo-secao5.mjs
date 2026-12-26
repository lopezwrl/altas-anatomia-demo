import fs from 'fs';

const catPath = 'data/fma_catalog.json';
const cat = JSON.parse(fs.readFileSync(catPath, 'utf8'));

const technicalEntries = {
  'Corpo_Humano': {
    id: 'Corpo_Humano',
    fma: 'FMA20394',
    nome: { pt: 'Corpo Humano', en: 'Human body', la: 'Corpus humanum' },
    sistema: 'geral',
    regiao: 'corpo_inteiro',
    descricao: 'Estrutura física completa do organismo humano.',
    funcoes: 'Sustentação, fisiologia e homeostase biológica.',
    origem: '-',
    insercao: '-',
    inervacao: '-'
  },
  'Cabeca_Pescoco': {
    id: 'Cabeca_Pescoco',
    fma: 'FMA7154',
    nome: { pt: 'Cabeça e Pescoço', en: 'Head and neck', la: 'Caput et collum' },
    sistema: 'esqueletico',
    regiao: 'cabeca_pescoco',
    descricao: 'Região cefálica e cervical contendo o encéfalo, órgãos sensoriais, vias aerodigestivas superiores e coluna cervical.',
    funcoes: 'Proteção encefálica, sustentação da cabeça e vias de influxo ventilatório e alimentar.',
    origem: '-',
    insercao: '-',
    inervacao: '-'
  },
  'Torax': {
    id: 'Torax',
    fma: 'FMA7155',
    nome: { pt: 'Tórax', en: 'Thorax', la: 'Thorax' },
    sistema: 'respiratorio',
    regiao: 'torax',
    descricao: 'Caixa torácica delimitada por costelas, esterno e vértebras torácicas, contendo pulmões, coração e mediastino.',
    funcoes: 'Mecânica ventilatória, proteção cardiorrespiratória e hematose.',
    origem: '-',
    insercao: '-',
    inervacao: '-'
  },
  'Sistema_Respiratorio': {
    id: 'Sistema_Respiratorio',
    fma: 'FMA7158',
    nome: { pt: 'Sistema Respiratório', en: 'Respiratory system', la: 'Systema respiratorium' },
    sistema: 'respiratorio',
    regiao: 'torax',
    descricao: 'Conjunto de órgãos e condutos aéreos responsáveis pela respiração, troca gasosa alveolar (hematose) e fonação.',
    funcoes: 'Hematose, regulação do pH sanguíneo, condução de ar e fonação.',
    origem: '-',
    insercao: '-',
    inervacao: 'Plexo pulmonar autônomo (nervos vagos e troncos simpáticos).'
  },
  'Trachea_Bronchi': {
    id: 'Trachea_Bronchi',
    fma: 'FMA7394',
    nome: { pt: 'Traqueia e Árvore Brônquica', en: 'Trachea and Bronchial Tree', la: 'Trachea et arbor bronchialis' },
    sistema: 'respiratorio',
    regiao: 'torax',
    descricao: 'Conduto aéreo cartilaginoso contínuo formado pela traqueia, carina e ramificações brônquicas completas.',
    funcoes: 'Condução, aquecimento, umidificação e distribuição de ar inspirado para todos os segmentos broncopulmonares.',
    origem: '-',
    insercao: '-',
    inervacao: 'Plexo pulmonar autônomo e nervo laríngeo recorrente.'
  },
  'Pulmao_Direito': {
    id: 'Pulmao_Direito',
    fma: 'FMA7335',
    nome: { pt: 'Pulmão Direito', en: 'Right Lung', la: 'Pulmo dexter' },
    sistema: 'respiratorio',
    regiao: 'torax',
    descricao: 'Pulmão direito trilobulado (lobo superior, lobo médio e lobo inferior) delimitado pelas fissuras horizontal e oblíqua.',
    funcoes: 'Hematose alveolar dos segmentos pulmonares direitos e oxigenação sanguínea.',
    origem: '-',
    insercao: '-',
    inervacao: 'Plexo pulmonar direito.'
  },
  'Right_Lung_Superior_Lobe': {
    id: 'Right_Lung_Superior_Lobe',
    fma: 'FMA7335',
    nome: { pt: 'Lobo Superior (Pulmão Direito)', en: 'Superior lobe of right lung', la: 'Lobus superior pulmonis dextri' },
    sistema: 'respiratorio',
    regiao: 'torax',
    descricao: 'Lobo superior do pulmão direito delimitado pela fissura horizontal e oblíqua, ocupando o ápice torácico direito.',
    funcoes: 'Hematose alveolar dos segmentos apical, anterior e posterior.',
    origem: '-',
    insercao: '-',
    inervacao: 'Plexo pulmonar autônomo.'
  },
  'Right_Lung_Middle_Lobe': {
    id: 'Right_Lung_Middle_Lobe',
    fma: 'FMA7336',
    nome: { pt: 'Lobo Médio (Pulmão Direito)', en: 'Middle lobe of right lung', la: 'Lobus medius pulmonis dextri' },
    sistema: 'respiratorio',
    regiao: 'torax',
    descricao: 'Lobo em cunha exclusivo do pulmão direito situado entre a fissura horizontal e oblíqua na face anterior do hemitórax direito.',
    funcoes: 'Hematose e aeração dos segmentos lateral e medial.',
    origem: '-',
    insercao: '-',
    inervacao: 'Plexo pulmonar autônomo.'
  },
  'Right_Lung_Inferior_Lobe': {
    id: 'Right_Lung_Inferior_Lobe',
    fma: 'FMA7337',
    nome: { pt: 'Lobo Inferior (Pulmão Direito)', en: 'Inferior lobe of right lung', la: 'Lobus inferior pulmonis dextri' },
    sistema: 'respiratorio',
    regiao: 'torax',
    descricao: 'Mais volumoso lobo do pulmão direito com ampla base diafragmática côncava e face costal convexa.',
    funcoes: 'Principal reserva funcional ventilatória e hematose dos segmentos basais.',
    origem: '-',
    insercao: '-',
    inervacao: 'Plexo pulmonar autônomo.'
  },
  'Pulmao_Esquerdo': {
    id: 'Pulmao_Esquerdo',
    fma: 'FMA7338',
    nome: { pt: 'Pulmão Esquerdo', en: 'Left Lung', la: 'Pulmo sinister' },
    sistema: 'respiratorio',
    regiao: 'torax',
    descricao: 'Pulmão esquerdo bilobulado (lobo superior e lobo inferior) contendo a incisura cardíaca e língula.',
    funcoes: 'Hematose alveolar dos segmentos pulmonares esquerdos e acomodação do coração.',
    origem: '-',
    insercao: '-',
    inervacao: 'Plexo pulmonar esquerdo.'
  },
  'Left_Lung_Superior_Lobe': {
    id: 'Left_Lung_Superior_Lobe',
    fma: 'FMA7338',
    nome: { pt: 'Lobo Superior (Pulmão Esquerdo)', en: 'Superior lobe of left lung', la: 'Lobus superior pulmonis sinistri' },
    sistema: 'respiratorio',
    regiao: 'torax',
    descricao: 'Grande lobo superior do pulmão esquerdo contendo o ápice pulmonar, a incisura cardíaca e a língula.',
    funcoes: 'Troca gasosa hematose e aeração dos segmentos apicoposterior, anterior e lingulares.',
    origem: '-',
    insercao: '-',
    inervacao: 'Plexo pulmonar autônomo.'
  },
  'Left_Lung_Inferior_Lobe': {
    id: 'Left_Lung_Inferior_Lobe',
    fma: 'FMA7339',
    nome: { pt: 'Lobo Inferior (Pulmão Esquerdo)', en: 'Inferior lobe of left lung', la: 'Lobus inferior pulmonis sinistri' },
    sistema: 'respiratorio',
    regiao: 'torax',
    descricao: 'Lobo posteroinferior do pulmão esquerdo assentado sobre a cúpula esquerda do músculo diafragma.',
    funcoes: 'Hematose alveolar dos segmentos basais e expansão na ventilação profunda.',
    origem: '-',
    insercao: '-',
    inervacao: 'Plexo pulmonar autônomo.'
  },
  'Abdomen': {
    id: 'Abdomen',
    fma: 'FMA7156',
    nome: { pt: 'Abdômen', en: 'Abdomen', la: 'Abdomen' },
    sistema: 'digestorio',
    regiao: 'abdomen',
    descricao: 'Região anatômica situada entre o tórax e a pelve, contendo a maior parte do trato digestório e órgãos glandulares.',
    funcoes: 'Digestão, absorção de nutrientes, metabolismo hepático e filtração renal.',
    origem: '-',
    insercao: '-',
    inervacao: '-'
  },
  'Pelve': {
    id: 'Pelve',
    fma: 'FMA7157',
    nome: { pt: 'Pelve', en: 'Pelvis', la: 'Pelvis' },
    sistema: 'urogenital',
    regiao: 'pelve',
    descricao: 'Região inferior do tronco delimitada pela cintura pélvica óssea, contendo a bexiga, órgãos genitais e porção distal do trato gastrointestinal.',
    funcoes: 'Suporte da carga corporal, micção, reprodução e evacuação fecal.',
    origem: '-',
    insercao: '-',
    inervacao: '-'
  },
  'Membros_Inferiores': {
    id: 'Membros_Inferiores',
    fma: 'FMA7183',
    nome: { pt: 'Membros Inferiores', en: 'Lower limbs', la: 'Membra inferiora' },
    sistema: 'esqueletico',
    regiao: 'membro_inferior',
    descricao: 'Membros locomotores compostos por coxa, perna, tornozelo e pé (ossos longos, curtos e sesamoides).',
    funcoes: 'Locomoção bípede, suporte de carga e equilíbrio dinâmico.',
    origem: '-',
    insercao: '-',
    inervacao: '-'
  },
  'Braco_Esquerdo': {
    id: 'Braco_Esquerdo',
    fma: 'FMA7184',
    nome: { pt: 'Braço Esquerdo', en: 'Left upper limb', la: 'Membrum superius sinistrum' },
    sistema: 'esqueletico',
    regiao: 'membro_superior',
    descricao: 'Membro superior esquerdo composto por ombro, braço, antebraço, carpo, metacarpo e falanges da mão esquerda.',
    funcoes: 'Preensão, manipulação e amplitude de movimento articular.',
    origem: '-',
    insercao: '-',
    inervacao: '-'
  },
  'Braco_Direito': {
    id: 'Braco_Direito',
    fma: 'FMA7185',
    nome: { pt: 'Braço Direito', en: 'Right upper limb', la: 'Membrum superius dextrum' },
    sistema: 'esqueletico',
    regiao: 'membro_superior',
    descricao: 'Membro superior direito composto por ombro, braço, antebraço, carpo, metacarpo e falanges da mão direita.',
    funcoes: 'Preensão, manipulação e amplitude de movimento articular.',
    origem: '-',
    insercao: '-',
    inervacao: '-'
  }
};

for (const [key, val] of Object.entries(technicalEntries)) {
  cat[key] = val;
}

fs.writeFileSync(catPath, JSON.stringify(cat, null, 2), 'utf8');
console.log(`✓ Adicionadas ${Object.keys(technicalEntries).length} entradas oficiais da Seção 5 em ${catPath}!`);
