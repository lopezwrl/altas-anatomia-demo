import { NodeIO } from '@gltf-transform/core';
import { KHRONOS_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3d';

async function mergeTrachea() {
  console.log('=== MERGING TRACHEA_BRONCHI PRIMITIVES INTO A SINGLE PRIMITIVE ===');
  const decoder = await draco3d.createDecoderModule();
  const encoder = await draco3d.createEncoderModule();

  const io = new NodeIO()
    .registerExtensions(KHRONOS_EXTENSIONS)
    .registerDependencies({
      'draco3d.decoder': decoder,
      'draco3d.encoder': encoder,
    });

  const doc = await io.read('public/models/corpo-humano-organizado.glb');
  const tracheaMesh = doc.getRoot().listMeshes().find(m => m.getName() === 'Trachea_Bronchi');
  const prims = tracheaMesh.listPrimitives();
  console.log(`Original primitives: ${prims.length}`);

  let totalVerts = 0;
  let totalIndices = 0;
  for (const p of prims) {
    totalVerts += p.getAttribute('POSITION').getCount();
    totalIndices += p.getIndices().getCount();
  }

  const mergedPos = new Float32Array(totalVerts * 3);
  const mergedNorm = new Float32Array(totalVerts * 3);
  const mergedIndices = new Uint32Array(totalIndices);

  let vertOffset = 0;
  let indexOffset = 0;

  for (const p of prims) {
    const posArr = p.getAttribute('POSITION').getArray();
    mergedPos.set(posArr, vertOffset * 3);

    const normAccessor = p.getAttribute('NORMAL');
    if (normAccessor) {
      mergedNorm.set(normAccessor.getArray(), vertOffset * 3);
    }

    const indArr = p.getIndices().getArray();
    for (let i = 0; i < indArr.length; i++) {
      mergedIndices[indexOffset + i] = indArr[i] + vertOffset;
    }

    indexOffset += indArr.length;
    vertOffset += p.getAttribute('POSITION').getCount();
  }

  // Create single primitive
  const posAccessor = doc.createAccessor('Trachea_Bronchi_POS')
    .setType('VEC3')
    .setArray(mergedPos);

  const normAccessor = doc.createAccessor('Trachea_Bronchi_NORM')
    .setType('VEC3')
    .setArray(mergedNorm);

  const indAccessor = doc.createAccessor('Trachea_Bronchi_IND')
    .setType('SCALAR')
    .setArray(mergedIndices);

  const newPrim = doc.createPrimitive()
    .setAttribute('POSITION', posAccessor)
    .setAttribute('NORMAL', normAccessor)
    .setIndices(indAccessor);

  // Clear old primitives and add new single primitive
  while (tracheaMesh.listPrimitives().length > 0) {
    tracheaMesh.listPrimitives()[0].dispose();
  }
  tracheaMesh.addPrimitive(newPrim);

  console.log(`✓ Trachea_Bronchi merged into 1 primitive: ${vertOffset} vertices, ${indexOffset / 3} triangles.`);

  await io.write('public/models/corpo-humano-organizado.glb', doc);
  await io.write('dist/models/corpo-humano-organizado.glb', doc);
  await io.write('public/models/corpo-humano.glb', doc);
  await io.write('dist/models/corpo-humano.glb', doc);
  console.log('✓ Saved to all model paths!');
}

mergeTrachea().catch(console.error);
