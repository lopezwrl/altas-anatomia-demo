import { NodeIO } from '@gltf-transform/core';
import { KHRONOS_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3d';

async function testMergeTracheaPrimitives() {
  const decoder = await draco3d.createDecoderModule();
  const io = new NodeIO().registerExtensions(KHRONOS_EXTENSIONS).registerDependencies({'draco3d.decoder': decoder});
  const doc = await io.read('public/models/corpo-humano-organizado.glb');
  
  const m = doc.getRoot().listMeshes().find(x => x.getName() === 'Trachea_Bronchi');
  const prims = m.listPrimitives();
  console.log('Trachea_Bronchi has', prims.length, 'primitives');
  
  // Calculate total vertices and indices
  let totalVerts = 0;
  let totalIndices = 0;
  for (const p of prims) {
    const pos = p.getAttribute('POSITION');
    totalVerts += pos.getCount();
    const ind = p.getIndices();
    if (ind) totalIndices += ind.getCount();
  }
  console.log(`Total vertices: ${totalVerts}, total indices (triangles*3): ${totalIndices} (${totalIndices/3} triangles)`);
}

testMergeTracheaPrimitives().catch(console.error);
