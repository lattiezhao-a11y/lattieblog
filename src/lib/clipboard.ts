/**
 * Copies `text` to the system clipboard.
 *
 * Uses the async Clipboard API when available and falls back to a hidden `<textarea>` +
 * `document.execCommand('copy')` both when the API is absent (insecure contexts, older
 * browsers) and when it rejects (denied permission). Rejects only if every strategy fails.
 */
export async function copyTextToClipboard(text: string): Promise<void> {
  const clipboard = typeof navigator === 'undefined' ? undefined : navigator.clipboard;
  if (clipboard?.writeText) {
    try {
      await clipboard.writeText(text);
      return;
    } catch {
      // Permission denied or document not focused — try the legacy path below.
    }
  }
  copyViaHiddenTextarea(text);
}

function copyViaHiddenTextarea(text: string): void {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.append(area);
  try {
    area.select();
    if (!document.execCommand('copy')) {
      throw new Error('Clipboard copy command was rejected.');
    }
  } finally {
    area.remove();
  }
}
