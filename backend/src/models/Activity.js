const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Activity title is required"],
      trim: true,
    },

    category: {
      type: String,
      required: [true, "Activity category is required"],
      enum: [
        "Technical",
        "Sports",
        "Cultural",
        "Academic",
        "Workshop",
        "Volunteering",
        "Other",
      ],
    },

    date: {
      type: Date,
      required: [true, "Activity date is required"],
    },

    organizer: {
      type: String,
      required: [true, "Organizer name is required"],
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    status: {
      type: String,
      enum: ["Upcoming", "In Progress", "Completed"],
      default: "Completed",
    },

    reviewStatus: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },

    points: {
      type: Number,
      default: 0,
      min: 0,
    },

    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Activity", activitySchema);