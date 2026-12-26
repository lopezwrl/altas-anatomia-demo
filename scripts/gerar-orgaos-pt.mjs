import fs from 'fs';
import path from 'path';

const cat = JSON.parse(fs.readFileSync('data/fma_catalog.json', 'utf8'));

// Medical terminology lookup for organs and nervous system
const ORGAN_TERMS = {
  // Respiratory
  'cricoid cartilage': {
    pt: 'Cartilagem Cricoide (Cartilago cricoidea)',
    desc: 'Anel cartilagíneo hialino completo situado na base da laringe abaixo da cartilagem tireoide ao nível de C6.',
    func: 'Sustentação estrutural da via aérea laríngea e ponto de fixação para os músculos cricoaritenóideos que regulam as cordas vocais.'
  },
  'thyroid cartilage': {
    pt: 'Cartilagem Tireoide (Cartilago thyroidea)',
    desc: 'Maior cartilagem da laringe formada por duas lâminas que se unem anteriormente formando a proeminência laríngea (pomo de Adão).',
    func: 'Proteção das pregas vocais e sustentação anterior do arcabouço cartilagíneo da laringe.'
  },
  'epiglottis': {
    pt: 'Epiglote (Epiglottis)',
    desc: 'Estrutura cartilagínea fibroelástica em formato de folha localizada atrás da raiz da língua e anterior à entrada da laringe.',
    func: 'Oclusão reflexa da rima glótica durante a deglutição, direcionando o bolo alimentar para o esôfago e impedindo aspiração pulmonar.'
  },
  'trachea': {
    pt: 'Traqueia (Trachea)',
    desc: 'Tubo cartilagíneo e membranoso com 10 a 12 cm de comprimento formado por 16 a 20 anéis em C de cartilagem hialina.',
    func: 'Condução, aquecimento, umidificação e filtração mucociliar do ar inspirado em direção aos brônquios principais.'
  },
  'tracheobronchial tree': {
    pt: 'Árvore Traqueobrônquica (Arbor tracheobronchialis)',
    desc: 'Ramificação contínua da via aérea condutora a partir da carina traqueal em brônquios principais, lobares e segmentares.',
    func: 'Distribuição simétrica e controlada do fluxo de ar ventilatório para todos os segmentos broncopulmonares.'
  },
  'main bronchus': {
    pt: 'Brônquio Principal (Bronchus principalis)',
    desc: 'Ramo de bifurcação primária da traqueia na carina traqueal ao nível de T4-T5 que adentra o hilo pulmonar.',
    func: 'Condução aérea exclusiva para o pulmão correspondente com anéis cartilagíneos de suporte contra colabamento.'
  },
  'bronchopulmonary segment': {
    pt: 'Segmento Broncopulmonar (Segmentum bronchopulmonale)',
    desc: 'Unidade anatômica, funcional e cirúrgica do parênquima pulmonar suprida por um brônquio segmentar e ramo arterial próprio.',
    func: 'Unidade autônoma de hematose e aeração alveolar delimitada por septos de tecido conjuntivo.'
  },
  'bronchial tree': {
    pt: 'Árvore Brônquica Segmentar (Arbor bronchialis)',
    desc: 'Rede de divisões brônquicas intrapulmonares que conduzem ar até os bronquíolos terminais e alvéolos.',
    func: 'Distribuição segmentar do ar e depuração mucociliar de partículas inaladas.'
  },
  'lung': {
    pt: 'Pulmão (Pulmo)',
    desc: 'Principal órgão da respiração, esponjoso e elástico, alojado na cavidade torácica revestido pela pleura visceral.',
    func: 'Troca gasosa alveolar (hematose), oxigenação do sangue venoso e eliminação de dióxido de carbono.'
  },

  // Digestive
  'esophagus': {
    pt: 'Esôfago (Esophagus)',
    desc: 'Tubo muscular de cerca de 25 cm que se estende da faringe (C6) até a cárdia gástrica (T11) atravessando o hiato esofágico.',
    func: 'Propulsão ativa do bolo alimentar por ondas peristálticas coordenadas em direção ao estômago.'
  },
  'stomach': {
    pt: 'Estômago (Gaster / Ventriculus)',
    desc: 'Porção dilatada em formato de J do trato digestório localizada no hipocôndrio esquerdo e epigástrio, com cárdia, fundo, corpo e antro pilórico.',
    func: 'Digestão química e mecânica do alimento através de ácido clorídrico e pepsina, formando o quimo alimentar.'
  },
  'duodenum': {
    pt: 'Duodeno (Duodenum)',
    desc: 'Primeira e mais curta porção (25 cm) do intestino delgado em formato de C abraçando a cabeça do pâncreas.',
    func: 'Neutralização do quimo ácido gástrico e recebimento da bile hepática e enzimas pancreáticas na papila duodenal maior.'
  },
  'jejunum': {
    pt: 'Jejuno (Jejunum)',
    desc: 'Segunda porção do intestino delgado com cerca de 2,5 m com pregas circulares mucosas exuberantes e alta vascularização.',
    func: 'Principal sítio de absorção enteral de carboidratos, aminoácidos, lipídios, vitaminas e minerais.'
  },
  'ileum': {
    pt: 'Íleo (Ileum)',
    desc: 'Porção terminal de cerca de 3,5 m do intestino delgado terminando na junção ileocecal com placas de Peyer abundantes.',
    func: 'Absorção ativa de vitamina B12, sais biliares conjugados e imunovigilância da microbiota entérica.'
  },
  'appendix': {
    pt: 'Apêndice Cecal / Vermiforme (Appendix vermiformis)',
    desc: 'Divertículo tubular cego de 6 a 10 cm que se projeta da face posteromedial do ceco próximo à junção ileocecal.',
    func: 'Reservatório biológico de bactérias benéficas da flora intestinal e tecido linfoide associado à mucosa (MALT).'
  },
  'ascending colon': {
    pt: 'Cólon Ascendente (Colon ascendens)',
    desc: 'Segmento retroperitoneal do intestino grosso que sobe pela fossa ilíaca e flanco direitos até a flexura cólica direita (hepática).',
    func: 'Reabsorção maciça de água e eletrólitos do bolo fecal líquido e propulsão cólica.'
  },
  'transverse colon': {
    pt: 'Cólon Transverso (Colon transversum)',
    desc: 'Segmento mais longo e móvel do intestino grosso suspenso pelo mesocólon transverso entre as flexuras hepática e esplênica.',
    func: 'Absorção de água, fermentação bacteriana de fibras dietéticas e formação do bolo fecal semissólido.'
  },
  'descending colon': {
    pt: 'Cólon Descendente (Colon descendens)',
    desc: 'Segmento retroperitoneal que desce pelo flanco e fossa ilíaca esquerdos da flexura esplênica até o cólon sigmoide.',
    func: 'Armazenamento temporário e condução de fezes sólidas em direção ao reto.'
  },
  'liver': {
    pt: 'Fígado (Hepar)',
    desc: 'Maior glândula e víscera do corpo humano pesando cerca de 1,5 kg situada no hipocôndrio direito com cápsula de Glisson.',
    func: 'Síntese de proteínas plasmáticas (albumina, fatores de coagulação), metabolismo glicídico/lipídico, secreção de bile e destoxificação sanguínea.'
  },
  'gallbladder': {
    pt: 'Vesícula Biliar (Vesica biliaris)',
    desc: 'Saco piriforme de 7 a 10 cm situado na fossa da vesícula biliar na face visceral inferior do fígado.',
    func: 'Armazenamento e concentração de até 10 vezes da bile hepática, ejetando-a no duodeno sob estímulo da colecistocinina.'
  },
  'pancreas': {
    pt: 'Pâncreas (Pancreas)',
    desc: 'Glândula mista retroperitoneal alongada de 15 cm com cabeça, colo, corpo e cauda situada transversalmente no abdome posterior.',
    func: 'Função exócrina (suco pancreático com amilase, lipase e tripsina) e endócrina via ilhotas de Langerhans (insulina e glucagon).'
  },
  'tongue': {
    pt: 'Língua (Lingua)',
    desc: 'Órgão muscular móvel revestido por mucosa papilar no assoalho da boca fixado na mandíbula e hioide.',
    func: 'Mastigação, deglutição, percepção gustativa via botões gustatórios e articulação fonética da fala.'
  },
  'submandibular gland': {
    pt: 'Glândula Submandibular (Glandula submandibularis)',
    desc: 'Glândula salivar par localizada no trígono submandibular abaixo do assoalho bucal.',
    func: 'Produção de cerca de 65-70% da saliva em repouso com componentes serosos e mucosos para digestão e lubrificação oral.'
  },
  'salivary gland': {
    pt: 'Glândula Salivar (Glandula salivaria)',
    desc: 'Glândula exócrina da cavidade oral responsável pela síntese e secreção de saliva com amilase e lisozimas.',
    func: 'Umidificação do bolo alimentar, início da digestão enzimática do amido e defesa antibacteriana.'
  },

  // Urogenital
  'kidney': {
    pt: 'Rim (Ren)',
    desc: 'Órgão par retroperitoneal em formato de feijão localizado entre T12 e L3 com córtex, medula e néfrons funcionais.',
    func: 'Filtração glomerular do sangue, regulação hidroeletrolítica e pressórica (sistema renina-angiotensina), excreção de ureia e eritropoietina.'
  },
  'ureter': {
    pt: 'Ureter (Ureter)',
    desc: 'Tubo muscular muscularizado com 25 a 30 cm de comprimento que conecta a pelve renal à bexiga urinária.',
    func: 'Condução ativa da urina formada nos rins por contrações peristálticas rítmicas até a bexiga.'
  },
  'urinary bladder': {
    pt: 'Bexiga Urinária (Vesica urinaria)',
    desc: 'Órgão muscular oco na pelve menor com parede de músculo detrusor altamente distensível com capacidade média de 400 a 600 ml.',
    func: 'Armazenamento temporário de urina e ejeção sob controle voluntário e autonômico durante a micção.'
  },
  'urethra': {
    pt: 'Uretra (Urethra)',
    desc: 'Duto tubular fibromuscular que se estende do óstio interno na bexiga até o meato uretral externo.',
    func: 'Condução e micção da urina e, no sexo masculino, via comum para eliminação do sêmen ejaculado.'
  },
  'prostate': {
    pt: 'Próstata (Prostata)',
    desc: 'Glândula exócrina fibromuscular do tamanho de uma noz localizada imediatamente abaixo da bexiga urinária circundando a uretra proximal.',
    func: 'Secreção de fluido prostático alcalino rico em PSA e zinco que nutre e confere motilidade aos espermatozoides.'
  },
  'testis': {
    pt: 'Testículo (Testis)',
    desc: 'Gônada masculina par alojada na bolsa escrotal com túbulos seminíferos e células intersticiais de Leydig.',
    func: 'Espermatogênese contínua (produção de gametas) e síntese endócrina do hormônio testosterona.'
  },
  'epididymis': {
    pt: 'Epidídimo (Epididymis)',
    desc: 'Estrutura tubular enovelada de cerca de 6 m localizada na face posterior de cada testículo com cabeça, corpo e cauda.',
    func: 'Armazenamento, maturação fisiológica e desenvolvimento da motilidade flagelar dos espermatozoides.'
  },

  // Nervous
  'ganglion': {
    pt: 'Gânglio Nervoso (Ganglion nervosum)',
    desc: 'Agrupamento encapsulado de corpos celulares neuronais situado fora do sistema nervoso central.',
    func: 'Estação de relé sináptico e processamento sensorial ou eferente autonômico (simpático/parassimpático).'
  },
  'nerve trunk': {
    pt: 'Tronco Nervoso (Truncus nervosus)',
    desc: 'Feixe calibroso de axônios mielinizados e amielínicos envolvidos por epineuro, perineuro e endoneuro.',
    func: 'Condução bidirecional de potenciais de ação motores, sensoriais e vasomotores entre o SNC e a periferia.'
  },
  'cranial nerve': {
    pt: 'Nervo Craniano (Nervus cranialis)',
    desc: 'Nervo que emerge diretamente do encéfalo ou tronco encefálico atravessando os forames da base do crânio.',
    func: 'Inervação sensitiva e motora especializada da cabeça, face, pescoço e vísceras toracoabdominais.'
  },
  'ciliary ganglion': {
    pt: 'Gânglio Ciliar (Ganglion ciliare)',
    desc: 'Pequeno gânglio parassimpático da órbita situado posterior ao bulbo do olho junto ao nervo óptico.',
    func: 'Inervação pós-ganglionar do músculo esfíncter da pupila (miose) e músculo ciliar (acomodação visual).'
  }
};

const organsPt = {};
const nervousPt = {};

let totalOrgans = 0;
let totalNervous = 0;

for (const [fid, item] of Object.entries(cat)) {
  const sis = item.sistema;
  const en = item.nome.en.toLowerCase();
  let lado = '';
  if (en.includes('left') || item.nome.pt.toLowerCase().includes('esquerdo')) lado = ' Esquerdo(a)';
  if (en.includes('right') || item.nome.pt.toLowerCase().includes('direito')) lado = ' Direito(a)';

  if (sis === 'respiratorio' || sis === 'digestorio' || sis === 'urogenital') {
    totalOrgans++;
    let bestMatch = null;
    for (const [k, v] of Object.entries(ORGAN_TERMS)) {
      if (en.includes(k)) {
        bestMatch = v;
        break;
      }
    }

    let catNome = 'Sistema Respiratório';
    if (sis === 'digestorio') catNome = 'Sistema Digestório';
    if (sis === 'urogenital') catNome = 'Sistema Urogenital';

    if (bestMatch) {
      organsPt[fid] = {
        fmaId: item.fma || 'FMA',
        nomePt: bestMatch.pt.replace(' (', lado + ' ('),
        categoria: catNome,
        descricao: bestMatch.desc,
        funcao: bestMatch.func
      };
    } else {
      organsPt[fid] = {
        fmaId: item.fma || 'FMA',
        nomePt: `${item.nome.pt} (${item.nome.la || item.nome.en})`,
        categoria: catNome,
        descricao: item.descricao,
        funcao: item.funcoes
      };
    }
  } else if (sis === 'nervoso') {
    totalNervous++;
    let bestMatch = null;
    for (const [k, v] of Object.entries(ORGAN_TERMS)) {
      if (en.includes(k)) {
        bestMatch = v;
        break;
      }
    }

    if (bestMatch) {
      nervousPt[fid] = {
        fmaId: item.fma || 'FMA',
        nomePt: bestMatch.pt.replace(' (', lado + ' ('),
        categoria: 'Sistema Nervoso',
        descricao: bestMatch.desc,
        funcao: bestMatch.func
      };
    } else {
      nervousPt[fid] = {
        fmaId: item.fma || 'FMA',
        nomePt: `${item.nome.pt} (${item.nome.la || item.nome.en})`,
        categoria: 'Sistema Nervoso',
        descricao: item.descricao,
        funcao: item.funcoes
      };
    }
  }
}

fs.writeFileSync('data/organs_pt.json', JSON.stringify(organsPt, null, 2), 'utf8');
fs.writeFileSync('data/nervous_pt.json', JSON.stringify(nervousPt, null, 2), 'utf8');

console.log(`✓ Gerado data/organs_pt.json com ${Object.keys(organsPt).length} estruturas`);
console.log(`✓ Gerado data/nervous_pt.json com ${Object.keys(nervousPt).length} estruturas`);
