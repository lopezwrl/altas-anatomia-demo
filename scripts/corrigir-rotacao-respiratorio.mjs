import { NodeIO } from '@gltf-transform/core';
import { KHRONOS_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3d';

async function fixNodeRotations() {
  console.log('=== CORRIGINDO ROTAÇÃO DOS 6 NÓS RESPIRATÓRIOS NO GLB ===');
  const decoder = await draco3d.createDecoderModule();
  const encoder = await draco3d.createEncoderModule();

  const io = new NodeIO()
    .registerExtensions(KHRONOS_EXTENSIONS)
    .registerDependencies({
      'draco3d.decoder': decoder,
      'draco3d.encoder': encoder,
    });

  const doc = await io.read('public/models/corpo-humano.glb');
  const standardRot = [0.7071068286895752, 0, 0, 0.7071068286895752];
  const targetNames = [
    'Trachea_Bronchi',
    'Right_Lung_Superior_Lobe',
    'Right_Lung_Middle_Lobe',
    'Right_Lung_Inferior_Lobe',
    'Left_Lung_Superior_Lobe',
    'Left_Lung_Inferior_Lobe'
  ];

  let fixedCount = 0;
  for (const node of doc.getRoot().listNodes()) {
    if (targetNames.includes(node.getName())) {
      node.setRotation(standardRot);
      node.setTranslation([0, 0, 0]);
      node.setScale([1, 1, 1]);
      console.log(`✓ Rotação corrigida para o nó: ${node.getName()}`);
      fixedCount++;
    }
  }

  console.log(`Total corrigido: ${fixedCount} nós.`);
  await io.write('public/models/corpo-humano.glb', doc);
  console.log('✓ public/models/corpo-humano.glb salvo com sucesso!');
}

fixNodeRotations().catch(console.error);
