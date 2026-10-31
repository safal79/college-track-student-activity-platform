const Certificate = require("../models/Certificate");

// GET /api/faculty/certificates
// Retrieve certificates submitted by students
const getStudentCertificates = async (req, res) => {
  try {
    const certificates = await Certificate.find()
      .populate("student", "name email studentId department semester")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: certificates.length,
      certificates,
    });
  } catch (error) {
    console.error("Get student certificates error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve student certificates.",
    });
  }
};

// PATCH /api/faculty/certificates/:id/review
// Verify or reject a certificate
const reviewStudentCertificate = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["Verified", "Rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Verified or Rejected.",
      });
    }

    const certificate = await Certificate.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true, runValidators: true }
    ).populate("student", "name email studentId department semester");

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: "Certificate not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: `Certificate ${status.toLowerCase()} successfully.`,
      certificate,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid certificate ID.",
      });
    }

    console.error("Review student certificate error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to review student certificate.",
    });
  }
};

module.exports = {
  getStudentCertificates,
  reviewStudentCertificate,
};