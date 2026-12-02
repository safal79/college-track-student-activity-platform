const express = require("express");

const {
  getAllActivities,
  getAllCertificates,
  getPendingCounts,
} = require("../controllers/adminController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

// All admin routes require authentication and admin role
router.use(protect, adminOnly);

router.get("/activities", getAllActivities);
router.get("/certificates", getAllCertificates);
router.get("/pending-counts", getPendingCounts);

module.exports = router;