const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const connectDB = require("./config/db");

// Route imports
const authRoutes = require("./routes/authRoutes");
const studentRoutes = require("./routes/studentRoutes");
const activityRoutes = require("./routes/activityRoutes");
const adminRoutes = require("./routes/adminRoutes");
const facultyRoutes = require("./routes/facultyRoutes");
const certificateRoutes = require("./routes/certificateRoutes");
const certificateReviewRoutes = require("./routes/certificateReviewRoutes");
const activityPointsRoutes = require("./routes/activityPointsRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

// Authentication and authorization middleware
const { protect } = require("./middleware/authMiddleware");
const { authorizeRoles } = require("./middleware/roleMiddleware");

// Error-handling middleware
const {
  notFound,
  errorHandler,
} = require("./middleware/errorMiddleware");

const app = express();
const PORT = process.env.PORT || 5000;

// General middleware
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Health-check endpoint
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CollegeTrack backend is running!",
  });
});
app.get("/api", (req, res) => {
  res.status(200).json({
    success: true,
    message: "collegetrack API is running!",
  });
});
// API routes
app.use("/api/auth", authRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/activities", activityRoutes);
app.use("/api/admin", adminRoutes);

// Both faculty route files share the same base URL
app.use("/api/faculty", facultyRoutes);
app.use("/api/faculty/certificates", certificateReviewRoutes);

app.use("/api/certificates", certificateRoutes);
app.use("/api/points", activityPointsRoutes);
app.use("/api/notifications", notificationRoutes);

// Protected test endpoint
app.get("/api/test/protected", protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: "You accessed a protected route!",
    user: {
      id: req.user._id,
      name: req.user.name,
      role: req.user.role,
    },
  });
});

// Admin-only test endpoint
app.get(
  "/api/test/admin",
  protect,
  authorizeRoles("admin"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Admin access granted!",
    });
  }
);

// Register error handlers AFTER all routes
app.use(notFound);
app.use(errorHandler);

// Start the server after connecting to MongoDB
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`CollegeTrack server running on port ${PORT}`);
      console.log(`API base URL: http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();