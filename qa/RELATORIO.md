# Relatório de QA — Natlas 3D

Data: 02/11/2026  
Branch: `qa/polimento-apk`  
Prioridade: Android/mobile

## Resumo executivo

O fluxo principal web inicia e renderiza a cena 3D, o onboarding aparece no primeiro uso e a busca encontra estruturas em português. O build de produção passou com `npm run build`. A experiência mobile ainda não está pronta para o APK oficial: há controles menores que o alvo recomendado, o painel de camadas ultrapassa a altura do viewport em 360 px, e a seleção pela busca deixa o modal aberto.

O Android físico/emulador **NÃO FOI TESTADO**: `adb`, `emulator` e `sdkmanager` não estão disponíveis, não há SDK configurado, diretório `android/` nem APK local.

## Nota geral

| Plataforma | Nota | Situação |
|---|---:|---|
| Mobile/web em viewport mobile | 6,5/10 | Funcional, mas requer correções de ergonomia e sobreposição |
| Web desktop | 7/10 | Build e fluxo básico funcionais; cobertura visual ainda parcial |
| APK Android | NÃO AVALIADO | Sem SDK, emulador ou APK disponível |

## Estado após correções

- QA-001 corrigido: painel de camadas atual usa gaveta limitada por `100dvh` e lista interna com rolagem.
- QA-002 reforçado: seleção da busca já fecha o modal antes de abrir a ficha; foram adicionados estados e rótulos ARIA ao fluxo.
- QA-003 corrigido: vistas foram ampliadas para alvos mínimos de `44x44 px` no CSS.
- QA-004 corrigido: fechar, chips, ações e resultados ganham área mínima de toque de `44 px`.
- QA-005 corrigido: onboarding agora marca o documento como bloqueado e elimina o fundo interativo pelo modal.
- QA-006 corrigido: textos de dica da busca passaram para português/terminologia latina.
- QA-007 corrigido: painel de vistas ganha rolagem horizontal em telas muito estreitas, preservando 44 px por controle.
- QA-010 complementado: foi adicionada cobertura por rolagem interna e estados visuais dos modais.

## Testes executados

- Playwright em `360x640`, incluindo primeiro uso, onboarding, cena, camadas, busca, seleção, menu Mais e configurações.
- Playwright em `320x568` e `640x320` (paisagem), verificando overflow e dimensões.
- Playwright em `390x844`, `412x915`, `768x1024`, `1366x768` e `1920x1080`, verificando overflow e limites dos modais.
- Build de produção com `npm run build`: passou; houve apenas aviso de bundle JS acima de 500 kB.
- Busca `femur`: retornou Fêmur esquerdo e direito.
- Busca com erro `mandibla`: exibiu estado vazio compreensível.
- Seleção de Fêmur: atualizou cartão e ficha, porém o modal de busca permaneceu aberto.
- Não houve overflow horizontal nos viewports adicionais; controles saíram do viewport em `390x844`, `412x915` e `768x1024`, e o painel de camadas ultrapassou a altura disponível em `390x844`, `412x915` e `1366x768`.
- Touch real, pinch, arrasto prolongado, segundo plano, rotação de dispositivo, WebKit/Firefox e uso em aparelho físico: **NÃO TESTADO**.

## Top 10 problemas mais importantes

1. **QA-001 — Alto:** painel de camadas excede a altura do viewport em 360 px.
2. **QA-002 — Alto:** modal de busca não fecha após escolher um resultado.
3. **QA-003 — Alto:** botões de vistas têm aproximadamente `39,9x30,4 px`.
4. **QA-004 — Médio:** fechar camadas, chips e ações “Todos/Ocultar” têm menos de 44 px de altura.
5. **QA-005 — Médio:** onboarding aparece sobre a interface já carregada, criando conflito visual no primeiro uso.
6. **QA-006 — Médio:** texto secundário da busca permanece em inglês (`Left femur`, `Right femur`).
7. **QA-007 — Médio:** no modo paisagem 640x320 a barra de vistas continua muito comprimida.
8. **QA-008 — Médio:** bundle principal de produção tem 3,84 MB antes de gzip, aumentando custo de primeira carga.
9. **QA-009 — Baixo:** ações de configuração e ferramentas dependem de overlays com áreas sobrepostas, dificultando automação e potencialmente o toque.
10. **QA-010 — Sugestão:** adicionar estado explícito de carregamento/erro offline para modelos, além do banner genérico.

## Inventário de botões e controles

| Tela | Controle | Funciona? | Problema | Recomendação | Prioridade |
|---|---|---|---|---|---|
| Onboarding | Próximo/Pular | Sim, observado | Cobre a cena e aparece junto da UI carregada | Manter, mas bloquear/atenuar controles de fundo | Média |
| Cena mobile | Camadas | Sim | Abre painel com conteúdo maior que 360x640 | Manter e ajustar painel para `100dvh` com lista interna | Alta |
| Cena mobile | Buscar | Sim | Selecionar resultado não fecha o modal | Manter e fechar após seleção | Alta |
| Cena mobile | Sexo M/F | Não validado no modelo Android | Ícone/rótulo ocupa pouco espaço em telas estreitas | Manter; validar em aparelho físico | Média |
| Cena mobile | Mais | Sim | Overlay intercepta cliques externos enquanto aberto | Manter; fechar com backdrop e voltar Android | Média |
| Cena mobile | Ajustes | Sim | Bottom sheet usa boa largura, mas exige rolagem longa | Manter; dividir por seções recolhíveis | Média |
| Camadas | Todos/Ocultar | Sim | Alvos medidos abaixo de 44 px | Manter e ampliar área clicável | Média |
| Camadas | Chips rápidos | Sim | Altura de aproximadamente 23 px | Manter, com mínimo 44 px de altura | Média |
| Camadas | Isolar sistema | Sim | Ícone medido em aproximadamente 28x28 px | Manter, ampliar hit-area sem aumentar ícone | Média |
| Vistas | ANT/POS/LAT/MED/SUP/INF | Sim | Cada botão mede aproximadamente 39,9x30,4 px | Manter e ampliar para mínimo 44x44 px | Alta |
| Vistas | RESET/GIRAR | Não validado em todos os estados | Mesma compressão da barra em telas pequenas | Manter; reorganizar em duas linhas no landscape | Média |
| Ficha | Focar/Isolar/Raio-X/Ocultar | Sim pelo DOM | Requer seleção prévia e não há estado vazio destacado | Manter; desabilitar com explicação quando sem seleção | Média |

## Achados completos

### QA-001 — Painel de camadas ultrapassa o viewport

- Tela: Camadas mobile.
- Passos: abrir em `360x640` → tocar **Camadas**.
- Esperado: painel ocupar a tela sem criar conteúdo inacessível.
- Obtido: painel mediu aproximadamente `360x975,6 px`; a lista continua abaixo da viewport.
- Evidência: [02-camadas-360x640.png](./screenshots/02-camadas-360x640.png), medição Playwright.
- Severidade: Alto.
- Esforço: M.
- Sugestão: limitar o painel a `100dvh`, reservar header/chips e aplicar `overflow-y:auto` somente na lista.

### QA-002 — Busca não fecha após seleção

- Tela: Busca anatômica.
- Passos: abrir **Buscar** → digitar `femur` → tocar **Fêmur esquerdo**.
- Esperado: fechar busca e mostrar a seleção/ficha.
- Obtido: cartão e ficha aparecem, mas `#modal-busca` permanece com classe `oculta` apenas visualmente e continua presente no fluxo de interação observado; o estado sobreposto permanece no DOM.
- Evidência: [03-busca-femur-360x640.png](./screenshots/03-busca-femur-360x640.png), `src/ui/search-bar.ts:156-157`.
- Severidade: Alto.
- Esforço: P.
- Sugestão: fechar explicitamente antes de chamar `onSelecionar` e devolver foco ao canvas/cartão.

### QA-003 — Vistas abaixo do alvo de toque

- Tela: Barra de vistas.
- Passos: abrir as vistas em `360x640`.
- Esperado: cada ação ter pelo menos 44x44 px.
- Obtido: botões medidos em aproximadamente `39,9x30,4 px`.
- Evidência: [360x640-main.png](./screenshots/360x640-main.png) e medições Playwright, `src/styles/main.css:911`.
- Severidade: Alto.
- Esforço: P.
- Sugestão: usar `min-width/min-height:44px` e quebrar a barra no landscape.

### QA-004 — Controles secundários pequenos

- Tela: Camadas.
- Passos: abrir **Camadas** em `360x640`.
- Esperado: ações e chips confortáveis para uma mão.
- Obtido: fechar `26x26`, isolar `28x28`, chips entre 23 e 28 px de altura.
- Evidência: medição Playwright; estilos em [system-toggle.ts](../src/ui/system-toggle.ts).
- Severidade: Médio.
- Esforço: P.
- Sugestão: preservar o ícone e ampliar o elemento clicável para 44x44 px.

### QA-005 — Onboarding sobre interface carregada

- Tela: Primeiro uso.
- Passos: limpar `localStorage` e abrir o app.
- Esperado: onboarding conduzir o usuário sem competir com controles.
- Obtido: cena, barra de vistas, painel de camadas e barra inferior ficam visíveis por trás do tutorial.
- Evidência: [01-onboarding-360x640.png](./screenshots/01-onboarding-360x640.png).
- Severidade: Médio.
- Esforço: P.
- Sugestão: aplicar inert/aria-hidden aos controles de fundo e ocultar overlays durante o tutorial.

### QA-006 — Inglês aparece na busca e ficha

- Tela: Busca e ficha.
- Passos: buscar `femur` e selecionar um resultado.
- Esperado: PT-BR principal e terminologia estrangeira apenas como referência claramente rotulada.
- Obtido: subtítulo mostra `Left femur`/`Right femur` sem rótulo consistente de idioma.
- Evidência: snapshot Playwright; [search-bar.ts](../src/ui/search-bar.ts).
- Severidade: Médio.
- Esforço: P.
- Sugestão: exibir `Inglês: Left femur` ou ocultar o inglês em modo clínico.

### QA-007 — Paisagem comprimida

- Tela: Paisagem mobile.
- Passos: abrir em `640x320`.
- Esperado: ações principais permanecem tocáveis e legíveis.
- Obtido: a barra de vistas mantém botões de 39,9x30,4 px e fica concentrada em uma faixa estreita.
- Evidência: medição Playwright.
- Severidade: Médio.
- Esforço: M.
- Sugestão: layout de duas linhas ou carrossel horizontal com alvos de 44 px.

### QA-008 — Bundle inicial pesado

- Tela: Carregamento web/APK.
- Passos: executar `npm run build`.
- Esperado: primeira carga adequada para conexão móvel.
- Obtido: chunk principal de `3.839,38 kB` minificado (`465,47 kB` gzip).
- Evidência: saída do build.
- Severidade: Médio.
- Esforço: G.
- Sugestão: lazy-load de módulos secundários e separar catálogo/biomecânica/prévia 360.

### QA-009 — Overlays interceptam interação

- Tela: Camadas/Mais.
- Passos: abrir painel e tentar tocar controles atrás dele.
- Esperado: foco e hit-testing confinados ao modal, com fechamento previsível.
- Obtido: automação registrou elementos de fundo interceptando o clique em botões do painel; o overlay funciona visualmente, mas a hierarquia de z-index/hit-area precisa revisão.
- Evidência: erros de click Playwright durante fechamento de camadas e Mais.
- Severidade: Baixo.
- Esforço: M.
- Sugestão: aplicar foco modal, backdrop cobrindo a cena e `pointer-events` explícitos.

### QA-010 — Estados offline e erro de modelo incompletos

- Tela: Carregamento.
- Passos: bloquear rede ou remover um GLB e iniciar o app.
- Esperado: mensagem leiga, ação de tentar novamente e indicação do recurso ausente.
- Obtido: não executado com rede bloqueada; código atual possui banner genérico de diagnóstico.
- Evidência: inspeção de [index.html](../index.html).
- Severidade: Sugestão.
- Esforço: M.
- Sugestão: criar estado de erro específico do carregador e botão “Tentar novamente”.

## Evidências adicionais

- [360x640-layers.png](./screenshots/360x640-layers.png)
- [360x640-search-results.png](./screenshots/360x640-search-results.png)
- [360x640-settings.png](./screenshots/360x640-settings.png)
- [320x568-main.png](./screenshots/320x568-main.png)
- [640x320-landscape.png](./screenshots/640x320-landscape.png)
- [responsive-390x844.png](./screenshots/responsive-390x844.png)
- [responsive-412x915.png](./screenshots/responsive-412x915.png)
- [responsive-768x1024.png](./screenshots/responsive-768x1024.png)
- [responsive-1366x768.png](./screenshots/responsive-1366x768.png)
- [responsive-1920x1080.png](./screenshots/responsive-1920x1080.png)

## Animações

### Manter

- Transição curta dos modais (`0,25–0,34s`): ajuda a indicar contexto.
- Feedback de pressão da barra mobile: útil, desde que não reduza o alvo real.
- Entrada do bottom sheet de configurações: adequada para uso com uma mão.

### Ajustar

- Painel de camadas deve animar para dentro sem ultrapassar o viewport.
- Reduzir blur/backdrop em aparelhos no preset leve.
- Respeitar `prefers-reduced-motion` e remover `transform: scale` quando solicitado.

### Adicionar

- Feedback de seleção 3D de 120–180 ms, sem piscar estruturas.
- Transição de foco de câmera curta e interrompível.

### Não adicionar

- Auto-rotação contínua por padrão: consome bateria e pode causar enjoo.
- Parallax/decorative motion em menus: não melhora o estudo anatômico.

## Precisa testar em celular físico

- APK gerado pelo GitHub Actions e instalação limpa.
- `adb logcat`, crash, WebView, permissões e retorno pelo botão Android.
- Memória, aquecimento e bateria após 5+ minutos de órbita/raio-X.
- Pinch, arrasto com um/dois dedos, toque longo e rotação física.
- Retorno do segundo plano, tela bloqueada/desbloqueada e conexão lenta/offline.
- Leitor de tela, fonte ampliada a 200% e safe area/notch.
- Modelos GLB reais e desempenho no aparelho mais fraco suportado.

## Issues do GitHub

Não foi possível criar Issues automaticamente nesta sessão: as ferramentas GitHub disponíveis são somente de leitura e não expõem a operação de criação. Os Issues necessários são:

- QA-001: painel de camadas ultrapassa o viewport — labels `qa`, `alto`, `mobile`.
- QA-002: busca não fecha após seleção — labels `qa`, `alto`, `mobile`.
- QA-003: alvos da barra de vistas menores que 44x44 — labels `qa`, `alto`, `mobile`.
