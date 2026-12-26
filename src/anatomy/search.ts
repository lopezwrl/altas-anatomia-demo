// ============================================================================
// src/anatomy/search.ts
// Mecanismo de busca anatômica multilíngue (Português, Inglês e Latim)
// cobrindo todas as 2.234 estruturas FMA do corpo humano + 35 peças pulmonares +
// 24 complementos Z-Anatomy/HRA + 11 peças do aparelho reprodutor feminino.
// ============================================================================

import fmaCatalog from '../../data/fma_catalog.json';
import manifestoData from '../../data/manifesto.json';
import manifestoPulmoesData from '../../data/manifesto-pulmoes.json';
import manifestoComplementosData from '../../data/manifesto-complementos.json';
import manifestoFemininoData from '../../data/manifesto-reprodutor-feminino.json';
import manifestoNervosData from '../../data/manifesto-nervos.json';
import manifestoLinfaticoOrelhaData from '../../data/manifesto-linfatico-orelha.json';
import traducoesPtData from '../../data/traducoes-pt.json';

export interface ResultadoBusca {
  id: string;
  fma: string;
  malhaNome: string;
  titulo: string;
  subtitulo: string;
  sistema: string;
  regiao: string;
  tipo: 'osso' | 'musculo' | 'vaso' | 'orgao' | 'nervo' | 'pin';
}

interface ItemIndice {
  termoNormalizado: string;
  resultado: ResultadoBusca;
  peso: number;
}

export function normalizarTexto(texto: string): string {
  if (!texto) return '';
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[._-]+/g, ' ')
    .trim();
}

export class IndiceBusca {
  private itens: ItemIndice[] = [];

  constructor() {
    this.construirIndice();
  }

  private adicionarAoIndice(resultado: ResultadoBusca, termos: Array<{ texto?: string; peso: number }>): void {
    for (const t of termos) {
      if (t.texto) {
        const norm = normalizarTexto(t.texto);
        if (norm) {
          this.itens.push({
            termoNormalizado: norm,
            resultado,
            peso: t.peso,
          });
        }
      }
    }
  }

  private construirIndice(): void {
    const catalogo = fmaCatalog as Record<string, any>;
    const traducoesPt = traducoesPtData as Record<string, string>;
    const idsJaIndexados = new Set<string>();

    // 1. Indexar catálogo FMA base
    for (const [fid, item] of Object.entries(catalogo)) {
      let tipo: 'osso' | 'musculo' | 'vaso' | 'orgao' | 'nervo' | 'pin' = 'osso';
      if (item.sistema === 'muscular') tipo = 'musculo';
      else if (item.sistema === 'cardiovascular') tipo = 'vaso';
      else if (item.sistema === 'nervoso') tipo = 'nervo';
      else if (
        item.sistema === 'digestorio' ||
        item.sistema === 'respiratorio' ||
        item.sistema === 'urogenital'
      ) {
        tipo = 'orgao';
      }

      const nomePt = traducoesPt[fid] || item.nome?.pt || fid;
      const nomeEn = item.nome?.en || '';
      const nomeLa = item.nome?.la || '';

      const resultado: ResultadoBusca = {
        id: fid,
        fma: item.fma || fid,
        malhaNome: fid,
        titulo: nomePt,
        subtitulo: `${nomeEn} • ${item.fma || fid}`,
        sistema: item.sistema || 'geral',
        regiao: item.regiao || 'geral',
        tipo,
      };

      idsJaIndexados.add(fid);
      this.adicionarAoIndice(resultado, [
        { texto: nomePt, peso: 10 },
        { texto: nomeEn, peso: 8 },
        { texto: nomeLa, peso: 7 },
        { texto: item.fma, peso: 6 },
        { texto: fid, peso: 5 },
      ]);
    }

    // 2. Indexar peças do manifesto principal que não estavam no fma_catalog
    for (const p of (manifestoData as any).pecas || []) {
      if (idsJaIndexados.has(p.id)) continue;
      const nomePt = traducoesPt[p.id] || p.nome_pt || p.nome_en || p.id;
      const resultado: ResultadoBusca = {
        id: p.id,
        fma: p.id,
        malhaNome: p.id,
        titulo: nomePt,
        subtitulo: `${p.nome_en || ''} • ${p.sistema_pt || ''}`,
        sistema: p.sistema || 'geral',
        regiao: p.regiao || 'geral',
        tipo: 'orgao',
      };
      idsJaIndexados.add(p.id);
      this.adicionarAoIndice(resultado, [
        { texto: nomePt, peso: 10 },
        { texto: p.nome_en, peso: 8 },
        { texto: p.id, peso: 5 },
      ]);
    }

    // 3. Indexar 35 peças pulmonares (respiratorio-pulmoes)
    for (const p of (manifestoPulmoesData as any).pecas || []) {
      if (idsJaIndexados.has(p.id)) continue;
      const nomePt = traducoesPt[p.id] || p.nome_pt || p.nome_en || p.id;
      const resultado: ResultadoBusca = {
        id: p.id,
        fma: p.id,
        malhaNome: p.id,
        titulo: nomePt,
        subtitulo: `${p.nome_en || ''} • Pulmões e Árvore Brônquica`,
        sistema: 'respiratory',
        regiao: 'torax',
        tipo: 'orgao',
      };
      idsJaIndexados.add(p.id);
      this.adicionarAoIndice(resultado, [
        { texto: nomePt, peso: 11 },
        { texto: p.nome_en, peso: 9 },
        { texto: p.id, peso: 6 },
      ]);
    }

    // 4. Indexar 24 peças complementares (Z-Anatomy / HRA)
    for (const p of (manifestoComplementosData as any).pecas || []) {
      if (idsJaIndexados.has(p.id)) continue;
      const nomePt = traducoesPt[p.id] || p.nome_pt || p.nome_en || p.id;
      const resultado: ResultadoBusca = {
        id: p.id,
        fma: p.id,
        malhaNome: p.id,
        titulo: nomePt,
        subtitulo: `${p.nome_en || ''} • Complemento Anatômico (${p.grupo})`,
        sistema: p.grupo || 'digestive',
        regiao: 'tronco',
        tipo: p.grupo === 'medula_espinhal' ? 'nervo' : 'orgao',
      };
      idsJaIndexados.add(p.id);
      this.adicionarAoIndice(resultado, [
        { texto: nomePt, peso: 12 },
        { texto: p.nome_en, peso: 9 },
        { texto: p.id, peso: 7 },
      ]);
    }

    // 5. Indexar 11 peças do Aparelho Reprodutor Feminino
    for (const p of (manifestoFemininoData as any).pecas || []) {
      if (idsJaIndexados.has(p.id)) continue;
      const nomePt = traducoesPt[p.id] || p.nome_pt || p.nome_en || p.id;
      const resultado: ResultadoBusca = {
        id: p.id,
        fma: p.id,
        malhaNome: p.id,
        titulo: nomePt,
        subtitulo: `${p.nome_en || ''} • Aparelho Reprodutor Feminino`,
        sistema: 'reproductive',
        regiao: p.grupo === 'mama' ? 'torax' : 'pelve',
        tipo: 'orgao',
      };
      idsJaIndexados.add(p.id);
      this.adicionarAoIndice(resultado, [
        { texto: nomePt, peso: 12 },
        { texto: p.nome_en, peso: 9 },
        { texto: p.id, peso: 7 },
      ]);
    }

    // 6. Indexar 182 nervos periféricos (manifesto-nervos.json)
    for (const p of (manifestoNervosData as any).pecas || []) {
      if (idsJaIndexados.has(p.id)) continue;
      const nomePt = traducoesPt[p.id] || p.nome_pt || p.nome_en || p.id;
      const resultado: ResultadoBusca = {
        id: p.id,
        fma: p.id,
        malhaNome: p.id,
        titulo: nomePt,
        subtitulo: `${p.nome_en || ''} • Sistema Nervoso Periférico`,
        sistema: 'nervous',
        regiao: p.regiao || 'geral',
        tipo: 'nervo',
      };
      idsJaIndexados.add(p.id);
      this.adicionarAoIndice(resultado, [
        { texto: nomePt, peso: 11 },
        { texto: p.nome_en, peso: 9 },
        { texto: p.id, peso: 6 },
      ]);
    }

    // 7. Indexar 162 linfonodos e estruturas da orelha (manifesto-linfatico-orelha.json)
    for (const p of (manifestoLinfaticoOrelhaData as any).pecas || []) {
      if (idsJaIndexados.has(p.id)) continue;
      const nomePt = traducoesPt[p.id] || p.nome_pt || p.nome_en || p.id;
      const ehOrelha = p.sistema === 'sensory' || p.grupo === 'orelha';
      const resultado: ResultadoBusca = {
        id: p.id,
        fma: p.id,
        malhaNome: p.id,
        titulo: nomePt,
        subtitulo: `${p.nome_en || ''} • ${ehOrelha ? 'Sistema Sensorial (Orelha)' : 'Sistema Linfático'}`,
        sistema: ehOrelha ? 'sensory' : 'lymphatic',
        regiao: p.regiao || 'geral',
        tipo: 'orgao',
      };
      idsJaIndexados.add(p.id);
      this.adicionarAoIndice(resultado, [
        { texto: nomePt, peso: 11 },
        { texto: p.nome_en, peso: 9 },
        { texto: p.id, peso: 6 },
      ]);
    }
  }

  public buscar(termo: string, limite = 25): ResultadoBusca[] {
    const consulta = normalizarTexto(termo);
    if (!consulta || consulta.length < 2) return [];

    const resultadosPontuados = new Map<string, { resultado: ResultadoBusca; pontuacao: number }>();

    for (const item of this.itens) {
      let pontuacao = 0;

      if (item.termoNormalizado === consulta) {
        pontuacao = item.peso * 10; // Exata
      } else if (item.termoNormalizado.startsWith(consulta)) {
        pontuacao = item.peso * 5; // Prefixo
      } else if (item.termoNormalizado.includes(consulta)) {
        pontuacao = item.peso * 2; // Substring
      }

      if (pontuacao > 0) {
        const chave = item.resultado.id;
        const existente = resultadosPontuados.get(chave);
        if (!existente || pontuacao > existente.pontuacao) {
          resultadosPontuados.set(chave, { resultado: item.resultado, pontuacao });
        }
      }
    }

    return Array.from(resultadosPontuados.values())
      .sort((a, b) => b.pontuacao - a.pontuacao)
      .slice(0, limite)
      .map((item) => item.resultado);
  }
}
