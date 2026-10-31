const User = require("../models/User");
const jwt = require("jsonwebtoken");

// ============================================
// Generate JWT Token
// ============================================
const generateToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing from the .env file.");
  }

  return jwt.sign(
    {
      userId: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d",
    }
  );
};

// ============================================
// Format User Response
// ============================================
const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  studentId: user.studentId,
  department: user.department,
  semester: user.semester,
});

// ============================================
// Register User
// POST /api/auth/register
// ============================================
const registerUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      studentId,
      department,
      semester,
    } = req.body;

    // 1. Validate required fields
    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required.",
      });
    }

    // 2. Validate email format
    const normalizedEmail = email.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    // 3. Validate password
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    // 4. Validate role
    // Users cannot register themselves as administrators.
    const allowedRoles = ["student", "faculty"];
    const selectedRole = role || "student";

    if (!allowedRoles.includes(selectedRole)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role. Choose student or faculty.",
      });
    }

    // 5. Check whether email already exists
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        code: "EMAIL_EXISTS",
        message: "An account with this email already exists. Please log in.",
      });
    }

    // 6. Prepare user data
    const userData = {
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: selectedRole,
    };

    if (typeof studentId === "string" && studentId.trim()) {
      userData.studentId = studentId.trim();
    }

    if (typeof department === "string" && department.trim()) {
      userData.department = department.trim();
    }

    if (semester !== undefined && semester !== null && semester !== "") {
      const parsedSemester = Number(semester);

      if (
        !Number.isInteger(parsedSemester) ||
        parsedSemester < 1 ||
        parsedSemester > 8
      ) {
        return res.status(400).json({
          success: false,
          message: "Semester must be a number between 1 and 8.",
        });
      }

      userData.semester = parsedSemester;
    }

    // 7. Create user
    // The User model hashes the password before saving.
    const user = await User.create(userData);

    // 8. Generate JWT
    const token = generateToken(user);

    // 9. Send success response
    return res.status(201).json({
      success: true,
      message: "Registration successful.",
      user: formatUser(user),
      token,
    });
  } catch (error) {
    // Handle duplicate email errors from MongoDB
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        code: "EMAIL_EXISTS",
        message: "An account with this email already exists. Please log in.",
      });
    }

    // Handle Mongoose validation errors
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Registration failed. Please try again.",
    });
  }
};

// ============================================
// Login User
// POST /api/auth/login
// ============================================
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Validate required fields
    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    // 2. Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // 3. Find user and explicitly include hashed password
    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+password");

    // 4. Check email and password
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const isPasswordCorrect = await user.comparePassword(password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // 5. Generate JWT
    const token = generateToken(user);

    // 6. Send success response
    return res.status(200).json({
      success: true,
      message: "Login successful.",
      user: formatUser(user),
      token,
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed. Please try again.",
    });
  }
};

// ============================================
// Export Controllers
// ============================================
module.exports = {
  registerUser,
  loginUser,
};