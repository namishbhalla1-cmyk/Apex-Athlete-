import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("apex_athlete.db");

// Initialize Database Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    age INTEGER,
    gender TEXT,
    height REAL,
    weight REAL,
    primary_sport TEXT,
    skill_tier TEXT,
    equipment_access TEXT,
    equipment_list TEXT,
    xp INTEGER DEFAULT 0,
    level INTEGER DEFAULT 1,
    streak INTEGER DEFAULT 0,
    last_active DATE,
    avatar_config TEXT,
    badges TEXT DEFAULT '[]',
    theme TEXT DEFAULT 'midnight',
    goal TEXT
  );
`);

// Ensure columns exist for older databases
try {
  db.prepare("ALTER TABLE users ADD COLUMN badges TEXT DEFAULT '[]'").run();
} catch (e) {}
try {
  db.prepare("ALTER TABLE users ADD COLUMN theme TEXT DEFAULT 'midnight'").run();
} catch (e) {}
try {
  db.prepare("ALTER TABLE users ADD COLUMN avatar_config TEXT").run();
} catch (e) {}
try {
  db.prepare("ALTER TABLE users ADD COLUMN goal TEXT").run();
} catch (e) {}

db.exec(`
  CREATE TABLE IF NOT EXISTS custom_plans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    name TEXT,
    exercises TEXT, -- JSON string
    created_at DATE DEFAULT (date('now')),
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS workouts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    date DATE,
    type TEXT,
    duration INTEGER,
    intensity INTEGER,
    xp_earned INTEGER,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS meals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    date DATE,
    name TEXT,
    calories REAL,
    protein REAL,
    carbs REAL,
    fats REAL,
    health_score INTEGER,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS exercises (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    category TEXT,
    muscle_group TEXT,
    description TEXT
  );
`);

async function startServer() {
  const app = express();
  app.use(express.json());
  const PORT = 3000;

  app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // API Routes
  app.get("/api/user/:id", (req, res) => {
    try {
      const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/user", (req, res) => {
    const { name, age, gender, height, weight, primary_sport, skill_tier, equipment_access, equipment_list, goal } = req.body;
    const defaultAvatar = JSON.stringify({
      skinColor: '#D2B48C',
      hairStyle: 'short',
      hairColor: '#4B2C20',
      outfitColor: '#10B981',
      outfitType: 'athletic',
      accessory: 'none',
      physique: 0.2,
      aura: 'none',
      faceType: 'neutral',
      isTopless: false
    });
    const defaultBadges = JSON.stringify([]);
    const info = db.prepare(`
      INSERT INTO users (name, age, gender, height, weight, primary_sport, skill_tier, equipment_access, equipment_list, avatar_config, badges, theme, goal)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(name, age, gender, height, weight, primary_sport, skill_tier, equipment_access, equipment_list, defaultAvatar, defaultBadges, 'midnight', goal);
    res.json({ id: info.lastInsertRowid });
  });

  app.post("/api/user/update", (req, res) => {
    const { id, name, age, gender, height, weight, primary_sport, skill_tier, equipment_access, equipment_list, theme, goal } = req.body;
    db.prepare(`
      UPDATE users 
      SET name = ?, age = ?, gender = ?, height = ?, weight = ?, primary_sport = ?, skill_tier = ?, equipment_access = ?, equipment_list = ?, theme = ?, goal = ?
      WHERE id = ?
    `).run(name, age, gender, height, weight, primary_sport, skill_tier, equipment_access, equipment_list, theme, goal, id);
    res.json({ success: true });
  });

  app.post("/api/user/avatar", (req, res) => {
    const { userId, avatarConfig } = req.body;
    db.prepare("UPDATE users SET avatar_config = ? WHERE id = ?").run(JSON.stringify(avatarConfig), userId);
    res.json({ success: true });
  });

  app.post("/api/workout", (req, res) => {
    const { user_id, type, duration, intensity, xp_earned } = req.body;
    db.prepare(`
      INSERT INTO workouts (user_id, date, type, duration, intensity, xp_earned)
      VALUES (?, date('now'), ?, ?, ?, ?)
    `).run(user_id, type, duration, intensity, xp_earned);
    
    // Update user XP and Level
    const user = db.prepare("SELECT xp, level, badges FROM users WHERE id = ?").get(user_id);
    const newXp = (user.xp || 0) + xp_earned;
    // New leveling logic: Level = sqrt(XP/100) + 1. Max level 1000.
    let newLevel = Math.floor(Math.sqrt(newXp / 100)) + 1;
    if (newLevel > 1000) newLevel = 1000;
    
    // Check for badge unlocks
    let currentBadges = JSON.parse(user.badges || '[]');
    const allPossibleBadges = [
      { id: 'first_step', name: 'First Step', icon: '👣', description: 'Complete your first workout', unlockedAt: 1 },
      { id: 'early_bird', name: 'Early Bird', icon: '🌅', description: 'For those who start their journey early.', unlockedAt: 3 },
      { id: 'rookie_rising', name: 'Rookie Rising', icon: '🌱', description: 'Reach Level 5', unlockedAt: 5 },
      { id: 'iron_will', name: 'Iron Will', icon: '🦾', description: 'Reach Level 10', unlockedAt: 10 },
      { id: 'consistent_core', name: 'Consistent Core', icon: '🧱', description: 'Your core stability is becoming legendary.', unlockedAt: 12 },
      { id: 'beast_mode', name: 'Beast Mode', icon: '🦁', description: 'Reach Level 20', unlockedAt: 20 },
      { id: 'marathon_mind', name: 'Marathon Mind', icon: '🏃', description: 'Reach Level 30', unlockedAt: 30 },
      { id: 'heart_of_lion', name: 'Heart of a Lion', icon: '❤️', description: 'Courage and strength in every rep.', unlockedAt: 35 },
      { id: 'shadow_warrior', name: 'Shadow Warrior', icon: '🥷', description: 'Reach Level 40', unlockedAt: 40 },
      { id: 'titan_spirit', name: 'Titan Spirit', icon: '🏔️', description: 'Reach Level 50', unlockedAt: 50 },
      { id: 'mountain_mover', name: 'Mountain Mover', icon: '⛰️', description: 'You can move mountains with your will.', unlockedAt: 55 },
      { id: 'olympian_dream', name: 'Olympian Dream', icon: '🏛️', description: 'Reach Level 60', unlockedAt: 60 },
      { id: 'phoenix_rising', name: 'Phoenix Rising', icon: '🐦', description: 'Always rising from the ashes of defeat.', unlockedAt: 70 },
      { id: 'apex_predator', name: 'Apex Predator', icon: '🦅', description: 'Reach Level 80', unlockedAt: 80 },
      { id: 'unstoppable_force', name: 'Unstoppable Force', icon: '🌪️', description: 'Nothing can stand in your way.', unlockedAt: 90 },
      { id: 'god_of_war', name: 'God of War', icon: '⚔️', description: 'Reach Level 100', unlockedAt: 100 },
      { id: 'legendary_status', name: 'Legendary Status', icon: '📜', description: 'You are now a living legend.', unlockedAt: 125 },
      { id: 'eternal_flame', name: 'Eternal Flame', icon: '🔥', description: 'Reach Level 150', unlockedAt: 150 },
      { id: 'centurion', name: 'Centurion', icon: '💯', description: 'A century of excellence.', unlockedAt: 200 },
      { id: 'starlight_voyager', name: 'Starlight Voyager', icon: '✨', description: 'Reach Level 300', unlockedAt: 300 },
      { id: 'void_walker', name: 'Void Walker', icon: '🕳️', description: 'Master of the unknown.', unlockedAt: 400 },
      { id: 'mythic_titan', name: 'Mythic Titan', icon: '👑', description: 'Reach Level 500', unlockedAt: 500 },
      { id: 'solar_flare', name: 'Solar Flare', icon: '☀️', description: 'Burning brighter than the sun.', unlockedAt: 600 },
      { id: 'quantum_master', name: 'Quantum Master', icon: '⚛️', description: 'Reach Level 750', unlockedAt: 750 },
      { id: 'galactic_guardian', name: 'Galactic Guardian', icon: '🌌', description: 'Protector of the athletic realm.', unlockedAt: 800 },
      { id: 'final_frontier', name: 'Final Frontier', icon: '🚀', description: 'The last boundary before godhood.', unlockedAt: 950 },
      { id: 'apex_god', name: 'Apex God', icon: '🌌', description: 'Reach Level 1000', unlockedAt: 1000 },
    ];

    allPossibleBadges.forEach(b => {
      if (newLevel >= b.unlockedAt && !currentBadges.find((cb: any) => cb.id === b.id)) {
        currentBadges.push(b);
      }
    });
    
    db.prepare("UPDATE users SET xp = ?, level = ?, badges = ? WHERE id = ?").run(newXp, newLevel, JSON.stringify(currentBadges), user_id);
    
    res.json({ success: true, newXp, newLevel });
  });

  app.post("/api/custom_plans", (req, res) => {
    const { user_id, name, exercises } = req.body;
    const info = db.prepare(`
      INSERT INTO custom_plans (user_id, name, exercises)
      VALUES (?, ?, ?)
    `).run(user_id, name, JSON.stringify(exercises));
    res.json({ id: info.lastInsertRowid });
  });

  app.get("/api/custom_plans/:user_id", (req, res) => {
    const plans = db.prepare("SELECT * FROM custom_plans WHERE user_id = ?").all(req.params.user_id);
    res.json(plans.map((p: any) => ({ ...p, exercises: JSON.parse(p.exercises) })));
  });

  app.get("/api/stats/:user_id", (req, res) => {
    const workouts = db.prepare("SELECT * FROM workouts WHERE user_id = ? ORDER BY date DESC LIMIT 10").all(req.params.user_id);
    const meals = db.prepare("SELECT * FROM meals WHERE user_id = ? AND date = date('now')").all(req.params.user_id);
    res.json({ workouts, meals });
  });

  app.get("/api/challenges/:user_id", (req, res) => {
    // Mock challenges for now
    const challenges = [
      { id: '1', title: 'Morning Warrior', description: 'Log a workout before 9 AM', xpReward: 250, type: 'daily', progress: 0, target: 1, completed: false },
      { id: '2', title: 'Protein King', description: 'Hit 150g protein in a day', xpReward: 500, type: 'daily', progress: 145, target: 150, completed: false },
      { id: '3', title: 'Weekly Grind', description: 'Complete 5 workouts this week', xpReward: 1500, type: 'weekly', progress: 3, target: 5, completed: false },
      { id: '4', title: 'Apex Ascension', description: 'Reach Level 50', xpReward: 5000, type: 'legendary', progress: 24, target: 50, completed: false },
    ];
    res.json(challenges);
  });

  app.get("/api/leaderboard", (req, res) => {
    const topUsers = db.prepare("SELECT name, level, xp FROM users ORDER BY xp DESC LIMIT 10").all();
    const leaderboard = topUsers.map((u: any, i: number) => ({
      rank: i + 1,
      name: u.name,
      level: u.level,
      xp: u.xp,
      isUser: false
    }));
    res.json(leaderboard);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

  // Global Error Handler
  app.use((err: any, req: any, res: any, next: any) => {
    console.error(err.stack);
    res.status(500).json({ error: "Something broke!" });
  });
}

startServer();
