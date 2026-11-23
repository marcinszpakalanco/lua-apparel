// DemoBar.jsx: a prototype tool, not product UI (spec: demo-bar.md). ?bar=0 turns it off.
// It only sets ?screen=<id>; the app reads it. No feature switches yet: the prototype has no optional features.
import React, { useState } from 'react';
import { App } from './App.jsx';

const cx = (...a) => a.filter(Boolean).join(' ');

// [screen id, label]: the ids are the ?screen= ids the app already understands.
const STATES = [
  ['sign-in', 'Sign in'], ['grid-loading', 'Loading'], ['grid-empty', 'Empty'], ['grid-no-results', 'No results'], ['grid-no-matches', 'No matches'],
  ['grid-error', "Couldn't load"], ['add-link', 'Add a link'], ['add-images', 'Add images'], ['add-profiles', 'Add profiles'],
  ['add-no-images', 'Link without images'], ['add-wrong-file', 'Wrong file'], ['grid-generation-failed', 'Generation failed'], ['review', 'Review'], ['review-loading', 'Review loading'], ['profiles', 'Profiles'], ['profile', 'Profile'], ['models', 'Models'], ['model', 'Model'], ['models-new', 'New model'], ['model-failed', 'Model failed'], ['profiles-empty', 'No profiles'], ['notifications', 'Notifications'], ['notifications-empty', 'No notifications'], ['mine', 'Mine'], ['settings', 'Settings'], ['settings-notifications', 'Notification settings'], ['settings-personalization', 'Personalization'], ['access-denied', 'Access denied'],
];
const DEFAULT_SCREEN = 'grid';

export function DemoRoot() {
  const [screen, setScreen] = useState(new URLSearchParams(location.search).get('screen'));
  const [run, setRun] = useState(0);
  const go = (next) => {
    const u = new URLSearchParams(location.search);
    u.set('screen', next);
    try { history.replaceState(null, '', `${location.pathname}?${u}`); } catch (e) { /* embedded: ignore */ }
    window.scrollTo(0, 0);
    setScreen(next); setRun((n) => n + 1);
  };
  return (
    <div className="srn-demo-root">
      <div className="srn-demo-stage">
        <App key={`${screen}-${run}`} initial={screen} />
      </div>
      <div className="srn-demo-bar" role="region" aria-label="Prototype controls">
        <div role="group" aria-label="Show a state" className="srn-tag-group">
          {STATES.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={screen === id} data-selected={screen === id || undefined}
              className={cx('srn-tag', 'srn-tag--m', 'text-label-small', 'motion-feedback-hover', 'motion-feedback-press')}
              onClick={() => go(screen === id ? DEFAULT_SCREEN : id)}>{label}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
