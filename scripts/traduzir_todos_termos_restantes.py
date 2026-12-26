# -*- coding: utf-8 -*-
"""
Traduz todas as 399 estruturas restantes que ainda tinham palavras em inglês ou fragmentos 'do(a)'.
"""
import json
import re

MAPA_TERMOS_EXATOS = {
    "celiac trunk": "Tronco celíaco",
    "sphenoid bone": "Osso esfenoide",
    "ethmoid bone": "Osso etmoide",
    "frontal bone": "Osso frontal",
    "occipital bone": "Osso occipital",
    "mandible": "Mandíbula",
    "hyoid bone": "Osso hióide",
    "sacrum": "Osso sacro",
    "coccyx": "Cóccix",
    "sternum": "Esterno",
}

def traduzir_qualquer_termo(en: str, lado_manifesto: str = None) -> str:
    en_clean = en.strip()
    
    # Lateralidade entre parênteses
    lado_parenteses = None
    if "(left)" in en_clean.lower():
        lado_parenteses = "esquerdo"
        en_clean = re.sub(r"\s*\(left\)\s*", "", en_clean, flags=re.IGNORECASE).strip()
    elif "(right)" in en_clean.lower():
        lado_parenteses = "direito"
        en_clean = re.sub(r"\s*\(right\)\s*", "", en_clean, flags=re.IGNORECASE).strip()
        
    lado = lado_parenteses or lado_manifesto
    en_lower = en_clean.lower()

    if en_lower in MAPA_TERMOS_EXATOS:
        return MAPA_TERMOS_EXATOS[en_lower]

    # Dentes (Teeth)
    # Ex: Left lower first secondary molar tooth
    m_tooth = re.match(r"(left|right)\s+(lower|upper)\s+(first|second|third)?\s*(secondary|primary)?\s*(molar|premolar|incisor|canine)\s+tooth", en_clean, re.IGNORECASE)
    if m_tooth:
        ld = "esquerdo" if m_tooth.group(1).lower() == "left" else "direito"
        pos = "inferior" if m_tooth.group(2).lower() == "lower" else "superior"
        num = {"first": "primeiro", "second": "segundo", "third": "terceiro"}.get(m_tooth.group(3).lower() if m_tooth.group(3) else "", "")
        tipo = {"molar": "molar", "premolar": "pré-molar", "incisor": "incisivo", "canine": "canino"}.get(m_tooth.group(5).lower(), m_tooth.group(5))
        return f"{num.capitalize()} dente {tipo} {pos} {ld}".strip()

    # Ossos do carpo/tarso/crânio
    # Ex: Right first metacarpal bone / Right cuboid bone
    m_bone = re.match(r"(left|right)?\s*(first|second|third|fourth|fifth)?\s*(metacarpal|metatarsal|cuboid|intermediate cuneiform|lateral cuneiform|medial cuneiform|lacrimal|nasal|palatine|parietal|temporal|zygomatic|scaphoid|lunate|triquetrum|pisiform|trapezium|trapezoid|capitate|hamate|calcaneus|talus|navicular)\s+bone", en_clean, re.IGNORECASE)
    if m_bone:
        ld = "esquerdo" if (m_bone.group(1) and m_bone.group(1).lower() == "left") or lado == "esquerdo" else "direito" if (m_bone.group(1) and m_bone.group(1).lower() == "right") or lado == "direito" else ""
        num = {"first": "primeiro", "second": "segundo", "third": "terceiro", "fourth": "quarto", "fifth": "quinto"}.get(m_bone.group(2).lower() if m_bone.group(2) else "", "")
        nome_osso = {
            "metacarpal": "metacarpal",
            "metatarsal": "metatarsal",
            "cuboid": "cuboide",
            "intermediate cuneiform": "cuneiforme intermédio",
            "lateral cuneiform": "cuneiforme lateral",
            "medial cuneiform": "cuneiforme medial",
            "lacrimal": "lacrimal",
            "nasal": "nasal",
            "palatine": "palatino",
            "parietal": "parietal",
            "temporal": "temporal",
            "zygomatic": "zigomático",
            "scaphoid": "escafóide",
            "lunate": "semilunar",
            "triquetrum": "piramidal",
            "pisiform": "pisiforme",
            "trapezium": "trapézio",
            "trapezoid": "trapezoide",
            "capitate": "capitato",
            "hamate": "hamato",
            "calcaneus": "calcâneo",
            "talus": "tálus",
            "navicular": "navicular",
        }.get(m_bone.group(3).lower(), m_bone.group(3))
        
        if num:
            return f"{num.capitalize()} osso {nome_osso} {ld}".strip()
        else:
            return f"Osso {nome_osso} {ld}".strip()

    # Sesamoid bone of right/left foot
    m_sesamoid = re.match(r"sesamoid bone of (left|right) (foot|hand)", en_clean, re.IGNORECASE)
    if m_sesamoid:
        ld = "esquerdo" if m_sesamoid.group(1).lower() == "left" else "direito"
        mb = "pé" if m_sesamoid.group(2).lower() == "foot" else "mão"
        return f"Osso sesamoide do {mb} {ld}"

    # Vasos principais com external/internal iliac/jugular
    # Ex: Left external iliac artery / Right internal jugular vein
    m_vaso = re.match(r"(left|right)\s+(external|internal)?\s*(iliac|jugular|pudendal|femoral|carotid|subclavian|axillary|brachial|radial|ulnar|popliteal|tibial)\s+(artery|vein)", en_clean, re.IGNORECASE)
    if m_vaso:
        ld = "esquerda" if m_vaso.group(1).lower() == "left" else "direita"
        tipo_vaso = "artéria" if m_vaso.group(4).lower() == "artery" else "veia"
        ext_int = "externa" if m_vaso.group(2) and m_vaso.group(2).lower() == "external" else "interna" if m_vaso.group(2) and m_vaso.group(2).lower() == "internal" else ""
        nome_reg = {
            "iliac": "ilíaca", "jugular": "jugular", "pudendal": "pudenda",
            "femoral": "femoral", "carotid": "carótida", "subclavian": "subclávia",
            "axillary": "axilar", "brachial": "braquial", "radial": "radial",
            "ulnar": "ulnar", "popliteal": "poplítea", "tibial": "tibial"
        }.get(m_vaso.group(3).lower(), m_vaso.group(3))
        
        partes = [tipo_vaso.capitalize(), nome_reg]
        if ext_int: partes.append(ext_int)
        partes.append(ld)
        return " ".join(partes)

    # Trunk of renal/superior mesenteric/gastroduodenal artery
    m_trunk = re.match(r"trunk of (left|right)?\s*([a-z\s]+)\s+artery", en_clean, re.IGNORECASE)
    if m_trunk:
        ld = "esquerda" if (m_trunk.group(1) and m_trunk.group(1).lower() == "left") or lado == "esquerdo" else "direita" if (m_trunk.group(1) and m_trunk.group(1).lower() == "right") or lado == "direito" else ""
        art_nome = m_trunk.group(2).lower().strip()
        art_pt = {
            "renal": "renal",
            "superior mesenteric": "mesentérica superior",
            "inferior mesenteric": "mesentérica inferior",
            "gastroduodenal": "gastroduodenal",
            "splenic": "esplênica",
        }.get(art_nome, art_nome)
        return f"Tronco da artéria {art_pt} {ld}".strip()

    # Ureteric segment of renal artery
    if "ureteric segment of" in en_lower:
        ld = "esquerda" if "left" in en_lower or lado == "esquerdo" else "direita"
        return f"Segmento uretérico da artéria renal {ld}"

    # Optic part of retina
    if "optic part of" in en_lower and "retina" in en_lower:
        ld = "esquerda" if "left" in en_lower or lado == "esquerdo" else "direita"
        return f"Parte óptica da retina {ld}"

    # Nasolacrimal duct
    if "nasolacrimal duct" in en_lower:
        ld = "esquerdo" if "left" in en_lower or lado == "esquerdo" else "direito"
        return f"Ducto nasolacrimal {ld}"

    # Partes musculares: Abdominal/Clavicular/Sternocostal part of pectoralis major / deltoid
    m_part = re.match(r"([a-z]+)\s+part\s+of\s+(right|left)\s+([a-z\s]+)", en_clean, re.IGNORECASE)
    if m_part:
        parte = {
            "abdominal": "Abdominal",
            "clavicular": "Clavicular",
            "sternocostal": "Esternocostal",
            "acromial": "Acromial",
            "spinal": "Espinhal"
        }.get(m_part.group(1).lower(), m_part.group(1).capitalize())
        ld = "direito" if m_part.group(2).lower() == "right" else "esquerdo"
        musc = {
            "pectoralis major": "peitoral maior",
            "deltoid": "deltoide",
            "trapezius": "trapézio",
        }.get(m_part.group(3).lower().strip(), m_part.group(3).strip())
        return f"Parte {parte.lower()} do músculo {musc} {ld}"

    # Levatores costarum breves / longi
    if "levatores costarum" in en_lower:
        tipo = "curtos" if "breves" in en_lower else "longos"
        ld = "direitos" if "right" in en_lower or lado == "direito" else "esquerdos"
        return f"Conjunto de músculos levantadores das costelas {tipo} {ld}"

    # Set of dorsal/palmar interossei / lumbricals of hand
    if "set of" in en_lower and "hand" in en_lower:
        ld = "da mão direita" if "right" in en_lower or lado == "direito" else "da mão esquerda"
        if "dorsal interossei" in en_lower: return f"Conjunto de músculos interósseos dorsais {ld}"
        if "palmar interossei" in en_lower: return f"Conjunto de músculos interósseos palmares {ld}"
        if "lumbricals" in en_lower: return f"Conjunto de músculos lumbricais {ld}"

    # External anal sphincter
    if "external anal sphincter" in en_lower:
        return "Músculo esfíncter externo do ânus"

    # External oblique
    if "external oblique" in en_lower:
        ld = "direito" if "right" in en_lower or lado == "direito" else "esquerdo"
        return f"Músculo oblíquo externo do abdome {ld}"

    # Padrão de substituição geral sem deixar inglês
    trad = en_clean
    reps = [
        (r"\bleft\b", "esquerdo"), (r"\bright\b", "direito"),
        (r"\bmuscle\b", "músculo"), (r"\bartery\b", "artéria"),
        (r"\bvein\b", "veia"), (r"\bnerve\b", "nervo"),
        (r"\bbone\b", "osso"), (r"\bligament\b", "ligamento"),
        (r"\bbranch\b", "ramo"), (r"\bbranches\b", "ramos"),
        (r"\bof\b", "do(a)"), (r"\bmiddle\b", "médio"),
        (r"\bgreat\b", "magno(a)"), (r"\bsmall\b", "parvo(a)"),
        (r"\bproper\b", "próprio(a)"), (r"\bset of\b", "conjunto de"),
        (r"\btrunk of\b", "tronco do(a)"), (r"\bpart of\b", "parte do(a)"),
    ]
    for p, r in reps:
        trad = re.sub(p, r, trad, flags=re.IGNORECASE)
        
    # Limpar qualquer "do(a)" remanescente com artigo correto
    trad = re.sub(r"do\(a\)\s+artéria", "da artéria", trad, flags=re.IGNORECASE)
    trad = re.sub(r"do\(a\)\s+veia", "da veia", trad, flags=re.IGNORECASE)
    trad = re.sub(r"do\(a\)\s+músculo", "do músculo", trad, flags=re.IGNORECASE)
    trad = re.sub(r"do\(a\)\s+nervo", "do nervo", trad, flags=re.IGNORECASE)
    trad = re.sub(r"do\(a\)\s+osso", "do osso", trad, flags=re.IGNORECASE)
    trad = re.sub(r"do\(a\)\s+pé", "do pé", trad, flags=re.IGNORECASE)
    trad = re.sub(r"do\(a\)\s+mão", "da mão", trad, flags=re.IGNORECASE)
    trad = re.sub(r"do\(a\)\s+", "do ", trad, flags=re.IGNORECASE)
    
    return trad

