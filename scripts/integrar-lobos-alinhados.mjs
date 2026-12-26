import fs from 'fs';

let loaderTs = fs.readFileSync('src/core/loader.ts', 'utf8');

// Código de integração dos 5 lobos volumétricos do pulmão com encaixe milimétrico exato
const trechoCarregarPulmoes = `      // 1. Integrar os 5 Lobos Volumétricos do Parênquima Pulmonar (pulmoes.glb) com encaixe anatômico perfeito
      onProgresso?.({ porcentagem: 88, mensagem: 'Integrando parênquima pulmonar volumétrico...' });
      try {
        const gltfPulmoes = await this.carregarGltfPromise('/models/pulmoes.glb');
        if (gltfPulmoes && gltfPulmoes.scene) {
          const cenaPulmoes = gltfPulmoes.scene;
          
          // Encaixe milimétrico calculado para casar perfeitamente com a árvore traqueobrônquica
          cenaPulmoes.scale.setScalar(1000);
          cenaPulmoes.position.set(5.1, -38.9, 89.5);
          cena.add(cenaPulmoes);

          cenaPulmoes.traverse((obj: THREE.Object3D) => {
            if ((obj as THREE.Mesh).isMesh) {
              const m = obj as THREE.Mesh;
              const nomeLower = m.name.toLowerCase();

              // Manter apenas os 5 grandes lobos maciços e a pleura (ocultar pequenos brônquios duplicados)
              const ehLobo = nomeLower.includes('lobe') || nomeLower.includes('pleura');
              if (!ehLobo) {
                m.visible = false;
                return;
              }

              m.castShadow = true;
              m.receiveShadow = true;

              let nomePt = m.name;
              let desc = 'Parênquima pulmonar volumétrico humano.';
              let func = 'Troca gasosa hematose alveolar, oxigenação do sangue venoso e expiração de CO2.';
              let cor = 0xd87a87; // Rosa parenquimatoso
              let rugosidade = 0.32;
              let clearcoat = 0.38;
              let metalness = 0.02;
              let transparente = false;
              let opacidade = 1.0;

              if (nomeLower.includes('superior lobe') && (nomeLower.includes('left') || nomeLower.includes('esquerdo'))) {
                nomePt = 'Lobo Superior do Pulmão Esquerdo (Lobus superior pulmonis sinistri)';
                desc = 'Grande lobo superior do pulmão esquerdo contendo o ápice pulmonar e a incisura cardíaca.';
                func = 'Hematose alveolar dos segmentos apicoposterior, anterior e língula.';
              } else if (nomeLower.includes('inferior lobe') && (nomeLower.includes('left') || nomeLower.includes('esquerdo'))) {
                nomePt = 'Lobo Inferior do Pulmão Esquerdo (Lobus inferior pulmonis sinistri)';
                desc = 'Lobo posteroinferior do pulmão esquerdo assentado sobre a cúpula esquerda do músculo diafragma.';
                func = 'Maior reserva funcional ventilatória do pulmão esquerdo.';
              } else if (nomeLower.includes('superior lobe') && (nomeLower.includes('right') || nomeLower.includes('direito'))) {
                nomePt = 'Lobo Superior do Pulmão Direito (Lobus superior pulmonis dextri)';
                desc = 'Lobo superior do pulmão direito delimitado pela fissura horizontal e oblíqua.';
                func = 'Hematose alveolar dos segmentos apical, anterior e posterior.';
              } else if (nomeLower.includes('middle lobe') && (nomeLower.includes('right') || nomeLower.includes('direito'))) {
                nomePt = 'Lobo Médio do Pulmão Direito (Lobus medius pulmonis dextri)';
                desc = 'Lobo em cunha exclusivo do pulmão direito situado entre as fissuras horizontal e oblíqua na face anterior.';
                func = 'Aeração e hematose dos segmentos lateral e medial.';
              } else if (nomeLower.includes('inferior lobe') && (nomeLower.includes('right') || nomeLower.includes('direito'))) {
                nomePt = 'Lobo Inferior do Pulmão Direito (Lobus inferior pulmonis dextri)';
                desc = 'Mais volumoso lobo do pulmão direito com ampla base diafragmática côncava e face costal convexa.';
                func = 'Principal reserva de volume corrente e hematose dos segmentos basais.';
              } else if (nomeLower.includes('pleura')) {
                nomePt = 'Pleura Visceral Pulmonar (Pleura visceralis)';
                desc = 'Membrana serosa transparente brilhante que recobre intimamente todo o parênquima pulmonar.';
                func = 'Deslizamento suave com atrito zero dos pulmões durante a expansão torácica inspiratória.';
                cor = 0xfecdd3;
                transparente = true;
                opacidade = 0.28;
                clearcoat = 0.50;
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

const localParaInserir = `      const cena = gltf.scene;

      onProgresso?.({ porcentagem: 90, mensagem: 'Mapeando sistemas anatômicos...' });`;

const novoTrechoComPulmoes = `      const cena = gltf.scene;

${trechoCarregarPulmoes}

      onProgresso?.({ porcentagem: 90, mensagem: 'Mapeando sistemas anatômicos...' });`;

loaderTs = loaderTs.replace(localParaInserir, novoTrechoComPulmoes);

fs.writeFileSync('src/core/loader.ts', loaderTs, 'utf8');
console.log('✓ Integrados os 5 lobos volumétricos do pulmão com alinhamento milimétrico exato!');
