# -*- coding: utf-8 -*-
"""
Tradutor exaustivo para os 206 termos anatômicos com falanges, costelas, cartilagens e discos.
"""
import re

NUMS = {
    "first": "primeira", "second": "segunda", "third": "terceira",
    "fourth": "quarta", "fifth": "quinta", "sixth": "sexta",
    "seventh": "sétima", "eighth": "oitava", "ninth": "nona",
    "tenth": "décima", "eleventh": "décima primeira", "twelfth": "décima segunda"
}

NUMS_MASC = {
    "first": "primeiro", "second": "segundo", "third": "terceiro",
    "fourth": "quarto", "fifth": "quinto", "sixth": "sexto",
    "seventh": "sétimo", "eighth": "oitavo", "ninth": "nono",
    "tenth": "décimo", "eleventh": "décimo primeiro", "twelfth": "décimo segundo"
}

DEDOS = {
    "first toe": "hálux (primeiro dedo do pé)",
    "second toe": "segundo dedo do pé",
    "third toe": "terceiro dedo do pé",
    "fourth toe": "quarto dedo do pé",
    "fifth toe": "quinto dedo do pé",
    "first finger": "polegar (primeiro quirodáctilo)",
    "second finger": "indicador (segundo quirodáctilo)",
    "third finger": "médio (terceiro quirodáctilo)",
    "fourth finger": "anelar (quarto quirodáctilo)",
    "fifth finger": "mínimo (quinto quirodáctilo)",
}

def resolver_206(en: str, lado_manifesto: str = None) -> str:
    en_clean = en.strip()
    en_lower = en_clean.lower()
    
    # Lateralidade
    lado_parenteses = None
    if "(left)" in en_lower:
        lado_parenteses = "esquerdo"
        en_clean = re.sub(r"\s*\(left\)\s*", "", en_clean, flags=re.IGNORECASE).strip()
    elif "(right)" in en_lower:
        lado_parenteses = "direito"
        en_clean = re.sub(r"\s*\(right\)\s*", "", en_clean, flags=re.IGNORECASE).strip()
    lado = lado_parenteses or lado_manifesto
    en_lower = en_clean.lower()

    # Falanges dos dedos
    # Ex: Distal phalanx of left fourth toe
    m_phal = re.match(r"(distal|middle|proximal)\s+phalanx\s+of\s+(left|right)?\s*([a-z\s]+)", en_clean, re.IGNORECASE)
    if m_phal:
        pos_phal = {"distal": "distal", "middle": "média", "proximal": "proximal"}.get(m_phal.group(1).lower(), m_phal.group(1).lower())
        ld_phal = "esquerda" if (m_phal.group(2) and m_phal.group(2).lower() == "left") or lado == "esquerdo" else "direita" if (m_phal.group(2) and m_phal.group(2).lower() == "right") or lado == "direito" else ""
        dedo_str = m_phal.group(3).lower().strip()
        dedo_pt = DEDOS.get(dedo_str, dedo_str)
        return f"Falange {pos_phal} do {dedo_pt} {ld_phal}".strip()

    # Discos intervertebrais
    # Ex: Intervertebral disk of fourth thoracic vertebra
    m_disk = re.match(r"intervertebral disk of (first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth)\s+(thoracic|lumbar|cervical)\s+vertebra", en_clean, re.IGNORECASE)
    if m_disk:
        num = NUMS.get(m_disk.group(1).lower(), m_disk.group(1).lower())
        reg = {"thoracic": "torácica", "lumbar": "lombar", "cervical": "cervical"}.get(m_disk.group(2).lower(), m_disk.group(2).lower())
        return f"Disco intervertebral da {num} vértebra {reg}"

    # Costelas
    # Ex: Left first rib
    m_rib = re.match(r"(left|right)\s+(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth)\s+rib", en_clean, re.IGNORECASE)
    if m_rib:
        ld = "esquerda" if m_rib.group(1).lower() == "left" else "direita"
        num = NUMS.get(m_rib.group(2).lower(), m_rib.group(2).lower())
        return f"{num.capitalize()} costela {ld}"

    # Cartilagens costais
    # Ex: Right first costal cartilage
    m_cart = re.match(r"(left|right)\s+(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth)\s+costal\s+cartilage", en_clean, re.IGNORECASE)
    if m_cart:
        ld = "esquerda" if m_cart.group(1).lower() == "left" else "direita"
        num = NUMS.get(m_cart.group(2).lower(), m_cart.group(2).lower())
        return f"{num.capitalize()} cartilagem costal {ld}"

    # Artéria/Veia torácica interna
    # Ex: Left internal thoracic artery
    if "internal thoracic" in en_lower:
        tipo = "Artéria" if "artery" in en_lower else "Veia"
        ld = "esquerda" if "left" in en_lower or lado == "esquerdo" else "direita"
        return f"{tipo} torácica interna {ld}"

    # Ventrículos encefálicos
    if "third ventricle" in en_lower: return "Terceiro ventrículo cerebral"
    if "fourth ventricle" in en_lower: return "Quarto ventrículo cerebral"
    if "internal capsule" in en_lower:
        ld = "esquerda" if "left" in en_lower or lado == "esquerdo" else "direita"
        return f"Cápsula interna {ld}"

    # Partes do trapézio
    if "part of" in en_lower and "trapezius" in en_lower:
        tipo = "ascendente" if "ascending" in en_lower else "descendente" if "descending" in en_lower else "transversa"
        ld = "direito" if "right" in en_lower or lado == "direito" else "esquerdo"
        return f"Parte {tipo} do músculo trapézio {ld}"

    # Ramos da artéria cólica
    if "branch of" in en_lower and "colic artery" in en_lower:
        tipo = "ascendente" if "ascending" in en_lower else "descendente"
        ld = "esquerda" if "left" in en_lower or lado == "esquerdo" else "direita"
        return f"Ramo {tipo} da artéria cólica {ld}"

    # Músculo longus colli
    if "longus colli" in en_lower:
        ld = "esquerdo" if "left" in en_lower or lado == "esquerdo" else "direito"
        if "inferior oblique" in en_lower: return f"Parte oblíqua inferior do músculo longo do pescoço {ld}"
        if "superior oblique" in en_lower: return f"Parte oblíqua superior do músculo longo do pescoço {ld}"
        if "vertical" in en_lower: return f"Parte vertical intermediária do músculo longo do pescoço {ld}"
        return f"Músculo longo do pescoço {ld}"

    # Ramos da artéria cerebral média / posterior
    if "middle cerebral artery" in en_lower:
        ld = "direita" if "right" in en_lower or lado == "direito" else "esquerda"
        if "insular part" in en_lower: return f"Parte insular da artéria cerebral média {ld}"
        if "sphenoid part" in en_lower: return f"Parte esfenoidal da artéria cerebral média {ld}"
        if "trunk of inferior terminal branch" in en_lower: return f"Tronco do ramo terminal inferior da artéria cerebral média {ld}"
    if "posterior cerebral artery" in en_lower:
        ld = "direita" if "right" in en_lower or lado == "direito" else "esquerda"
        if "precommunicating" in en_lower: return f"Parte pré-comunicante da artéria cerebral posterior {ld}"
        if "postcommunicating" in en_lower: return f"Parte pós-comunicante da artéria cerebral posterior {ld}"

    # Intertransversários e interespinais
    if "cervical intertransversarii" in en_lower:
        ld = "direitos" if "right" in en_lower or lado == "direito" else "esquerdos"
        tipo = "anteriores" if "anterior" in en_lower else "posteriores"
        return f"Conjunto de músculos intertransversários cervicais {tipo} {ld}"
    if "interspinales" in en_lower:
        reg = "lombares" if "lumborum" in en_lower else "cervicais" if "cervicis" in en_lower else "torácicos"
        ld = "direitos" if "right" in en_lower or lado == "direito" else "esquerdos" if "left" in en_lower or lado == "esquerdo" else ""
        return f"Conjunto de músculos interespinais {reg} {ld}".strip()

    # Artérias intercostais posteriores
    if "posterior intercostal artery" in en_lower:
        ld = "direita" if "right" in en_lower or lado == "direito" else "esquerda"
        num = "primeira" if "first" in en_lower else "segunda" if "second" in en_lower else "terceira"
        return f"{num.capitalize()} artéria intercostal posterior {ld}"

    # Ramo descendente da artéria circunflexa femoral lateral
    if "lateral circumflex femoral artery" in en_lower:
        ld = "direita" if "right" in en_lower or lado == "direito" else "esquerda"
        return f"Ramo descendente da artéria circunflexa femoral lateral {ld}"

    # Ramo da artéria coróidea anterior para o braço posterior da cápsula interna
    if "anterior choroidal artery" in en_lower and "internal capsule" in en_lower:
        ld = "direita" if "right" in en_lower or lado == "direito" else "esquerda"
        return f"Ramo da artéria coróidea anterior para o braço posterior da cápsula interna {ld}"

    # Segmento hepatovenoso
    if "hepatovenous segment" in en_lower:
        return "Segmento hepatovenoso IX (lobo caudado)"

    return en_clean

