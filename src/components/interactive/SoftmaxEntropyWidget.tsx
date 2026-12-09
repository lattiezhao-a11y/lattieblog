import { useId, useState } from 'react';
import { DEFAULT_LOGITS, softmaxSnapshot } from '../../lib/softmax';
import '../../styles/softmax-widget.css';

const TAU_MIN = 0.2;
const TAU_MAX = 3;
const TAU_STEP = 0.05;
/** Bar height (px) that a probability of 1 would occupy inside the chart track. */
const BAR_TRACK_PX = 88;
const BAR_MIN_PX = 2;

interface Props {
  logits?: readonly number[];
  initialTau?: number;
}

/**
 * Attention simplex & entropy explorer: drag the temperature τ to move
 * softmax(s/τ) between a simplex vertex (τ → 0) and the barycentre (τ → ∞).
 */
export default function SoftmaxEntropyWidget({ logits = DEFAULT_LOGITS, initialTau = 1 }: Props) {
  const [tau, setTau] = useState(initialTau);
  const sliderId = useId();
  const { probs, entropy, maxEntropy } = softmaxSnapshot(logits, tau);

  return (
    <div className="softmax-widget not-prose" role="group" aria-label="Attention simplex & entropy">
      <div className="softmax-widget__header">
        <span className="softmax-widget__title" aria-hidden="true">
          Interactive · Attention Simplex &amp; Entropy
        </span>
        <span className="softmax-widget__metrics">
          <output aria-label="Temperature τ" htmlFor={sliderId}>
            τ = {tau.toFixed(2)}
          </output>
          <span aria-hidden="true"> · </span>
          <output aria-label="Shannon entropy H(p)" htmlFor={sliderId} aria-live="polite">
            H(p) = {entropy.toFixed(2)} / {maxEntropy.toFixed(2)} nats
          </output>
        </span>
      </div>

      <ol className="softmax-widget__bars" aria-label="Attention weights over keys">
        {probs.map((p, i) => (
          <li key={i} className="softmax-widget__col" aria-label={`Key ${i + 1}: ${(p * 100).toFixed(1)}%`}>
            <span className="softmax-widget__pct" data-softmax-percent>
              {(p * 100).toFixed(1)}%
            </span>
            <span
              className="softmax-widget__bar"
              data-softmax-bar
              style={{ height: `${Math.max(BAR_MIN_PX, p * BAR_TRACK_PX).toFixed(1)}px` }}
            />
          </li>
        ))}
      </ol>
      <div className="softmax-widget__labels" aria-hidden="true">
        {logits.map((z, i) => (
          <span key={i}>
            s<sub>{i + 1}</sub> = {z.toFixed(1)}
          </span>
        ))}
      </div>

      <div className="softmax-widget__slider">
        <span aria-hidden="true">Sharp (τ → {TAU_MIN.toFixed(1)})</span>
        <input
          id={sliderId}
          type="range"
          min={TAU_MIN}
          max={TAU_MAX}
          step={TAU_STEP}
          value={tau}
          aria-label="Softmax temperature"
          aria-valuetext={`τ = ${tau.toFixed(2)}`}
          onChange={(event) => setTau(Number(event.currentTarget.value))}
        />
        <span aria-hidden="true">Uniform (τ → {TAU_MAX.toFixed(1)})</span>
      </div>
    </div>
  );
}
