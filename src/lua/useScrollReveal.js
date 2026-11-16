import { useLayoutEffect } from 'react';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger, CustomEase);
CustomEase.create('enter', '0, 0, 0, 1'); // Motion/Easing/Enter

// The grid entrance, as specified in "Animacja siatki" (AVCF): the elements matching `selector` inside `ref`
// rise by 24 px (Motion/Distance/L) and fade in when they reach the screen.
// First screen: 600 ms, 65 ms apart. On scroll: 550 ms, 70 ms apart. One cascade never takes longer than 0.8 s.
// Each element animates once. It scrolls in the nearest [data-scroller] or in the window. Off under prefers-reduced-motion.
// One addition for the masonry: a batch is ordered by position (top, then left), because the columns are separate in the DOM.
export function useScrollReveal(ref, selector, deps = []) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return undefined;
    const scroller = root.closest('[data-scroller]') ?? undefined;
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const items = gsap.utils.toArray(selector, root);
      if (!items.length) return;
      gsap.set(items, { autoAlpha: 0, y: 24 });

      let first = true;
      ScrollTrigger.batch(items, {
        scroller,
        start: 'top bottom-=40',
        once: true,
        onEnter: (batch) => {
          const each = first ? 0.065 : 0.07;
          const ordered = batch
            .map((el) => ({ el, box: el.getBoundingClientRect() }))
            .sort((a, b) => (Math.abs(a.box.top - b.box.top) > 48 ? a.box.top - b.box.top : a.box.left - b.box.left))
            .map((entry) => entry.el);
          gsap.to(ordered, {
            autoAlpha: 1,
            y: 0,
            ease: 'enter',
            duration: first ? 0.6 : 0.55,
            stagger: Math.min(each, 0.8 / ordered.length),
            overwrite: true,
          });
          first = false;
        },
      });
    });

    return () => mm.revert(); // removes the triggers and restores the styles
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, selector, ...deps]);
}
