import fs from 'fs';

// 1. Atualizar src/core/loader.ts
let loaderTs = fs.readFileSync('src/core/loader.ts', 'utf8');

// Substituir carregamento do pulmoes.glb por carregamento nativo e limpo de corpo-humano.glb
const trechoAntigoPulm = `      // Integrar parênquima pulmonar volumétrico completo (pulmoes.glb com os 5 lobos maciços e pleura)
      onProgresso?.({ porcentagem: 88, mensagem: 'Integrando parênquima pulmonar volumétrico...' });
      try {
        const gltfPulmoes = await this.carregarGltfPromise('/models/pulmoes.glb');
        if (gltfPulmoes && gltfPulmoes.scene) {
          const cenaPulmoes = gltfPulmoes.scene;
          cenaPulmoes.scale.setScalar(1000); // Converte de metros para milímetros para casar perfeitamente com o corpo
          cena.add(cenaPulmoes);

          cenaPulmoes.traverse((obj: THREE.Object3D) => {
            if ((obj as THREE.Mesh).isMesh) {
              const m = obj as THREE.Mesh;
              m.castShadow = true;
              m.receiveShadow = true;

              const nomeLower = m.name.toLowerCase();
              let nomePt = m.name;
              let desc = 'Estrutura anatômica do aparelho respiratório humano.';
              let func = 'Troca gasosa alveolar (hematose), oxigenação do sangue venoso e eliminação de dióxido de carbono.';
              let cor = 0xd87a87; // Rosa parenquimatoso
              let rugosidade = 0.28;
              let clearcoat = 0.38;
              let metalness = 0.02;
              let transparente = false;
              let opacidade = 1.0;

              if (nomeLower.includes('superior lobe') && (nomeLower.includes('left') || nomeLower.includes('esquerdo'))) {
                nomePt = 'Lobo Superior do Pulmão Esquerdo (Lobus superior pulmonis sinistri)';
                desc = 'Grande lobo superior do pulmão esquerdo contendo o ápice pulmonar e a incisura cardíaca que acomoda o ventrículo esquerdo.';
                func = 'Troca gasosa hematose e aeração dos segmentos apicoposterior, anterior e língula.';
              } else if (nomeLower.includes('inferior lobe') && (nomeLower.includes('left') || nomeLower.includes('esquerdo'))) {
                nomePt = 'Lobo Inferior do Pulmão Esquerdo (Lobus inferior pulmonis sinistri)';
                desc = 'Lobo posteroinferior do pulmão esquerdo assentado sobre a cúpula esquerda do músculo diafragma.';
                func = 'Hematose alveolar dos segmentos basais e expansão na ventilação profunda.';
              } else if (nomeLower.includes('superior lobe') && (nomeLower.includes('right') || nomeLower.includes('direito'))) {
                nomePt = 'Lobo Superior do Pulmão Direito (Lobus superior pulmonis dextri)';
                desc = 'Lobo superior do pulmão direito delimitado pela fissura horizontal (lobo médio) e oblíqua (lobo inferior).';
                func = 'Hematose alveolar dos segmentos apical, anterior e posterior.';
              } else if (nomeLower.includes('middle lobe') && (nomeLower.includes('right') || nomeLower.includes('direito'))) {
                nomePt = 'Lobo Médio do Pulmão Direito (Lobus medius pulmonis dextri)';
                desc = 'Lobo em cunha exclusivo do pulmão direito situado entre as fissuras horizontal e oblíqua na face anterior.';
                func = 'Aeração e hematose dos segmentos lateral e medial.';
              } else if (nomeLower.includes('inferior lobe') && (nomeLower.includes('right') || nomeLower.includes('direito'))) {
                nomePt = 'Lobo Inferior do Pulmão Direito (Lobus inferior pulmonis dextri)';
                desc = 'Mais volumoso lobo do pulmão direito com ampla base diafragmática côncava e face costal convexa.';
                func = 'Principal reserva funcional ventilatória e hematose dos segmentos basais.';
              } else if (nomeLower.includes('pleura')) {
                nomePt = 'Pleura Visceral Pulmonar (Pleura visceralis)';
                desc = 'Membrana serosa transparente brilhante que recobre intimamente todo o parênquima pulmonar.';
                func = 'Deslizamento suave com atrito zero dos pulmões durante a expansão torácica inspiratória.';
                cor = 0xfecdd3;
                transparente = true;
                opacidade = 0.35;
                clearcoat = 0.50;
              } else if (nomeLower.includes('trachea')) {
                nomePt = 'Traqueia (Trachea)';
                desc = 'Conduto cartilagíneo e membranoso formado por anéis em C de cartilagem hialina descendo até a carina traqueal.';
                func = 'Condução, aquecimento, umidificação e filtração do fluxo de ar inspirado.';
                cor = 0xdbe8f0;
                rugosidade = 0.25;
                clearcoat = 0.20;
              } else if (nomeLower.includes('bronch')) {
                nomePt = \`Brônquio: \${m.name}\`;
                desc = 'Ramificação condutora da árvore brônquica intrapulmonar.';
                func = 'Distribuição segmentar do ar ventilatório e depuração mucociliar.';
                cor = 0xdf8c95;
                rugosidade = 0.30;
                clearcoat = 0.30;
              }

              m.userData = {
                id: m.name,
                fma: 'FMA7195',
                nomePt,
                nomeEn: m.name,
                nomeLa: nomePt.match(/\\((.*?)\\)/)?.[1] || m.name,
                sistema: 'respiratorio',
                regiao: 'torax',
                descricao: desc,
                funcoes: func,
                origem: '-',
                insercao: '-',
                inervacao: 'Plexo pulmonar autônomo (nervos vagos e troncos simpáticos torácicos).'
              };

              const mat = new THREE.MeshPhysicalMaterial({
                color: new THREE.Color(cor),
                roughness: rugosidade,
                metalness: metalness,
                clearcoat: clearcoat,
                clearcoatRoughness: 0.25,
                transparent: transparente,
                opacity: opacidade,
                depthWrite: !transparente,
                side: THREE.DoubleSide
              });

              m.material = mat;
              m.userData.materialOriginal = mat;
            }
          });
        }
      } catch (errPulm) {
        console.warn('[Atlas 3D] Pulmões volumétricos não puderam ser integrados:', errPulm);
      }`;

const trechoNovoPulm = `      onProgresso?.({ porcentagem: 90, mensagem: 'Mapeando sistemas anatômicos...' });`;

if (loaderTs.includes(trechoAntigoPulm)) {
  loaderTs = loaderTs.replace(trechoAntigoPulm, trechoNovoPulm);
  console.log('✓ Removido pulmoes.glb desalinhado de loader.ts');
} else {
  console.log('! Trecho de pulmoes.glb não encontrado exatamente, ajustando via regex...');
  loaderTs = loaderTs.replace(/\/\/ Integrar parênquima pulmonar[\s\S]*?console\.warn\('\[Atlas 3D\] Pulmões volumétricos[\s\S]*?\}/, trechoNovoPulm);
}

// Ocultar malhas de pele e tegumento por padrão para exibir o esqueleto e órgãos puros
const trechoTraverseAntigo = `          // Se já foi processado (ex: malhas de pulmoes.glb), não sobrescreve
          if (malha.userData && malha.userData.materialOriginal) {
            return;
          }

          const fid = malha.name;
          const info = this.catalogoFma[fid];`;

const trechoTraverseNovo = `          const fid = malha.name;
          const info = this.catalogoFma[fid];

          // Ocultar pele, pelos e subdivisões tegumentares por padrão para visualização anatômica direta
          if (
            fid === 'FJ2810' || fid === 'FJ2811' || fid === 'FJ2812' || fid === 'FJ2813' || fid === 'FJ2814' || fid === 'FJ2815' || fid === 'FJ3202' ||
            info?.sistema === 'tegumentar'
          ) {
            malha.visible = false;
            malha.userData.sistema = 'tegumentar';
            malha.userData.nomePt = info?.nome?.pt || 'Pele / Tegumento';
            return;
          }`;

loaderTs = loaderTs.replace(trechoTraverseAntigo, trechoTraverseNovo);
fs.writeFileSync('src/core/loader.ts', loaderTs, 'utf8');
console.log('✓ Atualizado src/core/loader.ts com ocultação de pele e sem artefatos desalinhados.');

// 2. Atualizar src/main.ts para garantir que pele nunca seja exibida em isolamento ou todos
let mainTs = fs.readFileSync('src/main.ts', 'utf8');

const isolarAntigo = `    onIsolarSistema: (sistemaId: string) => {
      picking.limparSelecao();
      malhaAtiva = null;
      painelInfo.ocultar();
      gavetaLateral.fechar();

      const malhasVisiveis: THREE.Mesh[] = [];
      for (const m of todasMalhas) {
        let pertence = false;
        if (sistemaId === 'visceras') {
          pertence = ['respiratorio', 'digestorio', 'cardiovascular', 'urogenital'].includes(m.userData.sistema);
        } else {
          pertence = m.userData.sistema === sistemaId;
        }
        m.visible = pertence;
        if (pertence) malhasVisiveis.push(m);
      }`;

const isolarNovo = `    onIsolarSistema: (sistemaId: string) => {
      picking.limparSelecao();
      malhaAtiva = null;
      painelInfo.ocultar();
      gavetaLateral.fechar();

      const malhasVisiveis: THREE.Mesh[] = [];
      for (const m of todasMalhas) {
        if (m.userData.sistema === 'tegumentar') {
          m.visible = false;
          continue;
        }
        let pertence = false;
        if (sistemaId === 'visceras') {
          pertence = ['respiratorio', 'digestorio', 'cardiovascular', 'urogenital'].includes(m.userData.sistema);
        } else {
          pertence = m.userData.sistema === sistemaId;
        }
        m.visible = pertence;
        if (pertence) malhasVisiveis.push(m);
      }`;

const todosAntigo = `    onDefinirTodos: (ativo: boolean) => {
      for (const m of todasMalhas) {
        m.visible = ativo;
      }`;

const todosNovo = `    onDefinirTodos: (ativo: boolean) => {
      for (const m of todasMalhas) {
        if (m.userData.sistema === 'tegumentar') {
          m.visible = false;
        } else {
          m.visible = ativo;
        }
      }`;

const alternarAntigo = `    onAlternarCamada: (sistemaId: string, visivel: boolean) => {
      const malhasDoSistema = todasMalhas.filter((m) => {
        if (sistemaId === 'visceras') {
          return ['respiratorio', 'digestorio', 'cardiovascular', 'urogenital'].includes(m.userData.sistema);
        }
        return m.userData.sistema === sistemaId;
      });
      for (const m of malhasDoSistema) {
        m.visible = visivel;
      }`;

const alternarNovo = `    onAlternarCamada: (sistemaId: string, visivel: boolean) => {
      const malhasDoSistema = todasMalhas.filter((m) => {
        if (m.userData.sistema === 'tegumentar') return false;
        if (sistemaId === 'visceras') {
          return ['respiratorio', 'digestorio', 'cardiovascular', 'urogenital'].includes(m.userData.sistema);
        }
        return m.userData.sistema === sistemaId;
      });
      for (const m of malhasDoSistema) {
        m.visible = visivel;
      }`;

mainTs = mainTs.replace(isolarAntigo, isolarNovo);
mainTs = mainTs.replace(todosAntigo, todosNovo);
mainTs = mainTs.replace(alternarAntigo, alternarNovo);
fs.writeFileSync('src/main.ts', mainTs, 'utf8');
console.log('✓ Atualizado src/main.ts com exclusão estrita de tegumento/pele.');

// 3. Atualizar contagens em src/ui/system-toggle.ts
let systemToggleTs = fs.readFileSync('src/ui/system-toggle.ts', 'utf8');
systemToggleTs = systemToggleTs.replace(/qtdPecas: 674,/, 'qtdPecas: 673,');
systemToggleTs = systemToggleTs.replace(/qtdPecas: 407,/, 'qtdPecas: 367,');
systemToggleTs = systemToggleTs.replace(/qtdPecas: 1050,/, 'qtdPecas: 846,');
systemToggleTs = systemToggleTs.replace(/qtdPecas: 140,/, 'qtdPecas: 140,');
systemToggleTs = systemToggleTs.replace(/qtdPecas: 61,/, 'qtdPecas: 72,');
systemToggleTs = systemToggleTs.replace(/qtdPecas: 11,/, 'qtdPecas: 22,');
systemToggleTs = systemToggleTs.replace(/qtdPecas: 41,/, 'qtdPecas: 79,');
fs.writeFileSync('src/ui/system-toggle.ts', systemToggleTs, 'utf8');
console.log('✓ Atualizado contadores de peças em src/ui/system-toggle.ts.');
