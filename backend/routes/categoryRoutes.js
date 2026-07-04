const express = require("express");
const pool = require("../config/db");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM categories ORDER BY id DESC");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch categories.", error: err.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const { name, description = "" } = req.body;
    const [result] = await pool.query(
      "INSERT INTO categories (name, description) VALUES (?, ?)",
      [name, description]
    );
    res.json({ success: true, id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: "Failed to create category.", error: err.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { name, description = "" } = req.body;
    await pool.query("UPDATE categories SET name=?, description=? WHERE id=?", [
      name,
      description,
      req.params.id,
    ]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: "Failed to update category.", error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM categories WHERE id=?", [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete category.", error: err.message });
  }
});

module.exports = router;
