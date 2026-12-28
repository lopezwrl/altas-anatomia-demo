import { vibrarToqueSutil } from './core/haptics';
import { inicializarBannerErros } from './core/error-banner';

inicializarBannerErros();
// ============================================================================
// src/main.ts
// Atlas de Anatomia 3D - Padrão Profissional Clínico.
// Integração Oficial de Modelos Normalizados:
// - BodyParts3D (2.234 peças em 15 sistemas + Fígado segmentado em 10 peças + vesícula)
// - Pulmões Z-Anatomy alinhados à traqueia do corpo (35 peças)
// - Complementos Z-Anatomy + Human Reference Atlas (24 peças)
// - Aparelho Reprodutor Feminino Z-Anatomy + Visible Human Female (11 peças)
// - Fisiologia em tempo real (Batimento Cardíaco BPM + Fluxo Sanguíneo arterial/venoso)
// ============================================================================

import * as THREE from 'three';
import { GerenciadorCena } from './core/scene';
import { GerenciadorCorteAnatomico } from './core/clipping';
import { GerenciadorCamera, TipoVistaAnatomica } from './core/camera';
import { GerenciadorModelosNormalizados, IDS_FIGADO_BODYPARTS3D } from './core/modelos';
import { GerenciadorSelecao } from './core/picking';
import { GerenciadorVisibilidade } from './core/visibility';
import { GerenciadorHistorico } from './core/history';
import { PainelInfo } from './ui/info-panel';
import { GavetaLateralAnatomica } from './ui/drawer';
import { BarraVisoes } from './ui/views-bar';
import { BarraFerramentas } from './ui/toolbar';
import { BarraBusca } from './ui/search-bar';
import { PainelFiltroSistemas } from './ui/system-toggle';
import { GuiaPassoAPasso } from './ui/onboarding';
import { TelaCatalogo } from './ui/catalog';
import { PreviaShowcase360 } from './ui/preview-360';
import { ControladorBiomecanica } from './anatomy/biomechanics';
import { gerarDossieClinico } from './anatomy/clinical-profile';
import { BarraMobileThumb } from './ui/mobile-bar';
import { GerenciadorBotaoVoltar } from './core/back-button';
import { QuizAnatomico3D } from './ui/quiz-3d';
import { CadernoEstudos } from './ui/study-bookmarks';
import {
  PainelConfiguracoes,
  carregarConfiguracoesSalvas,
  salvarConfiguracoes,
  ConfiguracoesAppV2,
  PresetQualidade,
} from './ui/settings-panel';
import manifestoData from '../data/manifesto.json';
import { iconeSvg } from './ui/icon';

// Elementos HTML base
const elementoCena = document.getElementById('cena') as HTMLElement;
const cardSelecao = document.getElementById('card-selecao') as HTMLElement;
const cardTitulo = document.getElementById('card-titulo') as HTMLElement;
const cardSubtitulo = document.getElementById('card-subtitulo') as HTMLElement;
const cardBadgeSistema = document.getElementById('card-badge-sistema') as HTMLElement | null;
const btnCardFicha = document.getElementById('btn-card-ficha') as HTMLElement | null;
const btnCardFechar = document.getElementById('btn-card-fechar') as HTMLElement | null;
const dicaGestos = document.getElementById('dica-gestos') as HTMLElement | null;

// Elementos da tela de carregamento inicial
const telaCarregamento = document.getElementById('tela-carregamento') as HTMLElement | null;
if (typeof document !== 'undefined' && !document.getElementById('btn-logo-app')) {
  document.body.classList.add('sem-logo-topo');
}
const progressoTexto = document.getElementById('progresso-texto') as HTMLElement | null;
const carregamentoStatusTexto = document.getElementById('carregamento-status-texto') as HTMLElement | null;
const barraProgressoIndicador = document.getElementById('barra-progresso-indicador') as HTMLElement | null;
const loaderContadorTexto = document.getElementById('loader-contador-texto') as HTMLElement | null;

async function iniciarAtlas(): Promise<void> {
  console.log('[Atlas 3D] Inicializando motor Three.js com modelos normalizados e iluminação clínica...');

  // Toast de aviso e ativação não intrusiva de Modo Leve se FPS < 24
  const exibirAvisoModoLeve = (fpsMedido: number) => {
    try {
      if (sessionStorage.getItem('atlas_aviso_modo_leve_dispensado')) return;
    } catch {}

    if (document.getElementById('toast-aviso-modo-leve')) return;

    const toast = document.createElement('div');
    toast.id = 'toast-aviso-modo-leve';
    toast.className = 'aviso-modo-leve-toast';
    toast.innerHTML = `
      <div class="aviso-modo-leve-conteudo">
        <span class="aviso-icone">${iconeSvg('zap', 20)}</span>
        <div class="aviso-texto">
          <strong>Taxa de quadros reduzida (~${fpsMedido} FPS)</strong>
          <span>O Modo Leve usa malhas otimizadas e materiais simples; alguns contornos podem perder detalhe.</span>
        </div>
        <button type="button" class="btn-ativar-leve" id="btn-ativar-modo-leve-toast">Ativar</button>
        <button type="button" class="btn-fechar-toast" id="btn-fechar-modo-leve-toast" aria-label="Fechar">${iconeSvg('x', 20)}</button>
      </div>
    `;
    document.body.appendChild(toast);

    document.getElementById('btn-ativar-modo-leve-toast')?.addEventListener('click', () => {
      painelConfiguracoes.aplicarPresetCompleto('leve');
      cena.definirQualidade('baixa');
      toast.remove();
    });

    document.getElementById('btn-fechar-modo-leve-toast')?.addEventListener('click', () => {
      try {
        sessionStorage.setItem('atlas_aviso_modo_leve_dispensado', 'true');
      } catch {}
      toast.remove();
    });
  };

  const exibirAvisoResolucaoAuto = (fpsMedido: number) => {
    if (
      document.getElementById('toast-ajuste-resolucao-auto') ||
      document.getElementById('toast-aviso-modo-leve')
    ) {
      return;
    }

    const toast = document.createElement('div');
    toast.id = 'toast-ajuste-resolucao-auto';
    toast.className = 'aviso-modo-leve-toast';
    toast.innerHTML = `
      <div class="aviso-modo-leve-conteudo">
        <span class="aviso-icone">${iconeSvg('zap', 20)}</span>
        <div class="aviso-texto">
          <strong>Ajuste automático de resolução</strong>
          <span>A escala foi reduzida para melhorar a fluidez (~${fpsMedido} FPS).</span>
        </div>
        <button type="button" class="btn-fechar-toast" aria-label="Fechar">${iconeSvg('x', 20)}</button>
      </div>
    `;
    document.body.appendChild(toast);
    toast.querySelector('.btn-fechar-toast')?.addEventListener('click', () => toast.remove());
  };

  // Configurações do App (Desempenho e Recursos - Etapas 3 e 4)
  let configuracoesAtuais = carregarConfiguracoesSalvas();
  let painelConfiguracoes: PainelConfiguracoes;

  // Badge discreto de FPS flutuante na tela (opcional pelo usuário)
  const badgeFpsFlutuante = document.createElement('div');
  badgeFpsFlutuante.id = 'contador-fps-flutuante';
  badgeFpsFlutuante.className = `contador-fps-flutuante ${configuracoesAtuais.mostrarContadorFps ? '' : 'oculta'}`;
  badgeFpsFlutuante.innerHTML = `<span>60 FPS</span>`;
  document.body.appendChild(badgeFpsFlutuante);

  // Áudio Sintético Sutil (Web Audio API) para feedback de toque
  let audioCtx: AudioContext | null = null;
  const tocarSomToque = () => {
    if (!configuracoesAtuais.sonsEfeitos) return;
    try {
      if (!audioCtx) {
        const AudioCtor = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtor) audioCtx = new AudioCtor();
      }
      if (audioCtx && audioCtx.state === 'suspended') {
        void audioCtx.resume();
      }
      if (audioCtx) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(560, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(280, audioCtx.currentTime + 0.04);
        gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.04);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.04);
      }
    } catch {}
  };

  // Narração em Voz Alta Sintética (SpeechSynthesis) em PT-BR com resiliência para mobile/Android
  let ultimaNarracaoGlobal: any = null;
  const narrarEstrutura = (nomePt: string, sistemaPt?: string) => {
    if (!configuracoesAtuais.narracaoVoz) return;
    const frase = sistemaPt ? `${nomePt}, ${sistemaPt}` : nomePt;
    if (!frase) return;

    const taxaVoz = Math.max(0.55, Math.min(1.2, configuracoesAtuais.velocidadeVoz || 0.78));
    const nativeTTS = typeof window !== 'undefined' ? (window as any).AndroidNativeTTS : null;
    if (nativeTTS && typeof nativeTTS.speakAnatomy === 'function') {
      try {
        nativeTTS.speakAnatomy(frase, '', taxaVoz);
        return;
      } catch (e) {
        console.warn('[Narração Nativa Android] Erro:', e);
      }
    } else if (nativeTTS && typeof nativeTTS.speak === 'function') {
      try {
        if (typeof nativeTTS.setSpeechRate === 'function') {
          nativeTTS.setSpeechRate(taxaVoz);
        }
        nativeTTS.speak(frase);
        return;
      } catch (e) {
        console.warn('[Narração Nativa Android] Erro:', e);
      }
    }

    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    try {
      if (typeof window.speechSynthesis.cancel === 'function') {
        window.speechSynthesis.cancel();
      }
      if (typeof window.speechSynthesis.resume === 'function') {
        window.speechSynthesis.resume();
      }

      const utterance = new SpeechSynthesisUtterance(frase);
      utterance.lang = 'pt-BR';
      utterance.rate = taxaVoz;
      utterance.pitch = 0.98;
      utterance.volume = 1.0;

      if (typeof window.speechSynthesis.getVoices === 'function') {
        const vozes = window.speechSynthesis.getVoices();
        if (vozes && vozes.length > 0) {
          const vozPt =
            vozes.find((v: any) => v.lang && v.lang.toLowerCase() === 'pt-br') ||
            vozes.find((v: any) => v.lang && v.lang.toLowerCase().startsWith('pt'));
          if (vozPt) utterance.voice = vozPt;
        }
      }

      ultimaNarracaoGlobal = utterance;
      (window as any).__ultimaNarracaoGlobal = utterance;

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn('[Narração] Erro:', e);
    }
  };

  // 1. Inicializar Cena WebGL com iluminação de 4 pontos + HDRI leve e ACES Filmic Tone Mapping
  const cena = new GerenciadorCena({
    container: elementoCena,
    antialiasing: configuracoesAtuais.antialiasing,
    onFpsMedido: (fps: number) => {
      filtroSistemas?.atualizarFpsBadge(fps);
      if (configuracoesAtuais.mostrarContadorFps) {
        badgeFpsFlutuante.classList.remove('oculta');
        const span = badgeFpsFlutuante.querySelector('span');
        if (span) span.textContent = `${fps} FPS`;
      } else {
        badgeFpsFlutuante.classList.add('oculta');
      }
    },
    onResolucaoAutoAjustada: (_escala, fps) => {
      exibirAvisoResolucaoAuto(fps);
    },
    onAvisoDesempenhoLento: (fps: number) => {
      exibirAvisoModoLeve(fps);
    },
  });

  // 2. Inicializar Câmera Perspectiva com zoom para o cursor e rotação 360° livre
  const corteAnatomico = new GerenciadorCorteAnatomico(cena.renderizador, () => {
    cena.solicitarRender(25);
  });
  let quiz3D: QuizAnatomico3D;
  let cadernoEstudos: CadernoEstudos;

  const camera = new GerenciadorCamera({
    largura: window.innerWidth,
    altura: window.innerHeight,
    elementoDom: elementoCena,
    onSolicitarRender: (frames) => cena.solicitarRender(frames),
    onEstadoInteracao: (interagindo) => {
      cena.definirInteracaoAtiva(interagindo);
      picking?.definirCameraEmMovimento(interagindo);
    },
  });

  // 3. Gerenciador de Modelos Normalizados
  const modelos = new GerenciadorModelosNormalizados({
    geometriaOtimizada: configuracoesAtuais.qualidadeGeometria === 'otimizada',
    shadersSimples: configuracoesAtuais.qualidadeShaders === 'simples',
  });
  cena.cena.add(modelos.cenaRaiz);

  // 4. Gerenciador de Visibilidade e Histórico (Desfazer)
  const visibilidade = new GerenciadorVisibilidade();
  let toolbar: BarraFerramentas;
  let mobileBar: BarraMobileThumb;
  let filtroSistemas: PainelFiltroSistemas;
  let catalogo: TelaCatalogo;
  let tutorialOnboarding: GuiaPassoAPasso;
  let biomecanica: ControladorBiomecanica;
  let previaShowcase360: PreviaShowcase360;
  let barraBusca: BarraBusca;

  const historico = new GerenciadorHistorico(30, (podeDesfazer) => {
    toolbar?.atualizarEstadoDesfazer(podeDesfazer);
    mobileBar?.atualizarEstadoDesfazer(podeDesfazer);
    gavetaLateral?.atualizarEstadoDesfazer(podeDesfazer);
  });

  // 5. Cartão Superior de Seleção
  let gavetaLateral: GavetaLateralAnatomica;
  let malhaAtiva: THREE.Mesh | null = null;
  let picking: GerenciadorSelecao;

  async function aplicarQualidadeVisual(
    geometria: 'completa' | 'otimizada',
    shadersSimples: boolean
  ): Promise<void> {
    const geometriaMudou = modelos.estaGeometriaOtimizada() !== (geometria === 'otimizada');
    const shadersMudaram = modelos.estaQualidadeShadersSimples() !== shadersSimples;
    if (!geometriaMudou && !shadersMudaram) return;

    picking?.limparSelecao();
    malhaAtiva = null;
    try {
      modelos.definirQualidadeShaders(shadersSimples);
      await modelos.definirGeometriaOtimizada(geometria === 'otimizada');
    } catch (erro) {
      const detalhe = erro instanceof Error ? erro.message : String(erro);
      console.error('[Atlas 3D] Não foi possível aplicar a qualidade visual selecionada:', erro);
      if (typeof (window as any).exibirErroNaTela === 'function') {
        (window as any).exibirErroNaTela('Falha ao aplicar qualidade visual', detalhe);
      }
      throw erro;
    } finally {
      picking?.reindexarSemLimpar();
      if (picking?.estaModoGhosting()) {
        picking.definirModoGhosting(true);
      }
      cena.solicitarRender(35);
    }
  }

  const painelInfo = new PainelInfo({
    elementoCard: cardSelecao,
    elementoTitulo: cardTitulo,
    elementoSubtitulo: cardSubtitulo,
    elementoBadgeSistema: cardBadgeSistema,
    btnFicha: btnCardFicha,
    btnFechar: btnCardFechar,
    onAbrirDetalhes: () => {
      if (malhaAtiva) {
        const info = modelos.obterInfoPeca(malhaAtiva.name);
        const dossie = gerarDossieClinico(info);
        gavetaLateral.exibir(dossie);
      }
    },
    onFechar: () => {
      malhaAtiva = null;
      picking.limparSelecao();
      toolbar.atualizarEstadoSelecao(false);
      mobileBar?.atualizarEstadoSelecao(false);
      cena.solicitarRender(25);
    },
  });

  // Controle de Batimento Cardíaco Global
  let batimentoGlobalAtivo = false;
  let batimentoAntesDoTour: boolean | null = null;
  const btnBatimentoTopo = document.createElement('button');
  btnBatimentoTopo.id = 'btn-batimento-cardiaco';
  btnBatimentoTopo.className = 'btn-controle-flutuante btn-batimento-cardiaco';
  btnBatimentoTopo.title = 'Ciclo Cardíaco Pulsátil (72 BPM)';
  btnBatimentoTopo.setAttribute('aria-label', 'Ciclo Cardíaco Pulsátil');
  btnBatimentoTopo.innerHTML = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"></path>
      <path d="M4.5 12h3l1.6-3.2 2.6 6.3 2.1-4.1 1.3 1h4.4"></path>
    </svg>
  `;
  document.body.appendChild(btnBatimentoTopo);

  let cardiacoAutoExibidoPeloBatimento = false;
  const alternarBatimentoGlobal = async (ativo?: boolean) => {
    batimentoGlobalAtivo = ativo !== undefined ? ativo : !batimentoGlobalAtivo;
    if (batimentoGlobalAtivo) {
      const tinhaCardiacoVisivelAntes = modelos
        .obterTodasMalhas()
        .some((m) => m.userData.sistema === 'cardiac' && m.visible);
      cardiacoAutoExibidoPeloBatimento = !tinhaCardiacoVisivelAntes;
      await modelos.carregarSistema('cardiac');
      const todas = modelos.obterTodasMalhas();
      for (const m of todas) {
        if (m.userData.sistema === 'cardiac') m.visible = true;
      }
      picking.reindexarSemLimpar();
    } else if (cardiacoAutoExibidoPeloBatimento) {
      // Restaura ocultação do coração se ele só foi exibido por causa do botão de batimento
      const todas = modelos.obterTodasMalhas();
      for (const m of todas) {
        if (m.userData.sistema === 'cardiac') m.visible = false;
      }
      cardiacoAutoExibidoPeloBatimento = false;
      picking.reindexarSemLimpar();
    }
    modelos.definirBatimentoCardiaco(batimentoGlobalAtivo);
    btnBatimentoTopo.classList.toggle('ativo', batimentoGlobalAtivo);
    filtroSistemas?.sincronizar(obterEstadoCamadas());
    catalogo?.sincronizar(obterEstadoCamadas());
    cena.solicitarRender(60);
  };
  btnBatimentoTopo.addEventListener('click', () => {
    void alternarBatimentoGlobal();
  });

  // Controle de Fluxo Sanguíneo Hemodinâmico (Artérias Vermelhas e Veias Azuis)
  let fluxoSanguineoAtivo = false;
  const btnFluxoTopo = document.createElement('button');
  btnFluxoTopo.id = 'btn-fluxo-sanguineo';
  btnFluxoTopo.className = 'btn-controle-flutuante btn-fluxo-sanguineo';
  btnFluxoTopo.title = 'Fluxo Hemodinâmico (Artérias Vermelhas e Veias Azuis)';
  btnFluxoTopo.setAttribute('aria-label', 'Fluxo Hemodinâmico');
  btnFluxoTopo.innerHTML = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M4 12c4-8 8-8 12 0s8 8 4 0"></path>
      <path d="m14 8 2 4-4 2"></path>
      <circle cx="6" cy="12" r="2" fill="currentColor"></circle>
    </svg>
  `;
  document.body.appendChild(btnFluxoTopo);

  let opacidadeMuscularAntesFluxo = 1.0;
  let arterialAutoExibidoPeloFluxo = false;
  let venosoAutoExibidoPeloFluxo = false;
  const alternarFluxoSanguineoGlobal = async (ativo?: boolean) => {
    fluxoSanguineoAtivo = ativo !== undefined ? ativo : !fluxoSanguineoAtivo;

    btnFluxoTopo.classList.toggle('ativo', fluxoSanguineoAtivo);
    mobileBar?.atualizarFluxoVisual(fluxoSanguineoAtivo);

    if (fluxoSanguineoAtivo) {
      const malhasAntes = modelos.obterTodasMalhas();
      arterialAutoExibidoPeloFluxo = !malhasAntes.some((m) => m.userData.sistema === 'arterial' && m.visible);
      venosoAutoExibidoPeloFluxo = !malhasAntes.some((m) => m.userData.sistema === 'venous' && m.visible);

      await modelos.carregarSistema('arterial');
      await modelos.carregarSistema('venous');
      const todas = modelos.obterTodasMalhas();
      for (const m of todas) {
        if (m.userData.sistema === 'arterial' || m.userData.sistema === 'venous') {
          m.visible = true;
        }
      }
      // Se os músculos estiverem visíveis e opacos, torna-os translúcidos (Raio-X suave a 28%)
      // para que a árvore vascular completa (artérias e veias pulsantes) fique nitidamente visível!
      const opacAtual = modelos.obterOpacidadeSistema('muscular');
      if (opacAtual > 0.45) {
        opacidadeMuscularAntesFluxo = opacAtual;
        modelos.definirOpacidadeSistema('muscular', 0.28);
      }
      picking.reindexarSemLimpar();
    } else {
      if (opacidadeMuscularAntesFluxo > 0.45) {
        modelos.definirOpacidadeSistema('muscular', opacidadeMuscularAntesFluxo);
      }
      if (arterialAutoExibidoPeloFluxo || venosoAutoExibidoPeloFluxo) {
        const todas = modelos.obterTodasMalhas();
        for (const m of todas) {
          if (arterialAutoExibidoPeloFluxo && m.userData.sistema === 'arterial') m.visible = false;
          if (venosoAutoExibidoPeloFluxo && m.userData.sistema === 'venous') m.visible = false;
        }
        arterialAutoExibidoPeloFluxo = false;
        venosoAutoExibidoPeloFluxo = false;
        picking.reindexarSemLimpar();
      }
    }

    modelos.definirFluxoSanguineo(fluxoSanguineoAtivo);
    btnFluxoTopo.classList.toggle('ativo', fluxoSanguineoAtivo);
    mobileBar?.atualizarFluxoVisual(fluxoSanguineoAtivo);
    filtroSistemas?.sincronizar(obterEstadoCamadas());
    catalogo?.sincronizar(obterEstadoCamadas());
    cena.solicitarRender(180);
  };
  btnFluxoTopo.addEventListener('click', () => {
    void alternarFluxoSanguineoGlobal();
  });

  // Botão Desktop Flutuante de Configurações (Engrenagem)
  const btnConfigDesktop = document.createElement('button');
  btnConfigDesktop.id = 'btn-configuracoes-desktop';
  btnConfigDesktop.className = 'btn-configuracoes-desktop';
  btnConfigDesktop.title = 'Configurações de Desempenho e Recursos';
  btnConfigDesktop.setAttribute('aria-label', 'Configurações');
  btnConfigDesktop.innerHTML = `
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="3"></circle>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
    </svg>
  `;
  document.body.appendChild(btnConfigDesktop);
  btnConfigDesktop.addEventListener('click', () => {
    painelConfiguracoes?.abrir();
  });

  const aplicarConfiguracaoIndividual = async (
    chave: keyof ConfiguracoesAppV2,
    valor: any,
    todas: ConfiguracoesAppV2
  ) => {
    configuracoesAtuais = { ...todas };

    switch (chave) {
      case 'limiteFps':
        cena.definirLimiteFps(valor as number);
        break;
      case 'escalaResolucao':
        cena.definirEscalaResolucao(valor as number);
        break;
      case 'antialiasing':
        configuracoesAtuais.antialiasing = Boolean(valor);
        break;
      case 'qualidadeShaders':
        await aplicarQualidadeVisual(todas.qualidadeGeometria, valor === 'simples');
        break;
      case 'qualidadeGeometria':
        await aplicarQualidadeVisual(valor, todas.qualidadeShaders === 'simples');
        break;
      case 'modoCanhoto':
        document.body.classList.toggle('modo-canhoto', Boolean(valor));
        break;
      case 'mostrarContadorFps':
        if (valor) {
          badgeFpsFlutuante.classList.remove('oculta');
        } else {
          badgeFpsFlutuante.classList.add('oculta');
        }
        break;
      case 'ajusteAutomaticoResolucao':
        cena.definirAjusteAutomaticoResolucao(Boolean(valor));
        break;
      case 'batimentoCardiaco':
        await alternarBatimentoGlobal(Boolean(valor));
        break;
      case 'respiracaoPulmoes':
        if (valor) {
          await modelos.carregarSistema('respiratory');
        }
        modelos.definirRespiracaoPulmoes(Boolean(valor));
        break;
      case 'fluxoSanguineo':
        await alternarFluxoSanguineoGlobal(Boolean(valor));
        break;
      case 'autoRotacao':
        camera.definirAutoRotacao(Boolean(valor));
        break;
      case 'ghostingOclusao':
        picking?.definirModoGhosting(Boolean(valor));
        toolbar?.definirEstadoTransparencia(Boolean(valor));
        mobileBar?.definirEstadoTransparencia(Boolean(valor));
        break;
      case 'modoReprodutorFeminino':
        await aplicarModoReprodutorFeminino(Boolean(valor), true);
        break;
      case 'frequenciaCardiacaBpm':
        modelos.definirBpm(Number(valor) || 72);
        break;
      case 'velocidadeVoz':
        gavetaLateral?.definirVelocidadeVoz(Number(valor) || 0.78);
        break;
      case 'narracaoVoz':
        if (!valor) {
          gavetaLateral?.interromperFala();
          const nativeTTS = typeof window !== 'undefined' ? (window as any).AndroidNativeTTS : null;
          if (nativeTTS && typeof nativeTTS.stop === 'function') {
            try { nativeTTS.stop(); } catch {}
          }
          if (typeof window !== 'undefined' && window.speechSynthesis) {
            window.speechSynthesis.cancel();
          }
        }
        break;
    }

    cena.solicitarRender(30);
  };

  const aplicarTodasConfiguracoes = async (config: ConfiguracoesAppV2) => {
    // 1. Snapshot da sessao de estudo anatomico atual (visibilidade por malha e por sistema)
    const malhasVisiveisAntes = new Set<string>();
    const todasMalhasAntes = new Set<string>();
    const sistemasVisiveisAntes = new Set<string>();
    for (const m of modelos.obterTodasMalhas()) {
      todasMalhasAntes.add(m.name);
      if (m.visible) {
        malhasVisiveisAntes.add(m.name);
        if (m.userData?.sistema) sistemasVisiveisAntes.add(m.userData.sistema);
      }
    }

    configuracoesAtuais = { ...config };

    cena.definirLimiteFps(config.limiteFps);
    cena.definirEscalaResolucao(config.escalaResolucao);
    cena.definirAjusteAutomaticoResolucao(Boolean(config.ajusteAutomaticoResolucao));
    await aplicarQualidadeVisual(config.qualidadeGeometria, config.qualidadeShaders === 'simples');

    document.body.classList.toggle('modo-canhoto', Boolean(config.modoCanhoto));

    if (config.mostrarContadorFps) {
      badgeFpsFlutuante.classList.remove('oculta');
    } else {
      badgeFpsFlutuante.classList.add('oculta');
    }

    camera.definirAutoRotacao(config.autoRotacao);
    picking?.definirModoGhosting(config.ghostingOclusao);
    toolbar?.definirEstadoTransparencia(config.ghostingOclusao);
    mobileBar?.definirEstadoTransparencia(config.ghostingOclusao);
    gavetaLateral?.definirVelocidadeVoz(config.velocidadeVoz || 0.78);

    // 2. Fisiologia e Animacoes:
    // Apenas sincroniza flags atuais sem ligar/desligar nada sozinho e sem alterar camadas.
    batimentoGlobalAtivo = Boolean(config.batimentoCardiaco);
    fluxoSanguineoAtivo = Boolean(config.fluxoSanguineo);
    modelos.definirBatimentoCardiaco(batimentoGlobalAtivo);
    btnBatimentoTopo.classList.toggle('ativo', batimentoGlobalAtivo);
    modelos.definirBpm(config.frequenciaCardiacaBpm || 72);
    modelos.definirFluxoSanguineo(fluxoSanguineoAtivo);
    btnFluxoTopo.classList.toggle('ativo', fluxoSanguineoAtivo);
    mobileBar?.atualizarFluxoVisual(fluxoSanguineoAtivo);
    modelos.definirRespiracaoPulmoes(Boolean(config.respiracaoPulmoes));

    // 3. Restaura fielmente a visibilidade sem perder sistemas quando troca geometria leve/completa
    if (malhasVisiveisAntes.size > 0 || sistemasVisiveisAntes.size > 0) {
      for (const m of modelos.obterTodasMalhas()) {
        if (todasMalhasAntes.has(m.name)) {
          m.visible = malhasVisiveisAntes.has(m.name);
        } else if (m.userData?.sistema) {
          m.visible = sistemasVisiveisAntes.has(m.userData.sistema);
        }
      }
    }

    if (config.modoReprodutorFeminino !== modelos.estaModoReprodutorFeminino()) {
      await aplicarModoReprodutorFeminino(Boolean(config.modoReprodutorFeminino), false);
    } else {
      modelos.aplicarExclusividadeSexo();
    }

    picking?.reindexarSemLimpar();

    const estadoRestaurado = obterEstadoCamadas();
    filtroSistemas?.sincronizar(estadoRestaurado);
    catalogo?.sincronizar(estadoRestaurado);

    cena.solicitarRender(45);
  };

  // 6. Drawer Lateral Deslizante (Ficha Anatômica Completa)
  gavetaLateral = new GavetaLateralAnatomica({
    onFocar: () => {
      if (malhaAtiva) {
        camera.focarMalha(malhaAtiva, 0.6);
        cena.solicitarRender(40);
      }
    },
    onIsolar: () => {
      if (malhaAtiva) {
        const todas = modelos.obterTodasMalhas();
        if (visibilidade.estaIsolado()) {
          visibilidade.restaurarIsolamento(todas);
          toolbar?.definirEstadoIsolar(false);
          mobileBar?.definirEstadoIsolar(false);
          gavetaLateral?.definirEstadoIsolar(false);
        } else {
          const estadoAntes = new Map<THREE.Mesh, boolean>();
          for (const m of todas) estadoAntes.set(m, m.visible);
          historico.registrarIsolar(todas, estadoAntes, visibilidade);

          visibilidade.isolar([malhaAtiva], todas);
          toolbar?.definirEstadoIsolar(true);
          mobileBar?.definirEstadoIsolar(true);
          gavetaLateral?.definirEstadoIsolar(true);
        }
        filtroSistemas?.sincronizar(obterEstadoCamadas());
        catalogo?.sincronizar(obterEstadoCamadas());
        cena.solicitarRender(30);
      }
    },
    onMostrarTudo: () => {
      const todas = modelos.obterTodasMalhas();
      visibilidade.redefinirTudo(todas);
      visibilidade.restaurarIsolamento(todas);
      toolbar?.desativarTodosModos();
      mobileBar?.definirEstadoIsolar(false);
      gavetaLateral?.definirEstadoIsolar(false);
      camera.focarCorpoInteiro(0.55);
      cena.solicitarRender(45);
    },
    onDesfazer: () => {
      historico.desfazer();
      if (!visibilidade.estaIsolado()) {
        toolbar?.definirEstadoIsolar(false);
        mobileBar?.definirEstadoIsolar(false);
        gavetaLateral?.definirEstadoIsolar(false);
      }
      cena.solicitarRender(35);
    },
    onAlternarTransparencia: () => {
      const novoModo = !picking.estaModoGhosting();
      picking.definirModoGhosting(novoModo);
      toolbar?.definirEstadoTransparencia(novoModo);
      cena.solicitarRender(20);
    },
    onAlternarRotulos: () => {
      const btnPin = document.getElementById('btn-alternar-pins') as HTMLButtonElement | null;
      btnPin?.click();
      cena.solicitarRender(20);
    },
    onAlternarBatimento: (ativo: boolean) => {
      void alternarBatimentoGlobal(ativo);
    },
    onOcultar: () => {
      if (malhaAtiva) {
        historico.registrarOcultar([malhaAtiva], visibilidade);
        visibilidade.ocultar([malhaAtiva]);
        picking.limparSelecao();
        cena.solicitarRender(15);
      }
    },
    onDescascar: () => {
      if (malhaAtiva) {
        historico.registrarOcultar([malhaAtiva], visibilidade);
        visibilidade.ocultar([malhaAtiva]);
        picking.limparSelecao();
        const proxima = picking.encontrarPecaAtras();
        if (proxima) {
          picking.selecionarMalha(proxima);
        }
        cena.solicitarRender(25);
      }
    },
    onAlternarFavorito: (dados) => {
      return cadernoEstudos.alternarFavorito({
        id: dados.id,
        nomePt: dados.nomePt,
        sistema: dados.sistema,
        cameraPos: [camera.camera.position.x, camera.camera.position.y, camera.camera.position.z],
        cameraTarget: [camera.controles.target.x, camera.controles.target.y, camera.controles.target.z],
      });
    },
    ehFavorito: (id) => cadernoEstudos?.ehFavorito(id) || false,
    onMudarOpacidadePeca: (id: string, opacidade: number) => {
      modelos.transparencia([id], opacidade);
      cena.solicitarRender(15);
    },
    onAbrirSegmentosFigado: () => {
      painelConfiguracoes?.abrir();
    },
    onFechar: () => {
      // fechado
    },
  });

  // 7. Barra de Visões Anatômicas (ANT, POS, LAT, MED, SUP, INF + RESET + GIRAR 360°)
  const barraVisoes = new BarraVisoes({
    containerPai: document.body,
    onSelecionarVista: (vista: TipoVistaAnatomica) => {
      camera.definirVistaAnatomica(vista, malhaAtiva || modelos.cenaRaiz || undefined);
      cena.solicitarRender(45);
    },
    onResetarVista: () => {
      camera.focarCorpoInteiro(0.55);
      cena.solicitarRender(45);
    },
    onAlternarAutoRotacao: (ativo: boolean) => {
      camera.definirAutoRotacao(ativo);
      cena.solicitarRender(20);
    },
    onFechar: () => {
      toolbar?.definirEstadoVisoes(false);
    },
  });

  // 8. Barra Inferior de Ferramentas (Toolbar Estilo Atlas Anatomy 3D)
  toolbar = new BarraFerramentas(document.body, {
    onOcultarInterface: () => {
      cardSelecao.classList.add('oculta');
      gavetaLateral.fechar();
      barraVisoes.ocultar();
    },
    onMostrarInterface: () => {
      if (malhaAtiva) cardSelecao.classList.remove('oculta');
    },
    onAlternarVisoes: () => {
      barraVisoes.alternar();
      barraVisoes.destacarBotao(camera.obterVistaAtiva());
    },
    onAlternarTransparencia: (ativo: boolean, _opacidade: number) => {
      picking.definirModoGhosting(ativo);
      cena.solicitarRender(20);
    },
    onMudarOpacidade: (opacidade: number) => {
      picking.definirOpacidadeGhosting(opacidade);
      cena.solicitarRender(20);
    },
    onCentralizar: () => {
      if (malhaAtiva) {
        camera.focarMalha(malhaAtiva, 0.55);
      } else {
        const visiveis = modelos.obterTodasMalhas().filter((m) => m.visible);
        camera.enquadrarMalhas(visiveis, 0.55);
      }
      cena.solicitarRender(45);
    },
    onAlternarIsolar: (ativo: boolean) => {
      const todas = modelos.obterTodasMalhas();
      if (ativo) {
        const selecionadas = picking.obterSelecionadas();
        if (selecionadas.length > 0) {
          const estadoAntes = new Map<THREE.Mesh, boolean>();
          for (const m of todas) estadoAntes.set(m, m.visible);
          historico.registrarIsolar(todas, estadoAntes, visibilidade);

          visibilidade.isolar(selecionadas, todas);
          toolbar?.definirEstadoIsolar(true);
          mobileBar?.definirEstadoIsolar(true);
          gavetaLateral?.definirEstadoIsolar(true);
        } else {
          toolbar.definirEstadoIsolar(false);
          mobileBar?.definirEstadoIsolar(false);
          gavetaLateral?.definirEstadoIsolar(false);
        }
      } else {
        visibilidade.restaurarIsolamento(todas);
        toolbar?.definirEstadoIsolar(false);
        mobileBar?.definirEstadoIsolar(false);
        gavetaLateral?.definirEstadoIsolar(false);
      }
      filtroSistemas?.sincronizar(obterEstadoCamadas());
      catalogo?.sincronizar(obterEstadoCamadas());
      cena.solicitarRender(30);
    },
    onAlternarSelecaoMultipla: (ativo: boolean) => {
      picking.definirModoMultiplo(ativo);
    },
    onOcultarPecas: () => {
      const selecionadas = picking.obterSelecionadas();
      if (selecionadas.length > 0) {
        historico.registrarOcultar(selecionadas, visibilidade);
        visibilidade.ocultar(selecionadas);
        picking.limparSelecao();
        cena.solicitarRender(20);
      }
    },
    onDesfazer: () => {
      historico.desfazer();
      toolbar?.definirEstadoIsolar(visibilidade.estaIsolado());
      mobileBar?.definirEstadoIsolar(visibilidade.estaIsolado());
      gavetaLateral?.definirEstadoIsolar(visibilidade.estaIsolado());
      cena.solicitarRender(20);
    },
    onRedefinir: () => {
      const todas = modelos.obterTodasMalhas();
      visibilidade.redefinirTudo(todas);
      corteAnatomico.desativar();
      picking.limparSelecao();
      picking.definirModoGhosting(false);
      toolbar.desativarTodosModos();
      camera.definirAutoRotacao(false);
      camera.focarCorpoInteiro(0.55);
      cena.solicitarRender(45);
    },
  });

  // 9. Barra de Busca Multilíngue (Ctrl + K) com carregamento sob demanda (Lazy Load)
  barraBusca = new BarraBusca({
    containerPai: document.body,
    onSelecionar: async (resultado) => {
      cancelarCargaCorpoCompleto();
      const malha = await modelos.garantirPecaCarregada(resultado.malhaNome);
      picking.reindexarSemLimpar();
      if (malha) {
        // Ao buscar, isola exclusivamente a peca pesquisada, tirando o que estava antes
        const todas = modelos.obterTodasMalhas();
        for (const m of todas) {
          m.visible = (m === malha);
        }
        visibilidade.isolar([malha], todas);
        toolbar?.definirEstadoIsolar(true);
        mobileBar?.definirEstadoIsolar(true);
        picking.selecionarMalha(malha);
        camera.focarMalha(malha, 0.55);

        const info = modelos.obterInfoPeca(malha.name);
        painelInfo.exibir(
          info.nome_pt,
          `${info.nome_en} (${info.fma || info.id})`,
          info.temTraducaoPt,
          info.sistema_pt
        );

        const estado = obterEstadoCamadas();
        filtroSistemas?.sincronizar(estado);
        catalogo?.sincronizar(estado);
        cena.solicitarRender(45);
      }
    },
  });

  // 10. Botão flutuante para abrir os 10 Segmentos do Fígado + Vesícula quando o Fígado estiver em foco
  const btnSegmentosFigado = document.createElement('button');
  btnSegmentosFigado.id = 'btn-toggle-figado';
  btnSegmentosFigado.className = 'btn-toggle-figado';
  btnSegmentosFigado.title = 'Abrir controle individual dos 10 Segmentos Hepáticos + Vesícula Biliar';
  btnSegmentosFigado.innerHTML = `
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
      <path d="M4 14c2-6 8-8 16-6 1 4-1 10-5 12-5 3-10 1-11-6z"/>
    </svg>
    <span>Segmentos Hepáticos & Opacidade (11 peças)</span>
  `;
  btnSegmentosFigado.style.position = 'fixed';
  btnSegmentosFigado.style.bottom = '136px';
  btnSegmentosFigado.style.left = '50%';
  btnSegmentosFigado.style.transform = 'translateX(-50%)';
  btnSegmentosFigado.style.zIndex = '90';
  btnSegmentosFigado.style.display = 'none';
  btnSegmentosFigado.style.alignItems = 'center';
  btnSegmentosFigado.style.gap = '8px';
  btnSegmentosFigado.style.padding = '8px 16px';
  btnSegmentosFigado.style.backgroundColor = 'rgba(7, 26, 38, 0.94)';
  btnSegmentosFigado.style.border = '1.5px solid #06b6d4';
  btnSegmentosFigado.style.borderRadius = '20px';
  btnSegmentosFigado.style.color = '#06b6d4';
  btnSegmentosFigado.style.fontSize = '12px';
  btnSegmentosFigado.style.fontWeight = '700';
  btnSegmentosFigado.style.cursor = 'pointer';
  btnSegmentosFigado.style.backdropFilter = 'blur(8px)';
  btnSegmentosFigado.style.boxShadow = '0 4px 16px rgba(0,0,0,0.6)';

  btnSegmentosFigado.addEventListener('click', () => {
    painelConfiguracoes?.abrir();
  });
  document.body.appendChild(btnSegmentosFigado);

  // Função auxiliar para alternar o Modo Reprodutor Feminino em toda a aplicação
  const aplicarModoReprodutorFeminino = async (ativo: boolean, focar = true): Promise<void> => {
    if (modelos.estaModoReprodutorFeminino() !== ativo) {
      picking?.limparSelecao();
      malhaAtiva = null;
    }
    const malhasFem = await modelos.alternarModoReprodutorFeminino(ativo);
    picking.reindexarSemLimpar();
    filtroSistemas?.sincronizarModoFeminino(ativo);
    painelConfiguracoes?.sincronizarModoFeminino(ativo);
    mobileBar?.atualizarEstadoSexo(ativo);
    catalogo?.atualizarBotaoModoFeminino(ativo);
    if (ativo && focar && malhasFem.length > 0) {
      camera.enquadrarMalhas(malhasFem, 0.6);
      picking.selecionarPorId('utero');
    }
    cena.solicitarRender(45);
  };

  // Indicador discreto de progresso ao carregar o corpo completo
  const indicadorStatus = document.createElement('div');
  indicadorStatus.className = 'status-carregamento-corpo oculta';
  indicadorStatus.setAttribute('role', 'status');
  document.body.appendChild(indicadorStatus);

  // Estado real da cena por sistema: "ligado" = carregado e com ao menos uma peça visível
  const obterEstadoCamadas = (): Record<string, { ativo: boolean }> => {
    const estado: Record<string, { ativo: boolean }> = {};
    for (const sis of manifestoData.sistemas) estado[sis.id] = { ativo: false };
    for (const m of modelos.obterTodasMalhas()) {
      const s = m.userData.sistema as string;
      if (estado[s] && m.visible) estado[s].ativo = true;
    }
    return estado;
  };

  const aplicarVisibilidadeExata = (idsAtivos: Iterable<string>): void => {
    const ids = Array.from(idsAtivos);
    const malhasPermitidas = new Set<THREE.Mesh>();
    for (const id of ids) {
      for (const malha of modelos.obterMalhasSistema(id)) {
        malhasPermitidas.add(malha);
      }
    }

    for (const malha of modelos.obterTodasMalhas()) {
      malha.visible = malhasPermitidas.has(malha) && malha.name !== 'pleura';
    }
  };

  // Corpo completo: carrega todos os sistemas (exceto a pele) e deixa tudo ligado
  let tokenCargaCorpoCompleto = 0;
  const cancelarCargaCorpoCompleto = (): void => {
    tokenCargaCorpoCompleto++;
    indicadorStatus.classList.add('oculta');
  };

  const ligarTodosSistemas = async (): Promise<void> => {
    const meuToken = ++tokenCargaCorpoCompleto;

    picking.limparSelecao();
    picking.definirModoGhosting(false);
    toolbar?.definirEstadoTransparencia(false);
    toolbar?.definirEstadoIsolar(false);
    visibilidade.redefinirTudo(modelos.obterTodasMalhas());
    camera.focarCorpoInteiro(0.55);

    const ids = manifestoData.sistemas.map((s) => s.id).filter((id) => id !== 'integumentary');
    indicadorStatus.classList.remove('oculta');

    try {
      for (let i = 0; i < ids.length; i++) {
        if (meuToken !== tokenCargaCorpoCompleto) return;
        const id = ids[i];
        indicadorStatus.textContent = `Carregando camadas do corpo… ${i + 1} de ${ids.length}`;
        filtroSistemas.definirCarregando(id, true);
        try {
          await modelos.carregarSistema(id);
        } catch (err) {
          console.error(`Erro ao carregar sistema ${id}:`, err);
        }
        if (meuToken !== tokenCargaCorpoCompleto) {
          filtroSistemas.definirCarregando(id, false);
          return;
        }
        picking.reindexarSemLimpar();
        for (const m of modelos.obterTodasMalhas()) {
          if (m.userData.sistema === id && m.name !== 'pleura') m.visible = true;
        }
        modelos.aplicarExclusividadeSexo();
        filtroSistemas.definirCarregando(id, false);
        filtroSistemas.sincronizar(obterEstadoCamadas());
        catalogo.sincronizar(obterEstadoCamadas());
        cena.solicitarRender(20);
      }

      if (meuToken !== tokenCargaCorpoCompleto) return;

      // Mantém a coerência com o modo feminino (oculta as peças masculinas correspondentes)
      if (modelos.estaModoReprodutorFeminino()) {
        await modelos.alternarModoReprodutorFeminino(true);
        picking.reindexarSemLimpar();
      } else {
        modelos.aplicarExclusividadeSexo();
      }
    } finally {
      if (meuToken === tokenCargaCorpoCompleto) {
        indicadorStatus.classList.add('oculta');
        const estado = obterEstadoCamadas();
        filtroSistemas.sincronizar(estado);
        catalogo.sincronizar(estado);
        cena.solicitarRender(45);
      }
    }
  };

  // 11. Painel de Camadas, Opacidade (0-100%), Fisiologia e Qualidade
  filtroSistemas = new PainelFiltroSistemas({
    containerPai: document.body,
    onAntesAbrir: () => {
      filtroSistemas.sincronizar(obterEstadoCamadas());
    },
    onAlternarCamada: async (sistemaId: string, visivel: boolean) => {
      const todasAntes = modelos.obterTodasMalhas();
      if (visibilidade.estaIsolado()) {
        visibilidade.restaurarIsolamento(todasAntes);
        toolbar?.definirEstadoIsolar(false);
        mobileBar?.definirEstadoIsolar(false);
      }
      if (visivel) {
        filtroSistemas.definirCarregando(sistemaId, true);
        try {
          await modelos.carregarSistema(sistemaId);
        } finally {
          filtroSistemas.definirCarregando(sistemaId, false);
        }
        picking.reindexarSemLimpar();
      } else {
        // Descarrega o sistema e descarta geometrias/materiais WebGL para liberar VRAM imediatamente
        modelos.descarregarSistema(sistemaId);
        picking.reindexarSemLimpar();
      }
      aplicarVisibilidadeExata(filtroSistemas.obterIdsAtivos());
      filtroSistemas.sincronizar(obterEstadoCamadas());
      catalogo.sincronizar(obterEstadoCamadas());
      cena.solicitarRender(30);
    },
    onDefinirCamadas: async (camadaIds: string[]) => {
      cancelarCargaCorpoCompleto();
      visibilidade.restaurarIsolamento(modelos.obterTodasMalhas());
      toolbar?.definirEstadoIsolar(false);
      mobileBar?.definirEstadoIsolar(false);

      const ativos = new Set(camadaIds);
      for (const sis of manifestoData.sistemas) {
        if (!ativos.has(sis.id)) modelos.descarregarSistema(sis.id);
      }

      for (const id of camadaIds) {
        filtroSistemas.definirCarregando(id, true);
        try {
          await modelos.carregarSistema(id);
        } catch (err) {
          console.error(`Erro ao carregar sistema ${id}:`, err);
        } finally {
          filtroSistemas.definirCarregando(id, false);
        }
      }

      picking.reindexarSemLimpar();
      aplicarVisibilidadeExata(camadaIds);
      const estado = obterEstadoCamadas();
      filtroSistemas.sincronizar(estado);
      catalogo.sincronizar(estado);
      cena.solicitarRender(30);
    },
    onMudarOpacidadeCamada: async (sistemaId: string, opacidade: number) => {
      await modelos.carregarSistema(sistemaId);
      picking.reindexarSemLimpar();
      modelos.definirOpacidadeSistema(sistemaId, opacidade);
      cena.solicitarRender(20);
    },
    onIsolarSistema: async (sistemaId: string) => {
      cancelarCargaCorpoCompleto();
      picking.limparSelecao();
      malhaAtiva = null;
      painelInfo.ocultar();
      gavetaLateral.fechar();

      await modelos.carregarSistema(sistemaId);
      picking.atualizarModeloRaiz(modelos.cenaRaiz);

      const todas = modelos.obterTodasMalhas();
      const visiveis = modelos.obterMalhasSistema(sistemaId);

      visibilidade.isolar(visiveis, todas);
      toolbar?.definirEstadoIsolar(true);
      picking.definirModoGhosting(false);
      toolbar.definirEstadoTransparencia(false);
      filtroSistemas.sincronizar(obterEstadoCamadas());
      camera.enquadrarMalhas(visiveis, 0.55);
      cena.solicitarRender(45);
    },
    onDefinirTodos: (ativo: boolean) => {
      if (ativo) {
        void ligarTodosSistemas();
        return;
      }
      cancelarCargaCorpoCompleto();
      const todas = modelos.obterTodasMalhas();
      visibilidade.redefinirTudo(todas);
      for (const m of todas) m.visible = false;
      picking.definirModoGhosting(false);
      toolbar.definirEstadoTransparencia(false);
      toolbar.definirEstadoIsolar(false);
      mobileBar?.definirEstadoIsolar(false);
      const estado = obterEstadoCamadas();
      filtroSistemas.sincronizar(estado);
      catalogo.sincronizar(estado);
      cena.solicitarRender(45);
    },
    onAlternarRaioX: (ativo: boolean) => {
      picking.definirModoGhosting(ativo);
      toolbar.definirEstadoTransparencia(ativo);
      cena.solicitarRender(25);
    },
    onAlternarBatimento: async (ativo: boolean) => {
      void alternarBatimentoGlobal(ativo);
    },
    onMudarBpm: (bpm: number) => {
      modelos.definirBpm(bpm);
      cena.solicitarRender(15);
    },
    onAlternarFluxoSanguineo: async (ativo: boolean) => {
      await alternarFluxoSanguineoGlobal(ativo);
    },
    onAlternarModoFeminino: async (ativo: boolean) => {
      await aplicarModoReprodutorFeminino(ativo, true);
    },
    onMudarQualidade: (qualidade) => {
      cena.definirQualidade(qualidade);
    },
    onMudarLimiteFps: (fps) => {
      cena.definirLimiteFps(fps);
      cena.solicitarRender(15);
    },
    onSelecionarSegmentoFigado: async (id: string) => {
      await modelos.carregarFigadoBodyParts3D();
      picking.reindexarSemLimpar();
      const malha = modelos.obterPeca(id);
      if (malha) {
        malha.visible = true;
        picking.selecionarMalha(malha);
        camera.focarMalha(malha, 0.55);
        cena.solicitarRender(45);
      }
    },
    onAlternarVisibilidadeSegmentoFigado: async (id: string, visivel: boolean) => {
      await modelos.carregarFigadoBodyParts3D();
      const malha = modelos.obterPeca(id);
      if (malha) {
        malha.visible = visivel;
        cena.solicitarRender(20);
      }
    },
    onMudarOpacidadeSegmentoFigado: async (id: string, opacidade: number) => {
      await modelos.carregarFigadoBodyParts3D();
      modelos.transparencia([id], opacidade);
      cena.solicitarRender(20);
    },
  });

  cena.onMudarQualidade((novaQualidade, fps) => {
    filtroSistemas.atualizarQualidadeVisual(novaQualidade, fps);
  });
  filtroSistemas.atualizarQualidadeVisual(cena.obterQualidadeAtual(), 60);

  // 12. Showcase e Modal de Prévia Interativa em 360°
  previaShowcase360 = new PreviaShowcase360({
    containerPai: document.body,
    onEntrarOrgao: async (orgao) => {
      cancelarCargaCorpoCompleto();
      picking.limparSelecao();
      malhaAtiva = null;
      painelInfo.ocultar();
      gavetaLateral.fechar();

      const visibilidadeAntesDoTour = new Map(
        modelos.obterTodasMalhas().map((malha) => [malha, malha.visible] as const)
      );

      // Carregar sistema do órgão sob demanda
      await modelos.carregarSistema(orgao.sistemaId);
      if (orgao.sistemaId === 'digestive') {
        await modelos.carregarFigadoBodyParts3D();
      }
      picking.reindexarSemLimpar();

      const todas = modelos.obterTodasMalhas();
      const visiveis: THREE.Mesh[] = [];
      const malhasAlvo: THREE.Mesh[] = [];

      for (const m of todas) {
        let exibir = false;
        const id = m.name || m.userData.id;
        const eAlvo = orgao.alvoIds.includes(id) || orgao.alvoIds.includes(m.name);

        if (orgao.id === 'cerebro') {
          // No cérebro, focar no encéfalo e nervos da cabeça (evita afastar a câmera pros pés)
          exibir = m.userData.sistema === 'nervous' && (
            m.userData.regiao === 'cabeca_pescoco' || 
            eAlvo || 
            id.toLowerCase().includes('brain') || 
            id.toLowerCase().includes('cerebr')
          );
        } else if (orgao.id === 'coracao') {
          exibir = m.userData.sistema === 'cardiac' || eAlvo;
        } else if (orgao.id === 'pulmoes') {
          exibir = (m.userData.sistema === 'respiratory' || id.includes('lung') || id === 'trachea') && id !== 'pleura';
        } else if (orgao.id === 'figado') {
          exibir = id.toLowerCase().includes('liver') || id.toLowerCase().includes('gallbladder') || eAlvo;
        } else if (orgao.id === 'rins') {
          exibir = m.userData.sistema === 'urinary' || eAlvo;
        } else if (orgao.id === 'esqueleto') {
          exibir = m.userData.sistema === 'skeletal';
        } else {
          exibir = m.userData.sistema === orgao.sistemaId;
        }

        if (exibir) {
          visiveis.push(m);
          if (eAlvo) malhasAlvo.push(m);
        }
      }

      for (const malha of todas) {
        malha.visible = visibilidadeAntesDoTour.get(malha) ?? false;
      }
      visibilidade.isolar(visiveis, todas);
      toolbar?.definirEstadoIsolar(true);
      filtroSistemas.sincronizar(obterEstadoCamadas());

      const malhasFoco = malhasAlvo.length > 0 ? malhasAlvo : visiveis;
      if (malhasFoco.length > 0) {
        camera.enquadrarMalhas(malhasFoco, 0.50);
        camera.definirAutoRotacao(true);
      }

      if (orgao.temBatimento) {
        batimentoAntesDoTour = batimentoGlobalAtivo;
        await alternarBatimentoGlobal(true);
      }

      cena.solicitarRender(60);
    },
    onSairTour: () => {
      camera.definirAutoRotacao(false);
      if (batimentoAntesDoTour !== null) {
        void alternarBatimentoGlobal(batimentoAntesDoTour);
        batimentoAntesDoTour = null;
      }
      visibilidade.restaurarIsolamento(modelos.obterTodasMalhas());
      toolbar?.definirEstadoIsolar(false);
      filtroSistemas.sincronizar(obterEstadoCamadas());
      camera.focarCorpoInteiro(0.55);
      cena.solicitarRender(45);
    },
    onAlternarBatimento: (ativo) => {
      void alternarBatimentoGlobal(ativo);
    },
    onAlternarRotacao: (ativa: boolean) => {
      camera.definirAutoRotacao(ativa);
      cena.solicitarRender(30);
    },
  });

  // 12.5. Controlador de Biomecânica e Movimento Articular
  biomecanica = new ControladorBiomecanica({
    containerPai: document.body,
    modelos,
    camera,
    onSolicitarRender: (frames) => cena.solicitarRender(frames),
    onEstadoMudou: (ativo) => {
      if (ativo) {
        cancelarCargaCorpoCompleto();
        picking.limparSelecao();
        malhaAtiva = null;
        painelInfo.ocultar();
        gavetaLateral.fechar();
      } else {
        picking.reindexarSemLimpar();
        const estadoRestaurado = obterEstadoCamadas();
        filtroSistemas?.sincronizar(estadoRestaurado);
        catalogo?.sincronizar(estadoRestaurado);
        cena.solicitarRender(45);
      }
    },
  });

  // 13. Tela de Catálogo (Navegação por Região, Sistema, Órgãos e Complementos)
  catalogo = new TelaCatalogo({
    containerPai: document.body,
    onVoltarAo3D: () => {
      const visiveis = modelos.obterTodasMalhas().filter((m) => m.visible && m.name !== 'pleura');
      if (visiveis.length > 0) {
        camera.enquadrarMalhas(visiveis, 0.55);
      } else {
        camera.focarCorpoInteiro(0.55);
      }
      cena.solicitarRender(35);
    },
    onAbrirCamadas: () => {
      filtroSistemas.abrir();
    },
    onSelecionarOrgao: async (orgaoId: string) => {
      cancelarCargaCorpoCompleto();
      btnSegmentosFigado.style.display = 'none';
      try {
        const malhasDoOrgao = await modelos.carregarOrgao(orgaoId);
        picking.atualizarModeloRaiz(modelos.cenaRaiz);
        filtroSistemas.sincronizar(obterEstadoCamadas());
        camera.enquadrarMalhas(malhasDoOrgao, 0.55);
        cena.solicitarRender(45);
      } catch (err) {
        console.error(`Erro ao carregar órgão ${orgaoId}:`, err);
      }
    },
    onSelecionarPulmoes: async () => {
      cancelarCargaCorpoCompleto();
      btnSegmentosFigado.style.display = 'none';
      try {
        const grupo = await modelos.carregarPulmoes();
        await modelos.carregarSistema('respiratory');
        picking.atualizarModeloRaiz(modelos.cenaRaiz);

        const idsPulmoes = new Set<string>();
        grupo.traverse((o) => {
          if ((o as THREE.Mesh).isMesh && o.name !== 'pleura') {
            idsPulmoes.add(o.name);
          }
        });
        idsPulmoes.add('FJ2541');
        idsPulmoes.add('trachea');

        modelos.mostrarSomente(idsPulmoes);

        const malhasVisiveis: THREE.Mesh[] = [];
        for (const id of idsPulmoes) {
          const m = modelos.obterPeca(id);
          if (m) {
            m.visible = true;
            malhasVisiveis.push(m);
          }
        }

        visibilidade.isolar(malhasVisiveis, modelos.obterTodasMalhas());
        toolbar?.definirEstadoIsolar(true);
        picking.limparSelecao();
        filtroSistemas.sincronizar(obterEstadoCamadas());
        camera.enquadrarMalhas(malhasVisiveis, 0.55);
        picking.atualizarModeloRaiz(modelos.cenaRaiz);
        cena.solicitarRender(45);
      } catch (err) {
        console.error('Erro ao carregar pulmões:', err);
      }
    },
    onSelecionarComplemento: async (grupoId: string) => {
      cancelarCargaCorpoCompleto();
      try {
        // Caso 1: Fígado Segmentado BodyParts3D (10 segmentos hepáticos + vesícula biliar)
        if (grupoId === 'figado') {
          btnSegmentosFigado.style.display = 'flex';
          const malhasFigado = await modelos.carregarFigadoBodyParts3D();
          picking.atualizarModeloRaiz(modelos.cenaRaiz);

          modelos.mostrarSomente([...IDS_FIGADO_BODYPARTS3D]);
          visibilidade.isolar(malhasFigado, modelos.obterTodasMalhas());
          toolbar?.definirEstadoIsolar(true);
          picking.limparSelecao();
          filtroSistemas.sincronizar(obterEstadoCamadas());
          camera.enquadrarMalhas(malhasFigado, 0.55);
          cena.solicitarRender(45);
          return;
        }

        btnSegmentosFigado.style.display = 'none';

        // Caso 2: Aparelho Reprodutor Feminino (11 peças: útero, colo, vagina, tubas, ovários e mamas)
        if (grupoId === 'reprodutor_feminino' || grupoId === 'utero_ovarios' || grupoId === 'mamas') {
          await aplicarModoReprodutorFeminino(true, false);

          let idsFem: string[] = [];
          if (grupoId === 'utero_ovarios') {
            idsFem = [
              'utero',
              'colo_do_utero',
              'vagina',
              'tuba_uterina_esq',
              'tuba_uterina_dir',
              'ovario_esq',
              'ovario_dir',
            ];
          } else if (grupoId === 'mamas') {
            idsFem = [
              'glandula_mamaria_esq',
              'glandula_mamaria_dir',
              'ductos_lactiferos_esq',
              'ductos_lactiferos_dir',
            ];
          } else {
            idsFem = [
              'utero',
              'colo_do_utero',
              'vagina',
              'tuba_uterina_esq',
              'tuba_uterina_dir',
              'ovario_esq',
              'ovario_dir',
              'glandula_mamaria_esq',
              'glandula_mamaria_dir',
              'ductos_lactiferos_esq',
              'ductos_lactiferos_dir',
            ];
          }

          modelos.mostrarSomente(idsFem);
          const malhasFem = idsFem
            .map((id) => modelos.obterPeca(id))
            .filter((m): m is THREE.Mesh => m !== undefined);

          visibilidade.isolar(malhasFem, modelos.obterTodasMalhas());
          toolbar?.definirEstadoIsolar(true);
          picking.atualizarModeloRaiz(modelos.cenaRaiz);
          filtroSistemas.sincronizar(obterEstadoCamadas());
          camera.enquadrarMalhas(malhasFem, 0.55);
          if (malhasFem.length > 0) {
            picking.selecionarMalha(malhasFem[0]);
          }
          cena.solicitarRender(45);
          return;
        }

        // Caso 3: Linfonodos Regionais (154 grupos)
        if (grupoId === 'linfonodos_regionais') {
          await modelos.carregarLinfaticoOrelha();
          picking.atualizarModeloRaiz(modelos.cenaRaiz);
          const idsLinfo = modelos.obterIdsLinfonodos();
          modelos.mostrarSomente(idsLinfo);
          const malhasLinfo = idsLinfo
            .map((id) => modelos.obterPeca(id))
            .filter((m): m is THREE.Mesh => m !== undefined);
          visibilidade.isolar(malhasLinfo, modelos.obterTodasMalhas());
          toolbar?.definirEstadoIsolar(true);
          filtroSistemas.sincronizar(obterEstadoCamadas());
          camera.enquadrarMalhas(malhasLinfo, 0.6);
          cena.solicitarRender(45);
          return;
        }

        // Caso 4: Nervos Periféricos e Plexos
        if (grupoId === 'vago' || grupoId === 'plexo_braquial' || grupoId === 'plexo_lombossacral') {
          await modelos.carregarNervos();
          picking.atualizarModeloRaiz(modelos.cenaRaiz);
          let idsNervos: string[] = [];
          if (grupoId === 'vago') {
            idsNervos = ['vagus_nerve_x_l', 'vagus_nerve_x_r'];
          } else if (grupoId === 'plexo_braquial') {
            idsNervos = modelos.obterIdsNervosPorGrupo('plexo_braquial');
          } else if (grupoId === 'plexo_lombossacral') {
            idsNervos = modelos.obterIdsNervosPorGrupo('plexo_lombossacral');
          }
          modelos.mostrarSomente(idsNervos);
          const malhasNervos = idsNervos
            .map((id) => modelos.obterPeca(id))
            .filter((m): m is THREE.Mesh => m !== undefined);
          visibilidade.isolar(malhasNervos, modelos.obterTodasMalhas());
          toolbar?.definirEstadoIsolar(true);
          filtroSistemas.sincronizar(obterEstadoCamadas());
          camera.enquadrarMalhas(malhasNervos, 0.55);
          if (idsNervos.length > 0) {
            picking.selecionarPorId(idsNervos[0]);
          }
          cena.solicitarRender(45);
          return;
        }

        // Caso 5: Ouvido Interno e Nervos Auditivos (14 peças)
        if (grupoId === 'orelha_interna') {
          await modelos.carregarLinfaticoOrelha();
          await modelos.carregarNervos();
          picking.atualizarModeloRaiz(modelos.cenaRaiz);
          const idsOuvido = modelos.obterIdsOuvido();
          modelos.mostrarSomente(idsOuvido);
          const malhasOuvido = idsOuvido
            .map((id) => modelos.obterPeca(id))
            .filter((m): m is THREE.Mesh => m !== undefined);
          visibilidade.isolar(malhasOuvido, modelos.obterTodasMalhas());
          toolbar?.definirEstadoIsolar(true);
          filtroSistemas.sincronizar(obterEstadoCamadas());
          camera.enquadrarMalhas(malhasOuvido, 0.45);
          cena.solicitarRender(45);
          return;
        }

        // Caso 6: 24 Peças Complementares (Z-Anatomy + Human Reference Atlas)
        await modelos.carregarComplementos();
        picking.atualizarModeloRaiz(modelos.cenaRaiz);

        let idsParaMostrar: string[] = [];
        if (grupoId === 'ceco') {
          await modelos.carregarSistema('digestive');
          picking.atualizarModeloRaiz(modelos.cenaRaiz);
          idsParaMostrar = ['ceco', 'FJ2599', 'FJ2566'];
        } else if (grupoId === 'colo_sigmoide') {
          idsParaMostrar = ['colo_sigmoide'];
        } else if (grupoId === 'parotidas') {
          idsParaMostrar = [
            'glandula_parotida_esq',
            'glandula_parotida_dir',
            'parotida_acessoria_esq',
            'parotida_acessoria_dir',
          ];
        } else if (grupoId === 'peritoneo_omento') {
          idsParaMostrar = ['omento_maior', 'omento_menor', 'mesocolo', 'meso_apendice'];
        } else if (grupoId === 'tireoide') {
          idsParaMostrar = [
            'glandula_tireoide',
            'paratireoide_sup_esq',
            'paratireoide_sup_dir',
            'paratireoide_inf_esq',
            'paratireoide_inf_dir',
          ];
        } else if (grupoId === 'ossiculos_ouvido') {
          idsParaMostrar = [
            'martelo_esq',
            'martelo_dir',
            'bigorna_esq',
            'bigorna_dir',
            'estribo_esq',
            'estribo_dir',
          ];
        } else if (grupoId === 'medula_espinhal') {
          idsParaMostrar = ['medula_subst_branca', 'medula_corno_ant', 'medula_corno_post'];
        }

        modelos.mostrarSomente(idsParaMostrar);
        const malhasVisiveis = idsParaMostrar
          .map((id) => modelos.obterPeca(id))
          .filter((m): m is THREE.Mesh => m !== undefined);

        visibilidade.isolar(malhasVisiveis, modelos.obterTodasMalhas());
        toolbar?.definirEstadoIsolar(true);
        filtroSistemas.sincronizar(obterEstadoCamadas());
        camera.enquadrarMalhas(malhasVisiveis, 0.55);
        if (grupoId === 'ceco') {
          picking.selecionarPorId('ceco');
        }
        cena.solicitarRender(45);
      } catch (err) {
        console.error(`Erro ao carregar complemento ${grupoId}:`, err);
      }
    },
    onAlternarSistema: async (sistemaId: string, ativo: boolean) => {
      cancelarCargaCorpoCompleto();
      btnSegmentosFigado.style.display = 'none';
      const todasAntes = modelos.obterTodasMalhas();
      if (visibilidade.estaIsolado()) {
        visibilidade.restaurarIsolamento(todasAntes);
        toolbar?.definirEstadoIsolar(false);
        mobileBar?.definirEstadoIsolar(false);
      }
      if (ativo) {
        filtroSistemas.definirCarregando(sistemaId, true);
        try {
          await modelos.carregarSistema(sistemaId);
        } finally {
          filtroSistemas.definirCarregando(sistemaId, false);
        }
        picking.reindexarSemLimpar();
        const todas = modelos.obterTodasMalhas();
        for (const m of todas) {
          if (m.userData.sistema === sistemaId) {
            m.visible = m.name === 'pleura' ? false : true;
          }
        }
      } else {
        modelos.descarregarSistema(sistemaId);
        picking.reindexarSemLimpar();
      }
      const estadoAtual = obterEstadoCamadas();
      filtroSistemas.sincronizar(estadoAtual);
      catalogo.sincronizar(estadoAtual);
      cena.solicitarRender(30);
    },
    onIsolarSistema: async (sistemaId: string) => {
      cancelarCargaCorpoCompleto();
      btnSegmentosFigado.style.display = 'none';
      try {
        await modelos.carregarSistema(sistemaId);
        picking.atualizarModeloRaiz(modelos.cenaRaiz);

        const todas = modelos.obterTodasMalhas();
        const visiveis = modelos.obterMalhasSistema(sistemaId);

        visibilidade.isolar(visiveis, todas);
        toolbar?.definirEstadoIsolar(true);
        mobileBar?.definirEstadoIsolar(true);
        picking.limparSelecao();
        const estado = obterEstadoCamadas();
        filtroSistemas.sincronizar(estado);
        catalogo.sincronizar(estado);
        camera.enquadrarMalhas(visiveis, 0.55);
        cena.solicitarRender(45);
      } catch (err) {
        console.error(`Erro ao isolar sistema ${sistemaId}:`, err);
      }
    },
    onDefinirTodosSistemas: (ativo: boolean) => {
      if (ativo) {
        void ligarTodosSistemas();
        return;
      }
      cancelarCargaCorpoCompleto();
      const todas = modelos.obterTodasMalhas();
      visibilidade.redefinirTudo(todas);
      for (const m of todas) m.visible = false;
      picking.definirModoGhosting(false);
      toolbar?.desativarTodosModos();
      const estado = obterEstadoCamadas();
      filtroSistemas.sincronizar(estado);
      catalogo.sincronizar(estado);
      cena.solicitarRender(45);
    },
    onAlternarModoFeminino: async (ativo: boolean) => {
      await aplicarModoReprodutorFeminino(ativo, true);
    },
    onAbrirCreditos: () => {
      const modal = document.getElementById('modal-creditos');
      modal?.classList.remove('oculta');
    },
  });

  
  // Ergonomia: Menu de proximidade e ambiguidade para toque preciso
  let popupProximidade = document.getElementById('popup-proximidade-anatomica');
  if (!popupProximidade) {
    popupProximidade = document.createElement('div');
    popupProximidade.id = 'popup-proximidade-anatomica';
    popupProximidade.className = 'popup-proximidade oculta';
    popupProximidade.innerHTML = `
      <div class="proximidade-cabecalho">
        <div class="proximidade-titulo-wrap">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg>
          <span>Peças sob o toque</span>
        </div>
        <button type="button" class="btn-fechar-proximidade" id="btn-fechar-proximidade" title="Fechar lista sem desmarcar peça" aria-label="Fechar lista">×</button>
      </div>
      <div class="proximidade-chips" id="proximidade-chips-container"></div>
    `;
    ['pointerdown', 'mousedown', 'touchstart', 'click'].forEach((evt) => {
      popupProximidade!.addEventListener(evt, (e) => e.stopPropagation());
    });
    popupProximidade.querySelector('#btn-fechar-proximidade')?.addEventListener('click', (e) => {
      e.stopPropagation();
      ocultarPopupProximidade();
    });
    document.body.appendChild(popupProximidade);
  }

  let timerProximidade: any = null;
  const exibirPopupProximidade = (pecas: THREE.Mesh[]) => {
    if (!popupProximidade) return;
    const container = popupProximidade.querySelector('#proximidade-chips-container');
    if (!container) return;
    container.innerHTML = '';

    pecas.forEach((p, idx) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `chip-proximidade ${idx === 0 ? 'ativo' : ''}`;
      chip.textContent = p.userData.nome_pt || p.name;
      chip.addEventListener('click', (e) => {
        e.stopPropagation();
        picking.selecionarMalha(p);
        vibrarToqueSutil(15);
        container.querySelectorAll('.chip-proximidade').forEach((c) => c.classList.remove('ativo'));
        chip.classList.add('ativo');
      });
      container.appendChild(chip);
    });

    popupProximidade.classList.remove('oculta');
    if (timerProximidade) clearTimeout(timerProximidade);
    timerProximidade = setTimeout(() => {
      popupProximidade?.classList.add('oculta');
    }, 4500);
  };

  const ocultarPopupProximidade = () => {
    popupProximidade?.classList.add('oculta');
    if (timerProximidade) clearTimeout(timerProximidade);
  };

  // 13. Inicializar Picking e Raycasting com Hover PT-BR
  picking = new GerenciadorSelecao({
    camera: camera.camera,
    elementoDom: elementoCena,
    modeloRaiz: modelos.cenaRaiz,
    onSelecionar: (principal, todas) => {
      malhaAtiva = principal;
      toolbar.atualizarEstadoSelecao(todas.length > 0);
      mobileBar?.atualizarEstadoSelecao(todas.length > 0);

      if (principal) {
        tocarSomToque();
        if (quiz3D?.estaAtivo()) {
          const resQuiz = quiz3D.avaliarToque(principal);
          vibrarToqueSutil(resQuiz.acertou ? 28 : 12);
          cena.solicitarRender(35);
          return;
        }
        const info = modelos.obterInfoPeca(principal.name);
        painelInfo.exibir(
          info.nome_pt,
          `${info.nome_en} (${info.fma || info.id})`,
          info.temTraducaoPt,
          info.sistema_pt
        );
        if (configuracoesAtuais.narracaoVoz) {
          narrarEstrutura(info.nome_pt, info.sistema_pt);
        }

        const dossie = gerarDossieClinico(info);
        if (window.innerWidth <= 768) {
          gavetaLateral.exibir(dossie, 'parcial');
        }

        camera.definirAlvoOrbital(principal, 0.35);
      } else {
        painelInfo.ocultar();
        gavetaLateral.fechar();
      }

      cena.solicitarRender(35);
    },
    onMudanca: () => {
      cena.solicitarRender(15);
    },
    onIntersecoesMultiplas: (pecas) => {
      if (pecas.length > 1) {
        exibirPopupProximidade(pecas);
      } else {
        ocultarPopupProximidade();
      }
    },
    onCliqueVazio: () => {
      ocultarPopupProximidade();
      if (malhaAtiva) {
        malhaAtiva = null;
        painelInfo.ocultar();
        gavetaLateral.fechar();
        toolbar.atualizarEstadoSelecao(false);
        mobileBar?.atualizarEstadoSelecao(false);
        cena.solicitarRender(35);
        return;
      }
      // Fundo vazio desmarca apenas a peça. O isolamento continua ativo até
      // o usuário desligar explicitamente o modo Isolar ou usar Mostrar Tudo.
    },
  });

  // 14. Guia Passo a Passo no Primeiro Acesso
  tutorialOnboarding = new GuiaPassoAPasso({
    containerPai: document.body,
    onConcluir: () => {
      cena.solicitarRender(15);
    },
  });

  // 14.4. Painel Unificado de Configurações de Desempenho e Recursos (Etapas 3 e 4)
  painelConfiguracoes = new PainelConfiguracoes(
    document.body,
    {
      onMudarConfiguracao: (chave, valor, todas) => {
        void aplicarConfiguracaoIndividual(chave, valor, todas);
      },
      onAplicarPreset: (_preset, config) => {
        void aplicarTodasConfiguracoes(config);
      },
      onRestaurarPadrao: () => {
        cena.solicitarRender(30);
      },
      onAbrirTutorial: () => {
        tutorialOnboarding.abrir();
      },
      onMudarBpm: (bpm) => {
        modelos.definirBpm(bpm);
        cena.solicitarRender(15);
      },
      onAlternarModoFeminino: async (ativo) => {
        await aplicarModoReprodutorFeminino(ativo, true);
      },
      onSelecionarSegmentoFigado: async (id: string) => {
        await modelos.carregarFigadoBodyParts3D();
        picking.reindexarSemLimpar();
        const malha = modelos.obterPeca(id);
        if (malha) {
          malha.visible = true;
          picking.selecionarMalha(malha);
          camera.focarMalha(malha, 0.55);
          cena.solicitarRender(45);
        }
      },
      onAlternarVisibilidadeSegmentoFigado: async (id: string, visivel: boolean) => {
        await modelos.carregarFigadoBodyParts3D();
        const malha = modelos.obterPeca(id);
        if (malha) {
          malha.visible = visivel;
          cena.solicitarRender(20);
        }
      },
      onMudarOpacidadeSegmentoFigado: async (id: string, opacidade: number) => {
        await modelos.carregarFigadoBodyParts3D();
        modelos.transparencia([id], opacidade);
        cena.solicitarRender(20);
      },
    },
    configuracoesAtuais
  );

  // 14.5. Barra Inferior Mobile (Thumb Zone - 5 ações principais) e Bottom Sheet Mais
  mobileBar = new BarraMobileThumb(document.body, {
    onAbrirCamadas: () => {
      if (filtroSistemas.estaAberto()) {
        filtroSistemas.fechar();
        return;
      }
      barraBusca.fechar();
      painelConfiguracoes.fechar();
      filtroSistemas.abrir();
    },
    onAbrirBusca: () => {
      if (barraBusca.estaAberta()) {
        barraBusca.fechar();
        return;
      }
      filtroSistemas.fechar();
      painelConfiguracoes.fechar();
      barraBusca.abrir();
    },
    onAlternarSexo: async () => {
      const novoModo = !modelos.estaModoReprodutorFeminino();
      await aplicarModoReprodutorFeminino(novoModo, true);
      mobileBar.atualizarEstadoSexo(novoModo);
    },
    onAbrirAjustes: () => {
      if (painelConfiguracoes.estaAberto()) {
        painelConfiguracoes.fechar();
        return;
      }
      filtroSistemas.fechar();
      barraBusca.fechar();
      painelConfiguracoes.abrir();
    },
    onSelecionarVista: (vista) => {
      camera.definirVistaAnatomica(vista, malhaAtiva || modelos.cenaRaiz || undefined);
      cena.solicitarRender(45);
    },
    onResetarVista: () => {
      camera.focarCorpoInteiro(0.55);
      cena.solicitarRender(45);
    },
    onAlternarAutoRotacao: (ativo) => {
      camera.definirAutoRotacao(ativo);
      cena.solicitarRender(20);
    },
    onAlternarTransparencia: (ativo, opacidade) => {
      picking.definirModoGhosting(ativo);
      if (ativo) picking.definirOpacidadeGhosting(opacidade);
      toolbar?.definirEstadoTransparencia(ativo);
      cena.solicitarRender(20);
    },
    onMudarOpacidade: (opacidade) => {
      picking.definirOpacidadeGhosting(opacidade);
      cena.solicitarRender(20);
    },
    onCentralizar: () => {
      if (malhaAtiva) {
        camera.focarMalha(malhaAtiva, 0.55);
      } else {
        const visiveis = modelos.obterTodasMalhas().filter((m) => m.visible);
        camera.enquadrarMalhas(visiveis, 0.55);
      }
      cena.solicitarRender(45);
    },
    onAlternarIsolar: (ativo) => {
      const todas = modelos.obterTodasMalhas();
      if (ativo) {
        const selecionadas = picking.obterSelecionadas();
        if (selecionadas.length > 0) {
          const estadoAntes = new Map<THREE.Mesh, boolean>();
          for (const m of todas) estadoAntes.set(m, m.visible);
          historico.registrarIsolar(todas, estadoAntes, visibilidade);
          visibilidade.isolar(selecionadas, todas);
          mobileBar.definirEstadoIsolar(true);
          toolbar?.definirEstadoIsolar(true);
          gavetaLateral?.definirEstadoIsolar(true);
        } else {
          mobileBar.definirEstadoIsolar(false);
          toolbar?.definirEstadoIsolar(false);
          gavetaLateral?.definirEstadoIsolar(false);
        }
      } else {
        visibilidade.restaurarIsolamento(todas);
        mobileBar.definirEstadoIsolar(false);
        toolbar?.definirEstadoIsolar(false);
        gavetaLateral?.definirEstadoIsolar(false);
      }
      filtroSistemas?.sincronizar(obterEstadoCamadas());
      catalogo?.sincronizar(obterEstadoCamadas());
      cena.solicitarRender(30);
    },
    onAlternarSelecaoMultipla: (ativo) => {
      picking.definirModoMultiplo(ativo);
    },
    onOcultarPecas: () => {
      const selecionadas = picking.obterSelecionadas();
      if (selecionadas.length > 0) {
        historico.registrarOcultar(selecionadas, visibilidade);
        visibilidade.ocultar(selecionadas);
        picking.limparSelecao();
        cena.solicitarRender(20);
      }
    },
    onDesfazer: () => {
      historico.desfazer();
      toolbar?.definirEstadoIsolar(visibilidade.estaIsolado());
      mobileBar?.definirEstadoIsolar(visibilidade.estaIsolado());
      gavetaLateral?.definirEstadoIsolar(visibilidade.estaIsolado());
      cena.solicitarRender(20);
    },
    onRedefinir: () => {
      const todas = modelos.obterTodasMalhas();
      visibilidade.redefinirTudo(todas);
      corteAnatomico.desativar();
      picking.limparSelecao();
      picking.definirModoGhosting(false);
      toolbar?.desativarTodosModos();
      mobileBar?.definirEstadoIsolar(false);
      mobileBar?.definirEstadoTransparencia(false);
      camera.definirAutoRotacao(false);
      camera.focarCorpoInteiro(0.55);
      cena.solicitarRender(45);
    },
    onAbrirBiomecanica: () => {
      biomecanica?.ativar();
    },
    onAbrirPrevia360: () => {
      previaShowcase360?.abrir();
    },
    onAlternarBatimento: (ativo) => {
      void alternarBatimentoGlobal(ativo);
    },
    onAlternarFluxo: (ativo) => {
      void alternarFluxoSanguineoGlobal(ativo);
    },
    onAlternarModoAudiencia: (modo) => {
      console.log('[Atlas 3D] Modo de audiência alternado:', modo);
    },
    onMudarPlanoCorte: (plano) => {
      corteAnatomico.definirPlano(plano);
    },
    onMudarPosicaoCorte: (pct) => {
      corteAnatomico.definirPorcentagem(pct);
    },
    onInverterCorte: () => {
      corteAnatomico.alternarInversao();
    },
    onAbrirQuiz3D: () => {
      painelInfo.ocultar();
      gavetaLateral.fechar();
      quiz3D.iniciar();
    },
    onAbrirCaderno: () => {
      cadernoEstudos.abrir();
    },
  });

  // 14.5B. Quiz Anatômico 3D Real e Caderno de Estudos Offline
  quiz3D = new QuizAnatomico3D(document.body, {
    obterCandidatos: () => modelos.obterTodasMalhas(),
    onFocarDica: (malha) => {
      camera.focarMalha(malha, 0.55);
      cena.solicitarRender(45);
    },
    onPronunciar: (nomePt) => {
      narrarEstrutura(nomePt, '');
    },
    onEncerrar: () => {
      cena.solicitarRender(20);
    },
  });

  cadernoEstudos = new CadernoEstudos(document.body, {
    onAbrirFavorito: (fav) => {
      void modelos.garantirPecaCarregada(fav.id).then((malha) => {
        if (!malha) return;
        visibilidade.mostrar([malha]);
        picking.reindexarSemLimpar();
        picking.selecionarMalha(malha);
        if (fav.cameraPos && fav.cameraTarget) {
          camera.camera.position.set(fav.cameraPos[0], fav.cameraPos[1], fav.cameraPos[2]);
          camera.controles.target.set(fav.cameraTarget[0], fav.cameraTarget[1], fav.cameraTarget[2]);
          camera.controles.update();
        } else {
          camera.focarMalha(malha, 0.55);
        }
        cena.solicitarRender(45);
      });
    },
  });

  // 14.6. Gerenciador do Botão Voltar do Android (Capacitor & Browser)
  const botaoVoltar = new GerenciadorBotaoVoltar();
  botaoVoltar.registrar({
    estaAberto: () => cadernoEstudos?.estaAberto() || false,
    fechar: () => cadernoEstudos.fechar(),
    prioridade: 115,
  });
  botaoVoltar.registrar({
    estaAberto: () => quiz3D?.estaAtivo() || false,
    fechar: () => quiz3D.encerrar(),
    prioridade: 112,
  });
  botaoVoltar.registrar({
    estaAberto: () => tutorialOnboarding?.estaAberto() || false,
    fechar: () => tutorialOnboarding.fechar(),
    prioridade: 110,
  });
  botaoVoltar.registrar({
    estaAberto: () => painelConfiguracoes?.estaAberto() || false,
    fechar: () => painelConfiguracoes.fechar(),
    prioridade: 105,
  });
  botaoVoltar.registrar({
    estaAberto: () => filtroSistemas?.estaAberto() || false,
    fechar: () => filtroSistemas.fechar(),
    prioridade: 100,
  });
  botaoVoltar.registrar({
    estaAberto: () => barraBusca?.estaAberta() || false,
    fechar: () => barraBusca.fechar(),
    prioridade: 90,
  });
  botaoVoltar.registrar({
    estaAberto: () => catalogo?.estaAberta() || false,
    fechar: () => catalogo.ocultar(),
    prioridade: 85,
  });
  botaoVoltar.registrar({
    estaAberto: () => previaShowcase360?.estaAberta() || previaShowcase360?.estaEmTour() || false,
    fechar: () => {
      if (previaShowcase360.estaAberta()) previaShowcase360.fechar();
      else previaShowcase360.finalizarTour();
    },
    prioridade: 80,
  });
  botaoVoltar.registrar({
    estaAberto: () => biomecanica?.estaAtivo() || false,
    fechar: () => biomecanica.desativar(),
    prioridade: 75,
  });
  botaoVoltar.registrar({
    estaAberto: () => mobileBar?.estaMaisAberto() || false,
    fechar: () => mobileBar.fecharMais(),
    prioridade: 60,
  });
  botaoVoltar.registrar({
    estaAberto: () => gavetaLateral?.estaAberta() || false,
    fechar: () => {
      if (gavetaLateral.obterAltura() === 'cheio') {
        gavetaLateral.definirAltura('parcial');
      } else {
        gavetaLateral.fechar();
        malhaAtiva = null;
        picking.limparSelecao();
        toolbar?.atualizarEstadoSelecao(false);
        mobileBar?.atualizarEstadoSelecao(false);
        cena.solicitarRender(15);
      }
    },
    prioridade: 50,
  });

  // 15. Carregamento Unificado de Todas as Camadas DURANTE a Tela de Entrada
  // Baixa e processa todas as 14 camadas anatômicas antes de liberar a visualização 3D
  const sistemasIniciais: Array<{ id: string; nome: string }> = [
    { id: 'skeletal', nome: 'Sistema esquelético e articulações' },
    { id: 'cardiac', nome: 'Coração e grandes vasos' },
    { id: 'muscular', nome: 'Sistema muscular e fáscias' },
    { id: 'respiratory', nome: 'Sistema respiratório e vias aéreas' },
    { id: 'arterial', nome: 'Rede arterial sistêmica' },
    { id: 'venous', nome: 'Sistema venoso e drenagem' },
    { id: 'nervous', nome: 'Sistema nervoso central e periférico' },
    { id: 'digestive', nome: 'Aparelho digestório' },
    { id: 'urinary', nome: 'Sistema urinário' },
    { id: 'endocrine', nome: 'Sistema endócrino' },
    { id: 'lymphatic', nome: 'Sistema linfático e linfonodos' },
    { id: 'sensory', nome: 'Órgãos dos sentidos' },
    { id: 'connective', nome: 'Tecido conjuntivo e ligamentos' },
    { id: 'reproductive', nome: 'Sistema reprodutor' },
  ];

  const definirProgresso = (porcentagem: number, mensagem: string, atual?: number, total?: number) => {
    const valClamp = Math.max(0, Math.min(100, Math.round(porcentagem)));
    if (progressoTexto) progressoTexto.textContent = `${valClamp}%`;
    if (barraProgressoIndicador) barraProgressoIndicador.style.width = `${valClamp}%`;
    if (carregamentoStatusTexto) carregamentoStatusTexto.textContent = mensagem;
    if (loaderContadorTexto && atual !== undefined && total !== undefined) {
      loaderContadorTexto.textContent = `Camadas carregadas: ${atual} de ${total}`;
    }
  };

  try {
    definirProgresso(15, 'Carregando estrutura esquelética...', 0, 2);
    try {
      await modelos.carregarSistema('skeletal');
    } catch (errSis) {
      console.warn('[Atlas 3D] Aviso ao carregar sistema esquelético:', errSis);
    }

    definirProgresso(55, 'Carregando musculatura completa...', 1, 2);
    try {
      await modelos.carregarSistema('muscular');
    } catch (errMusc) {
      console.warn('[Atlas 3D] Aviso ao carregar sistema muscular:', errMusc);
    }

    // Inicia com Esqueleto e Músculos ativos de início (corpo completo para estudo imediato)
    for (const m of modelos.obterTodasMalhas()) {
      if (m.userData.sistema === 'skeletal' || m.userData.sistema === 'muscular') {
        m.visible = true;
      }
    }
    await modelos.alternarModoReprodutorFeminino(false);
    modelos.aplicarExclusividadeSexo();
    mobileBar?.atualizarEstadoSexo(false);
    painelConfiguracoes?.sincronizarModoFeminino(false);
    filtroSistemas?.sincronizarModoFeminino(false);
    catalogo?.atualizarBotaoModoFeminino(false);
    for (const m of modelos.obterTodasMalhas()) {
      if (m.userData.sistema === 'reproductive') m.visible = false;
    }
    picking.reindexarSemLimpar();

    definirProgresso(90, 'Renderizando visualização anatômica...', 2, 2);

    const malhasCarregadas = modelos.obterTodasMalhas();
    if (malhasCarregadas.length === 0) {
      if (typeof (window as any).exibirErroNaTela === 'function') {
        (window as any).exibirErroNaTela('Alerta de Inicializacao', 'Nenhuma peca 3D foi carregada na cena.');
      }
    }
    definirProgresso(98, 'Renderizando visualização 3D...', 2, 2);

    // Reindexa picking e atualiza o estado de todas as camadas na UI
    picking.atualizarModeloRaiz(modelos.cenaRaiz);
    picking.reindexarSemLimpar();
    filtroSistemas.sincronizar(obterEstadoCamadas());

    // Marca token como 1 e oculta indicador flutuante para evitar recargas posteriores
    tokenCargaCorpoCompleto = 1;
    indicadorStatus.classList.add('oculta');

    // Enquadra a câmera perfeitamente no corpo completo montado
    camera.focarCorpoInteiro(0.1);

    // Pré-compila shaders na GPU antes de revelar a tela
    cena.renderizar(camera.camera);
    cena.solicitarRender(15);

    definirProgresso(100, 'Atlas anatômico pronto.', 2, 2);

    // Abertura cinematográfica estilo Portão (duas folhas deslizam revelando o corpo 3D)
    if (telaCarregamento) {
      const prefereMovimentoReduzido =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      telaCarregamento.classList.add('portao-abrindo');
      cena.solicitarRender(60);

      // Reveal suave da câmera acompanhando a abertura das folhas do portão
      if (!prefereMovimentoReduzido) {
        camera.camera.position.set(0, 0.84, 3.12);
        camera.focarCorpoInteiro(0.85);
      }

      const duracaoPortaoMs = prefereMovimentoReduzido ? 180 : 820;
      setTimeout(() => {
        telaCarregamento.classList.add('oculta');
        cena.solicitarRender(60);

        // Exibe Guia Passo a Passo no primeiro acesso do usuário
        if (GuiaPassoAPasso.deveExibir()) {
          setTimeout(() => {
            tutorialOnboarding.abrir();
          }, 300);
        }
      }, duracaoPortaoMs);
    }

    const fecharDicaGestos = () => {
      if (dicaGestos && !dicaGestos.classList.contains('oculta')) {
        dicaGestos.classList.add('oculta');
        try {
          localStorage.setItem('atlas_dica_gestos_vista', 'true');
        } catch {}
        setTimeout(() => dicaGestos?.remove(), 500);
      }
    };

    if (dicaGestos) {
      try {
        if (localStorage.getItem('atlas_dica_gestos_vista') === 'true') {
          dicaGestos.remove();
        } else {
          window.addEventListener('pointerdown', fecharDicaGestos, { once: true, passive: true });
          window.addEventListener('touchstart', fecharDicaGestos, { once: true, passive: true });
          setTimeout(fecharDicaGestos, 2800);
        }
      } catch {
        setTimeout(fecharDicaGestos, 2800);
      }
    }

    // 16. Loop de Renderização Inteligente 60 FPS (Render sob demanda + Animações Fisiológicas e Biomecânica)
    cena.onAtualizar((delta, tempoTotal) => {
      const cameraMoveu = camera.atualizar(delta);
      const animFisiologica = modelos.atualizarAnimacoesFisiologicas(tempoTotal);
      const animBiomecanica = biomecanica?.atualizar(tempoTotal) || false;
      if (cameraMoveu || animFisiologica || animBiomecanica) {
        cena.solicitarRender(2);
      }
      if (cena.deveRenderizarQuadro()) {
        cena.renderizar(camera.camera);
      }
      return cameraMoveu || animFisiologica || animBiomecanica;
    });

    cena.solicitarRender(15);
    // Reveal cinematográfico suave na entrada (afasta levemente e aproxima com easing orgânico)
    camera.camera.position.set(0, 0.82, 3.05);
    camera.focarCorpoInteiro(0.75);
    filtroSistemas.sincronizar(obterEstadoCamadas());

  } catch (erroCarregamento) {
    console.error('[Atlas 3D] Falha ao carregar acervo inicial:', erroCarregamento);
    if (carregamentoStatusTexto) {
      carregamentoStatusTexto.textContent = 'Erro ao inicializar acervo tridimensional.';
      carregamentoStatusTexto.style.color = '#ef4444';
    }
  }

  // 17. Responsividade ao Redimensionamento, Orientação e Gestos Mobile
  const tratarRedimensionamento = () => {
    const l = window.innerWidth;
    const a = window.innerHeight;
    cena.redimensionar(l, a);
    camera.redimensionar(l, a);
    cena.solicitarRender(10);
  };
  window.addEventListener('resize', tratarRedimensionamento);
  window.addEventListener('orientationchange', () => {
    setTimeout(tratarRedimensionamento, 150);
  });

  // 18. Processamento dos parâmetros de URL (view, sex, audience, tone, quality, q, labels, ui) e preferências salvas
  const params = new URLSearchParams(window.location.search);

  const paramQuality = params.get('quality')?.toLowerCase();
  if (paramQuality === 'high' || paramQuality === 'alta') {
    painelConfiguracoes.aplicarPresetCompleto('alto');
  } else if (paramQuality === 'fast' || paramQuality === 'baixa') {
    painelConfiguracoes.aplicarPresetCompleto('leve');
  } else if (paramQuality === 'balanced' || paramQuality === 'media') {
    painelConfiguracoes.aplicarPresetCompleto('equilibrado');
  } else {
    await aplicarTodasConfiguracoes(configuracoesAtuais);
  }

  // Respeita preferência por redução de movimento (prefers-reduced-motion)
  const prefereMovimentoReduzido =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefereMovimentoReduzido) {
    camera.definirAutoRotacao(false);
    modelos.definirBatimentoCardiaco(false);
    modelos.definirFluxoSanguineo(false);
    modelos.definirRespiracaoPulmoes(false);
  }

  const paramSex = params.get('sex')?.toLowerCase();
  if (paramSex === 'f' || paramSex === 'fem' || paramSex === 'feminino') {
    void aplicarModoReprodutorFeminino(true, false);
    mobileBar?.atualizarEstadoSexo(true);
  }

  const paramAudience = params.get('audience')?.toLowerCase();
  if (paramAudience === 'kids') {
    mobileBar?.definirModoAudiencia('kids');
  }

  const paramView = params.get('view')?.toUpperCase();
  if (paramView && ['ANT', 'POS', 'LAT', 'MED', 'SUP', 'INF'].includes(paramView)) {
    camera.definirVistaAnatomica(paramView as TipoVistaAnatomica);
  }

  const paramUi = params.get('ui')?.toLowerCase();
  if (paramUi === '0' || paramUi === 'hide' || paramUi === 'ocultar') {
    toolbar?.ocultarInterface();
  }

  const paramQ = params.get('q');
  if (paramQ) {
    void modelos.garantirPecaCarregada(paramQ).then((malha) => {
      if (malha) {
        visibilidade.mostrar([malha]);
        picking.selecionarMalha(malha);
        camera.focarMalha(malha, 0.55);
        cena.solicitarRender(45);
      }
    });
  }
}

// Iniciar quando o DOM estiver pronto
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => iniciarAtlas());
} else {
  iniciarAtlas();
}
