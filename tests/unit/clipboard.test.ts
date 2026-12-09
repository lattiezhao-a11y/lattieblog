import { afterEach, describe, expect, it, vi } from 'vitest';
import { copyTextToClipboard } from '../../src/lib/clipboard';

interface FakeTextarea {
  value: string;
  style: Record<string, string>;
  setAttribute: ReturnType<typeof vi.fn>;
  select: ReturnType<typeof vi.fn>;
  remove: ReturnType<typeof vi.fn>;
}

function installDom(execResult: boolean) {
  const created: FakeTextarea[] = [];
  const copied: string[] = [];
  const attached = new Set<FakeTextarea>();
  const document = {
    createElement: vi.fn((tag: string) => {
      expect(tag).toBe('textarea');
      const area: FakeTextarea = {
        value: '',
        style: {},
        setAttribute: vi.fn(),
        select: vi.fn(),
        remove: vi.fn(() => attached.delete(area)),
      };
      created.push(area);
      return area;
    }),
    body: { append: vi.fn((area: FakeTextarea) => attached.add(area)) },
    execCommand: vi.fn((command: string) => {
      expect(command).toBe('copy');
      const area = created.at(-1);
      if (execResult && area) copied.push(area.value);
      return execResult;
    }),
  };
  vi.stubGlobal('document', document);
  return { document, created, copied, attached };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('copyTextToClipboard', () => {
  it('uses the async Clipboard API when it is available and resolves', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    const dom = installDom(true);

    await copyTextToClipboard('@article{x}');

    expect(writeText).toHaveBeenCalledWith('@article{x}');
    expect(dom.document.execCommand).not.toHaveBeenCalled();
  });

  it('falls back to a hidden textarea when the Clipboard API is absent', async () => {
    vi.stubGlobal('navigator', {});
    const dom = installDom(true);

    await copyTextToClipboard('fn main() {}');

    expect(dom.copied).toEqual(['fn main() {}']);
    expect(dom.created[0].setAttribute).toHaveBeenCalledWith('readonly', '');
    expect(dom.created[0].style.opacity).toBe('0');
    expect(dom.created[0].select).toHaveBeenCalled();
    expect(dom.attached.size).toBe(0);
  });

  it('falls back to a hidden textarea when the Clipboard API rejects', async () => {
    const writeText = vi.fn().mockRejectedValue(new DOMException('denied', 'NotAllowedError'));
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    const dom = installDom(true);

    await copyTextToClipboard('KL(P||Q)');

    expect(writeText).toHaveBeenCalledOnce();
    expect(dom.copied).toEqual(['KL(P||Q)']);
    expect(dom.attached.size).toBe(0);
  });

  it('rejects and cleans up when every strategy fails', async () => {
    vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn().mockRejectedValue(new Error('nope')) } });
    const dom = installDom(false);

    await expect(copyTextToClipboard('x')).rejects.toThrow(/rejected/);
    expect(dom.created).toHaveLength(1);
    expect(dom.attached.size).toBe(0);
  });
});
