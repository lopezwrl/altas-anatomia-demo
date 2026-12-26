// ============================================================================
// src/ui/search-bar.ts
// Componente de interface para a barra de pesquisa rápida de estruturas e pins.
// ============================================================================

import { IndiceBusca, ResultadoBusca } from '../anatomy/search';
import { prenderFoco } from './focus';

export interface SearchBarConfig {
  containerPai: HTMLElement;
  onSelecionar: (resultado: ResultadoBusca) => void;
}

export class BarraBusca {
  private container: HTMLElement;
  private btnAbrir: HTMLButtonElement;
  private modal: HTMLElement;
  private input: HTMLInputElement;
  private listaResultados: HTMLElement;
  private indice: IndiceBusca;
  private onSelecionar: (resultado: ResultadoBusca) => void;
  private liberarFoco: (() => void) | null = null;

  constructor(config: SearchBarConfig) {
    this.onSelecionar = config.onSelecionar;
    this.indice = new IndiceBusca();

    // 1. Botão de Lupa Flutuante (canto superior esquerdo)
    this.btnAbrir = document.createElement('button');
    this.btnAbrir.id = 'btn-abrir-busca';
    this.btnAbrir.className = 'btn-controle-flutuante btn-busca';
    this.btnAbrir.title = 'Buscar estruturas (Ctrl + K)';
    this.btnAbrir.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="11" cy="11" r="8"></circle>
        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
      </svg>
    `;
    this.btnAbrir.addEventListener('click', () => this.abrir());

    // 2. Modal de Pesquisa
    this.modal = document.createElement('div');
    this.modal.id = 'modal-busca';
    this.modal.className = 'modal-busca oculta';
    this.modal.setAttribute('role', 'dialog');
    this.modal.setAttribute('aria-modal', 'true');
    this.modal.setAttribute('aria-label', 'Buscar estrutura anatômica');
    this.modal.innerHTML = `
      <div class="busca-backdrop"></div>
      <div class="busca-painel">
        <div class="busca-input-container">
          <svg class="busca-icone-lupa" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input type="text" id="input-busca-anatomica" class="busca-input" placeholder="Buscar estrutura anatômica..." autocomplete="off" />
          <button type="button" class="btn-fechar-busca" title="Fechar busca (Esc)">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        <div class="busca-resultados" id="busca-resultados">
          <div class="busca-dica-inicial">Digite pelo menos 2 letras em português ou terminologia latina.</div>
        </div>
      </div>
    `;

    this.input = this.modal.querySelector('#input-busca-anatomica') as HTMLInputElement;
    this.listaResultados = this.modal.querySelector('#busca-resultados') as HTMLElement;

    // Eventos
    this.modal.querySelector('.busca-backdrop')?.addEventListener('click', () => this.fechar());
    this.modal.querySelector('.btn-fechar-busca')?.addEventListener('click', () => this.fechar());

    this.input.addEventListener('input', () => {
      this.executarBusca(this.input.value);
    });

    // Atalhos de teclado (Ctrl + K ou '/' para abrir, Esc para fechar)
    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        this.abrir();
      } else if (e.key === 'Escape' && !this.modal.classList.contains('oculta')) {
        this.fechar();
      }
    });

    config.containerPai.appendChild(this.btnAbrir);
    config.containerPai.appendChild(this.modal);
    this.container = this.modal;
  }

  public abrir(): void {
    this.modal.classList.remove('oculta');
    document.body.classList.add('busca-aberta');
    this.liberarFoco?.();
    this.liberarFoco = prenderFoco(this.modal);
    this.input.value = '';
    this.input.focus();
    this.executarBusca('');
  }

  public fechar(): void {
    this.modal.classList.add('oculta');
    document.body.classList.remove('busca-aberta');
    this.liberarFoco?.();
    this.liberarFoco = null;
  }

  public estaAberta(): boolean {
    return !this.modal.classList.contains('oculta');
  }

  private executarBusca(termo: string): void {
    const resultados = this.indice.buscar(termo, 15);
    this.listaResultados.innerHTML = '';

    if (!termo.trim() || termo.trim().length < 2) {
      this.listaResultados.innerHTML = `
        <div class="busca-dica-inicial">
          Exemplos de busca: <em>"mandíbula"</em>, <em>"fêmur"</em>, <em>"vértebra"</em>, <em>"frontal"</em>, <em>"incisivo"</em>
        </div>
      `;
      return;
    }

    if (resultados.length === 0) {
      const vazio = document.createElement('div');
      vazio.className = 'busca-sem-resultados';
      vazio.appendChild(document.createTextNode('Nenhuma estrutura encontrada para "'));
      const strong = document.createElement('strong');
      strong.textContent = termo;
      vazio.appendChild(strong);
      vazio.appendChild(
        document.createTextNode('". Tente outro termo ou verifique a ortografia.')
      );
      this.listaResultados.appendChild(vazio);
      return;
    }

    resultados.forEach((res) => {
      const item = document.createElement('div');
      item.className = 'busca-item-resultado';
      item.setAttribute('role', 'button');
      item.setAttribute('tabindex', '0');

      let iconeSvg = '';
      if (res.tipo === 'pin') {
        iconeSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2.5"><circle cx="12" cy="10" r="3"></circle><path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"></path></svg>`;
      } else if (res.tipo === 'musculo') {
        iconeSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2.2"><path d="M6 3l6 9 6-9M12 12v9"></path><ellipse cx="12" cy="12" rx="4" ry="7"></ellipse></svg>`;
      } else if (res.tipo === 'vaso') {
        iconeSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#dc2626" stroke-width="2.2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"></path></svg>`;
      } else if (res.tipo === 'nervo') {
        iconeSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#eab308" stroke-width="2.2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>`;
      } else if (res.tipo === 'orgao') {
        iconeSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2"><circle cx="12" cy="12" r="9"></circle><path d="M12 8v8M8 12h8"></path></svg>`;
      } else {
        iconeSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" stroke-width="2"><path d="M17 10c.7-.7 1.6-1 2.5-.8 1.2.2 2.1 1.1 2.3 2.3.2.9-.1 1.8-.8 2.5l-8 8c-.7.7-1.6 1-2.5.8-1.2-.2-2.1-1.1-2.3-2.3-.2-.9.1-1.8.8-2.5l8-8z"></path></svg>`;
      }

      const divIcone = document.createElement('div');
      divIcone.className = 'busca-item-icone';
      divIcone.innerHTML = iconeSvg;

      const divTextos = document.createElement('div');
      divTextos.className = 'busca-item-textos';

      const divTitulo = document.createElement('div');
      divTitulo.className = 'busca-item-titulo';
      divTitulo.textContent = res.titulo;

      const divSubtitulo = document.createElement('div');
      divSubtitulo.className = 'busca-item-subtitulo';
      divSubtitulo.textContent = res.subtitulo;

      divTextos.appendChild(divTitulo);
      divTextos.appendChild(divSubtitulo);
      item.appendChild(divIcone);
      item.appendChild(divTextos);

      item.addEventListener('click', () => {
        this.fechar();
        this.onSelecionar(res);
      });

      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.fechar();
          this.onSelecionar(res);
        }
      });

      this.listaResultados.appendChild(item);
    });
  }
}
