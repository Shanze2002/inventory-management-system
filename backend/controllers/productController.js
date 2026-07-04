const pool = require("../config/db");

const getProducts = async (_req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT p.id, p.name, p.sku, p.quantity, p.price, p.category_id, p.supplier_id,
              c.name AS category_name, s.name AS supplier_name
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN suppliers s ON p.supplier_id = s.id
       ORDER BY p.created_at DESC`
    );
    return res.status(200).json(rows);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch products.", error: error.message });
  }
};

const createProduct = async (req, res) => {
  try {
    const {
      name,
      sku,
      quantity = 0,
      price = 0,
      category_id = null,
      supplier_id = null,
      categoryId = null,
      supplierId = null,
    } = req.body;

    if (!name || !sku) {
      return res.status(400).json({ message: "Product name and SKU are required." });
    }

    // Accept both snake_case and camelCase field names from frontend
    const finalCategoryId = category_id || categoryId || null;
    const finalSupplierId = supplier_id || supplierId || null;

    const [result] = await pool.execute(
      "INSERT INTO products (name, sku, quantity, price, category_id, supplier_id) VALUES (?, ?, ?, ?, ?, ?)",
      [name, sku, Number(quantity), Number(price), finalCategoryId, finalSupplierId]
    );

    return res.status(201).json({
      id: result.insertId,
      name,
      sku,
      quantity: Number(quantity),
      price: Number(price),
      category_id: finalCategoryId,
      supplier_id: finalSupplierId,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to create product.", error: error.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      sku,
      quantity = 0,
      price = 0,
      category_id = null,
      supplier_id = null,
      categoryId = null,
      supplierId = null,
    } = req.body;

    if (!name || !sku) {
      return res.status(400).json({ message: "Product name and SKU are required." });
    }

    const finalCategoryId = category_id || categoryId || null;
    const finalSupplierId = supplier_id || supplierId || null;

    const [result] = await pool.execute(
      "UPDATE products SET name = ?, sku = ?, quantity = ?, price = ?, category_id = ?, supplier_id = ? WHERE id = ?",
      [name, sku, Number(quantity), Number(price), finalCategoryId, finalSupplierId, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Product not found." });
    }

    return res.status(200).json({
      id: Number(id),
      name,
      sku,
      quantity: Number(quantity),
      price: Number(price),
      category_id: finalCategoryId,
      supplier_id: finalSupplierId,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update product.", error: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.execute("DELETE FROM products WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Product not found." });
    }

    return res.status(200).json({ message: "Product deleted successfully." });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete product.", error: error.message });
  }
};

const sellProduct = async (req, res) => {
  try {
    const { id, sellQty } = req.body;

    if (!id || !sellQty || sellQty <= 0) {
      return res.status(400).json({ message: "Product ID and valid quantity are required." });
    }

    const [rows] = await pool.execute("SELECT quantity FROM products WHERE id = ?", [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "Product not found." });
    }

    const currentQty = rows[0].quantity;
    if (sellQty > currentQty) {
      return res.status(400).json({ message: "Not enough stock available." });
    }

    const newQty = currentQty - sellQty;
    await pool.execute("UPDATE products SET quantity = ? WHERE id = ?", [newQty, id]);

    return res.status(200).json({ message: "Sale completed.", newQuantity: newQty });
  } catch (error) {
    return res.status(500).json({ message: "Failed to process sale.", error: error.message });
  }
};

module.exports = {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  sellProduct,
};
