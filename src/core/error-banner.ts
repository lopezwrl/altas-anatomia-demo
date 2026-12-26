/**
 * Capturador global seguro de erros em tela (sem inline script, sem XSS e sem
 * falsos positivos de "tela vermelha" no APK Android offline).
 */

const PADROES_ERRO_BENIGNO = [
  /ResizeObserver loop/i,
  /fonts\.googleapis\.com/i,
  /fonts\.gstatic\.com/i,
  /AudioContext/i,
  /NotAllowedError/i,
  /AbortError/i,
  /The play\(\) request was interrupted/i,
  /Script error\.?$/i,
];

export function ehErroBenignoIgnoravel(msg: string): boolean {
  const texto = String(msg || '').trim();
  if (!texto) return true;
  return PADROES_ERRO_BENIGNO.some((re) => re.test(texto));
}

export function inicializarBannerErros(): void {
  function exibirErroNaTela(titulo: string, msg: unknown): void {
    const mensagemTexto = String(msg ?? '');
    if (ehErroBenignoIgnoravel(mensagemTexto)) {
      console.warn(`[BannerErros] Ignorando aviso não fatal (${titulo}):`, mensagemTexto);
      return;
    }

    let d = document.getElementById('debug-erro-banner');
    if (!d) {
      d = document.createElement('div');
      d.id = 'debug-erro-banner';
      d.setAttribute('role', 'alert');
      d.style.cssText =
        'position:fixed;bottom:max(14px,env(safe-area-inset-bottom));left:12px;right:12px;z-index:999999;background:rgba(15,23,42,0.96);border:1px solid rgba(251,191,36,0.45);color:#f8fafc;padding:14px 16px;border-radius:14px;font-family:system-ui,sans-serif;font-size:13px;box-shadow:0 12px 32px rgba(0,0,0,0.55);';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = 'Fechar';
      btn.setAttribute('aria-label', 'Fechar aviso');
      btn.style.cssText =
        'float:right;background:rgba(148,163,184,0.18);color:#f8fafc;border:1px solid rgba(148,163,184,0.3);min-width:44px;min-height:44px;padding:0 12px;border-radius:10px;cursor:pointer;font-weight:600;margin-left:10px;';
      btn.onclick = () => d?.remove();
      d.appendChild(btn);

      const h = document.createElement('div');
      h.style.fontWeight = '700';
      h.style.marginBottom = '6px';
      h.style.color = '#fde68a';
      h.textContent = 'Aviso de carregamento do visualizador 3D';
      d.appendChild(h);

      const retry = document.createElement('button');
      retry.type = 'button';
      retry.textContent = 'Recarregar';
      retry.style.cssText =
        'min-width:44px;min-height:44px;padding:0 14px;margin-top:10px;background:#22d3ee;color:#082f49;border:none;border-radius:10px;font-weight:700;cursor:pointer;';
      retry.onclick = () => location.reload();
      d.appendChild(retry);

      document.body.appendChild(d);
    }

    // Evita empilhar mensagens duplicadas
    const chave = `${titulo}:${mensagemTexto.slice(0, 120)}`;
    if (d.querySelector(`[data-erro-chave="${CSS.escape(chave)}"]`)) return;

    const item = document.createElement('div');
    item.dataset.erroChave = chave;
    item.style.marginBottom = '4px';
    item.style.color = '#cbd5e1';
    const strong = document.createElement('b');
    strong.style.color = '#f8fafc';
    strong.textContent = `${String(titulo)}: `;
    item.appendChild(strong);
    item.appendChild(document.createTextNode(mensagemTexto));
    d.appendChild(item);
  }

  window.addEventListener('error', (e) => {
    const detalhes = `${e.message || e} (${e.filename || ''}:${e.lineno || ''})`;
    exibirErroNaTela('Erro de Execução', detalhes);
  });

  window.addEventListener('unhandledrejection', (e) => {
    const reason = e.reason as { message?: string; stack?: string } | undefined;
    const msg = reason ? reason.message || reason.stack || String(reason) : 'Promise rejeitada';
    exibirErroNaTela('Erro de Carregamento', msg);
  });

  const origError = console.error;
  console.error = (...rawArgs: unknown[]) => {
    origError.apply(console, rawArgs);
    const args = rawArgs
      .map((a) => {
        if (typeof a === 'object' && a !== null) {
          const obj = a as { message?: string };
          try {
            return obj.message ? obj.message : JSON.stringify(a);
          } catch {
            return String(a);
          }
        }
        return String(a);
      })
      .join(' ');
    if (
      args.includes('Erro ao carregar') ||
      args.includes('GLTFLoader') ||
      args.includes('DRACOLoader')
    ) {
      exibirErroNaTela('Alerta Gráfico', args);
    }
  };

  (window as unknown as { exibirErroNaTela?: typeof exibirErroNaTela }).exibirErroNaTela =
    exibirErroNaTela;
}
