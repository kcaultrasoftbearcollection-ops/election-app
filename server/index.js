const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const db = require('./db');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.SERVER_PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';

function inferRoleFromUsername(username) {
  const normalized = (username || '').toLowerCase();
  if (normalized === 'government' || normalized === 'admin') return 'government';
  if (normalized === 'civilian') return 'civilian';
  return 'civilian';
}

async function initializeDatabase() {
  await db.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(100) UNIQUE NOT NULL,
      password_plain VARCHAR(255) NOT NULL,
      display_name VARCHAR(255)
    )
  `);

  const [columns] = await db.query("SHOW COLUMNS FROM users LIKE 'role'");
  if (columns.length === 0) {
    await db.query("ALTER TABLE users ADD COLUMN role VARCHAR(50) NOT NULL DEFAULT 'civilian'");
  }

  const defaultUsers = [
    { username: 'civilian', password_plain: 'password', display_name: 'Civilian Voter', role: 'civilian' },
    { username: 'government', password_plain: 'password', display_name: 'Government User', role: 'government' },
    { username: 'admin', password_plain: 'password', display_name: 'Administrator', role: 'government' }
  ];

  for (const user of defaultUsers) {
    await db.query(
      `INSERT INTO users (username, password_plain, display_name, role)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         password_plain = VALUES(password_plain),
         display_name = VALUES(display_name),
         role = VALUES(role)`,
      [user.username, user.password_plain, user.display_name, user.role]
    );
  }

  // Ensure constituency_id column exists and assign a default constituency to the demo civilian user if possible
  const [cCols] = await db.query("SHOW COLUMNS FROM users LIKE 'constituency_id'");
  if (cCols.length === 0) {
    await db.query('ALTER TABLE users ADD COLUMN constituency_id INT NULL');
  }

  try {
    const [rows] = await db.query("SELECT id FROM constituencies WHERE name = ? LIMIT 1", ['Ang Mo Kio']);
    if (rows && rows[0] && rows[0].id) {
      const amkId = rows[0].id;
      await db.query("UPDATE users SET constituency_id = ? WHERE username = ?", [amkId, 'civilian']);
    }
  } catch (err) {
    // ignore if constituencies table is not present yet
  }
}

// Simple auth route: checks users table for username and password_plain
app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Missing credentials' });

  try {
    const [rows] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
    const user = rows[0];
    if (!user || user.password_plain !== password) return res.status(401).json({ error: 'Invalid credentials' });

    const role = user.role || inferRoleFromUsername(user.username);
    const payload = { username: user.username, role, displayName: user.display_name || user.username };
    if (user.constituency_id) payload.constituency_id = user.constituency_id;
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '2h' });
    res.json({ token, role, displayName: user.display_name || user.username, constituency_id: user.constituency_id || null });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Auth middleware
function authenticate(req, res, next) {
  const header = req.headers['authorization'];
  if (!header) return res.status(401).json({ error: 'Missing auth header' });
  const parts = header.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') return res.status(401).json({ error: 'Bad auth header' });
  const token = parts[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// Return GeoJSON file for boundaries (supports optional ?year=YYYY; falls back to default file)
app.get('/api/boundaries', authenticate, (req, res) => {
  const year = req.query.year;
  let file;
  if (year) {
    const candidate = path.join(__dirname, 'seed', `constituencies_${year}.geojson`);
    if (fs.existsSync(candidate)) file = candidate;
  }
  if (!file) file = path.join(__dirname, 'seed', 'constituencies.geojson');
  if (!fs.existsSync(file)) return res.status(404).json({ error: 'GeoJSON not found' });
  const raw = fs.readFileSync(file, 'utf8');
  res.type('application/json').send(raw);
});

// Serve small sample JSON datasets
app.get('/api/parties', authenticate, (req, res) => {
  const file = path.join(__dirname, 'data', 'parties.json');
  if (!fs.existsSync(file)) return res.json([]);
  res.json(require(file));
});

app.get('/api/candidates', authenticate, (req, res) => {
  const file = path.join(__dirname, 'data', 'candidates.json');
  if (!fs.existsSync(file)) return res.json([]);
  res.json(require(file));
});

// Results endpoint supports ?year=YYYY&constituency=Name&party=CODE filters
app.get('/api/results', authenticate, (req, res) => {
  const file = path.join(__dirname, 'data', 'results.json');
  if (!fs.existsSync(file)) return res.json([]);
  try {
    const all = require(file);
    const { year, constituency, party } = req.query;
    let filtered = all;
    if (year) filtered = filtered.filter(r => String(r.year) === String(year));
    if (constituency) filtered = filtered.filter(r => r.constituency === constituency);
    if (party) filtered = filtered.filter(r => r.party === party);

    // enforce civilian scope: restrict to user's constituency if role is civilian and constituency_id present
    if (req.user && req.user.role === 'civilian' && req.user.constituency_id) {
      // attempt to resolve constituency name from DB for constituency_id
      (async () => {
        try {
          const [rows] = await db.query('SELECT name FROM constituencies WHERE id = ?', [req.user.constituency_id]);
          if (rows && rows[0] && rows[0].name) {
            filtered = filtered.filter(r => r.constituency === rows[0].name);
          }
        } catch (err) {
          // ignore DB errors and return filtered as-is
        }
        res.json(filtered);
      })();
      return;
    }

    res.json(filtered);
  } catch (err) {
    console.error('Failed to read results', err);
    res.status(500).json({ error: 'Failed to read results' });
  }
});

// Endpoint to return current user info (decoded from token) and constituency details if available
app.get('/api/me', authenticate, async (req, res) => {
  const userInfo = { username: req.user.username, role: req.user.role, displayName: req.user.displayName || req.user.username };
  if (req.user.constituency_id) {
    try {
      const [rows] = await db.query('SELECT id, name, code FROM constituencies WHERE id = ?', [req.user.constituency_id]);
      if (rows && rows[0]) userInfo.constituency = rows[0];
    } catch (err) {
      // ignore
    }
  }
  res.json(userInfo);
});

initializeDatabase()
  .then(() => {
    app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Failed to initialize database', err);
    process.exit(1);
  });
