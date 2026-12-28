// ============================================================================
// src/ui/preview-360.ts
// Showcase e Modal de Prévia Interativa 360° para os Principais Órgãos e Sistemas.
// Permite visualizar uma prévia animada orbital e entrar diretamente no órgão em 3D
// com foco automático, rotação 360° orbital contínua e visualização clínica isolada.
// ============================================================================

export interface OrgaoPrevia360 {
  id: string;
  nome: string;
  sistemaId: string;
  sistemaNome: string;
  cor: string;
  descricao: string;
  alvoIds: string[];
  temBatimento?: boolean;
  iconeSvg: string;
}

export const ORGAOS_PREVIA_360: OrgaoPrevia360[] = [
  {
    id: 'cerebro',
    nome: 'Cérebro & Encéfalo',
    sistemaId: 'nervous',
    sistemaNome: 'Sistema Nervoso Central',
    cor: '#38bdf8',
    descricao: 'Telencéfalo, hemisférios cerebrais, cerebelo, tronco encefálico e núcleos da base em alta fidelidade.',
    alvoIds: ['FJ1758', 'FJ1806', 'FJ1774', 'FJ1821'],
    iconeSvg: `
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-2.04z"/>
        <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-2.04z"/>
      </svg>
    `,
  },
  {
    id: 'coracao',
    nome: 'Coração & Vasos da Base',
    sistemaId: 'cardiac',
    sistemaNome: 'Sistema Cardiovascular',
    cor: '#ef4444',
    descricao: 'Átrios, ventrículos, músculos papilares, artérias coronárias e ciclo cardíaco pulsátil sincronizado.',
    alvoIds: ['FJ2422', 'FJ2423', 'FJ2424', 'FJ2425', 'FJ2428'],
    temBatimento: true,
    iconeSvg: `
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
        <path d="M3.22 12H7l2-5 3 10 2-5h3.78" stroke-width="1.8"/>
      </svg>
    `,
  },
  {
    id: 'pulmoes',
    nome: 'Pulmões & Árvore Brônquica',
    sistemaId: 'respiratory',
    sistemaNome: 'Sistema Respiratório',
    cor: '#06b6d4',
    descricao: 'Cinco lobos pulmonares esquemáticos translúcidos, traqueia e árvore brônquica com dinâmica de expansão.',
    alvoIds: ['superior_lobe_of_right_lung', 'middle_lobe_of_right_lung', 'inferior_lobe_of_right_lung', 'superior_lobe_of_left_lung', 'inferior_lobe_of_left_lung'],
    iconeSvg: `
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 4v9"/>
        <path d="m9 11 3 2 3-2"/>
        <path d="M6 13c-2.5 1-4 3.5-4 7 0 1.5 1 2 2.5 2 3 0 5.5-2 5.5-6v-3"/>
        <path d="M18 13c2.5 1 4 3.5 4 7 0 1.5-1 2-2.5 2-3 0-5.5-2-5.5-6v-3"/>
      </svg>
    `,
  },
  {
    id: 'figado',
    nome: 'Fígado & Segmentação Hepática',
    sistemaId: 'digestive',
    sistemaNome: 'Sistema Digestório',
    cor: '#f97316',
    descricao: 'Segmentação funcional de Couinaud (segmentos I a VIII), veias hepáticas, sistema porta e vesícula biliar.',
    alvoIds: ['FJ2816', 'FJ2821', 'FJ2819', 'FJ2824', 'FJ2822', 'FJ2817'],
    iconeSvg: `
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 10c0-3 3-6 9-6 6 0 9 3 9 6 0 5-4 9-9 9-4 0-9-3-9-9z"/>
        <path d="M12 4c1 3 1 8 0 15"/>
      </svg>
    `,
  },
  {
    id: 'esqueleto',
    nome: 'Esqueleto Axial & Caixa Torácica',
    sistemaId: 'skeletal',
    sistemaNome: 'Sistema Esquelético',
    cor: '#5eead4',
    descricao: 'Estrutura óssea axial completa: crânio anatômico, coluna vertebral, gradil costal e esterno.',
    alvoIds: ['FJ1252', 'FJ3394', 'FJ3228', 'FJ3334'],
    iconeSvg: `
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="5" r="3"/>
        <path d="M12 8v8m-4-5h8m-5 9l-2-4m4 4l2-4"/>
      </svg>
    `,
  },
  {
    id: 'rins',
    nome: 'Rins & Aparelho Urinário',
    sistemaId: 'urinary',
    sistemaNome: 'Sistema Urinário',
    cor: '#fbbf24',
    descricao: 'Rins direito e esquerdo, vascularização hilar (artérias e veias renais), pelve renal, ureteres e bexiga.',
    alvoIds: ['FJ1885', 'FJ1886'],
    iconeSvg: `
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M6 6c-2 3-2 8 0 11 2 3 5 2 5-2 0-3-1-5-2-6-1-1-2-2-3-3z"/>
        <path d="M18 6c2 3 2 8 0 11-2 3-5 2-5-2 0-3 1-5 2-6 1-1 2-2 3-3z"/>
      </svg>
    `,
  },
];

export interface Previa360Config {
  containerPai: HTMLElement;
  onEntrarOrgao: (orgao: OrgaoPrevia360) => void;
  onSairTour?: () => void;
  onAlternarBatimento?: (ativo: boolean) => void;
  onAlternarRotacao?: (ativa: boolean) => void;
}

export class PreviaShowcase360 {
  private config: Previa360Config;
  private modal: HTMLElement;
  private btnAbrirTopo: HTMLButtonElement;
  private orgaoAtivoNoTour: OrgaoPrevia360 | null = null;
  private tourPill: HTMLElement;
  private rotando: boolean = true;

  constructor(config: Previa360Config) {
    this.config = config;

    // Botão flutuante na barra esquerda (ícone órbita 360°)
    this.btnAbrirTopo = document.createElement('button');
    this.btnAbrirTopo.id = 'btn-abrir-previa-360';
    this.btnAbrirTopo.className = 'btn-controle-flutuante btn-previa-360';
    this.btnAbrirTopo.title = 'Visitas Anatômicas em 360°';
    this.btnAbrirTopo.setAttribute('aria-label', 'Visitas Anatômicas em 360°');
    this.btnAbrirTopo.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"></circle>
        <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path>
        <path d="M2 12h20"></path>
      </svg>
    `;
    this.btnAbrirTopo.addEventListener('click', () => this.abrir());

    // Modal responsivo de Showcase 360°
    this.modal = document.createElement('div');
    this.modal.id = 'modal-previa-360';
    this.modal.className = 'modal-previa-360 oculta';
    this.modal.innerHTML = `
      <div class="previa-backdrop"></div>
      <div class="previa-dialog" role="dialog" aria-modal="true" aria-labelledby="previa-titulo">
        <header class="previa-cabecalho">
          <div class="previa-titulos">
            <h2 id="previa-titulo" class="previa-titulo">Prévia Anatômica 360°</h2>
            <p class="previa-subtitulo">
              Selecione qualquer órgão para isolar sua estrutura 3D com rotação orbital contínua e exame clínico.
            </p>
          </div>
          <button type="button" class="btn-fechar-previa" id="btn-fechar-previa" title="Fechar" aria-label="Fechar">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </header>

        <div class="previa-grid" id="previa-grid-orgaos"></div>
      </div>
    `;

    // Pill de controle ativo durante o tour orbital 360°
    this.tourPill = document.createElement('div');
    this.tourPill.id = 'tour-360-pill';
    this.tourPill.className = 'tour-360-pill oculta';
    this.tourPill.innerHTML = `
      <div class="tour-pill-conteudo">
        <span class="tour-pill-indicador"></span>
        <span class="tour-pill-texto" id="tour-pill-texto">Órgão em 360°</span>
        <button type="button" class="tour-pill-btn" id="btn-tour-pausar" title="Pausar ou retomar rotação orbital">Pausar</button>
        <button type="button" class="tour-pill-btn tour-pill-sair" id="btn-tour-sair" title="Sair da órbita">Sair</button>
      </div>
    `;

    this.construirCards();
    this.vincularEventos();

    config.containerPai.appendChild(this.btnAbrirTopo);
    config.containerPai.appendChild(this.modal);
    config.containerPai.appendChild(this.tourPill);
  }

  private construirCards(): void {
    const grid = this.modal.querySelector('#previa-grid-orgaos');
    if (!grid) return;

    grid.innerHTML = '';
    for (const orgao of ORGAOS_PREVIA_360) {
      const card = document.createElement('div');
      card.className = 'card-orgao-360';
      card.style.setProperty('--cor-orgao', orgao.cor);
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-label', `Explorar ${orgao.nome} em 360 graus`);

      card.innerHTML = `
        <div class="card-360-topo-linha">
          <span class="card-360-sistema">${orgao.sistemaNome}</span>
          ${orgao.temBatimento ? '<div class="card-360-badges"><span class="badge-batimento-card"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg> PULSO</span></div>' : ''}
        </div>

        <div class="card-360-visual-box">
          <div class="card-360-icone-wrap">
            ${orgao.iconeSvg}
          </div>
          <div class="card-360-anel-radial"></div>
        </div>

        <div class="card-360-meta">
          <h3 class="card-360-nome">${orgao.nome}</h3>
          <p class="card-360-desc">${orgao.descricao}</p>
        </div>

        <div class="card-360-rodape">
          <button type="button" class="btn-entrar-orgao" data-id="${orgao.id}">
            <span>Explorar</span>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M5 12h14"></path>
              <path d="m12 5 7 7-7 7"></path>
            </svg>
          </button>
        </div>
      `;

      // Clicar em qualquer parte do cartão abre o órgão
      card.addEventListener('click', () => {
        this.selecionarOrgao(orgao);
      });

      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.selecionarOrgao(orgao);
        }
      });

      grid.appendChild(card);
    }
  }

  private vincularEventos(): void {
    const btnFechar = this.modal.querySelector('#btn-fechar-previa');
    btnFechar?.addEventListener('click', () => this.fechar());

    const backdrop = this.modal.querySelector('.previa-backdrop');
    backdrop?.addEventListener('click', () => this.fechar());

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !this.modal.classList.contains('oculta')) {
        this.fechar();
      }
    });

    ['pointerdown', 'mousedown', 'touchstart', 'click'].forEach((evt) => {
      this.tourPill.addEventListener(evt, (e) => e.stopPropagation());
    });

    const btnPausar = this.tourPill.querySelector('#btn-tour-pausar') as HTMLButtonElement | null;
    btnPausar?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.rotando = !this.rotando;
      btnPausar.textContent = this.rotando ? 'Pausar' : 'Retomar';
      btnPausar.classList.toggle('ativo', !this.rotando);
      this.config.onAlternarRotacao?.(this.rotando);
    });

    const btnSairTour = this.tourPill.querySelector('#btn-tour-sair');
    btnSairTour?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.finalizarTour();
    });
  }

  public abrir(): void {
    this.modal.classList.remove('oculta');
    this.btnAbrirTopo.classList.add('ativo');
  }

  public fechar(): void {
    this.modal.classList.add('oculta');
    this.btnAbrirTopo.classList.remove('ativo');
  }

  public estaAberta(): boolean {
    return !this.modal.classList.contains('oculta');
  }

  public estaEmTour(): boolean {
    return this.orgaoAtivoNoTour !== null;
  }

  public selecionarOrgao(orgao: OrgaoPrevia360): void {
    this.rotando = true;
    this.orgaoAtivoNoTour = orgao;
    this.fechar();

    // Exibir pill flutuante de tour ativo
    const texto = this.tourPill.querySelector('#tour-pill-texto');
    if (texto) texto.textContent = `Órbita 360°: ${orgao.nome}`;
    this.tourPill.classList.remove('oculta');

    const btnPausar = this.tourPill.querySelector('#btn-tour-pausar');
    if (btnPausar) btnPausar.textContent = 'Pausar';

    this.config.onEntrarOrgao(orgao);
  }

  public finalizarTour(): void {
    this.orgaoAtivoNoTour = null;
    this.tourPill.classList.add('oculta');
    this.config.onSairTour?.();
  }

  public obterOrgaoAtivo(): OrgaoPrevia360 | null {
    return this.orgaoAtivoNoTour;
  }
}
