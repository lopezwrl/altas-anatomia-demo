// ============================================================================
// src/ui/toolbar.ts
// Barra de ferramentas inferior profissional em 2 linhas + botão alto de ocultar.
// Botões com área de toque de 44px+ para ergonomia perfeita no celular e PC.
// ============================================================================

export interface ToolbarCallbacks {
  onOcultarInterface: () => void;
  onMostrarInterface: () => void;
  onAlternarVisoes: () => void;
  onAlternarTransparencia: (ativo: boolean, opacidade: number) => void;
  onMudarOpacidade: (opacidade: number) => void;
  onCentralizar: () => void;
  onAlternarIsolar: (ativo: boolean) => void;
  onAlternarSelecaoMultipla: (ativo: boolean) => void;
  onOcultarPecas: () => void;
  onDesfazer: () => void;
  onRedefinir: () => void;
}

export class BarraFerramentas {
  private container: HTMLElement;
  private btnMostrarUI: HTMLElement;
  private sliderTransparencia: HTMLElement;
  private inputOpacidade: HTMLInputElement;
  private valorOpacidadeTexto: HTMLElement;

  private callbacks: ToolbarCallbacks;

  // Estados dos modos
  private modoIsolar = false;
  private modoTransparencia = false;
  private modoSelecaoMultipla = false;
  private modoVisoes = false;

  // Referências aos botões para manipulação de classes
  private btnVisoes!: HTMLButtonElement;
  private btnTransparencia!: HTMLButtonElement;
  private btnCentralizar!: HTMLButtonElement;
  private btnIsolar!: HTMLButtonElement;
  private btnSelecaoMultipla!: HTMLButtonElement;
  private btnOcultar!: HTMLButtonElement;
  private btnDesfazer!: HTMLButtonElement;
  private btnRedefinir!: HTMLButtonElement;
  private btnOcultarUI!: HTMLButtonElement;

  constructor(containerPai: HTMLElement, callbacks: ToolbarCallbacks) {
    this.callbacks = callbacks;

    // 1. Criar container principal da barra
    this.container = document.createElement('footer');
    this.container.id = 'barra-ferramentas';
    this.container.className = 'barra-ferramentas';

    // 2. Criar botão flutuante para quando a interface for ocultada
    this.btnMostrarUI = document.createElement('button');
    this.btnMostrarUI.id = 'btn-mostrar-ui';
    this.btnMostrarUI.className = 'btn-mostrar-ui oculta';
    this.btnMostrarUI.title = 'Mostrar controles';
    this.btnMostrarUI.innerHTML = `
      <span>MOSTRAR<br/>INTERFACE</span>
    `;
    this.btnMostrarUI.addEventListener('click', () => this.mostrarInterface());

    // 3. Criar painel deslizante flutuante de opacidade
    this.sliderTransparencia = document.createElement('div');
    this.sliderTransparencia.id = 'slider-transparencia';
    this.sliderTransparencia.className = 'slider-transparencia oculta';
    this.sliderTransparencia.innerHTML = `
      <span class="slider-rotulo">Opacidade</span>
      <input type="range" id="input-opacidade" min="10" max="90" value="35" step="5" />
      <span id="valor-opacidade" class="slider-valor">35%</span>
    `;

    this.inputOpacidade = this.sliderTransparencia.querySelector('#input-opacidade') as HTMLInputElement;
    this.valorOpacidadeTexto = this.sliderTransparencia.querySelector('#valor-opacidade') as HTMLElement;

    this.inputOpacidade.addEventListener('input', () => {
      const valor = parseInt(this.inputOpacidade.value, 10);
      this.valorOpacidadeTexto.textContent = `${valor}%`;
      this.callbacks.onMudarOpacidade(valor / 100);
    });

    // 4. Montar os botões da toolbar
    this.construirGradeBotoes();

    // 5. Inserir elementos no DOM
    containerPai.appendChild(this.sliderTransparencia);
    containerPai.appendChild(this.container);
    containerPai.appendChild(this.btnMostrarUI);

    // Estado inicial: sem seleção
    this.atualizarEstadoSelecao(false);
    this.atualizarEstadoDesfazer(false);
  }

  private construirGradeBotoes(): void {
    // Coluna da esquerda: Botão alto de OCULTAR INTERFACE
    const colunaLateral = document.createElement('div');
    colunaLateral.className = 'coluna-lateral-toolbar';

    this.btnOcultarUI = document.createElement('button');
    this.btnOcultarUI.className = 'btn-ferramenta btn-alto';
    this.btnOcultarUI.title = 'Ocultar interface e controles';
    this.btnOcultarUI.innerHTML = `
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
        <line x1="1" y1="1" x2="23" y2="23"></line>
      </svg>
      <span class="btn-rotulo">OCULTAR<br/>INTERFACE</span>
    `;
    this.btnOcultarUI.addEventListener('click', () => this.ocultarInterface());
    colunaLateral.appendChild(this.btnOcultarUI);

    // Grade direita: 2 linhas de botões
    const gradeBotoes = document.createElement('div');
    gradeBotoes.className = 'grade-botoes-toolbar';

    // LINHA 1: VISÕES, TRANSPARÊNCIA, CENTRALIZAR, ISOLAR
    const linha1 = document.createElement('div');
    linha1.className = 'linha-toolbar';

    this.btnVisoes = this.criarBotao('VISÕES', `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"></path>
        <circle cx="12" cy="12" r="3.5" fill="currentColor"></circle>
      </svg>
    `, () => {
      this.modoVisoes = !this.modoVisoes;
      this.btnVisoes.classList.toggle('ativo', this.modoVisoes);
      this.callbacks.onAlternarVisoes();
    });

    this.btnTransparencia = this.criarBotao('TRANSPARÊNCIA', `
      <svg width="24" height="20" viewBox="0 0 28 20" fill="none">
        <circle cx="8" cy="10" r="6.5" fill="currentColor" opacity="0.35"></circle>
        <circle cx="14" cy="10" r="6.5" fill="currentColor" opacity="0.65"></circle>
        <circle cx="20" cy="10" r="6.5" fill="currentColor" opacity="0.95"></circle>
      </svg>
    `, () => {
      this.modoTransparencia = !this.modoTransparencia;
      this.btnTransparencia.classList.toggle('ativo', this.modoTransparencia);
      this.sliderTransparencia.classList.toggle('oculta', !this.modoTransparencia);
      const opacidade = parseInt(this.inputOpacidade.value, 10) / 100;
      this.callbacks.onAlternarTransparencia(this.modoTransparencia, opacidade);
    });

    this.btnCentralizar = this.criarBotao('CENTRALIZAR', `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="8.5"></circle>
        <circle cx="12" cy="12" r="3" fill="currentColor"></circle>
        <line x1="12" y1="1" x2="12" y2="4.5"></line>
        <line x1="12" y1="19.5" x2="12" y2="23"></line>
        <line x1="1" y1="12" x2="4.5" y2="12"></line>
        <line x1="19.5" y1="12" x2="23" y2="12"></line>
      </svg>
    `, () => {
      this.callbacks.onCentralizar();
    });

    this.btnIsolar = this.criarBotao('ISOLAR', `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="4" r="2.2" fill="currentColor" opacity="0.3"></circle>
        <circle cx="12" cy="20" r="2.2" fill="currentColor" opacity="0.3"></circle>
        <circle cx="4" cy="12" r="2.2" fill="currentColor" opacity="0.3"></circle>
        <circle cx="20" cy="12" r="2.2" fill="currentColor" opacity="0.3"></circle>
        <circle cx="12" cy="12" r="3.5" fill="currentColor"></circle>
      </svg>
    `, () => {
      this.modoIsolar = !this.modoIsolar;
      this.btnIsolar.classList.toggle('ativo', this.modoIsolar);
      this.callbacks.onAlternarIsolar(this.modoIsolar);
    });

    linha1.appendChild(this.btnVisoes);
    linha1.appendChild(this.btnTransparencia);
    linha1.appendChild(this.btnCentralizar);
    linha1.appendChild(this.btnIsolar);

    // LINHA 2: SELEÇÃO MÚLTIPLA, OCULTAR, DESFAZER, REDEFINIR
    const linha2 = document.createElement('div');
    linha2.className = 'linha-toolbar';

    this.btnSelecaoMultipla = this.criarBotao('SELEÇÃO MÚLTIPLA', `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <circle cx="8" cy="7" r="2.2" fill="currentColor" opacity="0.35"></circle>
        <circle cx="16" cy="7" r="2.2" fill="currentColor"></circle>
        <circle cx="5" cy="13" r="2.2" fill="currentColor" opacity="0.35"></circle>
        <circle cx="19" cy="13" r="2.2" fill="currentColor"></circle>
        <circle cx="9" cy="19" r="2.2" fill="currentColor"></circle>
        <circle cx="15" cy="19" r="2.2" fill="currentColor" opacity="0.35"></circle>
      </svg>
    `, () => {
      this.modoSelecaoMultipla = !this.modoSelecaoMultipla;
      this.btnSelecaoMultipla.classList.toggle('ativo', this.modoSelecaoMultipla);
      this.callbacks.onAlternarSelecaoMultipla(this.modoSelecaoMultipla);
    });

    this.btnOcultar = this.criarBotao('OCULTAR', `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
        <circle cx="12" cy="12" r="8" stroke-dasharray="3.5 3.5"></circle>
      </svg>
    `, () => {
      this.callbacks.onOcultarPecas();
    });

    this.btnDesfazer = this.criarBotao('DESFAZER', `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M9 14 4 9l5-5"></path>
        <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11"></path>
      </svg>
    `, () => {
      this.callbacks.onDesfazer();
    });

    this.btnRedefinir = this.criarBotao('REDEFINIR', `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8">
        <circle cx="12" cy="12" r="8"></circle>
      </svg>
    `, () => {
      this.callbacks.onRedefinir();
    });

    linha2.appendChild(this.btnSelecaoMultipla);
    linha2.appendChild(this.btnOcultar);
    linha2.appendChild(this.btnDesfazer);
    linha2.appendChild(this.btnRedefinir);

    gradeBotoes.appendChild(linha1);
    gradeBotoes.appendChild(linha2);

    this.container.appendChild(colunaLateral);
    this.container.appendChild(gradeBotoes);
  }

  private criarBotao(rotulo: string, svg: string, onClick: () => void): HTMLButtonElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-ferramenta';
    btn.innerHTML = `${svg}<span class="btn-rotulo">${rotulo}</span>`;
    btn.addEventListener('click', onClick);
    return btn;
  }

  public ocultarInterface(): void {
    this.container.classList.add('oculta');
    this.sliderTransparencia.classList.add('oculta');
    this.btnMostrarUI.classList.remove('oculta');
    this.callbacks.onOcultarInterface();
  }

  public mostrarInterface(): void {
    this.container.classList.remove('oculta');
    if (this.modoTransparencia) {
      this.sliderTransparencia.classList.remove('oculta');
    }
    this.btnMostrarUI.classList.add('oculta');
    this.callbacks.onMostrarInterface();
  }

  /**
   * Atualiza botões que dependem de ter ao menos 1 peça selecionada.
   */
  public atualizarEstadoSelecao(temSelecao: boolean): void {
    this.btnOcultar.disabled = !temSelecao;
    this.btnIsolar.disabled = !temSelecao && !this.modoIsolar;
    this.btnTransparencia.disabled = false; // Sempre habilitado para permitir visão transparente global
  }

  /**
   * Atualiza a disponibilidade do botão Desfazer com base na pilha.
   */
  public atualizarEstadoDesfazer(podeDesfazer: boolean): void {
    this.btnDesfazer.disabled = !podeDesfazer;
  }

  public definirEstadoIsolar(ativo: boolean): void {
    this.modoIsolar = ativo;
    this.btnIsolar.classList.toggle('ativo', ativo);
  }

  public definirEstadoTransparencia(ativo: boolean): void {
    this.modoTransparencia = ativo;
    this.btnTransparencia.classList.toggle('ativo', ativo);
    this.sliderTransparencia.classList.toggle('oculta', !ativo);
  }

  public definirEstadoVisoes(ativo: boolean): void {
    this.modoVisoes = ativo;
    this.btnVisoes.classList.toggle('ativo', ativo);
  }

  public desativarTodosModos(): void {
    this.modoIsolar = false;
    this.modoTransparencia = false;
    this.modoSelecaoMultipla = false;
    this.modoVisoes = false;

    this.btnIsolar.classList.remove('ativo');
    this.btnTransparencia.classList.remove('ativo');
    this.btnSelecaoMultipla.classList.remove('ativo');
    this.btnVisoes.classList.remove('ativo');
    this.sliderTransparencia.classList.add('oculta');
  }
}
