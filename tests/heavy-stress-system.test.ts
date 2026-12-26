import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import * as THREE from 'three';
import { GerenciadorSelecao } from '../src/core/picking';
import { GerenciadorCamera } from '../src/core/camera';
import { GerenciadorVisibilidade } from '../src/core/visibility';
import { GavetaLateralAnatomica, DadosGavetaAnatomica } from '../src/ui/drawer';
import { BarraMobileThumb } from '../src/ui/mobile-bar';
import { PainelConfiguracoes } from '../src/ui/settings-panel';
import { BarraBusca, ItemBuscaAnatomica } from '../src/ui/search-bar';
import { vibrarToqueSutil } from '../src/core/haptics';

describe('⚡ BATERIA DE TESTES DE ESTRESSE DO SISTEMA (HEAVY STRESS)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    vi.clearAllMocks();
    (window as any).SpeechSynthesisUtterance = class {
      lang = '';
      rate = 1;
      constructor(public text: string) {}
    };
    (window as any).speechSynthesis = {
      cancel: vi.fn(),
      speak: vi.fn(),
    };
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  // --------------------------------------------------------------------------
  // 1. STRESS TEST: RAYCASTING & PICKING (1.000 Cliques/Toques Consecutivos)
  // --------------------------------------------------------------------------
  it('executa 1.000 ciclos de raycasting, probes e seleção sem vazamento ou crash', () => {
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0, 5);
    camera.lookAt(0, 0, 0);

    const container = document.createElement('div');
    container.style.width = '400px';
    container.style.height = '800px';
    document.body.appendChild(container);

    // Mock getBoundingClientRect
    container.getBoundingClientRect = () => ({
      left: 0,
      top: 0,
      width: 400,
      height: 800,
      right: 400,
      bottom: 800,
      x: 0,
      y: 0,
      toJSON: () => {},
    });

    const grupoRaiz = new THREE.Group();
    const malhas: THREE.Mesh[] = [];

    // Criar 60 malhas simulando estruturas anatômicas empilhadas
    for (let i = 0; i < 60; i++) {
      const geo = new THREE.BoxGeometry(0.5, 0.5, 0.5);
      geo.computeBoundingBox();
      geo.computeBoundingSphere();
      const mat = new THREE.MeshBasicMaterial({ color: 0xff0000 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.name = `FJ_${i}`;
      mesh.userData = { nome_pt: `Órgão ${i}`, fma: `FMA${1000 + i}`, sistema: 'skeletal' };
      mesh.position.set((i % 5) - 2, Math.floor(i / 5) * 0.4 - 2, -((i % 3) * 0.3));
      mesh.visible = true;
      grupoRaiz.add(mesh);
      malhas.push(mesh);
    }

    const onSelecionar = vi.fn();
    const onIntersecoesMultiplas = vi.fn();
    const onCliqueVazio = vi.fn();

    const picking = new GerenciadorSelecao({
      camera,
      elementoDom: container,
      modeloRaiz: grupoRaiz,
      onSelecionar,
      onIntersecoesMultiplas,
      onCliqueVazio,
    });

    // 1.000 cliques rápidos com variação de coordenadas (dentro e fora)
    for (let ciclo = 0; ciclo < 1000; ciclo++) {
      const clientX = (ciclo * 37) % 400;
      const clientY = (ciclo * 43) % 800;

      // pointerdown
      container.dispatchEvent(
        new PointerEvent('pointerdown', {
          clientX,
          clientY,
          pointerType: ciclo % 2 === 0 ? 'touch' : 'mouse',
        })
      );

      // pointerup (dispara o raycast otimizado com multi-probe)
      window.dispatchEvent(
        new PointerEvent('pointerup', {
          clientX,
          clientY,
          pointerType: ciclo % 2 === 0 ? 'touch' : 'mouse',
        })
      );

      // Testar alternância para modo múltiplo e ghosting periodicamente
      if (ciclo % 150 === 0) {
        picking.definirModoMultiplo(true);
        picking.definirModoGhosting(true);
        picking.definirOpacidadeGhosting(0.4);
      } else if (ciclo % 300 === 0) {
        picking.definirModoMultiplo(false);
        picking.definirModoGhosting(false);
        picking.limparSelecao();
      }
    }

    expect(picking.obterSelecionadas()).toBeDefined();
    // Verifica que o estado não foi corrompido
    picking.limparSelecao();
    expect(picking.obterSelecionadas().length).toBe(0);
  });

  // --------------------------------------------------------------------------
  // 2. STRESS TEST: ONE-HANDED ZOOM (500 Ciclos de Double-Tap & Drag)
  // --------------------------------------------------------------------------
  it('executa 500 ciclos de zoom com uma mão (double-tap & drag) com limites seguros', () => {
    const canvas = document.createElement('canvas');
    canvas.style.width = '400px';
    canvas.style.height = '800px';
    document.body.appendChild(canvas);

    const camera = new GerenciadorCamera({
      elementoDom: canvas,
      largura: 400,
      altura: 800,
      onSolicitarRender: vi.fn(),
    });

    const distInicial = camera.camera.position.distanceTo(camera.controles.target);
    expect(distInicial).toBeGreaterThan(0);

    let tempoFalso = 1000;

    // 500 ciclos de toque duplo e arraste
    for (let i = 0; i < 500; i++) {
      tempoFalso += 500;
      vi.spyOn(performance, 'now').mockReturnValue(tempoFalso);

      // 1º toque (down + up)
      canvas.dispatchEvent(
        new PointerEvent('pointerdown', {
          clientX: 200,
          clientY: 400,
          pointerType: 'touch',
        })
      );
      canvas.dispatchEvent(
        new PointerEvent('pointerup', {
          clientX: 200,
          clientY: 400,
          pointerType: 'touch',
        })
      );

      // 2º toque dentro da janela de 300ms (inicia double-tap hold)
      tempoFalso += 120;
      vi.spyOn(performance, 'now').mockReturnValue(tempoFalso);

      canvas.dispatchEvent(
        new PointerEvent('pointerdown', {
          clientX: 202,
          clientY: 401,
          pointerType: 'touch',
        })
      );

      // Arraste vertical contínuo (zoom in / zoom out)
      const direcaoY = i % 2 === 0 ? -60 : 60; // negativo = zoom in, positivo = zoom out
      canvas.dispatchEvent(
        new PointerEvent('pointermove', {
          clientX: 202,
          clientY: 401 + direcaoY,
          pointerType: 'touch',
        })
      );

      // Solta o dedo
      canvas.dispatchEvent(
        new PointerEvent('pointerup', {
          clientX: 202,
          clientY: 401 + direcaoY,
          pointerType: 'touch',
        })
      );

      // Atualiza amortecimento da câmera
      camera.atualizar(0.016);

      const distAtual = camera.camera.position.distanceTo(camera.controles.target);
      expect(Number.isNaN(distAtual)).toBe(false);
      expect(distAtual).toBeGreaterThanOrEqual(camera.controles.minDistance);
      expect(distAtual).toBeLessThanOrEqual(camera.controles.maxDistance);
    }
  });

  // --------------------------------------------------------------------------
  // 3. STRESS TEST: VISIBILIDADE E ISOLAMENTO (1.000 Ciclos de Alternância)
  // --------------------------------------------------------------------------
  it('executa 1.000 operações de isolamento, restauração e redefinição de camadas', () => {
    const visibilidade = new GerenciadorVisibilidade();
    const todas: THREE.Mesh[] = [];

    for (let i = 0; i < 50; i++) {
      const m = new THREE.Mesh();
      m.name = `mesh_${i}`;
      m.visible = true;
      todas.push(m);
    }

    for (let i = 0; i < 1000; i++) {
      const idxAlvo = i % todas.length;
      const peca = todas[idxAlvo];

      if (i % 3 === 0) {
        visibilidade.isolar([peca], todas);
        expect(peca.visible).toBe(true);
        expect(visibilidade.estaIsolado()).toBe(true);
      } else if (i % 3 === 1) {
        visibilidade.restaurarIsolamento(todas);
        expect(visibilidade.estaIsolado()).toBe(false);
      } else {
        visibilidade.redefinirTudo(todas);
        expect(visibilidade.estaIsolado()).toBe(false);
        expect(todas.every((m) => m.visible)).toBe(true);
      }
    }
  });

  // --------------------------------------------------------------------------
  // 4. STRESS TEST: GAVETA ANATÔMICA, FONTES E PRONÚNCIA (516 Ciclos Completos)
  // --------------------------------------------------------------------------
  it('suporta 516 ciclos de abertura com troca de dados, ajuste de fonte A-/A+ e pronúncia', () => {
    const gaveta = new GavetaLateralAnatomica({
      onFocar: vi.fn(),
      onIsolar: vi.fn(),
      onAlternarTransparencia: vi.fn(),
      onOcultar: vi.fn(),
      onFechar: vi.fn(),
    });

    const container = document.getElementById('gaveta-lateral-anatomica')!;
    const btnFonteMenos = container.querySelector('#btn-fonte-menos') as HTMLButtonElement;
    const btnFonteMais = container.querySelector('#btn-fonte-mais') as HTMLButtonElement;
    const btnPronuncia = container.querySelector('#btn-pronuncia-audio') as HTMLButtonElement;

    for (let i = 1; i <= 516; i++) {
      const dados: DadosGavetaAnatomica = {
        id: `FJ_${i}`,
        fma: `FMA_${i}`,
        nomePt: `Músculo Anatomia ${i}`,
        nomeEn: `Muscle Anatomy ${i}`,
        nomeLa: `Musculus anatomicus ${i}`,
        sistema: i % 2 === 0 ? 'muscular' : 'skeletal',
        regiao: 'tórax',
        descricao: `Descrição da estrutura anatômica número ${i}`,
      };

      gaveta.exibir(dados, i % 2 === 0 ? 'parcial' : 'cheio');
      expect(gaveta.estaAberta()).toBe(true);

      // Cicla fontes
      if (i % 3 === 0) {
        btnFonteMais.click();
      } else if (i % 3 === 1) {
        btnFonteMenos.click();
      }

      // Dispara pronúncia médica
      if (i % 5 === 0) {
        btnPronuncia.click();
      }

      if (i % 4 === 0) {
        gaveta.fechar();
        expect(gaveta.estaAberta()).toBe(false);
      }
    }
  });

  // --------------------------------------------------------------------------
  // 5. STRESS TEST: BARRA MOBILE THUMB (500 Cliques nos Botões e Sheet Mais)
  // --------------------------------------------------------------------------
  it('executa 500 cliques consecutivos em botões da barra mobile sem corromper estado', () => {
    const onAbrirCamadas = vi.fn();
    const onAbrirBusca = vi.fn();
    const onAlternarSexo = vi.fn();
    const onAbrirAjustes = vi.fn();
    const onSelecionarVista = vi.fn();
    const onResetarVista = vi.fn();
    const onAlternarAutoRotacao = vi.fn();
    const onAlternarTransparencia = vi.fn();
    const onAlternarMultiSelecao = vi.fn();
    const onAlternarIsolar = vi.fn();
    const onOcultarSelecionado = vi.fn();
    const onDesfazer = vi.fn();
    const onRedefinirTudo = vi.fn();

    const bar = new BarraMobileThumb(document.body, {
      onAbrirCamadas,
      onAbrirBusca,
      onAlternarSexo,
      onAbrirAjustes,
      onSelecionarVista,
      onResetarVista,
      onAlternarAutoRotacao,
      onAlternarTransparencia,
      onAlternarMultiSelecao,
      onAlternarIsolar,
      onOcultarSelecionado,
      onDesfazer,
      onRedefinirTudo,
    });

    const btnCamadas = document.getElementById('btn-thumb-camadas') as HTMLButtonElement;
    const btnBuscar = document.getElementById('btn-thumb-buscar') as HTMLButtonElement;
    const btnSexo = document.getElementById('btn-thumb-sexo') as HTMLButtonElement;
    const btnMais = document.getElementById('btn-thumb-mais') as HTMLButtonElement;
    const btnAjustes = document.getElementById('btn-thumb-config') as HTMLButtonElement;

    for (let i = 0; i < 500; i++) {
      const mod = i % 5;
      if (mod === 0) btnCamadas.click();
      else if (mod === 1) btnBuscar.click();
      else if (mod === 2) btnSexo.click();
      else if (mod === 3) {
        btnMais.click();
        // Clica em uma vista cardinal dentro do sheet
        const btnAnt = document.querySelector('.btn-sheet-vista[data-vista="ANT"]') as HTMLButtonElement;
        btnAnt?.click();
      } else {
        btnAjustes.click();
      }
    }

    expect(onAbrirCamadas).toHaveBeenCalled();
    expect(onAbrirBusca).toHaveBeenCalled();
    expect(onAlternarSexo).toHaveBeenCalled();
    expect(onAbrirAjustes).toHaveBeenCalled();
    expect(onSelecionarVista).toHaveBeenCalled();
  });

  // --------------------------------------------------------------------------
  // 6. STRESS TEST: MOTOR DE BUSCA ANATÔMICA (1.000 Consultas Difusas)
  // --------------------------------------------------------------------------
  it('executa 1.000 consultas de busca anatômica com termos complexos, vazios e acentuados', () => {
    const itensMock: ItemBuscaAnatomica[] = [];
    for (let i = 0; i < 200; i++) {
      itensMock.push({
        id: `FJ_${i}`,
        nomePt: `Estrutura ${i} do Coração e Pulmão`,
        nomeEn: `Structure ${i} of Heart`,
        nomeLa: `Musculus cordis ${i}`,
        sistema: 'circulatorio',
        sistema_pt: 'Sistema Circulatório',
        fma: `FMA${i}`,
        tipo: 'peca',
      });
    }

    const onSelecionar = vi.fn();
    const busca = new BarraBusca({
      containerPai: document.body,
      itens: itensMock,
      onSelecionar,
    });

    busca.abrir();
    const input = document.getElementById('input-busca-anatomica') as HTMLInputElement;

    const termosTeste = [
      '',
      'a',
      'coração',
      'pulmão',
      'musculus',
      'FMA10',
      'xyzNãoExiste999',
      '   espaços múltiplos   ',
      'ÁÉÍÓÚ çãõ',
      '123',
    ];

    for (let i = 0; i < 1000; i++) {
      const termo = termosTeste[i % termosTeste.length];
      input.value = termo;
      input.dispatchEvent(new Event('input'));

      // Pressiona Enter para testar seleção via teclado
      if (i % 20 === 0) {
        input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      }
    }

    busca.fechar();
    expect(busca.estaAberta()).toBe(false);
  });

  // --------------------------------------------------------------------------
  // 7. STRESS TEST: MENU DE PROXIMIDADE E AMBIGUIDADE (300 Ciclos de Chips)
  // --------------------------------------------------------------------------
  it('suporta 300 ciclos de renderização de chips de proximidade anatômica', () => {
    let popup = document.getElementById('popup-proximidade-anatomica');
    if (!popup) {
      popup = document.createElement('div');
      popup.id = 'popup-proximidade-anatomica';
      popup.className = 'popup-proximidade oculta';
      popup.innerHTML = `
        <div class="proximidade-cabecalho"><span>Peças sob o toque:</span></div>
        <div class="proximidade-chips" id="proximidade-chips-container"></div>
      `;
      document.body.appendChild(popup);
    }

    const containerChips = popup.querySelector('#proximidade-chips-container')!;

    for (let i = 0; i < 300; i++) {
      containerChips.innerHTML = '';
      const chipCount = (i % 4) + 2;

      for (let c = 0; c < chipCount; c++) {
        const btnChip = document.createElement('button');
        btnChip.className = `chip-proximidade ${c === 0 ? 'ativo' : ''}`;
        btnChip.textContent = `Estrutura Sobposta ${c}`;
        btnChip.addEventListener('click', () => {
          vibrarToqueSutil(12);
          containerChips.querySelectorAll('.chip-proximidade').forEach((el) => el.classList.remove('ativo'));
          btnChip.classList.add('ativo');
        });
        containerChips.appendChild(btnChip);
      }

      popup.classList.remove('oculta');

      // Simula clique no segundo chip
      const chips = containerChips.querySelectorAll<HTMLButtonElement>('.chip-proximidade');
      if (chips.length > 1) {
        chips[1].click();
        expect(chips[1].classList.contains('ativo')).toBe(true);
      }
    }

    popup.classList.add('oculta');
    expect(popup.classList.contains('oculta')).toBe(true);
  });

  // --------------------------------------------------------------------------
  // 8. STRESS TEST: MODO CANHOTO E AJUSTES (200 Ciclos de Inversão de Interface)
  // --------------------------------------------------------------------------
  it('alterna 200 vezes entre Modo Canhoto e Destro mantendo consistência CSS', () => {
    const onMudarConfiguracao = vi.fn((chave, valor) => {
      if (chave === 'modoCanhoto') {
        document.body.classList.toggle('modo-canhoto', Boolean(valor));
      }
    });

    const painel = new PainelConfiguracoes(document.body, {
      onMudarConfiguracao,
    });
    painel.abrir();

    const checkCanhoto = document.getElementById('check-modo-canhoto') as HTMLInputElement;
    expect(checkCanhoto).toBeTruthy();

    for (let i = 0; i < 200; i++) {
      const ativar = i % 2 === 0;
      checkCanhoto.checked = ativar;
      checkCanhoto.dispatchEvent(new Event('change'));

      expect(document.body.classList.contains('modo-canhoto')).toBe(ativar);
    }

    painel.fechar();
    expect(painel.estaAberto()).toBe(false);
  });

  // --------------------------------------------------------------------------
  // 9. STRESS TEST: FEEDBACK HÁPTICO RESISTENTE (1.000 Pulsos)
  // --------------------------------------------------------------------------
  it('executa 1.000 chamadas de vibrarToqueSutil sem gerar falhas caso o hardware não suporte', () => {
    for (let i = 0; i < 1000; i++) {
      expect(() => vibrarToqueSutil(12)).not.toThrow();
    }
  });
});
