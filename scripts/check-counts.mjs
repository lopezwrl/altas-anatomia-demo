import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import fs from 'fs';

// Setup DRACOLoader in Node
const dracoLoader = new DRACOLoader();
// Node doesn't need wasm if we use gltf-transform to decompress or let's test if draco works or use gltf-transform
import { NodeIO } from '@gltf-transform/core';
import { KHRONOS_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3d';

async function checkGLTFLoader() {
  const decoder = await draco3d.createDecoderModule();
  const io = new NodeIO().registerExtensions(KHRONOS_EXTENSIONS).registerDependencies({'draco3d.decoder': decoder});
  const doc = await io.read('public/models/corpo-humano-organizado.glb');
  
  // Count meshes directly from gltf-transform root
  const meshes = doc.getRoot().listMeshes();
  console.log('Meshes in GLB:', meshes.length);
  
  // Count nodes that have a mesh
  const nodesWithMesh = doc.getRoot().listNodes().filter(n => n.getMesh() !== null);
  console.log('Nodes with mesh:', nodesWithMesh.length);
}
checkGLTFLoader().catch(console.error);
