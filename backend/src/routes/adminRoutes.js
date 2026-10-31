const express = require("express");

const {
  getAdminDashboard,
  getAllActivities,
  reviewActivity,
  getAllCertificates,
  reviewCertificate,
} = require("../controllers/adminController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

// All admin routes require authentication and admin privileges
router.use(protect);
router.use(authorizeRoles("admin"));

// Dashboard statistics
router.get("/dashboard", getAdminDashboard);

// Activity management
router.get("/activities", getAllActivities);
router.patch("/activities/:id/review", reviewActivity);

// Certificate management
router.get("/certificates", getAllCertificates);
router.patch("/certificates/:id/review", reviewCertificate);

module.exports = router;