// Ícones SVG próprios no estilo bulk (forma preenchida arredondada + camada em segunda opacidade).
// Zero dependências externas e zero emojis/glifos Unicode.

const PATHS = {
  // Seta diagonal para fora (links externos)
  external: `<rect x="3" y="5" width="14" height="16" rx="3.5" fill="currentColor" opacity="0.28"/><path d="M10.25 13.75 18.5 5.5m0 0H13m5.5 0V11" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,

  // Busca
  search: `<circle cx="11" cy="11" r="7.5" fill="currentColor" opacity="0.28"/><path d="M11 5.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Zm0-2a7.5 7.5 0 0 1 5.95 12.04l3.5 3.5a1.25 1.25 0 0 1-1.77 1.77l-3.5-3.5A7.5 7.5 0 1 1 11 3.5Z" fill="currentColor"/>`,

  // Tema escuro (lua)
  moon: `<circle cx="12" cy="12" r="9" fill="currentColor" opacity="0.18"/><path d="M19.8 13.4a7.8 7.8 0 0 1-9.2-9.2 1 1 0 0 0-1.2-1.15A9 9 0 1 0 20.95 14.6a1 1 0 0 0-1.15-1.2Z" fill="currentColor"/>`,

  // Tema claro (sol)
  sun: `<circle cx="12" cy="12" r="9.5" fill="currentColor" opacity="0.22"/><circle cx="12" cy="12" r="4.6" fill="currentColor"/><path d="M12 2.4v2M12 19.6v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.4 12h2M19.6 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>`,

  // Menu mobile
  menu: `<rect x="3" y="4.5" width="18" height="15" rx="4" fill="currentColor" opacity="0.18"/><rect x="6" y="7.5" width="12" height="2.2" rx="1.1" fill="currentColor"/><rect x="6" y="11" width="9" height="2.2" rx="1.1" fill="currentColor" opacity="0.65"/><rect x="6" y="14.5" width="12" height="2.2" rx="1.1" fill="currentColor"/>`,

  // Controles de carrossel e navegação
  chevronLeft: `<rect x="2.5" y="2.5" width="19" height="19" rx="6" fill="currentColor" opacity="0.18"/><path d="M13.8 7.6 9.4 12l4.4 4.4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  chevronRight: `<rect x="2.5" y="2.5" width="19" height="19" rx="6" fill="currentColor" opacity="0.18"/><path d="M10.2 7.6 14.6 12l-4.4 4.4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,

  // RSS
  rss: `<rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="currentColor" opacity="0.22"/><circle cx="7.8" cy="16.2" r="1.8" fill="currentColor"/><path d="M6.5 11.2a6.3 6.3 0 0 1 6.3 6.3M6.5 6.8a10.7 10.7 0 0 1 10.7 10.7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`,

  // GitHub
  github: `<rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="currentColor" opacity="0.2"/><path d="M12 5.4a6.7 6.7 0 0 0-2.12 13.06c.34.06.46-.14.46-.32v-1.22c-1.86.4-2.25-.79-2.25-.79-.3-.77-.74-.98-.74-.98-.61-.42.05-.41.05-.41.67.05 1.03.69 1.03.69.6 1.02 1.56.73 1.94.56.06-.43.23-.73.42-.9-1.49-.17-3.05-.74-3.05-3.3 0-.73.26-1.33.69-1.8-.07-.17-.3-.85.07-1.77 0 0 .56-.18 1.84.69a6.4 6.4 0 0 1 3.35 0c1.28-.87 1.84-.69 1.84-.69.37.92.14 1.6.07 1.77.43.47.69 1.07.69 1.8 0 2.57-1.57 3.13-3.06 3.3.24.21.45.62.45 1.25v1.85c0 .18.12.39.46.32A6.7 6.7 0 0 0 12 5.4Z" fill="currentColor"/>`,

  // LinkedIn
  linkedin: `<rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="currentColor" opacity="0.2"/><circle cx="8" cy="8.2" r="1.35" fill="currentColor"/><rect x="6.8" y="10.7" width="2.4" height="6.8" rx="0.9" fill="currentColor"/><path d="M11.2 10.7h2.2v1c.4-.65 1.15-1.15 2.2-1.15 1.75 0 2.7 1.15 2.7 3.05v3.9h-2.4v-3.45c0-.9-.4-1.45-1.2-1.45-.85 0-1.3.58-1.3 1.5v3.4h-2.2v-6.8Z" fill="currentColor"/>`,

  // X
  x: `<rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="currentColor" opacity="0.2"/><path d="M7 6.8h2.6l2.9 4 3.4-4h1.7l-4.2 4.9 4.6 6.3h-2.6l-3.2-4.4-3.7 4.4H6.8l4.5-5.3L7 6.8Z" fill="currentColor"/>`,
};

export function bulkIcon(name, { size = 18, className = "" } = {}) {
  const inner = PATHS[name];
  if (!inner) throw new Error(`Ícone desconhecido: ${name}`);
  const cls = className ? ` class="${className}"` : "";
  return `<svg${cls} width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">${inner}</svg>`;
}
