const express = require("express");
const {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  sellProduct,
} = require("../controllers/productController");

const router = express.Router();

router.get("/", getProducts);
router.post("/", createProduct);
router.post("/sell", sellProduct);
router.put("/:id", updateProduct);
router.delete("/:id", deleteProduct);

module.exports = router;