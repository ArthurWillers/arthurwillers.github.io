// Ícones SVG próprios no estilo bulk (geometria exata em viewBox 24x24, forma sólida + camada em segunda opacidade).
// Zero dependências externas e zero emojis/glifos Unicode.

const PATHS = {
  // Seta diagonal para fora (links externos, com respiro dentro da área viva 2..22)
  external: `<rect x="3.5" y="6.5" width="14" height="14" rx="3.5" fill="currentColor" opacity="0.34"/><path class="i-ext-arrow" d="M10.5 13.5 18.8 5.2m0 0h-4.6m4.6 0v4.6" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>`,

  // Busca (lente centrada + cabo a 45° exato)
  search: `<circle cx="10.75" cy="10.75" r="6.75" fill="currentColor" opacity="0.28"/><circle cx="10.75" cy="10.75" r="6.75" stroke="currentColor" stroke-width="2.2"/><path d="M15.65 15.65 20.25 20.25" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`,

  // Tema escuro (lua crescente por interseção exata de círculos r=8.5 e r=7 + estrela de 4 pontas)
  moon: `<path class="i-moon-star" d="M17.2 4.4Q17.2 7 19.8 7Q17.2 7 17.2 9.6Q17.2 7 14.6 7Q17.2 7 17.2 4.4Z" fill="currentColor" opacity="0.42"/><path class="i-moon-body" d="M10.69 3.60A8.5 8.5 0 1 0 20.40 13.31A7 7 0 0 1 10.69 3.60Z" fill="currentColor"/>`,

  // Tema claro (disco solar sólido + 8 raios simétricos dentro da área viva 2..22)
  sun: `<path class="i-sun-rays" d="M19.40 12.00L20.90 12.00M17.23 17.23L18.29 18.29M12.00 19.40L12.00 20.90M6.77 17.23L5.71 18.29M4.60 12.00L3.10 12.00M6.77 6.77L5.71 5.71M12.00 4.60L12.00 3.10M17.23 6.77L18.29 5.71" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" opacity="0.42"/><circle cx="12" cy="12" r="4.8" fill="currentColor"/>`,

  // Menu mobile (badge quadrado padronizado + 3 barras iguais e centradas)
  menu: `<rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="currentColor" opacity="0.24"/><rect x="6.5" y="7.1" width="11" height="2.1" rx="1.05" fill="currentColor"/><rect x="6.5" y="10.95" width="11" height="2.1" rx="1.05" fill="currentColor"/><rect x="6.5" y="14.8" width="11" height="2.1" rx="1.05" fill="currentColor"/>`,

  // Copiar e confirmado (bulk: folha traseira em segunda opacidade + frente sólida / check em badge)
  copy: `<rect x="4" y="4" width="11" height="12" rx="2.8" fill="currentColor" opacity="0.3"/><rect x="8.5" y="8" width="11.5" height="12.5" rx="2.8" fill="currentColor"/>`,
  check: `<rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="currentColor" opacity="0.24"/><path d="M7.6 12.4 10.6 15.4 16.6 8.8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,

  // Controles de carrossel e navegação
  chevronLeft: `<rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="currentColor" opacity="0.24"/><path class="i-chev-left" d="M13.75 7.5 9.25 12l4.5 4.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  chevronRight: `<rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="currentColor" opacity="0.24"/><path class="i-chev-right" d="M10.25 7.5 14.75 12l-4.5 4.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,

  // RSS (arcos centrados dentro do badge)
  rss: `<rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="currentColor" opacity="0.24"/><circle cx="8.2" cy="15.8" r="1.65" fill="currentColor"/><path class="i-rss-arc-1" d="M7.2 11.4a5.4 5.4 0 0 1 5.4 5.4" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/><path class="i-rss-arc-2" d="M7.2 7.4a9.4 9.4 0 0 1 9.4 9.4" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>`,

  // GitHub
  github: `<rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="currentColor" opacity="0.24"/><path d="M12 5.4a6.7 6.7 0 0 0-2.12 13.06c.34.06.46-.14.46-.32v-1.22c-1.86.4-2.25-.79-2.25-.79-.3-.77-.74-.98-.74-.98-.61-.42.05-.41.05-.41.67.05 1.03.69 1.03.69.6 1.02 1.56.73 1.94.56.06-.43.23-.73.42-.9-1.49-.17-3.05-.74-3.05-3.3 0-.73.26-1.33.69-1.8-.07-.17-.3-.85.07-1.77 0 0 .56-.18 1.84.69a6.4 6.4 0 0 1 3.35 0c1.28-.87 1.84-.69 1.84-.69.37.92.14 1.6.07 1.77.43.47.69 1.07.69 1.8 0 2.57-1.57 3.13-3.06 3.3.24.21.45.62.45 1.25v1.85c0 .18.12.39.46.32A6.7 6.7 0 0 0 12 5.4Z" fill="currentColor"/>`,

  // LinkedIn (centrado em x=12)
  linkedin: `<rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="currentColor" opacity="0.24"/><circle cx="8.45" cy="8.15" r="1.3" fill="currentColor"/><rect x="7.3" y="10.6" width="2.3" height="6.6" rx="0.85" fill="currentColor"/><path d="M11.35 10.6h2.15v.95c.4-.62 1.1-1.1 2.1-1.1 1.7 0 2.65 1.1 2.65 2.95v3.8h-2.3v-3.35c0-.88-.4-1.4-1.15-1.4-.8 0-1.25.55-1.25 1.45v3.3h-2.2v-6.6Z" fill="currentColor"/>`,

  // X (marca oficial escalada e centrada no badge 19x19)
  x: `<rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="currentColor" opacity="0.24"/><path transform="translate(5.04 5.04) scale(0.58)" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" fill="currentColor"/>`,
};

export function bulkIcon(name, { size = 18, className = "" } = {}) {
  const inner = PATHS[name];
  if (!inner) throw new Error(`Ícone desconhecido: ${name}`);
  const cls = className ? ` class="${className}"` : "";
  return `<svg${cls} width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">${inner}</svg>`;
}
