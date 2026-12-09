import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

/**
 * Parses a dotenv file written by `wizard/template.sh` (`write_env` single-quote escaping
 * or plain unquoted/double-quoted values).
 */
export function parseDotEnv(text) {
  const result = {};
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = line.slice(0, eqIdx).trim();
    let value = line.slice(eqIdx + 1).trim();

    if (value.startsWith("'") && value.endsWith("'") && value.length >= 2) {
      value = value.slice(1, -1).replace(/'\\''/g, "'");
    } else if (value.startsWith('"') && value.endsWith('"') && value.length >= 2) {
      value = value.slice(1, -1).replace(/\\(["\\])/g, '$1');
    }
    result[key] = value;
  }
  return result;
}

/** Formats a string safely as a single-quoted TS string literal. */
function toSingleQuotedTsLiteral(value) {
  const escaped = String(value)
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n');
  return `'${escaped}'`;
}

/** Normalizes optional link inputs where `"none"` or `"-"` means cleared (`""`). */
function normalizeOptionalUrl(value) {
  const trimmed = value.trim();
  if (/^(none|-|skip)$/i.test(trimmed)) return '';
  return trimmed;
}

/**
 * Replaces a single property's string literal within the `export const SITE_CONFIG`
 * literal block without touching validation or helper code below it.
 */
function replacePropertyInBlock(block, key, newValue) {
  const pattern = new RegExp(
    `^(\\s*${key}:\\s*)(?:'(?:\\\\.|[^'\\\\])*'|"(?:\\\\.|[^"\\\\])*")(,?)`,
    'm',
  );
  if (!pattern.test(block)) {
    throw new Error(`Could not find property "${key}" inside SITE_CONFIG block.`);
  }
  return block.replace(pattern, (_m, prefix, comma) => `${prefix}${toSingleQuotedTsLiteral(newValue)}${comma}`);
}

/**
 * Applies wizard-captured env variables onto the `src/site.config.ts` source string.
 */
export function applyPersonalConfigSource(source, env) {
  const startMarker = 'export const SITE_CONFIG: SiteConfig = {';
  const endMarker = '\n};\n';
  const startIdx = source.indexOf(startMarker);
  if (startIdx === -1) {
    throw new Error('Could not locate SITE_CONFIG block in site config file.');
  }
  const endIdx = source.indexOf(endMarker, startIdx);
  if (endIdx === -1) {
    throw new Error('Could not locate end of SITE_CONFIG block in site config file.');
  }

  let block = source.slice(startIdx, endIdx + endMarker.length);

  const directKeys = [
    ['SITE_TITLE', 'title'],
    ['SITE_SUBTITLE', 'subtitle'],
    ['SITE_URL', 'url'],
    ['EPIGRAPH_PREFIX', 'prefix'],
    ['EPIGRAPH_HIGHLIGHT', 'highlight'],
    ['EPIGRAPH_SUFFIX', 'suffix'],
    ['SOCIAL_EMAIL', 'email'],
    ['GISCUS_REPO', 'repo'],
    ['GISCUS_REPO_ID', 'repoId'],
    ['GISCUS_CATEGORY', 'category'],
    ['GISCUS_CATEGORY_ID', 'categoryId'],
  ];

  for (const [envKey, propKey] of directKeys) {
    const val = env[envKey];
    if (typeof val === 'string' && val.trim().length > 0) {
      block = replacePropertyInBlock(block, propKey, val.trim());
    }
  }

  for (const [envKey, propKey] of [
    ['SOCIAL_X', 'x'],
    ['SOCIAL_HOMEPAGE', 'homepage'],
  ]) {
    if (envKey in env && typeof env[envKey] === 'string') {
      block = replacePropertyInBlock(block, propKey, normalizeOptionalUrl(env[envKey]));
    }
  }

  return `${source.slice(0, startIdx)}${block}${source.slice(endIdx + endMarker.length)}`;
}

function main() {
  const envPath = path.resolve(process.cwd(), process.argv[2] || '.env.personal');
  const configPath = path.resolve(process.cwd(), process.argv[3] || 'src/site.config.ts');

  if (!fs.existsSync(envPath)) {
    console.error(`未找到配置文件：${envPath}`);
    process.exit(1);
  }
  const env = parseDotEnv(fs.readFileSync(envPath, 'utf8'));
  const source = fs.readFileSync(configPath, 'utf8');
  const updated = applyPersonalConfigSource(source, env);
  fs.writeFileSync(configPath, updated, 'utf8');
  console.log(`已将 ${path.basename(envPath)} 中的个人配置写入 ${path.relative(process.cwd(), configPath)}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main();
}
