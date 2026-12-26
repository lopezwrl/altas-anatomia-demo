# Créditos, Atribuição e Licenças (Atlas de Anatomia 3D)

Estes arquivos e modelos são **adaptações** de bases de dados abertas. Mantenha estes créditos no aplicativo e no repositório.

---

## 1. BodyParts3D (`corpo-humano/*.glb`)

**BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International.**

- **Licença do banco:** https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html
- **Dados:** https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html
- **Termos da licença:** https://creativecommons.org/licenses/by/4.0/
- **Publicação:** Mitsuhashi et al. (2009), BodyParts3D: 3D structure database for anatomical concepts. https://doi.org/10.1093/nar/gkn613
- **Anatomia de referência:** adulto masculino, baseada em ressonância magnética (TARO) e ilustrações anatômicas. Inclui os 10 segmentos hepáticos nativos (`FJ2816`, `FJ2818` a `FJ2824`, `FJ1858`, `FJ2409`) e vesícula biliar (`FJ2817`).

**Adaptações feitas neste pacote:**
Rotação de 90° removida; milímetros convertidos para metros; pés colocados em y = 0; peças separadas por 15 sistemas; nomes de nó padronizados (FJ####) com dados anatômicos em `extras`; um material por sistema; compressão Draco com quantização; classificação dos ventrículos cerebrais corrigida para sistema nervoso; tradução em português dos nomes dos sistemas respiratório e digestório. Nenhuma peça foi removida ou fundida (2.234 peças preservadas).

---

## 2. Nomes em inglês, conceitos FMA e agrupamento por sistema

Vêm do arquivo `public/models/atlas.json` do projeto **human-atlas** (https://github.com/ashemag/human-atlas), que reproduz os nomes e relações do BodyParts3D e acrescenta o agrupamento por sistema. Licença MIT:

```text
MIT License
Copyright (c) 2026 ashemag
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software...
```

---

## 3. Z-Anatomy (`respiratorio-pulmoes/*`, `complementos/*`, `complementos-2/*` e `nervos/*`)

**Z-Anatomy – CC BY-SA 4.0**

- **Website / Repositório:** https://github.com/Z-Anatomy/Models-of-human-anatomy
- **Licença:** Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0, https://creativecommons.org/licenses/by-sa/4.0/)
- **Obras derivadas:** Devem manter a mesma licença e atribuir o crédito.
- **Estruturas utilizadas:**
  1. `respiratorio-pulmoes/*`: 35 peças (5 lobos pulmonares separados, pleura, traqueia e árvore brônquica alinhados ao corpo).
  2. `complementos/*`: 23 peças anatômicas complementares do Z-Anatomy (colo sigmoide, glândulas parótidas principais e acessórias, omentos maior e menor, mesocolo e meso-apêndice, glândula tireoide e 4 paratireoides, medula espinhal em 3 partes e 6 ossículos do ouvido médio).
  3. `complementos-2/linfatico-orelha.glb`: 162 peças (154 grupos de linfonodos regionais e 8 peças da orelha: cóclea, vestíbulo, membrana timpânica e tuba auditiva).
  4. `nervos/*`: 182 peças em 4 arquivos GLB (`nervo_vago.glb` [2], `plexo_braquial.glb` [104], `plexo_lombossacral.glb` [70], `ouvido-nervos.glb` [6]).
- **Aviso sobre licenças dos ossículos e orelha interna:** Os ossículos do ouvido (`martelo_esq`, `martelo_dir`, `bigorna_esq`, `bigorna_dir`, `estribo_esq`, `estribo_dir`) e estruturas da orelha interna precisam de conferência detalhada de licença antes de uso comercial.

---

## 4. Human Reference Atlas / NIH 3D (`ceco` e `reprodutor-feminino/*`)

- **Human Reference Atlas (via NIH 3D) – CC BY 4.0:**
  - `ceco` (`complementos/complementos-z-anatomy.glb`): *Human Reference Atlas, Large Intestine Male (SBU_M), via NIH 3D, CC BY 4.0* (encaixado ao colo do projeto por escala e translação, erro médio ~18 mm).
- **Human Reference Atlas 3D Reference Object Library (Visible Human Female), via NIH 3D, CC BY 4.0:**
  - `reprodutor-feminino/reprodutor-feminino.glb` (11 peças): útero (`utero`), colo do útero (`colo_do_utero`), vagina (`vagina`), tubas uterinas (`tuba_uterina_esq`, `tuba_uterina_dir`), ovários (`ovario_esq`, `ovario_dir`), glândulas mamárias (`glandula_mamaria_esq`, `glandula_mamaria_dir`) e ductos lactíferos (`ductos_lactiferos_esq`, `ductos_lactiferos_dir`).

---

## 5. Estruturas Não Disponíveis nos Pacotes Atuais

As seguintes 9 estruturas anatômicas **não estão disponíveis** nos modelos do acervo e **não possuem geometria sintética aproximada** (preservando o rigor científico sem aproximações falsas):
1. **Nervo frênico** (o plexo braquial inclui raízes C3-C5, mas não o ramo frênico isolado descendente)
2. **Ducto torácico e cisterna do quilo** (154 grupos de linfonodos estão integrados; ductos coletores principais não)
3. **Canal anal** (ceco e cólon sigmoide integrados; canal anal ausente na base anatômica)
4. **Pericárdio** (miocárdio, 4 câmaras e grandes vasos presentes; saco pericárdico fibroso/seroso ausente)
5. **Cordas tendíneas** (valvas cardíacas presentes, porém sem resolução para cordas tendíneas isoladas)
6. **Canais semicirculares da orelha** (cóclea, vestíbulo, tímpano e tuba auditiva presentes; anéis dos canais semicirculares ausentes)
7. **Clitóris e pequenos/grandes lábios** (vagina, útero, tubas, ovários e mamas presentes; vulva externa ausente)
8. **Ligamentos do aparelho reprodutor feminino** (ligamento largo, redondo e suspensor do ovário ausentes)
9. **Pleuras parietal e visceral como malhas destacadas** (os pulmões possuem contorno pleural e 5 lobos anatômicos, mas sem dois folhetos separados)

---

## 6. Bibliotecas de Código Aberto

- **Three.js:** Biblioteca 3D para WebGL — [Licença MIT](https://github.com/mrdoob/three.js/blob/dev/LICENSE)
- **Google Draco:** Descompressão geométrica de malhas 3D — [Licença Apache 2.0](https://github.com/google/draco/blob/master/LICENSE)
- **Vite:** Ferramenta de build e dev server — [Licença MIT](https://github.com/vitejs/vite/blob/main/LICENSE)
- **TypeScript:** Tipagem estática — [Licença Apache 2.0](https://github.com/microsoft/TypeScript/blob/main/LICENSE.txt)

---

## 7. Aviso Médico Legal (Disclaimer)

> **Material educacional.** Não serve para diagnóstico nem para planejamento clínico ou cirúrgico.
