const express = require("express");

const {
  getMyPoints,
  getLeaderboard,
} = require("../controllers/activityPointsController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All points routes require authentication
router.use(protect);

// Get points for the logged-in student
router.get("/my-points", getMyPoints);

// Get the student leaderboard
router.get("/leaderboard", getLeaderboard);

module.exports = router;