import { NodeIO } from '@gltf-transform/core';
import { KHRONOS_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3d';

async function test() {
  const decoder = await draco3d.createDecoderModule();
  const io = new NodeIO()
    .registerExtensions(KHRONOS_EXTENSIONS)
    .registerDependencies({ 'draco3d.decoder': decoder });

  const doc = await io.read('public/models/corpo-humano.glb');
  const nodes = doc.getRoot().listNodes();
  const interesting = ['FJ3178', 'FJ3232', 'FJ1252', 'Trachea_Bronchi', 'Right_Lung_Superior_Lobe', 'Left_Lung_Superior_Lobe'];

  for (const name of interesting) {
    const node = nodes.find(n => n.getName() === name);
    if (!node) {
      console.log('Not found:', name);
      continue;
    }
    const mesh = node.getMesh();
    if (!mesh) {
      console.log('No mesh for:', name);
      continue;
    }
    const rot = node.getRotation();
    const trans = node.getTranslation();
    const scale = node.getScale();
    console.log(`\nNode: ${name}`);
    console.log(`  Transform: trans=[${trans.join(', ')}], rot=[${rot.join(', ')}], scale=[${scale.join(', ')}]`);

    for (const prim of mesh.listPrimitives()) {
      const pos = prim.getAttribute('POSITION');
      const min = pos.getMin([]);
      const max = pos.getMax([]);
      const center = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2];
      const size = [max[0] - min[0], max[1] - min[1], max[2] - min[2]];
      console.log(`  Raw Bounds:`);
      console.log(`    Min:    [${min.map(v => v.toFixed(2)).join(', ')}]`);
      console.log(`    Max:    [${max.map(v => v.toFixed(2)).join(', ')}]`);
      console.log(`    Center: [${center.map(v => v.toFixed(2)).join(', ')}]`);
      console.log(`    Size:   [${size.map(v => v.toFixed(2)).join(', ')}]`);
      break;
    }
  }
}

test().catch(console.error);
