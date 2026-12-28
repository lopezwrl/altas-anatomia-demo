// ============================================================================
// src/core/scene.ts
// Gerenciamento da cena 3D, iluminação clínica PBR (Key + Fill + Rim + HDRI
// RoomEnvironment), fundo escuro em degradê, controle de qualidade
// (Baixa / Média / Alta) e ajuste automático de desempenho se FPS < 30.
// Otimizado com modo mobile agressivo para 60 FPS estáveis.
// ============================================================================

import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type NivelQualidadeRender = 'baixa' | 'media' | 'alta';
export type QualidadeGrafica = NivelQualidadeRender;

export const ehDispositivoMovel =
  typeof window !== 'undefined' &&
  (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || window.innerWidth <= 768);

export interface CenaConfig {
  container: HTMLElement;
  antialiasing?: boolean;
  onQualidadeAutoAjustada?: (novaQualidade: NivelQualidadeRender, fpsMedido: number) => void;
  onResolucaoAutoAjustada?: (escala: number, fpsMedido: number) => void;
  onFpsMedido?: (fps: number) => void;
  onAvisoDesempenhoLento?: (fpsMedido: number) => void;
}

export class GerenciadorCena {
  public cena: THREE.Scene;
  public renderizador: THREE.WebGLRenderer;
  private container: HTMLElement;
  private callbacksAtualizacao: Array<(delta: number, tempoTotal: number) => boolean | void> = [];
  private relogio: THREE.Clock;
  private animacaoId: number | null = null;
  private quadroEmExecucao = false;

  private luzPrincipal!: THREE.DirectionalLight;
  private grupoIluminacao: THREE.Group | null = null;
  private envMapAtual: THREE.Texture | null = null;
  private qualidadeAtual: NivelQualidadeRender = ehDispositivoMovel ? 'baixa' : 'media';
  private onQualidadeAutoAjustada?: (novaQualidade: NivelQualidadeRender, fpsMedido: number) => void;
  private onResolucaoAutoAjustada?: (escala: number, fpsMedido: number) => void;
  private onAvisoDesempenhoLento?: (fpsMedido: number) => void;

  // Renderização sob demanda, suspensão em background e monitor de FPS
  private precisaRenderizar: boolean = true;
  private quadrosRestantesParaDescanso: number = 15;
  private emSegundoPlano: boolean = false;
  private escalaResolucao: number = ehDispositivoMovel ? 1.25 : 1.25;
  // Reduz a escala efetiva apenas se o usuário ativar o ajuste automático opcional (desligado por padrão para preservar nitidez)
  private ajusteAutomaticoResolucao = false;
  private fatorResolucaoAdaptativa = 1;
  private fatorResolucaoInteracao = 1;
  private timerRestaurarDrs: ReturnType<typeof setTimeout> | null = null;

  public definirAjusteAutomaticoResolucao(ativo: boolean): void {
    this.ajusteAutomaticoResolucao = Boolean(ativo);
    if (!this.ajusteAutomaticoResolucao) {
      this.fatorResolucaoAdaptativa = 1;
      this.fatorResolucaoInteracao = 1;
      if (this.timerRestaurarDrs !== null) {
        clearTimeout(this.timerRestaurarDrs);
        this.timerRestaurarDrs = null;
      }
      this.aplicarDprResolucao();
      this.solicitarRender(10);
    }
  }

  public estaAjusteAutomaticoResolucaoAtivo(): boolean {
    return this.ajusteAutomaticoResolucao;
  }
  private avisouReducaoResolucao = false;
  private quadrosFps = 0;
  private tempoAcumuladoFps = 0;
  private fpsAtual = 60;
  private janelasAbaixo30 = 0;
  private limiteFps: number = 60;
  private tempoUltimoQuadroFps = 0;
  private tempoUltimoTickAtualizacao = 0;
  private tempoUltimoRenderFps = 0;
  private inicioMonitoramentoMs = 0;
  private medicaoInicialConcluida = false;
  private amostrasFpsIniciais: number[] = [];
  private onFpsMedido?: (fps: number) => void;
  private loopDeveContinuar = false;

  constructor(config: CenaConfig) {
    this.inicioMonitoramentoMs = performance.now();
    this.container = config.container;
    this.onQualidadeAutoAjustada = config.onQualidadeAutoAjustada;
    this.onResolucaoAutoAjustada = config.onResolucaoAutoAjustada;
    this.onAvisoDesempenhoLento = config.onAvisoDesempenhoLento;
    this.onFpsMedido = config.onFpsMedido;
    this.relogio = new THREE.Clock();

    // 1. Criar cena 3D com fundo grafite ônix de museu anatômico (destaca ossos marfim e tecidos)
    this.cena = new THREE.Scene();
    this.cena.background = new THREE.Color(0x0e1014);

    // 2. Criar e configurar o renderizador WebGL
    this.renderizador = new THREE.WebGLRenderer({
      antialias: config.antialiasing ?? !ehDispositivoMovel,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
      alpha: false,
    });
    this.renderizador.setClearColor(0x0e1014, 1);

    const dprMax = ehDispositivoMovel ? 1.35 : 1.5;
    this.renderizador.setPixelRatio(Math.min(window.devicePixelRatio, dprMax));
    this.renderizador.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderizador.outputColorSpace = THREE.SRGBColorSpace;
    this.renderizador.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderizador.toneMappingExposure = 1.04;
    // Desativa shadow map global em 6.6M triângulos para economizar >200MB de VRAM e garantir 60 FPS
    this.renderizador.shadowMap.enabled = false;

    this.container.appendChild(this.renderizador.domElement);

    // 3. Ouvintes de ciclo de vida (Contexto WebGL perdido e Segundo Plano / VisibilityChange)
    this.configurarCicloDeVida();

    // 4. Mapa de ambiente HDRI procedural leve (RoomEnvironment) + Iluminação de 4 pontos
    this.configurarAmbienteEIluminacao();

    // 5. Iniciar loop inteligente
    this.iniciarLoop();
  }

  private configurarCicloDeVida(): void {
    // A. Tratamento robusto de perda de contexto WebGL
    this.renderizador.domElement.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      console.warn('[GerenciadorCena] Contexto WebGL perdido. Pausando render loop...');
      if (this.animacaoId !== null) {
        cancelAnimationFrame(this.animacaoId);
        this.animacaoId = null;
      }
    }, false);

    this.renderizador.domElement.addEventListener('webglcontextrestored', () => {
      console.log('[GerenciadorCena] Contexto WebGL restaurado. Restaurando cena...');
      this.configurarAmbienteEIluminacao();
      this.solicitarRender(30);
      if (this.animacaoId === null && !this.emSegundoPlano) {
        this.iniciarLoop();
      }
    }, false);

    // B. Pausa completa em segundo plano quando o app/aba for minimizado (document.visibilitychange)
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          this.emSegundoPlano = true;
          if (this.animacaoId !== null) {
            cancelAnimationFrame(this.animacaoId);
            this.animacaoId = null;
          }
          this.loopDeveContinuar = false;
          this.tempoUltimoTickAtualizacao = 0;
        } else {
          this.emSegundoPlano = false;
          this.relogio.getDelta(); // descartar tempo inativo
          this.solicitarRender(15);
          if (this.animacaoId === null) {
            this.iniciarLoop();
          }
        }
      });
    }
  }

  /**
   * Fundo escuro em degradê radial/vertical para destacar o volume e contorno dos órgãos.
   */
  private criarTexturaVinheta(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(256, 230, 20, 256, 256, 360);
      grad.addColorStop(0, '#1b1f27');   // Centro ônix iluminado de estúdio
      grad.addColorStop(0.55, '#11141a'); // Transição neutra suave
      grad.addColorStop(1, '#090b0f');    // Borda escura profunda
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);
    }
    const textura = new THREE.CanvasTexture(canvas);
    textura.colorSpace = THREE.SRGBColorSpace;
    return textura;
  }

  private configurarAmbienteEIluminacao(): void {
    // Mapa de ambiente HDRI leve gerado em GPU para reflexos especulares úmidos
    // Remove iluminação e envMap anteriores antes de recriar (ex.: após webglcontextrestored)
    if (this.grupoIluminacao) {
      this.cena.remove(this.grupoIluminacao);
      this.grupoIluminacao = null;
    }
    if (this.envMapAtual) {
      this.envMapAtual.dispose();
      this.envMapAtual = null;
      this.cena.environment = null;
    }

    try {
      const pmrem = new THREE.PMREMGenerator(this.renderizador);
      pmrem.compileEquirectangularShader();
      const envScene = new RoomEnvironment();
      const envMap = pmrem.fromScene(envScene, 0.04).texture;
      this.envMapAtual = envMap;
      this.cena.environment = envMap;
      (this.cena as any).environmentIntensity = ehDispositivoMovel ? 0.08 : 0.12;
      envScene.dispose();
      pmrem.dispose();
    } catch {
      // Fallback silencioso caso PMREM não esteja disponível
    }

    const grupoLuzes = new THREE.Group();
    grupoLuzes.name = 'IluminacaoClinica';

    // Luz hemisférica: topo quente biológico e base com reflexo suave de cavidade
    const luzHemisferica = new THREE.HemisphereLight(0xffffff, 0x111318, 0.75);
    grupoLuzes.add(luzHemisferica);

    // Luz principal (Key Light) frontal superior
    this.luzPrincipal = new THREE.DirectionalLight(0xffffff, 1.35);
    this.luzPrincipal.position.set(3.5, 6.5, 6.0);
    this.luzPrincipal.castShadow = false;
    grupoLuzes.add(this.luzPrincipal);

    // Luz de preenchimento (Fill Light) neutra-marfim para preservar cores anatômicas reais
    const luzPreenchimento = new THREE.DirectionalLight(0xe6dfd5, 0.50);
    luzPreenchimento.position.set(-5.0, 3.0, 4.5);
    grupoLuzes.add(luzPreenchimento);

    // Luz de contorno (Rim Light / Fresnel) posterior para destacar silhueta 360°
    const luzContorno = new THREE.DirectionalLight(0xe2e8f0, 0.90);
    luzContorno.position.set(0, 2.0, -6.5);
    grupoLuzes.add(luzContorno);

    this.grupoIluminacao = grupoLuzes;
    this.cena.add(grupoLuzes);
  }

  public solicitarRender(quadros = 12): void {
    if (this.animacaoId === null && !this.loopDeveContinuar && !this.quadroEmExecucao) {
      this.relogio.getDelta();
      this.tempoUltimoTickAtualizacao = 0;
    }
    this.precisaRenderizar = true;
    this.quadrosRestantesParaDescanso = Math.max(this.quadrosRestantesParaDescanso, quadros);
    this.iniciarLoop();
  }

  public definirLimiteFps(fps: number): void {
    this.limiteFps = fps;
    this.solicitarRender(15);
  }

  public deveRenderizarQuadro(): boolean {
    return this.precisaRenderizar || this.quadrosRestantesParaDescanso > 0;
  }

  public onAtualizar(callback: (delta: number, tempoTotal: number) => boolean | void): void {
    this.callbacksAtualizacao.push(callback);
  }

  private iniciarLoop(): void {
    if (this.animacaoId !== null || this.emSegundoPlano) return;
    this.animacaoId = requestAnimationFrame(this.executarQuadro);
  }

  private executarQuadro = (timestamp: number): void => {
    this.animacaoId = null;
    const deltaDesdeUltimoRaf = this.relogio.getDelta();
    const tempoTotal = this.relogio.elapsedTime;

    if (this.limiteFps > 0) {
      const intervaloMinimoMs = 1000 / this.limiteFps;
      if (timestamp - this.tempoUltimoQuadroFps < intervaloMinimoMs) {
        if (this.loopDeveContinuar || this.deveRenderizarQuadro()) this.iniciarLoop();
        return;
      }
    }
    this.tempoUltimoQuadroFps = timestamp;
    const delta =
      this.tempoUltimoTickAtualizacao > 0
        ? (timestamp - this.tempoUltimoTickAtualizacao) / 1000
        : deltaDesdeUltimoRaf;
    this.tempoUltimoTickAtualizacao = timestamp;

    let houveMovimento = false;
    try {
      this.quadroEmExecucao = true;
      for (const callback of this.callbacksAtualizacao) {
        if (callback(delta, tempoTotal) === true) houveMovimento = true;
      }

      if (houveMovimento || this.precisaRenderizar || this.quadrosRestantesParaDescanso > 0) {
        if (this.quadrosRestantesParaDescanso > 0 && !houveMovimento) {
          this.quadrosRestantesParaDescanso--;
        }
        this.precisaRenderizar = false;
      }
    } finally {
      this.quadroEmExecucao = false;
      this.loopDeveContinuar =
        houveMovimento || this.precisaRenderizar || this.quadrosRestantesParaDescanso > 0;
      if (this.loopDeveContinuar) {
        this.iniciarLoop();
      } else {
        this.finalizarAmostraFps();
        this.tempoUltimoQuadroFps = 0;
        this.tempoUltimoTickAtualizacao = 0;
      }
    }
  };

  private registrarAmostraFps(fps: number, janelaCompleta: boolean): void {
    this.fpsAtual = fps;
    this.onFpsMedido?.(fps);
    const dentroDaJanelaInicial = performance.now() - this.inicioMonitoramentoMs < 3500;

    if (janelaCompleta) {
      if (this.ajusteAutomaticoResolucao) {
        const fatorMinimo = Math.min(1, 0.5 / this.escalaResolucao);
        if (
          fps < 28 &&
          (this.qualidadeAtual !== 'baixa' || this.fatorResolucaoAdaptativa > fatorMinimo)
        ) {
          this.janelasAbaixo30++;
          if (this.janelasAbaixo30 >= 2) {
            if (this.fatorResolucaoAdaptativa > fatorMinimo) {
              this.fatorResolucaoAdaptativa = Math.max(
                fatorMinimo,
                Math.round(this.fatorResolucaoAdaptativa * 750) / 1000
              );
              this.aplicarDprResolucao();
              this.solicitarRender(15);
              if (!this.avisouReducaoResolucao) {
                this.avisouReducaoResolucao = true;
                this.onResolucaoAutoAjustada?.(
                  this.escalaResolucao * this.fatorResolucaoAdaptativa,
                  fps
                );
              }
            } else if (this.qualidadeAtual !== 'baixa') {
              const nova: NivelQualidadeRender = this.qualidadeAtual === 'alta' ? 'media' : 'baixa';
              this.definirQualidade(nova, true);
              this.onQualidadeAutoAjustada?.(nova, fps);
            }
            this.janelasAbaixo30 = 0;
          }
        } else {
          this.janelasAbaixo30 = 0;
        }
      }

      if (!this.medicaoInicialConcluida && dentroDaJanelaInicial) {
        this.amostrasFpsIniciais.push(fps);
      }
    }

    if (!this.medicaoInicialConcluida && !dentroDaJanelaInicial) {
      this.medicaoInicialConcluida = true;
      if (this.amostrasFpsIniciais.length > 0) {
        const media =
          this.amostrasFpsIniciais.reduce((soma, amostra) => soma + amostra, 0) /
          this.amostrasFpsIniciais.length;
        if (media < 24 && this.qualidadeAtual !== 'baixa') {
          console.warn(
            `[GerenciadorCena] Desempenho reduzido detectado no início (~${media.toFixed(1)} FPS).`
          );
          this.onAvisoDesempenhoLento?.(Math.round(media));
        }
      }
    }
  }

  private finalizarAmostraFps(): void {
    if (this.quadrosFps > 0 && this.tempoAcumuladoFps >= 250) {
      const fps = Math.round((this.quadrosFps * 1000) / this.tempoAcumuladoFps);
      this.registrarAmostraFps(fps, false);
    }
    this.quadrosFps = 0;
    this.tempoAcumuladoFps = 0;
    this.tempoUltimoRenderFps = 0;
  }

  public renderizar(camera: THREE.Camera): void {
    this.renderizador.render(this.cena, camera);
    const agora = performance.now();
    if (this.tempoUltimoRenderFps > 0) {
      const intervaloMs = agora - this.tempoUltimoRenderFps;
      this.quadrosFps++;
      this.tempoAcumuladoFps += intervaloMs;

      if (this.tempoAcumuladoFps >= 1000) {
        const fps = Math.round((this.quadrosFps * 1000) / this.tempoAcumuladoFps);
        this.registrarAmostraFps(fps, true);
        this.quadrosFps = 0;
        this.tempoAcumuladoFps = 0;
      }
    }
    this.tempoUltimoRenderFps = agora;
  }

  public redimensionar(largura: number, altura: number): void {
    this.renderizador.setSize(largura, altura);
    this.solicitarRender(8);
  }

  /**
   * Define escala de resolução customizada (0.5 a 2.0).
   * O DPR efetivo é limitado a 2.0 para conter o uso de memória da GPU.
   */
  public definirEscalaResolucao(escala: number): void {
    this.escalaResolucao = Math.max(0.5, Math.min(2.0, escala));
    this.fatorResolucaoAdaptativa = 1;
    this.avisouReducaoResolucao = false;
    this.aplicarDprResolucao();
    this.solicitarRender(15);
  }

  public obterEscalaResolucao(): number {
    return this.escalaResolucao;
  }

  /**
   * Resolução Dinâmica no Arrasto (DRS): reduz suavemente o DPR durante rotação/zoom no mobile
   * para manter 60 FPS lisos e restaura nitidez total 120ms após soltar o dedo.
   */
  public definirInteracaoAtiva(ativa: boolean): void {
    if (!ehDispositivoMovel || !this.ajusteAutomaticoResolucao) return;
    if (this.timerRestaurarDrs !== null) {
      clearTimeout(this.timerRestaurarDrs);
      this.timerRestaurarDrs = null;
    }
    if (ativa) {
      if (this.fatorResolucaoInteracao !== 0.82) {
        this.fatorResolucaoInteracao = 0.82;
        this.aplicarDprResolucao();
      }
    } else {
      this.timerRestaurarDrs = setTimeout(() => {
        this.timerRestaurarDrs = null;
        this.fatorResolucaoInteracao = 1;
        this.aplicarDprResolucao();
        this.solicitarRender(8);
      }, 120);
    }
  }

  private aplicarDprResolucao(): void {
    const limiteMaximo = ehDispositivoMovel ? 1.4 : 1.75;
    const dprEfetivo = Math.min(
      Math.max(1, window.devicePixelRatio) *
        this.escalaResolucao *
        this.fatorResolucaoAdaptativa *
        this.fatorResolucaoInteracao,
      limiteMaximo
    );
    this.renderizador.setPixelRatio(Math.max(0.5, dprEfetivo));
  }

  /**
   * Ajusta qualidade do renderizador ("baixa", "media", "alta"):
   * controla resolução (pixelRatio), limites de FPS e intensidade de ambiente.
   */
  public definirQualidade(
    qualidade: NivelQualidadeRender,
    preservarAjusteAdaptativo = false
  ): void {
    this.qualidadeAtual = qualidade;
    if (!preservarAjusteAdaptativo) {
      this.fatorResolucaoAdaptativa = 1;
      this.avisouReducaoResolucao = false;
    }
    if (qualidade === 'baixa') {
      this.escalaResolucao = ehDispositivoMovel ? 0.75 : 1.0;
      this.limiteFps = 30;
      this.aplicarDprResolucao();
      this.renderizador.shadowMap.enabled = false;
      this.luzPrincipal.castShadow = false;
      (this.cena as any).environmentIntensity = 0.08;
    } else if (qualidade === 'media') {
      this.escalaResolucao = ehDispositivoMovel ? 1.0 : 1.25;
      this.limiteFps = ehDispositivoMovel ? 45 : 60;
      this.aplicarDprResolucao();
      this.renderizador.shadowMap.enabled = false;
      this.luzPrincipal.castShadow = false;
      (this.cena as any).environmentIntensity = 0.12;
    } else {
      // No mobile, escala 1.0 nativa e 45 FPS garantem nitidez clínica sem sobreaquecer GPUs móveis
      this.escalaResolucao = ehDispositivoMovel ? 1.0 : 1.5;
      this.limiteFps = ehDispositivoMovel ? 45 : 60;
      this.aplicarDprResolucao();
      this.renderizador.shadowMap.enabled = false;
      this.luzPrincipal.castShadow = false;
      (this.cena as any).environmentIntensity = 0.16;
    }
    this.solicitarRender(15);
  }

  public obterQualidadeAtual(): NivelQualidadeRender {
    return this.qualidadeAtual;
  }

  public obterFpsAtual(): number {
    return this.fpsAtual;
  }

  public onMudarQualidade(callback: (novaQualidade: NivelQualidadeRender, fpsMedido: number) => void): void {
    this.onQualidadeAutoAjustada = callback;
  }

  public destruir(): void {
    if (this.animacaoId !== null) {
      cancelAnimationFrame(this.animacaoId);
    }
    this.renderizador.dispose();
  }
}
