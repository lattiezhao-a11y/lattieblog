/**
 * Pure softmax / Shannon-entropy helpers shared by the Softmax attention island
 * and its unit tests. Entropy is measured in nats.
 */

/** Five illustrative query–key scores used by the essay's interactive figure. */
export const DEFAULT_LOGITS: readonly number[] = [2.4, 1.5, 0.9, 0.3, -0.4];

/** softmax(z / τ), computed with the max-shift trick for numerical stability. */
export function softmax(logits: readonly number[], tau = 1): number[] {
  if (logits.length === 0) throw new RangeError('softmax requires at least one logit');
  if (!(tau > 0)) throw new RangeError(`temperature must be positive, got ${tau}`);
  const scaled = logits.map((z) => z / tau);
  const shift = Math.max(...scaled);
  const exps = scaled.map((z) => Math.exp(z - shift));
  const total = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / total);
}

/** H(p) = −Σ pᵢ log pᵢ, with the convention 0 · log 0 = 0. */
export function shannonEntropy(probs: readonly number[]): number {
  const h = probs.reduce((acc, p) => (p > 0 ? acc - p * Math.log(p) : acc), 0);
  return h === 0 ? 0 : h;
}

/** Entropy of the uniform distribution on n outcomes: log n. */
export function maxEntropy(n: number): number {
  return Math.log(n);
}

export interface SoftmaxSnapshot {
  probs: number[];
  entropy: number;
  maxEntropy: number;
}

/** Everything the widget renders for a given temperature. */
export function softmaxSnapshot(logits: readonly number[], tau: number): SoftmaxSnapshot {
  const probs = softmax(logits, tau);
  return { probs, entropy: shannonEntropy(probs), maxEntropy: maxEntropy(probs.length) };
}
