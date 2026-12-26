// ============================================================================
// src/ui/catalog.ts
// Índice anatômico do Atlas 3D (Conteúdos).
// Suporte completo a seleção múltipla de sistemas, ativação combinada,
// isolamento individual e retorno ao 3D sem forçar o carregamento do corpo todo.
// ============================================================================

import manifestoData from '../../data/manifesto.json';

export type RegiaoCatalogo =
  | 'todos'
  | 'sistemas'
  | 'torax'
  | 'abdome'
  | 'cabeca_pescoco'
  | 'pelve';

export interface ItemOrgaoCatalogo {
  id: string;
  tipo: 'orgao' | 'pulmoes' | 'complemento' | 'feminino';
  titulo: string;
  subtitulo: string;
  cor: string;
  pecasQtd: number;
  regiao: 'torax' | 'abdome' | 'cabeca_pescoco' | 'pelve';
}

export interface CatalogConfig {
  containerPai: HTMLElement;
  onAlternarSistema: (sistemaId: string, ativo: boolean) => void;
  onIsolarSistema: (sistemaId: string) => void;
  onDefinirTodosSistemas?: (ativo: boolean) => void;
  onSelecionarOrgao: (orgaoId: string) => void;
  onSelecionarPulmoes: () => void;
  onSelecionarComplemento: (grupoId: string) => void;
  onVoltarAo3D?: () => void;
  onVerCorpoCompleto?: () => void;
  onAbrirCamadas?: () => void;
  onAlternarModoFeminino?: (ativo: boolean) => void;
  onAbrirCreditos?: () => void;
}

const ROTULO_REGIAO: Record<string, string> = {
  torax: 'Tórax',
  abdome: 'Abdome',
  cabeca_pescoco: 'Cabeça e Pescoço',
  pelve: 'Pelve',
};

const ORDEM_REGIOES: Array<'torax' | 'abdome' | 'cabeca_pescoco' | 'pelve'> = [
  'torax',
  'abdome',
  'cabeca_pescoco',
  'pelve',
];

const ABAS: Array<{ id: RegiaoCatalogo; rotulo: string }> = [
  { id: 'todos', rotulo: 'Todos' },
  { id: 'sistemas', rotulo: 'Sistemas' },
  { id: 'torax', rotulo: 'Tórax' },
  { id: 'abdome', rotulo: 'Abdome' },
  { id: 'cabeca_pescoco', rotulo: 'Cabeça e Pescoço' },
  { id: 'pelve', rotulo: 'Pelve' },
];

const DESCRICAO_SISTEMA: Record<string, string> = {
  skeletal: 'Ossos axiais e apendiculares, cartilagens costais e articulações',
  muscular: 'Músculos esqueléticos com fáscias e ventres musculares',
  nervous: 'Encéfalo, medula espinhal, nervos cranianos e periféricos',
  arterial: 'Aorta, carótidas, coronárias e rede arterial sistêmica',
  venous: 'Veias cavas, sistema porta e drenagem venosa profunda e superficial',
  cardiac: 'Miocárdio, 4 câmaras cardíacas, valvas e grandes vasos da base',
  respiratory: 'Vias aéreas, laringe, traqueia e lobos pulmonares esquemáticos',
  digestive: 'Tubo digestório do esôfago ao canal anal com glândulas anexas',
  sensory: 'Bulbos oculares, cóclea, vestíbulo e ossículos auditivos',
  connective: 'Ligamentos articulares, cápsulas sinoviais e aponeuroses',
  reproductive: 'Genitália interna e externa com gônadas e vias condutoras',
  urinary: 'Rins com parênquima, pelve renal, ureteres e bexiga urinária',
  integumentary: 'Epiderme, derme cutânea e coxins adiposos anatômicos',
  endocrine: 'Hipófise, tireoide, paratireoides, adrenais e ilhotas',
  lymphatic: 'Ducto torácico, vasos linfáticos e 154 linfonodos regionais',
};

export class TelaCatalogo {
  private containerPrincipal: HTMLElement;
  private btnConteudo3D: HTMLButtonElement;
  private inputBusca: HTMLInputElement;
  private btnLimparBusca: HTMLButtonElement;
  private containerAbas: HTMLElement;
  private containerSecoes: HTMLElement;
  private resumoSistemasTexto: HTMLElement;

  private regiaoAtiva: RegiaoCatalogo = 'todos';
  private termoBusca: string = '';
  private estadoSistemas: Record<string, boolean> = {};

  private config: CatalogConfig;

  private readonly cartoesOrgaos: ItemOrgaoCatalogo[] = [
    // Tórax
    { id: 'pulmoes', tipo: 'pulmoes', titulo: 'Pulmões', subtitulo: '5 lobos pulmonares e árvore brônquica', cor: '#38bdf8', pecasQtd: 34, regiao: 'torax' },
    { id: 'coracao', tipo: 'orgao', titulo: 'Coração e grandes vasos', subtitulo: 'Câmaras, valvas, coronárias, aorta e cavas', cor: '#ef4444', pecasQtd: 110, regiao: 'torax' },
    { id: 'vias_aereas', tipo: 'orgao', titulo: 'Traqueia e árvore brônquica', subtitulo: 'Traqueia, carina e brônquios lobares/segmentares', cor: '#0ea5e9', pecasQtd: 101, regiao: 'torax' },
    { id: 'vago', tipo: 'complemento', titulo: 'Nervo vago (NC X)', subtitulo: 'Tronco vagal cervical e torácico bilateral', cor: '#eab308', pecasQtd: 2, regiao: 'torax' },
    { id: 'linfonodos_regionais', tipo: 'complemento', titulo: 'Cadeias de linfonodos', subtitulo: '154 grupos de linfonodos cervicais, mediastinais, axilares e inguinais', cor: '#10b981', pecasQtd: 154, regiao: 'torax' },
    { id: 'medula_espinhal', tipo: 'complemento', titulo: 'Medula espinhal', subtitulo: 'Substância branca e cornos anterior e posterior', cor: '#eab308', pecasQtd: 3, regiao: 'torax' },
    { id: 'mamas', tipo: 'feminino', titulo: 'Glândulas mamárias', subtitulo: 'Corpo glandular e ductos lactíferos bilaterais', cor: '#ec4899', pecasQtd: 4, regiao: 'torax' },

    // Abdome
    { id: 'digestorio', tipo: 'orgao', titulo: 'Trato digestório completo', subtitulo: 'Esôfago, estômago, intestinos, fígado, pâncreas e vias biliares', cor: '#f59e0b', pecasQtd: 107, regiao: 'abdome' },
    { id: 'figado', tipo: 'complemento', titulo: 'Fígado segmentado e vesícula', subtitulo: '10 segmentos hepáticos (Couinaud) e vesícula biliar', cor: '#d97706', pecasQtd: 11, regiao: 'abdome' },
    { id: 'peritoneo_omento', tipo: 'complemento', titulo: 'Omentos e mesocolo', subtitulo: 'Omento maior, omento menor, mesocolo e meso-apêndice', cor: '#f59e0b', pecasQtd: 4, regiao: 'abdome' },
    { id: 'ceco', tipo: 'complemento', titulo: 'Ceco', subtitulo: 'Porção inicial do cólon e junção ileocecal', cor: '#f59e0b', pecasQtd: 1, regiao: 'abdome' },
    { id: 'colo_sigmoide', tipo: 'complemento', titulo: 'Colo sigmoide', subtitulo: 'Alça terminal entre o cólon descendente e o reto', cor: '#f59e0b', pecasQtd: 1, regiao: 'abdome' },

    // Cabeça e Pescoço
    { id: 'laringe', tipo: 'orgao', titulo: 'Laringe', subtitulo: 'Cartilagens laríngeas, epiglote e musculatura intrínseca', cor: '#38bdf8', pecasQtd: 36, regiao: 'cabeca_pescoco' },
    { id: 'faringe', tipo: 'orgao', titulo: 'Faringe e palato mole', subtitulo: 'Músculos constritores, véu palatino e rafe faríngea', cor: '#f59e0b', pecasQtd: 18, regiao: 'cabeca_pescoco' },
    { id: 'tireoide', tipo: 'complemento', titulo: 'Tireoide e paratireoides', subtitulo: 'Glândula tireoide e as 4 paratireoides', cor: '#a855f7', pecasQtd: 5, regiao: 'cabeca_pescoco' },
    { id: 'parotidas', tipo: 'complemento', titulo: 'Glândulas parótidas', subtitulo: 'Parótidas principais e acessórias bilaterais', cor: '#f59e0b', pecasQtd: 4, regiao: 'cabeca_pescoco' },
    { id: 'ossiculos_ouvido', tipo: 'complemento', titulo: 'Ossículos da audição', subtitulo: 'Martelo, bigorna e estribo (orelha média)', cor: '#10b981', pecasQtd: 6, regiao: 'cabeca_pescoco' },
    { id: 'orelha_interna', tipo: 'complemento', titulo: 'Ouvido interno e nervos', subtitulo: 'Cóclea, vestíbulo, tímpano, tuba auditiva e nervos acústicos', cor: '#10b981', pecasQtd: 14, regiao: 'cabeca_pescoco' },
    { id: 'plexo_braquial', tipo: 'complemento', titulo: 'Plexo braquial e ramos', subtitulo: 'Raízes, troncos, cordões e nervos do membro superior', cor: '#eab308', pecasQtd: 104, regiao: 'cabeca_pescoco' },

    // Pelve
    { id: 'reprodutor_feminino', tipo: 'feminino', titulo: 'Aparelho reprodutor feminino', subtitulo: 'Útero, colo, vagina, tubas, ovários e glândulas mamárias', cor: '#ec4899', pecasQtd: 11, regiao: 'pelve' },
    { id: 'utero_ovarios', tipo: 'feminino', titulo: 'Útero, tubas e ovários', subtitulo: 'Órgãos reprodutores internos na cavidade pélvica', cor: '#ec4899', pecasQtd: 7, regiao: 'pelve' },
    { id: 'plexo_lombossacral', tipo: 'complemento', titulo: 'Plexo lombossacral', subtitulo: 'Nervo ciático, femoral, obturatório e ramos lombossacrais', cor: '#eab308', pecasQtd: 70, regiao: 'pelve' },
  ];

  constructor(config: CatalogConfig) {
    this.config = config;

    for (const sis of manifestoData.sistemas) {
      this.estadoSistemas[sis.id] = false;
    }

    this.containerPrincipal = document.createElement('div');
    this.containerPrincipal.id = 'tela-catalogo';
    this.containerPrincipal.className = 'tela-catalogo oculta';

    this.containerPrincipal.innerHTML = `
      <header class="cat-cabecalho">
        <div class="cat-cabecalho-interno">
          <div class="cat-topo">
            <div class="cat-titulo-wrap">
              <span class="cat-tag-topo">ÍNDICE DE CONTEÚDO</span>
              <h1 class="cat-titulo">Navegação Anatômica e Órgãos</h1>
            </div>

            <div class="cat-busca-wrap">
              <svg class="cat-busca-icone" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
              </svg>
              <input
                type="search"
                id="catalogo-input-busca"
                class="cat-busca"
                placeholder="Buscar sistema, órgão ou complemento..."
                autocomplete="off"
                aria-label="Buscar sistema ou órgão"
              />
              <button type="button" id="catalogo-limpar-busca" class="cat-busca-limpar oculta" title="Limpar" aria-label="Limpar"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
            </div>

            <div class="cat-topo-acoes">
              <button type="button" class="cat-btn-corpo-completo" id="btn-catalogo-ir-3d">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>
                </svg>
                <span>Voltar ao 3D</span>
              </button>
              <button type="button" class="cat-btn-fechar" id="cat-btn-fechar" title="Fechar índice" aria-label="Fechar">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
          </div>

          <!-- Subbarra de Ações Rápidas & Multi-seleção -->
          <div class="cat-subbarra-acoes">
            <div class="cat-subbarra-resumo">
              <span class="cat-indicador-ponto" id="cat-ponto-resumo"></span>
              <span id="cat-resumo-sistemas-texto">0 sistemas ativos</span>
            </div>
            <div class="cat-subbarra-botoes">
              <button type="button" class="btn-subbarra-acao" id="btn-cat-todos" title="Ligar todos os sistemas anatômicos">
                Ligar Todos
              </button>
              <button type="button" class="btn-subbarra-acao" id="btn-cat-nenhum" title="Ocultar todos os sistemas">
                Ocultar Todos
              </button>
            </div>
          </div>

          <nav class="cat-abas" id="catalogo-abas-regioes" aria-label="Filtro por categoria"></nav>
        </div>
      </header>

      <main class="cat-conteudo" id="catalogo-conteudo-rolavel"></main>
    `;

    this.inputBusca = this.containerPrincipal.querySelector('#catalogo-input-busca') as HTMLInputElement;
    this.btnLimparBusca = this.containerPrincipal.querySelector('#catalogo-limpar-busca') as HTMLButtonElement;
    this.containerAbas = this.containerPrincipal.querySelector('#catalogo-abas-regioes') as HTMLElement;
    this.containerSecoes = this.containerPrincipal.querySelector('#catalogo-conteudo-rolavel') as HTMLElement;
    this.resumoSistemasTexto = this.containerPrincipal.querySelector('#cat-resumo-sistemas-texto') as HTMLElement;

    // Botão superior esquerdo na cena 3D para abrir o índice de conteúdos
    this.btnConteudo3D = document.createElement('button');
    this.btnConteudo3D.id = 'btn-conteudo-3d';
    this.btnConteudo3D.className = 'btn-conteudo-3d';
    this.btnConteudo3D.title = 'Abrir índice anatômico de sistemas e órgãos';
    this.btnConteudo3D.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#22d3ee" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="m15 18-6-6 6-6"/>
      </svg>
      <span>CONTEÚDO</span>
    `;
    this.btnConteudo3D.addEventListener('click', () => this.exibir());

    // Botão Voltar ao 3D: fecha o catálogo e mantém a seleção customizada atual do usuário!
    this.containerPrincipal.querySelector('#btn-catalogo-ir-3d')?.addEventListener('click', () => {
      this.ocultar();
      this.config.onVoltarAo3D?.();
    });

    this.containerPrincipal.querySelector('#cat-btn-fechar')?.addEventListener('click', () => {
      this.ocultar();
      this.config.onVoltarAo3D?.();
    });

    // Ligar Todos / Ocultar Todos
    this.containerPrincipal.querySelector('#btn-cat-todos')?.addEventListener('click', () => {
      this.config.onDefinirTodosSistemas?.(true);
    });

    this.containerPrincipal.querySelector('#btn-cat-nenhum')?.addEventListener('click', () => {
      this.config.onDefinirTodosSistemas?.(false);
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !this.containerPrincipal.classList.contains('oculta')) {
        this.ocultar();
        this.config.onVoltarAo3D?.();
      }
    });

    this.inputBusca.addEventListener('input', () => {
      this.termoBusca = this.inputBusca.value.toLowerCase().trim();
      this.btnLimparBusca.classList.toggle('oculta', this.termoBusca.length === 0);
      this.renderizarSecoes();
    });

    this.btnLimparBusca.addEventListener('click', () => {
      this.inputBusca.value = '';
      this.termoBusca = '';
      this.btnLimparBusca.classList.add('oculta');
      this.inputBusca.focus();
      this.renderizarSecoes();
    });

    this.renderizarAbas();
    this.renderizarSecoes();

    config.containerPai.appendChild(this.containerPrincipal);
    config.containerPai.appendChild(this.btnConteudo3D);
  }

  public sincronizar(estado: Record<string, { ativo: boolean }>): void {
    for (const [id, val] of Object.entries(estado)) {
      this.estadoSistemas[id] = Boolean(val && val.ativo);
    }
    this.atualizarStatusLinhas();
  }

  public atualizarBotaoModoFeminino(_ativo: boolean): void {
    // Mantido por compatibilidade
  }

  private renderizarAbas(): void {
    this.containerAbas.innerHTML = '';
    for (const aba of ABAS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cat-aba ${this.regiaoAtiva === aba.id ? 'ativa' : ''}`;
      btn.textContent = aba.rotulo;
      btn.addEventListener('click', () => {
        if (this.regiaoAtiva === aba.id) return;
        this.regiaoAtiva = aba.id;
        this.containerAbas.querySelectorAll('.cat-aba').forEach((b) => b.classList.remove('ativa'));
        btn.classList.add('ativa');
        this.renderizarSecoes();
      });
      this.containerAbas.appendChild(btn);
    }
  }

  private criarItemOrgao(org: ItemOrgaoCatalogo): HTMLElement {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'cat-item';
    item.style.setProperty('--cor', org.cor);
    item.innerHTML = `
      <div class="cat-item-conteudo">
        <div class="cat-item-cabecalho">
          <div class="cat-item-titulo-linha">
            <span class="cat-item-circulo" style="background: ${org.cor}"></span>
            <h3 class="cat-item-titulo">${org.titulo}</h3>
          </div>
          <span class="cat-item-qtd">${org.pecasQtd} peças</span>
        </div>
        <p class="cat-item-sub">${org.subtitulo}</p>
        <div class="cat-item-rodape">
          <span class="cat-item-link-explorar">
            <span>Ver em 3D</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path>
            </svg>
          </span>
        </div>
      </div>
    `;
    item.addEventListener('click', () => {
      this.ocultar();
      if (org.tipo === 'pulmoes') {
        this.config.onSelecionarPulmoes();
      } else if (org.tipo === 'complemento' || org.tipo === 'feminino') {
        this.config.onSelecionarComplemento(org.id);
      } else {
        this.config.onSelecionarOrgao(org.id);
      }
    });
    return item;
  }

  private renderizarSecoes(): void {
    this.containerSecoes.innerHTML = '';

    const bateBusca = (...textos: string[]) =>
      !this.termoBusca || textos.some((t) => t.toLowerCase().includes(this.termoBusca));

    // 1. Sistemas Anatômicos (com seleção múltipla de lado e isolamento)
    const mostrarSistemas = this.regiaoAtiva === 'todos' || this.regiaoAtiva === 'sistemas';
    const sistemas = manifestoData.sistemas.filter((s) => bateBusca(s.nome_pt, s.id));

    if (mostrarSistemas && sistemas.length > 0) {
      const sec = document.createElement('section');
      sec.className = 'cat-bloco';
      sec.innerHTML = `
        <header class="cat-bloco-topo">
          <h2 class="cat-bloco-titulo">Sistemas Anatômicos</h2>
          <span class="cat-bloco-contagem">${sistemas.length}</span>
        </header>
        <div class="cat-grade-itens"></div>
      `;
      const grade = sec.querySelector('.cat-grade-itens') as HTMLElement;

      for (const sis of sistemas) {
        const estaAtivo = Boolean(this.estadoSistemas[sis.id]);
        const item = document.createElement('div');
        item.className = `cat-item cat-item-sistema ${estaAtivo ? 'cat-item-ativo' : ''}`;
        item.setAttribute('data-sistema-id', sis.id);
        item.style.setProperty('--cor', sis.cor);
        item.innerHTML = `
          <div class="cat-item-conteudo">
            <div class="cat-item-cabecalho">
              <div class="cat-item-titulo-linha">
                <span class="cat-item-circulo" style="background: ${sis.cor}"></span>
                <h3 class="cat-item-titulo">${sis.nome_pt}</h3>
              </div>
              <div class="cat-item-cabecalho-acoes">
                <span class="cat-item-qtd">${sis.pecas.toLocaleString('pt-BR')} peças</span>
                <label class="switch-camada switch-cat" title="Ligar/desligar ${sis.nome_pt} no corpo">
                  <input type="checkbox" class="check-cat-sistema" data-sistema="${sis.id}" ${estaAtivo ? 'checked' : ''} />
                  <span class="switch-trilho" style="--cor-ativa: ${sis.cor}"></span>
                </label>
              </div>
            </div>
            <p class="cat-item-sub">${DESCRICAO_SISTEMA[sis.id] || 'Anatomia sistêmica tridimensional.'}</p>
            <div class="cat-item-rodape">
              <button type="button" class="cat-btn-isolar" title="Isolar exclusivamente ${sis.nome_pt}">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
                <span>Isolar</span>
              </button>
            </div>
          </div>
        `;

        const check = item.querySelector('.check-cat-sistema') as HTMLInputElement;
        check.addEventListener('change', (e) => {
          e.stopPropagation();
          const novo = check.checked;
          this.estadoSistemas[sis.id] = novo;
          item.classList.toggle('cat-item-ativo', novo);
          this.atualizarStatusLinhas();
          this.config.onAlternarSistema(sis.id, novo);
        });

        const btnIsolar = item.querySelector('.cat-btn-isolar') as HTMLButtonElement;
        btnIsolar.addEventListener('click', (e) => {
          e.stopPropagation();
          this.ocultar();
          this.config.onIsolarSistema(sis.id);
        });

        grade.appendChild(item);
      }
      this.containerSecoes.appendChild(sec);
    }

    // 2. Órgãos e Regiões
    if (this.regiaoAtiva !== 'sistemas') {
      const orgaos = this.cartoesOrgaos.filter((o) => {
        const regiaoOk = this.regiaoAtiva === 'todos' || o.regiao === this.regiaoAtiva;
        return regiaoOk && bateBusca(o.titulo, o.subtitulo);
      });

      for (const regiao of ORDEM_REGIOES) {
        const doGrupo = orgaos.filter((o) => o.regiao === regiao);
        if (doGrupo.length === 0) continue;

        const sec = document.createElement('section');
        sec.className = 'cat-bloco';
        sec.innerHTML = `
          <header class="cat-bloco-topo">
            <h2 class="cat-bloco-titulo">${ROTULO_REGIAO[regiao]}</h2>
            <span class="cat-bloco-contagem">${doGrupo.length}</span>
          </header>
          <div class="cat-grade-itens"></div>
        `;
        const grade = sec.querySelector('.cat-grade-itens') as HTMLElement;
        for (const org of doGrupo) {
          grade.appendChild(this.criarItemOrgao(org));
        }
        this.containerSecoes.appendChild(sec);
      }
    }

    if (this.containerSecoes.children.length === 0) {
      const vazio = document.createElement('div');
      vazio.className = 'cat-vazio';
      vazio.textContent = `Nenhuma estrutura encontrada para "${this.termoBusca}".`;
      this.containerSecoes.appendChild(vazio);
    }

    this.atualizarStatusLinhas();
  }

  private atualizarStatusLinhas(): void {
    let ativas = 0;
    const cards = this.containerSecoes.querySelectorAll<HTMLElement>('.cat-item-sistema');
    cards.forEach((el) => {
      const id = el.getAttribute('data-sistema-id');
      if (!id) return;
      const ligado = Boolean(this.estadoSistemas[id]);
      if (ligado) ativas++;
      el.classList.toggle('cat-item-ativo', ligado);
      const chk = el.querySelector<HTMLInputElement>('.check-cat-sistema');
      if (chk) chk.checked = ligado;
    });

    if (this.resumoSistemasTexto) {
      const total = manifestoData.sistemas.length;
      this.resumoSistemasTexto.textContent = `${ativas} de ${total} sistemas ativos`;
    }
  }

  public exibir(): void {
    this.containerPrincipal.classList.remove('oculta');
    this.btnConteudo3D.classList.add('oculta');
    this.atualizarStatusLinhas();
  }

  public ocultar(): void {
    this.containerPrincipal.classList.add('oculta');
    this.btnConteudo3D.classList.remove('oculta');
  }

  public estaAberta(): boolean {
    return !this.containerPrincipal.classList.contains('oculta');
  }
}
