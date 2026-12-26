import fs from 'fs';

let code = fs.readFileSync('src/core/loader.ts', 'utf8');

// Fix 1: close comment before carregarGltfPromise
code = code.replace(
  "   * Não utiliza malhas volumétricas geradas por código ou procedurais.\n  private carregarGltfPromise",
  "   * Não utiliza malhas volumétricas geradas por código ou procedurais.\n   */\n  private carregarGltfPromise"
);

// Also try CRLF if needed
code = code.replace(
  "   * Não utiliza malhas volumétricas geradas por código ou procedurais.\r\n  private carregarGltfPromise",
  "   * Não utiliza malhas volumétricas geradas por código ou procedurais.\r\n   */\r\n  private carregarGltfPromise"
);

// Fix 2: type objeto
code = code.replace("cena.traverse((objeto) => {", "cena.traverse((objeto: THREE.Object3D) => {");

fs.writeFileSync('src/core/loader.ts', code, 'utf8');
console.log('Fixed syntax in loader.ts');
