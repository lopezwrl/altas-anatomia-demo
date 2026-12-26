import fs from 'fs';
import path from 'path';

// 1. Carregar ontologia BodyParts3D em cache
const partof = fs.readFileSync('data/cache_partof.txt', 'utf8');
const isa = fs.readFileSync('data/cache_isa.txt', 'utf8');

const GENERIC_CLASSES = new Set([
  'physical anatomical entity',
  'anatomical entity',
  'anatomical structure',
  'material anatomical entity',
  'immaterial anatomical entity',
  'cardinal organ part',
  'organ region',
  'organ zone',
  'organ',
  'solid organ',
  'cavitated organ',
  'organ with cavitated organ parts',
  'nonparenchymatous organ',
  'human body',
  'body proper',
  'organ component',
  'organ component cluster',
  'organ segment',
  'segment of arterial tree organ',
  'segment of arterial trunk',
  'segment of venous tree organ',
  'region of vascular tree organ',
  'segment of thoracic aorta',
  'zone of muscle organ',
  'segment of neural tree organ',
  'segment of organ tree',
  'anatomical cavity',
  'cavity of organ part',
  'anatomical space',
  'trunk',
  'head',
  'face',
  'neck',
  'thorax',
  'abdomen',
  'pelvis',
  'upper limb',
  'lower limb',
  'free upper limb',
  'free lower limb',
  'left upper limb',
  'right upper limb',
  'left lower limb',
  'right lower limb',
  'left free upper limb',
  'right free upper limb',
  'left free lower limb',
  'right free lower limb',
  'anterior chest',
  'chest wall',
  'superficial chest wall',
  'anterior chest wall',
  'anterior superficial chest wall',
  'thoracic segment of trunk',
  'abdominal segment of trunk',
  'pelvic segment of trunk',
  'thigh',
  'left thigh',
  'right thigh',
  'leg',
  'left leg',
  'right leg',
  'foot',
  'left foot',
  'right foot',
  'arm',
  'left arm',
  'right arm',
  'forearm',
  'left forearm',
  'right forearm',
  'hand',
  'left hand',
  'right hand',
  'mediastinum',
  'inferior mediastinum',
  'middle mediastinum',
  'content of thorax',
  'content of abdomen',
  'content of mediastinum',
  'content of inferior mediastinum',
  'content of middle mediastinum',
  'body cavity content',
  'body compartment',
  'compartment of thorax',
  'compartment of abdomen',
  'systemic arterial system',
  'systemic arterial tree',
  'systemic venous system',
  'systemic venous tree',
  'vasculature of body',
  'cardiovascular system',
  'alimentary system',
  'musculoskeletal system',
  'bone organ',
  'muscle organ'
]);

const fjToConcepts = new Map();
for (const line of [...partof.split('\n'), ...isa.split('\n')]) {
  const parts = line.split('\t');
  if (parts.length >= 3) {
    const fma = parts[0].trim();
    const name = parts[1].trim();
    const fj = parts[2].trim();
    if (fj && !GENERIC_CLASSES.has(name.toLowerCase())) {
      if (!fjToConcepts.has(fj)) fjToConcepts.set(fj, []);
      if (!fjToConcepts.get(fj).some(c => c.name.toLowerCase() === name.toLowerCase())) {
        fjToConcepts.get(fj).push({ fma, name });
      }
    }
  }
}

// 2. Dicionários de Tradução e Fisiologia Oficial (Terminologia Anatômica / SBA)

const BONE_DATABASE = {
  'femur': {
    nomePt: 'Fêmur (Os femoris)',
    categoria: 'Sistema Esquelético',
    descricao: 'Maior, mais resistente e mais longo osso tubular do corpo humano, localizado na coxa. Articula-se proximalmente com o acetábulo do osso do quadril (articulação coxofemoral) através da cabeça do fêmur e distalmente com a tíbia e a patela na articulação do joelho.',
    funcao: 'Sustentação do peso corporal total na bipedia, transmissão de cargas gravitacionais e de impacto, e atuação como potente braço de alavanca para locomoção, corrida e salto.'
  },
  'patella': {
    nomePt: 'Patela / Rótula (Patella)',
    categoria: 'Sistema Esquelético',
    descricao: 'Maior osso sesamoide do corpo humano, de formato triangular com base superior e ápice inferior, inserido no interior do tendão do músculo quadríceps femoral e ligamento patelar.',
    funcao: 'Aumento biomecânico do braço de alavanca do músculo quadríceps durante a extensão do joelho, centralização das forças tendíneas e proteção mecânica anterior da articulação femorotibial.'
  },
  'tibia': {
    nomePt: 'Tíbia (Tibia)',
    categoria: 'Sistema Esquelético',
    descricao: 'Segundo maior osso do corpo humano e principal osso de sustentação de carga da perna, posicionado anteromedialmente. Possui platô tibial proximal com côndilos medial e lateral e maléolo medial distal.',
    funcao: 'Transmissão direta de cerca de 90% da carga corporal do fêmur para o tálus na articulação talocrural (tornozelo) e estabilização da marcha.'
  },
  'fibula': {
    nomePt: 'Fíbula (Fibula)',
    categoria: 'Sistema Esquelético',
    descricao: 'Osso longo delgado posterolateral da perna, conectado à tíbia pela membrana interóssea e articulações tibiofibulares proximal e distal. Sua extremidade distal forma o maléolo lateral do tornozelo.',
    funcao: 'Formação da pinça maleolar para estabilidade lateral do tornozelo, ponto de fixação rígido para músculos everssores e flexores dos dedos, sem suporte de peso axial direto.'
  },
  'humerus': {
    nomePt: 'Úmero (Humerus)',
    categoria: 'Sistema Esquelético',
    descricao: 'Maior e mais longo osso do membro superior. Articula-se proximalmente com a cavidade glenoide da escápula (articulação glenoumeral) e distalmente com o rádio (capítulo) e ulna (tróclea) no cotovelo.',
    funcao: 'Permite ampla amplitude tridimensional de movimentos do braço (flexão, extensão, abdução, adução e rotação) e suporte das alavancas musculares braquiais.'
  },
  'radius': {
    nomePt: 'Rádio (Radius)',
    categoria: 'Sistema Esquelético',
    descricao: 'Osso lateral do antebraço, articulado proximalmente com o capítulo umeral e a incisura radial da ulna, e distalmente com os ossos escafoide e semilunar do carpo.',
    funcao: 'Elemento ósseo central responsável pelos movimentos biomecânicos de pronação e supinação do antebraço e transmissão de forças da mão para o membro superior.'
  },
  'ulna': {
    nomePt: 'Ulna (Ulna)',
    categoria: 'Sistema Esquelético',
    descricao: 'Osso medial e mais longo do antebraço, caracterizado proximalmente pelo volumoso processo do olécrano (ponta do cotovelo) e processo coronoide, articulados com a tróclea do úmero.',
    funcao: 'Estabilidade axial e uniaxial em dobradiça da articulação do cotovelo (flexão/extensão pura) e ponto de ancoragem para a musculatura flexora e extensora do punho.'
  },
  'scapula': {
    nomePt: 'Escápula / Omoplata (Scapula)',
    categoria: 'Sistema Esquelético',
    descricao: 'Osso plano triangular localizado na face posterolateral da caixa torácica sobre as costelas II a VII. Apresenta espinha da escápula, acrômio, processo coracoide e cavidade glenoide.',
    funcao: 'Ponto de ancoragem central da cintura escapular, formação da articulação glenoumeral e base biomecânica móvel para os músculos do manguito rotador e trapézio.'
  },
  'clavicle': {
    nomePt: 'Clavícula (Clavicula)',
    categoria: 'Sistema Esquelético',
    descricao: 'Osso longo horizontal em formato de S itálico situado na raiz anterior do pescoço, articulando-se medialmente com o manúbrio do esterno e lateralmente com o acrômio da escápula.',
    funcao: 'Atua como escora rígida que projeta o membro superior lateralmente para longe do tórax, permitindo liberdade máxima de movimentos do ombro, e proteção dos vasos subclávios.'
  },
  'sternum': {
    nomePt: 'Esterno (Sternum)',
    categoria: 'Sistema Esquelético',
    descricao: 'Osso plano osteoarticular anterior da caixa torácica composto por três segmentos: manúbrio esternal superior, corpo central e processo xifoide inferior.',
    funcao: 'Fechamento ventral da cavidade torácica, fixação das cartilagens costais das costelas verdadeiras (I-VII) e proteção vital do coração, grandes vasos e mediastino anterior.'
  },
  'hip bone': {
    nomePt: 'Osso do Quadril / Ilíaco (Os coxae)',
    categoria: 'Sistema Esquelético',
    descricao: 'Grande osso irregular plano formado pela fusão óssea na puberdade de três ossos embrionários: ílio (superior), ísquio (posteroinferior) e púbis (anteroinferior), convergentes no acetábulo.',
    funcao: 'Sustentação e transferência das forças de peso do esqueleto axial (coluna) para os membros inferiores, proteção dos órgãos pélvicos urogenitais e ancoragem dos músculos glúteos.'
  },
  'ilium': {
    nomePt: 'Ílio (Os ilii)',
    categoria: 'Sistema Esquelético',
    descricao: 'Porção superior em leque (asa ilíaca) do osso do quadril com crista ilíaca palpável e espinhas ilíacas anterossuperior e anteroinferior.',
    funcao: 'Ancoragem robusta para a musculatura abdominal lateral, eretores espinhais e glúteos, e articulação sacroilíaca estável.'
  },
  'ischium': {
    nomePt: 'Ísquio (Os ischii)',
    categoria: 'Sistema Esquelético',
    descricao: 'Porção posteroinferior do osso do quadril caracterizada pela robusta tuberosidade isquiática.',
    funcao: 'Suporte direto do peso corporal na postura sentada e origem anatômica dos músculos isquiotibiais da coxa posterior.'
  },
  'pubis': {
    nomePt: 'Púbis (Os pubis)',
    categoria: 'Sistema Esquelético',
    descricao: 'Porção anteromedial do osso do quadril articulada contralateralmente na sínfise púbica por fibrocartilagem.',
    funcao: 'Fechamento anterior da pelve óssea e ancoragem dos músculos adutores da coxa e reto abdominal.'
  },
  'sacrum': {
    nomePt: 'Sacro (Os sacrum)',
    categoria: 'Sistema Esquelético',
    descricao: 'Osso triangular resultante da fusão de cinco vértebras sacrais (S1-S5) encravado como chave de abóbada posterior da pelve entre os ossos ilíacos.',
    funcao: 'Transmissão do peso de toda a coluna vertebral para a cintura pélvica, proteção das raízes sacrais da cauda equina e formação do canal do parto.'
  },
  'coccyx': {
    nomePt: 'Cóccix (Os coccygis)',
    categoria: 'Sistema Esquelético',
    descricao: 'Pequeno osso triangular vestigial terminal da coluna vertebral, formado pela fusão de 3 a 5 pequenas vértebras coccígeas.',
    funcao: 'Ponto de fixação e sustentação para o ligamento anococcígeo e músculos do assoalho pélvico (levantador do ânus e coccígeo).'
  },
  'cervical vertebra': {
    nomePt: 'Vértebra Cervical (Vertebra cervicalis)',
    categoria: 'Sistema Esquelético',
    descricao: 'Segmento de vértebras móveis (C1 a C7) do pescoço, contendo forames transversários bilaterais por onde passam as artérias e veias vertebrais até o encéfalo.',
    funcao: 'Sustentação do crânio, proteção da medula espinal cervical e garantia da máxima flexibilidade e amplitude de rotação da cabeça.'
  },
  'thoracic vertebra': {
    nomePt: 'Vértebra Torácica (Vertebra thoracica)',
    categoria: 'Sistema Esquelético',
    descricao: 'Série de doze vértebras intermediárias da coluna vertebral (T1 a T12) caracterizadas por fóveas costais no corpo e processos transversos para articulação com as costelas.',
    funcao: 'Sustentação da caixa torácica, proteção da medula espinal e estabilidade axial do tronco com limitação da hiperextensão dorsal.'
  },
  'lumbar vertebra': {
    nomePt: 'Vértebra Lombar (Vertebra lumbalis)',
    categoria: 'Sistema Esquelético',
    descricao: 'Cinco vértebras maciças inferiores (L1 a L5) com grandes corpos reniformes e processos espinhosos quadriláteros robustos.',
    funcao: 'Suporte da maior parte do peso axial do corpo humano, amortecimento de sobrecargas dinâmicas e proteção da cauda equina.'
  },
  'rib': {
    nomePt: 'Costela (Costa)',
    categoria: 'Sistema Esquelético',
    descricao: 'Osso plano e curvado em arco elíptico presente em doze pares bilaterais que formam a parede anterolateral da caixa torácica.',
    funcao: 'Proteção mecânica blindada dos pulmões, coração e órgãos do abdome superior (fígado e baço), e movimentos de elevação e abaixamento na respiração.'
  },
  'frontal bone': {
    nomePt: 'Osso Frontal (Os frontale)',
    categoria: 'Sistema Esquelético',
    descricao: 'Osso ímpar pneumático plano que forma a fronte (testa), a margem supraorbital e o teto das cavidades orbitais e fossa craniana anterior.',
    funcao: 'Proteção dos lobos frontais do telencéfalo, suporte estrutural do terço superior facial e alojamento dos seios frontais para ressonância vocal.'
  },
  'occipital bone': {
    nomePt: 'Osso Occipital (Os occipitale)',
    categoria: 'Sistema Esquelético',
    descricao: 'Osso ímpar trapezoidal posteroinferior do crânio contendo o forame magno para passagem do bulbo encefálico e côndilos occipitais articulares.',
    funcao: 'Proteção do cerebelo e tronco encefálico, articulação atlanto-occipital com a coluna cervical e inserção de músculos cervicais e nucais.'
  },
  'parietal bone': {
    nomePt: 'Osso Parietal (Os parietale)',
    categoria: 'Sistema Esquelético',
    descricao: 'Osso par plano quadrilátero que forma a maior porção da calvária (abóbada craniana superior e lateral), unidos na linha média pela sutura sagital.',
    funcao: 'Blindagem óssea protetora dos lobos parietais do encéfalo contra traumas contusos diretos.'
  },
  'temporal bone': {
    nomePt: 'Osso Temporal (Os temporale)',
    categoria: 'Sistema Esquelético',
    descricao: 'Osso par complexo lateral e inferior do crânio com partes escamosa, timpânica, mastóidea e petrosa (rochedo temporal).',
    funcao: 'Alojamento hermético e proteção dos aparelhos sensoriais da audição (cóclea) e equilíbrio vestibular, além de formar a articulação temporomandibular (ATM).'
  },
  'sphenoid bone': {
    nomePt: 'Osso Esfenoide (Os sphenoidale)',
    categoria: 'Sistema Esquelético',
    descricao: 'Osso ímpar central pneumático em formato de morcego/borboleta na base do crânio, contendo a sela turca onde se aloja a glândula hipófise.',
    funcao: 'Chave de sustentação estrutural da base do crânio articulando-se com todos os ossos do neurocrânio, proteção da hipófise e canal óptico.'
  },
  'ethmoid bone': {
    nomePt: 'Osso Etmoide (Os ethmoidale)',
    categoria: 'Sistema Esquelético',
    descricao: 'Osso ímpar esponjoso leve na linha média anterior da base do crânio, contendo a lâmina crivosa perfurada para os filamentos do nervo olfatório (NC I).',
    funcao: 'Passagem dos nervos olfatórios, formação do terço superior do septo nasal e conchas nasais superiores e médias para turbilhonamento do ar inspirado.'
  },
  'mandible': {
    nomePt: 'Mandíbula (Mandibula)',
    categoria: 'Sistema Esquelético',
    descricao: 'Único osso móvel do esqueleto craniofacial, formado por corpo curvado em ferradura e dois ramos ascendentes que terminam nos processos condilar e coronoide.',
    funcao: 'Sustentação da arcada dentária inferior, formação do assoalho bucal e articulação móvel na ATM para mastigação, deglutição e articulação da fala.'
  },
  'maxilla': {
    nomePt: 'Maxila (Maxilla)',
    categoria: 'Sistema Esquelético',
    descricao: 'Osso par fundamental do viscerocrânio posicionado no centro da face, circundando a abertura piriforme e alojando o volumoso seio maxilar.',
    funcao: 'Sustentação dos dentes da arcada superior, formação do palato duro anterior, assoalho da órbita e parede lateral da cavidade nasal.'
  },
  'zygomatic bone': {
    nomePt: 'Osso Zigomático / Malar (Os zygomaticum)',
    categoria: 'Sistema Esquelético',
    descricao: 'Osso par proeminente quadrangular que compõe a eminência malar (maçã do rosto) e margens lateral e inferior da órbita.',
    funcao: 'Proteção mecânica lateral do globo ocular, união com o temporal formando o arco zigomático e ancoragem do músculo masseter.'
  },
  'nasal bone': {
    nomePt: 'Osso Nasal (Os nasale)',
    categoria: 'Sistema Esquelético',
    descricao: 'Pequeno osso par retangular posicionado na linha média superior da face formando a ponte do nariz.',
    funcao: 'Sustentação estrutural do dorso ósseo nasal e união com as cartilagens nasais laterais.'
  },
  'tooth': {
    nomePt: 'Dente (Dens)',
    categoria: 'Sistema Esquelético',
    descricao: 'Estrutura mineralizada de dentina, esmalte e cemento implantada nos alvéolos dentários da maxila e da mandíbula.',
    funcao: 'Apreensão, corte, laceração e trituração dos alimentos na mastigação, e suporte da acústica fonoarticulatória e estética facial.'
  }
};

const MUSCLE_DATABASE = {
  'pectoralis major': {
    nomePt: 'Músculo Peitoral Maior (Musculus pectoralis major)',
    categoria: 'Sistema Muscular',
    descricao: 'Músculo superficial amplo e espesso em leque que recobre a porção anterior do tórax com três feixes: clavicular, esternocostal e abdominal, convergentes no tubérculo maior do úmero.',
    funcao: 'Potente adução e rotação medial do braço no ombro, flexão horizontal do ombro (empurrar), depressão da cintura escapular e músculo inspiratório acessório.'
  },
  'pectoralis minor': {
    nomePt: 'Músculo Peitoral Menor (Musculus pectoralis minor)',
    categoria: 'Sistema Muscular',
    descricao: 'Músculo plano triangular profundo ao peitoral maior, com origem nas costelas III a V e inserção no processo coracoide da escápula.',
    funcao: 'Tração anterior e depressão da escápula contra o tórax, inclinação anterior escapular e elevação das costelas na inspiração profunda forçada.'
  },
  'deltoid': {
    nomePt: 'Músculo Deltoide (Musculus deltoideus)',
    categoria: 'Sistema Muscular',
    descricao: 'Potente músculo triangular multipenado que envolve a face lateral do ombro, subdividido em porções anterior (clavicular), média (acromial) e posterior (espinal).',
    funcao: 'Principal abdutor do braço acima de 15 graus (porção acromial), com a porção anterior realizando flexão e rotação medial e a posterior extensão e rotação lateral.'
  },
  'biceps brachii': {
    nomePt: 'Músculo Bíceps Braquial (Musculus biceps brachii)',
    categoria: 'Sistema Muscular',
    descricao: 'Músculo biarticular de duas cabeças (longa com trajeto intracapsular no sulco intertubercular e curta no processo coracoide) que converge na tuberosidade do rádio.',
    funcao: 'Mais potente músculo supinador do antebraço fletido, flexor da articulação do cotovelo e estabilizador anterior da cabeça do úmero.'
  },
  'brachialis': {
    nomePt: 'Músculo Braquial (Musculus brachialis)',
    categoria: 'Sistema Muscular',
    descricao: 'Músculo fusiforme robusto situado profundamente ao bíceps braquial na metade inferior do úmero anterior, inserindo-se na tuberosidade da ulna.',
    funcao: 'Principal flexor puro da articulação do cotovelo, atuando com força máxima constante em qualquer posição de pronação ou supinação do antebraço.'
  },
  'triceps brachii': {
    nomePt: 'Músculo Tríceps Braquial (Musculus triceps brachii)',
    categoria: 'Sistema Muscular',
    descricao: 'Músculo volumoso de três cabeças (longa com origem infraglenoide, lateral e medial no corpo do úmero) que convergem no tendão inserido no olécrano da ulna.',
    funcao: 'Principal e potente extensor da articulação do cotovelo, com a cabeça longa auxiliando na adução e extensão do braço na articulação glenoumeral.'
  },
  'latissimus dorsi': {
    nomePt: 'Músculo Latíssimo do Dorso / Grande Dorsal (Musculus latissimus dorsi)',
    categoria: 'Sistema Muscular',
    descricao: 'O mais amplo músculo da superfície corporal humana, cobrindo o dorso lombar e torácico inferior com origem na fáscia toracolombar e inserção no sulco intertubercular do úmero.',
    funcao: 'Extensão vigorosa, adução e rotação medial do braço no ombro (movimento potente de remada, natação e escalada) e depressão da cintura escapular.'
  },
  'trapezius': {
    nomePt: 'Músculo Trapézio (Musculus trapezius)',
    categoria: 'Sistema Muscular',
    descricao: 'Extenso músculo superficial triangular da região nucal e dorsal superior com fibras descendentes (superiores), transversais (médias) e ascendentes (inferiores).',
    funcao: 'Elevação, retração e rotação superior da escápula para elevação do braço acima da cabeça, além de extensão e estabilização da coluna cervical.'
  },
  'rectus abdominis': {
    nomePt: 'Músculo Reto do Abdome (Musculus rectus abdominis)',
    categoria: 'Sistema Muscular',
    descricao: 'Músculo poligástrico longo em fita na parede anterior do abdome dividido sagitalmente pela linha alba e transversalmente por 3 a 4 intersecções tendíneas.',
    funcao: 'Flexão do tronco sobre a pelve, compressão das vísceras abdominais (apoio na expiração forçada, defecação e parto) e retroversão pélvica estabilizadora.'
  },
  'external oblique': {
    nomePt: 'Músculo Oblíquo Externo do Abdome (Musculus obliquus externus abdominis)',
    categoria: 'Sistema Muscular',
    descricao: 'Maior e mais superficial dos músculos ântero-laterais do abdome com fibras dispostas obliquamente inferomediais (como as mãos nos bolsos).',
    funcao: 'Rotação contralateral e flexão lateral do tronco, compressão intra-abdominal e sustentação postural dinâmica.'
  },
  'internal oblique': {
    nomePt: 'Músculo Oblíquo Interno do Abdome (Musculus obliquus internus abdominis)',
    categoria: 'Sistema Muscular',
    descricao: 'Camada muscular intermediária da parede lateral do abdome com fibras dispostas em ângulo reto em relação ao oblíquo externo.',
    funcao: 'Rotação homolateral do tronco, flexão lateral e aumento da pressão intra-abdominal para proteção visceral.'
  },
  'gluteus maximus': {
    nomePt: 'Músculo Glúteo Máximo (Musculus gluteus maximus)',
    categoria: 'Sistema Muscular',
    descricao: 'Músculo mais volumoso, espesso e forte do corpo humano, localizado na região glútea com inserção na tuberosidade glútea do fêmur e no trato iliotibial.',
    funcao: 'Principal extensor potente e rotador lateral do quadril, indispensável para a bipedestação ereta, subida de escadas, corrida e salto.'
  },
  'gluteus medius': {
    nomePt: 'Músculo Glúteo Médio (Musculus gluteus medius)',
    categoria: 'Sistema Muscular',
    descricao: 'Músculo em leque espesso posicionado sob a crista ilíaca lateral com inserção no trocânter maior do fêmur.',
    funcao: 'Principal abdutor do quadril e estabilizador coronal crítico da pelve durante a fase de apoio unipodal da marcha (prevenção do sinal de Trendelenburg).'
  },
  'gluteus minimus': {
    nomePt: 'Músculo Glúteo Mínimo (Musculus gluteus minimus)',
    categoria: 'Sistema Muscular',
    descricao: 'Músculo em leque profundo ao glúteo médio na face externa da asa do ílio inserido na margem anterior do trocânter maior.',
    funcao: 'Atua sinergicamente com o glúteo médio na abdução e rotação medial da coxa e estabilização da cabeça femoral no acetábulo.'
  },
  'rectus femoris': {
    nomePt: 'Músculo Reto Femoral (Musculus rectus femoris)',
    categoria: 'Sistema Muscular',
    descricao: 'Único componente biarticular do quadríceps femoral situado no centro da coxa anterior, com origem na espinha ilíaca anteroinferior.',
    funcao: 'Potente extensor da articulação do joelho e flexor da articulação do quadril, essencial no chute e na aceleração da marcha.'
  },
  'vastus lateralis': {
    nomePt: 'Músculo Vasto Lateral (Musculus vastus lateralis)',
    categoria: 'Sistema Muscular',
    descricao: 'Maior segmento muscular do quadríceps femoral localizado na face lateral e anterior da coxa.',
    funcao: 'Extensão vigorosa da perna na articulação do joelho e estabilização lateral patelar.'
  },
  'vastus medialis': {
    nomePt: 'Músculo Vasto Medial (Musculus vastus medialis)',
    categoria: 'Sistema Muscular',
    descricao: 'Componente anteromedial do quadríceps que forma a volumosa gota muscular acima do joelho (vasto medial oblíquo).',
    funcao: 'Extensão terminal dos últimos graus do joelho e contenção do deslizamento lateral excessivo da patela no sulco troclear.'
  },
  'sartorius': {
    nomePt: 'Músculo Sartório (Musculus sartorius)',
    categoria: 'Sistema Muscular',
    descricao: 'Músculo mais longo do corpo humano, cruzando a coxa anteromedialmente em espiral desde a espinha ilíaca anterossuperior até a pata de ganso na tíbia.',
    funcao: 'Flexão, abdução e rotação lateral da coxa com flexão do joelho (posição típica de alfaiate ou pernas cruzadas).'
  },
  'biceps femoris': {
    nomePt: 'Músculo Bíceps Femoral (Musculus biceps femoris)',
    categoria: 'Sistema Muscular',
    descricao: 'Músculo isquiotibial posterolateral da coxa com cabeça longa (origem isquiática) e cabeça curta (linha áspera femoral) inseridas na cabeça da fíbula.',
    funcao: 'Flexão e rotação lateral da perna no joelho, e extensão vigorosa da coxa na articulação do quadril.'
  },
  'gastrocnemius': {
    nomePt: 'Músculo Gastrocnêmio / Gêmeos (Musculus gastrocnemius)',
    categoria: 'Sistema Muscular',
    descricao: 'Músculo superficial volumoso de duas cabeças (medial e lateral nos côndilos femorais) que desenha o relevo da panturrilha e forma o tendão calcâneo (de Aquiles).',
    funcao: 'Potente flexão plantar do tornozelo para propulsão rápida na marcha, corrida e salto, e flexão acessória da articulação do joelho.'
  },
  'soleus': {
    nomePt: 'Músculo Sóleo (Musculus soleus)',
    categoria: 'Sistema Muscular',
    descricao: 'Músculo largo e espesso profundo ao gastrocnêmio constituído predominantemente por fibras tônicas lentas tipo I resistentes à fadiga.',
    funcao: 'Manutenção constante da flexão plantar postural contra a gravidade na bipedestação e bombeamento mecânico venoso profundo (coração periférico da perna).'
  },
  'tibialis anterior': {
    nomePt: 'Músculo Tibial Anterior (Musculus tibialis anterior)',
    categoria: 'Sistema Muscular',
    descricao: 'Músculo superficial fusiforme localizado na face anterolateral da tíbia, inserido no cuneiforme medial e primeiro metatarsal.',
    funcao: 'Principal dorsiflexor e inversor do pé no tornozelo, prevenindo a queda e arraste da ponta do pé durante a fase de oscilação da marcha.'
  },
  'masseter': {
    nomePt: 'Músculo Masseter (Musculus masseter)',
    categoria: 'Sistema Muscular',
    descricao: 'Músculo mastigatório quadrangular potente situado sobre o ramo da mandíbula, com origem no arco zigomático.',
    funcao: 'Poderosa elevação e protrusão da mandíbula, gerando a máxima força oclusal na mastigação e trituração de alimentos.'
  },
  'temporalis': {
    nomePt: 'Músculo Temporal (Musculus temporalis)',
    categoria: 'Sistema Muscular',
    descricao: 'Músculo em leque amplo que preenche a fossa temporal do crânio com inserção no processo coronoide da mandíbula.',
    funcao: 'Rápida elevação da mandíbula para fechamento bucal e retração posterior mandibular pelas suas fibras horizontais.'
  }
};

const VASCULAR_DATABASE = {
  'ascending aorta': {
    nomePt: 'Aorta Ascendente (Aorta ascendens)',
    categoria: 'Sistema Cardiovascular',
    descricao: 'Primeiro segmento de cerca de 5 cm do maior tronco arterial do corpo, emergindo da base do ventrículo esquerdo e contendo os seios aórticos (de Valsalva).',
    funcao: 'Recepção imediata do débito cardíaco total sob pressão sistólica máxima e perfusão contínua das artérias coronárias direita e esquerda.'
  },
  'arch of aorta': {
    nomePt: 'Arco Aórtico (Arcus aortae)',
    categoria: 'Sistema Cardiovascular',
    descricao: 'Segmento curvo horizontal da aorta que se arqueia sobre a raiz do pulmão esquerdo, emitindo o tronco braquiocefálico, carótida comum esquerda e subclávia esquerda.',
    funcao: 'Distribuição arterial oxigenada para a cabeça, encéfalo, pescoço e membros superiores, com barorreceptores e quimiorreceptores reguladores.'
  },
  'descending aorta': {
    nomePt: 'Aorta Descendente (Aorta descendens)',
    categoria: 'Sistema Cardiovascular',
    descricao: 'Extenso segmento da aorta que percorre o mediastino posterior (aorta torácica) e atravessa o hiato diafragmático até o abdome.',
    funcao: 'Conduto arterial sistêmico de alta vazão para vascularização de órgãos torácicos, viscerais abdominais e membros inferiores.'
  },
  'abdominal aorta': {
    nomePt: 'Aorta Abdominal (Aorta abdominalis)',
    categoria: 'Sistema Cardiovascular',
    descricao: 'Segmento aórtico compreendido entre o diafragma (T12) e a bifurcação terminal em artérias ilíacas comuns na altura de L4.',
    funcao: 'Irrigação arterial completa do trato gastrointestinal, fígado, baço, rins, glândulas suprarrenais, gônadas e pelve.'
  },
  'pulmonary trunk': {
    nomePt: 'Tronco Pulmonar (Truncus pulmonalis)',
    categoria: 'Sistema Cardiovascular',
    descricao: 'Vaso de grosso calibre de paredes delgadas que emerge do cone arterioso do ventrículo direito e bifurca-se nas artérias pulmonares direita e esquerda.',
    funcao: 'Condução do volume sistólico desoxigenado (sangue venoso) do coração para o leito capilar alveolar dos pulmões na pequena circulação.'
  },
  'pulmonary artery': {
    nomePt: 'Artéria Pulmonar (Arteria pulmonalis)',
    categoria: 'Sistema Cardiovascular',
    descricao: 'Ramo arterial do tronco pulmonar que penetra no hilo pulmonar acompanhando a árvore brônquica até a microcirculação alveolar.',
    funcao: 'Transporte de sangue pobre em oxigênio até as unidades de troca gasosa (hematose) pulmonar.'
  },
  'pulmonary vein': {
    nomePt: 'Veia Pulmonar (Vena pulmonalis)',
    categoria: 'Sistema Cardiovascular',
    descricao: 'Quatro vasos venosos (duas esquerdas e duas direitas) que emergem dos hilos pulmonares e desembocam diretamente na parede posterior do átrio esquerdo.',
    funcao: 'Retorno venoso exclusivo de sangue ricamente oxigenado e descarbonizado dos pulmões para o coração para distribuição sistêmica.'
  },
  'superior vena cava': {
    nomePt: 'Veia Cava Superior (Vena cava superior)',
    categoria: 'Sistema Cardiovascular',
    descricao: 'Grande tronco venoso valvular do mediastino superior formado pela confluência das veias braquiocefálicas direita e esquerda, desembocando no átrio direito.',
    funcao: 'Drenagem do sangue desoxigenado de toda a metade superior do corpo humano (cabeça, encéfalo, pescoço, tórax e membros superiores).'
  },
  'inferior vena cava': {
    nomePt: 'Veia Cava Inferior (Vena cava inferior)',
    categoria: 'Sistema Cardiovascular',
    descricao: 'Maior vaso venoso do organismo humano, que sobe pelo retroperitônio à direita da aorta e atravessa o forame da veia cava no diafragma até o átrio direito.',
    funcao: 'Drenagem de todo o retorno venoso dos membros inferiores, pelve, parede abdominal e vísceras retroperitoneais e digestivas (via veias hepáticas).'
  },
  'left ventricle': {
    nomePt: 'Ventrículo Esquerdo do Coração (Ventriculus sinister cordis)',
    categoria: 'Sistema Cardiovascular',
    descricao: 'Câmara cardíaca posteroinferior com espessa parede miocárdica (3 vezes mais espessa que a direita), contendo trabéculas cárneas e músculos papilares.',
    funcao: 'Geração de alta pressão sistólica (cerca de 120 mmHg) para ejeção do débito cardíaco oxigenado através da valva aórtica para toda a circulação sistêmica.'
  },
  'right ventricle': {
    nomePt: 'Ventrículo Direito do Coração (Ventriculus dexter cordis)',
    categoria: 'Sistema Cardiovascular',
    descricao: 'Câmara cardíaca anterior de paredes miocárdicas moderadas em formato de meia-lua que recebe sangue venoso da valva tricúspide.',
    funcao: 'Bombeamento de baixa pressão (cerca de 25 mmHg) do sangue desoxigenado através da valva do tronco pulmonar para a circulação pulmonar.'
  },
  'left atrium': {
    nomePt: 'Átrio Esquerdo do Coração (Atrium sinistrum cordis)',
    categoria: 'Sistema Cardiovascular',
    descricao: 'Câmara cardíaca posterior com paredes endoteliais lisas que recebe os quatro orifícios das veias pulmonares.',
    funcao: 'Reservatório de sangue oxigenado pulmonar e transferência para o ventrículo esquerdo através da valva mitral durante a diástole.'
  },
  'right atrium': {
    nomePt: 'Átrio Direito do Coração (Atrium dextrum cordis)',
    categoria: 'Sistema Cardiovascular',
    descricao: 'Câmara cardíaca posterossuperior com músculos pectinados e fossa oval no septo interatrial, onde desembocam as veias cavas superior, inferior e o seio coronário.',
    funcao: 'Recepção de todo o sangue desoxigenado sistêmico e condução para o ventrículo direito através da valva atrioventricular tricúspide.'
  },
  'coronary artery': {
    nomePt: 'Artéria Coronária (Arteria coronaria)',
    categoria: 'Sistema Cardiovascular',
    descricao: 'Ramos arteriais imediatos que nascem dos seios aórticos direito e esquerdo e percorrem os sulcos coronário e interventriculares do coração.',
    funcao: 'Irrigação arterial contínua e perfusão de oxigênio e glicose aos cardiomiócitos contráteis do miocárdio.'
  },
  'common carotid artery': {
    nomePt: 'Artéria Carótida Comum (Arteria carotis communis)',
    categoria: 'Sistema Cardiovascular',
    descricao: 'Principal artéria condutora do pescoço (originada no tronco braquiocefálico à direita e diretamente do arco aórtico à esquerda), bifurcando-se ao nível de C4.',
    funcao: 'Suprimento sanguíneo arterial para a cabeça, couro cabeludo, face, estruturas cervicais e encéfalo.'
  },
  'internal carotid artery': {
    nomePt: 'Artéria Carótida Interna (Arteria carotis interna)',
    categoria: 'Sistema Cardiovascular',
    descricao: 'Artéria cerebral que penetra no crânio pelo canal carotídeo da porção petrosa do temporal sem emitir ramos cervicais até a fossa craniana média.',
    funcao: 'Formação anterior do Polígono de Willis e irrigação dos hemisférios cerebrais (lobos frontais, parietais), olhos e hipófise.'
  },
  'external carotid artery': {
    nomePt: 'Artéria Carótida Externa (Arteria carotis externa)',
    categoria: 'Sistema Cardiovascular',
    descricao: 'Ramo carotídeo anterior que emite artérias tireóidea superior, lingual, facial, occipital, auricular posterior, maxilar e temporal superficial.',
    funcao: 'Vascularização de todas as estruturas e tecidos moles da face, língua, cavidade oral, faringe, laringe e dura-máter craniana.'
  },
  'internal jugular vein': {
    nomePt: 'Veia Jugular Interna (Vena jugularis interna)',
    categoria: 'Sistema Cardiovascular',
    descricao: 'Maior tronco venoso cervical, continuação direta do seio sigmoide na base do crânio a partir do forame jugular até a veia subclávia.',
    funcao: 'Principal conduto de drenagem venosa de todo o sangue do encéfalo, crânio, meninges e regiões profundas da face.'
  },
  'subclavian artery': {
    nomePt: 'Artéria Subclávia (Arteria subclavia)',
    categoria: 'Sistema Cardiovascular',
    descricao: 'Artéria calibrosa que arqueia sobre a primeira costela sob a clavícula no triângulo escalênico, emitindo a artéria vertebral e tronco tireocervical.',
    funcao: 'Vascularização de todo o membro superior, parede torácica anterior e encéfalo posterior (tronco encefálico e cerebelo via artérias vertebrais).'
  },
  'brachial artery': {
    nomePt: 'Artéria Braquial / Umeral (Arteria brachialis)',
    categoria: 'Sistema Cardiovascular',
    descricao: 'Continuação da artéria axilar descendo pela face medial do braço junto com o nervo mediano até a fossa cubital do cotovelo.',
    funcao: 'Principal conduto arterial para os músculos braquiais, cotovelo e emissão das artérias radial e ulnar no antebraço.'
  },
  'radial artery': {
    nomePt: 'Artéria Radial (Arteria radialis)',
    categoria: 'Sistema Cardiovascular',
    descricao: 'Ramo terminal lateral da artéria braquial que percorre a face lateral do antebraço até o punho, onde é palpável o pulso radial no canal do pulso.',
    funcao: 'Irrigação dos compartimentos lateral e posterior do antebraço e formação principal do arco palmar profundo da mão.'
  },
  'ulnar artery': {
    nomePt: 'Artéria Ulnar (Arteria ulnaris)',
    categoria: 'Sistema Cardiovascular',
    descricao: 'Ramo terminal medial da artéria braquial acompanhando o nervo ulnar na face medial do antebraço.',
    funcao: 'Irrigação dos compartimentos flexores profundos do antebraço e formação principal do arco palmar superficial da mão.'
  },
  'femoral artery': {
    nomePt: 'Artéria Femoral (Arteria femoralis)',
    categoria: 'Sistema Cardiovascular',
    descricao: 'Principal artéria condutora da coxa, continuação da artéria ilíaca externa a partir do ligamento inguinal no trígono femoral.',
    funcao: 'Vascularização de alta pressão e vazão para a musculatura da coxa (via artéria femoral profunda) e para a perna e pé.'
  },
  'femoral vein': {
    nomePt: 'Veia Femoral (Vena femoralis)',
    categoria: 'Sistema Cardiovascular',
    descricao: 'Grande tronco venoso profundo que acompanha a artéria femoral no canal dos adutores e trígono femoral.',
    funcao: 'Retorno venoso profundo de todo o membro inferior em direção à veia ilíaca externa e veia cava inferior.'
  },
  'popliteal artery': {
    nomePt: 'Artéria Poplítea (Arteria poplitea)',
    categoria: 'Sistema Cardiovascular',
    descricao: 'Continuação da femoral após atravessar o hiato dos adutores, situada no fundo da fossa poplítea posterior ao joelho.',
    funcao: 'Irrigação profunda da articulação do joelho e bifurcação distal nas artérias tibiais anterior e posterior.'
  },
  'anterior tibial artery': {
    nomePt: 'Artéria Tibial Anterior (Arteria tibialis anterior)',
    categoria: 'Sistema Cardiovascular',
    descricao: 'Ramo poplíteo que atravessa o forame da membrana interóssea para descer pelo compartimento anterior da perna.',
    funcao: 'Irrigação dos músculos extensores e dorsiflexores da perna e transição distal para a artéria dorsal do pé (pediosa).'
  },
  'posterior tibial artery': {
    nomePt: 'Artéria Tibial Posterior (Arteria tibialis posterior)',
    categoria: 'Sistema Cardiovascular',
    descricao: 'Maior ramo poplíteo descendo profundamente ao sóleo no compartimento posterior da perna, contornando o maléolo medial.',
    funcao: 'Irrigação dos músculos da panturrilha e formação das artérias plantares medial e lateral da planta do pé.'
  }
};

// 3. Processamento e Classificação das 2.234 malhas
const fd = fs.openSync('public/models/corpo-humano.glb', 'r');
const chunkHeader = Buffer.alloc(8);
fs.readSync(fd, chunkHeader, 0, 8, 12);
const chunkLen = chunkHeader.readUInt32LE(0);
const jsonBuf = Buffer.alloc(chunkLen);
fs.readSync(fd, jsonBuf, 0, chunkLen, 20);
fs.closeSync(fd);
const gltf = JSON.parse(jsonBuf.toString('utf8'));
const meshNames = gltf.meshes.map(m => m.name);

console.log(`✓ Total de malhas no GLB: ${meshNames.length}`);

const bonesPt = {};
const musclesPt = {};
const vascularPt = {};

// Função auxiliar para resolver lateralidade
function resolverLateralidade(nome, fid) {
  const isLeft = fid.endsWith('M') || fid.endsWith('l') || fid.endsWith('L') || nome.toLowerCase().includes('left');
  const isRight = (!isLeft && (fid.endsWith('R') || fid.endsWith('r'))) || nome.toLowerCase().includes('right');
  if (isLeft) return { pt: 'Esquerdo', la: 'sinister' };
  if (isRight) return { pt: 'Direito', la: 'dexter' };
  return { pt: '', la: '' };
}

function formatarComLateralidade(template, lado) {
  const m = template.match(/^([^(]+)\s*\(([^)]+)\)$/);
  if (m) {
    const pt = m[1].trim();
    const la = m[2].trim();
    if (lado.pt) {
      return `${pt} ${lado.pt} (${la} ${lado.la})`.replace(/\s+/g, ' ');
    }
    return `${pt} (${la})`.replace(/\s+/g, ' ');
  }
  return lado.pt ? `${template} ${lado.pt}`.replace(/\s+/g, ' ') : template.replace(/\s+/g, ' ');
}

for (const fid of meshNames) {
  const baseFid = fid.replace(/M$/, '');
  const concepts = fjToConcepts.get(fid) || fjToConcepts.get(baseFid) || [];
  const allText = concepts.map(c => c.name.toLowerCase()).join(' ');
  const isMirrored = fid.endsWith('M');

  // Buscar conceito mais específico
  let primaryConcept = concepts.length > 0 ? concepts[0] : { fma: 'FMA', name: fid };
  for (const c of concepts) {
    const cLow = c.name.toLowerCase();
    if (isMirrored && cLow.includes('left')) {
      primaryConcept = c;
      break;
    } else if (!isMirrored && cLow.includes('right')) {
      primaryConcept = c;
      break;
    }
  }

  const enName = primaryConcept.name.toLowerCase();
  const lado = resolverLateralidade(enName, fid);

  // 1. Tentar BONE
  let matchedBone = null;
  for (const [key, val] of Object.entries(BONE_DATABASE)) {
    if (enName.includes(key) || allText.includes(key)) {
      matchedBone = { key, val };
      break;
    }
  }

  // 2. Tentar MUSCLE
  let matchedMuscle = null;
  for (const [key, val] of Object.entries(MUSCLE_DATABASE)) {
    if (enName.includes(key) || allText.includes(key)) {
      matchedMuscle = { key, val };
      break;
    }
  }

  // 3. Tentar VASCULAR
  let matchedVascular = null;
  for (const [key, val] of Object.entries(VASCULAR_DATABASE)) {
    if (enName.includes(key) || allText.includes(key)) {
      matchedVascular = { key, val };
      break;
    }
  }

  // Se pertence a BONES
  if (matchedBone) {
    bonesPt[fid] = {
      fmaId: primaryConcept.fma,
      nomePt: formatarComLateralidade(matchedBone.val.nomePt, lado),
      categoria: matchedBone.val.categoria,
      descricao: matchedBone.val.descricao,
      funcao: matchedBone.val.funcao
    };
  } else if (allText.includes('bone') || allText.includes('vertebra') || allText.includes('rib') || allText.includes('skull') || allText.includes('clavicle') || allText.includes('scapula') || allText.includes('femur') || allText.includes('patella') || allText.includes('tibia') || allText.includes('fibula') || allText.includes('humerus') || allText.includes('radius') || allText.includes('ulna') || allText.includes('mandible') || allText.includes('cartilage') || allText.includes('tooth')) {
    bonesPt[fid] = {
      fmaId: primaryConcept.fma,
      nomePt: `Estrutura Óssea: ${primaryConcept.name}${lado.pt ? ' ' + lado.pt : ''}`,
      categoria: 'Sistema Esquelético',
      descricao: `Componente mineralizado da arquitetura esquelética (${primaryConcept.name}). Formado por matriz óssea e trabéculas de colágeno mineralizado, conferindo rigidez e suporte estrutural.`,
      funcao: 'Sustentação mecânica, proteção visceral, ancoragem de alavancas osteomusculares e reserva iônica de fosfato de cálcio.'
    };
  }

  // Se pertence a MUSCLES
  if (matchedMuscle) {
    musclesPt[fid] = {
      fmaId: primaryConcept.fma,
      nomePt: formatarComLateralidade(matchedMuscle.val.nomePt, lado),
      categoria: matchedMuscle.val.categoria,
      descricao: matchedMuscle.val.descricao,
      funcao: matchedMuscle.val.funcao
    };
  } else if (allText.includes('muscle') || allText.includes('belly') || allText.includes('tendon') || allText.includes('interosseus') || allText.includes('lumbrical')) {
    musclesPt[fid] = {
      fmaId: primaryConcept.fma,
      nomePt: `Músculo: ${primaryConcept.name}${lado.pt ? ' ' + lado.pt : ''}`,
      categoria: 'Sistema Muscular',
      descricao: `Feixe contrátil de fibras musculares estriadas esqueléticas (${primaryConcept.name}) envolto por fáscia conectiva vascularizada.`,
      funcao: 'Desenvolvimento de tensão e torque articular, estabilização dinâmica postural e conversão de energia química em cinética.'
    };
  }

  // Se pertence a VASCULAR
  if (matchedVascular) {
    vascularPt[fid] = {
      fmaId: primaryConcept.fma,
      nomePt: formatarComLateralidade(matchedVascular.val.nomePt, lado),
      categoria: matchedVascular.val.categoria,
      descricao: matchedVascular.val.descricao,
      funcao: matchedVascular.val.funcao
    };
  } else if (allText.includes('artery') || allText.includes('vein') || allText.includes('aorta') || allText.includes('caval') || allText.includes('heart') || allText.includes('atrium') || allText.includes('ventricle') || allText.includes('vascular') || allText.includes('sinus')) {
    const isVein = allText.includes('vein') || allText.includes('caval') || allText.includes('venous');
    vascularPt[fid] = {
      fmaId: primaryConcept.fma,
      nomePt: `${isVein ? 'Veia' : 'Vaso / Artéria'}: ${primaryConcept.name}${lado.pt ? ' ' + lado.pt : ''}`,
      categoria: 'Sistema Cardiovascular',
      descricao: `Canal vascular endotelial com túnicas elásticas e musculares (${primaryConcept.name}) responsável pelo transporte circulatório contínuo.`,
      funcao: isVein ? 'Drenagem de sangue e retorno venoso contínuo ao coração com baixa resistência.' : 'Distribuição de sangue oxigenado e nutrientes sob gradiente de pressão arterial para os tecidos.'
    };
  }
}

console.log('Resultados Finais Gerados:');
console.log(` - bones_pt.json: ${Object.keys(bonesPt).length} estruturas`);
console.log(` - muscles_pt.json: ${Object.keys(musclesPt).length} estruturas`);
console.log(` - vascular_pt.json: ${Object.keys(vascularPt).length} estruturas`);

fs.writeFileSync('data/bones_pt.json', JSON.stringify(bonesPt, null, 2), 'utf8');
fs.writeFileSync('data/muscles_pt.json', JSON.stringify(musclesPt, null, 2), 'utf8');
fs.writeFileSync('data/vascular_pt.json', JSON.stringify(vascularPt, null, 2), 'utf8');

console.log('✓ Arquivos salvos com sucesso em data/ !');
