# Modelos normalizados do atlas de anatomia

Este pacote foi gerado a partir do seu `corpo-humano.glb` (o original, com 2.234 peças) e do `pulmoes.glb` que já estava no projeto.
Nada foi apagado, fundido ou simplificado: **as 2.234 peças do corpo estão aqui**, cada uma separada, com nome e sistema.

```
modelos-normalizados/
├─ corpo-humano/
│  ├─ esqueletico.glb  muscular.glb  nervoso.glb  arterial.glb  venoso.glb
│  ├─ cardiaco.glb  respiratorio.glb  digestorio.glb  sensorial.glb  conjuntivo.glb
│  ├─ reprodutor.glb  urinario.glb  tegumentar.glb  endocrino.glb  linfatico.glb
│  ├─ manifesto.json     ← todas as peças: nome, sistema, lado, região, órgão, arquivo, limites
│  └─ orgaos.json        ← grupos prontos: Laringe, Faringe, Coração e grandes vasos, Traqueia e brônquios, Aparelho digestório
├─ respiratorio-pulmoes/
│  ├─ respiratorio-pulmoes.glb   ← 5 lobos pulmonares + pleura + traqueia + brônquios (tudo no mesmo lugar)
│  ├─ respiratorio-hierarquia.json  ← árvore em português (Pulmão direito > 3 lobos, Pulmão esquerdo > 2 lobos, ...)
│  └─ manifesto.json
├─ ferramentas/                   ← scripts que geraram tudo (para repetir ou conferir)
├─ ATRIBUICAO.md                  ← créditos e licenças (obrigatório manter)
└─ LEIA-ME.md
```

## O que estava errado no arquivo original (e foi corrigido)

| Problema | O que foi feito |
|---|---|
| O corpo aparecia **deitado** (cada peça tinha uma rotação de 90°) | Rotação removida. Os vértices já estavam com Y para cima. |
| Medidas em **milímetros** | Convertido para **metros** (corpo com 1,73 m). Pés em y = 0. |
| 147 MB em um único arquivo, 6,7 milhões de triângulos | **15 arquivos por sistema**, compressão Draco: **25 MB no total**. Nenhum triângulo removido. |
| Nomes sem significado (`FJ1252`) | Cada peça mantém o nome `FJ####` (estável) e leva os dados anatômicos em `extras` (nome em inglês, sistema, lado, conceito FMA). O `manifesto.json` tem tudo. |
| 2.234 materiais cinza idênticos | 1 material por sistema, com cor própria. |
| Sistema respiratório sem pulmões | O BodyParts3D **não tem pulmões** (só a árvore brônquica). Os lobos vêm do Z-Anatomy, na pasta `respiratorio-pulmoes`. |
| Ventrículos do **cérebro** classificados como "cardíaco" no manifesto de origem | Reclassificados como sistema nervoso (5 peças). |

## Convenções de coordenadas (iguais em todos os arquivos)

- Unidade: **metro**. Eixo **Y para cima**. Frente do corpo em **+Z**. Lado **direito do paciente em −X**. Pés em **y = 0**.
- Todas as peças têm transformação identidade (sem rotação, translação ou escala nos nós). Se carregar todos os 15 arquivos na mesma cena, o corpo monta inteiro, sem deslocar nada.
- O modelo dos pulmões (Z-Anatomy) também tem as transformações "assadas" nos vértices, então lobos e brônquios ficam no mesmo lugar em qualquer visualizador.

## Como carregar (three.js)

```js
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

const draco = new DRACOLoader();
draco.setDecoderPath('/draco/');            // copie node_modules/three/examples/jsm/libs/draco/gltf/ para public/draco/
const loader = new GLTFLoader().setDRACOLoader(draco);

const gltf = await loader.loadAsync('/models/corpo-humano/digestorio.glb');
gltf.scene.traverse((obj) => {
  if (!obj.isMesh) return;
  // dados da peça:
  // obj.name               -> "FJ2564"
  // obj.userData.nome_en   -> "Stomach"
  // obj.userData.sistema   -> "digestive"
  // obj.userData.lado      -> "mediano" | "direito" | "esquerdo"
});
```

**Cuidado conhecido do Three.js:** quando o nome de uma peça tem ponto, espaço ou parênteses (ex.: `Mandible.001`), o `GLTFLoader` troca por outro nome (`Mandible001`) e guarda o original só em `userData.name`. Neste pacote os nomes já são limpos (`FJ2564`, `superior_lobe_of_right_lung`), então esse problema não acontece. Mesmo assim, procure sempre as peças pelo **id do manifesto**.

## Como isolar, ocultar e deixar transparente (cada peça é um Mesh separado)

```js
const porId = new Map();
gltf.scene.traverse((o) => o.isMesh && porId.set(o.name, o));

// isolar o estômago e o duodeno
const alvo = new Set(['FJ2564', 'FJ2573']);
porId.forEach((mesh, id) => (mesh.visible = alvo.has(id)));

// transparência numa peça (clone o material para não afetar as outras)
const m = porId.get('FJ2564');
m.material = m.material.clone();
m.material.transparent = true;
m.material.opacity = 0.35;
m.material.depthWrite = false;
```

Para ver um órgão inteiro, use `orgaos.json`: ele lista os ids de cada grupo (Laringe, Faringe, Coração e grandes vasos, Traqueia e brônquios, Aparelho digestório). Como as peças de um mesmo órgão ficam em arquivos de sistemas diferentes (por exemplo, a laringe tem cartilagens no esquelético, músculos no muscular e ligamentos no conjuntivo), carregue os arquivos necessários e filtre pelos ids.

## O que o manifesto traz por peça

`id`, `nome_en`, `nome_pt` (preenchido para **respiratório e digestório**; nos demais sistemas está `null` e a interface deve mostrar o nome em inglês), `sistema`, `sistema_pt`, `conceito_fma`, `lado`, `regiao` (cabeça e pescoço, tórax, abdome, pelve, membros inferiores, membro superior direito/esquerdo), `orgaos`, `arquivo`, `triangulos`, `limites_m`.
Quando o BodyParts3D divide um conceito em várias peças (por exemplo, os ramos da árvore brônquica), o manifesto marca `parte` e `partes_do_conceito`.

## O que existe e o que NÃO existe nos arquivos (conferido nas 2.234 peças)

| Sistema | Peças | Observação |
|---|---:|---|
| Esquelético | 296 | ossos, cartilagens, discos e dentes |
| Muscular | 402 | músculos individuais (direito e esquerdo) |
| Nervoso | 144 | inclui cérebro, nervos cranianos e ventrículos cerebrais |
| Arterial / Venoso | 639 / 404 | vasos separados por ramo |
| Cardíaco | 18 | 4 cavidades, paredes, valvas mitral, tricúspide, aórtica e pulmonar |
| Respiratório | 119 | traqueia, **brônquios (árvore completa)**, epiglote, cartilagens nasais, constritores da faringe |
| Digestório | 97 | esôfago, estômago, duodeno, jejuno, íleo, apêndice, colos ascendente/transverso/descendente, reto, pâncreas, vesícula, vias biliares, língua, glândulas sublinguais e submandibulares, mesentério |
| Sensorial / Conjuntivo | 45 / 40 | olho, orelha, ligamentos e membranas |
| Reprodutor / Urinário / Endócrino / Linfático / Tegumentar | 12 / 6 / 4 / 3 / 5 | rins, bexiga, adrenais, hipófise, baço, timo, pele |

**Não existe no BodyParts3D 4.0 (então não aparece em nenhum arquivo, não é falha de carregamento):**
- **Pulmões** (parênquima e lobos). Só existe a árvore brônquica. Use a pasta `respiratorio-pulmoes`.
- **Fígado**: só o lobo caudado e as vias biliares.
- **Ceco**, **colo sigmoide** e **canal anal** (existem só o apêndice, a junção ileocecal, os vasos sigmoides e o esfíncter anal externo).
- **Glândula parótida**, **peritônio** e **omento**.
- **Pregas vocais como estrutura de mucosa** (existem os ligamentos vocais e os músculos da laringe).
- **Cordas tendíneas**, **pericárdio** e átrios com aurículas separadas (a parede dos dois ventrículos é uma peça única, "Wall of ventricle").
- **Texturas e cores realistas**: o modelo é de superfícies sem textura. A cor vem do material por sistema.

Se você precisar de fígado, pulmões completos ou um coração com ventrículos separados, esses vêm de outro modelo. O `coracao.glb` do Z-Anatomy que já está no seu projeto tem átrios e ventrículos separados.

## Sobre o arquivo `corpo-humano-organizado.glb` (e o `corpo-humano_1.glb`, que é idêntico a ele)

Não use esse arquivo como base. Comparei peça por peça com o original:
- Ele **perdeu 148 peças**: 100 da árvore brônquica (viraram uma única malha fundida, `Trachea_Bronchi`, que não dá para selecionar por partes), 37 vasos segmentares dos pulmões (17 artérias e 20 veias), o **tronco pulmonar**, 3 cúspides da valva pulmonar, pele, cabelo, sobrancelha, lábio, pelos pubianos, orelha externa e o disco intervertebral do áxis.
- Ele **ganhou 5 lobos pulmonares** (são os lobos do Z-Anatomy, reposicionados no corpo) e agrupamentos por região (cabeça e pescoço, tórax, abdome, pelve, membros).
- O sistema digestório e a laringe estão completos nele, assim como no original.

Os agrupamentos por região foram aproveitados: estão no campo `regiao` do manifesto, inclusive para as 148 peças que o arquivo organizado perdeu (nessas, a região foi estimada pela vizinhança).

## Licenças (resumo, veja `ATRIBUICAO.md`)

- BodyParts3D: CC BY 4.0. Exige o crédito do `ATRIBUICAO.md`.
- Z-Anatomy (pulmões): CC BY-SA 4.0. Exige crédito e que derivados compartilhem a mesma licença. Pode haver peças do Z-Anatomy com licença não comercial; confira antes de publicar ou vender o app.
