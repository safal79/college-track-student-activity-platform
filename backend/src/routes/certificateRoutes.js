const express = require("express");

const {
  createCertificate,
  getMyCertificates,
  getCertificateById,
  updateCertificate,
  deleteCertificate,
} = require("../controllers/certificateController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All certificate routes require authentication
router.use(protect);

// Get all certificates or create a certificate
router
  .route("/")
  .get(getMyCertificates)
  .post(createCertificate);

// Get, update, or delete a specific certificate
router
  .route("/:id")
  .get(getCertificateById)
  .put(updateCertificate)
  .delete(deleteCertificate);

module.exports = router;