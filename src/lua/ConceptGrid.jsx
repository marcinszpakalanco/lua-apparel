import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Button as AriaButton, Input, Link, SearchField, ToggleButton, ToggleButtonGroup, Tooltip, TooltipTrigger } from 'react-aria-components';
import { Button } from '../serenity/Button.jsx';
import { IconHome, IconFollowing, IconUser, IconNotifications, IconPlus, IconSort, IconChevronDown, LogoSymbol } from './icons.jsx';
import { CONCEPTS, image } from './data.js';
import { useScrollReveal } from './useScrollReveal.js';

const cx = (...a) => a.filter(Boolean).join(' ');

const NAV = [
  { id: 'home', label: 'Home', Icon: IconHome },
  { id: 'profiles', label: 'Profiles', Icon: IconFollowing },
  { id: 'mine', label: 'Mine', Icon: IconUser },
  { id: 'notifications', label: 'Notifications', Icon: IconNotifications },
];

// The number of masonry columns follows the width of the grid (5 at 1440, as in Figma).
function useColumns(ref) {
  const [columns, setColumns] = useState(5);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => {
      const w = el.clientWidth;
      setColumns(w >= 1100 ? 5 : w >= 840 ? 4 : w >= 560 ? 3 : 2);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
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
function ConceptCard({ concept }) {
  return (
    <Link className={({ isFocusVisible }) => cx('lua-card', isFocusVisible && 'is-focus-visible')} onPress={() => {}}>
      <span className="lua-card-cover" style={{ aspectRatio: `${concept.width} / ${concept.height}` }}>
        <img src={image(concept.image)} alt="" loading="lazy" decoding="async" />
      </span>
      <span className="text-label-strong-small lua-card-name">{concept.name}</span>
    </Link>
  );
}

// Local ConceptCard, isLoading=true: placeholder in Lua / Fill/Control and a Skeleton in place of the name (Loop/Shimmer).
function ConceptCardSkeleton({ concept }) {
  return (
    <div className="lua-card lua-card--loading motion-loop-shimmer" aria-hidden="true">
      <span className="lua-card-cover" data-motion-part="skeleton" style={{ aspectRatio: `${concept.width} / ${concept.height}` }} />
      <span className="lua-skeleton lua-skeleton--name" data-motion-part="skeleton" />
    </div>
  );
}

export function ConceptGrid({ isLoading: holdLoading = false, onSignOut }) {
  const [isLoading, setLoading] = useState(true);
  const [gender, setGender] = useState('all');
  const [query, setQuery] = useState('');
  const gridRef = useRef(null);
  const columns = useColumns(gridRef);

  // The prototype has no backend: the grid opens through the Loading state (Figma 5.1), then shows the concepts.
  useEffect(() => {
    if (holdLoading) return undefined;
    const timer = window.setTimeout(() => setLoading(false), 900);
    return () => window.clearTimeout(timer);
  }, [holdLoading]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CONCEPTS.filter((c) => (gender === 'all' || c.gender === gender || c.gender === 'unisex') && (!q || c.name.toLowerCase().includes(q)));
  }, [gender, query]);

  const shown = isLoading ? CONCEPTS.slice(0, 15) : items;
  const layout = useMemo(() => distribute(shown, columns), [shown, columns]);

  // New data, a new filter or another column count: the cards enter again. Skeletons do not animate in.
  useScrollReveal(gridRef, '.lua-card:not(.lua-card--loading)', [isLoading, items, columns]);

  return (
    <div className="lua-shell motion-navigate-fade">
      <nav className="lua-rail" aria-label="Main">
        <div className="lua-rail-logo"><LogoSymbol /></div>
        <ul className="lua-rail-list">
          {NAV.map(({ id, label, Icon }) => (
            <li key={id}>
              <TooltipTrigger delay={400}>
                <AriaButton
                  aria-label={label}
                  aria-current={id === 'home' ? 'page' : undefined}
                  className={({ isFocusVisible }) => cx('lua-rail-item motion-feedback-press', id === 'home' && 'is-current', isFocusVisible && 'effect-focus-neutral')}
                >
                  <Icon />
                </AriaButton>
                <Tooltip placement="right" offset={8} className="lua-tooltip text-caption-medium motion-enter-fade">{label}</Tooltip>
              </TooltipTrigger>
            </li>
          ))}
        </ul>
        <TooltipTrigger delay={400}>
          <AriaButton aria-label="Account: sign out" onPress={onSignOut} className={({ isFocusVisible }) => cx('lua-rail-account motion-feedback-press', isFocusVisible && 'effect-focus-neutral')}>
            <IconUser />
          </AriaButton>
          <Tooltip placement="right" offset={8} className="lua-tooltip text-caption-medium motion-enter-fade">Sign out</Tooltip>
        </TooltipTrigger>
      </nav>

      <main className="lua-main">
        <header className="lua-topbar">
          <SearchField aria-label="Search concepts" value={query} onChange={setQuery} className="lua-search">
            <Input placeholder="Search concepts" className={({ isFocusVisible }) => cx('lua-search-input text-body-medium motion-feedback-hover', isFocusVisible && 'effect-focus-neutral')} />
          </SearchField>
          <Button variant="solid" tone="primary" className="lua-add">
            <IconPlus />
            Add
          </Button>
        </header>

        <div className="lua-toolbar">
          <ToggleButtonGroup aria-label="Collection" selectionMode="single" disallowEmptySelection selectedKeys={[gender]} onSelectionChange={(keys) => setGender([...keys][0] ?? 'all')} className="lua-toggle-group">
            {[['all', 'All'], ['women', 'Women'], ['men', 'Men']].map(([id, label]) => (
              <ToggleButton key={id} id={id} className={({ isFocusVisible }) => cx('lua-toggle text-label-small motion-feedback-hover', isFocusVisible && 'effect-focus-neutral')}>{label}</ToggleButton>
            ))}
          </ToggleButtonGroup>
          <div className="lua-toolbar-trailing">
            {isLoading ? (
              <span className="motion-loop-shimmer" aria-hidden="true"><span className="lua-skeleton lua-skeleton--count" data-motion-part="skeleton" /></span>
            ) : (
              <span className="text-body-medium lua-count" role="status">{items.length === 1 ? '1 concept' : `${items.length} concepts`}</span>
            )}
            <AriaButton className={({ isFocusVisible }) => cx('lua-sort text-label-small motion-feedback-hover', isFocusVisible && 'effect-focus-neutral')}>
              <IconSort />
              Newest
              <IconChevronDown />
            </AriaButton>
          </div>
        </div>

        <section className="lua-grid" ref={gridRef} aria-label="Concepts" aria-busy={isLoading}>
          {!isLoading && items.length === 0 ? (
            <p className="text-body-medium lua-empty">No concepts match. Try another search or filter.</p>
          ) : (
            layout.map((column, i) => (
              <div className="lua-grid-column" key={i}>
                {column.map((concept) => (isLoading ? <ConceptCardSkeleton key={concept.id} concept={concept} /> : <ConceptCard key={concept.id} concept={concept} />))}
              </div>
            ))
          )}
        </section>
      </main>
    </div>
  );
}
