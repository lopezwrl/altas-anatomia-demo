import * as THREE from 'three';
import { NodeIO } from '@gltf-transform/core';
import { KHRONOS_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3d';
import fs from 'fs';

async function checkThoraxCoordinates() {
  const decoder = await draco3d.createDecoderModule();
  const io = new NodeIO()
    .registerExtensions(KHRONOS_EXTENSIONS)
    .registerDependencies({ 'draco3d.decoder': decoder });

  const doc = await io.read('public/models/corpo-humano.glb');
  const cat = JSON.parse(fs.readFileSync('data/fma_catalog.json', 'utf8'));

  // Build a Three.js scene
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

  // Find ribs, sternum, clavicle
  const ribsAndSternum = [];
  for (const child of cena.children) {
    const info = cat[child.name];
    if (info && (info.nome.en.toLowerCase().includes('rib') || info.nome.en.toLowerCase().includes('sternum') || info.nome.en.toLowerCase().includes('costal'))) {
      ribsAndSternum.push(child);
    }
  }

  console.log(`Found ${ribsAndSternum.length} thoracic skeletal elements.`);
  const thoraxBox = new THREE.Box3();
  for (const obj of ribsAndSternum) {
    thoraxBox.expandByObject(obj);
  }
  const thoraxCenter = new THREE.Vector3();
  const thoraxSize = new THREE.Vector3();
  thoraxBox.getCenter(thoraxCenter);
  thoraxBox.getSize(thoraxSize);

  console.log('Thoracic Cage Bounds in corpo-humano.glb (mm):');
  console.log('  Min:   ', thoraxBox.min);
  console.log('  Max:   ', thoraxBox.max);
  console.log('  Center:', thoraxCenter);
  console.log('  Size:  ', thoraxSize);
}

checkThoraxCoordinates().catch(console.error);
