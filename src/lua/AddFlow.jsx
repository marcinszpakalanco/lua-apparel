import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Button as AriaButton, Checkbox, Dialog, DropZone, FileTrigger, Heading, Label, Modal, ModalOverlay, Text, TextArea, TextField,
} from 'react-aria-components';
import { Button } from '../serenity/Button.jsx';
import { Tooltip } from '../serenity/Tooltip.jsx';
import { ProgressBarCircle } from '../serenity/ProgressBarCircle.jsx';
import { IconCheck, IconClose, IconFile, IconPlus, IconUpload } from './icons.jsx';
import { image } from './data.js';

const cx = (...a) => a.filter(Boolean).join(' ');
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 20 * 1048576;
const plural = (n, one, many) => (n === 1 ? `1 ${one}` : `${n} ${many}`);

// What the links are (the prototype reads nothing; it goes by the shape of the text).
const PROFILE = /instagram\.com\/(?!p\/|reel\/|explore\/)[\w.]+\/?$/i;
const NO_IMAGES = /example\.com|\/about\/?$/i;
const FOUND = ['00', '06', '21', '01']; // the sample images a link "holds"
const asset = (name) => `${import.meta.env.BASE_URL}add/${name}`;
// The reference photo of the mock-up (two people on a crossing) and the two outfits "found" in it.
// Each outfit carries the concept it becomes in the grid (images generated in Figma from the photo's outfits).
const OUTFITS = [
  { id: 'outfit-1', src: asset('outfit-1.jpg'), name: 'Puffer jacket, scarf and wide trousers', concept: { image: 'winter-1', name: 'Puffer jacket and wide jeans', gender: 'women', width: 600, height: 900 } },
  { id: 'outfit-2', src: asset('outfit-2.jpg'), name: 'Leather jacket, hoodie and jeans', concept: { image: 'winter-2', name: 'Shearling leather jacket and jeans', gender: 'men', width: 600, height: 900 } },
];

// Local Tile: image (Figma Components): the image with a Checkbox; isPending shows a scrim and a progress indicator instead.
function Tile({ src, label, isSelected, onChange, isPending }) {
  if (isPending) {
    return (
      <div className="lua-tile is-pending">
        <img src={src} alt="" />
        <span className="lua-tile-scrim"><ProgressBarCircle label={`Working on ${label}`} /></span>
      </div>
    );
  }
  return (
    <Checkbox isSelected={isSelected} onChange={onChange} aria-label={label} className={({ isFocusVisible }) => cx('lua-tile motion-feedback-press', isFocusVisible && 'effect-focus-neutral')}>
      <img src={src} alt="" />
      <span className="lua-tile-box motion-feedback-select" data-selected={isSelected || undefined} aria-hidden="true"><span data-motion-part="mark"><IconCheck /></span></span>
    </Checkbox>
  );
}

// The "Add" button of the top bar and the one dialog it opens (Figma 3.0 to 3.13):
// a field for any links and a drop zone for images; a link shows the images it holds, a profile link imports the profile.
// demo (from ?screen=add-<demo>, set by the demo bar) opens the dialog and puts sample input in, as if the presenter had pasted
// a link or chosen files: link, images, profiles, outfits, no-images, wrong-file. From there the flow runs as usual.
const DEMO_FILES = [['winter-walk.jpg', 'winter-walk.jpg']];

export function AddFlow({ onAddReference, onImportProfiles, referenceRequest = 0, demo = null }) {
  const [isOpen, setOpen] = useState(false);
  const [step, setStep] = useState('add'); // add, looking, outfits
  const [links, setLinks] = useState('');
  const [linkState, setLinkState] = useState('idle'); // idle, reading, found, none, profiles
  const [found, setFound] = useState([]);
  const [files, setFiles] = useState([]);
  const [rejected, setRejected] = useState([]);
  const [leaving, setLeaving] = useState([]); // rejected rows on their way out (Exit/Item)
  const [outfits, setOutfits] = useState([]);
  const timers = useRef([]);
  const later = (fn, ms) => { const t = window.setTimeout(fn, ms); timers.current.push(t); return t; };
  const clearTimers = () => { timers.current.forEach((t) => window.clearTimeout(t)); timers.current = []; };
  useEffect(() => clearTimers, []);
  // The empty grid's "Add reference" opens the same dialog (Figma 2.3 Empty).
  // Only a new request opens it: when the button comes back (after the Models tab) an old request must not open the dialog again.
  const seenRequest = useRef(referenceRequest);
  useEffect(() => { if (referenceRequest !== seenRequest.current) { seenRequest.current = referenceRequest; setOpen(true); } }, [referenceRequest]);

  const reset = () => { clearTimers(); files.forEach((f) => { if (f.src.startsWith('blob:')) URL.revokeObjectURL(f.src); }); setStep('add'); setLinks(''); setLinkState('idle'); setFound([]); setFiles([]); setRejected([]); setOutfits([]); };
  const close = () => { setOpen(false); reset(); };

  const lines = useMemo(() => links.split('\n').map((line) => line.trim()).filter(Boolean), [links]);
  // 6.3 Link pasted, then 6.4 Images found, 6.5 Profiles pasted or 6.11 No images at the link.
  useEffect(() => {
    if (lines.length === 0) { setLinkState('idle'); setFound([]); return undefined; }
    if (lines.every((line) => PROFILE.test(line))) { setLinkState('profiles'); setFound([]); return undefined; }
    setLinkState('reading');
    const timer = window.setTimeout(() => {
      if (lines.some((line) => NO_IMAGES.test(line))) { setLinkState('none'); setFound([]); return; }
      setFound(FOUND.map((id) => ({ id, isSelected: true })));
      setLinkState('found');
    }, 1300);
    return () => window.clearTimeout(timer);
  }, [lines]);

  // 6.1 Images uploading, then 6.2 Images chosen; 6.12 Image rejected for a wrong type or size.
  const take = (list) => {
    const good = []; const bad = [];
    [...list].forEach((file) => (IMAGE_TYPES.includes(file.type) && file.size <= MAX_BYTES ? good : bad).push(file));
    if (bad.length) setRejected((all) => [...all, ...bad.map((file) => ({ id: `${file.name}-${Date.now()}`, name: file.name }))]);
    if (!good.length) return;
    const added = good.map((file, i) => ({ id: `${file.name}-${Date.now()}-${i}`, name: file.name, src: URL.createObjectURL(file), isPending: true, isSelected: true }));
    setFiles((all) => [...all, ...added]);
    later(() => setFiles((all) => all.map((f) => (added.some((a) => a.id === f.id) ? { ...f, isPending: false } : f))), 1100);
  };

  // Sample images stand in for files from the presenter's disk.
  const takeSamples = (count) => {
    const added = DEMO_FILES.slice(0, count).map(([file, name]) => ({ id: `demo-${file}`, name, src: asset(file), isPending: true, isSelected: true }));
    setFiles((all) => [...all, ...added]);
    later(() => setFiles((all) => all.map((f) => (added.some((a) => a.id === f.id) ? { ...f, isPending: false } : f))), 1100);
  };
  useEffect(() => {
    if (!demo) return;
    setOpen(true);
    later(() => {
      if (demo === 'link') setLinks('instagram.com/p/DCx4mQ2tL9a');
      if (demo === 'profiles') setLinks('instagram.com/annelauremais\ninstagram.com/leandramcohen\ninstagram.com/taylorlashae');
      if (demo === 'no-images') setLinks('example.com/about');
      if (demo === 'images' || demo === 'outfits') takeSamples(1);
      if (demo === 'wrong-file') { takeSamples(1); setRejected([{ id: 'demo-rejected', name: 'lookbook-scan.tiff' }]); }
    }, 900);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const chosen = [...files.filter((f) => f.isSelected && !f.isPending).map((f) => ({ src: f.src, name: f.name })), ...found.filter((f) => f.isSelected).map((f) => ({ src: image(f.id), name: 'the image from the link' }))];
  const isBusy = files.some((f) => f.isPending) || linkState === 'reading';
  const isProfiles = linkState === 'profiles' && files.length === 0;
  const showDropZone = lines.length === 0 || files.length > 0;

  const submit = () => {
    if (isProfiles) { onImportProfiles(lines.length); close(); return; }
    // 6.6 Looking for outfits: the chosen images stay as loading tiles. One photo with several outfits asks which to keep (6.7).
    setStep('looking');
    later(() => {
      if (chosen.length === 1) { setOutfits(OUTFITS.map((outfit) => ({ ...outfit, isSelected: true }))); setStep('outfits'); return; }
      onAddReference(chosen.length); close();
    }, 1500);
  };
  const selectedOutfits = outfits.filter((o) => o.isSelected).length;

  const title = step === 'looking' ? 'Looking for outfits' : step === 'outfits' ? 'Choose outfits' : 'Add';
  return (
    <>
      <Tooltip label="Add images or links" placement="bottom">
        <Button variant="solid" tone="primary" className="lua-add" onPress={() => setOpen(true)}>
          <IconPlus />
          <span className="lua-add-label">Add</span>
        </Button>
      </Tooltip>

      <ModalOverlay isOpen={isOpen} onOpenChange={(open) => { if (!open) close(); }} isDismissable className="lua-scrim motion-enter-scrim motion-exit-scrim">
        <Modal className="lua-modal effect-elevation-dialog motion-enter-dialog motion-exit-dialog">
          <Dialog className="lua-dialog">
            <div className="lua-dialog-header">
              <Heading slot="title" className="text-subtitle-small lua-dialog-title">{title}</Heading>
              <Tooltip label="Close">
                <AriaButton aria-label="Close" onPress={close} className={({ isFocusVisible }) => cx('lua-icon-button lua-dialog-close motion-feedback-press', isFocusVisible && 'effect-focus-neutral')}>
                  <IconClose />
                </AriaButton>
              </Tooltip>
            </div>

            {step === 'add' && (
              <div className="lua-dialog-content">
                <TextField value={links} onChange={setLinks} isInvalid={linkState === 'none'} className="lua-field">
                  <Label className="text-label-strong-small lua-field-label">Links</Label>
                  <TextArea rows={2} placeholder="Paste one or more links" className={({ isFocusVisible, isFocused }) => cx('lua-input lua-textarea text-body-medium effect-field-default', (isFocusVisible || isFocused) && 'effect-focus-neutral')} />
                  {linkState === 'none'
                    ? <Text slot="errorMessage" className="text-body-medium lua-field-error">We found no images at this link. Try a link to a post or a page with photos.</Text>
                    : <Text slot="description" className="text-body-medium lua-field-description">{isProfiles ? `${plural(lines.length, 'Instagram profile', 'Instagram profiles')}. We import every post and generate a tri-view of each outfit.` : 'Instagram or Pinterest posts and profiles, or any page with images. One link per line.'}</Text>}
                </TextField>

                {linkState === 'reading' && <p className="text-body-medium lua-add-status"><ProgressBarCircle label="Looking for images" />Looking for images at this link</p>}
                {linkState === 'found' && (
                  <>
                    <p className="text-body-medium lua-add-note" role="status">{plural(found.length, 'image', 'images')} found. Untick the ones you don't want.</p>
                    <div className="lua-tiles">
                      {found.map((f) => <Tile key={f.id} src={image(f.id)} label="Image from the link" isSelected={f.isSelected} onChange={(isSelected) => setFound((all) => all.map((x) => (x.id === f.id ? { ...x, isSelected } : x)))} />)}
                    </div>
                  </>
                )}

                {showDropZone && (
                  <DropZone
                    getDropOperation={() => 'copy'}
                    onDrop={async (event) => { const dropped = await Promise.all(event.items.filter((entry) => entry.kind === 'file').map((entry) => entry.getFile())); take(dropped); }}
                    className={({ isDropTarget, isFocusVisible }) => cx('lua-dropzone motion-feedback-hover', files.length > 0 && 'has-files', isDropTarget && 'is-drop-target', isFocusVisible && 'effect-focus-neutral')}
                  >
                    <span className="lua-dropzone-icon"><IconUpload /></span>
                    <div className="lua-dropzone-text">
                      <Text slot="label" className="text-label-strong-medium lua-dropzone-label">Drag images here</Text>
                      <span className="text-body-medium lua-dropzone-description">JPG, PNG or WebP, up to 20 MB each</span>
                    </div>
                    <FileTrigger allowsMultiple onSelect={(list) => list && take(list)}>
                      <Button variant="outlined" tone="secondary" isSquare className="lua-button-s">Choose images</Button>
                    </FileTrigger>
                  </DropZone>
                )}

                {files.length > 0 && (
                  <div className={cx('lua-tiles', files.length === 1 && 'lua-tiles--single')}>
                    {files.map((f) => <Tile key={f.id} src={f.src} label={f.name} isPending={f.isPending} isSelected={f.isSelected} onChange={(isSelected) => setFiles((all) => all.map((x) => (x.id === f.id ? { ...x, isSelected } : x)))} />)}
                  </div>
                )}
                {rejected.map((file) => (
                  <div className={cx('lua-file is-invalid motion-enter-item motion-exit-item', leaving.includes(file.id) && 'is-exiting')} key={file.id}>
                    <span className="lua-file-icon"><IconFile /></span>
                    <div className="lua-file-text">
                      <span className="text-body-large lua-file-name">{file.name}</span>
                      <span className="text-body-small lua-file-error">Use a JPG, PNG or WebP file up to 20 MB.</span>
                    </div>
                    <Tooltip label="Remove file">
                      <AriaButton aria-label={`Remove ${file.name}`} onPress={() => { setLeaving((all) => [...all, file.id]); window.setTimeout(() => { setRejected((all) => all.filter((x) => x.id !== file.id)); setLeaving((all) => all.filter((id) => id !== file.id)); }, 100); }} className={({ isFocusVisible }) => cx('lua-icon-button motion-feedback-press', isFocusVisible && 'effect-focus-neutral')}>
                        <IconClose />
                      </AriaButton>
                    </Tooltip>
                  </div>
                ))}
              </div>
            )}

            {step === 'looking' && (
              <div className="lua-dialog-content">
                <p className="text-body-medium lua-add-note" role="status">We're finding the outfits in your {chosen.length === 1 ? 'image' : `${chosen.length} images`}. This takes a few seconds.</p>
                <div className={cx('lua-tiles', chosen.length === 1 && 'lua-tiles--single')}>{chosen.map((c, i) => <Tile key={i} src={c.src} label={c.name} isPending />)}</div>
              </div>
            )}

            {step === 'outfits' && (
              <div className="lua-dialog-content">
                <p className="text-body-medium lua-add-note" role="status">{plural(outfits.length, 'outfit', 'outfits')} found in {chosen[0] ? chosen[0].name : 'the image'}. Each one becomes a concept.</p>
                <div className="lua-tiles">
                  {outfits.map((o) => <Tile key={o.id} src={o.src} label={o.name} isSelected={o.isSelected} onChange={(isSelected) => setOutfits((all) => all.map((x) => (x.id === o.id ? { ...x, isSelected } : x)))} />)}
                </div>
              </div>
            )}

            <div className="lua-dialog-buttons">
              {step === 'outfits'
                ? <Button variant="outlined" tone="secondary" isSquare onPress={() => setStep('add')}>Back</Button>
                : <Button variant="outlined" tone="secondary" isSquare onPress={close}>Cancel</Button>}
              {step === 'add' && <Button variant="solid" tone="primary" isSquare isDisabled={isProfiles ? false : chosen.length === 0 || isBusy} onPress={submit}>{isProfiles ? `Import ${plural(lines.length, 'profile', 'profiles')}` : chosen.length ? `Add ${plural(chosen.length, 'image', 'images')}` : 'Add'}</Button>}
              {step === 'looking' && <Button variant="solid" tone="primary" isSquare isDisabled>Create concepts</Button>}
              {step === 'outfits' && <Button variant="solid" tone="primary" isSquare isDisabled={selectedOutfits === 0} onPress={() => { onAddReference(selectedOutfits, outfits.filter((o) => o.isSelected).map((o) => o.concept)); close(); }}>{`Create ${plural(selectedOutfits, 'concept', 'concepts')}`}</Button>}
            </div>
          </Dialog>
        </Modal>
      </ModalOverlay>
    </>
  );
}
