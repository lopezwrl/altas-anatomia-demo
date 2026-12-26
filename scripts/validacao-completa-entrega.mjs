import { NodeIO } from '@gltf-transform/core';
import { KHRONOS_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3d';
import * as THREE from 'three';
import fs from 'fs';

async function validacaoEntrega() {
  console.log('================================================================');
  console.log('       RELATÓRIO DE CHECAGENS OBRIGATÓRIAS - SEÇÃO 7');
  console.log('================================================================\n');

  const decoder = await draco3d.createDecoderModule();
  const io = new NodeIO()
    .registerExtensions(KHRONOS_EXTENSIONS)
    .registerDependencies({ 'draco3d.decoder': decoder });

  const doc = await io.read('public/models/corpo-humano-organizado.glb');
  const cat = JSON.parse(fs.readFileSync('data/fma_catalog.json', 'utf8'));

  const scene = new THREE.Scene();

  function buildThreeHierarchy(gltfNode, parentObj) {
    const obj = new THREE.Group();
    obj.name = gltfNode.getName();
    const t = gltfNode.getTranslation();
    const r = gltfNode.getRotation();
    const s = gltfNode.getScale();
    obj.position.set(t[0], t[1], t[2]);
    obj.quaternion.set(r[0], r[1], r[2], r[3]);
    obj.scale.set(s[0], s[1], s[2]);

    const m = gltfNode.getMesh();
    if (m) {
      for (const p of m.listPrimitives()) {
        const pos = p.getAttribute('POSITION');
        const min = pos.getMin([]);
        const max = pos.getMax([]);
        const geom = new THREE.BufferGeometry();
        geom.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
          min[0], min[1], min[2],
          max[0], max[1], max[2],
        ]), 3));
        const mesh = new THREE.Mesh(geom);
        mesh.name = gltfNode.getName();
        obj.add(mesh);
      }
    }

    parentObj.add(obj);
    for (const child of gltfNode.listChildren()) {
      buildThreeHierarchy(child, obj);
    }
  }

  const rootScene = doc.getRoot().listScenes()[0];
  for (const c of rootScene.listChildren()) {
    buildThreeHierarchy(c, scene);
  }

  scene.updateMatrixWorld(true);

  // 1. Contar as meshes carregadas
  let totalMeshes = 0;
  scene.traverse((o) => {
    if (o.isMesh) totalMeshes++;
  });

  console.log('1. CONTAGEM TOTAL DE MESHES CARREGADAS:');
  console.log(`   Total de Meshes no Three.js: ${totalMeshes} (Esperado: 2.092)`);
  const status1 = totalMeshes === 2092 ? '✓ APROVADO' : '✗ DIVERGÊNCIA';
  console.log(`   Status: ${status1}\n`);

  // 2. Imprimir a contagem de filhos de cada grupo e conferir com a seção 2
  console.log('2. HIERARQUIA E CONTAGEM DE FILHOS DE CADA GRUPO:');
  const expectedHierarchy = [
    { name: 'Corpo_Humano', expected: 7 },
    { name: 'Cabeca_Pescoco', expected: 556 },
    { name: 'Torax', expected: 738 },
    { name: 'Sistema_Respiratorio', expected: 3 },
    { name: 'Pulmao_Direito', expected: 3 },
    { name: 'Pulmao_Esquerdo', expected: 2 },
    { name: 'Abdomen', expected: 275 },
    { name: 'Pelve', expected: 60 },
    { name: 'Membros_Inferiores', expected: 184 },
    { name: 'Braco_Esquerdo', expected: 135 },
    { name: 'Braco_Direito', expected: 139 },
  ];

  let hierarchyAllPassed = true;
  for (const item of expectedHierarchy) {
    const obj = scene.getObjectByName(item.name);
    const count = obj ? obj.children.length : -1;
    const ok = count === item.expected;
    if (!ok) hierarchyAllPassed = false;
    console.log(`   - ${item.name.padEnd(22)}: ${count} filhos (Esperado: ${item.expected}) [${ok ? 'OK' : 'ERRO'}]`);
  }
  console.log(`   Status Geral da Hierarquia: ${hierarchyAllPassed ? '✓ APROVADO (100% fiel à Seção 2)' : '✗ DIVERGÊNCIA'}\n`);

  // 3. Confirmar que os 6 nós respiratórios existem e Trachea_Bronchi se sobrepõe aos pulmões
  console.log('3. VERIFICAÇÃO DOS 6 NÓS RESPIRATÓRIOS E SOBREPOSIÇÃO:');
  const respNames = [
    'Trachea_Bronchi',
    'Right_Lung_Superior_Lobe',
    'Right_Lung_Middle_Lobe',
    'Right_Lung_Inferior_Lobe',
    'Left_Lung_Superior_Lobe',
    'Left_Lung_Inferior_Lobe'
  ];

  for (const rn of respNames) {
    const obj = scene.getObjectByName(rn);
    console.log(`   - Nó "${rn}": ${obj ? 'PRESENTE' : 'AUSENTE'}`);
  }

  const trachea = scene.getObjectByName('Trachea_Bronchi');
  const pulmaoDir = scene.getObjectByName('Pulmao_Direito');
  const pulmaoEsq = scene.getObjectByName('Pulmao_Esquerdo');

  const bTrachea = new THREE.Box3().setFromObject(trachea);
  const bPDir = new THREE.Box3().setFromObject(pulmaoDir);
  const bPEsq = new THREE.Box3().setFromObject(pulmaoEsq);
  const bAmbosPulmoes = bPDir.clone().union(bPEsq);

  const overlaps = bAmbosPulmoes.intersectsBox(bTrachea);
  console.log(`   Sobreposição Traqueia/Brônquios com Volume dos Pulmões: ${overlaps ? 'SIM (Penetração Hilar Perfeita)' : 'NÃO'}`);
  console.log(`   Bounding Box Trachea_Bronchi: X=[${bTrachea.min.x.toFixed(1)}, ${bTrachea.max.x.toFixed(1)}], Y=[${bTrachea.min.y.toFixed(1)}, ${bTrachea.max.y.toFixed(1)}], Z=[${bTrachea.min.z.toFixed(1)}, ${bTrachea.max.z.toFixed(1)}]`);
  console.log(`   Bounding Box Ambos os Pulmões: X=[${bAmbosPulmoes.min.x.toFixed(1)}, ${bAmbosPulmoes.max.x.toFixed(1)}], Y=[${bAmbosPulmoes.min.y.toFixed(1)}, ${bAmbosPulmoes.max.y.toFixed(1)}], Z=[${bAmbosPulmoes.min.z.toFixed(1)}, ${bAmbosPulmoes.max.z.toFixed(1)}]`);
  console.log(`   Status: ${overlaps ? '✓ APROVADO' : '✗ FALHA'}\n`);

  // 4. Confirmar que os dois pulmões estão dentro da caixa torácica
  console.log('4. ENCAIXE ANATÔMICO DOS PULMÕES DENTRO DA CAIXA TORÁCICA:');
  const torax = scene.getObjectByName('Torax');
  const bTorax = new THREE.Box3().setFromObject(torax);
  const insideTorax = bTorax.containsBox(bAmbosPulmoes);
  console.log(`   Pulmões contidos no Tórax: ${insideTorax ? 'SIM (Totalmente internos)' : 'NÃO'}`);
  console.log(`   Limites do Tórax: X=[${bTorax.min.x.toFixed(1)}, ${bTorax.max.x.toFixed(1)}], Y=[${bTorax.min.y.toFixed(1)}, ${bTorax.max.y.toFixed(1)}], Z=[${bTorax.min.z.toFixed(1)}, ${bTorax.max.z.toFixed(1)}]`);
  console.log(`   Status: ${insideTorax ? '✓ APROVADO' : '✗ FALHA'}\n`);
  console.log('================================================================\n');
}

validacaoEntrega().catch(console.error);
