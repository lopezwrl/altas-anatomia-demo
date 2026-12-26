import https from 'https';
import fs from 'fs';
import path from 'path';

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

// Medical Dictionary & Translation Rules
const BONE_TRANSLATIONS = {
  'frontal bone': { pt: 'Osso Frontal (Os frontale)', desc: 'Osso plano e ímpar que forma a fronte (testa), o teto das cavidades orbitais e o assoalho anterior da fossa craniana.', func: 'Proteção dos lobos frontais do encéfalo, suporte estrutural do terço superior da face e alojamento do seio frontal.' },
  'occipital bone': { pt: 'Osso Occipital (Os occipitale)', desc: 'Osso ímpar trapezoidal que ocupa a porção posteroinferior do crânio, contendo o forame magno para passagem da medula espinal.', func: 'Proteção do cerebelo e tronco encefálico, articulação atlanto-occipital com a coluna cervical e inserção dos músculos suboccipitais e trapézio.' },
  'sphenoid bone': { pt: 'Osso Esfenoide (Os sphenoidale)', desc: 'Osso pneumático central com formato de borboleta/morcego localizado na base do crânio, abrigando a sela turca onde repousa a glândula hipófise.', func: 'Chave de abóbada do assoalho craniano articulando-se com todos os demais ossos do neurocrânio, proteção da hipófise e passagem de nervos cranianos e vasos ópticos.' },
  'temporal bone': { pt: 'Osso Temporal (Os temporale)', desc: 'Osso par complexo nas laterais do crânio contendo a porção petrosa, escamosa, mastóidea e timpânica.', func: 'Alojamento dos órgãos da audição e do equilíbrio (ouvido médio e interno), articulação temporomandibular (ATM) e inserção do músculo temporal.' },
  'mandible': { pt: 'Mandíbula (Mandibula)', desc: 'Único osso móvel do crânio, formado por corpo curvado e dois ramos verticais terminando no processo condilar e coronoide.', func: 'Alojamento da arcada dentária inferior, suporte da língua e assoalho bucal, e articulação móvel para mastigação e fonação.' },
  'parietal bone': { pt: 'Osso Parietal (Os parietale)', desc: 'Osso plano quadrilátero par que forma a maior parte da calvária (abóbada craniana superior e lateral).', func: 'Proteção dos lobos parietais do encéfalo e barreira mecânica contra traumas diretos.' },
  'zygomatic bone': { pt: 'Osso Zigomático / Malar (Os zygomaticum)', desc: 'Osso par proeminente da face que compõe a maçã do rosto e a margem lateral e inferior da órbita.', func: 'Proteção ocular lateral, formação do arco zigomático e ancoragem potente do músculo masseter.' },
  'nasal bone': { pt: 'Osso Nasal (Os nasale)', desc: 'Pequeno osso retangular par que forma a ponte do dorso ósseo do nariz.', func: 'Sustentação estrutural da porção superior da pirâmide nasal e ancoragem da cartilagem nasal lateral.' },
  'maxilla': { pt: 'Maxila (Maxilla)', desc: 'Osso par fundamental do viscerocrânio que circunda a abertura piriforme e aloja o seio maxilar.', func: 'Sustentação dos dentes superiores, formação do palato duro, assoalho da órbita e parede lateral da cavidade nasal.' },
  'palatine bone': { pt: 'Osso Palatino (Os palatinum)', desc: 'Osso par em formato de L situado posteriormente às maxilas.', func: 'Formação do terço posterior do palato duro e parede lateral da cavidade nasal.' },
  'ethmoid bone': { pt: 'Osso Etmoide (Os ethmoidale)', desc: 'Osso esponjoso ímpar localizado na linha média da base do crânio com lâmina crivosa para os filamentos olfatórios.', func: 'Passagem dos nervos olfatórios, formação do septo nasal e conchas nasais superiores e médias.' },
  'vomer': { pt: 'Vômer (Vomer)', desc: 'Osso plano e delgado trapezoidal que compõe a porção posteroinferior do septo nasal ósseo.', func: 'Divisão sagital da cavidade nasal em fossas nasais direita e esquerda.' },
  'hyoid bone': { pt: 'Osso Hioide (Os hyoideum)', desc: 'Osso em ferradura isolado no pescoço anterior que não se articula diretamente com nenhum outro osso.', func: 'Ponto de ancoragem para músculos da língua, faringe e laringe, coordenando deglutição e fonação.' },
  'clavicle': { pt: 'Clavícula (Clavicula)', desc: 'Osso longo em formato de S itálico que conecta o esqueleto axial (esterno) ao apendicular (acrômio da escápula).', func: 'Escora óssea para manter o membro superior afastado do tórax, conferindo amplitude de movimento ao ombro.' },
  'scapula': { pt: 'Escápula / Omoplata (Scapula)', desc: 'Osso plano triangular localizado na face posterolateral do tórax com espinha, acrômio e cavidade glenoide.', func: 'Articulação glenoumeral do ombro e plataforma biomecânica para músculos do manguito rotador.' },
  'sternum': { pt: 'Esterno (Sternum)', desc: 'Osso plano osteoarticular anterior do tórax dividido em manúbrio, corpo e processo xifoide.', func: 'Proteção do coração e mediastino anterior, e fixação ventral das cartilagens costais verdadeiras.' },
  'humerus': { pt: 'Úmero (Humerus)', desc: 'Maior osso do membro superior, articulando-se com a escápula na cavidade glenoide e com o rádio e ulna no cotovelo.', func: 'Transmissão de força nos movimentos de elevação, rotação e flexão/extensão do braço.' },
  'radius': { pt: 'Rádio (Radius)', desc: 'Osso lateral do antebraço articulado com o capítulo umeral, ulna e ossos do carpo (escafoide e semilunar).', func: 'Responsável principal pela mecânica de pronação e supinação do antebraço e suporte da mão.' },
  'ulna': { pt: 'Ulna (Ulna)', desc: 'Osso medial e mais longo do antebraço, com olécrano proeminente que forma a ponta do cotovelo.', func: 'Estabilidade axial da articulação do cotovelo e bloqueio em extensão completa.' },
  'hip bone': { pt: 'Osso do Quadril / Ilíaco (Os coxae)', desc: 'Grande osso plano e irregular formado pela fusão embriológica do ílio, ísquio e púbis.', func: 'Sustentação e transferência do peso da coluna vertebral para os fêmures, proteção dos órgãos pélvicos.' },
  'sacrum': { pt: 'Sacro (Os sacrum)', desc: 'Osso triangular resultante da fusão de cinco vértebras sacrais (S1-S5) encravado na base da coluna entre os ossos ilíacos.', func: 'Transmissão estável do peso do tronco para a pelve e fechamento dorsal da cavidade pélvica.' },
  'femur': { pt: 'Fêmur (Os femoris)', desc: 'Maior, mais resistente e mais longo osso do corpo humano, localizado na coxa.', func: 'Sustentação do peso corporal total durante a postura bípede, marcha, corrida e salto.' },
  'patella': { pt: 'Patela / Rótula (Patella)', desc: 'Maior osso sesamoide do corpo humano, localizado no interior do tendão do músculo quadríceps femoral.', func: 'Aumento do braço de alavanca do músculo quadríceps e proteção da articulação anterior do joelho.' },
  'tibia': { pt: 'Tíbia (Tibia)', desc: 'Segundo maior osso do corpo e principal osso de sustentação da perna, localizado medialmente.', func: 'Transmissão direta da carga femoral para o tálus no tornozelo e estabilidade na marcha.' },
  'fibula': { pt: 'Fíbula (Fibula)', desc: 'Osso longo e delgado póstero-lateral da perna que não suporta peso axial direto.', func: 'Ancoragem para músculos estabilizadores do tornozelo e pé e formação do maléolo lateral.' },
  'tooth': { pt: 'Dente (Dens)', desc: 'Órgão esbranquiçado altamente mineralizado alojado nos alvéolos dentários da maxila e mandíbula.', func: 'Mastigação de alimentos (apreensão, corte, laceração e trituração) e suporte da fonação e estética facial.' }
};

const VASCULAR_TRANSLATIONS = {
  'ascending aorta': { pt: 'Aorta Ascendente (Aorta ascendens)', desc: 'Primeira porção da aorta com cerca de 5 cm que parte do ventrículo esquerdo com os seios aórticos.', func: 'Condução imediata do débito cardíaco sob alta pressão e perfusão das artérias coronárias.' },
  'arch of aorta': { pt: 'Arco Aórtico (Arcus aortae)', desc: 'Curvatura aórtica horizontal que emite o tronco braquiocefálico, carótida comum esquerda e subclávia esquerda.', func: 'Distribuição arterial da cabeça, pescoço e membros superiores, com barorreceptores reguladores.' },
  'descending aorta': { pt: 'Aorta Descendente (Aorta descendens)', desc: 'Segmento aórtico contínuo que desce pelo mediastino posterior e abdome anterior à coluna.', func: 'Canal de perfusão de alta vazão para órgãos torácicos, viscerais abdominais e membros inferiores.' },
  'abdominal aorta': { pt: 'Aorta Abdominal (Aorta abdominalis)', desc: 'Porção aórtica abaixo do hiato diafragmático (T12 a L4), terminando na bifurcação ilíaca.', func: 'Irrigação de todos os órgãos do trato gastrointestinal, rins, gônadas e parede abdominal.' },
  'pulmonary trunk': { pt: 'Tronco Pulmonar (Truncus pulmonalis)', desc: 'Vaso de grosso calibre que emerge do ventrículo direito e bifurca-se nas artérias pulmonares direita e esquerda.', func: 'Condução de sangue venoso pobre em oxigênio para a hematose alveolar nos pulmões.' },
  'pulmonary artery': { pt: 'Artéria Pulmonar (Arteria pulmonalis)', desc: 'Ramo do tronco pulmonar que penetra no hilo do pulmão acompanhando a árvore brônquica.', func: 'Transporte de sangue desoxigenado até os capilares alveolares para troca gasosa.' },
  'pulmonary vein': { pt: 'Veia Pulmonar (Vena pulmonalis)', desc: 'Veia que transporta sangue arterial oxigenado dos pulmões diretamente para o átrio esquerdo.', func: 'Retorno de sangue rico em oxigênio ao coração para bombeamento sistêmico.' },
  'superior vena cava': { pt: 'Veia Cava Superior (Vena cava superior)', desc: 'Grande tronco venoso formado pela união das veias braquiocefálicas que desemboca no átrio direito.', func: 'Drenagem do sangue desoxigenado proveniente da cabeça, pescoço, membros superiores e tórax.' },
  'inferior vena cava': { pt: 'Veia Cava Inferior (Vena cava inferior)', desc: 'Maior veia do corpo humano, subindo pelo retroperitônio e atravessando o diafragma até o átrio direito.', func: 'Drenagem venosa de todo o sangue do abdome, pelve e membros inferiores.' },
  'coronary artery': { pt: 'Artéria Coronária (Arteria coronaria)', desc: 'Artéria que se origina diretamente dos seios aórticos na raiz da aorta para vascularizar o coração.', func: 'Perfusão contínua de sangue oxigenado e nutrientes ao miocárdio em contração.' },
  'common carotid artery': { pt: 'Artéria Carótida Comum (Arteria carotis communis)', desc: 'Principal artéria condutora do pescoço, bifurcando-se ao nível de C4 em carótida interna e externa.', func: 'Suprimento sanguíneo do encéfalo, crânio, face e estruturas cervicais.' },
  'internal carotid artery': { pt: 'Artéria Carótida Interna (Arteria carotis interna)', desc: 'Artéria calibrosa que penetra pelo canal carotídeo da base do crânio para irrigar o cérebro.', func: 'Formação do Polígono de Willis e irrigação dos hemisférios cerebrais e olhos.' },
  'external carotid artery': { pt: 'Artéria Carótida Externa (Arteria carotis externa)', desc: 'Ramo carotídeo que emite artérias facial, lingual, maxilar, occipital e temporal superficial.', func: 'Vascularização de todos os tecidos da face, couro cabeludo, língua e glândulas salivares.' },
  'internal jugular vein': { pt: 'Veia Jugular Interna (Vena jugularis interna)', desc: 'Maior tronco venoso do pescoço, originando-se no forame jugular como continuação do seio sigmoide.', func: 'Principal rota de drenagem venosa do encéfalo, crânio e tecidos faciais profundos.' },
  'subclavian artery': { pt: 'Artéria Subclávia (Arteria subclavia)', desc: 'Grande artéria que passa sob a clavícula acima da primeira costela em direção à axila.', func: 'Vascularização arterial do membro superior, coluna cervical e encéfalo posterior (via vertebral).' },
  'brachial artery': { pt: 'Artéria Braquial / Umeral (Arteria brachialis)', desc: 'Continuação da artéria axilar descendo pela face medial do braço até a fossa cubital.', func: 'Principal fonte de sangue arterial para o braço, cotovelo, antebraço e mão.' },
  'radial artery': { pt: 'Artéria Radial (Arteria radialis)', desc: 'Ramo lateral da artéria braquial no antebraço, onde é palpável o pulso radial no punho.', func: 'Irrigação do compartimento lateral do antebraço e formação do arco palmar profundo da mão.' },
  'ulnar artery': { pt: 'Artéria Ulnar (Arteria ulnaris)', desc: 'Ramo medial da artéria braquial que percorre o antebraço acompanhando o nervo ulnar.', func: 'Irrigação dos músculos do antebraço e formação do arco palmar superficial da mão.' },
  'femoral artery': { pt: 'Artéria Femoral (Arteria femoralis)', desc: 'Principal artéria da coxa, continuação da artéria ilíaca externa a partir do ligamento inguinal.', func: 'Irrigação de alta vazão dos músculos da coxa, articulação do joelho, perna e pé.' },
  'femoral vein': { pt: 'Veia Femoral (Vena femoralis)', desc: 'Grande veia profunda que acompanha a artéria femoral no trígono femoral.', func: 'Retorno venoso profundo de todo o membro inferior em direção à veia ilíaca externa.' },
  'popliteal artery': { pt: 'Artéria Poplítea (Arteria poplitea)', desc: 'Continuação da femoral ao atravessar o hiato dos adutores, situada no fundo da fossa poplítea.', func: 'Irrigação profunda da articulação do joelho e bifurcação nas artérias tibiais.' },
  'anterior tibial artery': { pt: 'Artéria Tibial Anterior (Arteria tibialis anterior)', desc: 'Artéria que cruza a membrana interóssea para o compartimento anterior da perna.', func: 'Suprimento dos músculos extensores e dorsiflexores e formação da artéria dorsal do pé.' },
  'posterior tibial artery': { pt: 'Artéria Tibial Posterior (Arteria tibialis posterior)', desc: 'Artéria que desce pelo compartimento posterior da perna, passando atrás do maléolo medial.', func: 'Vascularização da panturrilha e formação das artérias plantares medial e lateral do pé.' }
};

const MUSCLE_TRANSLATIONS = {
  'pectoralis major': { pt: 'Músculo Peitoral Maior (Musculus pectoralis major)', desc: 'Grande músculo espesso em leque situado na parede anterior da caixa torácica com porções clavicular, esternocostal e abdominal.', func: 'Potente adução e rotação medial do braço, elevação do tronco na escalada e depressão da cintura escapular.' },
  'pectoralis minor': { pt: 'Músculo Peitoral Menor (Musculus pectoralis minor)', desc: 'Músculo plano triangular profundo ao peitoral maior com origem nas costelas 3 a 5 e inserção no processo coracoide.', func: 'Depressão e rotação inferior da escápula e músculo acessório na inspiração forçada.' },
  'deltoid': { pt: 'Músculo Deltoide (Musculus deltoideus)', desc: 'Músculo triangular potente que envolve a face lateral do ombro, com feixes clavicular, acromial e espinal.', func: 'Principal abdutor do braço (além de 15 graus), com os feixes anteriores realizando flexão e os posteriores extensão.' },
  'biceps brachii': { pt: 'Músculo Bíceps Braquial (Musculus biceps brachii)', desc: 'Músculo de duas cabeças (longa e curta) na região anterior do braço que atua sobre o ombro e cotovelo.', func: 'Principal músculo supinador do antebraço e potente flexor do cotovelo, além de estabilizador da cabeça do úmero.' },
  'triceps brachii': { pt: 'Músculo Tríceps Braquial (Musculus triceps brachii)', desc: 'Músculo volumoso de três cabeças (longa, lateral e medial) que ocupa todo o compartimento posterior do braço.', func: 'Principal extensor da articulação do cotovelo, com a cabeça longa auxiliando na retroversão e adução do braço.' },
  'latissimus dorsi': { pt: 'Músculo Latíssimo do Dorso / Grande Dorsal (Musculus latissimus dorsi)', desc: 'Mais amplo músculo do corpo humano, cobrindo a porção lombar e inferior do tórax posterior.', func: 'Potente extensão, adução e rotação medial do braço (movimento de remada e natação).' },
  'trapezius': { pt: 'Músculo Trapézio (Musculus trapezius)', desc: 'Largo músculo superficial triangular da região posterior do pescoço e tórax superior.', func: 'Elevação, retração e rotação superior da escápula, além de extensão e inclinação lateral da cabeça.' },
  'rectus abdominis': { pt: 'Músculo Reto do Abdome (Musculus rectus abdominis)', desc: 'Músculo longo em fita na linha média anterior do abdome com intersecções tendíneas que criam os gomos.', func: 'Flexão vigorosa da coluna lombar/torácica, compressão das vísceras abdominais e estabilização do tronco.' },
  'gluteus maximus': { pt: 'Músculo Glúteo Máximo (Musculus gluteus maximus)', desc: 'Mais volumoso e potente músculo do corpo, fundamental para a postura bípede ereta.', func: 'Extensão potente e rotação lateral do quadril, subida de degraus e manutenção da estabilidade do joelho via trato iliotibial.' },
  'gluteus medius': { pt: 'Músculo Glúteo Médio (Musculus gluteus medius)', desc: 'Músculo em leque na face lateral da pelve que se insere no trocânter maior do fêmur.', func: 'Principal abdutor do quadril e estabilizador coronal da pelve na fase de apoio unipodal da marcha.' },
  'gluteus minimus': { pt: 'Músculo Glúteo Mínimo (Musculus gluteus minimus)', desc: 'Músculo profundo ao glúteo médio na asa do ílio.', func: 'Adução e rotação medial da coxa, atuando em sinergia com o glúteo médio.' },
  'rectus femoris': { pt: 'Músculo Reto Femoral (Musculus rectus femoris)', desc: 'Único componente biarticular do quadríceps, descendo no centro da coxa anterior desde a espinha ilíaca.', func: 'Potente extensor do joelho e flexor da articulação do quadril.' },
  'sartorius': { pt: 'Músculo Sartório (Musculus sartorius)', desc: 'Músculo mais longo do corpo humano, com trajeto oblíquo espiralado cruzando a coxa anteromedial.', func: 'Flexão, abdução e rotação lateral da coxa com flexão do joelho (posição de sentar como alfaiate).' },
  'gastrocnemius': { pt: 'Músculo Gastrocnêmio / Gêmeos (Musculus gastrocnemius)', desc: 'Músculo superficial de duas cabeças que forma a proeminência muscular da panturrilha.', func: 'Potente flexão plantar do pé na propulsão da marcha/corrida e flexor acessório do joelho.' },
  'soleus': { pt: 'Músculo Sóleo (Musculus soleus)', desc: 'Músculo largo e achatado profundo ao gastrocnêmio, que compartilha o tendão do calcâneo.', func: 'Flexor plantar postural constante durante a bipedestação e bombeador mecânico do retorno venoso da perna.' },
  'tibialis anterior': { pt: 'Músculo Tibial Anterior (Musculus tibialis anterior)', desc: 'Músculo fusiforme superficial no compartimento anterior da perna ao lado da crista tibial.', func: 'Principal dorsiflexor e inversor do pé, prevenindo a queda da ponta do pé durante o balanço da marcha.' },
  'masseter': { pt: 'Músculo Masseter (Musculus masseter)', desc: 'Músculo quadrangular espesso na face lateral da mandíbula.', func: 'Potente elevação da mandíbula com grande força de oclusão mastigatória.' },
  'temporalis': { pt: 'Músculo Temporal (Musculus temporalis)', desc: 'Grande músculo em leque que preenche a fossa temporal do crânio.', func: 'Elevação da mandíbula para fechamento oclusal rápido e retração mandibular posterior.' }
};

async function gerarArquivos() {
  console.log('[1/3] Baixando ontologias BodyParts3D...');
  const [partofData, isaData] = await Promise.all([
    downloadFile('https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/partof_element_parts.txt'),
    downloadFile('https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/isa_element_parts.txt'),
  ]);

  const allLines = [...partofData.split('\n'), ...isaData.split('\n')];
  const fjToConcepts = new Map();

  for (const line of allLines) {
    const parts = line.split('\t');
    if (parts.length >= 3) {
      const fma = parts[0].trim();
      const name = parts[1].trim();
      const fj = parts[2].trim();
      if (fj) {
        if (!fjToConcepts.has(fj)) fjToConcepts.set(fj, []);
        fjToConcepts.get(fj).push({ fma, name });
      }
    }
  }

  // Read mesh list from GLB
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

  for (const fid of meshNames) {
    const concepts = fjToConcepts.get(fid) || [];
    // Deepest concept
    const best = concepts.length > 0 ? concepts[concepts.length - 1] : { fma: 'FMA', name: fid };
    const en = best.name.toLowerCase();

    // Check lateralidade
    let lado = '';
    if (en.includes('right') || (!en.includes('left') && !fid.endsWith('M') && !fid.endsWith('l') && (en.includes('femur') || en.includes('humerus') || en.includes('tibia')))) {
      if (en.includes('right')) lado = ' Direito(a)';
    }
    if (en.includes('left') || fid.endsWith('M') || fid.endsWith('l')) {
      if (en.includes('left')) lado = ' Esquerdo(a)';
    }

    // Match BONES
    let matchedBone = null;
    for (const [key, val] of Object.entries(BONE_TRANSLATIONS)) {
      if (en.includes(key)) {
        matchedBone = { key, val };
        break;
      }
    }

    // Match MUSCLES
    let matchedMuscle = null;
    for (const [key, val] of Object.entries(MUSCLE_TRANSLATIONS)) {
      if (en.includes(key)) {
        matchedMuscle = { key, val };
        break;
      }
    }

    // Match VASCULAR
    let matchedVascular = null;
    for (const [key, val] of Object.entries(VASCULAR_TRANSLATIONS)) {
      if (en.includes(key)) {
        matchedVascular = { key, val };
        break;
      }
    }

    // Assign to respective files
    if (matchedBone) {
      bonesPt[fid] = {
        fmaId: best.fma,
        nomePt: matchedBone.val.pt.replace(')', `${lado})`).replace('(Os', `${lado} (Os`),
        nomeEn: best.name,
        categoria: 'Sistema Esquelético',
        descricao: matchedBone.val.desc,
        funcao: matchedBone.val.func
      };
    } else if (en.includes('bone') || en.includes('vertebra') || en.includes('rib') || en.includes('skull') || en.includes('cartilage') || en.includes('joint') || en.includes('phalanx')) {
      bonesPt[fid] = {
        fmaId: best.fma,
        nomePt: `${best.name} (Estrutura Óssea/Cartilagínea)`,
        nomeEn: best.name,
        categoria: 'Sistema Esquelético',
        descricao: `Componente da arquitetura óssea humana (${best.name}). Oferece ancoragem rígida e suporte biomecânico.`,
        funcao: 'Sustentação mecânica, proteção de vísceras e tecidos neurais, alavanca para locomoção e reserva mineral de cálcio.'
      };
    }

    if (matchedMuscle) {
      musclesPt[fid] = {
        fmaId: best.fma,
        nomePt: matchedMuscle.val.pt.replace(')', `${lado})`).replace('(Musculus', `${lado} (Musculus`),
        nomeEn: best.name,
        categoria: 'Sistema Muscular',
        descricao: matchedMuscle.val.desc,
        funcao: matchedMuscle.val.func
      };
    } else if (en.includes('muscle') || en.includes('belly') || en.includes('tendon') || en.includes('lumbrical') || en.includes('interosseus')) {
      musclesPt[fid] = {
        fmaId: best.fma,
        nomePt: `Músculo ${best.name}${lado}`,
        nomeEn: best.name,
        categoria: 'Sistema Muscular',
        descricao: `Feixe contrátil de miócitos estriados esqueléticos organizado com matriz de tecido conjuntivo.`,
        funcao: 'Geração de força e torque articular, estabilização dinâmica da postura corporal e termogênese.'
      };
    }

    if (matchedVascular) {
      vascularPt[fid] = {
        fmaId: best.fma,
        nomePt: matchedVascular.val.pt.replace(')', `${lado})`).replace('(Arteria', `${lado} (Arteria`),
        nomeEn: best.name,
        categoria: 'Sistema Cardiovascular',
        descricao: matchedVascular.val.desc,
        funcao: matchedVascular.val.func
      };
    } else if (en.includes('artery') || en.includes('vein') || en.includes('aorta') || en.includes('caval') || en.includes('heart') || en.includes('cardiac') || en.includes('sinus') || en.includes('atrium') || en.includes('ventricle')) {
      const ehVeia = en.includes('vein') || en.includes('caval') || en.includes('venous');
      vascularPt[fid] = {
        fmaId: best.fma,
        nomePt: `${ehVeia ? 'Veia' : 'Artéria/Vaso'} ${best.name}${lado}`,
        nomeEn: best.name,
        categoria: 'Sistema Cardiovascular',
        descricao: `Canal condutor endotelial vascular com túnicas média e adventícia para transporte sanguíneo contínuo.`,
        funcao: ehVeia ? 'Drenagem venosa de metabólitos e retorno sanguíneo com baixa pressão ao coração.' : 'Distribuição de sangue arterial oxigenado de alta pressão para perfusão tecidual.'
      };
    }
  }

  console.log(`[2/3] Total mapeado:`);
  console.log(` - bones_pt.json: ${Object.keys(bonesPt).length} estruturas`);
  console.log(` - muscles_pt.json: ${Object.keys(musclesPt).length} estruturas`);
  console.log(` - vascular_pt.json: ${Object.keys(vascularPt).length} estruturas`);

  fs.writeFileSync('data/bones_pt.json', JSON.stringify(bonesPt, null, 2), 'utf8');
  fs.writeFileSync('data/muscles_pt.json', JSON.stringify(musclesPt, null, 2), 'utf8');
  fs.writeFileSync('data/vascular_pt.json', JSON.stringify(vascularPt, null, 2), 'utf8');

  console.log('[3/3] Arquivos gravados com sucesso em data/ !');
}

gerarArquivos().catch(err => {
  console.error(err);
  process.exit(1);
});
