import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import fs from 'fs';

// Run in node or check accessor min/max
const fd = fs.openSync('public/models/corpo-humano.glb', 'r');
const chunkHeader = Buffer.alloc(8);
fs.readSync(fd, chunkHeader, 0, 8, 12);
const chunkLen = chunkHeader.readUInt32LE(0);
const jsonBuf = Buffer.alloc(chunkLen);
fs.readSync(fd, jsonBuf, 0, chunkLen, 20);
fs.closeSync(fd);
const gltf = JSON.parse(jsonBuf.toString('utf8'));

// Check position accessor min and max to get overall bounding box
let minX = Infinity, minY = Infinity, minZ = Infinity;
let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;

for (const mesh of gltf.meshes) {
  for (const prim of mesh.primitives) {
    const posAccIdx = prim.attributes.POSITION;
    if (posAccIdx !== undefined) {
      const acc = gltf.accessors[posAccIdx];
      if (acc.min && acc.max) {
        minX = Math.min(minX, acc.min[0]);
        minY = Math.min(minY, acc.min[1]);
        minZ = Math.min(minZ, acc.min[2]);
        maxX = Math.max(maxX, acc.max[0]);
        maxY = Math.max(maxY, acc.max[1]);
        maxZ = Math.max(maxZ, acc.max[2]);
      }
    }
  }
}

console.log('Bounding box from accessors:');
console.log('Min:', minX, minY, minZ);
console.log('Max:', maxX, maxY, maxZ);
console.log('Size:', maxX - minX, maxY - minY, maxZ - minZ);
console.log('Center:', (minX + maxX) / 2, (minY + maxY) / 2, (minZ + maxZ) / 2);
