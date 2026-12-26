import fs from 'node:fs/promises';
import path from 'node:path';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, KHRDracoMeshCompression } from '@gltf-transform/extensions';
import { prune } from '@gltf-transform/functions';
import draco3d from 'draco3d';
import { MeshoptSimplifier } from 'meshoptimizer';

const modelos = [
  { arquivo: 'esqueletico.glb', fator: 0.65 },
  { arquivo: 'muscular.glb', fator: 0.5 },
];
const diretorio = path.resolve('public/models/corpo-humano');

await MeshoptSimplifier.ready;

const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({
    'draco3d.decoder': await draco3d.createDecoderModule(),
    'draco3d.encoder': await draco3d.createEncoderModule(),
  });

for (const modelo of modelos) {
  const entrada = path.join(diretorio, modelo.arquivo);
  const saida = path.join(diretorio, modelo.arquivo.replace('.glb', '.leve.glb'));
  const documento = await io.read(entrada);
  const nosAntes = documento.getRoot().listNodes().filter((no) => no.getMesh());
  let triangulosOriginais = 0;
  let triangulosFinais = 0;

  for (const no of nosAntes) {
    const malha = no.getMesh();
    for (const primitiva of malha.listPrimitives()) {
      if (primitiva.getMode() !== undefined && primitiva.getMode() !== 4) continue;

      const posicoes = primitiva.getAttribute('POSITION')?.getArray();
      const indicesOriginais = primitiva.getIndices()?.getArray();
      if (!posicoes || !indicesOriginais) continue;

      const quantidadeIndices = indicesOriginais.length;
      const quantidadeAlvo = Math.floor((quantidadeIndices * modelo.fator) / 3) * 3;
      triangulosOriginais += quantidadeIndices / 3;
      if (quantidadeAlvo < 48 * 3) {
        triangulosFinais += quantidadeIndices / 3;
        continue;
      }

      const [indicesSimplificados] = MeshoptSimplifier.simplify(
        indicesOriginais,
        posicoes,
        3,
        quantidadeAlvo,
        0.01,
        ['LockBorder']
      );

      if (indicesSimplificados.length > 0) {
        primitiva.setIndices(
          documento
            .createAccessor()
            .setType('SCALAR')
            .setArray(indicesSimplificados)
        );
        triangulosFinais += indicesSimplificados.length / 3;
      } else {
        triangulosFinais += quantidadeIndices / 3;
      }
    }
  }

  const nosDepois = documento.getRoot().listNodes().filter((no) => no.getMesh());
  if (
    nosDepois.length !== nosAntes.length ||
    nosDepois.some((no, indice) => no.getName() !== nosAntes[indice].getName())
  ) {
    throw new Error(`A simplificação alterou os nomes ou a quantidade de malhas: ${modelo.arquivo}`);
  }

  documento
    .createExtension(KHRDracoMeshCompression)
    .setRequired(true)
    .setEncoderOptions({
      method: KHRDracoMeshCompression.EncoderMethod.EDGEBREAKER,
      encodeSpeed: 5,
      decodeSpeed: 5,
      quantizationBits: { POSITION: 14, NORMAL: 10, TEX_COORD: 12, GENERIC: 12 },
    });

  await documento.transform(prune());
  await io.write(saida, documento);
  const { size: tamanhoOriginal } = await fs.stat(entrada);
  const { size: tamanhoLeve } = await fs.stat(saida);
  const reducaoTriangulos = Math.round((1 - triangulosFinais / triangulosOriginais) * 100);

  console.log(
    `${modelo.arquivo}: ${Math.round(triangulosOriginais).toLocaleString()} -> ` +
      `${Math.round(triangulosFinais).toLocaleString()} triângulos (-${reducaoTriangulos}%), ` +
      `${Math.round(tamanhoOriginal / 1024)} -> ${Math.round(tamanhoLeve / 1024)} KB`
  );
}
