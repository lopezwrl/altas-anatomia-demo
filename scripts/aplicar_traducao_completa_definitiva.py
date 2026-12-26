# -*- coding: utf-8 -*-
"""
Aplica as traduções definitivas e atualiza todos os catálogos e manifestos do projeto.
Garante que todas as 2.234 peças tenham nome_pt médico e oficial.
"""
import json
import os
import sys
import re
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))
sys.path.insert(0, os.path.abspath('.'))
from tradutor_anatomico_completo import traduzir_termo
from traduzir_todos_termos_restantes import traduzir_qualquer_termo
from tradutor_206 import resolver_206
from mapa_88_definitivo import MAPA_88

def sanitizar_nome(nome_en, nome_pt, lado):
    if nome_en in MAPA_88:
        return MAPA_88[nome_en]

    realEnglishWords = re.compile(r'\b(artery|vein|muscle|nerve|bone|ligament|branch|system|part|left|right|tracheobronchial|bronchopulmonary|segment|cluster|set|organ|tissue|proper|great|small|middle|internal|external|ascending|descending|first|second|third|fourth|fifth|wall|root|trunk|sheath|joint|cavity|duct|phalanx|rib|cartilage|disk|ventricle|capsule)\b', re.IGNORECASE)
    
    if not nome_pt or 'Músculo órgão' in nome_pt or 'do(a)' in nome_pt or realEnglishWords.search(nome_pt):
        pt0 = resolver_206(nome_en, lado)
        if pt0 != nome_en and not realEnglishWords.search(pt0) and 'do(a)' not in pt0:
            return pt0
        pt1 = traduzir_termo(nome_en, lado)
        if 'Músculo órgão' in pt1 or realEnglishWords.search(pt1) or 'do(a)' in pt1:
            pt2 = traduzir_qualquer_termo(nome_en, lado)
            return pt2
        return pt1
    return nome_pt

def main():
    print("Iniciando aplicação de traduções definitivas...")
    
    # 1. Carregar arquivos principais
    with open('data/manifesto.json', 'r', encoding='utf-8') as f:
        manifesto = json.load(f)
    with open('data/traducoes-pt.json', 'r', encoding='utf-8') as f:
        traducoes = json.load(f)
    with open('data/fma_catalog.json', 'r', encoding='utf-8') as f:
        fma_catalog = json.load(f)

    # 2. Carregar subcatálogos se existirem
    sub_arquivos = {
        'muscles': 'data/muscles_pt.json',
        'vascular': 'data/vascular_pt.json',
        'bones': 'data/bones_pt.json',
        'organs': 'data/organs_pt.json',
        'nervous': 'data/nervous_pt.json'
    }
    sub_dados = {}
    for k, caminho in sub_arquivos.items():
        if os.path.exists(caminho):
            with open(caminho, 'r', encoding='utf-8') as f:
                sub_dados[k] = json.load(f)
        else:
            sub_dados[k] = {}

    atualizados_manifesto = 0
    atualizados_traducoes = 0
    atualizados_fma = 0

    for peca in manifesto['pecas']:
        pid = peca['id']
        nome_en = peca.get('nome_en', '')
        lado = peca.get('lado', '')
        
        # Obter tradução existente
        atual_trad = traducoes.get(pid)
        atual_fma = fma_catalog.get(pid, {}).get('nome', {}).get('pt') if pid in fma_catalog else None
        candidato = peca.get('nome_pt') or atual_trad or atual_fma

        nome_pt = sanitizar_nome(nome_en, candidato, lado)

        # Atualizar manifesto
        peca['nome_pt'] = nome_pt
        atualizados_manifesto += 1

        # Atualizar traducoes-pt.json
        traducoes[pid] = nome_pt
        atualizados_traducoes += 1

        # Atualizar fma_catalog.json se existir
        if pid in fma_catalog:
            if 'nome' in fma_catalog[pid]:
                fma_catalog[pid]['nome']['pt'] = nome_pt
                if 'en' not in fma_catalog[pid]['nome'] or fma_catalog[pid]['nome']['en'] == 'Muscle organ':
                    fma_catalog[pid]['nome']['en'] = nome_en
                if 'la' not in fma_catalog[pid]['nome'] or fma_catalog[pid]['nome']['la'] == 'Muscle organ':
                    fma_catalog[pid]['nome']['la'] = nome_en
            atualizados_fma += 1

        # Atualizar subcatálogos
        sis = peca.get('sistema', '')
        if sis == 'muscular' and 'muscles' in sub_dados:
            sub_dados['muscles'][pid] = nome_pt
        elif sis in ['arterial', 'venous', 'cardiac'] and 'vascular' in sub_dados:
            sub_dados['vascular'][pid] = nome_pt
        elif sis == 'skeletal' and 'bones' in sub_dados:
            sub_dados['bones'][pid] = nome_pt
        elif sis in ['nervous'] and 'nervous' in sub_dados:
            sub_dados['nervous'][pid] = nome_pt
        elif 'organs' in sub_dados:
            sub_dados['organs'][pid] = nome_pt

    # Salvar data/manifesto.json
    with open('data/manifesto.json', 'w', encoding='utf-8') as f:
        json.dump(manifesto, f, ensure_ascii=False, indent=2)

    # Replicar nos outros manifestos
    for extra_caminho in ['modelos-normalizados/corpo-humano/manifesto.json', 'public/models/corpo-humano/manifesto.json']:
        if os.path.exists(extra_caminho):
            with open(extra_caminho, 'w', encoding='utf-8') as f:
                json.dump(manifesto, f, ensure_ascii=False, indent=2)

    # Salvar data/traducoes-pt.json
    with open('data/traducoes-pt.json', 'w', encoding='utf-8') as f:
        json.dump(traducoes, f, ensure_ascii=False, indent=2)

    # Salvar data/fma_catalog.json
    with open('data/fma_catalog.json', 'w', encoding='utf-8') as f:
        json.dump(fma_catalog, f, ensure_ascii=False, indent=2)

    # Salvar subcatálogos
    for k, caminho in sub_arquivos.items():
        if k in sub_dados and sub_dados[k]:
            with open(caminho, 'w', encoding='utf-8') as f:
                json.dump(sub_dados[k], f, ensure_ascii=False, indent=2)

    print(f"Sucesso! Manifesto: {atualizados_manifesto} peças, Traduções: {len(traducoes)}, FMA: {atualizados_fma}.")

if __name__ == "__main__":
    main()
