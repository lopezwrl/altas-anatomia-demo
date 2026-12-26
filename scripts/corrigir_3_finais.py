import json

MAPA_3 = {
    "FJ1874": "Ramo lobar esquerdo da artéria hepática esquerda",
    "FJ1924": "Ramo lobar direito da artéria hepática direita",
    "FJ2394": "Ramo lobar direito da artéria hepática direita"
}

for caminho in ['data/manifesto.json', 'modelos-normalizados/corpo-humano/manifesto.json', 'public/models/corpo-humano/manifesto.json']:
    with open(caminho, 'r', encoding='utf-8') as f:
        dados = json.load(f)
    for p in dados.get('pecas', []):
        if p['id'] in MAPA_3:
            p['nome_pt'] = MAPA_3[p['id']]
    with open(caminho, 'w', encoding='utf-8') as f:
        json.dump(dados, f, indent=2, ensure_ascii=False)

with open('data/traducoes-pt.json', 'r', encoding='utf-8') as f:
    t = json.load(f)
for k, v in MAPA_3.items():
    t[k] = v
with open('data/traducoes-pt.json', 'w', encoding='utf-8') as f:
    json.dump(t, f, indent=2, ensure_ascii=False)

with open('data/fma_catalog.json', 'r', encoding='utf-8') as f:
    cat = json.load(f)
for k, v in MAPA_3.items():
    if k in cat:
        cat[k]['nome']['pt'] = v
with open('data/fma_catalog.json', 'w', encoding='utf-8') as f:
    json.dump(cat, f, indent=2, ensure_ascii=False)

print("Corrigido com sucesso!")

