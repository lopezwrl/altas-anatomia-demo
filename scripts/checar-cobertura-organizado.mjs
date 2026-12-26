import { NodeIO } from '@gltf-transform/core';
import { KHRONOS_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3d';
import fs from 'fs';

async function checkCatalogCoverage() {
  const decoder = await draco3d.createDecoderModule();
  const io = new NodeIO()
    .registerExtensions(KHRONOS_EXTENSIONS)
    .registerDependencies({ 'draco3d.decoder': decoder });

  const doc = await io.read('public/models/corpo-humano-organizado.glb');
  const cat = JSON.parse(fs.readFileSync('data/fma_catalog.json', 'utf8'));

  const meshes = doc.getRoot().listMeshes();
  console.log(`Total meshes in organized GLB: ${meshes.length}`);

  let cataloged = 0;
  let uncataloged = 0;
  const uncatalogedNames = [];
  const systemCounts = {};

  for (const m of meshes) {
    const name = m.getName();
    // Also check stripped 'M' suffix (e.g. FJ1383M -> FJ1383)
    const baseName = name.endsWith('M') ? name.slice(0, -1) : name;
    const info = cat[name] || cat[baseName];

    if (info) {
      cataloged++;
      const sys = info.sistema || 'desconhecido';
      systemCounts[sys] = (systemCounts[sys] || 0) + 1;
    } else {
      uncataloged++;
      uncatalogedNames.push(name);
    }
  }

  console.log(`Cataloged: ${cataloged}`);
  console.log(`Uncataloged: ${uncataloged}`);
  console.log('System distribution in catalog:');
  console.log(systemCounts);

  if (uncatalogedNames.length > 0) {
    console.log(`First 20 uncataloged:`, uncatalogedNames.slice(0, 20));
  }
}

checkCatalogCoverage().catch(console.error);
