import * as THREE from 'three';

export type PlanoCorteAnatomico = 'nenhum' | 'axial' | 'sagital' | 'coronal';

export interface EstadoCorteAnatomico {
  plano: PlanoCorteAnatomico;
  porcentagem: number; // 0 a 100
  invertido: boolean;
}

/**
 * Gerenciador de Plano de Corte Transversal 3D (Dissecação em GPU com custo quase zero).
 * Usa `renderer.clippingPlanes` global para fatiar todos os sistemas simultaneamente
 * sem precisar clonar materiais ou recomputar geometrias.
 */
export class GerenciadorCorteAnatomico {
  private renderizador: THREE.WebGLRenderer;
  private planoThree: THREE.Plane;
  private estado: EstadoCorteAnatomico = {
    plano: 'nenhum',
    porcentagem: 50,
    invertido: false,
  };
  private onMudanca?: () => void;

  // Limites anatômicos reais do corpo BodyParts3D (em metros)
  private readonly limites: Record<Exclude<PlanoCorteAnatomico, 'nenhum'>, [number, number]> = {
    axial: [-0.05, 1.72], // pés -> topo do crânio (eixo Y)
    sagital: [-0.36, 0.36], // direita -> esquerda (eixo X)
    coronal: [-0.18, 0.24], // posterior -> anterior (eixo Z)
  };

  constructor(renderizador: THREE.WebGLRenderer, onMudanca?: () => void) {
    this.renderizador = renderizador;
    this.planoThree = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0.85);
    this.onMudanca = onMudanca;
    this.renderizador.localClippingEnabled = true;
  }

  public obterEstado(): EstadoCorteAnatomico {
    return { ...this.estado };
  }

  public definirPlano(plano: PlanoCorteAnatomico): void {
    this.estado.plano = plano;
    this.aplicar();
  }

  public definirPorcentagem(pct: number): void {
    this.estado.porcentagem = Math.max(0, Math.min(100, Math.round(pct)));
    if (this.estado.plano !== 'nenhum') {
      this.aplicar();
    }
  }

  public alternarInversao(): boolean {
    this.estado.invertido = !this.estado.invertido;
    if (this.estado.plano !== 'nenhum') {
      this.aplicar();
    }
    return this.estado.invertido;
  }

  public desativar(): void {
    this.estado.plano = 'nenhum';
    this.estado.invertido = false;
    this.estado.porcentagem = 50;
    this.aplicar();
  }

  private aplicar(): void {
    if (this.estado.plano === 'nenhum') {
      this.renderizador.clippingPlanes = [];
      this.onMudanca?.();
      return;
    }

    const [min, max] = this.limites[this.estado.plano];
    const t = this.estado.porcentagem / 100;
    const coord = min + (max - min) * t;
    const sinal = this.estado.invertido ? 1 : -1;

    if (this.estado.plano === 'axial') {
      this.planoThree.set(new THREE.Vector3(0, sinal, 0), -sinal * coord);
    } else if (this.estado.plano === 'sagital') {
      this.planoThree.set(new THREE.Vector3(sinal, 0, 0), -sinal * coord);
    } else {
      this.planoThree.set(new THREE.Vector3(0, 0, sinal), -sinal * coord);
    }

    this.renderizador.clippingPlanes = [this.planoThree];
    this.onMudanca?.();
  }
}
