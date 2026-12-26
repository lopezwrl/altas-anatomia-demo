import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { GerenciadorVisibilidade } from '../src/core/visibility';

describe('GerenciadorVisibilidade', () => {
  it('isola somente as pecas selecionadas e restaura o estado anterior', () => {
    const manager = new GerenciadorVisibilidade();
    const osso = new THREE.Mesh();
    const musculo = new THREE.Mesh();
    osso.visible = true;
    musculo.visible = false;

    manager.isolar([osso], [osso, musculo]);

    expect(osso.visible).toBe(true);
    expect(musculo.visible).toBe(false);

    manager.restaurarIsolamento([osso, musculo]);

    expect(osso.visible).toBe(true);
    expect(musculo.visible).toBe(false);
  });

  it('limpa um isolamento anterior ao redefinir todas as pecas', () => {
    const manager = new GerenciadorVisibilidade();
    const osso = new THREE.Mesh();
    const musculo = new THREE.Mesh();

    manager.isolar([osso], [osso, musculo]);
    manager.redefinirTudo([osso, musculo]);

    expect(manager.estaIsolado()).toBe(false);
    expect(osso.visible).toBe(true);
    expect(musculo.visible).toBe(true);
  });

  it('troca exatamente o conjunto isolado sem capturar o estado oculto anterior', () => {
    const manager = new GerenciadorVisibilidade();
    const osso = new THREE.Mesh();
    const musculo = new THREE.Mesh();
    const figado = new THREE.Mesh();

    manager.isolar([osso], [osso, musculo, figado]);
    manager.isolar([musculo], [osso, musculo, figado]);

    expect(osso.visible).toBe(false);
    expect(musculo.visible).toBe(true);
    expect(figado.visible).toBe(false);
  });
});
