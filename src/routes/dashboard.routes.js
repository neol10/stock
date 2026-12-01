const express = require("express");
const router = express.Router();
const dashboardController = require("../controllers/dashboard.controller");
const authenticate = require("../middlewares/auth.middleware");

// Dashboard metrics route requires authentication
router.use(authenticate);

router.get("/", dashboardController.getStats);

module.exports = router;
