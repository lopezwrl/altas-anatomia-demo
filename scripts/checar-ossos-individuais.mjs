import * as THREE from 'three';
import { NodeIO } from '@gltf-transform/core';
import { KHRONOS_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3d';
import fs from 'fs';

async function checkIndividualBones() {
  const decoder = await draco3d.createDecoderModule();
  const io = new NodeIO()
    .registerExtensions(KHRONOS_EXTENSIONS)
    .registerDependencies({ 'draco3d.decoder': decoder });

  const doc = await io.read('public/models/corpo-humano.glb');
  const cat = JSON.parse(fs.readFileSync('data/fma_catalog.json', 'utf8'));

  const cena = new THREE.Group();
  for (const n of doc.getRoot().listNodes()) {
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

  // Let's print sternum, rib 1, rib 5, rib 12
  const targets = [
    'FJ3178', // Sternum
    'FJ3232', // Left Rib 5
    'FJ3342', // Right Rib 5
    'FJ3228', // Left Rib 1
    'FJ3239', // Left Rib 12
  ];

  for (const fid of targets) {
    const obj = cena.getObjectByName(fid);
    if (!obj) continue;
    const box = new THREE.Box3().setFromObject(obj);
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);
    const info = cat[fid];
    console.log(`\n${fid} (${info?.nome?.pt}):`);
    console.log(`  Center: [${center.x.toFixed(1)}, ${center.y.toFixed(1)}, ${center.z.toFixed(1)}]`);
    console.log(`  Min:    [${box.min.x.toFixed(1)}, ${box.min.y.toFixed(1)}, ${box.min.z.toFixed(1)}]`);
    console.log(`  Max:    [${box.max.x.toFixed(1)}, ${box.max.y.toFixed(1)}, ${box.max.z.toFixed(1)}]`);
    console.log(`  Size:   [${size.x.toFixed(1)}, ${size.y.toFixed(1)}, ${size.z.toFixed(1)}]`);
  }
}

checkIndividualBones().catch(console.error);
