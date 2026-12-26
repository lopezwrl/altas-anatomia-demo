import { NodeIO } from '@gltf-transform/core';
import { KHRONOS_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3d';
import fs from 'fs';

async function findNeckAirwayCandidates() {
  const decoder = await draco3d.createDecoderModule();
  const io = new NodeIO()
    .registerExtensions(KHRONOS_EXTENSIONS)
    .registerDependencies({ 'draco3d.decoder': decoder });

  const doc = await io.read('public/models/corpo-humano-organizado.glb');
  const cat = JSON.parse(fs.readFileSync('data/fma_catalog.json', 'utf8'));

  const cabecaNode = doc.getRoot().listNodes().find(n => n.getName() === 'Cabeca_Pescoco');
  console.log(`Cabeca_Pescoco has ${cabecaNode.listChildren().length} children`);

  // Let's filter children in the neck region:
  // X between -50 and +50 mm
  // Y between 1380 and 1550 mm (above trachea Y=1395)
  // Z between 50 and 170 mm
  const candidates = [];

  for (const child of cabecaNode.listChildren()) {
    const m = child.getMesh();
    if (!m) continue;
    const p = m.listPrimitives()[0];
    if (!p) continue;

    const pos = p.getAttribute('POSITION');
    const min = pos.getMin([]);
    const max = pos.getMax([]);
    const center = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2];
    const size = [max[0] - min[0], max[1] - min[1], max[2] - min[2]];

    const name = child.getName();
    const info = cat[name] || {};

    // Check if neck midline
    if (Math.abs(center[0]) < 60 && center[1] >= 1380 && center[1] <= 1560) {
      candidates.push({
        name,
        center,
        size,
        min,
        max,
        infoPt: info.nome?.pt,
        infoEn: info.nome?.en,
        sistema: info.sistema,
      });
    }
  }

  console.log(`Found ${candidates.length} midline neck candidates between Y=1380 and 1560:`);
  candidates.sort((a, b) => a.center[1] - b.center[1]);
  for (const c of candidates) {
    console.log(`- [${c.name}] Center: [${c.center.map(v => v.toFixed(1))}], Size: [${c.size.map(v => v.toFixed(1))}], Info: ${c.infoPt || 'Sem catálogo'} (${c.infoEn || ''}) [Sistema: ${c.sistema}]`);
  }

  // Also check if there is diaphragm (Diafragma) in Torax or Abdomen
  console.log('\n=== SEARCHING FOR DIAPHRAGM ===');
  for (const n of doc.getRoot().listNodes()) {
    const info = cat[n.getName()];
    if (info) {
      const text = (info.nome.en + ' ' + info.nome.pt).toLowerCase();
      if (text.includes('diaphragm') || text.includes('diafragma') || text.includes('phrenic')) {
        console.log(`Diaphragm match: [${n.getName()}] ${info.nome.pt} (${info.nome.en}) [${info.sistema}]`);
      }
    }
  }

  // Also check for nasal cavity / paranasal sinuses
  console.log('\n=== SEARCHING FOR NASAL / SINUS STRUCTURES ===');
  for (const n of doc.getRoot().listNodes()) {
    const info = cat[n.getName()];
    if (info) {
      const text = (info.nome.en + ' ' + info.nome.pt).toLowerCase();
      if (text.includes('nasal') || text.includes('sinus') || text.includes('laryn') || text.includes('pharyn')) {
        console.log(`Nasal/Larynx/Pharynx match: [${n.getName()}] ${info.nome.pt} (${info.nome.en}) [${info.sistema}]`);
      }
    }
  }
}

findNeckAirwayCandidates().catch(console.error);
