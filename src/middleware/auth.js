

import jwt from "jsonwebtoken";
import { pool } from "../../source/db.js";

export function signToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });
}

export async function getUserById(id) {
  const [rows] = await pool.execute("SELECT id, email, name, role, is_active FROM users WHERE id = ? LIMIT 1", [id]);
  return rows[0];
}

export async function authMiddleware(req, res, next) {
  const token =
    req.cookies?.token ||
    (req.headers.authorization?.startsWith("Bearer ")
      ? req.headers.authorization.split(" ")[1]
      : null);

  if (!token) return res.status(401).json({ ok: false, error: "No token" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await getUserById(decoded.id);
    if (!user) return res.status(401).json({ ok: false, error: "User not found" });
    req.user = user;
    next();
  } catch (err) {
    console.error("authMiddleware error:", err?.message || err);
    return res.status(401).json({ ok: false, error: "Invalid token" });
  }
}

export default authMiddleware;
