import fs from 'fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const loader = new GLTFLoader();

const pulmoesBuf = fs.readFileSync('public/models/pulmoes.glb');
loader.parse(pulmoesBuf.buffer.slice(pulmoesBuf.byteOffset, pulmoesBuf.byteOffset + pulmoesBuf.byteLength), '', (gltf) => {
  const cena = gltf.scene;
  const box = new THREE.Box3().setFromObject(cena);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);
  console.log('Pulmões GLB Bounding Box:');
  console.log('  Min:', box.min.x.toFixed(3), box.min.y.toFixed(3), box.min.z.toFixed(3));
  console.log('  Max:', box.max.x.toFixed(3), box.max.y.toFixed(3), box.max.z.toFixed(3));
  console.log('  Center:', center.x.toFixed(3), center.y.toFixed(3), center.z.toFixed(3));
  console.log('  Size:', size.x.toFixed(3), size.y.toFixed(3), size.z.toFixed(3));
});
