const express = require("express");

const {
  getMyNotifications,
} = require("../controllers/notificationController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All notification routes require authentication
router.use(protect);

// Retrieve notifications for the logged-in user
router.get("/", getMyNotifications);

module.exports = router;