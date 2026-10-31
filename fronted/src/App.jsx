import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Main pages
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";

// Student pages
import StudentDashboard from "./pages/dashboard/StudentDashboard.jsx";
import StudentProfile from "./pages/student/StudentProfile.jsx";
import ActivityManagement from "./pages/student/ActivityManagement.jsx";
import CertificateManagement from "./pages/student/CertificateManagement.jsx";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";

import FacultyDashboard from "./pages/faculty/FacultyDashboard.jsx";
import CertificateReview from "./pages/faculty/CertificateReview.jsx";

// 404 Page
function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50">
      <h1 className="text-5xl font-bold text-indigo-600">404</h1>

      <p className="mt-4 text-lg text-gray-500">
        Page not found
      </p>

      <a
        href="/"
        className="mt-6 rounded-lg bg-indigo-600 px-6 py-3 text-white hover:bg-indigo-700"
      >
        Return Home
      </a>
    </div>
  );
}

// Main App
function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Home */}
        <Route path="/" element={<Home />} />

        {/* Authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Student Dashboard */}
        <Route
          path="/dashboard"
          element={<StudentDashboard />}
        />

        <Route
          path="/student-dashboard"
          element={<StudentDashboard />}
        />

        <Route
          path="/student"
          element={<Navigate to="/dashboard" replace />}
        />

        {/* Student Features */}
        <Route
          path="/student-profile"
          element={<StudentProfile />}
        />

        <Route
          path="/activities"
          element={<ActivityManagement />}
        />

        <Route
          path="/certificates"
          element={<CertificateManagement />}
        />

        {/* Admin Dashboard */}
        <Route
          path="/admin-dashboard"
          element={<AdminDashboard />}
        />

      {/* Faculty Dashboard */}
<Route
  path="/faculty-dashboard"
  element={<FacultyDashboard />}
/>
<Route
  path="/faculty-certificates"
  element={<CertificateReview />}
/>

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;