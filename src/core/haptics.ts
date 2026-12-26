/**
 * src/core/haptics.ts
 * Feedback háptico sutil (vibração tátil) para dispositivos móveis Android / iOS.
 * Garante a sensação tátil de aplicativo nativo de alta precisão ao selecionar
 * órgãos, ossos e ferramentas cirúrgicas.
 */

export function vibrarToqueSutil(duracaoMs = 12): void {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(duracaoMs);
    } catch {
      // Silencioso se bloqueado por preferência do sistema
    }
  }
}

