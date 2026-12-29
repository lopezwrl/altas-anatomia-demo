# Naltas 3D — Atlas de Anatomia Humana Interativo

[![Build APK](https://github.com/lopezwrl/altas-anatomia/actions/workflows/build-apk.yml/badge.svg)](https://github.com/lopezwrl/altas-anatomia/actions/workflows/build-apk.yml)
[![Tests](https://img.shields.io/badge/Tests-37%20passed%20(100%25)-brightgreen.svg)](tests/)
[![Three.js](https://img.shields.io/badge/Three.js-0.160.0-blue.svg)](https://threejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue.svg)](https://www.typescriptlang.org/)
[![Capacitor](https://img.shields.io/badge/Capacitor-Android%208.6-3880ff.svg)](https://capacitorjs.com/)
[![Anatomy SBA](https://img.shields.io/badge/Terminologia-SBA%20%2F%20FMA-success.svg)](https://www.sba.org.br/)

Aplicação 3D de alta performance e rigor científico para estudo de anatomia humana em **Web** e **Android (APK Nativo)**, desenvolvida com **Three.js**, **TypeScript**, **Vite** e **Capacitor**.

O atlas conta com **2.234 malhas anatômicas base em 15 sistemas normalizados**, complementadas por 24 estruturas profundas, sistema reprodutor feminino/masculino completo, 35 lobos e árvore brônquica, 182 nervos periféricos e 162 grupos de linfonodos e ouvido, catalogadas em **Português (PT-BR)** segundo a **Terminologia Anatômica Oficial da Sociedade Brasileira de Anatomia (SBA)** e com códigos ontológicos **FMA (Foundational Model of Anatomy)**.

---

## 🌟 Principais Recursos e Funcionalidades

### 1. 🧬 Modelo Anatômico 3D Real (PBR & Geometria Pura)
- **Zero modelos procedurais**: Modelos 100% geométricos em formato GLB com compressão Draco.
- **Materiais PBR Realistas**:
  - **Esqueleto**: Marfim ósseo e cartilagens translúcidas.
  - **Músculos**: Vermelho carmim biológico com brilho de fáscia.
  - **Cardiovascular**: Artérias vermelho vivo e veias azul cirúrgico com suporte a simulação de fluxo hemodinâmico.
  - **Vísceras e Órgãos**: Pulmões rosados, fígado com cápsula de Glisson, trato gastrointestinal com acabamento peritoneal úmido e rins seccionáveis.
- **Iluminação Médica em 4 Pontos**: Key Light, Fill Light fria para fossas anatômicas, Rim Light para contorno da silhueta 360° e Hemisphere Light.

### 2. 📱 Ergonomia Móvel Avançada (Desenvolvido para Celular)
- **Zoom com Uma Mão (*Double-Tap & Drag* vertical)**: Dois toques rápidos mantendo o polegar no segundo para aproximar ou afastar suavemente, sem precisar de duas mãos ou gesto de pinça.
- **Menu de Proximidade e Resolução de Ambiguidade**: Ao tocar em regiões densas (ossos do carpo/tarso, forames da base do crânio ou vasos finos), surge um menu com chips das estruturas vizinhas para seleção precisa imediata.
- **Modo Canhoto / Destro (*Handedness Toggle*)**: Configuração instantânea nos Ajustes que espelha os botões flutuantes para a borda oposta, garantindo alcance natural do polegar sem cobrir o modelo 3D.
- **Ajuste de Tamanho de Fonte na Ficha Médica `[ A- | A+ ]`**: Controle de escala do texto na gaveta anatômica para leitura confortável de origens, inserções e inervações.
- **🔊 Síntese de Voz e Pronúncia Médica (TTS)**: Botão de áudio na ficha que pronuncia em voz alta a nomenclatura oficial em Português e Latim (*ex: Músculo Esternocleidomastoídeo*, *Forame Lacerado*).
- **📳 Feedback Háptico Tátil**: Microvibração física sutil (12ms) no Android ao tocar e selecionar qualquer osso, músculo ou órgão.

### 3. ⚡ Alto Desempenho e Estabilidade Térmica (60 FPS & Zero GC)
- **Raycasting Multi-Probe com Vetor Estático**: Busca inteligente de toque com 4 sondas cardinais sem alocações no heap (`new THREE.Vector2`), eliminando pausas de *Garbage Collection*.
- **Descarte em $O(1)$ por Bounding Boxes**: O Three.js testa as caixas delimitadoras pré-calculadas antes de calcular milhares de triângulos na CPU.
- **Controle Inteligente de Resolução (DPR Clamping)**: Resolução mobile travada em 1.35x por padrão para processar ~45% menos pixels sem perda de nitidez, evitando aquecimento de bateria.
- **Code-Splitting no Vite**: Separação do Three.js em chunk independente (`three-*.js`), acelerando a descompressão e o carregamento inicial.
- **Renderização Sob Demanda**: O loop 3D entra em suspensão inteligente quando a cena está estática, economizando bateria.

### 4. 🗂️ Sistemas Anatômicos e Camadas Filtráveis
Os 15 sistemas normalizados podem ser inspecionados individualmente ou sobrepostos:

| Sistema | Peças Base | Descrição Científica |
| :--- | :---: | :--- |
| **Esquelético** | 296 | Esqueleto axial, apendicular e cartilagens costais |
| **Muscular** | 402 | Músculos superficiais, profundos e aponeuroses |
| **Arterial** | 639 | Ramos da aorta, carótidas, circulação coronária e periférica |
| **Venoso** | 404 | Veias cavas, sistema porta-hepático e plexos venosos |
| **Nervoso** | 144 | Encéfalo, medula espinhal e nervos cranianos/periféricos |
| **Respiratório** | 119 | Nariz, laringe, traqueia, brônquios e 5 lobos pulmonares |
| **Digestório** | 97 | Trato gastrointestinal, 10 segmentos de Couinaud e pâncreas |
| **Cardíaco** | 18 | Paredes miocárdicas, cavidades atriais/ventriculares e valvas |
| **Sensorial** | 45 | Órbitas, globos oculares e ossículos auditivos |
| **Conjuntivo** | 40 | Fáscias, discos intervertebrais e ligamentos capsulares |
| **Reprodutor** | 12 | Órgãos pélvicos com alternância Masculino / Feminino |
| **Urinário** | 6 | Rins, ureteres, bexiga urinária e uretra |
| **Tegumentar** | 5 | Pele e anexos cutâneos |
| **Endócrino** | 4 | Tireoide, paratireoides, hipófise e suprarrenais |
| **Linfático** | 3 | Linfonodos regionais e vasos coletores |
| **Complementos** | 414 | Pulmões segmentados, nervos periféricos e nós linfáticos |

### 5. 🔄 Navegação 360°, Visões Anatômicas e Responsividade
- **Barra de Visões Cardinais**:
  - `ANT`: Vista Anterior (Frente)
  - `POS`: Vista Posterior (Costas)
  - `LAT`: Vista Lateral Direita
  - `MED`: Vista Medial / Lateral Esquerda
  - `SUP`: Vista Superior (Topo da cabeça)
  - `INF`: Vista Inferior (Planta dos pés)
  - `GIRAR 360°`: Rotação orbital automática contínua
- **Responsividade Universal**:
  - **Telas Ultraestreitas ($\le 360\text{px}$)**: Adaptação de fontes e corte elíptico automático no card de identificação.
  - **Modo Paisagem (*Landscape*)**: Compactação da coluna vertical de botões para alturas $\le 500\text{px}$ e proteção de área segura contra câmeras entalhadas (`safe-area-inset-left/right`).
  - **Tablets e Desktops ($\ge 769\text{px}$)**: Transição fluida para barra superior clínica e gaveta lateral de 380px com hover instantâneo em PT-BR.

---

## 📁 Estrutura do Projeto

```
altas-anatomia/
├── android/                   # Projeto nativo Android (Capacitor)
├── assets/                    # Assets estáticos e áudios
├── data/                      # Dicionários JSON oficiais (SBA / FMA)
│   ├── bones_pt.json          # 674 estruturas ósseas
│   ├── muscles_pt.json        # 407 estruturas musculares
│   ├── vascular_pt.json       # 1.050 vasos sanguíneos e coração
│   ├── organs_pt.json         # 212 vísceras e órgãos
│   └── manifesto.json         # Mapeamento dos 15 sistemas base
├── public/
│   ├── draco/                 # Decodificadores WebAssembly Draco
│   └── models/                # Modelos 3D GLB normalizados
├── src/
│   ├── anatomy/               # Dicionário e mecanismos de busca
│   ├── core/                  # Câmera, Picking, Cena, Visibilidade e Háptica
│   │   ├── camera.ts          # Controles 360° e zoom com uma mão
│   │   ├── haptics.ts         # Feedback háptico tátil mobile
│   │   ├── modelos.ts         # Gerenciamento de GLBs e Bounding Boxes
│   │   ├── picking.ts         # Raycasting otimizado e menu de proximidade
│   │   ├── scene.ts           # Cena Three.js e controle de DPR
│   │   └── visibility.ts      # Isolamento e histórico de visibilidade
│   ├── styles/                # Tokens CSS e layout responsivo
│   ├── ui/                    # Gaveta médica, barras de toque, ajustes e busca
│   └── main.ts                # Orquestrador do aplicativo
├── tests/                     # 37 testes automatizados (Vitest + Happy-DOM)
│   ├── heavy-stress-system.test.ts  # Testes de estresse (1.000 cliques/500 zooms)
│   ├── stress-drawer-and-buttons.test.ts # 516 ciclos de gaveta e botões
│   └── settings.test.ts       # Presets gráficos e persistência
├── package.json
└── vite.config.ts
```

---

## 🚀 Como Executar o Projeto

### Pré-requisitos
- [Node.js](https://nodejs.org/) versão 18 ou superior
- [Git](https://git-scm.com/) e [Git LFS](https://git-lfs.com/) para modelos 3D volumosos

### 1. Clonar o Repositório
```bash
git clone https://github.com/lopezwrl/altas-anatomia.git
cd altas-anatomia
git lfs pull
```

### 2. Instalar Dependências
```bash
npm install
```

### 3. Executar o Servidor de Desenvolvimento
```bash
npm run dev
```
Acesse `http://localhost:5173` no navegador (ou pelo IP local no celular conectado à mesma rede Wi-Fi).

### 4. Executar os Testes Automatizados e de Estresse
```bash
npm test
```
Executa os **37 testes automatizados** em 6 suítes (unitários, estresse contínuo, ergonomia e raycasting).

### 5. Validar a Integridade das 2.234 Peças Anatômicas
```bash
npm run validar-modelos
npm run validar-complementos
```

### 6. Compilar para Produção Web e Sincronizar com Android
```bash
npm run build
npx cap sync android
```
Os arquivos otimizados serão gerados na pasta `dist/` e sincronizados para `android/app/src/main/assets/public/`.

---

## 📱 Compilação do APK Android (GitHub Actions)

A compilação do APK nativo é realizada de forma automatizada via **GitHub Actions** em cada push na branch `main`:

1. Faça o commit e push para o repositório no GitHub.
2. Acesse a aba **Actions** em: `https://github.com/lopezwrl/altas-anatomia/actions`.
3. Selecione a última execução do workflow **Build APK**.
4. Ao término do job, faça o download do arquivo `app-debug.apk` na seção **Artifacts** e instale no seu celular Android.

---

## 📚 Referências Científicas e Ontológicas

- **BodyParts3D / Anatomography**: Database Center for Life Science (DBCLS), Japão.
- **FMA (Foundational Model of Anatomy)**: Structural Informatics Group, University of Washington.
- **Terminologia Anatômica Oficial**: Sociedade Brasileira de Anatomia (SBA) / Federative International Programme on Anatomical Terminologies (FIPAT / IFAA).

---

## 📄 Licença

Distribuído sob licença aberta com suporte aos créditos dos projetos ontológicos originais.
