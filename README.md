# Lua Apparel: concept review prototype

A clickable prototype of the internal tool for reviewing apparel concepts. Built from Serenity 2.0 (React Aria Components, Serenity tokens and motion patterns) with the local Lua colours. A prototype is for trying a flow, never production code.

Design source: https://www.figma.com/design/Xw0XvhMti4yF8cDW03FW6B/Lua--Apparel

```sh
npm install
npm run dev      # open the address it prints
npm run build
```

Screens (`?screen=<id>`): `sign-in`, `grid`, `grid-loading`.

- `src/App.jsx`: the screen map.
- `src/lua/`: the screens, the sample data, the icons and `useScrollReveal` (the grid entrance: GSAP and ScrollTrigger).
- `src/serenity/`: Serenity components over React Aria.
- `src/styles/tokens.css` and `src/styles/motion.css` come from the Serenity plugin and are never edited by hand; `src/styles/lua.css` holds the local Lua tokens and the screens.

Every push to `main` deploys to Vercel.
