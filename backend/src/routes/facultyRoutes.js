const express = require("express");

const {
  getFacultyDashboard,
  getStudentActivities,
  reviewStudentActivity,
} = require("../controllers/facultyController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

// All faculty routes require authentication and faculty privileges
router.use(protect);
router.use(authorizeRoles("faculty"));

// Faculty dashboard statistics
router.get("/dashboard", getFacultyDashboard);

// View student activity submissions
router.get("/activities", getStudentActivities);

// Approve or reject a student activity
router.patch("/activities/:id/review", reviewStudentActivity);

module.exports = router;