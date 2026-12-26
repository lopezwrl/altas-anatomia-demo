// ============================================================================
// scripts/gerar-hierarquia.mjs
// Mapeia todas as 278 malhas do Z-Anatomy esqueleto.glb para a hierarquia anatômica completa.
// ============================================================================

import fs from 'fs';

const meshes = JSON.parse(fs.readFileSync('scripts/malhas-glb.json', 'utf8'));
const malhasRestantes = new Set(meshes);

function consumir(prefixo) {
  const encontradas = meshes.filter((m) => m.toLowerCase().startsWith(prefixo.toLowerCase()));
  for (const m of encontradas) {
    malhasRestantes.delete(m);
  }
  return encontradas;
}

function consumirExato(nome) {
  if (malhasRestantes.has(nome)) {
    malhasRestantes.delete(nome);
    return [nome];
  }
  return [];
}

const hierarquia = {
  id: 'corpo',
  nome: { pt: 'Corpo Humano', en: 'Human Body', la: 'Corpus humanum' },
  malhas: [],
  filhos: [
    {
      id: 'esqueletico',
      nome: { pt: 'Sistema Esquelético', en: 'Skeletal System', la: 'Systema skeletale' },
      malhas: consumirExato('Skeletal system.g.001'),
      filhos: [
        {
          id: 'axial',
          nome: { pt: 'Esqueleto Axial', en: 'Axial Skeleton', la: 'Skeleton axiale' },
          malhas: [],
          filhos: [
            {
              id: 'cranio',
              nome: { pt: 'Crânio', en: 'Cranium / Skull', la: 'Cranium' },
              malhas: [],
              filhos: [
                {
                  id: 'neurocranio',
                  nome: { pt: 'Neurocrânio', en: 'Neurocranium', la: 'Neurocranium' },
                  malhas: [],
                  filhos: [
                    {
                      id: 'osso-frontal',
                      nome: { pt: 'Osso Frontal', en: 'Frontal bone', la: 'Os frontale' },
                      malhas: [...consumir('Frontal bone'), ...consumir('Sinus of frontal bone')],
                      filhos: [],
                    },
                    {
                      id: 'ossos-parietais',
                      nome: { pt: 'Ossos Parietais', en: 'Parietal bones', la: 'Ossa parietalia' },
                      malhas: consumir('Parietal bone'),
                      filhos: [],
                    },
                    {
                      id: 'ossos-temporais',
                      nome: { pt: 'Ossos Temporais', en: 'Temporal bones', la: 'Ossa temporalia' },
                      malhas: consumir('Temporal bone'),
                      filhos: [],
                    },
                    {
                      id: 'osso-occipital',
                      nome: { pt: 'Osso Occipital', en: 'Occipital bone', la: 'Os occipitale' },
                      malhas: consumir('Occipital bone'),
                      filhos: [],
                    },
                    {
                      id: 'osso-esfenoide',
                      nome: { pt: 'Osso Esfenoide', en: 'Sphenoid bone', la: 'Os sphenoidale' },
                      malhas: [...consumir('Sphenoid bone'), ...consumir('Sinus of sphenoid bone')],
                      filhos: [],
                    },
                    {
                      id: 'osso-etmoide',
                      nome: { pt: 'Osso Etmoide', en: 'Ethmoid bone', la: 'Os ethmoidale' },
                      malhas: [
                        ...consumir('Ethmoid bone'),
                        ...consumir('Posterior cells of ethmoid bone'),
                        ...consumir('Middle cells of ethmoid bone'),
                        ...consumir('Anterior cells of ethmoid bone'),
                      ],
                      filhos: [],
                    },
                  ],
                },
                {
                  id: 'viscerocranio',
                  nome: { pt: 'Viscerocrânio (Face)', en: 'Viscerocranium / Facial Skeleton', la: 'Viscerocranium' },
                  malhas: [],
                  filhos: [
                    {
                      id: 'maxilas',
                      nome: { pt: 'Maxilas', en: 'Maxillae', la: 'Maxillae' },
                      malhas: consumir('Maxilla'),
                      filhos: [],
                    },
                    {
                      id: 'mandibula',
                      nome: { pt: 'Mandíbula', en: 'Mandible', la: 'Mandibula' },
                      malhas: consumir('Mandible'),
                      filhos: [],
                    },
                    {
                      id: 'ossos-zigomaticos',
                      nome: { pt: 'Ossos Zigomáticos', en: 'Zygomatic bones', la: 'Ossa zygomatica' },
                      malhas: consumir('Zygomatic bone'),
                      filhos: [],
                    },
                    {
                      id: 'ossos-nasais',
                      nome: { pt: 'Ossos Nasais', en: 'Nasal bones', la: 'Ossa nasalia' },
                      malhas: consumir('Nasal bone'),
                      filhos: [],
                    },
                    {
                      id: 'ossos-lacrimais',
                      nome: { pt: 'Ossos Lacrimais', en: 'Lacrimal bones', la: 'Ossa lacrimalia' },
                      malhas: consumir('Lacrimal bone'),
                      filhos: [],
                    },
                    {
                      id: 'ossos-palatinos',
                      nome: { pt: 'Ossos Palatinos', en: 'Palatine bones', la: 'Ossa palatina' },
                      malhas: consumir('Palatine bone'),
                      filhos: [],
                    },
                    {
                      id: 'conchas-nasais-inferiores',
                      nome: { pt: 'Conchas Nasais Inferiores', en: 'Inferior nasal conchae', la: 'Conchae nasales inferiores' },
                      malhas: consumir('Inferior nasal concha bone'),
                      filhos: [],
                    },
                    {
                      id: 'vomer',
                      nome: { pt: 'Vômer', en: 'Vomer', la: 'Vomer' },
                      malhas: consumir('Vomer'),
                      filhos: [],
                    },
                    {
                      id: 'osso-hioide',
                      nome: { pt: 'Osso Hioide', en: 'Hyoid bone', la: 'Os hyoideum' },
                      malhas: consumir('Hyoid bone'),
                      filhos: [],
                    },
                    {
                      id: 'ossiculos-audicao',
                      nome: { pt: 'Ossículos da Audição', en: 'Auditory ossicles', la: 'Ossicula auditus' },
                      malhas: [
                        ...consumir('Malleus'),
                        ...consumir('Incus'),
                        ...consumir('Stapes'),
                      ],
                      filhos: [],
                    },
                  ],
                },
                {
                  id: 'dentes',
                  nome: { pt: 'Dentes', en: 'Teeth', la: 'Dentes' },
                  malhas: [
                    ...consumir('Upper medial incisor'),
                    ...consumir('Upper lateral incisor'),
                    ...consumir('Upper canine'),
                    ...consumir('Upper first premolar'),
                    ...consumir('Upper second premolar'),
                    ...consumir('Upper first molar tooth'),
                    ...consumir('Upper second molar tooth'),
                    ...consumir('Lower medial incisor'),
                    ...consumir('Lower lateral incisor'),
                    ...consumir('Lower canine'),
                    ...consumir('Lower first premolar'),
                    ...consumir('Lower second premolar'),
                    ...consumir('Lower first molar tooth'),
                    ...consumir('Lower second molar tooth'),
                  ],
                  filhos: [],
                },
                {
                  id: 'cartilagens-cabeca',
                  nome: { pt: 'Cartilagens Nasais e Laríngeas', en: 'Nasal and Laryngeal Cartilages', la: 'Cartilagines' },
                  malhas: [
                    ...consumir('Major alar cartilage'),
                    ...consumir('Lateral process of nasal septal cartilage'),
                    ...consumir('Nasal septal cartilage'),
                    ...consumir('Thyroid cartilage'),
                    ...consumir('Cricoid cartilage'),
                    ...consumir('Arytenoid cartilage'),
                    ...consumir('Corniculate cartilage'),
                  ],
                  filhos: [],
                },
              ],
            },
            {
              id: 'coluna-vertebral',
              nome: { pt: 'Coluna Vertebral', en: 'Vertebral Column', la: 'Columna vertebralis' },
              malhas: [],
              filhos: [
                {
                  id: 'vertebras-cervicais',
                  nome: { pt: 'Vértebras Cervicais (C1-C7)', en: 'Cervical vertebrae (C1-C7)', la: 'Vertebrae cervicales' },
                  malhas: [
                    ...consumir('Atlas (C1)'),
                    ...consumir('Axis (C2)'),
                    ...consumir('Vertebra C3'),
                    ...consumir('Vertebra C4'),
                    ...consumir('Vertebra C5'),
                    ...consumir('Vertebra C6'),
                    ...consumir('Vertebra C7'),
                  ],
                  filhos: [],
                },
                {
                  id: 'vertebras-toracicas',
                  nome: { pt: 'Vértebras Torácicas (T1-T12)', en: 'Thoracic vertebrae (T1-T12)', la: 'Vertebrae thoracicae' },
                  malhas: [
                    ...consumir('Vertebra T1.'),
                    ...consumir('Vertebra T2'),
                    ...consumir('Vertebra T3'),
                    ...consumir('Vertebra T4'),
                    ...consumir('Vertebra T5'),
                    ...consumir('Vertebra T6'),
                    ...consumir('Vertebra T7'),
                    ...consumir('Vertebra T8'),
                    ...consumir('Vertebra T9'),
                    ...consumir('Vertebra T10'),
                    ...consumir('Vertebra T11'),
                    ...consumir('Vertebra T12'),
                  ],
                  filhos: [],
                },
                {
                  id: 'vertebras-lombares',
                  nome: { pt: 'Vértebras Lombares (L1-L5)', en: 'Lumbar vertebrae (L1-L5)', la: 'Vertebrae lumbales' },
                  malhas: [
                    ...consumir('Vertebra L1'),
                    ...consumir('Vertebra L2'),
                    ...consumir('Vertebra L3'),
                    ...consumir('Vertebra L4'),
                    ...consumir('Vertebra L5'),
                  ],
                  filhos: [],
                },
                {
                  id: 'sacro-coccix',
                  nome: { pt: 'Sacro e Cóccix', en: 'Sacrum and Coccyx', la: 'Os sacrum et os coccygis' },
                  malhas: [...consumir('Sacrum'), ...consumir('Coccyx')],
                  filhos: [],
                },
              ],
            },
            {
              id: 'torax-osseo',
              nome: { pt: 'Tórax Ósseo', en: 'Thoracic Cage', la: 'Cavea thoracis' },
              malhas: [],
              filhos: [
                {
                  id: 'esterno',
                  nome: { pt: 'Esterno', en: 'Sternum', la: 'Sternum' },
                  malhas: [
                    ...consumir('Manubrium of sternum'),
                    ...consumir('Body of sternum'),
                    ...consumir('Xiphoid process'),
                  ],
                  filhos: [],
                },
                {
                  id: 'costelas',
                  nome: { pt: 'Costelas e Cartilagens Costais', en: 'Ribs and Costal Cartilages', la: 'Costae' },
                  malhas: [
                    ...consumir('First rib'),
                    ...consumir('Second rib'),
                    ...consumir('Third rib'),
                    ...consumir('Fourth rib'),
                    ...consumir('Fifth rib'),
                    ...consumir('Sixth rib'),
                    ...consumir('Seventh rib'),
                    ...consumir('Eighth rib'),
                    ...consumir('Ninth rib'),
                    ...consumir('Tenth rib'),
                    ...consumir('Eleventh rib'),
                    ...consumir('Twelfth rib'),
                    ...consumir('Costal cartilage'),
                  ],
                  filhos: [],
                },
              ],
            },
          ],
        },
        {
          id: 'apendicular',
          nome: { pt: 'Esqueleto Apendicular', en: 'Appendicular Skeleton', la: 'Skeleton appendiculare' },
          malhas: [],
          filhos: [
            {
              id: 'membros-superiores',
              nome: { pt: 'Membro Superior', en: 'Upper Limb', la: 'Membrum superius' },
              malhas: [],
              filhos: [
                {
                  id: 'cingulo-superior',
                  nome: { pt: 'Cíngulo do Membro Superior (Ombro)', en: 'Pectoral girdle', la: 'Cingulum pectorale' },
                  malhas: [...consumir('Clavicle'), ...consumir('Scapula')],
                  filhos: [],
                },
                {
                  id: 'braco-antebraco',
                  nome: { pt: 'Braço e Antebraço', en: 'Arm and Forearm', la: 'Brachium et antebrachium' },
                  malhas: [
                    ...consumir('Humerus'),
                    ...consumir('Radius'),
                    ...consumir('Ulna'),
                  ],
                  filhos: [],
                },
                {
                  id: 'mao',
                  nome: { pt: 'Mão (Carpo, Metacarpo e Falanges)', en: 'Hand', la: 'Manus' },
                  malhas: [
                    ...consumir('Scaphoid bone'),
                    ...consumir('Lunate bone'),
                    ...consumir('Triquetrum bone'),
                    ...consumir('Pisiform bone'),
                    ...consumir('Trapezium bone'),
                    ...consumir('Trapezoid bone'),
                    ...consumir('Capitate bone'),
                    ...consumir('Hamate bone'),
                    ...consumir('First metacarpal bone'),
                    ...consumir('Second metacarpal bone'),
                    ...consumir('Third metacarpal bone'),
                    ...consumir('Fourth metacarpal bone'),
                    ...consumir('Fifth metacarpal bone'),
                    ...consumir('Proximal phalanx of first finger of hand'),
                    ...consumir('Proximal phalanx of second finger of hand'),
                    ...consumir('Proximal phalanx of third finger of hand'),
                    ...consumir('Proximal phalanx of fourth finger of hand'),
                    ...consumir('Proximal phalanx of fifth finger of hand'),
                    ...consumir('Middle phalanx of second finger of hand'),
                    ...consumir('Middle phalanx of third finger of hand'),
                    ...consumir('Middle phalanx of fourth finger of hand'),
                    ...consumir('Middle phalanx of fifth finger of hand'),
                    ...consumir('Distal phalanx of first finger of hand'),
                    ...consumir('Distal phalanx of second finger of hand'),
                    ...consumir('Distal phalanx of third finger of hand'),
                    ...consumir('Distal phalanx of fourth finger of hand'),
                    ...consumir('Distal phalanx of fifth finger of hand'),
                  ],
                  filhos: [],
                },
              ],
            },
            {
              id: 'membros-inferiores',
              nome: { pt: 'Membro Inferior', en: 'Lower Limb', la: 'Membrum inferius' },
              malhas: [],
              filhos: [
                {
                  id: 'cingulo-pelvico',
                  nome: { pt: 'Cíngulo Pélvico (Quadril)', en: 'Pelvic girdle / Hip', la: 'Cingulum pelvicum' },
                  malhas: consumir('Hip bone'),
                  filhos: [],
                },
                {
                  id: 'coxa-joelho-perna',
                  nome: { pt: 'Coxa, Joelho e Perna', en: 'Thigh and Leg', la: 'Femur et crus' },
                  malhas: [
                    ...consumir('Femur'),
                    ...consumir('Patella'),
                    ...consumir('Tibia'),
                    ...consumir('Fibula'),
                  ],
                  filhos: [],
                },
                {
                  id: 'pe',
                  nome: { pt: 'Pé (Tarso, Metatarso e Falanges)', en: 'Foot', la: 'Pes' },
                  malhas: [
                    ...consumir('Talus'),
                    ...consumir('Calcaneus'),
                    ...consumir('Navicular bone'),
                    ...consumir('Cuboid bone'),
                    ...consumir('Medial cuneiform bone'),
                    ...consumir('Intermediate cuneiform bone'),
                    ...consumir('Lateral cuneiform bone'),
                    ...consumir('First metatarsal bone'),
                    ...consumir('Second metatarsal bone'),
                    ...consumir('Third metatarsal bone'),
                    ...consumir('Fourth metatarsal bone'),
                    ...consumir('Fifth metatarsal bone'),
                    ...consumir('Proximal phalanx of first finger of foot'),
                    ...consumir('Proximal phalanx of second finger of foot'),
                    ...consumir('Proximal phalanx of third finger of foot'),
                    ...consumir('Proximal phalanx of fourth finger of foot'),
                    ...consumir('Proximal phalanx of fifth finger of foot'),
                    ...consumir('Middle phalanx of second finger of foot'),
                    ...consumir('Middle phalanx of third finger of foot'),
                    ...consumir('Middle phalanx of fourth finger of foot'),
                    ...consumir('Middle phalanx of fifth finger of foot'),
                    ...consumir('Distal phalanx of first finger of foot'),
                    ...consumir('Distal phalanx of second finger of foot'),
                    ...consumir('Distal phalanx of third finger of foot'),
                    ...consumir('Distal phalanx of fourth finger of foot'),
                    ...consumir('Distal phalanx of fifth finger of foot'),
                    ...consumir('Sesamoid bones of foot'),
                  ],
                  filhos: [],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};

fs.writeFileSync('data/hierarchy.json', JSON.stringify(hierarquia, null, 2), 'utf8');
console.log('Hierarquia gerada com sucesso em data/hierarchy.json!');
console.log('Malhas restantes não classificadas:', malhasRestantes.size);
if (malhasRestantes.size > 0) {
  console.log(Array.from(malhasRestantes));
}
