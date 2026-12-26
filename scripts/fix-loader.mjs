import fs from 'fs';

let code = fs.readFileSync('src/core/loader.ts', 'utf8');

const targetStr = "onProgresso?.({ porcentagem: 100, mensagem: 'Anatomia 3D pronta para exploração!' });";
const startIdx = code.indexOf(targetStr);
const endIdx = code.indexOf('public obterInfoFMA');

if (startIdx !== -1 && endIdx !== -1) {
  const oldChunk = code.substring(startIdx, endIdx);
  const newChunk = targetStr + `\n      console.log(\`[Atlas 3D] Modelo pronto com \${totalMalhas} malhas ativas (incluindo parênquima pulmonar completo).\`);\n      this.modeloCache = cena;\n      return cena;\n    } catch (erro) {\n      console.error('[Atlas 3D] Erro ao carregar modelos anatômicos:', erro);\n      throw erro;\n    }\n  }\n\n  `;
  code = code.replace(oldChunk, newChunk);
  fs.writeFileSync('src/core/loader.ts', code, 'utf8');
  console.log('Successfully fixed loader.ts!');
} else {
  console.log('Indices not found:', startIdx, endIdx);
}
