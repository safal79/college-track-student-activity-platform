const User = require("../models/User");
const Activity = require("../models/Activity");
const Certificate = require("../models/Certificate");

// ============================================
// GET /api/admin/dashboard
// Get admin dashboard statistics
// ============================================
const getAdminDashboard = async (req, res) => {
  try {
    const [
      totalStudents,
      totalFaculty,
      totalActivities,
      pendingActivities,
      approvedActivities,
      rejectedActivities,
      totalCertificates,
      pendingCertificates,
      verifiedCertificates,
      rejectedCertificates,
    ] = await Promise.all([
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "faculty" }),

      Activity.countDocuments(),
      Activity.countDocuments({ reviewStatus: "Pending" }),
      Activity.countDocuments({ reviewStatus: "Approved" }),
      Activity.countDocuments({ reviewStatus: "Rejected" }),

      Certificate.countDocuments(),
      Certificate.countDocuments({ status: "Pending" }),
      Certificate.countDocuments({ status: "Verified" }),
      Certificate.countDocuments({ status: "Rejected" }),
    ]);

    return res.status(200).json({
      success: true,
      statistics: {
        totalStudents,
        totalFaculty,

        totalActivities,
        pendingActivities,
        approvedActivities,
        rejectedActivities,

        totalCertificates,
        pendingCertificates,
        verifiedCertificates,
        rejectedCertificates,
      },
    });
  } catch (error) {
    console.error("Admin dashboard error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve admin dashboard statistics.",
    });
  }
};

// ============================================
// GET /api/admin/activities
// Get all student activities
// ============================================
const getAllActivities = async (req, res) => {
  try {
    const activities = await Activity.find()
      .populate(
        "student",
        "name email studentId department semester"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: activities.length,
      activities,
    });
  } catch (error) {
    console.error("Get all activities error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve activities.",
    });
  }
};

// ============================================
// PATCH /api/admin/activities/:id/review
// Approve or reject a student activity
// ============================================
const reviewActivity = async (req, res) => {
  try {
    const { reviewStatus, points } = req.body;

    // Validate review status
    if (!["Approved", "Rejected"].includes(reviewStatus)) {
      return res.status(400).json({
        success: false,
        message: "Review status must be Approved or Rejected.",
      });
    }

    const updates = {
      reviewStatus,
    };

    // Assign points when activity is approved
    if (reviewStatus === "Approved") {
      if (
        points !== undefined &&
        (
          !Number.isFinite(Number(points)) ||
          Number(points) < 0
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Points must be a non-negative number.",
        });
      }

      // If points are not supplied, default to 0
      updates.points = points === undefined ? 0 : Number(points);
    } else {
      // Rejected activities receive 0 points
      updates.points = 0;
    }

    const activity = await Activity.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    ).populate(
      "student",
      "name email studentId department semester"
    );

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: "Activity not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: `Activity ${reviewStatus.toLowerCase()} successfully.`,
      activity,
    });
  } catch (error) {
    // Invalid MongoDB ObjectId
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid activity ID.",
      });
    }

    // MongoDB schema validation error
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Review activity error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to review activity.",
    });
  }
};

// ============================================
// GET /api/admin/certificates
// Get all student certificates
// ============================================
const getAllCertificates = async (req, res) => {
  try {
    const certificates = await Certificate.find()
      .populate(
        "student",
        "name email studentId department semester"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: certificates.length,
      certificates,
    });
  } catch (error) {
    console.error("Get all certificates error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve certificates.",
    });
  }
};

// ============================================
// PATCH /api/admin/certificates/:id/review
// Verify or reject a student certificate
// ============================================
const reviewCertificate = async (req, res) => {
  try {
    const { status } = req.body;

    // Validate certificate status
    if (!["Verified", "Rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Certificate status must be Verified or Rejected.",
      });
    }

    const certificate = await Certificate.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          status,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).populate(
      "student",
      "name email studentId department semester"
    );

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
    // Invalid MongoDB ObjectId
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid certificate ID.",
      });
    }

    // MongoDB schema validation error
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Review certificate error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to review certificate.",
    });
  }
};

// ============================================
// EXPORT CONTROLLERS
// ============================================
module.exports = {
  getAdminDashboard,
  getAllActivities,
  reviewActivity,
  getAllCertificates,
  reviewCertificate,
};