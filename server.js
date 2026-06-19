const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DB_FILE = path.join(__dirname, 'db.json');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Default DB state
const defaultState = {
  homeTeam: { name: 'HOME', shortName: 'HOM', score: 0, color: '#e63946' },
  awayTeam: { name: 'AWAY', shortName: 'AWY', score: 0, color: '#1d3557' },
  match: {
    minute: 0,
    status: 'PRE', // PRE, LIVE, HT, FT
    competition: 'PREMIER LEAGUE',
    period: '1ST',
    visible: true
  },
  events: []
};

// Initialize DB
function readDB() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultState, null, 2));
    return defaultState;
  }
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
  } catch {
    return defaultState;
  }
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// SSE clients for live push
let sseClients = [];

function pushUpdate(data) {
  sseClients.forEach(res => {
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  });
}

// --- ROUTES ---

// SSE endpoint for live scoreboard updates
app.get('/api/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const db = readDB();
  res.write(`data: ${JSON.stringify(db)}\n\n`);

  sseClients.push(res);
  req.on('close', () => {
    sseClients = sseClients.filter(c => c !== res);
  });
});

// Get full state
app.get('/api/state', (req, res) => {
  res.json(readDB());
});

// Update full state
app.post('/api/state', (req, res) => {
  const db = req.body;
  writeDB(db);
  pushUpdate(db);
  res.json({ ok: true });
});

// Score actions
app.post('/api/score/:team/:action', (req, res) => {
  const { team, action } = req.params;
  const db = readDB();
  const t = team === 'home' ? db.homeTeam : db.awayTeam;

  if (action === 'increment') t.score = Math.max(0, t.score + 1);
  if (action === 'decrement') t.score = Math.max(0, t.score - 1);

  writeDB(db);
  pushUpdate(db);
  res.json(db);
});

// Reset
app.post('/api/reset', (req, res) => {
  const fresh = JSON.parse(JSON.stringify(defaultState));
  writeDB(fresh);
  pushUpdate(fresh);
  res.json(fresh);
});

// Add match event (goal, card, etc.)
app.post('/api/event', (req, res) => {
  const db = readDB();
  const event = { id: Date.now(), ...req.body };
  db.events = [event, ...db.events].slice(0, 20);
  writeDB(db);
  pushUpdate(db);
  res.json(db);
});

app.listen(PORT, () => {
  console.log(`⚽ Scoreboard server running at http://localhost:${PORT}`);
  console.log(`   OBS Overlay:  http://localhost:${PORT}/overlay.html`);
  console.log(`   Admin Panel:  http://localhost:${PORT}/admin.html`);
});
