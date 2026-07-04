const pool = require("../config/db");

const getCategories = async (req, res) => {
  try {
    // DB query එක පටන් ගන්න කලින් pool එක තියෙනවද බලන්න
    if (!pool) throw new Error("Database pool is not initialized");

    const [rows] = await pool.execute("SELECT id, name, description FROM categories ORDER BY name ASC");
    return res.status(200).json(rows);
  } catch (error) {
    console.error("❌ GET CATEGORIES ERROR:", error.message);
    return res.status(500).json({ 
      message: "Failed to fetch categories.", 
      error: error.message 
    });
  }
};

const createCategory = async (req, res) => {
  try {
    const { name, description = "" } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Category name is required." });
    }

    const [result] = await pool.execute(
      "INSERT INTO categories (name, description) VALUES (?, ?)",
      [name, description]
    );

    return res.status(201).json({ id: result.insertId, name, description });
  } catch (error) {
    console.error("❌ CREATE CATEGORY ERROR:", error.message);
    return res.status(500).json({ message: "Failed to create category.", error: error.message });
  }
};

const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description = "" } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Category name is required." });
    }

    const [result] = await pool.execute(
      "UPDATE categories SET name = ?, description = ? WHERE id = ?",
      [name, description, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Category not found." });
    }

    return res.status(200).json({ id: Number(id), name, description });
  } catch (error) {
    console.error("❌ UPDATE CATEGORY ERROR:", error.message);
    return res.status(500).json({ message: "Failed to update category.", error: error.message });
  }
};

const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.execute("DELETE FROM categories WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Category not found." });
    }

    return res.status(200).json({ message: "Category deleted successfully." });
  } catch (error) {
    console.error("❌ DELETE CATEGORY ERROR:", error.message);
    return res.status(500).json({ message: "Failed to delete category.", error: error.message });
  }
};

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};