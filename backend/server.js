const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const morgan = require("morgan");
const pool = require("./config/db");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// සරල health check එකක්
app.get("/api/health", async (req, res) => {
    try {
        await pool.query("SELECT 1"); // DB එකට connect වෙන්න පුලුවන්ද බලනවා
        res.json({ success: true, message: "API + Database Connected 🚀" });
    } catch (err) {
        res.status(500).json({ success: false, message: "DB Error: " + err.message });
    }
});

/* =========================
   MIDDLEWARE
========================= */

// JSON parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS (frontend access)
app.use(
  cors({
    origin: "*", // production වලදී frontend URL දාන්න
    methods: ["GET", "POST", "PUT", "DELETE"],
  })
);

// Logger
app.use(morgan("dev"));

/* =========================
   HEALTH CHECK
========================= */
app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");

    res.status(200).json({
      success: true,
      status: "OK",
      message: "API + Database Connected 🚀",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      status: "ERROR",
      message: "Database connection failed",
      error: error.message,
    });
  }
});

/* =========================
   ROOT ROUTE
========================= */
app.get("/", (req, res) => {
  res.json({
    message: "Inventory Management System API is running 🚀",
  });
});

/* =========================
   ROUTES
========================= */

// Auth (Login / Register)
const authRoutes = require("./routes/authRoutes");
app.use("/api/auth", authRoutes);

// Categories (CRUD)
const categoryRoutes = require("./routes/categoryRoutes");
app.use("/api/categories", categoryRoutes);

// Suppliers (CRUD)
const supplierRoutes = require("./routes/supplierRoutes");
app.use("/api/suppliers", supplierRoutes);

// Products (CRUD + SELL)
const productRoutes = require("./routes/productRoutes");
app.use("/api/products", productRoutes);

// Reports (Dashboard stats)
const reportRoutes = require("./routes/reportRoutes");
app.use("/api/reports", reportRoutes);

/* =========================
   404 HANDLER
========================= */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
});

/* =========================
   GLOBAL ERROR HANDLER
========================= */
app.use((err, req, res, next) => {
  console.error("🔥 SERVER ERROR:", err);

  res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
});

/* =========================
   START SERVER
========================= */
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});