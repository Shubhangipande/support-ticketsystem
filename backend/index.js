const express = require("express");
const app = express();
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

// middleware
app.use(express.json());
app.use(cors());

// database connection - Local SQLite
const dbPath = path.join(__dirname, "tickets.db");
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Database error:", err);
  } else {
    console.log("Connected to SQLite database! ✓");
  }
});

// Create table if it doesn't exist
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS shubhnagi_ticket (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customerName TEXT NOT NULL,
      email TEXT,
      category TEXT,
      description TEXT,
      status TEXT DEFAULT 'Open',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

// =======================
// GET ALL TICKETS
// =======================
app.get("/tickets", (req, res) => {
  console.log("GET /tickets request received");
  db.all("SELECT * FROM shubhnagi_ticket ORDER BY id DESC", (err, rows) => {
    if (err) {
      console.error("Database query error:", err);
      return res.status(500).json({ error: err.message });
    }
    console.log("Tickets returned:", rows?.length || 0);
    res.json(rows || []);
  });
});

// =======================
// ADD NEW TICKET
// =======================
app.post("/tickets", (req, res) => {
  console.log("POST /tickets request received");
  console.log("Request body:", req.body);
  
  const { customerName, email, category, description } = req.body;
  
  const sql = `
    INSERT INTO shubhnagi_ticket (customerName, email, category, description, status)
    VALUES (?, ?, ?, ?, ?)
  `;
  
  db.run(
    sql,
    [customerName, email, category, description, "Open"],
    function (err) {
      if (err) {
        console.error("Insert error:", err);
        return res.status(500).json({ error: err.message });
      }
      console.log("Ticket created with ID:", this.lastID);
      res.json({ id: this.lastID, message: "Ticket added successfully" });
    }
  );
});

// =======================
// UPDATE TICKET STATUS
// =======================
app.put("/tickets/:id", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const sql = "UPDATE shubhnagi_ticket SET status = ? WHERE id = ?";

  db.run(sql, [status, id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: "Ticket status updated successfully" });
  });
});

// =======================
// SERVER START
// =======================
app.listen(5000, () => {
  console.log("Server running on port 5000");
});
