import { describe, expect, it } from 'vitest';
import {
  DEFAULT_LOGITS,
  maxEntropy,
  shannonEntropy,
  softmax,
  softmaxSnapshot,
} from '../../src/lib/softmax';

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

describe('softmax', () => {
  it('returns a probability vector on the simplex', () => {
    const p = softmax([2.4, 1.5, 0.9, 0.3, -0.4]);
    expect(p).toHaveLength(5);
    expect(sum(p)).toBeCloseTo(1, 12);
    for (const x of p) expect(x).toBeGreaterThan(0);
  });

  it('matches the closed form exp(z_i/τ) / Σ exp(z_j/τ)', () => {
    const z = [1, 2, 3];
    const tau = 0.5;
    const denom = sum(z.map((v) => Math.exp(v / tau)));
    const expected = z.map((v) => Math.exp(v / tau) / denom);
    softmax(z, tau).forEach((p, i) => expect(p).toBeCloseTo(expected[i], 12));
  });

  it('preserves the ordering of logits', () => {
    const p = softmax(DEFAULT_LOGITS, 1);
    for (let i = 1; i < p.length; i++) expect(p[i]).toBeLessThan(p[i - 1]);
  });

  it('is invariant to adding a constant to every logit', () => {
    const a = softmax([0.1, 0.2, 0.7], 0.8);
    const b = softmax([100.1, 100.2, 100.7], 0.8);
    a.forEach((p, i) => expect(p).toBeCloseTo(b[i], 12));
  });

  it('is numerically stable for very large logits and tiny temperatures', () => {
    const p = softmax([1000, 999, -1000], 0.01);
    expect(p.every(Number.isFinite)).toBe(true);
    expect(p[0]).toBeCloseTo(1, 10);
    expect(sum(p)).toBeCloseTo(1, 12);
  });

  it('approaches the uniform distribution as τ grows and a vertex as τ shrinks', () => {
    const hot = softmax(DEFAULT_LOGITS, 1e6);
    hot.forEach((p) => expect(p).toBeCloseTo(1 / DEFAULT_LOGITS.length, 5));
    const cold = softmax(DEFAULT_LOGITS, 0.01);
    expect(cold[0]).toBeCloseTo(1, 10);
  });

  it('rejects empty input and non-positive temperatures', () => {
    expect(() => softmax([])).toThrow(RangeError);
    expect(() => softmax([1, 2], 0)).toThrow(RangeError);
    expect(() => softmax([1, 2], -1)).toThrow(RangeError);
    expect(() => softmax([1, 2], Number.NaN)).toThrow(RangeError);
  });
});

describe('shannonEntropy', () => {
  it('is zero for a point mass and log n for the uniform distribution', () => {
    expect(shannonEntropy([1, 0, 0])).toBe(0);
    expect(shannonEntropy([0.25, 0.25, 0.25, 0.25])).toBeCloseTo(Math.log(4), 12);
  });

  it('computes -Σ p log p in nats', () => {
    expect(shannonEntropy([0.5, 0.5])).toBeCloseTo(Math.LN2, 12);
    expect(shannonEntropy([0.9, 0.1])).toBeCloseTo(-(0.9 * Math.log(0.9) + 0.1 * Math.log(0.1)), 12);
  });

  it('treats 0 · log 0 as 0', () => {
    expect(Number.isFinite(shannonEntropy([0, 1]))).toBe(true);
  });
});

describe('maxEntropy', () => {
  it('is log n', () => {
    expect(maxEntropy(5)).toBeCloseTo(Math.log(5), 12);
    expect(maxEntropy(1)).toBe(0);
  });
});

describe('softmaxSnapshot', () => {
  it('bundles probabilities, entropy, and its ceiling for the widget', () => {
    const snap = softmaxSnapshot(DEFAULT_LOGITS, 1);
    expect(snap.probs).toEqual(softmax(DEFAULT_LOGITS, 1));
    expect(snap.entropy).toBeCloseTo(shannonEntropy(snap.probs), 12);
    expect(snap.maxEntropy).toBeCloseTo(Math.log(DEFAULT_LOGITS.length), 12);
  });

  it('entropy increases monotonically with temperature on the widget range', () => {
    let previous = -Infinity;
    for (let tau = 0.2; tau <= 3.0001; tau += 0.05) {
      const { entropy, maxEntropy: ceiling } = softmaxSnapshot(DEFAULT_LOGITS, tau);
      expect(entropy).toBeGreaterThan(previous);
      expect(entropy).toBeLessThanOrEqual(ceiling);
      previous = entropy;
    }
  });
});
