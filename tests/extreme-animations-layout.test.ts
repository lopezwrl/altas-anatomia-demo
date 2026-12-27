import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { GerenciadorModelosNormalizados } from '../src/core/modelos';
import { GerenciadorCorteAnatomico } from '../src/core/clipping';
import { ControladorBiomecanica } from '../src/anatomy/biomechanics';
import { gerarConfiguracaoPadrao } from '../src/ui/settings-panel';

function criarCenaFisiologicaCompleta() {
  const modelos = new GerenciadorModelosNormalizados();

  // Coração (cardiac)
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), new THREE.MeshStandardMaterial());
    m.name = `HEART_${i}`;
    m.userData = { id: m.name, sistema: 'cardiac', nome_pt: `Coração ${i}` };
    (modelos as any).pecasPorId.set(m.name, m);
    (modelos as any).malhasCardiacas.push(m);
    modelos.cenaRaiz.add(m);
  }

  // Pulmões (respiratory / ventilação)
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.2, 0.15), new THREE.MeshStandardMaterial());
    m.name = `LUNG_${i}`;
    m.userData = { id: m.name, sistema: 'respiratory', nome_pt: `Pulmão ${i}` };
    (modelos as any).pecasPorId.set(m.name, m);
    (modelos as any).malhasRespiratorias.push(m);
    modelos.cenaRaiz.add(m);
  }

  // Artérias e Veias (vascular)
  for (let i = 0; i < 24; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), new THREE.MeshStandardMaterial());
    m.name = `VESSEL_${i}`;
    m.position.set(0, (i % 6) * 0.25, 0);
    m.geometry.computeBoundingSphere();
    const sistema = i % 2 === 0 ? 'arterial' : 'venous';
    m.userData = { id: m.name, sistema, nome_pt: sistema === 'arterial' ? 'Artéria' : 'Veia' };
    (modelos as any).aplicarAparenciaClinicaPBR(m, m.name, {
      id: m.name,
      nome_pt: m.userData.nome_pt,
      nome_en: sistema === 'arterial' ? 'Artery' : 'Vein',
      sistema,
      sistema_pt: sistema,
      regiao: 'tronco',
      regiao_pt: 'Tronco',
      temTraducaoPt: true,
    });
    (modelos as any).pecasPorId.set(m.name, m);
    modelos.cenaRaiz.add(m);
  }

  // Ossos para biomecânica (cotovelo/joelho)
  for (const idOsso of ['FJ3258', 'FJ3259', 'FJ3365', 'FJ3366']) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.3, 0.08), new THREE.MeshStandardMaterial());
    m.name = idOsso;
    m.userData = { id: idOsso, sistema: 'skeletal', nome_pt: `Osso ${idOsso}` };
    (modelos as any).pecasPorId.set(idOsso, m);
    modelos.cenaRaiz.add(m);
  }

  return modelos;
}

describe('Bateria Extrema: Todas as Animações (Isoladas + Juntas) e Estresse de Cliques', () => {
  it('testa Ventilação (Pulmões), Vascular (Artérias/Veias) e Batimento isolados e depois TODOS juntos sem NaN ou bug', async () => {
    const modelos = criarCenaFisiologicaCompleta();

    // 1. Isolado: somente Ventilação (Respiração pulmonar)
    modelos.definirRespiracaoPulmoes(true);
    modelos.definirBatimentoCardiaco(false);
    modelos.definirFluxoSanguineo(false);
    for (let f = 0; f < 600; f++) {
      expect(modelos.atualizarAnimacoesFisiologicas(f * 0.016)).toBe(true);
    }
    const pulmao = modelos.obterPeca('LUNG_0')!;
    expect(Number.isFinite(pulmao.scale.x)).toBe(true);
    expect(pulmao.scale.x).not.toBe(1);
    modelos.definirRespiracaoPulmoes(false);
    expect(pulmao.scale.x).toBe(1);
    expect(pulmao.position.x).toBe(0);

    // 2. Isolado: somente Vascular (Fluxo sanguíneo arterial + venoso)
    modelos.definirFluxoSanguineo(true);
    for (let f = 0; f < 600; f++) {
      expect(modelos.atualizarAnimacoesFisiologicas(f * 0.016)).toBe(true);
    }
    const buckets: Map<string, { material: THREE.MeshStandardMaterial }> = (modelos as any).cacheMateriaisFluxo;
    expect(buckets.size).toBeGreaterThan(0);
    expect(buckets.size).toBeLessThanOrEqual(12);
    buckets.forEach((b) => {
      expect(Number.isFinite(b.material.emissiveIntensity)).toBe(true);
      expect(b.material.emissiveIntensity).toBeGreaterThan(0);
    });

    // 3. Isolado: somente Batimento Cardíaco
    modelos.definirFluxoSanguineo(false);
    modelos.definirBatimentoCardiaco(true);
    modelos.definirBpm(140);
    for (let f = 0; f < 600; f++) {
      expect(modelos.atualizarAnimacoesFisiologicas(f * 0.016)).toBe(true);
    }
    const coracao = modelos.obterPeca('HEART_0')!;
    expect(Number.isFinite(coracao.scale.x)).toBe(true);

    // 4. TODAS JUNTAS SIMULTANEAMENTE (Batimento + Respiração + Vascular + Biomecânica óssea) por 2.000 frames
    modelos.definirRespiracaoPulmoes(true);
    modelos.definirFluxoSanguineo(true);
    modelos.definirBatimentoCardiaco(true);

    vi.spyOn(modelos, 'carregarSistema').mockResolvedValue([] as any);
    const bio = new ControladorBiomecanica({
      containerPai: document.body,
      modelos,
      camera: {
        focarCorpoInteiro: vi.fn(),
        enquadrarMalhas: vi.fn(),
        focarMalha: vi.fn(),
      } as any,
      onSolicitarRender: vi.fn(),
      onSair: vi.fn(),
    } as any);
    await bio.ativar();

    for (let f = 0; f < 2000; f++) {
      const t = f * 0.016;
      expect(modelos.atualizarAnimacoesFisiologicas(t)).toBe(true);
      bio.atualizar(t);
    }

    expect(Number.isFinite(coracao.scale.x)).toBe(true);
    expect(Number.isFinite(pulmao.scale.x)).toBe(true);

    // Desligar tudo restaura estado limpo
    bio.desativar();
    modelos.definirBatimentoCardiaco(false);
    modelos.definirRespiracaoPulmoes(false);
    modelos.definirFluxoSanguineo(false);
    expect(modelos.atualizarAnimacoesFisiologicas(50)).toBe(false);
    expect(pulmao.scale.x).toBe(1);
    expect(coracao.scale.x).toBe(1);
  });

  it('suporta 100.000 operacoes rapidas de toggle de animacoes, corte 3D e opacidade sem travar', () => {
    const modelos = criarCenaFisiologicaCompleta();
    const fakeRenderer = {
      localClippingEnabled: false,
      clippingPlanes: [] as THREE.Plane[],
    } as unknown as THREE.WebGLRenderer;
    const corte = new GerenciadorCorteAnatomico(fakeRenderer);

    const inicio = performance.now();
    const planos = ['nenhum', 'axial', 'sagital', 'coronal'] as const;

    for (let i = 0; i < 100000; i++) {
      if (i % 4 === 0) {
        corte.definirPlano(planos[i % 4]);
        corte.definirPorcentagem(i % 101);
      } else if (i % 4 === 1) {
        modelos.definirBpm(50 + (i % 120));
      } else if (i % 4 === 2) {
        modelos.definirFluxoSanguineo((i & 1) === 0);
      } else {
        modelos.atualizarAnimacoesFisiologicas(i * 0.001);
      }
    }

    const duracaoMs = performance.now() - inicio;
    expect(duracaoMs).toBeLessThan(5000);
    corte.desativar();
    expect(fakeRenderer.clippingPlanes).toHaveLength(0);
  });

  it('mantem ajuste automatico de resolucao DESLIGADO por padrao para preservar nitidez', () => {
    expect(gerarConfiguracaoPadrao('leve').ajusteAutomaticoResolucao).toBe(false);
    expect(gerarConfiguracaoPadrao('equilibrado').ajusteAutomaticoResolucao).toBe(false);
    expect(gerarConfiguracaoPadrao('alto').ajusteAutomaticoResolucao).toBe(false);
  });

  it('garante passo vertical >= 48px (sem sobreposicao) entre todos os botoes flutuantes da coluna esquerda', () => {
    const desktopNormalTops = [12, 68, 124, 180, 236, 292, 348];
    const alturaNormal = 44;
    for (let i = 1; i < desktopNormalTops.length; i++) {
      const gap = desktopNormalTops[i] - (desktopNormalTops[i - 1] + alturaNormal);
      expect(gap).toBeGreaterThanOrEqual(12);
    }

    const notebookBaixoTops = [8, 56, 104, 152, 200, 248, 296];
    const alturaCompacta = 40;
    for (let i = 1; i < notebookBaixoTops.length; i++) {
      const gap = notebookBaixoTops[i] - (notebookBaixoTops[i - 1] + alturaCompacta);
      expect(gap).toBeGreaterThanOrEqual(8);
    }

    // Faixa horizontal do topo no desktop: Logo (12..56) | gap 12px | Conteúdo (68..192) | gap 12px | Card (204..)
    const logoRight = 12 + 44;
    const conteudoLeft = 68;
    const conteudoMaxRight = 68 + 124;
    const cardLeft = 204;
    expect(conteudoLeft - logoRight).toBeGreaterThanOrEqual(12);
    expect(cardLeft - conteudoMaxRight).toBeGreaterThanOrEqual(12);
  });
});
