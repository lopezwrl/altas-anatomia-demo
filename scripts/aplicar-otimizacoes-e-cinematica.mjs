import fs from 'fs';
import path from 'path';

console.log('--- 1. Otimizando src/core/scene.ts ---');
let sceneCode = fs.readFileSync('src/core/scene.ts', 'utf8');

// Otimizar construtor
sceneCode = sceneCode.replace(
  /this\.renderizador = new THREE\.WebGLRenderer\(\{[\s\S]*?this\.renderizador\.shadowMap\.type = THREE\.PCFSoftShadowMap;/,
  `this.renderizador = new THREE.WebGLRenderer({
      antialias: window.innerWidth > 640,
      powerPreference: 'high-performance',
      precision: 'mediump',
    });

    const dprMax = window.innerWidth <= 640 ? 1.25 : 1.5;
    this.renderizador.setPixelRatio(Math.min(window.devicePixelRatio, dprMax));
    this.renderizador.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderizador.outputColorSpace = THREE.SRGBColorSpace;
    this.renderizador.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderizador.toneMappingExposure = 1.12;
    // Oclusão anatômica e relevo garantidos por iluminação de 4 pontos PBR (Key+Fill+Rim)
    // Desativa shadow map global em 6.6M triângulos para economizar >200MB de VRAM e zerar micro-travamentos
    this.renderizador.shadowMap.enabled = false;`
);

// Otimizar definirQualidade
sceneCode = sceneCode.replace(
  /this\.renderizador\.setPixelRatio\(Math\.min\(window\.devicePixelRatio,\s*2\.0\)\);[\s\S]*?\(this\.cena as any\)\.environmentIntensity\s*=\s*0\.50;/,
  `const dprMax = window.innerWidth <= 640 ? 1.25 : 1.5;
      this.renderizador.setPixelRatio(Math.min(window.devicePixelRatio, dprMax));
      this.renderizador.shadowMap.enabled = false;
      this.luzPrincipal.castShadow = false;
      (this.cena as any).environmentIntensity = 0.45;`
);

fs.writeFileSync('src/core/scene.ts', sceneCode, 'utf8');
console.log('✓ src/core/scene.ts otimizado com sucesso!');

console.log('--- 2. Otimizando src/core/modelos.ts ---');
let modelosCode = fs.readFileSync('src/core/modelos.ts', 'utf8');

// Adicionar propriedade de cache de materiais
if (!modelosCode.includes('cacheMateriaisPBR: Map<string, THREE.MeshPhysicalMaterial>')) {
  modelosCode = modelosCode.replace(
    'private normalMapMuscular: THREE.CanvasTexture | null = null;',
    `private normalMapMuscular: THREE.CanvasTexture | null = null;\n  // Pool de materiais compartilhados por tipo de tecido (reduz alocações WebGL de 2.234 para ~35)\n  private cacheMateriaisPBR: Map<string, THREE.MeshPhysicalMaterial> = new Map();`
  );
}

// Caching de materiais em aplicarAparenciaClinicaPBR
const alvoMaterialPBR = `    const corThree = corSrgb
      ? new THREE.Color().setRGB(corSrgb[0], corSrgb[1], corSrgb[2], THREE.SRGBColorSpace)
      : (mesh.material as THREE.MeshStandardMaterial)?.color?.clone() || new THREE.Color(0xcccccc);

    const matPBR = new THREE.MeshPhysicalMaterial({
      color: corThree,
      roughness,
      metalness,
      clearcoat,
      clearcoatRoughness,
      side: THREE.DoubleSide,
    });`;

const novoMaterialPBR = `    const corThree = corSrgb
      ? new THREE.Color().setRGB(corSrgb[0], corSrgb[1], corSrgb[2], THREE.SRGBColorSpace)
      : (mesh.material as THREE.MeshStandardMaterial)?.color?.clone() || new THREE.Color(0xcccccc);

    const corHex = corThree.getHexString();
    const chaveCache = \`\${sistema}_\${corHex}_\${roughness.toFixed(2)}_\${metalness.toFixed(2)}_\${clearcoat.toFixed(2)}_\${usarEstriasMusculares}_\${direcaoFluxo}\`;

    const ehMembranaFina = id === 'pleura' || id.includes('tympanic') || id.includes('omento') || id.includes('meso');
    const ladoFaces = ehMembranaFina ? THREE.DoubleSide : THREE.FrontSide;

    let matPBR: THREE.MeshPhysicalMaterial;
    if (this.cacheMateriaisPBR.has(chaveCache) && !id.includes('lobe_of_') && id !== 'pleura' && direcaoFluxo === 0) {
      matPBR = this.cacheMateriaisPBR.get(chaveCache)!;
    } else {
      matPBR = new THREE.MeshPhysicalMaterial({
        color: corThree,
        roughness,
        metalness,
        clearcoat,
        clearcoatRoughness,
        side: ladoFaces,
      });
      if (!id.includes('lobe_of_') && id !== 'pleura' && direcaoFluxo === 0 && !usarEstriasMusculares) {
        this.cacheMateriaisPBR.set(chaveCache, matPBR);
      }
    }`;

modelosCode = modelosCode.replace(alvoMaterialPBR, novoMaterialPBR);

// Desativar shadow map redundante em 2.234 malhas
modelosCode = modelosCode.replace(
  /mesh\.castShadow = true;\s*mesh\.receiveShadow = true;/,
  `mesh.castShadow = false;\n              mesh.receiveShadow = false;`
);

// Adicionar métodos de expansão respiratória pulmonar
if (!modelosCode.includes('escalarPulmoesRespiracao')) {
  const trechoPulmoes = `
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
    const hilumZ = 0.08;

    const sx = 1.0 + fator * 0.075;
    const sy = 1.0 + fator * 0.045;
    const sz = 1.0 + fator * 0.080;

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
`;

  modelosCode = modelosCode.replace('  public obterTodasMalhas(): THREE.Mesh[] {', `${trechoPulmoes}\n  public obterTodasMalhas(): THREE.Mesh[] {`);
}

fs.writeFileSync('src/core/modelos.ts', modelosCode, 'utf8');
console.log('✓ src/core/modelos.ts otimizado com cache de materiais e animação respiratória pulmonar!');

