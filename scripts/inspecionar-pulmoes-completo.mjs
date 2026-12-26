import { NodeIO } from '@gltf-transform/core';
import { KHRONOS_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3d';

async function inspectPulmoes() {
  const decoder = await draco3d.createDecoderModule();
  const io = new NodeIO()
    .registerExtensions(KHRONOS_EXTENSIONS)
    .registerDependencies({ 'draco3d.decoder': decoder });

  const doc = await io.read('public/models/pulmoes.glb');
  const root = doc.getRoot();

  console.log('=== PULMOES.GLB NODES & MESHES ===');
  for (const n of root.listNodes()) {
    const m = n.getMesh();
    console.log(`Node: "${n.getName()}", Mesh: "${m?.getName()}"`);
    console.log(`  pos: [${n.getTranslation()}], rot: [${n.getRotation()}], scale: [${n.getScale()}]`);
  }
}

inspectPulmoes().catch(console.error);
