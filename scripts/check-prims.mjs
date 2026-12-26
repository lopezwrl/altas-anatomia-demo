import { NodeIO } from '@gltf-transform/core';
import { KHRONOS_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3d';

async function checkPrimitiveStructure() {
  const decoder = await draco3d.createDecoderModule();
  const io = new NodeIO().registerExtensions(KHRONOS_EXTENSIONS).registerDependencies({'draco3d.decoder': decoder});
  const doc = await io.read('public/models/corpo-humano-organizado.glb');
  
  const m = doc.getRoot().listMeshes().find(x => x.getName() === 'Trachea_Bronchi');
  console.log('Trachea_Bronchi primitive count:', m.listPrimitives().length);

  // Check other meshes primitive counts
  let multiPrim = 0;
  for (const mesh of doc.getRoot().listMeshes()) {
    if (mesh.listPrimitives().length > 1) {
      multiPrim++;
      console.log(`Multi-prim mesh: ${mesh.getName()} (${mesh.listPrimitives().length} prims)`);
    }
  }
  console.log('Total meshes with >1 primitives:', multiPrim);
}
checkPrimitiveStructure().catch(console.error);
