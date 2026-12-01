const express = require("express");
const router = express.Router();

const authRoutes = require("./auth.routes");
const userRoutes = require("./user.routes");
const categoryRoutes = require("./category.routes");
const productRoutes = require("./product.routes");
const movementRoutes = require("./movement.routes");
const dashboardRoutes = require("./dashboard.routes");

// Health check endpoint
router.get("/health", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "NEO STOCK API operacional",
    timestamp: new Date().toISOString(),
  });
});

// Mount modules
router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/categories", categoryRoutes);
router.use("/products", productRoutes);
router.use("/movements", movementRoutes);
router.use("/dashboard", dashboardRoutes);

module.exports = router;
