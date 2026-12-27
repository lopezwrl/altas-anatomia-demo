export interface FavoritoEstudo {
  id: string;
  nomePt: string;
  sistema: string;
  cameraPos?: [number, number, number];
  cameraTarget?: [number, number, number];
  salvoEm: number;
}

export const CHAVE_STORAGE_FAVORITOS = 'atlas_caderno_estudos_v1';

export interface CadernoEstudosCallbacks {
  onAbrirFavorito: (fav: FavoritoEstudo) => void;
  onMudanca?: (total: number) => void;
}

/**
 * Caderno de Estudos (Favoritos 3D com ângulo de câmera salvo e persistido offline).
 */
export class CadernoEstudos {
  private container: HTMLElement;
  private listaEl!: HTMLElement;
  private callbacks: CadernoEstudosCallbacks;
  private itens: FavoritoEstudo[] = [];
  private aberto = false;

  constructor(containerPai: HTMLElement, callbacks: CadernoEstudosCallbacks) {
    this.callbacks = callbacks;
    this.itens = this.carregarSalvos();

    this.container = document.createElement('div');
    this.container.id = 'modal-caderno-estudos';
    this.container.className = 'modal-caderno-estudos oculta';
    this.container.setAttribute('role', 'dialog');
    this.container.setAttribute('aria-modal', 'true');
    this.container.setAttribute('aria-label', 'Caderno de Estudos');
    this.container.innerHTML = `
      <div class="caderno-backdrop" id="caderno-backdrop"></div>
      <div class="caderno-sheet">
        <div class="caderno-topo">
          <div>
            <h3>Caderno de Estudos</h3>
            <p>Estruturas e ângulos 3D salvos para revisão rápida</p>
          </div>
          <button type="button" class="btn-fechar-config" id="btn-fechar-caderno" aria-label="Fechar caderno">✕</button>
        </div>
        <div class="caderno-lista" id="caderno-lista-itens"></div>
      </div>
    `;
    containerPai.appendChild(this.container);
    this.listaEl = this.container.querySelector('#caderno-lista-itens')!;

    this.container.querySelector('#caderno-backdrop')?.addEventListener('click', () => this.fechar());
    this.container.querySelector('#btn-fechar-caderno')?.addEventListener('click', () => this.fechar());
    this.renderizar();
  }

  public estaAberto(): boolean {
    return this.aberto;
  }

  public abrir(): void {
    this.aberto = true;
    this.renderizar();
    this.container.classList.remove('oculta');
  }

  public fechar(): void {
    this.aberto = false;
    this.container.classList.add('oculta');
  }

  public listar(): FavoritoEstudo[] {
    return [...this.itens];
  }

  public ehFavorito(id: string): boolean {
    return this.itens.some((i) => i.id === id);
  }

  public alternarFavorito(item: Omit<FavoritoEstudo, 'salvoEm'>): boolean {
    const idx = this.itens.findIndex((i) => i.id === item.id);
    if (idx >= 0) {
      this.itens.splice(idx, 1);
      this.salvar();
      this.renderizar();
      this.callbacks.onMudanca?.(this.itens.length);
      return false;
    }
    this.itens.unshift({
      ...item,
      salvoEm: Date.now(),
    });
    if (this.itens.length > 60) this.itens.pop();
    this.salvar();
    this.renderizar();
    this.callbacks.onMudanca?.(this.itens.length);
    return true;
  }

  public remover(id: string): void {
    this.itens = this.itens.filter((i) => i.id !== id);
    this.salvar();
    this.renderizar();
    this.callbacks.onMudanca?.(this.itens.length);
  }

  private carregarSalvos(): FavoritoEstudo[] {
    try {
      const raw = localStorage.getItem(CHAVE_STORAGE_FAVORITOS);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((x) => x && typeof x.id === 'string' && typeof x.nomePt === 'string')
        .map((x) => ({
          id: String(x.id),
          nomePt: String(x.nomePt),
          sistema: String(x.sistema || 'Anatomia'),
          cameraPos:
            Array.isArray(x.cameraPos) && x.cameraPos.length === 3
              ? [Number(x.cameraPos[0]) || 0, Number(x.cameraPos[1]) || 0, Number(x.cameraPos[2]) || 0]
              : undefined,
          cameraTarget:
            Array.isArray(x.cameraTarget) && x.cameraTarget.length === 3
              ? [
                  Number(x.cameraTarget[0]) || 0,
                  Number(x.cameraTarget[1]) || 0,
                  Number(x.cameraTarget[2]) || 0,
                ]
              : undefined,
          salvoEm: Number(x.salvoEm) || Date.now(),
        }));
    } catch {
      return [];
    }
  }

  private salvar(): void {
    try {
      localStorage.setItem(CHAVE_STORAGE_FAVORITOS, JSON.stringify(this.itens));
    } catch {}
  }

  private renderizar(): void {
    this.listaEl.textContent = '';
    if (this.itens.length === 0) {
      const vazio = document.createElement('div');
      vazio.className = 'caderno-vazio';
      vazio.textContent =
        'Nenhuma estrutura salva ainda. Toque em uma peça 3D e clique em "Salvar" na ficha para criar seu caderno de revisão.';
      this.listaEl.appendChild(vazio);
      return;
    }

    for (const fav of this.itens) {
      const row = document.createElement('div');
      row.className = 'caderno-item';

      const btnAbrir = document.createElement('button');
      btnAbrir.type = 'button';
      btnAbrir.className = 'caderno-item-abrir';

      const titulo = document.createElement('strong');
      titulo.textContent = fav.nomePt;
      const sub = document.createElement('span');
      sub.textContent = fav.sistema;
      btnAbrir.append(titulo, sub);
      btnAbrir.addEventListener('click', () => {
        this.fechar();
        this.callbacks.onAbrirFavorito(fav);
      });

      const btnRem = document.createElement('button');
      btnRem.type = 'button';
      btnRem.className = 'caderno-item-remover';
      btnRem.setAttribute('aria-label', `Remover ${fav.nomePt}`);
      btnRem.textContent = '✕';
      btnRem.addEventListener('click', (e) => {
        e.stopPropagation();
        this.remover(fav.id);
      });

      row.append(btnAbrir, btnRem);
      this.listaEl.appendChild(row);
    }
  }
}
