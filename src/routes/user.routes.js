const express = require("express");
const router = express.Router();
const userController = require("../controllers/user.controller");
const authenticate = require("../middlewares/auth.middleware");
const authorize = require("../middlewares/role.middleware");
const validate = require("../middlewares/validation.middleware");
const { validateCreateUser, validateUpdateUser } = require("../validators/user.validator");

// All user management routes require authentication and ADMIN role
router.use(authenticate, authorize("ADMIN"));

router.get("/", userController.list);
router.get("/:id", userController.getById);
router.post("/", validate(validateCreateUser), userController.create);
router.put("/:id", validate(validateUpdateUser), userController.update);
router.delete("/:id", userController.delete);

module.exports = router;
