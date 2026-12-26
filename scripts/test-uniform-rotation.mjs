import * as THREE from 'three';
import { NodeIO } from '@gltf-transform/core';
import { KHRONOS_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3d';

async function testWithSameRotation() {
  const decoder = await draco3d.createDecoderModule();
  const io = new NodeIO()
    .registerExtensions(KHRONOS_EXTENSIONS)
    .registerDependencies({ 'draco3d.decoder': decoder });

  const doc = await io.read('public/models/corpo-humano.glb');
  const nodes = doc.getRoot().listNodes();

  const scene = new THREE.Scene();
  const rotSame = [0.7071068286895752, 0, 0, 0.7071068286895752];

  const interesting = ['FJ3178', 'FJ3232', 'Trachea_Bronchi', 'Right_Lung_Superior_Lobe', 'Left_Lung_Superior_Lobe'];

  for (const name of interesting) {
    const node = nodes.find(n => n.getName() === name);
    if (!node) continue;
    const mesh = node.getMesh();
    if (!mesh) continue;

    const obj = new THREE.Group();
    obj.name = name;
    // Set ALL nodes to rotSame
    obj.quaternion.set(rotSame[0], rotSame[1], rotSame[2], rotSame[3]);

    for (const prim of mesh.listPrimitives()) {
      const pos = prim.getAttribute('POSITION');
      const min = pos.getMin([]);
      const max = pos.getMax([]);
      
      const geom = new THREE.BufferGeometry();
      const vertices = new Float32Array([
        min[0], min[1], min[2],
        max[0], max[1], max[2],
        min[0], max[1], min[2],
        max[0], min[1], min[2],
        min[0], min[1], max[2],
        max[0], max[1], min[2],
      ]);
      geom.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
      const m = new THREE.Mesh(geom);
      m.name = name;
      obj.add(m);
      break;
    }
    scene.add(obj);
  }

  scene.updateMatrixWorld(true);

  console.log('=== THREE.JS WORLD BOUNDING BOXES (WITH UNIFORM ROTATION) ===');
  for (const child of scene.children) {
    const box = new THREE.Box3().setFromObject(child);
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);
    console.log(`\nMesh: ${child.name}`);
    console.log(`  World Center: [${center.x.toFixed(2)}, ${center.y.toFixed(2)}, ${center.z.toFixed(2)}]`);
    console.log(`  World Min:    [${box.min.x.toFixed(2)}, ${box.min.y.toFixed(2)}, ${box.min.z.toFixed(2)}]`);
    console.log(`  World Max:    [${box.max.x.toFixed(2)}, ${box.max.y.toFixed(2)}, ${box.max.z.toFixed(2)}]`);
  }
}

testWithSameRotation().catch(console.error);
