# Histórico de Alterações e Integrações (Changelog)

## [2.2.5] - 2026-11-02

### Filtros anatômicos e isolamento mobile
- Corrigida a visibilidade independente dos sistemas: cada switch agora mostra apenas os sistemas ligados pelo usuário.
- Presets de camadas passam a aplicar combinações completas em uma única operação, sem manter sistemas extras do estado anterior.
- Ações de isolamento mostram somente o sistema solicitado e deixam o usuário restaurar a seleção explicitamente.
- Atualizado o build Android para versionName 2.2.5 e versionCode 6.

## [2.2.4] - 2026-11-02

### Isolamento, nitidez e anatomia móvel
- Corrigido o isolamento por sistema para usar apenas as malhas do sistema solicitado, inclusive sistemas de arquivos compartilhados.
- Aumentada a nitidez máxima de WebGL em celular de 1.0 para 2.0 de pixel ratio, com modo automático por desempenho.
- O seletor anatômico móvel passou a mostrar “Masculino” ou “Feminino” por extenso.
- Removidos controles móveis duplicados de conteúdo, visita 360°, sexo nos ajustes e ações flutuantes.
- Permitido zoom do navegador para respeitar ampliacao do sistema sem limitar a acessibilidade.
- Adicionado teste de troca entre conjuntos isolados.

## [2.2.3] - 2026-11-02

### Isolamento e filtros 3D
- Corrigido o isolamento para manter o estado anterior das camadas e restaurá-lo ao alternar filtros.
- O painel de camadas fecha ao escolher uma ação de isolamento.
- As ações “Todos visíveis” e “Nenhum sistema” agora encerram corretamente o estado isolado.
- Alvos de toque dos switches ampliados para 48 px em telas móveis.
- Adicionada cobertura automatizada para isolamento e restauração de visibilidade.

## [2.2.2] - 2026-11-02

### Mobile, acessibilidade e identidade visual
- Corrigido o nome da marca para `Natlas 3D`.
- Emojis substituídos por um componente SVG reutilizável e acessível.
- Alvos móveis de toque padronizados para 48 px.
- Busca recebeu bloqueio de foco com retorno do foco ao fechar.
- Erros de carregamento passaram a mostrar ação clara de tentativa novamente.
- Adicionada primeira suíte Vitest para normalização da busca.
- Dependências de produção auditadas sem vulnerabilidades conhecidas.

## [2.2.1] - 2026-11-02

### Mobile e preparacao do APK
- Painel de camadas limitado a viewport com rolagem interna.
- Controles principais ampliados para alvos de toque de 44 px.
- Modais e onboarding com ARIA, bloqueio de fundo e suporte a reducao de movimento.
- Textos da busca padronizados em portugues.
- Versao Android configurada para `versionName 2.2.1` e `versionCode 3`.

## Correções de QA - 2026-11-02

### Mobile e acessibilidade
- Painel de camadas limitado à altura segura da viewport, com rolagem interna e gaveta bottom sheet em telas compactas.
- Alvos de toque mínimos ampliados para controles de vistas, fechar, chips e resultados de busca.
- Busca padronizada em português, com rótulos ARIA para modal, seleção e estados vazios.
- Onboarding marcado como modal bloqueante, com controles de fundo protegidos enquanto aberto.
- Preferência de redução de movimento aplicada a animações, transições e rolagem.

## [2.2.0] - 2026-10-30

### Animações de Entrada e Fluidez Visual
- **Transição Spring no Modal de Filtros e Painéis**:
  - Implementação de curva de aceleração natural `cubic-bezier(0.16, 1, 0.3, 1)` com escala `0.93 -> 1.0` e deslocamento vertical `24px -> 0px`.
  - Backdrop com desfoque dinâmico ultra-suave (`backdrop-filter: blur(14px)`).
- **Entrada Escalonada (Staggered Animation) das Camadas**:
  - Animação sequencial `@keyframes filtroItemEntrada` para cada linha de sistema no modal de filtros com delays progressivos calculados.
- **Transições Fluídas no Catálogo e Cartões**:
  - Deslize suave de entrada da tela de catálogo (`transform: translateY(20px -> 0px)`).
  - Animação de entrada dos cartões volumétricos 3D (`@keyframes cartaoEntrada`) com elevação tátil interativa ao passar o mouse ou tocar.

### Layout Rígido Anti-Sobreposição nos Filtros
- **Blindagem Completa de Elementos**:
  - Miniatura 3D com container fixo de 48px × 48px (`flex-shrink: 0`).
  - Textos de título e descrição com `min-width: 0`, `overflow: hidden` e `text-overflow: ellipsis`, impedindo deslocamento ou sobreposição de controles em telas compactas.
  - Alinhamento horizontal estrito no grupo de ações (`.filtro-acoes-item`): botão `[ ⊙ Isolar ]` e switch estilo iOS perfeitamente separados e contidos.
  - Z-indexes normalizados para impedir que modais ou botões colidam com a toolbar ou drawer lateral.

### Otimização de Performance e Interação 3D
- **Aceleração por GPU**: uso de `will-change: transform, opacity` e `transform: translate3d(0, 0, 0)` em todos os modais e listas.
- **Picking e Desseleção Inteligente**:
  - Registro global de `pointerup` na janela (`window`), prevenindo eventos de clique perdidos ao soltar o toque/cursor.
  - Tolerância de clique ampliada para 20px e 750ms para excelente usabilidade em telas sensíveis ao toque e touchpads.
  - Ao isolar uma peça e tocá-la (destaque azul), o primeiro toque no espaço vazio desmarca a seleção azul e fecha o painel informativo para permitir examinar a textura anatômica natural sem sair do isolamento.
  - O segundo toque no espaço vazio restaura a cena anatômica completa.


## [2.1.0] - 2026-10-29

### Interface e Experiência do Usuário (UI/UX)
- **Eliminação completa das "bolinhas"** no Catálogo e no Painel de Filtros.
- **Biblioteca de Ilustrações Anatômicas Volumétricas 3D (`src/ui/illustrations.ts`)**:
  - Renderização vetorial com shading médico PBR, profundidade, gradientes clínicos e oclusão de ambiente.
  - Cobre os 15 sistemas anatômicos e as principais estruturas/órgãos funcionais (coração, pulmões, fígado, tireoide, etc.).
- **Catálogo de Estruturas Clínicas (`TelaCatalogo` / `src/ui/catalog.ts`)**:
  - Novos cartões clínicos com 70% de área visual dedicada à prévia 3D da estrutura.
  - Abas superiores por região corporal com silhuetas anatômicas circulares e anel luminoso ativo conforme a referência oficial (`referencias-interface/01-catalogo-tronco.png`).
  - Filtragem por região do corpo e busca em tempo real com debounce.
- **Painel de Sistemas e Filtros (`PainelFiltroSistemas` / `src/ui/system-toggle.ts`)**:
  - Alinhamento horizontal estrito em Flexbox com `gap: 10px`: botão `[ ⊙ Isolar ]` e switch liga/desliga iOS posicionados lado a lado, sem sobreposições.
  - Miniatura de cada sistema com prévia visual 3D em vez de círculos concêntricos.
  - Switches animados com cores temáticas de cada sistema anatômico.

### Interação 3D, Picking e Isolamento
- **Restauração de Cor Natural ao Isolar**: ao isolar uma peça, o destaque azul cirúrgico é desativado de imediato, revelando a textura marfim/anatômica natural da peça.
- **Clique no Vazio para Sair do Isolamento**: clicar ou tocar no fundo preto sem estruturas desfaz instantaneamente o isolamento e enquadra o corpo completo.
- **Toggle de Seleção**: clicar na mesma peça selecionada desfaz a seleção de forma limpa.
- **Ambiente de Build Limpo**: inclusão de `"noEmit": true` no `tsconfig.json` e remoção de arquivos `.js` gerados acidentalmente na pasta `src/`, garantindo que o Vite carregue sempre o código TypeScript fresco.

### Integração Anatômica e Modelos Normalizados
- **Integração de 31 Peças Complementares (Z-Anatomy, CC BY-SA 4.0)**:
  - Fígado completo com alternância para os 7 segmentos hepáticos funcionais (II a VIII).
  - Colo sigmoide articulado ao cólon descendente e reto.
  - Peritônio e omentos (maior, menor, mesocólon e mesoapêndice).
  - Glândula tireoide em borboleta e as 4 paratireoides.
  - Glândulas parótidas principais e acessórias bilaterais.
  - Cadeia de ossículos da orelha média (martelo, bigorna e estribo).
  - Medula espinhal no canal vertebral.
- **Alinhamento Milimétrico dos Pulmões (5 Lobos)**:
  - Pulmões Z-Anatomy reajustados para alinhamento anatômico com o esqueleto e a traqueia BodyParts3D.
  - Desvio residual reduzido de 9,55 cm para **0,033 mm** (verificação automatizada via script).
- **Preservação Rígida das 2.234 Peças do Modelo Base**:
  - Todos os 15 GLBs originais mantidos intactos com coordenadas, unidades em metros e rotação identidade `[0, 0, 0, 1]`.
  - Scripts `validar-modelos.mjs` e `validar-complementos.mjs` aprovados com 100% de sucesso.


- **Exibição dos Pulmões Integrados ao Sistema Respiratório**:
  - Correção no carregamento do sistema respiratório: os 5 lobos pulmonares Z-Anatomy agora carregam e isolam automaticamente junto com a laringe, traqueia e brônquios.
  - Selecionar 'Pulmões (5 Lobos)' no catálogo agora isola os lobos pulmonares e vias aéreas centrais em conjunto com foco direto da câmera.
