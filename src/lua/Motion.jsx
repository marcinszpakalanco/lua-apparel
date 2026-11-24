import React, { useEffect, useRef, useState } from 'react';

// Motion pattern Feedback/Value: each digit sits in a slot; a digit that changes leaves upward and the new one enters,
// digits that stay are not re-rendered. The number is read out once through its aria-label.
export function AnimatedNumber({ value }) {
  const text = String(value);
  const [shown, setShown] = useState({ now: text, old: null, turn: 0 });
  if (shown.now !== text) setShown({ now: text, old: shown.now, turn: shown.turn + 1 });
  // The digits that left are removed once their animation is over, so no empty slot stays before the number.
  useEffect(() => {
    if (shown.old === null) return undefined;
    const timer = window.setTimeout(() => setShown((s) => ({ ...s, old: null })), 200);
    return () => window.clearTimeout(timer);
  }, [shown.old, shown.turn]);
  const old = shown.old;
  const width = Math.max(text.length, old === null ? 0 : old.length);
  const now = text.padStart(width, ' ');
  const was = (old === null ? text : old).padStart(width, ' ');
  return (
    <span className="motion-feedback-value" role="img" aria-label={text}>
      {[...now].map((digit, i) => {
        const fromEnd = width - i; // keys count from the right, so "99" to "100" keeps its last digits in place
        if (digit === ' ' && was[i] === ' ') return null;
        const changed = old !== null && digit !== was[i];
        return (
          <span data-motion-part="slot" aria-hidden="true" key={fromEnd}>
            {changed && was[i] !== ' ' && <span data-motion-part="leave" key={`leave-${shown.turn}`}>{was[i]}</span>}
            {digit !== ' ' && <span data-motion-part={changed ? 'enter' : undefined} key={changed ? `enter-${shown.turn}` : 'stay'}>{digit}</span>}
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

// ?motion=calm turns off the two patterns that change how the page behaves (Navigate/Transform and Scroll/Hide); a switch for presenting.
const isCalm = () => new URLSearchParams(window.location.search).get('motion') === 'calm';

// Exit patterns (Exit/Sheet, Exit/Scrim, Exit/Dissolve, Exit/Item): keeps an element mounted with .is-exiting for the
// length of its exit, then lets it go. ms is the pattern's duration (Exit/S 100, Exit/M 200, Exit/L 300).
export function useExit(isOpen, ms) {
  const [isMounted, setMounted] = useState(isOpen);
  useEffect(() => {
    if (isOpen) { setMounted(true); return undefined; }
    const timer = window.setTimeout(() => setMounted(false), ms);
    return () => window.clearTimeout(timer);
  }, [isOpen, ms]);
  return { isMounted: isOpen || isMounted, isExiting: !isOpen && isMounted };
}

// Motion pattern Scroll/Hide: sets data-hidden on a top bar while the page scrolls down past it, and clears it on the
// way up, at the top of the page and while isDisabled (a drawer, a search row or a sticky bar under it is open).
export function useScrollHide(ref, isDisabled = false) {
  useEffect(() => {
    const bar = ref.current;
    if (!bar) return undefined;
    if (isDisabled || isCalm()) { bar.removeAttribute('data-hidden'); return undefined; }
    let last = window.scrollY;
    const update = () => {
      const y = window.scrollY;
      if (y <= bar.offsetHeight) bar.removeAttribute('data-hidden');
      else if (y > last + 4) bar.setAttribute('data-hidden', '');
      else if (y < last - 4) bar.removeAttribute('data-hidden');
      last = y;
    };
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [ref, isDisabled]);
}

// Motion pattern Navigate/Transform: one element becomes its full view. The element and its full view share the
// view-transition-name "lua-concept"; without View Transitions the change just happens.
export function transformInto(element, change, flushSync) {
  if (!element || !document.startViewTransition || isCalm()) { change(); return; }
  const root = document.documentElement;
  element.style.viewTransitionName = 'lua-concept';
  element.classList.add('motion-navigate-transform');
  root.classList.add('motion-navigate-fade');
  const clear = () => { element.style.viewTransitionName = ''; element.classList.remove('motion-navigate-transform'); };
  try {
    const transition = document.startViewTransition(() => { flushSync(change); clear(); });
    transition.finished.catch(() => {}).finally(() => { clear(); root.classList.remove('motion-navigate-fade'); });
  } catch (error) {
    clear(); root.classList.remove('motion-navigate-fade'); change();
  }
}
