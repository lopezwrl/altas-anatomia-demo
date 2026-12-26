/**
 * Sincroniza de forma segura arquivos técnicos da branch `diecast` para a branch órfã `demo`,
 * impedindo o vazamento de histórico Git, `presente.ts`, fotos ou dados pessoais.
 *
 * Uso (estando na branch `demo`):
 *   node scripts/sync-demo.mjs
 */
import { execFileSync } from 'child_process';

const branchAtual = execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], {
  encoding: 'utf8',
}).trim();

if (branchAtual !== 'demo') {
  console.error(`ERRO: Execute este script estando na branch "demo" (atual: "${branchAtual}").`);
  process.exit(1);
}

const caminhosSeguros = [
  'vite.config.ts',
  'tsconfig.json',
  'src/anatomy',
  'src/core',
  'data/traducoes-pt.json',
  'data/manifesto-nervos.json',
  'android/app/src/main/java/com/lo/naltas3d/MainActivity.java',
  'android/app/proguard-rules.pro',
  'scripts/configurar-android.mjs',
  'scripts/verificar-modelos-binarios.mjs',
  'scripts/sync-demo.mjs',
  'tests/core-tts-security.test.ts',
];

execFileSync('git', ['checkout', 'diecast', '--', ...caminhosSeguros], { stdio: 'inherit' });
console.log('Sincronização técnica segura concluída (diecast -> demo).');
console.log('Revise com `git status` e rode `npm test && npm run build` antes de commitar.');
