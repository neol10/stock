const express = require("express");
const router = express.Router();
const movementController = require("../controllers/movement.controller");
const authenticate = require("../middlewares/auth.middleware");
const validate = require("../middlewares/validation.middleware");
const { validateCreateMovement } = require("../validators/movement.validator");

// All movement routes require authentication
router.use(authenticate);

// Both ADMIN and EMPLOYEE can record stock entries/exits and view movement history
router.post("/", validate(validateCreateMovement), movementController.create);
router.get("/", movementController.list);
router.get("/:id", movementController.getById);

module.exports = router;
