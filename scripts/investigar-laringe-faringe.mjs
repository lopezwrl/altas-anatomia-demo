import { NodeIO } from '@gltf-transform/core';
import { KHRONOS_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3d';
import fs from 'fs';

async function investigateLarynxPharynx() {
  const decoder = await draco3d.createDecoderModule();
  const io = new NodeIO()
    .registerExtensions(KHRONOS_EXTENSIONS)
    .registerDependencies({ 'draco3d.decoder': decoder });

  const doc = await io.read('public/models/corpo-humano-organizado.glb');
  const cat = JSON.parse(fs.readFileSync('data/fma_catalog.json', 'utf8'));

  console.log('=== INVESTIGAÇÃO COMPLETA: LARINGE E FARINGE NO GLB ===\n');

  // Let's find all meshes with Y between 1390 and 1470 and abs(X) < 40
  const nodes = doc.getRoot().listNodes();
  const larynxPharynxPieces = [];

  for (const n of nodes) {
    const m = n.getMesh();
    if (!m) continue;
    const p = m.listPrimitives()[0];
    if (!p) continue;
    const pos = p.getAttribute('POSITION');
    const min = pos.getMin([]);
    const max = pos.getMax([]);
    const c = [(min[0]+max[0])/2, (min[1]+max[1])/2, (min[2]+max[2])/2];
    const s = [max[0]-min[0], max[1]-min[1], max[2]-min[2]];

    // Between top of trachea (1395) and hyoid/mandible (1465), midline
    if (Math.abs(c[0]) < 40 && c[1] >= 1390 && c[1] <= 1465 && c[2] >= 85 && c[2] <= 135) {
      const info = cat[n.getName()] || {};
      larynxPharynxPieces.push({
        id: n.getName(),
        center: c,
        size: s,
        nomePt: info.nome?.pt || 'Sem nome',
        nomeEn: info.nome?.en || 'No name',
        fma: info.fma || '',
        sistema: info.sistema || 'desconhecido'
      });
    }
  }

  console.log(`Encontradas ${larynxPharynxPieces.length} peças anatômicas na região da laringe e faringe:\n`);
  larynxPharynxPieces.sort((a, b) => a.center[1] - b.center[1]);

  for (const p of larynxPharynxPieces) {
    console.log(`[${p.id}] Y: ${p.center[1].toFixed(1)}mm | Z: ${p.center[2].toFixed(1)}mm | Tam: ${p.size.map(v=>v.toFixed(1)).join('x')}mm | ${p.nomePt} (${p.nomeEn}) | FMA: ${p.fma} | Sistema atual: ${p.sistema}`);
  }
}

investigateLarynxPharynx().catch(console.error);
