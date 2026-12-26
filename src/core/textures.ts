// ============================================================================
// src/core/textures.ts
// Gerador procedural de texturas e mapas PBR para revestimento anatômico realista:
// - Fibras musculares estriadas, fáscias e micro-ramificações vasculares
// - Textura óssea orgânica com porosidade trabecular e estrias de tensão
// ============================================================================

import * as THREE from 'three';

export class GerenciadorTexturasAnatomicas {
  private static cacheTexturaMusculo: THREE.CanvasTexture | null = null;
  private static cacheNormalMusculo: THREE.CanvasTexture | null = null;
  private static cacheTexturaOsso: THREE.CanvasTexture | null = null;

  /**
   * Gera uma textura difusa biológica de tecido muscular com fibras estriadas,
   * fascículos e capilares sanguíneos ramificados.
   */
  public static obterTexturaMuscular(): THREE.CanvasTexture {
    if (this.cacheTexturaMusculo) return this.cacheTexturaMusculo;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    if (!ctx) return new THREE.CanvasTexture(canvas);

    // 1. Fundo base: tom carmim profundo de carne fresca
    const gradienteBase = ctx.createLinearGradient(0, 0, 1024, 1024);
    gradienteBase.addColorStop(0, '#882226');
    gradienteBase.addColorStop(0.5, '#9e2b30');
    gradienteBase.addColorStop(1, '#781c20');
    ctx.fillStyle = gradienteBase;
    ctx.fillRect(0, 0, 1024, 1024);

    // 2. Fibras musculares estriadas longitudinais
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 900; i++) {
      const y = Math.random() * 1024;
      const opacidade = 0.15 + Math.random() * 0.25;
      const tomClaro = Math.random() > 0.4;
      ctx.strokeStyle = tomClaro ? `rgba(195, 75, 80, ${opacidade})` : `rgba(85, 15, 18, ${opacidade})`;

      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(
        300, y + (Math.random() - 0.5) * 20,
        700, y + (Math.random() - 0.5) * 20,
        1024, y + (Math.random() - 0.5) * 10
      );
      ctx.stroke();
    }

    // 3. Fascículos e septos de tecido conjuntivo (fáscia esbranquiçada sutil)
    ctx.lineWidth = 2.2;
    for (let f = 0; f < 30; f++) {
      const y = f * 35 + (Math.random() - 0.5) * 15;
      ctx.strokeStyle = `rgba(240, 225, 225, ${0.12 + Math.random() * 0.14})`;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(
        340, y + (Math.random() - 0.5) * 35,
        680, y + (Math.random() - 0.5) * 35,
        1024, y + (Math.random() - 0.5) * 20
      );
      ctx.stroke();
    }

    // 4. Micro-ramificações vasculares coronárias / superficiais (artérias e veias finas)
    const desenharVaso = (
      x0: number, y0: number,
      cor: string,
      ramificacoes: number
    ) => {
      ctx.strokeStyle = cor;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      let curX = x0;
      let curY = y0;

      for (let r = 0; r < ramificacoes; r++) {
        curX += (Math.random() - 0.3) * 60;
        curY += 25 + Math.random() * 35;
        ctx.lineTo(curX, curY);

        // Sub-ramo colateral
        if (Math.random() > 0.4) {
          const subX = curX + (Math.random() - 0.5) * 40;
          const subY = curY + 20 + Math.random() * 20;
          ctx.moveTo(curX, curY);
          ctx.lineTo(subX, subY);
          ctx.moveTo(curX, curY);
        }
      }
      ctx.stroke();
    };

    // Ramos arteriais vermelhos bem visíveis (Artérias Coronárias)
    for (let a = 0; a < 12; a++) {
      ctx.lineWidth = 2.4;
      desenharVaso(100 + Math.random() * 800, Math.random() * 450, 'rgba(220, 28, 28, 0.75)', 7);
    }
    // Ramos venosos azulados (Veias Cardíacas)
    for (let v = 0; v < 8; v++) {
      ctx.lineWidth = 2.0;
      desenharVaso(80 + Math.random() * 850, Math.random() * 400, 'rgba(30, 90, 195, 0.65)', 6);
    }

    const textura = new THREE.CanvasTexture(canvas);
    textura.wrapS = THREE.RepeatWrapping;
    textura.wrapT = THREE.RepeatWrapping;
    textura.repeat.set(2, 2);
    this.cacheTexturaMusculo = textura;
    return textura;
  }

  /**
   * Gera normal map com relevo tátil estriado de fascículos musculares.
   */
  public static obterNormalMapMuscular(): THREE.CanvasTexture {
    if (this.cacheNormalMusculo) return this.cacheNormalMusculo;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    if (!ctx) return new THREE.CanvasTexture(canvas);

    // Base normal vector neutro (128, 128, 255 -> apontando para fora)
    ctx.fillStyle = 'rgb(128, 128, 255)';
    ctx.fillRect(0, 0, 512, 512);

    // Linhas de perturbação angular para relevo longitudinal
    for (let y = 0; y < 512; y += 3) {
      const variacao = Math.sin(y * 0.15) * 25;
      ctx.fillStyle = `rgb(${128 + variacao}, 128, 255)`;
      ctx.fillRect(0, y, 512, 2);
    }

    const textura = new THREE.CanvasTexture(canvas);
    textura.wrapS = THREE.RepeatWrapping;
    textura.wrapT = THREE.RepeatWrapping;
    textura.repeat.set(3, 3);
    this.cacheNormalMusculo = textura;
    return textura;
  }

  /**
   * Gera textura óssea natural com porosidade Haversiana e tonalidade marfim rica.
   */
  public static obterTexturaOsso(): THREE.CanvasTexture {
    if (this.cacheTexturaOsso) return this.cacheTexturaOsso;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    if (!ctx) return new THREE.CanvasTexture(canvas);

    ctx.fillStyle = '#efe7d8';
    ctx.fillRect(0, 0, 512, 512);

    // Micro-porosidade e manchas naturais de mineralização
    for (let p = 0; p < 8000; p++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const r = Math.random() * 1.5;
      const op = 0.05 + Math.random() * 0.12;
      ctx.fillStyle = `rgba(180, 165, 140, ${op})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    const textura = new THREE.CanvasTexture(canvas);
    textura.wrapS = THREE.RepeatWrapping;
    textura.wrapT = THREE.RepeatWrapping;
    textura.repeat.set(2, 2);
    this.cacheTexturaOsso = textura;
    return textura;
  }

  /**
   * Gera textura de grandes vasos elásticos (Aorta, Artéria Pulmonar, Veia Cava)
   * com tonalidade carnosa suave e fibras elásticas de túnica média.
   */
  public static obterTexturaGrandesVasos(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    if (!ctx) return new THREE.CanvasTexture(canvas);

    const gradiente = ctx.createLinearGradient(0, 0, 512, 512);
    gradiente.addColorStop(0, '#caa392');
    gradiente.addColorStop(0.5, '#d8b2a3');
    gradiente.addColorStop(1, '#b89280');
    ctx.fillStyle = gradiente;
    ctx.fillRect(0, 0, 512, 512);

    // Fibras elásticas longitudinais sutis
    ctx.strokeStyle = 'rgba(255, 235, 225, 0.18)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 200; i++) {
      const y = Math.random() * 512;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y + (Math.random() - 0.5) * 10);
      ctx.stroke();
    }

    const textura = new THREE.CanvasTexture(canvas);
    textura.wrapS = THREE.RepeatWrapping;
    textura.wrapT = THREE.RepeatWrapping;
    textura.repeat.set(2, 2);
    return textura;
  }
}
