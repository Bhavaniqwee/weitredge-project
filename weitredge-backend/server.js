const express = require("express");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");
const db = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

// Create new session
app.post("/session", (req, res) => {
  const id = uuidv4();

  db.run(`INSERT INTO sessions (id) VALUES (?)`, [id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ sessionId: id });
  });
});

// Insert message
app.post("/message", (req, res) => {
  const { session_id, role, content } = req.body;

  db.run(
    `INSERT INTO messages (session_id, role, content) VALUES (?, ?, ?)`,
    [session_id, role, content],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ messageId: this.lastID });
    }
  );
});

// Get chat history
app.get("/message/:sessionId", (req, res) => {
  const { sessionId } = req.params;

  db.all(
    `SELECT * FROM messages WHERE session_id = ? ORDER BY created_at ASC`,
    [sessionId],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

app.listen(5000, () => console.log("Server running on 5000"));