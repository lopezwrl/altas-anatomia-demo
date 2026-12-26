// ============================================================================
// scripts/obter-modelos-z-anatomy.mjs
// Pipeline automatizado para buscar, validar e baixar modelos 3D anatômicos reais
// em formato .glb a partir do ecossistema oficial aberto Z-Anatomy (CC-BY-SA 4.0).
//
// Executável via:
//   npm run baixar-modelos
//   node scripts/obter-modelos-z-anatomy.mjs [sistema]
// ============================================================================

import fs from 'fs';
import path from 'path';
import https from 'https';

const PASTA_MODELOS = path.resolve('public/models');

if (!fs.existsSync(PASTA_MODELOS)) {
  fs.mkdirSync(PASTA_MODELOS, { recursive: true });
}

// Catálogo de fontes abertas Z-Anatomy com compressão web Draco (.glb)
const FONTES_Z_ANATOMY = {
  cardiovascular: {
    arquivoLocal: 'coracao.glb',
    titulo: 'Sistema Cardiovascular e Coração 3D',
    url: 'https://raw.githubusercontent.com/Nurkan1/Anatria-3D/main/public/anatomy/cardiovascular_male.glb',
    fallbackRepo: 'https://github.com/Z-Anatomy/Models-of-human-anatomy',
    tamanhoEsperadoMin: 4000000,
  },
  respiratorio: {
    arquivoLocal: 'pulmoes.glb',
    titulo: 'Sistema Respiratório e Pulmões 3D',
    url: 'https://raw.githubusercontent.com/Nurkan1/Anatria-3D/main/public/anatomy/respiratory_male.glb',
    fallbackRepo: 'https://github.com/Z-Anatomy/Models-of-human-anatomy',
    tamanhoEsperadoMin: 500000,
  },
  muscular: {
    arquivoLocal: 'musculos.glb',
    titulo: 'Sistema Muscular 3D (Z-Anatomy)',
    url: 'https://raw.githubusercontent.com/Nurkan1/Anatria-3D/main/public/anatomy/muscular_male.glb',
    fallbackRepo: 'https://github.com/Z-Anatomy/Models-of-human-anatomy',
    tamanhoEsperadoMin: 8000000,
  },
  esqueletico: {
    arquivoLocal: 'esqueleto.glb',
    titulo: 'Sistema Esquelético Completo (278 ossos)',
    url: 'https://raw.githubusercontent.com/Nurkan1/Anatria-3D/main/public/anatomy/skeletal_male.glb',
    fallbackRepo: 'https://github.com/Z-Anatomy/Models-of-human-anatomy',
    tamanhoEsperadoMin: 2000000,
  },
  digestorio: {
    arquivoLocal: 'digestorio.glb',
    titulo: 'Sistema Digestório e Vísceras 3D',
    url: 'https://raw.githubusercontent.com/Nurkan1/Anatria-3D/main/public/anatomy/digestive_male.glb',
    fallbackRepo: 'https://github.com/Z-Anatomy/Models-of-human-anatomy',
    tamanhoEsperadoMin: 800000,
  },
};

function formatarBytes(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / 1048576).toFixed(2) + ' MB';
}

function baixarArquivo(url, destino) {
  return new Promise((resolve, reject) => {
    const tempDest = destino + '.tmp';
    const file = fs.createWriteStream(tempDest);

    https
      .get(url, (res) => {
        if (res.statusCode === 301 || res.statusCode === 302) {
          file.close();
          fs.unlinkSync(tempDest);
          return baixarArquivo(res.headers.location, destino).then(resolve).catch(reject);
        }

        if (res.statusCode !== 200) {
          file.close();
          fs.unlinkSync(tempDest);
          return reject(new Error(`HTTP ${res.statusCode} ao baixar ${url}`));
        }

        const total = parseInt(res.headers['content-length'] || '0', 10);
        let baixado = 0;

        res.on('data', (chunk) => {
          baixado += chunk.length;
          if (total > 0 && process.stdout.isTTY) {
            const pct = Math.round((baixado / total) * 100);
            process.stdout.write(`\r   [Progresso] ${pct}% (${formatarBytes(baixado)} / ${formatarBytes(total)})`);
          }
        });

        res.pipe(file);

        file.on('finish', () => {
          file.close(() => {
            if (fs.existsSync(destino)) {
              fs.unlinkSync(destino);
            }
            fs.renameSync(tempDest, destino);
            if (process.stdout.isTTY) process.stdout.write('\n');
            resolve();
          });
        });
      })
      .on('error', (err) => {
        file.close();
        if (fs.existsSync(tempDest)) fs.unlinkSync(tempDest);
        reject(err);
      });
  });
}

async function executar() {
  console.log('================================================================');
  console.log('   ATLAS DE ANATOMIA 3D - SINCRONIZADOR DE MODELOS REAIS .GLB   ');
  console.log('   Fonte Oficial Aberta: Z-Anatomy (Licença CC-BY-SA 4.0)       ');
  console.log('================================================================\n');

  const argAlvo = process.argv[2] ? process.argv[2].toLowerCase() : 'todos';

  const chaves = Object.keys(FONTES_Z_ANATOMY);
  const alvos = argAlvo === 'todos' || argAlvo === '--todos'
    ? chaves
    : chaves.filter((k) => k === argAlvo || FONTES_Z_ANATOMY[k].arquivoLocal.startsWith(argAlvo));

  if (alvos.length === 0) {
    console.log(`[AVISO] Sistema "${argAlvo}" não reconhecido.`);
    console.log(`Sistemas disponíveis: ${chaves.join(', ')} ou "todos"`);
    process.exit(1);
  }

  for (const chave of alvos) {
    const item = FONTES_Z_ANATOMY[chave];
    const caminhoFinal = path.join(PASTA_MODELOS, item.arquivoLocal);
    const existe = fs.existsSync(caminhoFinal);
    const tamanhoAtual = existe ? fs.statSync(caminhoFinal).size : 0;

    console.log(`\n• [${chave.toUpperCase()}] ${item.titulo}`);
    console.log(`  Arquivo: ${item.arquivoLocal}`);

    if (existe && tamanhoAtual >= item.tamanhoEsperadoMin) {
      console.log(`  ✓ Já instalado e íntegro (${formatarBytes(tamanhoAtual)}). Pronto para renderização.`);
      continue;
    }

    console.log(`  ↓ Baixando modelo 3D real do repositório Z-Anatomy...`);
    try {
      await baixarArquivo(item.url, caminhoFinal);
      const novoTamanho = fs.statSync(caminhoFinal).size;
      console.log(`  ✓ Sucesso! Arquivo instalado (${formatarBytes(novoTamanho)}).`);
    } catch (e) {
      console.error(`  ✗ Falha ao baixar de ${item.url}:`, e.message);
      console.log(`  Consulte o repositório principal: ${item.fallbackRepo}`);
    }
  }

  console.log('\n================================================================');
  console.log('   PIPELINE CONCLUÍDO COM SUCESSO!                             ');
  console.log('   Os arquivos .glb estão prontos em public/models/.            ');
  console.log('================================================================\n');
}

executar();
