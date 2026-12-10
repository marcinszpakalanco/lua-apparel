import React, { useEffect, useRef, useState } from 'react';
import {
  Autocomplete, Button, Collection, Header, Input, Keyboard, ListBox, ListBoxItem, ListBoxSection, SearchField,
  SelectionIndicator, Text, ToggleButton, ToggleButtonGroup, Tooltip, TooltipTrigger, useFilter,
} from 'react-aria-components';
import { IconCheck, IconClose, IconExternalLink } from './icons.jsx';

const cx = (...a) => a.filter(Boolean).join(' ');
const WIDTHS = [390, 768, 1024];
const SEARCH_FROM = 10; // scenarios from which the search shows

// Serenity PrototypePanel (Figma, page Prototypes): the width and the list of scenarios, over the prototype, for prototypes only.
// A dialog without aria-modal: the prototype behind it stays visible and usable, no scrim. Comes from the Serenity plugin; never edit it here.
export function PrototypePanel({ name, type, width, onWidth, scenarios, selected, onScenario, onClose, onLeave, isExiting, panelRef }) {
  const [query, setQuery] = useState('');
  const [listHeight, setListHeight] = useState();
  const listRef = useRef(null);
  const { contains } = useFilter({ sensitivity: 'base' });
  const all = scenarios.flatMap((g) => g.items);
  const hasSearch = all.length >= SEARCH_FROM;
  const groups = scenarios
    .map((g) => ({ ...g, items: query && !contains(g.group, query) ? g.items.filter((i) => contains(i.name, query)) : g.items }))
    .filter((g) => g.items.length);
  const matches = groups.reduce((n, g) => n + g.items.length, 0);
  const current = width === null ? 'full' : String(WIDTHS.findLast((w) => width >= w));

  // While a search filters the list it keeps the height of all scenarios, so the panel never changes its height.
  const onQuery = (value) => { setListHeight(value ? (query ? listHeight : listRef.current?.offsetHeight) : undefined); setQuery(value); };
  // The scenario on screen is in view when the panel opens.
  useEffect(() => { const t = requestAnimationFrame(() => listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' })); return () => cancelAnimationFrame(t); }, []);

  const onKeyDownCapture = (e) => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    if (query) onQuery(''); else onClose();
  };

  const list = (
    <ListBox
      ref={listRef}
      aria-label="Scenarios"
      className="srn-proto-list"
      style={{ height: listHeight }}
      autoFocus={!hasSearch}
      items={groups}
      dependencies={[selected]}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[selected]}
      onSelectionChange={(keys) => { const [id] = keys; if (id) onScenario(id); }}
      renderEmptyState={() => <div className="srn-proto-empty text-body-medium">No scenarios found</div>}
    >
      {(g) => (
        <ListBoxSection id={`group:${g.group}`} className="srn-proto-section">
          <Header className="srn-proto-header text-caption-strong-medium">{g.group}</Header>
          <Collection items={g.items} dependencies={[selected]}>
            {(i) => (
              <ListBoxItem
                id={i.id || i.href}
                href={i.href}
                target={i.href ? '_blank' : undefined}
                rel={i.href ? 'noreferrer' : undefined}
                textValue={i.name}
                className={({ isSelected, isFocusVisible }) => cx('srn-proto-item motion-feedback-hover', isSelected ? 'text-body-strong-medium' : 'text-body-medium', isFocusVisible && 'effect-focus-inset-neutral')}
              >
                {({ isSelected }) => (
                  <>
                    <Text slot="label" className="srn-proto-item-label">{i.name}</Text>
                    {isSelected && <IconCheck />}
                    {i.href && <IconExternalLink />}
                  </>
                )}
              </ListBoxItem>
            )}
          </Collection>
        </ListBoxSection>
      )}
    </ListBox>
  );

  return (
    <section
      ref={panelRef}
      role="dialog"
      aria-label="Prototype controls"
      className="srn-proto-panel effect-elevation-overlay motion-enter-slide motion-exit-slide"
      data-placement="left"
      data-exiting={isExiting || undefined}
      data-prototype-panel=""
      onPointerDownCapture={onLeave}
      onKeyDownCapture={onKeyDownCapture}
    >
      <div className="srn-proto-head">
        <div className="srn-proto-title text-label-strong-small">{name}</div>
        <TooltipTrigger>
          <Button aria-label="Close" onPress={onClose} className={({ isFocusVisible }) => cx('srn-proto-close motion-feedback-press', isFocusVisible && 'effect-focus-neutral')}><IconClose /></Button>
          <Tooltip placement="start" offset={4} className="srn-proto-tooltip effect-elevation-overlay-borderless text-body-small motion-enter-slide motion-exit-slide">
            Close <Keyboard className="srn-proto-key">?</Keyboard>
          </Tooltip>
        </TooltipTrigger>
      </div>
      <div className="srn-proto-width">
        <ToggleButtonGroup
          aria-label="Width"
          selectionMode="single"
          disallowEmptySelection
          selectedKeys={[current]}
          onSelectionChange={(keys) => { const [k] = keys; onWidth(k === 'full' ? null : Number(k)); }}
          className="srn-proto-segments motion-feedback-indicator"
        >
          {[...WIDTHS.map(String), ...(type === 'web' ? ['full'] : [])].map((k) => (
            <ToggleButton key={k} id={k} className={({ isFocusVisible }) => cx('srn-proto-segment text-label-small', isFocusVisible && 'effect-focus-neutral')}>
              <SelectionIndicator className="react-aria-SelectionIndicator srn-proto-indicator effect-elevation-raised" />
              <span className="srn-proto-segment-label">{k === 'full' ? 'Full' : k}</span>
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </div>
      {/* the search takes the focus when the panel opens and shows only the caret, as in CommandPalette; the ring is on the option the arrows reach */}
      {hasSearch ? (
        <Autocomplete inputValue={query} onInputChange={onQuery}>
          <SearchField aria-label="Search scenarios" autoFocus className="srn-proto-search">
            <Input placeholder="Search scenarios" className="srn-proto-input text-body-large" />
            {query && (
              <Button className={({ isFocusVisible }) => cx('srn-proto-clear motion-feedback-press', isFocusVisible && 'effect-focus-neutral')}><IconClose /></Button>
            )}
          </SearchField>
          {list}
        </Autocomplete>
      ) : list}
      <div role="status" className="srn-proto-hidden">{query ? (matches === 1 ? '1 scenario' : `${matches} scenarios`) : ''}</div>
    </section>
  );
}
