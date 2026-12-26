# Atribuição e licenças

Estes arquivos são **adaptações** de dados abertos. Mantenha este crédito no app (tela de créditos) e no repositório.

## BodyParts3D (corpo-humano/*.glb)

BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International.

- Licença do banco: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html
- Dados: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html
- Termos da licença: https://creativecommons.org/licenses/by/4.0/
- Publicação: Mitsuhashi et al. (2009), BodyParts3D: 3D structure database for anatomical concepts. https://doi.org/10.1093/nar/gkn613
- Anatomia de referência: adulto masculino, baseada em ressonância magnética (TARO) e ilustrações anatômicas. Não representa todas as variações humanas.

**Adaptações feitas neste pacote:** rotação de 90° removida; milímetros convertidos para metros; pés colocados em y = 0; peças separadas por sistema; nomes de nó padronizados (FJ####) com dados anatômicos em `extras`; um material por sistema; compressão Draco com quantização (posição 14 bits, normal 10 bits); classificação dos 5 ventrículos cerebrais corrigida para sistema nervoso; tradução em português dos nomes dos sistemas respiratório e digestório. Nenhuma peça foi removida ou fundida.

## Nomes em inglês, conceitos FMA e agrupamento por sistema

Vêm do arquivo `public/models/atlas.json` do projeto **human-atlas** (https://github.com/ashemag/human-atlas), que reproduz os nomes e relações do BodyParts3D e acrescenta o agrupamento por sistema. Licença do projeto (MIT):

```
MIT License

Copyright (c) 2026 ashemag

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Z-Anatomy (respiratorio-pulmoes/*)

Os lobos pulmonares, a pleura, a traqueia e os brônquios vêm do Z-Anatomy (https://github.com/Z-Anatomy/Models-of-human-anatomy), licença **CC BY-SA 4.0** (https://creativecommons.org/licenses/by-sa/4.0/). Derivados devem manter a mesma licença e dar crédito. O README do Z-Anatomy informa que algumas peças de outros arquivos do projeto (por exemplo, orelha interna e rim) têm licença não comercial; confira antes de publicar ou vender um app.

**Adaptações:** transformações de cada peça incorporadas aos vértices, nomes padronizados, materiais por tipo, compressão Draco, tradução em português.

## Aviso

Material educacional. Não serve para diagnóstico nem para planejamento clínico ou cirúrgico.
