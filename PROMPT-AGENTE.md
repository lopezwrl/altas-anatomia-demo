# PROMPT PARA O AGENTE (copie tudo abaixo e cole no AntiGravity)

Extraí na raiz do projeto (mesma pasta do `package.json`) um pacote com arquivos já nas pastas finais. Faça a integração na ordem abaixo e NÃO altere o que já está pronto.

## ETAPA 0. BACKUP (OBRIGATÓRIA, ANTES DE QUALQUER MUDANÇA)
1. Rode `git status`. Se for repositório git: `git add -A`, `git commit -m "backup antes de integrar complementos e pulmões alinhados"` e `git checkout -b integracao-complementos`.
2. Se NÃO for git: copie o projeto inteiro, EXCETO `node_modules` e `dist`, para uma pasta irmã `backup_antes_complementos`.
3. Atenção: a extração do pacote pode ter SOBRESCRITO os dois arquivos de `public/models/respiratorio-pulmoes/`. Se o git mostrar essa mudança, o commit de backup deve conter o ORIGINAL. Se o backup foi feito depois da extração e o original se perdeu, me avise antes de continuar.
4. Informe o método de backup usado. Só continue depois disso.

## ETAPA 1. CONFERIR OS ARQUIVOS (já devem estar nos lugares finais)
- `public/models/complementos/complementos-z-anatomy.glb` (24 peças; é o que o app carrega)
- `data/manifesto-complementos.json`
- `modelos-normalizados/complementos/` (cópia dos dois arquivos acima)
- `public/models/respiratorio-pulmoes/respiratorio-pulmoes.glb` e `manifesto.json` (VERSÃO NOVA, ALINHADA ao corpo)
- `modelos-normalizados/respiratorio-pulmoes/` (cópia dos dois acima)
Se faltar algum, PARE e me avise. Não recrie arquivos. Não edite `dist`.

## ETAPA 2. PULMÕES ALINHADOS (substituição)
A traqueia do arquivo antigo estava 9,55 cm atrás (Z) e 1,05 cm abaixo (Y) da traqueia do corpo (medido por você: FJ2541 vs `trachea`). O arquivo novo tem as mesmas 35 peças, os mesmos ids e as mesmas cores, com TODAS as peças deslocadas juntas em (+0,0001; +0,0105; +0,0956) m. A hierarquia (`respiratorio-hierarquia.json`) continua válida, não mude.
1. Procure no código QUALQUER compensação de posição, escala ou rotação aplicada aos pulmões para esconder esse desvio (ex.: `position.z +=`, `translate`, offset em `modelos.ts` ou `carregarPulmoes()`). Liste o que achar. Se existir, REMOVA só essa compensação, senão os pulmões ficam deslocados para a frente. Se não achar nada, siga em frente.
2. Procure outras cópias do `manifesto.json` dos pulmões (35 peças) em `data/` ou em outro lugar e atualize para a versão nova (`limites_m` mudaram). NÃO toque no `data/manifesto.json` principal de 2.234 peças.
3. Confirme na tela: a traqueia dos pulmões coincide com a traqueia do corpo; os pulmões ficam DENTRO da caixa torácica, atrás do esterno, com o ápice na altura da primeira costela; a árvore brônquica está dentro dos lobos; os 5 lobos ainda são selecionáveis individualmente.

## ETAPA 3. COMPLEMENTOS (24 peças novas)
- `public/models/complementos/complementos-z-anatomy.glb` e `data/manifesto-complementos.json`. O `id` do manifesto é EXATAMENTE o nome do nó no GLB. Localize sempre pelo `id`. Unidades em metros, Y para cima, frente +Z, direito do paciente em −X. As peças JÁ estão alinhadas ao corpo. NÃO aplique offset, escala nem rotação.
- IMPORTANTE: o FÍGADO JÁ EXISTE no projeto, dividido em segmentos, vindo do BodyParts3D: lobo caudado FJ2816 e segmentos hepatovenosos FJ2818, FJ2819, FJ2820, FJ2821, FJ2822, FJ2823, FJ2824, FJ1858, FJ2409. Garanta que todos aparecem no cartão/aba do fígado, selecionáveis e com opacidade individual. NÃO adicione outro fígado.
- Grupos:
  - `digestorio`: `colo_sigmoide`, `ceco`, `glandula_parotida_esq`, `glandula_parotida_dir`, `parotida_acessoria_esq`, `parotida_acessoria_dir`
  - `peritoneo_omento`: `omento_maior`, `omento_menor`, `mesocolo`, `meso_apendice`
  - `endocrino`: `glandula_tireoide`, `paratireoide_sup_esq`, `paratireoide_sup_dir`, `paratireoide_inf_esq`, `paratireoide_inf_dir`
  - `ossiculos_ouvido`: `martelo_esq`, `martelo_dir`, `bigorna_esq`, `bigorna_dir`, `estribo_esq`, `estribo_dir`
  - `medula_espinhal`: `medula_subst_branca`, `medula_corno_ant`, `medula_corno_post` (baixa resolução; é esperado)
- O `ceco` vem do Human Reference Atlas (colo masculino) e foi encaixado ao colo do projeto por escala e translação, com erro médio de ~18 mm. É aproximação; não corrija, só me avise se visualmente atravessar outra estrutura.
- Código: (1) em `src/core/modelos.ts` adicione carga sob demanda (lazy) com cache e indexação por `id`, usando o GLTFLoader + DRACOLoader já configurados; (2) leia o manifesto SEPARADO, NÃO mescle no `manifesto.json` nem mude a contagem de 2.234; (3) use `nome_pt` na interface, sem selo "EN"; (4) em `src/ui/catalog.ts`: omentos, mesocolo, meso-apêndice, colo sigmoide e ceco → Abdome, digestório; parótidas → Cabeça e pescoço, digestório; tireoide e paratireoides → Cabeça e pescoço, endócrino; ossículos → Cabeça e pescoço, órgãos dos sentidos; medula espinhal → sistema nervoso (tronco); (5) todas as peças funcionam com selecionar, ocultar, isolar e opacidade (CLONE o material antes de mudar opacidade); (6) `CREDITS.md`: "Z-Anatomy – CC BY-SA 4.0" e "Human Reference Atlas (via NIH 3D) – CC BY 4.0"; os ossículos precisam de conferência de licença antes de uso comercial.

## ETAPA 3-B. REPRODUTOR FEMININO (11 peças)
Arquivos: `public/models/reprodutor-feminino/reprodutor-feminino.glb` e `data/manifesto-reprodutor-feminino.json`. Fonte: Human Reference Atlas / NIH 3D (Visible Human Female), CC BY 4.0. Mesmo padrão e mesmos cuidados dos complementos: lazy loading, indexação por `id`, transformações identidade, NÃO aplique offset.
- `utero` (`utero`, `colo_do_utero`), `vagina`, `tubas` (`tuba_uterina_esq`, `tuba_uterina_dir`), `ovarios` (`ovario_esq`, `ovario_dir`), `mama` (`glandula_mamaria_esq`, `glandula_mamaria_dir`, `ductos_lactiferos_esq`, `ductos_lactiferos_dir`).
- Crie uma alternância "Reprodutor feminino". Ao ativar: MOSTRE estas 11 peças e OCULTE as peças masculinas listadas em `ocultar_no_modo_feminino` do manifesto (FJ3132 a FJ3143). Ao desativar, restaure tudo. Não apague nem altere as peças masculinas, só controle a visibilidade.
- LIMITAÇÃO CONHECIDA: o corpo base é masculino. O útero, as tubas e os ovários ficam livres da bexiga e do reto. O colo do útero (~28%) e a vagina (~44%) ainda têm parte do volume dentro do reto masculino. NÃO mova nem deforme as peças; mostre um aviso discreto no painel de informação do modo feminino e me relate o que você vê.
- Use a tela de informação para avisar que as mamas aparecem no tórax e que a pelve feminina foi encaixada em um corpo masculino.
- `CREDITS.md`: "Human Reference Atlas 3D Reference Object Library (Visible Human Female), via NIH 3D, CC BY 4.0".

## ETAPA 3-C. LINFONODOS E OUVIDO (162 peças)
Arquivos: `public/models/complementos-2/linfatico-orelha.glb` (carregado pelo app) e `data/manifesto-linfatico-orelha.json`. Fonte: Z-Anatomy (CC BY-SA 4.0). Mesmo padrão dos outros pacotes: lazy loading, indexação por `id` (= nome do nó no GLB), transformações identidade, NÃO aplique offset, escala nem rotação. As peças já foram encaixadas ao corpo (mediana de ~4 mm no tronco; pode chegar a alguns cm nos membros).
- Grupo `linfatico` (154 peças): cadeias de linfonodos como GRUPOS (uma malha por grupo, não gânglios individuais): cervicais, jugulares, axilares, infraclaviculares, intercostais, mediastinais, traqueobrônquicos, celíacos, mesentéricos, ilíacos, inguinais, poplíteos e outros. Lado esquerdo/direito está no campo `lado` do manifesto.
- Grupo `orelha` (8 peças): `cochlea_l`, `cochlea_r`, `vestibule_l`, `vestibule_r`, `tympanic_membrane_l`, `tympanic_membrane_r`, `auditory_tube_l`, `auditory_tube_r`.
- Interface: crie uma aba/sistema "Sistema linfático" com os grupos de linfonodos organizados por região (cabeça e pescoço, tórax, abdome, pelve, membro superior, membro inferior), usando o `nome_pt` do manifesto. O sistema linfático atual do projeto tem só 3 peças (baço, timo e outra); mantenha-as e some os linfonodos novos. Cóclea, vestíbulo, tímpano e tuba auditiva entram em Cabeça e pescoço, órgãos dos sentidos (ouvido), junto com os ossículos.
- LIMITAÇÕES: os canais semicirculares NÃO existem como peças separadas neste arquivo. O ducto torácico NÃO existe. A cóclea e o vestíbulo podem ter licença não comercial (parte do ouvido interno do Z-Anatomy vem de outra fonte): registre no relatório que precisam de conferência antes de uso comercial.
- Todos os `nome_pt` já estão preenchidos. Se algum estiver estranho, não mude: me avise.
- `CREDITS.md`: "Z-Anatomy – CC BY-SA 4.0".

## ETAPA 3-D. NERVOS PERIFÉRICOS DO Z-ANATOMY (182 peças) + QUAL ARQUIVO É QUAL
O usuário baixou vários arquivos. Aqui está o que cada um é e o que fazer com ele. Os arquivos que você DEVE usar já estão alinhados ao corpo e nas pastas finais.

### A) USAR (já alinhados, em `public/models/nervos/`; dados em `data/manifesto-nervos.json`)
Fonte: Z-Anatomy (extraído dos FBX do app), CC BY-SA 4.0. Unidades em metros, Y para cima, frente +Z, direito do paciente em −X. As peças vinham nas coordenadas do Z-Anatomy (cerca de 9 a 11 cm mais atrás em Z que o corpo BodyParts3D) e JÁ FORAM deslocadas para o referencial do projeto. NÃO aplique offset, escala nem rotação. Nós com transformação identidade, nomes = `id` do manifesto, localizar sempre pelo `id`.
1. `nervo_vago.glb` (2 peças): `vagus_nerve_x_l`, `vagus_nerve_x_r`. Grupo `nervo_vago`. Nervo vago (X). Percorre pescoço, tórax e abdome, ao lado das carótidas e do esôfago.
2. `plexo_braquial.glb` (104 peças). Grupo `plexo_braquial` (22): raízes, troncos superior/médio/inferior, divisões anterior e posterior e fascículo posterior (`roots_of_brachial_plexus_*`, `*_trunk_of_brachial_plexus_*`, `*_division_of_*`, `posterior_cord_of_brachial_plexus_*`). Grupo `nervos_membro_superior` (82): nervos mediano, ulnar, radial, axilar e musculocutâneo e seus ramos (musculares, cutâneos, interósseos, palmares, dorsais e digitais), além de supraescapular, dorsal da escápula, torácico longo, toracodorsal, peitorais e subescapulares. Sufixos `_l` = esquerdo, `_r` = direito.
3. `plexo_lombossacral.glb` (70 peças). Grupo `plexo_lombar` (26): femoral, obturatório, genitofemoral, ílio-hipogástrico, safeno e seus ramos. Grupo `plexo_sacral_e_nervos_da_perna` (44): isquiático (ciático), tibial, fibular comum/profundo/superficial, sural, plantares, glúteo superior, pudendo e cutâneos posteriores da coxa.
4. `ouvido-nervos.glb` (6 peças): `cochlear_nerve_l`, `cochlear_nerve_r`, `vestibular_nerve_l`, `vestibular_nerve_r`, `chorda_tympani_l`, `chorda_tympani_r`. Grupo `ouvido_nervos`. (O `cochlear_nerve_r` chamava-se `cochlear_nerve` no arquivo original.)
Total: 182 peças (2 + 104 + 70 + 6).
- Interface: crie "Sistema nervoso periférico", com subgrupos: Nervo vago; Plexo braquial; Nervos do membro superior; Plexo lombar; Plexo sacral e nervos da perna; Nervos do ouvido. Filtro por lado (esquerdo, direito, ambos). Nervos são finos: aumente a tolerância de seleção (raycaster) e use destaque emissivo ao selecionar. Cor padrão amarela (0,93; 0,80; 0,38).
- `nome_pt` está preenchido em 124 das 182; nas 58 restantes é `null`. Quando for `null`, mostre o nome em inglês (`nome_original`) com o selo "EN". Não invente tradução.
- `CREDITS.md`: "Z-Anatomy – CC BY-SA 4.0 (https://github.com/Z-Anatomy/Models-of-human-anatomy). Derivados devem manter a mesma licença."

### B) NÃO USAR (duplicados; já cobertos por outros pacotes)
- `linfonodos_cadeias.glb` e `linfonodos_cadeias-manifesto.json` (140 peças): duplicado de `public/models/complementos-2/linfatico-orelha.glb` (154 linfonodos, já alinhado e com nomes em português). Não carregue.
- `ouvido.glb` e `ouvido-manifesto.json` (20 peças): cóclea, vestíbulo, tímpano e tuba auditiva já estão em `linfatico-orelha.glb`, e os ossículos em `complementos-z-anatomy.glb`. Só os 6 nervos foram aproveitados (item 4 acima). Não carregue o original.
- Os originais `nervo_vago.glb`, `plexo_braquial.glb`, `plexo_lombossacral.glb` que estejam soltos na raiz do projeto estão NO REFERENCIAL ERRADO (Z-Anatomy). Se existirem, NÃO os use: use somente os de `public/models/nervos/`. Depois de confirmar, remova os soltos da raiz.

### C) NÃO INTEGRAR AGORA (arquivos do NIH 3D; ficam guardados fora do app)
- `Cochlea20semicircular_20canals_NIH3D.glb` (35.750 triângulos, 1 malha, em milímetros): cóclea e canais semicirculares de UM lado, de outra pessoa (MRI). Orientação e lado desconhecidos, precisa de alinhamento manual. NÃO coloque no corpo. Apenas deixe em `modelos-normalizados/pendentes/` e liste como "pendente de alinhamento".
- `inselmuseumperineal_repaired-nih3d.glb` (≈90 MB) e `inselmuseumperineal_repaired_reduced-nih3d.glb` (≈45 MB): escaneamento de uma dissecção do períneo, malha ÚNICA e ruidosa (1,1 milhão e 550 mil triângulos), em milímetros. Não tem estruturas separadas (clitóris, lábios, ligamentos). NÃO carregue no app (pesado e inútil).
- `6-1-2018_pelvis-nih3d.glb` (≈30 MB): escaneamento de pelve, malha única, em milímetros, centrado na origem. NÃO carregue no app.
Mova os três para `modelos-normalizados/pendentes/` (fora de `public/`) para não irem para o build.

### D) SÓ REFERÊNCIA (não copiar para o projeto)
`extrair_fbx.mjs`, `validar_extraidos.mjs`, `lista-objetos-z-anatomy.json`, `resumo.json`, `LEIA-ME.md`: foram gerados na extração. Não execute nem integre. Guarde em `modelos-normalizados/referencia/`.

### E) VALIDAÇÃO DESTE PACOTE (some ao script `validar-complementos`)
(h) os 4 GLBs de `public/models/nervos/` têm 2, 104, 70 e 6 nós; todo `id` de `data/manifesto-nervos.json` existe como nó; transformações identidade;
(i) coerência com o corpo: a caixa de `median_nerve_l` encosta na caixa da artéria braquial esquerda (FJ2219); `sciatic_nerve_l` encosta na artéria poplítea esquerda (FJ2086); `vagus_nerve_x_r` encosta na artéria carótida interna direita (FJ1682); `femoral_nerve_l` encosta na artéria femoral esquerda (FJ2074). "Encosta" = distância entre caixas ≤ 2 cm. Se algum falhar, me diga o valor medido e NÃO mova nada.

## ETAPA 4. REGRA DE PROTEÇÃO (NÃO MEXER NO QUE JÁ ESTÁ CERTO)
- NÃO altere: os 15 GLBs de `public/models/corpo-humano/`, `data/manifesto.json`, `data/orgaos.json`, `data/respiratorio-hierarquia.json`, `dist`, `node_modules`, e as linhas azuis e vermelhas das articulações. Em `data/traducoes-pt.json`, só ADICIONE entradas.
- NÃO altere materiais, cores, opacidade, posição, nem código compartilhado de um jeito que mude as partes existentes. Se precisar mexer em função compartilhada, filtre pelo grupo novo.
- Se achar um possível problema em parte já existente, NÃO corrija: avise.

## ETAPA 5. NÃO INVENTE O QUE NÃO EXISTE
Continuam AUSENTES (não existem em nenhum arquivo utilizável): nervo frênico, ducto torácico, cisterna do quilo, canal anal (existem o reto e os esfíncteres externos), pericárdio, cordas tendíneas, canais semicirculares (o arquivo do NIH está pendente de alinhamento, ver 3-D, item C), clitóris, lábios maiores e menores e ligamentos do útero e do ovário (largo, redondo, próprio do ovário), e pleura parietal e visceral separadas. Não crie geometria falsa, não reaproveite outras peças fingindo serem esses itens e não crie cartões vazios. Liste-os como "não disponíveis".
NOTA: a PLEURA existe como a peça `pleura` dentro de `respiratorio-pulmoes.glb` (uma malha única, translúcida). Garanta que aparece e pode ser ligada e desligada.

## ETAPA 6. VALIDAÇÃO
1. Crie `scripts/validar-complementos.mjs` e o script `validar-complementos` no `package.json`. NÃO altere `validar-modelos.mjs` nem o número 2.234. O novo script confere: (a) o GLB tem 24 nós e todo `id` do manifesto existe como nó; (b) transformações dos nós são identidade; (c) `limites_m` dentro do corpo (X ±0,35; Y 0 a 1,75; Z −0,10 a 0,25); (d) o `ceco` fica a menos de 3 cm da junção ileocecal do corpo, e as 9 peças hepáticas do BodyParts3D (FJ2816, FJ2818 a FJ2824, FJ1858, FJ2409) existem no manifesto principal; (g) `linfatico-orelha.glb` tem 162 nós e todos os ids do manifesto existem; (f) o reprodutor feminino tem 11 nós, ids do manifesto presentes, transformações identidade, `ovario_dir` com X negativo e `ovario_esq` com X positivo; (e) a traqueia dos pulmões (`trachea`) tem centro a menos de 5 mm da traqueia do corpo (FJ2541).
2. Rode `npm run validar-modelos` (deve continuar com 2.234 peças e tudo aprovado), `npm run validar-complementos` e `npm run build`. Mostre as saídas.

## ETAPA 7. RELATÓRIO FINAL
Liste em três grupos: "Já estava OK (não alterado)", "Integrado agora" (cada arquivo e trecho alterado) e "Ainda com problema ou não disponível". Inclua: método do backup, se havia compensação de posição nos pulmões (e o que foi removido), contagem de peças carregadas dos complementos (24), do reprodutor feminino (11), de linfonodos e ouvido (162) e de nervos periféricos (182), saídas dos scripts e se algo não aparece na tela (investigue filtro, limite, material e opacidade antes de concluir que a peça não existe).
