import React, { useEffect, useRef, useState } from 'react';
import { Button } from 'react-aria-components';
import { IconChevronLeft, IconPage, IconReload, IconTabs, StatusBar } from './icons.jsx';

const cx = (...a) => a.filter(Boolean).join(' ');
export const MIN = 390;
export const MAX = 1024;
const STOPS = [390, 768, 1024];
const GAP = 16; // Gap/16, from the edges of the window
const EDGE = 10; // Size/10, the dark edge of a phone and of an iPad
const SNAP = 8; // Gap/8, how near a stop the width jumps to it
const STEP = 10; // one arrow key

const edgeOf = (type, width) => (width < 768 || type === 'app' ? EDGE : 0);

// 390 × 844, 768 × 1024, 1024 × 768 (SR-011). A phone keeps its height; a window or an iPad is as high as the window allows.
// What does not fit scales down as a whole, never up.
function fit(type, width, win) {
  const phone = width < 768;
  const edge = edgeOf(type, width);
  const w = win.width - 2 * GAP;
  const h = win.height - 2 * GAP;
  const full = phone ? 844 : width >= 1024 ? 768 : 1024;
  let scale = Math.min(1, w / (width + 2 * edge));
  if (phone) scale = Math.min(scale, h / (full + 2 * edge));
  const height = phone ? full : Math.max(MIN, Math.min(full, Math.floor(h / scale - 2 * edge)));
  return { edge, scale, height, left: Math.round((win.width - width * scale) / 2), top: Math.round((win.height - height * scale) / 2) };
}

const useWindow = () => {
  const read = () => ({ width: window.innerWidth, height: window.innerHeight });
  const [win, setWin] = useState(read);
  useEffect(() => { const f = () => setWin(read()); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  return win;
};

// Serenity PrototypeFrame (Figma, page Prototypes): the frame around a prototype from 390 to 1024, on an empty stage. A web app sits in a
// phone browser below 768 and in a plain window from there; a mobile app in an iPhone, then in an iPad. The prototype runs in an iframe of the
// exact width, so its media queries see that width. Comes from the Serenity plugin; never edit it here.
export function PrototypeFrame({ type, name, address, src, run, width, onWidth, onWidthEnd, onNext, onBack, onReload, onKey, onScreen, frameRef }) {
  const win = useWindow();
  const [drag, setDrag] = useState(null);
  const start = useRef(null);
  const { edge, scale, height, left, top } = fit(type, width, win);
  const device = width < 768 ? 'phone' : type === 'app' ? 'tablet' : undefined;
  const inside = type === 'web' ? (device ? 'browser' : 'window') : device; // what the screen has to keep clear of: base.css, --frame-top and --frame-bottom
  const max = Math.max(MIN, Math.min(MAX, win.width - 2 * GAP - 2 * edgeOf(type, MAX)));

  useEffect(() => { const d = frameRef.current?.contentDocument; if (d?.documentElement) d.documentElement.dataset.frame = inside; }, [inside, run, frameRef]);
  // The keys of the panel work while the focus is in the prototype, and the screen says where the person went (Prototype.jsx).
  useEffect(() => {
    const f = frameRef.current;
    const keys = () => {
      const w = f.contentWindow;
      try { w.addEventListener('keydown', onKey, true); } catch { return; } // opened as a file: the iframe has no shared origin
      w.document.documentElement.dataset.frame = f.dataset.frame;
      w.addEventListener('focusout', (e) => { if (f.dataset.leaving === '') e.stopImmediatePropagation(); }, true);
      w.addEventListener('focusin', () => { delete f.dataset.leaving; }, true);
    };
    const screen = (e) => onScreen(e.detail);
    f.addEventListener('load', keys);
    f.addEventListener('prototype-screen', screen);
    return () => { f.removeEventListener('load', keys); f.removeEventListener('prototype-screen', screen); };
  }, [run, onKey, onScreen, frameRef]);

  const clamp = (w) => Math.round(Math.min(max, Math.max(MIN, w)));
  // The frame is centred, so both edges move and the dragged one stays under the pointer.
  const widthAt = (x) => {
    const half = Math.max(0, start.current.side * (x - start.current.offset - win.width / 2));
    const at = (w) => (2 * half) / fit(type, w, win).scale - 2 * edgeOf(type, w);
    const phone = at(767);
    const w = phone < 768 ? phone : Math.max(768, at(768));
    return clamp(STOPS.find((s) => Math.abs(s - w) <= SNAP) ?? w);
  };
  const onPointerDown = (side) => (e) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = { side, x: e.clientX, offset: e.clientX - (win.width / 2 + side * (width / 2 + edge) * scale), moved: false, width };
  };
  const onPointerMove = (e) => {
    const s = start.current;
    if (!s || (!s.moved && Math.abs(e.clientX - s.x) < 3)) return;
    s.moved = true;
    s.width = widthAt(e.clientX);
    setDrag({ x: e.clientX, y: e.clientY, side: s.side, width: s.width });
    onWidth(s.width);
  };
  const onPointerUp = () => {
    const s = start.current;
    start.current = null;
    setDrag(null);
    if (!s) return;
    if (s.moved) onWidthEnd(s.width); else onNext(STOPS.find((w) => w > width && w <= max) ?? MIN);
  };
  const onKeyDown = (e) => {
    const w = { ArrowLeft: width - STEP, ArrowRight: width + STEP, Home: MIN, End: max }[e.key];
    if (w === undefined) return;
    e.preventDefault();
    onWidth(clamp(w));
    onWidthEnd(clamp(w));
  };
  const pointer = (side) => ({ onPointerDown: onPointerDown(side), onPointerMove, onPointerUp, onPointerCancel: onPointerUp });

  return (
    <div className="srn-proto-stage" data-dragging={drag ? '' : undefined}>
      <div key={`frame-${run}`} className="srn-proto-fade motion-enter-fade">
        <div className={cx('srn-proto-frame', !device && 'effect-elevation-overlay')} data-device={device} style={{ width, height, left, top, transform: scale < 1 ? `scale(${scale})` : undefined }}>
          <div className="srn-proto-crop" data-inside={inside}>
            {device && <StatusBar device={device} />}
            <iframe key="prototype" ref={frameRef} title={name} src={src} data-frame={inside} data-prototype="" className="srn-proto-iframe" />
            {inside === 'browser' && (
              <div className="srn-proto-browser">
                <Button aria-label="Back" isDisabled={!onBack} onPress={onBack} className={({ isFocusVisible }) => cx('srn-proto-glass motion-feedback-press', isFocusVisible ? 'effect-focus-neutral-blurred' : 'effect-elevation-floating')}><IconChevronLeft /></Button>
                <div className="srn-proto-glass srn-proto-address effect-elevation-floating">
                  <span aria-hidden="true"><IconPage /></span>
                  <span aria-hidden="true" className="srn-proto-url text-body-large">{address}</span>
                  <Button aria-label="Reload" onPress={onReload} className={({ isFocusVisible }) => cx('srn-proto-reload motion-feedback-press', isFocusVisible && 'effect-focus-neutral')}><IconReload /></Button>
                </div>
                <span className="srn-proto-glass effect-elevation-floating" aria-hidden="true"><IconTabs /></span>
              </div>
            )}
            {device && <span className="srn-proto-home" data-device={device} aria-hidden="true" />}
          </div>
          <div className="srn-proto-edge" data-side="start" aria-hidden="true" {...pointer(-1)}><span className="srn-proto-grabber motion-feedback-hover" /></div>
          <div className="srn-proto-edge" data-side="end" role="slider" tabIndex={0} aria-label="Width" aria-orientation="horizontal" aria-valuemin={MIN} aria-valuemax={max} aria-valuenow={width} onKeyDown={onKeyDown} {...pointer(1)}><span className="srn-proto-grabber motion-feedback-hover" /></div>
        </div>
      </div>
      {drag && <div className="srn-proto-tooltip srn-proto-drag effect-elevation-overlay-borderless text-body-small" data-side={drag.side < 0 ? 'start' : 'end'} style={{ left: drag.x, top: drag.y }} aria-hidden="true">{drag.width}</div>}
    </div>
  );
}
