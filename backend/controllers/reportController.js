const pool = require("../config/db");

const getDashboardReport = async (_req, res) => {
  try {
    const [[stats]] = await pool.execute(
      `SELECT
        (SELECT COUNT(*) FROM products) AS total_products,
        (SELECT COUNT(*) FROM categories) AS total_categories,
        (SELECT COUNT(*) FROM suppliers) AS total_suppliers,
        (SELECT IFNULL(SUM(quantity * price), 0) FROM products) AS stock_value`
    );

    const [lowStock] = await pool.execute(
      "SELECT id, name, sku, quantity FROM products WHERE quantity <= 10 ORDER BY quantity ASC LIMIT 5"
    );

    return res.status(200).json({
      stats,
      lowStock,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to generate dashboard report.", error: error.message });
  }
};

module.exports = { getDashboardReport };
