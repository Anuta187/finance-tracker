import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { nanoid } from 'nanoid';
import { z } from 'zod';

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173', credentials: true }));
app.use(express.json());

// --- DB init ---
const db = new Database('./data.db');
db.pragma('journal_mode = WAL');

db.prepare(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
  )
`).run();

db.prepare(`
  CREATE TABLE IF NOT EXISTS transactions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('income','expense')),
    amount REAL NOT NULL,
    category TEXT NOT NULL,
    date TEXT NOT NULL,
    note TEXT DEFAULT '',
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )
`).run();

// --- Helpers ---
const JWT_SECRET = process.env.JWT_SECRET || 'dev';
const signToken = (user) => jwt.sign({ uid: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

const auth = (req, res, next) => {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = { id: payload.uid, email: payload.email };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// --- Schemas ---
const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

const loginSchema = registerSchema;

const txSchema = z.object({
  type: z.enum(['income','expense']),
  amount: z.number().positive(),
  category: z.string().min(1),
  date: z.string(), // ISO
  note: z.string().optional().default('')
});

// --- Auth routes ---
app.post('/auth/register', (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Bad payload' });

  const { email, password } = parsed.data;
  const existing = db.prepare(`SELECT id FROM users WHERE email=?`).get(email);
  if (existing) return res.status(409).json({ error: 'Email exists' });

  const id = nanoid();
  const password_hash = bcrypt.hashSync(password, 10);
  const created_at = new Date().toISOString();
  db.prepare(`INSERT INTO users (id,email,password_hash,created_at) VALUES (?,?,?,?)`)
    .run(id, email, password_hash, created_at);

  const token = signToken({ id, email });
  res.json({ token, user: { id, email } });
});

app.post('/auth/login', (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Bad payload' });

  const { email, password } = parsed.data;
  const user = db.prepare(`SELECT * FROM users WHERE email=?`).get(email);
  if (!user) return res.status(401).json({ error: 'Invalid creds' });
  const ok = bcrypt.compareSync(password, user.password_hash);
  if (!ok) return res.status(401).json({ error: 'Invalid creds' });

  const token = signToken(user);
  res.json({ token, user: { id: user.id, email: user.email } });
});

app.get('/me', auth, (req, res) => {
  res.json({ user: { id: req.user.id, email: req.user.email } });
});

// --- Transactions ---
app.get('/transactions', auth, (req, res) => {
  const list = db.prepare(`SELECT * FROM transactions WHERE user_id=? ORDER BY date DESC, created_at DESC`)
    .all(req.user.id);
  res.json(list);
});

app.post('/transactions', auth, (req, res) => {
  const parsed = txSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Bad payload' });

  const t = parsed.data;
  const id = nanoid();
  const created_at = new Date().toISOString();
  db.prepare(`INSERT INTO transactions (id,user_id,type,amount,category,date,note,created_at)
              VALUES (?,?,?,?,?,?,?,?)`)
    .run(id, req.user.id, t.type, t.amount, t.category, t.date, t.note || '', created_at);

  const row = db.prepare(`SELECT * FROM transactions WHERE id=?`).get(id);
  res.status(201).json(row);
});

app.delete('/transactions/:id', auth, (req, res) => {
  db.prepare(`DELETE FROM transactions WHERE id=? AND user_id=?`).run(req.params.id, req.user.id);
  res.status(204).end();
});

const port = Number(process.env.PORT || 4000);
app.listen(port, () => console.log(`API on http://localhost:${port}`));
app.get('/', (req, res) => res.send('API is up'));


