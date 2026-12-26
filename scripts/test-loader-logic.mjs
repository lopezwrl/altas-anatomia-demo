import * as THREE from 'three';
import { NodeIO } from '@gltf-transform/core';
import { KHRONOS_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3d';

async function testLoaderLogic() {
  const decoder = await draco3d.createDecoderModule();
  const io = new NodeIO()
    .registerExtensions(KHRONOS_EXTENSIONS)
    .registerDependencies({ 'draco3d.decoder': decoder });

  const doc = await io.read('public/models/corpo-humano.glb');
  const nodes = doc.getRoot().listNodes();

  const cena = new THREE.Group();
  for (const n of nodes) {
    const mesh = n.getMesh();
    if (!mesh) continue;
    const g = new THREE.Group();
    g.name = n.getName();
    const t = n.getTranslation();
    const r = n.getRotation();
    const s = n.getScale();
    g.position.set(t[0], t[1], t[2]);
    g.quaternion.set(r[0], r[1], r[2], r[3]);
    g.scale.set(s[0], s[1], s[2]);

    const p = mesh.listPrimitives()[0];
    if (p) {
      const pos = p.getAttribute('POSITION');
      const min = pos.getMin([]);
      const max = pos.getMax([]);
      const geom = new THREE.BufferGeometry();
      geom.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
        min[0], min[1], min[2],
        max[0], max[1], max[2]
      ]), 3));
      g.add(new THREE.Mesh(geom));
    }
    cena.add(g);
  }

  // Exact loader.ts lines:
  const caixaOriginal = new THREE.Box3().setFromObject(cena);
  const tamanhoOriginal = new THREE.Vector3();
  caixaOriginal.getSize(tamanhoOriginal);
  console.log('Tamanho original (mm):', tamanhoOriginal);

  if (tamanhoOriginal.y > 50) {
    cena.scale.setScalar(0.001);
  }

  const caixa = new THREE.Box3().setFromObject(cena);
  const centro = new THREE.Vector3();
  caixa.getCenter(centro);
  console.log('Caixa após 0.001 escala: Min:', caixa.min, 'Max:', caixa.max);
  console.log('Centro:', centro);

  cena.position.x = -centro.x * (cena.scale.x || 1);
  cena.position.z = -centro.z * (cena.scale.z || 1);

  // Now inspect specific meshes in world coordinates:
  cena.updateMatrixWorld(true);
  for (const name of ['FJ3178', 'FJ3232', 'Trachea_Bronchi', 'Right_Lung_Superior_Lobe']) {
    const obj = cena.getObjectByName(name);
    if (obj) {
      const b = new THREE.Box3().setFromObject(obj);
      console.log(`Object ${name}: Min: [${b.min.x.toFixed(3)}, ${b.min.y.toFixed(3)}, ${b.min.z.toFixed(3)}], Max: [${b.max.x.toFixed(3)}, ${b.max.y.toFixed(3)}, ${b.max.z.toFixed(3)}]`);
    }
  }
}

testLoaderLogic().catch(console.error);
