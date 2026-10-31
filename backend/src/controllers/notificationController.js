const Activity = require("../models/Activity");
const Certificate = require("../models/Certificate");

// GET /api/notifications
// Retrieve recent activity and certificate updates for the logged-in student
const getMyNotifications = async (req, res) => {
  try {
    const [activities, certificates] = await Promise.all([
      Activity.find({
        student: req.user._id,
        reviewStatus: { $in: ["Approved", "Rejected"] },
      })
        .select("title reviewStatus updatedAt")
        .sort({ updatedAt: -1 })
        .limit(20)
        .lean(),

      Certificate.find({
        student: req.user._id,
        status: { $in: ["Verified", "Rejected"] },
      })
        .select("title status updatedAt")
        .sort({ updatedAt: -1 })
        .limit(20)
        .lean(),
    ]);

    const notifications = [
      ...activities.map((activity) => ({
        id: `activity-${activity._id}`,
        type: "activity",
        title: activity.title,
        message: `Your activity "${activity.title}" was ${activity.reviewStatus.toLowerCase()}.`,
        status: activity.reviewStatus,
        date: activity.updatedAt,
      })),

      ...certificates.map((certificate) => ({
        id: `certificate-${certificate._id}`,
        type: "certificate",
        title: certificate.title,
        message: `Your certificate "${certificate.title}" was ${
          certificate.status === "Verified" ? "verified" : "rejected"
        }.`,
        status: certificate.status,
        date: certificate.updatedAt,
      })),
    ];

    notifications.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    return res.status(200).json({
      success: true,
      count: notifications.length,
      notifications: notifications.slice(0, 20),
    });
  } catch (error) {
    console.error("Get notifications error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve notifications.",
    });
  }
};

module.exports = { getMyNotifications };