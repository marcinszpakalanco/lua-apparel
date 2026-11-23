# Lua Apparel: concept review prototype

A clickable prototype of the internal tool for reviewing apparel concepts. Built from Serenity 2.0 (React Aria Components, Serenity tokens and motion patterns) with the local Lua colours. A prototype is for trying a flow, never production code.

Design source: https://www.figma.com/design/Xw0XvhMti4yF8cDW03FW6B/Lua--Apparel

```sh
npm install
npm run dev      # open the address it prints
npm run build
```

Screens (`?screen=<id>`): `sign-in`, `grid`, `grid-loading`, `grid-empty`, `grid-no-results`, `grid-no-matches`, `grid-error`, `grid-generation-failed`, `review`, `review-loading`.

- **Demo bar** (`src/DemoBar.jsx`, spec `demo-bar.md`): a prototype tool fixed to the bottom edge with one tag per state; a tag sets `?screen=<id>` and remounts the app, pressing the selected tag again returns to `grid`. `?bar=0` turns it off (use it for QA and screenshots); below 1024 px it is hidden. Unlike the reference, the stage is not a scroll container: this prototype scrolls the window, so the bar is fixed and the app gets the viewport minus the bar through `--lua-vh`. No feature switches yet. The tags "Add a link", "Add images" (the reference photo `public/add/winter-walk.jpg`, which then asks to choose between its two outfits), "Add profiles", "Link without images" and "Wrong file" (`?screen=add-<demo>`) open the Add dialog and put sample input in, so the whole Add flow can be presented without files or links at hand; from there the presenter clicks through as usual.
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
- **Add flow** (`src/lua/AddFlow.jsx`, Figma 6.0 to 6.13): "Add" opens one dialog, no menu: a Links field (one link per line) and a drop zone for several images. Chosen images show as tiles (uploading for 1.1 s, then with a checkbox); a wrong type or a file over 20 MB shows as a file row with an error. A pasted link is "read" for 1.3 s and shows four sample images to untick; a link with `example.com` or ending in `/about` shows the no-images error; lines that are all Instagram profile links turn the button into "Import n profiles" (a toast, and 9 s later a badge on Notifications). Add shows "Looking for outfits" for 1.5 s; with exactly one image it then asks to choose between the two outfits of the reference photo (`public/add/outfit-1.jpg`, `outfit-2.jpg`); the chosen outfits become the concepts `public/concepts/winter-1.jpg` and `winter-2.jpg`, generated in Figma from the photo, otherwise it closes. The grid gets one generating tile per concept, side by side on top of the columns, and, after 5 s, a "n concepts added" toast whose "View" scrolls to the first. `grid-generation-failed` holds the failure: the placeholder stays and a danger toast offers "Try again". Nothing is uploaded, read or generated.
- **Review mode** (`src/lua/Review.jsx`, Figma 7.0 to 7.11, `?screen=review`): a card opens one concept in a column of at most 720 px. The view toggle (Tri-view, Layout, Reference) sits on the row of the name; a History list under the details replaces the version switch; three votes kept per concept for the session, details, previous and next (buttons, Shift + Arrow Left / Right, K / J), Escape or the back button returns to the grid at the scroll position it was left at; the logo and Home always go to the start of the grid (no filter, no search, top of the page). The AI Copilot pane answers with one canned reply. The reference photo opens a dialog with three photos. Only "Linen wrap dress" has a generated tri-view; other concepts show their own image in the front slot, and every concept shows the same sample details, layout and reference.
- **Tooltips** (`src/serenity/Tooltip.jsx`, per the Serenity Tooltip page): 1500 ms on hover, at once on keyboard focus, 4 px from the trigger, never on touch. Icon-only buttons repeat their name; labelled actions (Add, the filter, Newest, View) get a short description. Cancel and the submit buttons of the dialogs and the concept cards have none.
- **Grid entrance** (`src/lua/useScrollReveal.js`, GSAP ScrollTrigger): a card rises 24 px and fades in; first screen 600 ms with 65 ms between cards, on scroll 550 ms with 70 ms; a cascade never takes longer than 0.8 s; each card animates once; easing `cubic-bezier(0, 0, 0, 1)`. A batch is ordered by position because the masonry columns are separate in the DOM. Hover and keyboard focus zoom the image to 104.5% over 450 ms and darken the name. These values follow the designer's grid animation spec and sit outside the Serenity motion tokens on purpose.
- **Images**: `public/concepts`, 30 JPGs about 500 px wide, exported from the Figma screen 5.0.
- **Not done**: the Serenity QA (axe, screenshots at 1440, 768 and 390, token lint) has not been run; Light only.
- Profiles (`?screen=profiles`, `?screen=models`; Figma 8.0 and 8.2): the Profiles item of the navigation opens `src/lua/Profiles.jsx` inside the grid shell: the Profiles / Models switch with a count in each button (the local Figma component "ToggleButton: Profiles"), 24 sample profiles (collage of four concept images; 24 generated profile photos in `public/people/p1…p24.jpg`) and two models (`public/people/model-*.jpg`, 254 × 420 exports from Figma). Not built yet: the profile page, the model page, the New model dialog, the states of section 8 and the model switch in review; cards do not open anything.
- Review: the striped description lists start with the dark row, and a comment can carry a photo under its text (96 × 128), as in Figma since Nov 23, 2026.
