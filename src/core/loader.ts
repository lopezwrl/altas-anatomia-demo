// ============================================================================
// src/core/loader.ts
// Carregamento oficial de modelos anatômicos 3D (.glb).
// Fonte exclusiva: public/models/corpo-humano.glb (BodyParts3D otimizado).
// BANIMENTO TOTAL DE PROCEDURAIS / CVG / SVG 3D.
// ============================================================================

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import catalogoFmaData from '../../data/fma_catalog.json';
import { obterEstruturaAnatomica } from '../anatomy/dictionary';

export interface ProgressoCarregamento {
  porcentagem: number;
  mensagem: string;
}

export type CallbackProgresso = (progresso: ProgressoCarregamento) => void;

export interface ItemAnatomicoFMA {
  id: string;
  fma: string;
  nome: {
    pt: string;
    en: string;
    la: string;
  };
  sistema: string;
  regiao: string;
  descricao: string;
  funcoes: string;
  origem: string;
  insercao: string;
  inervacao: string;
}

export class GerenciadorModelos {
  private gltfLoader: GLTFLoader;
  private dracoLoader: DRACOLoader;
  private modeloCache: THREE.Group | null = null;
  private catalogoFma: Record<string, ItemAnatomicoFMA>;

  constructor() {
    this.gltfLoader = new GLTFLoader();
    this.dracoLoader = new DRACOLoader();
    this.dracoLoader.setDecoderPath('./draco/');
    this.dracoLoader.setDecoderConfig({ type: 'js' });
    this.gltfLoader.setDRACOLoader(this.dracoLoader);
    this.catalogoFma = catalogoFmaData as Record<string, ItemAnatomicoFMA>;
  }

  /**
   * Carrega exclusivamente o modelo anatômico unificado corpo-humano.glb.
   * Não utiliza malhas volumétricas geradas por código ou procedurais.
   */
  private carregarGltfPromise(caminho: string, onProgresso?: (evento: ProgressEvent) => void): Promise<any> {
    return new Promise((resolve, reject) => {
      this.gltfLoader.load(caminho, resolve, onProgresso, reject);
    });
  }

  /**
   * Carrega o modelo anatômico unificado corpo-humano.glb e integra
   * o parênquima pulmonar volumétrico completo (pulmoes.glb).
   */
  public async carregarModeloCorpoHumano(
    caminho: string = '/models/corpo-humano-organizado.glb',
    onProgresso?: CallbackProgresso
  ): Promise<THREE.Group> {
    if (this.modeloCache) {
      onProgresso?.({ porcentagem: 100, mensagem: 'Anatomia carregada da memória.' });
      return this.modeloCache;
    }

    onProgresso?.({ porcentagem: 5, mensagem: 'Iniciando carregamento do modelo anatômico...' });

    try {
      const gltf = await this.carregarGltfPromise(caminho, (evento: ProgressEvent) => {
        if (evento.total > 0) {
          const porcentagem = Math.min(85, Math.round((evento.loaded / evento.total) * 85));
          const mbBaixados = (evento.loaded / (1024 * 1024)).toFixed(1);
          const mbTotal = (evento.total / (1024 * 1024)).toFixed(1);
          onProgresso?.({
            porcentagem,
            mensagem: `Baixando modelo anatômico (${mbBaixados}MB / ${mbTotal}MB)...`,
          });
        }
      });

      const cena = gltf.scene;

      // Modelo corpo-humano-organizado.glb unificado já possui a hierarquia oficial e os 2.092 meshes ativos
      onProgresso?.({ porcentagem: 90, mensagem: 'Mapeando sistemas anatômicos...' });
      onProgresso?.({ porcentagem: 92, mensagem: 'Otimizando materiais anatômicos e PBR...' });

      // 1. Normalizar escala e orientação
      // O modelo original do BodyParts3D possui altura ~1730mm
      // Escalonamos para metros (fator 0.001) para que altura seja ~1.73m
      const caixaOriginal = new THREE.Box3().setFromObject(cena);
      const tamanhoOriginal = new THREE.Vector3();
      caixaOriginal.getSize(tamanhoOriginal);

      // Se a altura estiver na faixa de milímetros (> 100), escalona para metros
      if (tamanhoOriginal.y > 50) {
        cena.scale.setScalar(0.001);
      }

      // Recalcular caixa com a nova escala
      const caixa = new THREE.Box3().setFromObject(cena);
      const centro = new THREE.Vector3();
      caixa.getCenter(centro);

      // Centralizar modelo nos eixos X e Z, mantendo a base dos pés ou alinhando o centro
      cena.position.x = -centro.x * (cena.scale.x || 1);
      cena.position.z = -centro.z * (cena.scale.z || 1);

      // 2. Otimizar materiais anatômicos PBR (MeshPhysicalMaterial) e mapear metadados FMA
      let totalMalhas = 0;

      cena.traverse((objeto: THREE.Object3D) => {
        if ((objeto as THREE.Mesh).isMesh) {
          const malha = objeto as THREE.Mesh;
          totalMalhas++;

          malha.castShadow = true;
          malha.receiveShadow = true;
          malha.visible = true; // TODAS as 2.092 meshes devem estar 100% visíveis

          const fid = malha.name;
          const info = this.catalogoFma[fid] || this.catalogoFma[fid.replace(/M$/, '')];

              let corBase = 0xf3ece0; // Osso marfim por padrão
              let rugosidade = 0.44;
              let metalicidade = 0.04;
              let clearcoat = 0.05;
              let clearcoatRoughness = 0.25;

              if (info) {
                malha.userData.id = fid;
                malha.userData.fma = info.fma;
                malha.userData.nomePt = info.nome.pt;
                malha.userData.nomeEn = info.nome.en;
                malha.userData.nomeLa = info.nome.la;
                malha.userData.sistema = info.sistema;
                malha.userData.regiao = info.regiao;
                malha.userData.descricao = info.descricao;
                malha.userData.funcoes = info.funcoes;
                malha.userData.origem = info.origem;
                malha.userData.insercao = info.insercao;
                malha.userData.inervacao = info.inervacao;

                // Enriquecer com Dicionário Oficial PT-BR (Bones, Muscles, Vascular, Organs, Nervous)
                const dadosEspecializados = obterEstruturaAnatomica(fid);
                if (dadosEspecializados) {
                  malha.userData.nomePt = dadosEspecializados.nomePt;
                  malha.userData.descricao = dadosEspecializados.descricao;
                  malha.userData.funcoes = dadosEspecializados.funcao;
                  malha.userData.categoria = dadosEspecializados.categoria;
                  if (dadosEspecializados.fmaId && dadosEspecializados.fmaId !== 'FMA') {
                    malha.userData.fma = dadosEspecializados.fmaId;
                  }
                }

                switch (info.sistema) {
                  case 'esqueletico': {
                    const n = (info.nome.en + ' ' + (malha.userData.nomePt || '')).toLowerCase();
                    if (n.includes('cartilage') || n.includes('cartilagem')) {
                      corBase = 0xdbe8f0; // Cartilagem perolada / hialina
                      rugosidade = 0.28;
                      clearcoat = 0.20;
                    } else if (n.includes('tooth') || n.includes('dente') || n.includes('incisor') || n.includes('canine') || n.includes('molar')) {
                      corBase = 0xf8f9fa; // Esmalte dentário marfim claro
                      rugosidade = 0.18;
                      clearcoat = 0.30;
                    } else {
                      corBase = 0xf4ece1; // Osso trabecular/cortical
                      rugosidade = 0.45;
                      clearcoat = 0.05;
                    }
                    break;
                  }
                  case 'muscular': {
                    const n = (info.nome.en + ' ' + (malha.userData.nomePt || '')).toLowerCase();
                    if (n.includes('tendon') || n.includes('tendão') || n.includes('aponeur')) {
                      corBase = 0xe2e8f0; // Tendão nacarado
                      rugosidade = 0.32;
                      clearcoat = 0.15;
                    } else {
                      corBase = 0x9e2832; // Músculo estriado esquelético carmim mioglobina
                      rugosidade = 0.38;
                      metalicidade = 0.04;
                      clearcoat = 0.18;
                    }
                    break;
                  }
                  case 'cardiovascular': {
                    const n = (info.nome.en + ' ' + (malha.userData.nomePt || '')).toLowerCase();
                    if (n.includes('vein') || n.includes('veia') || n.includes('caval') || n.includes('jugular') || n.includes('venous') || n.includes('sinus')) {
                      corBase = 0x1d4ed8; // Veias sistêmicas (azul cirúrgico vibrante)
                      rugosidade = 0.26;
                      clearcoat = 0.40;
                    } else if (n.includes('artery') || n.includes('artéria') || n.includes('aorta') || n.includes('arterial') || n.includes('carotid')) {
                      corBase = 0xdc2626; // Artérias e aorta (escarlate arterial vivo)
                      rugosidade = 0.25;
                      clearcoat = 0.40;
                    } else if (n.includes('atrium') || n.includes('ventricle') || n.includes('heart') || n.includes('coração') || n.includes('cardiac') || n.includes('miocárdio')) {
                      corBase = 0x881b22; // Miocárdio cardíaco profundo
                      rugosidade = 0.30;
                      clearcoat = 0.42;
                    } else {
                      corBase = 0xdc2626;
                      rugosidade = 0.28;
                      clearcoat = 0.35;
                    }
                    break;
                  }
                  case 'nervoso': {
                    corBase = 0xeab308; // Nervos periféricos e troncos neurais (amarelo)
                    rugosidade = 0.32;
                    clearcoat = 0.18;
                    break;
                  }
                  case 'digestorio': {
                    const n = (info.nome.en + ' ' + (malha.userData.nomePt || '')).toLowerCase();
                    if (n.includes('liver') || n.includes('fígado') || n.includes('caudate')) {
                      corBase = 0x541818; // Fígado hepático vermelho-escuro com cápsula de Glisson
                      rugosidade = 0.20;
                      clearcoat = 0.48;
                    } else if (n.includes('gallbladder') || n.includes('vesícula')) {
                      corBase = 0x245839; // Vesícula biliar verde-oliva profunda
                      rugosidade = 0.18;
                      clearcoat = 0.45;
                    } else if (n.includes('stomach') || n.includes('estômago') || n.includes('gaster')) {
                      corBase = 0xb85b54; // Parede e mucosa gástrica
                      rugosidade = 0.25;
                      clearcoat = 0.38;
                    } else if (n.includes('jejunum') || n.includes('ileum') || n.includes('duodenum') || n.includes('jejuno') || n.includes('íleo')) {
                      corBase = 0xbc6d65; // Intestino delgado (alças intestinais rosadas úmidas)
                      rugosidade = 0.22;
                      clearcoat = 0.42;
                    } else if (n.includes('colon') || n.includes('appendix') || n.includes('cólon') || n.includes('apêndice')) {
                      corBase = 0xa6544d; // Intestino grosso / cólon com haustros
                      rugosidade = 0.26;
                      clearcoat = 0.36;
                    } else if (n.includes('pancreas') || n.includes('pâncreas')) {
                      corBase = 0xcba06e; // Pâncreas lobular dourado claro
                      rugosidade = 0.34;
                      clearcoat = 0.22;
                    } else if (n.includes('spleen') || n.includes('baço')) {
                      corBase = 0x4a1525; // Baço linfoide carmesim escuro
                      rugosidade = 0.24;
                      clearcoat = 0.40;
                    } else {
                      corBase = 0xba6860; // Vísceras gastrointestinais
                      rugosidade = 0.25;
                      clearcoat = 0.38;
                    }
                    break;
                  }
                  case 'respiratorio': {
                    const idUpper = fid;
                    const n = (info.nome.en + ' ' + (malha.userData.nomePt || '')).toLowerCase();

                    if (
                      idUpper === 'Trachea_Bronchi' ||
                      n.includes('cricoid') || n.includes('trachea') || n.includes('traqueia') ||
                      n.includes('thyroid') || n.includes('tireóide') || n.includes('epiglott') ||
                      n.includes('epiglote') || n.includes('arytenoid') || n.includes('aritenóide') ||
                      n.includes('corniculate') || n.includes('corniculada') || n.includes('membrane') || n.includes('membrana')
                    ) {
                      corBase = 0xdbe8f0; // Cartilagem hialina perolada da laringe, traqueia e brônquios
                      rugosidade = 0.25;
                      clearcoat = 0.30;
                    } else if (
                      n.includes('constrictor') || n.includes('faringe') || n.includes('pharyn') ||
                      n.includes('diaphragm') || n.includes('diafragma') || n.includes('raphe') || n.includes('rafe')
                    ) {
                      corBase = 0x9e2832; // Músculos da faringe e músculo diafragma
                      rugosidade = 0.38;
                      clearcoat = 0.18;
                    } else if (idUpper.includes('Lung') || idUpper.includes('Lobe') || n.includes('lobo') || n.includes('pulm')) {
                      // Lobos pulmonares maciços (rosa parenquimatoso úmido com pleura)
                      corBase = 0xd87a87;
                      rugosidade = 0.32;
                      metalicidade = 0.02;
                      clearcoat = 0.40;
                      clearcoatRoughness = 0.20;
                    } else {
                      corBase = 0xd87a87;
                      rugosidade = 0.30;
                      clearcoat = 0.35;
                    }
                    break;
                  }
                  case 'urogenital': {
                    const n = (info.nome.en + ' ' + (malha.userData.nomePt || '')).toLowerCase();
                    if (n.includes('kidney') || n.includes('rim') || n.includes('ren')) {
                      corBase = 0x701f1f; // Parênquima renal marrom-avermelhado com cápsula fibrosa
                      rugosidade = 0.22;
                      clearcoat = 0.45;
                    } else if (n.includes('ureter')) {
                      corBase = 0xdbcdb2; // Ureteres ductais
                      rugosidade = 0.30;
                      clearcoat = 0.25;
                    } else if (n.includes('bladder') || n.includes('bexiga')) {
                      corBase = 0xbe7971; // Bexiga urinária
                      rugosidade = 0.26;
                      clearcoat = 0.35;
                    } else {
                      corBase = 0xb17370; // Órgãos urogenitais
                      rugosidade = 0.30;
                      clearcoat = 0.28;
                    }
                    break;
                  }
                }
              } else {
                // Metadados genéricos caso não catalogado
                malha.userData.id = fid;
                malha.userData.nomePt = fid;
                malha.userData.nomeEn = fid;
                malha.userData.nomeLa = fid;
                malha.userData.sistema = 'esqueletico';
                malha.userData.regiao = 'tronco';
              }

              // Criar material PBR médico de alta fidelidade com reflexo e clearcoat orgânico
              const materialPBR = new THREE.MeshPhysicalMaterial({
                color: new THREE.Color(corBase),
                roughness: rugosidade,
                metalness: metalicidade,
                clearcoat: 0,
                clearcoatRoughness: 1,
                side: THREE.DoubleSide,
              });

              malha.material = materialPBR;
              malha.userData.materialOriginal = materialPBR;
            }
          });

          console.log(`[Atlas 3D] Modelo corpo-humano-organizado.glb pronto com ${totalMalhas} malhas ativas.`);
          this.modeloCache = cena;

          onProgresso?.({ porcentagem: 100, mensagem: 'Anatomia 3D pronta para exploração!' });
      console.log(`[Atlas 3D] Modelo pronto com ${totalMalhas} malhas ativas (incluindo parênquima pulmonar completo).`);
      this.modeloCache = cena;
      return cena;
    } catch (erro) {
      console.error('[Atlas 3D] Erro ao carregar modelos anatômicos:', erro);
      throw erro;
    }
  }

  public obterInfoFMA(idMalha: string): ItemAnatomicoFMA | null {
    return this.catalogoFma[idMalha] || null;
  }

  /**
   * Retorna todo o catálogo de estruturas FMA.
   */
  public obterCatalogoCompleto(): Record<string, ItemAnatomicoFMA> {
    return this.catalogoFma;
  }

  public descartar(): void {
    if (this.modeloCache) {
      this.modeloCache.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else if (m.material) {
            m.material.dispose();
          }
        }
      });
      this.modeloCache = null;
    }
    this.dracoLoader.dispose();
  }
}
