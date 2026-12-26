// ============================================================================
// src/ui/info-panel.ts
// Cartão superior de identificação anatômica (padrão Atlas Anatomy 3D).
// Exibe nome em português (nome_pt), nome em inglês (nome_en), badge do sistema,
// botão de acesso rápido à Ficha Clínica completa e botão de fechar/desmarcar.
// ============================================================================

export interface InfoPainelConfig {
  elementoCard: HTMLElement;
  elementoTitulo: HTMLElement;
  elementoSubtitulo: HTMLElement;
  elementoBadgeSistema?: HTMLElement | null;
  btnFicha?: HTMLElement | null;
  btnFechar?: HTMLElement | null;
  onAbrirDetalhes?: () => void;
  onFechar?: () => void;
}

export class PainelInfo {
  private card: HTMLElement;
  private titulo: HTMLElement;
  private subtitulo: HTMLElement;
  private badgeSistema: HTMLElement | null;
  private onAbrirDetalhes?: () => void;
  private onFechar?: () => void;

  constructor(config: InfoPainelConfig) {
    this.card = config.elementoCard;
    this.titulo = config.elementoTitulo;
    this.subtitulo = config.elementoSubtitulo;
    this.badgeSistema = config.elementoBadgeSistema || null;
    this.onAbrirDetalhes = config.onAbrirDetalhes;
    this.onFechar = config.onFechar;

    // Clique no corpo do cartão abre a ficha completa
    const blocoInfo = this.card.querySelector('.card-bloco-info') || this.card;
    blocoInfo.addEventListener('click', (e) => {
      // Se clicou no botão fechar ou em outro botão, ignora
      const target = e.target as HTMLElement;
      if (target.closest('#btn-card-fechar') || target.closest('#btn-card-ficha')) return;
      this.onAbrirDetalhes?.();
    });

    const btnFicha = config.btnFicha || this.card.querySelector('#btn-card-ficha');
    btnFicha?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.onAbrirDetalhes?.();
    });

    const btnFechar = config.btnFechar || this.card.querySelector('#btn-card-fechar');
    btnFechar?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.ocultar();
      this.onFechar?.();
    });
  }

  /**
   * Exibe o cartão com nome PT, nome EN e badge do sistema anatômico.
   */
  public exibir(
    nomePt: string,
    nomeEn?: string,
    temTraducaoPt: boolean = true,
    sistemaPt?: string
  ): void {
    if (!temTraducaoPt) {
      this.titulo.textContent = '';
      this.titulo.appendChild(document.createTextNode(`${nomeEn || nomePt} `));
      const badgeEn = document.createElement('span');
      badgeEn.className = 'badge-en';
      badgeEn.textContent = 'EN';
      this.titulo.appendChild(badgeEn);
      this.subtitulo.textContent = 'International Anatomical Terminology (FMA)';
    } else {
      this.titulo.textContent = nomePt;
      this.subtitulo.textContent = nomeEn || 'Terminologia Anatômica Internacional';
    }

    if (this.badgeSistema && sistemaPt) {
      this.badgeSistema.textContent = sistemaPt;
      this.badgeSistema.style.display = 'inline-flex';
    } else if (this.badgeSistema) {
      this.badgeSistema.style.display = 'none';
    }

    this.card.classList.remove('oculta');
  }

  public ocultar(): void {
    this.card.classList.add('oculta');
  }
}
