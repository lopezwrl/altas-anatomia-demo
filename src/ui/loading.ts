// ============================================================================
// src/ui/loading.ts
// Tela de carregamento interativa com anel de progresso circular,
// porcentagem no centro, nome do modelo e suporte a cancelamento.
// ============================================================================

export interface LoadingConfig {
  containerPai: HTMLElement;
}

export class TelaCarregamento {
  private elemento: HTMLElement;
  private anelProgresso: SVGCircleElement | null;
  private barraProgresso: HTMLElement | null;
  private textoPorcentagem: HTMLElement;
  private textoTitulo: HTMLElement;
  private textoStatus: HTMLElement;
  private btnCancelar: HTMLButtonElement;

  private onCancelar?: () => void;
  private cancelado: boolean = false;
  private static readonly CIRCUNFERENCIA = 263.89; // 2 * PI * 42

  constructor(config: LoadingConfig) {
    const existente = document.getElementById('tela-carregamento');
    if (existente) {
      this.elemento = existente;
    } else {
      this.elemento = document.createElement('div');
      this.elemento.id = 'tela-carregamento';
      config.containerPai.appendChild(this.elemento);
    }
    this.elemento.className = 'tela-carregamento oculta';
    this.elemento.setAttribute('role', 'status');
    this.elemento.setAttribute('aria-live', 'assertive');

    this.elemento.innerHTML = `
      <div class="carregamento-fundo-brilho"></div>
      <div class="carregamento-grade-linhas"></div>

      <div class="carregamento-card">
        <div class="carregamento-logo-wrap">
          <div class="carregamento-logo-halo"></div>
          <svg class="carregamento-logo-svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572" stroke="#f59e0b" />
            <path d="M4 13h3.5l1.8 -3l2.8 6l2.2 -4l1.5 1h4.2" stroke="#ffffff" stroke-width="2" />
          </svg>
        </div>

        <div class="carregamento-titulos">
          <span class="carregamento-badge">PROCESSAMENTO 3D</span>
          <h2 class="carregamento-titulo" id="carregamento-titulo">Carregando Anatomia 3D</h2>
          <p class="carregamento-sub">Descompressão geométrica Draco em andamento</p>
        </div>

        <div class="anel-progresso-container">
          <svg class="anel-svg" viewBox="0 0 100 100" aria-hidden="true">
            <defs>
              <linearGradient id="gradiente-anel-loading-ui" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#fbbf24" />
                <stop offset="60%" stop-color="#f59e0b" />
                <stop offset="100%" stop-color="#d97706" />
              </linearGradient>
            </defs>
            <circle class="anel-scanner-traco" cx="50" cy="50" r="46" />
            <circle class="anel-fundo" cx="50" cy="50" r="42" />
            <circle class="anel-progresso" id="loading-anel-progresso" cx="50" cy="50" r="42" stroke="url(#gradiente-anel-loading-ui)" />
          </svg>
          <div class="progresso-conteudo-central">
            <span class="progresso-texto" id="loading-progresso-texto">0%</span>
            <span class="progresso-rotulo">CARREGANDO</span>
          </div>
        </div>

        <div class="carregamento-status-wrap">
          <div class="barra-progresso-fina">
            <div id="loading-barra-progresso" class="barra-progresso-preenchimento"></div>
          </div>
          <p class="carregamento-status">
            <span class="status-ponto-pulso"></span>
            <span id="loading-status">Preparando malha anatômica...</span>
          </p>
        </div>

        <button type="button" class="btn-cancelar-carregamento" id="btn-cancelar-carregamento">
          Cancelar Operação
        </button>
      </div>
    `;

    this.anelProgresso = this.elemento.querySelector('#loading-anel-progresso');
    this.barraProgresso = this.elemento.querySelector('#loading-barra-progresso');
    this.textoPorcentagem = this.elemento.querySelector('#loading-progresso-texto') as HTMLElement;
    this.textoTitulo = this.elemento.querySelector('#carregamento-titulo') as HTMLElement;
    this.textoStatus = this.elemento.querySelector('#loading-status') as HTMLElement;
    this.btnCancelar = this.elemento.querySelector('#btn-cancelar-carregamento') as HTMLButtonElement;

    this.btnCancelar.addEventListener('click', () => {
      this.cancelado = true;
      this.ocultar();
      this.onCancelar?.();
    });

    config.containerPai.appendChild(this.elemento);
  }

  /**
   * Exibe a tela de carregamento com o nome do modelo anatômico.
   */
  public exibir(nomeModelo = 'Modelo Anatômico 3D', onCancelar?: () => void): void {
    this.cancelado = false;
    this.onCancelar = onCancelar;
    this.textoTitulo.textContent = `Carregando ${nomeModelo}`;
    this.atualizarProgresso(0, 'Iniciando descompressão e download...');
    this.elemento.classList.remove('oculta');
  }

  /**
   * Atualiza o progresso visual do anel e os textos explicativos.
   */
  public atualizarProgresso(porcentagem: number, mensagem?: string): void {
    if (this.cancelado) return;

    const valorClamp = Math.max(0, Math.min(100, Math.round(porcentagem)));
    this.textoPorcentagem.textContent = `${valorClamp}%`;

    if (this.barraProgresso) {
      this.barraProgresso.style.width = `${valorClamp}%`;
    }

    if (mensagem) {
      this.textoStatus.textContent = mensagem;
    }

    if (this.anelProgresso) {
      const offset =
        TelaCarregamento.CIRCUNFERENCIA -
        (valorClamp / 100) * TelaCarregamento.CIRCUNFERENCIA;
      this.anelProgresso.style.strokeDashoffset = offset.toString();
    }
  }

  /**
   * Oculta suavemente a tela de carregamento.
   */
  public ocultar(): void {
    this.elemento.classList.add('oculta');
  }

  public foiCancelado(): boolean {
    return this.cancelado;
  }

  public estaVisivel(): boolean {
    return !this.elemento.classList.contains('oculta');
  }
}
