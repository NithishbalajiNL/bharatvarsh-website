/**
 * Bharatvarsh website - local server
 * Serves the site from /public and stores form enquiries in data/leads.csv
 *
 *   npm install
 *   npm start        -> http://localhost:3000
 *   npm run dev      -> same, restarts when server.js changes
 */
require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const compression = require('compression');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const LEADS_FILE = path.join(DATA_DIR, 'leads.csv');
const FIELDS = ['name', 'phone', 'city', 'interest', 'message'];

// "Plan your temple" chat answers. Keys must match STEPS in public/js/chat.js
const CONSULT_FILE = path.join(DATA_DIR, 'consultations.csv');
const CONSULT_FIELDS = [
  'name',
  'phone',
  'city',
  'project',
  'home',
  'stage',
  'space',
  'style',
  'materials',
  'deity',
  'timeline',
  'budget',
  'callTime'
];

const app = express();

// Security headers. The CSP allows Google Fonts and the inline styles the page uses.
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:'],
        connectSrc: ["'self'"],
        upgradeInsecureRequests: null
      }
    }
  })
);
app.use(compression());
app.use(express.json({ limit: '20kb' }));
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));

// ---- CSV helpers ----
// Quote a value for CSV and neutralise spreadsheet formulas,
// but keep phone numbers like +91 98765 43210 as they are
function csvCell(value) {
  let v = String(value ?? '')
    .replace(/[\r\n]+/g, ' ')
    .trim()
    .slice(0, 500);
  if (/^[=@]/.test(v) || /^[+-](?![\d\s-]+$)/.test(v)) v = "'" + v;
  return '"' + v.replace(/"/g, '""') + '"';
}

// Each file keeps a header row. If the fields change, the old file is kept
// as <name>-<date>.csv and a fresh one is started.
function ensureCsv(file, fields) {
  const header = ['received_at', ...fields].join(',');
  if (fs.existsSync(file)) {
    const firstLine = fs.readFileSync(file, 'utf8').split(/\r?\n/)[0];
    if (firstLine !== header) {
      const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
      fs.renameSync(file, file.replace(/\.csv$/, `-${stamp}.csv`));
    }
  }
  if (!fs.existsSync(file)) fs.writeFileSync(file, header + '\n');
}

function appendCsv(file, fields, record, cb) {
  const row = [new Date().toISOString(), ...fields.map((f) => record[f])].map(csvCell).join(',');
  fs.appendFile(file, row + '\n', cb);
}

fs.mkdirSync(DATA_DIR, { recursive: true });
ensureCsv(LEADS_FILE, FIELDS);
ensureCsv(CONSULT_FILE, CONSULT_FIELDS);

app.post('/api/leads', (req, res) => {
  const lead = req.body || {};
  const name = String(lead.name || '').trim();
  const phone = String(lead.phone || '').trim();

  if (!name || !phone) {
    return res.status(400).json({ ok: false, error: 'Name and phone are required.' });
  }
  if (!/^[+\d][\d\s-]{6,17}$/.test(phone)) {
    return res.status(400).json({ ok: false, error: 'Please enter a valid phone number.' });
  }

  appendCsv(LEADS_FILE, FIELDS, lead, (err) => {
    if (err) {
      console.error('Could not save lead:', err);
      return res.status(500).json({ ok: false, error: 'Could not save your enquiry.' });
    }
    console.log(`New lead: ${name} (${phone})`);
    res.json({ ok: true });
  });
});

app.post('/api/consultations', (req, res) => {
  const answers = req.body || {};
  const name = String(answers.name || '').trim();
  const phone = String(answers.phone || '').trim();

  if (!name || !phone) {
    return res.status(400).json({ ok: false, error: 'Name and phone are required.' });
  }
  if (!/^[+\d][\d\s-]{6,17}$/.test(phone)) {
    return res.status(400).json({ ok: false, error: 'Please enter a valid phone number.' });
  }

  appendCsv(CONSULT_FILE, CONSULT_FIELDS, answers, (err) => {
    if (err) {
      console.error('Could not save consultation:', err);
      return res.status(500).json({ ok: false, error: 'Could not save your answers.' });
    }
    console.log(`New temple brief: ${name} (${phone}) - ${answers.project || ''}`);
    res.json({ ok: true });
  });
});

app.get('/api/health', (_req, res) => res.json({ ok: true }));

// Anything else -> home page
app.use((_req, res) => res.status(404).sendFile(path.join(__dirname, 'public', 'index.html')));

app.listen(PORT, () => {
  console.log(
    `\n  Bharatvarsh website running at http://localhost:${PORT}\n  Form leads:    ${LEADS_FILE}\n  Temple briefs: ${CONSULT_FILE}\n`
  );
});
