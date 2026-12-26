const ELEMENTOS_FOCAVEIS =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function prenderFoco(container: HTMLElement): () => void {
  const elementoAnterior = document.activeElement as HTMLElement | null;
  const aoPressionar = (evento: KeyboardEvent) => {
    if (evento.key !== 'Tab') return;

    const elementos = Array.from(container.querySelectorAll<HTMLElement>(ELEMENTOS_FOCAVEIS))
      .filter((elemento) => !elemento.hasAttribute('hidden') && elemento.offsetParent !== null);

    if (elementos.length === 0) {
      evento.preventDefault();
      container.focus();
      return;
    }

    const primeiro = elementos[0];
    const ultimo = elementos[elementos.length - 1];

    if (evento.shiftKey && document.activeElement === primeiro) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault();
      primeiro.focus();
    }
  };

  container.addEventListener('keydown', aoPressionar);
  return () => {
    container.removeEventListener('keydown', aoPressionar);
    elementoAnterior?.focus();
  };
}
