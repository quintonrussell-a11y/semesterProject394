require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
 
const app = express();
const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'change_me_in_production';
 
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
});
 
async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      username VARCHAR(100) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS posts (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      image_url TEXT NOT NULL,
      caption TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);
 
  const existing = await pool.query("SELECT id FROM users WHERE username = $1", [process.env.APP_USERNAME || 'student']);
  if (existing.rowCount === 0) {
    const hash = await bcrypt.hash(process.env.APP_PASSWORD || 'cmps394rocks', 10);
    await pool.query("INSERT INTO users (username, password_hash) VALUES ($1, $2)", [process.env.APP_USERNAME || 'student', hash]);
    console.log('✅ Seeded user');
  }
}
 
app.use(cors());
app.use(express.json());
 
function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorized' });
  try {
    req.user = jwt.verify(header.split(' ')[1], JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Unauthorized' });
  }
}
 
app.get('/health', (_, res) => res.json({ status: 'ok' }));
 
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  const result = await pool.query("SELECT * FROM users WHERE username = $1", [username]);
  if (result.rowCount === 0) return res.status(401).json({ error: 'Invalid credentials' });
  const valid = await bcrypt.compare(password, result.rows[0].password_hash);
  if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: '8h' });
  res.json({ token, username });
});
 
app.get('/api/posts', requireAuth, async (req, res) => {
  const result = await pool.query("SELECT * FROM posts ORDER BY created_at DESC");
  res.json(result.rows);
});
 
app.post('/api/posts', requireAuth, async (req, res) => {
  const { title, image_url, caption } = req.body;
  if (!title || !image_url) return res.status(400).json({ error: 'title and image_url required' });
  const result = await pool.query(
    "INSERT INTO posts (title, image_url, caption) VALUES ($1, $2, $3) RETURNING *",
    [title, image_url, caption]
  );
  res.json(result.rows[0]);
});
 
initDB().then(() => app.listen(PORT, () => console.log(`🚀 Running on port ${PORT}`)));
