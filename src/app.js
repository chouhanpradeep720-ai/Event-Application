const express = require("express");
const path = require("path");
const { pool } = require("./db");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "public")));

// Liveness endpoint: confirms that the Node.js process is responding.
app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", service: "eventhub" });
});

app.get("/api/events", async (_req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, title, category, description, location, event_date,
              price, total_seats, available_seats, image_url
       FROM events ORDER BY event_date ASC`
    );
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

app.get("/api/bookings", async (req, res, next) => {
  try {
    const email = String(req.query.email || "").trim().toLowerCase();
    if (!email) return res.status(400).json({ error: "Email query parameter is required." });

    const { rows } = await pool.query(
      `SELECT b.id, b.attendee_name, b.attendee_email, b.seats, b.created_at,
              e.title AS event_title, e.event_date, e.location
       FROM bookings b JOIN events e ON e.id = b.event_id
       WHERE LOWER(b.attendee_email) = $1
       ORDER BY b.created_at DESC`,
      [email]
    );
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

app.post("/api/bookings", async (req, res, next) => {
  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "").trim().toLowerCase();
  const eventId = Number(req.body.eventId);
  const seats = Number(req.body.seats);

  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !Number.isInteger(eventId) || eventId < 1 ||
      !Number.isInteger(seats) || seats < 1 || seats > 10) {
    return res.status(400).json({ error: "Enter a valid name, email, event and seat count (1–10)." });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    // Lock the event row so two users cannot book the same remaining seats.
    const eventResult = await client.query(
      "SELECT id, available_seats FROM events WHERE id = $1 FOR UPDATE",
      [eventId]
    );

    if (eventResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "Event not found." });
    }
    if (eventResult.rows[0].available_seats < seats) {
      await client.query("ROLLBACK");
      return res.status(409).json({ error: "Not enough seats are available." });
    }

    const bookingResult = await client.query(
      `INSERT INTO bookings (event_id, attendee_name, attendee_email, seats)
       VALUES ($1, $2, $3, $4)
       RETURNING id, event_id, attendee_name, attendee_email, seats, created_at`,
      [eventId, name, email, seats]
    );
    await client.query(
      "UPDATE events SET available_seats = available_seats - $1 WHERE id = $2",
      [seats, eventId]
    );
    await client.query("COMMIT");
    res.status(201).json({ message: "Your seats are booked!", booking: bookingResult.rows[0] });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    next(error);
  } finally {
    client.release();
  }
});

// Return JSON for unexpected API errors instead of exposing stack traces.
app.use("/api", (error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: "Something went wrong. Please try again." });
});

module.exports = app;
