import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { pool } from "../../source/db.js";
import { randomUUID } from "crypto";

const router = Router();

function signToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });
}

async function getUserByEmail(email) {
  const [rows] = await pool.execute("SELECT id, email, password_hash, name, role, is_active FROM users WHERE email = ? LIMIT 1", [email]);
  return rows[0];
}

async function getUserById(id) {
  const [rows] = await pool.execute("SELECT id, email, name, role, is_active FROM users WHERE id = ? LIMIT 1", [id]);
  return rows[0];
}

function authMiddleware(req, res, next) {
  const token =
    req.cookies?.token ||
    (req.headers.authorization?.startsWith("Bearer ")
      ? req.headers.authorization.split(" ")[1]
      : null);

  if (!token) return res.status(401).json({ ok: false, error: "No token" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // contains id and email
    next();
  } catch (err) {
    return res.status(401).json({ ok: false, error: "Invalid token" });
  }
}

// Register
router.post("/register", async (req, res) => {
  const { email, password, name } = req.body || {};
  if (!email || !password)
    return res.status(400).json({ ok: false, error: "Email and password required" });

  const key = email.toLowerCase().trim();

  try {
    const existing = await getUserByEmail(key);
    if (existing) return res.status(409).json({ ok: false, error: "User already exists" });

    const id = randomUUID ? randomUUID() : String(Date.now());
    const passwordHash = await bcrypt.hash(password, 10);

    await pool.execute(
      "INSERT INTO users (id, email, password_hash, name, role, is_active) VALUES (?, ?, ?, ?, ?, ?)",
      [id, key, passwordHash, name || null, "user", 1]
    );

    const token = signToken({ id, email: key });

    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({ ok: true, user: { id, email: key, name: name || null } });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ ok: false, error: "Server error" });
  }
});

// Login
router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password)
    return res.status(400).json({ ok: false, error: "Email and password required" });

  const key = email.toLowerCase().trim();

  try {
    const user = await getUserByEmail(key);
    if (!user) return res.status(401).json({ ok: false, error: "Bad credentials" });

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(401).json({ ok: false, error: "Bad credentials" });

    // update last_login
    await pool.execute("UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?", [user.id]);

    const token = signToken({ id: user.id, email: user.email });

    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({ ok: true, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ ok: false, error: "Server error" });
  }
});

// Who am I
router.get("/me", authMiddleware, async (req, res) => {
  try {
    const dbUser = await getUserById(req.user.id);
    if (!dbUser) return res.status(401).json({ ok: false, error: "Invalid token/user not found" });
    res.json({ ok: true, user: dbUser });
  } catch (err) {
    console.error("Me error:", err);
    res.status(500).json({ ok: false, error: "Server error" });
  }
});

// Logout
router.post("/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ ok: true });
});

export default router;
