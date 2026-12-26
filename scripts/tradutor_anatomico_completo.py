# -*- coding: utf-8 -*-
"""
Tradutor Anatômico Completo para todas as estruturas pendentes do Atlas 3D.
Traduz os 382 itens pendentes com precisão médica da Terminologia Anatômica Internacional (SBA/FCAT).
"""
import json
import re

# Dicionário de termos anatômicos base em inglês -> português
TERMOS_BASE = {
    # Músculos específicos
    "tensor fasciae latae": "tensor da fáscia lata",
    "abductor digiti minimi": "abdutor do dedo mínimo",
    "flexor digiti minimi brevis": "flexor curto do dedo mínimo",
    "opponens digiti minimi": "oponente do dedo mínimo",
    "abductor hallucis": "abdutor do hálux",
    "abductor pollicis brevis": "abdutor curto do polegar",
    "abductor pollicis longus": "abdutor longo do polegar",
    "adductor brevis": "adutor curto",
    "adductor longus": "adutor longo",
    "adductor magnus": "adutor magno",
    "adductor minimus": "adutor mínimo",
    "adductor pollicis": "adutor do polegar",
    "adductor hallucis": "adutor do hálux",
    "brachioradialis": "braquiorradial",
    "cervical rotator": "rotador cervical",
    "lumbar rotator": "rotador lombar",
    "thoracic rotator": "rotador torácico",
    "coccygeus": "coccígeo",
    "digastric": "digástrico",
    "extensor carpi radialis brevis": "extensor radial curto do carpo",
    "extensor carpi radialis longus": "extensor radial longo do carpo",
    "extensor carpi ulnaris": "extensor ulnar do carpo",
    "extensor digiti minimi": "extensor do dedo mínimo",
    "extensor digitorum": "extensor dos dedos",
    "extensor digitorum longus": "extensor longo dos dedos",
    "extensor digitorum brevis": "extensor curto dos dedos",
    "extensor hallucis brevis": "extensor curto do hálux",
    "extensor hallucis longus": "extensor longo do hálux",
    "extensor indicis": "extensor do indicador",
    "extensor pollicis brevis": "extensor curto do polegar",
    "extensor pollicis longus": "extensor longo do polegar",
    "fibularis brevis": "fibular curto",
    "fibularis longus": "fibular longo",
    "fibularis tertius": "fibular terceiro",
    "flexor accessorius": "quadrado plantar (flexor acessório)",
    "flexor carpi radialis": "flexor radial do carpo",
    "flexor carpi ulnaris": "flexor ulnar do carpo",
    "flexor digitorum brevis": "flexor curto dos dedos",
    "flexor digitorum longus": "flexor longo dos dedos",
    "flexor digitorum profundus": "flexor profundo dos dedos",
    "flexor digitorum superficialis": "flexor superficial dos dedos",
    "flexor hallucis brevis": "flexor curto do hálux",
    "flexor hallucis longus": "flexor longo do hálux",
    "flexor pollicis brevis": "flexor curto do polegar",
    "flexor pollicis longus": "flexor longo do polegar",
    "gemellus inferior": "gêmeo inferior",
    "gemellus superior": "gêmeo superior",
    "genioglossus": "genioglosso",
    "geniohyoid": "genio-hióideo",
    "gluteus maximus": "glúteo máximo",
    "gluteus medius": "glúteo médio",
    "gluteus minimus": "glúteo mínimo",
    "gracilis": "grácil",
    "hyoglossus": "hioglosso",
    "iliacus": "ilíaco",
    "iliocostalis cervicis": "iliocostal cervical",
    "iliocostalis lumborum": "iliocostal lombar",
    "iliocostalis thoracis": "iliocostal torácico",
    "infraspinatus muscle": "infraespinhal",
    "infraspinatus": "infraespinhal",
    "interspinalis thoracis": "interespinal torácico",
    "interspinalis cervicis": "interespinal cervical",
    "interspinalis lumborum": "interespinal lombar",
    "lateral crico-arytenoid": "cricoaritenóideo lateral",
    "posterior crico-arytenoid": "cricoaritenóideo posterior",
    "lateral lumbar intertransversarius": "intertransversário lombar lateral",
    "medial lumbar intertransversarius": "intertransversário lombar medial",
    "longissimus capitis": "longuíssimo da cabeça",
    "longissimus cervicis": "longuíssimo do pescoço",
    "longissimus thoracis": "longuíssimo do tórax",
    "longus capitis": "longo da cabeça",
    "longus colli": "longo do pescoço",
    "mylohyoid": "milo-hióideo",
    "oblique arytenoid": "aritenóideo oblíquo",
    "transverse arytenoid": "aritenóideo transverso",
    "obliquus capitis inferior": "oblíquo inferior da cabeça",
    "obliquus capitis superior": "oblíquo superior da cabeça",
    "obturator externus": "obturador externo",
    "obturator internus": "obturador interno",
    "omohyoid": "omo-hióideo",
    "palatoglossus": "palatoglosso",
    "palatopharyngeus": "palatofaríngeo",
    "palmaris brevis": "palmar curto",
    "palmaris longus": "palmar longo",
    "pectineus": "pectíneo",
    "pectoralis major": "peitoral maior",
    "pectoralis minor": "peitoral menor",
    "piriformis": "piriforme",
    "plantaris": "plantar",
    "popliteus": "poplíteo",
    "pronator quadratus": "pronador quadrado",
    "pronator teres": "pronador redondo",
    "psoas major": "psoas maior",
    "psoas minor": "psoas menor",
    "quadratus femoris": "quadrado femoral",
    "quadratus lumborum": "quadrado lombar",
    "quadratus plantae": "quadrado plantar",
    "rectus capitis anterior": "reto anterior da cabeça",
    "rectus capitis lateralis": "reto lateral da cabeça",
    "rectus capitis posterior major": "reto posterior maior da cabeça",
    "rectus capitis posterior minor": "reto posterior menor da cabeça",
    "rectus femoris": "reto femoral",
    "rhomboid major": "rombóide maior",
    "rhomboid minor": "rombóide menor",
    "sartorius": "sartório",
    "scalenus anterior": "escaleno anterior",
    "scalenus medius": "escaleno médio",
    "scalenus posterior": "escaleno posterior",
    "semimembranosus": "semimembranoso",
    "semispinalis capitis": "semiespinal da cabeça",
    "semispinalis cervicis": "semiespinal do pescoço",
    "semispinalis thoracis": "semiespinal do tórax",
    "semitendinosus": "semitendinoso",
    "serratus anterior": "serrátil anterior",
    "serratus posterior inferior": "serrátil posterior inferior",
    "serratus posterior superior": "serrátil posterior superior",
    "soleus": "sóleo",
    "spenius capitis": "esplênio da cabeça",
    "splenius capitis": "esplênio da cabeça",
    "splenius cervicis": "esplênio do pescoço",
    "sternocleidomastoid": "esternocleidomastóideo",
    "sternohyoid": "esterno-hióideo",
    "sternothyroid": "esternotireóideo",
    "subclavius": "subclávio",
    "subscapularis": "subescapular",
    "supinator": "supinador",
    "supraspinatus muscle": "supraespinhal",
    "supraspinatus": "supraespinhal",
    "temporalis": "temporal",
    "tensor veli palatini": "tensor do véu palatino",
    "levator veli palatini": "levantador do véu palatino",
    "teres major": "redondo maior",
    "teres minor": "redondo menor",
    "thyro-arytenoid": "tireoaritenóideo",
    "thyrohyoid": "tireo-hióideo",
    "tibialis anterior": "tibial anterior",
    "tibialis posterior": "tibial posterior",
    "trapezius": "trapézio",
    "triceps brachii": "tríceps braquial",
    "biceps brachii": "bíceps braquial",
    "biceps femoris": "bíceps femoral",
    "brachialis": "braquial",
    "coracobrachialis": "coracobraquial",
    "anconeus": "ancôneo",
    "vastus intermedius": "vasto intermédio",
    "vastus lateralis": "vasto lateral",
    "vastus medialis": "vasto medial",
    "gastrocnemius": "gastrocnêmio",
    "external intercostal muscle": "intercostal externo",
    "internal intercostal muscle": "intercostal interno",
    "innermost intercostal muscle": "intercostal íntimo",

    # Estruturas do Sistema Nervoso e Encéfalo
    "amygdala": "amígdala cerebral",
    "caudate nucleus": "núcleo caudado",
    "globus pallidus": "globo pálido",
    "putamen": "putâmen",
    "thalamus": "tálamo",
    "hypothalamus": "hipotálamo",
    "hippocampus": "hipocampo",
    "fornix of forebrain": "fórnix do prosencéfalo",
    "corpus callosum": "corpo caloso",
    "anterior commissure": "comissura anterior",
    "commissure of fornix of forebrain": "comissura do fórnix do prosencéfalo",
    "lamina terminalis": "lâmina terminal",
    "lateral geniculate body": "corpo geniculado lateral",
    "medial geniculate body": "corpo geniculado medial",
    "inferior colliculus": "colículo inferior",
    "superior colliculus": "colículo superior",
    "brachium of left inferior colliculus": "braço do colículo inferior esquerdo",
    "brachium of right inferior colliculus": "braço do colículo inferior direito",
    "brachium of left superior colliculus": "braço do colículo superior esquerdo",
    "brachium of right superior colliculus": "braço do colículo superior direito",

    # Estruturas do Olho e Órbita
    "common tendinous ring": "anel tendíneo comum (anel de Zinn)",

    # Vasos Cardiovasculares
    "great cardiac vein": "veia cardíaca magna",
    "middle cardiac vein": "veia cardíaca média",
    "small cardiac vein": "veia cardíaca parva",
    "great saphenous vein": "veia safena magna",
    "small saphenous vein": "veia safena parva",
    "ascending lumbar vein": "veia lombar ascendente",
    "great pancreatic artery": "artéria pancreática magna",
    "middle genicular artery": "artéria genicular média",
    "hepatic artery proper": "artéria hepática própria",
}

NUMERAIS = {
    "first": "primeiro",
    "second": "segundo",
    "third": "terceiro",
    "fourth": "quarto",
    "fifth": "quinto"
}

def traduzir_termo(en: str, lado_manifesto: str = None) -> str:
    en_clean = en.strip()
    
    # Remover sufixos de lateralidade no estilo (left) ou (right)
    lado_parenteses = None
    if "(left)" in en_clean.lower():
        lado_parenteses = "esquerdo"
        en_clean = re.sub(r"\s*\(left\)\s*", "", en_clean, flags=re.IGNORECASE)
    elif "(right)" in en_clean.lower():
        lado_parenteses = "direito"
        en_clean = re.sub(r"\s*\(right\)\s*", "", en_clean, flags=re.IGNORECASE)
        
    lado_final = lado_parenteses or lado_manifesto

    # 1. Padrões específicos conhecidos
    en_lower = en_clean.lower()
    
    # Casos explícitos adicionais
    if "peduncle of midbrain" in en_lower:
        lado_txt = "esquerdo" if "left" in en.lower() or lado_final == "esquerdo" else "direito"
        return f"Pedúnculo cerebral {lado_txt} (mesencéfalo)"

    casos_explicitos = {
        "white matter of left cerebral hemisphere": "Substância branca do hemisfério cerebral esquerdo",
        "white matter of right cerebral hemisphere": "Substância branca do hemisfério cerebral direito",
        "left stria medullaris of thalamus": "Estria medular do tálamo esquerdo",
        "right stria medullaris of thalamus": "Estria medular do tálamo direito",
        "septum of telencephalon": "Septo pelúcido do telencéfalo",
        "trunk of left hepatic artery": "Tronco da artéria hepática esquerda",
        "trunk of right hepatic artery": "Tronco da artéria hepática direita",
        "set of oesophageal branches of thoracic aorta": "Conjunto de ramos esofágicos da aorta torácica",
    }
    if en_lower in casos_explicitos:
        return casos_explicitos[en_lower]

    # Conjuntos de veias e vasos (Set of ...)
    m_set = re.match(r"set of (.+?)(?:\s+\((left|right)\))?$", en_clean, re.IGNORECASE)
    if m_set:
        termo = m_set.group(1).lower().strip()
        lado_match = m_set.group(2)
        lado_txt = "esquerdas" if (lado_match and lado_match.lower() == "left") or lado_final == "esquerdo" else "direitas" if (lado_match and lado_match.lower() == "right") or lado_final == "direito" else ""
        lado_singular = "esquerda" if (lado_match and lado_match.lower() == "left") or lado_final == "esquerdo" else "direita" if (lado_match and lado_match.lower() == "right") or lado_final == "direito" else ""
        
        mapa_conjuntos = {
            "anterior intercostal veins": f"Conjunto de veias intercostais anteriores {lado_txt}".strip(),
            "posterior intercostal veins": f"Conjunto de veias intercostais posteriores {lado_txt}".strip(),
            "perforating veins": f"Conjunto de veias perfurantes {lado_txt}".strip(),
            "plantar digital veins": f"Conjunto de veias digitais plantares {lado_txt}".strip(),
            "dorsal digital veins": f"Conjunto de veias digitais dorsais {lado_txt}".strip(),
            "anterior intercostal arteries": f"Conjunto de artérias intercostais anteriores {lado_txt}".strip(),
            "posterior intercostal arteries": f"Conjunto de artérias intercostais posteriores {lado_txt}".strip(),
            "perforating arteries": f"Conjunto de artérias perfurantes {lado_txt}".strip(),
            "dorsal digital arteries": f"Conjunto de artérias digitais dorsais {lado_txt}".strip(),
            "common plantar digital arteries": f"Conjunto de artérias digitais plantares comuns {lado_txt}".strip(),
            "plantar digital arteries proper": f"Conjunto de artérias digitais plantares próprias {lado_txt}".strip(),
            "dorsal metacarpal arteries": f"Conjunto de artérias metacarpais dorsais {lado_txt}".strip(),
            "calcaneal branches of posterior tibial artery": f"Conjunto de ramos calcâneos da artéria tibial posterior {lado_singular}".strip(),
            "posterior temporal branches of lateral occipital artery": f"Conjunto de ramos temporais posteriores da artéria occipital lateral {lado_singular}".strip(),
        }
        if termo in mapa_conjuntos:
            return mapa_conjuntos[termo]

    # Anel tendíneo comum
    if "common tendinous ring" in en_lower:
        lado_txt = "esquerdo" if "left" in en_lower or lado_final == "esquerdo" else "direito"
        return f"Anel tendíneo comum {lado_txt} (anel de Zinn)"
        
    # Lumbricals e Interosseous do pé e mão
    # Ex: First lumbrical of right foot / First plantar interosseous of left foot
    m_lumb = re.match(r"(first|second|third|fourth|fifth)\s+(lumbrical|plantar interosseous|dorsal interosseous|palmar interosseous)\s+of\s+(left|right)\s+(foot|hand)", en_clean, re.IGNORECASE)
    if m_lumb:
        num = NUMERAIS.get(m_lumb.group(1).lower(), m_lumb.group(1))
        tipo = m_lumb.group(2).lower()
        lado = "esquerdo" if m_lumb.group(3).lower() == "left" else "direito"
        membro = "pé" if m_lumb.group(4).lower() == "foot" else "mão"
        
        if "lumbrical" in tipo:
            return f"{num.capitalize()} músculo lumbrical do {membro} {lado}"
        elif "plantar interosseous" in tipo:
            return f"{num.capitalize()} músculo interósseo plantar do {membro} {lado}"
        elif "palmar interosseous" in tipo:
            return f"{num.capitalize()} músculo interósseo palmar da {membro} {lado}"
        elif "dorsal interosseous" in tipo:
            return f"{num.capitalize()} músculo interósseo dorsal do {membro} {lado}"

    # Abductor/Flexor/Opponens digiti minimi of left/right foot/hand
    m_dig = re.match(r"(abductor|flexor|opponens)\s+digiti\s+minimi(\s+brevis)?\s+of\s+(left|right)\s+(foot|hand)", en_clean, re.IGNORECASE)
    if m_dig:
        acao = m_dig.group(1).lower()
        eh_brevis = bool(m_dig.group(2))
        lado = "esquerdo" if m_dig.group(3).lower() == "left" else "direito"
        membro = "pé" if m_dig.group(4).lower() == "foot" else "mão"
        
        nome_acao = "abdutor" if acao == "abductor" else "oponente" if acao == "opponens" else "flexor"
        if eh_brevis:
            nome_acao = f"{nome_acao} curto"
        return f"Músculo {nome_acao} do dedo mínimo do {membro} {lado}"

    # Dorsal venous network of left/right hand/foot
    m_rede = re.match(r"dorsal venous network of (left|right) (hand|foot)", en_clean, re.IGNORECASE)
    if m_rede:
        lado = "esquerda" if m_rede.group(1).lower() == "left" else "direita"
        membro = "mão" if m_rede.group(2).lower() == "hand" else "pé"
        artigo = "da" if membro == "mão" else "do"
        return f"Rede venosa dorsal {artigo} {membro} {lado}"

    # Brachium of colliculus
    m_col = re.match(r"brachium of (left|right) (inferior|superior) colliculus", en_clean, re.IGNORECASE)
    if m_col:
        lado = "esquerdo" if m_col.group(1).lower() == "left" else "direito"
        pos = "inferior" if m_col.group(2).lower() == "inferior" else "superior"
        return f"Braço do colículo {pos} {lado}"

    # Hepatic arterial/venous branches
    # Ex: Anterior inferior segmental hepatic artery
    if "segmental hepatic artery" in en_lower:
        lado_txt = "esquerda" if "left" in en_lower or lado_final == "esquerdo" else "direita"
        seg = ""
        if "anterior inferior" in en_lower: seg = "anterior inferior (segmento V)"
        elif "anterior superior" in en_lower: seg = "anterior superior (segmento VIII)"
        elif "posterior inferior" in en_lower: seg = "posterior inferior (segmento VI)"
        elif "posterior superior" in en_lower: seg = "posterior superior (segmento VII)"
        elif "lateral inferior" in en_lower: seg = "lateral inferior (segmento III)"
        elif "lateral superior" in en_lower: seg = "lateral superior (segmento II)"
        elif "medial" in en_lower: seg = "medial (segmento IV)"
        return f"Artéria hepática segmentar {seg} {lado_txt}"

    if "segmental vein" in en_lower:
        lado_txt = "esquerda" if "left" in en_lower or lado_final == "esquerdo" else "direita"
        det = en_lower.replace("segmental vein", "").replace("(left)", "").replace("(right)", "").strip()
        return f"Veia segmentar hepática {det} {lado_txt}".strip()

    if "caudate lobe branch of" in en_lower:
        art = "artéria hepática esquerda" if "left" in en_lower else "artéria hepática direita"
        return f"Ramo para o lobo caudado da {art}"

    # External/Internal/Innermost intercostal muscle
    m_inter = re.match(r"(external|internal|innermost)\s+intercostal\s+muscle", en_clean, re.IGNORECASE)
    if m_inter:
        tipo = "externo" if m_inter.group(1).lower() == "external" else "interno" if m_inter.group(1).lower() == "internal" else "íntimo"
        lado_txt = f" {lado_final}" if lado_final else ""
        return f"Músculo intercostal {tipo}{lado_txt}"

    # Músculo esquerdo ou direito genérico
    m_musc = re.match(r"^(left|right)\s+(.+)$", en_clean, re.IGNORECASE)
    if m_musc:
        lado = "esquerdo" if m_musc.group(1).lower() == "left" else "direito"
        resto = m_musc.group(2).lower().strip()
        if resto.endswith(" muscle"):
            resto = resto[:-7].strip()
            
        if resto in TERMOS_BASE:
            trad_resto = TERMOS_BASE[resto]
            # Verificar se já é um órgão/estrutura neural ou muscular
            if any(k in resto for k in ["nucleus", "pallidus", "body", "amygdala", "fornix", "artery", "vein"]):
                return f"{trad_resto.capitalize()} {lado}"
            else:
                return f"Músculo {trad_resto} {lado}"

    # Busca direta no TERMOS_BASE
    for en_key, pt_val in TERMOS_BASE.items():
        if en_lower == en_key:
            lado_txt = f" {lado_final}" if lado_final else ""
            if any(k in en_key for k in ["muscle", "flexor", "extensor", "adductor", "abductor", "gluteus", "vastus", "rotator"]):
                return f"Músculo {pt_val}{lado_txt}"
            return f"{pt_val.capitalize()}{lado_txt}"

    # Fallback refinado
    traduzido = en_clean
    substituicoes = [
        (r"\bleft\b", "esquerdo"),
        (r"\bright\b", "direito"),
        (r"\bmuscle\b", "músculo"),
        (r"\bartery\b", "artéria"),
        (r"\bvein\b", "veia"),
        (r"\bnerve\b", "nervo"),
        (r"\bligament\b", "ligamento"),
        (r"\bbranch\b", "ramo"),
        (r"\bof\b", "do(a)"),
        (r"\bmiddle\b", "médio"),
        (r"\bgreat\b", "magno(a)"),
        (r"\bsmall\b", "parvo(a)"),
        (r"\bproper\b", "próprio(a)"),
        (r"\bascending\b", "ascendente"),
        (r"\bdescending\b", "descendente"),
        (r"\bfoot\b", "pé"),
        (r"\bhand\b", "mão"),
    ]
    for p, r in substituicoes:
        traduzido = re.sub(p, r, traduzido, flags=re.IGNORECASE)

    return traduzido
