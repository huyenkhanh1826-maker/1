
import express from 'express';
import { createServer as createViteServer } from 'vite';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database('game.db');

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS user_state (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    opened_days TEXT,
    love_points INTEGER DEFAULT 0,
    current_streak INTEGER DEFAULT 0,
    last_opened_date TEXT,
    start_date TEXT,
    wardrobe TEXT,
    current_outfit TEXT
  )
`);

// Seed initial state if empty
const row = db.prepare('SELECT * FROM user_state WHERE id = 1').get();
if (!row) {
  const today = new Date().toISOString().split('T')[0];
  db.prepare(`
    INSERT INTO user_state (id, opened_days, love_points, current_streak, last_opened_date, start_date, wardrobe, current_outfit)
    VALUES (1, '[]', 0, 0, NULL, ?, '[]', '{}')
  `).run(today);
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Routes
  app.get('/api/state', (req, res) => {
    const state = db.prepare('SELECT * FROM user_state WHERE id = 1').get() as any;
    res.json({
      openedDays: JSON.parse(state.opened_days),
      lovePoints: state.love_points,
      currentStreak: state.current_streak,
      lastOpenedDate: state.last_opened_date,
      startDate: state.start_date,
      wardrobe: JSON.parse(state.wardrobe),
      currentOutfit: JSON.parse(state.current_outfit)
    });
  });

  app.post('/api/state', (req, res) => {
    const { openedDays, lovePoints, currentStreak, lastOpenedDate, startDate, wardrobe, currentOutfit } = req.body;
    db.prepare(`
      UPDATE user_state SET
        opened_days = ?,
        love_points = ?,
        current_streak = ?,
        last_opened_date = ?,
        start_date = ?,
        wardrobe = ?,
        current_outfit = ?
      WHERE id = 1
    `).run(
      JSON.stringify(openedDays),
      lovePoints,
      currentStreak,
      lastOpenedDate,
      startDate,
      JSON.stringify(wardrobe),
      JSON.stringify(currentOutfit)
    );
    res.json({ success: true });
  });

  app.post('/api/reset', (req, res) => {
    const { startDate } = req.body;
    
    // Use provided startDate or fallback to server local date
    let today = startDate;
    if (!today) {
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      today = `${year}-${month}-${day}`;
    }

    db.prepare('DELETE FROM user_state WHERE id = 1').run();
    db.prepare(`
      INSERT INTO user_state (id, opened_days, love_points, current_streak, last_opened_date, start_date, wardrobe, current_outfit)
      VALUES (1, '[]', 0, 0, NULL, ?, '[]', '{}')
    `).run(today);
    res.json({ success: true });
  });

  // Vite integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist/index.html'));
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
