# Momento marketing site

A responsive editorial marketing site for Momento, with personal circle sign-ups, team enquiries, a browser-based voice preview and an HR allowance calculator.

## Run

```sh
npm install
npm run db:push
npm run dev
```

The development server runs on port 3000. Create a production build with `npm run build` and serve it with `npm start`.

## Structure

- `src/pages/Home.tsx` — page content and section composition
- `src/components/` — hero physics, voice recorder, magnetic CTA and lead forms
- `src/App.css` — responsive visual system and interaction styles
- `api/leadRouter.ts` — validated sign-up and enquiry endpoints
- `db/schema.ts` — persistent lead tables
- `public/images/` — responsive original product imagery
- `public/fonts/` — self-hosted Archivo variable font and its OFL license

## Notes

The voice preview remains in the current browser tab and is not uploaded. The allowance calculator multiplies headcount by €60 and does not estimate tax savings. Sign-ups and enquiries are stored in the configured database; no email delivery is implied.

## GitHub Pages

The workflow in `.github/workflows/pages.yml` builds the frontend with `VITE_GITHUB_PAGES=true` and publishes `dist/public` to `https://thecsdoctor.github.io/momento/`.

GitHub Pages is static, so its forms are explicitly presented as a browser-only demo. Entries stay in the visitor's local storage, are never sent to Momento, and can be cleared from the confirmation dialog. The full database-backed flow remains available when the Hono server is running.

To test that build locally:

```sh
VITE_GITHUB_PAGES=true npm run build
```
