import React, { useEffect, useRef, useState } from 'react';

// Motion pattern Feedback/Value: each digit sits in a slot; a digit that changes leaves upward and the new one enters,
// digits that stay are not re-rendered. The number is read out once through its aria-label.
export function AnimatedNumber({ value }) {
  const text = String(value);
  const previous = useRef(text);
  const turn = useRef(0);
  const old = previous.current;
  if (old !== text) turn.current += 1;
  useEffect(() => { previous.current = text; }, [text]);
  const width = Math.max(text.length, old.length);
  const now = text.padStart(width, ' ');
  const was = old.padStart(width, ' ');
  return (
    <span className="motion-feedback-value" role="img" aria-label={text}>
      {[...now].map((digit, i) => {
        const fromEnd = width - i; // keys count from the right, so "99" to "100" keeps its last digits in place
        if (digit === ' ' && was[i] === ' ') return null;
        const changed = old !== text && digit !== was[i];
        return (
          <span data-motion-part="slot" aria-hidden="true" key={fromEnd}>
            {changed && was[i] !== ' ' && <span data-motion-part="leave" key={`leave-${turn.current}`}>{was[i]}</span>}
            {digit !== ' ' && <span data-motion-part={changed ? 'enter' : undefined} key={changed ? `enter-${turn.current}` : 'stay'}>{digit}</span>}
          </span>
        );
      })}
    </span>
  );
}

// Motion pattern Feedback/Label: the old state word leaves while the new one enters; the old one is removed when its animation ends.
export function AnimatedLabel({ children, className }) {
  const text = String(children);
  const [shown, setShown] = useState({ now: text, old: null, turn: 0 });
  if (shown.now !== text) setShown({ now: text, old: shown.now, turn: shown.turn + 1 });
  return (
    <span className={['motion-feedback-label', className].filter(Boolean).join(' ')}>
      {shown.old !== null && <span data-motion-part="leave" aria-hidden="true" key={`leave-${shown.turn}`} onAnimationEnd={() => setShown((s) => ({ ...s, old: null }))}>{shown.old}</span>}
      <span data-motion-part={shown.turn > 0 ? 'enter' : undefined} key={`now-${shown.turn}`}>{shown.now}</span>
    </span>
  );
}

// Motion pattern Scroll/Lift: sets data-scrolled on the bar while the page is scrolled under it.
export function useScrollLift(ref) {
  useEffect(() => {
    const bar = ref.current;
    if (!bar) return undefined;
    const update = () => { if (window.scrollY > 0) bar.setAttribute('data-scrolled', ''); else bar.removeAttribute('data-scrolled'); };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  });
}
