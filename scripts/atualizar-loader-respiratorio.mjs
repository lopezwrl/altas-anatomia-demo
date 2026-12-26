import fs from 'fs';

let loaderTs = fs.readFileSync('src/core/loader.ts', 'utf8');

// Remover qualquer tentativa de carregar pulmoes.glb em tempo de execução
const regexPulm = /\/\/ 1\. Integrar os 5 Lobos[\s\S]*?console\.warn\('\[Atlas 3D\] Pulmões volumétricos[\s\S]*?\}/;
if (regexPulm.test(loaderTs)) {
  loaderTs = loaderTs.replace(regexPulm, `// Modelo corpo-humano.glb unificado já possui os 5 lobos e a traqueia integrados nativamente`);
  console.log('✓ Removido bloco de injeção em tempo de execução de loader.ts');
}

// Atualizar o bloco de materiais para o sistema respiratório
const antigoRespSwitch = `                  case 'respiratorio': {
                    const n = (info.nome.en + ' ' + (malha.userData.nomePt || '')).toLowerCase();
                    if (n.includes('cricoid') || n.includes('thyroid cartilage') || n.includes('trachea') || n.includes('traqueia') || n.includes('cartilag')) {
                      corBase = 0xdbe8f0; // Cartilagens da traqueia e laringe
                      rugosidade = 0.25;
                      clearcoat = 0.22;
                    } else if (n.includes('bronch') || n.includes('brônquio')) {
                      corBase = 0xdf8c95; // Árvore brônquica mucosa
                      rugosidade = 0.28;
                      clearcoat = 0.32;
                    } else {
                      // Parênquima Pulmonar (Rosa anatômico com pleura visceral brilhante como no vídeo de referência)
                      corBase = 0xd87a87;
                      rugosidade = 0.28;
                      clearcoat = 0.38;
                    }
                    break;
                  }`;

const novoRespSwitch = `                  case 'respiratorio': {
                    const idUpper = fid;
                    const n = (info.nome.en + ' ' + (malha.userData.nomePt || '')).toLowerCase();

                    if (idUpper === 'Trachea_Bronchi' || n.includes('cricoid') || n.includes('trachea') || n.includes('traqueia')) {
                      corBase = 0xdbe8f0; // Cartilagem hialina perolada da traqueia e brônquios
                      rugosidade = 0.25;
                      clearcoat = 0.30;
                    } else if (idUpper.includes('Lung') || idUpper.includes('Lobe') || n.includes('lobo') || n.includes('pulm')) {
                      // Lobos pulmonares maciços (rosa parenquimatoso úmido com pleura)
                      corBase = 0xd87a87;
                      rugosidade = 0.32;
                      metalicidade = 0.02;
                      clearcoat = 0.40;
                      clearcoatRoughness = 0.20;
                    } else {
                      corBase = 0xd87a87;
                      rugosidade = 0.30;
                      clearcoat = 0.35;
                    }
                    break;
                  }`;

loaderTs = loaderTs.replace(antigoRespSwitch, novoRespSwitch);

fs.writeFileSync('src/core/loader.ts', loaderTs, 'utf8');
console.log('✓ src/core/loader.ts atualizado com suporte PBR aos 6 nós respiratórios!');
