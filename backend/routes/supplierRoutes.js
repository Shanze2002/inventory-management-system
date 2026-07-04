const express = require("express");
const pool = require("../config/db");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM suppliers ORDER BY id DESC");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch suppliers.", error: err.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const { name, email = "", phone = "", address = "" } = req.body;
    const [result] = await pool.query(
      "INSERT INTO suppliers (name, email, phone, address) VALUES (?, ?, ?, ?)",
      [name, email, phone, address]
    );
    res.json({ success: true, id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: "Failed to create supplier.", error: err.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { name, email = "", phone = "", address = "" } = req.body;
    await pool.query(
      "UPDATE suppliers SET name=?, email=?, phone=?, address=? WHERE id=?",
      [name, email, phone, address, req.params.id]
    );
    res.json({ success: true, message: "Supplier updated" });
  } catch (err) {
    res.status(500).json({ message: "Failed to update supplier.", error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM suppliers WHERE id=?", [req.params.id]);
    res.json({ success: true, message: "Supplier deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete supplier.", error: err.message });
  }
});

module.exports = router;
