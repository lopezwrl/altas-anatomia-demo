import { afterEach, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { GerenciadorSelecao } from '../src/core/picking';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('efeito Raio-X ao trocar materiais', () => {
  it('atualiza o material translúcido e descarta clones obsoletos', () => {
    const tooltip = {
      id: '',
      className: '',
      classList: { add: vi.fn() },
    } as unknown as HTMLElement;
    const documentFake = {
      getElementById: vi.fn(() => null),
      createElement: vi.fn(() => tooltip),
      body: { appendChild: vi.fn() },
    };
    vi.stubGlobal('document', documentFake);
    vi.stubGlobal('window', { addEventListener: vi.fn() });

    const baseAntiga = new THREE.MeshPhysicalMaterial({ color: 0xaa0000 });
    const baseNova = new THREE.MeshPhysicalMaterial({ color: 0x0000aa });
    const malha = new THREE.Mesh(new THREE.BufferGeometry(), baseAntiga);
    malha.name = 'estrutura';
    malha.userData.materialOriginal = baseAntiga;
    malha.userData._materialOriginal = baseAntiga;
    const raiz = new THREE.Group();
    raiz.add(malha);

    const selecao = new GerenciadorSelecao({
      camera: new THREE.PerspectiveCamera(),
      elementoDom: { addEventListener: vi.fn() } as unknown as HTMLElement,
      modeloRaiz: raiz,
      onSelecionar: vi.fn(),
    });

    selecao.definirModoGhosting(true);
    const ghostAntigo = malha.material as THREE.Material;
    const disposeGhostAntigo = vi.fn();
    ghostAntigo.addEventListener('dispose', disposeGhostAntigo);
    expect(ghostAntigo.transparent).toBe(true);
    expect(ghostAntigo.opacity).toBe(0.32);

    malha.userData.materialOriginal = baseNova;
    malha.userData._materialOriginal = baseNova;
    malha.material = baseNova;
    selecao.definirModoGhosting(true);

    const ghostNovo = malha.material as THREE.MeshPhysicalMaterial;
    expect(ghostNovo).not.toBe(ghostAntigo);
    expect(ghostNovo.color.getHex()).toBe(baseNova.color.getHex());
    expect(ghostNovo.opacity).toBe(0.32);
    expect(disposeGhostAntigo).toHaveBeenCalledOnce();

    const disposeGhostNovo = vi.fn();
    ghostNovo.addEventListener('dispose', disposeGhostNovo);
    selecao.definirModoGhosting(false);

    expect(malha.material).toBe(baseNova);
    expect(disposeGhostNovo).toHaveBeenCalledOnce();
  });
});
