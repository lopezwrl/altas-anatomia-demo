// ============================================================================

import { iconeSvg } from './icon';
// src/ui/settings-panel.ts
// Painel Unificado de Configurações de Desempenho e Recursos (Etapas 3 e 4).
// Suporta Bottom Sheet moderno no celular e Painel Lateral no Desktop.
// Persistência em localStorage e aplicação em tempo real.
// ============================================================================

export type PresetQualidade = 'leve' | 'equilibrado' | 'alto' | 'personalizado';

export interface ConfiguracoesAppV2 {
  // Desempenho (Etapa 3)
  preset: PresetQualidade;
  limiteFps: number; // 15, 24, 30, 60, 0 (0 = Automático)
  escalaResolucao: number; // 0.5 a 2.0 (ex: 1.0 = 100%)
  antialiasing: boolean;
  qualidadeShaders: 'simples' | 'detalhada';
  qualidadeGeometria: 'completa' | 'otimizada';
  mostrarContadorFps: boolean;
  ajusteAutomaticoResolucao: boolean;

  // Recursos / Chaves Liga-Desliga com Impacto (Etapa 4)
  batimentoCardiaco: boolean;
  frequenciaCardiacaBpm: number;
  respiracaoPulmoes: boolean;
  fluxoSanguineo: boolean;
  autoRotacao: boolean;
  ghostingOclusao: boolean;
  modoReprodutorFeminino: boolean;
  narracaoVoz: boolean;
  velocidadeVoz: number; // 0.65 (Didática), 0.78 (Clara), 0.95 (Normal)
  efeitosPele: boolean;
  sonsEfeitos: boolean;
  modoCanhoto: boolean;
  tamanhoFonteFicha: 'pequena' | 'media' | 'grande';
}

export const CHAVE_STORAGE_CONFIG = 'atlas_configuracoes_v2';

export const ehDispositivoMovelLocal =
  typeof window !== 'undefined' &&
  (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || window.innerWidth <= 768);

export const SEGMENTOS_FIGADO_LISTA: { id: string; nomePt: string; grupo: string }[] = [
  { id: 'FJ2816', nomePt: 'Lobo caudado (Seg. I)', grupo: 'Caudado' },
  { id: 'FJ2821', nomePt: 'Lateral superior (Seg. II)', grupo: 'Esq. lateral' },
  { id: 'FJ2819', nomePt: 'Lateral inferior (Seg. III)', grupo: 'Esq. lateral' },
  { id: 'FJ2824', nomePt: 'Medial superior (Seg. IVa)', grupo: 'Esq. medial' },
  { id: 'FJ2822', nomePt: 'Medial inferior (Seg. IVb)', grupo: 'Esq. medial' },
  { id: 'FJ1858', nomePt: 'Porção medial esquerda', grupo: 'Esq. medial' },
  { id: 'FJ2818', nomePt: 'Anterior inferior (Seg. V)', grupo: 'Dir. anterior' },
  { id: 'FJ2823', nomePt: 'Anterior superior (Seg. VIII)', grupo: 'Dir. anterior' },
  { id: 'FJ2820', nomePt: 'Posterior inferior (Seg. VI)', grupo: 'Dir. posterior' },
  { id: 'FJ2409', nomePt: 'Posterior superior (Seg. VII)', grupo: 'Dir. posterior' },
  { id: 'FJ2817', nomePt: 'Vesícula biliar', grupo: 'Biliar' },
];

export interface DiagnosticoAparelho {
  tier: 'entrada' | 'intermediario' | 'avancado';
  presetRecomendado: PresetQualidade;
  rotuloTier: string;
  descricao: string;
  fpsAlvo: number;
  escalaAlvo: number;
}

/**
 * Calibrador Automático Universal de Aparelho (Android, iOS e Desktop).
 * Avalia núcleos de CPU, RAM disponível e viewport sem hardcode de modelos específicos.
 */
export function diagnosticarHardwareAparelho(): DiagnosticoAparelho {
  if (typeof window === 'undefined') {
    return {
      tier: 'intermediario',
      presetRecomendado: 'equilibrado',
      rotuloTier: 'Calibração Automática (Equilibrado)',
      descricao: 'Mantém 100% da anatomia e texturas clínicas com fluidez estável para estudo diário.',
      fpsAlvo: 45,
      escalaAlvo: 1.0,
    };
  }
  const cores = navigator.hardwareConcurrency || 4;
  const memoria = (navigator as any).deviceMemory || 4;
  const ehMobile = ehDispositivoMovelLocal;

  if (cores <= 4 || memoria <= 3 || (ehMobile && cores <= 6 && memoria <= 4)) {
    return {
      tier: 'entrada',
      presetRecomendado: 'leve',
      rotuloTier: 'Celular Econômico (30 FPS)',
      descricao: 'Prioriza zero travamentos, menor uso de memória RAM e economia de bateria em qualquer celular.',
      fpsAlvo: 30,
      escalaAlvo: ehMobile ? 0.8 : 1.0,
    };
  }
  if (cores >= 8 && memoria >= 8 && !ehMobile) {
    return {
      tier: 'avancado',
      presetRecomendado: 'alto',
      rotuloTier: 'Alto Desempenho (60 FPS)',
      descricao: 'Nitidez máxima, shaders completos e animações fisiológicas fluidas.',
      fpsAlvo: 60,
      escalaAlvo: 1.25,
    };
  }
  return {
    tier: 'intermediario',
    presetRecomendado: 'equilibrado',
    rotuloTier: ehMobile ? 'Mobile Fluido (45 FPS)' : 'Equilibrado (60 FPS)',
    descricao: 'Mantém 100% dos ossos, músculos e texturas clínicas com fluidez térmica estável sem travamentos.',
    fpsAlvo: ehMobile ? 45 : 60,
    escalaAlvo: 1.0,
  };
}

/**
 * Detecta o preset recomendado com base no hardware (concurrency, memória, tela).
 */
export function detectarPresetRecomendado(): PresetQualidade {
  return diagnosticarHardwareAparelho().presetRecomendado;
}

export function gerarConfiguracaoPadrao(preset?: PresetQualidade): ConfiguracoesAppV2 {
  const p = preset || 'equilibrado';
  const ehMobile = ehDispositivoMovelLocal;

  if (p === 'leve') {
    return {
      preset: 'leve',
      limiteFps: 30,
      escalaResolucao: ehMobile ? 0.75 : 1.0,
      antialiasing: false,
      qualidadeShaders: 'simples',
      qualidadeGeometria: 'otimizada',
      mostrarContadorFps: false,
      ajusteAutomaticoResolucao: false,
      batimentoCardiaco: false,
      frequenciaCardiacaBpm: 72,
      respiracaoPulmoes: false,
      fluxoSanguineo: false,
      autoRotacao: false,
      ghostingOclusao: false,
      modoReprodutorFeminino: false,
      narracaoVoz: false,
      velocidadeVoz: 0.78,
      efeitosPele: false,
      sonsEfeitos: false,
      modoCanhoto: false,
      tamanhoFonteFicha: 'media',
    };
  }

  if (p === 'alto') {
    return {
      preset: 'alto',
      limiteFps: ehMobile ? 45 : 0, // Automático em desktop; 45 FPS estável em mobile (evita superaquecimento da tela 120Hz)
      escalaResolucao: ehMobile ? 1.0 : 1.5,
      antialiasing: !ehMobile,
      qualidadeShaders: 'detalhada',
      qualidadeGeometria: 'completa',
      mostrarContadorFps: false,
      ajusteAutomaticoResolucao: false,
      batimentoCardiaco: false,
      frequenciaCardiacaBpm: 72,
      respiracaoPulmoes: false,
      fluxoSanguineo: false,
      autoRotacao: false,
      ghostingOclusao: false,
      modoReprodutorFeminino: false,
      narracaoVoz: false,
      velocidadeVoz: 0.78,
      efeitosPele: true,
      sonsEfeitos: true,
      modoCanhoto: false,
      tamanhoFonteFicha: 'media',
    };
  }

  // Equilibrado
  return {
    preset: 'equilibrado',
    limiteFps: ehMobile ? 45 : 60,
    escalaResolucao: 1.0,
    antialiasing: !ehMobile,
    qualidadeShaders: 'detalhada',
    qualidadeGeometria: 'completa',
    mostrarContadorFps: false,
    ajusteAutomaticoResolucao: false,
    batimentoCardiaco: false,
    frequenciaCardiacaBpm: 72,
    respiracaoPulmoes: false,
    fluxoSanguineo: false,
    autoRotacao: false,
    ghostingOclusao: false,
    modoReprodutorFeminino: false,
    narracaoVoz: false,
    velocidadeVoz: 0.78,
    efeitosPele: true,
    sonsEfeitos: true,
    modoCanhoto: false,
    tamanhoFonteFicha: 'media',
  };
}

export function sanitizarConfiguracoes(raw: unknown): ConfiguracoesAppV2 {
  const base = gerarConfiguracaoPadrao('equilibrado');
  if (!raw || typeof raw !== 'object') return base;
  const parsed = raw as Record<string, unknown>;

  const presetsValidos: PresetQualidade[] = ['leve', 'equilibrado', 'alto', 'personalizado'];
  const preset: PresetQualidade = presetsValidos.includes(parsed.preset as PresetQualidade)
    ? (parsed.preset as PresetQualidade)
    : base.preset;

  const fpsValidos = [0, 15, 24, 30, 45, 60];
  const fpsNum = Number(parsed.limiteFps);
  const limiteFps = fpsValidos.includes(fpsNum) ? fpsNum : base.limiteFps;

  const escalaNum = Number(parsed.escalaResolucao);
  const escalaResolucao = Number.isFinite(escalaNum)
    ? Math.max(0.5, Math.min(2.0, escalaNum))
    : base.escalaResolucao;

  const bpmNum = Number(parsed.frequenciaCardiacaBpm);
  const frequenciaCardiacaBpm = Number.isFinite(bpmNum)
    ? Math.max(40, Math.min(180, Math.round(bpmNum)))
    : base.frequenciaCardiacaBpm;

  const velNum = Number(parsed.velocidadeVoz);
  const velocidadeVoz = Number.isFinite(velNum)
    ? Math.max(0.55, Math.min(1.2, Number(velNum.toFixed(2))))
    : base.velocidadeVoz;

  const fontesValidas = ['pequena', 'media', 'grande'] as const;
  const tamanhoFonteFicha = (fontesValidas as readonly string[]).includes(
    String(parsed.tamanhoFonteFicha)
  )
    ? (parsed.tamanhoFonteFicha as 'pequena' | 'media' | 'grande')
    : base.tamanhoFonteFicha;

  const config: ConfiguracoesAppV2 = {
    preset,
    limiteFps,
    escalaResolucao,
    antialiasing:
      typeof parsed.antialiasing === 'boolean' ? parsed.antialiasing : base.antialiasing,
    qualidadeShaders:
      parsed.qualidadeShaders === 'simples' || parsed.qualidadeShaders === 'detalhada'
        ? parsed.qualidadeShaders
        : base.qualidadeShaders,
    qualidadeGeometria:
      parsed.qualidadeGeometria === 'completa' || parsed.qualidadeGeometria === 'otimizada'
        ? parsed.qualidadeGeometria
        : base.qualidadeGeometria,
    mostrarContadorFps:
      typeof parsed.mostrarContadorFps === 'boolean'
        ? parsed.mostrarContadorFps
        : base.mostrarContadorFps,
    ajusteAutomaticoResolucao:
      typeof parsed.ajusteAutomaticoResolucao === 'boolean'
        ? parsed.ajusteAutomaticoResolucao
        : false,
    // Todas as animações (batimento, respiração, fluxo sanguíneo e auto-rotação) sempre iniciam DESATIVADAS
    // a cada abertura do APK/site, ficando 100% opcional ao usuário ativá-las durante o estudo.
    batimentoCardiaco: false,
    frequenciaCardiacaBpm,
    respiracaoPulmoes: false,
    fluxoSanguineo: false,
    autoRotacao: false,
    ghostingOclusao:
      typeof parsed.ghostingOclusao === 'boolean' ? parsed.ghostingOclusao : base.ghostingOclusao,
    modoReprodutorFeminino:
      typeof parsed.modoReprodutorFeminino === 'boolean'
        ? parsed.modoReprodutorFeminino
        : base.modoReprodutorFeminino,
    narracaoVoz:
      parsed.narracaoVozOptInV4 === true && typeof parsed.narracaoVoz === 'boolean'
        ? parsed.narracaoVoz
        : false,
    velocidadeVoz,
    efeitosPele: typeof parsed.efeitosPele === 'boolean' ? parsed.efeitosPele : base.efeitosPele,
    sonsEfeitos: typeof parsed.sonsEfeitos === 'boolean' ? parsed.sonsEfeitos : base.sonsEfeitos,
    modoCanhoto: typeof parsed.modoCanhoto === 'boolean' ? parsed.modoCanhoto : base.modoCanhoto,
    tamanhoFonteFicha,
  };

  if (
    parsed.preset !== 'personalizado' &&
    (parsed.preset === 'equilibrado' || parsed.preset === 'alto') &&
    parsed.ghostingOclusao === true
  ) {
    config.ghostingOclusao = false;
  }

  return config;
}

export function carregarConfiguracoesSalvas(): ConfiguracoesAppV2 {
  try {
    const salvo = localStorage.getItem(CHAVE_STORAGE_CONFIG);
    if (salvo) {
      const parsed = JSON.parse(salvo);
      if (parsed && typeof parsed === 'object') {
        delete parsed.sombras;
        return sanitizarConfiguracoes(parsed);
      }
    }
  } catch (err) {
    console.warn('[PainelConfiguracoes] Falha ao ler localStorage:', err);
  }
  return gerarConfiguracaoPadrao();
}

export function salvarConfiguracoes(config: ConfiguracoesAppV2): void {
  try {
    localStorage.setItem(
      CHAVE_STORAGE_CONFIG,
      JSON.stringify({ ...config, narracaoVozOptInV4: true }),
    );
  } catch (err) {
    console.warn('[PainelConfiguracoes] Falha ao gravar localStorage:', err);
  }
}

export interface PainelConfiguracoesCallbacks {
  onMudarConfiguracao: (chave: keyof ConfiguracoesAppV2, valor: any, todas: ConfiguracoesAppV2) => void;
  onAplicarPreset: (preset: PresetQualidade, config: ConfiguracoesAppV2) => void;
  onRestaurarPadrao: () => void;
  onAbrirTutorial?: () => void;
  onFechar?: () => void;
  onMudarBpm?: (bpm: number) => void;
  onAlternarModoFeminino?: (ativo: boolean) => void;
  onSelecionarSegmentoFigado?: (id: string) => void;
  onAlternarVisibilidadeSegmentoFigado?: (id: string, visivel: boolean) => void;
  onMudarOpacidadeSegmentoFigado?: (id: string, opacidade: number) => void;
  onToqueVersaoApp?: () => void;
}

export class PainelConfiguracoes {
  private containerPai: HTMLElement;
  private callbacks: PainelConfiguracoesCallbacks;
  private config: ConfiguracoesAppV2;
  private modalContainer!: HTMLElement;
  private backdrop!: HTMLElement;
  private painel!: HTMLElement;
  private aberto: boolean = false;

  constructor(containerPai: HTMLElement, callbacks: PainelConfiguracoesCallbacks, configInicial?: ConfiguracoesAppV2) {
    this.containerPai = containerPai;
    this.callbacks = callbacks;
    this.config = configInicial || carregarConfiguracoesSalvas();
    this.criarInterface();
  }

  public estaAberto(): boolean {
    return this.aberto;
  }

  private dragRafId: number | null = null;

  private limparEstilosArrasto(): void {
    if (this.dragRafId !== null) {
      cancelAnimationFrame(this.dragRafId);
      this.dragRafId = null;
    }
    this.modalContainer.classList.remove('config-arrastando');
    this.painel.style.transform = '';
    this.painel.style.transition = '';
    this.painel.style.willChange = '';
    if (this.backdrop) {
      this.backdrop.style.opacity = '';
    }
  }

  public abrir(): void {
    this.limparEstilosArrasto();
    this.aberto = true;
    this.modalContainer.classList.remove('oculta');
    this.atualizarCamposInterface();
  }

  public fechar(): void {
    this.limparEstilosArrasto();
    this.aberto = false;
    this.modalContainer.classList.add('oculta');
    this.callbacks.onFechar?.();
  }

  public alternar(): void {
    if (this.aberto) this.fechar();
    else this.abrir();
  }

  public obterConfiguracoes(): ConfiguracoesAppV2 {
    return { ...this.config };
  }

  public sincronizarModoFeminino(ativo: boolean): void {
    this.config.modoReprodutorFeminino = ativo;
    this.definirCheck('#check-modo-feminino', ativo);
    salvarConfiguracoes(this.config);
  }

  private criarInterface(): void {
    this.modalContainer = document.createElement('div');
    this.modalContainer.id = 'modal-configuracoes-atlas';
    this.modalContainer.className = 'modal-configuracoes-atlas oculta';

    this.backdrop = document.createElement('div');
    this.backdrop.className = 'config-backdrop';
    this.backdrop.addEventListener('click', () => this.fechar());

    this.painel = document.createElement('div');
    this.painel.className = 'config-painel-sheet';

    this.painel.innerHTML = `
      <div class="config-header">
        <div class="config-drag-handle" aria-hidden="true"></div>
        <div class="config-header-titulo">
          <div class="config-textos">
            <h2>Configurações do Naltas 3D</h2>
            <p>Ajuste desempenho gráfico, fisiologia e recursos anatômicos</p>
          </div>
        </div>
        <button type="button" class="btn-fechar-config" id="btn-fechar-config-x" aria-label="Fechar configurações">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>

      <nav class="config-abas-nav" role="tablist" aria-label="Categorias de configurações">
        <button type="button" class="btn-config-aba ativo" role="tab" aria-selected="true" data-config-aba="graficos">Gráficos</button>
        <button type="button" class="btn-config-aba" role="tab" aria-selected="false" data-config-aba="fisiologia">Fisiologia</button>
        <button type="button" class="btn-config-aba" role="tab" aria-selected="false" data-config-aba="app">Voz &amp; App</button>
      </nav>

      <div class="config-corpo-rolavel">
        <!-- SEÇÃO 1: PERFIS GRÁFICOS -->
        <div class="config-secao" data-aba-grupo="graficos">
          <div class="config-secao-cabecalho">
            <h3>Perfil gráfico</h3>
            <span class="config-tag-info" id="tag-preset-atual">Equilibrado</span>
          </div>
          <div class="card-recomendacao-dispositivo" id="card-recomendacao-aparelho">
            <div class="card-recomendacao-cabecalho">
              <span class="card-recomendacao-badge">Calibração Universal</span>
              <span class="card-recomendacao-modelo" id="card-recomendacao-modelo-texto">Ajuste Automático Mobile</span>
            </div>
            <p class="card-recomendacao-texto" id="card-recomendacao-descricao-texto">
              Calibra resolução, FPS e efeitos automaticamente para o hardware do seu aparelho, mantendo fluidez sem aquecimento.
            </p>
            <button type="button" class="btn-aplicar-recomendado" id="btn-aplicar-perfil-universal">
              <span>Calibrar Automaticamente para Este Aparelho</span>
            </button>
          </div>

          <div class="config-pills-presets" role="group" aria-label="Perfil gráfico">
            <button type="button" class="pill-preset" data-preset="leve" aria-pressed="false">
              <span class="preset-emoji">${iconeSvg('zap', 20)}</span>
              <span class="preset-nome">Leve</span>
              <span class="preset-desc">Economiza bateria</span>
            </button>
            <button type="button" class="pill-preset" data-preset="equilibrado" aria-pressed="false">
              <span class="preset-emoji">${iconeSvg('scale', 20)}</span>
              <span class="preset-nome">Equilibrado</span>
              <span class="preset-desc">Detalhe completo</span>
            </button>
            <button type="button" class="pill-preset" data-preset="alto" aria-pressed="false">
              <span class="preset-emoji">${iconeSvg('gem', 20)}</span>
              <span class="preset-nome">Avançado</span>
              <span class="preset-desc">Nitidez e efeitos</span>
            </button>
          </div>
        </div>

        <!-- SEÇÃO 2: QUALIDADE DE ESTUDO -->
        <div class="config-secao" data-aba-grupo="graficos">
          <div class="config-secao-cabecalho">
            <h3>Detalhe e nitidez</h3>
          </div>

          <div class="config-bloco-slider">
            <div class="config-slider-cabecalho">
              <div>
                <span class="config-titulo-item">Nitidez 3D (resolução)</span>
                <span class="config-subtitulo-item">Aumente para mais definição. O ajuste automático pode reduzir a escala se o aparelho ficar lento.</span>
              </div>
              <span class="config-valor-slider" id="valor-slider-resolucao">100%</span>
            </div>
            <input type="range" min="50" max="200" step="5" value="100" class="config-slider" id="slider-resolucao" aria-label="Nitidez do modelo 3D" />
            <div class="config-slider-marcas">
              <span>Mais leve</span>
              <span>100% (Nativo)</span>
              <span>Mais nítido</span>
            </div>
          </div>

          <div class="config-linha config-linha-qualidade">
            <div class="config-linha-texto">
              <span class="config-titulo-item">Materiais e texturas</span>
              <span class="config-subtitulo-item">Detalhados preserva reflexos e fibras musculares para estudo.</span>
            </div>
            <div class="config-botoes-grupo" role="group" aria-label="Qualidade dos materiais e texturas">
              <button type="button" class="btn-opcao-shader" data-shader="simples">Leves</button>
              <button type="button" class="btn-opcao-shader" data-shader="detalhada">Detalhados</button>
            </div>
          </div>

          <div class="config-linha config-linha-qualidade">
            <div class="config-linha-texto">
              <span class="config-titulo-item">Detalhe anatômico</span>
              <span class="config-subtitulo-item">Completa mantém a malha original; otimizada reduz o custo gráfico.</span>
            </div>
            <div class="config-botoes-grupo" role="group" aria-label="Detalhe da geometria anatômica">
              <button type="button" class="btn-opcao-geometria" data-geometria="completa">Completa</button>
              <button type="button" class="btn-opcao-geometria" data-geometria="otimizada">Otimizada</button>
            </div>
          </div>

          <details class="config-ajustes-finos">
            <summary>Ajustes avançados</summary>
            <div class="config-ajustes-finos-conteudo">
              <div class="config-linha">
                <div class="config-linha-texto">
                  <span class="config-titulo-item">Limite de quadros por segundo</span>
                  <span class="config-subtitulo-item">Limites menores reduzem o uso de energia e aquecimento.</span>
                </div>
                <div class="config-seletor-fps">
                  <select class="config-select" id="select-limite-fps" aria-label="Limite de quadros por segundo">
                    <option value="0">Automático</option>
                    <option value="15">15 FPS</option>
                    <option value="24">24 FPS</option>
                    <option value="30">30 FPS</option>
                    <option value="45">45 FPS (Recomendado Mobile / 120Hz)</option>
                    <option value="60">60 FPS</option>
                  </select>
                </div>
              </div>

              <div class="config-linha-switch">
                <div class="config-linha-texto">
                  <span class="config-titulo-item">Suavização de bordas</span>
                  <span class="config-subtitulo-item">Melhora o contorno; exige reiniciar o visualizador.</span>
                </div>
                <label class="switch-toggle">
                  <input type="checkbox" id="check-antialiasing" />
                  <span class="switch-slider"></span>
                </label>
              </div>

              <div class="config-linha-switch">
                <div class="config-linha-texto">
                  <span class="config-titulo-item">Contador de FPS</span>
                  <span class="config-subtitulo-item">Mostra a taxa de quadros atual para diagnóstico.</span>
                </div>
                <label class="switch-toggle">
                  <input type="checkbox" id="check-mostrar-fps" />
                  <span class="switch-slider"></span>
                </label>
              </div>

              <div class="config-linha-switch">
                <div class="config-linha-texto">
                  <span class="config-titulo-item">Ajuste Automático de Nitidez (Opcional)</span>
                  <span class="config-subtitulo-item">Desligado por padrão para manter o 3D sempre nítido. Ative apenas se quiser redução automática em quedas de FPS.</span>
                </div>
                <label class="switch-toggle">
                  <input type="checkbox" id="check-ajuste-auto-res" />
                  <span class="switch-slider"></span>
                </label>
              </div>
            </div>
          </details>
        </div>

        <!-- SEÇÃO 3: RECURSOS, FISIOLOGIA E MÓDULOS (ETAPAS 3 & 4) -->
        <div class="config-secao aba-oculta" data-aba-grupo="fisiologia">
          <div class="config-secao-cabecalho">
            <h3>Recursos Anatômicos e Fisiologia</h3>
            <span class="config-tag-contador">Personalizável</span>
          </div>

          <!-- 1. Batimento do Coração + Controle de BPM -->
          <div class="config-item-recurso">
            <div class="recurso-corpo">
              <div class="recurso-topo">
                <span class="recurso-nome">Batimento do Coração</span>
                <span class="badge-impacto impacto-pesado">Pesado</span>
              </div>
              <p class="recurso-desc">Pulsação fisiológica em duplo pulso (sístole e diástole).</p>
              
              <!-- Slider de BPM -->
              <div class="config-sub-bpm" id="container-config-bpm">
                <div class="bpm-rotulo-linha">
                  <span>Ritmo Cardíaco:</span>
                  <strong id="texto-config-bpm">72 BPM</strong>
                </div>
                <input type="range" id="slider-config-bpm" class="config-slider-bpm" min="40" max="180" value="72" step="1" aria-label="Frequência cardíaca em BPM" />
              </div>
            </div>
            <label class="switch-toggle">
              <input type="checkbox" id="check-batimento" />
              <span class="switch-slider"></span>
            </label>
          </div>

          <!-- 2. Respiração dos Pulmões -->
          <div class="config-item-recurso">
            <div class="recurso-corpo">
              <div class="recurso-topo">
                <span class="recurso-nome">Respiração dos Pulmões</span>
                <span class="badge-impacto impacto-medio">Médio</span>
              </div>
              <p class="recurso-desc">Ciclo de expansão e retração pulmonar e torácica.</p>
            </div>
            <label class="switch-toggle">
              <input type="checkbox" id="check-respiracao" />
              <span class="switch-slider"></span>
            </label>
          </div>

          <!-- 3. Fluxo Sanguíneo Animado (Hemodinâmico) -->
          <div class="config-item-recurso">
            <div class="recurso-corpo">
              <div class="recurso-topo">
                <span class="recurso-nome">Fluxo Sanguíneo (Artérias & Veias)</span>
                <span class="badge-impacto impacto-pesado">Pesado</span>
              </div>
              <p class="recurso-desc">Pulsos de cores nas artérias (vermelhas) e veias (azuis) via shaders.</p>
            </div>
            <label class="switch-toggle">
              <input type="checkbox" id="check-fluxo" />
              <span class="switch-slider"></span>
            </label>
          </div>

          <!-- 4. Aparelho Reprodutor Feminino / Masculino -->
          <div class="config-item-recurso config-item-reprodutor">
            <div class="recurso-corpo">
              <div class="recurso-topo">
                <span class="recurso-nome">Aparelho Reprodutor Feminino</span>
                <span class="badge-impacto impacto-leve">Leve</span>
              </div>
              <p class="recurso-desc">Alterna órgãos reprodutores entre anatomia feminina e masculina.</p>
            </div>
            <label class="switch-toggle">
              <input type="checkbox" id="check-modo-feminino" />
              <span class="switch-slider"></span>
            </label>
          </div>

          <!-- 5. Rotação Automática -->
          <div class="config-item-recurso">
            <div class="recurso-corpo">
              <div class="recurso-topo">
                <span class="recurso-nome">Rotação Automática</span>
                <span class="badge-impacto impacto-medio">Médio</span>
              </div>
              <p class="recurso-desc">Giro orbital de 360° contínuo do modelo em repouso.</p>
            </div>
            <label class="switch-toggle">
              <input type="checkbox" id="check-rotacao" />
              <span class="switch-slider"></span>
            </label>
          </div>

          <!-- 6. Ghosting de Oclusão (Modo Raio-X) -->
          <div class="config-item-recurso">
            <div class="recurso-corpo">
              <div class="recurso-topo">
                <span class="recurso-nome">Modo Raio-X (Translúcido / Ghosting)</span>
                <span class="badge-impacto impacto-medio">Médio</span>
              </div>
              <p class="recurso-desc">Torna órgãos externos translúcidos para revelar peças internas selecionadas.</p>
            </div>
            <label class="switch-toggle">
              <input type="checkbox" id="check-ghosting" />
              <span class="switch-slider"></span>
            </label>
          </div>
        </div>

        <!-- SEÇÃO 4: VOZ, ERGONOMIA E APP -->
        <div class="config-secao aba-oculta" data-aba-grupo="app">
          <div class="config-secao-cabecalho">
            <h3>Voz, Ergonomia e App</h3>
          </div>

          <!-- 7. Narração e Pronúncia em Voz Alta + Velocidade -->
          <div class="config-item-recurso">
            <div class="recurso-corpo">
              <div class="recurso-topo">
                <span class="recurso-nome">Narração Automática ao Tocar</span>
                <span class="badge-impacto impacto-leve">Voz</span>
              </div>
              <p class="recurso-desc">Lê em voz alta o nome da estrutura ao selecioná-la. O botão de áudio na ficha sempre funciona sob demanda.</p>
              <div class="config-sub-velocidade-voz" id="container-velocidade-voz">
                <span class="config-sub-rotulo">Ritmo da pronúncia:</span>
                <div class="config-botoes-grupo config-botoes-voz" role="group" aria-label="Velocidade da pronúncia">
                  <button type="button" class="btn-opcao-voz" data-velocidade-voz="0.65">Didática</button>
                  <button type="button" class="btn-opcao-voz" data-velocidade-voz="0.78">Clara</button>
                  <button type="button" class="btn-opcao-voz" data-velocidade-voz="0.95">Normal</button>
                </div>
              </div>
            </div>
            <label class="switch-toggle">
              <input type="checkbox" id="check-narracao" />
              <span class="switch-slider"></span>
            </label>
          </div>

          <!-- 8. Efeitos Visuais de Tecidos / Pele -->
          <div class="config-item-recurso">
            <div class="recurso-corpo">
              <div class="recurso-topo">
                <span class="recurso-nome">Efeitos Visuais de Tecidos & Estrias</span>
                <span class="badge-impacto impacto-medio">Médio</span>
              </div>
              <p class="recurso-desc">Texturas procedurais de fibras musculares estriadas e brilhos cirúrgicos.</p>
            </div>
            <label class="switch-toggle">
              <input type="checkbox" id="check-efeitos-pele" />
              <span class="switch-slider"></span>
            </label>
          </div>

          <!-- 10. Sons e Feedback Sonoro -->
          <div class="config-item-recurso">
            <div class="recurso-corpo">
              <div class="recurso-topo">
                <span class="recurso-nome">Efeitos Sonoros</span>
                <span class="badge-impacto impacto-leve">Leve</span>
              </div>
              <p class="recurso-desc">Feedback sonoro discreto ao tocar em peças e acionar controles.</p>
            </div>
            <label class="switch-toggle">
              <input type="checkbox" id="check-sons" />
              <span class="switch-slider"></span>
            </label>
          </div>

          
          <!-- 11. Ergonomia: Modo Canhoto -->
          <div class="config-item-recurso">
            <div class="recurso-corpo">
              <div class="recurso-topo">
                <span class="recurso-nome">Modo Canhoto</span>
                <span class="badge-impacto impacto-leve">Ergonomia</span>
              </div>
              <p class="recurso-desc">Inverte os botões flutuantes para o lado direito, facilitando o alcance do polegar esquerdo sem cruzar a tela sobre o modelo 3D.</p>
            </div>
            <label class="switch-toggle">
              <input type="checkbox" id="check-modo-canhoto" />
              <span class="switch-slider"></span>
            </label>
          </div>

          <!-- 11. Módulo Especializado: 10 Segmentos Hepáticos + Vesícula (Couinaud) -->
          <details class="flt-secao config-acordeao-figado" id="config-acordeao-figado">
            <summary>
              <div class="flt-secao-sumario-esq">
                <span class="flt-secao-ponto" style="background: #f97316"></span>
                <span class="flt-secao-titulo">10 Segmentos Hepáticos + Vesícula</span>
              </div>
              <span class="flt-secao-info">11 peças (Couinaud)</span>
            </summary>
            <div class="flt-secao-conteudo" id="config-lista-segmentos-figado"></div>
          </details>
        </div>

        <!-- RODAPÉ COM REVER GUIA E RESTAURAR PADRÃO -->
        <div class="config-rodape aba-oculta" data-aba-grupo="app">
          <button type="button" class="btn-rever-tutorial" id="btn-rever-tutorial">
            ${iconeSvg('book-open', 16)}
            <span>Rever Passo a Passo do App</span>
          </button>
          <button type="button" class="btn-restaurar-padrao" id="btn-restaurar-padrao">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
              <path d="M3 3v5h5"></path>
            </svg>
            <span>Restaurar Padrão do Aparelho</span>
          </button>
          <span class="config-aviso-persistente">Suas escolhas são salvas automaticamente neste aparelho.</span>
        </div>

        <!-- SEÇÃO PÚBLICA: SOBRE / CRÉDITOS -->
        <div class="config-secao config-secao-sobre aba-oculta" data-aba-grupo="app">
          <div class="config-secao-cabecalho">
            <h3>Sobre o Naltas Demo</h3>
          </div>
          <div class="config-sobre-conteudo">
            <div class="config-sobre-idealizacao">
              <div>Desenvolvido por <strong>Loreny Lopes</strong></div>
            </div>
            <div class="config-sobre-creditos">
              <span class="config-creditos-titulo">Créditos de Dados e Licenças</span>
              <div>
                Malhas 3D do BodyParts3D / Anatomography (DBCLS, CC BY 4.0 e CC BY-SA 2.1 JP)
                <br />
                <a href="https://lifesciencedb.jp/bp3d/" target="_blank" rel="noopener noreferrer">lifesciencedb.jp/bp3d</a>
              </div>
              <div>
                Human Reference Atlas / NIH HuBMAP, Visible Human Female (CC BY 4.0)
                <br />
                <a href="https://humanatlas.io/" target="_blank" rel="noopener noreferrer">humanatlas.io</a>
              </div>
            </div>
            <div class="config-versao-linha" id="linha-versao-app" title="Versão do Aplicativo">
              <span class="config-versao-rotulo">Versão do Aplicativo</span>
              <span class="config-versao-numero">v2.3.0 (Naltas Demo Open Source)</span>
            </div>
          </div>
        </div>
      </div>
    `;

    this.modalContainer.appendChild(this.backdrop);
    this.modalContainer.appendChild(this.painel);
    this.containerPai.appendChild(this.modalContainer);

    this.vincularEventos();
    this.renderizarSegmentosFigado();
    this.atualizarCamposInterface();
  }

  private vincularEventos(): void {
    // Navegação limpa em 3 abas (Gráficos | Fisiologia | Voz & App)
    const botoesAba = this.painel.querySelectorAll<HTMLButtonElement>('.btn-config-aba');
    const secoesAba = this.painel.querySelectorAll<HTMLElement>('[data-aba-grupo]');
    botoesAba.forEach((btn) => {
      btn.addEventListener('click', () => {
        const alvo = btn.getAttribute('data-config-aba') || 'graficos';
        botoesAba.forEach((b) => {
          const ativa = b === btn;
          b.classList.toggle('ativo', ativa);
          b.setAttribute('aria-selected', String(ativa));
        });
        secoesAba.forEach((sec) => {
          const grupo = sec.getAttribute('data-aba-grupo');
          sec.classList.toggle('aba-oculta', grupo !== alvo);
        });
        const corpoRolavel = this.painel.querySelector<HTMLElement>('.config-corpo-rolavel');
        if (corpoRolavel) corpoRolavel.scrollTop = 0;
      });
    });

    const handle = this.painel.querySelector('.config-drag-handle') as HTMLElement | null;
    const header = this.painel.querySelector('.config-header') as HTMLElement | null;
    const backdrop = this.backdrop;
    const zonasArrasto = [handle, header].filter((el): el is HTMLElement => Boolean(el));

    if (zonasArrasto.length > 0) {
      let inicioY = 0;
      let atualY = 0;
      let ultimoY = 0;
      let ultimoTempo = 0;
      let velocidadeY = 0;
      let alturaPainel = 0;
      let arrastando = false;
      let moveu = false;
      let pointerIdAtivo: number | null = null;
      let zonaAtiva: HTMLElement | null = null;

      const aplicarFrame = (deltaY: number): void => {
        if (this.dragRafId !== null) {
          cancelAnimationFrame(this.dragRafId);
        }
        this.dragRafId = requestAnimationFrame(() => {
          this.dragRafId = null;
          if (!arrastando) return;
          const expandido = this.painel.classList.contains('config-expandido');
          let offsetY = 0;
          if (deltaY >= 0) {
            offsetY = deltaY;
            if (backdrop) {
              const progresso = Math.max(0, 1 - deltaY / Math.max(240, alturaPainel));
              backdrop.style.opacity = progresso.toFixed(3);
            }
          } else {
            offsetY = expandido
              ? Math.max(-24, deltaY * 0.18)
              : Math.max(-120, deltaY * 0.45);
          }
          this.painel.style.transform = `translate3d(0, ${offsetY}px, 0)`;
        });
      };

      const iniciar = (e: PointerEvent, zona: HTMLElement): void => {
        if (window.innerWidth > 768) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        const alvo = e.target as HTMLElement | null;
        if (alvo?.closest('button, a, input, select, textarea')) return;

        arrastando = true;
        moveu = zona === handle;
        pointerIdAtivo = e.pointerId;
        zonaAtiva = zona;
        inicioY = e.clientY;
        atualY = inicioY;
        ultimoY = inicioY;
        ultimoTempo = performance.now();
        velocidadeY = 0;
        alturaPainel = this.painel.getBoundingClientRect().height || window.innerHeight * 0.86;

        try {
          zona.setPointerCapture(e.pointerId);
        } catch {}

        if (moveu) {
          this.modalContainer.classList.add('config-arrastando');
        }
      };

      const mover = (e: PointerEvent): void => {
        if (!arrastando || (pointerIdAtivo !== null && e.pointerId !== pointerIdAtivo)) return;
        if (window.innerWidth > 768) return;

        atualY = e.clientY;
        const deltaY = atualY - inicioY;

        if (!moveu) {
          if (Math.abs(deltaY) < 3) return;
          moveu = true;
          this.modalContainer.classList.add('config-arrastando');
        }

        const agora = performance.now();
        const dt = agora - ultimoTempo;
        if (dt >= 8) {
          const velInst = (atualY - ultimoY) / dt;
          velocidadeY = velocidadeY * 0.35 + velInst * 0.65;
          ultimoY = atualY;
          ultimoTempo = agora;
        }

        aplicarFrame(deltaY);
      };

      const finalizar = (e: PointerEvent, cancelado: boolean): void => {
        if (!arrastando || (pointerIdAtivo !== null && e.pointerId !== pointerIdAtivo)) return;
        const houveMovimento = moveu;
        arrastando = false;
        moveu = false;

        if (zonaAtiva && pointerIdAtivo !== null) {
          try {
            if (zonaAtiva.hasPointerCapture(pointerIdAtivo)) {
              zonaAtiva.releasePointerCapture(pointerIdAtivo);
            }
          } catch {}
        }
        pointerIdAtivo = null;
        zonaAtiva = null;

        this.limparEstilosArrasto();

        if (cancelado || !houveMovimento || window.innerWidth > 768) return;

        const deltaY = atualY - inicioY;
        if (deltaY > 42 || (velocidadeY > 0.3 && deltaY > 14)) {
          this.fechar();
        } else if (deltaY < -30 || (velocidadeY < -0.3 && deltaY < -12)) {
          this.painel.classList.add('config-expandido');
        }
      };

      zonasArrasto.forEach((zona) => {
        zona.addEventListener('pointerdown', (e) => iniciar(e, zona));
        zona.addEventListener('pointermove', mover);
        zona.addEventListener('pointerup', (e) => finalizar(e, false));
        zona.addEventListener('pointercancel', (e) => finalizar(e, true));
      });
    }
    // Botão Fechar X
    this.painel.querySelector('#btn-fechar-config-x')?.addEventListener('click', () => this.fechar());

    const pills = this.painel.querySelectorAll<HTMLButtonElement>('.pill-preset');
    pills.forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = btn.getAttribute('data-preset') as PresetQualidade;
        if (p && p !== 'personalizado') {
          this.aplicarPresetCompleto(p);
        }
      });
    });

    const seletorFps = this.painel.querySelector<HTMLSelectElement>('#select-limite-fps');
    seletorFps?.addEventListener('change', () => {
      const val = Number(seletorFps.value);
      this.config.limiteFps = val;
      this.config.preset = 'personalizado';
      this.atualizarCamposInterface();
      salvarConfiguracoes(this.config);
      this.callbacks.onMudarConfiguracao('limiteFps', val, this.config);
    });

    // Slider de Resolução
    const slider = this.painel.querySelector<HTMLInputElement>('#slider-resolucao');
    const valorSlider = this.painel.querySelector<HTMLSpanElement>('#valor-slider-resolucao');
    slider?.addEventListener('input', () => {
      const pct = parseInt(slider.value, 10);
      if (valorSlider) valorSlider.textContent = `${pct}%`;
      slider.style.setProperty('--progresso-slider', `${((pct - 50) / 150) * 100}%`);
      const escala = pct / 100.0;
      this.config.escalaResolucao = escala;
      this.config.preset = 'personalizado';
      this.atualizarPillsPresets();
      salvarConfiguracoes(this.config);
      this.callbacks.onMudarConfiguracao('escalaResolucao', escala, this.config);
    });

    // Antialiasing
    const checkAA = this.painel.querySelector<HTMLInputElement>('#check-antialiasing');
    checkAA?.addEventListener('change', () => {
      this.config.antialiasing = checkAA.checked;
      this.config.preset = 'personalizado';
      this.atualizarPillsPresets();
      salvarConfiguracoes(this.config);
      this.callbacks.onMudarConfiguracao('antialiasing', checkAA.checked, this.config);
    });

    // Opção de Shaders
    const botoesShaders = this.painel.querySelectorAll<HTMLButtonElement>('.btn-opcao-shader');
    botoesShaders.forEach((b) => {
      b.addEventListener('click', () => {
        const modo = b.getAttribute('data-shader') as 'simples' | 'detalhada';
        this.config.qualidadeShaders = modo;
        this.config.preset = 'personalizado';
        this.atualizarCamposInterface();
        salvarConfiguracoes(this.config);
        this.callbacks.onMudarConfiguracao('qualidadeShaders', modo, this.config);
      });
    });

    const botoesGeometria = this.painel.querySelectorAll<HTMLButtonElement>('.btn-opcao-geometria');
    botoesGeometria.forEach((b) => {
      b.addEventListener('click', () => {
        const qualidade = b.getAttribute('data-geometria') as 'completa' | 'otimizada';
        this.config.qualidadeGeometria = qualidade;
        this.config.preset = 'personalizado';
        this.atualizarCamposInterface();
        salvarConfiguracoes(this.config);
        this.callbacks.onMudarConfiguracao('qualidadeGeometria', qualidade, this.config);
      });
    });

    // Contador de FPS
    const checkFps = this.painel.querySelector<HTMLInputElement>('#check-mostrar-fps');
    checkFps?.addEventListener('change', () => {
      this.config.mostrarContadorFps = checkFps.checked;
      salvarConfiguracoes(this.config);
      this.callbacks.onMudarConfiguracao('mostrarContadorFps', checkFps.checked, this.config);
    });

    // Ajuste Automático de Nitidez (Opcional - desligado por padrão)
    const checkAutoRes = this.painel.querySelector<HTMLInputElement>('#check-ajuste-auto-res');
    checkAutoRes?.addEventListener('change', () => {
      this.config.ajusteAutomaticoResolucao = checkAutoRes.checked;
      salvarConfiguracoes(this.config);
      this.callbacks.onMudarConfiguracao(
        'ajusteAutomaticoResolucao',
        checkAutoRes.checked,
        this.config
      );
    });

    // Rever Tutorial Passo a Passo
    this.painel.querySelector('#btn-rever-tutorial')?.addEventListener('click', () => {
      this.fechar();
      this.callbacks.onAbrirTutorial?.();
    });

    // Slider de BPM
    const sliderBpm = this.painel.querySelector<HTMLInputElement>('#slider-config-bpm');
    const textoBpm = this.painel.querySelector<HTMLElement>('#texto-config-bpm');
    sliderBpm?.addEventListener('input', () => {
      const bpm = parseInt(sliderBpm.value, 10) || 72;
      this.config.frequenciaCardiacaBpm = bpm;
      if (textoBpm) textoBpm.textContent = `${bpm} BPM`;
      salvarConfiguracoes(this.config);
      this.callbacks.onMudarBpm?.(bpm);
    });

    // Switches de Recursos Individuais (Etapa 4)
    this.conectarSwitchRecurso('#check-batimento', 'batimentoCardiaco');
    this.conectarSwitchRecurso('#check-respiracao', 'respiracaoPulmoes');
    this.conectarSwitchRecurso('#check-fluxo', 'fluxoSanguineo');
    this.conectarSwitchRecurso('#check-rotacao', 'autoRotacao');
    this.conectarSwitchRecurso('#check-ghosting', 'ghostingOclusao');
    this.conectarSwitchRecurso('#check-narracao', 'narracaoVoz');
    this.conectarSwitchRecurso('#check-efeitos-pele', 'efeitosPele');
    this.conectarSwitchRecurso('#check-sons', 'sonsEfeitos');
    this.conectarSwitchRecurso('#check-modo-canhoto', 'modoCanhoto');

    // Velocidade da Pronúncia / TTS
    const botoesVoz = this.painel.querySelectorAll<HTMLButtonElement>('.btn-opcao-voz');
    botoesVoz.forEach((btn) => {
      btn.addEventListener('click', () => {
        const taxa = parseFloat(btn.getAttribute('data-velocidade-voz') || '0.78');
        this.config.velocidadeVoz = Number.isFinite(taxa) ? taxa : 0.78;
        salvarConfiguracoes(this.config);
        this.atualizarCamposInterface();
        this.callbacks.onMudarConfiguracao('velocidadeVoz', this.config.velocidadeVoz, this.config);
      });
    });

    // Switch de Modo Feminino / Masculino
    const checkFem = this.painel.querySelector<HTMLInputElement>('#check-modo-feminino');
    checkFem?.addEventListener('change', () => {
      const val = checkFem.checked;
      this.config.modoReprodutorFeminino = val;
      salvarConfiguracoes(this.config);
      this.callbacks.onAlternarModoFeminino?.(val);
      this.callbacks.onMudarConfiguracao('modoReprodutorFeminino', val, this.config);
    });

    // Restaurar Padrão
    this.painel.querySelector('#btn-restaurar-padrao')?.addEventListener('click', () => {
      const padrao = gerarConfiguracaoPadrao();
      this.config = padrao;
      salvarConfiguracoes(this.config);
      this.atualizarCamposInterface();
      this.callbacks.onRestaurarPadrao();
      this.callbacks.onAplicarPreset(padrao.preset, padrao);
    });

    // Calibrador Automático Universal de Aparelho (funciona em qualquer celular ou desktop)
    const diag = diagnosticarHardwareAparelho();
    const elModeloCard = this.painel.querySelector('#card-recomendacao-modelo-texto');
    const elDescCard = this.painel.querySelector('#card-recomendacao-descricao-texto');
    if (elModeloCard) elModeloCard.textContent = diag.rotuloTier;
    if (elDescCard) elDescCard.textContent = diag.descricao;

    const btnCalibrar = this.painel.querySelector<HTMLButtonElement>('#btn-aplicar-perfil-universal');
    btnCalibrar?.addEventListener('click', () => {
      const novoPreset = diag.presetRecomendado;
      const base = gerarConfiguracaoPadrao(novoPreset);
      base.limiteFps = diag.fpsAlvo;
      base.escalaResolucao = diag.escalaAlvo;
      base.modoReprodutorFeminino = this.config.modoReprodutorFeminino;
      base.modoCanhoto = this.config.modoCanhoto;
      base.velocidadeVoz = this.config.velocidadeVoz;
      base.tamanhoFonteFicha = this.config.tamanhoFonteFicha;
      this.config = base;
      salvarConfiguracoes(this.config);
      this.atualizarCamposInterface();
      this.callbacks.onAplicarPreset(novoPreset, this.config);

      btnCalibrar.textContent = `Calibrado (${diag.fpsAlvo} FPS Estáveis) ✓`;
      setTimeout(() => {
        btnCalibrar.textContent = 'Calibrar Automaticamente para Este Aparelho';
      }, 2200);
    });
  }

  private conectarSwitchRecurso(seletor: string, chave: keyof ConfiguracoesAppV2): void {
    const input = this.painel.querySelector<HTMLInputElement>(seletor);
    input?.addEventListener('change', () => {
      const val = input.checked;
      (this.config as any)[chave] = val;
      this.config.preset = 'personalizado';
      this.atualizarPillsPresets();
      if (chave === 'batimentoCardiaco') {
        const containerBpm = this.painel.querySelector<HTMLElement>('#container-config-bpm');
        if (containerBpm) containerBpm.style.display = val ? '' : 'none';
      }
      salvarConfiguracoes(this.config);
      this.callbacks.onMudarConfiguracao(chave, val, this.config);
    });
  }

  public aplicarPresetCompleto(preset: PresetQualidade): void {
    const presetGrafico = gerarConfiguracaoPadrao(preset);
    // Trocar perfil gráfico (Leve / Equilibrado / Avançado) altera SOMENTE desempenho e gráficos.
    // Todas as animações fisiológicas, camadas e preferências do usuário continuam intactas.
    this.config = {
      ...this.config,
      preset: presetGrafico.preset,
      limiteFps: presetGrafico.limiteFps,
      escalaResolucao: presetGrafico.escalaResolucao,
      antialiasing: presetGrafico.antialiasing,
      qualidadeShaders: presetGrafico.qualidadeShaders,
      qualidadeGeometria: presetGrafico.qualidadeGeometria,
      ajusteAutomaticoResolucao: presetGrafico.ajusteAutomaticoResolucao,
    };
    salvarConfiguracoes(this.config);
    this.atualizarCamposInterface();
    this.callbacks.onAplicarPreset(preset, this.config);
  }

  private atualizarPillsPresets(): void {
    const tag = this.painel.querySelector<HTMLSpanElement>('#tag-preset-atual');
    if (tag) {
      const nomes = {
        leve: 'Leve',
        equilibrado: 'Equilibrado',
        alto: 'Avançado',
        personalizado: 'Personalizado',
      };
      tag.textContent = nomes[this.config.preset] || 'Personalizado';
    }

    const pills = this.painel.querySelectorAll<HTMLButtonElement>('.pill-preset');
    pills.forEach((p) => {
      const data = p.getAttribute('data-preset');
      const ativo = data === this.config.preset;
      p.classList.toggle('ativo', ativo);
      p.setAttribute('aria-pressed', String(ativo));
    });
  }

  private renderizarSegmentosFigado(): void {
    const container = this.painel.querySelector('#config-lista-segmentos-figado') as HTMLElement;
    if (!container) return;
    container.innerHTML = '';

    for (const seg of SEGMENTOS_FIGADO_LISTA) {
      const linha = document.createElement('div');
      linha.className = 'flt-seg';
      linha.innerHTML = `
        <div class="flt-seg-topo">
          <button type="button" class="flt-seg-nome" title="Focar em 3D">
            <span class="flt-seg-titulo">${seg.nomePt}</span>
          </button>
          <label class="switch-camada" title="Mostrar ou ocultar">
            <input type="checkbox" class="check-seg-figado" checked />
            <span class="switch-trilho" style="--cor-ativa: #d97706"></span>
          </label>
        </div>
        <div class="flt-seg-opacidade">
          <input type="range" class="flt-slider slider-opacidade-seg" min="0" max="100" value="100" step="5" aria-label="Opacidade" />
          <span class="valor-opacidade-seg">100%</span>
        </div>
      `;

      linha.querySelector('.flt-seg-nome')?.addEventListener('click', () => {
        this.callbacks.onSelecionarSegmentoFigado?.(seg.id);
      });

      const checkVis = linha.querySelector('.check-seg-figado') as HTMLInputElement;
      checkVis.addEventListener('change', () => {
        this.callbacks.onAlternarVisibilidadeSegmentoFigado?.(seg.id, checkVis.checked);
      });

      const sliderOp = linha.querySelector('.slider-opacidade-seg') as HTMLInputElement;
      const textoOp = linha.querySelector('.valor-opacidade-seg') as HTMLElement;
      sliderOp.addEventListener('input', () => {
        const val = parseInt(sliderOp.value, 10);
        textoOp.textContent = `${val}%`;
        this.callbacks.onMudarOpacidadeSegmentoFigado?.(seg.id, val / 100);
      });

      container.appendChild(linha);
    }
  }

  public atualizarCamposInterface(): void {
    this.atualizarPillsPresets();

    const seletorFps = this.painel.querySelector<HTMLSelectElement>('#select-limite-fps');
    if (seletorFps) seletorFps.value = String(this.config.limiteFps);

    // Resolução
    const slider = this.painel.querySelector<HTMLInputElement>('#slider-resolucao');
    const valorSlider = this.painel.querySelector<HTMLSpanElement>('#valor-slider-resolucao');
    const pct = Math.round(this.config.escalaResolucao * 100);
    if (slider) {
      slider.value = String(pct);
      slider.style.setProperty('--progresso-slider', `${((pct - 50) / 150) * 100}%`);
    }
    if (valorSlider) valorSlider.textContent = `${pct}%`;

    // Antialiasing & Sombras
    const checkAA = this.painel.querySelector<HTMLInputElement>('#check-antialiasing');
    if (checkAA) checkAA.checked = this.config.antialiasing;

    // Shaders
    const botoesShaders = this.painel.querySelectorAll<HTMLButtonElement>('.btn-opcao-shader');
    botoesShaders.forEach((b) => {
      const modo = b.getAttribute('data-shader');
      b.classList.toggle('ativo', modo === this.config.qualidadeShaders);
    });

    const botoesGeometria = this.painel.querySelectorAll<HTMLButtonElement>('.btn-opcao-geometria');
    botoesGeometria.forEach((b) => {
      const qualidade = b.getAttribute('data-geometria');
      b.classList.toggle('ativo', qualidade === this.config.qualidadeGeometria);
    });

    // FPS Counter & Ajuste Automático de Nitidez
    const checkFps = this.painel.querySelector<HTMLInputElement>('#check-mostrar-fps');
    if (checkFps) checkFps.checked = this.config.mostrarContadorFps;
    const checkAutoRes = this.painel.querySelector<HTMLInputElement>('#check-ajuste-auto-res');
    if (checkAutoRes) checkAutoRes.checked = Boolean(this.config.ajusteAutomaticoResolucao);

    // BPM Slider (exibe apenas quando Batimento Cardíaco estiver ativo)
    const containerBpm = this.painel.querySelector<HTMLElement>('#container-config-bpm');
    if (containerBpm) {
      containerBpm.style.display = this.config.batimentoCardiaco ? '' : 'none';
    }
    const sliderBpm = this.painel.querySelector<HTMLInputElement>('#slider-config-bpm');
    const textoBpm = this.painel.querySelector<HTMLElement>('#texto-config-bpm');
    const bpm = this.config.frequenciaCardiacaBpm || 72;
    if (sliderBpm) sliderBpm.value = String(bpm);
    if (textoBpm) textoBpm.textContent = `${bpm} BPM`;

    // Velocidade da Voz
    const botoesVoz = this.painel.querySelectorAll<HTMLButtonElement>('.btn-opcao-voz');
    botoesVoz.forEach((btn) => {
      const taxa = parseFloat(btn.getAttribute('data-velocidade-voz') || '0.78');
      const ativo = Math.abs(taxa - (this.config.velocidadeVoz ?? 0.78)) < 0.05;
      btn.classList.toggle('ativo', ativo);
      btn.setAttribute('aria-pressed', String(ativo));
    });

    // Recursos
    this.definirCheck('#check-batimento', this.config.batimentoCardiaco);
    this.definirCheck('#check-respiracao', this.config.respiracaoPulmoes);
    this.definirCheck('#check-fluxo', this.config.fluxoSanguineo);
    this.definirCheck('#check-modo-feminino', this.config.modoReprodutorFeminino);
    this.definirCheck('#check-rotacao', this.config.autoRotacao);
    this.definirCheck('#check-ghosting', this.config.ghostingOclusao);
    this.definirCheck('#check-narracao', this.config.narracaoVoz);
    this.definirCheck('#check-efeitos-pele', this.config.efeitosPele);
    this.definirCheck('#check-sons', this.config.sonsEfeitos);
    this.definirCheck('#check-modo-canhoto', this.config.modoCanhoto);
  }

  private definirCheck(seletor: string, valor: boolean): void {
    const el = this.painel.querySelector<HTMLInputElement>(seletor);
    if (el) el.checked = valor;
  }
}
