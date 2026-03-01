import { Router } from "express";
import { pool } from "../../source/db.js";
import { authMiddleware } from "../middleware/auth.js";
import { randomUUID } from "crypto";

const router = Router();

// List trips for authenticated user
router.get("/", authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      "SELECT id, user_id, origin, destination, depart_at, arrive_at, flight_number, carrier, notes, status, created_at FROM trips WHERE user_id = ? ORDER BY depart_at DESC LIMIT 200",
      [req.user.id]
    );
    res.json({ ok: true, trips: rows });
  } catch (err) {
    console.error("List trips error:", err);
    res.status(500).json({ ok: false, error: "Server error" });
  }
});

// Create a trip
router.post("/", authMiddleware, async (req, res) => {
  const { origin, destination, depart_at, arrive_at, flight_number, carrier, notes } = req.body || {};
  if (!origin || !destination || !depart_at)
    return res.status(400).json({ ok: false, error: "origin, destination and depart_at required" });

  try {
    const id = randomUUID ? randomUUID() : String(Date.now());
    await pool.execute(
      `INSERT INTO trips (id, user_id, origin, destination, depart_at, arrive_at, flight_number, carrier, notes, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, req.user.id, origin, destination, depart_at, arrive_at || null, flight_number || null, carrier || null, notes ? JSON.stringify(notes) : null, 'scheduled']
    );
    res.status(201).json({ ok: true, trip: { id, user_id: req.user.id, origin, destination, depart_at, arrive_at, flight_number, carrier, notes } });
  } catch (err) {
    console.error("Create trip error:", err);
    res.status(500).json({ ok: false, error: "Server error" });
  }
});

export default router;
