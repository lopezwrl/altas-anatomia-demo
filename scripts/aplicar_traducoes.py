#!/usr/bin/env python3
"""
Traduz os termos anatômicos de data/pendencias-traducao-pt.json para PT-BR.

Uso:
    python aplicar_traducoes.py [entrada.json] [saida.json]

Lê o campo "nome_en" de cada item e grava "nome_pt" (padrão: mesmo arquivo de
saída com sufixo _pt-br). Imprime os itens que não encontrou no dicionário.
Os termos do lado direito são derivados automaticamente dos do lado esquerdo
(esquerdo/esquerda <-> direito/direita), a menos que estejam listados à parte.
"""
import json
import re
import sys

D = {}


def add(en, pt):
    D[en.lower()] = pt


# ---------------------------------------------------------------- famílias
ORD_F = ["primeira", "segunda", "terceira", "quarta", "quinta", "sexta", "sétima",
         "oitava", "nona", "décima", "décima primeira", "décima segunda"]
ORD_M = ["primeiro", "segundo", "terceiro", "quarto", "quinto", "sexto", "sétimo",
         "oitavo", "nono", "décimo"]
EN_ORD = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh",
          "eighth", "ninth", "tenth", "eleventh", "twelfth"]

# costelas e cartilagens costais
for i in range(12):
    add(f"Left {EN_ORD[i]} rib", f"{ORD_F[i].capitalize()} costela esquerda")
for i in range(7):
    add(f"Left {EN_ORD[i]} costal cartilage",
        f"{ORD_F[i].capitalize()} cartilagem costal esquerda")
for i in range(5):
    add(f"Left {EN_ORD[i]} metacarpal bone",
        f"{ORD_M[i].capitalize()} osso metacarpal esquerdo")
    add(f"Left {EN_ORD[i]} metatarsal bone",
        f"{ORD_M[i].capitalize()} osso metatarsal esquerdo")

# vértebras e discos
VERT = {"cervical": "cervical", "thoracic": "torácica", "lumbar": "lombar"}
for k, v in VERT.items():
    for i in range(7 if k == "cervical" else 12 if k == "thoracic" else 5):
        add(f"{EN_ORD[i].capitalize()} {k} vertebra",
            f"{ORD_F[i].capitalize()} vértebra {v}")
        add(f"Intervertebral disk of {EN_ORD[i]} {k} vertebra",
            f"Disco intervertebral da {ORD_F[i]} vértebra {v}")
add("Intervertebral disk", "Disco intervertebral")
add("Intervertebral disk of axis", "Disco intervertebral do áxis")

# falanges
DEDOS = {
    "second toe": "segundo dedo do pé esquerdo",
    "third toe": "terceiro dedo do pé esquerdo",
    "fourth toe": "quarto dedo do pé esquerdo",
    "little toe": "quinto dedo do pé esquerdo",
    "big toe": "hálux esquerdo",
    "index finger": "dedo indicador esquerdo",
    "middle finger": "dedo médio esquerdo",
    "ring finger": "dedo anelar esquerdo",
    "little finger": "dedo mínimo esquerdo",
    "thumb": "polegar esquerdo",
}
for en, pt in DEDOS.items():
    add(f"Distal phalanx of left {en}", f"Falange distal do {pt}")
    add(f"Middle phalanx of left {en}", f"Falange média do {pt}")
    add(f"Proximal phalanx of left {en}", f"Falange proximal do {pt}")
    add(f"Proper palmar digital vein of left {en}",
        f"Veia digital palmar própria do {pt}")
for en, pt in {"index finger": "dedo indicador esquerdo",
               "middle finger": "dedo médio esquerdo",
               "ring finger": "dedo anelar esquerdo",
               "little finger": "dedo mínimo esquerdo"}.items():
    add(f"Medial proper palmar digital artery of left {en}",
        f"Artéria digital palmar própria medial do {pt}")
    add(f"Lateral proper palmar digital artery of left {en}",
        f"Artéria digital palmar própria lateral do {pt}")

# artérias digitais comuns palmares
for i in range(4):
    add(f"Left {EN_ORD[i]} common palmar digital artery",
        f"{ORD_F[i].capitalize()} artéria digital palmar comum esquerda")

# segmentares pulmonares (esquerda)
SEG = {
    "posterior basal": "basal posterior", "lateral basal": "basal lateral",
    "anterior basal": "basal anterior", "medial basal": "basal medial",
    "superior": "superior", "anterior": "anterior", "posterior": "posterior",
    "apical": "apical",
}
for en, pt in SEG.items():
    add(f"Left {en} segmental artery", f"Artéria segmentar {pt} esquerda")
    add(f"Left {en} segmental vein", f"Veia segmentar {pt} esquerda")

# ramos diagonais, circunflexos e afins da coronária
add("Diagonal branch of anterior descending branch of left coronary artery",
    "Ramo diagonal do ramo descendente anterior da artéria coronária esquerda")
add("Circumflex branch of left coronary artery",
    "Ramo circunflexo da artéria coronária esquerda")
add("Conus branch of anterior interventricular branch of left coronary artery",
    "Ramo do cone arterial do ramo interventricular anterior da artéria coronária esquerda")
for i, n in enumerate(["First", "Second", "Third"]):
    add(f"{n} right anterior branch of anterior interventricular branch of left coronary artery",
        f"{ORD_M[i].capitalize()} ramo anterior direito do ramo interventricular anterior da artéria coronária esquerda")
add("Marginal branch of right coronary artery",
    "Ramo marginal da artéria coronária direita")
add("First anterior ventricular branch of right coronary artery",
    "Primeiro ramo ventricular anterior da artéria coronária direita")
add("First posterior ventricular branch of right coronary artery",
    "Primeiro ramo ventricular posterior da artéria coronária direita")
add("Posterior interventricular branch of right coronary artery",
    "Ramo interventricular posterior da artéria coronária direita")
add("Trunk of right coronary artery", "Tronco da artéria coronária direita")
add("Trunk of left coronary artery", "Tronco da artéria coronária esquerda")
add("Septal branch of anterior interventricular artery (left)",
    "Ramo septal da artéria interventricular anterior")
add("First septal branch of right posterior interventricular artery",
    "Primeiro ramo septal da artéria interventricular posterior")
add("Second septal branch of right posterior interventricular artery",
    "Segundo ramo septal da artéria interventricular posterior")
add("Posterior vein of left ventricle", "Veia posterior do ventrículo esquerdo")
add("Left marginal vein", "Veia marginal esquerda")

# ---------------------------------------------------------------- olho
for en, pt in {
    "Anterior chamber of left eyeball": "Câmara anterior do bulbo do olho esquerdo",
    "Left anterior ethmoidal nerve": "Nervo etmoidal anterior esquerdo",
    "Left choroid": "Corioide esquerda",
    "Left cornea": "Córnea esquerda",
    "Left frontal nerve": "Nervo frontal esquerdo",
    "Inferior branch of left oculomotor nerve": "Ramo inferior do nervo oculomotor esquerdo",
    "Superior branch of left oculomotor nerve": "Ramo superior do nervo oculomotor esquerdo",
    "Left inferior oblique": "Músculo oblíquo inferior esquerdo",
    "Left inferior rectus": "Músculo reto inferior esquerdo",
    "Left infratrochlear nerve": "Nervo infratroclear esquerdo",
    "Left iris": "Íris esquerda",
    "Left lacrimal canaliculus": "Canalículo lacrimal esquerdo",
    "Left lacrimal gland": "Glândula lacrimal esquerda",
    "Left lacrimal nerve": "Nervo lacrimal esquerdo",
    "Left lacrimal lake": "Lago lacrimal esquerdo",
    "Left nasolacrimal duct": "Ducto nasolacrimal esquerdo",
    "Left lateral rectus": "Músculo reto lateral esquerdo",
    "Left lens": "Cristalino esquerdo",
    "Left levator palpebrae superioris": "Músculo levantador da pálpebra superior esquerdo",
    "Left medial rectus": "Músculo reto medial esquerdo",
    "Left lacrimal sac": "Saco lacrimal esquerdo",
    "Left nasociliary nerve": "Nervo nasociliar esquerdo",
    "Communicating branch of left nasociliary nerve with left ciliary ganglion":
        "Ramo comunicante do nervo nasociliar esquerdo com o gânglio ciliar esquerdo",
    "Left ophthalmic nerve": "Nervo oftálmico esquerdo",
    "Left posterior ethmoidal nerve": "Nervo etmoidal posterior esquerdo",
    "Optic part of left retina": "Parte óptica da retina esquerda",
    "Left sclera": "Esclera esquerda",
    "Left long ciliary nerve": "Nervo ciliar longo esquerdo",
    "Short ciliary nerve (left)": "Nervo ciliar curto esquerdo",
    "Suspensory ligament of left lens": "Ligamento suspensor do cristalino esquerdo",
    "Left superior oblique": "Músculo oblíquo superior esquerdo",
    "Left superior rectus": "Músculo reto superior esquerdo",
    "Tarsal plate of left upper eyelid": "Tarso da pálpebra superior esquerda",
    "Tarsal plate of left lower eyelid": "Tarso da pálpebra inferior esquerda",
    "Left supra-orbital nerve": "Nervo supraorbital esquerdo",
    "Left supratrochlear nerve": "Nervo supratroclear esquerdo",
    "Left vitreous body": "Corpo vítreo esquerdo",
}.items():
    add(en, pt)

# ---------------------------------------------------------------- músculos
for en, pt in {
    "Lateral head of left flexor hallucis brevis": "Cabeça lateral do músculo flexor curto do hálux esquerdo",
    "Medial head of left flexor hallucis brevis": "Cabeça medial do músculo flexor curto do hálux esquerdo",
    "Lateral head of left gastrocnemius": "Cabeça lateral do músculo gastrocnêmio esquerdo",
    "Medial head of left gastrocnemius": "Cabeça medial do músculo gastrocnêmio esquerdo",
    "Long head of left biceps femoris": "Cabeça longa do músculo bíceps femoral esquerdo",
    "Short head of left biceps femoris": "Cabeça curta do músculo bíceps femoral esquerdo",
    "Oblique head of left adductor hallucis": "Cabeça oblíqua do músculo adutor do hálux esquerdo",
    "Transverse head of left adductor hallucis": "Cabeça transversa do músculo adutor do hálux esquerdo",
    "Left iliotibial tract": "Trato iliotibial esquerdo",
    "Left obturator internus": "Músculo obturador interno esquerdo",
    "Left piriformis": "Músculo piriforme esquerdo",
    "Left psoas major": "Músculo psoas maior esquerdo",
    "Left rectus femoris": "Músculo reto femoral esquerdo",
    "Left vastus intermedius": "Músculo vasto intermédio esquerdo",
    "Left vastus lateralis": "Músculo vasto lateral esquerdo",
    "Left vastus medialis": "Músculo vasto medial esquerdo",
    "Abdominal part of left pectoralis major": "Parte abdominal do músculo peitoral maior esquerdo",
    "Clavicular part of left pectoralis major": "Parte clavicular do músculo peitoral maior esquerdo",
    "Sternocostal part of left pectoralis major": "Parte esternocostal do músculo peitoral maior esquerdo",
    "Left external oblique": "Músculo oblíquo externo do abdome esquerdo",
    "Left iliococcygeus": "Músculo iliococcígeo esquerdo",
    "Left pubococcygeus": "Músculo pubococcígeo esquerdo",
    "Left puborectalis": "Músculo puborretal esquerdo",
    "Left pectoralis minor": "Músculo peitoral menor esquerdo",
    "Left serratus anterior": "Músculo serrátil anterior esquerdo",
    "Left subclavius": "Músculo subclávio esquerdo",
    "Left transversus thoracis": "Músculo transverso do tórax esquerdo",
    "Acromial part of left deltoid": "Parte acromial do músculo deltoide esquerdo",
    "Clavicular part of left deltoid": "Parte clavicular do músculo deltoide esquerdo",
    "Spinal part of left deltoid": "Parte espinal do músculo deltoide esquerdo",
    "Flexor retinaculum of left wrist": "Retináculo dos músculos flexores do punho esquerdo",
    "Humeral head of left flexor carpi ulnaris": "Cabeça umeral do músculo flexor ulnar do carpo esquerdo",
    "Ulnar head of left flexor carpi ulnaris": "Cabeça umeral do músculo flexor ulnar do carpo esquerdo",
    "Humeral head of left pronator teres": "Cabeça umeral do músculo pronador redondo esquerdo",
    "Ulnar head of left pronator teres": "Cabeça ulnar do músculo pronador redondo esquerdo",
    "Lateral head of left triceps brachii": "Cabeça lateral do músculo tríceps braquial esquerdo",
    "Long head of left triceps brachii": "Cabeça longa do músculo tríceps braquial esquerdo",
    "Medial head of left triceps brachii": "Cabeça medial do músculo tríceps braquial esquerdo",
    "Long head of left biceps brachii": "Cabeça longa do músculo bíceps braquial esquerdo",
    "Short head of left biceps brachii": "Cabeça curta do músculo bíceps braquial esquerdo",
    "Oblique head of left adductor pollicis": "Cabeça oblíqua do músculo adutor do polegar esquerdo",
    "Transverse head of left adductor pollicis": "Cabeça transversa do músculo adutor do polegar esquerdo",
    "Superficial head of left flexor pollicis brevis": "Cabeça superficial do músculo flexor curto do polegar esquerdo",
    "Left anconeus": "Músculo ancôneo esquerdo",
    "Left brachialis": "Músculo braquial esquerdo",
    "Left coracobrachialis": "Músculo coracobraquial esquerdo",
    "Ascending part of left trapezius": "Parte ascendente do músculo trapézio esquerdo",
    "Descending part of left trapezius": "Parte descendente do músculo trapézio esquerdo",
    "Transverse part of left trapezius": "Parte transversa do músculo trapézio esquerdo",
    "Left levator scapulae": "Músculo levantador da escápula esquerdo",
    "Left rhomboid major": "Músculo romboide maior esquerdo",
    "Left rhomboid minor": "Músculo romboide menor esquerdo",
    "Inferior oblique part of left longus colli": "Parte oblíqua inferior do músculo longo do pescoço esquerdo",
    "Superior oblique part of left longus colli": "Parte oblíqua superior do músculo longo do pescoço esquerdo",
    "Vertical intermediate part of left longus colli": "Parte vertical intermédia do músculo longo do pescoço esquerdo",
    "Left levator veli palatini": "Músculo levantador do véu palatino esquerdo",
    "Left tensor veli palatini": "Músculo tensor do véu palatino esquerdo",
    "Left aryepiglotticus": "Músculo ariepiglótico esquerdo",
    "Oblique part of left cricothyroid": "Parte oblíqua do músculo cricotireóideo esquerdo",
    "Straight part of left cricothyroid": "Parte reta do músculo cricotireóideo esquerdo",
    "Anterolateral head of lateral papillary muscle of left ventricle":
        "Cabeça anterolateral do músculo papilar lateral do ventrículo esquerdo",
    "Lateral papillary muscle of left ventricle": "Músculo papilar lateral do ventrículo esquerdo",
    "Anterior papillary muscle of right ventricle": "Músculo papilar anterior do ventrículo direito",
    "Posterior papillary muscle of right ventricle": "Músculo papilar posterior do ventrículo direito",
    "Septal papillary muscle of right ventricle": "Músculo papilar septal do ventrículo direito",
}.items():
    add(en, pt)

# ---------------------------------------------------------------- coração
for en, pt in {
    "Left anterior cusp of pulmonary valve": "Válvula semilunar anterior esquerda da valva do tronco pulmonar",
    "Posterior cusp of pulmonary valve (left)": "Válvula semilunar posterior esquerda da valva do tronco pulmonar",
    "Left posterior cusp of aortic valve": "Válvula semilunar posterior esquerda da valva da aorta",
    "Anterior cusp of aortic valve (left)": "Válvula semilunar anterior esquerda da valva da aorta",
    "Anterior leaflet of mitral valve (left)": "Válvula anterior da valva mitral",
    "Posterior leaflet of mitral valve (left)": "Válvula posterior da valva mitral",
    "Anterior leaflet of tricuspid valve": "Válvula anterior da valva tricúspide",
    "Posterior leaflet of tricuspid valve": "Válvula posterior da valva tricúspide",
    "Septal leaflet of tricuspid valve (left)": "Válvula septal da valva tricúspide",
    "Cavity of left ventricle": "Cavidade do ventrículo esquerdo",
    "Cavity of right ventricle": "Cavidade do ventrículo direito",
    "Cavity of left atrium": "Cavidade do átrio esquerdo",
    "Wall of ventricle (left)": "Parede do ventrículo esquerdo",
    "Wall of left atrium": "Parede do átrio esquerdo",
    "Wall of right atrium": "Parede do átrio direito",
}.items():
    add(en, pt)

# ---------------------------------------------------------------- cérebro
for en, pt in {
    "Left anterior temporal artery": "Artéria temporal anterior esquerda",
    "Insular part of left middle cerebral artery": "Parte insular da artéria cerebral média esquerda",
    "Sphenoid part of left middle cerebral artery": "Parte esfenoidal da artéria cerebral média esquerda",
    "Anterolateral central branch of left middle cerebral artery": "Ramo central anterolateral da artéria cerebral média esquerda",
    "Artery of central sulcus (left)": "Artéria do sulco central esquerda",
    "Artery of left postcentral sulcus": "Artéria do sulco pós-central esquerda",
    "Artery of left precentral sulcus": "Artéria do sulco pré-central esquerda",
    "Left anterior parietal artery": "Artéria parietal anterior esquerda",
    "Left posterior parietal artery": "Artéria parietal posterior esquerda",
    "Precuneal branch of left pericallosal artery": "Ramo pré-cuneal da artéria pericalosa esquerda",
    "Branch of left middle cerebral artery to left angular gyrus": "Ramo da artéria cerebral média esquerda para o giro angular esquerdo",
    "Branch of left anterior choroidal artery to posterior limb of left internal capsule":
        "Ramo da artéria corióidea anterior esquerda para o ramo posterior da cápsula interna esquerda",
    "Left callosomarginal artery": "Artéria calosomarginal esquerda",
    "Hypothalamic branch of left posterior communicating artery": "Ramo hipotalâmico da artéria comunicante posterior esquerda",
    "Intermediomedial branch of left callosomarginal artery": "Ramo intermediomedial da artéria calosomarginal esquerda",
    "Paracentral branch of left callosomarginal artery": "Ramo paracentral da artéria calosomarginal esquerda",
    "Posteromedial branch of left callosomarginal artery": "Ramo posteromedial da artéria calosomarginal esquerda",
    "Lateral branch of left superior cerebellar artery": "Ramo lateral da artéria cerebelar superior esquerda",
    "Medial branch of left superior cerebellar artery": "Ramo medial da artéria cerebelar superior esquerda",
    "Superior vermian branch of medial branch of left superior cerebellar artery":
        "Ramo vermiano superior do ramo medial da artéria cerebelar superior esquerda",
    "Left lateral frontobasal artery": "Artéria frontobasal lateral esquerda",
    "Left medial frontobasal artery": "Artéria frontobasal medial esquerda",
    "Middle temporal branch of left middle cerebral artery": "Ramo temporal médio da artéria cerebral média esquerda",
    "Posterior temporal branch of left middle cerebral artery": "Ramo temporal posterior da artéria cerebral média esquerda",
    "Temporo-occipital branch of left middle cerebral artery": "Ramo temporo-occipital da artéria cerebral média esquerda",
    "Left pericallosal artery": "Artéria pericalosa esquerda",
    "Left polar temporal artery": "Artéria temporal polar esquerda",
    "Postcommunicating part of left posterior cerebral artery": "Parte pós-comunicante da artéria cerebral posterior esquerda",
    "Posteromedial central branch of left posterior cerebral artery": "Ramo central posteromedial da artéria cerebral posterior esquerda",
    "Left prefrontal artery": "Artéria pré-frontal esquerda",
    "Left angular gyrus": "Giro angular esquerdo",
    "Central canal of spinal cord": "Canal central da medula espinal",
    "Cerebral aqueduct": "Aqueduto do mesencéfalo",
    "Left cingulate gyrus": "Giro do cíngulo esquerdo",
    "Habenula": "Habênula",
    "Left inferior frontal gyrus": "Giro frontal inferior esquerdo",
    "Left middle frontal gyrus": "Giro frontal médio esquerdo",
    "Left superior frontal gyrus": "Giro frontal superior esquerdo",
    "Left inferior temporal gyrus": "Giro temporal inferior esquerdo",
    "Left middle temporal gyrus": "Giro temporal médio esquerdo",
    "Anterior part of left superior temporal gyrus": "Parte anterior do giro temporal superior esquerdo",
    "Posterior part of left superior temporal gyrus": "Parte posterior do giro temporal superior esquerdo",
    "Left insula": "Ínsula esquerda",
    "Left internal capsule": "Cápsula interna esquerda",
    "Left hippocampus": "Hipocampo esquerdo",
    "Left inferior colliculus": "Colículo inferior esquerdo",
    "Left superior colliculus": "Colículo superior esquerdo",
    "Left lateral ventricle": "Ventrículo lateral esquerdo",
    "Medulla oblongata": "Medula oblonga",
    "Midbrain": "Mesencéfalo",
    "Tuber cinereum": "Túber cinéreo",
    "Left fusiform gyrus": "Giro fusiforme esquerdo",
    "Left parahippocampal gyrus": "Giro para-hipocampal esquerdo",
    "Left occipital lobe": "Lobo occipital esquerdo",
    "Orbital gyrus (left)": "Giro orbital esquerdo",
    "Pineal body": "Corpo pineal",
    "Left postcentral gyrus": "Giro pós-central esquerdo",
    "Left precentral gyrus": "Giro pré-central esquerdo",
    "Left superior parietal lobule": "Lóbulo parietal superior esquerdo",
    "Left supramarginal gyrus": "Giro supramarginal esquerdo",
}.items():
    add(en, pt)

# ---------------------------------------------------------------- vasos do tronco, abdome e pelve
for en, pt in {
    "Tributary of middle hepatic vein (right)": "Tributária direita da veia hepática intermédia",
    "Right second posterior intercostal artery": "Segunda artéria intercostal posterior direita",
    "Left second posterior intercostal artery": "Segunda artéria intercostal posterior esquerda",
    "Left superior intercostal artery": "Artéria intercostal suprema esquerda",
    "Left superior epigastric artery": "Artéria epigástrica superior esquerda",
    "Left lateral thoracic artery": "Artéria torácica lateral esquerda",
    "Left subcostal artery": "Artéria subcostal esquerda",
    "Left musculophrenic artery": "Artéria musculofrênica esquerda",
    "Left superior intercostal vein": "Veia intercostal superior esquerda",
    "Left subcostal vein": "Veia subcostal esquerda",
    "Left hepatic vein": "Veia hepática esquerda",
    "Left adrenal gland": "Glândula suprarrenal esquerda",
    "Ascending branch of left colic artery": "Ramo ascendente da artéria cólica esquerda",
    "Descending branch of left colic artery": "Ramo descendente da artéria cólica esquerda",
    "Left colic artery": "Artéria cólica esquerda",
    "Left colic vein": "Veia cólica esquerda",
    "Ascending branch of inferior branch of ileocolic artery (right)": "Ramo ascendente do ramo inferior da artéria ileocólica",
    "Ileal branch of inferior branch of ileocolic artery (right)": "Ramo ileal do ramo inferior da artéria ileocólica",
    "Ileocolic vein (right)": "Veia ileocólica",
    "Ileal vein (right)": "Veia ileal",
    "Inferior mesenteric vein (left)": "Veia mesentérica inferior",
    "Sigmoid vein (left)": "Veia sigmóidea",
    "Superior rectal vein": "Veia retal superior",
    "Middle colic vein": "Veia cólica média",
    "Marginal artery of colon": "Artéria marginal do cólon",
    "Pancreaticoduodenal vein (right)": "Veia pancreaticoduodenal direita",
    "Left common iliac vein": "Veia ilíaca comum esquerda",
    "Left internal iliac artery": "Artéria ilíaca interna esquerda",
    "Left internal iliac vein": "Veia ilíaca interna esquerda",
    "Left external iliac vein": "Veia ilíaca externa esquerda",
    "Left middle suprarenal artery": "Artéria suprarrenal média esquerda",
    "Left suprarenal vein": "Veia suprarrenal esquerda",
    "Left brachiocephalic vein": "Veia braquiocefálica esquerda",
    "Left ascending lumbar vein": "Veia lombar ascendente esquerda",
    "Left dorsal artery of penis": "Artéria dorsal do pênis esquerda",
    "Left gastric artery": "Artéria gástrica esquerda",
    "Left gastric vein": "Veia gástrica esquerda",
    "Left gastro-epiploic artery": "Artéria gastromental esquerda",
    "Left gastroepiploic vein": "Veia gastromental esquerda",
    "Left iliolumbar vein": "Veia iliolombar esquerda",
    "Left inferior epigastric artery": "Artéria epigástrica inferior esquerda",
    "Left inferior gluteal vein": "Veia glútea inferior esquerda",
    "Left superior gluteal vein": "Veia glútea superior esquerda",
    "Left inferior phrenic artery": "Artéria frênica inferior esquerda",
    "Left internal pudendal vein": "Veia pudenda interna esquerda",
    "Left lateral sacral vein": "Veia sacral lateral esquerda",
    "Left obturator vein": "Veia obturatória esquerda",
    "Left superficial epigastric artery": "Artéria epigástrica superficial esquerda",
    "Left testicular artery": "Artéria testicular esquerda",
    "Left testicular vein": "Veia testicular esquerda",
    "Median sacral vein": "Veia sacral mediana",
    "Left superficial dorsal vein of penis": "Veia dorsal superficial do pênis esquerda",
    "Superficial dorsal vein of penis": "Veia dorsal superficial do pênis",
    "Deep dorsal vein of penis": "Veia dorsal profunda do pênis",
    "Corpus cavernosum of penis": "Corpo cavernoso do pênis",
    "Corpus spongiosum of penis": "Corpo esponjoso do pênis",
    "Glans penis": "Glande do pênis",
    "Prostate": "Próstata",
    "Left ureter": "Ureter esquerdo",
    "Left kidney": "Rim esquerdo",
    "Urethra": "Uretra",
    "External ear": "Orelha externa",
    "Lip": "Lábio",
}.items():
    add(en, pt)

# fígado
for en, pt in {
    "Anterior superior segmental branch of right portal vein": "Ramo segmentar anterior superior da veia porta direita",
    "Anterior inferior segmental branch of right portal vein": "Ramo segmentar anterior inferior da veia porta direita",
    "Posterior superior segmental branch of right portal vein": "Ramo segmentar posterior superior da veia porta direita",
    "Posterior inferior segmental branch of right portal vein": "Ramo segmentar posterior inferior da veia porta direita",
    "Anterior inferior segmental tributary of middle hepatic vein (right)": "Tributária segmentar anterior inferior direita da veia hepática intermédia",
    "Medial inferior segmental tributary of middle hepatic vein (right)": "Tributária segmentar medial inferior direita da veia hepática intermédia",
    "Lateral inferior segmental tributary of left hepatic vein": "Tributária segmentar lateral inferior da veia hepática esquerda",
    "Lateral superior segmental tributary of left hepatic vein": "Tributária segmentar lateral superior da veia hepática esquerda",
    "Medial superior segmental tributary of left hepatic vein": "Tributária segmentar medial superior da veia hepática esquerda",
    "Posterior inferior segmental tributary of right hepatic vein": "Tributária segmentar posterior inferior da veia hepática direita",
    "Posterior superior segmental tributary of right hepatic vein": "Tributária segmentar posterior superior da veia hepática direita",
    "Anterior superior segmental tributary of right hepatic vein": "Tributária segmentar anterior superior da veia hepática direita",
    "Caudate lobe branch of left portal vein": "Ramo do lobo caudado da veia porta esquerda",
    "Lateral inferior segmental branch of left portal vein": "Ramo segmentar lateral inferior da veia porta esquerda",
    "Lateral superior segmental branch of left portal vein": "Ramo segmentar lateral superior da veia porta esquerda",
    "Medial superior segmental branch of left portal vein": "Ramo segmentar medial superior da veia porta esquerda",
    "Medial inferior segmental branch of left portal vein": "Ramo segmentar medial inferior da veia porta esquerda",
    "Apical part of right apical segmental vein": "Parte apical da veia segmentar apical direita",
}.items():
    add(en, pt)

# ---------------------------------------------------------------- membro inferior (vasos)
for en, pt in {
    "Descending branch of left lateral circumflex femoral artery": "Ramo descendente da artéria circunflexa femoral lateral esquerda",
    "Left lateral circumflex femoral artery": "Artéria circunflexa femoral lateral esquerda",
    "Left lateral circumflex femoral vein": "Veia circunflexa femoral lateral esquerda",
    "Left medial circumflex femoral vein": "Veia circunflexa femoral medial esquerda",
    "Dorsal venous arch of left foot": "Arco venoso dorsal do pé esquerdo",
    "Plantar venous arch of left foot": "Arco venoso plantar do pé esquerdo",
    "Left descending genicular artery": "Artéria descendente do joelho esquerda",
    "Dorsal digital artery of foot (left)": "Artéria digital dorsal do pé esquerdo",
    "Left plantar arch": "Arco plantar esquerdo",
    "Left superficial medial plantar artery": "Artéria plantar medial superficial esquerda",
    "Left anterior tibial vein": "Veia tibial anterior esquerda",
    "Left posterior tibial vein": "Veia tibial posterior esquerda",
    "Left fibular vein": "Veia fibular esquerda",
    "Left deep femoral vein": "Veia femoral profunda esquerda",
    "Left genicular vein": "Veia genicular esquerda",
    "Left popliteal vein": "Veia poplítea esquerda",
    "Left small saphenous vein": "Veia safena parva esquerda",
    "Left superficial epigastric vein": "Veia epigástrica superficial esquerda",
    "Tributary of plantar venous arch (left)": "Tributária do arco venoso plantar esquerdo",
    "Plantar metatarsal vein (left)": "Veia metatarsal plantar esquerda",
    "Dorsal metacarpal vein (left)": "Veia metacarpal dorsal esquerda",
}.items():
    add(en, pt)

# ---------------------------------------------------------------- membro superior (vasos)
for en, pt in {
    "Left inferior thyroid artery": "Artéria tireóidea inferior esquerda",
    "Acromial branch of left thoraco-acromial artery": "Ramo acromial da artéria toracoacromial esquerda",
    "Deltoid branch of left thoraco-acromial artery": "Ramo deltóideo da artéria toracoacromial esquerda",
    "Pectoral branch of left thoraco-acromial artery": "Ramo peitoral da artéria toracoacromial esquerda",
    "Left anterior circumflex humeral artery": "Artéria circunflexa anterior do úmero esquerda",
    "Left anterior circumflex humeral vein": "Veia circunflexa anterior do úmero esquerda",
    "Left posterior circumflex humeral artery": "Artéria circunflexa posterior do úmero esquerda",
    "Left anterior interosseous artery": "Artéria interóssea anterior esquerda",
    "Left inferior ulnar collateral artery": "Artéria colateral ulnar inferior esquerda",
    "Left superior ulnar collateral artery": "Artéria colateral ulnar superior esquerda",
    "Left axillary artery": "Artéria axilar esquerda",
    "Left basilic vein": "Veia basílica esquerda",
    "Left cephalic vein": "Veia cefálica esquerda",
    "Left brachial artery": "Artéria braquial esquerda",
    "Left medial brachial vein": "Veia braquial medial esquerda",
    "Left circumflex scapular artery": "Artéria circunflexa da escápula esquerda",
    "Left circumflex scapular vein": "Veia circunflexa da escápula esquerda",
    "Left costocervical trunk": "Tronco costocervical esquerdo",
    "Left deep brachial artery": "Artéria braquial profunda esquerda",
    "Radial collateral branch of left deep brachial artery": "Ramo colateral radial da artéria braquial profunda esquerda",
    "Middle collateral branch of left deep brachial artery": "Ramo colateral médio da artéria braquial profunda esquerda",
    "Left deep cervical artery": "Artéria cervical profunda esquerda",
    "Left superficial cervical artery": "Artéria cervical superficial esquerda",
    "Dorsal carpal branch of left radial artery": "Ramo carpal dorsal da artéria radial esquerda",
    "Left dorsal carpal branch of ulnar artery": "Ramo carpal dorsal da artéria ulnar esquerda",
    "Left dorsal scapular artery": "Artéria dorsal da escápula esquerda",
    "Left lateral thoracic vein": "Veia torácica lateral esquerda",
    "Left median antebrachial vein": "Veia mediana do antebraço esquerda",
    "Left median cubital vein": "Veia mediana do cotovelo esquerda",
    "Left palmar metacarpal artery": "Artéria metacarpal palmar esquerda",
    "Left posterior ulnar recurrent artery": "Artéria recorrente ulnar posterior esquerda",
    "Left anterior ulnar recurrent artery": "Artéria recorrente ulnar anterior esquerda",
    "Left radial recurrent artery": "Artéria recorrente radial esquerda",
    "Left recurrent interosseous artery": "Artéria interóssea recorrente esquerda",
    "Left radial vein": "Veia radial esquerda",
    "Left ulnar vein": "Veia ulnar esquerda",
    "Left subscapular vein": "Veia subescapular esquerda",
    "Left suprascapular vein": "Veia supraescapular esquerda",
    "Left suprascapular artery": "Artéria supraescapular esquerda",
    "Left thoracodorsal vein": "Veia toracodorsal esquerda",
    "Left thyrocervical trunk": "Tronco tireocervical esquerdo",
    "Left arteria radialis indicis": "Artéria radial do indicador esquerda",
    "Left arteria princeps pollicis": "Artéria principal do polegar esquerda",
    "Common palmar digital vein (left)": "Veia digital palmar comum esquerda",
}.items():
    add(en, pt)

# ---------------------------------------------------------------- ossos
for en, pt in {
    "Atlas": "Atlas", "Axis": "Áxis", "Ethmoid": "Osso etmoide",
    "Body of sternum": "Corpo do esterno",
    "Occipital bone": "Osso occipital",
    "Left clavicle": "Clavícula esquerda",
    "Left calcaneus": "Calcâneo esquerdo",
    "Left capitate": "Capitato esquerdo",
    "Left cuboid bone": "Osso cuboide esquerdo",
    "Left femur": "Fêmur esquerdo",
    "Left fibula": "Fíbula esquerda",
    "Left hamate": "Hamato esquerdo",
    "Left humerus": "Úmero esquerdo",
    "Left intermediate cuneiform bone": "Osso cuneiforme intermédio esquerdo",
    "Left lateral cuneiform bone": "Osso cuneiforme lateral esquerdo",
    "Left medial cuneiform bone": "Osso cuneiforme medial esquerdo",
    "Left lacrimal bone": "Osso lacrimal esquerdo",
    "Left lunate": "Semilunar esquerdo",
    "Left maxilla": "Maxila esquerda",
    "Left nasal bone": "Osso nasal esquerdo",
    "Left palatine bone": "Osso palatino esquerdo",
    "Left parietal bone": "Osso parietal esquerdo",
    "Left patella": "Patela esquerda",
    "Left pisiform": "Pisiforme esquerdo",
    "Left radius": "Rádio esquerdo",
    "Left scaphoid": "Escafoide esquerdo",
    "Left scapula": "Escápula esquerda",
    "Left talus": "Tálus esquerdo",
    "Left temporal bone": "Osso temporal esquerdo",
    "Left tibia": "Tíbia esquerda",
    "Left trapezium": "Trapézio esquerdo",
    "Left trapezoid": "Trapezoide esquerdo",
    "Left triquetral": "Piramidal esquerdo",
    "Left ulna": "Ulna esquerda",
    "Left zygomatic bone": "Osso zigomático esquerdo",
    "Left hip bone": "Osso do quadril esquerdo",
    "Navicular bone of left foot": "Osso navicular do pé esquerdo",
    "Left major alar cartilage": "Cartilagem alar maior esquerda",
}.items():
    add(en, pt)


# ---------------------------------------------------------------- lados
def trocar_lado_en(s):
    def f(m):
        w = m.group(0)
        mapa = {"left": "right", "right": "left"}
        r = mapa[w.lower()]
        return r.capitalize() if w[0].isupper() else r
    return re.sub(r"\b(left|right)\b", f, s, flags=re.I)


def trocar_lado_pt(s):
    mapa = {"esquerdo": "direito", "esquerda": "direita",
            "direito": "esquerdo", "direita": "esquerda"}
    return re.sub(r"\b(esquerdo|esquerda|direito|direita)\b",
                  lambda m: mapa[m.group(0)], s)


def lados_presentes(s):
    return {w.lower() for w in re.findall(r"\b(left|right)\b", s, flags=re.I)}


def traduzir(en):
    chave = en.strip().lower()
    if chave in D:
        return D[chave]
    if len(lados_presentes(en)) == 1:
        alt = trocar_lado_en(en).strip().lower()
        if alt in D:
            return trocar_lado_pt(D[alt])
    return None


def main():
    entrada = sys.argv[1] if len(sys.argv) > 1 else "data/pendencias-traducao-pt.json"
    saida = sys.argv[2] if len(sys.argv) > 2 else entrada.replace(".json", "_pt-br.json")
    with open(entrada, encoding="utf-8") as fh:
        itens = json.load(fh)
    faltando = []
    for it in itens:
        pt = traduzir(it["nome_en"])
        if pt is None:
            faltando.append(it)
        it["nome_pt"] = pt
    with open(saida, "w", encoding="utf-8") as fh:
        json.dump(itens, fh, ensure_ascii=False, indent=2)
    print(f"{len(itens) - len(faltando)}/{len(itens)} traduzidos -> {saida}")
    for it in faltando:
        print("SEM TRADUCAO:", it["id"], "|", it["nome_en"])


if __name__ == "__main__":
    main()
