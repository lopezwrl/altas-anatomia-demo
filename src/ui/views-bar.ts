// ============================================================================
// src/ui/views-bar.ts
// Barra flutuante de Visões Anatômicas (ANT, POS, LAT, MED, SUP, INF).
// ============================================================================

import { TipoVistaAnatomica } from '../core/camera';

export interface ViewsBarConfig {
  containerPai: HTMLElement;
  onSelecionarVista: (vista: TipoVistaAnatomica) => void;
  onResetarVista?: () => void;
  onAlternarAutoRotacao?: (ativo: boolean) => void;
  onFechar: () => void;
}

export class BarraVisoes {
  private elemento: HTMLElement;
  private botoes = new Map<TipoVistaAnatomica, HTMLButtonElement>();
  private btnAutoGirar?: HTMLButtonElement;
  private autoGirarAtivo = false;
  private config: ViewsBarConfig;
  private visivel = false;

  constructor(config: ViewsBarConfig) {
    this.config = config;

    this.elemento = document.createElement('div');
    this.elemento.id = 'barra-visoes';
    this.elemento.className = 'barra-visoes oculta';
    this.elemento.setAttribute('role', 'toolbar');
    this.elemento.setAttribute('aria-label', 'Vistas Anatômicas');

    this.construirInterface();
    config.containerPai.appendChild(this.elemento);
  }

  private construirInterface(): void {
    // Ícone de mira/alvo no início da barra (conforme referência 05)
    const iconeMira = document.createElement('div');
    iconeMira.className = 'barra-visoes-icone-mira';
    iconeMira.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4b5563" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="8"></circle>
        <line x1="12" y1="2" x2="12" y2="6"></line>
        <line x1="12" y1="18" x2="12" y2="22"></line>
        <line x1="2" y1="12" x2="6" y2="12"></line>
        <line x1="18" y1="12" x2="22" y2="12"></line>
      </svg>
    `;
    this.elemento.appendChild(iconeMira);

    const vistas: Array<{ id: TipoVistaAnatomica; rotulo: string; titulo: string }> = [
      { id: 'ANT', rotulo: 'ANT', titulo: 'Vista Anterior (Frente)' },
      { id: 'POS', rotulo: 'POS', titulo: 'Vista Posterior (Costas)' },
      { id: 'LAT', rotulo: 'LAT', titulo: 'Vista Lateral (Direita)' },
      { id: 'MED', rotulo: 'MED', titulo: 'Vista Medial (Esquerda)' },
      { id: 'SUP', rotulo: 'SUP', titulo: 'Vista Superior (Topo)' },
      { id: 'INF', rotulo: 'INF', titulo: 'Vista Inferior (Base)' },
    ];

    for (const v of vistas) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-vista';
      btn.textContent = v.rotulo;
      btn.title = v.titulo;
      btn.setAttribute('aria-label', v.titulo);

      btn.addEventListener('click', () => {
        this.destacarBotao(v.id);
        this.config.onSelecionarVista(v.id);
      });

      this.botoes.set(v.id, btn);
      this.elemento.appendChild(btn);
    }

    // Botão Resetar Vista
    const btnResetar = document.createElement('button');
    btnResetar.type = 'button';
    btnResetar.className = 'btn-vista';
    btnResetar.textContent = 'RESET';
    btnResetar.title = 'Resetar vista para o corpo inteiro';
    btnResetar.addEventListener('click', () => {
      this.destacarBotao(null);
      this.config.onResetarVista?.();
    });
    this.elemento.appendChild(btnResetar);

    // Botão Girar Automaticamente
    const btnGirar = document.createElement('button');
    btnGirar.type = 'button';
    btnGirar.className = 'btn-vista';
    btnGirar.textContent = 'GIRAR 360°';
    btnGirar.title = 'Girar automaticamente';
    btnGirar.addEventListener('click', () => {
      this.autoGirarAtivo = !this.autoGirarAtivo;
      btnGirar.classList.toggle('ativa', this.autoGirarAtivo);
      this.config.onAlternarAutoRotacao?.(this.autoGirarAtivo);
    });
    this.btnAutoGirar = btnGirar;
    this.elemento.appendChild(btnGirar);

    // Botão de fechar a barra de vistas (X)
    const btnFechar = document.createElement('button');
    btnFechar.type = 'button';
    btnFechar.className = 'btn-fechar-vista';
    btnFechar.innerHTML = `
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#1f2937" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
      </svg>
    `;
    btnFechar.title = 'Fechar vistas';
    btnFechar.setAttribute('aria-label', 'Fechar vistas anatômicas');

    btnFechar.addEventListener('click', () => {
      this.ocultar();
      this.config.onFechar();
    });

    this.elemento.appendChild(btnFechar);
  }

  public destacarBotao(vista: TipoVistaAnatomica | null): void {
    this.botoes.forEach((btn, id) => {
      if (id === vista) {
        btn.classList.add('ativa');
      } else {
        btn.classList.remove('ativa');
      }
    });
  }

  public exibir(): void {
    this.visivel = true;
    this.elemento.classList.remove('oculta');
  }

  public ocultar(): void {
    this.visivel = false;
    this.elemento.classList.add('oculta');
  }

  public alternar(): boolean {
    if (this.visivel) {
      this.ocultar();
    } else {
      this.exibir();
    }
    return this.visivel;
  }

  public estaVisivel(): boolean {
    return this.visivel;
  }
}
