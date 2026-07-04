const pool = require("../config/db");

const getSuppliers = async (_req, res) => {
  try {
    const [rows] = await pool.execute(
      "SELECT id, name, email, phone, address FROM suppliers ORDER BY name ASC"
    );
    return res.status(200).json(rows);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch suppliers.", error: error.message });
  }
};

const createSupplier = async (req, res) => {
  try {
    const { name, email = "", phone = "", address = "" } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Supplier name is required." });
    }

    const [result] = await pool.execute(
      "INSERT INTO suppliers (name, email, phone, address) VALUES (?, ?, ?, ?)",
      [name, email, phone, address]
    );

    return res.status(201).json({ id: result.insertId, name, email, phone, address });
  } catch (error) {
    return res.status(500).json({ message: "Failed to create supplier.", error: error.message });
  }
};

const updateSupplier = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email = "", phone = "", address = "" } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Supplier name is required." });
    }

    const [result] = await pool.execute(
      "UPDATE suppliers SET name = ?, email = ?, phone = ?, address = ? WHERE id = ?",
      [name, email, phone, address, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Supplier not found." });
    }

    return res.status(200).json({ id: Number(id), name, email, phone, address });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update supplier.", error: error.message });
  }
};

const deleteSupplier = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.execute("DELETE FROM suppliers WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Supplier not found." });
    }

    return res.status(200).json({ message: "Supplier deleted successfully." });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete supplier.", error: error.message });
  }
};

module.exports = {
  getSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
};
