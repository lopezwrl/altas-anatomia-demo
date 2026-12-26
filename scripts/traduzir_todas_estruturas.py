#!/usr/bin/env python3
"""
Varre todas as estruturas de data/fma_catalog.json e data/traducoes-pt.json.
Para qualquer estrutura cujo nome_pt ainda contenha 'esquerdo(a)', 'direito(a)',
ou palavras em inglês, aplica a função traduzir(en) do aplicar_traducoes.py.
"""
import json
import re
import sys
from aplicar_traducoes import traduzir

with open('data/fma_catalog.json', encoding='utf-8') as f:
    fma_catalog = json.load(f)

with open('data/traducoes-pt.json', encoding='utf-8') as f:
    traducoes_pt = json.load(f)

traduzidos_adicionais = 0
nao_traduzidos = []

for fid, info in fma_catalog.items():
    nome_pt_atual = traducoes_pt.get(fid) or info.get('nome', {}).get('pt', '')
    nome_en = info.get('nome', {}).get('en', '')

    # Verifica se ainda tem marca de tradução provisória ou inglês
    precisa_traduzir = False
    if re.search(r'esquerdo\(a\)|direito\(a\)|do\(a\)', nome_pt_atual, re.I):
        precisa_traduzir = True
    elif re.search(r'\b(artery|nerve|vein|muscle|bone|lobe|branch|segment|cartilage|sac|lake|duct|gland)\b', nome_pt_atual, re.I):
        precisa_traduzir = True

    if precisa_traduzir and nome_en:
        novo_pt = traduzir(nome_en)
        if novo_pt:
            traducoes_pt[fid] = novo_pt
            if 'nome' not in info:
                info['nome'] = {}
            info['nome']['pt'] = novo_pt
            traduzidos_adicionais += 1
        else:
            nao_traduzidos.append((fid, nome_en, nome_pt_atual))

# Salva atualizações
with open('data/traducoes-pt.json', 'w', encoding='utf-8') as f:
    json.dump(traducoes_pt, f, ensure_ascii=False, indent=2)

with open('data/fma_catalog.json', 'w', encoding='utf-8') as f:
    json.dump(fma_catalog, f, ensure_ascii=False, indent=2)

print(f"Traduzidos adicionalmente com sucesso: {traduzidos_adicionais}")
print(f"Restantes não traduzidos: {len(nao_traduzidos)}")
for item in nao_traduzidos[:20]:
    print("  PENDENTE:", item[0], "|", item[1], "| ATUAL:", item[2])
