import React, { useEffect, useRef, useState } from 'react';
import { AnimatedLabel, useExit, useScrollLift } from './Motion.jsx';
import { ToggleIndicator } from './ToggleIndicator.jsx';
import {
  Button as AriaButton, Dialog, Heading, Input, Menu, MenuItem, MenuTrigger, Modal, ModalOverlay, Popover, TextArea, TextField, ToggleButton, ToggleButtonGroup,
} from 'react-aria-components';
import { Tooltip } from '../serenity/Tooltip.jsx';
import { ProgressBarCircle } from '../serenity/ProgressBarCircle.jsx';
import { IconCheck, IconChevronDown } from './icons.jsx';
import { IconArrowLeft, IconArrowUp, IconChevronLeft, IconChevronRight, IconClose, IconPlus, IconSparkles, IconUser } from './icons.jsx';
import { image } from './data.js';

const cx = (...a) => a.filter(Boolean).join(' ');
const asset = (name) => `${import.meta.env.BASE_URL}review/${name}.jpg`;
const focusRing = ({ isFocusVisible }) => isFocusVisible && 'effect-focus-neutral';

// Sample details (Figma 4.0). Every concept shows the same details in the prototype.
const DETAILS = [
  ['Production', [['Human hours', '3.5 h'], ['Cut pieces', '9'], ['Assembly guide', '12 steps']]],
  ['Cost', [['Materials', '$38'], ['Fully loaded', '$74'], ['Suggested price', '$189']]],
  ['Fabrics', [['Main fabric', 'Linen, 190 g/m²'], ['Fabric length', '2.4 m at 150 cm'], ['Oil-based', 'None']]],
  ['Fit', [['Best for', 'Women, 25 to 45'], ['Sizes', 'XS, S, M, L']]],
];
// History (Figma 4.0): when and what changed, newest first. It replaced the version switch.
const HISTORY = [
  ['Fabric changed to natural linen', '2:14pm Nov 16, 2026 · From feedback in AI Copilot: “Try it in natural linen”'],
  ['Sleeves shortened', '11:02am Nov 15, 2026 · From feedback in AI Copilot: “Make the sleeves shorter”'],
  ['Concept created from the reference', '4:37pm Nov 14, 2026 · Tri-view generated from instagram.com/p/DCx4mQ2tL9a'],
];
// More details (Figma 4.12 to 4.15): long values show a summary in the row; the row opens the full content in a Dialog.
const MORE = [
  { id: 'assembly', title: 'Assembly guide', summary: '12 steps', note: '12 steps · 3 h 30 min in total',
    rows: [['1. Cut the panels', null, '25 min'], ['2. Stay-stitch the neckline', null, '10 min'], ['3. Sew the shoulder seams', null, '15 min'], ['4. Attach the neck facing', null, '20 min'], ['5. Sew the sleeves', null, '15 min'], ['6. Set in the sleeves', null, '30 min'], ['7. Sew the side seams', null, '20 min'], ['8. Hem the sleeves', null, '15 min'], ['9. Make the belt', null, '15 min'], ['10. Attach the belt loops', null, '10 min'], ['11. Hem the dress', null, '20 min'], ['12. Press and finish', null, '15 min']] },
  { id: 'manufacturers', title: 'Manufacturers', summary: '3, from 50 pieces',
    rows: [['Atelier Norte', 'Porto, Portugal · lead time 4 weeks', 'from 50 pieces'], ['Lino Works', 'Vilnius, Lithuania · lead time 5 weeks', 'from 100 pieces'], ['Sete Fios', 'Guimarães, Portugal · lead time 6 weeks', 'from 200 pieces']] },
  { id: 'bom', title: 'Bill of materials', summary: '9 items',
    rows: [['Linen, 190 g/m²', '2.4 m', '$26'], ['Cotton thread', '120 m', '$2'], ['Cotton interfacing', '0.2 m', '$1'], ['Linen tape', '0.3 m', '$1'], ['Care label', '1 piece', '$1'], ['Size label', '1 piece', '$1'], ['Hang tag', '1 piece', '$2'], ['Garment bag', '1 piece', '$3'], ['Carton share', '1 piece', '$1']] },
  { id: 'materials', title: 'Materials and sources', summary: '5, 1 oil-based',
    rows: [['Linen, 190 g/m²', 'Main fabric · 2.4 m · mill in Lithuania', 'Natural'], ['Cotton thread', 'Seams and hems · 120 m', 'Natural'], ['Cotton interfacing', 'Neck facing · 0.2 m', 'Natural'], ['Linen tape', 'Belt loops · 0.3 m', 'Natural'], ['Polyester care label', '1 piece · replace with a cotton label', 'Oil-based']] },
];
// Comments from other people (Figma 4.10): anonymous for everyone but the admin; newest first.
const COMMENTS = [
  ['The belt looks too long in the side view.', '10:40am', 'v3-side'],
  ['Natural linen works. Could we see it in a darker tone?', '10:02am'],
  ['Love the wrap, but the sleeves still read a bit boxy.', '9:14am', 'v3-front'],
];
const VOTES = [['down', '👎', 'Vote down'], ['meh', '😐', 'Vote meh'], ['up', '👍', 'Vote up']];
const PHOTOS = ['photo-1', 'photo-2', 'photo-3'];
const SOURCE = 'instagram.com/p/DCx4mQ2tL9a';
const MESSAGES = [
  { from: 'me', text: 'Make the sleeves shorter' },
  { from: 'ai', text: 'Updated to v2: shorter sleeves.' },
  { from: 'me', text: 'Try it in natural linen' },
  { from: 'ai', text: 'Updated to v3: natural linen.' },
];

function Segmented({ label, value, onChange, options }) {
  return (
    <ToggleButtonGroup aria-label={label} selectionMode="single" disallowEmptySelection selectedKeys={[value]} onSelectionChange={(keys) => onChange([...keys][0] ?? value)} className="lua-toggle-group motion-feedback-indicator"><ToggleIndicator />
      {options.map(([id, text, hint]) => (
        <Tooltip key={id} label={hint}>
          <ToggleButton id={id} className={(state) => cx('lua-toggle text-label-small motion-feedback-hover', state.isSelected && 'effect-elevation-raised', focusRing(state))}>{text}</ToggleButton>
        </Tooltip>
      ))}
    </ToggleButtonGroup>
  );
}

function IconButton({ label, keys, shortcut, placement = 'bottom', className, children, ...props }) {
  return (
    <Tooltip label={label} keys={keys} placement={placement}>
      <AriaButton aria-label={label} aria-keyshortcuts={shortcut} {...props} className={(state) => cx('lua-icon-button lua-icon-button--m motion-feedback-press', className, focusRing(state))}>
        {children}
      </AriaButton>
    </Tooltip>
  );
}

// 7.6 Reference photos: one large photo, thumbnails of the other photos of the post.
function ReferencePhotos({ isOpen, onClose }) {
  const [index, setIndex] = useState(0);
  return (
    <ModalOverlay isOpen={isOpen} onOpenChange={(open) => { if (!open) { onClose(); setIndex(0); } }} isDismissable className="lua-scrim motion-enter-scrim motion-exit-scrim">
      <Modal className="lua-modal lua-modal--l effect-elevation-dialog motion-enter-dialog motion-exit-dialog">
        <Dialog className="lua-dialog lua-dialog--photos">
          <Heading slot="title" className="text-subtitle-small lua-dialog-title">Reference</Heading>
          <span className="lua-dialog-corner">
            <Tooltip label="Close">
              <AriaButton aria-label="Close" onPress={onClose} className={(state) => cx('lua-icon-button motion-feedback-press', focusRing(state))}><IconClose /></AriaButton>
            </Tooltip>
          </span>
          <div className="lua-gallery">
            <img key={index} className="lua-gallery-photo motion-enter-fade" src={asset(PHOTOS[index])} alt={`Reference photo ${index + 1} of ${PHOTOS.length}`} />
            <div className="lua-gallery-thumbnails">
              {PHOTOS.map((photo, i) => (
                <Tooltip key={photo} label={`Show photo ${i + 1}`}>
                  <AriaButton aria-label={`Photo ${i + 1}`} aria-current={i === index ? 'true' : undefined} onPress={() => setIndex(i)} className={(state) => cx('lua-gallery-thumbnail motion-feedback-press', i === index && 'is-current', focusRing(state))}>
                    <img src={asset(photo)} alt="" />
                  </AriaButton>
                </Tooltip>
              ))}
            </div>
            <p className="text-body-medium lua-gallery-caption">{index + 1} of {PHOTOS.length} · {SOURCE}</p>
          </div>
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}

// 7.15 to 7.17: the full content of one long value, in the narrowest Modal.
function DetailDialog({ detail, onClose }) {
  return (
    <ModalOverlay isOpen={!!detail} onOpenChange={(open) => { if (!open) onClose(); }} isDismissable className="lua-scrim motion-enter-scrim motion-exit-scrim">
      <Modal className="lua-modal lua-modal--s effect-elevation-dialog motion-enter-dialog motion-exit-dialog">
        {detail && (
          <Dialog className="lua-dialog lua-dialog--photos">
            <Heading slot="title" className="text-subtitle-small lua-dialog-title">{detail.title}</Heading>
            <span className="lua-dialog-corner">
              <Tooltip label="Close">
                <AriaButton aria-label="Close" onPress={onClose} className={(state) => cx('lua-icon-button motion-feedback-press', focusRing(state))}><IconClose /></AriaButton>
              </Tooltip>
            </span>
            {detail.note && <p className="text-body-medium lua-more-note">{detail.note}</p>}
            <ul className="lua-more-list">
              {detail.rows.map(([label, description, value]) => (
                <li className="lua-more-row" key={label}>
                  <span className="lua-more-text">
                    <span className="text-body-large lua-history-change">{label}</span>
                    {description && <span className="text-body-medium lua-history-context">{description}</span>}
                  </span>
                  <span className="text-body-large lua-more-value">{value}</span>
                </li>
              ))}
            </ul>
          </Dialog>
        )}
      </Modal>
    </ModalOverlay>
  );
}

// 7.12 Comments: a field with the send button inside (it shows once there is text), the note under it, then the comments.
function Comments() {
  const [comments, setComments] = useState(COMMENTS);
  const [draft, setDraft] = useState('');
  const send = () => { const text = draft.trim(); if (!text) return; setComments((all) => [[text, 'Just now'], ...all]); setDraft(''); };
  return (
    <section className="lua-history lua-comments">
      <Heading level={2} className="text-subtitle-small lua-details-title">Comments</Heading>
      <form className="lua-comment-form" onSubmit={(event) => { event.preventDefault(); send(); }}>
        <TextField aria-label="Add a comment" value={draft} onChange={setDraft} className="lua-comment-field">
          <TextArea placeholder="Add a comment" rows={2} className={(state) => cx('lua-comment-input text-body-medium', focusRing(state))} />
          {draft.trim() && (
            <Tooltip label="Send comment">
              <AriaButton type="submit" aria-label="Send comment" className={(state) => cx('lua-composer-send lua-comment-send motion-enter-pop motion-feedback-press', focusRing(state))}><IconArrowUp /></AriaButton>
            </Tooltip>
          )}
        </TextField>
      </form>
      <p className="text-body-small lua-comment-note">Comments are anonymous. Only the admin sees who wrote them.</p>
      <ul className="lua-history-list">
        {comments.map(([text, time, photo], i) => (
          <li className={cx('lua-comment', i === 0 && comments.length > COMMENTS.length && 'motion-enter-fade')} key={text + time}>
            <span className="lua-comment-avatar" aria-hidden="true"><IconUser /></span>
            <span className="lua-more-text">
              <span className="lua-comment-head"><span className="text-body-large lua-history-change">Anonymous</span><span className="text-body-small lua-history-context">{time}</span></span>
              <span className="text-body-medium lua-history-context">{text}</span>
              {photo && <img className="lua-comment-photo" src={`${import.meta.env.BASE_URL}review/${photo}.jpg`} alt="Photo attached to the comment" loading="lazy" decoding="async" />}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

// 7.1 AI Copilot: a Pane in the page colour with a subtle stroke. Feedback as text; the reply is canned in the prototype.
function Copilot({ onClose, isExiting = false }) {
  const [messages, setMessages] = useState(MESSAGES);
  const [draft, setDraft] = useState('');
  const list = useRef(null);
  const timer = useRef(null);
  useEffect(() => { if (list.current) list.current.scrollTop = list.current.scrollHeight; }, [messages]);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setMessages((all) => [...all, { from: 'me', text }]);
    setDraft('');
    // Enter/Stream: the reply arrives word by word, with a caret while it is busy.
    const words = 'Got it. The next version will show up here when it is ready.'.split(' ');
    const more = (count) => {
      setMessages((all) => [...all.filter((m) => !m.isStreaming), { from: 'ai', text: words.slice(0, count).join(' '), words: words.slice(0, count), isStreaming: count < words.length, isStreamed: true }]);
      if (count < words.length) timer.current = window.setTimeout(() => more(count + 1), 70);
    };
    timer.current = window.setTimeout(() => more(1), 1200);
  };
  return (
    <aside className={cx('lua-pane motion-enter-sheet motion-exit-sheet', isExiting && 'is-exiting')} data-motion-edge="end" aria-label="AI Copilot">
      <div className="lua-pane-header">
        <Heading level={2} className="text-label-strong-small lua-pane-title">AI Copilot</Heading>
        <IconButton label="Close AI Copilot" onPress={onClose}><IconClose /></IconButton>
      </div>
      <div className="lua-messages" ref={list} role="log" aria-label="Conversation">
        {messages.map((message, i) => (
          <div key={i} className={cx('lua-message-row', message.from === 'me' && 'is-mine')}>
            {message.isStreamed
              ? <p className="lua-message text-body-large motion-enter-stream" aria-busy={message.isStreaming ? 'true' : undefined}>{message.words.map((word, k) => <span data-motion-part="chunk" key={k}>{k > 0 ? ' ' : ''}{word}</span>)}<span className="lua-caret" data-motion-part="caret" aria-hidden="true" /></p>
              : <p className={cx('lua-message text-body-large', i >= MESSAGES.length && 'motion-enter-fade')}>{message.text}</p>}
          </div>
        ))}
      </div>
      <form className="lua-composer" onSubmit={(event) => { event.preventDefault(); send(); }}>
        <IconButton label="Attach an image" placement="top" className="lua-icon-button--s lua-composer-attach"><IconPlus /></IconButton>
        <TextField aria-label="Feedback" value={draft} onChange={setDraft} className="lua-composer-field">
          <Input placeholder="Give feedback" className="lua-composer-input text-body-large" />
          {draft.trim() && (
            <Tooltip label="Send feedback" keys={['↵']}>
              <AriaButton type="submit" aria-label="Send feedback" className={(state) => cx('lua-composer-send motion-enter-pop motion-feedback-press', focusRing(state))}><IconArrowUp /></AriaButton>
            </Tooltip>
          )}
        </TextField>
      </form>
      <p className="text-body-small lua-pane-note">Feedback is anonymous. Only the admin sees who wrote it.</p>
    </aside>
  );
}

// Review mode (Figma 4.0 to 4.9): one concept at a time, in one column of at most 720 px.
const Skeleton = ({ className }) => <span className={cx('motion-loop-shimmer lua-skeleton', className)} data-motion-part="skeleton" />;

// 7.19 Loading: Skeleton in place of the name and the tables, placeholders in Fill/Control in place of the views and the votes.
function ReviewLoading({ preview = null }) {
  return (
    <div className="lua-review-content" aria-busy="true" aria-label="Loading the concept">
      <div className="lua-review-heading">
        <div className="lua-review-name lua-review-name--loading"><Skeleton className="lua-skeleton--title" /><Skeleton className="lua-skeleton--meta" /></div>
        <Segmented label="View" value="tri-view" onChange={() => {}} options={[['tri-view', 'Tri-view', 'Front, side and back'], ['layout', 'Layout', 'Cut pieces laid flat'], ['reference', 'Reference', 'The photo this concept came from']]} />
      </div>
      <div className="lua-views-block">
        <div className="lua-views">{[0, 1, 2].map((i) => (i === 0 && preview
          ? <div className="lua-view lua-view--front motion-navigate-transform" key={i}><img src={preview} alt="" /></div>
          : <div className={cx('lua-view motion-loop-shimmer', i === 0 && 'lua-view--front motion-navigate-transform')} data-motion-part="skeleton" key={i} />))}</div>
        <div className="lua-votes" aria-hidden="true">{[0, 1, 2].map((i) => <span className="lua-vote-placeholder motion-loop-shimmer" data-motion-part="skeleton" key={i} />)}</div>
      </div>
      <div className="lua-details" aria-hidden="true">
        {[0, 1, 2, 3].map((group) => (
          <div className="lua-details-group lua-details-group--loading" key={group}>
            <Skeleton className="lua-skeleton--heading" />
            {[0, 1, 2].map((row) => <Skeleton className="lua-skeleton--row" key={row} />)}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Review({ concept, position, total, direction, isLoading = false, preview = null, vote, onVote, onBack, onPrevious, onNext, onToast = () => {} }) {
  const [view, setView] = useState('tri-view');
  // Figma 4.18 Model menu and 4.19 Refitting for model: the outfit is refitted to the chosen model (the prototype keeps the images).
  const [model, setModel] = useState('Original');
  const [refitting, setRefitting] = useState(null);
  const refitTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(refitTimer.current), []);
  const refit = (name) => {
    if (name === model || refitting) return;
    setRefitting(name);
    onToast({ id: `refit-${name}-${Date.now()}`, tone: 'neutral', label: name === 'Original' ? 'Going back to the original' : `Refitting for ${name}`, description: 'This takes about a minute.' });
    refitTimer.current = window.setTimeout(() => { setModel(name); setRefitting(null); onToast({ id: `refit-done-${Date.now()}`, tone: 'success', label: name === 'Original' ? 'Back to the original' : `Refitted for ${name}`, timeout: 6000 }); }, 4000);
  };
  const [isCopilotOpen, setCopilotOpen] = useState(false);
  const pane = useExit(isCopilotOpen, 200);
  const barRef = useRef(null);
  useScrollLift(barRef);
  const [isGalleryOpen, setGalleryOpen] = useState(false);
  const [detail, setDetail] = useState(null);

  // A new concept starts at the tri-view.
  useEffect(() => { setView('tri-view'); setModel('Original'); setRefitting(null); window.clearTimeout(refitTimer.current); }, [concept.id]);

  // Shift + Arrow Left / Right, and K / J: previous and next concept.
  useEffect(() => {
    const onKey = (event) => {
      if (event.target.closest?.('input, textarea, [contenteditable]') || event.metaKey || event.ctrlKey || event.altKey) return;
      const key = event.key.toLowerCase();
      if ((event.shiftKey && event.key === 'ArrowLeft') || (!event.shiftKey && key === 'k')) { event.preventDefault(); onPrevious(); }
      if ((event.shiftKey && event.key === 'ArrowRight') || (!event.shiftKey && key === 'j')) { event.preventDefault(); onNext(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onPrevious, onNext]);

  // Only the sample concept has a generated tri-view; the others show their own image in the front slot.
  const hasTriView = concept.image === '00';
  const gender = concept.gender === 'men' ? 'Men' : concept.gender === 'unisex' ? 'Unisex' : 'Women';

  return (
    <main className="lua-main lua-review">
      <header className="lua-review-bar motion-scroll-lift" ref={barRef}>
        <IconButton label="Back to concepts" keys={['Esc']} shortcut="Escape" onPress={onBack}><IconArrowLeft /></IconButton>
        <div className="lua-review-bar-trailing">
          <div className="lua-review-actions">
            <IconButton className="lua-icon-button--outlined" label="Previous concept" keys={['⇧', '←']} shortcut="Shift+ArrowLeft" isDisabled={position <= 1} onPress={onPrevious}><IconChevronLeft /></IconButton>
            <IconButton className="lua-icon-button--outlined" label="Next concept" keys={['⇧', '→']} shortcut="Shift+ArrowRight" isDisabled={position >= total} onPress={onNext}><IconChevronRight /></IconButton>
            <IconButton label={isCopilotOpen ? 'Close AI Copilot' : 'Open AI Copilot'} aria-expanded={isCopilotOpen} onPress={() => setCopilotOpen((open) => !open)} className={cx('lua-icon-button--outlined', isCopilotOpen && 'is-current')}><IconSparkles /></IconButton>
          </div>
        </div>
      </header>

      <div className="lua-review-body">
        <div className="lua-review-area">
          {isLoading ? <ReviewLoading preview={preview} /> : (
          <div className="lua-review-content motion-navigate-axis" key={concept.id} data-motion-direction={direction === 'back' ? 'back' : undefined}>
            <div className="lua-review-heading">
              <div className="lua-review-name">
                <Heading level={1} className="text-subtitle-large lua-review-title">{concept.name}</Heading>
                <p className="text-body-medium lua-review-meta">{gender} · Everyday</p>
              </div>
              <div className="lua-review-controls">
                <MenuTrigger>
                  <AriaButton aria-label={`Model: ${refitting || model}`} className={(state) => cx('lua-sort text-label-small motion-feedback-hover', focusRing(state))}>
                    <span className="lua-model-switch-prefix">Model: </span><AnimatedLabel>{refitting || model}</AnimatedLabel>
                    <span className="lua-chevron motion-feedback-rotate"><IconChevronDown /></span>
                  </AriaButton>
                  <Popover placement="bottom end" offset={4} className="lua-popover motion-enter-pop motion-exit-pop lua-sort-popover effect-elevation-overlay">
                    <Menu aria-label="Model" className="lua-menu" selectionMode="single" disallowEmptySelection selectedKeys={[refitting || model]} onSelectionChange={(keys) => refit([...keys][0] ?? 'Original')}>
                      {[['Original', 'As in the reference photo'], ['Mia', 'Women · 174 cm'], ['Leo', 'Men · 186 cm']].map(([name, hint]) => (
                        <MenuItem key={name} id={name} textValue={name} className="lua-menu-item lua-menu-item--check">
                          {({ isSelected }) => (<><span className="lua-menu-text"><span className="text-label-medium lua-menu-label">{name}</span><span className="text-body-small lua-menu-description">{hint}</span></span><span className="lua-menu-check motion-feedback-select" data-selected={isSelected || undefined}><span data-motion-part="mark"><IconCheck /></span></span></>)}
                        </MenuItem>
                      ))}
                    </Menu>
                  </Popover>
                </MenuTrigger>
                <Segmented label="View" value={view} onChange={setView} options={[['tri-view', 'Tri-view', 'Front, side and back'], ['layout', 'Layout', 'Cut pieces laid flat'], ['reference', 'Reference', 'The photo this concept came from']]} />
              </div>
            </div>

            <div className="lua-views-block">
              <div className="lua-views motion-enter-fade" key={view}>
                {view === 'tri-view' && ['front', 'side', 'back'].map((side) => (
                  <div className={cx('lua-view', side === 'front' && 'lua-view--front motion-navigate-transform')} key={side}>
                    {refitting && <span className="lua-tile-scrim lua-view-scrim"><ProgressBarCircle label={`Refitting the ${side} view`} /></span>}
                    {hasTriView
                      ? <img src={asset(`v3-${side}`)} alt={`${concept.name}, ${side}`} />
                      : side === 'front' ? <img src={image(concept.image)} alt={`${concept.name}, front`} /> : <span className="text-body-medium lua-view-empty">{side === 'side' ? 'Side' : 'Back'}</span>}
                  </div>
                ))}
                {view === 'layout' && <div className="lua-view lua-view--layout"><img src={asset('layout')} alt={`Cut pieces of ${concept.name}`} /></div>}
                {view === 'reference' && (
                  <div className="lua-reference">
                    <Tooltip label="Show all photos of the post">
                      <AriaButton aria-label="Reference photo" onPress={() => setGalleryOpen(true)} className={(state) => cx('lua-view lua-view--reference', focusRing(state))}>
                        <img src={asset('reference-square')} alt="" />
                      </AriaButton>
                    </Tooltip>
                    <p className="text-body-medium lua-reference-source"><span className="lua-reference-label">Source</span> {SOURCE} <span className="lua-reference-date">Added Nov 14, 2026</span></p>
                  </div>
                )}
              </div>

              <div className="lua-votes" role="group" aria-label="Vote">
                {VOTES.map(([id, emoji, label]) => (
                  <Tooltip key={id} label={vote === id ? 'Remove your vote' : label}>
                    <ToggleButton aria-label={label} isSelected={vote === id} onChange={(selected) => onVote(selected ? id : null)} className={(state) => cx('lua-vote motion-feedback-press', focusRing(state))}>
                      <span aria-hidden="true">{emoji}</span>
                    </ToggleButton>
                  </Tooltip>
                ))}
              </div>
            </div>

            <div className="lua-details">
              {DETAILS.map(([title, rows]) => (
                <section className="lua-details-group" key={title}>
                  <Heading level={2} className="text-subtitle-small lua-details-title">{title}</Heading>
                  <dl className="lua-description-list">
                    {rows.map(([term, description]) => (
                      <div className="lua-description-item text-body-medium" key={term}><dt>{term}</dt><dd>{description}</dd></div>
                    ))}
                  </dl>
                </section>
              ))}
            </div>

            <section className="lua-history">
              <Heading level={2} className="text-subtitle-small lua-details-title">More details</Heading>
              <ul className="lua-history-list">
                {MORE.map((item) => (
                  <li key={item.id}>
                    <AriaButton onPress={() => setDetail(item)} className={(state) => cx('lua-more-button motion-feedback-hover motion-feedback-nudge', focusRing(state))}>
                      <span className="text-body-large lua-history-change">{item.title}</span>
                      <span className="text-body-large lua-more-value">{item.summary}</span>
                      <span className="lua-chevron" data-motion-part="nudge"><IconChevronRight /></span>
                    </AriaButton>
                  </li>
                ))}
              </ul>
            </section>

            <section className="lua-history">
              <Heading level={2} className="text-subtitle-small lua-details-title">History</Heading>
              <ul className="lua-history-list">
                {HISTORY.map(([change, context]) => (
                  <li className="lua-history-item" key={change}>
                    <span className="text-body-large lua-history-change">{change}</span>
                    <span className="text-body-medium lua-history-context">{context}</span>
                  </li>
                ))}
              </ul>
            </section>

            <Comments />
          </div>
          )}
        </div>
        {pane.isMounted && <Copilot isExiting={pane.isExiting} onClose={() => setCopilotOpen(false)} />}
      </div>
      <ReferencePhotos isOpen={isGalleryOpen} onClose={() => setGalleryOpen(false)} />
      <DetailDialog detail={detail} onClose={() => setDetail(null)} />
    </main>
  );
}
