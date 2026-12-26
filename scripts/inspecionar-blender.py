import bpy
import sys

# Limpar cena inicial do Blender
bpy.ops.wm.read_factory_settings(use_empty=True)

print("--- INSPECIONANDO CORPO-HUMANO NO BLENDER ---")
bpy.ops.import_scene.gltf(filepath="public/models/corpo-humano.glb")

print(f"Total de objetos importados: {len(bpy.data.objects)}")

# Encontrar traqueia e costelas
bronquios = [obj for obj in bpy.data.objects if obj.name.startswith("FJ24") or obj.name.startswith("FJ25") or obj.name.startswith("FJ28") or obj.name.startswith("FJ29")]
print(f"Objetos respiratórios potenciais: {len(bronquios)}")

# Obter bounding box da caixa torácica e traqueia
if bronquios:
    min_x = min(min(v.co.x for v in o.data.vertices) for o in bronquios if o.data and len(o.data.vertices) > 0)
    max_x = max(max(v.co.x for v in o.data.vertices) for o in bronquios if o.data and len(o.data.vertices) > 0)
    min_y = min(min(v.co.y for v in o.data.vertices) for o in bronquios if o.data and len(o.data.vertices) > 0)
    max_y = max(max(v.co.y for v in o.data.vertices) for o in bronquios if o.data and len(o.data.vertices) > 0)
    min_z = min(min(v.co.z for v in o.data.vertices) for o in bronquios if o.data and len(o.data.vertices) > 0)
    max_z = max(max(v.co.z for v in o.data.vertices) for o in bronquios if o.data and len(o.data.vertices) > 0)
    print(f"Limites Traqueobrônquicos: X=[{min_x:.2f}, {max_x:.2f}], Y=[{min_y:.2f}, {max_y:.2f}], Z=[{min_z:.2f}, {max_z:.2f}]")

# Verificar FJ2810 (Pele)
pele = bpy.data.objects.get("FJ2810")
print(f"Pele FJ2810 encontrada: {pele is not None}")
