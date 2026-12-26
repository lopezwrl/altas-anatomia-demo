// ============================================================================
// src/ui/system-toggle.ts
// Painel Executivo de Camadas e Sistemas Anatômicos (UI Médica Profissional).
// Design em vidro escuro (glassmorphism), chips de acesso rápido,
// ícones vetoriais de isolamento cirúrgico e switches fluidos sem ruído visual.
// ============================================================================

import manifestoData from '../../data/manifesto.json';
import { QualidadeGrafica } from '../core/scene';

export interface CamadaAnatomica {
  id: string;
  nome: string;
  qtdPecas: number;
  cor: string;
  ativo: boolean;
  carregando: boolean;
  opacidade: number;
}

export interface SystemToggleConfig {
  containerPai: HTMLElement;
  onAntesAbrir?: () => void;
  onAlternarCamada: (camadaId: string, visivel: boolean) => void;
  onDefinirCamadas?: (camadaIds: string[]) => void;
  onMudarOpacidadeCamada?: (camadaId: string, opacidade: number) => void;
  onIsolarSistema: (camadaId: string) => void;
  onDefinirTodos: (ativo: boolean) => void;
  onAlternarRaioX?: (ativo: boolean) => void;
  onAlternarBatimento?: (ativo: boolean) => void;
  onMudarBpm?: (bpm: number) => void;
  onAlternarFluxoSanguineo?: (ativo: boolean) => void;
  onAlternarModoFeminino?: (ativo: boolean) => void;
  onMudarQualidade?: (qualidade: QualidadeGrafica) => void;
  onMudarLimiteFps?: (fps: number) => void;
  onFechar?: () => void;
  onSelecionarSegmentoFigado?: (id: string) => void;
  onAlternarVisibilidadeSegmentoFigado?: (id: string, visivel: boolean) => void;
  onMudarOpacidadeSegmentoFigado?: (id: string, opacidade: number) => void;
}

export const NOMES_SISTEMAS_FORMATADOS: Record<string, string> = {
  skeletal: 'Sistema Esquelético',
  muscular: 'Sistema Muscular',
  nervous: 'Sistema Nervoso Central & Periférico',
  arterial: 'Sistema Arterial',
  venous: 'Sistema Venoso',
  cardiac: 'Coração & Grandes Vasos',
  respiratory: 'Sistema Respiratório',
  digestive: 'Sistema Digestório',
  sensory: 'Órgãos dos Sentidos',
  connective: 'Tecido Conjuntivo & Ligamentos',
  reproductive: 'Sistema Reprodutor',
  urinary: 'Sistema Urinário',
  integumentary: 'Pele & Tegumento',
  endocrine: 'Sistema Endócrino',
  lymphatic: 'Sistema Linfático',
};

export class PainelFiltroSistemas {
  private btnAbrir: HTMLButtonElement;
  private modal: HTMLElement;
  private listaCamadas: HTMLElement;
  private config: SystemToggleConfig;

  private sistemaIsoladoAtual: string | null = null;
  private camadas: CamadaAnatomica[] = [];

  constructor(config: SystemToggleConfig) {
    this.config = config;

    this.camadas = manifestoData.sistemas.map((sis) => ({
      id: sis.id,
      nome: NOMES_SISTEMAS_FORMATADOS[sis.id] || sis.nome_pt,
      qtdPecas: sis.pecas,
      cor: sis.cor,
      ativo: false,
      carregando: false,
      opacidade: 100,
    }));

    // Botão flutuante na esquerda para abrir o painel de camadas
    this.btnAbrir = document.createElement('button');
    this.btnAbrir.type = 'button';
    this.btnAbrir.className = 'btn-controle-flutuante btn-filtro';
    this.btnAbrir.title = 'Camadas Anatômicas';
    this.btnAbrir.setAttribute('aria-label', 'Camadas Anatômicas');
    this.btnAbrir.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
        <polyline points="2 17 12 22 22 17"></polyline>
        <polyline points="2 12 12 17 22 12"></polyline>
      </svg>
    `;
    this.btnAbrir.addEventListener('click', () => this.abrir());

    // Modal / Gaveta Lateral
    this.modal = document.createElement('div');
    this.modal.className = 'painel-filtro-modal oculta';
    this.modal.setAttribute('role', 'dialog');
    this.modal.setAttribute('aria-modal', 'true');
    this.modal.setAttribute('aria-label', 'Camadas Anatômicas');

    this.modal.innerHTML = `
      <div class="filtro-backdrop" aria-hidden="true"></div>
      <aside class="filtro-janela" aria-labelledby="flt-titulo">
        <header class="filtro-topo">
          <div class="flt-topo-texto">
            <h2 id="flt-titulo" class="flt-titulo">Camadas Anatômicas</h2>
            <span class="flt-subtitulo" id="flt-resumo">0 ativas</span>
          </div>
          <div class="flt-acoes-topo">
            <button type="button" class="btn-acao-texto" id="btn-filtro-todos" title="Ligar todas as camadas">Todos</button>
            <button type="button" class="btn-acao-texto" id="btn-filtro-nenhum" title="Ocultar todas as camadas">Ocultar</button>
            <button type="button" class="btn-fechar-filtro" aria-label="Fechar painel de camadas">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
        </header>

        <!-- Chips de Acesso Rápido com 1 Toque -->
        <div class="flt-chips-topo" id="flt-chips-topo">
          <button type="button" class="flt-chip ativo" data-preset="esqueleto">Esqueleto</button>
          <button type="button" class="flt-chip" data-preset="musculos">Músculos</button>
          <button type="button" class="flt-chip" data-preset="cardio">Cardiovascular</button>
          <button type="button" class="flt-chip" data-preset="visceras">Vísceras</button>
          <button type="button" class="flt-chip" data-preset="nervoso">Nervoso</button>
          <button type="button" class="flt-chip" data-preset="todos">Corpo Todo</button>
        </div>

        <!-- Lista Rolável de Camadas Anatômicas -->
        <div class="flt-corpo">
          <div class="flt-colunas-cabecalho" aria-hidden="true">
            <span>Sistema</span>
            <span>Isolar</span>
            <span>Visível</span>
          </div>
          <div class="flt-lista" id="filtro-lista-camadas"></div>
        </div>
      </aside>
    `;

    this.listaCamadas = this.modal.querySelector('#filtro-lista-camadas') as HTMLElement;

    this.modal.querySelector('.filtro-backdrop')?.addEventListener('click', () => this.fechar());
    this.modal.querySelector('.btn-fechar-filtro')?.addEventListener('click', () => this.fechar());
    this.modal.querySelector('#btn-filtro-todos')?.addEventListener('click', () => this.definirTodos(true));
    this.modal.querySelector('#btn-filtro-nenhum')?.addEventListener('click', () => this.definirTodos(false));

    this.vincularChipsRapidos();
    this.renderizarLista();

    config.containerPai.appendChild(this.btnAbrir);
    config.containerPai.appendChild(this.modal);
  }

  private vincularChipsRapidos(): void {
    const chips = this.modal.querySelectorAll('.flt-chip');
    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        chips.forEach((c) => c.classList.remove('ativo'));
        chip.classList.add('ativo');
        const preset = chip.getAttribute('data-preset');
        if (preset) this.aplicarPreset(preset);
      });
    });
  }

  private aplicarPreset(preset: string): void {
    this.sistemaIsoladoAtual = null;
    const mapaPresets: Record<string, string[]> = {
      todos: this.camadas.map((c) => c.id).filter((id) => id !== 'integumentary'),
      esqueleto: ['skeletal'],
      musculos: ['muscular'],
      cardio: ['cardiac', 'arterial', 'venous'],
      visceras: ['respiratory', 'digestive', 'urinary', 'reproductive'],
      nervoso: ['nervous'],
    };

    const selecionados = new Set(mapaPresets[preset] || []);
    for (const c of this.camadas) {
      c.ativo = selecionados.has(c.id);
    }
    this.config.onDefinirCamadas?.(Array.from(selecionados));
    this.atualizarLinhas();
  }

  public obterIdsAtivos(): string[] {
    return this.camadas.filter((camada) => camada.ativo).map((camada) => camada.id);
  }

  public sincronizar(estado: Record<string, { ativo: boolean; carregando?: boolean }>): void {
    for (const c of this.camadas) {
      const e = estado[c.id];
      if (e) {
        c.ativo = e.ativo;
        c.carregando = Boolean(e.carregando);
      }
    }
    this.sistemaIsoladoAtual = null;
    this.atualizarLinhas();
  }

  public definirCarregando(camadaId: string, carregando: boolean): void {
    const c = this.camadas.find((x) => x.id === camadaId);
    if (!c) return;
    c.carregando = carregando;
    this.atualizarLinhas();
  }

  public abrir(): void {
    this.config.onAntesAbrir?.();
    document.body.classList.add('painel-filtro-aberto');
    this.modal.classList.remove('oculta');
  }

  public fechar(): void {
    document.body.classList.remove('painel-filtro-aberto');
    this.modal.classList.add('oculta');
    this.config.onFechar?.();
  }

  public estaAberto(): boolean {
    return !this.modal.classList.contains('oculta');
  }

  public atualizarQualidadeVisual(_qualidade?: QualidadeGrafica, _fps?: number): void {
    // Configurações agora gerenciadas centralmente no Painel de Configurações
  }

  public atualizarFpsBadge(_fps?: number): void {
    // FPS agora exibido no badge flutuante e configurações
  }

  public sincronizarModoFeminino(_ativo?: boolean): void {
    // Modo feminino gerenciado centralmente no Painel de Configurações e Barra Mobile
  }

  public abrirAcordeaoFigado(): void {
    this.abrir();
  }

  private renderizarLista(): void {
    this.listaCamadas.innerHTML = '';

    for (const camada of this.camadas) {
      const item = document.createElement('div');
      item.className = 'flt-item';
      item.setAttribute('data-id', camada.id);
      item.style.setProperty('--cor-camada', camada.cor);

      item.innerHTML = `
        <div class="flt-item-principal">
          <button type="button" class="flt-item-nome" aria-expanded="false" title="Clique para detalhes e opacidade">
            <span class="flt-cor-emblema" style="background: ${camada.cor}"></span>
            <span class="flt-item-titulo">${camada.nome}</span>
            <span class="flt-qtd-badge">${camada.qtdPecas}</span>
          </button>
          <div class="flt-item-acoes">
            <button type="button" class="btn-isolar-icon" title="Isolar apenas ${camada.nome}" aria-label="Isolar">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
            </button>
            <label class="switch-camada" title="Ligar/desligar ${camada.nome}">
              <input type="checkbox" class="check-camada">
              <span class="switch-trilho" style="--cor-ativa: ${camada.cor}"></span>
            </label>
          </div>
        </div>
        <div class="flt-item-opacidade">
          <div class="flt-op-header">
            <span class="flt-op-rotulo">Opacidade</span>
            <span class="flt-op-valor camada-opacidade-valor">${camada.opacidade}%</span>
          </div>
          <input type="range" class="flt-slider slider-opacidade-camada" min="0" max="100" value="${camada.opacidade}" step="5" aria-label="Opacidade de ${camada.nome}" />
        </div>
      `;

      const check = item.querySelector('.check-camada') as HTMLInputElement;
      check.addEventListener('change', () => {
        camada.ativo = check.checked;
        this.sistemaIsoladoAtual = null;
        this.atualizarLinhas();
        this.config.onAlternarCamada(camada.id, camada.ativo);
      });

      const btnNome = item.querySelector('.flt-item-nome') as HTMLButtonElement;
      btnNome.addEventListener('click', () => {
        const aberto = item.classList.toggle('expandido');
        btnNome.setAttribute('aria-expanded', String(aberto));
      });

      const sliderOp = item.querySelector('.slider-opacidade-camada') as HTMLInputElement;
      const valorOp = item.querySelector('.camada-opacidade-valor') as HTMLElement;
      sliderOp.addEventListener('input', () => {
        const pct = parseInt(sliderOp.value, 10);
        camada.opacidade = pct;
        valorOp.textContent = `${pct}%`;
        this.config.onMudarOpacidadeCamada?.(camada.id, pct / 100);
      });

      item.querySelector('.btn-isolar-icon')?.addEventListener('click', () => {
        this.isolarSistema(camada.id);
      });

      this.listaCamadas.appendChild(item);
    }

    this.atualizarLinhas();
  }

  private atualizarLinhas(): void {
    let ligadas = 0;
    this.listaCamadas.querySelectorAll('.flt-item').forEach((el) => {
      const id = el.getAttribute('data-id');
      const c = this.camadas.find((x) => x.id === id);
      if (!c) return;
      if (c.ativo) ligadas++;
      el.classList.toggle('ligado', c.ativo);
      el.classList.toggle('carregando', c.carregando);
      el.classList.toggle('isolado', this.sistemaIsoladoAtual === c.id);
      const check = el.querySelector('.check-camada') as HTMLInputElement;
      if (check) check.checked = c.ativo;
    });

    const resumo = this.modal.querySelector('#flt-resumo');
    if (resumo) {
      resumo.textContent = `${ligadas} de ${this.camadas.length} ativas`;
    }
  }

  private isolarSistema(sistemaId: string): void {
    this.sistemaIsoladoAtual = sistemaId;
    for (const c of this.camadas) c.ativo = c.id === sistemaId;
    this.atualizarLinhas();
    this.fechar();
    this.config.onIsolarSistema(sistemaId);
  }

  private definirTodos(ativo: boolean): void {
    this.sistemaIsoladoAtual = null;
    for (const c of this.camadas) {
      c.ativo = ativo && c.id !== 'integumentary';
    }
    this.atualizarLinhas();
    this.config.onDefinirTodos(ativo);
  }
}
