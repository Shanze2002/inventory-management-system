const mysql = require("mysql2/promise");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

async function setupDatabase() {
  try {
    // Read the SQL file
    const sqlFile = path.join(__dirname, "../database/inventory_db.sql");
    const sql = fs.readFileSync(sqlFile, "utf8");

    // Connect without specifying database first
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || "localhost",
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      multipleStatements: true,
    });

    console.log("✅ Connected to MySQL");

    // Execute all SQL statements
    await connection.query(sql);
    console.log("✅ Database setup completed successfully!");

    // Verify tables were created
    const [tables] = await connection.query(
      "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = 'inventory_db'"
    );
    console.log("📊 Tables created:", tables.map((t) => t.TABLE_NAME));

    await connection.end();
    process.exit(0);
  } catch (error) {
    console.error("❌ Error setting up database:", error.message);
    console.error("Full error:", error);
    process.exit(1);
  }
}

setupDatabase();
