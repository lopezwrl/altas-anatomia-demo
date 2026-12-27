// ============================================================================
// src/core/modelos.ts
// Gerenciador oficial de modelos 3D normalizados (BodyParts3D + Z-Anatomy + HRA).
// Carregamento sob demanda (lazy loading), compressão Draco e indexação O(1).
// Integração modular dos 15 sistemas base (2.234 peças), pulmões (35 peças),
// complementos Z-Anatomy/HRA (24 peças) e reprodutor feminino (11 peças).
// Inclui aparência clínica PBR em memória, batimento cardíaco (BPM) e fluxo sanguíneo.
// ============================================================================

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

import manifestoData from '../../data/manifesto.json';
import manifestoComplementosData from '../../data/manifesto-complementos.json';
import manifestoReprodutorFemininoData from '../../data/manifesto-reprodutor-feminino.json';
import orgaosData from '../../data/orgaos.json';
import traducoesPtData from '../../data/traducoes-pt.json';
import hierarquiaPulmoesData from '../../data/respiratorio-hierarquia.json';
import manifestoPulmoesData from '../../data/manifesto-pulmoes.json';
import manifestoLinfaticoOrelhaData from '../../data/manifesto-linfatico-orelha.json';
import manifestoNervosData from '../../data/manifesto-nervos.json';

export interface ProgressoCarregamento {
  porcentagem: number;
  mensagem: string;
}

export type CallbackProgresso = (progresso: ProgressoCarregamento) => void;

export interface PecaManifesto {
  id: string;
  nome_en: string;
  nome_pt: string | null;
  sistema: string;
  sistema_pt: string;
  conceito_fma?: string;
  lado: 'mediano' | 'direito' | 'esquerdo';
  arquivo: string;
  triangulos: number;
  limites_m?: number[][];
  regiao: string;
  regiao_pt: string;
}

export interface PecaComplemento {
  id: string;
  nome_en: string;
  nome_pt: string;
  grupo: 'digestorio' | 'peritoneo_omento' | 'endocrino' | 'ossiculos_ouvido' | 'medula_espinhal';
  triangulos: number;
  limites_m: number[][];
  fonte: string;
  observacao?: string;
}

export interface PecaReprodutorFeminino {
  id: string;
  nome_en: string;
  nome_pt: string;
  grupo: 'utero' | 'vagina' | 'tubas' | 'ovarios' | 'mama';
  triangulos: number;
  limites_m: number[][];
  fonte: string;
}

export interface PecaLinfaticoOrelha {
  id: string;
  nome_en: string;
  nome_pt: string;
  lado: 'esquerdo' | 'direito' | 'mediano';
  grupo: 'linfatico' | 'orelha';
  triangulos: number;
  limites_m: number[][];
  fonte: string;
}

export interface PecaNervos {
  id: string;
  arquivo: string;
  nome_original: string;
  nome_pt: string | null;
  grupo: 'nervo_vago' | 'plexo_braquial' | 'nervos_membro_superior' | 'plexo_lombar' | 'plexo_sacral_e_nervos_da_perna' | 'ouvido_nervos';
  lado: 'esquerdo' | 'direito' | 'mediano';
  triangulos: number;
  limites_m: number[][];
  fonte: string;
}

export interface SistemaManifesto {
  id: string;
  nome_pt: string;
  arquivo: string;
  pecas: number;
  triangulos: number;
  bytes: number;
  cor: string;
}

export interface OrgaoManifesto {
  id: string;
  nome_pt: string;
  pecas: number;
  ids: string[];
}

export interface InfoPeca {
  id: string;
  nome_pt: string;
  nome_en: string;
  temTraducaoPt: boolean;
  sistema: string;
  sistema_pt: string;
  regiao: string;
  regiao_pt: string;
  lado: string;
  fma?: string;
  triangulos?: number;
  avisoAnatomico?: string;
}

// Peças hepáticas nativas do BodyParts3D (10 segmentos hepáticos + vesícula biliar)
export const IDS_FIGADO_BODYPARTS3D = [
  'FJ2816', // Lobo caudado do fígado (Segmento I)
  'FJ2818', // Segmento hepatovenoso II (esquerdo)
  'FJ2819', // Segmento hepatovenoso III (esquerdo)
  'FJ2820', // Segmento hepatovenoso IV (medial/quadrado)
  'FJ2821', // Segmento hepatovenoso V (direito)
  'FJ2822', // Segmento hepatovenoso VI (direito)
  'FJ2409', // Segmento hepatovenoso VII (direito)
  'FJ2823', // Segmento hepatovenoso VIII (súpero-anterior, parte 1)
  'FJ2824', // Segmento hepatovenoso VIII (súpero-anterior, parte 2)
  'FJ1858', // Segmento hepatovenoso IX (setor dorsal direito)
  'FJ2817', // Vesícula biliar
] as const;

export const NOMES_PT_FIGADO_BODYPARTS3D: Record<string, string> = {
  FJ2816: 'Lobo caudado do fígado (Segmento I)',
  FJ2818: 'Segmento hepatovenoso II do fígado (esquerdo)',
  FJ2819: 'Segmento hepatovenoso III do fígado (esquerdo)',
  FJ2820: 'Segmento hepatovenoso IV do fígado (medial)',
  FJ2821: 'Segmento hepatovenoso V do fígado (direito)',
  FJ2822: 'Segmento hepatovenoso VI do fígado (direito)',
  FJ2409: 'Segmento hepatovenoso VII do fígado (direito)',
  FJ2823: 'Segmento hepatovenoso VIII do fígado (parte 1)',
  FJ2824: 'Segmento hepatovenoso VIII do fígado (parte 2)',
  FJ1858: 'Segmento hepatovenoso IX do fígado (setor dorsal)',
  FJ2817: 'Vesícula biliar',
};

export const NOMES_PT_REPRODUTOR_MASCULINO: Record<string, string> = {
  FJ3132: 'Corpo cavernoso do pênis',
  FJ3133: 'Corpo esponjoso do pênis',
  FJ3134: 'Glande do pênis',
  FJ3135: 'Ducto deferente esquerdo',
  FJ3136: 'Epidídimo esquerdo',
  FJ3137: 'Glândula seminal (vesícula seminal) esquerda',
  FJ3138: 'Testículo esquerdo',
  FJ3139: 'Próstata',
  FJ3140: 'Ducto deferente direito',
  FJ3141: 'Epidídimo direito',
  FJ3142: 'Testículo direito',
  FJ3143: 'Glândula seminal (vesícula seminal) direita',
};

export const AVISO_MODO_FEMININO =
  'Nota anatômica: As glândulas mamárias localizam-se no tórax e a pelve feminina (Human Reference Atlas / Visible Human Female) foi encaixada em um corpo base masculino. O útero, as tubas e os ovários ficam livres da bexiga e do reto; o colo do útero (~28%) e a vagina (~44%) mantêm interseção parcial com o volume do reto masculino.';

export class GerenciadorModelosNormalizados {
  private gltfLoader: GLTFLoader;
  private dracoLoader: DRACOLoader;

  // Cache de cenas GLTF já carregadas (chave: caminhoRelativo)
  private cacheSistemas: Map<string, THREE.Group> = new Map();

  // Índice O(1) de todas as peças carregadas (chave: id)
  private pecasPorId: Map<string, THREE.Mesh> = new Map();
  // Arrays pré-indexados para animações fisiológicas em O(k) (evita varrer 2.648 peças por frame)
  private malhasCardiacas: THREE.Mesh[] = [];
  private malhasRespiratorias: THREE.Mesh[] = [];
  // Pool de 12 materiais hemodinâmicos compartilhados por faixa de fase (reduz 1.043 materiais para 12)
  private cacheMateriaisFluxo: Map<string, { material: THREE.MeshStandardMaterial; direcao: number; distanciaMedia: number }> = new Map();

  // Metadados dos manifestos separados (sem mesclar no manifesto.json principal de 2.234 peças)
  private mapaManifesto: Map<string, PecaManifesto> = new Map();
  private mapaComplementos: Map<string, PecaComplemento> = new Map();
  private mapaReprodutorFeminino: Map<string, PecaReprodutorFeminino> = new Map();
  private mapaPulmoes: Map<string, any> = new Map();
  private mapaLinfaticoOrelha: Map<string, PecaLinfaticoOrelha> = new Map();
  private mapaNervos: Map<string, PecaNervos> = new Map();
  private traducoesPt: Record<string, string>;

  public readonly sistemas: SistemaManifesto[];
  public readonly orgaos: OrgaoManifesto[];
  public readonly hierarquiaPulmoes: any;
  public readonly complementos: PecaComplemento[];
  public readonly reprodutorFeminino: PecaReprodutorFeminino[];
  public readonly linfaticoOrelha: PecaLinfaticoOrelha[];
  public readonly nervos: PecaNervos[];
  public readonly ocultarNoModoFeminino: string[];

  // Raiz comum da cena onde os sistemas e complementos são adicionados
  public readonly cenaRaiz: THREE.Group = new THREE.Group();

  private geometriaOtimizada = false;
  private qualidadeShadersSimples = false;
  private ultimoTickAnimacao = 0;

  // Estado do modo Reprodutor Feminino
  private modoFemininoAtivo = false;

  // Estado de animações fisiológicas (Coração BPM + Fluxo Sanguíneo + Respiração)
  private batimentoAtivo = false;
  private fluxoSanguineoAtivo = false;
  private respiracaoAtiva = false;
  private bpm = 72;
  private centroCoracao = new THREE.Vector3(-0.008, 1.315, 0.125);
  private centroPulmoes = new THREE.Vector3(0, 1.34, 0.08);
  private uniformsFluxo = new Map<THREE.Mesh, {
    uTempo: { value: number };
    uAtivo: { value: number };
    uBpm: { value: number };
    material?: THREE.MeshStandardMaterial;
    direcao?: number;
    distancia?: number;
  }>();
  private listaItensFluxo: Array<{
    mesh: THREE.Mesh;
    material: THREE.MeshStandardMaterial;
    direcao: number;
    distancia: number;
  }> = [];

  // Mapa normal procedural leve para estrias musculares
  private normalMapMuscular: THREE.CanvasTexture | null = null;
  // Pool de materiais compartilhados por tipo de tecido (reduz alocações WebGL de 2.234 para ~35)
  private cacheMateriaisPBR: Map<string, THREE.Material> = new Map();

  // Opacidade atual por sistema (0 a 1)
  private opacidadePorSistema: Map<string, number> = new Map();
  private filaAlteracaoGeometria: Promise<void> = Promise.resolve();
  private readonly arquivosModeloLeve = new Map<string, string>([
    ['corpo-humano/esqueletico.glb', 'corpo-humano/esqueletico.leve.glb'],
    ['corpo-humano/muscular.glb', 'corpo-humano/muscular.leve.glb'],
  ]);

  constructor(opcoes: { geometriaOtimizada?: boolean; shadersSimples?: boolean } = {}) {
    this.geometriaOtimizada = opcoes.geometriaOtimizada ?? false;
    this.qualidadeShadersSimples = opcoes.shadersSimples ?? false;
    this.dracoLoader = new DRACOLoader();
    this.dracoLoader.setDecoderPath('./draco/');
    const suportaWasm = typeof WebAssembly === 'object' && typeof WebAssembly.instantiate === 'function';
    this.dracoLoader.setDecoderConfig({ type: suportaWasm ? 'wasm' : 'js' });

    this.gltfLoader = new GLTFLoader();
    this.gltfLoader.setDRACOLoader(this.dracoLoader);

    this.sistemas = manifestoData.sistemas as SistemaManifesto[];
    this.orgaos = orgaosData.orgaos as OrgaoManifesto[];
    this.traducoesPt = traducoesPtData as Record<string, string>;
    this.hierarquiaPulmoes = hierarquiaPulmoesData;
    this.complementos = (manifestoComplementosData as any).pecas as PecaComplemento[];
    this.reprodutorFeminino = (manifestoReprodutorFemininoData as any).pecas as PecaReprodutorFeminino[];
    this.ocultarNoModoFeminino = (manifestoReprodutorFemininoData as any).ocultar_no_modo_feminino || [];
    this.linfaticoOrelha = (manifestoLinfaticoOrelhaData as any).pecas as PecaLinfaticoOrelha[];
    this.nervos = (manifestoNervosData as any).pecas as PecaNervos[];

    // 1. Indexar manifesto do corpo humano (2.234 peças)
    for (const p of (manifestoData.pecas as unknown as PecaManifesto[])) {
      this.mapaManifesto.set(p.id, p);
    }

    // 2. Indexar manifesto de complementos (24 peças)
    for (const c of this.complementos) {
      this.mapaComplementos.set(c.id, c);
    }

    // 3. Indexar manifesto do reprodutor feminino (11 peças)
    for (const f of this.reprodutorFeminino) {
      this.mapaReprodutorFeminino.set(f.id, f);
    }

    // 4. Indexar manifesto dos pulmões (35 peças Z-Anatomy)
    for (const p of ((manifestoPulmoesData as any).pecas || [])) {
      this.mapaPulmoes.set(p.id, p);
    }

    // 5. Indexar manifesto de linfáticos e ouvido (162 peças Z-Anatomy)
    for (const l of this.linfaticoOrelha) {
      this.mapaLinfaticoOrelha.set(l.id, l);
    }

    // 6. Indexar manifesto de nervos periféricos (182 peças Z-Anatomy)
    for (const n of this.nervos) {
      this.mapaNervos.set(n.id, n);
    }
  }

  /**
   * Gera em memória um normal map procedural leve com estrias longitudinais
   * para simular a direção das fibras musculares sem custo de rede.
   */
  private obterNormalMapMuscular(): THREE.CanvasTexture {
    if (this.normalMapMuscular) return this.normalMapMuscular;
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = 'rgb(128, 128, 255)';
      ctx.fillRect(0, 0, 128, 128);
      for (let x = 0; x < 128; x++) {
        const variacao = Math.sin((x / 128) * Math.PI * 32) * 18;
        const r = Math.round(128 + variacao);
        ctx.fillStyle = `rgb(${r}, 128, 255)`;
        ctx.fillRect(x, 0, 1, 128);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 6);
    this.normalMapMuscular = tex;
    return tex;
  }

  /**
   * Aplica em memória (no renderizador, sem tocar nos arquivos GLB) a paleta sRGB
   * clínica, normais suaves, brilho especular úmido (clearcoat) e shader de fluxo.
   */
  private aplicarAparenciaClinicaPBR(mesh: THREE.Mesh, id: string, info: InfoPeca): void {
    if (mesh.geometry && !mesh.geometry.attributes.normal) {
      mesh.geometry.computeVertexNormals();
    }

    const nomeEnLower = (info.nome_en || '').toLowerCase();
    const sistema = info.sistema;
    const ehSegmentoFigado = (IDS_FIGADO_BODYPARTS3D as readonly string[]).includes(id) && id !== 'FJ2817';
    const ehVesiculaOuBiliar = id === 'FJ2817' || nomeEnLower.includes('gallbladder') || nomeEnLower.includes('biliary') || nomeEnLower.includes('hepatic duct') || nomeEnLower.includes('cystic duct') || nomeEnLower.includes('bile duct');

    // Paleta clínica de partida (sRGB) conforme especificação
    let corSrgb: [number, number, number] | null = null;
    let roughness = 0.42;
    let metalness = 0.02;
    let clearcoat = 0.15;
    let clearcoatRoughness = 0.28;
    let usarEstriasMusculares = false;
    let direcaoFluxo = 0; // +1 artéria, -1 veia

    if (ehSegmentoFigado) {
      corSrgb = [0.42, 0.10, 0.08]; // Fígado vermelho-escuro
      roughness = 0.36;
      clearcoat = 0.22;
    } else if (ehVesiculaOuBiliar) {
      corSrgb = [0.30, 0.45, 0.20]; // Vesícula biliar verde
      roughness = 0.35;
      clearcoat = 0.24;
    } else if (sistema === 'cardiac') {
      corSrgb = [0.55, 0.10, 0.10]; // Coração
      roughness = 0.36;
      clearcoat = 0.22;
    } else if (sistema === 'respiratory') {
      // Cores anatômicas esquemáticas com alta diferenciação para os 5 lobos pulmonares
      if (id === 'superior_lobe_of_right_lung') {
        corSrgb = [0.25, 0.65, 0.92]; // Lobo superior direito (azul celeste anatômico)
        roughness = 0.35;
        clearcoat = 0.25;
      } else if (id === 'middle_lobe_of_right_lung') {
        corSrgb = [0.95, 0.72, 0.18]; // Lobo médio direito (âmbar dourado destacado)
        roughness = 0.35;
        clearcoat = 0.25;
      } else if (id === 'inferior_lobe_of_right_lung') {
        corSrgb = [0.20, 0.78, 0.55]; // Lobo inferior direito (verde esmeralda suave)
        roughness = 0.35;
        clearcoat = 0.25;
      } else if (id === 'superior_lobe_of_left_lung') {
        corSrgb = [0.92, 0.32, 0.42]; // Lobo superior esquerdo (coral/rubi vivo)
        roughness = 0.35;
        clearcoat = 0.25;
      } else if (id === 'inferior_lobe_of_left_lung') {
        corSrgb = [0.62, 0.38, 0.92]; // Lobo inferior esquerdo (púrpura/violeta médico)
        roughness = 0.35;
        clearcoat = 0.25;
      } else if (id === 'pleura') {
        corSrgb = [0.70, 0.75, 0.85];
        roughness = 0.20;
        clearcoat = 0.50;
      } else {
        // Traqueia, laringe e árvore brônquica interna (cartilagem branca destacada visível por transparência)
        corSrgb = [0.96, 0.96, 0.98];
        roughness = 0.28;
        clearcoat = 0.32;
      }
    } else if (sistema === 'digestive') {
      if (nomeEnLower.includes('stomach') || id === 'FJ2557') {
        corSrgb = [0.80, 0.50, 0.45]; // Estômago
        roughness = 0.38;
        clearcoat = 0.22;
      } else if (nomeEnLower.includes('spleen')) {
        corSrgb = [0.38, 0.10, 0.15]; // Baço
        roughness = 0.36;
        clearcoat = 0.22;
      } else if (nomeEnLower.includes('pancreas') || id === 'FJ1895') {
        corSrgb = [0.86, 0.72, 0.52]; // Pâncreas
        roughness = 0.40;
        clearcoat = 0.18;
      } else if (id.includes('omento') || id.includes('meso')) {
        corSrgb = [0.88, 0.76, 0.48]; // Peritônio e omentos
        roughness = 0.40;
        clearcoat = 0.20;
      } else if (id.includes('parotida') || nomeEnLower.includes('gland')) {
        corSrgb = [0.82, 0.56, 0.52]; // Glândulas salivares
        roughness = 0.38;
        clearcoat = 0.20;
      } else {
        corSrgb = [0.85, 0.60, 0.52]; // Intestino (delgado, cólon, ceco, sigmoide, esôfago, faringe)
        roughness = 0.38;
        clearcoat = 0.22;
      }
    } else if (sistema === 'urinary') {
      if (nomeEnLower.includes('kidney') || id === 'FJ1885' || id === 'FJ1886') {
        corSrgb = [0.48, 0.14, 0.10]; // Rim
        roughness = 0.36;
        clearcoat = 0.22;
      } else {
        corSrgb = [0.78, 0.52, 0.46]; // Ureteres, bexiga, uretra
        roughness = 0.38;
        clearcoat = 0.20;
      }
    } else if (sistema === 'lymphatic') {
      if (nomeEnLower.includes('spleen') || id === 'FJ1893') {
        corSrgb = [0.38, 0.10, 0.15]; // Baço
        roughness = 0.36;
        clearcoat = 0.22;
      } else {
        corSrgb = [0.68, 0.78, 0.56];
        roughness = 0.40;
        clearcoat = 0.18;
      }
    } else if (sistema === 'skeletal' || info.regiao_pt.includes('ouvido')) {
      corSrgb = [0.89, 0.84, 0.74]; // Osso marfim natural
      roughness = 0.46;
      clearcoat = 0.08;
    } else if (sistema === 'connective') {
      corSrgb = [0.84, 0.80, 0.74]; // Ligamentos e tecido conjuntivo
      roughness = 0.45;
      clearcoat = 0.10;
    } else if (sistema === 'muscular') {
      if (nomeEnLower.includes('tendon') || nomeEnLower.includes('aponeurosis') || nomeEnLower.includes('fascia') || nomeEnLower.includes('tract') || nomeEnLower.includes('linea alba')) {
        corSrgb = [0.86, 0.82, 0.76]; // Tendões e aponeuroses em cor clara
        roughness = 0.42;
        clearcoat = 0.12;
      } else {
        corSrgb = [0.68, 0.20, 0.18]; // Ventre muscular estriado
        roughness = 0.44;
        clearcoat = 0.14;
        usarEstriasMusculares = true;
      }
    } else if (sistema === 'arterial') {
      corSrgb = [0.72, 0.06, 0.07]; // Artéria (oxigenado)
      roughness = 0.36;
      clearcoat = 0.20;
      direcaoFluxo = 1.0;
    } else if (sistema === 'venous') {
      corSrgb = [0.14, 0.24, 0.58]; // Veia (retorno)
      roughness = 0.38;
      clearcoat = 0.18;
      direcaoFluxo = -1.0;
    } else if (sistema === 'nervous') {
      if (
        id.startsWith('medula_') ||
        nomeEnLower.includes('gyrus') ||
        nomeEnLower.includes('lobule') ||
        nomeEnLower.includes('cerebell') ||
        nomeEnLower.includes('cerebr') ||
        nomeEnLower.includes('thalam') ||
        nomeEnLower.includes('pons') ||
        nomeEnLower.includes('medulla') ||
        nomeEnLower.includes('corpus callosum') ||
        nomeEnLower.includes('fornix') ||
        nomeEnLower.includes('hippocamp') ||
        nomeEnLower.includes('putamen') ||
        nomeEnLower.includes('caudate') ||
        nomeEnLower.includes('ventricle') ||
        nomeEnLower.includes('amygdal') ||
        nomeEnLower.includes('brain') ||
        nomeEnLower.includes('cuneus') ||
        nomeEnLower.includes('precuneus') ||
        nomeEnLower.includes('insula')
      ) {
        corSrgb = [0.86, 0.68, 0.64]; // Encéfalo e medula rosados
        roughness = 0.38;
        clearcoat = 0.20;
      } else {
        corSrgb = [0.93, 0.80, 0.38]; // Nervo amarelo
        roughness = 0.42;
        clearcoat = 0.14;
      }
    } else if (sistema === 'endocrine') {
      corSrgb = [0.74, 0.36, 0.34]; // Tireoide, paratireoides, suprarrenais
      roughness = 0.36;
      clearcoat = 0.22;
    } else if (sistema === 'reproductive') {
      if (id.includes('ovario')) {
        corSrgb = [0.88, 0.78, 0.68];
      } else if (id.includes('mamaria')) {
        corSrgb = [0.86, 0.68, 0.58];
      } else if (id.includes('ductos_lactiferos')) {
        corSrgb = [0.76, 0.46, 0.50];
      } else {
        corSrgb = [0.78, 0.42, 0.44];
      }
      roughness = 0.38;
      clearcoat = 0.20;
    }

    const corThree = corSrgb
      ? new THREE.Color().setRGB(corSrgb[0], corSrgb[1], corSrgb[2], THREE.SRGBColorSpace)
      : (mesh.material as THREE.MeshStandardMaterial)?.color?.clone() || new THREE.Color(0xcccccc);

    const corHex = corThree.getHexString();
    if (this.qualidadeShadersSimples) {
      usarEstriasMusculares = false;
    }

    const chaveCache = `${sistema}_${corHex}_${roughness.toFixed(2)}_${metalness.toFixed(2)}_${clearcoat.toFixed(2)}_${usarEstriasMusculares}_${direcaoFluxo}_${this.qualidadeShadersSimples ? 'leve' : 'detalhado'}`;

    const ehMobile = typeof window !== 'undefined' && (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || window.innerWidth <= 768);
    // Ativa backface culling com FrontSide em todas as peças sólidas (50% de ganho de fragmentos)
    const ladoFaces = id === 'pleura' ? THREE.DoubleSide : THREE.FrontSide;

    // Em dispositivos móveis, desativa geração síncrona de UVs triplanares em 402 músculos para evitar congelamento
    if (ehMobile) {
      usarEstriasMusculares = false;
    }

    // Se for artéria (+1) ou veia (-1), usa pool de 12 materiais compartilhados por faixa de distância (6 arterial + 6 venoso)
    // Mantém a onda hemodinâmica propagada idêntica com -98% de draw-calls e uniform uploads na GPU!
    let faixaFluxoChave = '';
    let distanciaFluxo = 0;
    if (direcaoFluxo !== 0) {
      if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
      const centroPeca = mesh.geometry.boundingSphere ? mesh.geometry.boundingSphere.center : new THREE.Vector3();
      const dy = Math.abs(centroPeca.y - this.centroCoracao.y);
      const dxz = Math.hypot(centroPeca.x - this.centroCoracao.x, centroPeca.z - this.centroCoracao.z);
      distanciaFluxo = dy + dxz * 1.25;
      const bucketIdx = Math.min(5, Math.floor(distanciaFluxo * 3.0));
      faixaFluxoChave = `${direcaoFluxo > 0 ? 'art' : 'vei'}_${bucketIdx}_${this.qualidadeShadersSimples ? 's' : 'd'}`;
    }

    let matPBR: THREE.MeshPhysicalMaterial | THREE.MeshStandardMaterial;

    if (direcaoFluxo !== 0 && this.cacheMateriaisFluxo.has(faixaFluxoChave)) {
      matPBR = this.cacheMateriaisFluxo.get(faixaFluxoChave)!.material;
    } else if (ehMobile && sistema === 'muscular' && this.qualidadeShadersSimples) {
      const ehTendao = nomeEnLower.includes('tendon') || nomeEnLower.includes('aponeurosis') || nomeEnLower.includes('fascia') || nomeEnLower.includes('tract') || nomeEnLower.includes('linea alba');
      const chaveMusc = ehTendao ? 'musc_tendao_mobile' : 'musc_ventre_mobile';
      if (this.cacheMateriaisPBR.has(chaveMusc)) {
        matPBR = this.cacheMateriaisPBR.get(chaveMusc)! as THREE.MeshStandardMaterial;
      } else {
        matPBR = new THREE.MeshStandardMaterial({
          color: corThree,
          roughness,
          metalness,
          side: ladoFaces,
        });
        this.cacheMateriaisPBR.set(chaveMusc, matPBR);
      }
      usarEstriasMusculares = false;
    } else if (this.cacheMateriaisPBR.has(chaveCache) && !id.includes('lobe_of_') && id !== 'pleura' && direcaoFluxo === 0) {
      matPBR = this.cacheMateriaisPBR.get(chaveCache)! as (THREE.MeshPhysicalMaterial | THREE.MeshStandardMaterial);
    } else if (this.qualidadeShadersSimples || ehMobile || direcaoFluxo !== 0) {
      matPBR = new THREE.MeshStandardMaterial({
        color: corThree,
        roughness,
        metalness,
        side: ladoFaces,
      });
      if (direcaoFluxo !== 0) {
        const bucketIdx = Math.min(5, Math.floor(distanciaFluxo * 3.0));
        this.cacheMateriaisFluxo.set(faixaFluxoChave, {
          material: matPBR,
          direcao: direcaoFluxo,
          distanciaMedia: (bucketIdx + 0.5) / 3.0,
        });
      } else if (!id.includes('lobe_of_') && id !== 'pleura' && !usarEstriasMusculares) {
        this.cacheMateriaisPBR.set(chaveCache, matPBR);
      }
    } else {
      matPBR = new THREE.MeshPhysicalMaterial({
        color: corThree,
        roughness,
        metalness,
        clearcoat,
        clearcoatRoughness,
        side: ladoFaces,
      });
      if (!id.includes('lobe_of_') && id !== 'pleura' && !usarEstriasMusculares) {
        this.cacheMateriaisPBR.set(chaveCache, matPBR);
      }
    }

    // Lobos pulmonares esquemáticos com translucidez calculada para revelar a árvore brônquica interna
    if (id.includes('lobe_of_')) {
      matPBR.transparent = true;
      matPBR.opacity = 0.82;
      matPBR.depthWrite = true;
    } else if (id === 'pleura') {
      matPBR.transparent = true;
      matPBR.opacity = 0.08;
      mesh.visible = false;
    }

    if (usarEstriasMusculares) {
      // Gera UVs triplanares simples caso a malha não possua atributo UV para exibir as estrias
      if (mesh.geometry && !mesh.geometry.attributes.uv && mesh.geometry.attributes.position) {
        const pos = mesh.geometry.attributes.position;
        const box = new THREE.Box3().setFromBufferAttribute(pos as THREE.BufferAttribute);
        const size = new THREE.Vector3();
        box.getSize(size);
        // Eixo mais longo da caixa delimitadora define a direção principal da fibra
        const uvs = new Float32Array(pos.count * 2);
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i);
          const y = pos.getY(i);
          const z = pos.getZ(i);
          if (size.y >= size.x && size.y >= size.z) {
            uvs[i * 2] = (x + z) * 12;
            uvs[i * 2 + 1] = y * 4;
          } else if (size.x >= size.y && size.x >= size.z) {
            uvs[i * 2] = (y + z) * 12;
            uvs[i * 2 + 1] = x * 4;
          } else {
            uvs[i * 2] = (x + y) * 12;
            uvs[i * 2 + 1] = z * 4;
          }
        }
        mesh.geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      }
      matPBR.normalMap = this.obterNormalMapMuscular();
      matPBR.normalScale = new THREE.Vector2(0.14, 0.14);
    }

    // Se for artéria (+1) ou veia (-1), registra o material para o pulso hemodinâmico propagado
    if (direcaoFluxo !== 0) {
      if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
      const centroPeca = mesh.geometry.boundingSphere ? mesh.geometry.boundingSphere.center : new THREE.Vector3();
      const dy = Math.abs(centroPeca.y - this.centroCoracao.y);
      const dxz = Math.hypot(centroPeca.x - this.centroCoracao.x, centroPeca.z - this.centroCoracao.z);
      const distancia = dy + dxz * 1.25;

      const matStd = matPBR as THREE.MeshStandardMaterial;
      const corEmissiva = direcaoFluxo > 0 ? 0xff2222 : 0x00b4d8;
      if (this.fluxoSanguineoAtivo) {
        matStd.emissive.setHex(corEmissiva);
        matStd.emissiveIntensity = 0.25;
      } else {
        matStd.emissive.setHex(0x000000);
        matStd.emissiveIntensity = 0;
      }

      const itemFluxo = {
        mesh,
        material: matStd,
        direcao: direcaoFluxo,
        distancia,
      };
      const idxExistente = this.listaItensFluxo.findIndex((it) => it.mesh === mesh);
      if (idxExistente >= 0) {
        this.listaItensFluxo[idxExistente] = itemFluxo;
      } else {
        this.listaItensFluxo.push(itemFluxo);
      }

      const uTempo = { value: 0 };
      const uAtivo = { value: this.fluxoSanguineoAtivo ? 1.0 : 0.0 };
      const uBpm = { value: this.bpm };
      this.uniformsFluxo.set(mesh, {
        uTempo,
        uAtivo,
        uBpm,
        material: matStd,
        direcao: direcaoFluxo,
        distancia,
      });
    }

    mesh.material = matPBR;
    mesh.userData.materialOriginal = matPBR;
    mesh.userData._materialOriginal = matPBR;
  }

  /**
   * Carrega um arquivo GLB sob demanda com cache de memória.
   */
  private carregarArquivo(caminhoRelativo: string, onProgresso?: CallbackProgresso): Promise<THREE.Group> {
    const arquivoModelo = this.geometriaOtimizada
      ? this.arquivosModeloLeve.get(caminhoRelativo) ?? caminhoRelativo
      : caminhoRelativo;
    const caminhoCompleto = `./models/${arquivoModelo}`;

    if (this.cacheSistemas.has(caminhoRelativo)) {
      const grupo = this.cacheSistemas.get(caminhoRelativo)!;
      this.aplicarExclusividadeSexo();
      onProgresso?.({ porcentagem: 100, mensagem: 'Carregado do cache' });
      return Promise.resolve(grupo);
    }

    return new Promise((resolve, reject) => {
      const caminhos = [
        caminhoCompleto,
        `${window.location.origin}${window.location.pathname.replace(/[^/]*$/, '')}models/${arquivoModelo}`
      ];

      const carregarTentativa = (indice: number): void => {
        this.gltfLoader.load(
          caminhos[indice],
          (gltf) => {
          const grupo = gltf.scene;

          // Indexar cada malha no mapa id -> Mesh e configurar userData
          grupo.traverse((obj) => {
            if ((obj as THREE.Mesh).isMesh) {
              const mesh = obj as THREE.Mesh;
              const id = mesh.name;
              this.pecasPorId.set(id, mesh);

              const info = this.obterInfoPeca(id);
              const ehSegmentoFigado = (IDS_FIGADO_BODYPARTS3D as readonly string[]).includes(id);

              mesh.userData = {
                ...mesh.userData,
                id,
                nome_pt: info.nome_pt,
                nome_en: info.nome_en,
                temTraducaoPt: info.temTraducaoPt,
                sistema: ehSegmentoFigado ? 'digestive' : info.sistema,
                sistema_pt: ehSegmentoFigado ? 'Sistema digestório' : info.sistema_pt,
                ehSegmentoFigado,
                regiao: info.regiao,
                regiao_pt: info.regiao_pt,
                lado: info.lado,
                fma: info.fma,
                avisoAnatomico: info.avisoAnatomico,
              };

              this.aplicarAparenciaClinicaPBR(mesh, id, mesh.userData as InfoPeca);

              if (mesh.userData.sistema === 'cardiac' && !this.malhasCardiacas.includes(mesh)) {
                this.malhasCardiacas.push(mesh);
              } else if (
                mesh.userData.sistema === 'respiratory' &&
                mesh.name !== 'pleura' &&
                !this.malhasRespiratorias.includes(mesh)
              ) {
                this.malhasRespiratorias.push(mesh);
              }

              mesh.castShadow = false;
              mesh.receiveShadow = false;
              mesh.frustumCulled = true;
              if (mesh.geometry && !mesh.geometry.boundingSphere) {
                mesh.geometry.computeBoundingSphere();
                if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
              }

              // Se o modo feminino estiver ativo ao carregar o sistema reprodutor masculino, oculta FJ3132..FJ3143
              if (this.modoFemininoAtivo && this.ocultarNoModoFeminino.includes(id)) {
                mesh.visible = false;
              }
            }
          });

          this.cacheSistemas.set(caminhoRelativo, grupo);
          this.cenaRaiz.add(grupo);
          this.aplicarExclusividadeSexo();
          onProgresso?.({ porcentagem: 100, mensagem: 'Concluído' });
          resolve(grupo);
          },
          (evento) => {
          if (evento.total > 0) {
            const pct = Math.round((evento.loaded / evento.total) * 100);
            onProgresso?.({ porcentagem: pct, mensagem: `Baixando modelo (${pct}%)` });
          }
          },
          (erro) => {
            if (indice + 1 < caminhos.length) {
              carregarTentativa(indice + 1);
              return;
            }
            console.error(`[GerenciadorModelos] Erro ao carregar ${caminhoCompleto}:`, erro);
            if (typeof (window as any).exibirErroNaTela === 'function') {
              (window as any).exibirErroNaTela('Falha ao baixar modelo GLB', `${caminhoCompleto} (${(erro as any)?.message || erro})`);
            }
            reject(erro);
          }
        );
      };

      carregarTentativa(0);
    });
  }

  /**
   * Carrega um dos 15 sistemas normalizados (ex: 'skeletal', 'muscular', 'digestive').
   */
  public async carregarSistema(sistemaId: string, onProgresso?: CallbackProgresso): Promise<THREE.Group> {
    const sis = this.sistemas.find(s => s.id === sistemaId);
    if (!sis) {
      throw new Error(`Sistema não encontrado no manifesto: ${sistemaId}`);
    }
    const grupo = await this.carregarArquivo(sis.arquivo, onProgresso);

    if (sistemaId === 'respiratory') {
      await this.carregarPulmoes();
    } else if (sistemaId === 'lymphatic') {
      await this.carregarLinfaticoOrelha();
    } else if (sistemaId === 'nervous') {
      await this.carregarNervos();
    } else if (sistemaId === 'sensory') {
      await this.carregarLinfaticoOrelha();
    } else if (sistemaId === 'digestive') {
      // O fígado do BodyParts3D tem 9 segmentos hepatovenosos armazenados em venoso.glb (FJ2818..FJ2824, FJ1858, FJ2409).
      // Se venoso.glb ainda não estava carregado, carregamos e deixamos visíveis apenas os segmentos do fígado.
      const venosoJaCarregado = this.cacheSistemas.has('corpo-humano/venoso.glb');
      if (!venosoJaCarregado) {
        const grupoVenoso = await this.carregarArquivo('corpo-humano/venoso.glb');
        grupoVenoso.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const m = obj as THREE.Mesh;
            m.visible = Boolean(m.userData.ehSegmentoFigado);
          }
        });
      } else {
        for (const id of IDS_FIGADO_BODYPARTS3D) {
          const m = this.pecasPorId.get(id);
          if (m) m.visible = true;
        }
      }
    } else if (sistemaId === 'venous') {
      // Ao carregar explicitamente o sistema venoso, torna visíveis todas as veias
      grupo.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          obj.visible = true;
        }
      });
    }

    return grupo;
  }

  /**
   * Carrega e retorna todas as 10 peças hepáticas do BodyParts3D (FJ2816, FJ2818..FJ2824, FJ1858, FJ2409) + vesícula (FJ2817).
   */
  public async carregarFigadoBodyParts3D(onProgresso?: CallbackProgresso): Promise<THREE.Mesh[]> {
    await this.carregarArquivo('corpo-humano/digestorio.glb', onProgresso);
    await this.carregarArquivo('corpo-humano/venoso.glb', onProgresso);
    const malhas: THREE.Mesh[] = [];
    for (const id of IDS_FIGADO_BODYPARTS3D) {
      const m = this.pecasPorId.get(id);
      if (m) {
        m.visible = true;
        malhas.push(m);
      }
    }
    return malhas;
  }

  /**
   * Carrega o modelo de pulmões independentes (5 lobos + brônquios).
   * A camada externa 'pleura' fica oculta por padrão para não encobrir as fissuras
   * nem impedir o clique individual nos 5 lobos pulmonares.
   */
  public async carregarPulmoes(onProgresso?: CallbackProgresso): Promise<THREE.Group> {
    const grupo = await this.carregarArquivo('respiratorio-pulmoes/respiratorio-pulmoes.glb', onProgresso);
    grupo.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.visible = obj.name !== 'pleura';
      }
    });
    return grupo;
  }

  /**
   * Carrega o pacote de 24 complementos anatômicos (Z-Anatomy / Human Reference Atlas).
   */
  public async carregarComplementos(onProgresso?: CallbackProgresso): Promise<THREE.Group> {
    return this.carregarArquivo('complementos/complementos-z-anatomy.glb', onProgresso);
  }

  /**
   * Carrega o pacote de 11 peças do Aparelho Reprodutor Feminino (Human Reference Atlas / NIH 3D).
   */
  public async carregarReprodutorFeminino(onProgresso?: CallbackProgresso): Promise<THREE.Group> {
    return this.carregarArquivo('reprodutor-feminino/reprodutor-feminino.glb', onProgresso);
  }

  /**
   * Carrega o pacote de Linfonodos (154 grupos) e Ouvido (8 peças) Z-Anatomy (162 peças).
   */
  public async carregarLinfaticoOrelha(onProgresso?: CallbackProgresso): Promise<THREE.Group> {
    return this.carregarArquivo('complementos-2/linfatico-orelha.glb', onProgresso);
  }

  /**
   * Carrega o pacote de Nervos Periféricos do Z-Anatomy (182 peças em 4 arquivos GLB).
   */
  public async carregarNervos(onProgresso?: CallbackProgresso): Promise<THREE.Group[]> {
    const arquivos = [
      'nervos/nervo_vago.glb',
      'nervos/plexo_braquial.glb',
      'nervos/plexo_lombossacral.glb',
      'nervos/ouvido-nervos.glb',
    ];
    const grupos: THREE.Group[] = [];
    for (const arq of arquivos) {
      grupos.push(await this.carregarArquivo(arq, onProgresso));
    }
    return grupos;
  }

  /**
   * Alterna o modo "Reprodutor feminino" (Masculino <-> Feminino).
   * Ao ativar: mostra as 11 peças femininas e oculta FJ3132 a FJ3143.
   * Ao desativar: oculta as 11 peças femininas e restaura FJ3132 a FJ3143.
   */
  public async alternarModoReprodutorFeminino(ativo: boolean, onProgresso?: CallbackProgresso): Promise<THREE.Mesh[]> {
    this.modoFemininoAtivo = ativo;
    await this.carregarReprodutorFeminino(onProgresso);
    await this.carregarSistema('reproductive', onProgresso);

    const malhasFemininas: THREE.Mesh[] = [];
    for (const f of this.reprodutorFeminino) {
      const m = this.pecasPorId.get(f.id);
      if (m) {
        m.visible = ativo;
        if (ativo) malhasFemininas.push(m);
      }
    }

    for (const idMasc of this.ocultarNoModoFeminino) {
      const mMasc = this.pecasPorId.get(idMasc);
      if (mMasc) {
        mMasc.visible = !ativo;
      }
    }

    return malhasFemininas;
  }

  public aplicarExclusividadeSexo(): void {
    if (this.modoFemininoAtivo) {
      for (const idMasc of this.ocultarNoModoFeminino) {
        const malha = this.pecasPorId.get(idMasc);
        if (malha) malha.visible = false;
      }
    } else {
      for (const peca of this.reprodutorFeminino) {
        const malha = this.pecasPorId.get(peca.id);
        if (malha) malha.visible = false;
      }
    }
  }

  public estaModoReprodutorFeminino(): boolean {
    return this.modoFemininoAtivo;
  }

  /**
   * Retorna exatamente as malhas que pertencem a um sistema carregado.
   * Usado pelo isolamento para evitar que peças de outros sistemas permaneçam visíveis
   * quando o modelo for carregado ou alternado por arquivos compartilhados.
   */
  public obterMalhasSistema(sistemaId: string): THREE.Mesh[] {
    const resultado = new Set<THREE.Mesh>();

    this.pecasPorId.forEach((malha) => {
      if (malha.userData.sistema === sistemaId && malha.name !== 'pleura') {
        if (sistemaId !== 'reproductive' || malha.visible) resultado.add(malha);
      }
    });

    // O fígado BodyParts3D está fisicamente armazenado em venoso.glb.
    if (sistemaId === 'digestive') {
      for (const id of IDS_FIGADO_BODYPARTS3D) {
        const malha = this.pecasPorId.get(id);
        if (malha) resultado.add(malha);
      }
    }

    // A respiração usa peças complementares além da base do corpo.
    if (sistemaId === 'respiratory') {
      this.cacheSistemas.forEach((grupo) => {
        grupo.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh && obj.userData.sistema === 'respiratory') {
            resultado.add(obj as THREE.Mesh);
          }
        });
      });
    }

    return Array.from(resultado);
  }

  public obterIdsLinfonodos(): string[] {
    return Array.from(this.mapaLinfaticoOrelha.values())
      .filter((p) => p.grupo === 'linfatico')
      .map((p) => p.id);
  }

  public obterIdsOuvido(): string[] {
    const orelhaIds = Array.from(this.mapaLinfaticoOrelha.values())
      .filter((p) => p.grupo === 'orelha')
      .map((p) => p.id);
    const nervosOuvido = Array.from(this.mapaNervos.values())
      .filter((p) => p.grupo === 'ouvido_nervos')
      .map((p) => p.id);
    return [...orelhaIds, ...nervosOuvido];
  }

  public obterIdsNervosPorGrupo(grupo: string): string[] {
    return Array.from(this.mapaNervos.values())
      .filter((p) => p.grupo === grupo)
      .map((p) => p.id);
  }

  /**
   * Controle do Batimento Cardíaco (sístole e diástole por escala suave sem deformar geometria).
   */
  public definirBatimentoCardiaco(ativo: boolean, bpm?: number): void {
    this.batimentoAtivo = ativo;
    if (bpm !== undefined) {
      this.bpm = Math.max(30, Math.min(200, bpm));
      for (const u of this.uniformsFluxo.values()) u.uBpm.value = this.bpm;
    }

    // Se desligou, restaura imediatamente a escala e posição identidade [0,0,0] / [1,1,1]
    if (!ativo) {
      this.pecasPorId.forEach((mesh) => {
        if (mesh.userData.sistema === 'cardiac') {
          mesh.scale.set(1, 1, 1);
          mesh.position.set(0, 0, 0);
        }
      });
    }
  }

  public estaBatimentoCardiacoAtivo(): boolean {
    return this.batimentoAtivo;
  }

  public definirBpm(bpm: number): void {
    this.bpm = Math.max(30, Math.min(200, bpm));
    for (const u of this.uniformsFluxo.values()) {
      u.uBpm.value = this.bpm;
    }
  }

  public obterBpm(): number {
    return this.bpm;
  }

  /**
   * Controle da Animação do Fluxo Sanguíneo (artérias = positivo vermelho, veias = negativo azul).
   */
  public definirFluxoSanguineo(ativo: boolean): void {
    this.fluxoSanguineoAtivo = ativo;
    const val = ativo ? 1.0 : 0.0;
    for (const u of this.uniformsFluxo.values()) {
      u.uAtivo.value = val;
    }
    const len = this.listaItensFluxo.length;
    for (let i = 0; i < len; i++) {
      const item = this.listaItensFluxo[i];
      if (item.material) {
        if (!ativo) {
          item.material.emissiveIntensity = 0;
          item.material.emissive.setHex(0x000000);
        } else {
          item.material.emissive.setHex(item.direcao > 0 ? 0xff2222 : 0x00b4d8);
          item.material.emissiveIntensity = 0.25;
        }
      }
    }
  }

  public estaFluxoSanguineoAtivo(): boolean {
    return this.fluxoSanguineoAtivo;
  }

  /**
   * Atualiza por frame o batimento cardíaco, fluxo sanguíneo e respiração pulmonar.
   * Retorna true se houver alguma animação fisiológica ativa.
   * No modo leve, roda a no máximo 30 FPS lógicos para poupar bateria e CPU.
   */
  public atualizarAnimacoesFisiologicas(tempoSegundos: number): boolean {
    if (!this.batimentoAtivo && !this.fluxoSanguineoAtivo && !this.respiracaoAtiva) return false;

    // No modo leve, limita a taxa lógica a 30 FPS
    if (this.geometriaOtimizada) {
      if (tempoSegundos - this.ultimoTickAnimacao < 1.0 / 30) {
        return true;
      }
    }
    this.ultimoTickAnimacao = tempoSegundos;

    if (this.fluxoSanguineoAtivo) {
      const freq = Math.max(30, Math.min(200, this.bpm)) / 60.0;
      const omega = freq * Math.PI * 2;
      const baseFase = tempoSegundos * omega;
      const kOnda = 5.2; // Velocidade de onda hemodinâmica (~1.8 m/s ao longo dos vasos)

      if (this.cacheMateriaisFluxo.size > 0) {
        // Atualiza no máximo 12 materiais compartilhados (O(1) vs 1.043 materiais anteriores)
        this.cacheMateriaisFluxo.forEach((bucket) => {
          const fase =
            bucket.direcao > 0
              ? baseFase - bucket.distanciaMedia * kOnda
              : baseFase + bucket.distanciaMedia * kOnda;
          const pulso = Math.pow(Math.max(0, Math.sin(fase)), 2.2);
          bucket.material.emissiveIntensity = 0.15 + pulso * (bucket.direcao > 0 ? 1.45 : 1.30);
        });
      } else {
        const len = this.listaItensFluxo.length;
        for (let i = 0; i < len; i++) {
          const item = this.listaItensFluxo[i];
          if (item.material && item.mesh.visible) {
            const fase = item.direcao > 0
              ? baseFase - item.distancia * kOnda
              : baseFase + item.distancia * kOnda;
            const pulso = Math.pow(Math.max(0, Math.sin(fase)), 2.2);
            item.material.emissiveIntensity = 0.15 + pulso * (item.direcao > 0 ? 1.45 : 1.30);
          }
        }
      }
    }

    if (this.batimentoAtivo) {
      const freq = this.bpm / 60.0;
      const fase = (tempoSegundos * freq) % 1.0;
      // Curva fisiológica de duplo pulso (sístole atrial + sístole ventricular + diástole)
      const sistoleAtrial = Math.exp(-Math.pow((fase - 0.14) / 0.055, 2)) * 0.028;
      const sistoleVentricular = Math.exp(-Math.pow((fase - 0.30) / 0.075, 2)) * 0.058;
      const escala = 1.0 + sistoleAtrial + sistoleVentricular;

      const cx = this.centroCoracao.x;
      const cy = this.centroCoracao.y;
      const cz = this.centroCoracao.z;

      const alvosCardiacos = this.malhasCardiacas.length > 0 ? this.malhasCardiacas : Array.from(this.pecasPorId.values());
      for (let i = 0; i < alvosCardiacos.length; i++) {
        const mesh = alvosCardiacos[i];
        if (mesh.userData.sistema === 'cardiac' && mesh.visible) {
          mesh.scale.setScalar(escala);
          mesh.position.set(cx * (1 - escala), cy * (1 - escala), cz * (1 - escala));
        }
      }
    }

    if (this.respiracaoAtiva) {
      const freqResp = 16.0 / 60.0; // 16 respirações por minuto
      const faseResp = Math.sin(tempoSegundos * Math.PI * 2 * freqResp);
      const escalaX = 1.0 + faseResp * 0.035;
      const escalaY = 1.0 + faseResp * 0.018;
      const escalaZ = 1.0 + faseResp * 0.040;

      const cx = this.centroPulmoes.x;
      const cy = this.centroPulmoes.y;
      const cz = this.centroPulmoes.z;

      const alvosResp = this.malhasRespiratorias.length > 0 ? this.malhasRespiratorias : Array.from(this.pecasPorId.values());
      for (let i = 0; i < alvosResp.length; i++) {
        const mesh = alvosResp[i];
        if (mesh.userData.sistema === 'respiratory' && mesh.visible && mesh.name !== 'pleura') {
          mesh.scale.set(escalaX, escalaY, escalaZ);
          mesh.position.set(cx * (1 - escalaX), cy * (1 - escalaY), cz * (1 - escalaZ));
        }
      }
    }

    return true;
  }

  public definirRespiracaoPulmoes(ativo: boolean): void {
    this.respiracaoAtiva = ativo;
    if (!ativo) {
      this.pecasPorId.forEach((mesh) => {
        if (mesh.userData.sistema === 'respiratory') {
          mesh.scale.set(1, 1, 1);
          mesh.position.set(0, 0, 0);
        }
      });
    }
  }

  public estaRespiracaoPulmoesAtiva(): boolean {
    return this.respiracaoAtiva;
  }

  public definirGeometriaOtimizada(ativo: boolean): Promise<void> {
    const tarefa = this.filaAlteracaoGeometria.then(() => this.alterarGeometria(ativo));
    this.filaAlteracaoGeometria = tarefa.then(() => {}, () => {});
    return tarefa;
  }

  private async alterarGeometria(ativo: boolean): Promise<void> {
    if (this.geometriaOtimizada === ativo) return;

    const modoAnterior = this.geometriaOtimizada;
    const sistemasCarregados = this.sistemas
      .filter((sistema) => this.arquivosModeloLeve.has(sistema.arquivo) && this.cacheSistemas.has(sistema.arquivo))
      .map((sistema) => {
        const grupo = this.cacheSistemas.get(sistema.arquivo)!;
        const visibilidade = new Map<string, boolean>();
        grupo.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            visibilidade.set(obj.name, obj.visible);
          }
        });
        return { sistemaId: sistema.id, arquivo: sistema.arquivo, visibilidade };
      });

    this.geometriaOtimizada = ativo;
    const sistemasAlterados: typeof sistemasCarregados = [];

    const restaurarVisibilidade = (grupo: THREE.Group, visibilidade: Map<string, boolean>): void => {
      grupo.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh && visibilidade.has(obj.name)) {
          obj.visible = visibilidade.get(obj.name)!;
        }
      });
    };

    try {
      for (const sistema of sistemasCarregados) {
        sistemasAlterados.push(sistema);
        this.descarregarSistema(sistema.sistemaId);
        const grupo = await this.carregarSistema(sistema.sistemaId);
        restaurarVisibilidade(grupo, sistema.visibilidade);
      }
    } catch (erro) {
      this.geometriaOtimizada = modoAnterior;
      try {
        for (const sistema of sistemasAlterados.reverse()) {
          if (this.cacheSistemas.has(sistema.arquivo)) {
            this.descarregarSistema(sistema.sistemaId);
          }
          const grupo = await this.carregarSistema(sistema.sistemaId);
          restaurarVisibilidade(grupo, sistema.visibilidade);
        }
      } catch (erroRestauracao) {
        console.error('[GerenciadorModelos] Falha ao restaurar modelos após alternar qualidade:', erroRestauracao);
        throw new Error('Não foi possível restaurar os modelos após a falha ao alternar a qualidade.');
      }
      console.error('[GerenciadorModelos] Falha ao alternar modelos para o modo solicitado:', erro);
      throw erro;
    }
  }

  public definirQualidadeShaders(simples: boolean): void {
    if (this.qualidadeShadersSimples === simples) return;
    this.qualidadeShadersSimples = simples;

    const malhas = new Set(this.pecasPorId.values());
    for (const mesh of malhas) {
      this.aplicarAparenciaClinicaPBR(mesh, mesh.name, mesh.userData as InfoPeca);
      const opacidade = this.opacidadePorSistema.get(mesh.userData.sistema);
      if (opacidade !== undefined && opacidade < 0.99) {
        this.transparencia([mesh.userData.id || mesh.name], opacidade);
      }
    }
  }

  public estaQualidadeShadersSimples(): boolean {
    return this.qualidadeShadersSimples;
  }

  public estaGeometriaOtimizada(): boolean {
    return this.geometriaOtimizada;
  }

  /**
   * Descarrega e descarta (dispose) geometrias, materiais e texturas de um sistema anatômico.
   * Libera memória VRAM/RAM no WebGL imediatamente.
   */
  public descarregarSistema(sistemaId: string): void {
    const malhasParaRemover: THREE.Mesh[] = [];
    const conjuntoFigado = new Set<string>(IDS_FIGADO_BODYPARTS3D);
    const manterFigadoNoVenoso = sistemaId === 'venous';
    this.pecasPorId.forEach((mesh, id) => {
      if (mesh.userData.sistema === sistemaId) {
        if (manterFigadoNoVenoso && conjuntoFigado.has(id)) return;
        malhasParaRemover.push(mesh);
      }
    });
    const conjuntoRemocao = new Set(malhasParaRemover);
    const materiaisEmUso = new Set<THREE.Material>();
    this.pecasPorId.forEach((mesh) => {
      if (conjuntoRemocao.has(mesh)) return;
      const materiais = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      materiais.forEach((material) => materiaisEmUso.add(material));
      const materialOriginal = mesh.userData._materialOriginal;
      if (materialOriginal instanceof THREE.Material) {
        materiaisEmUso.add(materialOriginal);
      }
    });
    const materiaisLiberados = new Set<THREE.Material>();

    for (const mesh of malhasParaRemover) {
      const id = mesh.userData.id || mesh.name;
      this.pecasPorId.delete(id);
      this.uniformsFluxo.delete(mesh);

      if (mesh.parent) {
        mesh.parent.remove(mesh);
      }

      if (mesh.geometry) {
        mesh.geometry.dispose();
      }

      const materiais = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const materialOriginal = mesh.userData._materialOriginal;
      if (materialOriginal instanceof THREE.Material) {
        materiais.push(materialOriginal);
      }
      for (const material of materiais) {
        if (materiaisEmUso.has(material) || materiaisLiberados.has(material)) continue;
        materiaisLiberados.add(material);
        for (const [chave, materialEmCache] of this.cacheMateriaisPBR) {
          if (materialEmCache === material) {
            this.cacheMateriaisPBR.delete(chave);
          }
        }
        material.dispose();
      }
    }

    const sis = this.sistemas.find((s) => s.id === sistemaId);
    if (sis) {
      const temFigadoAtivo = Array.from(this.pecasPorId.keys()).some((id) =>
        conjuntoFigado.has(id)
      );
      if (!(sistemaId === 'venous' && temFigadoAtivo)) {
        const grupo = this.cacheSistemas.get(sis.arquivo);
        if (grupo) {
          this.cenaRaiz.remove(grupo);
          this.cacheSistemas.delete(sis.arquivo);
        }
      }
    }

    // Se descarregou digestório (que contém os 9 segmentos hepáticos de venoso.glb),
    // invalida venoso.glb do cache apenas se não houver mais peças venosas carregadas.
    if (sistemaId === 'digestive') {
      const temVenosoAtivo = Array.from(this.pecasPorId.values()).some(
        (m) => m.userData.sistema === 'venous'
      );
      if (!temVenosoAtivo) {
        const grupoVenoso = this.cacheSistemas.get('corpo-humano/venoso.glb');
        if (grupoVenoso) {
          this.cenaRaiz.remove(grupoVenoso);
          this.cacheSistemas.delete('corpo-humano/venoso.glb');
        }
      }
    }

    if (sistemaId === 'respiratory') {
      const gPulmoes = this.cacheSistemas.get('respiratorio-pulmoes/respiratorio-pulmoes.glb');
      if (gPulmoes) {
        this.cenaRaiz.remove(gPulmoes);
        this.cacheSistemas.delete('respiratorio-pulmoes/respiratorio-pulmoes.glb');
      }
    }

    if (sistemaId === 'arterial' || sistemaId === 'venous') {
      const temVasos = Array.from(this.pecasPorId.values()).some(
        (m) => m.userData.sistema === 'arterial' || m.userData.sistema === 'venous'
      );
      if (!temVasos) {
        this.uniformsFluxo.clear();
        this.listaItensFluxo = [];
      } else {
        this.listaItensFluxo = this.listaItensFluxo.filter((item) =>
          this.pecasPorId.has(item.mesh.name || item.mesh.userData.id)
        );
      }
    }
  }

  /**
   * Carrega todos os sistemas necessários para exibir um órgão de orgaos.json.
   */
  public async carregarOrgao(orgaoId: string, onProgresso?: CallbackProgresso): Promise<THREE.Mesh[]> {
    const orgao = this.orgaos.find(o => o.id === orgaoId);
    if (!orgao) {
      throw new Error(`Órgão não encontrado em orgaos.json: ${orgaoId}`);
    }

    const arquivosNecessarios = new Set<string>();
    for (const id of orgao.ids) {
      const peca = this.mapaManifesto.get(id);
      if (peca) {
        arquivosNecessarios.add(peca.arquivo);
      }
    }

    // Se for o aparelho digestório, incluir também venoso.glb para exibir os 9 segmentos hepáticos do fígado
    if (orgaoId === 'digestorio') {
      arquivosNecessarios.add('corpo-humano/venoso.glb');
    }

    const arquivosArray = Array.from(arquivosNecessarios);
    for (let i = 0; i < arquivosArray.length; i++) {
      const arq = arquivosArray[i];
      onProgresso?.({
        porcentagem: Math.round(((i + 1) / arquivosArray.length) * 90),
        mensagem: `Carregando componentes do órgão (${i + 1}/${arquivosArray.length})...`
      });
      await this.carregarArquivo(arq);
    }

    const idsParaExibir = new Set(orgao.ids);
    if (orgaoId === 'digestorio') {
      for (const idFig of IDS_FIGADO_BODYPARTS3D) idsParaExibir.add(idFig);
    }

    this.mostrarSomente(idsParaExibir);

    const malhasDoOrgao: THREE.Mesh[] = [];
    for (const id of idsParaExibir) {
      const m = this.pecasPorId.get(id);
      if (m) malhasDoOrgao.push(m);
    }

    onProgresso?.({ porcentagem: 100, mensagem: `${orgao.nome_pt} pronto.` });
    return malhasDoOrgao;
  }

  /**
   * Retorna a malha 3D pelo seu ID técnico.
   */
  public obterPeca(id: string): THREE.Mesh | undefined {
    return this.pecasPorId.get(id);
  }

  /**
   * Torna visíveis apenas os IDs especificados, ocultando todas as outras peças carregadas.
   */
  public mostrarSomente(ids: string[] | Set<string>): void {
    const conjunto = ids instanceof Set ? ids : new Set(ids);
    this.pecasPorId.forEach((mesh, id) => {
      mesh.visible = conjunto.has(id);
    });
    this.aplicarExclusividadeSexo();
  }

  /**
   * Oculta uma lista específica de peças.
   */
  public ocultar(ids: string[]): void {
    const conjunto = new Set(ids);
    for (const id of conjunto) {
      const m = this.pecasPorId.get(id);
      if (m) m.visible = false;
    }
  }

  /**
   * Define transparência com opacidade customizada (0 a 1) para uma lista de peças.
   * Clona o material antes de alterar a opacidade para garantir que outras peças
   * do mesmo grupo/material não sejam impactadas.
   */
  public transparencia(ids: string[], opacidade: number): void {
    const opClamped = Math.max(0, Math.min(1, opacidade));
    const conjunto = new Set(ids);
    for (const id of conjunto) {
      const m = this.pecasPorId.get(id);
      if (m) {
        if (opClamped >= 0.99) {
          if (m.userData._materialOriginal) {
            if (m.material && m.material !== m.userData._materialOriginal) {
              if (Array.isArray(m.material)) {
                m.material.forEach((mat) => mat.dispose());
              } else {
                m.material.dispose();
              }
            }
            m.material = m.userData._materialOriginal;
          }
          m.renderOrder = 0;
        } else {
          if (!m.userData._materialOriginal) {
            m.userData._materialOriginal = m.material;
          }
          if (
            m.material &&
            m.material !== m.userData._materialOriginal &&
            !Array.isArray(m.material)
          ) {
            const matExistente = m.material as THREE.MeshPhysicalMaterial;
            matExistente.transparent = true;
            matExistente.opacity = opClamped;
            matExistente.depthWrite = false;
          } else {
            const baseMat = (m.userData._materialOriginal || m.material) as THREE.Material;
            const matClone = baseMat.clone() as THREE.MeshPhysicalMaterial;
            matClone.transparent = true;
            matClone.opacity = opClamped;
            matClone.depthWrite = false;
            m.material = matClone;
          }
          m.renderOrder = 1;
        }
      }
    }
  }

  /**
   * Define opacidade (0 a 1) para todas as peças de um sistema anatômico.
   */
  public definirOpacidadeSistema(sistemaId: string, opacidade: number): void {
    this.opacidadePorSistema.set(sistemaId, opacidade);
    const ids: string[] = [];
    this.pecasPorId.forEach((mesh, id) => {
      if (mesh.userData.sistema === sistemaId) {
        ids.push(id);
      }
    });
    if (ids.length > 0) {
      this.transparencia(ids, opacidade);
    }
  }

  public obterOpacidadeSistema(sistemaId: string): number {
    return this.opacidadePorSistema.get(sistemaId) ?? 1.0;
  }

  /**
   * Torna visíveis todas as peças de um determinado sistema.
   */
  public mostrarTudoDoSistema(sistemaId: string): void {
    this.pecasPorId.forEach((mesh, id) => {
      if (mesh.userData.sistema === sistemaId) {
        if (this.modoFemininoAtivo && this.ocultarNoModoFeminino.includes(id)) {
          mesh.visible = false;
        } else {
          mesh.visible = true;
        }
      }
    });
  }

  /**
   * Calcula o centro e a caixa delimitadora das peças solicitadas.
   */
  public centralizar(ids: string[]): THREE.Box3 {
    const box = new THREE.Box3();
    let encontrou = false;
    for (const id of ids) {
      const m = this.pecasPorId.get(id);
      if (m) {
        box.expandByObject(m);
        encontrou = true;
      }
    }
    return encontrou ? box : new THREE.Box3(new THREE.Vector3(-0.2, 0, -0.2), new THREE.Vector3(0.2, 1.8, 0.2));
  }

  /**
   * Retorna os metadados anatômicos completos de uma peça.
   * Prioridade: complementos (24), reprodutor feminino (11), fígado BodyParts3D (10),
   * pulmões (35), traduções PT e manifesto principal (2.234).
   */
  public obterInfoPeca(id: string): InfoPeca {
    // 1. Procurar no pacote de complementos (24 peças)
    const doComplemento = this.mapaComplementos.get(id);
    if (doComplemento) {
      let sistema = 'digestive';
      let sistema_pt = 'Sistema digestório';
      let regiao = 'abdome';
      let regiao_pt = 'Abdome';

      if (doComplemento.grupo === 'endocrino') {
        sistema = 'endocrine';
        sistema_pt = 'Sistema endócrino';
        regiao = 'cabeca_pescoco';
        regiao_pt = 'Cabeça e pescoço';
      } else if (doComplemento.grupo === 'ossiculos_ouvido') {
        sistema = 'sensory';
        sistema_pt = 'Órgãos dos sentidos';
        regiao = 'cabeca_pescoco';
        regiao_pt = 'Cabeça e pescoço';
      } else if (doComplemento.grupo === 'medula_espinhal') {
        sistema = 'nervous';
        sistema_pt = 'Sistema nervoso';
        regiao = 'torax';
        regiao_pt = 'Tronco';
      } else if (id.includes('parotida')) {
        regiao = 'cabeca_pescoco';
        regiao_pt = 'Cabeça e pescoço';
      }

      return {
        id,
        nome_pt: doComplemento.nome_pt,
        nome_en: doComplemento.nome_en,
        temTraducaoPt: true,
        sistema,
        sistema_pt,
        regiao,
        regiao_pt,
        lado: id.includes('_esq') ? 'esquerdo' : id.includes('_dir') ? 'direito' : 'mediano',
        triangulos: doComplemento.triangulos,
        avisoAnatomico: doComplemento.observacao,
      };
    }

    // 2. Procurar no pacote do reprodutor feminino (11 peças)
    const doFeminino = this.mapaReprodutorFeminino.get(id);
    if (doFeminino) {
      const ehMama = doFeminino.grupo === 'mama';
      return {
        id,
        nome_pt: doFeminino.nome_pt,
        nome_en: doFeminino.nome_en,
        temTraducaoPt: true,
        sistema: 'reproductive',
        sistema_pt: 'Sistema reprodutor feminino',
        regiao: ehMama ? 'torax' : 'pelve',
        regiao_pt: ehMama ? 'Tórax' : 'Pelve',
        lado: id.includes('_esq') ? 'esquerdo' : id.includes('_dir') ? 'direito' : 'mediano',
        triangulos: doFeminino.triangulos,
        avisoAnatomico: AVISO_MODO_FEMININO,
      };
    }

    // 3. Procurar no pacote de Linfáticos e Ouvido Z-Anatomy (162 peças)
    const doLinfOrelha = this.mapaLinfaticoOrelha.get(id);
    if (doLinfOrelha) {
      if (doLinfOrelha.grupo === 'orelha') {
        return {
          id,
          nome_pt: doLinfOrelha.nome_pt || doLinfOrelha.nome_en,
          nome_en: doLinfOrelha.nome_en,
          temTraducaoPt: Boolean(doLinfOrelha.nome_pt),
          sistema: 'sensory',
          sistema_pt: 'Órgãos dos sentidos (Ouvido)',
          regiao: 'cabeca_pescoco',
          regiao_pt: 'Cabeça e pescoço',
          lado: doLinfOrelha.lado || (id.endsWith('_l') ? 'esquerdo' : id.endsWith('_r') ? 'direito' : 'mediano'),
          triangulos: doLinfOrelha.triangulos,
        };
      } else {
        // Grupo 'linfatico' (154 grupos de linfonodos)
        let regiao = 'torax';
        let regiao_pt = 'Tórax';
        const nomeLower = (doLinfOrelha.nome_pt || doLinfOrelha.nome_en).toLowerCase();

        if (nomeLower.includes('cervical') || nomeLower.includes('jugular') || nomeLower.includes('submandibular') || nomeLower.includes('submental') || nomeLower.includes('retrofaringeo') || nomeLower.includes('occipital') || nomeLower.includes('mastoideo') || nomeLower.includes('parotideo') || nomeLower.includes('facial')) {
          regiao = 'cabeca_pescoco';
          regiao_pt = 'Cabeça e pescoço';
        } else if (nomeLower.includes('axilar') || nomeLower.includes('infraclavicular') || nomeLower.includes('supraclavicular') || nomeLower.includes('deltopeitoral') || nomeLower.includes('branquial') || nomeLower.includes('cubital')) {
          regiao = 'membro-superior';
          regiao_pt = 'Membro superior';
        } else if (nomeLower.includes('inguinal') || nomeLower.includes('popliteo') || nomeLower.includes('femoral') || nomeLower.includes('tibial')) {
          regiao = 'membro-inferior';
          regiao_pt = 'Membro inferior';
        } else if (nomeLower.includes('iliaco') || nomeLower.includes('sacral') || nomeLower.includes('obturador') || nomeLower.includes('paravesical') || nomeLower.includes('parauterino') || nomeLower.includes('pararretal') || nomeLower.includes('pelvico')) {
          regiao = 'pelve';
          regiao_pt = 'Pelve';
        } else if (nomeLower.includes('celiaco') || nomeLower.includes('mesenterico') || nomeLower.includes('gastrico') || nomeLower.includes('hepatico') || nomeLower.includes('pancreatico') || nomeLower.includes('esplenico') || nomeLower.includes('colico') || nomeLower.includes('lombar') || nomeLower.includes('aortico') || nomeLower.includes('caval')) {
          regiao = 'abdome';
          regiao_pt = 'Abdome';
        }

        return {
          id,
          nome_pt: doLinfOrelha.nome_pt || doLinfOrelha.nome_en,
          nome_en: doLinfOrelha.nome_en,
          temTraducaoPt: Boolean(doLinfOrelha.nome_pt),
          sistema: 'lymphatic',
          sistema_pt: 'Sistema linfático',
          regiao,
          regiao_pt,
          lado: doLinfOrelha.lado || (id.endsWith('_l') ? 'esquerdo' : id.endsWith('_r') ? 'direito' : 'mediano'),
          triangulos: doLinfOrelha.triangulos,
        };
      }
    }

    // 4. Procurar no pacote de Nervos Periféricos Z-Anatomy (182 peças)
    const doNervo = this.mapaNervos.get(id);
    if (doNervo) {
      let regiao = 'torax';
      let regiao_pt = 'Tórax';
      let lado: 'esquerdo' | 'direito' | 'mediano' = doNervo.lado || (id.endsWith('_l') ? 'esquerdo' : id.endsWith('_r') ? 'direito' : 'mediano');

      switch (doNervo.grupo) {
        case 'nervo_vago':
          regiao = 'torax';
          regiao_pt = 'Tronco (Cérvico-Torácico)';
          break;
        case 'plexo_braquial':
        case 'nervos_membro_superior':
          regiao = 'membro-superior';
          regiao_pt = 'Membro superior';
          break;
        case 'plexo_lombar':
          regiao = 'abdome';
          regiao_pt = 'Abdome e Pelve';
          break;
        case 'plexo_sacral_e_nervos_da_perna':
          regiao = 'membro-inferior';
          regiao_pt = 'Membro inferior';
          break;
        case 'ouvido_nervos':
          regiao = 'cabeca_pescoco';
          regiao_pt = 'Cabeça e pescoço';
          break;
      }

      const temTrad = Boolean(doNervo.nome_pt);
      const nome_pt = temTrad ? doNervo.nome_pt! : doNervo.nome_original;

      return {
        id,
        nome_pt,
        nome_en: doNervo.nome_original,
        temTraducaoPt: temTrad,
        sistema: 'nervous',
        sistema_pt: 'Sistema nervoso periférico',
        regiao,
        regiao_pt,
        lado,
        triangulos: doNervo.triangulos,
      };
    }

    // 5. Procurar no manifesto de corpo humano (2.234 peças)
    let doManifesto = this.mapaManifesto.get(id);
    if (!doManifesto && id.endsWith('M')) {
      doManifesto = this.mapaManifesto.get(id.replace(/M$/, ''));
    }
    if (!doManifesto && id.includes('.')) {
      doManifesto = this.mapaManifesto.get(id.replace(/\.\d+$/, ''));
    }
    const traducaoHepatica = NOMES_PT_FIGADO_BODYPARTS3D[id];
    const traducaoMasc = NOMES_PT_REPRODUTOR_MASCULINO[id];
    const traducaoUsuario = traducaoHepatica || traducaoMasc || this.traducoesPt[id];

    if (doManifesto) {
      let nome_pt = traducaoUsuario || doManifesto.nome_pt;
      if (!traducaoUsuario && id.endsWith('M') && nome_pt && !nome_pt.includes('esquerdo')) {
        nome_pt = `${nome_pt} (Esquerdo)`;
      }
      const ehHepatico = Boolean(traducaoHepatica);
      return {
        id,
        nome_pt: nome_pt || doManifesto.nome_en,
        nome_en: doManifesto.nome_en,
        temTraducaoPt: Boolean(nome_pt),
        sistema: ehHepatico ? 'digestive' : doManifesto.sistema,
        sistema_pt: ehHepatico ? 'Sistema digestório (Fígado)' : doManifesto.sistema_pt,
        regiao: ehHepatico ? 'abdome' : doManifesto.regiao,
        regiao_pt: ehHepatico ? 'Abdome' : doManifesto.regiao_pt,
        lado: id.endsWith('M') ? 'esquerdo' : doManifesto.lado,
        fma: doManifesto.conceito_fma,
        triangulos: doManifesto.triangulos,
      };
    }

    // 4. Procurar no manifesto dos pulmões Z-Anatomy (35 peças)
    const doPulmao = this.mapaPulmoes.get(id);
    if (doPulmao) {
      return {
        id,
        nome_pt: doPulmao.nome_pt || id,
        nome_en: doPulmao.nome_en || id,
        temTraducaoPt: true,
        sistema: 'respiratory',
        sistema_pt: 'Sistema respiratório',
        regiao: 'torax',
        regiao_pt: 'Tórax',
        lado: id.includes('right') || (doPulmao.nome_pt && doPulmao.nome_pt.includes('direito')) ? 'direito' : id.includes('left') || (doPulmao.nome_pt && doPulmao.nome_pt.includes('esquerdo')) ? 'esquerdo' : 'mediano',
        triangulos: doPulmao.triangulos,
      };
    }

    return {
      id,
      nome_pt: traducaoUsuario || id,
      nome_en: id,
      temTraducaoPt: Boolean(traducaoUsuario),
      sistema: 'outros',
      sistema_pt: 'Outros',
      regiao: 'corpo',
      regiao_pt: 'Corpo',
      lado: 'mediano',
    };
  }

  /**
   * Busca textual multilíngue (PT-BR e EN) em todos os manifestos (2.234 + 35 + 24 + 11 peças),
   * mesmo que o sistema ainda não tenha sido carregado em memória.
   */
  public buscarPecasCatalogadas(termo: string, limite = 25): Array<InfoPeca & { origem: 'base' | 'pulmoes' | 'complementos' | 'feminino' | 'linfatico_orelha' | 'nervos'; arquivo?: string }> {
    const q = termo.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (!q) return [];

    const resultados: Array<InfoPeca & { origem: 'base' | 'pulmoes' | 'complementos' | 'feminino' | 'linfatico_orelha' | 'nervos'; arquivo?: string }> = [];
    const norm = (s: string) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    // 1. Complementos (24)
    for (const c of this.complementos) {
      if (norm(c.nome_pt).includes(q) || norm(c.nome_en).includes(q) || norm(c.id).includes(q)) {
        resultados.push({ ...this.obterInfoPeca(c.id), origem: 'complementos' });
        if (resultados.length >= limite) return resultados;
      }
    }

    // 2. Reprodutor feminino (11)
    for (const f of this.reprodutorFeminino) {
      if (norm(f.nome_pt).includes(q) || norm(f.nome_en).includes(q) || norm(f.id).includes(q)) {
        resultados.push({ ...this.obterInfoPeca(f.id), origem: 'feminino' });
        if (resultados.length >= limite) return resultados;
      }
    }

    // 3. Pulmões (35)
    this.mapaPulmoes.forEach((p, id) => {
      if (resultados.length < limite) {
        if (norm(p.nome_pt).includes(q) || norm(p.nome_en).includes(q) || norm(id).includes(q)) {
          resultados.push({ ...this.obterInfoPeca(id), origem: 'pulmoes' });
        }
      }
    });

    // 4. Linfáticos e Ouvido (162)
    for (const l of this.linfaticoOrelha) {
      if (norm(l.nome_pt).includes(q) || norm(l.nome_en).includes(q) || norm(l.id).includes(q)) {
        resultados.push({ ...this.obterInfoPeca(l.id), origem: 'linfatico_orelha' });
        if (resultados.length >= limite) return resultados;
      }
    }

    // 5. Nervos periféricos (182)
    for (const n of this.nervos) {
      const pt = n.nome_pt || '';
      if (norm(pt).includes(q) || norm(n.nome_original).includes(q) || norm(n.id).includes(q)) {
        resultados.push({ ...this.obterInfoPeca(n.id), origem: 'nervos' });
        if (resultados.length >= limite) return resultados;
      }
    }

    // 6. Corpo base (2.234)
    this.mapaManifesto.forEach((p, id) => {
      if (resultados.length < limite) {
        const info = this.obterInfoPeca(id);
        if (norm(info.nome_pt).includes(q) || norm(info.nome_en).includes(q) || norm(id).includes(q)) {
          resultados.push({ ...info, origem: 'base', arquivo: p.arquivo });
        }
      }
    });

    return resultados;
  }

  /**
   * Garante que a malha de uma peça (de qualquer pacote) esteja carregada em memória e a retorna.
   */
  public async garantirPecaCarregada(id: string): Promise<THREE.Mesh | undefined> {
    const jaCarregada = this.pecasPorId.get(id);
    if (jaCarregada) return jaCarregada;

    if (this.mapaComplementos.has(id)) {
      await this.carregarComplementos();
    } else if (this.mapaReprodutorFeminino.has(id)) {
      await this.alternarModoReprodutorFeminino(true);
    } else if (this.mapaLinfaticoOrelha.has(id)) {
      await this.carregarLinfaticoOrelha();
    } else if (this.mapaNervos.has(id)) {
      const n = this.mapaNervos.get(id);
      if (n && n.arquivo) {
        await this.carregarArquivo(`nervos/${n.arquivo}`);
      } else {
        await this.carregarNervos();
      }
    } else if (this.mapaPulmoes.has(id)) {
      await this.carregarPulmoes();
    } else if (this.mapaManifesto.has(id)) {
      const p = this.mapaManifesto.get(id)!;
      await this.carregarArquivo(p.arquivo);
    }

    return this.pecasPorId.get(id);
  }

  /**
   * Retorna lista de todas as malhas 3D atualmente carregadas e indexadas.
   */

  /**
   * Modula suavemente o volume dos 5 lobos pulmonares e pleura sincronizado com a
   * expansão torácica na animação biomecânica da respiração (ciclo inspiratório/expiratório).
   */
  public escalarPulmoesRespiracao(fator: number): void {
    const idsPulmoes = [
      'superior_lobe_of_right_lung',
      'middle_lobe_of_right_lung',
      'inferior_lobe_of_right_lung',
      'superior_lobe_of_left_lung',
      'inferior_lobe_of_left_lung',
      'pleura'
    ];

    // Centro anatômico hilar dos pulmões
    const hilumX = 0.0;
    const hilumY = 1.30;
    const hilumZ = 0.07;

    // Escala fisiológica contida estritamente dentro do gradil costal:
    // Na expiração (fator=0), os pulmões recolhem suavemente (0.93);
    // Na inspiração máxima (fator=1), expandem até 0.985, sem invadir o córtex ósseo das costelas.
    const sx = 0.93 + fator * 0.055;
    const sy = 0.94 + fator * 0.045;
    const sz = 0.92 + fator * 0.065;

    for (const id of idsPulmoes) {
      const mesh = this.pecasPorId.get(id);
      if (mesh) {
        mesh.scale.set(sx, sy, sz);
        mesh.position.set(hilumX * (1 - sx), hilumY * (1 - sy), hilumZ * (1 - sz));
      }
    }
  }

  /**
   * Reseta a escala pulmonar para a anatomia de repouso (1.0).
   */
  public resetarPulmoesRespiracao(): void {
    const idsPulmoes = [
      'superior_lobe_of_right_lung',
      'middle_lobe_of_right_lung',
      'inferior_lobe_of_right_lung',
      'superior_lobe_of_left_lung',
      'inferior_lobe_of_left_lung',
      'pleura'
    ];
    for (const id of idsPulmoes) {
      const mesh = this.pecasPorId.get(id);
      if (mesh) {
        mesh.scale.set(1, 1, 1);
        mesh.position.set(0, 0, 0);
      }
    }
  }

  public obterTodasMalhas(): THREE.Mesh[] {
    return Array.from(this.pecasPorId.values());
  }

  /**
   * Retorna o mapa de peças indexadas.
   */
  public obterMapaPecas(): Map<string, THREE.Mesh> {
    return this.pecasPorId;
  }
}
