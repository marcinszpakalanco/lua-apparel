import React, { useEffect, useState } from 'react';
import { ToggleIndicator } from './ToggleIndicator.jsx';
import { Button as AriaButton, Menu, MenuItem, MenuTrigger, Popover, Separator, ToggleButton, ToggleButtonGroup } from 'react-aria-components';
import { Button } from '../serenity/Button.jsx';
import { IconUser, IconInbox, IconAlertTriangle } from './icons.jsx';
import { ACCOUNT } from './Settings.jsx';

const cx = (...a) => a.filter(Boolean).join(' ');

// Figma 6.2 Account menu: the person from the Google account, Settings and Sign out.
export function AccountMenu({ className, placement = 'end bottom', onSignOut, onSettings }) {
  return (
    <MenuTrigger>
      <AriaButton aria-label="Account" className={({ isFocusVisible }) => cx(className, 'motion-feedback-press', isFocusVisible && 'effect-focus-neutral')}>
        <img className="lua-avatar" src={`${import.meta.env.BASE_URL}people/avatar.jpg`} alt="" />
      </AriaButton>
      <Popover placement={placement} offset={8} className="lua-popover motion-enter-pop motion-exit-pop lua-sort-popover lua-account-popover effect-elevation-overlay">
        <div className="lua-account-identity">
          <span className="text-label-medium lua-menu-label">{ACCOUNT.name}</span>
          <span className="text-body-small lua-menu-description">{ACCOUNT.email}</span>
        </div>
        <Menu aria-label="Account" className="lua-menu" onAction={(key) => { if (key === 'sign-out') onSignOut(); if (key === 'settings') onSettings(); }}>
          <MenuItem id="settings" className="lua-menu-item"><span className="text-label-medium lua-menu-label">Settings</span></MenuItem>
          <MenuItem id="sign-out" className="lua-menu-item"><span className="text-label-medium lua-menu-label">Sign out</span></MenuItem>
        </Menu>
      </Popover>
    </MenuTrigger>
  );
}

// Figma 6.0 Notifications: sample rows, newest first.
const ROWS = [
  ['Import finished', '1,240 outfits from Anna Laurent are ready to review.', '2:14pm', true],
  ['Linen blouse set was updated', 'A new version after feedback in Iterate: sleeves shortened.', '11:02am', true],
  ['Ava is ready', 'Your new model was created from 2 reference photos.', 'Nov 22, 2026', false],
  ['New comment on Ribbed knit with crossbody', 'Could we see it in a darker tone?', 'Nov 22, 2026', false],
  ["Import couldn't finish", '3 of 5 profiles were imported. Try the other 2 again.', 'Nov 21, 2026', false],
];

function Empty({ icon, label, description, action, onAction }) {
  return (
    <div className="lua-empty-state motion-enter-fade" role="status">
      <span className="lua-empty-icon">{icon}</span>
      <div className="lua-empty-text">
        <h2 className="text-subtitle-xsmall lua-empty-label">{label}</h2>
        <p className="text-body-medium lua-empty-description">{description}</p>
      </div>
      {action && <Button variant="outlined" tone="secondary" onPress={onAction}>{action}</Button>}
    </div>
  );
}

// Figma 6.0 and 6.3 to 6.5. state: 'notifications-empty', 'notifications-loading', 'notifications-error'.
export function Notifications({ state = null, onRead }) {
  const [held, setHeld] = useState(state);
  const [tab, setTab] = useState('all');
  const [rows, setRows] = useState(state === 'notifications-empty' ? [] : ROWS.map(([label, description, time, isUnread]) => ({ label, description, time, isUnread })));
  const [isLoading, setLoading] = useState(state === 'notifications-loading' || !state);
  useEffect(() => { if (held === 'notifications-loading' || !isLoading) return undefined; const timer = window.setTimeout(() => setLoading(false), 700); return () => window.clearTimeout(timer); }, [held, isLoading]);
  const unread = rows.filter((row) => row.isUnread).length;
  useEffect(() => { if (unread === 0 && onRead) onRead(); }, [unread, onRead]);
  const shown = tab === 'unread' ? rows.filter((row) => row.isUnread) : rows;
  const isError = held === 'notifications-error';
  return (
    <>
      <div className="lua-toolbar">
        <ToggleButtonGroup aria-label="Notifications" selectionMode="single" disallowEmptySelection selectedKeys={[tab]} onSelectionChange={(keys) => setTab([...keys][0] ?? 'all')} className="lua-toggle-group motion-feedback-indicator"><ToggleIndicator />
          {[['all', 'All'], ['unread', 'Unread']].map(([id, label]) => (
            <ToggleButton key={id} id={id} className={({ isFocusVisible, isSelected }) => cx('lua-toggle text-label-small motion-feedback-hover', isSelected && 'effect-elevation-raised', isFocusVisible && 'effect-focus-neutral')}>{label}</ToggleButton>
          ))}
        </ToggleButtonGroup>
        <div className="lua-toolbar-trailing">
          {!isError && !isLoading && rows.length > 0 && <Button variant="outlined" tone="secondary" className="lua-button-s" isDisabled={unread === 0} onPress={() => setRows((all) => all.map((row) => ({ ...row, isUnread: false })))}>Mark all as read</Button>}
        </div>
      </div>
      <section className="lua-notifications" aria-label="Notifications" aria-busy={isLoading}>
        {isError ? <Empty icon={<IconAlertTriangle size={24} />} label="We couldn't load notifications" description="Check your connection and try again." action="Try again" onAction={() => { setHeld(null); setLoading(true); }} />
          : isLoading ? (
            <ul className="lua-notification-list motion-loop-shimmer" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((i) => (
                <li className="lua-notification" key={i}>
                  <span className="lua-notification-avatar lua-notification-avatar--loading" data-motion-part="skeleton" />
                  <span className="lua-more-text lua-notification-skeletons"><span className="lua-skeleton" data-motion-part="skeleton" style={{ width: `${44 - i * 3}%` }} /><span className="lua-skeleton" data-motion-part="skeleton" style={{ width: `${72 - i * 5}%` }} /></span>
                </li>
              ))}
            </ul>
          ) : shown.length === 0 ? (
            rows.length === 0
              ? <Empty icon={<IconInbox size={24} />} label="No notifications yet" description="You'll hear here when an import finishes or a concept you follow changes." />
              : <Empty icon={<IconInbox size={24} />} label="You're all caught up" description="There are no unread notifications." action="Show all" onAction={() => setTab('all')} />
          ) : (
            <ul className="lua-notification-list motion-enter-fade" key={tab}>
              {shown.map((row) => (
                <li key={row.label}>
                  <AriaButton className={({ isFocusVisible }) => cx('lua-notification motion-feedback-hover', isFocusVisible && 'effect-focus-neutral')} onPress={() => setRows((all) => all.map((x) => (x.label === row.label ? { ...x, isUnread: false } : x)))}>
                    <span className="lua-comment-avatar lua-notification-avatar" aria-hidden="true"><IconUser /></span>
                    <span className="lua-more-text">
                      <span className="lua-comment-head"><span className="text-body-large lua-history-change">{row.label}</span><span className="text-body-small lua-history-context lua-notification-time">{row.time}{row.isUnread && <span className="lua-notification-dot motion-enter-pop" role="img" aria-label="Unread" />}</span></span>
                      <span className="text-body-medium lua-history-context">{row.description}</span>
                    </span>
                  </AriaButton>
                </li>
              ))}
            </ul>
          )}
      </section>
    </>
  );
}
