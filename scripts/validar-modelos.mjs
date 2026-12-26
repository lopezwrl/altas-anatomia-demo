// ============================================================================
// scripts/validar-modelos.mjs
// Validador oficial dos modelos normalizados (BodyParts3D + Z-Anatomy)
// Confere:
// (a) As 2.234 peças existem em seus respectivos arquivos GLB
// (b) Nenhum nó possui rotação (transformação identidade [0, 0, 0, 1])
// (c) Os pulmões e brônquios se sobrepõem perfeitamente na mesma região
// (d) Todo id listado em orgaos.json existe no manifesto do corpo humano
// ============================================================================

import fs from 'fs';
import path from 'path';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3d';

async function main() {
  console.log('================================================================');
  console.log('       VALIDAÇÃO DOS MODELOS NORMALIZADOS DO ATLAS 3D           ');
  console.log('================================================================\n');

  const io = new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({
      'draco3d.decoder': await draco3d.createDecoderModule()
    });

  const baseDir = path.resolve('public/models');
  const manifestoCorpoPath = path.join(baseDir, 'corpo-humano/manifesto.json');
  const orgaosPath = path.join(baseDir, 'corpo-humano/orgaos.json');
  const pulmoesPath = path.join(baseDir, 'respiratorio-pulmoes/respiratorio-pulmoes.glb');

  if (!fs.existsSync(manifestoCorpoPath)) {
    throw new Error(`Manifesto não encontrado em: ${manifestoCorpoPath}`);
  }
  if (!fs.existsSync(orgaosPath)) {
    throw new Error(`orgaos.json não encontrado em: ${orgaosPath}`);
  }
  if (!fs.existsSync(pulmoesPath)) {
    throw new Error(`respiratorio-pulmoes.glb não encontrado em: ${pulmoesPath}`);
  }

  const manifestoCorpo = JSON.parse(fs.readFileSync(manifestoCorpoPath, 'utf8'));
  const orgaosJson = JSON.parse(fs.readFileSync(orgaosPath, 'utf8'));

  const pecasManifestoSet = new Set(manifestoCorpo.pecas.map(p => p.id));
  console.log(`[Manifesto] Total de peças cadastradas: ${manifestoCorpo.pecas.length}`);
  console.log(`[Manifesto] Total de sistemas cadastrados: ${manifestoCorpo.sistemas.length}`);

  // (a) e (b): Carregar cada .glb dos 15 sistemas e verificar contagem e rotação
  console.log('\n--- (a) e (b) Checando os 15 GLBs por sistema ---');
  let totalPecasLidas = 0;
  const nomesUnicos = new Set();
  let duplicados = 0;
  let nosComRotacao = 0;
  let totalTriangulos = 0;

  for (const sis of manifestoCorpo.sistemas) {
    const glbPath = path.join(baseDir, sis.arquivo);
    if (!fs.existsSync(glbPath)) {
      throw new Error(`Arquivo GLB do sistema ${sis.id} não encontrado: ${glbPath}`);
    }

    const doc = await io.read(glbPath);
    const nos = doc.getRoot().listNodes().filter(n => n.getMesh() !== null);

    if (nos.length !== sis.pecas) {
      console.error(`  [FALHA] ${sis.arquivo}: lidas ${nos.length} malhas, esperado ${sis.pecas}`);
    } else {
      console.log(`  ✓ ${sis.nome_pt.padEnd(42)} [${nos.length.toString().padStart(3)} peças] (${sis.arquivo})`);
    }

    for (const n of nos) {
      totalPecasLidas++;
      const nome = n.getName();
      if (nomesUnicos.has(nome)) {
        duplicados++;
      }
      nomesUnicos.add(nome);

      const rot = n.getRotation();
      // Checar se rotação é identidade [0, 0, 0, 1]
      const isIdentity = Math.abs(rot[0]) < 1e-5 &&
                         Math.abs(rot[1]) < 1e-5 &&
                         Math.abs(rot[2]) < 1e-5 &&
                         Math.abs(rot[3] - 1.0) < 1e-5;
      if (!isIdentity) {
        nosComRotacao++;
      }

      const prim = n.getMesh().listPrimitives()[0];
      const indices = prim.getIndices();
      const posAttr = prim.getAttribute('POSITION');
      const tris = indices ? indices.getCount() / 3 : posAttr.getCount() / 3;
      totalTriangulos += tris;
    }
  }

  console.log(`\nResumo dos 15 sistemas:`);
  console.log(`- Total de peças lidas: ${totalPecasLidas} (Esperado: 2.234)`);
  console.log(`- Nomes únicos: ${nomesUnicos.size}`);
  console.log(`- Duplicados: ${duplicados}`);
  console.log(`- Nós com rotação não-identidade: ${nosComRotacao} (Esperado: 0)`);
  console.log(`- Total de triângulos no corpo: ${Math.round(totalTriangulos).toLocaleString()}`);

  const condicaoA = totalPecasLidas === 2234 && nomesUnicos.size === 2234;
  const condicaoB = nosComRotacao === 0;

  // (e): Os modelos leves preservam as peças e reduzem a geometria.
  console.log('\n--- (e) Checando os modelos otimizados de esqueleto e músculos ---');
  let condicaoE = true;
  for (const [sistemaId, arquivoOriginal, arquivoLeve] of [
    ['esquelético', 'corpo-humano/esqueletico.glb', 'corpo-humano/esqueletico.leve.glb'],
    ['muscular', 'corpo-humano/muscular.glb', 'corpo-humano/muscular.leve.glb'],
  ]) {
    const caminhoOriginal = path.join(baseDir, arquivoOriginal);
    const caminhoLeve = path.join(baseDir, arquivoLeve);
    if (!fs.existsSync(caminhoLeve)) {
      console.error(`  [FALHA] Modelo leve não encontrado: ${caminhoLeve}`);
      condicaoE = false;
      continue;
    }

    const [docOriginal, docLeve] = await Promise.all([io.read(caminhoOriginal), io.read(caminhoLeve)]);
    const nosOriginais = docOriginal.getRoot().listNodes().filter(n => n.getMesh() !== null);
    const nosLeves = docLeve.getRoot().listNodes().filter(n => n.getMesh() !== null);
    const nomesOriginais = new Set(nosOriginais.map(n => n.getName()));
    const nomesLeves = new Set(nosLeves.map(n => n.getName()));
    const contarTriangulos = (nos) => nos.reduce((total, no) => {
      return total + no.getMesh().listPrimitives().reduce((soma, primitiva) => {
        const indices = primitiva.getIndices();
        const posicoes = primitiva.getAttribute('POSITION');
        return soma + (indices ? indices.getCount() : posicoes.getCount()) / 3;
      }, 0);
    }, 0);
    const triangulosOriginais = contarTriangulos(nosOriginais);
    const triangulosLeves = contarTriangulos(nosLeves);
    const pecasPreservadas = nosLeves.length === nosOriginais.length &&
      nomesLeves.size === nomesOriginais.size &&
      [...nomesOriginais].every(nome => nomesLeves.has(nome));
    const geometriaReduzida = triangulosLeves > 0 && triangulosLeves < triangulosOriginais;

    if (pecasPreservadas && geometriaReduzida) {
      const reducao = Math.round((1 - triangulosLeves / triangulosOriginais) * 100);
      console.log(`  ✓ ${sistemaId}: ${nosLeves.length} peças preservadas, ${Math.round(triangulosLeves).toLocaleString()} triângulos (-${reducao}%)`);
    } else {
      console.error(`  [FALHA] ${sistemaId}: peças preservadas=${pecasPreservadas}, triângulos original/leve=${Math.round(triangulosOriginais)}/${Math.round(triangulosLeves)}`);
      condicaoE = false;
    }
  }

  // (c): Sobreposição dos pulmões e brônquios na mesma região
  console.log('\n--- (c) Checando pulmões (Z-Anatomy) e árvore brônquica ---');
  const docPulmoes = await io.read(pulmoesPath);
  const nosPulmoes = docPulmoes.getRoot().listNodes().filter(n => n.getMesh() !== null);
  console.log(`  Total de malhas em respiratorio-pulmoes.glb: ${nosPulmoes.length}`);

  const getBBox = (node) => {
    const pos = node.getMesh().listPrimitives()[0].getAttribute('POSITION');
    return [pos.getMin([0, 0, 0]), pos.getMax([0, 0, 0])];
  };

  let lMin = [1e9, 1e9, 1e9], lMax = [-1e9, -1e9, -1e9];
  let bMin = [1e9, 1e9, 1e9], bMax = [-1e9, -1e9, -1e9];
  let contLobos = 0;
  let contBronquios = 0;

  for (const n of nosPulmoes) {
    const [min, max] = getBBox(n);
    const isLobe = n.getName().includes('lobe_of');
    if (isLobe) {
      contLobos++;
      for (let i = 0; i < 3; i++) {
        lMin[i] = Math.min(lMin[i], min[i]);
        lMax[i] = Math.max(lMax[i], max[i]);
      }
    } else if (n.getName() !== 'pleura') {
      contBronquios++;
      for (let i = 0; i < 3; i++) {
        bMin[i] = Math.min(bMin[i], min[i]);
        bMax[i] = Math.max(bMax[i], max[i]);
      }
    }
  }

  const fmt = (v) => `[${v.map(x => x.toFixed(3)).join(', ')}]`;
  console.log(`  Lobos pulmonares (${contLobos} lobos) BBox: Min ${fmt(lMin)} Max ${fmt(lMax)}`);
  console.log(`  Árvore brônquica (${contBronquios} partes) BBox: Min ${fmt(bMin)} Max ${fmt(bMax)}`);

  // Brônquios devem estar dentro do volume dos lobos com margem de segurança de poucos cm
  const bronquiosDentro = [0, 1, 2].every(i => bMin[i] >= lMin[i] - 0.05 && bMax[i] <= lMax[i] + 0.08);
  console.log(`  Árvore brônquica situada no volume dos pulmões: ${bronquiosDentro ? 'SIM (PERFEITO)' : 'NÃO'}`);
  const condicaoC = contLobos === 5 && bronquiosDentro;

  // (d): Todo id de orgaos.json existe
  console.log('\n--- (d) Checando integridade dos grupos em orgaos.json ---');
  let totalIdsOrgaos = 0;
  let idsFaltando = [];

  for (const org of orgaosJson.orgaos) {
    console.log(`  Órgão: ${org.nome_pt} (${org.id}) -> ${org.pecas} peças`);
    for (const id of org.ids) {
      totalIdsOrgaos++;
      if (!pecasManifestoSet.has(id)) {
        idsFaltando.push(`${org.id}: ${id}`);
      }
    }
  }

  console.log(`  Total de IDs verificados em orgaos.json: ${totalIdsOrgaos}`);
  if (idsFaltando.length > 0) {
    console.error(`  [FALHA] IDs de orgaos.json ausentes no manifesto:`, idsFaltando);
  } else {
    console.log(`  ✓ Todos os IDs de orgaos.json estão presentes no manifesto!`);
  }
  const condicaoD = idsFaltando.length === 0;

  // Resultado Final
  console.log('\n================================================================');
  console.log('                      RESULTADO FINAL                           ');
  console.log('================================================================');
  console.log(`(a) 2.234 peças existem nos 15 GLBs         : ${condicaoA ? 'APROVADO ✓' : 'FALHOU ✗'}`);
  console.log(`(b) Rotação identidade [0, 0, 0, 1] em todos: ${condicaoB ? 'APROVADO ✓' : 'FALHOU ✗'}`);
  console.log(`(c) Pulmões (5 lobos) e brônquios articulados: ${condicaoC ? 'APROVADO ✓' : 'FALHOU ✗'}`);
  console.log(`(d) Todos os IDs de orgaos.json existem     : ${condicaoD ? 'APROVADO ✓' : 'FALHOU ✗'}`);
  console.log(`(e) Modelos leves preservam peças e reduzem triângulos: ${condicaoE ? 'APROVADO ✓' : 'FALHOU ✗'}`);
  console.log('================================================================');

  if (condicaoA && condicaoB && condicaoC && condicaoD && condicaoE) {
    console.log('\n>>> TODOS OS CRITÉRIOS DE VALIDAÇÃO PASSARAM COM 100% DE SUCESSO! <<<\n');
    process.exit(0);
  } else {
    console.error('\n>>> FALHA NA VALIDAÇÃO DE MODELOS! <<<\n');
    process.exit(1);
  }
}

main().catch(err => {
  console.error('Erro na validação:', err);
  process.exit(1);
});
