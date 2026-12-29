// ============================================================================
// src/ui/drawer.ts
// Inspector de Metadados Anatômicos (Ficha Clínica 3D).
// No Mobile: Bottom Sheet com 3 alturas (fechado, parcial / peek 125px, cheio 62dvh),
// arrastável por toque com alça gestual que nunca cobre o modelo por completo.
// No Desktop: Barra lateral elegante à direita (layout preservado).
// ============================================================================

export type AlturaGaveta = 'fechado' | 'parcial' | 'cheio';

export interface DadosGavetaAnatomica {
  id: string;
  fma: string;
  nomePt: string;
  nomeEn: string;
  nomeLa: string;
  sistema: string;
  regiao: string;
  descricao: string;
  funcoes: string;
  origem?: string;
  insercao?: string;
  inervacao?: string;
  avisoAnatomico?: string;
  ehSegmentoFigado?: boolean;
}

export interface GavetaLateralConfig {
  onFocar: () => void;
  onIsolar: () => void;
  onMostrarTudo?: () => void;
  onDesfazer?: () => void;
  onAlternarTransparencia: () => void;
  onAlternarRotulos?: () => void;
  onOcultar: () => void;
  onDescascar?: () => void;
  onAlternarFavorito?: (dados: DadosGavetaAnatomica) => boolean;
  ehFavorito?: (id: string) => boolean;
  onMudarOpacidadePeca?: (id: string, opacidade: number) => void;
  onAbrirSegmentosFigado?: () => void;
  onAlternarBatimento?: (ativo: boolean) => void;
  onFechar: () => void;
  onMudancaAltura?: (altura: AlturaGaveta) => void;
}

export class GavetaLateralAnatomica {
  private container: HTMLElement;
  private config: GavetaLateralConfig;
  private dadosAtuais: DadosGavetaAnatomica | null = null;
  private alturaAtual: AlturaGaveta = 'fechado';
  private btnExpandir!: HTMLButtonElement;
  private rafId: number | null = null;

  constructor(config: GavetaLateralConfig) {
    this.config = config;

    let gavetaEl = document.getElementById('gaveta-lateral-anatomica');
    if (!gavetaEl) {
      gavetaEl = document.createElement('aside');
      gavetaEl.id = 'gaveta-lateral-anatomica';
      gavetaEl.className = 'gaveta-lateral oculta';
      document.body.appendChild(gavetaEl);
    }
    this.container = gavetaEl;

    this.construirEstrutura();
  }

  private construirEstrutura(): void {
    this.container.innerHTML = `
      <div class="gaveta-backdrop" id="gaveta-backdrop" aria-hidden="true"></div>
      <div class="gaveta-conteudo" id="gaveta-conteudo">
        <!-- Alça gestual de toque / drag handle para o bottom sheet mobile -->
        <div class="gaveta-alca-container" id="gaveta-alca-touch">
          <div class="gaveta-alca"></div>
        </div>

        <!-- Topo da gaveta: Badges, Botão Expandir/Encolher e Botão Fechar -->
        <div class="gaveta-cabecalho">
          <div class="gaveta-tag-fma">
            <span class="badge-fma" id="gaveta-badge-fma">FMA</span>
            <span class="badge-sistema" id="gaveta-badge-sistema">Sistema</span>
            <span class="badge-regiao" id="gaveta-badge-regiao">Região</span>
          </div>
          <div class="gaveta-cabecalho-acoes">
            <button type="button" class="btn-gaveta-acao-topo" id="btn-expandir-gaveta" title="Expandir ficha anatômica completa" aria-label="Expandir">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="icone-expandir">
                <path d="m18 15-6-6-6 6"/>
              </svg>
            </button>
            <button type="button" class="btn-gaveta-fechar" id="btn-fechar-gaveta" title="Fechar painel e desmarcar" aria-label="Fechar">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
        </div>

        <!-- Título Anatômico -->
        <div class="gaveta-titulos">
          <div class="gaveta-titulo-linha">
            <h2 class="gaveta-nome-pt" id="gaveta-nome-pt">Estrutura Anatômica</h2>
            <button type="button" class="btn-pronuncia-audio" id="btn-pronuncia-audio" title="Ouvir pronúncia médica em Português e Latim" aria-label="Ouvir pronúncia">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
              </svg>
            </button>
          </div>
          <p class="gaveta-nome-en-la" id="gaveta-nome-en-la">Scientific Name • Nomenclatura Latina</p>
        </div>

        <!-- Barra de Ações Rápidas 3D: 4 Ações Executivas (44x44px alvos de toque) -->
        <div class="gaveta-acoes-rapidas">
          <button type="button" class="btn-acao-rapida" id="btn-acao-focar" title="Aproximar câmera e centralizar esta estrutura">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <circle cx="12" cy="12" r="3"></circle>
              <line x1="12" y1="2" x2="12" y2="5"></line>
              <line x1="12" y1="19" x2="12" y2="22"></line>
              <line x1="2" y1="12" x2="5" y2="12"></line>
              <line x1="19" y1="12" x2="22" y2="12"></line>
            </svg>
            <span>Focar</span>
          </button>

          <button type="button" class="btn-acao-rapida" id="btn-acao-isolar" title="Isolar apenas esta seleção 3D">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="4"></circle>
              <path d="M4.93 4.93a10 10 0 0 1 14.14 0"></path>
              <path d="M19.07 19.07a10 10 0 0 1-14.14 0"></path>
            </svg>
            <span id="rotulo-acao-isolar">Isolar</span>
          </button>

          <button type="button" class="btn-acao-rapida" id="btn-acao-desfazer" title="Desfazer isolamento ou ocultação">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9 14 4 9l5-5"></path>
              <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11"></path>
            </svg>
            <span>Desfazer</span>
          </button>

          <button type="button" class="btn-acao-rapida" id="btn-acao-transparencia" title="Alternar modo de transparência Raio-X">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="8" cy="12" r="6"></circle>
              <circle cx="16" cy="12" r="6"></circle>
            </svg>
            <span>Raio-X</span>
          </button>

          <button type="button" class="btn-acao-rapida" id="btn-acao-ocultar" title="Ocultar temporariamente esta peça">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="9" stroke-dasharray="3 3"></circle>
              <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line>
            </svg>
            <span>Ocultar</span>
          </button>

          <button type="button" class="btn-acao-rapida" id="btn-acao-descascar" title="Oculta esta camada e seleciona a estrutura logo atrás">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
              <polyline points="2 12 12 17 22 12"></polyline>
              <polyline points="2 17 12 22 22 17"></polyline>
            </svg>
            <span>Descascar</span>
          </button>

          <button type="button" class="btn-acao-rapida" id="btn-acao-favorito" title="Salvar no Caderno de Estudos">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
            </svg>
            <span id="rotulo-acao-favorito">Salvar</span>
          </button>

          <button type="button" class="btn-acao-rapida btn-ajuste-fonte-acao" id="btn-fonte-menos" title="Diminuir tamanho da fonte da ficha" aria-label="Fonte Menor">
            <span class="icone-fonte-texto">A-</span>
            <span>Texto -</span>
          </button>

          <button type="button" class="btn-acao-rapida btn-ajuste-fonte-acao" id="btn-fonte-mais" title="Aumentar tamanho da fonte da ficha" aria-label="Fonte Maior">
            <span class="icone-fonte-texto">A+</span>
            <span>Texto +</span>
          </button>
        </div>

        <!-- Seções Clínicas e Fisiológicas (visíveis em altura 'cheio' com rolagem suave) -->
        <div class="gaveta-secoes-rolagem" id="gaveta-secoes-rolagem">
          <!-- Aviso Anatômico Discreto (ex.: Modo Feminino ou Ceco HRA) -->
          <div class="gaveta-aviso-anatomico oculta" id="gaveta-aviso-anatomico">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2.2" style="flex-shrink:0; margin-top:2px;">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <span id="gaveta-aviso-texto"></span>
          </div>

          <!-- Controle de Opacidade Individual da Peça (0% a 100%) -->
          <div class="gaveta-opacidade-individual">
            <div class="gaveta-opacidade-topo">
              <span>Opacidade desta estrutura</span>
              <strong id="gaveta-opacidade-valor">100%</strong>
            </div>
            <input type="range" id="gaveta-slider-opacidade" min="5" max="100" value="100" step="5" class="slider-clinico" />
            <button type="button" id="btn-gaveta-segmentos-figado" class="btn-gaveta-figado oculta">
              Ver todos os 10 Segmentos Hepáticos + Vesícula (BodyParts3D)
            </button>
          </div>

          <!-- 1. Descrição Anatômica -->
          <div class="gaveta-card-secao">
            <div class="secao-titulo">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#06b6d4" stroke-width="2.2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
              </svg>
              <span>Descrição Anatômica</span>
            </div>
            <p class="secao-corpo" id="gaveta-descricao">...</p>
          </div>

          <!-- 2. Funções Fisiológicas / Ações -->
          <div class="gaveta-card-secao">
            <div class="secao-titulo">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.2">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
              </svg>
              <span>Funções Fisiológicas & Ações</span>
            </div>
            <p class="secao-corpo" id="gaveta-funcoes">...</p>
          </div>

          <!-- Ação especial: Batimento Cardíaco direto na peça quando for cardiovascular -->
          <div class="gaveta-card-secao oculta" id="secao-acao-cardiaca">
            <button type="button" class="btn-gaveta-pulso" id="btn-gaveta-pulso">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#ef4444" stroke="#ef4444" stroke-width="2">
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path>
              </svg>
              <span id="gaveta-pulso-texto">Ativar Batimento Cardíaco (72 BPM)</span>
            </button>
          </div>

          <!-- 3. Origem e Inserção (para músculos e fixações) -->
          <div class="gaveta-card-secao oculta" id="secao-origem-insercao">
            <div class="secao-titulo">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
              </svg>
              <span>Fixações Anatômicas (Origem & Inserção)</span>
            </div>
            <div class="subitem-fixacao" id="box-origem">
              <strong>Origem:</strong>
              <span id="gaveta-origem">-</span>
            </div>
            <div class="subitem-fixacao" id="box-insercao">
              <strong>Inserção:</strong>
              <span id="gaveta-insercao">-</span>
            </div>
          </div>

          <!-- 4. Inervação -->
          <div class="gaveta-card-secao oculta" id="secao-inervacao">
            <div class="secao-titulo">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#eab308" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
              </svg>
              <span>Inervação & Controle Neural</span>
            </div>
            <p class="secao-corpo" id="gaveta-inervacao">...</p>
          </div>
        </div>
      </div>
    `;

    this.btnExpandir = this.container.querySelector('#btn-expandir-gaveta')!;

    // Vincular botões
    const btnFechar = this.container.querySelector('#btn-fechar-gaveta');
    btnFechar?.addEventListener('click', () => {
      this.fechar();
      this.config.onFechar();
    });

    const backdrop = this.container.querySelector('#gaveta-backdrop');
    backdrop?.addEventListener('click', () => {
      if (this.alturaAtual === 'cheio') {
        this.definirAltura('parcial');
      } else {
        this.fechar();
        this.config.onFechar();
      }
    });

    this.btnExpandir.addEventListener('click', () => {
      if (this.alturaAtual === 'parcial') {
        this.definirAltura('cheio');
      } else {
        this.definirAltura('parcial');
      }
    });

    this.container.querySelector('#btn-acao-focar')?.addEventListener('click', () => {
      this.config.onFocar();
    });

    this.container.querySelector('#btn-acao-isolar')?.addEventListener('click', () => {
      this.config.onIsolar();
    });

    this.container.querySelector('#btn-acao-desfazer')?.addEventListener('click', () => {
      this.config.onDesfazer?.();
    });

    this.container.querySelector('#btn-acao-transparencia')?.addEventListener('click', () => {
      this.config.onAlternarTransparencia();
    });

    this.container.querySelector('#btn-acao-ocultar')?.addEventListener('click', () => {
      this.config.onOcultar();
    });

    this.container.querySelector('#btn-acao-descascar')?.addEventListener('click', () => {
      if (this.config.onDescascar) {
        this.config.onDescascar();
      } else {
        this.config.onOcultar();
      }
    });

    this.container.querySelector('#btn-acao-favorito')?.addEventListener('click', () => {
      if (this.dadosAtuais && this.config.onAlternarFavorito) {
        const salvo = this.config.onAlternarFavorito(this.dadosAtuais);
        this.atualizarEstadoFavorito(salvo);
      }
    });

    const sliderOp = this.container.querySelector('#gaveta-slider-opacidade') as HTMLInputElement;
    const valorOp = this.container.querySelector('#gaveta-opacidade-valor') as HTMLElement;
    sliderOp?.addEventListener('input', () => {
      const val = parseInt(sliderOp.value, 10);
      if (valorOp) valorOp.textContent = `${val}%`;
      if (this.dadosAtuais) {
        this.config.onMudarOpacidadePeca?.(this.dadosAtuais.id, val / 100);
      }
    });

    const btnSegsFigado = this.container.querySelector('#btn-gaveta-segmentos-figado');
    btnSegsFigado?.addEventListener('click', () => {
      this.config.onAbrirSegmentosFigado?.();
    });

    const btnPulso = this.container.querySelector('#btn-gaveta-pulso');
    btnPulso?.addEventListener('click', () => {
      this.config.onAlternarBatimento?.(true);
      const texto = this.container.querySelector('#gaveta-pulso-texto');
      if (texto) texto.textContent = 'Batimento Cardíaco Ativo (72 BPM)';
    });

    // Configurar toque e arrasto na alça (drag to resize/close)
    this.configurarArrastoBottomsheet();
    this.configurarErgonomia();
  }

  private limparEstilosArrasto(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.container.classList.remove('gaveta-arrastando');
    const conteudo = this.container.querySelector('#gaveta-conteudo') as HTMLElement | null;
    const backdrop = this.container.querySelector('#gaveta-backdrop') as HTMLElement | null;
    if (conteudo) {
      conteudo.style.transition = '';
      conteudo.style.transform = '';
      conteudo.style.maxHeight = '';
      conteudo.style.opacity = '';
      conteudo.style.willChange = '';
    }
    if (backdrop) {
      backdrop.style.opacity = '';
    }
  }

  private configurarArrastoBottomsheet(): void {
    const alca = this.container.querySelector('#gaveta-alca-touch') as HTMLElement | null;
    const cabecalho = this.container.querySelector('.gaveta-cabecalho') as HTMLElement | null;
    const titulos = this.container.querySelector('.gaveta-titulos') as HTMLElement | null;
    const conteudo = this.container.querySelector('#gaveta-conteudo') as HTMLElement | null;
    const backdrop = this.container.querySelector('#gaveta-backdrop') as HTMLElement | null;
    if (!alca || !conteudo) return;

    const zonasArrasto = [alca, cabecalho, titulos].filter((el): el is HTMLElement => Boolean(el));

    let startY = 0;
    let currentY = 0;
    let lastY = 0;
    let lastTime = 0;
    let velocidadeY = 0;
    let alturaConteudo = 0;
    let arrastando = false;
    let moveu = false;
    let pointerIdAtivo: number | null = null;
    let zonaAtiva: HTMLElement | null = null;
    let alturaAoIniciar: AlturaGaveta = 'fechado';

    const aplicarFrameArrasto = (deltaY: number): void => {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
      }
      this.rafId = requestAnimationFrame(() => {
        this.rafId = null;
        if (!arrastando) return;

        let offsetY = 0;
        if (alturaAoIniciar === 'cheio') {
          if (deltaY >= 0) {
            offsetY = deltaY;
            if (backdrop) {
              const progresso = Math.max(0, 1 - deltaY / Math.max(220, alturaConteudo));
              backdrop.style.opacity = progresso.toFixed(3);
            }
          } else {
            offsetY = Math.max(-28, deltaY * 0.18);
          }
        } else if (alturaAoIniciar === 'parcial') {
          if (deltaY >= 0) {
            offsetY = deltaY;
            const opacidade = Math.max(0.35, 1 - deltaY / 220);
            conteudo.style.opacity = opacidade.toFixed(3);
          } else {
            offsetY = Math.max(-140, deltaY * 0.7);
            conteudo.style.opacity = '';
          }
        }

        conteudo.style.transform = `translate3d(0, ${offsetY}px, 0)`;
      });
    };

    const iniciarArrasto = (e: PointerEvent, zona: HTMLElement): void => {
      if (window.innerWidth > 768) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const alvo = e.target as HTMLElement | null;
      if (alvo?.closest('button, a, input, select, textarea')) return;

      arrastando = true;
      moveu = zona === alca;
      pointerIdAtivo = e.pointerId;
      zonaAtiva = zona;
      startY = e.clientY;
      currentY = startY;
      lastY = startY;
      lastTime = performance.now();
      velocidadeY = 0;
      alturaAoIniciar = this.alturaAtual;
      alturaConteudo = conteudo.getBoundingClientRect().height || window.innerHeight * 0.64;

      try {
        zona.setPointerCapture(e.pointerId);
      } catch {}

      if (moveu) {
        this.container.classList.add('gaveta-arrastando');
      }
    };

    const moverArrasto = (e: PointerEvent): void => {
      if (!arrastando || (pointerIdAtivo !== null && e.pointerId !== pointerIdAtivo)) return;
      if (window.innerWidth > 768) return;

      currentY = e.clientY;
      const deltaY = currentY - startY;

      if (!moveu) {
        if (Math.abs(deltaY) < 3) return;
        moveu = true;
        this.container.classList.add('gaveta-arrastando');
      }

      const agora = performance.now();
      const dt = agora - lastTime;
      if (dt >= 8) {
        const velInst = (currentY - lastY) / dt;
        velocidadeY = velocidadeY * 0.35 + velInst * 0.65;
        lastY = currentY;
        lastTime = agora;
      }

      aplicarFrameArrasto(deltaY);
    };

    const finalizarArrasto = (e: PointerEvent, cancelado: boolean): void => {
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

      if (cancelado || !houveMovimento) return;

      const deltaY = currentY - startY;

      if (alturaAoIniciar === 'parcial') {
        if (deltaY < -30 || (velocidadeY < -0.3 && deltaY < -12)) {
          this.definirAltura('cheio');
        } else if (deltaY > 36 || (velocidadeY > 0.3 && deltaY > 12)) {
          this.fechar();
          this.config.onFechar();
        }
      } else if (alturaAoIniciar === 'cheio') {
        const limiteFecharDireto = Math.max(170, alturaConteudo * 0.52);
        if (deltaY > limiteFecharDireto || (velocidadeY > 0.85 && deltaY > 70)) {
          this.fechar();
          this.config.onFechar();
        } else if (deltaY > 38 || (velocidadeY > 0.3 && deltaY > 14)) {
          this.definirAltura('parcial');
        }
      }
    };

    zonasArrasto.forEach((zona) => {
      zona.addEventListener('pointerdown', (e) => iniciarArrasto(e, zona));
      zona.addEventListener('pointermove', moverArrasto);
      zona.addEventListener('pointerup', (e) => finalizarArrasto(e, false));
      zona.addEventListener('pointercancel', (e) => finalizarArrasto(e, true));
    });
  }

  /**
   * Exibe e atualiza a gaveta com os metadados da peça clicada.
   */
  public atualizarEstadoFavorito(salvo: boolean): void {
    const btn = this.container.querySelector('#btn-acao-favorito');
    const rot = this.container.querySelector('#rotulo-acao-favorito');
    btn?.classList.toggle('ativo', salvo);
    if (rot) rot.textContent = salvo ? 'Salvo ★' : 'Salvar';
  }

  public exibir(dados: DadosGavetaAnatomica, modoInicial?: AlturaGaveta): void {
    this.interromperFala();
    this.dadosAtuais = dados;
    this.atualizarEstadoFavorito(Boolean(this.config.ehFavorito?.(dados.id)));

    const elBadgeFma = this.container.querySelector('#gaveta-badge-fma');
    const elBadgeSistema = this.container.querySelector('#gaveta-badge-sistema');
    const elBadgeRegiao = this.container.querySelector('#gaveta-badge-regiao');
    const elNomePt = this.container.querySelector('#gaveta-nome-pt');
    const elNomeEnLa = this.container.querySelector('#gaveta-nome-en-la');
    const elDescricao = this.container.querySelector('#gaveta-descricao');
    const elFuncoes = this.container.querySelector('#gaveta-funcoes');
    const elOrigem = this.container.querySelector('#gaveta-origem');
    const elInsercao = this.container.querySelector('#gaveta-insercao');
    const elInervacao = this.container.querySelector('#gaveta-inervacao');
    const elAvisoBox = this.container.querySelector('#gaveta-aviso-anatomico');
    const elAvisoTexto = this.container.querySelector('#gaveta-aviso-texto');
    const sliderOp = this.container.querySelector('#gaveta-slider-opacidade') as HTMLInputElement;
    const valorOp = this.container.querySelector('#gaveta-opacidade-valor') as HTMLElement;
    const btnSegsFigado = this.container.querySelector('#btn-gaveta-segmentos-figado');
    const secaoCardiaca = this.container.querySelector('#secao-acao-cardiaca');
    const secaoOrigemInsercao = this.container.querySelector('#secao-origem-insercao');

    if (elBadgeFma) elBadgeFma.textContent = dados.fma || dados.id;
    if (elBadgeSistema) {
      elBadgeSistema.textContent = this.formatarNomeSistema(dados.sistema);
      elBadgeSistema.className = `badge-sistema badge-sys-${dados.sistema}`;
    }
    if (elBadgeRegiao) elBadgeRegiao.textContent = this.formatarNomeRegiao(dados.regiao);

    if (elNomePt) elNomePt.textContent = dados.nomePt;
    if (elNomeEnLa) elNomeEnLa.textContent = `${dados.nomeEn} • Código: ${dados.fma || dados.id}`;

    if (elDescricao) elDescricao.textContent = dados.descricao;
    if (elFuncoes) elFuncoes.textContent = dados.funcoes;

    // Seção de Fixações (Origem & Inserção)
    const temOrigem = Boolean(dados.origem && dados.origem !== '-' && dados.origem.trim().length > 0);
    const temInsercao = Boolean(dados.insercao && dados.insercao !== '-' && dados.insercao.trim().length > 0);
    const temFixacoes = temOrigem || temInsercao;

    if (secaoOrigemInsercao) {
      secaoOrigemInsercao.classList.toggle('oculta', !temFixacoes);
    }
    const boxOrigem = this.container.querySelector('#box-origem') as HTMLElement;
    const boxInsercao = this.container.querySelector('#box-insercao') as HTMLElement;
    if (boxOrigem) boxOrigem.classList.toggle('oculta', !temOrigem);
    if (boxInsercao) boxInsercao.classList.toggle('oculta', !temInsercao);

    if (elOrigem && temOrigem) elOrigem.textContent = dados.origem!;
    if (elInsercao && temInsercao) elInsercao.textContent = dados.insercao!;

    // Seção de Inervação
    const secaoInervacao = this.container.querySelector('#secao-inervacao') as HTMLElement;
    const temInervacao = Boolean(dados.inervacao && dados.inervacao !== '-' && dados.inervacao.trim().length > 0);
    if (secaoInervacao) {
      secaoInervacao.classList.toggle('oculta', !temInervacao);
    }
    if (elInervacao && temInervacao) {
      elInervacao.textContent = dados.inervacao!;
    }

    // Seção Cardíaca
    const ehCardiaca = dados.sistema === 'cardiac' || dados.sistema === 'cardiovascular' || dados.id.startsWith('FJ24') || dados.id.startsWith('FJ26');
    if (secaoCardiaca) {
      secaoCardiaca.classList.toggle('oculta', !ehCardiaca);
    }

    if (elAvisoBox && elAvisoTexto) {
      if (dados.avisoAnatomico) {
        elAvisoTexto.textContent = dados.avisoAnatomico;
        elAvisoBox.classList.remove('oculta');
      } else {
        elAvisoBox.classList.add('oculta');
      }
    }

    if (sliderOp) sliderOp.value = '100';
    if (valorOp) valorOp.textContent = '100%';

    if (btnSegsFigado) {
      btnSegsFigado.classList.toggle('oculta', !dados.ehSegmentoFigado);
    }

    // No mobile, abre por padrão no modo 'parcial' (peek não invasivo) para não cobrir o modelo 3D!
    const ehMobile = typeof window !== 'undefined' && window.innerWidth <= 768;
    const alturaAlvo = modoInicial || (ehMobile ? 'parcial' : 'cheio');
    this.definirAltura(alturaAlvo);
  }

  public definirAltura(altura: AlturaGaveta): void {
    this.limparEstilosArrasto();
    this.alturaAtual = altura;
    if (altura === 'fechado') {
      this.fechar();
      return;
    }

    this.container.classList.remove('oculta');
    this.container.classList.toggle('gaveta-parcial', altura === 'parcial');
    this.container.classList.toggle('gaveta-cheio', altura === 'cheio');
    if (typeof document !== 'undefined') {
      document.body.classList.add('gaveta-mobile-aberta');
    }

    requestAnimationFrame(() => {
      if (this.alturaAtual !== 'fechado') {
        this.container.classList.add('gaveta-aberta');
      }
    });

    if (this.btnExpandir) {
      this.btnExpandir.title = altura === 'parcial' ? 'Expandir ficha anatômica' : 'Recolher ficha';
      this.btnExpandir.classList.toggle('expandido', altura === 'cheio');
    }

    this.config.onMudancaAltura?.(altura);
  }

  public obterAltura(): AlturaGaveta {
    return this.alturaAtual;
  }

  private formatarNomeSistema(sys: string): string {
    const mapa: Record<string, string> = {
      skeletal: 'Sistema Esquelético',
      muscular: 'Sistema Muscular',
      nervous: 'Sistema Nervoso',
      cardiac: 'Sistema Cardiovascular',
      respiratory: 'Sistema Respiratório',
      arterial: 'Rede Arterial',
      venous: 'Sistema Venoso',
      digestive: 'Sistema Digestório',
      urinary: 'Sistema Urinário',
      endocrine: 'Sistema Endócrino',
      lymphatic: 'Sistema Linfático',
      sensory: 'Órgãos dos Sentidos',
      connective: 'Tecido Conjuntivo',
      reproductive: 'Sistema Reprodutor',
    };
    return mapa[sys] || sys || 'Anatomia Geral';
  }

  private formatarNomeRegiao(reg: string): string {
    const mapa: Record<string, string> = {
      cabeca_pescoco: 'Cabeça e Pescoço',
      'cabeca-pescoco': 'Cabeça e Pescoço',
      torax: 'Tórax',
      abdome: 'Abdome',
      pelve: 'Pelve',
      'membro-superior': 'Membro Superior',
      'membro-inferior': 'Membro Inferior',
      tronco: 'Tronco',
      corpo: 'Corpo Inteiro',
    };
    return mapa[reg] || reg || 'Corpo Humano';
  }

  public definirEstadoIsolar(isolado: boolean): void {
    const btn = this.container.querySelector('#btn-acao-isolar') as HTMLButtonElement | null;
    if (!btn) return;
    btn.classList.toggle('ativo', isolado);
    const rotulo = this.container.querySelector('#rotulo-acao-isolar');
    if (rotulo) {
      rotulo.textContent = isolado ? 'Restaurar' : 'Isolar';
    }
  }

  public atualizarEstadoDesfazer(podeDesfazer: boolean): void {
    const btn = this.container.querySelector('#btn-acao-desfazer') as HTMLButtonElement | null;
    if (btn) {
      btn.disabled = !podeDesfazer;
      btn.style.opacity = podeDesfazer ? '1' : '0.4';
    }
  }

  public abrir(altura: AlturaGaveta = 'parcial'): void {
    this.definirAltura(altura);
  }

  public fechar(): void {
    this.limparEstilosArrasto();
    this.interromperFala();
    this.alturaAtual = 'fechado';
    this.container.classList.remove('gaveta-aberta', 'gaveta-parcial', 'gaveta-cheio');
    this.container.classList.add('oculta');
    if (typeof document !== 'undefined') {
      document.body.classList.remove('gaveta-mobile-aberta');
    }
    this.config.onMudancaAltura?.('fechado');
  }

  public estaAberta(): boolean {
    return this.alturaAtual !== 'fechado';
  }

  private nivelFonteAtual: 'p' | 'm' | 'g' = 'm';
  private ultimaUtterance: any = null;
  private monitoramentoTtsInterval: any = null;

  private configurarErgonomia(): void {
    const btnFonteMenos = this.container.querySelector('#btn-fonte-menos');
    const btnFonteMais = this.container.querySelector('#btn-fonte-mais');
    const btnPronuncia = this.container.querySelector('#btn-pronuncia-audio');

    try {
      const salva = localStorage.getItem('atlas_fonte_gaveta') as 'p' | 'm' | 'g' | null;
      if (salva) this.aplicarNivelFonte(salva);
    } catch {}

    btnFonteMenos?.addEventListener('click', () => {
      this.ajustarTamanhoFonte(-1);
    });

    btnFonteMais?.addEventListener('click', () => {
      this.ajustarTamanhoFonte(1);
    });

    btnPronuncia?.addEventListener('click', () => {
      this.pronunciarTermo();
    });
  }

  private ajustarTamanhoFonte(delta: number): void {
    const niveis: ('p' | 'm' | 'g')[] = ['p', 'm', 'g'];
    const idxAtual = niveis.indexOf(this.nivelFonteAtual);
    const novoIdx = Math.max(0, Math.min(niveis.length - 1, idxAtual + delta));
    this.aplicarNivelFonte(niveis[novoIdx]);
  }

  private aplicarNivelFonte(nivel: 'p' | 'm' | 'g'): void {
    this.nivelFonteAtual = nivel;
    this.container.classList.remove('fonte-gaveta-p', 'fonte-gaveta-m', 'fonte-gaveta-g');
    this.container.classList.add(`fonte-gaveta-${nivel}`);
    try {
      localStorage.setItem('atlas_fonte_gaveta', nivel);
    } catch {}
  }

  private timeoutSegurancaTts: any = null;
  private timeoutPausaLatim: any = null;
  private falaCancelada = false;
  private velocidadeVoz = 0.78;

  public definirVelocidadeVoz(taxa: number): void {
    if (!Number.isFinite(taxa)) return;
    this.velocidadeVoz = Math.max(0.55, Math.min(1.2, taxa));
    const nativeTTS = typeof window !== 'undefined' ? (window as any).AndroidNativeTTS : null;
    if (nativeTTS && typeof nativeTTS.setSpeechRate === 'function') {
      try {
        nativeTTS.setSpeechRate(this.velocidadeVoz);
      } catch {}
    }
  }

  public interromperFala(): void {
    this.falaCancelada = true;
    if (this.monitoramentoTtsInterval !== null) {
      clearInterval(this.monitoramentoTtsInterval);
      this.monitoramentoTtsInterval = null;
    }
    if (this.timeoutSegurancaTts !== null) {
      clearTimeout(this.timeoutSegurancaTts);
      this.timeoutSegurancaTts = null;
    }
    if (this.timeoutPausaLatim !== null) {
      clearTimeout(this.timeoutPausaLatim);
      this.timeoutPausaLatim = null;
    }
    const nativeTTS = typeof window !== 'undefined' ? (window as any).AndroidNativeTTS : null;
    if (nativeTTS && typeof nativeTTS.stop === 'function') {
      try {
        nativeTTS.stop();
      } catch (err) {
        console.warn('[Pronúncia Nativa] Erro ao parar:', err);
      }
    }

    if (
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof window.speechSynthesis.cancel === 'function'
    ) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
    const btnPronuncia = this.container.querySelector('#btn-pronuncia-audio');
    if (btnPronuncia) {
      btnPronuncia.classList.remove('falando');
      btnPronuncia.setAttribute('title', 'Ouvir pronúncia médica em Português e Latim');
      btnPronuncia.setAttribute('aria-label', 'Ouvir pronúncia');
      btnPronuncia.innerHTML = `
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
        </svg>
      `;
    }
    this.ultimaUtterance = null;
  }

  public pronunciarTermo(): void {
    const btnPronuncia = this.container.querySelector('#btn-pronuncia-audio');
    const nativeTTS = typeof window !== 'undefined' ? (window as any).AndroidNativeTTS : null;

    // Se já estiver falando, o mesmo botão interrompe a fala imediatamente (Play / Stop toggle)
    let estaFalando = btnPronuncia?.classList.contains('falando') || false;
    if (!estaFalando && nativeTTS && typeof nativeTTS.isSpeaking === 'function') {
      try {
        estaFalando = Boolean(nativeTTS.isSpeaking());
      } catch {}
    }
    if (
      !estaFalando &&
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      Boolean(window.speechSynthesis.speaking)
    ) {
      estaFalando = true;
    }

    if (estaFalando) {
      this.interromperFala();
      return;
    }

    const nomePt = (this.dadosAtuais?.nomePt || '').trim();
    const nomeLa = (this.dadosAtuais?.nomeLa || '').trim();
    const frase = nomeLa ? `${nomePt}. Em latim: ${nomeLa}` : nomePt;
    if (!frase) return;

    this.falaCancelada = false;
    const taxaBase = this.velocidadeVoz;
    const taxaLatim = Math.max(0.55, Number((taxaBase * 0.88).toFixed(2)));

    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try { navigator.vibrate(18); } catch {}
    }

    if (btnPronuncia) {
      btnPronuncia.classList.add('falando');
      btnPronuncia.setAttribute('title', 'Parar pronúncia (clique para interromper)');
      btnPronuncia.setAttribute('aria-label', 'Parar pronúncia');
      btnPronuncia.innerHTML = `
        <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" stroke="none">
          <rect x="6" y="6" width="12" height="12" rx="2" ry="2"></rect>
        </svg>
      `;
    }

    // Se a bridge nativa do Android (AndroidNativeTTS) estiver disponível, usa o TextToSpeech do SO
    if (nativeTTS && (typeof nativeTTS.speakAnatomy === 'function' || typeof nativeTTS.speak === 'function')) {
      try {
        if (typeof nativeTTS.speakAnatomy === 'function') {
          nativeTTS.speakAnatomy(nomePt, nomeLa, taxaBase);
        } else {
          if (typeof nativeTTS.setSpeechRate === 'function') {
            nativeTTS.setSpeechRate(taxaBase);
          }
          nativeTTS.speak(frase);
        }

        if (this.monitoramentoTtsInterval !== null) {
          clearInterval(this.monitoramentoTtsInterval);
        }
        if (this.timeoutSegurancaTts !== null) {
          clearTimeout(this.timeoutSegurancaTts);
        }
        // Monitora o término da fala nativa para restaurar o ícone do botão
        this.monitoramentoTtsInterval = setInterval(() => {
          try {
            if (!nativeTTS.isSpeaking()) {
              this.interromperFala();
            }
          } catch {
            this.interromperFala();
          }
        }, 200);

        // Timeout de segurança (máximo 16 segundos para termos longos em cadência didática)
        this.timeoutSegurancaTts = setTimeout(() => {
          if (btnPronuncia?.classList.contains('falando')) {
            this.interromperFala();
          }
        }, 16000);
        return;
      } catch (err) {
        console.warn('[Pronúncia Nativa] Falha ao invocar AndroidNativeTTS, tentando fallback Web Speech:', err);
      }
    }

    // Fallback: Web Speech API com taxa cadenciada e pausa real entre Português e Latim
    if (
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof (window as any).SpeechSynthesisUtterance !== 'undefined'
    ) {
      try {
        if (typeof window.speechSynthesis.cancel === 'function') {
          window.speechSynthesis.cancel();
        }
        if (typeof window.speechSynthesis.resume === 'function') {
          window.speechSynthesis.resume();
        }

        const UtteranceClass = (window as any).SpeechSynthesisUtterance;
        const obterVozPt = () => {
          if (typeof window.speechSynthesis.getVoices !== 'function') return null;
          const vozes = window.speechSynthesis.getVoices();
          if (!vozes || vozes.length === 0) return null;
          return (
            vozes.find((v: any) => v.lang && v.lang.toLowerCase() === 'pt-br') ||
            vozes.find((v: any) => v.lang && v.lang.toLowerCase().startsWith('pt')) ||
            null
          );
        };

        const vozPt = obterVozPt();
        const falarLatim = () => {
          if (this.falaCancelada || !nomeLa) {
            this.interromperFala();
            return;
          }
          const uLa = new UtteranceClass(`Em latim: ${nomeLa}`);
          uLa.lang = 'pt-BR';
          uLa.rate = taxaLatim;
          uLa.pitch = 0.98;
          uLa.volume = 1.0;
          if (vozPt) uLa.voice = vozPt;
          uLa.onend = () => this.interromperFala();
          uLa.onerror = () => this.interromperFala();
          this.ultimaUtterance = uLa;
          (window as any).__ultimaUtteranceAtlas = uLa;
          window.speechSynthesis.speak(uLa);
        };

        const uPt = new UtteranceClass(nomePt || frase);
        uPt.lang = 'pt-BR';
        uPt.rate = taxaBase;
        uPt.pitch = 0.98;
        uPt.volume = 1.0;
        if (vozPt) uPt.voice = vozPt;

        uPt.onend = () => {
          if (this.falaCancelada) return;
          if (nomeLa && nomePt) {
            this.timeoutPausaLatim = setTimeout(() => {
              this.timeoutPausaLatim = null;
              falarLatim();
            }, 450);
          } else {
            this.interromperFala();
          }
        };

        uPt.onerror = () => {
          this.interromperFala();
        };

        // Mantém referência para prevenir coleta prematura do GC no Android/Chromium
        this.ultimaUtterance = uPt;
        (window as any).__ultimaUtteranceAtlas = uPt;

        window.speechSynthesis.speak(uPt);
      } catch (err) {
        console.warn('[Pronúncia] Falha ao sintetizar fala:', err);
        this.interromperFala();
      }
    } else {
      this.interromperFala();
    }
  }

}
