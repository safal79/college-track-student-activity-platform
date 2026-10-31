const User = require("../models/User");

// GET /api/students/profile
// Retrieve the logged-in user's profile
const getStudentProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found.",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Get student profile error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve student profile.",
    });
  }
};

// PUT /api/students/profile
// Update the logged-in user's profile
const updateStudentProfile = async (req, res) => {
  try {
    const {
      name,
      department,
      semester,
      studentId,
      phone,
      course,
      college,
      enrollmentYear,
      address,
    } = req.body;

    const updates = {};
    const textFields = {
      name,
      department,
      studentId,
      phone,
      course,
      college,
      address,
    };

    for (const [field, value] of Object.entries(textFields)) {
      if (value === undefined) continue;

      if (typeof value !== "string") {
        return res.status(400).json({
          success: false,
          message: `${field} must be text.`,
        });
      }

      if (["name", "department"].includes(field) && !value.trim()) {
        return res.status(400).json({
          success: false,
          message: `${field} cannot be empty.`,
        });
      }

      updates[field] = value.trim();
    }

    if (semester !== undefined) {
      const parsedSemester = Number(semester);

      if (
        semester === "" ||
        !Number.isInteger(parsedSemester) ||
        parsedSemester < 1 ||
        parsedSemester > 8
      ) {
        return res.status(400).json({
          success: false,
          message: "Semester must be between 1 and 8.",
        });
      }

      updates.semester = parsedSemester;
    }

    if (enrollmentYear !== undefined) {
      if (enrollmentYear === "") {
        updates.enrollmentYear = undefined;
      } else {
        const parsedYear = Number(enrollmentYear);
        const currentYear = new Date().getFullYear();

        if (
          !Number.isInteger(parsedYear) ||
          parsedYear < 1900 ||
          parsedYear > currentYear + 10
        ) {
          return res.status(400).json({
            success: false,
            message: `Enrollment year must be between 1900 and ${
              currentYear + 10
            }.`,
          });
        }

        updates.enrollmentYear = parsedYear;
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one valid field to update.",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user,
    });
  } catch (error) {
    if (["ValidationError", "CastError"].includes(error.name)) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Update student profile error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update student profile.",
    });
  }
};

// GET /api/students
// Retrieve all student records (admin only)
const getAllStudents = async (req, res) => {
  try {
    const students = await User.find({ role: "student" })
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: students.length,
      students,
    });
  } catch (error) {
    console.error("Get all students error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve student records.",
    });
  }
};

// PUT /api/students/:id
// Update an individual student's profile (admin only)
const updateStudentByAdmin = async (req, res) => {
  try {
    const {
      name,
      department,
      semester,
      phone,
      course,
      college,
      enrollmentYear,
      address,
    } = req.body;

    const updates = {};
    const textFields = {
      name,
      department,
      phone,
      course,
      college,
      address,
    };

    for (const [field, value] of Object.entries(textFields)) {
      if (value === undefined) continue;

      if (typeof value !== "string") {
        return res.status(400).json({
          success: false,
          message: `${field} must be text.`,
        });
      }

      if (["name", "department"].includes(field) && !value.trim()) {
        return res.status(400).json({
          success: false,
          message: `${field} cannot be empty.`,
        });
      }

      updates[field] = value.trim();
    }

    if (semester !== undefined) {
      const parsedSemester = Number(semester);

      if (
        semester === "" ||
        !Number.isInteger(parsedSemester) ||
        parsedSemester < 1 ||
        parsedSemester > 8
      ) {
        return res.status(400).json({
          success: false,
          message: "Semester must be between 1 and 8.",
        });
      }

      updates.semester = parsedSemester;
    }

    if (enrollmentYear !== undefined) {
      if (enrollmentYear === "") {
        updates.enrollmentYear = undefined;
      } else {
        const parsedYear = Number(enrollmentYear);
        const currentYear = new Date().getFullYear();

        if (
          !Number.isInteger(parsedYear) ||
          parsedYear < 1900 ||
          parsedYear > currentYear + 10
        ) {
          return res.status(400).json({
            success: false,
            message: `Enrollment year must be between 1900 and ${
              currentYear + 10
            }.`,
          });
        }

        updates.enrollmentYear = parsedYear;
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one valid field to update.",
      });
    }

    const student = await User.findOneAndUpdate(
      { _id: req.params.id, role: "student" },
      { $set: updates },
      { new: true, runValidators: true }
    ).select("-password");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Student profile updated successfully.",
      student,
    });
  } catch (error) {
    if (["ValidationError", "CastError"].includes(error.name)) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Admin update student error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update student profile.",
    });
  }
};

module.exports = {
  getStudentProfile,
  updateStudentProfile,
  getAllStudents,
  updateStudentByAdmin,
};