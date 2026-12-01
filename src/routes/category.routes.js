const express = require("express");
const router = express.Router();
const categoryController = require("../controllers/category.controller");
const authenticate = require("../middlewares/auth.middleware");
const authorize = require("../middlewares/role.middleware");
const validate = require("../middlewares/validation.middleware");
const { validateCreateCategory, validateUpdateCategory } = require("../validators/category.validator");

// All routes require authentication
router.use(authenticate);

// Both ADMIN and EMPLOYEE can view categories
router.get("/", categoryController.list);
router.get("/:id", categoryController.getById);

// Only ADMIN can create, update, and delete categories
router.post("/", authorize("ADMIN"), validate(validateCreateCategory), categoryController.create);
router.put("/:id", authorize("ADMIN"), validate(validateUpdateCategory), categoryController.update);
router.delete("/:id", authorize("ADMIN"), categoryController.delete);

module.exports = router;
