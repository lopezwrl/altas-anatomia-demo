import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const pendenciasPath = path.join(ROOT, 'data', 'pendencias-traducao-pt_pt-br.json');
const pendencias = JSON.parse(fs.readFileSync(pendenciasPath, 'utf-8'));

console.log(`Carregando ${pendencias.length} traduções de pendências...`);

const mapaTraducoes = new Map();
for (const item of pendencias) {
  if (item.id && item.nome_pt) {
    mapaTraducoes.set(item.id, item.nome_pt.trim());
  }
}

// 1. Atualizar data/traducoes-pt.json
const traducoesPtPath = path.join(ROOT, 'data', 'traducoes-pt.json');
const traducoesPt = JSON.parse(fs.readFileSync(traducoesPtPath, 'utf-8'));
let atualizadosTraducoes = 0;

for (const [id, nomePt] of mapaTraducoes.entries()) {
  traducoesPt[id] = nomePt;
  atualizadosTraducoes++;
}

fs.writeFileSync(traducoesPtPath, JSON.stringify(traducoesPt, null, 2), 'utf-8');
console.log(`[traducoes-pt.json] Atualizados: ${atualizadosTraducoes} termos.`);

// 2. Atualizar data/fma_catalog.json
const fmaPath = path.join(ROOT, 'data', 'fma_catalog.json');
if (fs.existsSync(fmaPath)) {
  const fmaCatalog = JSON.parse(fs.readFileSync(fmaPath, 'utf-8'));
  let atualizadosFma = 0;
  for (const [id, item] of Object.entries(fmaCatalog)) {
    if (mapaTraducoes.has(id)) {
      const novoNome = mapaTraducoes.get(id);
      if (!item.nome) item.nome = {};
      item.nome.pt = novoNome;
      atualizadosFma++;
    }
  }
  fs.writeFileSync(fmaPath, JSON.stringify(fmaCatalog, null, 2), 'utf-8');
  console.log(`[fma_catalog.json] Atualizados: ${atualizadosFma} registros.`);
}

// 3. Atualizar subcatálogos por sistema: bones_pt, muscles_pt, vascular_pt, nervous_pt, organs_pt
const subcatalogos = ['bones_pt.json', 'muscles_pt.json', 'vascular_pt.json', 'nervous_pt.json', 'organs_pt.json'];
for (const sub of subcatalogos) {
  const subPath = path.join(ROOT, 'data', sub);
  if (fs.existsSync(subPath)) {
    const data = JSON.parse(fs.readFileSync(subPath, 'utf-8'));
    let atualizados = 0;
    for (const [id, reg] of Object.entries(data)) {
      if (mapaTraducoes.has(id)) {
        reg.nomePt = mapaTraducoes.get(id);
        atualizados++;
      }
    }
    fs.writeFileSync(subPath, JSON.stringify(data, null, 2), 'utf-8');
    console.log(`[${sub}] Atualizados: ${atualizados} registros.`);
  }
}

console.log('Todas as bases de tradução foram atualizadas com sucesso!');
