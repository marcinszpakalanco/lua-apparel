import React, { useState } from 'react';
import { Button as AriaButton, ToggleButton, ToggleButtonGroup } from 'react-aria-components';
import { Tooltip } from '../serenity/Tooltip.jsx';
import { IconSort, IconChevronDown } from './icons.jsx';
import { SAMPLES, image } from './data.js';

const cx = (...a) => a.filter(Boolean).join(' ');
const person = (file) => `${import.meta.env.BASE_URL}people/${file}.jpg`;

// Figma 8.0 Profiles: the first eight are the profiles of the Figma screen; the rest make the list long enough to scroll.
const HANDLES = [
  ['annelauremais', 1240], ['leandramcohen', 3118], ['taylorlashae', 2310], ['matildadjerf', 3904],
  ['pernilleteisbaek', 4102], ['emmachamberlain', 1876], ['devonleecarlson', 962], ['camillecharriere', 2745],
  ['studio.noor', 1420], ['mayaonfilm', 688], ['linen.and.salt', 2054], ['oslo.wardrobe', 3312],
  ['inesdupont', 1795], ['thriftedbykai', 904], ['sundaytailoring', 2630], ['nordic.minimal', 4480],
  ['lolamarais', 1166], ['softtailor', 752], ['atelier.ves', 2987], ['juneinparis', 3541],
  ['wornbymina', 1308], ['plainthreads', 617], ['hanaokada', 2219], ['closet.of.ren', 1954],
];
const PROFILES = HANDLES.map(([handle, outfits], i) => ({
  handle,
  outfits,
  avatar: `p${(i % 8) + 1}`,
  images: [0, 1, 2, 3].map((k) => SAMPLES[(i * 5 + k * 7 + (i % 3)) % SAMPLES.length].id),
}));

// Figma 8.2 Models: a render of the person on a plain background, the name and the measurements AI estimated.
const MODELS = [
  { id: 'mia', name: 'Mia', measurements: '174 cm · 58 kg · Waist 64 cm · Bust 84 cm · Inseam 80 cm' },
  { id: 'leo', name: 'Leo', measurements: '186 cm · 78 kg · Waist 82 cm · Chest 100 cm · Inseam 84 cm' },
];

const number = new Intl.NumberFormat('en-US');

// Figma 8.0 and 8.2: the Profiles page of the navigation. One switch, Profiles or Models, each with the number of its items.
export function Profiles({ initialTab = 'profiles' }) {
  const [tab, setTab] = useState(initialTab);
  return (
    <>
      <div className="lua-toolbar">
        <ToggleButtonGroup aria-label="Profiles or models" selectionMode="single" disallowEmptySelection selectedKeys={[tab]} onSelectionChange={(keys) => setTab([...keys][0] ?? 'profiles')} className="lua-toggle-group">
          {[['profiles', 'Profiles', PROFILES.length], ['models', 'Models', MODELS.length]].map(([id, label, count]) => (
            <ToggleButton key={id} id={id} aria-label={`${label}, ${count}`} className={({ isFocusVisible, isSelected }) => cx('lua-toggle lua-toggle--count text-label-small motion-feedback-hover', isSelected && 'effect-elevation-raised', isFocusVisible && 'effect-focus-neutral')}>
              {label}
              <span className="lua-toggle-badge text-caption-small" aria-hidden="true">{count}</span>
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
        <div className="lua-toolbar-trailing">
          <Tooltip label={tab === 'profiles' ? 'Change the order of profiles' : 'Change the order of models'}>
            <AriaButton className={({ isFocusVisible }) => cx('lua-sort text-label-small motion-feedback-hover', isFocusVisible && 'effect-focus-neutral')}>
              <IconSort />
              Newest
              <IconChevronDown />
            </AriaButton>
          </Tooltip>
        </div>
      </div>

      {tab === 'profiles' ? (
        <section className="lua-profiles motion-enter-fade" aria-label="Profiles" key="profiles">
          {PROFILES.map((profile) => (
            <article className="lua-profile" key={profile.handle}>
              <div className="lua-profile-collage">
                {profile.images.map((id, k) => <img key={k} src={image(id)} alt="" loading="lazy" decoding="async" />)}
              </div>
              <div className="lua-profile-identity">
                <img className="lua-profile-avatar" src={person(profile.avatar)} alt="" loading="lazy" decoding="async" />
                <div className="lua-profile-text">
                  <span className="text-label-strong-small lua-profile-handle">@{profile.handle}</span>
                  <span className="text-body-medium lua-profile-outfits">{number.format(profile.outfits)} outfits</span>
                </div>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <section className="lua-models motion-enter-fade" aria-label="Models" key="models">
          {MODELS.map((model) => (
            <article className="lua-model" key={model.id}>
              <img className="lua-model-render" src={person(`model-${model.id}`)} alt={`Render of ${model.name}`} loading="lazy" decoding="async" />
              <div className="lua-model-text">
                <span className="text-label-strong-small lua-model-name">{model.name}</span>
                <span className="text-body-medium lua-model-measurements">{model.measurements}</span>
              </div>
            </article>
          ))}
        </section>
      )}
    </>
  );
}
