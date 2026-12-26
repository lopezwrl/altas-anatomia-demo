import fs from 'fs'; import path from 'path';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3dgltf';
const base = process.argv[2];
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'draco3d.decoder': await draco3d.createDecoderModule()});
const man = JSON.parse(fs.readFileSync(path.join(base,'corpo-humano/manifesto.json')));
let total=0, nomes=new Set(), dup=0, mn=[1e9,1e9,1e9], mx=[-1e9,-1e9,-1e9], semExtras=0, rotNaoId=0, trisTotal=0;
for (const s of man.sistemas) {
  const doc = await io.read(path.join(base, s.arquivo));
  const nos = doc.getRoot().listNodes().filter(n=>n.getMesh());
  if (nos.length !== s.pecas) console.log('  [DIVERGE]', s.arquivo, nos.length, s.pecas);
  for (const n of nos) {
    total++; if (nomes.has(n.getName())) dup++; nomes.add(n.getName());
    const e=n.getExtras(); if(!e||!e.nome_en||!e.fj) semExtras++;
    const r=n.getRotation(); if (Math.abs(r[3]-1)>1e-6) rotNaoId++;
    const a=n.getMesh().listPrimitives()[0].getAttribute('POSITION'); const amn=a.getMin([0,0,0]), amx=a.getMax([0,0,0]);
    for(let i=0;i<3;i++){mn[i]=Math.min(mn[i],amn[i]); mx[i]=Math.max(mx[i],amx[i]);}
    const ix=n.getMesh().listPrimitives()[0].getIndices(); trisTotal+= ix? ix.getCount()/3 : a.getCount()/3;
  }
}
console.log('peças lidas dos GLBs:',total,'| nomes únicos:',nomes.size,'| duplicados:',dup,'| sem extras:',semExtras,'| nós com rotação:',rotNaoId,'| triângulos:',trisTotal);
console.log('caixa do corpo (m): min',mn.map(v=>+v.toFixed(3)),'max',mx.map(v=>+v.toFixed(3)),'  altura =',(mx[1]-mn[1]).toFixed(3),'m');
// pulmões: lobos x brônquios
const dp = await io.read(path.join(base,'respiratorio-pulmoes/respiratorio-pulmoes.glb'));
const box=(n)=>{const a=n.getMesh().listPrimitives()[0].getAttribute('POSITION');return [a.getMin([0,0,0]),a.getMax([0,0,0])]};
const P=dp.getRoot().listNodes().filter(n=>n.getMesh());
let lmn=[1e9,1e9,1e9],lmx=[-1e9,-1e9,-1e9],bmn=[1e9,1e9,1e9],bmx=[-1e9,-1e9,-1e9];
for(const n of P){const [a,b]=box(n);const lobe=/lobe_of/.test(n.getName());for(let i=0;i<3;i++){if(lobe){lmn[i]=Math.min(lmn[i],a[i]);lmx[i]=Math.max(lmx[i],b[i]);}else if(n.getName()!=='pleura'){bmn[i]=Math.min(bmn[i],a[i]);bmx[i]=Math.max(bmx[i],b[i]);}}}
const f=v=>v.map(x=>+x.toFixed(3));
console.log('lobos  min',f(lmn),'max',f(lmx)); console.log('brônq. min',f(bmn),'max',f(bmx));
const dentro=[0,1,2].every(i=>bmn[i]>=lmn[i]-0.03 && bmx[i]<=lmx[i]+0.06);
console.log('árvore brônquica dentro da caixa dos lobos (±margem)?',dentro);
console.log('nomes pulmões:',P.map(n=>n.getName()).slice(0,6));
