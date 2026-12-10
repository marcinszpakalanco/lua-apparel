// The prototype and its scenarios. PrototypePanel (press ? on the page) lists them, and every one has its own address: ?screen=<id>.

export const prototype = {
  name: 'Lua Apparel', // the title of the panel
  type: 'web', // a responsive web app: it starts at the full window and sits in a phone browser at 390
  address: 'review.lua.com', // the address in the phone browser
};

// One entry per screen and per state, named as people say it, in the order of the flow. An id is an entry of SCREENS in src/App.jsx.
export const scenarios = [
  {
    group: 'Sign in',
    items: [
      { id: 'sign-in', name: 'Sign in' },
      { id: 'access-denied', name: 'Access denied' },
    ],
  },
  {
    group: 'Concepts',
    items: [
      { id: 'grid', name: 'Home' },
      { id: 'grid-loading', name: 'Loading' },
      { id: 'grid-empty', name: 'No concepts yet' },
      { id: 'grid-no-matches', name: 'No matches' },
      { id: 'grid-error', name: "Couldn't load" },
    ],
  },
  {
    group: 'Add',
    items: [
      { id: 'add-link', name: 'Add a link' },
      { id: 'add-images', name: 'Add images' },
      { id: 'add-outfits', name: 'Choose outfits' },
      { id: 'add-profiles', name: 'Import profiles' },
      { id: 'add-no-images', name: 'Link without images' },
      { id: 'add-wrong-file', name: 'Wrong file' },
      { id: 'grid-generation-failed', name: 'Generation failed' },
    ],
  },
  {
    group: 'Review',
    items: [
      { id: 'review', name: 'Review' },
      { id: 'review-loading', name: 'Review loading' },
    ],
  },
  {
    group: 'Profiles and models',
    items: [
      { id: 'profiles', name: 'Profiles' },
      { id: 'profile', name: 'Profile' },
      { id: 'profiles-loading', name: 'Profiles loading' },
      { id: 'profiles-empty', name: 'No profiles' },
      { id: 'profiles-error', name: "Profiles couldn't load" },
      { id: 'models', name: 'Models' },
      { id: 'model', name: 'Model' },
      { id: 'models-new', name: 'New model' },
      { id: 'models-empty', name: 'No models' },
      { id: 'model-failed', name: 'Model creation failed' },
    ],
  },
  {
    group: 'Notifications and Mine',
    items: [
      { id: 'notifications', name: 'Notifications' },
      { id: 'notifications-loading', name: 'Notifications loading' },
      { id: 'notifications-empty', name: 'No notifications' },
      { id: 'notifications-error', name: "Notifications couldn't load" },
      { id: 'mine', name: 'Mine' },
      { id: 'mine-empty', name: 'Mine empty' },
    ],
  },
  {
    group: 'Settings',
    items: [
      { id: 'settings', name: 'Account settings' },
      { id: 'settings-notifications', name: 'Notification settings' },
      { id: 'settings-personalization', name: 'Personalization' },
    ],
  },
  {
    group: 'Other prototypes',
    items: [
      { href: 'https://lua-apparel-extension.vercel.app', name: 'Chrome extension' },
    ],
  },
];
