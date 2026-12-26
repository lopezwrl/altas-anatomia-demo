import * as THREE from 'three';
import { NodeIO } from '@gltf-transform/core';
import { KHRONOS_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3d';

async function checkLungAirwayFit() {
  const decoder = await draco3d.createDecoderModule();
  const io = new NodeIO()
    .registerExtensions(KHRONOS_EXTENSIONS)
    .registerDependencies({ 'draco3d.decoder': decoder });

  const doc = await io.read('public/models/corpo-humano.glb');
  const rot = [0.7071068286895752, 0, 0, 0.7071068286895752];

  // Let's get Trachea_Bronchi
  const tracheaMesh = doc.getRoot().listMeshes().find(m => m.getName() === 'Trachea_Bronchi');
  const lungMeshes = doc.getRoot().listMeshes().filter(m => m.getName().includes('Lung'));

  console.log('Trachea primitives:', tracheaMesh.listPrimitives().length);
  console.log('Lung meshes:', lungMeshes.map(m => m.getName()));

  // Let's compute Three.js world bounding box of Trachea and each Lung lobe when rotation is uniform
  const scene = new THREE.Scene();
  
  function addMeshToScene(name, mesh) {
    const group = new THREE.Group();
    group.name = name;
    group.quaternion.set(rot[0], rot[1], rot[2], rot[3]);

    for (const prim of mesh.listPrimitives()) {
      const pos = prim.getAttribute('POSITION');
      const min = pos.getMin([]);
      const max = pos.getMax([]);
      const geom = new THREE.BufferGeometry();
      geom.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
        min[0], min[1], min[2],
        max[0], max[1], max[2]
      ]), 3));
      group.add(new THREE.Mesh(geom));
    }
    scene.add(group);
    return group;
  }

  addMeshToScene('Trachea_Bronchi', tracheaMesh);
  for (const m of lungMeshes) {
    addMeshToScene(m.getName(), m);
  }

  scene.updateMatrixWorld(true);

  console.log('\n=== UNIFORM ROTATION BOUNDS (WORLD MM) ===');
  for (const child of scene.children) {
    const box = new THREE.Box3().setFromObject(child);
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);
    console.log(`\n${child.name}:`);
    console.log(`  Center: [X: ${center.x.toFixed(1)}, Y: ${center.y.toFixed(1)}, Z: ${center.z.toFixed(1)}]`);
    console.log(`  Size:   [W: ${size.x.toFixed(1)}, D: ${size.y.toFixed(1)}, H: ${size.z.toFixed(1)}]`);
    console.log(`  Min:    [${box.min.x.toFixed(1)}, ${box.min.y.toFixed(1)}, ${box.min.z.toFixed(1)}]`);
    console.log(`  Max:    [${box.max.x.toFixed(1)}, ${box.max.y.toFixed(1)}, ${box.max.z.toFixed(1)}]`);
  }
}

checkLungAirwayFit().catch(console.error);
