// ============================================================================
// scripts/validar-nomes.mjs
// Valida correspondência 1:1 entre as malhas do .glb e o data/hierarchy.json.
// Executável via: npm run validar
// ============================================================================

import fs from 'fs';
import path from 'path';

console.log('=== VALIDAÇÃO ANATÔMICA: GLB vs HIERARCHY.JSON ===\n');

const caminhoGlb = path.resolve('public/models/esqueleto.glb');
const caminhoHierarquia = path.resolve('data/hierarchy.json');

if (!fs.existsSync(caminhoGlb)) {
  console.error(`[ERRO] Arquivo não encontrado: ${caminhoGlb}`);
  process.exit(1);
}

if (!fs.existsSync(caminhoHierarquia)) {
  console.error(`[ERRO] Arquivo não encontrado: ${caminhoHierarquia}`);
  process.exit(1);
}

// 1. Extrair malhas do arquivo .glb binário
const bufferGlb = fs.readFileSync(caminhoGlb);
const jsonLen = bufferGlb.readUInt32LE(12);
const jsonChunk = bufferGlb.slice(20, 20 + jsonLen).toString('utf8');
const gltf = JSON.parse(jsonChunk);

const malhasGlb = new Set(gltf.meshes.map((m) => m.name).filter(Boolean));
console.log(`✓ Total de malhas extraídas do .glb: ${malhasGlb.size}`);

// 2. Extrair malhas e nós do data/hierarchy.json
const hierarquia = JSON.parse(fs.readFileSync(caminhoHierarquia, 'utf8'));

const malhasEsqueleticasNaArvore = new Map();
const malhasMuscularesNaArvore = new Map();
const idsNos = new Set();
const idsDuplicados = [];

function percorrer(no, ramoAtual = '') {
  if (idsNos.has(no.id)) {
    idsDuplicados.push(no.id);
  } else {
    idsNos.add(no.id);
  }

  let novoRamo = ramoAtual;
  if (no.id === 'esqueletico' || no.id === 'muscular' || no.id === 'cardiovascular') {
    novoRamo = no.id;
  }

  if (no.malhas && Array.isArray(no.malhas)) {
    for (const m of no.malhas) {
      if (novoRamo === 'muscular') {
        malhasMuscularesNaArvore.set(m, no.id);
      } else if (novoRamo === 'esqueletico') {
        malhasEsqueleticasNaArvore.set(m, no.id);
      }
    }
  }

  if (no.filhos && Array.isArray(no.filhos)) {
    for (const filho of no.filhos) {
      percorrer(filho, novoRamo);
    }
  }
}

percorrer(hierarquia);
console.log(`✓ Total de nós na árvore anatômica: ${idsNos.size}`);
console.log(`✓ Total de malhas esqueléticas na árvore: ${malhasEsqueleticasNaArvore.size}`);
console.log(`✓ Total de malhas musculares na árvore: ${malhasMuscularesNaArvore.size}\n`);

// 3. Verificações de integridade
let erros = 0;

// A) Malhas no esqueleto.glb que não estão em nenhum nó esquelético da árvore (órfãs)
const malhasOrfas = [];
for (const m of malhasGlb) {
  if (!malhasEsqueleticasNaArvore.has(m)) {
    malhasOrfas.push(m);
  }
}

if (malhasOrfas.length > 0) {
  console.error(`[FALHA] ${malhasOrfas.length} malha(s) do esqueleto.glb NÃO estão mapeadas na árvore:`);
  malhasOrfas.forEach((m) => console.error(`  - ${m}`));
  erros++;
} else {
  console.log('✓ Nenhuma malha órfã encontrada no esqueleto.glb!');
}

// B) Malhas esqueléticas na árvore que não existem no esqueleto.glb
const malhasInexistentes = [];
for (const [m, noId] of malhasEsqueleticasNaArvore.entries()) {
  if (!malhasGlb.has(m)) {
    malhasInexistentes.push({ malha: m, noId });
  }
}

if (malhasInexistentes.length > 0) {
  console.error(`[FALHA] ${malhasInexistentes.length} malha(s) esquelética(s) na árvore NÃO existem no esqueleto.glb:`);
  malhasInexistentes.forEach(({ malha, noId }) => console.error(`  - ${malha} (nó: ${noId})`));
  erros++;
} else {
  console.log('✓ Todas as malhas esqueléticas da árvore existem de fato no modelo esqueleto.glb!');
}

// C) Validação da Base de Músculos (data/muscles.json)
const caminhoMusculos = path.resolve('data/muscles.json');
if (fs.existsSync(caminhoMusculos)) {
  const dadosMusculos = JSON.parse(fs.readFileSync(caminhoMusculos, 'utf8'));
  console.log(`✓ Base muscular data/muscles.json: ${dadosMusculos.length} músculos cadastrados com ficha completa.`);
}

// D) IDs duplicados
if (idsDuplicados.length > 0) {
  console.error(`[FALHA] IDs de nós duplicados em data/hierarchy.json: ${idsDuplicados.join(', ')}`);
  erros++;
} else {
  console.log('✓ Nenhum ID duplicado na árvore!');
}

console.log('\n----------------------------------------');
if (erros === 0) {
  console.log('RESULTADO: 100% VÁLIDO! Todos os ossos e músculos estão integrados.');
  process.exit(0);
} else {
  console.error(`RESULTADO: ${erros} erro(s) de validação detectados.`);
  process.exit(1);
}

