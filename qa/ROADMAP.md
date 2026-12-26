# Roadmap de polimento do APK

## Bloqueia o APK oficial

1. Corrigir o tamanho/rolagem do painel de camadas em telas de 320–360 px.
2. Corrigir o fechamento da busca após selecionar uma estrutura.
3. Ampliar todos os alvos de toque da barra de vistas para pelo menos 44x44 px.
4. Validar o fluxo em Android físico/emulador com APK real, incluindo logs e rotação.
5. Confirmar modelos GLB binários e carregamento offline no artefato do Actions.

## Rápido e de grande efeito

1. Ampliar chips, fechar e isolar no painel de camadas sem aumentar os ícones.
2. Impedir interação com overlays de fundo durante onboarding e modais.
3. Rotular ou ocultar nomes em inglês na ficha em modo clínico.
4. Melhorar estados de erro do carregador com tentativa novamente.

## Pode esperar

1. Code-splitting de catálogo, biomecânica e prévia 360.
2. Otimização avançada de shaders e memória.
3. Testes automatizados de acessibilidade e navegadores WebKit/Firefox.
4. Refinamento de animações e transições respeitando redução de movimento.

## Processo sugerido

- Um commit pequeno por correção na branch `qa/polimento-apk`.
- Rodar `npm run build` após cada grupo coerente.
- Atualizar `CHANGELOG.md` e versionamento somente quando houver correção aprovada para novo APK.
- Abrir PR com evidências antes/depois e aguardar validação física antes do merge.

## Estado em 02/11/2026

- Correções móveis QA-001, QA-003, QA-004, QA-005 e QA-006 aplicadas na branch `qa/polimento-apk`.
- QA-002 já tinha fechamento no fluxo de seleção; reforçado com estados ARIA, sem mudança de navegação.
- Recomendado validar os ajustes em `320x568`, `360x640`, `390x844`, `412x915` e `640x320` antes de gerar novo APK.
