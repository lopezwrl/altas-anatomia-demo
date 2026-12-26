// ============================================================================
// src/anatomy/types.ts
// Tipos e interfaces das estruturas anatômicas e nós da árvore.
// ============================================================================

export interface NomeMultilingue {
  pt: string;
  en?: string;
  la?: string;
}

export interface No {
  id: string;                 // Identificador único, ex.: "mandibula"
  nome: NomeMultilingue;      // Nomes em português, inglês e latim
  malhas: string[];           // Nomes das malhas no arquivo .glb associadas a este nó
  filhos: No[];               // Subestruturas filhas na árvore anatômica
}

export interface InfoEstrutura {
  id: string;
  pt: string;
  en?: string;
  la?: string;
}
