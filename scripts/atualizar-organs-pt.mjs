import fs from 'fs';

const path = 'data/organs_pt.json';
const org = JSON.parse(fs.readFileSync(path, 'utf8'));

const updates = {
  'Trachea_Bronchi': {
    fmaId: 'FMA7394',
    nomePt: 'Traqueia e Árvore Brônquica',
    categoria: 'Sistema Respiratório',
    descricao: 'Conduto tubular e cartilagíneo fibroelástico contínuo formado pela traqueia e ramificações brônquicas completas intrapulmonares.',
    funcao: 'Condução, aquecimento, umidificação e distribuição segmentar do ar alveolar.'
  },
  'Right_Lung_Superior_Lobe': {
    fmaId: 'FMA7335',
    nomePt: 'Lobo Superior (Pulmão Direito)',
    categoria: 'Sistema Respiratório',
    descricao: 'Lobo cranial do pulmão direito que contém o ápice pulmonar, estendendo-se acima da 1ª costela.',
    funcao: 'Hematose e troca gasosa alveolar dos segmentos apical (BI), posterior (BII) e anterior (BIII).'
  },
  'Right_Lung_Middle_Lobe': {
    fmaId: 'FMA7336',
    nomePt: 'Lobo Médio (Pulmão Direito)',
    categoria: 'Sistema Respiratório',
    descricao: 'Lobo em cunha exclusivo do pulmão direito situado entre a fissura horizontal e a oblíqua.',
    funcao: 'Aeração e hematose alveolar dos segmentos lateral (BIV) e medial (BV).'
  },
  'Right_Lung_Inferior_Lobe': {
    fmaId: 'FMA7337',
    nomePt: 'Lobo Inferior (Pulmão Direito)',
    categoria: 'Sistema Respiratório',
    descricao: 'Mais volumoso lobo do pulmão direito com ampla base diafragmática côncava e face costal convexa.',
    funcao: 'Principal reserva funcional ventilatória e hematose dos segmentos basais.'
  },
  'Left_Lung_Superior_Lobe': {
    fmaId: 'FMA7338',
    nomePt: 'Lobo Superior (Pulmão Esquerdo)',
    categoria: 'Sistema Respiratório',
    descricao: 'Grande lobo superior do pulmão esquerdo contendo o ápice pulmonar, a incisura cardíaca e a língula.',
    funcao: 'Troca gasosa hematose e aeração dos segmentos apicoposterior, anterior e língula.'
  },
  'Left_Lung_Inferior_Lobe': {
    fmaId: 'FMA7339',
    nomePt: 'Lobo Inferior (Pulmão Esquerdo)',
    categoria: 'Sistema Respiratório',
    descricao: 'Lobo posteroinferior do pulmão esquerdo assentado sobre a cúpula esquerda do músculo diafragma.',
    funcao: 'Hematose alveolar dos segmentos basais e expansão na ventilação profunda.'
  },
  'Pulmao_Direito': {
    fmaId: 'FMA7335',
    nomePt: 'Pulmão Direito',
    categoria: 'Sistema Respiratório',
    descricao: 'Pulmão direito trilobulado delimitado pelas fissuras horizontal e oblíqua no hemitórax direito.',
    funcao: 'Hematose alveolar dos segmentos pulmonares direitos e oxigenação venosa.'
  },
  'Pulmao_Esquerdo': {
    fmaId: 'FMA7338',
    nomePt: 'Pulmão Esquerdo',
    categoria: 'Sistema Respiratório',
    descricao: 'Pulmão esquerdo bilobulado contendo a incisura cardíaca e a língula pulmonar no hemitórax esquerdo.',
    funcao: 'Hematose alveolar dos segmentos pulmonares esquerdos e acomodação mediastinal.'
  },
  'Sistema_Respiratorio': {
    fmaId: 'FMA7158',
    nomePt: 'Sistema Respiratório',
    categoria: 'Sistema Respiratório',
    descricao: 'Aparelho respiratório completo formado pelas vias condutoras e pelos pulmões.',
    funcao: 'Hematose, regulação ácidobásica, ventilação e fonação.'
  },
  'Corpo_Humano': {
    fmaId: 'FMA20394',
    nomePt: 'Corpo Humano',
    categoria: 'Corpo Humano',
    descricao: 'Organismo anatômico humano completo tridimensional.',
    funcao: 'Sustentação, fisiologia e homeostase biológica.'
  },
  'Cabeca_Pescoco': {
    fmaId: 'FMA7154',
    nomePt: 'Cabeça e Pescoço',
    categoria: 'Sistema Esquelético',
    descricao: 'Região cefálica e cervical contendo o encéfalo, crânio e coluna cervical.',
    funcao: 'Proteção do sistema nervoso central e sustentação postural.'
  },
  'Torax': {
    fmaId: 'FMA7155',
    nomePt: 'Tórax',
    categoria: 'Sistema Respiratório',
    descricao: 'Caixa torácica delimitada pelas costelas, esterno e coluna torácica.',
    funcao: 'Proteção cardiorrespiratória e mecânica ventilatória.'
  },
  'Abdomen': {
    fmaId: 'FMA7156',
    nomePt: 'Abdômen',
    categoria: 'Sistema Digestório',
    descricao: 'Cavidade abdominal contendo o estômago, fígado, intestinos e baço.',
    funcao: 'Digestão, absorção e metabolismo de nutrientes.'
  },
  'Pelve': {
    fmaId: 'FMA7157',
    nomePt: 'Pelve',
    categoria: 'Sistema Urogenital',
    descricao: 'Região pélvica delimitada pelos ossos do quadril e sacro.',
    funcao: 'Sustentação de carga, continência urinária e fecal.'
  },
  'Membros_Inferiores': {
    fmaId: 'FMA7183',
    nomePt: 'Membros Inferiores',
    categoria: 'Sistema Esquelético',
    descricao: 'Membros inferiores compostos pela coxa, perna e esqueleto do pé.',
    funcao: 'Locomoção bípede, suporte de carga e equilíbrio dinâmico.'
  },
  'Braco_Esquerdo': {
    fmaId: 'FMA7184',
    nomePt: 'Braço Esquerdo',
    categoria: 'Sistema Esquelético',
    descricao: 'Membro superior esquerdo completo com ombro, braço, antebraço e mão.',
    funcao: 'Preensão, manipulação e amplitude articular.'
  },
  'Braco_Direito': {
    fmaId: 'FMA7185',
    nomePt: 'Braço Direito',
    categoria: 'Sistema Esquelético',
    descricao: 'Membro superior direito completo com ombro, braço, antebraço e mão.',
    funcao: 'Preensão, manipulação e amplitude articular.'
  }
};

for (const [k, v] of Object.entries(updates)) {
  org[k] = v;
}

fs.writeFileSync(path, JSON.stringify(org, null, 2), 'utf8');
console.log('✓ Atualizado organs_pt.json!');
