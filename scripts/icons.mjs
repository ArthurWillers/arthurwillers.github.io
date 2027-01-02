// Ícones SVG próprios no estilo bulk (viewBox 24x24, forma sólida + camada em segunda opacidade).
// Ícones de UI usam hover stateful (enter/leave) via assets/icon-motion-runtime.js.
// Logos de marcas/produtos (brand: true) são estritamente estáticas (nunca animadas).
// Zero dependências externas e zero emojis/glifos Unicode.

const BADGE = `<rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="currentColor" opacity="0.24"/>`;

const ICONS = {
  // ---------- Ícones de UI (stateful enter/leave hover) ----------

  // Seta diagonal para fora (links externos) — avança ao entrar e volta ao sair
  external: {
    svg: `<rect x="3.5" y="6.5" width="13.5" height="13.5" rx="3.5" fill="currentColor" opacity="0.28"/><g data-part="arrow"><path d="M10.5 13.5L18.5 5.5M18.5 5.5H13.8M18.5 5.5V10.2" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"/></g>`,
    motion: { duration: 420, parts: { arrow: { action: "slide", x: 1.5, y: -1.5 } } },
  },

  // Busca (lente bulk + cabo a 45° que inclina suavemente ao entrar e volta ao sair)
  search: {
    svg: `<g data-part="glass"><circle cx="10.6" cy="10.6" r="6.4" fill="currentColor" opacity="0.24"/><circle cx="10.6" cy="10.6" r="6.4" stroke="currentColor" stroke-width="2.15"/><path d="M15.4 15.4L20.1 20.1" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></g>`,
    motion: { duration: 440, parts: { glass: { action: "pose", x: -0.7, y: -0.7, angle: -8, origin: "11 11" } } },
  },

  // Tema escuro (lua inclina e estrela destaca ao entrar; volta ao sair)
  moon: {
    svg: `<g data-part="star" style="opacity:0.48"><path d="M17.4 4.2Q17.4 6.8 20 6.8Q17.4 6.8 17.4 9.4Q17.4 6.8 14.8 6.8Q17.4 6.8 17.4 4.2Z" fill="currentColor"/></g><g data-part="body"><path d="M11.1 3.7A8.3 8.3 0 1 0 20.3 12.9A6.6 6.6 0 0 1 11.1 3.7Z" fill="currentColor"/></g>`,
    motion: {
      duration: 460,
      parts: {
        body: { action: "rotate", angle: -14, origin: "12 12" },
        star: { action: "accent", scale: 1.14, opacity: 0.95, rest: { scale: 1, opacity: 0.48 }, origin: "17.4 6.8", delay: 70 },
      },
    },
  },

  // Tema claro (raios giram 45° e núcleo cresce levemente ao entrar; volta ao sair)
  sun: {
    svg: `<g data-part="rays"><path d="M19.3 12H20.8M17.16 17.16L18.22 18.22M12 19.3V20.8M6.84 17.16L5.78 18.22M4.7 12H3.2M6.84 6.84L5.78 5.78M12 4.7V3.2M17.16 6.84L18.22 5.78" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" opacity="0.45"/></g><g data-part="core"><circle cx="12" cy="12" r="4.8" fill="currentColor"/></g>`,
    motion: {
      duration: 460,
      parts: {
        rays: { action: "rotate", angle: 45, origin: "12 12" },
        core: { action: "pulse", scale: 1.08, origin: "12 12" },
      },
    },
  },

  // Menu mobile (barra central avança ao entrar e volta ao sair)
  menu: {
    svg: `${BADGE}<rect x="6.5" y="7.1" width="11" height="2.1" rx="1.05" fill="currentColor"/><g data-part="mid"><rect x="6.5" y="10.95" width="11" height="2.1" rx="1.05" fill="currentColor"/></g><rect x="6.5" y="14.8" width="11" height="2.1" rx="1.05" fill="currentColor"/>`,
    motion: { duration: 420, parts: { mid: { action: "pose", x: 1.5 } } },
  },

  // Copiar (duas folhas que se separam suavemente ao entrar e ficam separadas até sair)
  copy: {
    svg: `<g data-part="back"><rect x="4.5" y="4.5" width="10.5" height="12" rx="2.6" fill="currentColor" opacity="0.28"/></g><g data-part="front"><rect x="9" y="7.5" width="10.5" height="12" rx="2.6" fill="currentColor"/></g>`,
    motion: {
      duration: 440,
      parts: {
        back: { action: "pose", x: -0.9, y: -0.9 },
        front: { action: "pose", x: 1.0, y: 1.0 },
      },
    },
  },

  // Confirmado / Copiado (one-shot no clique via window.triggerIcon)
  check: {
    svg: `${BADGE}<g data-part="tick"><path d="M7.5 12.3L10.6 15.4L16.8 8.8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>`,
    defaultTrigger: "click",
    motion: { duration: 380, parts: { tick: { action: "draw" } } },
  },

  // Controles de carrossel e navegação (avançam na direção e ficam até sair)
  chevronLeft: {
    svg: `${BADGE}<g data-part="chev"><path d="M13.75 7.5L9.25 12L13.75 16.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>`,
    motion: { duration: 420, parts: { chev: { action: "slide", x: -1.8, y: 0 } } },
  },
  chevronRight: {
    svg: `${BADGE}<g data-part="chev"><path d="M10.25 7.5L14.75 12L10.25 16.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>`,
    motion: { duration: 420, parts: { chev: { action: "slide", x: 1.8, y: 0 } } },
  },

  // RSS (ondas expandem e iluminam em sequência ao entrar, mantendo-se até sair)
  rss: {
    svg: `${BADGE}<circle cx="8.2" cy="15.8" r="1.65" fill="currentColor"/><g data-part="wave1" style="opacity:0.65"><path d="M7.2 11.4a5.4 5.4 0 0 1 5.4 5.4" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></g><g data-part="wave2" style="opacity:0.45"><path d="M7.2 7.4a9.4 9.4 0 0 1 9.4 9.4" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></g>`,
    motion: {
      duration: 440,
      parts: {
        wave1: { action: "accent", scale: 1.04, opacity: 1, rest: { scale: 1, opacity: 0.65 }, origin: "8.2 15.8", delay: 0 },
        wave2: { action: "accent", scale: 1.06, opacity: 1, rest: { scale: 1, opacity: 0.45 }, origin: "8.2 15.8", delay: 80 },
      },
    },
  },

  // ---------- Logos de marcas e produtos (estritamente estáticas) ----------

  github: {
    brand: true,
    svg: `${BADGE}<path d="M12 5.4a6.7 6.7 0 0 0-2.12 13.06c.34.06.46-.14.46-.32v-1.22c-1.86.4-2.25-.79-2.25-.79-.3-.77-.74-.98-.74-.98-.61-.42.05-.41.05-.41.67.05 1.03.69 1.03.69.6 1.02 1.56.73 1.94.56.06-.43.23-.73.42-.9-1.49-.17-3.05-.74-3.05-3.3 0-.73.26-1.33.69-1.8-.07-.17-.3-.85.07-1.77 0 0 .56-.18 1.84.69a6.4 6.4 0 0 1 3.35 0c1.28-.87 1.84-.69 1.84-.69.37.92.14 1.6.07 1.77.43.47.69 1.07.69 1.8 0 2.57-1.57 3.13-3.06 3.3.24.21.45.62.45 1.25v1.85c0 .18.12.39.46.32A6.7 6.7 0 0 0 12 5.4Z" fill="currentColor"/>`,
  },
  linkedin: {
    brand: true,
    svg: `${BADGE}<circle cx="8.45" cy="8.15" r="1.3" fill="currentColor"/><rect x="7.3" y="10.6" width="2.3" height="6.6" rx="0.85" fill="currentColor"/><path d="M11.35 10.6h2.15v.95c.4-.62 1.1-1.1 2.1-1.1 1.7 0 2.65 1.1 2.65 2.95v3.8h-2.3v-3.35c0-.88-.4-1.4-1.15-1.4-.8 0-1.25.55-1.25 1.45v3.3h-2.2v-6.6Z" fill="currentColor"/>`,
  },
  x: {
    brand: true,
    svg: `${BADGE}<path transform="translate(5.04 5.04) scale(0.58)" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" fill="currentColor"/>`,
  },

  // Provedores de IA para TL;DR (marcas oficiais estáticas no padrão bulk do site)
  claude: {
    brand: true,
    svg: `${BADGE}<path transform="translate(5.04 5.04) scale(0.58)" d="M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z" fill="currentColor"/>`,
  },
  chatgpt: {
    brand: true,
    svg: `${BADGE}<path transform="translate(5.28 5.28) scale(0.56)" d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5Z" fill="currentColor"/>`,
  },
  gemini: {
    brand: true,
    svg: `${BADGE}<path d="M12 5.4C12 9.1 14.9 12 18.6 12C14.9 12 12 14.9 12 18.6C12 14.9 9.1 12 5.4 12C9.1 12 12 9.1 12 5.4Z" fill="currentColor"/>`,
  },
  grok: {
    brand: true,
    svg: `${BADGE}<path transform="translate(5.04 5.04) scale(0.58)" fill-rule="evenodd" d="M9.27 15.29l7.978-5.897c.391-.29.95-.177 1.137.272.98 2.369.542 5.215-1.41 7.169-1.951 1.954-4.667 2.382-7.149 1.406l-2.711 1.257c3.889 2.661 8.611 2.003 11.562-.953 2.341-2.344 3.066-5.539 2.388-8.42l.006.007c-.983-4.232.242-5.924 2.75-9.383.06-.082.12-.164.179-.248l-3.301 3.305v-.01L9.267 15.292M7.623 16.723c-2.792-2.67-2.31-6.801.071-9.184 1.761-1.763 4.647-2.483 7.166-1.425l2.705-1.25a7.808 7.808 0 00-1.829-1A8.975 8.975 0 005.984 5.83c-2.533 2.536-3.33 6.436-1.962 9.764 1.022 2.487-.653 4.246-2.34 6.022-.599.63-1.199 1.259-1.682 1.925l7.62-6.815" fill="currentColor"/>`,
  },
};

function escapeMotionAttr(motion) {
  return JSON.stringify(motion).replace(/'/g, "&#39;");
}

export function bulkIcon(name, { size = 18, className = "", trigger } = {}) {
  const icon = ICONS[name];
  if (!icon) throw new Error(`Ícone desconhecido: ${name}`);
  const cls = className ? ` class="${className}"` : "";
  const resolvedTrigger = icon.brand ? "none" : (trigger ?? icon.defaultTrigger ?? "parent");
  const motionAttrs = resolvedTrigger !== "none" && icon.motion
    ? ` data-icon-motion='${escapeMotionAttr(icon.motion)}' data-icon-trigger="${resolvedTrigger}"`
    : "";
  return `<svg${cls} width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"${motionAttrs}>${icon.svg}</svg>`;
}

export const ICON_NAMES = Object.keys(ICONS);
