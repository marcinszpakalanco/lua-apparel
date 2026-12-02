import React, { useEffect, useRef, useState } from 'react';
import { AnimatedLabel, useScrollLift } from './Motion.jsx';
import { ToggleIndicator } from './ToggleIndicator.jsx';
import {
  Button as AriaButton, Dialog, Heading, Input, Menu, MenuItem, MenuTrigger, Modal, ModalOverlay, Popover, TextArea, TextField, ToggleButton, ToggleButtonGroup,
} from 'react-aria-components';
import { Tooltip } from '../serenity/Tooltip.jsx';
import { ProgressBarCircle } from '../serenity/ProgressBarCircle.jsx';
import { IconCheck, IconChevronDown } from './icons.jsx';
import { IconArrowLeft, IconArrowUp, IconChevronLeft, IconChevronRight, IconClose, IconPlay, IconPlus, IconUser } from './icons.jsx';
import { film, tint, view as viewImage } from './data.js';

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
  ['Fabric changed to natural linen', '2:14pm Nov 16, 2026 · From feedback in Iterate: “Try it in natural linen”'],
  ['Sleeves shortened', '11:02am Nov 15, 2026 · From feedback in Iterate: “Make the sleeves shorter”'],
  ['Concept created from the reference', '4:37pm Nov 14, 2026 · Tri-view generated from instagram.com/p/DCx4mQ2tL9a'],
];
// More details (Figma 4.12 to 4.15): long values show a summary in the row; the row opens the full content in a Dialog.
const MORE = [
  { id: 'assembly', title: 'Assembly guide', summary: '12 steps', note: '12 steps · 3 h 30 min in total',
    rows: [['1. Cut the panels', null, '25 min'], ['2. Stay-stitch the neckline', null, '10 min'], ['3. Sew the shoulder seams', null, '15 min'], ['4. Attach the neck facing', null, '20 min'], ['5. Sew the sleeves', null, '15 min'], ['6. Set in the sleeves', null, '30 min'], ['7. Sew the side seams', null, '20 min'], ['8. Hem the sleeves', null, '15 min'], ['9. Make the belt', null, '15 min'], ['10. Attach the belt loops', null, '10 min'], ['11. Hem the trousers', null, '20 min'], ['12. Press and finish', null, '15 min']] },
  { id: 'manufacturers', title: 'Manufacturers', summary: '3, from 50 pieces',
    rows: [['Atelier Norte', 'Porto, Portugal · lead time 4 weeks', 'from 50 pieces'], ['Lino Works', 'Vilnius, Lithuania · lead time 5 weeks', 'from 100 pieces'], ['Sete Fios', 'Guimarães, Portugal · lead time 6 weeks', 'from 200 pieces']] },
  { id: 'bom', title: 'Bill of materials', summary: '9 items',
    rows: [['Linen, 190 g/m²', '2.4 m', '$26'], ['Cotton thread', '120 m', '$2'], ['Cotton interfacing', '0.2 m', '$1'], ['Linen tape', '0.3 m', '$1'], ['Care label', '1 piece', '$1'], ['Size label', '1 piece', '$1'], ['Hang tag', '1 piece', '$2'], ['Garment bag', '1 piece', '$3'], ['Carton share', '1 piece', '$1']] },
  { id: 'materials', title: 'Materials and sources', summary: '5, 1 oil-based',
    rows: [['Linen, 190 g/m²', 'Main fabric · 2.4 m · mill in Lithuania', 'Natural'], ['Cotton thread', 'Seams and hems · 120 m', 'Natural'], ['Cotton interfacing', 'Neck facing · 0.2 m', 'Natural'], ['Linen tape', 'Belt loops · 0.3 m', 'Natural'], ['Polyester care label', '1 piece · replace with a cotton label', 'Oil-based']] },
];
// Comments from other people (Figma 4.10): anonymous for everyone but the admin; newest first.
const COMMENTS = [
  ['The belt looks too long in the side view.', '10:40am', 'side'],
  ['Natural linen works. Could we see it in a darker tone?', '10:02am'],
  ['Love the tie waist, but the sleeves still read a bit boxy.', '9:14am', 'front'],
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

function IconButton({ label, keys, shortcut, placement = 'bottom', className, children, ...props }) {
  return (
    <Tooltip label={label} keys={keys} placement={placement}>
      <AriaButton aria-label={label} aria-keyshortcuts={shortcut} {...props} className={(state) => cx('lua-icon-button lua-icon-button--m motion-feedback-press', className, focusRing(state))}>
        {children}
      </AriaButton>
    </Tooltip>
  );
}

// Figma 4.2 Reference dialog: opens from the Reference link; one large photo, thumbnails of the other photos of the post and a link to the original post.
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
            <a className="text-body-medium lua-link" href={`https://www.${SOURCE}`} target="_blank" rel="noreferrer">Open on Instagram</a>
          </div>
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}

// 7.12 Comments: a field with the send button inside (it shows once there is text), the note under it, then the comments.
function Comments({ concept }) {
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
              {photo && <span className={cx('lua-comment-photo', tint(concept.image))}><img src={viewImage(concept.image, photo)} alt="Photo attached to the comment" loading="lazy" decoding="async" /></span>}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Figma 4.3 Iterate and 4.4 Iterate: updating: the conversation with AI in the data column. The reply is canned in the prototype;
// while it "updates", the tri-view shows a scrim with a progress indicator.
function Iterate({ onUpdating }) {
  const [messages, setMessages] = useState(MESSAGES);
  const [draft, setDraft] = useState('');
  const list = useRef(null);
  const timers = useRef([]);
  const version = useRef(3);
  useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), []);
  useEffect(() => { if (list.current) list.current.scrollTop = list.current.scrollHeight; }, [messages]);
  const later = (fn, ms) => { timers.current.push(window.setTimeout(fn, ms)); };
  const send = () => {
    const text = draft.trim();
    if (!text) return;
    version.current += 1;
    const v = version.current;
    setMessages((all) => [...all, { from: 'me', text }, { from: 'ai', text: `Updating to v${v}…`, isPending: true }]);
    setDraft('');
    onUpdating(true);
    later(() => {
      onUpdating(false);
      // Enter/Stream: the reply arrives word by word, with a caret while it is busy.
      const words = `Updated to v${v}. Take a look at the tri-view.`.split(' ');
      const more = (count) => {
        setMessages((all) => [...all.filter((m) => !m.isStreaming && !m.isPending), { from: 'ai', text: words.slice(0, count).join(' '), words: words.slice(0, count), isStreaming: count < words.length, isStreamed: true }]);
        if (count < words.length) later(() => more(count + 1), 70);
      };
      more(1);
    }, 3500);
  };
  return (
    <section className="lua-iterate motion-enter-fade" aria-label="Iterate">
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
    </section>
  );
}

const Skeleton = ({ className }) => <span className={cx('motion-loop-shimmer lua-skeleton', className)} data-motion-part="skeleton" />;

// Figma 4.12 Loading: Skeleton in place of the name, the meta and the sections; placeholders in Fill/Control in place of the two images, the votes and the tiles.
function ReviewLoading({ preview = null, previewTint = '' }) {
  return (
    <div className="lua-review-content" aria-busy="true" aria-label="Loading the concept">
      <div className="lua-review-heading">
        <div className="lua-review-name lua-review-name--loading"><Skeleton className="lua-skeleton--title" /><Skeleton className="lua-skeleton--meta" /></div>
        <div className="lua-votes lua-votes--heading" aria-hidden="true">{[0, 1, 2].map((i) => <span className="lua-vote-placeholder motion-loop-shimmer" data-motion-part="skeleton" key={i} />)}</div>
      </div>
      <div className="lua-review-columns">
        <div className="lua-review-gallery">
          {preview
            ? <div className={cx('lua-triview', previewTint)}><div className="lua-triview-figure lua-view--front motion-navigate-transform"><img src={preview} alt="" /></div><div className="lua-triview-figure" /><div className="lua-triview-figure" /></div>
            : <div className="lua-triview lua-triview--loading motion-loop-shimmer" data-motion-part="skeleton" />}
          <div className="lua-layout lua-layout--loading motion-loop-shimmer" data-motion-part="skeleton" />
        </div>
        <div className="lua-review-data" aria-hidden="true">
          <Skeleton className="lua-skeleton--switch" />
          <div className="lua-stats">{[0, 1, 2, 3].map((i) => <span className="lua-stat lua-stat--loading motion-loop-shimmer" data-motion-part="skeleton" key={i} />)}</div>
          <div className="lua-disclosures">{[140, 96, 120, 72, 168].map((width) => <div className="lua-disclosure lua-disclosure--loading" key={width}><Skeleton className="lua-skeleton--heading" /></div>)}</div>
        </div>
      </div>
    </div>
  );
}

// The key numbers on top of the data column (Figma 4.0; pattern: OpenSea, Instacart).
const STATS = [['$189', 'Suggested price'], ['$74', 'Fully loaded cost'], ['3.5 h', 'Human hours'], ['2.4 m', 'Linen, 190 g/m²']];
// Everything else is collapsed (Serenity Disclosure, size m): a section opens in place.
const SECTIONS = [
  ...DETAILS.map(([title, rows]) => ({ id: title, title, rows })),
  ...MORE.map((item) => ({ id: item.id, title: item.title, note: item.note, list: item.rows })),
  { id: 'history', title: 'History', list: HISTORY.map(([change, context]) => [change, context, null]) },
];
const MODELS = [['Original', 'As in the reference photo', 'p1'], ['Mia', 'Women · 174 cm', 'model-mia'], ['Leo', 'Men · 186 cm', 'model-leo']];
const face = (file) => `${import.meta.env.BASE_URL}people/${file}.jpg`;

function Section({ section }) {
  const [isExpanded, setExpanded] = useState(false);
  const id = `lua-section-${section.id}`;
  return (
    <div className="lua-disclosure" data-expanded={isExpanded || undefined}>
      <h2 className="lua-disclosure-heading">
        <AriaButton aria-expanded={isExpanded} aria-controls={id} onPress={() => setExpanded((open) => !open)} className={(state) => cx('lua-disclosure-trigger text-subtitle-xsmall motion-feedback-hover', focusRing(state))}>
          <span>{section.title}</span>
          <span className="lua-chevron lua-disclosure-chevron" data-expanded={isExpanded || undefined}><IconChevronDown /></span>
        </AriaButton>
      </h2>
      {isExpanded && (
        <div className="lua-disclosure-panel motion-enter-fade" id={id} role="group" aria-label={section.title}>
          {section.rows && (
            <dl className="lua-description-list">
              {section.rows.map(([term, description]) => <div className="lua-description-item text-body-medium" key={term}><dt>{term}</dt><dd>{description}</dd></div>)}
            </dl>
          )}
          {section.note && <p className="text-body-medium lua-more-note">{section.note}</p>}
          {section.list && (
            <ul className="lua-more-list">
              {section.list.map(([label, description, value]) => (
                <li className="lua-more-row" key={label}>
                  <span className="lua-more-text"><span className="text-body-large lua-history-change">{label}</span>{description && <span className="text-body-medium lua-history-context">{description}</span>}</span>
                  {value && <span className="text-body-large lua-more-value">{value}</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function Votes({ vote, onVote, className }) {
  return (
    <div className={cx('lua-votes', className)} role="group" aria-label="Vote">
      {VOTES.map(([id, emoji, label]) => (
        <Tooltip key={id} label={vote === id ? 'Remove your vote' : label}>
          <ToggleButton aria-label={label} isSelected={vote === id} onChange={(selected) => onVote(selected ? id : null)} className={(state) => cx('lua-vote motion-feedback-press', focusRing(state))}>
            <span aria-hidden="true">{emoji}</span>
          </ToggleButton>
        </Tooltip>
      ))}
    </div>
  );
}

// Review mode (Figma 4.0 to 4.14, Nov 25, 2026): a heading row, then two columns. Left: the tri-view (three figures on one sheet) and the cut pieces.
// Right: Details / Iterate, the key numbers, the collapsed sections and the comments. Below 1024 it is one column.
export function Review({ concept, position, total, direction, isLoading = false, preview = null, vote, onVote, onBack, onPrevious, onNext, onNewModel = () => {}, onToast = () => {} }) {
  const [tab, setTab] = useState('details');
  // Figma 4.13 Model menu and 4.14 Refitting for model: the outfit is refitted to the chosen model (the prototype keeps the images).
  const [model, setModel] = useState('Original');
  const [refitting, setRefitting] = useState(null);
  const [isUpdating, setUpdating] = useState(false);
  const [isModelOpen, setModelOpen] = useState(false);
  const refitTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(refitTimer.current), []);
  const refit = (name) => {
    setModelOpen(false);
    if (name === model || refitting) return;
    setRefitting(name);
    onToast({ id: `refit-${name}-${Date.now()}`, tone: 'neutral', label: name === 'Original' ? 'Going back to the original' : `Refitting for ${name}`, description: 'This takes about a minute.' });
    refitTimer.current = window.setTimeout(() => { setModel(name); setRefitting(null); onToast({ id: `refit-done-${Date.now()}`, tone: 'success', label: name === 'Original' ? 'Back to the original' : `Refitted for ${name}`, timeout: 6000 }); }, 4000);
  };
  const barRef = useRef(null);
  useScrollLift(barRef);
  const [isGalleryOpen, setGalleryOpen] = useState(false);
  // Preview (Figma comment 200, Dec 2, 2026): the tri-view gives way to a film of the model walking, and back.
  // off -> loading (the film is fetched and starts) -> on -> closing (it fades out, then is taken away) -> off.
  // The film plays once: when it ends, the tri-view comes back by itself (Dec 2, 2026).
  const filmSrc = film(concept.image);
  const [filmState, setFilm] = useState('off');
  const filmTimer = useRef(0);
  const videoRef = useRef(null);
  useEffect(() => () => window.clearTimeout(filmTimer.current), []);
  const openFilm = () => { window.clearTimeout(filmTimer.current); const v = videoRef.current; if (v) { v.currentTime = 0; v.play().catch(() => {}); } setFilm('loading'); };
  const closeFilm = () => { setFilm('closing'); window.clearTimeout(filmTimer.current); filmTimer.current = window.setTimeout(() => setFilm('off'), 320); };
  useEffect(() => { if (refitting || isUpdating) { window.clearTimeout(filmTimer.current); setFilm('off'); } }, [refitting, isUpdating]);

  // A new concept starts on Details, with the original model.
  useEffect(() => { setTab('details'); setModel('Original'); setRefitting(null); setUpdating(false); window.clearTimeout(refitTimer.current); window.clearTimeout(filmTimer.current); setFilm('off'); }, [concept.id]);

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

  const gender = concept.gender === 'men' ? 'Men' : 'Women';
  const current = refitting || model;
  const busy = refitting ? `Refitting for ${refitting}` : isUpdating ? 'Updating the tri-view' : null;

  return (
    <main className="lua-main lua-review">
      <header className="lua-review-bar motion-scroll-lift" ref={barRef}>
        <IconButton label="Back to concepts" keys={['Esc']} shortcut="Escape" onPress={onBack}><IconArrowLeft /></IconButton>
        <div className="lua-review-bar-trailing">
          <div className="lua-review-actions">
            <IconButton className="lua-icon-button--outlined" label="Previous concept" keys={['⇧', '←']} shortcut="Shift+ArrowLeft" isDisabled={position <= 1} onPress={onPrevious}><IconChevronLeft /></IconButton>
            <IconButton className="lua-icon-button--outlined" label="Next concept" keys={['⇧', '→']} shortcut="Shift+ArrowRight" isDisabled={position >= total} onPress={onNext}><IconChevronRight /></IconButton>
          </div>
        </div>
      </header>

      <div className="lua-review-body">
          {isLoading ? <ReviewLoading preview={preview} previewTint={tint(concept.image)} /> : (
          <div className="lua-review-content motion-navigate-axis" key={concept.id} data-motion-direction={direction === 'back' ? 'back' : undefined}>
            <div className="lua-review-heading">
              <div className="lua-review-name">
                <Heading level={1} className="text-subtitle-large lua-review-title">{concept.name}</Heading>
                <div className="text-body-medium lua-review-meta">
                  {/* The model: a small face and the name; hovering (or pressing) opens the menu to switch (Alan, Nov 24, 2026). */}
                  <MenuTrigger isOpen={isModelOpen} onOpenChange={setModelOpen}>
                    <AriaButton aria-label={`Model: ${current}`} onHoverStart={() => setModelOpen(true)} className={(state) => cx('lua-model-button', focusRing(state))}>
                      <img className="lua-model-face" src={face(MODELS.find(([name]) => name === current)[2])} alt="" />
                      <AnimatedLabel>{current === 'Original' ? 'Original model' : current}</AnimatedLabel>
                      <svg className="lua-model-chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.667" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5.33337 6.66675L8.00004 9.33341L10.6667 6.66675" /></svg>
                    </AriaButton>
                    <Popover placement="bottom start" offset={4} className="lua-popover motion-enter-pop motion-exit-pop lua-sort-popover lua-model-popover effect-elevation-overlay">
                      <Menu aria-label="Model" className="lua-menu" selectionMode="single" disallowEmptySelection selectedKeys={[current]} onSelectionChange={(keys) => { const key = [...keys][0] ?? 'Original'; if (key === 'new-model') { setModelOpen(false); onNewModel(); } else refit(key); }}>
                        {MODELS.map(([name, hint, file]) => (
                          <MenuItem key={name} id={name} textValue={name} className="lua-menu-item lua-menu-item--check">
                            {({ isSelected }) => (<><img className="lua-model-face lua-model-face--m" src={face(file)} alt="" /><span className="lua-menu-text"><span className="text-label-medium lua-menu-label">{name}</span><span className="text-body-small lua-menu-description">{hint}</span></span><span className="lua-menu-check motion-feedback-select" data-selected={isSelected || undefined}><span data-motion-part="mark"><IconCheck /></span></span></>)}
                          </MenuItem>
                        ))}
                        {/* Figma 4.13 Model menu: the last item starts a new model from reference photos. */}
                        <MenuItem id="new-model" textValue="New model" className="lua-menu-item lua-menu-item--check">
                          <span className="lua-model-face lua-model-face--m lua-model-face--new"><IconPlus /></span><span className="lua-menu-text"><span className="text-label-medium lua-menu-label">New model</span><span className="text-body-small lua-menu-description">From reference photos</span></span>
                        </MenuItem>
                      </Menu>
                    </Popover>
                  </MenuTrigger>
                  <span className="lua-review-reference">Reference: <AriaButton onPress={() => setGalleryOpen(true)} className={(state) => cx('lua-link', focusRing(state))}>Instagram</AriaButton></span>
                  <span>{gender} · Everyday</span>
                </div>
              </div>
              <Votes vote={vote} onVote={onVote} className="lua-votes--heading" />
            </div>

            <div className="lua-review-columns">
              <div className="lua-review-gallery">
                <div className={cx('lua-triview', tint(concept.image), filmState === 'on' && 'is-film')} role="group" aria-label="Front, back and side">
                  {filmSrc && (
                    <div className="lua-film" data-state={filmState}>
                      {filmState !== 'off' && (
                        <video ref={videoRef} className="lua-film-video" src={filmSrc} muted playsInline autoPlay preload="auto" aria-label={`${concept.name}, the model walking`}
                          onPlaying={() => setFilm((s) => (s === 'loading' ? 'on' : s))}
                          onEnded={closeFilm}
                          onError={() => { setFilm('off'); onToast({ id: `film-${Date.now()}`, tone: 'danger', label: "Couldn't play the preview" }); }} />
                      )}
                      <AriaButton onPress={() => (filmState === 'on' || filmState === 'loading' ? closeFilm() : openFilm())} className={(state) => cx('lua-film-button text-label-small motion-feedback-press', focusRing(state))}>
                        {filmState === 'loading' ? <span className="srn-progress-circle lua-film-spinner motion-loop-spin" aria-hidden="true" /> : filmState === 'on' ? <IconClose /> : <IconPlay />}
                        <span>{filmState === 'on' ? 'Close' : 'Preview'}</span>
                      </AriaButton>
                    </div>
                  )}
                  {busy && <span className="lua-tile-scrim lua-view-scrim"><ProgressBarCircle label={busy} /></span>}
                  {['front', 'back', 'side'].map((side) => (
                    <div className={cx('lua-triview-figure', side === 'front' && 'lua-view--front motion-navigate-transform')} key={side}>
                      <img src={viewImage(concept.image, side)} alt={`${concept.name}, ${side}`} />
                    </div>
                  ))}
                </div>
                <div className="lua-layout"><img src={asset('layout')} alt={`Cut pieces of ${concept.name}`} loading="lazy" decoding="async" /></div>
                <Votes vote={vote} onVote={onVote} className="lua-votes--gallery" />
              </div>

              <div className="lua-review-data" data-tab={tab}>
                <ToggleButtonGroup aria-label="Details or Iterate" selectionMode="single" disallowEmptySelection selectedKeys={[tab]} onSelectionChange={(keys) => setTab([...keys][0] ?? tab)} className="lua-toggle-group lua-toggle-group--fill motion-feedback-indicator"><ToggleIndicator />
                  {[['details', 'Details'], ['iterate', 'Iterate']].map(([id, text]) => (
                    <ToggleButton key={id} id={id} className={(state) => cx('lua-toggle lua-toggle--m text-label-medium motion-feedback-hover', state.isSelected && 'effect-elevation-raised', focusRing(state))}>{text}</ToggleButton>
                  ))}
                </ToggleButtonGroup>
                {tab === 'iterate' ? <Iterate onUpdating={setUpdating} /> : (
                  <>
                    <dl className="lua-stats motion-enter-fade">
                      {STATS.map(([value, label]) => <div className="lua-stat" key={label}><dd className="lua-stat-value">{value}</dd><dt className="text-body-large lua-stat-label">{label}</dt></div>)}
                    </dl>
                    <div className="lua-disclosures">{SECTIONS.map((section) => <Section key={section.id} section={section} />)}</div>
                    <Comments concept={concept} />
                  </>
                )}
              </div>
            </div>
          </div>
          )}
      </div>
      <ReferencePhotos isOpen={isGalleryOpen} onClose={() => setGalleryOpen(false)} />
    </main>
  );
}
