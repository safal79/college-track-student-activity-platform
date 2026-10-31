const Certificate = require("../models/Certificate");

const allowedCategories = [
  "Technical",
  "Academic",
  "Workshop",
  "Internship",
  "Sports",
  "Cultural",
  "Research",
  "Other",
];

// CREATE a certificate
const createCertificate = async (req, res) => {
  try {
    const {
      title,
      issuingOrganization,
      category,
      issueDate,
      credentialId,
      description,
      certificateUrl,
    } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof issuingOrganization !== "string" ||
      !issuingOrganization.trim() ||
      !issueDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Title, issuing organization, and issue date are required.",
      });
    }

    if (category && !allowedCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid certificate category.",
      });
    }

    const parsedDate = new Date(issueDate);

    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid issue date.",
      });
    }

    const certificate = await Certificate.create({
      title: title.trim(),
      issuingOrganization: issuingOrganization.trim(),
      category: category || "Other",
      issueDate: parsedDate,
      credentialId:
        typeof credentialId === "string" ? credentialId.trim() : "",
      description:
        typeof description === "string" ? description.trim() : "",
      certificateUrl:
        typeof certificateUrl === "string" ? certificateUrl.trim() : "",
      student: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Certificate added successfully.",
      certificate,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Create certificate error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to add certificate.",
    });
  }
};

// GET all certificates belonging to the logged-in student
const getMyCertificates = async (req, res) => {
  try {
    const certificates = await Certificate.find({
      student: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: certificates.length,
      certificates,
    });
  } catch (error) {
    console.error("Get certificates error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve certificates.",
    });
  }
};

// GET one certificate belonging to the logged-in student
const getCertificateById = async (req, res) => {
  try {
    const certificate = await Certificate.findOne({
      _id: req.params.id,
      student: req.user._id,
    });

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: "Certificate not found.",
      });
    }

    return res.status(200).json({
      success: true,
      certificate,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid certificate ID.",
      });
    }

    console.error("Get certificate error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve certificate.",
    });
  }
};

// UPDATE a pending certificate
const updateCertificate = async (req, res) => {
  try {
    const allowedFields = [
      "title",
      "issuingOrganization",
      "category",
      "issueDate",
      "credentialId",
      "description",
      "certificateUrl",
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

    for (const field of ["title", "issuingOrganization"]) {
      if (
        updates[field] !== undefined &&
        (typeof updates[field] !== "string" || !updates[field].trim())
      ) {
        return res.status(400).json({
          success: false,
          message: `${field} cannot be empty.`,
        });
      }

      if (updates[field] !== undefined) {
        updates[field] = updates[field].trim();
      }
    }

    if (updates.category !== undefined) {
      if (!allowedCategories.includes(updates.category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid certificate category.",
        });
      }
    }

    for (const field of ["credentialId", "description", "certificateUrl"]) {
      if (updates[field] !== undefined) {
        if (typeof updates[field] !== "string") {
          return res.status(400).json({
            success: false,
            message: `${field} must be a string.`,
          });
        }

        updates[field] = updates[field].trim();
      }
    }

    if (updates.issueDate !== undefined) {
      const parsedDate = new Date(updates.issueDate);

      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid issue date.",
        });
      }

      updates.issueDate = parsedDate;
    }

    const certificate = await Certificate.findOneAndUpdate(
      {
        _id: req.params.id,
        student: req.user._id,
        status: "Pending",
      },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: "Certificate not found or it has already been reviewed.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Certificate updated successfully.",
      certificate,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid certificate ID.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Update certificate error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update certificate.",
    });
  }
};

// DELETE a pending certificate
const deleteCertificate = async (req, res) => {
  try {
    const certificate = await Certificate.findOneAndDelete({
      _id: req.params.id,
      student: req.user._id,
      status: "Pending",
    });

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: "Certificate not found or it has already been reviewed.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Certificate deleted successfully.",
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid certificate ID.",
      });
    }

    console.error("Delete certificate error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to delete certificate.",
    });
  }
};

module.exports = {
  createCertificate,
  getMyCertificates,
  getCertificateById,
  updateCertificate,
  deleteCertificate,
};