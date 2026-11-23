import React, { useLayoutEffect, useRef } from 'react';

// Motion pattern Feedback/Indicator: one pill that slides to the selected ToggleButton of its group.
// Rendered as the first child of a ToggleButtonGroup; it follows [data-selected] among its siblings.
export function ToggleIndicator() {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const pill = ref.current;
    const group = pill && pill.parentElement;
    if (!group) return undefined;
    let frame = 0;
    const place = () => {
      const selected = group.querySelector(':scope > [data-selected]');
      if (!selected) { pill.removeAttribute('data-ready'); return; }
      pill.style.width = `${selected.offsetWidth}px`;
      pill.style.height = `${selected.offsetHeight}px`;
      pill.style.transform = `translate(${selected.offsetLeft}px, ${selected.offsetTop}px)`;
      if (!pill.hasAttribute('data-ready')) {
        // The first placement is not a move: no slide.
        pill.style.transitionProperty = 'none';
        pill.setAttribute('data-ready', '');
        frame = requestAnimationFrame(() => { frame = requestAnimationFrame(() => { pill.style.transitionProperty = ''; }); });
      }
    };
    place();
    const mutations = new MutationObserver(place);
    mutations.observe(group, { attributes: true, attributeFilter: ['data-selected'], subtree: true, childList: true, characterData: true });
    const sizes = new ResizeObserver(place);
    sizes.observe(group);
    for (const child of group.children) if (child !== pill) sizes.observe(child);
    return () => { cancelAnimationFrame(frame); mutations.disconnect(); sizes.disconnect(); };
  }, []);
  return <span ref={ref} className="lua-toggle-indicator effect-elevation-raised" data-motion-part="indicator" aria-hidden="true" />;
}
