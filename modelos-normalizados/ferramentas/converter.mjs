// ============================================================================
// converter.mjs
// 1) corpo-humano.glb (BodyParts3D, peças FJ####)  ->  um .glb por sistema
//    - remove a rotação de 90° que deixava o corpo deitado
//    - milímetros -> metros, pés no chão (y = 0)
//    - nomes limpos (FJ####) + extras (nome, sistema, lado, conceito FMA)
//    - 1 material por sistema, compressão Draco
// 2) pulmoes.glb (Z-Anatomy) -> respiratorio-pulmoes.glb
//    - "assa" (bake) a transformação de cada peça nos vértices (lobos e brônquios
//      passam a ficar no mesmo sistema de coordenadas)
//    - nomes limpos, 5 lobos separados, brônquios, traqueia e pleura
// ============================================================================

import fs from 'fs';
import path from 'path';
import { NodeIO, Document } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { draco, dedup } from '@gltf-transform/functions';
import draco3d from 'draco3dgltf';

const ENTRADA_CORPO = process.argv[2];
const ENTRADA_PULMOES = process.argv[3];
const ATLAS_JSON = process.argv[4];
const SAIDA = process.argv[5];

fs.mkdirSync(path.join(SAIDA, 'corpo-humano'), { recursive: true });
fs.mkdirSync(path.join(SAIDA, 'respiratorio-pulmoes'), { recursive: true });

const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({
    'draco3d.decoder': await draco3d.createDecoderModule(),
    'draco3d.encoder': await draco3d.createEncoderModule(),
  });

const arred = (v, n = 4) => Math.round(v * 10 ** n) / 10 ** n;

// ---------------------------------------------------------------------------
// Dados auxiliares
// ---------------------------------------------------------------------------
const SISTEMAS = {
  skeletal: { arquivo: 'esqueletico', pt: 'Sistema esquelético', cor: '#e9dfcf' },
  muscular: { arquivo: 'muscular', pt: 'Sistema muscular', cor: '#b8453f' },
  nervous: { arquivo: 'nervoso', pt: 'Sistema nervoso', cor: '#f2d45c' },
  arterial: { arquivo: 'arterial', pt: 'Sistema arterial', cor: '#d12c2c' },
  venous: { arquivo: 'venoso', pt: 'Sistema venoso', cor: '#2f5fd0' },
  cardiac: { arquivo: 'cardiaco', pt: 'Coração (paredes, cavidades e válvulas)', cor: '#a8323a' },
  respiratory: { arquivo: 'respiratorio', pt: 'Sistema respiratório (vias aéreas)', cor: '#e8a0a8' },
  digestive: { arquivo: 'digestorio', pt: 'Sistema digestório', cor: '#d9a066' },
  sensory: { arquivo: 'sensorial', pt: 'Órgãos dos sentidos', cor: '#8fb3c9' },
  connective: { arquivo: 'conjuntivo', pt: 'Tecido conjuntivo e ligamentos', cor: '#cfd6c9' },
  reproductive: { arquivo: 'reprodutor', pt: 'Sistema reprodutor', cor: '#d58fb0' },
  urinary: { arquivo: 'urinario', pt: 'Sistema urinário', cor: '#c9a24f' },
  integumentary: { arquivo: 'tegumentar', pt: 'Sistema tegumentar (pele)', cor: '#e6b9a0' },
  endocrine: { arquivo: 'endocrino', pt: 'Sistema endócrino', cor: '#b57edc' },
  lymphatic: { arquivo: 'linfatico', pt: 'Sistema linfático', cor: '#7fcf9c' },
};

// Tradução (português) dos nomes dos sistemas respiratório e digestório
const BASE_RESP = {
  'anterior basal segmental bronchial tree': 'Árvore bronquial segmentar basal anterior',
  'anterior segmental bronchial tree': 'Árvore bronquial segmentar anterior',
  'apical segmental bronchial tree': 'Árvore bronquial segmentar apical',
  'lateral basal segmental bronchial tree': 'Árvore bronquial segmentar basal lateral',
  'medial basal segmental bronchial tree': 'Árvore bronquial segmentar basal medial',
  'posterior basal segmental bronchial tree': 'Árvore bronquial segmentar basal posterior',
  'posterior segmental bronchial tree': 'Árvore bronquial segmentar posterior',
  'superior segmental bronchial tree': 'Árvore bronquial segmentar superior',
  'main bronchus': 'Brônquio principal',
  'main bronchus proper': 'Brônquio principal (parte própria)',
  'inferior nasal concha': 'Concha nasal inferior',
  'lateral nasal cartilage': 'Cartilagem nasal lateral',
  'inferior pharyngeal constrictor': 'Músculo constritor inferior da faringe',
  'middle pharyngeal constrictor': 'Músculo constritor médio da faringe',
  'superior pharyngeal constrictor': 'Músculo constritor superior da faringe',
  palatopharyngeus: 'Músculo palatofaríngeo',
  salpingopharyngeus: 'Músculo salpingofaríngeo',
  stylopharyngeus: 'Músculo estilofaríngeo',
};
const SEM_LADO_RESP = {
  epiglottis: 'Epiglote',
  trachea: 'Traqueia',
  'septal nasal cartilage': 'Cartilagem do septo nasal',
  'inferior lingular bronchial tree': 'Árvore bronquial lingular inferior (pulmão esquerdo)',
  'superior lingular bronchial tree': 'Árvore bronquial lingular superior (pulmão esquerdo)',
  'lateral segmental bronchial tree': 'Árvore bronquial segmentar lateral (lobo médio, pulmão direito)',
  'medial segmental bronchial tree': 'Árvore bronquial segmentar medial (lobo médio, pulmão direito)',
};
const SEM_LADO_DIG = {
  'anterior inferior tributary of right hepatic biliary tree': 'Tributária anteroinferior da árvore biliar hepática direita',
  'anterior superior tributary of right hepatic biliary tree': 'Tributária anterossuperior da árvore biliar hepática direita',
  appendix: 'Apêndice vermiforme',
  'ascending colon': 'Colo ascendente',
  'caudate lobe of liver': 'Lobo caudado do fígado',
  'caudate lobe tributary of left hepatic biliary tree': 'Tributária do lobo caudado da árvore biliar hepática esquerda',
  'common hepatic duct': 'Ducto hepático comum',
  'cystic duct': 'Ducto cístico',
  'descending colon': 'Colo descendente',
  'distal part of ileum': 'Íleo (parte distal)',
  'middle part of ileum': 'Íleo (parte média)',
  'proximal part of ileum': 'Íleo (parte proximal)',
  'distal part of jejunum': 'Jejuno (parte distal)',
  'middle part of jejunum': 'Jejuno (parte média)',
  'proximal part of jejunum': 'Jejuno (parte proximal)',
  duodenum: 'Duodeno',
  esophagus: 'Esôfago',
  gallbladder: 'Vesícula biliar',
  'ileocecal junction': 'Junção ileocecal',
  'lateral inferior tributary of left hepatic biliary tree': 'Tributária lateral inferior da árvore biliar hepática esquerda',
  'lateral superior tributary of left hepatic biliary tree': 'Tributária lateral superior da árvore biliar hepática esquerda',
  'left duct of caudate lobe of liver': 'Ducto esquerdo do lobo caudado do fígado',
  'left hepatic duct': 'Ducto hepático esquerdo',
  'left sublingual gland': 'Glândula sublingual esquerda',
  'right sublingual gland': 'Glândula sublingual direita',
  'left submandibular gland': 'Glândula submandibular esquerda',
  'right submandibular gland': 'Glândula submandibular direita',
  'medial inferior tributary of left hepatic biliary tree': 'Tributária medial inferior da árvore biliar hepática esquerda',
  'medial superior tributary of left hepatic biliary tree': 'Tributária medial superior da árvore biliar hepática esquerda',
  'mesentery of small intestine': 'Mesentério do intestino delgado',
  mesoappendix: 'Mesoapêndice',
  pancreas: 'Pâncreas',
  'pancreatic duct': 'Ducto pancreático',
  'pancreatic duct tree': 'Árvore dos ductos pancreáticos',
  'parenchyma of pancreas': 'Parênquima do pâncreas',
  'posterior inferior tributary of right hepatic biliary tree': 'Tributária posteroinferior da árvore biliar hepática direita',
  'posterior superior tributary of right hepatic biliary tree': 'Tributária posterossuperior da árvore biliar hepática direita',
  rectum: 'Reto',
  'right hepatic duct': 'Ducto hepático direito',
  stomach: 'Estômago',
  'taenia libera': 'Tênia livre',
  'taenia mesocolica': 'Tênia mesocólica',
  'taenia omentalis': 'Tênia omental',
  tongue: 'Língua',
  'transverse colon': 'Colo transverso',
  'transverse mesocolon': 'Mesocolo transverso',
};

function traduzir(nomeEn, sistema) {
  const chave = nomeEn.toLowerCase().trim();
  if (sistema === 'digestive') return SEM_LADO_DIG[chave] || null;
  if (sistema === 'respiratory') {
    if (SEM_LADO_RESP[chave]) return SEM_LADO_RESP[chave];
    const m = chave.match(/^(left|right) (.+)$/);
    if (m && BASE_RESP[m[2]]) {
      const lado = m[1] === 'left' ? 'esquerdo' : 'direito';
      const base = BASE_RESP[m[2]];
      if (/^Árvore bronquial/.test(base)) return `${base} do pulmão ${lado}`;
      const fem = /^(Concha|Cartilagem)/.test(base);
      return `${base} ${m[1] === 'left' ? (fem ? 'esquerda' : 'esquerdo') : fem ? 'direita' : 'direito'}`;
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Auxiliares de documento
// ---------------------------------------------------------------------------
function novoDocumento(titulo) {
  const doc = new Document();
  doc.createBuffer();
  doc.getRoot().getAsset().generator = 'atlas-anatomia/converter.mjs';
  doc.getRoot().getAsset().copyright = 'BodyParts3D, © The Database Center for Life Science, CC BY 4.0 (adaptado)';
  const cena = doc.createScene(titulo);
  return { doc, cena, buffer: doc.getRoot().listBuffers()[0] };
}

function hexParaLinear(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return c.map((v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
}

function criarMaterial(doc, nome, hex, opcoes = {}) {
  const mat = doc
    .createMaterial(nome)
    .setBaseColorFactor([...hexParaLinear(hex), opcoes.alfa ?? 1])
    .setRoughnessFactor(opcoes.rugosidade ?? 0.55)
    .setMetallicFactor(0)
    .setDoubleSided(!!opcoes.doubleSided);
  if (opcoes.alfa !== undefined && opcoes.alfa < 1) mat.setAlphaMode('BLEND');
  return mat;
}

function adicionarPeca(ctx, nome, posicoes, normais, indices, material, extras) {
  const { doc, cena, buffer } = ctx;
  const aPos = doc.createAccessor().setType('VEC3').setArray(posicoes).setBuffer(buffer);
  const prim = doc.createPrimitive().setAttribute('POSITION', aPos).setMaterial(material);
  if (normais) prim.setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(normais).setBuffer(buffer));
  if (indices) prim.setIndices(doc.createAccessor().setType('SCALAR').setArray(indices).setBuffer(buffer));
  const malha = doc.createMesh(nome).addPrimitive(prim);
  const no = doc.createNode(nome).setMesh(malha).setExtras(extras);
  cena.addChild(no);
  return no;
}

function limites(posicoes) {
  const mn = [Infinity, Infinity, Infinity];
  const mx = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < posicoes.length; i += 3) {
    for (let k = 0; k < 3; k++) {
      const v = posicoes[i + k];
      if (v < mn[k]) mn[k] = v;
      if (v > mx[k]) mx[k] = v;
    }
  }
  return [mn.map((v) => arred(v)), mx.map((v) => arred(v))];
}

async function gravar(doc, arquivo) {
  await doc.transform(dedup(), draco({ method: 'edgebreaker', quantizePosition: 14, quantizeNormal: 10 }));
  const bin = await io.writeBinary(doc);
  fs.writeFileSync(arquivo, bin);
  return bin.byteLength;
}

// ===========================================================================
// PARTE 1: corpo-humano.glb
// ===========================================================================
console.log('Lendo corpo-humano.glb...');
const atlas = JSON.parse(fs.readFileSync(ATLAS_JSON, 'utf8'));
const porId = new Map(atlas.parts.map((p) => [p.id, p]));

const origem = await io.read(ENTRADA_CORPO);
const nosOrigem = origem.getRoot().listNodes().filter((n) => n.getMesh());
console.log(`Peças no arquivo original: ${nosOrigem.length}`);

// Rotação de 90° do nó: removida (os vértices já estão com Y para cima)
const ROT_ESPERADA = [0.7071, 0, 0, 0.7071];
const rotacoesDiferentes = nosOrigem.filter((n) => {
  const r = n.getRotation();
  return ROT_ESPERADA.some((v, i) => Math.abs(v - r[i]) > 0.001);
}).length;
console.log(`Peças com rotação diferente da esperada: ${rotacoesDiferentes}`);

// Menor Y (mm) de todo o corpo, para colocar os pés no chão
let yMinMm = Infinity;
for (const n of nosOrigem) {
  const a = n.getMesh().listPrimitives()[0].getAttribute('POSITION');
  yMinMm = Math.min(yMinMm, a.getMin([0, 0, 0])[1]);
}
const deslocY = -yMinMm * 0.001;
console.log(`Menor Y original: ${yMinMm.toFixed(1)} mm  ->  deslocamento +${deslocY.toFixed(4)} m`);

const contextos = new Map(); // sistema -> {doc, cena, buffer, material, pecas[]}
const manifesto = [];
const contagemNomes = new Map();

for (const n of nosOrigem) {
  const id = n.getName();
  const info = porId.get(id) || null;
  let sistema = info?.system || 'connective';
  // O manifesto classifica os ventrículos do CÉREBRO como "cardiac": corrigido para nervoso
  if (info && /^(third|fourth) ventricle$|lateral ventricle$|^interventricular foramen$/i.test(info.name)) sistema = 'nervous';
  if (!contextos.has(sistema)) {
    const base = novoDocumento(SISTEMAS[sistema].arquivo);
    base.material = criarMaterial(base.doc, `${SISTEMAS[sistema].arquivo}`, SISTEMAS[sistema].cor, {
      rugosidade: sistema === 'skeletal' ? 0.6 : 0.5,
    });
    base.pecas = [];
    contextos.set(sistema, base);
  }
  const ctx = contextos.get(sistema);

  const prim = n.getMesh().listPrimitives()[0];
  const posOrig = prim.getAttribute('POSITION').getArray();
  const norOrig = prim.getAttribute('NORMAL')?.getArray() || null;
  const idxOrig = prim.getIndices()?.getArray() || null;

  const posicoes = new Float32Array(posOrig.length);
  for (let i = 0; i < posOrig.length; i += 3) {
    posicoes[i] = posOrig[i] * 0.001;
    posicoes[i + 1] = posOrig[i + 1] * 0.001 + deslocY;
    posicoes[i + 2] = posOrig[i + 2] * 0.001;
  }
  const normais = norOrig ? new Float32Array(norOrig) : null;
  const indices = idxOrig ? new Uint32Array(idxOrig) : null;

  const [mn, mx] = limites(posicoes);
  const centroX = (mn[0] + mx[0]) / 2;
  const lado = Math.abs(centroX) < 0.008 ? 'mediano' : centroX < 0 ? 'direito' : 'esquerdo';

  const nomeEn = info?.name || `Unidentified structure ${id}`;
  const semLado = !/\b(left|right)\b/i.test(nomeEn);
  const nomeEnExib = semLado && lado !== 'mediano' ? `${nomeEn} (${lado === 'direito' ? 'right' : 'left'})` : nomeEn;

  const chaveNome = `${sistema}|${nomeEn.toLowerCase()}`;
  const total = (contagemNomes.get(chaveNome) || 0) + 1;
  contagemNomes.set(chaveNome, total);

  const extras = {
    fj: id,
    fma: info?.conceptId || null,
    nome_en: nomeEnExib,
    sistema,
    sistema_pt: SISTEMAS[sistema].pt,
    lado,
  };
  adicionarPeca(ctx, id, posicoes, normais, indices, ctx.material, extras);

  manifesto.push({
    id,
    nome_en: nomeEnExib,
    nome_en_original: nomeEn,
    nome_pt: traduzir(nomeEn, sistema),
    sistema,
    sistema_pt: SISTEMAS[sistema].pt,
    conceito_fma: info?.conceptId || null,
    lado,
    arquivo: `corpo-humano/${SISTEMAS[sistema].arquivo}.glb`,
    triangulos: indices ? indices.length / 3 : posicoes.length / 9,
    limites_m: [mn, mx],
    _chave: chaveNome,
  });
}

// "parte i de n" para conceitos que o BodyParts3D divide em várias peças
const indiceParte = new Map();
for (const m of manifesto) {
  const total = contagemNomes.get(m._chave);
  const i = (indiceParte.get(m._chave) || 0) + 1;
  indiceParte.set(m._chave, i);
  if (total > 1) {
    m.parte = i;
    m.partes_do_conceito = total;
    if (m.nome_pt) m.nome_pt = `${m.nome_pt} (parte ${i} de ${total})`;
  }
  delete m._chave;
}
origem.dispose?.();

const tamanhos = {};
const tris = {};
for (const [sistema, ctx] of contextos) {
  const arquivo = path.join(SAIDA, 'corpo-humano', `${SISTEMAS[sistema].arquivo}.glb`);
  const nPecas = ctx.cena.listChildren().length;
  tamanhos[sistema] = await gravar(ctx.doc, arquivo);
  tris[sistema] = manifesto.filter((m) => m.sistema === sistema).reduce((s, m) => s + m.triangulos, 0);
  console.log(`  ${SISTEMAS[sistema].arquivo.padEnd(12)} ${String(nPecas).padStart(4)} peças  ${String(tris[sistema]).padStart(8)} tri  ${(tamanhos[sistema] / 1048576).toFixed(1)} MB`);
}

fs.writeFileSync(
  path.join(SAIDA, 'corpo-humano', 'manifesto.json'),
  JSON.stringify(
    {
      fonte: 'BodyParts3D 4.0 (isa_BP3D_4.0_obj_99), adulto masculino de referência',
      unidades: 'metros, eixo Y para cima, frente do corpo em +Z, lado direito do paciente em -X, pés em y = 0',
      sistemas: Object.entries(SISTEMAS)
        .filter(([s]) => contextos.has(s))
        .map(([s, v]) => ({
          id: s,
          nome_pt: v.pt,
          arquivo: `corpo-humano/${v.arquivo}.glb`,
          pecas: manifesto.filter((m) => m.sistema === s).length,
          triangulos: tris[s],
          bytes: tamanhos[s],
          cor: v.cor,
        })),
      pecas: manifesto,
    },
    null,
    1
  )
);

// ===========================================================================
// PARTE 2: pulmões (Z-Anatomy) com transformações assadas
// ===========================================================================
console.log('\nLendo pulmoes.glb...');
const docP = await io.read(ENTRADA_PULMOES);
const nosP = docP.getRoot().listNodes().filter((n) => n.getMesh());

const slug = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');

// compõe matriz 4x4 (coluna-maior) a partir de T, R(quaternion), S
function compor(t, q, s) {
  const [x, y, z, w] = q;
  const x2 = x + x, y2 = y + y, z2 = z + z;
  const xx = x * x2, xy = x * y2, xz = x * z2, yy = y * y2, yz = y * z2, zz = z * z2, wx = w * x2, wy = w * y2, wz = w * z2;
  return [
    (1 - (yy + zz)) * s[0], (xy + wz) * s[0], (xz - wy) * s[0], 0,
    (xy - wz) * s[1], (1 - (xx + zz)) * s[1], (yz + wx) * s[1], 0,
    (xz + wy) * s[2], (yz - wx) * s[2], (1 - (xx + yy)) * s[2], 0,
    t[0], t[1], t[2], 1,
  ];
}
function normalMatrix(m) {
  // inversa transposta da 3x3
  const a = m[0], b = m[1], c = m[2], d = m[4], e = m[5], f = m[6], g = m[8], h = m[9], i = m[10];
  const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g;
  const D = -(b * i - c * h), E = a * i - c * g, F = -(a * h - b * g);
  const G = b * f - c * e, H = -(a * f - c * d), I = a * e - b * d;
  const det = a * A + b * B + c * C;
  return { n: [A, B, C, D, E, F, G, H, I], det };
}

const PULMOES = {
  lobo: { hex: '#e3979f', nomeMat: 'lobo_pulmonar' },
  pleura: { hex: '#cfe3ee', nomeMat: 'pleura', alfa: 0.28, doubleSided: true },
  bronquio: { hex: '#f1d8c4', nomeMat: 'bronquio' },
  traqueia: { hex: '#efe1d0', nomeMat: 'traqueia' },
};
const matP = {};
for (const [k, v] of Object.entries(PULMOES)) matP[k] = criarMaterial(docP, v.nomeMat, v.hex, { alfa: v.alfa, doubleSided: v.doubleSided });

const PT_PULMOES = {
  'Superior lobe of right lung': 'Lobo superior do pulmão direito',
  'Middle lobe of right lung': 'Lobo médio do pulmão direito',
  'Inferior lobe of right lung': 'Lobo inferior do pulmão direito',
  'Superior lobe of left lung': 'Lobo superior do pulmão esquerdo',
  'Inferior lobe of left lung': 'Lobo inferior do pulmão esquerdo',
  Pleura: 'Pleura',
  Trachea: 'Traqueia',
  'Right main bronchus': 'Brônquio principal direito',
  'Left main bronchus': 'Brônquio principal esquerdo',
  'Right superior lobar bronchus': 'Brônquio lobar superior direito',
  'Middle lobar bronchus.r': 'Brônquio lobar médio (direito)',
  'Right inferior lobar bronchus': 'Brônquio lobar inferior direito',
  'Intermediate bronchus.r': 'Brônquio intermédio (direito)',
  'Left superior lobar bronchus': 'Brônquio lobar superior esquerdo',
  'Left inferior lobar bronchus': 'Brônquio lobar inferior esquerdo',
  'Apical segmental bronchus of right lung (BI)': 'Brônquio segmentar apical do pulmão direito (BI)',
  'Posterior segmental bronchus of right lung (BII)': 'Brônquio segmentar posterior do pulmão direito (BII)',
  'Anterior segmental bronchus of right lung (BIII)': 'Brônquio segmentar anterior do pulmão direito (BIII)',
  'Lateral segmental bronchus of right lung (BIV)': 'Brônquio segmentar lateral do pulmão direito (BIV)',
  'Medial segmental bronchus of right lung (BV)': 'Brônquio segmentar medial do pulmão direito (BV)',
  'Superior segmental bronchus of right lung (BVI)': 'Brônquio segmentar superior do pulmão direito (BVI)',
  'Medial basal segmental bronchus of right lung (BVII)': 'Brônquio segmentar basal medial do pulmão direito (BVII)',
  'Anterior basal segmental bronchus of right lung (BVIII)': 'Brônquio segmentar basal anterior do pulmão direito (BVIII)',
  'Lateral basal segmental bronchus of right lung (BIX)': 'Brônquio segmentar basal lateral do pulmão direito (BIX)',
  'Posterior basal segmental bronchus of right lung (BX)': 'Brônquio segmentar basal posterior do pulmão direito (BX)',
  'Apicoposterior segmental bronchus of left lung (BI+BII)': 'Brônquio segmentar apicoposterior do pulmão esquerdo (BI+BII)',
  'Anterior segmental bronchus of left lung (BIII)': 'Brônquio segmentar anterior do pulmão esquerdo (BIII)',
  'Superior lingular segmental bronchus of left lung (BIV)': 'Brônquio segmentar lingular superior do pulmão esquerdo (BIV)',
  'Inferior lingular segmental bronchus of left lung (BV)': 'Brônquio segmentar lingular inferior do pulmão esquerdo (BV)',
  'Superior segmental bronchus of left lung (BVI)': 'Brônquio segmentar superior do pulmão esquerdo (BVI)',
  'Medial basal segmental bronchus of left lung (BVII)': 'Brônquio segmentar basal medial do pulmão esquerdo (BVII)',
  '(Anteromedial basal segmental bronchus of left lung)': 'Brônquio segmentar basal anteromedial do pulmão esquerdo',
  'Anterior basal segmental bronchus of left lung (BVIII)': 'Brônquio segmentar basal anterior do pulmão esquerdo (BVIII)',
  'Lateral basal segmental bronchus of left lung (BIX)': 'Brônquio segmentar basal lateral do pulmão esquerdo (BIX)',
  'Posterior basal segmental bronchus of left lung (BX)': 'Brônquio segmentar basal posterior do pulmão esquerdo (BX)',
};

const pecasPulmoes = [];
const faltaTraducao = [];
for (const n of nosP) {
  const nomeOriginal = n.getName();
  const prim = n.getMesh().listPrimitives()[0];
  const pos = prim.getAttribute('POSITION').getArray();
  const nor = prim.getAttribute('NORMAL')?.getArray();
  const idx = prim.getIndices()?.getArray();

  const m = compor(n.getTranslation(), n.getRotation(), n.getScale());
  const { n: nm, det } = normalMatrix(m);

  const novaPos = new Float32Array(pos.length);
  for (let i = 0; i < pos.length; i += 3) {
    const x = pos[i], y = pos[i + 1], z = pos[i + 2];
    novaPos[i] = m[0] * x + m[4] * y + m[8] * z + m[12];
    novaPos[i + 1] = m[1] * x + m[5] * y + m[9] * z + m[13];
    novaPos[i + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
  }
  let novaNor = null;
  if (nor) {
    novaNor = new Float32Array(nor.length);
    for (let i = 0; i < nor.length; i += 3) {
      const x = nor[i], y = nor[i + 1], z = nor[i + 2];
      const nx = nm[0] * x + nm[3] * y + nm[6] * z;
      const ny = nm[1] * x + nm[4] * y + nm[7] * z;
      const nz = nm[2] * x + nm[5] * y + nm[8] * z;
      const l = Math.hypot(nx, ny, nz) || 1;
      novaNor[i] = nx / l; novaNor[i + 1] = ny / l; novaNor[i + 2] = nz / l;
    }
  }
  let novoIdx = idx ? new Uint32Array(idx) : null;
  if (novoIdx && det < 0) {
    for (let i = 0; i < novoIdx.length; i += 3) {
      const t = novoIdx[i + 1]; novoIdx[i + 1] = novoIdx[i + 2]; novoIdx[i + 2] = t;
    }
  }

  const tipo = /lobe of/i.test(nomeOriginal) ? 'lobo' : /^pleura$/i.test(nomeOriginal) ? 'pleura' : /^trachea$/i.test(nomeOriginal) ? 'traqueia' : 'bronquio';
  const nomePt = PT_PULMOES[nomeOriginal] || null;
  if (!nomePt) faltaTraducao.push(nomeOriginal);
  pecasPulmoes.push({ nomeOriginal, tipo, nomePt, pos: novaPos, nor: novaNor, idx: novoIdx, escalaNaoUniforme: false });
}

const ctxP = novoDocumento('respiratorio-pulmoes');
ctxP.doc.getRoot().getAsset().copyright = 'Z-Anatomy, CC BY-SA 4.0 (adaptado)';
const matsP = {};
for (const [k, v] of Object.entries(PULMOES)) matsP[k] = criarMaterial(ctxP.doc, v.nomeMat, v.hex, { alfa: v.alfa, doubleSided: v.doubleSided });

const manifestoP = [];
for (const p of pecasPulmoes) {
  const nome = slug(p.nomeOriginal);
  const [mn, mx] = limites(p.pos);
  adicionarPeca(ctxP, nome, p.pos, p.nor, p.idx, matsP[p.tipo], {
    nome_en: p.nomeOriginal,
    nome_pt: p.nomePt,
    tipo: p.tipo,
    sistema: 'respiratory',
  });
  manifestoP.push({
    id: nome,
    nome_en: p.nomeOriginal,
    nome_pt: p.nomePt,
    tipo: p.tipo,
    triangulos: p.idx ? p.idx.length / 3 : p.pos.length / 9,
    limites_m: [mn, mx],
  });
}

const bytesP = await gravar(ctxP.doc, path.join(SAIDA, 'respiratorio-pulmoes', 'respiratorio-pulmoes.glb'));
console.log(`  respiratorio-pulmoes ${pecasPulmoes.length} peças  ${(bytesP / 1048576).toFixed(2)} MB`);
if (faltaTraducao.length) console.log('  sem tradução:', faltaTraducao);

// Hierarquia respiratória no mesmo formato do hierarchy.json do projeto
const id = (nomeOriginal) => slug(nomeOriginal);
const grupo = (gid, pt, en, filhos) => ({ id: gid, nome: { pt, en }, malhas: [], filhos });
const folha = (nomeOriginal, pt, en) => ({ id: `r-${id(nomeOriginal)}`, nome: { pt: pt || PT_PULMOES[nomeOriginal], en: en || nomeOriginal }, malhas: [id(nomeOriginal)], filhos: [] });
const nomesTodos = pecasPulmoes.map((p) => p.nomeOriginal);
const segDir = nomesTodos.filter((s) => /segmental bronchus of right lung/i.test(s));
const segEsq = nomesTodos.filter((s) => /segmental bronchus of left lung/i.test(s));

const hierarquiaResp = grupo('respiratorio', 'Sistema respiratório', 'Respiratory system', [
  grupo('pulmao-direito', 'Pulmão direito', 'Right lung', [
    folha('Superior lobe of right lung'),
    folha('Middle lobe of right lung'),
    folha('Inferior lobe of right lung'),
  ]),
  grupo('pulmao-esquerdo', 'Pulmão esquerdo', 'Left lung', [
    folha('Superior lobe of left lung'),
    folha('Inferior lobe of left lung'),
  ]),
  grupo('pleura-grupo', 'Pleura', 'Pleura', [folha('Pleura')]),
  grupo('arvore-traqueobronquica', 'Traqueia e árvore brônquica', 'Tracheobronchial tree', [
    folha('Trachea'),
    grupo('bronquios-principais', 'Brônquios principais', 'Main bronchi', [folha('Right main bronchus'), folha('Left main bronchus')]),
    grupo('bronquios-lobares', 'Brônquios lobares', 'Lobar bronchi', [
      folha('Right superior lobar bronchus'),
      folha('Middle lobar bronchus.r'),
      folha('Right inferior lobar bronchus'),
      folha('Intermediate bronchus.r'),
      folha('Left superior lobar bronchus'),
      folha('Left inferior lobar bronchus'),
    ]),
    grupo('bronquios-segmentares-direitos', 'Brônquios segmentares do pulmão direito', 'Segmental bronchi, right lung', segDir.map((s) => folha(s))),
    grupo('bronquios-segmentares-esquerdos', 'Brônquios segmentares do pulmão esquerdo', 'Segmental bronchi, left lung', segEsq.map((s) => folha(s))),
  ]),
]);

// confere: toda peça está em exatamente um nó
const usadasP = new Map();
(function percorrer(no) {
  for (const m of no.malhas) usadasP.set(m, (usadasP.get(m) || 0) + 1);
  no.filhos.forEach(percorrer);
})(hierarquiaResp);
const semNoP = manifestoP.filter((m) => !usadasP.has(m.id)).map((m) => m.id);
const duplicadasP = [...usadasP].filter(([, c]) => c > 1).map(([m]) => m);
console.log(`  hierarquia respiratória: peças sem nó = ${semNoP.length} ${semNoP.join(', ')}  | duplicadas = ${duplicadasP.length}`);

fs.writeFileSync(path.join(SAIDA, 'respiratorio-pulmoes', 'respiratorio-hierarquia.json'), JSON.stringify(hierarquiaResp, null, 2));
fs.writeFileSync(path.join(SAIDA, 'respiratorio-pulmoes', 'manifesto.json'), JSON.stringify({ fonte: 'Z-Anatomy (CC BY-SA 4.0)', unidades: 'metros, eixo Y para cima', pecas: manifestoP }, null, 1));
console.log('\nConcluído.');
