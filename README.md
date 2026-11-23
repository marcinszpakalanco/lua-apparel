# Lua Apparel: concept review prototype

A clickable prototype of the internal tool for reviewing apparel concepts. Built from Serenity 2.0 (React Aria Components, Serenity tokens and motion patterns) with the local Lua colours. A prototype is for trying a flow, never production code.

Design source: https://www.figma.com/design/Xw0XvhMti4yF8cDW03FW6B/Lua--Apparel

```sh
npm install
npm run dev      # open the address it prints
npm run build
```

Screens (`?screen=<id>`): `sign-in`, `grid`, `grid-loading`, `grid-empty`, `grid-no-results`, `grid-no-matches`, `grid-error`, `review`, `review-loading`.

- `src/App.jsx`: the screen map.
- `src/lua/`: the screens, the sample data, the icons and `useScrollReveal` (the grid entrance: GSAP and ScrollTrigger).
- `src/serenity/`: Serenity components over React Aria.
- `src/styles/tokens.css` and `src/styles/motion.css` come from the Serenity plugin and are never edited by hand; `src/styles/lua.css` holds the local Lua tokens and the screens.

Every push to `main` deploys to Vercel.

## Prototype notes

Live: https://lua-apparel.vercel.app (Vercel project `lua-apparel`, production branch `main`). The link is public, with `noindex`.

- **Sign in** (`?screen=sign-in`): "Continue with Google" shows a pending state for 0.7 s and opens the grid; nobody is signed in. The collage is five strips tilted 8 degrees to the right that loop vertically, neighbours in opposite directions. Each column has its own speed in px per second (`SPEED` in `src/lua/SignIn.jsx`: 5, 18, 12, 8, 15); the loop duration is computed from the strip height, so no two columns move at the same pace. The strips stand still under reduced motion. The panel colour is `--lua-surface-collage` (#EBE3D8).
- **Concept grid** (`?screen=grid`, loading held at `?screen=grid-loading`): skeletons for 0.9 s, then 120 concepts (the 30 samples four times, each round in another order, see `src/lua/data.js`). The All / Women / Men filter and the search work; "Newest" and the cards do nothing yet. The avatar in the rail (`public/people/avatar.jpg`, from the Figma file) signs out.
- **Grid states** (Figma 5.3 to 5.6, SR-237): an EmptyState in place of the grid. A search with no hit shows *No results* (Clear search); a filter with no hit shows *No matches* (Clear filters); `grid-empty` holds the first-use state (Add reference opens the New reference dialog) and `grid-error` the load failure (Try again reloads through the skeletons).
- **Review loading** (Figma 7.19): a card opens through the loading state for 0.6 s; `review-loading` holds it.
- **Add flow** (`src/lua/AddFlow.jsx`, Figma 6.0 to 6.8): "Add" opens a menu. *Reference* opens a dialog with a drop zone, a file picker and a link field; submitting puts a generating tile on top of the first column and shows a toast, and after 5 s the tile becomes a sample concept ("Street look trench") with a "Concept added" toast whose "View" scrolls to it. *Instagram profiles* opens a dialog with one link per line; submitting shows an "Importing n profiles" toast and, 9 s later, a badge on Notifications. Nothing is uploaded or generated.
- **Review mode** (`src/lua/Review.jsx`, Figma 7.0 to 7.11, `?screen=review`): a card opens one concept in a column of at most 720 px. The view toggle (Tri-view, Layout, Reference) sits on the row of the name; a History list under the details replaces the version switch; three votes kept per concept for the session, details, previous and next (buttons, Shift + Arrow Left / Right, K / J), Escape or the back button returns to the grid at the scroll position it was left at; the logo and Home always go to the start of the grid (no filter, no search, top of the page). The AI Copilot pane answers with one canned reply. The reference photo opens a dialog with three photos. Only "Linen wrap dress" has a generated tri-view; other concepts show their own image in the front slot, and every concept shows the same sample details, layout and reference.
- **Tooltips** (`src/serenity/Tooltip.jsx`, per the Serenity Tooltip page): 1500 ms on hover, at once on keyboard focus, 4 px from the trigger, never on touch. Icon-only buttons repeat their name; labelled actions (Add, the filter, Newest, View) get a short description. Cancel and the submit buttons of the dialogs and the concept cards have none.
- **Grid entrance** (`src/lua/useScrollReveal.js`, GSAP ScrollTrigger): a card rises 24 px and fades in; first screen 600 ms with 65 ms between cards, on scroll 550 ms with 70 ms; a cascade never takes longer than 0.8 s; each card animates once; easing `cubic-bezier(0, 0, 0, 1)`. A batch is ordered by position because the masonry columns are separate in the DOM. Hover and keyboard focus zoom the image to 104.5% over 450 ms and darken the name. These values follow the designer's grid animation spec and sit outside the Serenity motion tokens on purpose.
- **Images**: `public/concepts`, 30 JPGs about 500 px wide, exported from the Figma screen 5.0.
- **Not done**: the Serenity QA (axe, screenshots at 1440, 768 and 390, token lint) has not been run; Light only.
