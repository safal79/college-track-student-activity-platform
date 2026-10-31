import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  GraduationCap,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";
import api from "../services/api";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const registrationMessage = location.state?.message || "";

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/login", {
        email: email.trim().toLowerCase(),
        password,
      });

      const { token, user } = response.data;

      if (!token || !user) {
        throw new Error("The server did not return a valid login response.");
      }

      localStorage.setItem("collegeTrackToken", token);
      localStorage.setItem("collegeTrackUser", JSON.stringify(user));

      if (user.role === "admin") {
        navigate("/admin-dashboard", { replace: true });
      } else if (user.role === "faculty") {
        navigate("/faculty-dashboard", { replace: true });
      } else {
        navigate("/student-dashboard", { replace: true });
      }
    } catch (err) {
      if (!err.response) {
        setError(
          "Cannot connect to the server. Check that your backend is running."
        );
      } else {
        setError(
          err.response.data?.message ||
            err.message ||
            "Login failed. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-100 px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-2">
        <div className="hidden flex-col justify-between bg-gradient-to-br from-blue-700 to-indigo-900 p-10 text-white md:flex">
          <Link to="/" className="flex items-center gap-3">
            <GraduationCap size={40} />
            <span className="text-2xl font-bold">CollegeTrack</span>
          </Link>

          <div>
            <span className="rounded-full bg-white/15 px-4 py-2 text-sm">
              Your achievements, organized
            </span>

            <h1 className="mt-7 text-4xl font-extrabold leading-tight">
              Your entire student journey,
              <span className="text-blue-200"> in one place.</span>
            </h1>

            <p className="mt-5 leading-7 text-blue-100">
              Manage activities, celebrate achievements, and maintain a
              comprehensive record of your college experience.
            </p>

            <div className="mt-8 space-y-4 text-sm text-blue-100">
              <p>✓ Centralized student activity records</p>
              <p>✓ Faculty-verified achievements</p>
              <p>✓ Organized certificates and reports</p>
            </div>
          </div>

          <p className="text-sm text-blue-200">
            Centralized Digital Platform for HEIs
          </p>
        </div>

        <div className="p-7 sm:p-12">
          <Link to="/" className="flex items-center gap-2 md:hidden">
            <GraduationCap size={34} className="text-blue-600" />
            <span className="text-xl font-bold">
              College<span className="text-blue-600">Track</span>
            </span>
          </Link>

          <div className="mt-8 md:mt-6">
            <h2 className="text-3xl font-bold text-slate-900">
              Welcome back!
            </h2>
            <p className="mt-2 text-slate-500">
              Sign in to access your account.
            </p>
          </div>

          {registrationMessage && (
            <p
              role="status"
              className="mt-5 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700"
            >
              {registrationMessage}
            </p>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Email address
              </label>

              <div className="flex items-center rounded-xl border border-slate-300 px-4 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                <Mail size={19} className="text-slate-400" />

                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-transparent px-3 py-3.5 outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Password
              </label>

              <div className="flex items-center rounded-xl border border-slate-300 px-4 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                <LockKeyhole size={19} className="text-slate-400" />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-transparent px-3 py-3.5 outline-none"
                  required
                />

                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((previous) => !previous)}
                  className="text-slate-500 hover:text-blue-600"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
              >
                {error}
              </p>
            )}

            <div className="text-right">
              <button
                type="button"
                onClick={() =>
                  setError("Password recovery has not been implemented yet.")
                }
                className="text-sm font-semibold text-blue-600 hover:underline"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-slate-600">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-blue-600 hover:underline"
            >
              Create an account
            </Link>
          </p>

          <p className="mt-10 text-center text-xs text-slate-400">
            © {new Date().getFullYear()} CollegeTrack
          </p>
        </div>
      </div>
    </div>
  );
}