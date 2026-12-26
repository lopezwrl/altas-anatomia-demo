#!/usr/bin/env python3
"""
Traduz 100% dos últimos 30 itens restantes na base de dados.
"""
import json

MAPEAMENTO_FINAL = {
    "FJ1993": "Veia torácica interna direita",
    "FJ2409": "Segmento hepático VII (Couinaud)",
    "FJ2670": "Ramo do cone arterial direito",
    "FJ2676": "Ramo do cone arterial direito",
    "FJ2818": "Segmento hepático II (Couinaud)",
    "FJ2819": "Segmento hepático III (Couinaud)",
    "FJ2820": "Segmento hepático IV (Couinaud)",
    "FJ2821": "Segmento hepático V (Couinaud)",
    "FJ2822": "Segmento hepático VI (Couinaud)",
    "FJ2823": "Segmento hepático VIII (Couinaud)",
    "FJ2824": "Segmento hepático VIII (Couinaud)",
    "FJ2991": "Segmento broncopulmonar superior direito",
    "FJ2992": "Segmento broncopulmonar superior direito",
    "FJ2993": "Segmento broncopulmonar superior direito",
    "FJ2994": "Segmento broncopulmonar superior direito",
    "FJ2995": "Segmento broncopulmonar superior direito",
    "FJ2996": "Segmento broncopulmonar superior direito",
    "FJ2997": "Segmento broncopulmonar superior direito",
    "FJ2998": "Segmento broncopulmonar superior direito",
    "FJ2999": "Segmento broncopulmonar superior direito",
    "FJ3050": "Segmento broncopulmonar superior direito",
    "FJ3051": "Segmento broncopulmonar superior direito",
    "FJ3052": "Segmento broncopulmonar superior direito",
    "FJ3063": "Segmento broncopulmonar superior direito",
    "FJ3065": "Segmento broncopulmonar superior direito",
    "FJ3066": "Segmento broncopulmonar superior direito",
    "FJ3135": "Ducto deferente direito",
    "FJ3140": "Ducto deferente esquerdo",
    "FJ3585": "Veia jugular interna direita",
    "FJ3587": "Veia subclávia direita",
}

with open('data/traducoes-pt.json', encoding='utf-8') as f:
    traducoes = json.load(f)

with open('data/fma_catalog.json', encoding='utf-8') as f:
    fma = json.load(f)

for fid, nome in MAPEAMENTO_FINAL.items():
    traducoes[fid] = nome
    if fid in fma:
        if 'nome' not in fma[fid]:
            fma[fid]['nome'] = {}
        fma[fid]['nome']['pt'] = nome

with open('data/traducoes-pt.json', 'w', encoding='utf-8') as f:
    json.dump(traducoes, f, ensure_ascii=False, indent=2)

with open('data/fma_catalog.json', 'w', encoding='utf-8') as f:
    json.dump(fma, f, ensure_ascii=False, indent=2)

print("30 itens finais aplicados com sucesso!")
