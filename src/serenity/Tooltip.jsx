import React from 'react';
import { Tooltip as AriaTooltip, TooltipTrigger } from 'react-aria-components';

// Serenity Tooltip over the React Aria Tooltip (get_component "Tooltip"): a short hint that describes its trigger and never
// names a labelled one; on an icon-only button it repeats the aria-label. placement top (default), bottom, start or end,
// 4 px from the trigger. Hover opens it after 1500 ms (at once right after another Tooltip closed), keyboard focus at once;
// it never opens on touch. Body/Small, Text/Inverse/Default on Surface/Inverse, wraps at 240 px. Enter/Slide and Exit/Slide.
export function Tooltip({ label, placement = 'top', children }) {
  return (
    <TooltipTrigger delay={1500}>
      {children}
      <AriaTooltip placement={placement} offset={4} className="srn-tooltip text-body-small motion-enter-slide motion-exit-slide">
        {label}
      </AriaTooltip>
    </TooltipTrigger>
  );
}
