import json

for p in ['data/bones_pt.json', 'data/vascular_pt.json', 'data/organs_pt.json', 'data/nervous_pt.json']:
    with open(p, 'r', encoding='utf-8') as f:
        data = json.load(f)
    suspicious = 0
    for k, v in data.items():
        if isinstance(v, dict):
            nome = v.get('nomePt', '')
            if len(nome) < 3 or nome.lower() in ['órgão', 'orgao', 'músculo', 'musculo', 'osso', 'vaso', 'nervo']:
                print(f'  [SUSPICIOUS in {p}] {k}: {nome}')
                suspicious += 1
    print(f'{p}: {suspicious} suspicious items found.')
