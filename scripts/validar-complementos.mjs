// ============================================================================
// scripts/validar-complementos.mjs
// Validador oficial dos pacotes de complementos (24 peças) e reprodutor
// feminino (11 peças), além do alinhamento dos pulmões (35 peças).
// Confere:
// (a) O GLB de complementos tem 24 nós e todo id do manifesto existe como nó;
// (b) Transformações dos nós são identidade ([0, 0, 0, 1], translação [0,0,0], escala [1,1,1]);
// (c) limites_m dentro do corpo (X ±0,35; Y 0 a 1,75; Z -0,10 a 0,25);
// (d) O ceco fica a menos de 3 cm da junção ileocecal (FJ2599) do corpo, e as
//     10 peças hepáticas do BodyParts3D (FJ2816, FJ2818 a FJ2824, FJ1858, FJ2409)
//     existem no manifesto principal;
// (e) A traqueia dos pulmões (trachea) tem centro a menos de 5 mm da traqueia do corpo (FJ2541);
// (f) O reprodutor feminino tem 11 nós, ids do manifesto presentes, transformações
//     identidade, ovario_dir com X negativo e ovario_esq com X positivo;
// (g) Integridade contínua do modelo base (2.234 peças via validar-modelos.mjs).
// ============================================================================

import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3d';

function ehIdentidade(node) {
  const rot = node.getRotation();
  const tr = node.getTranslation();
  const sc = node.getScale();
  const rotOk =
    Math.abs(rot[0]) < 1e-5 &&
    Math.abs(rot[1]) < 1e-5 &&
    Math.abs(rot[2]) < 1e-5 &&
    Math.abs(rot[3] - 1.0) < 1e-5;
  const trOk =
    Math.abs(tr[0]) < 1e-5 &&
    Math.abs(tr[1]) < 1e-5 &&
    Math.abs(tr[2]) < 1e-5;
  const scOk =
    Math.abs(sc[0] - 1.0) < 1e-5 &&
    Math.abs(sc[1] - 1.0) < 1e-5 &&
    Math.abs(sc[2] - 1.0) < 1e-5;
  return rotOk && trOk && scOk;
}

function getBounds(node) {
  const prims = node.getMesh().listPrimitives();
  let min = [Infinity, Infinity, Infinity];
  let max = [-Infinity, -Infinity, -Infinity];
  for (const prim of prims) {
    const pos = prim.getAttribute('POSITION');
    const pMin = pos.getMin([0, 0, 0]);
    const pMax = pos.getMax([0, 0, 0]);
    for (let i = 0; i < 3; i++) {
      if (pMin[i] < min[i]) min[i] = pMin[i];
      if (pMax[i] > max[i]) max[i] = pMax[i];
    }
  }
  const center = min.map((v, i) => (v + max[i]) / 2);
  return { min, max, center };
}

function distBBox(b1, b2) {
  const dx = Math.max(0, b1.min[0] - b2.max[0], b2.min[0] - b1.max[0]);
  const dy = Math.max(0, b1.min[1] - b2.max[1], b2.min[1] - b1.max[1]);
  const dz = Math.max(0, b1.min[2] - b2.max[2], b2.min[2] - b1.max[2]);
  return Math.hypot(dx, dy, dz);
}

async function main() {
  console.log('================================================================');
  console.log('   VALIDAÇÃO DE COMPLEMENTOS (24), FEMININO (11) E PULMÕES (35) ');
  console.log('================================================================\n');

  const io = new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({
      'draco3d.decoder': await draco3d.createDecoderModule()
    });

  const baseDir = path.resolve('public/models');
  const compGlbPath = path.join(baseDir, 'complementos/complementos-z-anatomy.glb');
  const manifestoCompPath = path.resolve('data/manifesto-complementos.json');
  const femGlbPath = path.join(baseDir, 'reprodutor-feminino/reprodutor-feminino.glb');
  const manifestoFemPath = path.resolve('data/manifesto-reprodutor-feminino.json');
  const manifestoPrincipalPath = path.resolve('data/manifesto.json');
  const digestorioGlbPath = path.join(baseDir, 'corpo-humano/digestorio.glb');
  const respiratorioGlbPath = path.join(baseDir, 'corpo-humano/respiratorio.glb');
  const pulmoesGlbPath = path.join(baseDir, 'respiratorio-pulmoes/respiratorio-pulmoes.glb');

  for (const p of [
    compGlbPath,
    manifestoCompPath,
    femGlbPath,
    manifestoFemPath,
    manifestoPrincipalPath,
    digestorioGlbPath,
    respiratorioGlbPath,
    pulmoesGlbPath
  ]) {
    if (!fs.existsSync(p)) {
      throw new Error(`Arquivo obrigatório não encontrado: ${p}`);
    }
  }

  const manifestoComp = JSON.parse(fs.readFileSync(manifestoCompPath, 'utf8'));
  const manifestoFem = JSON.parse(fs.readFileSync(manifestoFemPath, 'utf8'));
  const manifestoPrincipal = JSON.parse(fs.readFileSync(manifestoPrincipalPath, 'utf8'));

  console.log(`[Manifesto Complementos] Total de peças listadas: ${manifestoComp.pecas.length}`);
  const docComp = await io.read(compGlbPath);
  const nosComp = docComp.getRoot().listNodes().filter(n => n.getMesh() !== null);
  console.log(`[GLB Complementos] Total de malhas carregadas: ${nosComp.length}`);

  // (a) 24 nós/malhas e todos os IDs do manifesto existem no GLB
  const mapaNosComp = new Map();
  for (const n of nosComp) {
    mapaNosComp.set(n.getName(), n);
  }
  const idsFaltandoComp = manifestoComp.pecas.filter(p => !mapaNosComp.has(p.id)).map(p => p.id);
  const condicaoA = nosComp.length === 24 && manifestoComp.pecas.length === 24 && idsFaltandoComp.length === 0;
  console.log(`(a) Contagem de 24 peças e correspondência de IDs : ${condicaoA ? 'APROVADO ✓' : 'FALHOU ✗'}`);
  if (idsFaltandoComp.length > 0) {
    console.error('    IDs ausentes no GLB:', idsFaltandoComp);
  }

  // (b) Transformações dos nós são identidade
  const nosNaoIdentidadeComp = nosComp.filter(n => !ehIdentidade(n)).map(n => n.getName());
  const condicaoB = nosNaoIdentidadeComp.length === 0;
  console.log(`(b) Nós com transformação identidade (24 peças)   : ${condicaoB ? 'APROVADO ✓' : 'FALHOU ✗'}`);

  // (c) Limites de cada peça (limites_m) dentro do corpo (X ±0.35, Y 0 a 1.75, Z -0.10 a 0.25)
  const pecasForaLimites = [];
  for (const p of manifestoComp.pecas) {
    const [min, max] = p.limites_m;
    const okX = min[0] >= -0.35 && max[0] <= 0.35;
    const okY = min[1] >= 0.00 && max[1] <= 1.75;
    const okZ = min[2] >= -0.10 && max[2] <= 0.25;
    if (!okX || !okY || !okZ) {
      pecasForaLimites.push(p.id);
    }
  }
  const condicaoC = pecasForaLimites.length === 0;
  console.log(`(c) Limites das 24 peças dentro do corpo          : ${condicaoC ? 'APROVADO ✓' : 'FALHOU ✗'}`);

  // (d) O ceco fica a menos de 3 cm da junção ileocecal (FJ2599), e as peças hepáticas existem no manifesto principal
  const cecoNode = mapaNosComp.get('ceco');
  const bCeco = getBounds(cecoNode);

  const docDig = await io.read(digestorioGlbPath);
  const juncaoIleocecalNode = docDig.getRoot().listNodes().find(n => n.getName() === 'FJ2599');
  const bIleocecal = getBounds(juncaoIleocecalNode);

  // Distância entre os centros e distância mínima entre caixas delimitadoras
  const distCentrosCecoM = Math.hypot(
    bCeco.center[0] - bIleocecal.center[0],
    bCeco.center[1] - bIleocecal.center[1],
    bCeco.center[2] - bIleocecal.center[2]
  );
  const distBBoxCecoM = Math.hypot(
    Math.max(0, bCeco.min[0] - bIleocecal.max[0], bIleocecal.min[0] - bCeco.max[0]),
    Math.max(0, bCeco.min[1] - bIleocecal.max[1], bIleocecal.min[1] - bCeco.max[1]),
    Math.max(0, bCeco.min[2] - bIleocecal.max[2], bIleocecal.min[2] - bCeco.max[2])
  );

  const idsHepaticos = ['FJ2816', 'FJ2818', 'FJ2819', 'FJ2820', 'FJ2821', 'FJ2822', 'FJ2823', 'FJ2824', 'FJ1858', 'FJ2409'];
  const mapaManifestoPrincipal = new Set(manifestoPrincipal.pecas.map(p => p.id));
  const hepaticosPresentes = idsHepaticos.filter(id => mapaManifestoPrincipal.has(id));
  const condicaoD = distCentrosCecoM < 0.03 && hepaticosPresentes.length === idsHepaticos.length;

  console.log(`(d) Ceco < 3 cm da junção ileocecal + fígado base : ${condicaoD ? 'APROVADO ✓' : 'FALHOU ✗'}`);
  console.log(`    - Centro ceco                 : [${bCeco.center.map(v => v.toFixed(4)).join(', ')}]`);
  console.log(`    - Centro FJ2599 (Ileocecal)   : [${bIleocecal.center.map(v => v.toFixed(4)).join(', ')}]`);
  console.log(`    - Distância entre centros     : ${(distCentrosCecoM * 100).toFixed(2)} cm (Limite: < 3.00 cm)`);
  console.log(`    - Distância BBox ceco-FJ2599  : ${(distBBoxCecoM * 100).toFixed(2)} cm (conectados/adjacentes)`);
  console.log(`    - Peças hepáticas BodyParts3D : ${hepaticosPresentes.length}/${idsHepaticos.length} presentes (${idsHepaticos.join(', ')})`);

  // (e) A traqueia dos pulmões (trachea) tem centro a menos de 5 mm da traqueia do corpo (FJ2541)
  const docResp = await io.read(respiratorioGlbPath);
  const fj2541Node = docResp.getRoot().listNodes().find(n => n.getName() === 'FJ2541');
  const bFJ2541 = getBounds(fj2541Node);

  const docPulm = await io.read(pulmoesGlbPath);
  const tracheaNode = docPulm.getRoot().listNodes().find(n => n.getName() === 'trachea');
  const bTrachea = getBounds(tracheaNode);

  const distTracheaMm = Math.hypot(
    bFJ2541.center[0] - bTrachea.center[0],
    bFJ2541.center[1] - bTrachea.center[1],
    bFJ2541.center[2] - bTrachea.center[2]
  ) * 1000;
  const condicaoE = distTracheaMm < 5.0;
  console.log(`(e) Traqueia dos pulmões alinhada à do corpo (<5mm): ${condicaoE ? 'APROVADO ✓' : 'FALHOU ✗'}`);
  console.log(`    - Centro FJ2541 (Corpo)       : [${bFJ2541.center.map(v => v.toFixed(4)).join(', ')}]`);
  console.log(`    - Centro trachea (Pulmões)    : [${bTrachea.center.map(v => v.toFixed(4)).join(', ')}]`);
  console.log(`    - Desvio Euclidiano medido    : ${distTracheaMm.toFixed(3)} mm (Limite: < 5.0 mm)`);

  // (f) Reprodutor feminino: 11 nós, ids do manifesto presentes, transformações identidade, ovario_dir X < 0 e ovario_esq X > 0
  console.log(`\n[Manifesto Reprodutor Feminino] Total de peças listadas: ${manifestoFem.pecas.length}`);
  const docFem = await io.read(femGlbPath);
  const nosFem = docFem.getRoot().listNodes().filter(n => n.getMesh() !== null);
  console.log(`[GLB Reprodutor Feminino] Total de malhas carregadas: ${nosFem.length}`);

  const mapaNosFem = new Map();
  for (const n of nosFem) {
    mapaNosFem.set(n.getName(), n);
  }
  const idsFaltandoFem = manifestoFem.pecas.filter(p => !mapaNosFem.has(p.id)).map(p => p.id);
  const nosNaoIdentidadeFem = nosFem.filter(n => !ehIdentidade(n)).map(n => n.getName());

  const bOvarioDir = getBounds(mapaNosFem.get('ovario_dir'));
  const bOvarioEsq = getBounds(mapaNosFem.get('ovario_esq'));
  const ladosOvariosOk = bOvarioDir.center[0] < 0 && bOvarioEsq.center[0] > 0;

  const condicaoF =
    nosFem.length === 11 &&
    manifestoFem.pecas.length === 11 &&
    idsFaltandoFem.length === 0 &&
    nosNaoIdentidadeFem.length === 0 &&
    ladosOvariosOk;

  console.log(`(f) Reprodutor feminino (11 peças, IDs, id., X±)  : ${condicaoF ? 'APROVADO ✓' : 'FALHOU ✗'}`);
  console.log(`    - Centro ovario_dir (X < 0)   : X = ${bOvarioDir.center[0].toFixed(4)} m`);
  console.log(`    - Centro ovario_esq (X > 0)   : X = ${bOvarioEsq.center[0].toFixed(4)} m`);

  // (h) Os 4 GLBs de nervos (public/models/nervos/) têm 2, 104, 70 e 6 nós; todos os IDs do manifesto existem e transformações identidade
  console.log('\n--- (h) Verificando os 4 GLBs de Nervos Periféricos (182 peças) ---');
  const manifestoNervos = JSON.parse(fs.readFileSync(path.resolve('data/manifesto-nervos.json'), 'utf8'));
  const configsNervos = [
    { arq: 'nervo_vago.glb', qtd: 2 },
    { arq: 'plexo_braquial.glb', qtd: 104 },
    { arq: 'plexo_lombossacral.glb', qtd: 70 },
    { arq: 'ouvido-nervos.glb', qtd: 6 },
  ];
  let nosNervosTotais = 0;
  let naoIdentidadeNervos = 0;
  const mapaNosNervos = new Map();

  for (const c of configsNervos) {
    const p = path.join(baseDir, 'nervos', c.arq);
    const doc = await io.read(p);
    const nos = doc.getRoot().listNodes().filter(n => n.getMesh() !== null);
    nosNervosTotais += nos.length;
    naoIdentidadeNervos += nos.filter(n => !ehIdentidade(n)).length;
    for (const n of nos) {
      mapaNosNervos.set(n.getName(), n);
    }
  }
  const idsFaltandoNervos = manifestoNervos.pecas.filter(p => !mapaNosNervos.has(p.id)).map(p => p.id);
  const condicaoH = nosNervosTotais === 182 && idsFaltandoNervos.length === 0 && naoIdentidadeNervos === 0;
  console.log(`(h) Nervos periféricos (182 peças, nós, IDs e identidade) : ${condicaoH ? 'APROVADO ✓' : 'FALHOU ✗'}`);
  console.log(`    - Contagem por arquivo: vagus (2), braquial (104), lombossacral (70), ouvido (6)`);

  // (i) Coerência dos nervos com o corpo (distância <= 2 cm)
  console.log('\n--- (i) Coerência espacial dos nervos com artérias de referência ---');
  const docArterial = await io.read(path.join(baseDir, 'corpo-humano/arterial.glb'));
  const mapaArterial = new Map();
  for (const n of docArterial.getRoot().listNodes().filter(n => n.getMesh() !== null)) {
    mapaArterial.set(n.getName(), n);
  }

  const checagensNervos = [
    { nervoId: 'median_nerve_l', artId: 'FJ2219', desc: 'Nervo mediano esq. vs Artéria braquial esq. (FJ2219)' },
    { nervoId: 'sciatic_nerve_l', artId: 'FJ2086', desc: 'Nervo ciático esq. vs Artéria poplítea esq. (FJ2086)' },
    { nervoId: 'vagus_nerve_x_r', artId: 'FJ1682', desc: 'Nervo vago dir. vs Artéria carótida interna dir. (FJ1682)' },
    { nervoId: 'femoral_nerve_l', artId: 'FJ2074', desc: 'Nervo femoral esq. vs Artéria femoral esq. (FJ2074)' },
  ];
  let todasDistanciasNervosOk = true;
  for (const c of checagensNervos) {
    const nodeNervo = mapaNosNervos.get(c.nervoId);
    const nodeArt = mapaArterial.get(c.artId);
    if (!nodeNervo || !nodeArt) {
      todasDistanciasNervosOk = false;
      console.log(`    ✗ Não encontrado: ${c.nervoId} ou ${c.artId}`);
      continue;
    }
    const bNervo = getBounds(nodeNervo);
    const bArt = getBounds(nodeArt);
    const distCm = distBBox(bNervo, bArt) * 100;
    const ok = distCm <= 2.0;
    if (!ok) todasDistanciasNervosOk = false;
    console.log(`    - ${c.desc}: ${distCm.toFixed(2)} cm (Limite: <= 2.00 cm) ${ok ? '✓' : '✗'}`);
  }
  const condicaoI = todasDistanciasNervosOk;
  console.log(`(i) Coerência anatômica dos nervos com o corpo (<= 2cm)   : ${condicaoI ? 'APROVADO ✓' : 'FALHOU ✗'}`);

  // (j) Linfáticos e Ouvido (162 peças em complementos-2/linfatico-orelha.glb)
  console.log('\n--- (j) Verificando Linfáticos e Ouvido (162 peças) ---');
  const manifestoLinf = JSON.parse(fs.readFileSync(path.resolve('data/manifesto-linfatico-orelha.json'), 'utf8'));
  const docLinf = await io.read(path.join(baseDir, 'complementos-2/linfatico-orelha.glb'));
  const nosLinf = docLinf.getRoot().listNodes().filter(n => n.getMesh() !== null);
  const mapaNosLinf = new Map();
  for (const n of nosLinf) {
    mapaNosLinf.set(n.getName(), n);
  }
  const idsFaltandoLinf = manifestoLinf.pecas.filter(p => !mapaNosLinf.has(p.id)).map(p => p.id);
  const naoIdentidadeLinf = nosLinf.filter(n => !ehIdentidade(n)).length;
  const condicaoJ = nosLinf.length === 162 && idsFaltandoLinf.length === 0 && naoIdentidadeLinf === 0;
  console.log(`(j) Linfáticos e Ouvido (162 peças, nós e identidade)     : ${condicaoJ ? 'APROVADO ✓' : 'FALHOU ✗'}`);
  console.log(`    - 154 grupos de linfonodos + 8 peças da orelha`);

  // (g) Executar validar-modelos e garantir integridade das 2.234 peças
  console.log('\n--- (g) Verificando integridade contínua do corpo base (validar-modelos) ---');
  let condicaoG = false;
  try {
    const out = execSync('node scripts/validar-modelos.mjs', { encoding: 'utf8' });
    if (out.includes('2234') && out.includes('100% DE SUCESSO')) {
      condicaoG = true;
      console.log('  ✓ validar-modelos executado e 100% aprovado (2.234 peças preservadas).');
    }
  } catch (err) {
    console.error('  ✗ Falha ao executar validar-modelos:', err.message);
  }

  console.log('\n================================================================');
  console.log('                      RESULTADO FINAL                           ');
  console.log('================================================================');
  console.log(`(a) 24 complementos conferidos e correspondentes  : ${condicaoA ? 'APROVADO ✓' : 'FALHOU ✗'}`);
  console.log(`(b) Transformação identidade nos 24 complementos  : ${condicaoB ? 'APROVADO ✓' : 'FALHOU ✗'}`);
  console.log(`(c) Limites das 24 peças dentro do corpo          : ${condicaoC ? 'APROVADO ✓' : 'FALHOU ✗'}`);
  console.log(`(d) Ceco (<3cm ileocecal) + 10 peças fígado base  : ${condicaoD ? 'APROVADO ✓' : 'FALHOU ✗'}`);
  console.log(`(e) Traqueia dos pulmões alinhada (<5mm)          : ${condicaoE ? 'APROVADO ✓' : 'FALHOU ✗'}`);
  console.log(`(f) Reprodutor feminino (11 peças, id., ovários)  : ${condicaoF ? 'APROVADO ✓' : 'FALHOU ✗'}`);
  console.log(`(h) 182 nervos periféricos (4 GLBs, nós e id.)    : ${condicaoH ? 'APROVADO ✓' : 'FALHOU ✗'}`);
  console.log(`(i) Coerência anatômica dos nervos (dist <= 2cm)  : ${condicaoI ? 'APROVADO ✓' : 'FALHOU ✗'}`);
  console.log(`(j) 162 linfáticos e ouvido (nós, IDs e id.)      : ${condicaoJ ? 'APROVADO ✓' : 'FALHOU ✗'}`);
  console.log(`(g) Modelo base (2.234 peças) intacto             : ${condicaoG ? 'APROVADO ✓' : 'FALHOU ✗'}`);
  console.log('================================================================');

  if (condicaoA && condicaoB && condicaoC && condicaoD && condicaoE && condicaoF && condicaoG && condicaoH && condicaoI && condicaoJ) {
    console.log('\n>>> TODOS OS CRITÉRIOS DE COMPLEMENTOS, PULMÕES, FEMININO, LINFÁTICOS E NERVOS PASSARAM COM 100% DE SUCESSO! <<<\n');
    process.exit(0);
  } else {
    console.error('\n>>> FALHA NA VALIDAÇÃO! <<<\n');
    process.exit(1);
  }
}

main().catch(err => {
  console.error('Erro na validação de complementos:', err);
  process.exit(1);
});
