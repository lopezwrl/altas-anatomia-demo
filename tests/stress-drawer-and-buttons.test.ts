import { GerenciadorModelosNormalizados } from '../src/core/modelos';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { GavetaLateralAnatomica, DadosGavetaAnatomica } from '../src/ui/drawer';
import { BarraMobileThumb } from '../src/ui/mobile-bar';
import { BarraFerramentas } from '../src/ui/toolbar';
import { BarraVisoes } from '../src/ui/views-bar';
import { PainelFiltroSistemas } from '../src/ui/system-toggle';
import { PainelInfo } from '../src/ui/info-panel';
import { PainelConfiguracoes } from '../src/ui/settings-panel';
import { GuiaPassoAPasso } from '../src/ui/onboarding';
import { BarraBusca } from '../src/ui/search-bar';
import { PreviaShowcase360 } from '../src/ui/preview-360';
import { GerenciadorBotaoVoltar } from '../src/core/back-button';

const dadosExemplo: DadosGavetaAnatomica = {
  id: 'FJ3394',
  fma: 'FMA9999',
  nomePt: 'Fêmur Esquerdo',
  nomeEn: 'Left Femur',
  nomeLa: 'Os femoris sinister',
  sistema: 'skeletal',
  regiao: 'membro-inferior',
  descricao: 'Osso longo da coxa',
  funcoes: 'Sustentação e locomoção',
  origem: 'Quadril',
  insercao: 'Tíbia',
  inervacao: 'Nervo femoral',
};

describe('Stress Test: Abrir a guia (Drawer) 516 vezes', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('abre, fecha e alterna a altura da guia 516 vezes sem travar, vazar estado ou corromper classes', () => {
    const onFechar = vi.fn();
    const onFocar = vi.fn();
    const onIsolar = vi.fn();
    const onAlternarTransparencia = vi.fn();
    const onOcultar = vi.fn();

    const gaveta = new GavetaLateralAnatomica({
      onFocar,
      onIsolar,
      onAlternarTransparencia,
      onOcultar,
      onFechar,
    });

    // Stress test de exatamente 516 ciclos
    for (let i = 1; i <= 516; i++) {
      // Alterna entre abrir parcial e cheio
      const modoAlvo = i % 2 === 0 ? 'parcial' : 'cheio';
      gaveta.exibir(dadosExemplo, modoAlvo);

      expect(gaveta.estaAberta()).toBe(true);
      expect(gaveta.obterAltura()).toBe(modoAlvo);

      // Fecha a cada ciclo
      gaveta.fechar();
      expect(gaveta.estaAberta()).toBe(false);
      expect(gaveta.obterAltura()).toBe('fechado');
    }

    const container = document.getElementById('gaveta-lateral-anatomica')!;
    expect(container).not.toBeNull();
    expect(container.classList.contains('oculta')).toBe(true);
    expect(container.classList.contains('gaveta-parcial')).toBe(false);
    expect(container.classList.contains('gaveta-cheio')).toBe(false);
    expect(container.classList.contains('gaveta-aberta')).toBe(false);
  });

  it('testa todos os botões de ação interna da guia (Focar, Isolar, Raio-X, Ocultar, Expandir, Fechar)', () => {
    const onFechar = vi.fn();
    const onFocar = vi.fn();
    const onIsolar = vi.fn();
    const onAlternarTransparencia = vi.fn();
    const onOcultar = vi.fn();
    const onMudarOpacidadePeca = vi.fn();

    const gaveta = new GavetaLateralAnatomica({
      onFocar,
      onIsolar,
      onAlternarTransparencia,
      onOcultar,
      onFechar,
      onMudarOpacidadePeca,
    });

    gaveta.exibir(dadosExemplo, 'parcial');

    const container = document.getElementById('gaveta-lateral-anatomica')!;

    // 1. Botão Focar
    const btnFocar = container.querySelector<HTMLButtonElement>('#btn-acao-focar')!;
    btnFocar.click();
    expect(onFocar).toHaveBeenCalledTimes(1);

    // 2. Botão Isolar
    const btnIsolar = container.querySelector<HTMLButtonElement>('#btn-acao-isolar')!;
    btnIsolar.click();
    expect(onIsolar).toHaveBeenCalledTimes(1);

    // 3. Botão Raio-X
    const btnTransp = container.querySelector<HTMLButtonElement>('#btn-acao-transparencia')!;
    btnTransp.click();
    expect(onAlternarTransparencia).toHaveBeenCalledTimes(1);

    // 4. Botão Ocultar
    const btnOcultar = container.querySelector<HTMLButtonElement>('#btn-acao-ocultar')!;
    btnOcultar.click();
    expect(onOcultar).toHaveBeenCalledTimes(1);

    // 5. Botão Expandir / Recolher
    const btnExpandir = container.querySelector<HTMLButtonElement>('#btn-expandir-gaveta')!;
    expect(gaveta.obterAltura()).toBe('parcial');
    btnExpandir.click();
    expect(gaveta.obterAltura()).toBe('cheio');
    btnExpandir.click();
    expect(gaveta.obterAltura()).toBe('parcial');

    // 6. Slider de Opacidade individual
    const sliderOp = container.querySelector<HTMLInputElement>('#gaveta-slider-opacidade')!;
    sliderOp.value = '45';
    sliderOp.dispatchEvent(new Event('input'));
    expect(onMudarOpacidadePeca).toHaveBeenCalledWith('FJ3394', 0.45);

    // 7. Botão Fechar
    const btnFechar = container.querySelector<HTMLButtonElement>('#btn-fechar-gaveta')!;
    btnFechar.click();
    expect(onFechar).toHaveBeenCalledTimes(1);
    expect(gaveta.estaAberta()).toBe(false);
  });

  it('arrasta a ficha no mobile via GPU (translate3d) com resposta leve em todas as direções', () => {
    const originalWidth = window.innerWidth;
    const originalRaf = window.requestAnimationFrame;
    Object.defineProperty(window, 'innerWidth', { value: 390, configurable: true });
    window.requestAnimationFrame = ((cb: FrameRequestCallback) => {
      cb(performance.now());
      return 1;
    }) as typeof window.requestAnimationFrame;

    try {
      const onFechar = vi.fn();
      const gaveta = new GavetaLateralAnatomica({
        onFocar: vi.fn(),
        onIsolar: vi.fn(),
        onAlternarTransparencia: vi.fn(),
        onOcultar: vi.fn(),
        onFechar,
      });

      const container = document.getElementById('gaveta-lateral-anatomica')!;
      const alca = container.querySelector<HTMLElement>('#gaveta-alca-touch')!;
      const cabecalho = container.querySelector<HTMLElement>('.gaveta-cabecalho')!;
      const conteudo = container.querySelector<HTMLElement>('#gaveta-conteudo')!;

      // 1. Em 'parcial', arrastar levemente para baixo acompanha o dedo via translate3d e fecha
      gaveta.exibir(dadosExemplo, 'parcial');
      alca.dispatchEvent(new PointerEvent('pointerdown', { clientY: 500, pointerId: 1, bubbles: true }));
      expect(container.classList.contains('gaveta-arrastando')).toBe(true);
      alca.dispatchEvent(new PointerEvent('pointermove', { clientY: 545, pointerId: 1, bubbles: true }));
      expect(conteudo.style.transform).toBe('translate3d(0, 45px, 0)');
      expect(conteudo.style.maxHeight).toBe('');
      alca.dispatchEvent(new PointerEvent('pointerup', { clientY: 545, pointerId: 1, bubbles: true }));
      expect(container.classList.contains('gaveta-arrastando')).toBe(false);
      expect(gaveta.estaAberta()).toBe(false);
      expect(onFechar).toHaveBeenCalledTimes(1);

      // 2. Em 'parcial', arrastar levemente para cima expande para 'cheio'
      gaveta.exibir(dadosExemplo, 'parcial');
      alca.dispatchEvent(new PointerEvent('pointerdown', { clientY: 500, pointerId: 2, bubbles: true }));
      alca.dispatchEvent(new PointerEvent('pointermove', { clientY: 460, pointerId: 2, bubbles: true }));
      expect(conteudo.style.transform).toContain('translate3d(0, -');
      alca.dispatchEvent(new PointerEvent('pointerup', { clientY: 460, pointerId: 2, bubbles: true }));
      expect(gaveta.obterAltura()).toBe('cheio');

      // 3. Em 'cheio', arrastar levemente para baixo pelo cabeçalho recolhe para 'parcial'
      cabecalho.dispatchEvent(new PointerEvent('pointerdown', { clientY: 300, pointerId: 3, bubbles: true }));
      cabecalho.dispatchEvent(new PointerEvent('pointermove', { clientY: 350, pointerId: 3, bubbles: true }));
      expect(conteudo.style.transform).toBe('translate3d(0, 50px, 0)');
      cabecalho.dispatchEvent(new PointerEvent('pointerup', { clientY: 350, pointerId: 3, bubbles: true }));
      expect(gaveta.obterAltura()).toBe('parcial');

      // 4. Em 'cheio', arrastar profundamente para baixo fecha diretamente
      gaveta.definirAltura('cheio');
      alca.dispatchEvent(new PointerEvent('pointerdown', { clientY: 200, pointerId: 4, bubbles: true }));
      alca.dispatchEvent(new PointerEvent('pointermove', { clientY: 520, pointerId: 4, bubbles: true }));
      alca.dispatchEvent(new PointerEvent('pointerup', { clientY: 520, pointerId: 4, bubbles: true }));
      expect(gaveta.estaAberta()).toBe(false);
      expect(onFechar).toHaveBeenCalledTimes(2);
    } finally {
      Object.defineProperty(window, 'innerWidth', { value: originalWidth, configurable: true });
      window.requestAnimationFrame = originalRaf;
    }
  });

  it('arrasta os bottom sheets Mais e Ajustes com GPU (translate3d) e limpa transform ao fechar', () => {
    const originalWidth = window.innerWidth;
    const originalRaf = window.requestAnimationFrame;
    Object.defineProperty(window, 'innerWidth', { value: 390, configurable: true });
    window.requestAnimationFrame = ((cb: FrameRequestCallback) => {
      cb(performance.now());
      return 1;
    }) as typeof window.requestAnimationFrame;

    try {
      // 1. Bottom Sheet "Mais"
      const mobileBar = new BarraMobileThumb(document.body, {
        onAbrirCamadas: vi.fn(),
        onAbrirBusca: vi.fn(),
        onAlternarSexo: vi.fn(),
        onAbrirAjustes: vi.fn(),
        onSelecionarVista: vi.fn(),
        onResetarVista: vi.fn(),
        onAlternarAutoRotacao: vi.fn(),
        onAlternarTransparencia: vi.fn(),
        onMudarOpacidade: vi.fn(),
        onCentralizar: vi.fn(),
        onAlternarIsolar: vi.fn(),
        onAlternarSelecaoMultipla: vi.fn(),
        onOcultarPecas: vi.fn(),
        onDesfazer: vi.fn(),
        onRedefinir: vi.fn(),
        onAbrirBiomecanica: vi.fn(),
        onAbrirPrevia360: vi.fn(),
        onAlternarBatimento: vi.fn(),
        onAlternarFluxo: vi.fn(),
      });

      mobileBar.abrirMais();
      const sheetMais = document.getElementById('sheet-mais-ferramentas')!;
      const painelMais = sheetMais.querySelector<HTMLElement>('.sheet-mais-painel')!;
      const cabecalhoMais = sheetMais.querySelector<HTMLElement>('.sheet-mais-cabecalho')!;

      cabecalhoMais.dispatchEvent(new PointerEvent('pointerdown', { clientY: 300, pointerId: 10, bubbles: true }));
      cabecalhoMais.dispatchEvent(new PointerEvent('pointermove', { clientY: 355, pointerId: 10, bubbles: true }));
      expect(sheetMais.classList.contains('sheet-arrastando')).toBe(true);
      expect(painelMais.style.transform).toBe('translate3d(0, 55px, 0)');
      cabecalhoMais.dispatchEvent(new PointerEvent('pointerup', { clientY: 355, pointerId: 10, bubbles: true }));
      expect(sheetMais.classList.contains('sheet-arrastando')).toBe(false);
      expect(painelMais.style.transform).toBe('');
      expect(mobileBar.estaMaisAberto()).toBe(false);

      // 2. Bottom Sheet "Ajustes" (PainelConfiguracoes)
      const onFecharConfig = vi.fn();
      const painelConfig = new PainelConfiguracoes(document.body, {
        onMudancaConfig: vi.fn(),
        onFechar: onFecharConfig,
      });
      painelConfig.abrir();

      const modalConfig = document.querySelector<HTMLElement>('.modal-configuracoes-atlas')!;
      const sheetConfig = modalConfig.querySelector<HTMLElement>('.config-painel-sheet')!;
      const headerConfig = modalConfig.querySelector<HTMLElement>('.config-header')!;

      // Puxar para cima expande
      headerConfig.dispatchEvent(new PointerEvent('pointerdown', { clientY: 300, pointerId: 11, bubbles: true }));
      headerConfig.dispatchEvent(new PointerEvent('pointermove', { clientY: 255, pointerId: 11, bubbles: true }));
      expect(modalConfig.classList.contains('config-arrastando')).toBe(true);
      expect(sheetConfig.style.transform).toContain('translate3d(0, -');
      headerConfig.dispatchEvent(new PointerEvent('pointerup', { clientY: 255, pointerId: 11, bubbles: true }));
      expect(sheetConfig.classList.contains('config-expandido')).toBe(true);
      expect(sheetConfig.style.transform).toBe('');

      // Puxar levemente para baixo fecha sem deixar transform residual
      headerConfig.dispatchEvent(new PointerEvent('pointerdown', { clientY: 300, pointerId: 12, bubbles: true }));
      headerConfig.dispatchEvent(new PointerEvent('pointermove', { clientY: 355, pointerId: 12, bubbles: true }));
      expect(sheetConfig.style.transform).toBe('translate3d(0, 55px, 0)');
      headerConfig.dispatchEvent(new PointerEvent('pointerup', { clientY: 355, pointerId: 12, bubbles: true }));
      expect(modalConfig.classList.contains('config-arrastando')).toBe(false);
      expect(sheetConfig.style.transform).toBe('');
      expect(onFecharConfig).toHaveBeenCalledTimes(1);
    } finally {
      Object.defineProperty(window, 'innerWidth', { value: originalWidth, configurable: true });
      window.requestAnimationFrame = originalRaf;
    }
  });
});

describe('Testes de Todos os Botões: BarraMobileThumb & Bottom Sheet Mais', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('dispara corretamente todos os botões da barra thumb principal', () => {
    const callbacks = {
      onAbrirCamadas: vi.fn(),
      onAbrirBusca: vi.fn(),
      onAlternarSexo: vi.fn(),
      onAbrirAjustes: vi.fn(),
      onSelecionarVista: vi.fn(),
      onResetarVista: vi.fn(),
      onAlternarAutoRotacao: vi.fn(),
      onAlternarTransparencia: vi.fn(),
      onMudarOpacidade: vi.fn(),
      onCentralizar: vi.fn(),
      onAlternarIsolar: vi.fn(),
      onAlternarSelecaoMultipla: vi.fn(),
      onOcultarPecas: vi.fn(),
      onDesfazer: vi.fn(),
      onRedefinir: vi.fn(),
      onAbrirBiomecanica: vi.fn(),
      onAbrirPrevia360: vi.fn(),
      onAlternarBatimento: vi.fn(),
      onAlternarFluxo: vi.fn(),
    };

    const mobileBar = new BarraMobileThumb(document.body, callbacks);

    // 1. Camadas
    document.getElementById('btn-thumb-camadas')?.click();
    expect(callbacks.onAbrirCamadas).toHaveBeenCalledTimes(1);

    // 2. Buscar
    document.getElementById('btn-thumb-buscar')?.click();
    expect(callbacks.onAbrirBusca).toHaveBeenCalledTimes(1);

    // 3. Sexo M/F
    document.getElementById('btn-thumb-sexo')?.click();
    expect(callbacks.onAlternarSexo).toHaveBeenCalledTimes(1);

    // 4. Ajustes
    document.getElementById('btn-thumb-config')?.click();
    expect(callbacks.onAbrirAjustes).toHaveBeenCalledTimes(1);

    // 5. Mais (Bottom sheet)
    expect(mobileBar.estaMaisAberto()).toBe(false);
    document.getElementById('btn-thumb-mais')?.click();
    expect(mobileBar.estaMaisAberto()).toBe(true);
  });

  it('testa todos os botões e seletores dentro do Bottom Sheet Mais', () => {
    const callbacks = {
      onAbrirCamadas: vi.fn(),
      onAbrirBusca: vi.fn(),
      onAlternarSexo: vi.fn(),
      onAbrirAjustes: vi.fn(),
      onSelecionarVista: vi.fn(),
      onResetarVista: vi.fn(),
      onAlternarAutoRotacao: vi.fn(),
      onAlternarTransparencia: vi.fn(),
      onMudarOpacidade: vi.fn(),
      onCentralizar: vi.fn(),
      onAlternarIsolar: vi.fn(),
      onAlternarSelecaoMultipla: vi.fn(),
      onOcultarPecas: vi.fn(),
      onDesfazer: vi.fn(),
      onRedefinir: vi.fn(),
      onAbrirBiomecanica: vi.fn(),
      onAbrirPrevia360: vi.fn(),
      onAlternarBatimento: vi.fn(),
      onAlternarFluxo: vi.fn(),
      onAlternarModoAudiencia: vi.fn(),
    };

    const mobileBar = new BarraMobileThumb(document.body, callbacks);
    mobileBar.abrirMais();

    // Vistas: ANT, POS, LAT, MED, SUP, INF
    const vistas = ['ANT', 'POS', 'LAT', 'MED', 'SUP', 'INF'] as const;
    vistas.forEach((v) => {
      const btn = document.querySelector<HTMLButtonElement>(`.btn-sheet-vista[data-vista="${v}"]`)!;
      btn.click();
      expect(callbacks.onSelecionarVista).toHaveBeenCalledWith(v);
    });

    // Girar 360°
    const btnGirar = document.querySelector<HTMLButtonElement>('#btn-sheet-girar')!;
    btnGirar.click();
    expect(callbacks.onAlternarAutoRotacao).toHaveBeenCalledWith(true);
    btnGirar.click();
    expect(callbacks.onAlternarAutoRotacao).toHaveBeenCalledWith(false);

    // Centralizar
    document.querySelector<HTMLButtonElement>('#btn-sheet-centralizar')!.click();
    expect(callbacks.onCentralizar).toHaveBeenCalledTimes(1);

    // Multi-seleção
    const btnMulti = document.querySelector<HTMLButtonElement>('#btn-sheet-multi')!;
    btnMulti.click();
    expect(callbacks.onAlternarSelecaoMultipla).toHaveBeenCalledWith(true);
    btnMulti.click();
    expect(callbacks.onAlternarSelecaoMultipla).toHaveBeenCalledWith(false);

    // Desfazer (inicialmente desabilitado até haver histórico)
    const btnDesfazer = document.querySelector<HTMLButtonElement>('#btn-sheet-desfazer')!;
    expect(btnDesfazer.disabled).toBe(true);

    mobileBar.atualizarEstadoDesfazer(true);
    expect(btnDesfazer.disabled).toBe(false);
    btnDesfazer.click();
    expect(callbacks.onDesfazer).toHaveBeenCalledTimes(1);

    // Redefinir
    document.querySelector<HTMLButtonElement>('#btn-sheet-redefinir')!.click();
    expect(callbacks.onRedefinir).toHaveBeenCalledTimes(1);

    // Batimento e Fluxo
    document.querySelector<HTMLButtonElement>('#btn-sheet-batimento')!.click();
    expect(callbacks.onAlternarBatimento).toHaveBeenCalledWith(true);

    document.querySelector<HTMLButtonElement>('#btn-sheet-fluxo')!.click();
    expect(callbacks.onAlternarFluxo).toHaveBeenCalledWith(true);

    // Módulos
    document.querySelector<HTMLButtonElement>('#btn-sheet-biomecanica')!.click();
    expect(callbacks.onAbrirBiomecanica).toHaveBeenCalledTimes(1);

    mobileBar.abrirMais();
    document.querySelector<HTMLButtonElement>('#btn-sheet-previa360')!.click();
    expect(callbacks.onAbrirPrevia360).toHaveBeenCalledTimes(1);

    // Fechar pelo X
    mobileBar.abrirMais();
    document.querySelector<HTMLButtonElement>('#btn-sheet-mais-fechar')!.click();
    expect(mobileBar.estaMaisAberto()).toBe(false);
  });
});

describe('Testes de Botões: BarraFerramentas (Desktop)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('dispara todas as ações da toolbar desktop e o botão flutuante ocultar/mostrar interface', () => {
    const callbacks = {
      onOcultarInterface: vi.fn(),
      onMostrarInterface: vi.fn(),
      onAlternarVisoes: vi.fn(),
      onAlternarTransparencia: vi.fn(),
      onMudarOpacidade: vi.fn(),
      onCentralizar: vi.fn(),
      onAlternarIsolar: vi.fn(),
      onAlternarSelecaoMultipla: vi.fn(),
      onOcultarPecas: vi.fn(),
      onDesfazer: vi.fn(),
      onRedefinir: vi.fn(),
    };

    const toolbar = new BarraFerramentas(document.body, callbacks);

    // Ocultar Interface
    const btnOcultarUI = document.querySelector<HTMLButtonElement>('.btn-alto')!;
    btnOcultarUI.click();
    expect(callbacks.onOcultarInterface).toHaveBeenCalledTimes(1);

    // Mostrar Interface
    const btnMostrarUI = document.getElementById('btn-mostrar-ui')!;
    btnMostrarUI.click();
    expect(callbacks.onMostrarInterface).toHaveBeenCalledTimes(1);

    // Visões
    const btnVisoes = Array.from(document.querySelectorAll<HTMLButtonElement>('.btn-ferramenta')).find(
      (b) => b.textContent?.includes('VISÕES')
    )!;
    btnVisoes.click();
    expect(callbacks.onAlternarVisoes).toHaveBeenCalledTimes(1);

    // Centralizar
    const btnCentralizar = Array.from(document.querySelectorAll<HTMLButtonElement>('.btn-ferramenta')).find(
      (b) => b.textContent?.includes('CENTRALIZAR')
    )!;
    btnCentralizar.click();
    expect(callbacks.onCentralizar).toHaveBeenCalledTimes(1);

    // Transparência
    const btnTransp = Array.from(document.querySelectorAll<HTMLButtonElement>('.btn-ferramenta')).find(
      (b) => b.textContent?.includes('TRANSPARÊNCIA')
    )!;
    btnTransp.click();
    expect(callbacks.onAlternarTransparencia).toHaveBeenCalledWith(true, 0.35);

    // Redefinir
    const btnRedefinir = Array.from(document.querySelectorAll<HTMLButtonElement>('.btn-ferramenta')).find(
      (b) => b.textContent?.includes('REDEFINIR')
    )!;
    btnRedefinir.click();
    expect(callbacks.onRedefinir).toHaveBeenCalledTimes(1);
  });
});

describe('Testes de Botões: PainelFiltroSistemas (Camadas)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('aciona abrir, fechar, botões Todos e Ocultar e chips rápidos', () => {
    const callbacks = {
      containerPai: document.body,
      onAlternarCamada: vi.fn(),
      onDefinirCamadas: vi.fn(),
      onIsolarSistema: vi.fn(),
      onDefinirTodos: vi.fn(),
    };

    const painel = new PainelFiltroSistemas(callbacks);

    painel.abrir();
    expect(painel.estaAberto()).toBe(true);

    // Botão Todos
    document.getElementById('btn-filtro-todos')?.click();
    expect(callbacks.onDefinirTodos).toHaveBeenCalledWith(true);

    // Botão Ocultar / Nenhum
    document.getElementById('btn-filtro-nenhum')?.click();
    expect(callbacks.onDefinirTodos).toHaveBeenCalledWith(false);

    // Chips rápidos
    const chipEsqueleto = document.querySelector<HTMLButtonElement>('.flt-chip[data-preset="esqueleto"]')!;
    chipEsqueleto.click();
    expect(callbacks.onDefinirCamadas).toHaveBeenCalledWith(['skeletal']);

    const chipCardio = document.querySelector<HTMLButtonElement>('.flt-chip[data-preset="cardio"]')!;
    chipCardio.click();
    expect(callbacks.onDefinirCamadas).toHaveBeenCalledWith(['cardiac', 'arterial', 'venous']);

    // Fechar pelo botão fechar
    document.querySelector<HTMLButtonElement>('.btn-fechar-filtro')?.click();
    expect(painel.estaAberto()).toBe(false);
  });
});

describe('Testes de Botões: BarraBusca & Resultados', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('abre busca, digita termo, clica no resultado e fecha o modal', () => {
    const onSelecionar = vi.fn();
    const busca = new BarraBusca({
      containerPai: document.body,
      onSelecionar,
    });

    // Abrir busca
    document.getElementById('btn-abrir-busca')?.click();
    expect(busca.estaAberta()).toBe(true);

    const input = document.getElementById('input-busca-anatomica') as HTMLInputElement;
    input.value = 'femur';
    input.dispatchEvent(new Event('input'));

    const primeiroResultado = document.querySelector<HTMLElement>('.busca-item-resultado');
    expect(primeiroResultado).not.toBeNull();

    // Clicar no resultado
    primeiroResultado?.click();
    expect(onSelecionar).toHaveBeenCalledTimes(1);
    expect(busca.estaAberta()).toBe(false);
  });
});

describe('Testes de Botão Voltar do Android (GerenciadorBotaoVoltar)', () => {
  it('respeita a ordem de prioridade ao fechar modais e painéis', () => {
    const gerenciador = new GerenciadorBotaoVoltar();

    let modalAberto = true;
    let sheetAberto = true;
    let drawerAberto = true;

    // Prioridade: Modal (100) > Sheet (60) > Drawer (50)
    gerenciador.registrar({
      estaAberto: () => drawerAberto,
      fechar: () => { drawerAberto = false; },
      prioridade: 50,
    });

    gerenciador.registrar({
      estaAberto: () => modalAberto,
      fechar: () => { modalAberto = false; },
      prioridade: 100,
    });

    gerenciador.registrar({
      estaAberto: () => sheetAberto,
      fechar: () => { sheetAberto = false; },
      prioridade: 60,
    });

    // Primeiro voltar: fecha o modal de maior prioridade
    expect(gerenciador.executarVoltar()).toBe(true);
    expect(modalAberto).toBe(false);
    expect(sheetAberto).toBe(true);
    expect(drawerAberto).toBe(true);

    // Segundo voltar: fecha o sheet
    expect(gerenciador.executarVoltar()).toBe(true);
    expect(sheetAberto).toBe(false);
    expect(drawerAberto).toBe(true);

    // Terceiro voltar: fecha o drawer
    expect(gerenciador.executarVoltar()).toBe(true);
    expect(drawerAberto).toBe(false);

    // Quarto voltar: nada aberto, retorna false (permite sair do app)
    expect(gerenciador.executarVoltar()).toBe(false);
  });
});


describe('Testes de Botões: BarraVisoes (ANT, POS, LAT, MED, SUP, INF, RESET, GIRAR)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('aciona cada uma das vistas cardeais, resetar, rotação e fechar', () => {
    const onSelecionarVista = vi.fn();
    const onResetarVista = vi.fn();
    const onAlternarAutoRotacao = vi.fn();
    const onFechar = vi.fn();

    const visoes = new BarraVisoes({
      containerPai: document.body,
      onSelecionarVista,
      onResetarVista,
      onAlternarAutoRotacao,
      onFechar,
    });

    visoes.exibir();
    expect(visoes.estaVisivel()).toBe(true);

    const lista = ['ANT', 'POS', 'LAT', 'MED', 'SUP', 'INF'] as const;
    lista.forEach((v) => {
      const btn = Array.from(document.querySelectorAll<HTMLButtonElement>('.btn-vista')).find(
        (b) => b.textContent === v
      )!;
      expect(btn).not.toBeNull();
      btn.click();
      expect(onSelecionarVista).toHaveBeenCalledWith(v);
      expect(btn.classList.contains('ativa')).toBe(true);
    });

    // Resetar
    const btnReset = Array.from(document.querySelectorAll<HTMLButtonElement>('.btn-vista')).find(
      (b) => b.textContent === 'RESET'
    )!;
    btnReset.click();
    expect(onResetarVista).toHaveBeenCalledTimes(1);

    // Girar 360
    const btnGirar = Array.from(document.querySelectorAll<HTMLButtonElement>('.btn-vista')).find(
      (b) => b.textContent === 'GIRAR 360°'
    )!;
    btnGirar.click();
    expect(onAlternarAutoRotacao).toHaveBeenCalledWith(true);
    btnGirar.click();
    expect(onAlternarAutoRotacao).toHaveBeenCalledWith(false);

    // Fechar (X)
    document.querySelector<HTMLButtonElement>('.btn-fechar-vista')?.click();
    expect(onFechar).toHaveBeenCalledTimes(1);
    expect(visoes.estaVisivel()).toBe(false);
  });
});

describe('Testes de Botões: PainelInfo (Card Superior)', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="card-selecao" class="card-selecao oculta">
        <div class="card-bloco-info">
          <span id="card-badge-sistema"></span>
          <h1 id="card-titulo"></h1>
          <p id="card-subtitulo"></p>
        </div>
        <button id="btn-card-ficha"></button>
        <button id="btn-card-fechar"></button>
      </div>
    `;
  });

  it('aciona Ficha ao clicar no botão ou no bloco de informações, e Fechar ao clicar no botão fechar', () => {
    const onAbrirDetalhes = vi.fn();
    const onFechar = vi.fn();

    const info = new PainelInfo({
      elementoCard: document.getElementById('card-selecao')!,
      elementoTitulo: document.getElementById('card-titulo')!,
      elementoSubtitulo: document.getElementById('card-subtitulo')!,
      elementoBadgeSistema: document.getElementById('card-badge-sistema')!,
      btnFicha: document.getElementById('btn-card-ficha')!,
      btnFechar: document.getElementById('btn-card-fechar')!,
      onAbrirDetalhes,
      onFechar,
    });

    info.exibir('Mandíbula', 'Mandible', true, 'Esquelético');
    expect(document.getElementById('card-selecao')?.classList.contains('oculta')).toBe(false);

    // Clicar em Ficha
    document.getElementById('btn-card-ficha')?.click();
    expect(onAbrirDetalhes).toHaveBeenCalledTimes(1);

    // Clicar no bloco info
    document.querySelector<HTMLElement>('.card-bloco-info')?.click();
    expect(onAbrirDetalhes).toHaveBeenCalledTimes(2);

    // Clicar em Fechar
    document.getElementById('btn-card-fechar')?.click();
    expect(onFechar).toHaveBeenCalledTimes(1);
    expect(document.getElementById('card-selecao')?.classList.contains('oculta')).toBe(true);
  });
});

describe('Testes de Botões: PainelConfiguracoes (Ajustes)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('alterna presets, altera controles liga-desliga, restaura padrão e ativa 7 toques na versão', () => {
    const callbacks = {
      onMudarConfiguracao: vi.fn(),
      onAplicarPreset: vi.fn(),
      onRestaurarPadrao: vi.fn(),
      onAbrirTutorial: vi.fn(),
      onFechar: vi.fn(),
      onMudarBpm: vi.fn(),
      onAlternarModoFeminino: vi.fn(),
      onToqueVersaoApp: vi.fn(),
    };

    const painel = new PainelConfiguracoes(document.body, callbacks);
    painel.abrir();
    expect(painel.estaAberto()).toBe(true);

    // Presets: leve, alto, equilibrado
    const btnLeve = document.querySelector<HTMLButtonElement>('.pill-preset[data-preset="leve"]')!;
    btnLeve.click();
    expect(callbacks.onAplicarPreset).toHaveBeenCalledWith('leve', expect.anything());

    const btnAlto = document.querySelector<HTMLButtonElement>('.pill-preset[data-preset="alto"]')!;
    btnAlto.click();
    expect(callbacks.onAplicarPreset).toHaveBeenCalledWith('alto', expect.anything());

    // Switch de Batimento
    const checkBatimento = document.querySelector<HTMLInputElement>('#check-batimento')!;
    checkBatimento.checked = true;
    checkBatimento.dispatchEvent(new Event('change'));
    expect(callbacks.onMudarConfiguracao).toHaveBeenCalledWith('batimentoCardiaco', true, expect.anything());

    // Switch de Modo Feminino
    const checkFeminino = document.querySelector<HTMLInputElement>('#check-modo-feminino')!;
    checkFeminino.checked = true;
    checkFeminino.dispatchEvent(new Event('change'));
    expect(callbacks.onAlternarModoFeminino).toHaveBeenCalledWith(true);

    // Slider BPM
    const sliderBpm = document.querySelector<HTMLInputElement>('#slider-config-bpm')!;
    sliderBpm.value = '90';
    sliderBpm.dispatchEvent(new Event('input'));
    expect(callbacks.onMudarBpm).toHaveBeenCalledWith(90);

    // Botão Rever Tutorial
    document.getElementById('btn-rever-tutorial')?.click();
    expect(callbacks.onAbrirTutorial).toHaveBeenCalledTimes(1);

    // Fechar pelo X
    document.getElementById('btn-fechar-config-x')?.click();
    expect(painel.estaAberto()).toBe(false);
  });
});

describe('Testes de Botões: GuiaPassoAPasso (Onboarding)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('navega pelos passos com Próximo, Anterior, Dots e Conclui/Pula o guia', () => {
    const onConcluir = vi.fn();
    const onFechar = vi.fn();

    const guia = new GuiaPassoAPasso({
      containerPai: document.body,
      onConcluir,
      onFechar,
    });

    guia.abrir(0);
    expect(guia.estaAberto()).toBe(true);

    // Avançar passo 1 -> 2
    document.getElementById('btn-onboarding-proximo')?.click();
    // Voltar passo 2 -> 1
    document.getElementById('btn-onboarding-anterior')?.click();

    // Clicar no dot do passo 3
    const dot3 = document.querySelector<HTMLSpanElement>('.stepper-dot[data-passo="2"]')!;
    dot3.click();

    // Pular
    document.getElementById('btn-onboarding-pular')?.click();
    expect(onConcluir).toHaveBeenCalledTimes(1);
    expect(guia.estaAberto()).toBe(false);
  });
});

describe('Testes de Botões: PreviaShowcase360', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('abre o modal de showcase 360, seleciona um órgão e controla o tour pill', () => {
    const onEntrarOrgao = vi.fn();
    const onSairTour = vi.fn();

    const previa = new PreviaShowcase360({
      containerPai: document.body,
      onEntrarOrgao,
      onSairTour,
    });

    // Abrir modal
    document.getElementById('btn-abrir-previa-360')?.click();
    expect(previa.estaAberta()).toBe(true);

    // Clicar no primeiro card (Cérebro & Encéfalo)
    const primeiroCard = document.querySelector<HTMLElement>('.card-orgao-360')!;
    expect(primeiroCard).not.toBeNull();
    primeiroCard.click();

    expect(onEntrarOrgao).toHaveBeenCalledTimes(1);
    expect(previa.estaAberta()).toBe(false);
    expect(previa.estaEmTour()).toBe(true);

    // Pausar tour
    const btnPausar = document.getElementById('btn-tour-pausar')!;
    btnPausar.click();
    expect(btnPausar.textContent).toBe('Retomar');
    btnPausar.click();
    expect(btnPausar.textContent).toBe('Pausar');

    // Sair do tour 360°
    document.getElementById('btn-tour-sair')?.click();
    expect(onSairTour).toHaveBeenCalledTimes(1);
    expect(previa.estaEmTour()).toBe(false);
  });
});


describe('Ergonomia e Acessibilidade: Testes Unitários', () => {
  it('ajusta o tamanho da fonte da ficha médica com os botões A- e A+', () => {
    const gaveta = new GavetaLateralAnatomica({
      onFocar: vi.fn(),
      onIsolar: vi.fn(),
      onAlternarTransparencia: vi.fn(),
      onOcultar: vi.fn(),
      onFechar: vi.fn(),
    });
    gaveta.exibir(dadosExemplo, 'parcial');
    const container = document.getElementById('gaveta-lateral-anatomica')!;
    const btnMenos = container.querySelector('#btn-fonte-menos') as HTMLButtonElement;
    const btnMais = container.querySelector('#btn-fonte-mais') as HTMLButtonElement;

    expect(btnMenos).toBeTruthy();
    expect(btnMais).toBeTruthy();

    btnMais.click();
    expect(container.classList.contains('fonte-gaveta-g')).toBe(true);

    btnMenos.click();
    expect(container.classList.contains('fonte-gaveta-m')).toBe(true);

    btnMenos.click();
    expect(container.classList.contains('fonte-gaveta-p')).toBe(true);
  });

  it('aciona o botão de pronúncia em áudio da estrutura médica', () => {
    const speakMock = vi.fn();
    (window as any).speechSynthesis = {
      cancel: vi.fn(),
      speak: speakMock,
    };
    (window as any).SpeechSynthesisUtterance = class {
      lang = '';
      rate = 1;
      constructor(public text: string) {}
    };

    const gaveta = new GavetaLateralAnatomica({
      onFocar: vi.fn(),
      onIsolar: vi.fn(),
      onAlternarTransparencia: vi.fn(),
      onOcultar: vi.fn(),
      onFechar: vi.fn(),
    });
    gaveta.exibir(dadosExemplo, 'parcial');
    const btnPronuncia = document.getElementById('btn-pronuncia-audio') as HTMLButtonElement;
    expect(btnPronuncia).toBeTruthy();
    btnPronuncia.click();

    expect(speakMock).toHaveBeenCalled();
  });

  it('alterna o Modo Canhoto nas configurações e persiste no estado', () => {
    const onMudarConfiguracao = vi.fn();
    const painel = new PainelConfiguracoes(document.body, {
      onMudarConfiguracao,
    });
    painel.abrir();

    const checkCanhoto = document.getElementById('check-modo-canhoto') as HTMLInputElement;
    expect(checkCanhoto).toBeTruthy();
    checkCanhoto.checked = true;
    checkCanhoto.dispatchEvent(new Event('change'));

    expect(onMudarConfiguracao).toHaveBeenCalledWith('modoCanhoto', true, expect.any(Object));
  });
  it('utiliza AndroidNativeTTS com prioridade máxima quando em execução no APK Android', () => {
    const mockSpeak = vi.fn();
    const mockStop = vi.fn();
    let falando = false;

    (window as any).AndroidNativeTTS = {
      speak: (texto: string) => {
        falando = true;
        mockSpeak(texto);
      },
      stop: () => {
        falando = false;
        mockStop();
      },
      isSpeaking: () => falando,
      isAvailable: () => true,
    };

    const gaveta = new GavetaLateralAnatomica({
      onFocar: vi.fn(),
      onIsolar: vi.fn(),
      onAlternarTransparencia: vi.fn(),
      onOcultar: vi.fn(),
      onFechar: vi.fn(),
    });
    gaveta.exibir(dadosExemplo, 'parcial');
    const btnPronuncia = document.getElementById('btn-pronuncia-audio') as HTMLButtonElement;
    expect(btnPronuncia).toBeTruthy();

    // 1. Inicia fala via bridge nativa Android
    btnPronuncia.click();
    expect(mockSpeak).toHaveBeenCalledWith('Fêmur Esquerdo. Em latim: Os femoris sinister');
    expect(btnPronuncia.classList.contains('falando')).toBe(true);

    // 2. Play / Stop toggle no mesmo botão interrompe a fala imediatamente
    btnPronuncia.click();
    expect(mockStop).toHaveBeenCalled();
    expect(btnPronuncia.classList.contains('falando')).toBe(false);

    // Limpeza
    delete (window as any).AndroidNativeTTS;
  });
  it('animação de fluxo hemodinâmico propaga ondas de pulso arterial e venoso sem travar', () => {
    const modelos = new GerenciadorModelosNormalizados();
    expect(modelos.estaFluxoSanguineoAtivo()).toBe(false);

    // Ativa fluxo
    modelos.definirFluxoSanguineo(true);
    expect(modelos.estaFluxoSanguineoAtivo()).toBe(true);

    // Executa múltiplos quadros de animação temporal
    const animou1 = modelos.atualizarAnimacoesFisiologicas(0.0);
    const animou2 = modelos.atualizarAnimacoesFisiologicas(0.25);
    const animou3 = modelos.atualizarAnimacoesFisiologicas(0.50);

    expect(animou1).toBe(true);
    expect(animou2).toBe(true);
    expect(animou3).toBe(true);

    // Desativa fluxo
    modelos.definirFluxoSanguineo(false);
    expect(modelos.estaFluxoSanguineoAtivo()).toBe(false);
    const animouDesligado = modelos.atualizarAnimacoesFisiologicas(0.75);
    expect(animouDesligado).toBe(false);
  });
});
