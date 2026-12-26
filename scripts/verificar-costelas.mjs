import fs from 'fs';

const cat = JSON.parse(fs.readFileSync('data/fma_catalog.json', 'utf8'));

const ribsInCat = Object.entries(cat).filter(([k,v]) => {
  const t = (v.nome.pt + ' ' + v.nome.en).toLowerCase();
  return v.sistema === 'esqueletico' && (t.includes('cost') || t.includes('rib'));
});

console.log('Total de Costelas no Sistema Esquelético: ' + ribsInCat.length);
ribsInCat.forEach(([k,v]) => {
  console.log(' - [' + k + '] ' + v.nome.pt + ' (' + v.nome.en + ')');
});
