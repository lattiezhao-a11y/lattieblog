import { isGiscusConfigured, type GiscusConfig } from '../site.config';
import type { Theme } from './theme';

export type GiscusEmbed =
  | { kind: 'disabled' }
  | { kind: 'unconfigured' }
  | { kind: 'embed'; attributes: Record<string, string> };

/**
 * Decides how the discussion area renders for an entry with the given `comments` flag.
 * Placeholder identifiers show the setup notice only in development (`isDev`); production
 * builds render nothing so public readers never see configuration instructions.
 */
export function resolveGiscusEmbed(
  commentsEnabled: boolean,
  config: GiscusConfig,
  isDev = true,
): GiscusEmbed {
  if (!commentsEnabled) return { kind: 'disabled' };
  if (!isGiscusConfigured(config)) return isDev ? { kind: 'unconfigured' } : { kind: 'disabled' };
  return {
    kind: 'embed',
    attributes: {
      'data-repo': config.repo,
      'data-repo-id': config.repoId,
      'data-category': config.category,
      'data-category-id': config.categoryId,
      'data-mapping': config.mapping,
      'data-strict': config.strict,
      'data-reactions-enabled': config.reactionsEnabled,
      'data-emit-metadata': config.emitMetadata,
      'data-input-position': config.inputPosition,
      'data-lang': config.lang,
      'data-loading': 'lazy',
    },
  };
}

export function getGiscusTheme(theme: Theme): string {
  return theme === 'dark' ? 'dark_dimmed' : 'light';
}
