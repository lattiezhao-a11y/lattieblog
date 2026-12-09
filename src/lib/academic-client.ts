/**
 * Progressive enhancement for academic article pages:
 * - adds a Copy button to every Shiki code card,
 * - renders Mermaid figures (Mermaid is dynamically imported only when a page has one)
 *   and re-renders them when the Warm Paper ↔ Warm Ink theme flips.
 */

const COPIED_MS = 1800;

function currentTheme(): 'light' | 'dark' {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

async function writeClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for insecure contexts / denied permission.
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}

function enhanceCodeCards(): void {
  document.querySelectorAll<HTMLElement>('figure.code-card').forEach((card) => {
    const head = card.querySelector('.code-head');
    const code = card.querySelector('pre code');
    if (!head || !code || head.querySelector('.code-copy')) return;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'code-copy';
    button.textContent = 'Copy';
    button.setAttribute('aria-label', 'Copy code to clipboard');
    let timer: number | undefined;

    button.addEventListener('click', async () => {
      const ok = await writeClipboard(code.textContent ?? '');
      button.textContent = ok ? 'Copied ✓' : 'Copy failed';
      button.dataset.state = ok ? 'copied' : 'failed';
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        button.textContent = 'Copy';
        delete button.dataset.state;
      }, COPIED_MS);
    });
    head.append(button);
  });
}

function token(styles: CSSStyleDeclaration, name: string): string {
  return styles.getPropertyValue(name).trim();
}

let renderCount = 0;

async function renderMermaid(figures: HTMLElement[]): Promise<void> {
  const { default: mermaid } = await import('mermaid');
  const styles = getComputedStyle(document.documentElement);
  const theme = currentTheme();
  const paper = token(styles, '--paper-elev');
  const ink = token(styles, '--ink');
  const line = token(styles, '--ink-soft');
  const accent = token(styles, '--crimson');

  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    theme: 'base',
    fontFamily: token(styles, '--font-sans') || 'sans-serif',
    themeVariables: {
      darkMode: theme === 'dark',
      background: token(styles, '--paper'),
      primaryColor: paper,
      primaryTextColor: ink,
      primaryBorderColor: accent,
      secondaryColor: token(styles, '--paper-code'),
      tertiaryColor: token(styles, '--paper'),
      lineColor: line,
      textColor: ink,
      mainBkg: paper,
      nodeBorder: accent,
      clusterBkg: token(styles, '--paper'),
      clusterBorder: token(styles, '--rule-strong'),
      edgeLabelBackground: token(styles, '--paper'),
      fontSize: '14px',
    },
  });

  for (const figure of figures) {
    const source = figure.querySelector('.mermaid-source')?.textContent ?? '';
    let target = figure.querySelector<HTMLElement>('.mermaid-render');
    if (!target) {
      target = document.createElement('div');
      target.className = 'mermaid-render';
      figure.append(target);
    }
    const { svg } = await mermaid.render(`mermaid-svg-${++renderCount}`, source);
    target.innerHTML = svg;
    figure.dataset.mermaidTheme = theme;
    figure.dataset.mermaidRendered = '';
  }
}

function setupMermaid(): void {
  const figures = Array.from(document.querySelectorAll<HTMLElement>('figure[data-mermaid]'));
  if (!figures.length) return;

  let queue = renderMermaid(figures);
  new MutationObserver(() => {
    const theme = currentTheme();
    if (figures.every((f) => f.dataset.mermaidTheme === theme)) return;
    queue = queue.then(() => renderMermaid(figures));
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}

enhanceCodeCards();
setupMermaid();
