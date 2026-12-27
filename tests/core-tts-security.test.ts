import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { GerenciadorModelosNormalizados, IDS_FIGADO_BODYPARTS3D } from '../src/core/modelos';
import { GerenciadorCorteAnatomico } from '../src/core/clipping';
import { GerenciadorBotaoVoltar } from '../src/core/back-button';
import { GerenciadorHistorico } from '../src/core/history';
import { ehErroBenignoIgnoravel } from '../src/core/error-banner';
import { IndiceBusca } from '../src/anatomy/search';
import traducoesPt from '../data/traducoes-pt.json';
import manifestoPrincipal from '../data/manifesto.json';
import manifestoNervos from '../data/manifesto-nervos.json';
import manifestoLinfatico from '../data/manifesto-linfatico-orelha.json';
import { gerarDossieClinico } from '../src/anatomy/clinical-profile';
import { GavetaLateralAnatomica } from '../src/ui/drawer';
import { QuizAnatomico3D } from '../src/ui/quiz-3d';
import { CadernoEstudos } from '../src/ui/study-bookmarks';
import { BarraBusca } from '../src/ui/search-bar';
import {
  carregarConfiguracoesSalvas,
  CHAVE_STORAGE_CONFIG,
  diagnosticarHardwareAparelho,
  PainelConfiguracoes,
  sanitizarConfiguracoes,
} from '../src/ui/settings-panel';

beforeEach(() => {
  document.body.innerHTML = '';
  localStorage.clear();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  delete (window as any).AndroidNativeTTS;
  delete (window as any).__executarBotaoVoltarAtlas;
});

describe('Core 3D — Memória VRAM e ciclo de vida', () => {
  it('reutiliza clone de material ao arrastar opacidade e faz dispose ao voltar para 100%', () => {
    const modelos = new GerenciadorModelosNormalizados();
    const matOriginal = new THREE.MeshStandardMaterial({ color: 0xff0000 });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), matOriginal);
    mesh.name = 'FJ_TEST_MEM';
    mesh.userData = { id: 'FJ_TEST_MEM', sistema: 'muscular' };

    (modelos as any).pecasPorId.set('FJ_TEST_MEM', mesh);
    modelos.cenaRaiz.add(mesh);

    modelos.transparencia(['FJ_TEST_MEM'], 0.5);
    const primeiroClone = mesh.material as THREE.Material;
    expect(primeiroClone).not.toBe(matOriginal);
    expect((primeiroClone as THREE.MeshStandardMaterial).opacity).toBeCloseTo(0.5);

    const disposeSpy = vi.spyOn(primeiroClone, 'dispose');

    // Arrastar slider várias vezes NÃO pode alocar novos clones nem chamar dispose antes de 100%
    for (const op of [0.4, 0.3, 0.25, 0.6, 0.8]) {
      modelos.transparencia(['FJ_TEST_MEM'], op);
      expect(mesh.material).toBe(primeiroClone);
      expect((mesh.material as THREE.MeshStandardMaterial).opacity).toBeCloseTo(op);
    }
    expect(disposeSpy).not.toHaveBeenCalled();

    // Voltar para 100% restaura material original e descarta clone da GPU
    modelos.transparencia(['FJ_TEST_MEM'], 1.0);
    expect(mesh.material).toBe(matOriginal);
    expect(disposeSpy).toHaveBeenCalledTimes(1);
  });

  it('protege os segmentos hepáticos compartilhados ao descarregar sistema venoso', () => {
    const modelos = new GerenciadorModelosNormalizados();
    const grupoVenoso = new THREE.Group();
    const idFigado = IDS_FIGADO_BODYPARTS3D[0];

    const meshFigado = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial());
    meshFigado.name = idFigado;
    meshFigado.userData = { id: idFigado, sistema: 'digestive' };

    const meshVeia = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial());
    meshVeia.name = 'FJ_VEIA_TEST';
    meshVeia.userData = { id: 'FJ_VEIA_TEST', sistema: 'venous' };

    grupoVenoso.add(meshFigado, meshVeia);
    modelos.cenaRaiz.add(grupoVenoso);
    (modelos as any).pecasPorId.set(idFigado, meshFigado);
    (modelos as any).pecasPorId.set('FJ_VEIA_TEST', meshVeia);
    (modelos as any).cacheSistemas.set('corpo-humano/venoso.glb', grupoVenoso);

    modelos.descarregarSistema('venous');

    expect(modelos.obterPeca('FJ_VEIA_TEST')).toBeUndefined();
    expect(modelos.obterPeca(idFigado)).toBe(meshFigado);
    expect(modelos.cenaRaiz.children).toContain(grupoVenoso);
  });
});

describe('TTS Mobile (Android + Web) e Latim Clínico', () => {
  it('não anuncia nome em inglês como se fosse latim no dossiê clínico', () => {
    const dossie = gerarDossieClinico({
      id: 'PECA_SEM_LATIM_TEST',
      fma: 'FMA999999',
      nome_pt: 'Músculo esternocleidomastoídeo esquerdo',
      nome_en: 'Left sternocleidomastoid muscle',
      temTraducaoPt: true,
      sistema: 'muscular',
      sistema_pt: 'Sistema muscular',
      regiao: 'cabeca_pescoco',
      regiao_pt: 'Cabeça e pescoço',
    });

    expect(dossie.nomeLa).toBe('');
  });

  it('envia taxa cadenciada (0.78) e PT/Latim separados para AndroidNativeTTS.speakAnatomy', () => {
    vi.useFakeTimers();
    const speakAnatomy = vi.fn();
    const stop = vi.fn();
    let falando = false;
    const isSpeaking = vi.fn(() => falando);
    (window as any).AndroidNativeTTS = {
      speakAnatomy: (...args: any[]) => {
        falando = true;
        speakAnatomy(...args);
      },
      stop: () => {
        falando = false;
        stop();
      },
      isSpeaking,
    };

    const gaveta = new GavetaLateralAnatomica({
      onFocar: vi.fn(),
      onIsolar: vi.fn(),
      onAlternarTransparencia: vi.fn(),
      onOcultar: vi.fn(),
      onFechar: vi.fn(),
    });

    gaveta.definirVelocidadeVoz(0.65);
    gaveta.exibir({
      id: 'FJ_TEST',
      fma: 'FMA123',
      nomePt: 'Osso frontal',
      nomeEn: 'Frontal bone',
      nomeLa: 'Os frontale',
      sistema: 'Sistema esquelético',
      regiao: 'Cabeça',
      descricao: 'Teste',
      funcoes: 'Teste',
    });

    gaveta.pronunciarTermo();
    expect(speakAnatomy).toHaveBeenCalledWith('Osso frontal', 'Os frontale', 0.65);

    // Simula término da fala e limpa todos os timers sem leak
    falando = false;
    vi.advanceTimersByTime(250);
    expect(stop).toHaveBeenCalled();
  });

  it('no fallback Web Speech API usa pausa real de 450ms entre PT e Latim com taxa cadenciada', () => {
    vi.useFakeTimers();
    const falas: Array<{ text: string; rate: number; onend?: () => void }> = [];

    class FakeUtterance {
      text: string;
      lang = '';
      rate = 1;
      pitch = 1;
      volume = 1;
      voice: any = null;
      onend?: () => void;
      onerror?: () => void;
      constructor(text: string) {
        this.text = text;
      }
    }

    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);
    vi.stubGlobal('speechSynthesis', {
      speaking: false,
      cancel: vi.fn(),
      resume: vi.fn(),
      getVoices: vi.fn().mockReturnValue([]),
      speak: vi.fn((u: any) => falas.push(u)),
    });

    const gaveta = new GavetaLateralAnatomica({
      onFocar: vi.fn(),
      onIsolar: vi.fn(),
      onAlternarTransparencia: vi.fn(),
      onOcultar: vi.fn(),
      onFechar: vi.fn(),
    });
    gaveta.definirVelocidadeVoz(0.78);
    gaveta.exibir({
      id: 'FJ_TEST_WEB',
      fma: 'FMA456',
      nomePt: 'Músculo deltoide',
      nomeEn: 'Deltoid muscle',
      nomeLa: 'Musculus deltoideus',
      sistema: 'Sistema muscular',
      regiao: 'Membro superior',
      descricao: 'Teste',
      funcoes: 'Teste',
    });

    gaveta.pronunciarTermo();
    expect(falas).toHaveLength(1);
    expect(falas[0].text).toBe('Músculo deltoide');
    expect(falas[0].rate).toBe(0.78);

    // Termina primeira fala -> deve aguardar 450ms antes de falar latim
    falas[0].onend?.();
    expect(falas).toHaveLength(1);

    vi.advanceTimersByTime(460);
    expect(falas).toHaveLength(2);
    expect(falas[1].text).toBe('Em latim: Musculus deltoideus');
    expect(falas[1].rate).toBeLessThan(0.78);
  });
});

describe('Segurança, Busca, Histórico e Ergonomia Mobile', () => {
  it('neutraliza XSS na BarraBusca quando não há resultados', () => {
    const barra = new BarraBusca({
      containerPai: document.body,
      onSelecionar: vi.fn(),
    });
    barra.abrir();

    const input = document.querySelector<HTMLInputElement>('#input-busca-anatomica')!;
    input.value = '<img src=x onerror=alert(1)>';
    input.dispatchEvent(new Event('input'));

    const lista = document.querySelector('#busca-resultados')!;
    expect(lista.querySelector('img')).toBeNull();
    expect(lista.textContent).toContain('<img src=x onerror=alert(1)>');
  });

  it('indexa nervos periféricos e linfonodos/orelha na busca anatômica', () => {
    const indice = new IndiceBusca();
    const resNervo = indice.buscar('nervo', 10);
    const resLinfonodo = indice.buscar('linfonodo', 10);

    expect(resNervo.length).toBeGreaterThan(0);
    expect(resLinfonodo.length).toBeGreaterThan(0);
    expect(resNervo.every((r) => Boolean(r.malhaNome))).toBe(true);
  });

  it('sanitiza localStorage corrompido ou com valores NaN/fora de faixa', () => {
    localStorage.setItem(
      CHAVE_STORAGE_CONFIG,
      JSON.stringify({
        preset: 'invalido',
        limiteFps: -999,
        escalaResolucao: 'NaN',
        frequenciaCardiacaBpm: 9999,
        velocidadeVoz: 99,
      })
    );

    const cfg = carregarConfiguracoesSalvas();
    expect(cfg.preset).toBe('equilibrado');
    expect(cfg.limiteFps).toBeGreaterThanOrEqual(0);
    expect(cfg.escalaResolucao).toBeGreaterThanOrEqual(0.5);
    expect(cfg.frequenciaCardiacaBpm).toBe(180);
    expect(cfg.velocidadeVoz).toBe(1.2);

    const fallback = sanitizarConfiguracoes(null);
    expect(fallback.velocidadeVoz).toBe(0.78);
  });

  it('expõe gancho global para o botão Voltar nativo do Android respeitando prioridades', () => {
    const voltar = new GerenciadorBotaoVoltar();
    const ordem: string[] = [];
    let modalAberto = true;
    let gavetaAberta = true;

    voltar.registrar({
      prioridade: 50,
      estaAberto: () => gavetaAberta,
      fechar: () => {
        gavetaAberta = false;
        ordem.push('gaveta');
      },
    });
    voltar.registrar({
      prioridade: 100,
      estaAberto: () => modalAberto,
      fechar: () => {
        modalAberto = false;
        ordem.push('modal');
      },
    });

    expect((window as any).__executarBotaoVoltarAtlas()).toBe(true);
    expect((window as any).__executarBotaoVoltarAtlas()).toBe(true);
    expect((window as any).__executarBotaoVoltarAtlas()).toBe(false);
    expect(ordem).toEqual(['modal', 'gaveta']);
  });

  it('PainelConfiguracoes oculta BPM quando batimento está desligado e aplica velocidadeVoz', () => {
    const onMudarConfiguracao = vi.fn();
    const painel = new PainelConfiguracoes(document.body, {
      onAplicarPreset: vi.fn(),
      onMudarConfiguracao,
      onRestaurarPadrao: vi.fn(),
    });
    painel.abrir();

    const containerBpm = document.getElementById('container-config-bpm')!;
    expect(containerBpm.style.display).toBe('none');

    // Switch fantasma Quiz 3D não existe mais
    expect(document.getElementById('check-quiz')).toBeNull();

    // Selecionar velocidade Didática (0.65)
    const btnDidatica = document.querySelector<HTMLButtonElement>('[data-velocidade-voz="0.65"]')!;
    btnDidatica.click();
    expect(onMudarConfiguracao).toHaveBeenCalledWith(
      'velocidadeVoz',
      0.65,
      expect.objectContaining({ velocidadeVoz: 0.65 })
    );
  });

  it('GerenciadorHistorico desfaz ações em ordem LIFO sem perder estado', () => {
    const hist = new GerenciadorHistorico();
    let estado = 'inicial';

    hist.registrar({
      tipo: 'OCULTAR',
      descricao: 'Passo 1',
      desfazer: () => {
        estado = 'restaurado-1';
      },
    });
    hist.registrar({
      tipo: 'ISOLAR',
      descricao: 'Passo 2',
      desfazer: () => {
        estado = 'restaurado-2';
      },
    });

    expect(hist.desfazer()).toBe(true);
    expect(estado).toBe('restaurado-2');
    expect(hist.desfazer()).toBe(true);
    expect(estado).toBe('restaurado-1');
    expect(hist.desfazer()).toBe(false);
  });

  it('ignora erros benignos offline no APK (sem disparar tela vermelha falsa)', () => {
    expect(ehErroBenignoIgnoravel('ResizeObserver loop limit exceeded')).toBe(true);
    expect(ehErroBenignoIgnoravel('Failed to load https://fonts.googleapis.com/css2')).toBe(true);
    expect(ehErroBenignoIgnoravel('NotAllowedError: AudioContext blocked')).toBe(true);
    expect(ehErroBenignoIgnoravel('Erro ao carregar GLB: arquivo corrompido')).toBe(false);
  });

  it('garante cobertura 100% PT-BR sem termos híbridos em inglês nos manifestos', () => {
    const trad = traducoesPt as Record<string, string>;
    const proibidos =
      /\b(left|right|of|the|bone|muscle|artery|vein|nerve|head|part|ring|phalanx|hair|eyeball|eyelid|jaw|gingiva|check|tarsal plate|trochlea|ciliary|nasociliary|ganglion|to artery|brevis|cricothyroid|pre-hepatic)\b/i;

    const pecas = [
      ...((manifestoPrincipal as any).pecas || []),
      ...((manifestoNervos as any).pecas || []),
      ...((manifestoLinfatico as any).pecas || []),
    ];
    const invalidas = pecas.filter((p: any) => {
      const pt = trad[p.id] || p.nome_pt || '';
      return !pt || pt.includes('_') || proibidos.test(pt);
    });
    expect(invalidas).toEqual([]);
  });

  it('Calibrador Universal de Aparelho remove strings de Redmi/A14 e retorna perfil valido', () => {
    const diag = diagnosticarHardwareAparelho();
    expect(['entrada', 'intermediario', 'avancado']).toContain(diag.tier);
    expect(diag.fpsAlvo).toBeGreaterThanOrEqual(30);
    expect(diag.escalaAlvo).toBeGreaterThanOrEqual(0.5);

    const painel = new PainelConfiguracoes(document.body, {
      onAplicarPreset: vi.fn(),
      onMudarConfiguracao: vi.fn(),
      onRestaurarPadrao: vi.fn(),
    });
    painel.abrir();
    const html = document.body.innerHTML;
    expect(html).not.toMatch(/Redmi|Galaxy A14/i);
    expect(document.getElementById('btn-aplicar-perfil-universal')).not.toBeNull();
  });

  it('compartilha no maximo 12 materiais hemodinamicos entre centenas de vasos', () => {
    const modelos = new GerenciadorModelosNormalizados();
    for (let i = 0; i < 60; i++) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), new THREE.MeshStandardMaterial());
      mesh.position.set(0, (i % 10) * 0.2, 0);
      mesh.geometry.computeBoundingSphere();
      const sistema = i % 2 === 0 ? 'arterial' : 'venous';
      (modelos as any).aplicarAparenciaClinicaPBR(mesh, `VASO_${i}`, {
        id: `VASO_${i}`,
        nome_pt: sistema === 'arterial' ? 'Artéria teste' : 'Veia teste',
        nome_en: sistema === 'arterial' ? 'Test artery' : 'Test vein',
        sistema,
        sistema_pt: sistema,
        regiao: 'tronco',
        regiao_pt: 'Tronco',
        temTraducaoPt: true,
      });
    }
    const totalMateriaisFluxo = (modelos as any).cacheMateriaisFluxo.size;
    expect(totalMateriaisFluxo).toBeGreaterThan(0);
    expect(totalMateriaisFluxo).toBeLessThanOrEqual(12);
  });

  it('GerenciadorCorteAnatomico aplica planos Axial/Sagital/Coronal, inverte e desativa corretamente', () => {
    const fakeRenderer = {
      localClippingEnabled: false,
      clippingPlanes: [] as THREE.Plane[],
    } as unknown as THREE.WebGLRenderer;
    const onMudanca = vi.fn();
    const corte = new GerenciadorCorteAnatomico(fakeRenderer, onMudanca);

    expect(fakeRenderer.localClippingEnabled).toBe(true);
    expect(fakeRenderer.clippingPlanes).toHaveLength(0);

    corte.definirPlano('axial');
    expect(fakeRenderer.clippingPlanes).toHaveLength(1);
    expect(fakeRenderer.clippingPlanes[0].normal.y).toBe(-1);

    corte.alternarInversao();
    expect(fakeRenderer.clippingPlanes[0].normal.y).toBe(1);

    corte.definirPlano('sagital');
    corte.definirPorcentagem(25);
    expect(fakeRenderer.clippingPlanes[0].normal.x).toBe(1);

    corte.desativar();
    expect(fakeRenderer.clippingPlanes).toHaveLength(0);
    expect(onMudanca).toHaveBeenCalled();
  });

  it('QuizAnatomico3D sorteia estrutura, contabiliza acertos/erros/sequencia e encerra limpo', () => {
    const m1 = new THREE.Mesh();
    m1.name = 'FJ_FRONTAL';
    m1.visible = true;
    m1.userData = { nome_pt: 'Osso frontal' };

    const m2 = new THREE.Mesh();
    m2.name = 'FJ_FEMUR';
    m2.visible = true;
    m2.userData = { nome_pt: 'Fêmur direito' };

    const onFocarDica = vi.fn();
    const quiz = new QuizAnatomico3D(document.body, {
      obterCandidatos: () => [m1, m2],
      onFocarDica,
    });

    expect(quiz.iniciar()).toBe(true);
    expect(quiz.estaAtivo()).toBe(true);

    const alvo = quiz.obterEstado().alvo!;
    const errado = alvo === m1 ? m2 : m1;

    const rErro = quiz.avaliarToque(errado);
    expect(rErro.acertou).toBe(false);
    expect(quiz.obterEstado().erros).toBe(1);
    expect(quiz.obterEstado().sequencia).toBe(0);

    const rAcerto = quiz.avaliarToque(alvo);
    expect(rAcerto.acertou).toBe(true);
    expect(quiz.obterEstado().acertos).toBe(1);
    expect(quiz.obterEstado().sequencia).toBe(1);

    document.getElementById('btn-quiz-dica')?.click();
    expect(onFocarDica).toHaveBeenCalledWith(alvo);

    quiz.encerrar();
    expect(quiz.estaAtivo()).toBe(false);
  });

  it('CadernoEstudos persiste favoritos com camera no localStorage e abre/remove com seguranca', () => {
    const onAbrirFavorito = vi.fn();
    const caderno = new CadernoEstudos(document.body, { onAbrirFavorito });

    const salvo = caderno.alternarFavorito({
      id: 'FJ1252',
      nomePt: 'Gengiva da maxila',
      sistema: 'Sistema digestório',
      cameraPos: [0, 1.5, 0.4],
      cameraTarget: [0, 1.5, 0],
    });
    expect(salvo).toBe(true);
    expect(caderno.ehFavorito('FJ1252')).toBe(true);

    caderno.abrir();
    expect(caderno.estaAberto()).toBe(true);
    document.querySelector<HTMLButtonElement>('.caderno-item-abrir')?.click();
    expect(onAbrirFavorito).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'FJ1252', cameraPos: [0, 1.5, 0.4] })
    );

    caderno.remover('FJ1252');
    expect(caderno.listar()).toHaveLength(0);
  });
});
