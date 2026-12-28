// ============================================================================
// src/core/camera.ts
// Câmera perspectiva, controles orbitais e sistema de Visões Anatômicas Padrão
// (ANT, POS, LAT, MED, SUP, INF) no padrão do aplicativo "Atlas Anatomy 3D".
// Rotação 360° fluida em torno do centro do corpo ou da peça selecionada.
// ============================================================================

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export type TipoVistaAnatomica = 'ANT' | 'POS' | 'LAT' | 'MED' | 'SUP' | 'INF';

export interface CameraConfig {
  largura: number;
  altura: number;
  elementoDom: HTMLElement;
  onSolicitarRender?: (frames: number) => void;
  onEstadoInteracao?: (interagindo: boolean) => void;
}

interface AnimacaoCamera {
  posicaoInicial: THREE.Vector3;
  posicaoFinal: THREE.Vector3;
  alvoInicial: THREE.Vector3;
  alvoFinal: THREE.Vector3;
  duracaoSegundos: number;
  tempoDecorrido: number;
}

export class GerenciadorCamera {
  public camera: THREE.PerspectiveCamera;
  public controles: OrbitControls;
  private animacaoAtiva: AnimacaoCamera | null = null;
  private vistaAtiva: TipoVistaAnatomica | null = null;
  private onSolicitarRender?: (frames: number) => void;
  private onEstadoInteracao?: (interagindo: boolean) => void;

  // Centro anatômico real do modelo unificado BodyParts3D (altura ~1.73m, centro ~0.785m)
  public static readonly CENTRO_CORPO = new THREE.Vector3(0, 0.785, 0.08);
  // Posição que enquadra o corpo inteiro da cabeça aos pés com margem saudável (distância ~2.7m)
  public static readonly POSICAO_CORPO_INTEIRO = new THREE.Vector3(0, 0.785, 2.70);

  constructor(config: CameraConfig) {
    const aspecto = config.largura / config.altura;

    // near: 0.005m (5mm) para nunca dar clipping ao aproximar de dentes, nervos ou valvas
    // far: 40.0m para manter estabilidade do z-buffer
    this.camera = new THREE.PerspectiveCamera(45, aspecto, 0.04, 40.0);
    this.camera.position.copy(GerenciadorCamera.POSICAO_CORPO_INTEIRO);

    this.onSolicitarRender = config.onSolicitarRender;
    this.onEstadoInteracao = config.onEstadoInteracao;
    this.controles = new OrbitControls(this.camera, config.elementoDom);
    this.controles.target.copy(GerenciadorCamera.CENTRO_CORPO);

    // Amortecimento suave e ágil (sem a "dureza" pesada)
    this.controles.enableDamping = true;
    this.controles.dampingFactor = 0.09;

    this.controles.rotateSpeed = 1.0;
    this.controles.zoomSpeed = 1.25;
    this.controles.panSpeed = 1.0;
    this.controles.enablePan = true;
    this.controles.screenSpacePanning = true;
    // Zoom pelo scroll do mouse em direção ao cursor (inspirado em BioDigital / Complete Anatomy)
    this.controles.zoomToCursor = true;
    this.controles.autoRotate = false;
    this.controles.autoRotateSpeed = 1.6;

    // Limites de zoom confortáveis:
    // minDistance: 1.5 cm (permite inspecionar até vasos e forames milimétricos)
    // maxDistance: 6.0 m (permite afastar com folga sem bater em paredes invisíveis)
    this.controles.minDistance = 0.015;
    this.controles.maxDistance = 6.0;

    // Rotação polar 360° total (permite olhar direto do topo e direto de baixo dos pés)
    this.controles.minPolarAngle = 0.01;
    this.controles.maxPolarAngle = Math.PI - 0.01;

    // Gestos mobile e desktop intuitivos
    this.controles.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };

    this.controles.mouseButtons = {
      LEFT: THREE.MOUSE.ROTATE,
      MIDDLE: THREE.MOUSE.DOLLY,
      RIGHT: THREE.MOUSE.PAN,
    };

    this.controles.addEventListener('start', () => {
      this.vistaAtiva = null;
      this.onEstadoInteracao?.(true);
    });
    this.controles.addEventListener('end', () => {
      this.onEstadoInteracao?.(false);
    });
    this.controles.addEventListener('change', () => {
      this.onSolicitarRender?.(6);
    });
    this.configurarZoomUmaMao(config.elementoDom);
  }

  public atualizar(delta: number = 0.016): boolean {
    let alterou = false;

    if (this.animacaoAtiva) {
      this.animacaoAtiva.tempoDecorrido += delta;
      const tLinear = Math.min(
        1,
        this.animacaoAtiva.tempoDecorrido / this.animacaoAtiva.duracaoSegundos
      );
      // Curva cubic-ease-out para transição rápida e suave
      const tSuave = 1 - Math.pow(1 - tLinear, 3);

      this.camera.position.lerpVectors(
        this.animacaoAtiva.posicaoInicial,
        this.animacaoAtiva.posicaoFinal,
        tSuave
      );
      this.controles.target.lerpVectors(
        this.animacaoAtiva.alvoInicial,
        this.animacaoAtiva.alvoFinal,
        tSuave
      );

      alterou = true;
      if (tLinear >= 1) {
        this.animacaoAtiva = null;
      }
    }

    const controlesAtualizaram = this.controles.update();
    if (controlesAtualizaram) alterou = true;

    return alterou;
  }

  public redimensionar(largura: number, altura: number): void {
    this.camera.aspect = largura / altura;
    this.camera.updateProjectionMatrix();
  }

  /**
   * Alinha o centro de órbita da câmera diretamente com a peça selecionada,
   * permitindo que ela gire 360° no próprio eixo sem "rodar na tela".
   */
  public definirAlvoOrbital(malha: THREE.Mesh, duracaoSegundos = 0.35): void {
    const caixa = new THREE.Box3().setFromObject(malha);
    if (caixa.isEmpty()) return;

    const centroMundial = new THREE.Vector3();
    caixa.getCenter(centroMundial);

    // Deslocar suavemente apenas o alvo (target), preservando a distância atual
    const direcao = this.camera.position.clone().sub(this.controles.target);
    const posicaoFinal = centroMundial.clone().add(direcao);

    this.iniciarAnimacao(posicaoFinal, centroMundial, duracaoSegundos);
  }

  /**
   * Foca e enquadra perfeitamente a malha selecionada.
   */
  public focarMalha(malha: THREE.Mesh, duracaoSegundos = 0.55): void {
    const caixa = new THREE.Box3().setFromObject(malha);
    if (caixa.isEmpty()) return;

    const centroMundial = new THREE.Vector3();
    caixa.getCenter(centroMundial);

    const esfera = new THREE.Sphere();
    caixa.getBoundingSphere(esfera);
    const raioMundial = Math.max(esfera.radius, 0.02);

    // Calcular distância ideal para a malha ocupar ~55% da tela
    const fovVerticalRad = (this.camera.fov * Math.PI) / 180;
    const fovHorizontalRad = 2 * Math.atan(Math.tan(fovVerticalRad / 2) * this.camera.aspect);
    const menorFov = Math.min(fovVerticalRad, fovHorizontalRad);
    const distancia = Math.max((raioMundial / Math.sin(menorFov / 2)) * 1.35, 0.08);

    // Direção atual ou frontal se estiver indefinida
    const direcao = this.camera.position.clone().sub(this.controles.target);
    if (direcao.lengthSq() < 0.0001) {
      direcao.set(0, 0, 1);
    }
    direcao.normalize();

    const posicaoFinal = centroMundial.clone().add(direcao.multiplyScalar(distancia));
    this.iniciarAnimacao(posicaoFinal, centroMundial, duracaoSegundos);
  }

  /**
   * Enquadra um conjunto de malhas visíveis (usado no isolamento de sistemas).
   */
  public enquadrarMalhas(malhas: THREE.Mesh[], duracaoSegundos = 0.6): void {
    if (malhas.length === 0) {
      this.focarCorpoInteiro(duracaoSegundos);
      return;
    }

    const caixa = new THREE.Box3();
    for (const m of malhas) {
      if (m.visible) caixa.expandByObject(m);
    }
    if (caixa.isEmpty()) {
      this.focarCorpoInteiro(duracaoSegundos);
      return;
    }

    const centro = new THREE.Vector3();
    caixa.getCenter(centro);

    const tamanho = new THREE.Vector3();
    caixa.getSize(tamanho);

    // Calcula separadamente o enquadramento vertical (altura) e horizontal (largura/profundidade)
    // Evita o bug no celular em pé onde usar esfera no FOV horizontal jogava a câmera para 6 metros!
    const fovVerticalRad = (this.camera.fov * Math.PI) / 180;
    const fovHorizontalRad = 2 * Math.atan(Math.tan(fovVerticalRad / 2) * this.camera.aspect);

    const alturaAlvo = Math.max(tamanho.y, 0.08);
    const larguraAlvo = Math.max(tamanho.x, tamanho.z, 0.08);

    const distVertical = (alturaAlvo / (2 * Math.tan(fovVerticalRad / 2))) * 1.28;
    const distHorizontal = (larguraAlvo / (2 * Math.tan(fovHorizontalRad / 2))) * 1.32;
    const distancia = Math.min(Math.max(distVertical, distHorizontal, 0.16), 3.6);

    const direcao = this.camera.position.clone().sub(this.controles.target);
    if (direcao.lengthSq() < 0.0001) direcao.set(0, 0, 1);
    direcao.normalize();

    const posicaoFinal = centro.clone().add(direcao.multiplyScalar(distancia));
    this.iniciarAnimacao(posicaoFinal, centro, duracaoSegundos);
  }

  /**
   * Reposiciona a câmera no corpo inteiro (visão padrão perfeita, cabeça aos pés).
   */
  public focarCorpoInteiro(duracaoSegundos = 0.55): void {
    this.iniciarAnimacao(
      GerenciadorCamera.POSICAO_CORPO_INTEIRO.clone(),
      GerenciadorCamera.CENTRO_CORPO.clone(),
      duracaoSegundos
    );
  }

  /**
   * Anima a câmera para uma das vistas anatômicas cardeais:
   * ANT, POS, LAT, MED, SUP, INF.
   * Suporta enxergar embaixo dos pés (INF) e do topo da cabeça (SUP).
   */
  public definirVistaAnatomica(tipo: TipoVistaAnatomica, objetoAlvo?: THREE.Object3D): void {
    this.vistaAtiva = tipo;

    let centro = this.controles.target.clone();
    let distancia = this.camera.position.distanceTo(centro);

    if (objetoAlvo) {
      const caixa = new THREE.Box3().setFromObject(objetoAlvo);
      if (!caixa.isEmpty()) {
        caixa.getCenter(centro);
        const esfera = new THREE.Sphere();
        caixa.getBoundingSphere(esfera);
        const raio = Math.max(esfera.radius, 0.1);
        const fovVerticalRad = (this.camera.fov * Math.PI) / 180;
        const menorFov = Math.min(
          fovVerticalRad,
          2 * Math.atan(Math.tan(fovVerticalRad / 2) * this.camera.aspect)
        );
        distancia = Math.max((raio / Math.sin(menorFov / 2)) * 1.25, 0.2);
      }
    } else {
      // Se for o corpo inteiro
      centro.copy(GerenciadorCamera.CENTRO_CORPO);
      distancia = 2.70;
    }

    distancia = Math.max(distancia, 0.25);
    const posicaoFinal = centro.clone();

    switch (tipo) {
      case 'ANT': // Vista Anterior (Frente)
        posicaoFinal.z += distancia;
        break;
      case 'POS': // Vista Posterior (Costas)
        posicaoFinal.z -= distancia;
        break;
      case 'LAT': // Vista Lateral Direita
        posicaoFinal.x += distancia;
        break;
      case 'MED': // Vista Lateral Esquerda / Medial
        posicaoFinal.x -= distancia;
        break;
      case 'SUP': // Vista Superior (Topo da cabeça)
        if (!objetoAlvo) {
          centro.y = 1.55; // Foca no topo do crânio
        }
        posicaoFinal.copy(centro);
        posicaoFinal.y += Math.max(distancia * 0.85, 0.8);
        posicaoFinal.z += 0.05; // Pequeno offset para evitar gimbal lock no eixo Y
        break;
      case 'INF': // Vista Inferior (Planta dos pés)
        if (!objetoAlvo) {
          centro.y = 0.02; // Foca diretamente nas solas dos pés
        }
        posicaoFinal.copy(centro);
        posicaoFinal.y -= Math.max(distancia * 0.85, 0.8);
        posicaoFinal.z += 0.08; // Permite ver a curvatura e ossos plantares de baixo
        break;
    }

    this.iniciarAnimacao(posicaoFinal, centro, 0.55);
  }

  private iniciarAnimacao(
    posicaoFinal: THREE.Vector3,
    alvoFinal: THREE.Vector3,
    duracaoSegundos = 0.55
  ): void {
    this.animacaoAtiva = {
      posicaoInicial: this.camera.position.clone(),
      posicaoFinal,
      alvoInicial: this.controles.target.clone(),
      alvoFinal,
      duracaoSegundos,
      tempoDecorrido: 0,
    };
  }

  public obterVistaAtiva(): TipoVistaAnatomica | null {
    return this.vistaAtiva;
  }

  /**
   * Ativa ou desativa a rotação orbital contínua automática da câmera.
   */
  public definirAutoRotacao(ativo: boolean): void {
    this.controles.autoRotate = ativo;
  }

  public estaAutoRotacao(): boolean {
    return this.controles.autoRotate;
  }

  /**
   * Suporte ergonômico: Zoom com uma mão (Double-tap & Drag vertical).
   * Padrão industrial do Google Maps / Sketchfab: 2 toques rápidos mantendo o dedo e arrastando.
   */
  private configurarZoomUmaMao(elementoDom: HTMLElement): void {
    let ultimoTapTempo = 0;
    let ultimoTapX = 0;
    let ultimoTapY = 0;
    let emArrastoZoom = false;
    let ultimoDragY = 0;

    elementoDom.addEventListener('pointerdown', (e: PointerEvent) => {
      if (e.pointerType !== 'touch' && !('ontouchstart' in window)) return;
      const agora = performance.now();
      const deltaTempo = agora - ultimoTapTempo;
      const deltaX = Math.abs(e.clientX - ultimoTapX);
      const deltaY = Math.abs(e.clientY - ultimoTapY);

      if (deltaTempo < 350 && deltaX < 35 && deltaY < 35) {
        emArrastoZoom = true;
        ultimoDragY = e.clientY;
        this.controles.enableRotate = false;
        try { elementoDom.setPointerCapture(e.pointerId); } catch {}
      } else {
        ultimoTapTempo = agora;
        ultimoTapX = e.clientX;
        ultimoTapY = e.clientY;
      }
    }, { passive: false });

    elementoDom.addEventListener('pointermove', (e: PointerEvent) => {
      if (!emArrastoZoom) return;
      const dy = e.clientY - ultimoDragY;
      ultimoDragY = e.clientY;

      if (Math.abs(dy) > 0.5) {
        const fator = Math.pow(0.991, -dy);
        const offset = new THREE.Vector3().subVectors(this.camera.position, this.controles.target);
        offset.multiplyScalar(fator);
        const novaDist = offset.length();
        if (novaDist >= this.controles.minDistance && novaDist <= this.controles.maxDistance) {
          this.camera.position.copy(this.controles.target).add(offset);
          this.controles.update();
          this.onSolicitarRender?.(8);
        }
      }
    }, { passive: true });

    const finalizarZoom = () => {
      if (emArrastoZoom) {
        emArrastoZoom = false;
        this.controles.enableRotate = true;
      }
    };

    elementoDom.addEventListener('pointerup', finalizarZoom, { passive: true });
    elementoDom.addEventListener('pointercancel', finalizarZoom, { passive: true });
  }
}
