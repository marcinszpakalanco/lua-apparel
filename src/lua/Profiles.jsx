import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatedNumber } from './Motion.jsx';
import { ToggleIndicator } from './ToggleIndicator.jsx';
import {
  Button as AriaButton, Dialog, DropZone, FileTrigger, Heading, Input, Label, Link, Menu, MenuItem, MenuTrigger, Modal, ModalOverlay, Popover, Text, TextField, ToggleButton, ToggleButtonGroup,
} from 'react-aria-components';
import { Tooltip } from '../serenity/Tooltip.jsx';
import { Button } from '../serenity/Button.jsx';
import { IconSort, IconChevronDown, IconArrowLeft, IconCheck, IconClose, IconUpload, IconInbox, IconAlertTriangle, IconInstagram, IconTikTok, IconYouTube } from './icons.jsx';
import { useScrollReveal } from './useScrollReveal.js';
import { SAMPLES, image, tint } from './data.js';

const cx = (...a) => a.filter(Boolean).join(' ');
const person = (file) => `${import.meta.env.BASE_URL}people/${file}.jpg`;
const added = (file) => `${import.meta.env.BASE_URL}add/${file}`;
const number = new Intl.NumberFormat('en-US');

// Figma 5.0 Profiles: the first eight are the profiles of the Figma screen; the rest make the list long enough to scroll.
// Full names, never handles (Alan, Nov 24, 2026); the names and the numbers are made up.
const PEOPLE = [
  ['Anna Laurent', 1240, '1.2M'], ['Lea Cohen', 3118, '860K'], ['Taylor Shaw', 2310, '2.4M'], ['Matilda Berg', 3904, '3.1M'],
  ['Nina Tesdal', 4102, '540K'], ['Emma Chambers', 1876, '12.6M'], ['Dana Carlson', 962, '1.8M'], ['Camille Roux', 2745, '410K'],
  ['Sofia Marino', 1420, '96K'], ['Ines Duval', 688, '74K'], ['Clara Jensen', 2054, '310K'], ['Maya Okafor', 3312, '1.1M'],
  ['Julia Novak', 1795, '220K'], ['Hana Kim', 904, '58K'], ['Olivia Brandt', 2630, '640K'], ['Zoe Martins', 4480, '2.9M'],
  ['Elena Rossi', 1166, '132K'], ['Freya Lind', 752, '47K'], ['Nora Haddad', 2987, '905K'], ['Alice Moreau', 3541, '1.4M'],
  ['Ida Holm', 1308, '88K'], ['Mila Petrova', 617, '39K'], ['Rosa Vidal', 2219, '415K'], ['Greta Olsen', 1954, '270K'],
];
export const PROFILES = PEOPLE.map(([name, outfits, followers], i) => ({
  handle: name,
  name,
  outfits,
  followers,
  avatar: `p${i + 1}`,
  images: [0, 1, 2, 3].map((k) => SAMPLES[(i * 5 + k * 7 + (i % 3)) % SAMPLES.length].id),
}));

// Figma 5.2 Models: a render of the person on a plain background, the name and the measurements AI estimated.
const MODELS = [
  { id: 'mia', name: 'Mia', gender: 'women', rows: [['Height', '174 cm'], ['Weight', '58 kg'], ['Bust', '84 cm'], ['Waist', '64 cm'], ['Hips', '90 cm'], ['Inseam', '80 cm']] },
  { id: 'leo', name: 'Leo', gender: 'men', rows: [['Height', '186 cm'], ['Weight', '78 kg'], ['Chest', '100 cm'], ['Waist', '82 cm'], ['Hips', '96 cm'], ['Inseam', '84 cm']] },
];
const AVA = { id: 'ava', name: 'Ava', gender: 'women', rows: [['Height', '168 cm'], ['Weight', '55 kg'], ['Bust', '82 cm'], ['Waist', '62 cm'], ['Hips', '88 cm'], ['Inseam', '77 cm']] };
const line = (model) => model.rows.filter(([term]) => term !== 'Hips').map(([term, value], i) => (i < 2 ? value : `${term} ${value}`)).join(' · ');
const SAMPLE_PHOTOS = [{ id: 'outfit-1', name: 'outfit-1.jpg', src: added('outfit-1.jpg') }, { id: 'winter-walk', name: 'winter-walk.jpg', src: added('winter-walk.jpg') }];

// The sort button and its menu, as on the concept grid (Figma 2.7).
const SORTS = [['newest', 'Newest'], ['top', 'Top rated'], ['oldest', 'Oldest']];
const order = (list, sort, top) => (sort === 'oldest' ? [...list].reverse() : sort === 'top' ? [...list].sort(top) : list);
function Sort({ label, value, onChange }) {
  return (
    <MenuTrigger>
      <AriaButton aria-label={`${label}: ${SORTS.find(([id]) => id === value)[1]}`} className={({ isFocusVisible }) => cx('lua-sort text-label-small motion-feedback-hover', isFocusVisible && 'effect-focus-neutral')}>
        <IconSort />
        {SORTS.find(([id]) => id === value)[1]}
        <span className="lua-chevron motion-feedback-rotate"><IconChevronDown /></span>
      </AriaButton>
      <Popover placement="bottom end" offset={4} className="lua-popover motion-enter-pop motion-exit-pop lua-sort-popover effect-elevation-overlay">
        <Menu aria-label={label} className="lua-menu" selectionMode="single" disallowEmptySelection selectedKeys={[value]} onSelectionChange={(keys) => onChange([...keys][0] ?? 'newest')}>
          {SORTS.map(([id, text]) => (
            <MenuItem key={id} id={id} textValue={text} className="lua-menu-item lua-menu-item--check">
              {({ isSelected }) => (<><span className="text-label-medium lua-menu-label">{text}</span><span className="lua-menu-check motion-feedback-select" data-selected={isSelected || undefined}><span data-motion-part="mark"><IconCheck /></span></span></>)}
            </MenuItem>
          ))}
        </Menu>
      </Popover>
    </MenuTrigger>
  );
}

// Serenity EmptyState, as on the concept grid (Figma 5.9, 5.11, 5.12).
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

// The concepts of a profile or of a model: the cards of the grid, in plain CSS columns (they open nothing in the prototype).
function Outfits({ concepts }) {
  const ref = useRef(null);
  useScrollReveal(ref, '.lua-card', [concepts]);
  return (
    <section className="lua-detail-grid" aria-label="Outfits" ref={ref}>
      {concepts.map((concept) => (
        <Link key={concept.id} className={({ isFocusVisible }) => cx('lua-card lua-detail-card', isFocusVisible && 'is-focus-visible')}>
          <span className={cx('lua-card-cover', tint(concept.id))} style={{ aspectRatio: `${concept.width} / ${concept.height}` }}><img src={image(concept.id)} alt="" loading="lazy" decoding="async" /></span>
          <span className="text-label-strong-small lua-card-name">{concept.name}</span>
        </Link>
      ))}
    </section>
  );
}

function Back({ label, onPress }) {
  return (
    <div className="lua-detail-back">
      <Tooltip label={label} placement="bottom">
        <AriaButton aria-label={label} onPress={onPress} className={({ isFocusVisible }) => cx('lua-icon-button lua-icon-button--m motion-feedback-press', isFocusVisible && 'effect-focus-neutral')}><IconArrowLeft /></AriaButton>
      </Tooltip>
    </div>
  );
}

// Figma 5.1 Profile: the person's photo, handle and meta, then their outfits.
function ProfilePage({ profile, onBack }) {
  const [gender, setGender] = useState('all');
  const [sort, setSort] = useState('newest');
  const concepts = useMemo(() => order(SAMPLES.filter((c) => gender === 'all' || c.gender === gender), sort, (a, b) => a.name.localeCompare(b.name)), [gender, sort]);
  return (
    <>
    {/* outside the animated block, so it can sit over the top bar on desktop */}
    <Back label="Back to profiles" onPress={onBack} />
    <div className="lua-detail motion-enter-fade">
      <header className="lua-detail-header lua-detail-header--profile">
        <img className="lua-detail-avatar" src={person(profile.avatar)} alt="" />
        <div className="lua-detail-text">
          <h1 className="text-title-small lua-detail-title">{profile.name}</h1>
          <p className="text-body-medium lua-detail-meta">{number.format(profile.outfits)} outfits · Imported Nov 20, 2026</p>
        </div>
        {/* Links to the person's social profiles with the follower counts, refreshed monthly (Alan, Nov 24, 2026). */}
        <ul className="lua-socials text-body-medium">
          {[['Instagram', IconInstagram, profile.followers], ['TikTok', IconTikTok, '840K'], ['YouTube', IconYouTube, '310K']].map(([network, Icon, count]) => (
            <li key={network}><a className="lua-social" href="#" onClick={(event) => event.preventDefault()} aria-label={`${network}, ${count} followers`}><Icon /><span>{count} followers</span></a></li>
          ))}
          <li className="lua-socials-updated">Updated Nov 1, 2026</li>
        </ul>
      </header>
      <div className="lua-toolbar">
        <ToggleButtonGroup aria-label="Collection" selectionMode="single" disallowEmptySelection selectedKeys={[gender]} onSelectionChange={(keys) => setGender([...keys][0] ?? 'all')} className="lua-toggle-group motion-feedback-indicator"><ToggleIndicator />
          {[['all', 'All'], ['women', 'Women'], ['men', 'Men']].map(([id, label]) => (
            <ToggleButton key={id} id={id} className={({ isFocusVisible, isSelected }) => cx('lua-toggle text-label-small motion-feedback-hover', isSelected && 'effect-elevation-raised', isFocusVisible && 'effect-focus-neutral')}>{label}</ToggleButton>
          ))}
        </ToggleButtonGroup>
        <div className="lua-toolbar-trailing"><Sort label="Order of outfits" value={sort} onChange={setSort} /></div>
      </div>
      <Outfits concepts={concepts} />
    </div>
    </>
  );
}

// Figma 5.3 Model: the render, the measurements AI estimated, the reference photos, then the outfits on this model.
function ModelPage({ model, onBack }) {
  const [sort, setSort] = useState('newest');
  const concepts = useMemo(() => order(SAMPLES.filter((c) => c.gender === model.gender).slice(0, 18), sort, (a, b) => a.name.localeCompare(b.name)), [model.gender, sort]);
  return (
    <>
    <Back label="Back to models" onPress={onBack} />
    <div className="lua-detail motion-enter-fade">
      <header className="lua-detail-header lua-detail-header--profile">
        <span className="lua-detail-avatar lua-detail-avatar--render" style={{ backgroundImage: `url(${person(`model-${model.id}`)})` }} />
        <div className="lua-detail-text">
          <h1 className="text-title-small lua-detail-title">{model.name}</h1>
          <p className="text-body-medium lua-detail-meta">Model · Created Nov 20, 2026 · 2 reference photos</p>
        </div>
      </header>
      <div className="lua-model-body">
        <img className="lua-model-render lua-model-render--large" src={person(`model-${model.id}`)} alt={`Render of ${model.name}`} />
        <div className="lua-model-details">
          <section className="lua-details-group lua-model-group">
            <h2 className="text-subtitle-small lua-details-title">Measurements</h2>
            <dl className="lua-description-list">
              {model.rows.map(([term, value]) => <div className="lua-description-item text-body-medium" key={term}><dt>{term}</dt><dd>{value}</dd></div>)}
            </dl>
            <p className="text-body-small lua-comment-note">Estimated by AI from the reference photos.</p>
          </section>
          <section className="lua-details-group lua-model-group">
            <h2 className="text-subtitle-small lua-details-title">Reference photos</h2>
            <div className="lua-model-photos">
              <img src={added('outfit-1.jpg')} alt="Reference photo 1" style={{ width: 96 }} />
              <img src={added('winter-walk.jpg')} alt="Reference photo 2" style={{ width: 180 }} />
            </div>
          </section>
        </div>
      </div>
      <div className="lua-toolbar">
        <h2 className="text-subtitle-small lua-details-title">Outfits on {model.name}</h2>
        <div className="lua-toolbar-trailing">
          <span className="text-body-medium lua-count"><AnimatedNumber value={concepts.length} /> outfits</span>
          <Sort label="Order of outfits" value={sort} onChange={setSort} />
        </div>
      </div>
      <Outfits concepts={concepts} />
    </div>
    </>
  );
}

// Figma 5.4 New model and 5.5 Photos chosen: a name and the reference photos of one person.
function NewModel({ isOpen, onClose, onCreate, demo }) {
  const [name, setName] = useState('');
  const [photos, setPhotos] = useState([]);
  useEffect(() => {
    if (!isOpen) return undefined;
    setName(''); setPhotos([]);
    if (!demo) return undefined;
    const timer = window.setTimeout(() => { setName('Ava'); setPhotos(SAMPLE_PHOTOS); }, 900);
    return () => window.clearTimeout(timer);
  }, [isOpen, demo]);
  const take = (list) => setPhotos((all) => [...all, ...[...list].filter((file) => file.type.startsWith('image/')).map((file, i) => ({ id: `${Date.now()}-${i}`, name: file.name, src: URL.createObjectURL(file) }))]);
  const canCreate = name.trim() && photos.length > 0;
  return (
    <ModalOverlay isOpen={isOpen} onOpenChange={(open) => { if (!open) onClose(); }} isDismissable className="lua-scrim motion-enter-scrim motion-exit-scrim">
      <Modal className="lua-modal effect-elevation-dialog motion-enter-dialog motion-exit-dialog">
        <Dialog className="lua-dialog">
          <div className="lua-dialog-header">
            <Heading slot="title" className="text-subtitle-small lua-dialog-title">New model</Heading>
            <Tooltip label="Close">
              <AriaButton aria-label="Close" onPress={onClose} className={({ isFocusVisible }) => cx('lua-icon-button lua-dialog-close motion-feedback-press', isFocusVisible && 'effect-focus-neutral')}><IconClose /></AriaButton>
            </Tooltip>
          </div>
          <div className="lua-dialog-content">
            <TextField value={name} onChange={setName} className="lua-field">
              <Label className="text-label-strong-small lua-field-label">Name</Label>
              <Input placeholder="For example, Ava" className={({ isFocusVisible, isFocused }) => cx('lua-input text-body-medium effect-field-default', (isFocusVisible || isFocused) && 'effect-focus-neutral')} />
            </TextField>
            <DropZone
              getDropOperation={() => 'copy'}
              onDrop={async (event) => { const dropped = await Promise.all(event.items.filter((entry) => entry.kind === 'file').map((entry) => entry.getFile())); take(dropped); }}
              className={({ isDropTarget, isFocusVisible }) => cx('lua-dropzone motion-feedback-hover', photos.length > 0 && 'has-files', isDropTarget && 'is-drop-target', isFocusVisible && 'effect-focus-neutral')}
            >
              <span className="lua-dropzone-icon"><IconUpload /></span>
              <div className="lua-dropzone-text">
                <Text slot="label" className="text-label-strong-medium lua-dropzone-label">Drag reference photos here</Text>
                <span className="text-body-medium lua-dropzone-description">Full-body photos work best. JPG, PNG or WebP, up to 20 MB each</span>
              </div>
              <FileTrigger allowsMultiple acceptedFileTypes={['image/jpeg', 'image/png', 'image/webp']} onSelect={(list) => list && take(list)}>
                <Button variant="outlined" tone="secondary" isSquare className="lua-button-s">Choose images</Button>
              </FileTrigger>
            </DropZone>
            {photos.length > 0 && (
              <div className="lua-tiles">
                {photos.map((photo) => <span className="lua-tile is-pending" key={photo.id}><img src={photo.src} alt={photo.name} /></span>)}
              </div>
            )}
          </div>
          <div className="lua-dialog-buttons">
            <Button variant="outlined" tone="secondary" isSquare onPress={onClose}>Cancel</Button>
            <Button variant="solid" tone="primary" isSquare isDisabled={!canCreate} onPress={() => { onCreate(name.trim()); onClose(); }}>Create model</Button>
          </div>
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}

// Figma 5.0 to 5.13: the Profiles page of the navigation. One switch, Profiles or Models, each with the number of its items.
// state holds one of: 'profiles-empty', 'profiles-loading', 'profiles-error', 'models-empty', 'model-failed', 'profile', 'model', 'models-new'.
export function Profiles({ tab, onTabChange, newModelRequest = 0, onToast, onAddProfiles, state = null, profileRequest = null }) {
  const [held, setHeld] = useState(state);
  const [detail, setDetail] = useState(state === 'profile' ? { profile: PROFILES[0] } : state === 'model' ? { model: MODELS[0] } : null);
  const [models, setModels] = useState(state === 'models-empty' ? [] : state === 'model-failed' ? [{ ...AVA, isCreating: true, hasFailed: true }, ...MODELS] : MODELS);
  const [isNewOpen, setNewOpen] = useState(state === 'models-new');
  const [isLoading, setLoading] = useState(state === 'profiles-loading' || !state);
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), []);
  const later = (fn, ms) => { timers.current.push(window.setTimeout(fn, ms)); };
  // The prototype loads nothing: the list opens through its loading state (Figma 5.10) for a moment.
  useEffect(() => { if (state === 'profiles-loading' || !isLoading) return undefined; const timer = window.setTimeout(() => setLoading(false), 700); return () => window.clearTimeout(timer); }, [state, isLoading]);
  useEffect(() => { if (newModelRequest > 0) setNewOpen(true); }, [newModelRequest]);
  const [sort, setSort] = useState('newest');
  const listRef = useRef(null);
  useScrollReveal(listRef, '.lua-card', [tab, isLoading, held, models, sort, detail]);

  // Figma 5.6 Creating model, then 5.7 Model created. Nothing is generated: after a few seconds the placeholder becomes a sample model.
  const finish = (id, name) => {
    setModels((all) => all.map((model) => (model.id === id ? { ...model, isCreating: false, hasFailed: false } : model)));
    onToast({ id: `${id}-created`, tone: 'success', label: `${name} created`, timeout: 8000, action: { label: 'View', hint: `Open ${name}`, onPress: () => { onToast(null); setDetail({ model: { ...AVA, name } }); window.scrollTo(0, 0); } } });
  };
  const create = (name) => {
    const id = 'ava';
    setHeld(null);
    setModels((all) => [{ ...AVA, id, name, isCreating: true }, ...all.filter((model) => model.id !== id)]);
    onToast({ id: `${id}-creating-${Date.now()}`, tone: 'neutral', label: `Creating ${name}`, description: 'This takes about a minute.' });
    later(() => finish(id, name), 5000);
  };
  // Figma 5.13 Model creation failed, held: the placeholder stays and a danger toast offers to try again.
  useEffect(() => {
    if (state !== 'model-failed') return;
    onToast({ id: 'model-failed', tone: 'danger', label: "We couldn't create Ava", description: "The reference photos didn't show the whole body.", action: { label: 'Try again', hint: 'Create the model again', onPress: () => create('Ava') } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const open = (next) => { setDetail(next); window.scrollTo(0, 0); };
  // A profile chosen in Search opens its page.
  useEffect(() => { if (!profileRequest) return; const profile = PROFILES.find((p) => p.name === profileRequest.name); if (profile) { setDetail({ profile }); window.scrollTo(0, 0); } }, [profileRequest]);
  if (detail && detail.profile) return <ProfilePage profile={detail.profile} onBack={() => open(null)} />;
  if (detail && detail.model) return <ModelPage model={detail.model} onBack={() => open(null)} />;

  const profiles = held === 'profiles-empty' || held === 'profiles-error' ? [] : order(PROFILES, sort, (a, b) => b.outfits - a.outfits);
  const shownModels = order(models, sort, () => 0);
  return (
    <>
      <div className="lua-toolbar">
        <ToggleButtonGroup aria-label="Profiles or models" selectionMode="single" disallowEmptySelection selectedKeys={[tab]} onSelectionChange={(keys) => onTabChange([...keys][0] ?? 'profiles')} className="lua-toggle-group motion-feedback-indicator"><ToggleIndicator />
          {[['profiles', 'Profiles', profiles.length], ['models', 'Models', models.length]].map(([id, label, count]) => (
            <ToggleButton key={id} id={id} aria-label={`${label}, ${count}`} className={({ isFocusVisible, isSelected }) => cx('lua-toggle lua-toggle--count text-label-small motion-feedback-hover', isSelected && 'effect-elevation-raised', isFocusVisible && 'effect-focus-neutral')}>
              {label}
              <span className="lua-toggle-badge text-caption-small" aria-hidden="true">{count}</span>
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
        <div className="lua-toolbar-trailing"><Sort label={tab === 'profiles' ? 'Order of profiles' : 'Order of models'} value={sort} onChange={setSort} /></div>
      </div>
      <div ref={listRef}>

      {tab === 'profiles' ? (
        held === 'profiles-error' ? <section className="lua-grid"><EmptyState icon={<IconAlertTriangle size={24} />} label="We couldn't load profiles" description="Check your connection and try again." action="Try again" onAction={() => { setHeld(null); setLoading(true); }} /></section>
          : held === 'profiles-empty' ? <section className="lua-grid"><EmptyState size="l" icon={<IconInbox size={24} />} label="No profiles yet" description="Paste Instagram profile links to import every outfit." action="Add profiles" onAction={onAddProfiles} /></section>
            : (
              <section className="lua-profiles" aria-label="Profiles" aria-busy={isLoading} key="profiles">
                {isLoading ? Array.from({ length: 8 }, (_, i) => (
                  <div className="lua-profile motion-loop-shimmer" aria-hidden="true" key={i}>
                    <div className="lua-profile-collage">{[0, 1, 2, 3].map((k) => <span className="lua-profile-cell" data-motion-part="skeleton" key={k} />)}</div>
                    <div className="lua-profile-identity"><span className="lua-profile-avatar" data-motion-part="skeleton" /><div className="lua-profile-text"><span className="lua-skeleton lua-skeleton--handle" data-motion-part="skeleton" /><span className="lua-skeleton lua-skeleton--outfits" data-motion-part="skeleton" /></div></div>
                  </div>
                )) : profiles.map((profile) => (
                  <Link className={({ isFocusVisible }) => cx('lua-profile lua-card', isFocusVisible && 'is-focus-visible')} key={profile.handle} onPress={() => open({ profile })}>
                    <span className="lua-card-cover lua-profile-cover">
                      <span className="lua-profile-collage">{profile.images.map((id, k) => <span key={k} className={cx('lua-profile-cell', tint(id))}><img src={image(id)} alt="" loading="lazy" decoding="async" /></span>)}</span>
                    </span>
                    <span className="lua-profile-identity">
                      <img className="lua-profile-avatar" src={person(profile.avatar)} alt="" loading="lazy" decoding="async" />
                      <span className="lua-profile-text">
                        <span className="text-label-strong-small lua-profile-handle">{profile.name}</span>
                        <span className="text-body-medium lua-profile-outfits">{number.format(profile.outfits)} outfits · {profile.followers} followers</span>
                      </span>
                    </span>
                  </Link>
                ))}
              </section>
            )
      ) : models.length === 0 ? (
        <section className="lua-grid"><EmptyState size="l" icon={<IconInbox size={24} />} label="No models yet" description="Create a model from reference photos to see outfits on a real body." action="New model" onAction={() => setNewOpen(true)} /></section>
      ) : (
        <section className="lua-models" aria-label="Models" key="models">
          {shownModels.map((model) => (model.isCreating ? (
            <div className="lua-model motion-enter-item" key={model.id} role="status" aria-label={model.hasFailed ? `${model.name} was not created` : `Creating ${model.name}`}>
              <span className={cx('lua-model-render lua-model-render--placeholder', !model.hasFailed && 'motion-loop-shimmer')} data-motion-part="skeleton" />
              <div className="lua-model-text">
                <span className="text-label-strong-small lua-model-name">{model.name}</span>
                {model.hasFailed ? <span className="text-body-medium lua-model-measurements">Couldn't create this model</span> : (
                  <span className="lua-model-progress"><span className="lua-model-progress-labels text-body-medium"><span>Creating model</span><span>About a minute</span></span><span className="lua-model-progress-track"><span className="lua-model-progress-bar" /></span></span>
                )}
              </div>
            </div>
          ) : (
            <Link className={({ isFocusVisible }) => cx('lua-model lua-card', isFocusVisible && 'is-focus-visible')} key={model.id} onPress={() => open({ model })}>
              <span className="lua-card-cover lua-model-cover"><img className="lua-model-render" src={person(`model-${model.id}`)} alt={`Render of ${model.name}`} loading="lazy" decoding="async" /></span>
              <span className="lua-model-text">
                <span className="text-label-strong-small lua-model-name">{model.name}</span>
                <span className="text-body-medium lua-model-measurements">{line(model)}</span>
              </span>
            </Link>
          )))}
        </section>
      )}
      </div>
      <NewModel isOpen={isNewOpen} onClose={() => setNewOpen(false)} onCreate={create} demo={state === 'models-new'} />
    </>
  );
}
