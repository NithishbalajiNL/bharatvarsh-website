# Bharatvarsh website

Bharatvarsh, South Indian Divine Fine Arts: tailor-made home temples and rare Tanjore paintings.
Studio: 385, Road No. 22, Jubilee Hills, Hyderabad.

## Run it on localhost

You need **Node.js 18 or newer** (https://nodejs.org, LTS version).

**Easiest:** double-click `start.bat`. It installs everything the first time and opens http://localhost:3000.

**Or from the VS Code terminal** (Terminal > New Terminal):

```bash
npm install          # install libraries (first time, or after package.json changes)
npm run dev          # http://localhost:3000, restarts when server.js or .env changes
npm start            # same, without auto-restart (use this for production)
```

## Developer setup (one time)

Double-click `setup-dev.bat`. It installs Node.js and Git if missing, the VS Code extensions below, and the project libraries.

| Tool                                                           | What it does                                       |
| -------------------------------------------------------------- | -------------------------------------------------- |
| Prettier                                                       | Formats HTML, CSS and JS on save                   |
| ESLint + Error Lens                                            | Shows JavaScript mistakes inline as you type       |
| Auto Rename Tag, Path Intellisense, HTML CSS Support, CSS Peek | Faster HTML/CSS editing                            |
| Color Highlight                                                | Shows colours in the CSS                           |
| Thunder Client                                                 | Test the `/api/leads` back end from inside VS Code |
| DotENV                                                         | Highlights the `.env` settings file                |
| GitLens                                                        | Version history (with Git)                         |
| Code Spell Checker                                             | Catches typos in page text                         |
| EditorConfig                                                   | Keeps indentation consistent                       |

Recommended VS Code settings (File > Preferences > Settings): turn on **Format On Save** and set **Default Formatter** to Prettier.

## Quality checks

```bash
npm run lint         # find JavaScript problems
npm run lint:fix     # fix what can be fixed automatically
npm run format       # format every file with Prettier
npm run check        # lint + format check (run before publishing)
```

Stop the server with `Ctrl + C`.

## Project structure

```
bharatvarsh project/
├── server.js            Express back end: serves the site, security headers, compression, saves enquiries
├── package.json         Project info and npm scripts
├── start.bat            Double-click to run on Windows
├── setup-dev.bat        One-time developer setup (Node, Git, VS Code extensions)
├── .env                 Local settings (PORT); copy of .env.example
├── eslint.config.mjs    JavaScript checking rules (front end + back end)
├── .prettierrc.json     Formatting rules
├── data/
│   └── leads.csv        Every form enquiry (created automatically, opens in Excel)
└── public/              The website itself
    ├── index.html       All page text and sections
    ├── css/style.css    Colours, fonts, layout (colours at the top under :root)
    ├── js/main.js       Temple-door entrance, WhatsApp links, callback form
    ├── js/chat.js       "Plan your temple" lead chat (questions are at the top)
    └── assets/images/   Photos
```

## How leads come in

1. **WhatsApp and Call** are the main buttons everywhere (header, hero, contact section, floating buttons).
2. **"Plan your temple" chat** (bottom-left button): fixed questions about the project, home, space, style, materials, deity, timeline and investment. Answers are saved to `data/consultations.csv`, one column per question. To change the questions, edit `STEPS` in `public/js/chat.js` and keep `CONSULT_FIELDS` in `server.js` matching.
3. **Callback form** (last, in the contact section): saved to `data/leads.csv`.

## How the callback form works

When a visitor sends the form:

1. It is saved as a new row in `data/leads.csv` (time, name, phone, city, requirement, budget, timeline, notes).
2. WhatsApp opens with their details filled in, addressed to +91 89199 15758.

## Common edits

- **WhatsApp number:** `WHATSAPP_NUMBER` at the top of `public/js/main.js`, plus the `tel:` links in `public/index.html`.
- **Port:** change `PORT` in `.env`.
- **Photos:** put new images in `public/assets/images/` and update the `src` in `index.html`.
