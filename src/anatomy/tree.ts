// ============================================================================
// src/anatomy/tree.ts
// Árvore anatômica hierárquica, navegação em camadas e resolução de malhas.
// Suporta: Corpo > Sistema > Região > Grupo > Peça.
// ============================================================================

import dadosHierarquia from '../../data/hierarchy.json';
import { No, InfoEstrutura } from './types';

// Mapas de busca indexados em memória
const mapaPorId = new Map<string, No>();
const mapaPorMalha = new Map<string, No>();
const mapaPais = new Map<string, No>(); // noFilhoId -> noPai

// Raiz da árvore anatômica
export const noRaiz: No = dadosHierarquia as unknown as No;

/**
 * Indexa a árvore anatômica recursivamente construindo os grafos de busca.
 */
function indexar(no: No, pai: No | null = null): void {
  const idNormalizado = no.id.toLowerCase();
  mapaPorId.set(idNormalizado, no);

  if (pai) {
    mapaPais.set(idNormalizado, pai);
  }

  if (no.malhas && Array.isArray(no.malhas)) {
    for (const m of no.malhas) {
      mapaPorMalha.set(m.toLowerCase(), no);
      // Permite buscar também sem sufixos numéricos .001
      const mLimpa = m.replace(/\.\d+$/, '').toLowerCase();
      if (!mapaPorMalha.has(mLimpa)) {
        mapaPorMalha.set(mLimpa, no);
      }
    }
  }

  if (no.filhos && Array.isArray(no.filhos)) {
    for (const filho of no.filhos) {
      indexar(filho as No, no);
    }
  }
}

indexar(noRaiz);

/**
 * Obtém um nó específico da árvore pelo seu identificador (id).
 */
export function obterNo(id: string): No | null {
  if (!id) return null;
  return mapaPorId.get(id.toLowerCase()) || null;
}

/**
 * Retorna os filhos diretos de um nó.
 */
export function filhos(id: string): No[] {
  const no = obterNo(id);
  return no?.filhos || [];
}

/**
 * Retorna o caminho completo da raiz até o nó informado (para o Breadcrumb).
 * Exemplo: [Corpo, Sistema Esquelético, Esqueleto Axial, Crânio, Mandíbula]
 */
export function caminhoAteRaiz(id: string): No[] {
  const caminho: No[] = [];
  let atual = obterNo(id);

  while (atual) {
    caminho.unshift(atual);
    atual = mapaPais.get(atual.id.toLowerCase()) || null;
  }

  return caminho;
}

/**
 * Retorna todas as malhas pertencentes ao nó e a todos os seus descendentes.
 */
export function malhasDoNo(id: string): string[] {
  const no = obterNo(id);
  if (!no) return [];

  const resultado: string[] = [];

  function coletar(n: No) {
    if (n.malhas && Array.isArray(n.malhas)) {
      resultado.push(...n.malhas);
    }
    if (n.filhos && Array.isArray(n.filhos)) {
      for (const f of n.filhos) {
        coletar(f as No);
      }
    }
  }

  coletar(no);
  return resultado;
}

/**
 * Encontra o nó anatômico ao qual uma malha 3D pertence.
 */
export function noDaMalha(nomeMalha: string): No | null {
  if (!nomeMalha) return null;

  const exato = mapaPorMalha.get(nomeMalha.toLowerCase());
  if (exato) return exato;

  const limpo = nomeMalha.replace(/\.\d+$/, '').toLowerCase();
  return mapaPorMalha.get(limpo) || null;
}

/**
 * Identifica e formata as informações anatômicas para o cartão superior.
 */
export function identificarEstrutura(nomeMalha: string): InfoEstrutura {
  if (!nomeMalha) {
    return { id: 'desconhecido', pt: 'Estrutura Anatômica', en: 'Anatomical structure' };
  }

  const no = noDaMalha(nomeMalha);
  if (no) {
    let sufixoLado = '';
    let sufixoLadoEn = '';
    let sufixoLadoLa = '';

    if (/\.r\.|\.r$|_r$|-r$/i.test(nomeMalha)) {
      sufixoLado = ' (Direito)';
      sufixoLadoEn = ' (Right)';
      sufixoLadoLa = ' dextrum';
    } else if (/\.l\.|\.l$|_l$|-l$/i.test(nomeMalha)) {
      sufixoLado = ' (Esquerdo)';
      sufixoLadoEn = ' (Left)';
      sufixoLadoLa = ' sinistrum';
    }

    return {
      id: no.id,
      pt: no.nome.pt + sufixoLado,
      en: no.nome.en ? no.nome.en + sufixoLadoEn : undefined,
      la: no.nome.la ? no.nome.la + sufixoLadoLa : undefined,
    };
  }

  // Fallback
  const formatado = nomeMalha
    .replace(/\.\d+$/, '')
    .replace(/[_-]+/g, ' ')
    .trim()
    .replace(/\b\w/g, (l) => l.toUpperCase());

  return {
    id: nomeMalha.toLowerCase(),
    pt: formatado || 'Estrutura Óssea',
    en: 'Skeletal element',
  };
}

/**
 * Gerenciador do Estado de Navegação em Camadas (Nó atual, entrar, voltar).
 */
export class GerenciadorNavegacao {
  private noAtual: No;
  private historicoNavegacao: string[] = [];
  private callbacks: Array<(noAtual: No, caminho: No[]) => void> = [];

  constructor(noInicial: No = noRaiz) {
    this.noAtual = noInicial;
  }

  public obterNoAtual(): No {
    return this.noAtual;
  }

  public obterCaminho(): No[] {
    return caminhoAteRaiz(this.noAtual.id);
  }

  public entrar(id: string): boolean {
    const destino = obterNo(id);
    if (!destino) return false;

    // Se já estiver no destino, não empilha
    if (this.noAtual.id === destino.id) return false;

    this.historicoNavegacao.push(this.noAtual.id);
    this.noAtual = destino;
    this.notificar();
    return true;
  }

  public voltar(): boolean {
    if (this.historicoNavegacao.length === 0) {
      // Se não há histórico na pilha mas não está na raiz, sobe para o pai
      const pai = mapaPais.get(this.noAtual.id.toLowerCase());
      if (pai) {
        this.noAtual = pai;
        this.notificar();
        return true;
      }
      return false;
    }

    const idAnterior = this.historicoNavegacao.pop()!;
    const anterior = obterNo(idAnterior);
    if (anterior) {
      this.noAtual = anterior;
      this.notificar();
      return true;
    }
    return false;
  }

  public irPara(id: string): boolean {
    const destino = obterNo(id);
    if (!destino) return false;

    if (this.noAtual.id !== destino.id) {
      this.historicoNavegacao.push(this.noAtual.id);
      this.noAtual = destino;
    }
    this.notificar();
    return true;
  }

  public podeVoltar(): boolean {
    return this.historicoNavegacao.length > 0 || mapaPais.has(this.noAtual.id.toLowerCase());
  }

  public onNavegar(callback: (noAtual: No, caminho: No[]) => void): void {
    this.callbacks.push(callback);
    callback(this.noAtual, this.obterCaminho());
  }

  private notificar(): void {
    const caminho = this.obterCaminho();
    for (const cb of this.callbacks) {
      cb(this.noAtual, caminho);
    }
  }
}
