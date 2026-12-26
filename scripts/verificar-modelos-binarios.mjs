import fs from 'fs';
import path from 'path';

const caminho = path.join('dist', 'models', 'corpo-humano', 'esqueletico.glb');
if (!fs.existsSync(caminho)) {
  console.error('ERRO CRITICO: Modelo de teste nao encontrado em', caminho);
  process.exit(1);
}

const esq = fs.readFileSync(caminho);
if (esq.length < 100000 || esq.toString('utf8', 0, 7) === 'version') {
  console.error('ERRO CRITICO: Modelos GLB sao ponteiros Git LFS e nao binarios 3D reais! Tamanho:', esq.length);
  process.exit(1);
}
console.log('SUCESSO: Modelos 3D verificados como binarios reais. Esqueleto:', esq.length, 'bytes.');

