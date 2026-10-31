const express = require("express");

const {
  getStudentCertificates,
  reviewStudentCertificate,
} = require("../controllers/certificateReviewController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

// Authentication and faculty authorization
router.use(protect);
router.use(authorizeRoles("faculty"));

// View all student certificate submissions
router.get("/", getStudentCertificates);

// Verify or reject a certificate
router.patch("/:id/review", reviewStudentCertificate);

module.exports = router;