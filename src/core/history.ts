// ============================================================================
// src/core/history.ts
// Pilha de histórico de ações com suporte a múltiplos níveis de Desfazer (Undo).
// ============================================================================

import * as THREE from 'three';
import { GerenciadorVisibilidade } from './visibility';

export type TipoAcao = 'OCULTAR' | 'ISOLAR' | 'TRANSPARENCIA';

export interface AcaoHistorico {
  tipo: TipoAcao;
  descricao: string;
  desfazer: () => void;
}

export class GerenciadorHistorico {
  private pilha: AcaoHistorico[] = [];
  private limiteHistorico: number;
  private onMudancaPilha?: (temAcoes: boolean) => void;

  constructor(limite = 30, onMudancaPilha?: (temAcoes: boolean) => void) {
    this.limiteHistorico = limite;
    this.onMudancaPilha = onMudancaPilha;
  }

  /**
   * Registra uma nova ação na pilha de histórico.
   */
  public registrar(acao: AcaoHistorico): void {
    this.pilha.push(acao);

    // Limita a quantidade máxima de ações guardadas em memória
    if (this.pilha.length > this.limiteHistorico) {
      this.pilha.shift();
    }

    this.notificarMudanca();
  }

  /**
   * Helper para registrar uma ação de OCULTAR peças.
   */
  public registrarOcultar(
    malhasOcultadas: THREE.Mesh[],
    visibilidade: GerenciadorVisibilidade
  ): void {
    if (malhasOcultadas.length === 0) return;

    const malhasAlvo = [...malhasOcultadas];
    this.registrar({
      tipo: 'OCULTAR',
      descricao: `Ocultar ${malhasAlvo.length} peça(s)`,
      desfazer: () => {
        visibilidade.mostrar(malhasAlvo);
      },
    });
  }

  /**
   * Helper para registrar uma ação de ISOLAMENTO.
   */
  public registrarIsolar(
    todasMalhas: THREE.Mesh[],
    estadoAnterior: Map<THREE.Mesh, boolean>,
    visibilidade: GerenciadorVisibilidade
  ): void {
    const copiaEstado = new Map(estadoAnterior);
    const haviaIsolamento = visibilidade.estaIsolado();

    this.registrar({
      tipo: 'ISOLAR',
      descricao: 'Isolar estrutura',
      desfazer: () => {
        for (const malha of todasMalhas) {
          const visivel = copiaEstado.get(malha);
          if (visivel !== undefined) {
            malha.visible = visivel;
          }
        }
        if (haviaIsolamento) {
          visibilidade.atualizarEstadoAposDesfazer(copiaEstado);
        } else {
          visibilidade.limparEstadoIsolamento();
        }
      },
    });
  }

  /**
   * Helper para registrar aplicação de TRANSPARÊNCIA.
   */
  public registrarTransparencia(
    malhasModificadas: THREE.Mesh[],
    estavaTransparente: boolean,
    visibilidade: GerenciadorVisibilidade
  ): void {
    const malhasAlvo = [...malhasModificadas];

    this.registrar({
      tipo: 'TRANSPARENCIA',
      descricao: 'Modificar transparência',
      desfazer: () => {
        if (estavaTransparente) {
          // Se antes já estava transparente, restaura
          visibilidade.definirTransparencia(malhasAlvo);
        } else {
          // Se antes era opaca, remove a transparência
          visibilidade.removerTransparencia(malhasAlvo);
        }
      },
    });
  }

  /**
   * Desfaz a última ação registrada e notifica a interface.
   */
  public desfazer(): boolean {
    const ultimaAcao = this.pilha.pop();
    if (!ultimaAcao) {
      return false;
    }

    ultimaAcao.desfazer();
    this.notificarMudanca();
    return true;
  }

  /**
   * Limpa todo o histórico (usado na ação REDEFINIR).
   */
  public limpar(): void {
    this.pilha = [];
    this.notificarMudanca();
  }

  /**
   * Retorna true se houver ações disponíveis para desfazer.
   */
  public podeDesfazer(): boolean {
    return this.pilha.length > 0;
  }

  /**
   * Quantidade de ações atuais na pilha.
   */
  public totalAcoes(): number {
    return this.pilha.length;
  }

  private notificarMudanca(): void {
    this.onMudancaPilha?.(this.podeDesfazer());
  }
}
