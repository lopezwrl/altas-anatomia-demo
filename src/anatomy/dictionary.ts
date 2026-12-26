// ============================================================================
// src/anatomy/dictionary.ts
// Dicionário de Dados Anatômicos em Português (PT-BR) com Terminologia Anatômica Oficial (SBA)
// Mapeamento 1:1 de malhas 3D (.glb / BodyParts3D) com busca O(1) instantânea.
// ============================================================================

import bonesPtData from '../../data/bones_pt.json';
import musclesPtData from '../../data/muscles_pt.json';
import vascularPtData from '../../data/vascular_pt.json';
import organsPtData from '../../data/organs_pt.json';
import nervousPtData from '../../data/nervous_pt.json';

export interface EstruturaAnatomicaPT {
  fmaId: string;
  nomePt: string;
  categoria: 'Sistema Esquelético' | 'Sistema Muscular' | 'Sistema Cardiovascular' | 'Sistema Respiratório' | 'Sistema Digestório' | 'Sistema Urogenital' | 'Sistema Nervoso' | string;
  descricao: string;
  funcao: string;
}

export type DicionarioAnatomico = Record<string, EstruturaAnatomicaPT>;

// Mapeamentos específicos importados
export const ossosPt: DicionarioAnatomico = bonesPtData as unknown as DicionarioAnatomico;
export const musculosPt: DicionarioAnatomico = musclesPtData as unknown as DicionarioAnatomico;
export const vascularPt: DicionarioAnatomico = vascularPtData as unknown as DicionarioAnatomico;
export const orgaosPt: DicionarioAnatomico = organsPtData as unknown as DicionarioAnatomico;
export const nervosPt: DicionarioAnatomico = nervousPtData as unknown as DicionarioAnatomico;

// Dicionário unificado em memória para lookup O(1) de qualquer malha
const baseUnificada: DicionarioAnatomico = {
  ...ossosPt,
  ...musculosPt,
  ...vascularPt,
  ...orgaosPt,
  ...nervosPt
};

/**
 * Obtém os dados anatômicos completos em PT-BR a partir do ID da malha 3D (.glb).
 * Ex: 'FJ3259' -> Fêmur Esquerdo (Os femoris sinister)
 * Suporta também o ID espelhado com sufixo 'M'.
 */
export function obterEstruturaAnatomica(meshId: string): EstruturaAnatomicaPT | null {
  if (!meshId) return null;

  // Busca direta no dicionário unificado
  if (baseUnificada[meshId]) {
    return baseUnificada[meshId];
  }

  // Se for malha contralateral sem entrada própria (ex: FJxxxxM), busca base
  if (meshId.endsWith('M')) {
    const baseId = meshId.slice(0, -1);
    if (baseUnificada[baseId]) {
      const base = baseUnificada[baseId];
      return {
        ...base,
        nomePt: base.nomePt.includes('Direito')
          ? base.nomePt.replace('Direito', 'Esquerdo').replace('dexter', 'sinister')
          : `${base.nomePt} Contralateral`
      };
    }
  }

  return null;
}

/**
 * Retorna todas as estruturas de uma determinada categoria/sistema anatômico.
 */
export function obterPorSistema(categoria: string): DicionarioAnatomico {
  switch (categoria) {
    case 'Sistema Esquelético':
      return ossosPt;
    case 'Sistema Muscular':
      return musculosPt;
    case 'Sistema Cardiovascular':
      return vascularPt;
    case 'Sistema Respiratório':
    case 'Sistema Digestório':
    case 'Sistema Urogenital':
      return orgaosPt;
    case 'Sistema Nervoso':
      return nervosPt;
    default:
      return {};
  }
}

/**
 * Busca flexível de estruturas anatômicas por nome ou descrição.
 */
export function pesquisarEstruturas(termo: string, limite: number = 20): Array<{ id: string } & EstruturaAnatomicaPT> {
  if (!termo || termo.trim().length === 0) return [];

  const termoNormalizado = termo
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const resultados: Array<{ id: string } & EstruturaAnatomicaPT> = [];

  for (const [id, dados] of Object.entries(baseUnificada)) {
    const nomeNorm = dados.nomePt.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const descNorm = dados.descricao.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    if (nomeNorm.includes(termoNormalizado) || descNorm.includes(termoNormalizado) || dados.fmaId.toLowerCase().includes(termoNormalizado)) {
      resultados.push({ id, ...dados });
      if (resultados.length >= limite) break;
    }
  }

  return resultados;
}

/**
 * Estatísticas gerais da base de dados carregada.
 */
export function obterEstatisticasBase(): { ossos: number; musculos: number; vascular: number; orgaos: number; nervos: number; total: number } {
  const ossos = Object.keys(ossosPt).length;
  const musculos = Object.keys(musculosPt).length;
  const vascular = Object.keys(vascularPt).length;
  const orgaos = Object.keys(orgaosPt).length;
  const nervos = Object.keys(nervosPt).length;
  return {
    ossos,
    musculos,
    vascular,
    orgaos,
    nervos,
    total: ossos + musculos + vascular + orgaos + nervos
  };
}
