// ============================================================================
// scripts/gerar-miniaturas.mjs
// Utilitário para verificar e gerar miniaturas dos modelos do catálogo.
//
// COMO EXECUTAR:
// node scripts/gerar-miniaturas.mjs
// ============================================================================

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const pastaRaiz = path.resolve(__dirname, '..');

const caminhoCatalogo = path.join(pastaRaiz, 'data', 'catalog.json');
const pastaThumbs = path.join(pastaRaiz, 'public', 'thumbs');

if (!fs.existsSync(caminhoCatalogo)) {
  console.error('❌ Arquivo data/catalog.json não encontrado!');
  process.exit(1);
}

if (!fs.existsSync(pastaThumbs)) {
  fs.mkdirSync(pastaThumbs, { recursive: true });
}

const catalogo = JSON.parse(fs.readFileSync(caminhoCatalogo, 'utf-8'));

console.log(`\n=== VERIFICAÇÃO DE MINIATURAS DO CATÁLOGO ===`);
console.log(`Total de itens cadastrados: ${catalogo.length}\n`);

let miniaturasFaltando = 0;

for (const item of catalogo) {
  const nomeArquivo = path.basename(item.arquivoMiniatura);
  const caminhoCompleto = path.join(pastaThumbs, nomeArquivo);

  if (fs.existsSync(caminhoCompleto)) {
    const stats = fs.statSync(caminhoCompleto);
    console.log(`✓ [${item.id}] ${item.titulo} -> ${nomeArquivo} (${(stats.size / 1024).toFixed(1)} KB)`);
  } else {
    console.warn(`⚠ [${item.id}] Miniatura ausente: ${nomeArquivo}`);
    miniaturasFaltando++;
  }
}

console.log(`\n--------------------------------------------`);
if (miniaturasFaltando === 0) {
  console.log(`🎉 Sucesso! Todas as ${catalogo.length} miniaturas estão presentes em public/thumbs/`);
} else {
  console.log(`Aviso: ${miniaturasFaltando} miniatura(s) precisam ser geradas.`);
}
console.log(`--------------------------------------------\n`);
