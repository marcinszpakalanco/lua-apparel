import React, { useEffect, useState } from 'react';
import {
  Button as AriaButton, Dialog, DropZone, FileTrigger, Heading, Input, Label, Menu, MenuItem, MenuTrigger, Modal, ModalOverlay,
  Popover, Text, TextArea, TextField,
} from 'react-aria-components';
import { Button } from '../serenity/Button.jsx';
import { Tooltip } from '../serenity/Tooltip.jsx';
import { IconClose, IconFile, IconPlus, IconUpload } from './icons.jsx';

const cx = (...a) => a.filter(Boolean).join(' ');
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const fileSize = (bytes) => (bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

// A Modal of width m with a dismissible Dialog (Figma 6.1 and 6.6): Scrim, heading, close button, content and a ButtonGroup.
function FlowDialog({ title, isOpen, onClose, children, footer }) {
  return (
    <ModalOverlay isOpen={isOpen} onOpenChange={(open) => { if (!open) onClose(); }} isDismissable className="lua-scrim motion-enter-scrim motion-exit-scrim">
      <Modal className="lua-modal effect-elevation-dialog motion-enter-dialog motion-exit-dialog">
        <Dialog className="lua-dialog">
          <div className="lua-dialog-header">
            <Heading slot="title" className="text-subtitle-small lua-dialog-title">{title}</Heading>
            <Tooltip label="Close">
              <AriaButton aria-label="Close" onPress={onClose} className={({ isFocusVisible }) => cx('lua-icon-button lua-dialog-close motion-feedback-press', isFocusVisible && 'effect-focus-neutral')}>
                <IconClose />
              </AriaButton>
            </Tooltip>
          </div>
          <div className="lua-dialog-content">{children}</div>
          <div className="lua-dialog-buttons">{footer}</div>
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}

// 6.1 New reference, 6.2 Image chosen, 6.3 Link pasted: one reference, an image or a link.
function NewReferenceDialog({ isOpen, onClose, onSubmit }) {
  const [file, setFile] = useState(null);
  const [link, setLink] = useState('');
  const reset = () => { setFile(null); setLink(''); };
  const close = () => { onClose(); reset(); };
  const take = (candidate) => { if (candidate && IMAGE_TYPES.includes(candidate.type)) setFile({ name: candidate.name, size: candidate.size }); };
  const canSubmit = Boolean(file) || link.trim().length > 0;

  return (
    <FlowDialog
      title="New reference"
      isOpen={isOpen}
      onClose={close}
      footer={(
        <>
          <Button variant="outlined" tone="secondary" isSquare onPress={close}>Cancel</Button>
          <Button variant="solid" tone="primary" isSquare isDisabled={!canSubmit} onPress={() => { onSubmit({ file, link: link.trim() }); reset(); }}>Add reference</Button>
        </>
      )}
    >
      <DropZone
        getDropOperation={(types) => (IMAGE_TYPES.some((type) => types.has(type)) ? 'copy' : 'cancel')}
        onDrop={async (event) => {
          const item = event.items.find((entry) => entry.kind === 'file' && IMAGE_TYPES.includes(entry.type));
          if (item) take(await item.getFile());
        }}
        className={({ isDropTarget, isFocusVisible }) => cx('lua-dropzone motion-feedback-hover', isDropTarget && 'is-drop-target', isFocusVisible && 'effect-focus-neutral')}
      >
        <span className="lua-dropzone-icon"><IconUpload /></span>
        <div className="lua-dropzone-text">
          <Text slot="label" className="text-label-strong-medium lua-dropzone-label">Drag an image here</Text>
          <span className="text-body-medium lua-dropzone-description">JPG, PNG or WebP, up to 20 MB</span>
        </div>
        <FileTrigger acceptedFileTypes={IMAGE_TYPES} onSelect={(files) => take(files && files[0])}>
          <Button variant="outlined" tone="secondary" isSquare className="lua-button-s">Choose image</Button>
        </FileTrigger>
      </DropZone>

      {file && (
        <div className="lua-file motion-enter-item">
          <span className="lua-file-icon"><IconFile /></span>
          <div className="lua-file-text">
            <span className="text-body-large lua-file-name">{file.name}</span>
            <span className="text-caption-medium lua-file-size">{fileSize(file.size)}</span>
          </div>
          <Tooltip label="Remove image">
            <AriaButton aria-label="Remove image" onPress={() => setFile(null)} className={({ isFocusVisible }) => cx('lua-icon-button motion-feedback-press', isFocusVisible && 'effect-focus-neutral')}>
              <IconClose />
            </AriaButton>
          </Tooltip>
        </div>
      )}

      <TextField value={link} onChange={setLink} type="url" className="lua-field">
        <Label className="text-label-strong-small lua-field-label">Or paste a link</Label>
        <Input placeholder="https://www.instagram.com/p/…" className={({ isFocusVisible, isFocused }) => cx('lua-input text-body-medium effect-field-default', (isFocusVisible || isFocused) && 'effect-focus-neutral')} />
      </TextField>
    </FlowDialog>
  );
}

// 6.6 Import profiles, 6.7 Links entered: many Instagram profiles at once, one link per line.
function ImportProfilesDialog({ isOpen, onClose, onSubmit }) {
  const [links, setLinks] = useState('');
  const count = links.split('\n').map((line) => line.trim()).filter(Boolean).length;
  const close = () => { onClose(); setLinks(''); };

  return (
    <FlowDialog
      title="Import profiles"
      isOpen={isOpen}
      onClose={close}
      footer={(
        <>
          <Button variant="outlined" tone="secondary" isSquare onPress={close}>Cancel</Button>
          <Button variant="solid" tone="primary" isSquare isDisabled={count === 0} onPress={() => { onSubmit(count); setLinks(''); }}>
            {count === 0 ? 'Import profiles' : count === 1 ? 'Import 1 profile' : `Import ${count} profiles`}
          </Button>
        </>
      )}
    >
      <TextField value={links} onChange={setLinks} className="lua-field">
        <Label className="text-label-strong-small lua-field-label">Instagram profile links</Label>
        <TextArea rows={3} placeholder="One link per line" className={({ isFocusVisible, isFocused }) => cx('lua-input lua-textarea text-body-medium effect-field-default', (isFocusVisible || isFocused) && 'effect-focus-neutral')} />
        <Text slot="description" className="text-body-medium lua-field-description">We import every post and generate a tri-view of each outfit.</Text>
      </TextField>
    </FlowDialog>
  );
}

// The "Add" button of the top bar and everything it opens (Figma 6.0 to 6.8).
// onAddReference and onImportProfiles hand the result to the grid, which shows the placeholder tile and the toasts.
export function AddFlow({ onAddReference, onImportProfiles, referenceRequest = 0 }) {
  const [dialog, setDialog] = useState(null);
  // The empty grid's "Add reference" opens the same dialog (Figma 5.3 Empty).
  useEffect(() => { if (referenceRequest > 0) setDialog('reference'); }, [referenceRequest]);

  return (
    <>
      <MenuTrigger>
        <Tooltip label="Add a reference or Instagram profiles" placement="bottom">
          <Button variant="solid" tone="primary" className="lua-add">
            <IconPlus />
            <span className="lua-add-label">Add</span>
          </Button>
        </Tooltip>
        <Popover placement="bottom end" offset={4} className="lua-popover effect-elevation-overlay motion-enter-pop motion-exit-pop">
          <Menu aria-label="Add" onAction={(key) => setDialog(key)} className="lua-menu">
            <MenuItem id="reference" textValue="Reference" className={({ isFocusVisible }) => cx('lua-menu-item motion-feedback-hover', isFocusVisible && 'effect-focus-inset-neutral')}>
              <Text slot="label" className="text-body-medium lua-menu-label">Reference</Text>
              <Text slot="description" className="text-caption-medium lua-menu-description">An image or a link</Text>
            </MenuItem>
            <MenuItem id="profiles" textValue="Instagram profiles" className={({ isFocusVisible }) => cx('lua-menu-item motion-feedback-hover', isFocusVisible && 'effect-focus-inset-neutral')}>
              <Text slot="label" className="text-body-medium lua-menu-label">Instagram profiles</Text>
              <Text slot="description" className="text-caption-medium lua-menu-description">Every outfit from the profiles</Text>
            </MenuItem>
          </Menu>
        </Popover>
      </MenuTrigger>

      <NewReferenceDialog isOpen={dialog === 'reference'} onClose={() => setDialog(null)} onSubmit={(reference) => { setDialog(null); onAddReference(reference); }} />
      <ImportProfilesDialog isOpen={dialog === 'profiles'} onClose={() => setDialog(null)} onSubmit={(count) => { setDialog(null); onImportProfiles(count); }} />
    </>
  );
}
