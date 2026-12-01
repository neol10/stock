const express = require("express");
const router = express.Router();
const productController = require("../controllers/product.controller");
const authenticate = require("../middlewares/auth.middleware");
const authorize = require("../middlewares/role.middleware");
const validate = require("../middlewares/validation.middleware");
const { validateCreateProduct, validateUpdateProduct } = require("../validators/product.validator");

// All product routes require authentication
router.use(authenticate);

// Low stock alert endpoint (accessible by both ADMIN and EMPLOYEE)
router.get("/alerts/low-stock", productController.getLowStockAlerts);

// Listing, searching, and viewing products (both ADMIN and EMPLOYEE)
router.get("/", productController.list);
router.get("/:id", productController.getById);

// Create, update and delete products (ADMIN only)
router.post("/", authorize("ADMIN"), validate(validateCreateProduct), productController.create);
router.put("/:id", authorize("ADMIN"), validate(validateUpdateProduct), productController.update);
router.delete("/:id", authorize("ADMIN"), productController.delete);

module.exports = router;
