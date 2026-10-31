const mongoose = require("mongoose");

const certificateSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Certificate title is required"],
      trim: true,
    },

    issuingOrganization: {
      type: String,
      required: [true, "Issuing organization is required"],
      trim: true,
    },

    issueDate: {
      type: Date,
      required: [true, "Issue date is required"],
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    certificateUrl: {
      type: String,
      trim: true,
      default: "",
    },

    status: {
      type: String,
      enum: ["Pending", "Verified", "Rejected"],
      default: "Pending",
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

module.exports = mongoose.model("Certificate", certificateSchema);