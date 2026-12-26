import { describe, expect, it } from 'vitest';
import { normalizarTexto } from '../src/anatomy/search';

describe('normalizarTexto', () => {
  it('remove acentos e separadores para buscar em portugues', () => {
    expect(normalizarTexto('  Mandíbula-Direita  ')).toBe('mandibula direita');
  });

  it('normaliza caixa e pontuacao de estrutura anatomica', () => {
    expect(normalizarTexto('ARTERIA.CAROTIDA_Comum')).toBe('arteria carotida comum');
  });
});
