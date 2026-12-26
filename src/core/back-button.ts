// ============================================================================
// src/core/back-button.ts
// Gerenciador centralizado do botão Voltar do Android (Capacitor e Browser).
// Fecha painéis, modais e bottom sheets abertos na ordem inversa antes de sair.
// ============================================================================

export interface HandlerVoltar {
  estaAberto: () => boolean;
  fechar: () => void;
  prioridade: number; // Maior prioridade fecha primeiro (ex: modais > sheets > seleções)
}

export class GerenciadorBotaoVoltar {
  private handlers: HandlerVoltar[] = [];

  constructor() {
    this.iniciarOuvintes();
  }

  public registrar(handler: HandlerVoltar): () => void {
    this.handlers.push(handler);
    // Ordenar decrescente por prioridade
    this.handlers.sort((a, b) => b.prioridade - a.prioridade);
    return () => {
      this.handlers = this.handlers.filter((h) => h !== handler);
    };
  }

  public executarVoltar(): boolean {
    for (const h of this.handlers) {
      if (h.estaAberto()) {
        h.fechar();
        return true; // Fechou um painel, consumiu o evento voltar
      }
    }
    return false; // Nenhum painel aberto
  }

  private iniciarOuvintes(): void {
    // 0. Expor gancho síncrono para o OnBackPressedCallback nativo da MainActivity (Android APK)
    if (typeof window !== 'undefined') {
      (window as any).__executarBotaoVoltarAtlas = () => this.executarVoltar();
    }

    // 1. Suporte nativo ao Capacitor App Plugin (quando instalado)
    if (typeof window !== 'undefined' && (window as any).Capacitor?.Plugins?.App) {
      try {
        (window as any).Capacitor.Plugins.App.addListener('backButton', ({ canGoBack }: { canGoBack: boolean }) => {
          const consumiu = this.executarVoltar();
          if (!consumiu) {
            if (canGoBack) {
              window.history.back();
            } else {
              (window as any).Capacitor.Plugins.App.exitApp();
            }
          }
        });
      } catch (err) {
        console.warn('[BotaoVoltar] Capacitor App listener falhou:', err);
      }
    }

    // 2. Suporte a evento 'backbutton' padrão do Android WebView/Cordova
    if (typeof document !== 'undefined') {
      document.addEventListener('backbutton', (e) => {
        if (this.executarVoltar()) {
          e.preventDefault();
        }
      });
    }

    // 3. Suporte a navegação por histórico do navegador (popstate)
    if (typeof window !== 'undefined') {
      window.addEventListener('popstate', () => {
        this.executarVoltar();
      });
    }
  }
}

