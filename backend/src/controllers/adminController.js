const Activity = require("../models/Activity");
const Certificate = require("../models/Certificate");

// GET all activities for the admin dashboard
const getAllActivities = async (req, res) => {
  try {
    const activities = await Activity.find()
      .populate("student", "name email studentId department course")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: activities.length,
      activities,
    });
  } catch (error) {
    console.error("Admin get activities error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve activities.",
    });
  }
};

// GET all certificates for the admin dashboard
const getAllCertificates = async (req, res) => {
  try {
    const certificates = await Certificate.find()
      .populate("student", "name email studentId department course")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: certificates.length,
      certificates,
    });
  } catch (error) {
    console.error("Admin get certificates error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve certificates.",
    });
  }
};

// GET pending counts for the admin dashboard
const getPendingCounts = async (req, res) => {
  try {
    const [pendingActivities, pendingCertificates] = await Promise.all([
      Activity.countDocuments({ reviewStatus: "Pending" }),
      Certificate.countDocuments({ status: "Pending" }),
    ]);

    return res.status(200).json({
      success: true,
      pendingActivities,
      pendingCertificates,
    });
  } catch (error) {
    console.error("Admin get pending counts error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve pending counts.",
    });
  }
};

module.exports = {
  getAllActivities,
  getAllCertificates,
  getPendingCounts,
};