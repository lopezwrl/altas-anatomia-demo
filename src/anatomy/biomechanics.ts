// ============================================================================
// src/anatomy/biomechanics.ts
// Módulo de Biomecânica e Cinemática Articular Fisiológica 3D.
// Demonstração anatômica de alta precisão (Osteocinemática & Miocinemática Humana)
// com esqueleto, articulações sinoviais, musculatura dinâmica integrada e respiração torácica.
// ============================================================================

import * as THREE from 'three';
import { GerenciadorModelosNormalizados } from '../core/modelos';
import { GerenciadorCamera } from '../core/camera';

export interface ArticulacaoConfig {
  id: string;
  nome: string;
  rotuloCurto: string;
  tipoSinovial: string;
  adm: string;
  plano: string;
  eixo: string;
  movimentoRotulo: string;
  angMin: number;
  angMax: number;
  freq: number;
  pivot: [number, number, number];
  eixoRotacao: [number, number, number];
  idsFixos: string[];
  idsMoveis: string[];
  idsMusculosMoveis: string[];
  idsMusculosFixos?: string[];
  cameraAlvo: [number, number, number];
  cameraDistancia: number;
}

// ----------------------------------------------------------------------------
// LISTA VERIFICADA DE PEÇAS ARTICULARES E MÚSCULOS DINÂMICOS
// ----------------------------------------------------------------------------

// 1. ATM - Mandíbula e arcada inferior
const PEÇAS_ATM_MOVEIS = [
  'FJ3289', // Mandíbula
  'FJ1253', // Gengiva inferior (Gingiva of lower jaw)
  'FJ1254', 'FJ1255', 'FJ1256', 'FJ1257', 'FJ1258', 'FJ1259', 'FJ1260', // Arcada inferior esquerda
  'FJ1268', 'FJ1269', 'FJ1270', 'FJ1271', 'FJ1272', 'FJ1273', 'FJ1274', // Arcada inferior direita
];

const PEÇAS_ATM_MUSCULOS_MOVEIS = [
  'FJ1559', // Músculo genio-hióideo esquerdo
  'FJ1580', // Músculo genio-hióideo direito
  'FJ1562', // Músculo milo-hióideo esquerdo
  'FJ1583', // Músculo milo-hióideo direito
  'FJ2738', // Músculo genioglosso esquerdo
  'FJ2750', // Músculo genioglosso direito
  'FJ1555', 'FJ1556', 'FJ1560', 'FJ1578', 'FJ1579', // Ventres do digástrico
];

const PEÇAS_ATM_MUSCULOS_FIXOS: string[] = [];

// 2. Joelho - Tíbia, fíbula e patela direitas + TODOS os 28 ossos do pé direito
const PEÇAS_JOELHO_MOVEIS = [
  'FJ3387', // Tíbia direita
  'FJ3366', // Fíbula direita
  'FJ3381', // Patela direita
  'FJ1409', // Músculo fibular curto direito (presente em skeletal.glb)
  'FJ1410', // Músculo fibular longo direito (presente em skeletal.glb)
  'FJ1411', // Músculo fibular terceiro direito (presente em skeletal.glb)
  'FJ1439', // Músculo tibial anterior direito (presente em skeletal.glb)
  'FJ1440', // Músculo tibial posterior direito (presente em skeletal.glb)
  'FJ3385', // Tálus direito
  'FJ3360', // Calcâneo direito
  'FJ3308', // Navicular direito
  'FJ3364', // Cuboide direito
  'FJ3377', 'FJ3370', 'FJ3373', // Cuneiformes medial, intermédio e lateral direitos
  'FJ3351', 'FJ3353', 'FJ3355', 'FJ3357', 'FJ3359', // Metatarsais 1 a 5 direitos
  'FJ3310', 'FJ3319', 'FJ3320', 'FJ3321', 'FJ3324', // Falanges proximais
  'FJ3300', 'FJ3301', 'FJ3302', 'FJ3305', // Falanges médias
  'FJ3192', 'FJ3189', 'FJ3190', 'FJ3191', 'FJ3195', // Falanges distais
  'FJ3372', 'FJ3376', // Sesamoides do pé direito
];

// Músculos da perna direita e pé direito que acompanham o movimento do joelho
const PEÇAS_JOELHO_MUSCULOS_MOVEIS = [
  'FJ1383', 'FJ1384', 'FJ1385', 'FJ1386', 'FJ1387', 'FJ1388', 'FJ1389', 'FJ1390', 'FJ1391',
  'FJ1393', 'FJ1396', // Flexor curto do hálux
  'FJ1394', 'FJ1397', // Gastrocnêmio direito
  'FJ1398', 'FJ1445', // Adutor do hálux
  'FJ1399', // Oponente do dedo mínimo
  'FJ1400', // Abdutor do hálux
  'FJ1406', // Extensor longo dos dedos
  'FJ1407', // Extensor curto do hálux
  'FJ1408', // Extensor longo do hálux
  'FJ1412', // Quadrado plantar
  'FJ1413', // Flexor curto dos dedos
  'FJ1414', // Flexor longo dos dedos
  'FJ1415', // Flexor longo do hálux
  'FJ1429', // Plantar
  'FJ1437', // Sóleo
];

// 3. Cotovelo - Rádio, ulna esquerdos + carpo, metacarpo e falanges esquerdas
const PEÇAS_ANTEBRACO_MAO_ESQ = [
  'FJ3277', // Rádio esquerdo
  'FJ3286', // Ulna esquerda
  'FJ3278', 'FJ3268', 'FJ3285', 'FJ3276', 'FJ3283', 'FJ3284', 'FJ3257', 'FJ3261', // Ossos do carpo esquerdo
  'FJ3240', 'FJ3243', 'FJ3246', 'FJ3249', 'FJ3252', // Metacarpais 1 a 5 esquerdos
  'FJ3318', 'FJ3313', 'FJ3316', 'FJ3317', 'FJ3314', // Falanges proximais
  'FJ3296', 'FJ3299', 'FJ3291', 'FJ3297', // Falanges médias
  'FJ3188', 'FJ3183', 'FJ3186', 'FJ3187', 'FJ3184', // Falanges distais
];

// Músculos do antebraço e mão esquerdos que acompanham a flexão do cotovelo
const PEÇAS_COTOVELO_MUSCULOS_MOVEIS = [
  'FJ1466M', 'FJ1469M', 'FJ1470M', 'FJ1472M', 'FJ1473M', 'FJ1474M', 'FJ1475M',
  'FJ1481M', 'FJ1482M', 'FJ1483M', 'FJ1484M', 'FJ1485M', 'FJ1487M', 'FJ1489M',
  'FJ1490M', 'FJ1491M', 'FJ1492M', 'FJ1493M', 'FJ1494M', 'FJ1495M', 'FJ1496M',
  'FJ1497M', 'FJ1498M', 'FJ1499M', 'FJ1501M', 'FJ1502M', 'FJ1503M', 'FJ1505M',
  'FJ1509M', 'FJ1510M', 'FJ1511M', 'FJ1514M', 'FJ1515M', 'FJ1516M', 'FJ1517M', 'FJ1518M',
];

const PEÇAS_COTOVELO_MUSCULOS_FIXOS = [
  'FJ1477M', 'FJ1478M', 'FJ1479M', 'FJ1480M', 'FJ1486M', 'FJ1512M',
];

// 4. Ombro - Membro superior esquerdo completo
const PEÇAS_OMBRO_MOVEIS = [
  'FJ3262', // Úmero esquerdo
  ...PEÇAS_ANTEBRACO_MAO_ESQ,
];

const PEÇAS_OMBRO_MUSCULOS_MOVEIS = [
  'FJ1467M', 'FJ1468M', 'FJ1513M', // Deltoide esquerdo
  'FJ1477M', 'FJ1478M', 'FJ1479M', 'FJ1480M', // Tríceps e bíceps
  'FJ1486M', 'FJ1488M', 'FJ1507M', 'FJ1512M', // Braquial, coracobraquial, redondo maior
  ...PEÇAS_COTOVELO_MUSCULOS_MOVEIS, // Todo antebraço e mão
];

// 5. Caixa torácica móvel (24 costelas + 14 cartilagens costais)
const PEÇAS_TORAX_MOVEIS = [
  'FJ3225', 'FJ3226', 'FJ3227', 'FJ3228', 'FJ3229', 'FJ3230', 'FJ3231', 'FJ3232', 'FJ3233', 'FJ3234', 'FJ3235', 'FJ3236',
  'FJ3330', 'FJ3331', 'FJ3332', 'FJ3334', 'FJ3336', 'FJ3338', 'FJ3340', 'FJ3342', 'FJ3344', 'FJ3346', 'FJ3347', 'FJ3348',
  'FJ3239', 'FJ3242', 'FJ3245', 'FJ3248', 'FJ3251', 'FJ3254', 'FJ3255',
  'FJ3333', 'FJ3335', 'FJ3337', 'FJ3339', 'FJ3341', 'FJ3343', 'FJ3345',
];

const PEÇAS_TORAX_MUSCULOS_MOVEIS = [
  'FJ1451', 'FJ1451M', // Intercostais externos
  'FJ1454', 'FJ1454M', // Intercostais íntimos
  'FJ1455', 'FJ1455M', // Intercostais internos
  'FJ1456', 'FJ1456M', // Peitoral menor
  'FJ1459', 'FJ1459M', // Serrátil anterior
  'FJ1460', 'FJ1460M', // Subclávio
  'FJ1461', 'FJ1461M', // Transverso do tórax
  'FJ1462', 'FJ1462M', // Levantadores das costelas curtos
  'FJ1463', 'FJ1463M', // Levantadores das costelas longos
];

export const ARTICULACOES: ArticulacaoConfig[] = [
  {
    id: 'atm',
    nome: 'Articulação Temporomandibular (ATM)',
    rotuloCurto: 'ATM (Mandíbula & Dentes)',
    tipoSinovial: 'Bicondilar sinovial com disco fibrocartilaginoso',
    adm: '0° a 15° (Abertura: 35-45 mm)',
    plano: 'Sagital / Transversal',
    eixo: 'Transversal bicondilar',
    movimentoRotulo: 'Depressão & Elevação (Oclusão)',
    angMin: 0.0,
    angMax: 0.24, // ~14 graus de abertura fisiológica
    freq: 1.6,
    pivot: [0.0, 1.584, 0.090], // Eixo exato dos côndilos da mandíbula
    eixoRotacao: [1, 0, 0],
    idsFixos: [
      'FJ3200', 'FJ3274', 'FJ3380', 'FJ3309', 'FJ3281', 'FJ3386', 'FJ3394', 'FJ3287', 'FJ3392', 'FJ3269', 'FJ3375', 'FJ1252',
      // Dentes superiores (fixos na maxila)
      'FJ1261', 'FJ1262', 'FJ1263', 'FJ1264', 'FJ1265', 'FJ1266', 'FJ1267',
      'FJ1275', 'FJ1276', 'FJ1277', 'FJ1278', 'FJ1279', 'FJ1280', 'FJ1281'
    ],
    idsMoveis: PEÇAS_ATM_MOVEIS,
    idsMusculosMoveis: PEÇAS_ATM_MUSCULOS_MOVEIS,
    idsMusculosFixos: PEÇAS_ATM_MUSCULOS_FIXOS,
    cameraAlvo: [0.0, 1.54, 0.14],
    cameraDistancia: 0.45,
  },
  {
    id: 'joelho',
    nome: 'Articulação do Joelho',
    rotuloCurto: 'Joelho (Gínglimo)',
    tipoSinovial: 'Sinovial bicondilar / Gínglimo modificado',
    adm: '0° a 140° (Demonstração: 0° a 45°)',
    plano: 'Sagital',
    eixo: 'Transversal bicondilar',
    movimentoRotulo: 'Flexão & Extensão',
    angMin: 0.0,
    angMax: 0.78, // ~45 graus
    freq: 1.6,
    pivot: [-0.091, 0.449, 0.081], // Côndilos femorais direitos (centro articular exato)
    eixoRotacao: [1, 0, 0], // Flexão fisiológica posterior (para trás)
    idsFixos: ['FJ3365'], // Fêmur direito
    idsMoveis: PEÇAS_JOELHO_MOVEIS,
    idsMusculosMoveis: PEÇAS_JOELHO_MUSCULOS_MOVEIS,
    cameraAlvo: [-0.072, 0.43, 0.08],
    cameraDistancia: 0.55,
  },
  {
    id: 'cotovelo',
    nome: 'Articulação do Cotovelo',
    rotuloCurto: 'Cotovelo (Úmero-Ulnar)',
    tipoSinovial: 'Gínglimo (úmero-ulnar) e trocoide',
    adm: '0° a 145° (Demonstração: 0° a 50°)',
    plano: 'Sagital',
    eixo: 'Transversal troclear',
    movimentoRotulo: 'Flexão & Extensão',
    angMin: 0.0,
    angMax: 0.87, // ~50 graus
    freq: 1.6,
    pivot: [0.23, 1.11, 0.090], // Tróclea do úmero esquerdo
    eixoRotacao: [-1, 0, 0], // Flexão fisiológica anterior (para a frente)
    idsFixos: ['FJ3262'], // Úmero esquerdo
    idsMoveis: PEÇAS_ANTEBRACO_MAO_ESQ,
    idsMusculosMoveis: PEÇAS_COTOVELO_MUSCULOS_MOVEIS,
    idsMusculosFixos: PEÇAS_COTOVELO_MUSCULOS_FIXOS,
    cameraAlvo: [0.22, 1.05, 0.08],
    cameraDistancia: 0.48,
  },
  {
    id: 'ombro',
    nome: 'Articulação do Ombro (Glenoumeral)',
    rotuloCurto: 'Ombro (Glenoumeral)',
    tipoSinovial: 'Esferoide sinovial (enartrose triaxial)',
    adm: '0° a 180° (Demonstração: 0° a 38°)',
    plano: 'Frontal',
    eixo: 'Anteroposterior',
    movimentoRotulo: 'Abdução & Adução',
    angMin: 0.0,
    angMax: 0.66, // ~38 graus
    freq: 1.4,
    pivot: [0.18, 1.38, 0.020], // Cabeça do úmero esquerdo na cavidade glenoide
    eixoRotacao: [0, 0, 1],
    idsFixos: ['FJ3279', 'FJ3237', 'FJ3178'], // Escápula, clavícula e esterno
    idsMoveis: PEÇAS_OMBRO_MOVEIS,
    idsMusculosMoveis: PEÇAS_OMBRO_MUSCULOS_MOVEIS,
    cameraAlvo: [0.18, 1.30, 0.06],
    cameraDistancia: 0.65,
  },
  {
    id: 'torax_respiracao',
    nome: 'Caixa Torácica & Pulmões (Respiração)',
    rotuloCurto: 'Tórax (Inspiração & Expiração)',
    tipoSinovial: 'Articulações costovertebrais e esternocostais',
    adm: 'Expansão de 3 a 5 cm de perímetro torácico',
    plano: 'Sagital & Transversal',
    eixo: 'Braço de bomba e alça de balde',
    movimentoRotulo: 'Inspiração & Expiração',
    angMin: 0.0,
    angMax: 0.075, // Elevação costal fisiológica
    freq: 1.2,
    pivot: [0.0, 1.25, 0.02],
    eixoRotacao: [1, 0, 0],
    idsFixos: ['FJ3178', 'FJ3290', 'FJ3153'], // Esterno e vértebras torácicas
    idsMoveis: PEÇAS_TORAX_MOVEIS,
    idsMusculosMoveis: PEÇAS_TORAX_MUSCULOS_MOVEIS,
    cameraAlvo: [0.0, 1.25, 0.12],
    cameraDistancia: 0.75,
  },
];

export interface ControladorBiomecanicaConfig {
  containerPai: HTMLElement;
  modelos: GerenciadorModelosNormalizados;
  camera: GerenciadorCamera;
  onSolicitarRender: (frames: number) => void;
  onEstadoMudou?: (ativo: boolean) => void;
}

export class ControladorBiomecanica {
  private config: ControladorBiomecanicaConfig;
  private containerUI: HTMLElement;
  private containerPill: HTMLElement;
  private btnAbrirTopo: HTMLButtonElement;
  private ativo = false;
  private minimizado = false;
  private modoEsqueletoCompleto = true;
  private articulacaoAtual: ArticulacaoConfig = ARTICULACOES[0];
  private animando = true;

  // Estado das camadas no contexto anatômico
  private camadaMusculosReferencia = false;

  // Estado de visibilidade prévia do usuário (evita ligar todas as peças e restaurar gênero incorreto)
  private visibilidadeAnterior = new Map<THREE.Mesh, boolean>();
  private opacidadeMuscularAnterior = 1.0;

  // Estado Three.js da articulação
  private grupoPivo: THREE.Group | null = null;
  private malhasMoveis: THREE.Mesh[] = [];
  private paisOriginais = new Map<THREE.Mesh, THREE.Object3D>();
  private posOriginais = new Map<THREE.Mesh, THREE.Vector3>();
  private rotOriginais = new Map<THREE.Mesh, THREE.Euler>();

  // Elementos do painel principal
  private elNomeTopo!: HTMLElement;
  private elAngulo!: HTMLElement;
  private elBarraProgresso!: HTMLElement;
  private elAdm!: HTMLElement;
  private elPlano!: HTMLElement;
  private elTipo!: HTMLElement;
  private btnPlay!: HTMLButtonElement;
  private btnContextoCompleto!: HTMLButtonElement;
  private btnContextoIsolado!: HTMLButtonElement;
  private btnMusculosRef!: HTMLButtonElement;

  // Elementos do pill flutuante minimizado
  private pillNome!: HTMLElement;
  private pillAngulo!: HTMLElement;
  private pillBtnPlay!: HTMLButtonElement;

  constructor(config: ControladorBiomecanicaConfig) {
    this.config = config;

    // 1. Botão flutuante na barra esquerda (ícone cinemático)
    this.btnAbrirTopo = document.createElement('button');
    this.btnAbrirTopo.id = 'btn-articulacao-topo';
    this.btnAbrirTopo.className = 'btn-controle-flutuante btn-articulacao-topo';
    this.btnAbrirTopo.title = 'Biomecânica e Movimento Articular 3D';
    this.btnAbrirTopo.setAttribute('aria-label', 'Biomecânica e Movimento Articular 3D');
    this.btnAbrirTopo.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="6" cy="18" r="3"></circle>
        <circle cx="12" cy="6" r="3"></circle>
        <circle cx="18" cy="18" r="3"></circle>
        <path d="m8.5 16 2-7.5 4.5 7.5"></path>
      </svg>
    `;
    this.btnAbrirTopo.addEventListener('click', () => {
      if (this.ativo) {
        this.desativar();
      } else {
        void this.ativar();
      }
    });

    // 2. Painel flutuante de controle refinado (Tema Ciano / Deep Navy)
    this.containerUI = document.createElement('div');
    this.containerUI.id = 'painel-biomecanica';
    this.containerUI.className = 'painel-biomecanica oculta';
    this.containerUI.innerHTML = `
      <div class="biomecanica-topo">
        <div class="biomecanica-tag">
          <div class="biomecanica-tag-icon">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="6" cy="18" r="3"></circle>
              <circle cx="12" cy="6" r="3"></circle>
              <circle cx="18" cy="18" r="3"></circle>
              <path d="m8.5 16 2-7.5 4.5 7.5"></path>
            </svg>
          </div>
          <div class="biomecanica-tag-textos">
            <span class="biomecanica-titulo">BIOMECÂNICA ARTICULAR</span>
            <span class="biomecanica-subtitulo" id="bio-art-nome-topo">${ARTICULACOES[0].rotuloCurto}</span>
          </div>
        </div>
        <div class="biomecanica-topo-acoes">
          <button type="button" class="btn-minimizar-biomecanica" id="btn-minimizar-biomecanica" title="Recolher painel" aria-label="Recolher painel">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="m6 9 6 6 6-6"/>
            </svg>
          </button>
          <button type="button" class="btn-fechar-biomecanica" id="btn-fechar-biomecanica" title="Fechar" aria-label="Fechar">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
      </div>

      <!-- Abas de Articulações em Pílulas Modernas -->
      <div class="biomecanica-abas" role="tablist">
        ${ARTICULACOES.map((art, idx) => `
          <button type="button" class="btn-art-tab ${idx === 0 ? 'ativo' : ''}" data-id="${art.id}">
            <span>${art.rotuloCurto.split(' ')[0]}</span>
          </button>
        `).join('')}
      </div>

      <!-- Card Central de Telemetria e Ângulo Dinâmico -->
      <div class="bio-card-telemetria">
        <div class="bio-telemetria-topo">
          <div class="bio-rotulo-com-pulso">
            <span class="bio-pulso-dot"></span>
            <span class="bio-metrica-rotulo">ÂNGULO INSTANTÂNEO</span>
          </div>
          <span class="bio-metrica-valor-graus" id="bio-angulo">0.0°</span>
        </div>
        <!-- Barra de progresso dinâmica em tempo real -->
        <div class="bio-progresso-trilho">
          <div class="bio-progresso-barra" id="bio-progresso-barra" style="width: 0%"></div>
        </div>
      </div>

      <!-- Grid de Informações Biomecânicas (Cards Clínicos) -->
      <div class="bio-grid-metricas">
        <div class="bio-mini-card">
          <span class="bio-mini-rotulo">AMPLITUDE (ADM)</span>
          <span class="bio-mini-valor" id="bio-adm">${ARTICULACOES[0].adm}</span>
        </div>
        <div class="bio-mini-card">
          <span class="bio-mini-rotulo">PLANO & MOVIMENTO</span>
          <span class="bio-mini-valor" id="bio-plano">${ARTICULACOES[0].plano} • ${ARTICULACOES[0].movimentoRotulo}</span>
        </div>
        <div class="bio-mini-card bio-mini-card-span">
          <span class="bio-mini-rotulo">CLASSIFICAÇÃO SINOVIAL</span>
          <span class="bio-mini-valor bio-sinovial" id="bio-tipo">${ARTICULACOES[0].tipoSinovial}</span>
        </div>
      </div>

      <!-- Seletores de Configuração (Modo e Referência Muscular) -->
      <div class="bio-seletores-linha">
        <div class="bio-grupo-segmented">
          <button type="button" class="btn-modo-contexto ativo" id="btn-contexto-completo" title="Exibir esqueleto completo do corpo">
            <span>Esqueleto</span>
          </button>
          <button type="button" class="btn-modo-contexto" id="btn-contexto-isolado" title="Isolar os ossos da articulação com zoom clínico">
            <span>Isolado</span>
          </button>
        </div>
        <button type="button" class="btn-camada-bio" id="btn-cam-musculos-ref" title="Músculos em transparência acompanhando dinamicamente o movimento">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <path d="M4 14c2-6 8-8 16-6 1 4-1 10-5 12-5 3-10 1-11-6z"/>
          </svg>
          <span>Músculos Dinâmicos</span>
        </button>
      </div>

      <!-- Controles de Reprodução Rodapé -->
      <div class="biomecanica-controles-rodape">
        <button type="button" class="btn-bio-acao btn-bio-play" id="btn-bio-play">
          <svg class="icone-btn-play" width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
            <rect x="6" y="4" width="4" height="16" rx="1"></rect>
            <rect x="14" y="4" width="4" height="16" rx="1"></rect>
          </svg>
          <span class="texto-play">Pausar</span>
        </button>
        <button type="button" class="btn-bio-acao btn-bio-reset" id="btn-bio-reset">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
            <path d="M3 3v5h5"/>
          </svg>
          <span>Posição Neutra (0°)</span>
        </button>
      </div>
    `;

    // 3. Pill flutuante minimizado
    this.containerPill = document.createElement('div');
    this.containerPill.id = 'pill-biomecanica';
    this.containerPill.className = 'pill-biomecanica oculta';
    this.containerPill.innerHTML = `
      <div class="pill-drag-icon">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#22d3ee" stroke-width="2.5">
          <circle cx="6" cy="18" r="3"></circle><circle cx="12" cy="6" r="3"></circle><circle cx="18" cy="18" r="3"></circle>
        </svg>
      </div>
      <div class="pill-info-bloco">
        <span class="pill-art-nome" id="pill-art-nome">${ARTICULACOES[0].rotuloCurto.split(' ')[0]}</span>
        <span class="pill-art-angulo" id="pill-art-angulo">0.0°</span>
      </div>
      <button type="button" class="pill-btn-play" id="pill-btn-play" title="Pausar / Retomar">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
          <rect x="6" y="4" width="4" height="16" rx="1"></rect><rect x="14" y="4" width="4" height="16" rx="1"></rect>
        </svg>
      </button>
      <button type="button" class="pill-btn-expandir" id="pill-btn-expandir" title="Expandir painel">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <path d="m18 15-6-6-6 6"/>
        </svg>
      </button>
      <button type="button" class="pill-btn-fechar" id="pill-btn-fechar" title="Fechar biomecânica">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    `;

    this.config.containerPai.appendChild(this.btnAbrirTopo);
    this.config.containerPai.appendChild(this.containerUI);
    this.config.containerPai.appendChild(this.containerPill);

    // Mapear referências DOM
    this.elNomeTopo = this.containerUI.querySelector('#bio-art-nome-topo')!;
    this.elAngulo = this.containerUI.querySelector('#bio-angulo')!;
    this.elBarraProgresso = this.containerUI.querySelector('#bio-progresso-barra')!;
    this.elAdm = this.containerUI.querySelector('#bio-adm')!;
    this.elPlano = this.containerUI.querySelector('#bio-plano')!;
    this.elTipo = this.containerUI.querySelector('#bio-tipo')!;
    this.btnPlay = this.containerUI.querySelector('#btn-bio-play')!;
    this.btnContextoCompleto = this.containerUI.querySelector('#btn-contexto-completo')!;
    this.btnContextoIsolado = this.containerUI.querySelector('#btn-contexto-isolado')!;
    this.btnMusculosRef = this.containerUI.querySelector('#btn-cam-musculos-ref')!;

    this.pillNome = this.containerPill.querySelector('#pill-art-nome')!;
    this.pillAngulo = this.containerPill.querySelector('#pill-art-angulo')!;
    this.pillBtnPlay = this.containerPill.querySelector('#pill-btn-play')!;

    this.registrarEventos();
  }

  private registrarEventos(): void {
    this.containerUI.querySelector('#btn-fechar-biomecanica')?.addEventListener('click', () => {
      this.desativar();
    });

    this.containerUI.querySelector('#btn-minimizar-biomecanica')?.addEventListener('click', () => {
      this.minimizar();
    });

    this.containerPill.querySelector('#pill-btn-expandir')?.addEventListener('click', () => {
      this.expandir();
    });

    this.containerPill.querySelector('#pill-btn-fechar')?.addEventListener('click', () => {
      this.desativar();
    });

    this.btnContextoCompleto.addEventListener('click', () => {
      if (this.modoEsqueletoCompleto) return;
      this.modoEsqueletoCompleto = true;
      this.btnContextoCompleto.classList.add('ativo');
      this.btnContextoIsolado.classList.remove('ativo');
      this.aplicarVisibilidadeCena();
    });

    this.btnContextoIsolado.addEventListener('click', () => {
      if (!this.modoEsqueletoCompleto) return;
      this.modoEsqueletoCompleto = false;
      this.btnContextoIsolado.classList.add('ativo');
      this.btnContextoCompleto.classList.remove('ativo');
      this.aplicarVisibilidadeCena();
    });

    this.btnMusculosRef.addEventListener('click', async () => {
      this.camadaMusculosReferencia = !this.camadaMusculosReferencia;
      this.btnMusculosRef.classList.toggle('ativa', this.camadaMusculosReferencia);
      if (this.camadaMusculosReferencia) {
        await this.config.modelos.carregarSistema('muscular');
        this.config.modelos.definirOpacidadeSistema('muscular', 0.65);
      }
      this.sincronizarMusculosArticulacao();
      this.aplicarVisibilidadeCena();
      this.config.onSolicitarRender(45);
    });

    const tabs = this.containerUI.querySelectorAll('.btn-art-tab');
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const id = tab.getAttribute('data-id');
        const art = ARTICULACOES.find((a) => a.id === id);
        if (art && art.id !== this.articulacaoAtual.id) {
          tabs.forEach((t) => t.classList.toggle('ativo', t === tab));
          void this.selecionarArticulacao(art);
        }
      });
    });

    this.btnPlay.addEventListener('click', () => {
      this.alternarPlayPause();
    });

    this.pillBtnPlay.addEventListener('click', () => {
      this.alternarPlayPause();
    });

    this.containerUI.querySelector('#btn-bio-reset')?.addEventListener('click', () => {
      this.animando = false;
      this.atualizarIconesPlay();
      if (this.grupoPivo) {
        this.grupoPivo.rotation.set(0, 0, 0);
      }
      this.config.modelos.resetarPulmoesRespiracao();
      if (this.elAngulo) this.elAngulo.textContent = '0.0°';
      if (this.pillAngulo) this.pillAngulo.textContent = '0.0°';
      if (this.elBarraProgresso) this.elBarraProgresso.style.width = '0%';
      this.config.onSolicitarRender(15);
    });
  }

  private alternarPlayPause(): void {
    this.animando = !this.animando;
    this.atualizarIconesPlay();
    this.config.onSolicitarRender(30);
  }

  private atualizarIconesPlay(): void {
    const texto = this.btnPlay.querySelector('.texto-play');
    if (texto) texto.textContent = this.animando ? 'Pausar' : 'Continuar';

    const iconePlaySvg = `<polygon points="5 3 19 12 5 21 5 3"></polygon>`;
    const iconePauseSvg = `<rect x="6" y="4" width="4" height="16" rx="1"></rect><rect x="14" y="4" width="4" height="16" rx="1"></rect>`;

    const iconePrincipal = this.btnPlay.querySelector('svg');
    if (iconePrincipal) iconePrincipal.innerHTML = this.animando ? iconePauseSvg : iconePlaySvg;

    const iconePill = this.pillBtnPlay.querySelector('svg');
    if (iconePill) iconePill.innerHTML = this.animando ? iconePauseSvg : iconePlaySvg;
  }

  public minimizar(): void {
    this.minimizado = true;
    this.containerUI.classList.add('oculta');
    this.containerPill.classList.remove('oculta');
  }

  public expandir(): void {
    this.minimizado = false;
    this.containerPill.classList.add('oculta');
    this.containerUI.classList.remove('oculta');
  }

  public estaAtivo(): boolean {
    return this.ativo;
  }

  public async ativar(): Promise<void> {
    if (this.ativo) {
      this.minimizado = false;
      this.containerUI.classList.remove('oculta');
      this.containerPill.classList.add('oculta');
      return;
    }
    this.ativo = true;
    this.minimizado = window.innerWidth <= 640;
    this.btnAbrirTopo.classList.add('ativo');
    if (this.minimizado) {
      this.containerPill.classList.remove('oculta');
      this.containerUI.classList.add('oculta');
    } else {
      this.containerUI.classList.remove('oculta');
      this.containerPill.classList.add('oculta');
    }
    this.config.onEstadoMudou?.(true);

    // Salva o estado exato dos sistemas, peças e opacidade muscular que o usuário tinha na tela antes de entrar
    this.visibilidadeAnterior.clear();
    this.opacidadeMuscularAnterior = this.config.modelos.obterOpacidadeSistema('muscular');
    for (const m of this.config.modelos.obterTodasMalhas()) {
      this.visibilidadeAnterior.set(m, m.visible);
    }

    await this.config.modelos.carregarSistema('skeletal');
    await this.prepararArticulacao(this.articulacaoAtual);
  }

  public desativar(): void {
    if (!this.ativo) return;
    this.restaurarMalhasArticulares();
    this.config.modelos.resetarPulmoesRespiracao();

    this.ativo = false;
    this.minimizado = false;
    this.btnAbrirTopo.classList.remove('ativo');
    this.containerUI.classList.add('oculta');
    this.containerPill.classList.add('oculta');

    // Restaura fielmente TODAS as malhas (incluindo sistemas carregados durante a biomecânica, que voltam ocultos)
    if (this.visibilidadeAnterior.size > 0) {
      for (const m of this.config.modelos.obterTodasMalhas()) {
        m.visible = this.visibilidadeAnterior.get(m) ?? false;
      }
      this.visibilidadeAnterior.clear();
    } else {
      for (const m of this.config.modelos.obterTodasMalhas()) {
        const sis = m.userData.sistema;
        m.visible = sis === 'skeletal' || sis === 'muscular';
      }
    }
    // Aplica exclusividade de sexo estrita (remove mamas femininas se o corpo for masculino)
    this.config.modelos.definirOpacidadeSistema('muscular', this.opacidadeMuscularAnterior);
    this.config.modelos.aplicarExclusividadeSexo();
    this.config.onEstadoMudou?.(false);
    this.config.camera.focarCorpoInteiro(0.55);
    this.config.onSolicitarRender(45);
  }

  public async selecionarArticulacao(art: ArticulacaoConfig): Promise<void> {
    this.restaurarMalhasArticulares();
    this.config.modelos.resetarPulmoesRespiracao();
    this.articulacaoAtual = art;
    if (this.elAdm) this.elAdm.textContent = art.adm;
    if (this.elPlano) this.elPlano.textContent = `${art.plano} • ${art.movimentoRotulo}`;
    if (this.elTipo) this.elTipo.textContent = art.tipoSinovial;
    if (this.elNomeTopo) this.elNomeTopo.textContent = art.rotuloCurto;
    if (this.pillNome) this.pillNome.textContent = art.rotuloCurto.split(' ')[0];

    await this.prepararArticulacao(art);
  }

  private aplicarVisibilidadeCena(): void {
    const art = this.articulacaoAtual;
    const idsEsqueletoArt = [...art.idsFixos, ...art.idsMoveis];
    const idsMusculosArt = [...(art.idsMusculosMoveis || []), ...(art.idsMusculosFixos || [])];
    const malhasFoco: THREE.Mesh[] = [];

    for (const m of this.config.modelos.obterTodasMalhas()) {
      const id = m.name || m.userData.id;
      const sistema = m.userData.sistema;
      const lado = m.userData.lado;
      const regiao = m.userData.regiao;

      // Ocultar membro contralateral em articulações unilaterais para eliminar sobreposição visual
      let ocultarContralateral = false;
      if (art.id === 'joelho' && lado === 'esquerdo' && (regiao === 'membros_inferiores' || regiao === 'pelve_membros_inferiores')) {
        ocultarContralateral = true;
      } else if ((art.id === 'cotovelo' || art.id === 'ombro') && lado === 'direito' && regiao === 'membro_superior_direito') {
        ocultarContralateral = true;
      }

      if (ocultarContralateral) {
        m.visible = false;
        continue;
      }

      let visivel = false;

      if (sistema === 'skeletal') {
        visivel = this.modoEsqueletoCompleto ? true : idsEsqueletoArt.includes(id);
      } else if (sistema === 'muscular') {
        visivel = this.camadaMusculosReferencia && idsMusculosArt.includes(id);
      } else if (art.id === 'torax_respiracao' && (sistema === 'respiratory' || id.includes('lung') || id === 'trachea')) {
        visivel = id !== 'pleura';
      }

      m.visible = visivel;

      if (visivel && idsEsqueletoArt.includes(id)) {
        malhasFoco.push(m);
      }
    }

    if (malhasFoco.length > 0) {
      this.config.camera.enquadrarMalhas(malhasFoco, this.modoEsqueletoCompleto ? 0.45 : 0.55);
    }
    this.config.onSolicitarRender(45);
  }

  private sincronizarMusculosArticulacao(): void {
    if (!this.grupoPivo) return;
    const art = this.articulacaoAtual;
    const idsMusculos = art.idsMusculosMoveis || [];

    // Preservar rotação atual e neutralizar temporariamente para anexar malhas em repouso
    const rotAtual = this.grupoPivo.rotation.clone();
    this.grupoPivo.rotation.set(0, 0, 0);
    this.grupoPivo.updateMatrixWorld(true);

    if (this.camadaMusculosReferencia) {
      // Anexar músculos móveis ao grupo articulado móvel
      for (const id of idsMusculos) {
        const mesh = this.config.modelos.obterPeca(id);
        if (mesh && !this.malhasMoveis.includes(mesh)) {
          this.paisOriginais.set(mesh, mesh.parent || this.config.modelos.cenaRaiz);
          this.posOriginais.set(mesh, mesh.position.clone());
          this.rotOriginais.set(mesh, mesh.rotation.clone());

          this.grupoPivo.attach(mesh);
          this.malhasMoveis.push(mesh);
        }
      }
    } else {
      // Desanexar músculos e devolver para seus nós originais em repouso
      const musculosRemover: THREE.Mesh[] = [];
      for (const mesh of this.malhasMoveis) {
        if (mesh.userData.sistema === 'muscular') {
          const paiOriginal = this.paisOriginais.get(mesh) || this.config.modelos.cenaRaiz;
          paiOriginal.attach(mesh);

          const pos = this.posOriginais.get(mesh);
          if (pos) mesh.position.copy(pos);

          const rot = this.rotOriginais.get(mesh);
          if (rot) mesh.rotation.copy(rot);

          musculosRemover.push(mesh);
        }
      }
      this.malhasMoveis = this.malhasMoveis.filter((m) => !musculosRemover.includes(m));
    }

    // Restaurar a rotação calculada da articulação
    this.grupoPivo.rotation.copy(rotAtual);
    this.grupoPivo.updateMatrixWorld(true);
  }

  private async prepararArticulacao(art: ArticulacaoConfig): Promise<void> {
    if (this.camadaMusculosReferencia) {
      await this.config.modelos.carregarSistema('muscular');
    }

    this.aplicarVisibilidadeCena();

    const cenaRaiz = this.config.modelos.cenaRaiz;
    this.grupoPivo = new THREE.Group();
    this.grupoPivo.name = `pivo_articulacao_${art.id}`;
    this.grupoPivo.position.set(art.pivot[0], art.pivot[1], art.pivot[2]);
    cenaRaiz.add(this.grupoPivo);

    this.malhasMoveis = [];
    for (const id of art.idsMoveis) {
      const mesh = this.config.modelos.obterPeca(id);
      if (mesh) {
        this.paisOriginais.set(mesh, mesh.parent || cenaRaiz);
        this.posOriginais.set(mesh, mesh.position.clone());
        this.rotOriginais.set(mesh, mesh.rotation.clone());

        this.grupoPivo.attach(mesh);
        this.malhasMoveis.push(mesh);
      }
    }

    // Sincronizar musculatura dinâmica (se a referência muscular estiver ativa)
    this.sincronizarMusculosArticulacao();

    this.animando = true;
    this.atualizarIconesPlay();
    if (this.pillNome) this.pillNome.textContent = art.rotuloCurto.split(' ')[0];
    if (this.elNomeTopo) this.elNomeTopo.textContent = art.rotuloCurto;
    this.config.onSolicitarRender(60);
  }

  private restaurarMalhasArticulares(): void {
    if (!this.grupoPivo) return;

    this.grupoPivo.rotation.set(0, 0, 0);
    this.grupoPivo.updateMatrixWorld(true);

    for (const mesh of this.malhasMoveis) {
      const paiOriginal = this.paisOriginais.get(mesh) || this.config.modelos.cenaRaiz;
      paiOriginal.attach(mesh);

      const pos = this.posOriginais.get(mesh);
      if (pos) mesh.position.copy(pos);

      const rot = this.rotOriginais.get(mesh);
      if (rot) mesh.rotation.copy(rot);
    }

    this.grupoPivo.removeFromParent();
    this.grupoPivo = null;
    this.malhasMoveis = [];
    this.paisOriginais.clear();
    this.posOriginais.clear();
    this.rotOriginais.clear();
  }

  public atualizar(tempoTotal: number): boolean {
    if (!this.ativo || !this.animando || !this.grupoPivo) return false;

    const art = this.articulacaoAtual;
    const fator = (1 - Math.cos(tempoTotal * art.freq)) * 0.5;
    const anguloRad = art.angMin + fator * (art.angMax - art.angMin);
    const anguloGraus = (anguloRad * 180) / Math.PI;

    this.grupoPivo.rotation.set(
      anguloRad * art.eixoRotacao[0],
      anguloRad * art.eixoRotacao[1],
      anguloRad * art.eixoRotacao[2]
    );

    if (art.id === 'torax_respiracao') {
      this.config.modelos.escalarPulmoesRespiracao(fator);
    }

    const txtAngulo = `${anguloGraus.toFixed(1)}°`;
    if (this.elAngulo) this.elAngulo.textContent = txtAngulo;
    if (this.pillAngulo) this.pillAngulo.textContent = txtAngulo;
    if (this.elBarraProgresso) {
      this.elBarraProgresso.style.width = `${Math.min(100, Math.max(0, fator * 100)).toFixed(1)}%`;
    }
    return true;
  }
}
