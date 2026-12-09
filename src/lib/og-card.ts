import fs from 'node:fs/promises';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import satori, { type Font } from 'satori';
import type { FeedTrack } from './feeds';
import { SITE_CONFIG } from '../site.config';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

const PALETTE = {
  paper: '#faf8f3',
  paperElev: '#f3efe6',
  ink: '#1e1b18',
  inkSoft: '#4e473f',
  inkMuted: '#7b7267',
  rule: '#e2dacd',
  ruleStrong: '#c8beae',
  crimson: '#9e2a2b',
} as const;

export interface OgCardInput {
  title: string;
  /** Track or section label, e.g. "Essay" or "Working Note". */
  eyebrow: string;
  topics?: readonly string[];
  /** Optional secondary line under the title (e.g. a site subtitle). */
  subtitle?: string;
  /** Footer caption; defaults to the site host. */
  caption?: string;
  /** Publication name for the masthead and Ex Libris emblem; defaults to `SITE_CONFIG.title`. */
  siteTitle?: string;
}

/** Returns the uppercase masthead and Ex Libris emblem text printed on OpenGraph cards. */
export function getOgBranding(siteTitle: string = SITE_CONFIG.title): { masthead: string; emblem: string } {
  const masthead = siteTitle.trim().toUpperCase();
  return { masthead, emblem: `EX LIBRIS · ${masthead}` };
}

/**
 * Returns the public path of the static OpenGraph card for the site default or a track entry.
 */
export function getOgImagePath(track?: FeedTrack, slug?: string): string {
  if (!track || !slug) return '/og/default.png';
  return `/og/${track === 'essay' ? 'essays' : 'notes'}/${slug}.png`;
}

const FONT_FILES: Array<{ name: string; file: string; weight: Font['weight']; style: Font['style'] }> = [
  { name: 'Newsreader', file: '@fontsource/newsreader/files/newsreader-latin-400-normal.woff', weight: 400, style: 'normal' },
  { name: 'Newsreader', file: '@fontsource/newsreader/files/newsreader-latin-600-normal.woff', weight: 600, style: 'normal' },
  { name: 'Newsreader', file: '@fontsource/newsreader/files/newsreader-latin-400-italic.woff', weight: 400, style: 'italic' },
  { name: 'Inter', file: '@fontsource/inter/files/inter-latin-500-normal.woff', weight: 500, style: 'normal' },
  { name: 'Inter', file: '@fontsource/inter/files/inter-latin-600-normal.woff', weight: 600, style: 'normal' },
  { name: 'JetBrains Mono', file: '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff', weight: 400, style: 'normal' },
];

let fontsPromise: Promise<Font[]> | null = null;

/** Loads the self-hosted .woff fonts shipped in node_modules (Satori cannot read .woff2). */
function loadFonts(): Promise<Font[]> {
  fontsPromise ??= Promise.all(
    FONT_FILES.map(async ({ name, file, weight, style }) => ({
      name,
      weight,
      style,
      data: await fs.readFile(path.resolve(process.cwd(), 'node_modules', file)),
    })),
  );
  return fontsPromise;
}

const EX_LIBRIS_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 120 120" fill="none">
<circle cx="60" cy="60" r="56" stroke="${PALETTE.ruleStrong}" stroke-width="0.9" stroke-dasharray="2 3"/>
<circle cx="60" cy="60" r="49" stroke="${PALETTE.rule}" stroke-width="0.7"/>
<path d="M60 57 C42 35, 22 37, 24 55 C26 71, 48 73, 60 55 C72 37, 94 35, 96 51 C98 69, 76 73, 60 57 Z" stroke="${PALETTE.ink}" stroke-width="1.15" opacity="0.78"/>
<path d="M60 56 C46 40, 30 41, 32 55 C34 67, 50 68, 60 55 C70 42, 86 41, 88 53 C90 66, 73 68, 60 56 Z" stroke="${PALETTE.crimson}" stroke-width="1.1" opacity="0.88"/>
<path d="M60 55 C50 45, 38 46, 40 55 C41 62, 52 63, 60 55 C68 47, 79 47, 80 54 C81 61, 70 63, 60 55 Z" stroke="${PALETTE.inkMuted}" stroke-width="0.85"/>
<circle cx="39" cy="54" r="2.2" fill="${PALETTE.crimson}"/>
<circle cx="81" cy="53" r="2.2" fill="${PALETTE.crimson}"/>
</svg>`;

const EX_LIBRIS_DATA_URI = `data:image/svg+xml;base64,${Buffer.from(EX_LIBRIS_SVG).toString('base64')}`;

type Node = { type: string; props: Record<string, unknown> & { children?: unknown } };

function h(type: string, style: Record<string, unknown>, children?: unknown, extra: Record<string, unknown> = {}): Node {
  return { type, props: { style, children, ...extra } };
}

function titleFontSize(title: string): number {
  if (title.length > 90) return 52;
  if (title.length > 60) return 60;
  if (title.length > 36) return 68;
  return 78;
}

export function buildCardTree(input: OgCardInput): Node {
  const branding = getOgBranding(input.siteTitle);
  const topics = input.topics?.length ? input.topics.join(' / ') : '';
  const label = [input.eyebrow, topics].filter(Boolean).join(' · ').toUpperCase();

  return h(
    'div',
    {
      width: '100%',
      height: '100%',
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: PALETTE.paper,
      padding: '56px 72px 48px',
      fontFamily: 'Newsreader',
      color: PALETTE.ink,
      borderTop: `10px solid ${PALETTE.crimson}`,
    },
    [
      h(
        'div',
        { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' },
        [
          h('div', { fontSize: 40, fontWeight: 600, letterSpacing: 12 }, branding.masthead),
          h(
            'div',
            { fontFamily: 'Inter', fontSize: 20, fontWeight: 600, letterSpacing: 3, color: PALETTE.crimson },
            label,
          ),
        ],
      ),
      h('div', { display: 'flex', height: 2, backgroundColor: PALETTE.crimson, marginTop: 20 }),
      h('div', { display: 'flex', height: 1, backgroundColor: PALETTE.ruleStrong, marginTop: 5 }),
      h(
        'div',
        { display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'space-between' },
        [
          h(
            'div',
            { display: 'flex', flexDirection: 'column', maxWidth: 820 },
            [
              h(
                'div',
                { fontSize: titleFontSize(input.title), fontWeight: 600, lineHeight: 1.12, letterSpacing: -0.5 },
                input.title,
              ),
              ...(input.subtitle
                ? [
                    h(
                      'div',
                      { fontSize: 30, fontStyle: 'italic', color: PALETTE.inkSoft, marginTop: 20, lineHeight: 1.3 },
                      input.subtitle,
                    ),
                  ]
                : []),
            ],
          ),
          h('img', { width: 220, height: 220, flexShrink: 0 }, undefined, { src: EX_LIBRIS_DATA_URI, width: 220, height: 220 }),
        ],
      ),
      h('div', { display: 'flex', height: 1, backgroundColor: PALETTE.rule }),
      h(
        'div',
        {
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: 18,
          fontFamily: 'JetBrains Mono',
          fontSize: 20,
          color: PALETTE.inkMuted,
        },
        [h('div', {}, input.caption ?? branding.masthead.toLowerCase()), h('div', { color: PALETTE.crimson }, branding.emblem)],
      ),
    ],
  );
}

/**
 * Renders a Warm Paper & Editorial Crimson OpenGraph card as a 1200x630 PNG using only local fonts.
 */
export async function renderOgCard(input: OgCardInput): Promise<Uint8Array<ArrayBuffer>> {
  const fonts = await loadFonts();
  const svg = await satori(buildCardTree(input) as Parameters<typeof satori>[0], {
    width: OG_WIDTH,
    height: OG_HEIGHT,
    fonts,
  });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: OG_WIDTH } }).render().asPng();
  return new Uint8Array(png);
}
