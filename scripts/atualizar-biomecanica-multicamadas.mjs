import fs from 'fs';

const biomecanicaTs = `// ============================================================================
// src/anatomy/biomechanics.ts
// Módulo de Biomecânica e Movimento Articular Multicamadas (Cinemática Fisiológica 3D).
// Demonstração anatômica com esqueleto, musculatura dinâmica, inervação periférica
// e respiração torácica integrada com expansão volumétrica pulmonar sincronizada.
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
  idsMusculosMoveis?: string[];
  idsNervosMoveis?: string[];
  idsOrgaosMoveis?: string[];
  cameraAlvo: [number, number, number];
  cameraDistancia: number;
}

export const ARTICULACOES: ArticulacaoConfig[] = [
  {
    id: 'atm',
    nome: 'Articulação Temporomandibular (ATM)',
    rotuloCurto: 'ATM (Mandíbula & Crânio)',
    tipoSinovial: 'Bicondilar sinovial com disco fibrocartilaginoso',
    adm: '0° a 16° (Abertura: 35-45 mm)',
    plano: 'Sagital / Transversal',
    eixo: 'Transversal bicondilar',
    movimentoRotulo: 'Depressão & Elevação (Oclusão)',
    angMin: 0.0,
    angMax: 0.26, // ~15 graus
    freq: 1.8,
    pivot: [0.0, 1.58, 0.10],
    eixoRotacao: [1, 0, 0],
    idsFixos: [
      'FJ3200', // Osso frontal
      'FJ3274', 'FJ3380', // Parietais
      'FJ3309', // Occipital
      'FJ3281', 'FJ3386', // Temporais
      'FJ3394', // Esfenoide
      'FJ3287', 'FJ3392', // Zigomáticos
      'FJ3269', 'FJ3375', // Maxilas
      'FJ1252', // Gingiva e dentes superiores
    ],
    idsMoveis: [
      'FJ3289', // Mandíbula
      'FJ1253', 'FJ1254', 'FJ1255', 'FJ1256', 'FJ1257', 'FJ1258', 'FJ1259', 'FJ1260' // Arcada dentária inferior
    ],
    idsMusculosMoveis: [
      'FJ1294', 'FJ1295', 'FJ1304', 'FJ1306', 'FJ1308', 'FJ1322', 'FJ1323',
      'FJ1345', 'FJ1346', 'FJ1355', 'FJ1357', 'FJ1359', 'FJ1555', 'FJ1556'
    ],
    idsNervosMoveis: [
      'mandibular_nerve_l', 'mandibular_nerve_r', 'inferior_alveolar_nerve_l', 'inferior_alveolar_nerve_r'
    ],
    cameraAlvo: [0.0, 1.54, 0.14],
    cameraDistancia: 0.45,
  },
  {
    id: 'joelho',
    nome: 'Articulação do Joelho',
    rotuloCurto: 'Joelho (Gínglimo)',
    tipoSinovial: 'Sinovial bicondilar / Gínglimo modificado',
    adm: '0° a 140° (Demonstração: 0° a 48°)',
    plano: 'Sagital',
    eixo: 'Transversal bicondilar',
    movimentoRotulo: 'Flexão & Extensão',
    angMin: 0.0,
    angMax: 0.84, // ~48 graus
    freq: 1.8,
    pivot: [-0.072, 0.449, 0.08],
    eixoRotacao: [-1, 0, 0],
    idsFixos: ['FJ3365'], // Fêmur direito
    idsMoveis: ['FJ3387', 'FJ3366', 'FJ3381'], // Tíbia, fíbula e patela direitas
    idsMusculosMoveis: [
      'FJ1383', 'FJ1384', 'FJ1385', 'FJ1386', 'FJ1387', 'FJ1388', 'FJ1389', 'FJ1390', 'FJ1391',
      'FJ1393', 'FJ1394', 'FJ1396', 'FJ1397', 'FJ1398', 'FJ1399', 'FJ1400', 'FJ1406', 'FJ1407',
      'FJ1408', 'FJ1412', 'FJ1413', 'FJ1414', 'FJ1415', 'FJ1437', 'FJ1445', 'FJ1446', 'FJ1448',
      'FJ1449', 'FJ1450', 'FJ1452', 'FJ1453'
    ],
    idsNervosMoveis: [
      'tibial_nerve_r', 'lateral_plantar_nerve_r', 'medial_plantar_nerve_r', 'sural_nerve_r',
      'common_fibular_nerve_r', 'superficial_fibular_nerve_r', 'deep_fibular_nerve_r'
    ],
    cameraAlvo: [-0.072, 0.43, 0.08],
    cameraDistancia: 0.55,
  },
  {
    id: 'cotovelo',
    nome: 'Articulação do Cotovelo',
    rotuloCurto: 'Cotovelo (Úmero-Ulnar)',
    tipoSinovial: 'Gínglimo (úmero-ulnar) e trocoide',
    adm: '0° a 145° (Demonstração: 0° a 52°)',
    plano: 'Sagital',
    eixo: 'Transversal troclear',
    movimentoRotulo: 'Flexão & Extensão',
    angMin: 0.0,
    angMax: 0.91, // ~52 graus
    freq: 1.8,
    pivot: [0.22, 1.11, 0.08],
    eixoRotacao: [1, 0, 0],
    idsFixos: ['FJ3262'], // Úmero esquerdo
    idsMoveis: ['FJ3277', 'FJ3286'], // Rádio e ulna esquerdos
    idsMusculosMoveis: [
      'FJ1406M', 'FJ1413M', 'FJ1414M', 'FJ1466M', 'FJ1469M', 'FJ1470M', 'FJ1472M', 'FJ1473M',
      'FJ1474M', 'FJ1475M', 'FJ1481M', 'FJ1482M', 'FJ1483M', 'FJ1484M', 'FJ1485M', 'FJ1487M',
      'FJ1489M', 'FJ1490M', 'FJ1491M', 'FJ1492M', 'FJ1493M', 'FJ1494M', 'FJ1495M', 'FJ1496M'
    ],
    idsNervosMoveis: [
      'radial_nerve_l', 'superficial_branch_of_radial_nerve_l', 'median_nerve_l', 'ulnar_nerve_l'
    ],
    cameraAlvo: [0.22, 1.05, 0.08],
    cameraDistancia: 0.48,
  },
  {
    id: 'ombro',
    nome: 'Articulação do Ombro (Glenoumeral)',
    rotuloCurto: 'Ombro (Glenoumeral)',
    tipoSinovial: 'Esferoide sinovial (enartrose triaxial)',
    adm: '0° a 180° (Demonstração: 0° a 45°)',
    plano: 'Frontal',
    eixo: 'Anteroposterior',
    movimentoRotulo: 'Abdução & Adução',
    angMin: 0.0,
    angMax: 0.78, // ~45 graus
    freq: 1.5,
    pivot: [0.18, 1.38, 0.02],
    eixoRotacao: [0, 0, 1],
    idsFixos: ['FJ3279', 'FJ3237', 'FJ3178'], // Escápula, clavícula e esterno
    idsMoveis: ['FJ3262', 'FJ3277', 'FJ3286'], // Úmero, rádio e ulna esquerdos
    idsMusculosMoveis: [
      'FJ1400M', 'FJ1401M', 'FJ1403M', 'FJ1404M', 'FJ1487M', 'FJ1406M', 'FJ1413M', 'FJ1414M',
      'FJ1472M', 'FJ1473M', 'FJ1474M', 'FJ1475M', 'FJ1489M', 'FJ1490M'
    ],
    idsNervosMoveis: [
      'radial_nerve_l', 'median_nerve_l', 'ulnar_nerve_l', 'musculocutaneous_nerve_l', 'axillary_nerve_l'
    ],
    cameraAlvo: [0.18, 1.30, 0.06],
    cameraDistancia: 0.65,
  },
  {
    id: 'torax_respiracao',
    nome: 'Caixa Torácica & Pulmões (Respiração)',
    rotuloCurto: 'Tórax (Expansão & Pulmões)',
    tipoSinovial: 'Articulações costovertebrais, esternocostais e ventilação pulmonar',
    adm: 'Expansão de 3 a 5 cm de perímetro',
    plano: 'Sagital & Transversal',
    eixo: 'Braço de bomba e alça de balde',
    movimentoRotulo: 'Inspiração & Expiração',
    angMin: 0.0,
    angMax: 0.09, // expansão angular fisiológica
    freq: 1.2,
    pivot: [0.0, 1.25, 0.02],
    eixoRotacao: [1, 0, 0],
    idsFixos: ['FJ3178', 'FJ3290', 'FJ3153'],
    idsMoveis: [
      'FJ3225', 'FJ3226', 'FJ3227', 'FJ3228', 'FJ3229', 'FJ3230', 'FJ3231', 'FJ3232', 'FJ3233', 'FJ3234', 'FJ3235', 'FJ3236',
      'FJ3330', 'FJ3331', 'FJ3332', 'FJ3334', 'FJ3336', 'FJ3338', 'FJ3340', 'FJ3342', 'FJ3344', 'FJ3346', 'FJ3347', 'FJ3348'
    ],
    idsMusculosMoveis: [
      'FJ1482', 'FJ1483', 'FJ1484', 'FJ1485', 'FJ1486', 'FJ1487', 'FJ1488', 'FJ1489', 'FJ1490', 'FJ1491'
    ],
    idsNervosMoveis: [
      'vagus_nerve_x_l', 'vagus_nerve_x_r'
    ],
    idsOrgaosMoveis: [
      'superior_lobe_of_right_lung', 'middle_lobe_of_right_lung', 'inferior_lobe_of_right_lung',
      'superior_lobe_of_left_lung', 'inferior_lobe_of_left_lung', 'pleura', 'trachea',
      'right_main_bronchus', 'left_main_bronchus'
    ],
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

  // Estado das camadas no movimento
  private camadaEsqueletoAtiva = true;
  private camadaMusculosAtiva = false;
  private camadaNervosAtiva = false;
  private camadaOrgaosAtiva = false; // Pulmões / Vias Aéreas

  // Estado Three.js da articulação
  private grupoPivo: THREE.Group | null = null;
  private malhasMoveis: THREE.Mesh[] = [];
  private paisOriginais = new Map<THREE.Mesh, THREE.Object3D>();
  private posOriginais = new Map<THREE.Mesh, THREE.Vector3>();
  private rotOriginais = new Map<THREE.Mesh, THREE.Euler>();

  // Elementos do painel principal
  private elAngulo!: HTMLElement;
  private elAdm!: HTMLElement;
  private elPlano!: HTMLElement;
  private elTipo!: HTMLElement;
  private btnPlay!: HTMLButtonElement;
  private btnContextoCompleto!: HTMLButtonElement;
  private btnContextoIsolado!: HTMLButtonElement;

  // Botões de Camadas
  private btnCamadaEsqueleto!: HTMLButtonElement;
  private btnCamadaMusculos!: HTMLButtonElement;
  private btnCamadaNervos!: HTMLButtonElement;
  private btnCamadaOrgaos!: HTMLButtonElement;

  // Elementos do pill flutuante minimizado
  private pillNome!: HTMLElement;
  private pillAngulo!: HTMLElement;
  private pillBtnPlay!: HTMLButtonElement;

  constructor(config: ControladorBiomecanicaConfig) {
    this.config = config;

    // 1. Botão flutuante na barra esquerda (ícone cinemático SVG puro)
    this.btnAbrirTopo = document.createElement('button');
    this.btnAbrirTopo.id = 'btn-articulacao-topo';
    this.btnAbrirTopo.className = 'btn-controle-flutuante btn-articulacao-topo';
    this.btnAbrirTopo.title = 'Biomecânica e Movimento Articular 3D';
    this.btnAbrirTopo.setAttribute('aria-label', 'Biomecânica e Movimento Articular 3D');
    this.btnAbrirTopo.innerHTML = \`
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="6" cy="18" r="3"></circle>
        <circle cx="12" cy="6" r="3"></circle>
        <circle cx="18" cy="18" r="3"></circle>
        <path d="m8.5 16 2-7.5 4.5 7.5"></path>
      </svg>
    \`;
    this.btnAbrirTopo.addEventListener('click', () => {
      if (this.ativo) {
        this.desativar();
      } else {
        void this.ativar();
      }
    });

    // 2. Painel flutuante de controle lateral direito (longe do centro da tela)
    this.containerUI = document.createElement('div');
    this.containerUI.id = 'painel-biomecanica';
    this.containerUI.className = 'painel-biomecanica oculta';
    this.containerUI.innerHTML = \`
      <div class="biomecanica-topo">
        <div class="biomecanica-tag">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="6" cy="18" r="3"></circle>
            <circle cx="12" cy="6" r="3"></circle>
            <circle cx="18" cy="18" r="3"></circle>
            <path d="m8.5 16 2-7.5 4.5 7.5"></path>
          </svg>
          <span>BIOMECÂNICA ARTICULAR</span>
        </div>
        <div class="biomecanica-topo-acoes">
          <button type="button" class="btn-minimizar-biomecanica" id="btn-minimizar-biomecanica" title="Recolher painel (ver modelo 3D sem obstrução)" aria-label="Recolher painel">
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

      <!-- Seletor de Modo: Esqueleto Completo em Contexto vs Peças Isoladas -->
      <div class="biomecanica-contexto-wrap">
        <span class="contexto-rotulo">EXIBIÇÃO:</span>
        <div class="contexto-botoes">
          <button type="button" class="btn-modo-contexto ativo" id="btn-contexto-completo" title="Exibir com esqueleto completo montado no corpo">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="5" r="3"/><path d="M12 8v8m-4-5h8m-5 9l-2-4m4 4l2-4"/>
            </svg>
            <span>Esqueleto Completo</span>
          </button>
          <button type="button" class="btn-modo-contexto" id="btn-contexto-isolado" title="Isolar apenas os ossos da articulação">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="8"/>
            </svg>
            <span>Apenas Articulação</span>
          </button>
        </div>
      </div>

      <!-- Seletor de Camadas Integradas no Movimento (Multicamadas) -->
      <div class="biomecanica-camadas-wrap">
        <span class="contexto-rotulo">CAMADAS NO MOVIMENTO:</span>
        <div class="bio-camadas-botoes">
          <button type="button" class="btn-camada-bio ativa" id="btn-cam-esqueleto" title="Ossos e cartilagens articulares">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 2v20m-6-10h12"/></svg>
            <span>Esqueleto</span>
          </button>
          <button type="button" class="btn-camada-bio" id="btn-cam-musculos" title="Músculos que se movem junto com a articulação">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M6 18c0-3 2-6 6-6s6 3 6 6"/><circle cx="12" cy="7" r="4"/></svg>
            <span>+ Músculos</span>
          </button>
          <button type="button" class="btn-camada-bio" id="btn-cam-nervos" title="Nervos e plexos que acompanham o membro">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/></svg>
            <span>+ Nervos</span>
          </button>
          <button type="button" class="btn-camada-bio" id="btn-cam-orgaos" title="Ativar pulmões e vias aéreas na respiração">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 3v13m0 0l-4-4m4 4l4-4"/><circle cx="12" cy="12" r="9"/></svg>
            <span id="btn-cam-orgaos-texto">+ Pulmões</span>
          </button>
        </div>
      </div>

      <div class="biomecanica-seletores" id="bio-seletores">
        \${ARTICULACOES.map(
          (a, i) => \`
          <button type="button" class="btn-art-tab \${i === 0 ? 'ativo' : ''}" data-id="\${a.id}">
            \${a.rotuloCurto}
          </button>
        \`
        ).join('')}
      </div>

      <div class="biomecanica-telemetria">
        <div class="telemetria-bloco">
          <span class="telemetria-rotulo">Ângulo Instantâneo</span>
          <span class="telemetria-valor destaque" id="bio-val-angulo">0.0°</span>
        </div>
        <div class="telemetria-bloco">
          <span class="telemetria-rotulo">Amplitude (ADM)</span>
          <span class="telemetria-valor" id="bio-val-adm">0° a 16°</span>
        </div>
        <div class="telemetria-bloco">
          <span class="telemetria-rotulo">Plano / Movimento</span>
          <span class="telemetria-valor" id="bio-val-plano">Sagital</span>
        </div>
      </div>

      <div class="biomecanica-tipo-desc" id="bio-tipo-desc">
        Bicondilar sinovial com disco fibrocartilaginoso
      </div>

      <div class="biomecanica-acoes">
        <button type="button" class="btn-bio-acao btn-bio-play" id="btn-bio-play">
          <svg class="icone-pause" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <rect x="6" y="4" width="4" height="16" rx="1"></rect>
            <rect x="14" y="4" width="4" height="16" rx="1"></rect>
          </svg>
          <span class="texto-play">Pausar</span>
        </button>
        <button type="button" class="btn-bio-acao" id="btn-bio-reset">
          <span>Posição Neutra (0°)</span>
        </button>
      </div>
    \`;

    // 3. Floating Pill discreto no canto inferior para visualização totalmente limpa
    this.containerPill = document.createElement('div');
    this.containerPill.id = 'biomecanica-pill';
    this.containerPill.className = 'biomecanica-pill oculta';
    this.containerPill.innerHTML = \`
      <div class="pill-icone-art">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="6" cy="18" r="3"/><circle cx="12" cy="6" r="3"/><circle cx="18" cy="18" r="3"/>
          <path d="m8.5 16 2-7.5 4.5 7.5"/>
        </svg>
      </div>
      <div class="pill-info">
        <span class="pill-nome" id="pill-nome-art">ATM</span>
        <span class="pill-angulo" id="pill-angulo-val">0.0°</span>
      </div>
      <button type="button" class="pill-btn" id="pill-btn-play" title="Pausar / Retomar">
        <svg class="pill-icone-pause" width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
          <rect x="6" y="4" width="4" height="16" rx="1"/>
          <rect x="14" y="4" width="4" height="16" rx="1"/>
        </svg>
      </button>
      <button type="button" class="pill-btn pill-btn-expandir" id="pill-btn-expandir" title="Expandir painel de controles">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="m18 15-6-6-6 6"/>
        </svg>
        <span>Controles</span>
      </button>
      <button type="button" class="pill-btn pill-btn-fechar" id="pill-btn-fechar" title="Fechar Biomecânica">✕</button>
    \`;

    this.elAngulo = this.containerUI.querySelector('#bio-val-angulo') as HTMLElement;
    this.elAdm = this.containerUI.querySelector('#bio-val-adm') as HTMLElement;
    this.elPlano = this.containerUI.querySelector('#bio-val-plano') as HTMLElement;
    this.elTipo = this.containerUI.querySelector('#bio-tipo-desc') as HTMLElement;
    this.btnPlay = this.containerUI.querySelector('#btn-bio-play') as HTMLButtonElement;
    this.btnContextoCompleto = this.containerUI.querySelector('#btn-contexto-completo') as HTMLButtonElement;
    this.btnContextoIsolado = this.containerUI.querySelector('#btn-contexto-isolado') as HTMLButtonElement;

    this.btnCamadaEsqueleto = this.containerUI.querySelector('#btn-cam-esqueleto') as HTMLButtonElement;
    this.btnCamadaMusculos = this.containerUI.querySelector('#btn-cam-musculos') as HTMLButtonElement;
    this.btnCamadaNervos = this.containerUI.querySelector('#btn-cam-nervos') as HTMLButtonElement;
    this.btnCamadaOrgaos = this.containerUI.querySelector('#btn-cam-orgaos') as HTMLButtonElement;

    this.pillNome = this.containerPill.querySelector('#pill-nome-art') as HTMLElement;
    this.pillAngulo = this.containerPill.querySelector('#pill-angulo-val') as HTMLElement;
    this.pillBtnPlay = this.containerPill.querySelector('#pill-btn-play') as HTMLButtonElement;

    this.vincularEventos();

    config.containerPai.appendChild(this.btnAbrirTopo);
    config.containerPai.appendChild(this.containerUI);
    config.containerPai.appendChild(this.containerPill);
  }

  private vincularEventos(): void {
    // Fechar pelo painel
    this.containerUI.querySelector('#btn-fechar-biomecanica')?.addEventListener('click', () => {
      this.desativar();
    });

    // Minimizar / Recolher para o Pill
    this.containerUI.querySelector('#btn-minimizar-biomecanica')?.addEventListener('click', () => {
      this.minimizar();
    });

    // Expandir pelo Pill
    this.containerPill.querySelector('#pill-btn-expandir')?.addEventListener('click', () => {
      this.expandir();
    });

    // Fechar pelo Pill
    this.containerPill.querySelector('#pill-btn-fechar')?.addEventListener('click', () => {
      this.desativar();
    });

    // Alternar contexto (Esqueleto Completo vs Apenas Articulação)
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

    // Alternância de Camadas Integradas (Esqueleto, Músculos, Nervos, Órgãos)
    this.btnCamadaEsqueleto.addEventListener('click', () => {
      this.camadaEsqueletoAtiva = !this.camadaEsqueletoAtiva;
      if (!this.camadaEsqueletoAtiva && !this.camadaMusculosAtiva && !this.camadaNervosAtiva && !this.camadaOrgaosAtiva) {
        this.camadaEsqueletoAtiva = true; // Impede que todas fiquem apagadas simultaneamente
      }
      this.btnCamadaEsqueleto.classList.toggle('ativa', this.camadaEsqueletoAtiva);
      void this.reiniciarPivoComCamadas();
    });

    this.btnCamadaMusculos.addEventListener('click', async () => {
      this.camadaMusculosAtiva = !this.camadaMusculosAtiva;
      this.btnCamadaMusculos.classList.toggle('ativa', this.camadaMusculosAtiva);
      if (this.camadaMusculosAtiva) {
        await this.config.modelos.carregarSistema('muscular');
      }
      void this.reiniciarPivoComCamadas();
    });

    this.btnCamadaNervos.addEventListener('click', async () => {
      this.camadaNervosAtiva = !this.camadaNervosAtiva;
      this.btnCamadaNervos.classList.toggle('ativa', this.camadaNervosAtiva);
      if (this.camadaNervosAtiva) {
        await this.config.modelos.carregarSistema('nervous');
        await this.config.modelos.carregarNervos();
      }
      void this.reiniciarPivoComCamadas();
    });

    this.btnCamadaOrgaos.addEventListener('click', async () => {
      this.camadaOrgaosAtiva = !this.camadaOrgaosAtiva;
      this.btnCamadaOrgaos.classList.toggle('ativa', this.camadaOrgaosAtiva);
      if (this.camadaOrgaosAtiva) {
        await this.config.modelos.carregarPulmoes();
      } else {
        this.config.modelos.resetarPulmoesRespiracao();
      }
      void this.reiniciarPivoComCamadas();
    });

    // Abas de Articulações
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

    // Play/Pause no painel
    this.btnPlay.addEventListener('click', () => {
      this.alternarPlayPause();
    });

    // Play/Pause no pill
    this.pillBtnPlay.addEventListener('click', () => {
      this.alternarPlayPause();
    });

    // Reset Posição Neutra
    this.containerUI.querySelector('#btn-bio-reset')?.addEventListener('click', () => {
      this.animando = false;
      this.atualizarIconesPlay();
      if (this.grupoPivo) {
        this.grupoPivo.rotation.set(0, 0, 0);
      }
      this.config.modelos.resetarPulmoesRespiracao();
      this.elAngulo.textContent = '0.0°';
      this.pillAngulo.textContent = '0.0°';
      this.config.onSolicitarRender(15);
    });
  }

  private async reiniciarPivoComCamadas(): Promise<void> {
    this.restaurarMalhasArticulares();
    await this.prepararArticulacao(this.articulacaoAtual);
  }

  private alternarPlayPause(): void {
    this.animando = !this.animando;
    this.atualizarIconesPlay();
    this.config.onSolicitarRender(30);
  }

  private atualizarIconesPlay(): void {
    const texto = this.btnPlay.querySelector('.texto-play');
    if (texto) texto.textContent = this.animando ? 'Pausar' : 'Continuar';

    const iconePlaySvg = \`<polygon points="5 3 19 12 5 21 5 3"></polygon>\`;
    const iconePauseSvg = \`<rect x="6" y="4" width="4" height="16" rx="1"></rect><rect x="14" y="4" width="4" height="16" rx="1"></rect>\`;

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
    this.ativo = true;
    this.minimizado = window.innerWidth <= 640; // Em telas de celular, abre de forma discreta para não cobrir o 3D
    this.btnAbrirTopo.classList.add('ativo');
    if (this.minimizado) {
      this.containerPill.classList.remove('oculta');
      this.containerUI.classList.add('oculta');
    } else {
      this.containerUI.classList.remove('oculta');
      this.containerPill.classList.add('oculta');
    }
    this.config.onEstadoMudou?.(true);

    // Garante que o esqueleto esteja carregado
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
    this.config.onEstadoMudou?.(false);

    // Restaura visualização de todas as peças carregadas
    for (const m of this.config.modelos.obterTodasMalhas()) {
      if (m.name !== 'pleura') m.visible = true;
    }
    this.config.camera.focarCorpoInteiro(0.55);
    this.config.onSolicitarRender(45);
  }

  public async selecionarArticulacao(art: ArticulacaoConfig): Promise<void> {
    this.restaurarMalhasArticulares();
    this.config.modelos.resetarPulmoesRespiracao();
    this.articulacaoAtual = art;
    this.elAdm.textContent = art.adm;
    this.elPlano.textContent = \`\${art.plano} • \${art.movimentoRotulo}\`;
    this.elTipo.textContent = art.tipoSinovial;
    this.pillNome.textContent = art.rotuloCurto.split(' ')[0];

    // Atualiza texto do botão de órgãos conforme a articulação
    const txtOrgaos = this.containerUI.querySelector('#btn-cam-orgaos-texto');
    if (txtOrgaos) {
      txtOrgaos.textContent = art.id === 'torax_respiracao' ? '+ Pulmões' : '+ Órgãos';
    }

    await this.prepararArticulacao(art);
  }

  private aplicarVisibilidadeCena(): void {
    const art = this.articulacaoAtual;
    const idsEsqueletoArt = [...art.idsFixos, ...art.idsMoveis];
    const idsMusculosArt = art.idsMusculosMoveis || [];
    const idsNervosArt = art.idsNervosMoveis || [];
    const idsOrgaosArt = art.idsOrgaosMoveis || [];

    const malhasFoco: THREE.Mesh[] = [];

    for (const m of this.config.modelos.obterTodasMalhas()) {
      const id = m.name || m.userData.id;
      const sistema = m.userData.sistema;

      let visivel = false;

      if (sistema === 'skeletal') {
        if (this.camadaEsqueletoAtiva) {
          visivel = this.modoEsqueletoCompleto ? true : idsEsqueletoArt.includes(id);
        }
      } else if (sistema === 'muscular') {
        if (this.camadaMusculosAtiva) {
          visivel = this.modoEsqueletoCompleto ? true : idsMusculosArt.includes(id);
        }
      } else if (sistema === 'nervous') {
        if (this.camadaNervosAtiva) {
          visivel = this.modoEsqueletoCompleto ? true : idsNervosArt.includes(id);
        }
      } else if (sistema === 'respiratory' || idsOrgaosArt.includes(id)) {
        if (this.camadaOrgaosAtiva) {
          visivel = id !== 'pleura';
        }
      }

      m.visible = visivel;

      if (visivel && idsEsqueletoArt.includes(id)) {
        malhasFoco.push(m);
      }
    }

    if (malhasFoco.length > 0) {
      this.config.camera.enquadrarMalhas(malhasFoco, this.modoEsqueletoCompleto ? 0.42 : 0.55);
    }
    this.config.onSolicitarRender(45);
  }

  private async prepararArticulacao(art: ArticulacaoConfig): Promise<void> {
    this.aplicarVisibilidadeCena();

    // Cria o grupo pivô Three.js posicionado no centro cinemático da articulação
    const cenaRaiz = this.config.modelos.cenaRaiz;
    this.grupoPivo = new THREE.Group();
    this.grupoPivo.name = \`pivo_articulacao_\${art.id}\`;
    this.grupoPivo.position.set(art.pivot[0], art.pivot[1], art.pivot[2]);
    cenaRaiz.add(this.grupoPivo);

    // Coleta todas as malhas móveis ativas nas camadas selecionadas
    const todosIdsMoveis: string[] = [];

    if (this.camadaEsqueletoAtiva) {
      todosIdsMoveis.push(...art.idsMoveis);
    }
    if (this.camadaMusculosAtiva && art.idsMusculosMoveis) {
      todosIdsMoveis.push(...art.idsMusculosMoveis);
    }
    if (this.camadaNervosAtiva && art.idsNervosMoveis) {
      todosIdsMoveis.push(...art.idsNervosMoveis);
    }
    // Na respiração, os pulmões se expandem volumetricamente via escala do modelo, não por rotação pura de pivô
    if (this.camadaOrgaosAtiva && art.idsOrgaosMoveis && art.id !== 'torax_respiracao') {
      todosIdsMoveis.push(...art.idsOrgaosMoveis);
    }

    this.malhasMoveis = [];
    for (const id of todosIdsMoveis) {
      const mesh = this.config.modelos.obterPeca(id);
      if (mesh) {
        this.paisOriginais.set(mesh, mesh.parent || cenaRaiz);
        this.posOriginais.set(mesh, mesh.position.clone());
        this.rotOriginais.set(mesh, mesh.rotation.clone());

        this.grupoPivo.attach(mesh);
        this.malhasMoveis.push(mesh);
      }
    }

    this.animando = true;
    this.atualizarIconesPlay();
    this.pillNome.textContent = art.rotuloCurto.split(' ')[0];
    this.config.onSolicitarRender(60);
  }

  private restaurarMalhasArticulares(): void {
    if (!this.grupoPivo) return;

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

  /**
   * Chamado a cada quadro no loop de animação do Three.js.
   */
  public atualizar(tempoTotal: number): boolean {
    if (!this.ativo || !this.animando || !this.grupoPivo) return false;

    const art = this.articulacaoAtual;
    // Oscilação fisiológica suave com desaceleração nos limites articulares (senoidal)
    const fator = (1 - Math.cos(tempoTotal * art.freq)) * 0.5;
    const anguloRad = art.angMin + fator * (art.angMax - art.angMin);
    const anguloGraus = (anguloRad * 180) / Math.PI;

    this.grupoPivo.rotation.set(
      anguloRad * art.eixoRotacao[0],
      anguloRad * art.eixoRotacao[1],
      anguloRad * art.eixoRotacao[2]
    );

    // Se estiver na respiração e os pulmões estiverem ativos, modula expansão volumétrica sincronizada
    if (art.id === 'torax_respiracao') {
      if (this.camadaOrgaosAtiva) {
        this.config.modelos.escalarPulmoesRespiracao(fator);
      }
    }

    const txtAngulo = \`\${anguloGraus.toFixed(1)}°\`;
    this.elAngulo.textContent = txtAngulo;
    this.pillAngulo.textContent = txtAngulo;
    return true;
  }
}
`;

fs.writeFileSync('src/anatomy/biomechanics.ts', biomecanicaTs, 'utf8');
console.log('✓ src/anatomy/biomechanics.ts atualizado com multicamadas, sincronização de pulmões e otimização móvel!');

