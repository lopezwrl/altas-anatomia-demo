import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  carregarConfiguracoesSalvas,
  CHAVE_STORAGE_CONFIG,
  gerarConfiguracaoPadrao,
} from '../src/ui/settings-panel';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('qualidade visual das configuracoes', () => {
  it('inicia com a geometria completa e materiais detalhados para estudo', () => {
    const config = gerarConfiguracaoPadrao();

    expect(config.qualidadeGeometria).toBe('completa');
    expect(config.qualidadeShaders).toBe('detalhada');
    expect(config.ghostingOclusao).toBe(false);
  });

  it('mantem geometrias e materiais completos no perfil avancado sem ligar animacoes sozinho', () => {
    const config = gerarConfiguracaoPadrao('alto');

    expect(config.qualidadeGeometria).toBe('completa');
    expect(config.qualidadeShaders).toBe('detalhada');
    expect(config.ghostingOclusao).toBe(false);
    expect(config.limiteFps).toBe(0);
    expect(config.batimentoCardiaco).toBe(false);
    expect(config.fluxoSanguineo).toBe(false);
    expect(config.respiracaoPulmoes).toBe(false);
  });

  it('equilibra nitidez e desempenho sem reduzir o detalhe de estudo', () => {
    const config = gerarConfiguracaoPadrao('equilibrado');

    expect(config.limiteFps).toBe(60);
    expect(config.escalaResolucao).toBe(1);
    expect(config.qualidadeGeometria).toBe('completa');
    expect(config.qualidadeShaders).toBe('detalhada');
  });

  it('so escolhe geometria otimizada no preset leve', () => {
    const config = gerarConfiguracaoPadrao('leve');

    expect(config.qualidadeGeometria).toBe('otimizada');
    expect(config.qualidadeShaders).toBe('simples');
  });

  it('desativa ghosting herdado dos presets padrao sem alterar configuracao personalizada', () => {
    const getItem = vi.fn().mockReturnValue(
      JSON.stringify({ preset: 'equilibrado', ghostingOclusao: true, sombras: true }),
    );
    vi.stubGlobal('localStorage', { getItem });

    const legado = carregarConfiguracoesSalvas();
    expect(legado.ghostingOclusao).toBe(false);
    expect(legado).not.toHaveProperty('sombras');

    getItem.mockReturnValue(
      JSON.stringify({ preset: 'personalizado', ghostingOclusao: true }),
    );
    expect(carregarConfiguracoesSalvas().ghostingOclusao).toBe(true);

    expect(getItem).toHaveBeenCalledWith(CHAVE_STORAGE_CONFIG);
  });

  it('sempre inicia todas as animacoes desativadas a cada abertura mesmo se salvas como ativas', () => {
    const getItem = vi.fn().mockReturnValue(
      JSON.stringify({
        preset: 'personalizado',
        batimentoCardiaco: true,
        respiracaoPulmoes: true,
        fluxoSanguineo: true,
        autoRotacao: true,
      }),
    );
    vi.stubGlobal('localStorage', { getItem });

    const carregado = carregarConfiguracoesSalvas();
    expect(carregado.batimentoCardiaco).toBe(false);
    expect(carregado.respiracaoPulmoes).toBe(false);
    expect(carregado.fluxoSanguineo).toBe(false);
    expect(carregado.autoRotacao).toBe(false);
  });
});
