const Activity = require("../models/Activity");

// ============================================
// CREATE ACTIVITY
// POST /api/activities
// ============================================
const createActivity = async (req, res) => {
  try {
    const {
      title,
      category,
      date,
      organizer,
      description,
      status,
    } = req.body;

    // Validate required fields
    if (!title || !category || !date || !organizer) {
      return res.status(400).json({
        success: false,
        message: "Title, category, date, and organizer are required.",
      });
    }

    // Validate date
    const activityDate = new Date(date);

    if (Number.isNaN(activityDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid activity date.",
      });
    }

    // Create activity
    const activity = await Activity.create({
      title: title.trim(),
      category,
      date: activityDate,
      organizer: organizer.trim(),
      description: description || "",
      status: status || "Completed",
      reviewStatus: "Pending",
      points: 0,
      student: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Activity created successfully.",
      activity,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Create activity error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create activity.",
    });
  }
};

// ============================================
// GET MY ACTIVITIES
// GET /api/activities
// ============================================
const getMyActivities = async (req, res) => {
  try {
    const activities = await Activity.find({
      student: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: activities.length,
      activities,
    });
  } catch (error) {
    console.error("Get activities error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve activities.",
    });
  }
};

// ============================================
// GET SINGLE ACTIVITY
// GET /api/activities/:id
// ============================================
const getActivityById = async (req, res) => {
  try {
    const activity = await Activity.findOne({
      _id: req.params.id,
      student: req.user._id,
    });

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: "Activity not found.",
      });
    }

    return res.status(200).json({
      success: true,
      activity,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid activity ID.",
      });
    }

    console.error("Get activity error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve activity.",
    });
  }
};

// ============================================
// UPDATE ACTIVITY
// PUT /api/activities/:id
// ============================================
const updateActivity = async (req, res) => {
  try {
    const allowedFields = [
      "title",
      "category",
      "date",
      "organizer",
      "description",
      "status",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one field to update.",
      });
    }

    if (
      updates.title !== undefined &&
      (typeof updates.title !== "string" || !updates.title.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Activity title cannot be empty.",
      });
    }

    if (
      updates.organizer !== undefined &&
      (typeof updates.organizer !== "string" ||
        !updates.organizer.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Organizer cannot be empty.",
      });
    }

    if (updates.title !== undefined) {
      updates.title = updates.title.trim();
    }

    if (updates.organizer !== undefined) {
      updates.organizer = updates.organizer.trim();
    }

    if (updates.date !== undefined) {
      const parsedDate = new Date(updates.date);

      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid activity date.",
        });
      }

      updates.date = parsedDate;
    }

    const activity = await Activity.findOneAndUpdate(
      {
        _id: req.params.id,
        student: req.user._id,
        reviewStatus: "Pending",
      },
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!activity) {
      return res.status(404).json({
        success: false,
        message:
          "Activity not found, or it has already been reviewed and cannot be edited.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Activity updated successfully.",
      activity,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid activity ID.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Update activity error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update activity.",
    });
  }
};

// ============================================
// DELETE ACTIVITY
// DELETE /api/activities/:id
// ============================================
const deleteActivity = async (req, res) => {
  try {
    const activity = await Activity.findOneAndDelete({
      _id: req.params.id,
      student: req.user._id,
      reviewStatus: "Pending",
    });

    if (!activity) {
      return res.status(404).json({
        success: false,
        message:
          "Activity not found, or it has already been reviewed and cannot be deleted.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Activity deleted successfully.",
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid activity ID.",
      });
    }

    console.error("Delete activity error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete activity.",
    });
  }
};

module.exports = {
  createActivity,
  getMyActivities,
  getActivityById,
  updateActivity,
  deleteActivity,
};