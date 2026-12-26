import fs from 'fs';

const bones = JSON.parse(fs.readFileSync('data/bones_pt.json', 'utf8'));

console.log('=== VERIFICAÇÃO DO ESQUELETO COMPLETO ===');
console.log('Total de estruturas no Sistema Esquelético:', Object.keys(bones).length);

// 1. Costelas
const costelas = Object.entries(bones).filter(([k,v]) => {
  const t = (v.nomePt + ' ' + (v.nomeEn || '')).toLowerCase();
  return t.includes('costela') || t.includes('rib') || t.includes('costal');
});
console.log('\n1. Costelas e Cartilagens Costais: ' + costelas.length + ' peças');
costelas.slice(0, 12).forEach(([k,v]) => console.log('   - [' + k + '] ' + v.nomePt));

// 2. Esterno e Tórax
const torax = Object.entries(bones).filter(([k,v]) => {
  const t = (v.nomePt + ' ' + (v.nomeEn || '')).toLowerCase();
  return t.includes('esterno') || t.includes('sternum') || t.includes('clavícula') || t.includes('clavicle') || t.includes('escápula') || t.includes('scapula');
});
console.log('\n2. Esterno, Clavícula e Escápula: ' + torax.length + ' peças');
torax.slice(0, 8).forEach(([k,v]) => console.log('   - [' + k + '] ' + v.nomePt));

// 3. Coluna Vertebral
const coluna = Object.entries(bones).filter(([k,v]) => {
  const t = (v.nomePt + ' ' + (v.nomeEn || '')).toLowerCase();
  return t.includes('vértebra') || t.includes('vertebra') || t.includes('sacro') || t.includes('cocc') || t.includes('disco intervertebral');
});
console.log('\n3. Coluna Vertebral e Discos Intervertebrais: ' + coluna.length + ' peças');
coluna.slice(0, 8).forEach(([k,v]) => console.log('   - [' + k + '] ' + v.nomePt));

// 4. Crânio e Face
const cranio = Object.entries(bones).filter(([k,v]) => {
  const t = (v.nomePt + ' ' + (v.nomeEn || '')).toLowerCase();
  return t.includes('crânio') || t.includes('frontal') || t.includes('parietal') || t.includes('temporal') || t.includes('mandíbula') || t.includes('maxila') || t.includes('occipital') || t.includes('esfenoide') || t.includes('dente');
});
console.log('\n4. Crânio, Mandíbula, Face e Dentes: ' + cranio.length + ' peças');
cranio.slice(0, 8).forEach(([k,v]) => console.log('   - [' + k + '] ' + v.nomePt));

// 5. Membros Superiores e Inferiores
const membros = Object.entries(bones).filter(([k,v]) => {
  const t = (v.nomePt + ' ' + (v.nomeEn || '')).toLowerCase();
  return t.includes('fêmur') || t.includes('tíbia') || t.includes('fíbula') || t.includes('úmero') || t.includes('rádio') || t.includes('ulna') || t.includes('quadril') || t.includes('ílio') || t.includes('patela') || t.includes('falange') || t.includes('metatarso') || t.includes('carpo');
});
console.log('\n5. Membros Superiores e Inferiores (Braços, Pernas, Mãos e Pés): ' + membros.length + ' peças');
membros.slice(0, 8).forEach(([k,v]) => console.log('   - [' + k + '] ' + v.nomePt));
