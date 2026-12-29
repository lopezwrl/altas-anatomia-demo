// ============================================================================
// src/ui/mobile-bar.ts
// Barra de navegação inferior mobile-first (Thumb Zone) com 5 ações principais
// e Bottom Sheet deslizante ("Mais") com ferramentas anatômicas e modos.
// Alvos de toque >= 44x44 px, sem dependência de hover e safe-area-inset.
// ============================================================================

import { TipoVistaAnatomica } from '../core/camera';
import { PlanoCorteAnatomico } from '../core/clipping';

export interface MobileBarCallbacks {
  onAbrirCamadas: () => void;
  onAbrirBusca: () => void;
  onAlternarSexo: () => void;
  onAbrirAjustes: () => void;
  onSelecionarVista: (vista: TipoVistaAnatomica) => void;
  onResetarVista: () => void;
  onAlternarAutoRotacao: (ativo: boolean) => void;
  onAlternarTransparencia: (ativo: boolean, opacidade: number) => void;
  onMudarOpacidade: (opacidade: number) => void;
  onCentralizar: () => void;
  onAlternarIsolar: (ativo: boolean) => void;
  onAlternarSelecaoMultipla: (ativo: boolean) => void;
  onOcultarPecas: () => void;
  onDesfazer: () => void;
  onRedefinir: () => void;
  onAbrirBiomecanica: () => void;
  onAbrirPrevia360: () => void;
  onAlternarBatimento: (ativo: boolean) => void;
  onAlternarFluxo: (ativo: boolean) => void;
  onAlternarModoAudiencia?: (modo: 'clinico' | 'kids') => void;
  onMudarPlanoCorte?: (plano: PlanoCorteAnatomico) => void;
  onMudarPosicaoCorte?: (porcentagem: number) => void;
  onInverterCorte?: () => void;
  onAbrirQuiz3D?: () => void;
  onAbrirCaderno?: () => void;
}

export class BarraMobileThumb {
  private containerBarra: HTMLElement;
  private containerSheet: HTMLElement;
  private sheetRafId: number | null = null;
  private callbacks: MobileBarCallbacks;

  // Estados
  private modoFeminino = false;
  private modoMaisAberto = false;
  private modoIsolar = false;
  private modoTransparencia = false;
  private modoSelecaoMultipla = false;
  private autoGirarAtivo = false;
  private batimentoAtivo = false;
  private fluxoAtivo = false;
  private modoAudiencia: 'clinico' | 'kids' = 'clinico';

  // Elementos internos
  private btnSexoRotulo!: HTMLElement;
  private btnSexoBadge!: HTMLElement;
  private btnMais!: HTMLButtonElement;
  private btnIsolarSheet!: HTMLButtonElement;
  private btnTranspSheet!: HTMLButtonElement;
  private btnMultiSheet!: HTMLButtonElement;
  private btnDesfazerSheet!: HTMLButtonElement;
  private btnBatimentoSheet!: HTMLButtonElement;
  private btnFluxoSheet!: HTMLButtonElement;
  private btnGirarSheet!: HTMLButtonElement;
  private sliderTranspSheet!: HTMLElement;
  private inputOpacidadeSheet!: HTMLInputElement;
  private valorOpacidadeSheet!: HTMLElement;
  private btnAudienciaClinico: HTMLButtonElement | null = null;
  private btnAudienciaKids: HTMLButtonElement | null = null;
  private floatingUndoContainer!: HTMLElement;

  constructor(containerPai: HTMLElement, callbacks: MobileBarCallbacks) {
    this.callbacks = callbacks;

    // 1. Criar container da barra inferior fixa
    this.containerBarra = document.createElement('nav');
    this.containerBarra.id = 'barra-mobile-thumb';
    this.containerBarra.className = 'barra-mobile-thumb';
    this.containerBarra.setAttribute('role', 'navigation');
    this.containerBarra.setAttribute('aria-label', 'Navegação principal');

    // 2. Criar container do bottom sheet "Mais"
    this.containerSheet = document.createElement('div');
    this.containerSheet.id = 'sheet-mais-ferramentas';
    this.containerSheet.className = 'sheet-mais-ferramentas oculta';

    // 3. Criar container da pílula flutuante de Desfazer / Restaurar
    this.floatingUndoContainer = document.createElement('div');
    this.floatingUndoContainer.id = 'mobile-floating-undo';
    this.floatingUndoContainer.className = 'mobile-floating-undo oculta';

    this.construirBarraThumb();
    this.construirSheetMais();
    this.construirFloatingUndo();

    containerPai.appendChild(this.containerSheet);
    containerPai.appendChild(this.floatingUndoContainer);
    containerPai.appendChild(this.containerBarra);
  }

  private construirBarraThumb(): void {
    this.containerBarra.innerHTML = `
      <!-- 1. Camadas -->
      <button type="button" class="btn-thumb-acao" id="btn-thumb-camadas" title="Camadas Anatômicas" aria-label="Camadas">
        <div class="thumb-icone-wrap">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
            <polyline points="2 17 12 22 22 17"></polyline>
            <polyline points="2 12 12 17 22 12"></polyline>
          </svg>
        </div>
        <span class="thumb-rotulo">Camadas</span>
      </button>

      <!-- 2. Buscar -->
      <button type="button" class="btn-thumb-acao" id="btn-thumb-buscar" title="Buscar estrutura anatômica" aria-label="Buscar">
        <div class="thumb-icone-wrap">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="7"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        </div>
        <span class="thumb-rotulo">Buscar</span>
      </button>

      <!-- 3. Sexo F/M -->
      <button type="button" class="btn-thumb-acao" id="btn-thumb-sexo" title="Alternar entre Reprodutor Feminino e Masculino" aria-label="Sexo Anatômico">
        <div class="thumb-icone-wrap thumb-icone-sexo">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="4"></circle>
            <path d="M16 8l4-4m0 0h-3m3 0v3"></path>
            <path d="M12 16v5m-2.5-2.5h5"></path>
          </svg>
          <span class="thumb-badge-sexo" id="thumb-badge-sexo">M</span>
        </div>
        <span class="thumb-rotulo" id="thumb-rotulo-sexo">Masculino</span>
      </button>

      <!-- 4. Mais (Ferramentas) -->
      <button type="button" class="btn-thumb-acao" id="btn-thumb-mais" title="Mais ferramentas e vistas" aria-label="Mais ferramentas">
        <div class="thumb-icone-wrap">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="3" width="7" height="7" rx="1.5"></rect>
            <rect x="14" y="3" width="7" height="7" rx="1.5"></rect>
            <rect x="3" y="14" width="7" height="7" rx="1.5"></rect>
            <rect x="14" y="14" width="7" height="7" rx="1.5"></rect>
          </svg>
        </div>
        <span class="thumb-rotulo">Mais</span>
      </button>

      <!-- 5. Ajustes / Configurações -->
      <button type="button" class="btn-thumb-acao" id="btn-thumb-config" title="Configurações de desempenho e gráficos" aria-label="Configurações">
        <div class="thumb-icone-wrap">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="3"></circle>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
          </svg>
        </div>
        <span class="thumb-rotulo">Ajustes</span>
      </button>
    `;

    this.btnSexoRotulo = this.containerBarra.querySelector('#thumb-rotulo-sexo')!;
    this.btnSexoBadge = this.containerBarra.querySelector('#thumb-badge-sexo')!;
    this.btnMais = this.containerBarra.querySelector('#btn-thumb-mais')!;

    // Eventos da barra thumb
    this.containerBarra.querySelector('#btn-thumb-camadas')?.addEventListener('click', () => {
      this.fecharMais();
      this.callbacks.onAbrirCamadas();
    });

    this.containerBarra.querySelector('#btn-thumb-buscar')?.addEventListener('click', () => {
      this.fecharMais();
      this.callbacks.onAbrirBusca();
    });

    this.containerBarra.querySelector('#btn-thumb-sexo')?.addEventListener('click', () => {
      this.callbacks.onAlternarSexo();
    });

    this.btnMais.addEventListener('click', () => {
      this.alternarMais();
    });

    this.containerBarra.querySelector('#btn-thumb-config')?.addEventListener('click', () => {
      this.fecharMais();
      this.callbacks.onAbrirAjustes();
    });
  }

  private construirSheetMais(): void {
    this.containerSheet.innerHTML = `
      <div class="sheet-mais-backdrop" id="sheet-mais-backdrop"></div>
      <div class="sheet-mais-painel">
        <div class="sheet-alca-container" id="sheet-mais-alca">
          <div class="sheet-alca"></div>
        </div>

        <div class="sheet-mais-cabecalho">
          <div class="sheet-mais-titulo-bloco">
            <h3 class="sheet-mais-titulo">Ferramentas & Vistas</h3>
            <span class="sheet-mais-subtitulo">Controles 3D do Atlas</span>
          </div>
          <button type="button" class="btn-sheet-fechar" id="btn-sheet-mais-fechar" aria-label="Fechar painel">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div class="sheet-mais-conteudo">
          <!-- 1. Vistas Anatômicas Padrão -->
          <div class="sheet-bloco-secao">
            <span class="sheet-secao-rotulo">Visões Anatômicas</span>
            <div class="sheet-grade-vistas">
              <button type="button" class="btn-sheet-vista" data-vista="ANT">ANT</button>
              <button type="button" class="btn-sheet-vista" data-vista="POS">POS</button>
              <button type="button" class="btn-sheet-vista" data-vista="LAT">LAT</button>
              <button type="button" class="btn-sheet-vista" data-vista="MED">MED</button>
              <button type="button" class="btn-sheet-vista" data-vista="SUP">SUP</button>
              <button type="button" class="btn-sheet-vista" data-vista="INF">INF</button>
              <button type="button" class="btn-sheet-vista btn-vista-girar" id="btn-sheet-girar">Girar</button>
            </div>
          </div>

          <!-- 3. Ações Rápidas de Manipulação 3D -->
          <div class="sheet-bloco-secao">
            <span class="sheet-secao-rotulo">Ações na Seleção</span>
            <div class="sheet-grade-acoes">
              <button type="button" class="btn-sheet-acao" id="btn-sheet-centralizar">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                  <circle cx="12" cy="12" r="8"></circle>
                  <circle cx="12" cy="12" r="3" fill="currentColor"></circle>
                </svg>
                <span>Centralizar</span>
              </button>

              <button type="button" class="btn-sheet-acao" id="btn-sheet-isolar">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                  <circle cx="12" cy="12" r="4"></circle>
                  <path d="M4.93 4.93a10 10 0 0 1 14.14 0"></path>
                  <path d="M19.07 19.07a10 10 0 0 1-14.14 0"></path>
                </svg>
                <span>Isolar</span>
              </button>

              <button type="button" class="btn-sheet-acao" id="btn-sheet-transparencia">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                  <circle cx="9" cy="12" r="6"></circle>
                  <circle cx="15" cy="12" r="6"></circle>
                </svg>
                <span>Raio-X</span>
              </button>

              <button type="button" class="btn-sheet-acao" id="btn-sheet-multi">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                  <circle cx="8" cy="8" r="2.5"></circle>
                  <circle cx="16" cy="8" r="2.5"></circle>
                  <circle cx="12" cy="16" r="2.5"></circle>
                </svg>
                <span>Multi-seleção</span>
              </button>

              <button type="button" class="btn-sheet-acao" id="btn-sheet-ocultar">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                  <circle cx="12" cy="12" r="8" stroke-dasharray="3 3"></circle>
                </svg>
                <span>Ocultar</span>
              </button>

              <button type="button" class="btn-sheet-acao" id="btn-sheet-desfazer" disabled>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <path d="M9 14 4 9l5-5"></path>
                  <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11"></path>
                </svg>
                <span>Desfazer</span>
              </button>

              <button type="button" class="btn-sheet-acao" id="btn-sheet-redefinir">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8">
                  <circle cx="12" cy="12" r="8"></circle>
                </svg>
                <span>Redefinir</span>
              </button>
            </div>

            <!-- Slider de Raio-X dentro do Sheet -->
            <div class="sheet-slider-box oculta" id="sheet-slider-transp">
              <div class="sheet-slider-topo">
                <span>Opacidade Raio-X</span>
                <strong id="sheet-valor-opacidade">35%</strong>
              </div>
              <input type="range" id="sheet-input-opacidade" min="10" max="90" value="35" step="5" class="slider-clinico" />
            </div>
          </div>

          <!-- 3B. Plano de Corte Transversal 3D (Dissecação) -->
          <div class="sheet-bloco-secao">
            <span class="sheet-secao-rotulo">Plano de Corte 3D (Dissecação)</span>
            <div class="sheet-grade-corte" role="group" aria-label="Plano de corte anatômico">
              <button type="button" class="btn-sheet-corte ativo" data-plano-corte="nenhum">Off</button>
              <button type="button" class="btn-sheet-corte" data-plano-corte="axial">Axial</button>
              <button type="button" class="btn-sheet-corte" data-plano-corte="sagital">Sagital</button>
              <button type="button" class="btn-sheet-corte" data-plano-corte="coronal">Coronal</button>
            </div>
            <div class="sheet-slider-box oculta" id="sheet-slider-corte">
              <div class="sheet-slider-topo">
                <span>Posição do Corte</span>
                <div style="display:flex;align-items:center;gap:8px;">
                  <strong id="sheet-valor-corte">50%</strong>
                  <button type="button" class="btn-inverter-corte" id="btn-sheet-inverter-corte">Inverter</button>
                </div>
              </div>
              <input type="range" id="sheet-input-corte" min="0" max="100" value="50" step="1" class="slider-clinico" aria-label="Posição do plano de corte" />
            </div>
          </div>

          <!-- 4. Módulos Anatômicos e Fisiologia -->
          <div class="sheet-bloco-secao">
            <span class="sheet-secao-rotulo">Módulos Interativos</span>
            <div class="sheet-grade-modulos">
              <button type="button" class="btn-sheet-modulo" id="btn-sheet-quiz3d">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22d3ee" stroke-width="2.2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
                  <line x1="12" y1="17" x2="12.01" y2="17"></line>
                </svg>
                <div class="modulo-textos">
                  <strong>Quiz Anatômico 3D</strong>
                  <span>Teste ativo tocando no modelo</span>
                </div>
              </button>

              <button type="button" class="btn-sheet-modulo" id="btn-sheet-caderno">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fde68a" stroke-width="2.2">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                </svg>
                <div class="modulo-textos">
                  <strong>Caderno de Estudos</strong>
                  <span>Peças e ângulos 3D salvos</span>
                </div>
              </button>

              <button type="button" class="btn-sheet-modulo" id="btn-sheet-biomecanica">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22d3ee" stroke-width="2.2">
                  <circle cx="6" cy="18" r="3"></circle><circle cx="12" cy="6" r="3"></circle><circle cx="18" cy="18" r="3"></circle>
                  <line x1="8.5" y1="16.5" x2="15.5" y2="16.5"></line>
                </svg>
                <div class="modulo-textos">
                  <strong>Biomecânica Articular</strong>
                  <span>Movimento sinovial & músculos</span>
                </div>
              </button>

              <button type="button" class="btn-sheet-modulo" id="btn-sheet-previa360">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.2">
                  <circle cx="12" cy="12" r="9"></circle>
                  <ellipse cx="12" cy="12" rx="9" ry="4"></ellipse>
                </svg>
                <div class="modulo-textos">
                  <strong>Visitas em Órbita</strong>
                  <span>Showcase dos 6 órgãos vitais</span>
                </div>
              </button>

              <button type="button" class="btn-sheet-modulo" id="btn-sheet-batimento">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2.2">
                  <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path>
                </svg>
                <div class="modulo-textos">
                  <strong>Pulso Cardíaco</strong>
                  <span id="txt-status-batimento">Desligado</span>
                </div>
              </button>

              <button type="button" class="btn-sheet-modulo" id="btn-sheet-fluxo">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#06b6d4" stroke-width="2.2">
                  <path d="M4 12c4-8 8-8 12 0s8 8 4 0"></path>
                  <path d="m14 8 2 4-4 2"></path>
                </svg>
                <div class="modulo-textos">
                  <strong>Fluxo Hemodinâmico</strong>
                  <span id="txt-status-fluxo">Desligado</span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    // Mapear elementos internos do sheet
    this.btnIsolarSheet = this.containerSheet.querySelector('#btn-sheet-isolar')!;
    this.btnTranspSheet = this.containerSheet.querySelector('#btn-sheet-transparencia')!;
    this.btnMultiSheet = this.containerSheet.querySelector('#btn-sheet-multi')!;
    this.btnDesfazerSheet = this.containerSheet.querySelector('#btn-sheet-desfazer')!;
    this.btnBatimentoSheet = this.containerSheet.querySelector('#btn-sheet-batimento')!;
    this.btnFluxoSheet = this.containerSheet.querySelector('#btn-sheet-fluxo')!;
    this.btnGirarSheet = this.containerSheet.querySelector('#btn-sheet-girar')!;
    this.sliderTranspSheet = this.containerSheet.querySelector('#sheet-slider-transp')!;
    this.inputOpacidadeSheet = this.containerSheet.querySelector('#sheet-input-opacidade')!;
    this.valorOpacidadeSheet = this.containerSheet.querySelector('#sheet-valor-opacidade')!;
    this.btnAudienciaClinico = this.containerSheet.querySelector('#btn-aud-clinico');
    this.btnAudienciaKids = this.containerSheet.querySelector('#btn-aud-kids');

    // Vincular cliques
    this.containerSheet.querySelector('#sheet-mais-backdrop')?.addEventListener('click', () => {
      this.fecharMais();
    });

    this.containerSheet.querySelector('#btn-sheet-mais-fechar')?.addEventListener('click', () => {
      this.fecharMais();
    });

    // Vistas anatômicas
    const btnsVistas = this.containerSheet.querySelectorAll('.btn-sheet-vista[data-vista]');
    btnsVistas.forEach((btn) => {
      btn.addEventListener('click', () => {
        const v = btn.getAttribute('data-vista') as TipoVistaAnatomica;
        if (v) {
          btnsVistas.forEach((b) => b.classList.remove('ativa'));
          btn.classList.add('ativa');
          this.callbacks.onSelecionarVista(v);
        }
      });
    });

    this.btnGirarSheet.addEventListener('click', () => {
      this.autoGirarAtivo = !this.autoGirarAtivo;
      this.btnGirarSheet.classList.toggle('ativa', this.autoGirarAtivo);
      this.callbacks.onAlternarAutoRotacao(this.autoGirarAtivo);
    });

    // Manipulação 3D
    this.containerSheet.querySelector('#btn-sheet-centralizar')?.addEventListener('click', () => {
      this.callbacks.onCentralizar();
      this.fecharMais();
    });

    this.btnIsolarSheet.addEventListener('click', () => {
      this.modoIsolar = !this.modoIsolar;
      this.btnIsolarSheet.classList.toggle('ativo', this.modoIsolar);
      this.callbacks.onAlternarIsolar(this.modoIsolar);
      this.fecharMais();
    });

    this.btnTranspSheet.addEventListener('click', () => {
      this.modoTransparencia = !this.modoTransparencia;
      this.btnTranspSheet.classList.toggle('ativo', this.modoTransparencia);
      this.sliderTranspSheet.classList.toggle('oculta', !this.modoTransparencia);
      const op = parseInt(this.inputOpacidadeSheet.value, 10) / 100;
      this.callbacks.onAlternarTransparencia(this.modoTransparencia, op);
    });

    this.inputOpacidadeSheet.addEventListener('input', () => {
      const val = parseInt(this.inputOpacidadeSheet.value, 10);
      this.valorOpacidadeSheet.textContent = `${val}%`;
      this.callbacks.onMudarOpacidade(val / 100);
    });

    this.btnMultiSheet.addEventListener('click', () => {
      this.modoSelecaoMultipla = !this.modoSelecaoMultipla;
      this.btnMultiSheet.classList.toggle('ativo', this.modoSelecaoMultipla);
      this.callbacks.onAlternarSelecaoMultipla(this.modoSelecaoMultipla);
    });

    this.containerSheet.querySelector('#btn-sheet-ocultar')?.addEventListener('click', () => {
      this.callbacks.onOcultarPecas();
      this.fecharMais();
    });

    this.btnDesfazerSheet.addEventListener('click', () => {
      this.callbacks.onDesfazer();
    });

    this.containerSheet.querySelector('#btn-sheet-redefinir')?.addEventListener('click', () => {
      this.callbacks.onRedefinir();
      this.fecharMais();
    });

    // Módulos
    this.containerSheet.querySelector('#btn-sheet-quiz3d')?.addEventListener('click', () => {
      this.fecharMais();
      this.callbacks.onAbrirQuiz3D?.();
    });

    this.containerSheet.querySelector('#btn-sheet-caderno')?.addEventListener('click', () => {
      this.fecharMais();
      this.callbacks.onAbrirCaderno?.();
    });

    this.containerSheet.querySelector('#btn-sheet-biomecanica')?.addEventListener('click', () => {
      this.fecharMais();
      this.callbacks.onAbrirBiomecanica();
    });

    this.containerSheet.querySelector('#btn-sheet-previa360')?.addEventListener('click', () => {
      this.fecharMais();
      this.callbacks.onAbrirPrevia360();
    });

    this.btnBatimentoSheet.addEventListener('click', () => {
      this.batimentoAtivo = !this.batimentoAtivo;
      this.atualizarBatimentoVisual(this.batimentoAtivo);
      this.callbacks.onAlternarBatimento(this.batimentoAtivo);
    });

    this.btnFluxoSheet.addEventListener('click', () => {
      this.fluxoAtivo = !this.fluxoAtivo;
      this.atualizarFluxoVisual(this.fluxoAtivo);
      this.callbacks.onAlternarFluxo(this.fluxoAtivo);
    });

    // Audiência (Clínico / Kids — removido da UI por não ter modo infantil dedicado)
    this.btnAudienciaClinico?.addEventListener('click', () => {
      this.definirModoAudiencia('clinico');
    });

    this.btnAudienciaKids?.addEventListener('click', () => {
      this.definirModoAudiencia('kids');
    });

    // Plano de Corte Transversal 3D (Axial / Sagital / Coronal)
    const botoesCorte = this.containerSheet.querySelectorAll<HTMLButtonElement>('.btn-sheet-corte');
    const boxSliderCorte = this.containerSheet.querySelector<HTMLElement>('#sheet-slider-corte');
    const inputCorte = this.containerSheet.querySelector<HTMLInputElement>('#sheet-input-corte');
    const valorCorte = this.containerSheet.querySelector<HTMLElement>('#sheet-valor-corte');

    botoesCorte.forEach((btn) => {
      btn.addEventListener('click', () => {
        const plano = (btn.getAttribute('data-plano-corte') || 'nenhum') as PlanoCorteAnatomico;
        botoesCorte.forEach((b) => b.classList.toggle('ativo', b === btn));
        boxSliderCorte?.classList.toggle('oculta', plano === 'nenhum');
        this.callbacks.onMudarPlanoCorte?.(plano);
      });
    });

    inputCorte?.addEventListener('input', () => {
      const pct = parseInt(inputCorte.value, 10) || 50;
      if (valorCorte) valorCorte.textContent = `${pct}%`;
      this.callbacks.onMudarPosicaoCorte?.(pct);
    });

    this.containerSheet.querySelector('#btn-sheet-inverter-corte')?.addEventListener('click', () => {
      this.callbacks.onInverterCorte?.();
    });

    // Suporte a gesto de arrastar para fechar (swipe down)
    this.configurarArrastoSheet();
  }

  private limparEstilosArrastoSheet(): void {
    if (this.sheetRafId !== null) {
      cancelAnimationFrame(this.sheetRafId);
      this.sheetRafId = null;
    }
    this.containerSheet.classList.remove('sheet-arrastando');
    const painel = this.containerSheet.querySelector('.sheet-mais-painel') as HTMLElement | null;
    const backdrop = this.containerSheet.querySelector('#sheet-mais-backdrop') as HTMLElement | null;
    if (painel) {
      painel.style.transition = '';
      painel.style.transform = '';
      painel.style.willChange = '';
    }
    if (backdrop) {
      backdrop.style.opacity = '';
    }
  }

  private configurarArrastoSheet(): void {
    const alca = this.containerSheet.querySelector('#sheet-mais-alca') as HTMLElement | null;
    const cabecalho = this.containerSheet.querySelector('.sheet-mais-cabecalho') as HTMLElement | null;
    const painel = this.containerSheet.querySelector('.sheet-mais-painel') as HTMLElement | null;
    const backdrop = this.containerSheet.querySelector('#sheet-mais-backdrop') as HTMLElement | null;
    if (!alca || !painel) return;

    const zonasArrasto = [alca, cabecalho].filter((el): el is HTMLElement => Boolean(el));

    let startY = 0;
    let currentY = 0;
    let lastY = 0;
    let lastTime = 0;
    let velocidadeY = 0;
    let alturaPainel = 0;
    let arrastando = false;
    let moveu = false;
    let pointerIdAtivo: number | null = null;
    let zonaAtiva: HTMLElement | null = null;

    const aplicarFrame = (deltaY: number): void => {
      if (this.sheetRafId !== null) {
        cancelAnimationFrame(this.sheetRafId);
      }
      this.sheetRafId = requestAnimationFrame(() => {
        this.sheetRafId = null;
        if (!arrastando) return;
        const offsetY = deltaY >= 0 ? deltaY : Math.max(-24, deltaY * 0.18);
        painel.style.transform = `translate3d(0, ${offsetY}px, 0)`;
        if (backdrop) {
          const progresso = deltaY >= 0 ? Math.max(0, 1 - deltaY / Math.max(220, alturaPainel)) : 1;
          backdrop.style.opacity = progresso.toFixed(3);
        }
      });
    };

    const iniciar = (e: PointerEvent, zona: HTMLElement): void => {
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
      alturaPainel = painel.getBoundingClientRect().height || window.innerHeight * 0.65;

      try {
        zona.setPointerCapture(e.pointerId);
      } catch {}

      if (moveu) {
        this.containerSheet.classList.add('sheet-arrastando');
      }
    };

    const mover = (e: PointerEvent): void => {
      if (!arrastando || (pointerIdAtivo !== null && e.pointerId !== pointerIdAtivo)) return;
      currentY = e.clientY;
      const deltaY = currentY - startY;

      if (!moveu) {
        if (Math.abs(deltaY) < 3) return;
        moveu = true;
        this.containerSheet.classList.add('sheet-arrastando');
      }

      const agora = performance.now();
      const dt = agora - lastTime;
      if (dt >= 8) {
        const velInst = (currentY - lastY) / dt;
        velocidadeY = velocidadeY * 0.35 + velInst * 0.65;
        lastY = currentY;
        lastTime = agora;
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

      this.limparEstilosArrastoSheet();

      if (cancelado || !houveMovimento) return;

      const deltaY = currentY - startY;
      if (deltaY > 42 || (velocidadeY > 0.3 && deltaY > 14)) {
        this.fecharMais();
      }
    };

    zonasArrasto.forEach((zona) => {
      zona.addEventListener('pointerdown', (e) => iniciar(e, zona));
      zona.addEventListener('pointermove', mover);
      zona.addEventListener('pointerup', (e) => finalizar(e, false));
      zona.addEventListener('pointercancel', (e) => finalizar(e, true));
    });
  }

  public alternarMais(): void {
    if (this.modoMaisAberto) {
      this.fecharMais();
    } else {
      this.abrirMais();
    }
  }

  public abrirMais(): void {
    this.limparEstilosArrastoSheet();
    this.modoMaisAberto = true;
    this.containerSheet.classList.remove('oculta');
    requestAnimationFrame(() => {
      this.containerSheet.classList.add('aberto');
      this.btnMais.classList.add('ativo');
    });
  }

  public fecharMais(): void {
    if (!this.modoMaisAberto) return;
    this.limparEstilosArrastoSheet();
    this.modoMaisAberto = false;
    this.containerSheet.classList.remove('aberto');
    this.btnMais.classList.remove('ativo');
    setTimeout(() => {
      if (!this.modoMaisAberto) {
        this.containerSheet.classList.add('oculta');
        this.limparEstilosArrastoSheet();
      }
    }, 240);
  }

  public estaMaisAberto(): boolean {
    return this.modoMaisAberto;
  }

  public atualizarEstadoSexo(ehFeminino: boolean): void {
    this.modoFeminino = ehFeminino;
    if (this.btnSexoBadge) {
      this.btnSexoBadge.textContent = ehFeminino ? 'F' : 'M';
      this.btnSexoBadge.classList.toggle('feminino', ehFeminino);
    }
    if (this.btnSexoRotulo) {
      this.btnSexoRotulo.textContent = ehFeminino ? 'Feminino' : 'Masculino';
    }
  }

  private construirFloatingUndo(): void {
    this.floatingUndoContainer.innerHTML = `
      <button type="button" class="btn-floating-undo" id="btn-floating-undo-pill" title="Desfazer última alteração de visibilidade">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M9 14 4 9l5-5"></path>
          <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11"></path>
        </svg>
        <span>Desfazer</span>
      </button>
      <button type="button" class="btn-floating-reset" id="btn-floating-reset-pill" title="Mostrar todas as peças e restaurar cena">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
          <path d="M3 3v5h5"></path>
        </svg>
        <span>Mostrar Tudo</span>
      </button>
    `;

    this.floatingUndoContainer.querySelector('#btn-floating-undo-pill')?.addEventListener('click', () => {
      this.callbacks.onDesfazer();
    });

    this.floatingUndoContainer.querySelector('#btn-floating-reset-pill')?.addEventListener('click', () => {
      this.callbacks.onRedefinir();
    });
  }

  public atualizarEstadoDesfazer(podeDesfazer: boolean): void {
    if (this.btnDesfazerSheet) {
      this.btnDesfazerSheet.disabled = !podeDesfazer;
    }
    if (this.floatingUndoContainer) {
      if (podeDesfazer) {
        this.floatingUndoContainer.classList.remove('oculta');
      } else {
        this.floatingUndoContainer.classList.add('oculta');
      }
    }
  }

  public atualizarEstadoSelecao(temSelecao: boolean): void {
    const btnOcultar = this.containerSheet.querySelector('#btn-sheet-ocultar') as HTMLButtonElement | null;
    if (btnOcultar) {
      btnOcultar.disabled = !temSelecao;
      btnOcultar.style.opacity = temSelecao ? '1' : '0.45';
    }
  }

  public definirEstadoIsolar(ativo: boolean): void {
    this.modoIsolar = ativo;
    this.btnIsolarSheet?.classList.toggle('ativo', ativo);
    if (this.floatingUndoContainer && ativo) {
      this.floatingUndoContainer.classList.remove('oculta');
    }
  }

  public definirEstadoTransparencia(ativo: boolean): void {
    this.modoTransparencia = ativo;
    this.btnTranspSheet?.classList.toggle('ativo', ativo);
    this.sliderTranspSheet?.classList.toggle('oculta', !ativo);
  }

  public atualizarBatimentoVisual(ativo: boolean): void {
    this.batimentoAtivo = ativo;
    this.btnBatimentoSheet?.classList.toggle('ativo', ativo);
    const txt = this.containerSheet.querySelector('#txt-status-batimento');
    if (txt) txt.textContent = ativo ? '72 BPM (Ativo)' : 'Desligado';
  }

  public atualizarFluxoVisual(ativo: boolean): void {
    this.fluxoAtivo = ativo;
    this.btnFluxoSheet?.classList.toggle('ativo', ativo);
    const txt = this.containerSheet.querySelector('#txt-status-fluxo');
    if (txt) txt.textContent = ativo ? 'Artérias & Veias (Ativo)' : 'Desligado';
  }

  public definirModoAudiencia(modo: 'clinico' | 'kids'): void {
    this.modoAudiencia = modo;
    this.btnAudienciaClinico?.classList.toggle('ativo', modo === 'clinico');
    this.btnAudienciaKids?.classList.toggle('ativo', modo === 'kids');
    document.body.classList.toggle('modo-kids-ativo', modo === 'kids');
    this.callbacks.onAlternarModoAudiencia?.(modo);
  }

  public obterModoAudiencia(): 'clinico' | 'kids' {
    return this.modoAudiencia;
  }
}
