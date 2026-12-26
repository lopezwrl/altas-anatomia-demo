# -*- coding: utf-8 -*-
"""
Traduz com perfeição anatômica (SBA) todas as 85 estruturas remanescentes que usavam o fallback 'Estrutura (...)'.
"""
import json

MAPA_85 = {
    "FJ1448": "Linha alba do abdome",
    "FJ1543": "Músculo espinal do tórax",
    "FJ1543M": "Músculo espinal do pescoço",
    "FJ1738": "Aqueduto cerebral (de Sylvius)",
    "FJ1743": "Habênula",
    "FJ1748": "Ínsula esquerda (córtex insular)",
    "FJ1749": "Ínsula direita (córtex insular)",
    "FJ1752": "Forame interventricular (de Monro)",
    "FJ1763": "Fossa interpeduncular",
    "FJ1768": "Corpo mamilar",
    "FJ1769": "Bulbo (medula oblonga)",
    "FJ1770": "Mesencéfalo",
    "FJ1771": "Quiasma óptico",
    "FJ1778": "Estria terminal esquerda",
    "FJ1780": "Túber cinéreo",
    "FJ1791": "Lobo occipital esquerdo",
    "FJ1792": "Lobo occipital direito",
    "FJ1795": "Glândula pineal (epífise)",
    "FJ1796": "Glândula hipófise (pituitária)",
    "FJ1799": "Comissura posterior",
    "FJ1811": "Fossa interpeduncular",
    "FJ1815": "Corpo mamilar",
    "FJ1817": "Mesencéfalo",
    "FJ1818": "Quiasma óptico",
    "FJ1825": "Estria terminal",
    "FJ1828": "Túber cinéreo",
    "FJ1831": "Bulbo (medula oblonga)",
    "FJ1835": "Lóbulo parietal superior esquerdo",
    "FJ1836": "Lóbulo parietal superior direito",
    "FJ2085": "Arco plantar profundo esquerdo",
    "FJ2169": "Arco plantar profundo direito",
    "FJ2227": "Arco palmar profundo esquerdo",
    "FJ2229": "Arco venoso palmar profundo esquerdo",
    "FJ2248": "Arco palmar superficial arterial esquerdo",
    "FJ2249": "Arco venoso palmar superficial esquerdo",
    "FJ2279": "Arco palmar profundo direito",
    "FJ2281": "Arco venoso palmar profundo direito",
    "FJ2300": "Arco palmar superficial arterial direito",
    "FJ2301": "Arco venoso palmar superficial direito",
    "FJ2314": "Artéria radial do indicador esquerda",
    "FJ2332": "Artéria radial do indicador esquerda",
    "FJ2338": "Artéria principal do polegar esquerda",
    "FJ2339": "Artéria principal do polegar esquerda",
    "FJ2342": "Artéria radial do indicador direita",
    "FJ2363": "Artéria radial do indicador direita",
    "FJ2371": "Artéria principal do polegar direita",
    "FJ2372": "Artéria principal do polegar direita",
    "FJ2749": "Rafe faríngea",
    "FJ2774": "Músculo ariepiglótico esquerdo",
    "FJ2777": "Cone elástico da laringe esquerdo",
    "FJ2786": "Membrana tireo-hióidea esquerda",
    "FJ2788": "Músculo vocal esquerdo",
    "FJ2791": "Músculo ariepiglótico direito",
    "FJ2794": "Cone elástico da laringe direito",
    "FJ2804": "Membrana tireo-hióidea direita",
    "FJ2806": "Músculo vocal direito",
    "FJ2810": "Pele e tecido subcutâneo",
    "FJ2812": "Supercílio (sobrancelha)",
    "FJ2814": "Lábios da boca",
    "FJ2815": "Pilosidade pubiana",
    "FJ3134": "Glande do pênis",
    "FJ3139": "Próstata",
    "FJ3148": "Uretra masculina",
    "FJ3149": "Bexiga urinária",
    "FJ3153": "Processo xifoide do esterno",
    "FJ3154": "Décima vértebra torácica (T10)",
    "FJ3155": "Décima primeira vértebra torácica (T11)",
    "FJ3156": "Décima segunda vértebra torácica (T12)",
    "FJ3170": "Sexta vértebra cervical (C6)",
    "FJ3171": "Sexta vértebra torácica (T6)",
    "FJ3172": "Sétima vértebra cervical (C7)",
    "FJ3173": "Sétima vértebra torácica (T7)",
    "FJ3174": "Oitava vértebra torácica (T8)",
    "FJ3175": "Nona vértebra torácica (T9)",
    "FJ3176": "Vértebra atlas (C1)",
    "FJ3177": "Vértebra áxis (C2)",
    "FJ3199": "Osso etmoide",
    "FJ3269": "Maxila esquerda",
    "FJ3285": "Osso piramidal (triquetro) esquerdo",
    "FJ3289": "Mandíbula",
    "FJ3290": "Manúbrio do esterno",
    "FJ3375": "Maxila direita",
    "FJ3390": "Osso piramidal (triquetro) direito",
    "FJ3393": "Osso sacro",
    "FJ3395": "Osso vômer"
}

def atualizar_manifesto(caminho):
    with open(caminho, 'r', encoding='utf-8') as f:
        dados = json.load(f)
    modificados = 0
    for p in dados.get('pecas', []):
        pid = p['id']
        if pid in MAPA_85:
            p['nome_pt'] = MAPA_85[pid]
            p['tem_traducao_pt'] = True
            modificados += 1
    with open(caminho, 'w', encoding='utf-8') as f:
        json.dump(dados, f, indent=2, ensure_ascii=False)
    print(f"Atualizado {caminho}: {modificados} itens.")

def atualizar_traducoes(caminho):
    with open(caminho, 'r', encoding='utf-8') as f:
        t = json.load(f)
    for pid, nome in MAPA_85.items():
        t[pid] = nome
    with open(caminho, 'w', encoding='utf-8') as f:
        json.dump(t, f, indent=2, ensure_ascii=False)
    print(f"Atualizado {caminho}")

def atualizar_fma(caminho):
    with open(caminho, 'r', encoding='utf-8') as f:
        cat = json.load(f)
    modificados = 0
    for pid, nome in MAPA_85.items():
        if pid in cat:
            cat[pid]['nome']['pt'] = nome
            modificados += 1
    with open(caminho, 'w', encoding='utf-8') as f:
        json.dump(cat, f, indent=2, ensure_ascii=False)
    print(f"Atualizado {caminho}: {modificados} itens.")

if __name__ == '__main__':
    atualizar_manifesto('data/manifesto.json')
    atualizar_manifesto('modelos-normalizados/corpo-humano/manifesto.json')
    atualizar_manifesto('public/models/corpo-humano/manifesto.json')
    atualizar_traducoes('data/traducoes-pt.json')
    atualizar_fma('data/fma_catalog.json')
    print("Pronto!")

