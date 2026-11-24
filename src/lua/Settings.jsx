import React, { useRef, useState } from 'react';
import { useExit, useScrollHide, useScrollLift } from './Motion.jsx';
import { ToggleIndicator } from './ToggleIndicator.jsx';
import { Button as AriaButton, Switch, ToggleButton, ToggleButtonGroup } from 'react-aria-components';
import { Button } from '../serenity/Button.jsx';
import { IconArrowLeft, IconClose, IconMenu, IconNotifications, IconSliders, IconUser, LogoSymbol } from './icons.jsx';

const cx = (...a) => a.filter(Boolean).join(' ');
const ring = ({ isFocusVisible }) => isFocusVisible && 'effect-focus-neutral';

// Figma 6.7 to 6.10 Settings: a full page; the Sidebar is the settings navigation (Back to app, then the sections).
const SECTIONS = [
  { id: 'account', label: 'Account', Icon: IconUser },
  { id: 'notifications', label: 'Notifications', Icon: IconNotifications },
  { id: 'personalization', label: 'Personalization', Icon: IconSliders },
];

// Figma 6.8: one Switch per kind of event; a Switch applies at once (SR-164).
const EVENTS = [
  ['imports', 'Imports', 'When a profile import finishes or stops', true],
  ['updates', 'Concept updates', 'When a concept you added changes', true],
  ['comments', 'Comments', 'New comments on your concepts', true],
  ['models', 'Models', 'When a model you created is ready', false],
];

export const ACCOUNT = { name: 'Alex Morgan', email: 'alex.morgan@gmail.com' };

function Row({ label, description, children }) {
  return (
    <div className="lua-settings-row">
      <span className="lua-settings-row-text">
        <span className="text-body-large lua-settings-row-label">{label}</span>
        {description && <span className="text-body-medium lua-settings-row-description">{description}</span>}
      </span>
      {children}
    </div>
  );
}

export function Settings({ section: initial = 'account', onBack, onSignOut }) {
  const [section, setSection] = useState(SECTIONS.some((s) => s.id === initial) ? initial : 'account');
  const [isNavOpen, setNavOpen] = useState(false);
  const [events, setEvents] = useState(Object.fromEntries(EVENTS.map(([id, , , on]) => [id, on])));
  const [theme, setTheme] = useState('light');
  const barRef = useRef(null);
  useScrollLift(barRef);
  useScrollHide(barRef, isNavOpen);
  const drawer = useExit(isNavOpen, 300);
  const current = SECTIONS.find((s) => s.id === section);
  const open = (id) => { setNavOpen(false); setSection(id); window.scrollTo(0, 0); };
  const avatar = `${import.meta.env.BASE_URL}people/avatar.jpg`;

  return (
    <div className="lua-shell lua-settings motion-navigate-fade">
      <header className="lua-mobilebar motion-scroll-lift motion-scroll-hide" ref={barRef}>
        <AriaButton aria-label="Open settings navigation" aria-expanded={isNavOpen} onPress={() => setNavOpen(true)} className={(s) => cx('lua-mobilebar-button motion-feedback-press', ring(s))}><IconMenu /></AriaButton>
        <AriaButton aria-label="Lua, back to app" onPress={onBack} className={(s) => cx('lua-mobilebar-logo motion-feedback-press', ring(s))}><LogoSymbol /></AriaButton>
        <span className="lua-mobilebar-spacer" />
        <span className="lua-mobilebar-account"><img className="lua-avatar" src={avatar} alt="" /></span>
      </header>
      {drawer.isMounted && <div className={cx('lua-drawer-scrim motion-enter-scrim motion-exit-scrim', drawer.isExiting && 'is-exiting')} data-motion-size="l" onClick={() => setNavOpen(false)} />}
      <nav className={cx('lua-settings-nav', drawer.isMounted && 'motion-enter-sheet motion-exit-sheet', drawer.isExiting && 'is-exiting')} aria-label="Settings" data-open={drawer.isMounted || undefined} data-motion-edge="start" data-motion-size="l">
        <AriaButton aria-label="Close navigation" onPress={() => setNavOpen(false)} className={(s) => cx('lua-rail-close motion-feedback-press', ring(s))}><IconClose /></AriaButton>
        <AriaButton aria-label="Lua, back to app" onPress={onBack} className={(s) => cx('lua-settings-logo motion-feedback-press', ring(s))}><LogoSymbol size={18} /></AriaButton>
        <AriaButton onPress={onBack} className={(s) => cx('lua-settings-item lua-settings-back text-label-medium motion-feedback-hover motion-feedback-press', ring(s))}><IconArrowLeft /><span>Back to app</span></AriaButton>
        <ul className="lua-settings-list">
          {SECTIONS.map(({ id, label, Icon }) => (
            <li key={id}>
              <AriaButton aria-current={id === section ? 'page' : undefined} onPress={() => open(id)} className={(s) => cx('lua-settings-item text-label-medium motion-feedback-hover motion-feedback-press', id === section && 'is-current', ring(s))}>
                <Icon /><span>{label}</span>
              </AriaButton>
            </li>
          ))}
        </ul>
        <img className="lua-avatar lua-settings-avatar" src={avatar} alt="" />
      </nav>

      <main className="lua-settings-main">
        <div className="lua-settings-column motion-enter-fade" key={section}>
          <h1 className="text-title-small lua-settings-title">{current.label}</h1>

          {section === 'account' && (
            <>
              <div className="lua-settings-identity">
                <img className="lua-settings-photo" src={avatar} alt="" />
                <span className="text-subtitle-xsmall lua-settings-name">{ACCOUNT.name}</span>
                <span className="text-body-medium lua-settings-row-description">{ACCOUNT.email}</span>
              </div>
              <div className="lua-settings-group">
                <Row label="Google account" description={ACCOUNT.email} />
                <Row label="Sign out" description="On this device">
                  <Button variant="outlined" tone="secondary" className="lua-button-s" onPress={onSignOut}>Sign out</Button>
                </Row>
                <p className="text-body-small lua-settings-note">Your name, photo and email come from your Google account.</p>
              </div>
            </>
          )}

          {section === 'notifications' && (
            <div className="lua-settings-group">
              {EVENTS.map(([id, label, description]) => (
                <Switch key={id} isSelected={events[id]} onChange={(on) => setEvents((all) => ({ ...all, [id]: on }))} className="lua-settings-row lua-switch-row">
                  {({ isFocusVisible }) => (
                    <>
                      <span className="lua-settings-row-text">
                        <span className="text-body-large lua-settings-row-label">{label}</span>
                        <span className="text-body-medium lua-settings-row-description">{description}</span>
                      </span>
                      <span className={cx('lua-switch motion-feedback-toggle', isFocusVisible && 'effect-focus-neutral')}><span className="lua-switch-handle effect-elevation-raised" data-motion-part="thumb" /></span>
                    </>
                  )}
                </Switch>
              ))}
            </div>
          )}

          {section === 'personalization' && (
            <div className="lua-settings-field">
              <span className="text-label-medium lua-settings-row-label" id="lua-theme-label">Theme</span>
              <ToggleButtonGroup aria-labelledby="lua-theme-label" selectionMode="single" disallowEmptySelection selectedKeys={[theme]} onSelectionChange={(keys) => setTheme([...keys][0] ?? 'light')} className="lua-toggle-group motion-feedback-indicator lua-settings-theme"><ToggleIndicator />
                {[['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']].map(([id, label]) => (
                  <ToggleButton key={id} id={id} className={({ isFocusVisible, isSelected }) => cx('lua-toggle text-label-small motion-feedback-hover', isSelected && 'effect-elevation-raised', isFocusVisible && 'effect-focus-neutral')}>{label}</ToggleButton>
                ))}
              </ToggleButtonGroup>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
