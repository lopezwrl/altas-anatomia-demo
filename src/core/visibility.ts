// ============================================================================
// src/core/visibility.ts
// Gerenciador de visibilidade, isolamento e transparência de peças 3D.
// Trata renderOrder e depthWrite no Three.js para evitar cintilação/piscar.
// ============================================================================

import * as THREE from 'three';

export interface EstadoPeca {
  visivel: boolean;
  transparente: boolean;
  opacidade: number;
}

interface RegistroMaterialTransparente {
  materialOriginal: THREE.Material | THREE.Material[];
  materialTransparente: THREE.Material | THREE.Material[];
}

export class GerenciadorVisibilidade {
  // Mapa de materiais originais para restauração de transparência
  private mapaMateriais = new Map<THREE.Mesh, RegistroMaterialTransparente>();

  // Armazena o estado de peças visíveis antes do isolamento para permitir desfazer
  private estadoAntesIsolamento: Map<THREE.Mesh, boolean> | null = null;
  private pecasIsoladasAtuais: Set<THREE.Mesh> = new Set();

  /**
   * Oculta uma ou mais malhas selecionadas.
   */
  public ocultar(malhas: THREE.Mesh[]): void {
    for (const malha of malhas) {
      malha.visible = false;
    }
  }

  /**
   * Torna visíveis uma ou mais malhas.
   */
  public mostrar(malhas: THREE.Mesh[]): void {
    for (const malha of malhas) {
      malha.visible = true;
    }
  }

  /**
   * Modo ISOLAR: Oculta todas as outras peças da cena, mantendo visíveis apenas as selecionadas.
   * Salva o estado anterior para permitir reversão exata.
   */
  public isolar(malhasIsoladas: THREE.Mesh[], todasMalhas: THREE.Mesh[]): void {
    if (!this.estadoAntesIsolamento) {
      this.estadoAntesIsolamento = new Map<THREE.Mesh, boolean>();
      for (const malha of todasMalhas) {
        this.estadoAntesIsolamento.set(malha, malha.visible);
      }
    }

    this.pecasIsoladasAtuais = new Set(malhasIsoladas);

    for (const malha of todasMalhas) {
      malha.visible = this.pecasIsoladasAtuais.has(malha);
    }
  }

  /**
   * Sai do modo isolamento e restaura o estado de visibilidade anterior.
   */
  public restaurarIsolamento(todasMalhas: THREE.Mesh[]): void {
    if (this.estadoAntesIsolamento) {
      for (const malha of todasMalhas) {
        const visivelAntes = this.estadoAntesIsolamento.get(malha);
        if (visivelAntes !== undefined) {
          malha.visible = malha.name === 'pleura' ? false : visivelAntes;
        }
      }
      this.estadoAntesIsolamento = null;
      this.pecasIsoladasAtuais.clear();
    } else if (this.pecasIsoladasAtuais.size > 0) {
      for (const malha of todasMalhas) {
        malha.visible = malha.name !== 'pleura';
      }
      this.pecasIsoladasAtuais.clear();
    }
  }

  /**
   * Retorna true se houver algum isolamento ativo no momento.
   */
  public estaIsolado(): boolean {
    return this.estadoAntesIsolamento !== null;
  }

  /**
   * Atualiza o snapshot interno depois de desfazer uma ação de isolamento.
   * Mantém o gerenciador marcado como isolado quando ainda existe uma seleção
   * isolada anterior (por exemplo, desfazer a troca da tíbia esquerda).
   */
  public atualizarEstadoAposDesfazer(estado: Map<THREE.Mesh, boolean>): void {
    this.estadoAntesIsolamento = new Map(estado);
    this.pecasIsoladasAtuais = new Set();
    for (const [malha, visivel] of estado) {
      if (visivel) this.pecasIsoladasAtuais.add(malha);
    }
  }

  /**
   * Remove o estado interno de isolamento sem alterar novamente a visibilidade.
   * Usado pelo histórico quando o Desfazer restaura o estado anterior completo.
   */
  public limparEstadoIsolamento(): void {
    this.estadoAntesIsolamento = null;
    this.pecasIsoladasAtuais.clear();
  }

  /**
   * Define transparência correta em uma lista de peças.
   * Clona o material, define transparent=true, ajusta depthWrite e opacity.
   */
  public definirTransparencia(malhas: THREE.Mesh[], nivelOpacidade = 0.35): void {
    for (const malha of malhas) {
      const registroExistente = this.mapaMateriais.get(malha);
      if (registroExistente) {
        this.aplicarOpacidade(registroExistente.materialTransparente, nivelOpacidade);
        continue;
      }

      const matOriginal = malha.material;
      let matClonado: THREE.Material | THREE.Material[];

      if (Array.isArray(matOriginal)) {
        matClonado = matOriginal.map((m) => this.criarMaterialTransparente(m, nivelOpacidade));
      } else {
        matClonado = this.criarMaterialTransparente(matOriginal, nivelOpacidade);
      }

      malha.material = matClonado;
      malha.renderOrder = 1;

      this.mapaMateriais.set(malha, {
        materialOriginal: matOriginal,
        materialTransparente: matClonado,
      });
    }
  }

  private criarMaterialTransparente(mat: THREE.Material, opacidade: number): THREE.Material {
    const clone = mat.clone();
    clone.transparent = true;
    clone.opacity = opacidade;
    clone.depthWrite = false;
    clone.needsUpdate = true;
    return clone;
  }

  private aplicarOpacidade(mat: THREE.Material | THREE.Material[], opacidade: number): void {
    if (Array.isArray(mat)) {
      for (const m of mat) {
        m.opacity = opacidade;
      }
    } else {
      mat.opacity = opacidade;
    }
  }

  /**
   * Remove a transparência das peças especificadas, restaurando o material original.
   */
  public removerTransparencia(malhas: THREE.Mesh[]): void {
    for (const malha of malhas) {
      const registro = this.mapaMateriais.get(malha);
      if (registro) {
        malha.material = registro.materialOriginal;
        malha.renderOrder = 0;

        if (Array.isArray(registro.materialTransparente)) {
          for (const m of registro.materialTransparente) m.dispose();
        } else {
          registro.materialTransparente.dispose();
        }

        this.mapaMateriais.delete(malha);
      }
    }
  }

  public ehTransparente(malha: THREE.Mesh): boolean {
    return this.mapaMateriais.has(malha);
  }

  public obterPecasTransparentes(): THREE.Mesh[] {
    return Array.from(this.mapaMateriais.keys());
  }

  public obterPecasOcultas(todasMalhas: THREE.Mesh[]): THREE.Mesh[] {
    return todasMalhas.filter((m) => !m.visible);
  }

  public obterOpacidade(malha: THREE.Mesh): number {
    const reg = this.mapaMateriais.get(malha);
    if (!reg) return 1.0;
    const mat = Array.isArray(reg.materialTransparente)
      ? reg.materialTransparente[0]
      : reg.materialTransparente;
    return mat.opacity ?? 0.35;
  }

  /**
   * Redefine todas as peças da cena para o estado padrão:
   * Todas visíveis (exceto a casca externa pleura e pele), opacas e com seus materiais originais.
   */
  public redefinirTudo(todasMalhas: THREE.Mesh[]): void {
    this.estadoAntesIsolamento = null;
    this.pecasIsoladasAtuais.clear();

    for (const malha of todasMalhas) {
      malha.visible = malha.name !== 'pleura' && malha.userData?.sistema !== 'integumentary';
    }

    const malhasComTransparencia = Array.from(this.mapaMateriais.keys());
    this.removerTransparencia(malhasComTransparencia);
  }
}
