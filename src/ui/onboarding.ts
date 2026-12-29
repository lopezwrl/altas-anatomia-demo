// ============================================================================
// src/ui/onboarding.ts
// Guia Interativo Passo a Passo no Primeiro Acesso do Usuário.
// Apresenta navegação 3D, gestos de toque, seleção de órgãos/músculos,
// ferramentas da barra "Mais", camadas e configurações de desempenho.
// ============================================================================

import { iconeSvg } from './icon';

export interface OnboardingConfig {
  containerPai: HTMLElement;
  onConcluir?: () => void;
  onFechar?: () => void;
}

interface PassoTutorial {
  numero: number;
  titulo: string;
  subtitulo: string;
  badge: string;
  iconeSvg: string;
  descricao: string;
  destaques: Array<{ rotulo: string; texto: string }>;
  dicaMobile: string;
}

export class GuiaPassoAPasso {
  private containerPai: HTMLElement;
  private modalElement!: HTMLElement;
  private cardElement!: HTMLElement;
  private onConcluir?: () => void;
  private onFechar?: () => void;
  private passoAtual: number = 0;
  private aberto: boolean = false;

  private passos: PassoTutorial[] = [
    {
      numero: 1,
      badge: 'BEM-VINDO',
      titulo: 'Naltas 3D',
      subtitulo: 'Ambiente Clínico e Interativo',
      iconeSvg: `
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#00d2ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path>
          <path d="M2 12h20"></path>
        </svg>
      `,
      descricao:
        'Explore o corpo humano completo com precisão anatômica milimétrica, texturas cirúrgicas e modelos tridimensionais normalizados.',
      destaques: [
        { rotulo: 'Esqueleto & Músculos', texto: 'Inicie com a anatomia musculoesquelética pronta para estudo imediato.' },
        { rotulo: 'Fisiologia Real', texto: 'Batimento cardíaco e respiração pulmonar em tempo real.' },
        { rotulo: '100% em Português', texto: 'Nomenclatura anatômica oficial e terminologia clínica.' },
      ],
      dicaMobile: 'Toque em "Próximo" para aprender os controles rápidos.',
    },
    {
      numero: 2,
      badge: 'CONTROLES DE TOQUE',
      titulo: 'Gestos e Navegação 3D',
      subtitulo: 'Gire, Aproxime e Centralize',
      iconeSvg: `
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#00d2ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0"></path>
          <path d="M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v2"></path>
          <path d="M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v8"></path>
          <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"></path>
        </svg>
      `,
      descricao:
        'Manipule o modelo tridimensional de forma intuitiva com os gestos padrões de celular ou mouse do computador:',
      destaques: [
        { rotulo: '1 Dedo / Botão Esquerdo', texto: 'Gira o corpo livremente em órbita de 360°.' },
        { rotulo: 'Pinça de 2 Dedos / Scroll', texto: 'Aproxima (zoom) para revelar cavidades e detalhes minuciosos.' },
        { rotulo: 'Toque Duplo', texto: 'Recentraliza e enquadra o corpo inteiro instantaneamente na tela.' },
      ],
      dicaMobile: 'A qualquer momento, um duplo toque na tela reinicia a câmera.',
    },
    {
      numero: 3,
      badge: 'DISSECÇÃO & DETALHES',
      titulo: 'Seleção e Ficha Anatômica',
      subtitulo: 'Identifique Músculos, Ossos e Órgãos',
      iconeSvg: `
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#00d2ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
          <polyline points="14 2 14 8 20 8"></polyline>
          <line x1="16" y1="13" x2="8" y2="13"></line>
          <line x1="16" y1="17" x2="8" y2="17"></line>
          <polyline points="10 9 9 9 8 9"></polyline>
        </svg>
      `,
      descricao:
        'Toque diretamente em qualquer músculo ou estrutura anatômica para selecioná-la com destaque em ciano brilhante:',
      destaques: [
        { rotulo: 'Cartão Superior', texto: 'Exibe o nome em português e a classificação sistêmica de imediato.' },
        { rotulo: 'Ficha Inferior Deslizante', texto: 'Puxe para cima para ler origem, inserção, inervação e relevância clínica.' },
        { rotulo: 'Sem Poluição', texto: 'Os alfinetes flutuantes foram removidos para uma visão limpa e desobstruída.' },
      ],
      dicaMobile: 'Toque em um músculo para testar agora mesmo assim que fechar este guia.',
    },
    {
      numero: 4,
      badge: 'CENTRAL DE FERRAMENTAS',
      titulo: 'O Botão "Mais" & Vistas',
      subtitulo: 'Vistas Cardeais e Raio-X',
      iconeSvg: `
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#00d2ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="1"></circle>
          <circle cx="19" cy="12" r="1"></circle>
          <circle cx="5" cy="12" r="1"></circle>
        </svg>
      `,
      descricao:
        'Na barra inferior do celular, o botão central "Mais" abre a folha de ferramentas essenciais do atlas:',
      destaques: [
        { rotulo: 'Vistas Anatômicas', texto: 'Atalhos de 1 toque para Frente (ANT), Costas (POS), Lados (LAT/MED) e Topo.' },
        { rotulo: 'Modo Raio-X (Transparência)', texto: 'Deixa tecidos externos translúcidos para enxergar estruturas profundas.' },
        { rotulo: 'Isolar e Ocultar', texto: 'Foque exclusivamente na peça que você está estudando.' },
      ],
      dicaMobile: 'Use a barra inferior "Thumb Zone" para alcançar tudo confortavelmente com o polegar.',
    },
    {
      numero: 5,
      badge: 'DESEMPENHO & AJUSTES',
      titulo: 'Modo Leve e Configurações',
      subtitulo: 'Bateria, Fluidez e Recursos',
      iconeSvg: `
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#00d2ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path>
        </svg>
      `,
      descricao:
        'Personalize a experiência de acordo com o seu aparelho através do botão "Ajustes" (ícone de engrenagem):',
      destaques: [
        { rotulo: `${iconeSvg('zap')} Modo Leve`, texto: 'Trava a 30 FPS e reduz consumo de bateria com 1 toque.' },
        { rotulo: `${iconeSvg('gem')} Máximo Detalhe`, texto: 'Ativa todas as animações biológicas e máxima resolução.' },
        { rotulo: `${iconeSvg('volume')} Narração em Voz Alta`, texto: 'Ouça a pronúncia e notas clínicas ao tocar em qualquer estrutura.' },
      ],
      dicaMobile: 'Seu atlas está pronto! Toque no botão abaixo para iniciar.',
    },
  ];

  constructor(config: OnboardingConfig) {
    this.containerPai = config.containerPai;
    this.onConcluir = config.onConcluir;
    this.onFechar = config.onFechar;
    this.criarInterface();
  }

  public static deveExibir(): boolean {
    try {
      return localStorage.getItem('atlas_tutorial_concluido') !== 'true';
    } catch {
      return true;
    }
  }

  public static marcarConcluido(): void {
    try {
      localStorage.setItem('atlas_tutorial_concluido', 'true');
    } catch {}
  }

  public estaAberto(): boolean {
    return this.aberto;
  }

  public abrir(passoInicial: number = 0): void {
    this.passoAtual = Math.max(0, Math.min(this.passos.length - 1, passoInicial));
    this.aberto = true;
    this.modalElement.classList.remove('oculta');
    document.body.classList.add('onboarding-aberto');
    this.renderizarPasso();
  }

  public fechar(): void {
    this.aberto = false;
    this.modalElement.classList.add('oculta');
    document.body.classList.remove('onboarding-aberto');
    GuiaPassoAPasso.marcarConcluido();
    this.onFechar?.();
  }

  private proximo(): void {
    if (this.passoAtual < this.passos.length - 1) {
      this.passoAtual++;
      this.renderizarPasso();
    } else {
      this.concluir();
    }
  }

  private anterior(): void {
    if (this.passoAtual > 0) {
      this.passoAtual--;
      this.renderizarPasso();
    }
  }

  private concluir(): void {
    GuiaPassoAPasso.marcarConcluido();
    this.fechar();
    this.onConcluir?.();
  }

  private criarInterface(): void {
    this.modalElement = document.createElement('div');
    this.modalElement.id = 'modal-onboarding-tutorial';
    this.modalElement.className = 'modal-onboarding oculta';
    this.modalElement.setAttribute('role', 'dialog');
    this.modalElement.setAttribute('aria-modal', 'true');
    this.modalElement.setAttribute('aria-label', 'Tutorial de uso do aplicativo');

    const backdrop = document.createElement('div');
    backdrop.className = 'onboarding-backdrop';
    backdrop.addEventListener('click', () => this.fechar());

    this.cardElement = document.createElement('div');
    this.cardElement.className = 'onboarding-card';

    this.modalElement.appendChild(backdrop);
    this.modalElement.appendChild(this.cardElement);
    this.containerPai.appendChild(this.modalElement);
  }

  private renderizarPasso(): void {
    const passo = this.passos[this.passoAtual];
    const total = this.passos.length;
    const ehUltimo = this.passoAtual === total - 1;

    // Gerar dots do stepper
    const dotsHtml = this.passos
      .map(
        (_, i) => `
        <span class="stepper-dot ${i === this.passoAtual ? 'ativo' : ''} ${i < this.passoAtual ? 'passado' : ''}" data-passo="${i}"></span>
      `
      )
      .join('');

    // Gerar lista de destaques
    const destaquesHtml = passo.destaques
      .map(
        (d) => `
        <div class="onboarding-destaque-item">
          <div class="destaque-bullet"></div>
          <div class="destaque-texto">
            <strong>${d.rotulo}:</strong>
            <span>${d.texto}</span>
          </div>
        </div>
      `
      )
      .join('');

    this.cardElement.innerHTML = `
      <div class="onboarding-cabecalho">
        <div class="onboarding-badge-passo">
          <span class="badge-pill">${passo.badge}</span>
          <span class="contador-passos">Passo ${passo.numero} de ${total}</span>
        </div>
        <button type="button" class="btn-pular-onboarding" id="btn-onboarding-pular" aria-label="Pular tutorial">
          <span>Pular</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>

      <div class="onboarding-conteudo">
        <div class="onboarding-icone-container">
          ${passo.iconeSvg}
        </div>
        <h2 class="onboarding-titulo">${passo.titulo}</h2>
        <span class="onboarding-subtitulo">${passo.subtitulo}</span>
        <p class="onboarding-descricao">${passo.descricao}</p>

        <div class="onboarding-lista-destaques">
          ${destaquesHtml}
        </div>

        <div class="onboarding-dica-rodape">
          <span class="dica-icone">${iconeSvg('lightbulb', 20)}</span>
          <span class="dica-texto">${passo.dicaMobile}</span>
        </div>
      </div>

      <div class="onboarding-rodape">
        <div class="onboarding-stepper">
          ${dotsHtml}
        </div>

        <div class="onboarding-botoes-navegacao">
          ${
            this.passoAtual > 0
              ? `<button type="button" class="btn-onboarding-anterior" id="btn-onboarding-anterior">Anterior</button>`
              : `<div></div>`
          }
          <button type="button" class="btn-onboarding-proximo ${ehUltimo ? 'btn-destaque-concluir' : ''}" id="btn-onboarding-proximo">
            <span>${ehUltimo ? 'Começar a Explorar!' : 'Próximo'}</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </button>
        </div>
      </div>
    `;

    // Vincular eventos dos botões
    this.cardElement.querySelector('#btn-onboarding-pular')?.addEventListener('click', () => this.concluir());
    this.cardElement.querySelector('#btn-onboarding-proximo')?.addEventListener('click', () => this.proximo());
    this.cardElement.querySelector('#btn-onboarding-anterior')?.addEventListener('click', () => this.anterior());

    // Clicar nos dots permite saltar de passo
    const dots = this.cardElement.querySelectorAll<HTMLSpanElement>('.stepper-dot');
    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const idx = parseInt(dot.getAttribute('data-passo') || '0', 10);
        this.passoAtual = idx;
        this.renderizarPasso();
      });
    });
  }
}
