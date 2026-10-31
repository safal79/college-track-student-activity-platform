const Activity = require("../models/Activity");

// GET /api/points/my-points
// Calculate points for the logged-in student
const getMyPoints = async (req, res) => {
  try {
    const result = await Activity.aggregate([
      {
        $match: {
          student: req.user._id,
          reviewStatus: "Approved",
        },
      },
      {
        $group: {
          _id: null,
          totalPoints: { $sum: "$points" },
          approvedActivities: { $sum: 1 },
        },
      },
    ]);

    const statistics = result[0] || {
      totalPoints: 0,
      approvedActivities: 0,
    };

    return res.status(200).json({
      success: true,
      points: statistics.totalPoints,
      approvedActivities: statistics.approvedActivities,
    });
  } catch (error) {
    console.error("Get student points error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to calculate student points.",
    });
  }
};

// GET /api/points/leaderboard
// Calculate student rankings using approved activity points
const getLeaderboard = async (req, res) => {
  try {
    const leaderboard = await Activity.aggregate([
      {
        $match: {
          reviewStatus: "Approved",
        },
      },
      {
        $group: {
          _id: "$student",
          totalPoints: { $sum: "$points" },
          approvedActivities: { $sum: 1 },
        },
      },
      {
        $sort: {
          totalPoints: -1,
          approvedActivities: -1,
        },
      },
      {
        $limit: 20,
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "student",
        },
      },
      {
        $unwind: "$student",
      },
      {
        $project: {
          _id: 0,
          studentId: "$student._id",
          name: "$student.name",
          department: "$student.department",
          semester: "$student.semester",
          totalPoints: 1,
          approvedActivities: 1,
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      count: leaderboard.length,
      leaderboard,
    });
  } catch (error) {
    console.error("Get leaderboard error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve leaderboard.",
    });
  }
};

module.exports = {
  getMyPoints,
  getLeaderboard,
};