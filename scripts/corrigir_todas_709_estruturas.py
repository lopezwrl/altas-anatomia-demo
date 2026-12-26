# -*- coding: utf-8 -*-
"""
Traduz com perfeição anatômica todas as estruturas que ainda possuíam
resíduos como 'esquerdo femur', 'direito common carotid artéria', etc.
"""
import json
import re

TERMOS_CORPO = {
    # Ossos principais
    "femur": "Fêmur", "tibia": "Tíbia", "fibula": "Fíbula",
    "humerus": "Úmero", "radius": "Rádio", "ulna": "Ulna",
    "patella": "Patela", "scapula": "Escápula", "clavicle": "Clavícula",
    "calcaneus": "Calcâneo", "talus": "Tálus", "navicular": "Navicular",
    "cuboid": "Cuboide",

    # Olho e Órgãos dos Sentidos
    "cornea": "Córnea", "sclera": "Esclera", "iris": "Íris",
    "lens": "Cristalino", "choroid": "Coroide", "corona ciliaris": "Coroa ciliar",
    "vitreous body": "Corpo vítreo", "lacrimal gland": "Glândula lacrimal",
    "lacrimal sac": "Saco lacrimal", "lacrimal lake": "Lago lacrimal",
    "lacrimal canaliculus": "Canalículo lacrimal",

    # Nervos cranianos e ramos
    "optic nerve": "Nervo óptico", "trochlear nerve": "Nervo troclear",
    "ophthalmic nerve": "Nervo oftálmico", "nasociliary nerve": "Nervo nasociliar",
    "frontal nerve": "Nervo frontal", "lacrimal nerve": "Nervo lacrimal",
    "infratrochlear nerve": "Nervo infratroclear", "supra-orbital nerve": "Nervo supraorbital",
    "supratrochlear nerve": "Nervo supratroclear", "long ciliary nerve": "Nervo ciliar longo",
    "anterior ethmoidal nerve": "Nervo etmoidal anterior",
    "posterior ethmoidal nerve": "Nervo etmoidal posterior",
    "ciliary ganglion": "Gânglio ciliar",

    # Músculos oculares
    "superior rectus": "Músculo reto superior",
    "inferior rectus": "Músculo reto inferior",
    "medial rectus": "Músculo reto medial",
    "lateral rectus": "Músculo reto lateral",
    "superior oblique": "Músculo oblíquo superior",
    "inferior oblique": "Músculo oblíquo inferior",
    "levator palpebrae superioris": "Músculo levantador da pálpebra superior",

    # Grandes Vasos do Tronco e Pelve
    "common carotid artery": "Artéria carótida comum",
    "common iliac artery": "Artéria ilíaca comum",
    "common iliac vein": "Veia ilíaca comum",
    "internal iliac artery": "Artéria ilíaca interna",
    "external iliac artery": "Artéria ilíaca externa",
    "internal iliac vein": "Veia ilíaca interna",
    "external iliac vein": "Veia ilíaca externa",
    "subclavian artery": "Artéria subclávia",
    "subclavian vein": "Veia subclávia",
    "brachiocephalic vein": "Veia braquiocefálica",
    "internal jugular vein": "Veia jugular interna",
    "external jugular vein": "Veia jugular externa",
    "renal artery": "Artéria renal",
    "renal vein": "Veia renal",
    "testicular artery": "Artéria testicular",
    "testicular vein": "Veia testicular",
    "ovarian artery": "Artéria ovárica",
    "ovarian vein": "Veia ovárica",
    "colic artery": "Artéria cólica",
    "colic vein": "Veia cólica",
    "gastric artery": "Artéria gástrica",
    "gastric vein": "Veia gástrica",
    "gastro-epiploic artery": "Artéria gastroepiplóica",
    "gastroepiploic vein": "Veia gastroepiplóica",
    "inferior epigastric artery": "Artéria epigástrica inferior",
    "inferior epigastric vein": "Veia epigástrica inferior",
    "superior epigastric vein": "Veia epigástrica superior",
    "superficial epigastric artery": "Artéria epigástrica superficial",
    "inferior gluteal vein": "Veia glútea inferior",
    "superior gluteal vein": "Veia glútea superior",
    "iliolumbar vein": "Veia iliolombar",
    "lateral sacral vein": "Veia sacral lateral",
    "obturator vein": "Veia obturatória",
    "suprarenal vein": "Veia suprarrenal",
    "middle suprarenal artery": "Artéria suprarrenal média",
    "inferior suprarenal artery": "Artéria suprarrenal inferior",
    "inferior phrenic artery": "Artéria frênica inferior",
    "dorsal artery of penis": "Artéria dorsal do pênis",
    "superficial dorsal vein of penis": "Veia dorsal superficial do pênis",

    # Vasos dos Membros
    "anterior tibial artery": "Artéria tibial anterior",
    "posterior tibial artery": "Artéria tibial posterior",
    "anterior tibial vein": "Veia tibial anterior",
    "posterior tibial vein": "Veia tibial posterior",
    "anterior tibial recurrent artery": "Artéria recorrente tibial anterior",
    "fibular vein": "Veia fibular",
    "ulnar artery": "Artéria ulnar",
    "ulnar vein": "Veia ulnar",
    "inferior ulnar collateral artery": "Artéria colateral ulnar inferior",
    "superior ulnar collateral artery": "Artéria colateral ulnar superior",
    "anterior ulnar recurrent artery": "Artéria recorrente ulnar anterior",
    "posterior ulnar recurrent artery": "Artéria recorrente ulnar posterior",
    "dorsal carpal branch of ulnar artery": "Ramo cárpico dorsal da artéria ulnar",

    # Tendões e outros
    "calcaneal tendon": "Tendão calcâneo (de Aquiles)",
    "iliotibial tract": "Trato iliotibial",
}

def traduzir_termo_definitivo(en: str, lado_manifesto: str = None) -> str:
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
    if en_clean.lower().startswith("left "):
        lado = "esquerdo"
        en_clean = en_clean[5:].strip()
    elif en_clean.lower().startswith("right "):
        lado = "direito"
        en_clean = en_clean[6:].strip()

    en_lower = en_clean.lower()

    # Checar dicionário direto
    if en_lower in TERMOS_CORPO:
        nome_base = TERMOS_CORPO[en_lower]
        if not lado: return nome_base
        # Concordância de gênero gramatical
        femininos = ["Tíbia", "Fíbula", "Patela", "Escápula", "Clavícula", "Córnea", "Esclera", "Íris", "Glândula", "Artéria", "Veia", "Troclea", "Membrana"]
        eh_fem = any(nome_base.startswith(f) for f in femininos)
        ld_str = "esquerda" if (lado == "esquerdo" and eh_fem) else "direita" if (lado == "direito" and eh_fem) else lado
        return f"{nome_base} {ld_str}"

    # Dentes incisivos e caninos
    m_tooth = re.match(r"(lower|upper)\s+(central|lateral)?\s*(secondary|primary)?\s*(incisor|canine)\s+tooth", en_clean, re.IGNORECASE)
    if m_tooth:
        pos = "inferior" if m_tooth.group(1).lower() == "lower" else "superior"
        pos2 = ("central" if m_tooth.group(2).lower() == "central" else "lateral") if m_tooth.group(2) else ""
        tipo = "incisivo" if "incisor" in m_tooth.group(4).lower() else "canino"
        ld_str = lado or ""
        partes = ["Dente", tipo]
        if pos2: partes.append(pos2)
        partes.extend([pos, ld_str])
        return " ".join([p for p in partes if p])

    # Check ligament / tendon
    m_lig = re.match(r"check ligament of (left|right)?\s*([a-z\s]+)", en_clean, re.IGNORECASE)
    if m_lig:
        ld = "esquerdo" if (m_lig.group(1) and m_lig.group(1).lower() == "left") or lado == "esquerdo" else "direito"
        musc = m_lig.group(2).strip()
        return f"Ligamento de contenção do músculo {musc} {ld}"

    # Trochlea of superior oblique
    if "trochlea of" in en_lower and "superior oblique" in en_lower:
        ld = "esquerda" if lado == "esquerdo" else "direita"
        return f"Tróclea do músculo oblíquo superior {ld}"

    # Interosseous membrane of leg/forearm
    if "interosseous membrane of" in en_lower:
        ld = "da perna esquerda" if lado == "esquerdo" else "da perna direita"
        if "forearm" in en_lower:
            ld = "do antebraço esquerdo" if lado == "esquerdo" else "do antebraço direito"
        return f"Membrana interóssea {ld}"

    # Humeral/Ulnar head of muscle
    m_head = re.match(r"(humeral|ulnar|radial|fibular)\s+head\s+of\s+(left|right)?\s*([a-z\s]+)", en_clean, re.IGNORECASE)
    if m_head:
        cabeca = {"humeral": "umeral", "ulnar": "ulnar", "radial": "radial", "fibular": "fibular"}.get(m_head.group(1).lower(), m_head.group(1).lower())
        ld = "esquerdo" if (m_head.group(2) and m_head.group(2).lower() == "left") or lado == "esquerdo" else "direito"
        resto = m_head.group(3).strip()
        return f"Cabeça {cabeca} do músculo {resto} {ld}"

    return en

