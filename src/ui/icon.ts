export type NomeIcone =
  | 'zap'
  | 'gem'
  | 'scale'
  | 'settings'
  | 'book-open'
  | 'volume'
  | 'lightbulb'
  | 'eye'
  | 'x'
  | 'close'
  | 'pulmao'
  | 'microscope'
  | 'palette'
  | 'ruler'
  | 'star';

const CAMINHOS: Record<NomeIcone, string> = {
  zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
  gem: '<path d="M6 3h12l4 6-10 12L2 9l4-6z"/><path d="M2 9h20M6 3l4 6 2 12 4-12-2-12"/>',
  scale: '<path d="M12 3v18M5 6h14"/><path d="m6 6-3 7h6L6 6zm12 0-3 7h6l-3-7z"/><path d="M8 21h8"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/>',
  'book-open': '<path d="M12 7v14M3 3h6a3 3 0 0 1 3 3v15a4 4 0 0 0-4-4H3V3zm18 0h-6a3 3 0 0 0-3 3v15a4 4 0 0 1 4-4h5V3z"/>',
  volume: '<path d="M11 5 6 9H2v6h4l5 4V5zm4 3a6 6 0 0 1 0 8zm3-3a10 10 0 0 1 0 14"/>',
  lightbulb: '<path d="M9 18h6M10 22h4M8 14a7 7 0 1 1 8 0c-1 .8-1 2-1 4H9c0-2 0-3.2-1-4z"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  pulmao: '<path d="M12 3v18M12 5c-1 4-6 2-8 6-1 2 0 7 4 8 3 1 4-2 4-4V5z"/><path d="M12 5c1 4 6 2 8 6 1 2 0 7-4 8-3 1-4-2-4-4V5z"/>',
  microscope: '<path d="M6 22h12M8 18h8M12 18V8m0 0 4-4m-4 4-4 4M5 8h14l-2 5H7z"/>',
  palette: '<path d="M12 3a9 9 0 0 0 0 18h1.5a2 2 0 0 0 0-4H12a2 2 0 0 1 0-4h8a1 1 0 0 0 1-1 9 9 0 0 0-9-9z"/><circle cx="7.5" cy="10.5" r=".8"/><circle cx="9.5" cy="7.5" r=".8"/>',
  ruler: '<path d="m3 17 14-14 4 4L7 21l-4-4zm4-4 2 2m2-6 2 2m2-6 2 2"/>',
  star: '<path d="m12 2 3 6 7 .9-5 4.9 1.2 6.9-6.2-3.3-6.2 3.3 1.2-6.9-5-4.9L9 8l3-6z"/>',
};

export function iconeSvg(
  nome: NomeIcone,
  tamanho = 20,
  rotulo?: string,
): string {
  const acessibilidade = rotulo
    ? `role="img" aria-label="${rotulo}"`
    : 'aria-hidden="true"';

  return `<svg width="${tamanho}" height="${tamanho}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${acessibilidade}>${CAMINHOS[nome]}</svg>`;
}
