# Bharatvarsh website

Bharatvarsh, South Indian Divine Fine Arts: tailor-made home temples and rare Tanjore paintings.
Studio: 385, Road No. 22, Jubilee Hills, Hyderabad.

Two pages share one design system:

- **Home temples** (`/`): door entrance, hero, home temple types, Darshan gallery with a viewer,
  craft and materials, Tanjore art, process, testimonials, visit and callback form.
- **Artifacts** (`/artifacts/`): featured pieces, collections, the Tanjore room, studio, enquiry.

## Run it on localhost

You need **Node.js 18 or newer** (https://nodejs.org, LTS version).

**Easiest:** double-click `start.bat`. It installs everything the first time and opens http://localhost:3000.

**Or from the VS Code terminal** (Terminal > New Terminal):

```bash
npm install          # install libraries (first time, or after package.json changes)
npm run dev          # http://localhost:3000, restarts when server.js or .env changes
npm start            # same, without auto-restart
```

## Live website

- **Live site:** https://bharatvarshindia.vercel.app (Vercel project `bharatvarsh-website`)
- **Code:** private GitHub repo `NithishbalajiNL/bharatvarsh-website`
- **Publishing an update:** edit files here, then double-click `push.bat`.
  GitHub receives the changes and Vercel publishes them in about a minute.
- On Vercel the site is served as static files from `public/`. WhatsApp and Call work everywhere;
  the chat and callback form save to CSV only when running locally (`start.bat`).

## Project structure

```
bharatvarsh project/
├── server.js              Express back end: serves the site, security headers, saves enquiries
├── vercel.json            Vercel settings: security headers, image caching
├── data/                  Enquiries saved locally (leads.csv, consultations.csv)
└── public/                The website
    ├── index.html         Home temples page
    ├── artifacts/
    │   ├── index.html     Artifacts page
    │   └── img/           Artifact photos (WebP + JPEG, several widths)
    ├── assets/img/        Temple and Tanjore photos (WebP + JPEG, several widths)
    ├── css/style.css      The whole design system: colours and fonts at the top under :root
    ├── js/boot.js         Runs first: decides whether the entrance door plays
    ├── js/main.js         Motion, gallery viewer, materials, testimonials, callback form
    ├── js/chat.js         "Plan your temple" chat (questions are at the top)
    └── 404.html           Page-not-found
```

## Common edits

- **Testimonials:** open `public/js/main.js` and add real client words to `TESTIMONIALS`
  (quote, name, place, project). The "In Their Words" section appears by itself once the list
  has at least one entry. Use only words a client actually gave you.
- **Phone / WhatsApp number:** search for `918919915758` and `89199 15758` in `public/`.
- **Colours and fonts:** the `:root` block at the top of `public/css/style.css`.
- **Chat questions:** edit `STEPS` in `public/js/chat.js` and keep `CONSULT_FIELDS` in `server.js` matching.

## Images

Every photo is published in several widths, each as WebP with a JPEG fallback, for example
`assets/img/pooja-arch-576.webp` and `assets/img/pooja-arch-576.jpg`. Pages pick the right size
for each screen. To replace a photo, keep the same name and widths, or ask for the images to be
regenerated. Use only photos you own or have permission to publish, without anyone else's
watermark.

## Quality checks

```bash
npm run lint         # find JavaScript problems
npm run format       # format every file with Prettier
npm run check        # lint + format check (run before publishing)
```

## How leads come in

1. **WhatsApp and Call** buttons everywhere (header, hero, sections, floating buttons, mobile bar).
2. **"Plan your temple" chat:** answers are saved to `data/consultations.csv` when running locally,
   and the visitor can send the brief on WhatsApp.
3. **Callback form** (Visit section): saved to `data/leads.csv` locally, then WhatsApp opens with
   the details addressed to +91 89199 15758.

## Opening build (hero)

`public/js/build.js` draws the mandapam as a plan, raises it into a 3D model, fills in granite,
teak and brass, turns the camera to the front and dissolves into the hero photograph. It is plain
CSS 3D (no library), textured with crops of the photo in `public/assets/build/`, and it ends at the
same size and place as the mandapam in the photo.

The page opens paused on the drawn plan. **Play** runs the build; **Scroll** (or scrolling) scrubs
through it while the hero is pinned (`.hero-pin`, 260svh). Visitors who prefer reduced motion get
the photo only (`public/js/boot.js` adds `html.build-on` otherwise). Add `#build=0.84` to the URL
to freeze one moment when tuning.

## Page order (December 2026)

Hero (3D build) · Home Temples (rotating cards) · Process · Wood & Stone (Teak / Granite tabs) ·
Darshan (one project sheet at a time) · The Studio (short) · Tanjore Art · Artifacts · Visit.
An Athangudi tile band (`.tiles`) marks the move into the Studio; colours stay teak, brass,
kumkum and red oxide for the Chettinad and Kerala feel.

To retune the build textures after changing the hero photo, run
`python tools/make_build_textures.py <hero photo>` (see the script for details).

## Other moving parts

- `public/js/rail.js`: the Home Temples cards turn by themselves (01 / 05 counter, Prev / Next);
  the Wood & Stone tabs; the Darshan viewer, which turns every few seconds while on screen.
- Section drawings (`.drawing`, `.sheet2`): plan and elevation line drawings that draw themselves
  as a section arrives. In Wood & Stone each drawing gives way to the photo of the finished piece.
