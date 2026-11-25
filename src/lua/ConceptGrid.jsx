import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { AnimatedNumber, transformInto, useExit, useScrollHide, useScrollLift } from './Motion.jsx';
import { ToggleIndicator } from './ToggleIndicator.jsx';
import { Button as AriaButton, Dialog, Input, Link, Menu, MenuItem, MenuTrigger, Modal, ModalOverlay, Popover, SearchField, ToggleButton, ToggleButtonGroup } from 'react-aria-components';
import { Tooltip } from '../serenity/Tooltip.jsx';
import { Button } from '../serenity/Button.jsx';
import { AddFlow } from './AddFlow.jsx';
import { Toast } from './Toast.jsx';
import { Review } from './Review.jsx';
import { Profiles, PROFILES } from './Profiles.jsx';
import { AccountMenu, Notifications } from './Shell.jsx';
import { Settings } from './Settings.jsx';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { IconHome, IconFollowing, IconUser, IconNotifications, IconSort, IconChevronDown, IconMenu, IconSearch, IconClose, IconInbox, IconFilter, IconAlertTriangle, IconCheck, IconPlus, IconHistory, LogoSymbol } from './icons.jsx';
import { CONCEPTS, SAMPLES, image, tint } from './data.js';
import { useScrollReveal } from './useScrollReveal.js';

const cx = (...a) => a.filter(Boolean).join(' ');

// Figma 2.0 (Nov 25, 2026): Search and Add are items of the navigation on desktop; below 1024 they stay in the top bar and the floating button.
const NAV = [
  { id: 'home', label: 'Home', Icon: IconHome },
  { id: 'profiles', label: 'Profiles', Icon: IconFollowing },
  { id: 'mine', label: 'Mine', Icon: IconUser },
  { id: 'notifications', label: 'Notifications', Icon: IconNotifications },
  { id: 'search', label: 'Search', Icon: IconSearch, isDesktopOnly: true },
  { id: 'add', label: 'Add', Icon: IconPlus, isDesktopOnly: true },
];

// Figma 2.7 Sort menu.
const SORTS = [['newest', 'Newest'], ['top', 'Top rated'], ['oldest', 'Oldest']];
// The prototype has no votes: a stable number per concept stands in for its upvotes.
const score = (concept) => [...String(concept.id)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 997, 7);
// Figma 2.8 to 2.10: the filters are suggestions under the Search field. The list of types is a sample; the type comes from the name.
const typeOf = (name) => (/coat|jacket/i.test(name) ? 'Outerwear' : /pencil|slip dress|office|white shirt/i.test(name) ? 'Formal' : 'Everyday');
const SUGGESTIONS = [
  ...['Everyday', 'Formal', 'Outerwear'].map((label) => ({ label, kind: 'Type', test: (concept) => typeOf(concept.name) === label })),
  { label: 'Mia', kind: 'Model', test: (concept) => concept.gender !== 'men' },
  { label: 'Leo', kind: 'Model', test: (concept) => concept.gender !== 'women' },
];

// The number of masonry columns follows the width of the grid (5 at 1440, as in Figma).
function useColumns(ref, key) {
  const [columns, setColumns] = useState(5);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => {
      const w = el.clientWidth;
      if (!w) return; // hidden or gone: keep the last count
      setColumns(w >= 1100 ? 5 : w >= 800 ? 4 : w >= 480 ? 3 : 2); // phone 2, tablet upright 3, tablet on its side and small laptops 4, desktop 5
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, key]); // the grid element is a new one after another section or a review: measure and observe that one
  return columns;
}

// Masonry: each item goes to the shortest column so far (heights from the image ratios).
function distribute(items, count) {
  const columns = Array.from({ length: count }, () => ({ height: 0, items: [] }));
  items.forEach((item) => {
    const target = columns.reduce((best, column) => (column.height < best.height ? column : best), columns[0]);
    target.items.push(item);
    target.height += item.height / item.width + 0.18;
  });
  return columns.map((column) => column.items);
}

// Local ConceptCard, isLoading=false: the image at its own ratio and the name. Hover and keyboard focus zoom the image inside its frame.
function ConceptCard({ concept, onOpen }) {
  return (
    <Link className={({ isFocusVisible }) => cx('lua-card', isFocusVisible && 'is-focus-visible')} onPress={(event) => onOpen(concept, event.target)}>
      <span className={cx('lua-card-cover', tint(concept.image))} style={{ aspectRatio: `${concept.width} / ${concept.height}` }}>
        <img src={image(concept.image)} alt="" loading="lazy" decoding="async" />
      </span>
      <span className="text-label-strong-small lua-card-name">{concept.name}</span>
    </Link>
  );
}

// Local ConceptCard, isLoading=true: placeholder in Lua / Fill/Control and a Skeleton in place of the name (Loop/Shimmer).
function ConceptCardSkeleton({ concept, label }) {
  return (
    <div className="lua-card lua-card--loading motion-loop-shimmer" aria-hidden={label ? undefined : 'true'} role={label ? 'img' : undefined} aria-label={label}>
      <span className="lua-card-cover" data-motion-part="skeleton" style={{ aspectRatio: `${concept.width} / ${concept.height}` }} />
      <span className="lua-skeleton lua-skeleton--name" data-motion-part="skeleton" />
    </div>
  );
}

// Serenity EmptyState (Figma 2.3 to 2.6): an icon, one line of what happened, one line of what to do and one action. Words from chapter 16.
function EmptyState({ icon, label, description, action, onAction, size = 'm' }) {
  return (
    <div className="lua-empty-state motion-enter-fade" role="status">
      <span className="lua-empty-icon">{icon}</span>
      <div className="lua-empty-text">
        <h2 className={size === 'l' ? 'text-subtitle-small lua-empty-label' : 'text-subtitle-xsmall lua-empty-label'}>{label}</h2>
        <p className="text-body-medium lua-empty-description">{description}</p>
      </div>
      <Button variant="outlined" tone="secondary" onPress={onAction}>{action}</Button>
    </div>
  );
}

// Figma 2.8 Search and 2.9 Search results: Serenity GlobalSearch in a Modal (SR-041). Recent searches before typing; then the results grouped by kind.
// A chosen result opens its page and closes the dialog. Esc clears a typed query, a second Esc closes.
const RECENT = ['linen', 'navy coat', 'Anna Laurent', 'Outerwear'];
const number = new Intl.NumberFormat('en-US');
function SearchDialog({ isOpen, onClose, onConcept, onProfile }) {
  const [value, setValue] = useState('');
  const [recent, setRecent] = useState(RECENT);
  const [active, setActive] = useState(0);
  useEffect(() => { if (isOpen) { setValue(''); setActive(0); } }, [isOpen]);
  const q = value.trim().toLowerCase();
  const groups = useMemo(() => {
    if (!q) return recent.length ? [{ title: 'Recent', rows: recent.map((text) => ({ key: `recent-${text}`, label: text, recent: text })) }] : [];
    const concepts = SAMPLES.filter((c) => c.name.toLowerCase().includes(q) || typeOf(c.name).toLowerCase() === q).slice(0, 5).map((c) => ({ key: `c-${c.id}`, label: c.name, description: `${c.gender === 'men' ? 'Men' : 'Women'} · ${typeOf(c.name)}`, concept: c }));
    const profiles = PROFILES.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 4).map((p) => ({ key: `p-${p.name}`, label: p.name, description: `${number.format(p.outfits)} outfits · ${p.followers} followers`, profile: p }));
    return [concepts.length && { title: 'Concepts', rows: concepts }, profiles.length && { title: 'Profiles', rows: profiles }].filter(Boolean);
  }, [q, recent]);
  const rows = groups.flatMap((group) => group.rows);
  const choose = (row) => { if (!row) return; if (row.recent) { setValue(row.recent); setActive(0); return; } onClose(); if (row.concept) onConcept(row.concept); else onProfile(row.profile); };
  const onKey = (event) => {
    if (event.key === 'ArrowDown') { event.preventDefault(); setActive((i) => (rows.length ? (i + 1) % rows.length : 0)); }
    if (event.key === 'ArrowUp') { event.preventDefault(); setActive((i) => (rows.length ? (i - 1 + rows.length) % rows.length : 0)); }
    if (event.key === 'Enter') { event.preventDefault(); choose(rows[active]); }
    if (event.key === 'Escape' && value) { event.preventDefault(); event.stopPropagation(); setValue(''); }
  };
  let index = -1;
  return (
    <ModalOverlay isOpen={isOpen} onOpenChange={(open) => { if (!open) onClose(); }} isDismissable className="lua-scrim lua-scrim--top motion-enter-scrim motion-exit-scrim">
      <Modal className="lua-modal lua-modal--l effect-elevation-dialog motion-enter-dialog motion-exit-dialog">
        <Dialog aria-label="Search" className="lua-global-search">
          <div className="lua-global-search-area"><SearchField aria-label="Search" value={value} onChange={(next) => { setValue(next); setActive(0); }} autoFocus className="lua-global-search-field">
            <Input placeholder="Search" aria-controls="lua-search-results" aria-activedescendant={rows[active] ? `lua-result-${rows[active].key}` : undefined} onKeyDown={onKey} className="lua-global-search-input text-body-large" />
            {value && <AriaButton aria-label="Clear search" onPress={() => setValue('')} className={({ isFocusVisible }) => cx('lua-search-clear motion-feedback-press', isFocusVisible && 'effect-focus-neutral')}><IconClose /></AriaButton>}
          </SearchField>
          <AriaButton onPress={onClose} className={({ isFocusVisible }) => cx('lua-global-search-cancel text-label-medium motion-feedback-hover', isFocusVisible && 'effect-focus-neutral')}>Cancel</AriaButton></div>
          <div className="lua-global-search-list" id="lua-search-results" role="listbox" aria-label="Results">
            {q && groups.length === 0 && <p className="lua-global-search-empty" role="status"><span className="text-body-large">No results for “{value.trim()}”</span><span className="text-body-medium">Check the spelling or try another word.</span></p>}
            {groups.map((group) => (
              <div role="group" aria-label={group.title} key={group.title}>
                <div className="text-body-small lua-global-search-header" aria-hidden="true">{group.title}</div>
                {group.rows.map((row) => { index += 1; const k = index; return (
                  <div key={row.key} id={`lua-result-${row.key}`} role="option" aria-selected={k === active} data-focused={k === active || undefined} className="lua-global-search-item" onMouseEnter={() => setActive(k)} onMouseDown={(event) => event.preventDefault()} onClick={() => choose(row)}>
                    {row.recent && <span className="lua-global-search-icon"><IconHistory /></span>}
                    <span className="lua-menu-text"><span className="text-body-large lua-menu-label">{row.label}</span>{row.description && <span className="text-body-small lua-menu-description">{row.description}</span>}</span>
                  </div>
                ); })}
              </div>
            ))}
          </div>
          {!q && recent.length > 0 && <div className="lua-global-search-actions"><AriaButton onPress={() => setRecent([])} className={({ isFocusVisible }) => cx('lua-global-search-clear text-label-small motion-feedback-hover', isFocusVisible && 'effect-focus-neutral')}>Clear recent searches</AriaButton></div>}
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}

// state holds one of the grid states of Figma 2.3 to 2.6: 'empty', 'no-results', 'no-matches', 'error'. reviewLoading holds 4.17 Loading.
// section: 'home' (the concept grid) or 'profiles' (Figma 5.0 Profiles and 5.2 Models); profilesTab picks the tab the Profiles page opens on.
export function ConceptGrid({ isLoading: holdLoading = false, initialReview = false, state = null, reviewLoading = false, section: initialSection = 'home', profilesTab: initialProfilesTab = 'profiles', profilesState = null, shellState = null, settings: initialSettings = null, onSignOut }) {
  const mobilebarRef = useRef(null);
  const topbarRef = useRef(null);
  const [section, setSection] = useState(initialSection);
  const [settings, setSettings] = useState(initialSettings); // Figma 6.7 to 6.10: the settings section open, or null
  const [profilesTab, setProfilesTab] = useState(initialProfilesTab);
  const [newModelRequest, setNewModelRequest] = useState(0);
  const [held, setHeld] = useState(state);
  const [referenceRequest, setReferenceRequest] = useState(0);
  const [isReviewLoading, setReviewLoading] = useState(reviewLoading);
  const [isLoading, setLoading] = useState(!initialReview && !state);
  const [review, setReview] = useState(initialReview ? { id: CONCEPTS[0].id, direction: 'forward' } : null); // the concept open in review mode
  const [votes, setVotes] = useState({});
  const gridScroll = useRef(0);
  const [gender, setGender] = useState(state === 'no-matches' ? 'men' : 'all');
  const [query, setQuery] = useState(state === 'no-results' ? 'linen suit' : '');
  const [sort, setSort] = useState('newest');
  const [isSuggesting, setSuggesting] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const [added, setAdded] = useState([]); // concepts added in this session, newest first; they sit on top of the columns, side by side
  const [toast, setToast] = useState(null);
  const [hasNotification, setNotification] = useState(false);
  // Below 1024 px (SR-276): a top bar with the menu, the logo, search, notifications and the account; the menu opens the navigation as a drawer.
  const [isNavOpen, setNavOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const gridRef = useRef(null);
  const timers = useRef([]);
  const columns = useColumns(gridRef, `${section}-${Boolean(review)}-${isLoading}`);

  useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), []);
  const later = (fn, ms) => { timers.current.push(window.setTimeout(fn, ms)); };
  const dismissToast = useCallback(() => setToast(null), []);

  // 6.8 Generating, then 6.9 Concept added. The prototype generates nothing: after a few seconds the placeholders turn into sample concepts.
  const finish = (ids) => {
    setAdded((list) => list.map((concept) => (ids.includes(concept.id) ? { ...concept, isGenerating: false } : concept)));
    setToast({
      id: `${ids[0]}-added`,
      tone: 'success',
      label: ids.length === 1 ? 'Concept added' : `${ids.length} concepts added`,
      timeout: 8000,
      action: {
        label: 'View',
        hint: ids.length === 1 ? 'Show the new concept' : 'Show the new concepts',
        onPress: () => {
          setToast(null);
          window.scrollTo({ top: 0, behavior: 'smooth' });
          const card = gridRef.current && gridRef.current.querySelector(`[data-added="${ids[0]}"] .lua-card`);
          if (card) card.focus({ preventScroll: true });
        },
      },
    });
  };
  const generate = (ids) => {
    setToast({ id: `${ids[0]}-generating`, tone: 'neutral', label: ids.length === 1 ? 'Generating the tri-view' : `Generating ${ids.length} tri-views`, description: 'This takes about a minute.' });
    later(() => finish(ids), 5000);
  };
  // given: the concepts the chosen outfits become (from the Add dialog); without it, sample concepts stand in.
  const addReference = (count = 1, given = []) => {
    const stamp = Date.now();
    const fresh = Array.from({ length: count }, (_, i) => { const sample = SAMPLES[(3 + i * 7) % SAMPLES.length]; const base = given[i] || { ...sample, image: sample.id, name: i === 0 ? 'Street look trench' : sample.name }; return { ...sample, ...base, id: `added-${stamp}-${i}`, isGenerating: true }; });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setHeld(null);
    setAdded((list) => [...fresh, ...list]);
    generate(fresh.map((concept) => concept.id));
  };
  // 6.13 Generation failed, held: the placeholder stays and a danger toast offers to try again.
  useEffect(() => {
    if (state !== 'generation-failed') return;
    const sample = SAMPLES.find((concept) => concept.id === '03');
    setAdded([{ ...sample, id: 'added-failed', image: sample.id, name: 'Street look trench', isGenerating: true }]);
    setToast({ id: 'generation-failed', tone: 'danger', label: "We couldn't generate the tri-view", description: 'The reference stays here. Try again.', action: { label: 'Try again', hint: 'Generate the tri-view again', onPress: () => generate(['added-failed']) } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 6.10 Import started: a toast now, a notification when the outfits are ready.
  const importProfiles = (count) => {
    setToast({ id: `import-${Date.now()}`, tone: 'neutral', label: count === 1 ? 'Importing 1 profile' : `Importing ${count} profiles`, description: "We'll notify you when the outfits are ready.", timeout: 8000 });
    later(() => setNotification(true), 9000);
  };

  // The prototype has no backend: the grid opens through the Loading state (Figma 2.1), then shows the concepts.
  useEffect(() => {
    if (holdLoading || !isLoading) return undefined;
    const timer = window.setTimeout(() => setLoading(false), 900);
    return () => window.clearTimeout(timer);
  }, [holdLoading, isLoading]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (held === 'empty' || held === 'error' || held === 'no-matches' || held === 'mine-empty') return [];
    // Figma 6.1 Mine: what I added, upvoted or commented on (the prototype picks a stable sample of the concepts).
    if (section === 'mine') { const mine = CONCEPTS.filter((_, i) => i % 5 === 0 || i % 13 === 3 || i % 7 === 1 || i % 11 === 2).slice(0, 48); return sort === 'oldest' ? [...mine].reverse() : sort === 'top' ? [...mine].sort((a, b) => score(b) - score(a)) : mine; }
    // (generation-failed keeps the grid as it is)
    // A query that is exactly a suggestion is that filter; anything else searches the names.
    const filter = SUGGESTIONS.find((suggestion) => suggestion.label.toLowerCase() === q);
    const list = CONCEPTS.filter((c) => (gender === 'all' || c.gender === gender) && (!q || (filter ? filter.test(c) : c.name.toLowerCase().includes(q))));
    return sort === 'oldest' ? [...list].reverse() : sort === 'top' ? [...list].sort((a, b) => score(b) - score(a)) : list;
  }, [gender, query, held, sort, section]);
  const typed = query.trim().toLowerCase();
  const suggestions = isSuggesting && section === 'home' ? SUGGESTIONS.filter((suggestion) => !typed || (suggestion.label.toLowerCase().includes(typed) && suggestion.label.toLowerCase() !== typed)) : [];
  const pickSuggestion = (suggestion) => { setQuery(suggestion.label); setSuggesting(false); setActiveSuggestion(-1); if (document.activeElement) document.activeElement.blur(); };
  const onSearchKey = (event) => {
    if (!suggestions.length) return;
    if (event.key === 'ArrowDown') { event.preventDefault(); setActiveSuggestion((i) => (i + 1) % suggestions.length); }
    if (event.key === 'ArrowUp') { event.preventDefault(); setActiveSuggestion((i) => (i <= 0 ? suggestions.length - 1 : i - 1)); }
    if (event.key === 'Enter' && activeSuggestion >= 0) { event.preventDefault(); pickSuggestion(suggestions[activeSuggestion]); }
    if (event.key === 'Escape') setSuggesting(false);
  };

  const visibleAdded = query.trim() || gender === 'men' || section !== 'home' ? [] : added;
  const total = items.length + visibleAdded.filter((concept) => !concept.isGenerating).length;
  const shown = isLoading ? CONCEPTS.slice(0, 15) : items;
  const layout = useMemo(() => distribute(shown, columns), [shown, columns]);

  // Review mode walks the concepts as the grid lists them: the added ones first, then the filtered list.
  const sequence = useMemo(() => [...visibleAdded.filter((concept) => !concept.isGenerating), ...items], [visibleAdded, items]);
  const reviewIndex = review ? Math.max(0, sequence.findIndex((concept) => concept.id === review.id)) : -1;
  const reviewConcept = review ? sequence[reviewIndex] : null;
  // A concept opens through its loading state (Figma 4.17) for a moment; the prototype loads nothing.
  const openReview = (concept, card) => {
    const cover = card && card.querySelector ? card.querySelector('.lua-card-cover') : null;
    // Navigate/Transform: the card's image becomes the front view of the review; the image the grid already has stays up while the rest loads.
    transformInto(cover, () => { gridScroll.current = window.scrollY; setReview({ id: concept.id, direction: 'forward', preview: Boolean(cover) }); setReviewLoading(true); later(() => setReviewLoading(false), 600); window.scrollTo(0, 0); }, flushSync);
  };
  const step = useCallback((offset) => {
    setReview((current) => {
      if (!current) return current;
      const index = sequence.findIndex((concept) => concept.id === current.id);
      const next = sequence[index + offset];
      return next ? { id: next.id, direction: offset < 0 ? 'back' : 'forward' } : current;
    });
    window.scrollTo(0, 0);
  }, [sequence]);
  const previous = useCallback(() => step(-1), [step]);
  const next = useCallback(() => step(1), [step]);
  const closeReview = useCallback(() => setReview(null), []);
  const isReviewing = Boolean(reviewConcept);
  // The logo and Home always lead to the start of the grid: no review, no filter, no search, the top of the page.
  const goHome = () => { gridScroll.current = 0; setSearchOpen(false); setSection('home'); setReview(null); setGender('all'); setQuery(''); setHeld(null); window.scrollTo(0, 0); };
  // Which empty state the grid shows when it has nothing to list (SR-237).
  const goSection = (id) => { gridScroll.current = 0; setSearchOpen(false); setReview(null); setQuery(''); setGender('all'); setHeld(null); setSection(id); window.scrollTo(0, 0); };
  const goProfiles = () => { gridScroll.current = 0; setSearchOpen(false); setQuery(''); setReview(null); setSection('profiles'); window.scrollTo(0, 0); };
  const isEmpty = !isLoading && total === 0 && visibleAdded.length === 0;
  const emptyKind = section === 'mine' ? 'mine' : held === 'error' ? 'error' : held === 'empty' ? 'first' : query.trim() ? 'search' : 'filter';
  const retry = () => { setHeld(null); setLoading(true); };

  // Back in the grid: the scroll position it was left at, and the triggers measured again (the grid was hidden).
  useLayoutEffect(() => {
    if (isReviewing) return;
    window.scrollTo(0, gridScroll.current);
    ScrollTrigger.refresh();
  }, [isReviewing]);
  useEffect(() => {
    if (!isReviewing) return undefined;
    const onKey = (event) => { if (event.key === 'Escape' && !document.querySelector('[role="dialog"]') && !event.target.closest?.('input, textarea')) closeReview(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isReviewing, closeReview]);

  // New data, a new filter or another column count: the cards enter again. Skeletons do not animate in.
  useScrollReveal(gridRef, '.lua-card:not(.lua-card--loading)', [isLoading, items, columns, section]);

  useScrollLift(mobilebarRef);
  useScrollHide(mobilebarRef, isReviewing || isNavOpen || isSearchOpen);
  const drawer = useExit(isNavOpen, 300);
  const clearButton = useExit(Boolean(query), 100);

  // Search (the navigation item on desktop, the top bar button below 1024, or Mod+K) opens the Search dialog.
  const toggleSearch = () => setSearchOpen(true);
  const [profileRequest, setProfileRequest] = useState(null);
  useEffect(() => {
    const onKey = (event) => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setSearchOpen(true); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  // Add acts on the current tab (Figma comment 85): on Models it opens New model, anywhere else the Add dialog.
  const add = () => { if (section === 'profiles' && profilesTab === 'models' && !isReviewing) setNewModelRequest((n) => n + 1); else setReferenceRequest((n) => n + 1); };

  if (settings) return <Settings section={settings} onBack={() => { setSettings(null); window.scrollTo(0, 0); }} onSignOut={onSignOut} />;

  return (
    <div className="lua-shell motion-navigate-fade">
      <header className="lua-mobilebar motion-scroll-lift motion-scroll-hide" ref={mobilebarRef}>
        <AriaButton aria-label="Open navigation" aria-expanded={isNavOpen} onPress={() => setNavOpen(true)} className={({ isFocusVisible }) => cx('lua-mobilebar-button motion-feedback-press', isFocusVisible && 'effect-focus-neutral')}><IconMenu /></AriaButton>
        <AriaButton aria-label="Lua, home" onPress={goHome} className={({ isFocusVisible }) => cx('lua-mobilebar-logo motion-feedback-press', isFocusVisible && 'effect-focus-neutral')}><LogoSymbol /></AriaButton>
        <span className="lua-mobilebar-spacer" />
        {!isReviewing && <AriaButton aria-label="Search" aria-haspopup="dialog" onPress={() => setSearchOpen(true)} className={({ isFocusVisible }) => cx('lua-mobilebar-button motion-feedback-press', isFocusVisible && 'effect-focus-neutral')}><IconSearch /></AriaButton>}
        <AriaButton aria-label="Notifications" onPress={() => goSection('notifications')} className={({ isFocusVisible }) => cx('lua-mobilebar-button motion-feedback-press', isFocusVisible && 'effect-focus-neutral')}>
          <IconNotifications />
          {hasNotification && <span className="lua-rail-badge motion-enter-pop" />}
        </AriaButton>
        <AccountMenu className="lua-mobilebar-account" placement="bottom end" onSignOut={onSignOut} onSettings={() => { setNavOpen(false); setSettings('account'); window.scrollTo(0, 0); }} />
      </header>
      {drawer.isMounted && <div className={cx('lua-drawer-scrim motion-enter-scrim motion-exit-scrim', drawer.isExiting && 'is-exiting')} data-motion-size="l" onClick={() => setNavOpen(false)} />}
      <nav className={cx('lua-rail', drawer.isMounted && 'motion-enter-sheet motion-exit-sheet', drawer.isExiting && 'is-exiting')} aria-label="Main" data-open={drawer.isMounted || undefined} data-motion-edge="start" data-motion-size="l">
        <AriaButton aria-label="Close navigation" onPress={() => setNavOpen(false)} className={({ isFocusVisible }) => cx('lua-rail-close motion-feedback-press', isFocusVisible && 'effect-focus-neutral')}><IconClose /></AriaButton>
        <Tooltip label="Home" placement="end">
          <AriaButton aria-label="Lua, home" onPress={() => { setNavOpen(false); goHome(); }} className={({ isFocusVisible }) => cx('lua-rail-logo motion-feedback-press', isFocusVisible && 'effect-focus-neutral')}><LogoSymbol /></AriaButton>
        </Tooltip>
        <ul className="lua-rail-list">
          {NAV.map(({ id, label, Icon, isDesktopOnly }) => (
            <li key={id} className={isDesktopOnly ? 'lua-rail-desktop' : undefined}>
              <Tooltip label={label} placement="end">
                <AriaButton
                  aria-label={label}
                  aria-current={id === section && !isReviewing ? 'page' : undefined}
                  aria-haspopup={id === 'search' ? 'dialog' : undefined} aria-keyshortcuts={id === 'search' ? 'Meta+K Control+K' : undefined}
                  onPress={() => { setNavOpen(false); if (id === 'home') goHome(); if (id === 'profiles') goProfiles(); if (id === 'mine' || id === 'notifications') goSection(id); if (id === 'search') toggleSearch(); if (id === 'add') add(); }}
                  className={({ isFocusVisible }) => cx('lua-rail-item motion-feedback-press', isDesktopOnly && 'lua-rail-item--desktop', id === section && !isReviewing && 'is-current', isFocusVisible && 'effect-focus-neutral')}
                >
                  <Icon />
                  <span className="text-label-medium lua-rail-label">{label}</span>
                  {id === 'notifications' && hasNotification && <span className="lua-rail-badge motion-enter-pop" />}
                </AriaButton>
              </Tooltip>
            </li>
          ))}
        </ul>
        <AccountMenu className="lua-rail-account" placement="end bottom" onSignOut={onSignOut} onSettings={() => { setNavOpen(false); setSettings('account'); window.scrollTo(0, 0); }} />
      </nav>

      {isReviewing && (
        <Review
          concept={reviewConcept}
          position={reviewIndex + 1}
          total={sequence.length}
          direction={review.direction}
          isLoading={isReviewLoading}
          preview={review.preview ? image(reviewConcept.image) : null}
          vote={votes[reviewConcept.id] ?? null}
          onVote={(vote) => setVotes((all) => ({ ...all, [reviewConcept.id]: vote }))}
          onBack={closeReview}
          onPrevious={previous}
          onNext={next}
          onToast={setToast}
          onNewModel={() => { gridScroll.current = 0; setReview(null); setSearchOpen(false); setSection('profiles'); setProfilesTab('models'); setNewModelRequest((n) => n + 1); window.scrollTo(0, 0); }}
        />
      )}
      <main className="lua-main" hidden={isReviewing}>
        <header className="lua-topbar" ref={topbarRef}>
          <div className="lua-topbar-trailing">
            {/* The Add button acts on the current tab (Figma comment 85): on Models it opens New model. */}
            {section === 'profiles' && profilesTab === 'models' ? (
              <Tooltip label="New model" placement="top"><Button variant="solid" tone="primary" className="lua-add" onPress={() => setNewModelRequest((n) => n + 1)}><IconPlus /><span className="lua-add-label">Add</span></Button></Tooltip>
            ) : <AddFlow onAddReference={addReference} onImportProfiles={importProfiles} referenceRequest={referenceRequest} demo={state && state.startsWith('add-') ? state.slice(4) : null} />}
          </div>
        </header>

        {section === 'profiles' ? <Profiles tab={profilesTab} onTabChange={setProfilesTab} newModelRequest={newModelRequest} onToast={setToast} onAddProfiles={() => setReferenceRequest((n) => n + 1)} state={profilesState} profileRequest={profileRequest} /> : section === 'notifications' ? <Notifications state={shellState} onRead={() => setNotification(false)} /> : (<>
        <div className="lua-toolbar" data-section={section}>
          {section === 'mine' ? (
            /* Figma 6.1 Mine (Nov 25, 2026): no Added / Upvoted / Commented switch; the count is the heading of the list. */
            <h1 className="text-subtitle-small lua-toolbar-title" role="status">{isLoading ? '\u00a0' : <><AnimatedNumber value={total} />{total === 1 ? ' concept' : ' concepts'}</>}</h1>
          ) : (
          <ToggleButtonGroup aria-label="Collection" selectionMode="single" disallowEmptySelection selectedKeys={[gender]} onSelectionChange={(keys) => setGender([...keys][0] ?? 'all')} className="lua-toggle-group motion-feedback-indicator"><ToggleIndicator />
            {[['all', 'All', 'Show every concept'], ['women', 'Women', 'Show womenswear only'], ['men', 'Men', 'Show menswear only']].map(([id, label, hint]) => (
              <Tooltip key={id} label={hint}>
                <ToggleButton id={id} className={({ isFocusVisible, isSelected }) => cx('lua-toggle text-label-small motion-feedback-hover', isSelected && 'effect-elevation-raised', isFocusVisible && 'effect-focus-neutral')}>{label}</ToggleButton>
              </Tooltip>
            ))}
          </ToggleButtonGroup>
          )}
          <div className="lua-toolbar-trailing">
            {isLoading ? (
              <span className="motion-loop-shimmer" aria-hidden="true"><span className="lua-skeleton lua-skeleton--count" data-motion-part="skeleton" /></span>
            ) : section === 'mine' || (isEmpty && (emptyKind === 'first' || emptyKind === 'error')) ? null : (
              <span className="text-body-medium lua-count" role="status"><AnimatedNumber value={total} />{total === 1 ? ' concept' : ' concepts'}</span>
            )}
            <MenuTrigger>
              <AriaButton aria-label={`Order of concepts: ${SORTS.find(([id]) => id === sort)[1]}`} className={({ isFocusVisible }) => cx('lua-sort text-label-small motion-feedback-hover', isFocusVisible && 'effect-focus-neutral')}>
                <IconSort />
                {SORTS.find(([id]) => id === sort)[1]}
                <span className="lua-chevron motion-feedback-rotate"><IconChevronDown /></span>
              </AriaButton>
              <Popover placement="bottom end" offset={4} className="lua-popover motion-enter-pop motion-exit-pop lua-sort-popover effect-elevation-overlay">
                <Menu aria-label="Order of concepts" className="lua-menu" selectionMode="single" disallowEmptySelection selectedKeys={[sort]} onSelectionChange={(keys) => setSort([...keys][0] ?? 'newest')}>
                  {SORTS.map(([id, label]) => (
                    <MenuItem key={id} id={id} textValue={label} className="lua-menu-item lua-menu-item--check">
                      {({ isSelected }) => (<><span className="text-label-medium lua-menu-label">{label}</span><span className="lua-menu-check motion-feedback-select" data-selected={isSelected || undefined}><span data-motion-part="mark"><IconCheck /></span></span></>)}
                    </MenuItem>
                  ))}
                </Menu>
              </Popover>
            </MenuTrigger>
          </div>
        </div>

        <section className="lua-grid" ref={gridRef} aria-label="Concepts" aria-busy={isLoading}>
          {isEmpty ? (
            emptyKind === 'mine' ? <EmptyState icon={<IconInbox size={24} />} label="Nothing here yet" description="Concepts you add, vote up or comment on show up here." action="Add reference" onAction={() => setReferenceRequest((n) => n + 1)} />
              : emptyKind === 'error' ? <EmptyState icon={<IconAlertTriangle size={24} />} label="We couldn't load concepts" description="Check your connection and try again." action="Try again" onAction={retry} />
              : emptyKind === 'first' ? <EmptyState size="l" icon={<IconInbox size={24} />} label="No concepts yet" description="Add your first reference to see it here." action="Add reference" onAction={() => setReferenceRequest((n) => n + 1)} />
                : emptyKind === 'search' ? <EmptyState icon={<IconSearch size={24} />} label={`No results for "${query.trim()}"`} description="Check the spelling or try another word." action="Clear search" onAction={() => setQuery('')} />
                  : <EmptyState icon={<IconFilter size={24} />} label="No concepts match these filters" description="Change or clear the filters to see more." action="Clear filters" onAction={() => { setHeld(null); setGender('all'); }} />
          ) : (
            layout.map((column, i) => (
              <div className="lua-grid-column" key={i}>
                {/* New concepts sit side by side: one on top of each column, from the first column on. */}
                {!isLoading && visibleAdded.filter((_, k) => k % layout.length === i).map((concept) => (
                  <div className="lua-card-slot motion-enter-item" key={concept.id}>
                    {concept.isGenerating
                      ? <ConceptCardSkeleton concept={concept} label="Generating the tri-view" />
                      : <div className="motion-enter-fade" data-added={concept.id}><ConceptCard concept={concept} onOpen={openReview} /></div>}
                  </div>
                ))}
                {column.map((concept) => (isLoading ? <ConceptCardSkeleton key={concept.id} concept={concept} /> : <ConceptCard key={concept.id} concept={concept} onOpen={openReview} />))}
              </div>
            ))
          )}
        </section>
        </>)}
      </main>
      <SearchDialog isOpen={isSearchOpen} onClose={() => setSearchOpen(false)}
        onConcept={(sample) => { const concept = CONCEPTS.find((c) => c.image === sample.id) || CONCEPTS[0]; setSection('home'); setQuery(''); setGender('all'); setHeld(null); setReview({ id: concept.id, direction: 'forward' }); window.scrollTo(0, 0); }}
        onProfile={(profile) => { gridScroll.current = 0; setReview(null); setSection('profiles'); setProfilesTab('profiles'); setProfileRequest({ name: profile.name, n: Date.now() }); }} />
      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
