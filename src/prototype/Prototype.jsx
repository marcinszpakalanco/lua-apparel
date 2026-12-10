import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { PrototypeFrame, MIN, MAX } from './PrototypeFrame.jsx';
import { PrototypePanel } from './PrototypePanel.jsx';

// A field the person types in, in this page or in the iframe (another realm, so no instanceof).
const isTyping = (el) => !!el && (el.isContentEditable || /^(textarea|select)$/i.test(el.tagName || '') || (/^input$/i.test(el.tagName || '') && !/^(button|checkbox|radio|range|submit|reset|color|file|image)$/i.test(el.type)));
const host = () => { try { return window.frameElement?.dataset.prototype === undefined ? null : window.frameElement; } catch { return null; } };

// Shows a prototype: the screen alone (bare=1, or a real phone or tablet), or the screen in the full window or in PrototypeFrame, with
// PrototypePanel over it. Only a key opens the panel: ?, or Control+Shift+? also while typing (chapter 12 § Prototypes); no button, handle
// or hover area. Comes from the Serenity plugin; never edit it here.
export function Prototype({ prototype, scenarios, App, screens }) {
  const params = useMemo(() => new URLSearchParams(location.search), []);
  const ids = scenarios.flatMap((g) => g.items).filter((i) => i.id).map((i) => i.id);
  const first = params.get('screen') || ids[0];
  useEffect(() => {
    document.title = prototype.name;
    const all = screens ? Object.keys(screens) : ids;
    // Read by the QA: a scenario that opens nothing, a screen the panel does not list
    window.serenityPrototype = { missing: ids.filter((i) => !all.includes(i)), unlisted: all.filter((i) => !ids.includes(i)) };
  }, []);

  if (prototype.type !== 'web' && prototype.type !== 'app') {
    return <main className="srn-proto-note text-body-large">Set <code className="text-code-large">type</code> in <code className="text-code-large">src/scenarios.js</code>: web for a responsive web app, app for a mobile app.</main>;
  }
  const device = matchMedia('(hover: none) and (pointer: coarse)').matches;
  if (params.get('bare') === '1' || device) return <Bare App={App} initial={first} />;
  return <Shown prototype={prototype} scenarios={scenarios} App={App} first={first} params={params} />;
}

function Bare({ App, initial }) {
  const frame = useMemo(host, []);
  if (frame) document.documentElement.dataset.frame = frame.dataset.frame;
  return <App initial={initial} onScreen={(id) => frame?.dispatchEvent(new CustomEvent('prototype-screen', { detail: id }))} />;
}

function Shown({ prototype, scenarios, App, first, params }) {
  const { type, name, address = 'serenity.example' } = prototype;
  const start = type === 'web' ? null : MIN; // without w a web app fills the window and a mobile app is 390
  const [width, setWidth] = useState(() => { const w = Number(params.get('w')); return w ? Math.min(MAX, Math.max(MIN, Math.round(w))) : start; });
  const [screen, setScreen] = useState(first);
  const [visited, setVisited] = useState([]); // for Back in the browser bar
  const [view, setView] = useState({ run: 0, screen: first }); // a new run opens the scenario again
  const [panel, setPanel] = useState('closed'); // closed, open, exiting
  // The panel lives beside #root in the top layer of React Aria, so an open Modal of the product neither hides it nor holds the focus.
  const [layer] = useState(() => { const d = document.createElement('div'); d.setAttribute('data-react-aria-top-layer', 'true'); return d; });
  useEffect(() => { document.body.append(layer); return () => layer.remove(); }, [layer]);
  const panelRef = useRef(null);
  const frameRef = useRef(null);
  const before = useRef(null);
  const now = useRef(screen);
  now.current = screen;

  const address_ = useCallback((id, w) => {
    const p = new URLSearchParams(location.search);
    p.set('screen', id);
    if (w === start) p.delete('w'); else p.set('w', w);
    history.replaceState(null, '', `${location.pathname}?${p}`);
  }, [start]);

  const open = (id, w = width) => { setScreen(id); setView((v) => ({ run: v.run + 1, screen: id })); address_(id, w); };
  const onScenario = (id) => { setVisited((v) => [...v, screen]); open(id); };
  const onWidth = (w) => { setWidth(w); open(screen, w); };
  const onScreen = useCallback((id) => {
    if (id === now.current) return;
    const was = now.current;
    setVisited((v) => [...v, was]);
    setScreen(id);
    const p = new URLSearchParams(location.search);
    p.set('screen', id);
    history.replaceState(null, '', `${location.pathname}?${p}`);
  }, []);

  // The focus goes from the iframe to the panel: the frame tells the product nothing, so its open Modal does not take the focus back.
  const leave = useCallback(() => { if (frameRef.current) frameRef.current.dataset.leaving = ''; }, []);
  const close = useCallback(() => setPanel((s) => (s === 'open' ? 'exiting' : s)), []);
  const onKey = useCallback((e) => {
    if (e.key !== '?' || e.repeat || e.isComposing || e.metaKey) return;
    const chord = e.ctrlKey && e.shiftKey && !e.altKey;
    const own = e.target.closest?.('[data-prototype-panel]') && e.target.value === ''; // the empty search of the panel itself
    if (!chord && (e.ctrlKey || e.altKey || (isTyping(e.target) && !own))) return;
    e.preventDefault();
    e.stopPropagation();
    if (!panelRef.current) { const a = document.activeElement; before.current = a === frameRef.current && a ? a.contentDocument.activeElement : a; leave(); }
    setPanel((s) => (s === 'open' ? 'exiting' : 'open'));
  }, [leave]);
  useEffect(() => { window.addEventListener('keydown', onKey, true); return () => window.removeEventListener('keydown', onKey, true); }, [onKey]);

  // The panel leaves with Exit/Slide, then the focus returns to where it was, in this page or in the iframe.
  useEffect(() => {
    if (panel !== 'exiting') return undefined;
    let live = true;
    const had = panelRef.current?.contains(document.activeElement);
    Promise.allSettled((panelRef.current?.getAnimations() || []).map((a) => a.finished)).then(() => {
      if (!live) return;
      setPanel('closed');
      const to = before.current?.isConnected && before.current.ownerDocument.defaultView ? before.current : frameRef.current;
      if (had) to?.focus?.();
    });
    return () => { live = false; };
  }, [panel]);

  const src = useMemo(() => {
    const p = new URLSearchParams({ screen: view.screen, bare: '1' });
    if (params.get('theme')) p.set('theme', params.get('theme'));
    return `${location.pathname}?${p}`;
  }, [view, params]);

  return (
    <>
      {width === null ? (
        <div key={view.run} className="motion-enter-fade"><App initial={view.screen} onScreen={onScreen} /></div>
      ) : (
        <PrototypeFrame
          type={type} name={name} address={address} src={src} run={view.run} width={width} frameRef={frameRef}
          onWidth={setWidth} onWidthEnd={(w) => address_(screen, w)} onNext={onWidth}
          onBack={visited.length ? () => { const id = visited[visited.length - 1]; setVisited(visited.slice(0, -1)); open(id); } : undefined}
          onReload={() => open(screen)} onKey={onKey} onScreen={onScreen}
        />
      )}
      {panel !== 'closed' && createPortal(
        <PrototypePanel
          panelRef={panelRef} name={name} type={type} width={width} onWidth={onWidth} scenarios={scenarios} selected={screen}
          onScenario={onScenario} onClose={close} onLeave={leave} isExiting={panel === 'exiting'}
        />,
        layer,
      )}
    </>
  );
}
