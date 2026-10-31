const User = require("../models/User");
const Activity = require("../models/Activity");
const Certificate = require("../models/Certificate");

// @desc    Get faculty dashboard statistics
// @route   GET /api/faculty/dashboard
// @access  Private/Faculty
const getFacultyDashboard = async (req, res) => {
  try {
    const [
      totalStudents,
      totalActivities,
      pendingActivities,
      pendingCertificates,
      approvedActivities,
      rejectedActivities,
    ] = await Promise.all([
      User.countDocuments({ role: "student" }),
      Activity.countDocuments(),
      Activity.countDocuments({ reviewStatus: "Pending" }),
      Certificate.countDocuments({ status: "Pending" }),
      Activity.countDocuments({ reviewStatus: "Approved" }),
      Activity.countDocuments({ reviewStatus: "Rejected" }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalStudents,
        totalActivities,
        pendingActivities,
        pendingCertificates,
        approvedActivities,
        rejectedActivities,
      },
    });
  } catch (error) {
    console.error("Get faculty dashboard error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch faculty dashboard statistics.",
    });
  }
};

// @desc    Get all student activities
// @route   GET /api/faculty/activities
// @access  Private/Faculty
const getStudentActivities = async (req, res) => {
  try {
    const activities = await Activity.find()
      .populate("student", "name email studentId department semester")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: activities.length,
      data: activities,
    });
  } catch (error) {
    console.error("Get student activities error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch student activities.",
    });
  }
};

// @desc    Approve or reject a student activity
// @route   PATCH /api/faculty/activities/:id/review
// @access  Private/Faculty
const reviewStudentActivity = async (req, res) => {
  try {
    const { id } = req.params;
    const { reviewStatus, points } = req.body;

    // Validate activity ID
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: "Invalid activity ID.",
      });
    }

    // Validate review status
    if (!["Approved", "Rejected"].includes(reviewStatus)) {
      return res.status(400).json({
        success: false,
        message: "Review status must be Approved or Rejected.",
      });
    }

    // Validate points
    const activityPoints = points === undefined ? 0 : Number(points);

    if (
      !Number.isFinite(activityPoints) ||
      activityPoints < 0 ||
      !Number.isInteger(activityPoints)
    ) {
      return res.status(400).json({
        success: false,
        message: "Points must be a non-negative whole number.",
      });
    }

    const activity = await Activity.findById(id);

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: "Activity not found.",
      });
    }

    activity.reviewStatus = reviewStatus;
    activity.points = reviewStatus === "Approved" ? activityPoints : 0;

    await activity.save();

    res.status(200).json({
      success: true,
      message: `Activity ${reviewStatus.toLowerCase()} successfully.`,
      data: activity,
    });
  } catch (error) {
    console.error("Review student activity error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to review student activity.",
    });
  }
};

// Export controller functions
module.exports = {
  getFacultyDashboard,
  getStudentActivities,
  reviewStudentActivity,
};