const express = require("express");

const {
  createActivity,
  getMyActivities,
  getActivityById,
  updateActivity,
  deleteActivity,
} = require("../controllers/activityController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All activity routes require authentication
router.use(protect);

// GET all activities belonging to the logged-in student
// POST create a new activity
router
  .route("/")
  .get(getMyActivities)
  .post(createActivity);

// GET, UPDATE, and DELETE a specific activity
router
  .route("/:id")
  .get(getActivityById)
  .put(updateActivity)
  .delete(deleteActivity);

module.exports = router;