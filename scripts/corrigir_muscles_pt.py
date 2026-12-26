import json

with open('data/muscles_pt.json', 'r', encoding='utf-8') as f:
    muscles = json.load(f)

with open('data/manifesto.json', 'r', encoding='utf-8') as f:
    manifesto = json.load(f)

pecas = {p['id']: p for p in manifesto['pecas']}

with open('data/traducoes-pt.json', 'r', encoding='utf-8') as f:
    traducoes = json.load(f)

fixed = 0
for k, v in muscles.items():
    if isinstance(v, dict) and ('músculo órgão' in v.get('nomePt', '').lower() or 'musculo orgao' in v.get('nomePt', '').lower()):
        real_name = None
        if k in pecas:
            real_name = pecas[k].get('nome_pt')
        if not real_name and k in traducoes:
            real_name = traducoes[k]
        if real_name:
            print(f'{k}: changed "{v.get("nomePt")}" -> "{real_name}"')
            v['nomePt'] = real_name
            fixed += 1
        else:
            print(f'{k}: not found in manifesto or traducoes')

print(f'Total fixed: {fixed}')
with open('data/muscles_pt.json', 'w', encoding='utf-8') as f:
    json.dump(muscles, f, ensure_ascii=False, indent=2)

