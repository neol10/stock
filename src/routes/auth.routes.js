const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const authenticate = require("../middlewares/auth.middleware");
const validate = require("../middlewares/validation.middleware");
const { validateRegister, validateLogin } = require("../validators/auth.validator");

router.post("/register", validate(validateRegister), authController.register);
router.post("/login", validate(validateLogin), authController.login);
router.get("/me", authenticate, authController.getProfile);

module.exports = router;
