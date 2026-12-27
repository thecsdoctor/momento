# Momento

Momento’s editorial landing page, built with plain HTML, CSS and deferred vanilla JavaScript. The published runtime has no framework, runtime package or external asset dependency.

## Run locally

No installation or build step is required:

```sh
python3 -m http.server 3000
```

Open `http://localhost:3000`.

## Configure real launch data

Edit `config.js`. Empty values intentionally leave visible placeholders and prevent submissions from being simulated.

- `waitlistEndpoint`: HTTPS endpoint accepting a JSON `POST` for waitlist sign-ups
- `teamsEnquiryEndpoint`: optional JSON `POST` endpoint for Teams enquiries
- `teamsEmail`: fallback Teams enquiry destination; opens a pre-filled email draft when no endpoint is set
- `voiceSampleUrl`: real 15-second voice wish audio file
- `productImages`: verified sender, recipient and preference-vault UI captures
- `catalogue`: design, brand, card/gift price, shipping, delivery and country rows
- `legalName`, `legalAddress`, `contactEmail`, `privacyUrl`, `termsUrl`, `imprintUrl`: legal identity and documents
- `vatTreatment`, `cancellationTerms`, `fulfilmentTotal`: commercial terms and complete physical fulfilment cost

No testimonial, customer logo, user number, integration, infrastructure claim, catalogue price or delivery promise is fabricated. Social proof remains a marked placeholder until approved material is supplied.

## Published runtime

- `index.html` — semantic landing-page content, native dialogs and accessible forms
- `styles.css` — responsive editorial layout, liquid-glass dock, focus states and reduced-motion rules
- `config.js` — verified launch data and endpoints, empty by default
- `script.js` — calculator synchronisation, real POST/email flows, audio playback and purposeful motion
- `public/images/` — original Momento studio imagery
- `public/fonts/` — self-hosted Archivo variable font and OFL license

The waitlist implements pending, success and error states when its endpoint is configured. Teams enquiries carry the exact employee count from the single-step HR calculator. No details are saved to browser-local demo storage.

## GitHub Pages

The existing Actions workflow runs `node static-build.mjs` and publishes `dist/public`. The exporter copies the static runtime and `public/` assets, including `.nojekyll`.

Published site: `https://thecsdoctor.github.io/momento/`.
