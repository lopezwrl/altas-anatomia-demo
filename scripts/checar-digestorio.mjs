import { NodeIO } from '@gltf-transform/core';
import { KHRONOS_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3d';
import fs from 'fs';

async function checkDigestivePieces() {
  const decoder = await draco3d.createDecoderModule();
  const io = new NodeIO()
    .registerExtensions(KHRONOS_EXTENSIONS)
    .registerDependencies({ 'draco3d.decoder': decoder });

  const doc = await io.read('public/models/corpo-humano-organizado.glb');
  const cat = JSON.parse(fs.readFileSync('data/fma_catalog.json', 'utf8'));

  const allMeshes = doc.getRoot().listMeshes();
  console.log(`Total meshes: ${allMeshes.length}`);

  const digestive = [];
  for (const m of allMeshes) {
    const name = m.getName();
    const baseName = name.endsWith('M') ? name.slice(0, -1) : name;
    const info = cat[name] || cat[baseName];
    if (info && info.sistema === 'digestorio') {
      digestive.push({ name, pt: info.nome.pt, en: info.nome.en });
    }
  }

  console.log(`Total digestive meshes in organized GLB: ${digestive.length}`);
  digestive.forEach((d, i) => {
    console.log(`${i + 1}. [${d.name}] ${d.pt} (${d.en})`);
  });
}

checkDigestivePieces().catch(console.error);
