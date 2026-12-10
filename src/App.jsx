import React, { useState } from 'react';
import { SignIn } from './lua/SignIn.jsx';
import { ConceptGrid } from './lua/ConceptGrid.jsx';

// The screen map of the prototype: one entry per screen and state, its id is what ?screen= opens and the id of a scenario in src/scenarios.js.
export const SCREENS = {
  'sign-in': ({ go }) => <SignIn onContinue={() => go('grid')} />, // Figma 1.0 Default
  grid: ({ go }) => <ConceptGrid onSignOut={() => go('sign-in')} />, // Figma 2.0 Default (opens through 2.1 Loading)
  review: ({ go }) => <ConceptGrid initialReview onSignOut={() => go('sign-in')} />, // Figma 4.0 Default: review mode of the first concept
  'grid-loading': ({ go }) => <ConceptGrid isLoading onSignOut={() => go('sign-in')} />, // Figma 2.1 Loading, held
  'grid-empty': ({ go }) => <ConceptGrid state="empty" onSignOut={() => go('sign-in')} />, // Figma 2.3 Empty
  'grid-no-matches': ({ go }) => <ConceptGrid state="no-matches" onSignOut={() => go('sign-in')} />, // Figma 2.5 No matches
  'grid-error': ({ go }) => <ConceptGrid state="error" onSignOut={() => go('sign-in')} />, // Figma 2.6 Couldn't load
  'grid-generation-failed': ({ go }) => <ConceptGrid state="generation-failed" onSignOut={() => go('sign-in')} />, // Figma 3.13 Generation failed
  // The Add flow with sample input (Figma 3.1 to 3.7, 3.11, 3.12): for presenting without files or links at hand.
  ...Object.fromEntries(['link', 'images', 'profiles', 'outfits', 'no-images', 'wrong-file'].map((demo) => [`add-${demo}`, ({ go }) => <ConceptGrid state={`add-${demo}`} onSignOut={() => go('sign-in')} />])),
  profiles: ({ go }) => <ConceptGrid section="profiles" onSignOut={() => go('sign-in')} />, // Figma 5.0 Profiles
  models: ({ go }) => <ConceptGrid section="profiles" profilesTab="models" onSignOut={() => go('sign-in')} />, // Figma 5.2 Models
  // Figma 5.1, 5.3, 5.4 and the states 5.9 to 5.13 of the Profiles page.
  ...Object.fromEntries([['profile', 'profiles'], ['profiles-empty', 'profiles'], ['profiles-loading', 'profiles'], ['profiles-error', 'profiles'], ['model', 'models'], ['models-new', 'models'], ['models-empty', 'models'], ['model-failed', 'models']].map(([id, tab]) => [id, ({ go }) => <ConceptGrid section="profiles" profilesTab={tab} profilesState={id} onSignOut={() => go('sign-in')} />])),
  // Figma 6.0 to 6.6 (Shell and account) and 1.1 Access denied.
  ...Object.fromEntries(['notifications', 'notifications-empty', 'notifications-loading', 'notifications-error'].map((id) => [id, ({ go }) => <ConceptGrid section="notifications" shellState={id === 'notifications' ? null : id} onSignOut={() => go('sign-in')} />])),
  mine: ({ go }) => <ConceptGrid section="mine" onSignOut={() => go('sign-in')} />,
  'mine-empty': ({ go }) => <ConceptGrid section="mine" state="mine-empty" onSignOut={() => go('sign-in')} />,
  'access-denied': ({ go }) => <SignIn isDenied onContinue={() => go('grid')} />,
  // Figma 6.7 to 6.9 Settings.
  ...Object.fromEntries([['settings', 'account'], ['settings-notifications', 'notifications'], ['settings-personalization', 'personalization']].map(([id, part]) => [id, ({ go }) => <ConceptGrid settings={part} onSignOut={() => go('sign-in')} />])),
  'review-loading': ({ go }) => <ConceptGrid initialReview reviewLoading onSignOut={() => go('sign-in')} />, // Figma 4.17 Loading, held
};

// initial: the id to open. onScreen: tells PrototypePanel which screen the person went to.
export function App({ initial, onScreen }) {
  const [screen, setScreen] = useState(SCREENS[initial] ? initial : 'sign-in');
  const Screen = SCREENS[screen];
  const go = (id) => { window.scrollTo(0, 0); setScreen(id); onScreen?.(id); };
  return <Screen key={screen} go={go} />;
}
