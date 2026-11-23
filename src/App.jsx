import React, { useState } from 'react';
import { SignIn } from './lua/SignIn.jsx';
import { ConceptGrid } from './lua/ConceptGrid.jsx';

// The screen map of the prototype: one entry per screen and state, its id is what ?screen= opens.
const SCREENS = {
  'sign-in': ({ go }) => <SignIn onContinue={() => go('grid')} />, // Figma 1.0 Default
  grid: ({ go }) => <ConceptGrid onSignOut={() => go('sign-in')} />, // Figma 5.0 Default (opens through 5.1 Loading)
  review: ({ go }) => <ConceptGrid initialReview onSignOut={() => go('sign-in')} />, // Figma 7.0 Default: review mode of the first concept
  'grid-loading': ({ go }) => <ConceptGrid isLoading onSignOut={() => go('sign-in')} />, // Figma 5.1 Loading, held
  'grid-empty': ({ go }) => <ConceptGrid state="empty" onSignOut={() => go('sign-in')} />, // Figma 5.3 Empty
  'grid-no-results': ({ go }) => <ConceptGrid state="no-results" onSignOut={() => go('sign-in')} />, // Figma 5.4 No results
  'grid-no-matches': ({ go }) => <ConceptGrid state="no-matches" onSignOut={() => go('sign-in')} />, // Figma 5.5 No matches
  'grid-error': ({ go }) => <ConceptGrid state="error" onSignOut={() => go('sign-in')} />, // Figma 5.6 Couldn't load
  'grid-generation-failed': ({ go }) => <ConceptGrid state="generation-failed" onSignOut={() => go('sign-in')} />, // Figma 6.13 Generation failed
  // The Add flow with sample input (Figma 6.1 to 6.7, 6.11, 6.12): for presenting without files or links at hand.
  ...Object.fromEntries(['link', 'images', 'profiles', 'outfits', 'no-images', 'wrong-file'].map((demo) => [`add-${demo}`, ({ go }) => <ConceptGrid state={`add-${demo}`} onSignOut={() => go('sign-in')} />])),
  profiles: ({ go }) => <ConceptGrid section="profiles" onSignOut={() => go('sign-in')} />, // Figma 8.0 Profiles
  models: ({ go }) => <ConceptGrid section="profiles" profilesTab="models" onSignOut={() => go('sign-in')} />, // Figma 8.2 Models
  'review-loading': ({ go }) => <ConceptGrid initialReview reviewLoading onSignOut={() => go('sign-in')} />, // Figma 7.19 Loading, held
};

export function App({ initial }) {
  const [screen, setScreen] = useState(SCREENS[initial] ? initial : 'sign-in');
  const Screen = SCREENS[screen];
  const go = (id) => { window.scrollTo(0, 0); setScreen(id); };
  return <Screen key={screen} go={go} />;
}
