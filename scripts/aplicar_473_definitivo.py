# -*- coding: utf-8 -*-
"""
Aplica as traduções SBA para todas as 473 peças restantes em todos os arquivos de dados.
"""
import json
import os
from traduzir_todos_473_definitivo import resolver_frase_473

def atualizar_manifesto(caminho):
    if not os.path.exists(caminho):
        print(f"Não encontrado: {caminho}")
        return 0
    with open(caminho, 'r', encoding='utf-8') as f:
        dados = json.load(f)
    
    modificados = 0
    for p in dados.get('pecas', []):
        pt_atual = p.get('nome_pt', '')
        if pt_atual.startswith('esquerdo ') or pt_atual.startswith('direito ') or pt_atual == p.get('nome_en'):
            novo_pt = resolver_frase_473(p.get('nome_en', ''), p.get('lado'))
            if novo_pt != pt_atual:
                p['nome_pt'] = novo_pt
                p['tem_traducao_pt'] = True
                modificados += 1

    with open(caminho, 'w', encoding='utf-8') as f:
        json.dump(dados, f, indent=2, ensure_ascii=False)
    print(f"Atualizado {caminho}: {modificados} peças corrigidas.")
    return modificados

def atualizar_traducoes_pt(caminho):
    if not os.path.exists(caminho):
        print(f"Não encontrado: {caminho}")
        return
    with open(caminho, 'r', encoding='utf-8') as f:
        traducoes = json.load(f)
    
    with open('data/manifesto.json', 'r', encoding='utf-8') as f:
        manifesto = json.load(f)
    
    modificados = 0
    for p in manifesto.get('pecas', []):
        pid = p['id']
        pt = p.get('nome_pt')
        fma = p.get('conceito_fma')
        if pid and pt:
            traducoes[pid] = pt
            modificados += 1
        if fma and pt:
            traducoes[fma] = pt
            modificados += 1
            
    with open(caminho, 'w', encoding='utf-8') as f:
        json.dump(traducoes, f, indent=2, ensure_ascii=False)
    print(f"Atualizado {caminho}: {modificados} entradas sincronizadas.")

def atualizar_fma_catalog(caminho):
    if not os.path.exists(caminho):
        print(f"Não encontrado: {caminho}")
        return
    with open(caminho, 'r', encoding='utf-8') as f:
        cat = json.load(f)
    with open('data/manifesto.json', 'r', encoding='utf-8') as f:
        manifesto = json.load(f)
    
    mapa_pt = {p['id']: p.get('nome_pt') for p in manifesto.get('pecas', [])}
    
    modificados = 0
    if isinstance(cat, dict):
        for pid, item in cat.items():
            pt_correto = mapa_pt.get(pid)
            if pt_correto and isinstance(item, dict) and 'nome' in item and isinstance(item['nome'], dict):
                if item['nome'].get('pt') != pt_correto:
                    item['nome']['pt'] = pt_correto
                    modificados += 1
            
    with open(caminho, 'w', encoding='utf-8') as f:
        json.dump(cat, f, indent=2, ensure_ascii=False)
    print(f"Atualizado {caminho}: {modificados} itens sincronizados.")

if __name__ == '__main__':
    atualizar_manifesto('data/manifesto.json')
    atualizar_manifesto('modelos-normalizados/corpo-humano/manifesto.json')
    atualizar_manifesto('public/models/corpo-humano/manifesto.json')
    atualizar_traducoes_pt('data/traducoes-pt.json')
    atualizar_fma_catalog('data/fma_catalog.json')
    print("Concluído!")
