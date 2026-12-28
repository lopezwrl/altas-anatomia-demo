// ============================================================================
// tests/extreme-everything-stress.test.ts
// Bateria de Estresse Excessivo: ativa tudo junto, ativa 1 por vez, todas as
// 14 camadas, foco de perto em órgãos, todas as vistas, transparência/Raio-X,
// isolar, ocultar (sumir), desfazer, plano de corte, mobile bar, gaveta e abas.
// ============================================================================

import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as THREE from 'three';
import { GerenciadorVisibilidade } from '../src/core/visibility';
import { GerenciadorSelecao } from '../src/core/picking';
import { GerenciadorCamera, TipoVistaAnatomica } from '../src/core/camera';
import { GerenciadorCorteAnatomico, PlanoCorteAnatomico } from '../src/core/clipping';
import { BarraMobileThumb } from '../src/ui/mobile-bar';
import { GavetaLateralAnatomica } from '../src/ui/drawer';
import { PainelConfiguracoes } from '../src/ui/settings-panel';

const SISTEMAS_14 = [
  'skeletal',
  'muscular',
  'cardiac',
  'arterial',
  'venous',
  'respiratory',
  'nervous',
  'digestive',
  'urinary',
  'endocrine',
  'lymphatic',
  'sensory',
  'connective',
  'reproductive',
];

function criarCorpoSintetico14Camadas(): {
  raiz: THREE.Group;
  gruposPorSistema: Map<string, THREE.Group>;
  todasMalhas: THREE.Mesh[];
} {
  const raiz = new THREE.Group();
  const gruposPorSistema = new Map<string, THREE.Group>();
  const todasMalhas: THREE.Mesh[] = [];

  SISTEMAS_14.forEach((sistema, idxSistema) => {
    const grupo = new THREE.Group();
    grupo.name = `sistema_${sistema}`;

    for (let i = 0; i < 10; i++) {
      const geo = new THREE.BoxGeometry(0.12, 0.12, 0.12);
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color().setHSL((idxSistema * 25) / 360, 0.5, 0.5),
      });
      const malha = new THREE.Mesh(geo, mat);
      malha.name = `FMA_${idxSistema}_${i}`;
      malha.position.set((i - 5) * 0.08, idxSistema * 0.11, (i % 3) * 0.05);
      malha.userData.sistema = sistema;
      malha.userData.materialOriginal = mat;
      malha.userData._materialOriginal = mat;
      malha.updateMatrixWorld(true);
      grupo.add(malha);
      todasMalhas.push(malha);
    }

    raiz.add(grupo);
    gruposPorSistema.set(sistema, grupo);
  });

  raiz.updateMatrixWorld(true);
  return { raiz, gruposPorSistema, todasMalhas };
}

function criarCanvasFake(): HTMLElement {
  const el = document.createElement('div');
  Object.defineProperty(el, 'clientWidth', { value: 390, configurable: true });
  Object.defineProperty(el, 'clientHeight', { value: 844, configurable: true });
  el.getBoundingClientRect = () =>
    ({
      left: 0,
      top: 0,
      right: 390,
      bottom: 844,
      width: 390,
      height: 844,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }) as DOMRect;
  return el;
}

describe('Bateria de Estresse Excessivo — Tudo Ligado, Tudo Desligado, 1 por Vez e Mobile', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    document.body.className = '';
    localStorage.clear();
  });

  it('ativa todas as 14 camadas juntas, desativa todas e alterna só 1 por vez em 5 rodadas (70 trocas)', () => {
    const { gruposPorSistema, todasMalhas } = criarCorpoSintetico14Camadas();

    for (let rodada = 0; rodada < 5; rodada++) {
      // 1. Ativa todas de uma vez
      gruposPorSistema.forEach((g) => {
        g.visible = true;
      });
      expect(todasMalhas.every((m) => m.parent?.visible === true)).toBe(true);

      // 2. Desativa todas de uma vez
      gruposPorSistema.forEach((g) => {
        g.visible = false;
      });
      expect(todasMalhas.every((m) => m.parent?.visible === false)).toBe(true);

      // 3. Ativa apenas 1 camada por vez (todas as 14)
      for (const sistemaAlvo of SISTEMAS_14) {
        gruposPorSistema.forEach((g, nome) => {
          g.visible = nome === sistemaAlvo;
        });

        const visiveis = todasMalhas.filter((m) => m.parent?.visible);
        expect(visiveis.length).toBe(10);
        expect(visiveis.every((m) => m.userData.sistema === sistemaAlvo)).toBe(true);
      }
    }
  });

  it('foca órgãos de perto e percorre todas as vistas anatômicas em rajada sem NaN ou travamento', () => {
    const { raiz, todasMalhas } = criarCorpoSintetico14Camadas();
    const canvas = criarCanvasFake();
    const cam = new GerenciadorCamera({
      largura: 390,
      altura: 844,
      elementoDom: canvas,
    });

    const vistas: TipoVistaAnatomica[] = [
      'anterior',
      'posterior',
      'lateral-esquerda',
      'lateral-direita',
      'superior',
      'inferior',
      'corpo-inteiro',
    ];

    for (let ciclo = 0; ciclo < 15; ciclo++) {
      for (const vista of vistas) {
        cam.definirVistaAnatomica(vista, raiz);
        cam.atualizar(0.016);
        expect(Number.isFinite(cam.camera.position.x)).toBe(true);
        expect(Number.isFinite(cam.camera.position.y)).toBe(true);
        expect(Number.isFinite(cam.camera.position.z)).toBe(true);
        expect(Number.isFinite(cam.controles.target.x)).toBe(true);
        expect(Number.isFinite(cam.controles.target.y)).toBe(true);
        expect(Number.isFinite(cam.controles.target.z)).toBe(true);
      }

      // Foca órgão de perto (coração, pulmão, rim, cérebro, etc.)
      const orgao = todasMalhas[(ciclo * 9) % todasMalhas.length];
      cam.focarMalha(orgao, 0.25);
      cam.definirAlvoOrbital(orgao, 0.2);
      cam.enquadrarMalhas([orgao, todasMalhas[(ciclo * 9 + 1) % todasMalhas.length]], 0.2);

      for (let f = 0; f < 10; f++) {
        cam.atualizar(0.016);
      }
      expect(Number.isNaN(cam.camera.position.length())).toBe(false);
    }

    // Auto-rotação liga/desliga + redimensionamento mobile <-> desktop
    cam.definirAutoRotacao(true);
    expect(cam.estaAutoRotacao()).toBe(true);
    cam.redimensionar(1440, 900);
    cam.atualizar(0.016);
    cam.redimensionar(360, 800);
    cam.definirAutoRotacao(false);
    expect(cam.estaAutoRotacao()).toBe(false);
    expect(Number.isFinite(cam.camera.position.z)).toBe(true);
  });

  it('estressa transparecer (Raio-X), isolar, ocultar (sumir), desfazer e redefinir tudo em 150 ciclos', () => {
    const { raiz, todasMalhas } = criarCorpoSintetico14Camadas();
    const vis = new GerenciadorVisibilidade();
    const canvas = criarCanvasFake();
    const selecao = new GerenciadorSelecao({
      camera: new THREE.PerspectiveCamera(),
      elementoDom: canvas,
      modeloRaiz: raiz,
      onSelecionar: vi.fn(),
    });

    for (let i = 0; i < 150; i++) {
      const alvo = todasMalhas[i % todasMalhas.length];
      const vizinho = todasMalhas[(i + 7) % todasMalhas.length];

      // Seleciona e valida destaque azul ciano unificado
      selecao.selecionarMalha(alvo);
      expect(selecao.temSelecao()).toBe(true);
      const matDestaque = alvo.material as THREE.MeshStandardMaterial;
      expect(matDestaque.color.getHex()).toBe(0x38bdf8);
      expect(matDestaque.emissive.getHex()).toBe(0x00d2ff);

      // Isola o órgão
      vis.isolar([alvo], todasMalhas);
      expect(vis.estaIsolado()).toBe(true);
      expect(alvo.visible).toBe(true);
      expect(vizinho.visible).toBe(false);

      // Restaura isolamento
      vis.restaurarIsolamento(todasMalhas);
      expect(vis.estaIsolado()).toBe(false);
      expect(vizinho.visible).toBe(true);

      // Transparece (Raio-X na peça + ghosting global variando opacidade)
      const op = 0.1 + ((i % 9) * 0.1);
      vis.definirTransparencia([alvo, vizinho], op);
      expect(vis.ehTransparente(alvo)).toBe(true);
      selecao.definirModoGhosting(true);
      selecao.definirOpacidadeGhosting(0.25);

      // Oculta (sumir) 2 peças
      vis.ocultar([alvo, vizinho]);
      expect(alvo.visible).toBe(false);
      expect(vizinho.visible).toBe(false);
      expect(vis.obterPecasOcultas(todasMalhas).length).toBeGreaterThanOrEqual(2);

      // Desativa ghosting, remove transparência e redefini tudo
      selecao.definirModoGhosting(false);
      selecao.limparSelecao();
      vis.removerTransparencia([alvo, vizinho]);
      vis.redefinirTudo(todasMalhas);

      expect(alvo.visible).toBe(true);
      expect(vizinho.visible).toBe(true);
      expect(vis.obterPecasOcultas(todasMalhas).length).toBe(0);
      expect(vis.obterPecasTransparentes().length).toBe(0);
    }
  });

  it('estressa Plano de Corte Transversal (axial, sagital, coronal, inversão e 100 posições)', () => {
    const rendererFake = {
      localClippingEnabled: false,
      clippingPlanes: [] as THREE.Plane[],
    } as unknown as THREE.WebGLRenderer;

    const corte = new GerenciadorCorteAnatomico(rendererFake);
    const planos: PlanoCorteAnatomico[] = ['axial', 'sagital', 'coronal', 'nenhum'];

    for (let i = 0; i < 100; i++) {
      const plano = planos[i % planos.length];
      corte.definirPlano(plano);
      corte.definirPorcentagem(i);
      if (i % 3 === 0) corte.alternarInversao();

      const estado = corte.obterEstado();
      expect(Number.isFinite(estado.porcentagem)).toBe(true);
      if (plano === 'nenhum') {
        expect(rendererFake.clippingPlanes.length).toBe(0);
      } else {
        expect(rendererFake.clippingPlanes.length).toBe(1);
        expect(Number.isFinite(rendererFake.clippingPlanes[0].constant)).toBe(true);
      }
    }

    corte.desativar();
    expect(corte.obterEstado().plano).toBe('nenhum');
    expect(rendererFake.clippingPlanes.length).toBe(0);
  });

  it('caos completo Mobile + Gaveta + 3 Abas de Configurações (ativar e desativar tudo 50x)', () => {
    Object.defineProperty(window, 'innerWidth', { value: 375, configurable: true });

    let cliquesCamadas = 0;
    let cliquesIsolar = 0;
    let cliquesTransp = 0;
    let cliquesOcultar = 0;
    let cliquesRedefinir = 0;
    let cliquesBatimento = 0;
    let cliquesFluxo = 0;
    let cliquesCorte = 0;

    const barraMobile = new BarraMobileThumb(document.body, {
      onAbrirCamadas: () => { cliquesCamadas++; },
      onAbrirBusca: vi.fn(),
      onAlternarSexo: vi.fn(),
      onAbrirAjustes: vi.fn(),
      onSelecionarVista: vi.fn(),
      onResetarVista: vi.fn(),
      onAlternarAutoRotacao: vi.fn(),
      onAlternarTransparencia: () => { cliquesTransp++; },
      onMudarOpacidade: vi.fn(),
      onCentralizar: vi.fn(),
      onAlternarIsolar: () => { cliquesIsolar++; },
      onAlternarSelecaoMultipla: vi.fn(),
      onOcultarPecas: () => { cliquesOcultar++; },
      onDesfazer: vi.fn(),
      onRedefinir: () => { cliquesRedefinir++; },
      onAbrirBiomecanica: vi.fn(),
      onAbrirPrevia360: vi.fn(),
      onAlternarBatimento: () => { cliquesBatimento++; },
      onAlternarFluxo: () => { cliquesFluxo++; },
      onMudarPlanoCorte: () => { cliquesCorte++; },
      onMudarPosicaoCorte: vi.fn(),
      onInverterCorte: vi.fn(),
      onAbrirQuiz3D: vi.fn(),
      onAbrirCaderno: vi.fn(),
    });

    const gaveta = new GavetaLateralAnatomica({
      onFocar: vi.fn(),
      onIsolar: vi.fn(),
      onDesfazer: vi.fn(),
      onAlternarTransparencia: vi.fn(),
      onOcultar: vi.fn(),
      onFechar: vi.fn(),
    });

    const painelConfig = new PainelConfiguracoes(document.body, {
      onMudarConfig: vi.fn(),
      onResetarTudo: vi.fn(),
      onCalibrarDispositivo: vi.fn(),
    });

    const btnCamadas = document.getElementById('btn-thumb-camadas') as HTMLButtonElement;
    const btnMais = document.getElementById('btn-thumb-mais') as HTMLButtonElement;
    const btnIsolar = document.getElementById('btn-sheet-isolar') as HTMLButtonElement;
    const btnTransp = document.getElementById('btn-sheet-transparencia') as HTMLButtonElement;
    const btnOcultar = document.getElementById('btn-sheet-ocultar') as HTMLButtonElement;
    const btnRedefinir = document.getElementById('btn-sheet-redefinir') as HTMLButtonElement;
    const btnBatimento = document.getElementById('btn-sheet-batimento') as HTMLButtonElement;
    const btnFluxo = document.getElementById('btn-sheet-fluxo') as HTMLButtonElement;
    const btnCorteAxial = document.querySelector<HTMLButtonElement>('[data-corte-plano="axial"]');
    const abasConfig = Array.from(document.querySelectorAll<HTMLButtonElement>('.btn-config-aba'));

    expect(btnCamadas).toBeTruthy();
    expect(btnMais).toBeTruthy();
    expect(abasConfig.length).toBe(3);

    for (let i = 0; i < 50; i++) {
      btnCamadas.click();
      btnMais.click(); // abre sheet
      btnIsolar?.click();
      btnTransp?.click();
      btnOcultar?.click();
      btnBatimento?.click();
      btnFluxo?.click();
      btnCorteAxial?.click();
      btnRedefinir?.click();
      btnMais.click(); // fecha sheet

      // Alterna todas as 3 abas de configurações
      painelConfig.abrir();
      abasConfig[i % 3].click();
      expect(abasConfig[i % 3].classList.contains('ativo')).toBe(true);
      painelConfig.fechar();

      // Abre gaveta mobile (parcial -> cheio -> fechado) e valida body.gaveta-mobile-aberta
      gaveta.exibir({
        id: `FMA_TEST_${i}`,
        fma: `FMA_${i}`,
        nomePt: 'Coração',
        nomeEn: 'Heart',
        sistema: 'cardiac',
        regiao: 'Tórax',
        descricao: 'Órgão muscular oco central do sistema cardiovascular.',
        funcoes: 'Bombeamento de sangue arterial e venoso.',
      });
      expect(document.body.classList.contains('gaveta-mobile-aberta')).toBe(true);
      gaveta.definirAltura('cheio');
      expect(document.body.classList.contains('gaveta-mobile-aberta')).toBe(true);
      gaveta.fechar();
      expect(document.body.classList.contains('gaveta-mobile-aberta')).toBe(false);
    }

    expect(cliquesCamadas).toBe(50);
    expect(cliquesIsolar).toBe(50);
    expect(cliquesTransp).toBe(50);
    expect(cliquesOcultar).toBe(50);
    expect(cliquesRedefinir).toBe(50);
    expect(cliquesBatimento).toBe(50);
    expect(cliquesFluxo).toBe(50);
    if (btnCorteAxial) expect(cliquesCorte).toBe(50);

    // Garante fechamento limpo do sheet mobile
    document.getElementById('btn-sheet-mais-fechar')?.click();
    expect(barraMobile).toBeTruthy();
  });
});
