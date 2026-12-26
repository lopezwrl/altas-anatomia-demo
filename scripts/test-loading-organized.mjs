import * as THREE from 'three';
import { NodeIO } from '@gltf-transform/core';
import { KHRONOS_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3d';

async function testLoadingOrganized() {
  const decoder = await draco3d.createDecoderModule();
  const io = new NodeIO()
    .registerExtensions(KHRONOS_EXTENSIONS)
    .registerDependencies({ 'draco3d.decoder': decoder });

  const doc = await io.read('public/models/corpo-humano-organizado.glb');
  const root = doc.getRoot();

  console.log('Building Three.js scene from gltf-transform doc...');
  const scene = new THREE.Scene();

  const nodeMap = new Map();

  function buildNode(gltfNode, parentThreeObj) {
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

    parentThreeObj.add(obj);
    nodeMap.set(gltfNode.getName(), obj);

    for (const child of gltfNode.listChildren()) {
      buildNode(child, obj);
    }
  }

  const rootScene = root.listScenes()[0];
  for (const child of rootScene.listChildren()) {
    buildNode(child, scene);
  }

  scene.updateMatrixWorld(true);

  // 1. Count meshes
  let meshCount = 0;
  scene.traverse((o) => {
    if (o.isMesh) meshCount++;
  });
  console.log(`✓ Total Three.js meshes: ${meshCount}`);

  // 2. Count children per group
  const groups = [
    'Corpo_Humano',
    'Cabeca_Pescoco',
    'Torax',
    'Sistema_Respiratorio',
    'Pulmao_Direito',
    'Pulmao_Esquerdo',
    'Abdomen',
    'Pelve',
    'Membros_Inferiores',
    'Braco_Esquerdo',
    'Braco_Direito'
  ];

  console.log('\n=== CHILD COUNT PER GROUP IN THREE.JS ===');
  for (const g of groups) {
    const obj = scene.getObjectByName(g);
    if (obj) {
      console.log(`  ${g}: ${obj.children.length} direct children`);
    } else {
      console.log(`  ${g}: NOT FOUND`);
    }
  }

  // 3. Check bounding box of Trachea_Bronchi vs Pulmao_Direito & Pulmao_Esquerdo
  console.log('\n=== RESPIRATORY BOUNDING BOXES IN THREE.JS ===');
  const trachea = scene.getObjectByName('Trachea_Bronchi');
  const pDir = scene.getObjectByName('Pulmao_Direito');
  const pEsq = scene.getObjectByName('Pulmao_Esquerdo');

  const bTrachea = new THREE.Box3().setFromObject(trachea);
  const bPDir = new THREE.Box3().setFromObject(pDir);
  const bPEsq = new THREE.Box3().setFromObject(pEsq);

  console.log('Trachea_Bronchi Box:', bTrachea.min, bTrachea.max);
  console.log('Pulmao_Direito Box: ', bPDir.min, bPDir.max);
  console.log('Pulmao_Esquerdo Box:', bPEsq.min, bPEsq.max);

  // Check overlap
  const bBothLungs = bPDir.clone().union(bPEsq);
  console.log('Combined Lungs Box: ', bBothLungs.min, bBothLungs.max);
  console.log('Trachea overlaps Lungs?', bBothLungs.intersectsBox(bTrachea));

  // 4. Check Thorax (ribs + sternum) vs Lungs
  const torax = scene.getObjectByName('Torax');
  const bTorax = new THREE.Box3().setFromObject(torax);
  console.log('\nTorax Box:', bTorax.min, bTorax.max);
  console.log('Lungs inside Torax bounds?', bTorax.containsBox(bBothLungs));
}

testLoadingOrganized().catch(console.error);
