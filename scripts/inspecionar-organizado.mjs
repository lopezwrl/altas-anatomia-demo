import { NodeIO } from '@gltf-transform/core';
import { KHRONOS_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3d';

async function inspectOrganizedGLB() {
  console.log('=== INSPECTION OF CORPO-HUMANO-ORGANIZADO.GLB ===');
  const decoder = await draco3d.createDecoderModule();
  const io = new NodeIO()
    .registerExtensions(KHRONOS_EXTENSIONS)
    .registerDependencies({ 'draco3d.decoder': decoder });

  const doc = await io.read('corpo-humano-organizado.glb');
  const root = doc.getRoot();

  const scenes = root.listScenes();
  console.log(`Scenes count: ${scenes.length}`);
  const scene = scenes[0];
  console.log(`Scene name: "${scene.getName()}"`);

  const allNodes = root.listNodes();
  const allMeshes = root.listMeshes();
  console.log(`Total nodes: ${allNodes.length}`);
  console.log(`Total meshes: ${allMeshes.length}`);

  // Check scene root children
  const rootChildren = scene.listChildren();
  console.log(`Scene root children (${rootChildren.length}):`, rootChildren.map(n => n.getName()));

  function printHierarchy(node, depth = 0) {
    const indent = '  '.repeat(depth);
    const m = node.getMesh();
    const children = node.listChildren();
    const meshInfo = m ? `[Mesh: ${m.getName()}, primitives: ${m.listPrimitives().length}]` : `[Group, ${children.length} children]`;
    console.log(`${indent}- ${node.getName()} ${meshInfo}`);
    if (depth < 3 || !node.getName().startsWith('FJ')) {
      for (const child of children) {
        if (child.getName().startsWith('FJ') && children.length > 5) {
          // Just summarize
          console.log(`${indent}  ... ${children.length} children starting with FJxxxx`);
          break;
        }
        printHierarchy(child, depth + 1);
      }
    }
  }

  for (const rc of rootChildren) {
    printHierarchy(rc, 1);
  }

  // Count children per major group
  const groups = [
    'Cabeca_Pescoco',
    'Torax',
    'Sistema_Respiratorio',
    'Pulmao_Direito',
    'Pulmao_Esquerdo',
    'Abdomen',
    'Pelve',
    'Membros_Inferiores',
    'Braco_Esquerdo',
    'Braco_Direito'
  ];

  console.log('\n=== CHILD COUNT PER GROUP ===');
  for (const gName of groups) {
    const n = allNodes.find(x => x.getName() === gName);
    if (n) {
      console.log(`Group "${gName}": ${n.listChildren().length} children`);
    } else {
      console.log(`Group "${gName}": NOT FOUND`);
    }
  }

  // Check the 6 respiratory nodes bounds and transforms
  const respNames = [
    'Trachea_Bronchi',
    'Right_Lung_Superior_Lobe',
    'Right_Lung_Middle_Lobe',
    'Right_Lung_Inferior_Lobe',
    'Left_Lung_Superior_Lobe',
    'Left_Lung_Inferior_Lobe'
  ];

  console.log('\n=== RESPIRATORY NODES INSPECTION ===');
  for (const rName of respNames) {
    const n = allNodes.find(x => x.getName() === rName);
    if (!n) {
      console.log(`Node "${rName}": NOT FOUND!`);
      continue;
    }
    const m = n.getMesh();
    const t = n.getTranslation();
    const r = n.getRotation();
    const s = n.getScale();
    console.log(`Node "${rName}": Mesh="${m?.getName()}", trans=[${t}], rot=[${r}], scale=[${s}]`);
    if (m) {
      for (const p of m.listPrimitives()) {
        const pos = p.getAttribute('POSITION');
        const min = pos.getMin([]);
        const max = pos.getMax([]);
        console.log(`  Raw Bounds: Min=[${min.map(v => v.toFixed(1))}], Max=[${max.map(v => v.toFixed(1))}]`);
      }
    }
  }
}

inspectOrganizedGLB().catch(console.error);
