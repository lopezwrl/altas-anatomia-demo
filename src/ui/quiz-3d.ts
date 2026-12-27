import * as THREE from 'three';

export interface Quiz3DCallbacks {
  obterCandidatos: () => THREE.Mesh[];
  onFocarDica: (malha: THREE.Mesh) => void;
  onPronunciar?: (nomePt: string) => void;
  onEncerrar?: () => void;
}

export interface EstadoQuiz3D {
  ativo: boolean;
  alvo: THREE.Mesh | null;
  acertos: number;
  erros: number;
  sequencia: number;
  melhorSequencia: number;
}

/**
 * Modo Quiz Anatômico 3D Real (Estudo Ativo Mobile-First).
 * Exibe uma barra compacta no topo que não bloqueia a manipulação 3D e avalia
 * cada toque na cena em tempo real com placar, sequência e dica de câmera.
 */
export class QuizAnatomico3D {
  private container: HTMLElement;
  private callbacks: Quiz3DCallbacks;
  private ativo = false;
  private alvoAtual: THREE.Mesh | null = null;
  private acertos = 0;
  private erros = 0;
  private sequencia = 0;
  private melhorSequencia = 0;
  private idsRecentes: string[] = [];

  private elPergunta!: HTMLElement;
  private elPlacar!: HTMLElement;
  private elFeedback!: HTMLElement;

  constructor(containerPai: HTMLElement, callbacks: Quiz3DCallbacks) {
    this.callbacks = callbacks;

    this.container = document.createElement('section');
    this.container.id = 'hud-quiz-anatomico-3d';
    this.container.className = 'hud-quiz-3d oculta';
    this.container.setAttribute('role', 'region');
    this.container.setAttribute('aria-label', 'Quiz Anatômico 3D');
    this.container.innerHTML = `
      <div class="quiz-3d-topo">
        <span class="quiz-3d-tag">QUIZ 3D</span>
        <span class="quiz-3d-placar" id="quiz-3d-placar">Acertos: 0 • Seq: 0</span>
        <button type="button" class="quiz-3d-btn-fechar" id="btn-quiz-encerrar" aria-label="Encerrar Quiz">✕</button>
      </div>
      <div class="quiz-3d-pergunta-linha">
        <span class="quiz-3d-rotulo">Toque na estrutura:</span>
        <strong class="quiz-3d-alvo" id="quiz-3d-alvo">—</strong>
      </div>
      <div class="quiz-3d-feedback oculta" id="quiz-3d-feedback" aria-live="polite"></div>
      <div class="quiz-3d-acoes">
        <button type="button" class="quiz-3d-btn" id="btn-quiz-dica">Dica</button>
        <button type="button" class="quiz-3d-btn" id="btn-quiz-ouvir">Ouvir</button>
        <button type="button" class="quiz-3d-btn" id="btn-quiz-pular">Pular</button>
      </div>
    `;

    containerPai.appendChild(this.container);
    this.elPergunta = this.container.querySelector('#quiz-3d-alvo')!;
    this.elPlacar = this.container.querySelector('#quiz-3d-placar')!;
    this.elFeedback = this.container.querySelector('#quiz-3d-feedback')!;

    this.container.querySelector('#btn-quiz-encerrar')?.addEventListener('click', () => {
      this.encerrar();
    });
    this.container.querySelector('#btn-quiz-dica')?.addEventListener('click', () => {
      if (this.alvoAtual) {
        this.callbacks.onFocarDica(this.alvoAtual);
        this.mostrarFeedback('Câmera focada na região da estrutura alvo.', 'dica');
      }
    });
    this.container.querySelector('#btn-quiz-ouvir')?.addEventListener('click', () => {
      const nome = this.alvoAtual?.userData?.nome_pt || this.alvoAtual?.name || '';
      if (nome) this.callbacks.onPronunciar?.(nome);
    });
    this.container.querySelector('#btn-quiz-pular')?.addEventListener('click', () => {
      this.sequencia = 0;
      this.sortearProximo();
    });
  }

  public estaAtivo(): boolean {
    return this.ativo;
  }

  public obterEstado(): EstadoQuiz3D {
    return {
      ativo: this.ativo,
      alvo: this.alvoAtual,
      acertos: this.acertos,
      erros: this.erros,
      sequencia: this.sequencia,
      melhorSequencia: this.melhorSequencia,
    };
  }

  public iniciar(): boolean {
    const candidatos = this.obterCandidatosValidos();
    if (candidatos.length === 0) return false;
    this.ativo = true;
    this.acertos = 0;
    this.erros = 0;
    this.sequencia = 0;
    this.idsRecentes = [];
    this.container.classList.remove('oculta');
    this.sortearProximo();
    return true;
  }

  public encerrar(): void {
    this.ativo = false;
    this.alvoAtual = null;
    this.container.classList.add('oculta');
    this.elFeedback.classList.add('oculta');
    this.callbacks.onEncerrar?.();
  }

  public sortearProximo(): THREE.Mesh | null {
    const candidatos = this.obterCandidatosValidos();
    if (candidatos.length === 0) {
      this.encerrar();
      return null;
    }

    const naoRecentes = candidatos.filter((m) => !this.idsRecentes.includes(m.name));
    const pool = naoRecentes.length > 0 ? naoRecentes : candidatos;
    const escolhido = pool[Math.floor(Math.random() * pool.length)];

    this.alvoAtual = escolhido;
    this.idsRecentes.push(escolhido.name);
    if (this.idsRecentes.length > 15) this.idsRecentes.shift();

    this.elPergunta.textContent = String(escolhido.userData?.nome_pt || escolhido.name);
    this.atualizarPlacar();
    return escolhido;
  }

  public avaliarToque(malhaTocada: THREE.Mesh): { acertou: boolean; nomeCorreto: string } {
    if (!this.ativo || !this.alvoAtual) {
      return { acertou: false, nomeCorreto: '' };
    }

    const nomeAlvo = String(this.alvoAtual.userData?.nome_pt || this.alvoAtual.name);
    const nomeTocado = String(malhaTocada.userData?.nome_pt || malhaTocada.name);
    const acertou =
      malhaTocada.name === this.alvoAtual.name ||
      nomeTocado.toLowerCase() === nomeAlvo.toLowerCase();

    if (acertou) {
      this.acertos++;
      this.sequencia++;
      if (this.sequencia > this.melhorSequencia) this.melhorSequencia = this.sequencia;
      this.mostrarFeedback(`Correto! ${nomeAlvo}`, 'acerto');
      this.atualizarPlacar();
      setTimeout(() => {
        if (this.ativo) this.sortearProximo();
      }, 900);
    } else {
      this.erros++;
      this.sequencia = 0;
      this.mostrarFeedback(`Você tocou em: ${nomeTocado}. Tente novamente ou use Dica.`, 'erro');
      this.atualizarPlacar();
    }

    return { acertou, nomeCorreto: nomeAlvo };
  }

  private obterCandidatosValidos(): THREE.Mesh[] {
    return this.callbacks
      .obterCandidatos()
      .filter((m) => m.visible && m.name !== 'pleura' && Boolean(m.userData?.nome_pt || m.name));
  }

  private atualizarPlacar(): void {
    this.elPlacar.textContent = `Acertos: ${this.acertos} • Seq: ${this.sequencia}`;
  }

  private mostrarFeedback(msg: string, tipo: 'acerto' | 'erro' | 'dica'): void {
    this.elFeedback.textContent = msg;
    this.elFeedback.className = `quiz-3d-feedback quiz-fb-${tipo}`;
  }
}
