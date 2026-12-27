# Momento in motion

An interactive motion-design checklist for Momento, built with plain HTML, CSS and vanilla JavaScript. It includes ten motion principles, twenty working interaction studies and browser-local test progress.

## Run locally

No package installation or build step is required.

```sh
python3 -m http.server 3000
```

Open `http://localhost:3000`.

## Published runtime

- `index.html` — semantic content and all twenty studies
- `styles.css` — responsive editorial layout, component states and reduced-motion rules
- `script.js` — deferred vanilla JavaScript for spring physics, gestures and interactive state
- `static-build.mjs` — dependency-free file-copy exporter for the existing Pages workflow
- `public/images/` — original Momento product imagery
- `public/fonts/` — self-hosted Archivo variable font and its OFL license

There are no runtime libraries, framework dependencies, API calls or external asset requests. Checklist progress is stored only in the current browser's local storage and does not sync across devices. Clearing browser data resets it.

## Motion and accessibility

The studies cover squash, hold-to-confirm, magnetic physics, directional navigation, skeleton handoff, progress morphing, origin-aware menus, layout reflow, velocity tilt, liquid fill, shared-element transitions, overscroll, staggered entrances, detents, directional tabs, swipeable toasts, measured accordions, copy feedback, scroll depth and timed undo.

Controls include keyboard alternatives, visible focus states and live feedback where appropriate. `prefers-reduced-motion` removes nonessential movement while preserving every interaction and all content.

## GitHub Pages

The existing workflow runs `node static-build.mjs` and publishes `dist/public`, containing only the HTML, CSS, JavaScript and `public/` assets. The published site is available at `https://thecsdoctor.github.io/momento/`.
