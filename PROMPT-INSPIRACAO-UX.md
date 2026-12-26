# PROMPT 2 (use DEPOIS do PROMPT-AGENTE.md): melhorar a experiência, inspirada em um atlas público

Quero melhorar a aparência e o uso do nosso atlas 3D de anatomia, tomando como INSPIRAÇÃO um atlas público (human-body-atlas.web.app). Isto é só referência de funcionalidades e de aparência. REGRAS:

## 0. LIMITES (leia primeiro)
- NÃO copie código, shaders, textos, ícones nem arquivos desse projeto: o repositório dele não declara licença. Implemente tudo do ZERO, com o nosso código.
- NÃO use as peças reconstruídas dele (os 5 lobos pulmonares "RECON" e a medula "RECON-SC"): são trabalho autoral dele, sem licença declarada. Usamos os nossos próprios pulmões (Z-Anatomy, CC BY-SA) e a medula do pacote de complementos.
- NÃO altere as partes já aprovadas: GLBs dos sistemas, `manifesto.json`, `orgaos.json`, linhas azuis e vermelhas das articulações. Se achar algo errado nelas, só me avise.
- Faça backup antes (commit em uma branch nova, ou cópia da pasta).
- Todo texto da interface em PORTUGUÊS DO BRASIL, com acentos corretos. Os nomes técnicos de nós no GLB continuam sem acento e em minúsculas, e não devem ser traduzidos nos arquivos.

## 1. O QUE OBSERVEI NELE E QUERO IMPLEMENTAR (do nosso jeito)
1. Painel "Camadas": um controle de opacidade (0 a 100%) por sistema (pele, músculos, esqueleto, vasos, órgãos, encéfalo e nervos), mais um modo "raio-X" (todos os sistemas translúcidos).
2. Coração com batimento: o coração pulsa (sístole e diástole) com um controle de frequência cardíaca (bpm). O pulso é uma animação suave de escala nas peças do coração (paredes, átrios, ventrículos e valvas), sem deformar a geometria nem mudar o arquivo.
3. Fluxo sanguíneo: botão "Animação do fluxo" com pulsos visíveis percorrendo artérias (vermelho, oxigenado) e veias (azul, retorno), sincronizados ao bpm. Use a convenção artéria = fluxo positivo e veia = fluxo negativo para decidir o sentido.
4. Zoom: aproximar em direção ao ponteiro do mouse (não ao centro da tela), com limites mínimo e máximo para a câmera não atravessar o modelo; arrastar para girar; botão direito ou dois dedos para mover; botões "Resetar vista" e "Girar automaticamente".
5. Seleção: ao passar o mouse, mostrar o nome em PT-BR; ao clicar, aproximar a câmera e abrir um painel com nome em português, nome em inglês e código anatômico, quando existir. Botões "Isolar seleção", "Mostrar tudo" e "Rótulos".
6. Busca: campo de busca por qualquer estrutura (pt-BR e en), que leva até a peça.
7. Alternância Masculino/Feminino: usa o modo "Reprodutor feminino" do PROMPT-AGENTE.md.
8. Qualidade do render: seletor "Baixa/Média/Alta" que ajusta sombras, antialiasing e resolução.

## 2. A APARÊNCIA (o que fez o dele parecer bom)
Os GLBs dele têm só cores simples e rugosidade 0,5 sem texturas. Quase tudo que se vê vem do RENDERIZADOR. Portanto, melhore o nosso renderizador sem alterar os arquivos GLB:
- Iluminação: luz principal + luz de preenchimento + luz de contorno (rim light) + mapa de ambiente (HDRI leve ou luz hemisférica). Fundo escuro em degradê.
- Normais suaves em todas as malhas (smooth shading) e `MeshStandardMaterial` ou `MeshPhysicalMaterial`.
- Órgãos: leve brilho especular úmido (rugosidade baixa, ~0,35 a 0,5; clearcoat ~0,2 em fígado, pulmão e intestino), efeito de dispersão sob a pele falso com fresnel suave, e oclusão de ambiente (SSAO) discreta para dar profundidade entre as alças intestinais e os lobos hepáticos.
- Músculos: estrias suaves seguindo a direção da fibra (use a direção principal de cada malha; se não houver atributo, calcule pelo eixo mais longo da caixa delimitadora) e tendões em cor clara. Se for custoso, faça só um normal map procedural leve.
- Paleta de partida (sRGB aprox., ajustar a gosto): fígado vermelho-escuro (0,42; 0,10; 0,08), coração (0,55; 0,10; 0,10), pulmão (0,82; 0,55; 0,52), intestino (0,85; 0,60; 0,52), estômago (0,80; 0,50; 0,45), baço (0,38; 0,10; 0,15), rim (0,48; 0,14; 0,10), vesícula biliar verde (0,30; 0,45; 0,20), osso (0,89; 0,84; 0,74), artéria (0,72; 0,06; 0,07), veia (0,14; 0,24; 0,58), nervo amarelo (0,93; 0,80; 0,38), encéfalo rosado (0,86; 0,68; 0,64).
- Pele e cabelo continuam OPCIONAIS e desligados por padrão (carga leve).
- Desempenho: não pode ficar mais lento. Use as instâncias e o lazy loading que já existem, e reduza a qualidade automaticamente se o quadro por segundo cair abaixo de 30.

## 3. O QUE NÃO FAZER
- Não troque os nossos GLBs pelos dele.
- Não adicione modos "Kids", "Dance" ou "Quiz" agora.
- Não traduza nós do GLB; traduza só os textos da interface.

## 4. RELATÓRIO
Liste o que foi implementado (por item do tópico 1), o que não deu para fazer e por quê, e o que pode ter piorado o desempenho (com números de quadros por segundo antes e depois). Rode `npm run build` e os scripts de validação já existentes.
