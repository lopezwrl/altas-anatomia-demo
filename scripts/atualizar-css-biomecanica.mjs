import fs from 'fs';

let css = fs.readFileSync('src/styles/main.css', 'utf8');

const trechoCssCamadas = `
/* Seletor de Camadas Integradas no Movimento Articular (Multicamadas) */
.biomecanica-camadas-wrap {
  display: flex;
  flex-direction: column;
  gap: 6px;
  background: rgba(0, 0, 0, 0.30);
  border: 1px solid rgba(255, 255, 255, 0.08);
  padding: 6px 8px;
  border-radius: 10px;
}

.bio-camadas-botoes {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 4px;
}

.btn-camada-bio {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 7px;
  padding: 6px 3px;
  font-size: 0.68rem;
  font-weight: 600;
  color: #94a3b8;
  cursor: pointer;
  transition: all 0.18s ease;
  white-space: nowrap;
}

.btn-camada-bio:hover {
  color: #f1f5f9;
  background: rgba(255, 255, 255, 0.10);
}

.btn-camada-bio.ativa {
  background: rgba(16, 185, 129, 0.22);
  border-color: rgba(16, 185, 129, 0.55);
  color: #34d399;
}
`;

if (!css.includes('.biomecanica-camadas-wrap')) {
  css = css.replace('.btn-modo-contexto.ativo {', `${trechoCssCamadas}\n.btn-modo-contexto.ativo {`);
}

// Otimização responsiva para mobile/APK
css = css.replace(
  /@media \(max-width: 640px\) \{\s*\.painel-biomecanica \{[\s\S]*?max-width: 380px;\s*\}\s*\}/,
  `@media (max-width: 640px) {
  .painel-biomecanica {
    right: 12px;
    left: 12px;
    transform: none;
    bottom: 76px;
    width: auto;
    max-width: none;
    max-height: 56vh;
    overflow-y: auto;
    padding: 12px;
    gap: 10px;
    border-radius: 14px;
  }

  .biomecanica-pill {
    bottom: 76px;
    right: 12px;
    left: auto;
    transform: none;
  }

  .bio-camadas-botoes {
    grid-template-columns: repeat(2, 1fr);
  }
}`
);

fs.writeFileSync('src/styles/main.css', css, 'utf8');
console.log('✓ src/styles/main.css atualizado com estilos multicamadas e responsividade móvel!');

