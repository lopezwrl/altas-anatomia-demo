import { NodeIO } from '@gltf-transform/core';
import { KHRONOS_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3d';

async function main() {
  console.log('Iniciando decodificação Draco...');
  const decoder = await draco3d.createDecoderModule();
  const encoder = await draco3d.createEncoderModule();

  const io = new NodeIO()
    .registerExtensions(KHRONOS_EXTENSIONS)
    .registerDependencies({
      'draco3d.decoder': decoder,
      'draco3d.encoder': encoder,
    });

  console.log('Carregando pulmoes.glb...');
  const docPulm = await io.read('public/models/pulmoes.glb');
  const rootPulm = docPulm.getRoot();
  
  const lobeMap = {
    'Superior lobe of right lung.001': 'Right_Lung_Superior_Lobe',
    'Middle lobe of right lung.001': 'Right_Lung_Middle_Lobe',
    'Inferior lobe of right lung.001': 'Right_Lung_Inferior_Lobe',
    'Superior lobe of left lung.001': 'Left_Lung_Superior_Lobe',
    'Inferior lobe of left lung.001': 'Left_Lung_Inferior_Lobe'
  };

  for (const [origName, targetName] of Object.entries(lobeMap)) {
    const mesh = rootPulm.listMeshes().find(m => m.getName() === origName);
    if (mesh) {
      console.log(`✓ Encontrado lobo: ${origName} -> ${targetName}`);
    } else {
      console.log(`Buscando por nós...`);
      const node = rootPulm.listNodes().find(n => n.getName().includes(origName.replace('.001', '')));
      console.log(`Nó encontrado para ${origName}:`, node?.getName());
    }
  }
}

main().catch(console.error);
