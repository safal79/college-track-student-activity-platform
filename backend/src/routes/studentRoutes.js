const express = require("express");

const {
  getStudentProfile,
  updateStudentProfile,
  getAllStudents,
  updateStudentByAdmin,
} = require("../controllers/studentController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

// All student routes require authentication
router.use(protect);

// Get or update the logged-in user's profile
router
  .route("/profile")
  .get(getStudentProfile)
  .put(updateStudentProfile);

// Only administrators can view all student records
router.get("/", authorizeRoles("admin"), getAllStudents);

// Only administrators can update an individual student's profile
router.put("/:id", authorizeRoles("admin"), updateStudentByAdmin);

module.exports = router;