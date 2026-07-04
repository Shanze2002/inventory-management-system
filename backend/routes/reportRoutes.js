const express = require("express");
const pool = require("../config/db");

const router = express.Router();

router.get("/dashboard", async (req, res) => {
  try {
    const [products] = await pool.query("SELECT COUNT(*) AS count FROM products");
    const [categories] = await pool.query("SELECT COUNT(*) AS count FROM categories");
    const [suppliers] = await pool.query("SELECT COUNT(*) AS count FROM suppliers");
    const [stock] = await pool.query("SELECT SUM(quantity) AS totalStock FROM products");
    const [lowStock] = await pool.query(
      "SELECT COUNT(*) AS count FROM products WHERE quantity < 5"
    );
    const [chart] = await pool.query(
      "SELECT name, quantity FROM products ORDER BY id DESC"
    );

    res.json({
      success: true,
      stats: {
        total_products: products[0].count,
        total_categories: categories[0].count,
        total_suppliers: suppliers[0].count,
        total_stock: stock[0].totalStock || 0,
        low_stock_count: lowStock[0].count,
      },
      chartData: chart,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Dashboard error",
      error: err.message,
    });
  }
});

module.exports = router;
