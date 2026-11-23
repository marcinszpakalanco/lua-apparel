import React, { useEffect, useState } from 'react';
import { Button as AriaButton } from 'react-aria-components';
import { Tooltip } from '../serenity/Tooltip.jsx';
import { IconAlertTriangle, IconCheckCircle, IconClose } from './icons.jsx';

const cx = (...a) => a.filter(Boolean).join(' ');

// Serenity Toast, variant solid: tone neutral (label and description) or success (icon, label and an action), always dismissible.
// One toast at a time at the top centre (SR-071); a new one replaces the old. Enter/Toast and Exit/Toast travel from and to the top edge.
export function Toast({ toast, onDismiss }) {
  const [shown, setShown] = useState(toast);
  const [isExiting, setExiting] = useState(false);

  useEffect(() => {
    if (toast) { setShown(toast); setExiting(false); return undefined; }
    if (!shown) return undefined;
    setExiting(true);
    const timer = window.setTimeout(() => { setShown(null); setExiting(false); }, 160);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toast]);

  // A toast with nothing to wait for leaves by itself.
  useEffect(() => {
    if (!toast || !toast.timeout) return undefined;
    const timer = window.setTimeout(onDismiss, toast.timeout);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);

  return (
    <div className="lua-toast-region" role="status" aria-live="polite">
      {shown && (
        <div key={shown.id} className={cx('lua-toast effect-elevation-overlay-borderless motion-enter-toast motion-exit-toast', isExiting && 'is-exiting')}>
          {shown.tone === 'success' && <span className="lua-toast-icon"><IconCheckCircle /></span>}
          {shown.tone === 'danger' && <span className="lua-toast-icon lua-toast-icon--danger"><IconAlertTriangle size={20} /></span>}
          <div className="lua-toast-content">
            <span className="text-label-medium lua-toast-label">{shown.label}</span>
            {shown.description && <span className="text-caption-medium lua-toast-description">{shown.description}</span>}
          </div>
          {shown.action && (
            <Tooltip label={shown.action.hint}>
              <AriaButton onPress={shown.action.onPress} className={({ isFocusVisible }) => cx('lua-toast-action text-label-small motion-feedback-press', isFocusVisible && 'effect-focus-staticwhite')}>
                {shown.action.label}
              </AriaButton>
            </Tooltip>
          )}
          <Tooltip label="Dismiss">
            <AriaButton aria-label="Dismiss" onPress={onDismiss} className={({ isFocusVisible }) => cx('lua-toast-dismiss motion-feedback-press', isFocusVisible && 'effect-focus-staticwhite')}>
              <IconClose />
            </AriaButton>
          </Tooltip>
        </div>
      )}
    </div>
  );
}
