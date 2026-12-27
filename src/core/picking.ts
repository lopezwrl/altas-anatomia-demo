// ============================================================================
// src/core/picking.ts
// Seleção 3D por toque/clique (Raycasting) e Hover (nome em PT-BR sob o cursor).
// Destaque em ciano cirúrgico brilhante (0x00d2ff) e efeito Raio-X / Ghosting.
// ============================================================================

import * as THREE from 'three';

export interface PickingConfig {
  camera: THREE.Camera;
  elementoDom: HTMLElement;
  modeloRaiz: THREE.Object3D;
  onSelecionar: (malhaPrincipal: THREE.Mesh | null, todasSelecionadas: THREE.Mesh[]) => void;
  onMudanca?: () => void;
  onIntersecao?: (ponto: THREE.Vector3, malha: THREE.Mesh) => void;
  onCliqueVazio?: () => void;
  onIntersecoesMultiplas?: (pecas: THREE.Mesh[], clientX: number, clientY: number) => void;
}

export class GerenciadorSelecao {
  private camera: THREE.Camera;
  private elementoDom: HTMLElement;
  private modeloRaiz: THREE.Object3D;
  private onSelecionar: (malhaPrincipal: THREE.Mesh | null, todasSelecionadas: THREE.Mesh[]) => void;
  private onMudanca?: () => void;
  private onIntersecao?: (ponto: THREE.Vector3, malha: THREE.Mesh) => void;
  private onCliqueVazio?: () => void;
  private onIntersecoesMultiplas?: (pecas: THREE.Mesh[], clientX: number, clientY: number) => void;
  private probeVec = new THREE.Vector2();

  private raycaster: THREE.Raycaster;
  private coordenadasMouse: THREE.Vector2;

  // Estado para diferenciar toque curto de rotação / arraste
  private pontoInicioX = -1;
  private pontoInicioY = -1;
  private tempoInicio = 0;

  // Seleção e Ghosting
  private modoMultiplo = false;
  private modoGhosting = false;
  private opacidadeGhosting = 0.32;
  private malhasSelecionadas = new Set<THREE.Mesh>();
  private materialDestaque: THREE.MeshStandardMaterial;
  private mapaMateriaisGhost = new Map<
    THREE.Mesh,
    { original: THREE.Material; ghost: THREE.Material }
  >();

  // Cache de todas as malhas + buffer reutilizável de visíveis (zero alocação em hover/toque)
  private todasMalhas: THREE.Mesh[] = [];
  private bufferMalhasVisiveis: THREE.Mesh[] = [];
  private cameraEmMovimento = false;

  public definirCameraEmMovimento(emMovimento: boolean): void {
    this.cameraEmMovimento = emMovimento;
    if (emMovimento) {
      this.tooltipHover.classList.add('oculta');
    }
  }

  // Última coordenada normalizada tocada (usada para Descascar / Peel-Through)
  private ultimaCoordenadaToque = new THREE.Vector2(0, 0);
  private temUltimaCoordenadaToque = false;

  /**
   * Descascar camada (Peel-Through): dado que a peça superficial acabou de ser ocultada,
   * dispara um raycast na mesma linha de visão do último toque e retorna a próxima peça logo atrás.
   */
  public encontrarPecaAtras(): THREE.Mesh | null {
    if (!this.temUltimaCoordenadaToque) return null;
    this.raycaster.setFromCamera(this.ultimaCoordenadaToque, this.camera);
    const malhasVisiveis = this.obterMalhasVisiveisReutilizavel();
    const hits = this.raycaster.intersectObjects(malhasVisiveis, false);
    if (hits.length > 0) {
      return hits[0].object as THREE.Mesh;
    }
    return null;
  }

  private obterMalhasVisiveisReutilizavel(): THREE.Mesh[] {
    this.bufferMalhasVisiveis.length = 0;
    for (let i = 0; i < this.todasMalhas.length; i++) {
      const m = this.todasMalhas[i];
      if (m.visible) this.bufferMalhasVisiveis.push(m);
    }
    return this.bufferMalhasVisiveis;
  }

  // Tooltip flutuante ao passar o mouse (Hover PT-BR)
  private tooltipHover: HTMLElement;
  private ultimoTempoHover = 0;

  constructor(config: PickingConfig) {
    this.camera = config.camera;
    this.elementoDom = config.elementoDom;
    this.modeloRaiz = config.modeloRaiz;
    this.onSelecionar = config.onSelecionar;
    this.onMudanca = config.onMudanca;
    this.onIntersecao = config.onIntersecao;
    this.onCliqueVazio = config.onCliqueVazio;
    this.onIntersecoesMultiplas = config.onIntersecoesMultiplas;

    this.raycaster = new THREE.Raycaster();
    this.coordenadasMouse = new THREE.Vector2();

    // Criar tooltip de hover anatômico em Português
    let elTooltip = document.getElementById('tooltip-hover-anatomico');
    if (!elTooltip) {
      elTooltip = document.createElement('div');
      elTooltip.id = 'tooltip-hover-anatomico';
      elTooltip.className = 'tooltip-hover-anatomico oculta';
      document.body.appendChild(elTooltip);
    }
    this.tooltipHover = elTooltip;

    // Material de destaque: Ciano cirúrgico de alta luminescência (efeito Atlas 3D)
    this.materialDestaque = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x38bdf8),
      emissive: new THREE.Color(0x00d2ff),
      emissiveIntensity: 0.95,
      roughness: 0.25,
      metalness: 0.1,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
    });

    this.indexarMalhas();
    this.registrarEventos();
  }

  public atualizarModeloRaiz(novaRaiz: THREE.Object3D): void {
    this.limparSelecao();
    this.modeloRaiz = novaRaiz;
    this.indexarMalhas();
  }

  public reindexarSemLimpar(): void {
    this.indexarMalhas();
  }

  private indexarMalhas(): void {
    this.todasMalhas = [];
    this.modeloRaiz.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        if (!mesh.userData.materialOriginal && mesh.material !== this.materialDestaque) {
          mesh.userData.materialOriginal = mesh.material;
        }
        this.todasMalhas.push(mesh);
      }
    });

    const malhasAtuais = new Set(this.todasMalhas);
    for (const [mesh, materiais] of this.mapaMateriaisGhost) {
      if (!malhasAtuais.has(mesh)) {
        materiais.ghost.dispose();
        this.mapaMateriaisGhost.delete(mesh);
      }
    }
  }

  public definirModoMultiplo(ativo: boolean): void {
    this.modoMultiplo = ativo;
  }

  public estaModoMultiplo(): boolean {
    return this.modoMultiplo;
  }

  /**
   * Ativa ou desativa o efeito Raio-X / Ghosting:
   * As peças não selecionadas ficam semitransparentes
   * permitindo enxergar estruturas internas em profundidade.
   */
  public definirModoGhosting(ativo: boolean): void {
    this.modoGhosting = ativo;
    this.aplicarEfeitoGhosting();
    this.onMudanca?.();
  }

  public estaModoGhosting(): boolean {
    return this.modoGhosting;
  }

  private registrarEventos(): void {
    this.elementoDom.addEventListener('pointerdown', this.onPointerDown.bind(this));
    this.elementoDom.addEventListener('pointermove', this.onPointerMove.bind(this));
    this.elementoDom.addEventListener('pointerleave', () => {
      this.tooltipHover.classList.add('oculta');
    });
    window.addEventListener('pointerup', this.onPointerUp.bind(this));
  }

  private onPointerMove(evento: PointerEvent): void {
    if (this.pontoInicioX >= 0 || evento.pointerType === 'touch' || this.cameraEmMovimento) {
      this.tooltipHover.classList.add('oculta');
      return;
    }

    const agora = performance.now();
    if (agora - this.ultimoTempoHover < 45) return;
    this.ultimoTempoHover = agora;

    const alvo = evento.target as HTMLElement;
    if (
      alvo &&
      alvo.closest &&
      alvo.closest(
        'button, input, select, textarea, .modal-filtro, .filtro-painel, .modal-busca, .toolbar-inferior, .barra-ferramentas, .gaveta-lateral, .tela-catalogo, .card-selecao, .barra-visoes'
      )
    ) {
      this.tooltipHover.classList.add('oculta');
      return;
    }

    const retangulo = this.elementoDom.getBoundingClientRect();
    this.coordenadasMouse.x = ((evento.clientX - retangulo.left) / retangulo.width) * 2 - 1;
    this.coordenadasMouse.y = -((evento.clientY - retangulo.top) / retangulo.height) * 2 + 1;

    this.raycaster.setFromCamera(this.coordenadasMouse, this.camera);
    const malhasVisiveis = this.obterMalhasVisiveisReutilizavel();
    const intersecoes = this.raycaster.intersectObjects(malhasVisiveis, false);

    if (intersecoes.length > 0) {
      const malha = intersecoes[0].object as THREE.Mesh;
      const nomePt = malha.userData?.nome_pt || malha.name;
      const codigoFma = malha.userData?.fma || malha.name;
      this.tooltipHover.textContent = '';
      const spanNome = document.createElement('span');
      spanNome.className = 'tooltip-hover-nome';
      spanNome.textContent = String(nomePt);
      const spanFma = document.createElement('span');
      spanFma.className = 'tooltip-hover-fma';
      spanFma.textContent = String(codigoFma);
      this.tooltipHover.appendChild(spanNome);
      this.tooltipHover.appendChild(spanFma);
      this.tooltipHover.style.left = `${Math.min(window.innerWidth - 230, evento.clientX + 14)}px`;
      this.tooltipHover.style.top = `${Math.max(12, evento.clientY - 36)}px`;
      this.tooltipHover.classList.remove('oculta');
      this.elementoDom.style.cursor = 'pointer';
    } else {
      this.tooltipHover.classList.add('oculta');
      this.elementoDom.style.cursor = 'grab';
    }
  }

  private onPointerDown(evento: PointerEvent): void {
    const alvo = evento.target as HTMLElement;
    if (
      alvo &&
      alvo.closest &&
      alvo.closest(
        'button, input, select, textarea, .modal-filtro, .filtro-painel, .modal-busca, .toolbar-inferior, .barra-ferramentas, .gaveta-lateral, .tela-catalogo, .card-selecao, .barra-visoes'
      )
    ) {
      this.pontoInicioX = -1;
      return;
    }
    this.pontoInicioX = evento.clientX;
    this.pontoInicioY = evento.clientY;
    this.tempoInicio = performance.now();
  }

  private onPointerUp(evento: PointerEvent): void {
    if (this.pontoInicioX < 0) return;
    const distancia = Math.hypot(
      evento.clientX - this.pontoInicioX,
      evento.clientY - this.pontoInicioY
    );
    const duracao = performance.now() - this.tempoInicio;
    this.pontoInicioX = -1;

    // Se moveu mais do que a tolerância de toque ou segurou por muito tempo, foi arraste/órbita da câmera
    const limDistancia = evento.pointerType === 'touch' ? 28 : 16;
    const limDuracao = evento.pointerType === 'touch' ? 850 : 750;
    if (distancia > limDistancia || duracao > limDuracao) return;

    // Ignora se o ponteiro subiu em cima de botões ou painéis interativos
    const alvo = evento.target as HTMLElement;
    if (
      alvo &&
      alvo.closest &&
      alvo.closest(
        'button, input, select, textarea, .modal-filtro, .filtro-painel, .modal-busca, .toolbar-inferior, .barra-ferramentas, .gaveta-lateral, .tela-catalogo, .card-selecao, .barra-visoes'
      )
    ) {
      return;
    }

    const retangulo = this.elementoDom.getBoundingClientRect();
    this.coordenadasMouse.x = ((evento.clientX - retangulo.left) / retangulo.width) * 2 - 1;
    this.coordenadasMouse.y = -((evento.clientY - retangulo.top) / retangulo.height) * 2 + 1;

    this.executarRaycast(evento.clientX, evento.clientY);
  }

  private executarRaycast(clientX?: number, clientY?: number): void {
    this.ultimaCoordenadaToque.copy(this.coordenadasMouse);
    this.temUltimaCoordenadaToque = true;
    this.raycaster.setFromCamera(this.coordenadasMouse, this.camera);

    const malhasVisiveis = this.obterMalhasVisiveisReutilizavel();
    let intersecoes = this.raycaster.intersectObjects(malhasVisiveis, false);

    // Se o clique direto não acertar, aplica amostragem multi-probe com tolerância expandida para nervos, vasos finos e músculos
    if (intersecoes.length === 0) {
      const sondas = [
        [0.007, 0], [-0.007, 0], [0, 0.007], [0, -0.007]


      ];
      for (const [ox, oy] of sondas) {
        this.probeVec.set(this.coordenadasMouse.x + ox, this.coordenadasMouse.y + oy);
        this.raycaster.setFromCamera(this.probeVec, this.camera);
        const hits = this.raycaster.intersectObjects(malhasVisiveis, false);
        if (hits.length > 0) {
          intersecoes = hits;
          break;
        }
      }
    }

    if (intersecoes.length > 0) {
      const intersecao = intersecoes[0];
      const malhaTocada = intersecao.object as THREE.Mesh;
      this.onIntersecao?.(intersecao.point, malhaTocada);
      this.selecionarMalha(malhaTocada);

      if (intersecoes.length > 1 && this.onIntersecoesMultiplas) {
        const pecasUnicas: THREE.Mesh[] = [];
        const nomesVistos = new Set<string>();
        for (const hit of intersecoes) {
          const m = hit.object as THREE.Mesh;
          const nome = m.userData?.nome_pt || m.name;
          if (!nomesVistos.has(nome)) {
            nomesVistos.add(nome);
            pecasUnicas.push(m);
            if (pecasUnicas.length >= 4) break;
          }
        }
        if (pecasUnicas.length > 1) {
          this.onIntersecoesMultiplas(pecasUnicas, clientX ?? 0, clientY ?? 0);
        }
      }
    } else {
      // Toque no fundo vazio: desmarca e notifica para sair de modos como isolamento
      this.limparSelecao();
      this.onCliqueVazio?.();
    }
  }

  public selecionarMalha(malha: THREE.Mesh): void {
    if (!this.modoMultiplo) {
      if (this.malhasSelecionadas.size === 1 && this.malhasSelecionadas.has(malha)) {
        // Clicar novamente na mesma peça desmarca (toggle)
        this.limparSelecao();
        return;
      }
      this.limparSelecaoSemNotificar();
      this.adicionarMalha(malha);
      this.notificarSelecao(malha);
    } else {
      if (this.malhasSelecionadas.has(malha)) {
        this.removerMalha(malha);
        const proxima = Array.from(this.malhasSelecionadas).pop() || null;
        this.notificarSelecao(proxima);
      } else {
        this.adicionarMalha(malha);
        this.notificarSelecao(malha);
      }
    }

    this.aplicarEfeitoGhosting();
    this.onMudanca?.();
  }

  public selecionarPorId(meshName: string): THREE.Mesh | null {
    const malha = this.todasMalhas.find((m) => m.name === meshName);
    if (malha) {
      this.selecionarMalha(malha);
      return malha;
    }
    return null;
  }

  private adicionarMalha(malha: THREE.Mesh): void {
    if (!malha.userData.materialOriginal && malha.material !== this.materialDestaque) {
      malha.userData.materialOriginal = malha.material;
    }
    this.malhasSelecionadas.add(malha);
    malha.material = this.materialDestaque;
  }

  private removerMalha(malha: THREE.Mesh): void {
    this.malhasSelecionadas.delete(malha);
    const matOrig = (malha.userData.materialOriginal || malha.userData._materialOriginal) as THREE.Material;
    if (matOrig) {
      malha.material = matOrig;
    }
  }

  public definirOpacidadeGhosting(opacidade: number): void {
    this.opacidadeGhosting = Math.max(0.05, Math.min(0.95, opacidade));
    if (this.modoGhosting) {
      this.aplicarEfeitoGhosting();
      this.onMudanca?.();
    }
  }

  private aplicarEfeitoGhosting(): void {
    for (const m of this.todasMalhas) {
      if (this.malhasSelecionadas.has(m)) {
        m.material = this.materialDestaque;
        this.descartarMaterialGhost(m);
      } else if (this.modoGhosting && m.visible) {
        const matOrig = (m.userData.materialOriginal || m.userData._materialOriginal || m.material) as THREE.Material;
        let materiaisGhost = this.mapaMateriaisGhost.get(m);
        if (!materiaisGhost || materiaisGhost.original !== matOrig) {
          materiaisGhost?.ghost.dispose();
          const ghost = matOrig.clone();
          ghost.transparent = true;
          ghost.opacity = this.opacidadeGhosting;
          ghost.depthWrite = false;
          materiaisGhost = { original: matOrig, ghost };
          this.mapaMateriaisGhost.set(m, materiaisGhost);
        }
        materiaisGhost.ghost.opacity = this.opacidadeGhosting;
        m.material = materiaisGhost.ghost;
      } else {
        const matOriginal = (m.userData.materialOriginal || m.userData._materialOriginal) as THREE.Material;
        if (matOriginal) {
          m.material = matOriginal;
        }
        if (!this.modoGhosting) {
          this.descartarMaterialGhost(m);
        }
      }
    }
  }

  private descartarMaterialGhost(malha: THREE.Mesh): void {
    const materiais = this.mapaMateriaisGhost.get(malha);
    if (!materiais) return;
    materiais.ghost.dispose();
    this.mapaMateriaisGhost.delete(malha);
  }

  private limparSelecaoSemNotificar(): void {
    for (const malha of this.malhasSelecionadas) {
      const matOrig = (malha.userData.materialOriginal || malha.userData._materialOriginal) as THREE.Material;
      if (matOrig) {
        malha.material = matOrig;
      }
    }
    this.malhasSelecionadas.clear();

    // Garante que nenhuma malha na cena continue com a cor de destaque azul residual
    for (const m of this.todasMalhas) {
      if (m.material === this.materialDestaque) {
        const matOrig = (m.userData.materialOriginal || m.userData._materialOriginal) as THREE.Material;
        if (matOrig) {
          m.material = matOrig;
        }
      }
    }
  }

  public limparSelecao(): void {
    this.limparSelecaoSemNotificar();
    this.aplicarEfeitoGhosting();
    this.notificarSelecao(null);
    this.onMudanca?.();
  }

  private notificarSelecao(principal: THREE.Mesh | null): void {
    this.onSelecionar(principal, Array.from(this.malhasSelecionadas));
  }

  public obterSelecionadas(): THREE.Mesh[] {
    return Array.from(this.malhasSelecionadas);
  }

  public temSelecao(): boolean {
    return this.malhasSelecionadas.size > 0;
  }
}
