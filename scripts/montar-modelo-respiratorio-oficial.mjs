import { NodeIO } from '@gltf-transform/core';
import { KHRONOS_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3d';
import fs from 'fs';

async function montarModelo() {
  console.log('=== MONTAGEM DE MALHAS ANATÔMICAS OFICIAL NO GLB ===');

  const decoder = await draco3d.createDecoderModule();
  const encoder = await draco3d.createEncoderModule();

  const io = new NodeIO()
    .registerExtensions(KHRONOS_EXTENSIONS)
    .registerDependencies({
      'draco3d.decoder': decoder,
      'draco3d.encoder': encoder,
    });

  // 1. Carregar pulmoes.glb para extrair e transformar os 5 lobos volumétricos
  console.log('1. Lendo pulmoes.glb...');
  const docPulm = await io.read('public/models/pulmoes.glb');
  const rootPulm = docPulm.getRoot();

  const lobeDefinitions = [
    { orig: 'Superior lobe of right lung.001', target: 'Right_Lung_Superior_Lobe' },
    { orig: 'Middle lobe of right lung.001', target: 'Right_Lung_Middle_Lobe' },
    { orig: 'Inferior lobe of right lung.001', target: 'Right_Lung_Inferior_Lobe' },
    { orig: 'Superior lobe of left lung.001', target: 'Left_Lung_Superior_Lobe' },
    { orig: 'Inferior lobe of left lung.001', target: 'Left_Lung_Inferior_Lobe' }
  ];

  // 2. Carregar corpo-humano.glb
  console.log('2. Lendo corpo-humano.glb...');
  const docCorpo = await io.read('public/models/corpo-humano.glb');
  const rootCorpo = docCorpo.getRoot();
  const sceneCorpo = rootCorpo.listScenes()[0];

  const cat = JSON.parse(fs.readFileSync('data/fma_catalog.json', 'utf8'));

  // 3. Remover a pele e pelos (FJ2810, FJ2811, FJ2812, FJ2813, FJ2814, FJ2815, FJ3202)
  console.log('3. Removendo casca de pele e pelos do modelo...');
  const skinIds = new Set(['FJ2810', 'FJ2811', 'FJ2812', 'FJ2813', 'FJ2814', 'FJ2815', 'FJ3202']);
  for (const node of rootCorpo.listNodes()) {
    if (skinIds.has(node.getName())) {
      node.dispose();
    }
  }
  for (const mesh of rootCorpo.listMeshes()) {
    if (skinIds.has(mesh.getName())) {
      mesh.dispose();
    }
  }

  // 4. Agrupar as 140 malhas da árvore traqueobrônquica em "Trachea_Bronchi"
  console.log('4. Consolidando árvore traqueobrônquica em "Trachea_Bronchi"...');
  const tracheaMesh = docCorpo.createMesh('Trachea_Bronchi');
  
  const airwayNodesToRemove = [];
  const airwayMeshesToRemove = [];

  for (const node of rootCorpo.listNodes()) {
    const name = node.getName();
    const info = cat[name];
    const isAirway = info && info.sistema === 'respiratorio' && (
      name.startsWith('FJ24') || name.startsWith('FJ25') || name.startsWith('FJ28') || name.startsWith('FJ29') || name.startsWith('FJ30')
    );
    if (isAirway) {
      airwayNodesToRemove.push(node);
      const m = node.getMesh();
      if (m && !airwayMeshesToRemove.includes(m)) {
        airwayMeshesToRemove.push(m);
        // Transferir todas as primitivas para o novo mesh Trachea_Bronchi
        for (const prim of m.listPrimitives()) {
          tracheaMesh.addPrimitive(prim);
        }
      }
    }
  }

  for (const node of airwayNodesToRemove) {
    node.dispose();
  }
  for (const mesh of airwayMeshesToRemove) {
    mesh.dispose();
  }

  // Criar nó da Traqueia e Brônquios na cena com rotação idêntica ao esqueleto
  const standardRot = [0.7071068286895752, 0, 0, 0.7071068286895752];
  const tracheaNode = docCorpo.createNode('Trachea_Bronchi')
    .setMesh(tracheaMesh)
    .setRotation(standardRot);
  sceneCorpo.addChild(tracheaNode);
  console.log(`✓ Trachea_Bronchi criado com ${tracheaMesh.listPrimitives().length} primitivas.`);

  // 5. Transferir os 5 Lobos com Transformação Anatômica Milimétrica
  console.log('5. Injetando os 5 lobos volumétricos posicionados anatomicamente...');

  // Offsets milimétricos exatos para alinhamento com a árvore traqueobrônquica
  const offsetX = 5.1;
  const offsetY = -38.9;
  const offsetZ = 89.5;

  for (const def of lobeDefinitions) {
    const origMesh = rootPulm.listMeshes().find(m => m.getName() === def.orig);
    if (!origMesh) {
      console.error(`Erro: Não encontrado ${def.orig} em pulmoes.glb`);
      continue;
    }

    const newMesh = docCorpo.createMesh(def.target);

    for (const prim of origMesh.listPrimitives()) {
      // Clonar e transformar posições
      const posAccessor = prim.getAttribute('POSITION');
      if (posAccessor) {
        const posArray = posAccessor.getArray();
        const newPosArray = new Float32Array(posArray.length);

        for (let i = 0; i < posArray.length; i += 3) {
          const x = posArray[i];
          const y = posArray[i + 1];
          const z = posArray[i + 2];

          // Rotação de +90 graus no eixo X (z -> y, y -> -z)
          const xr = x;
          const yr = -z;
          const zr = y;

          // Escalar de metros para milímetros (* 1000) e aplicar offset de encaixe
          newPosArray[i] = xr * 1000 + offsetX;
          newPosArray[i + 1] = yr * 1000 + offsetY;
          newPosArray[i + 2] = zr * 1000 + offsetZ;
        }

        const newPosAccessor = docCorpo.createAccessor()
          .setType('VEC3')
          .setArray(newPosArray);

        // Clonar e transformar normais
        const normAccessor = prim.getAttribute('NORMAL');
        let newNormAccessor = null;
        if (normAccessor) {
          const normArray = normAccessor.getArray();
          const newNormArray = new Float32Array(normArray.length);
          for (let i = 0; i < normArray.length; i += 3) {
            const nx = normArray[i];
            const ny = normArray[i + 1];
            const nz = normArray[i + 2];
            newNormArray[i] = nx;
            newNormArray[i + 1] = -nz;
            newNormArray[i + 2] = ny;
          }
          newNormAccessor = docCorpo.createAccessor()
            .setType('VEC3')
            .setArray(newNormArray);
        }

        // Clonar índices
        const indices = prim.getIndices();
        let newIndices = null;
        if (indices) {
          newIndices = docCorpo.createAccessor()
            .setType('SCALAR')
            .setArray(indices.getArray());
        }

        // Criar primitive no documento do corpo
        const newPrim = docCorpo.createPrimitive()
          .setAttribute('POSITION', newPosAccessor);

        if (newNormAccessor) {
          newPrim.setAttribute('NORMAL', newNormAccessor);
        }
        if (newIndices) {
          newPrim.setIndices(newIndices);
        }

        newMesh.addPrimitive(newPrim);
      }
    }

    const lobeNode = docCorpo.createNode(def.target)
      .setMesh(newMesh)
      .setRotation(standardRot);
    sceneCorpo.addChild(lobeNode);

    console.log(`✓ Injetado com sucesso: ${def.target}`);
  }

  // 6. Escrever o novo corpo-humano.glb unificado
  console.log('6. Salvando novo public/models/corpo-humano.glb...');
  await io.write('public/models/corpo-humano.glb', docCorpo);
  console.log('✓ Arquivo corpo-humano.glb gerado com sucesso!');
}

montarModelo().catch(console.error);
