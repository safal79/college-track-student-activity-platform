import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ClipboardCheck,
  CheckCircle,
  XCircle,
  Clock,
  LogOut,
  RefreshCw,
  AlertCircle,
  UserRound,
  Check,
  X,
  Award,
} from "lucide-react";

import api from "../../services/api";

function FacultyDashboard() {
  const navigate = useNavigate();

  // Student activities
  const [activities, setActivities] = useState([]);

  // Official statistics from the backend
  const [dashboardStats, setDashboardStats] = useState({
    totalStudents: 0,
    totalActivities: 0,
    pendingActivities: 0,
    pendingCertificates: 0,
    approvedActivities: 0,
    rejectedActivities: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState(null);
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [pointsByActivity, setPointsByActivity] = useState({});

  const user = JSON.parse(
    localStorage.getItem("collegeTrackUser") || "{}"
  );

  // Fetch official faculty dashboard statistics.
  const fetchDashboardStats = async () => {
    try {
      const response = await api.get("/faculty/dashboard");

      if (response.data?.success && response.data?.data) {
        setDashboardStats(response.data.data);
      }
    } catch (err) {
      console.error(
        "Faculty dashboard statistics error:",
        err
      );
    }
  };

  // Fetch all student activities.
  const fetchActivities = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/faculty/activities");

      // The backend returns the activity array in response.data.data.
      const records = response.data?.data;

      if (!Array.isArray(records)) {
        throw new Error("Unexpected response from the server.");
      }

      setActivities(records);
    } catch (err) {
      console.error("Faculty activities error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load activities. Please check the backend API."
      );
    } finally {
      setLoading(false);
    }
  };

  // Load activities and statistics when the dashboard opens.
  useEffect(() => {
    fetchActivities();
    fetchDashboardStats();
  }, []);

  // Refresh activities and official statistics.
  const handleRefresh = async () => {
    setActionError("");
    setSuccessMessage("");

    await Promise.all([
      fetchActivities(),
      fetchDashboardStats(),
    ]);
  };

  // Logout.
  const handleLogout = () => {
    localStorage.removeItem("collegeTrackToken");
    localStorage.removeItem("collegeTrackUser");

    navigate("/login", { replace: true });
  };

  // Approve or reject an activity.
  const handleReview = async (activity, reviewStatus) => {
    const activityId = activity._id;

    if (!activityId) {
      setActionError("This activity does not have a valid ID.");
      return;
    }

    let points = 0;

    if (reviewStatus === "Approved") {
      const enteredPoints =
        pointsByActivity[activityId] ?? "0";

      points = Number(enteredPoints);

      if (
        !Number.isInteger(points) ||
        points < 0
      ) {
        setActionError(
          "Points must be a non-negative whole number."
        );
        return;
      }
    }

    const confirmed = window.confirm(
      `Are you sure you want to ${reviewStatus.toLowerCase()} "${activity.title}"?`
    );

    if (!confirmed) {
      return;
    }

    setProcessingId(activityId);
    setActionError("");
    setSuccessMessage("");

    try {
      const response = await api.patch(
        `/faculty/activities/${activityId}/review`,
        {
          reviewStatus,
          points: reviewStatus === "Approved" ? points : 0,
        }
      );

      if (!response.data?.success) {
        throw new Error(
          response.data?.message ||
            "The review action failed."
        );
      }

      setSuccessMessage(
        response.data.message ||
          `Activity ${reviewStatus.toLowerCase()} successfully.`
      );

      // Reload activities and statistics after reviewing.
      await Promise.all([
        fetchActivities(),
        fetchDashboardStats(),
      ]);
    } catch (err) {
      console.error("Activity review error:", err);

      setActionError(
        err.response?.data?.message ||
          err.message ||
          "Unable to review this activity. Please try again."
      );
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 bg-white px-6 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-600 p-3 text-white">
            <LayoutDashboard size={24} />
          </div>

          <div>
            <h1 className="text-xl font-bold text-gray-800">
              Faculty Dashboard
            </h1>

            <p className="text-sm text-gray-500">
              Student Activity Review
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden text-right sm:block">
            <p className="font-semibold text-gray-800">
              {user.name || "Faculty"}
            </p>

            <p className="text-sm text-gray-500">
              Faculty Member
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-gray-700 hover:bg-gray-50"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 p-6">
        {/* Welcome */}
        <section>
          <h2 className="text-2xl font-bold text-gray-800">
            Welcome, {user.name || "Faculty"}!
          </h2>

          <p className="mt-1 text-gray-500">
            Review student activities, monitor approvals,
            and check certificate submissions.
          </p>
        </section>

        {/* Official Dashboard Statistics */}
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            title="Total Students"
            value={dashboardStats.totalStudents}
            icon={<UserRound size={24} />}
            color="bg-blue-100 text-blue-600"
          />

          <StatCard
            title="Total Activities"
            value={dashboardStats.totalActivities}
            icon={<ClipboardCheck size={24} />}
            color="bg-indigo-100 text-indigo-600"
          />

          <StatCard
            title="Pending Review"
            value={dashboardStats.pendingActivities}
            icon={<Clock size={24} />}
            color="bg-amber-100 text-amber-600"
          />

          <StatCard
            title="Approved"
            value={dashboardStats.approvedActivities}
            icon={<CheckCircle size={24} />}
            color="bg-green-100 text-green-600"
          />

          <StatCard
            title="Rejected"
            value={dashboardStats.rejectedActivities}
            icon={<XCircle size={24} />}
            color="bg-red-100 text-red-600"
          />

          <StatCard
            title="Pending Certificates"
            value={dashboardStats.pendingCertificates}
            icon={<Clock size={24} />}
            color="bg-purple-100 text-purple-600"
          />
        </section>

        {/* Student Activities */}
        <section className="overflow-hidden rounded-2xl bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b p-5">
            <div>
              <h3 className="text-lg font-bold text-gray-800">
                Student Activities
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Review submissions from all students.
              </p>
            </div>

            <button
              onClick={handleRefresh}
              disabled={loading || processingId !== null}
              className="flex items-center gap-2 rounded-lg bg-indigo-50 px-4 py-2 text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />

              Refresh
            </button>
          </div>

          {/* Loading activities error */}
          {error && (
            <div className="m-5 flex items-start gap-3 rounded-lg bg-red-50 p-4 text-red-700">
              <AlertCircle
                size={20}
                className="mt-0.5 shrink-0"
              />

              <div>
                <p className="font-semibold">
                  Unable to load activities
                </p>

                <p className="mt-1 text-sm">{error}</p>
              </div>
            </div>
          )}

          {/* Review error */}
          {actionError && (
            <div
              role="alert"
              className="m-5 flex items-start gap-2 rounded-lg bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle
                size={18}
                className="mt-0.5 shrink-0"
              />

              <p>{actionError}</p>
            </div>
          )}

          {/* Review success */}
          {successMessage && (
            <div
              role="status"
              className="m-5 flex items-start gap-2 rounded-lg bg-green-50 p-4 text-sm text-green-700"
            >
              <CheckCircle
                size={18}
                className="mt-0.5 shrink-0"
              />

              <p>{successMessage}</p>
            </div>
          )}

          {/* Activity loading state */}
          {loading ? (
            <div className="p-12 text-center text-gray-500">
              Loading activities...
            </div>
          ) : error ? (
            <div className="p-12 text-center text-gray-500">
              Check your connection and select Refresh to try again.
            </div>
          ) : activities.length === 0 ? (
            <div className="p-12 text-center">
              <ClipboardCheck
                size={40}
                className="mx-auto text-gray-300"
              />

              <p className="mt-4 font-semibold text-gray-700">
                No activities found
              </p>

              <p className="mt-1 text-sm text-gray-500">
                Student submissions will appear here when available.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-sm text-gray-600">
                  <tr>
                    <th className="whitespace-nowrap px-5 py-4">
                      Activity
                    </th>

                    <th className="whitespace-nowrap px-5 py-4">
                      Student
                    </th>

                    <th className="whitespace-nowrap px-5 py-4">
                      Category
                    </th>

                    <th className="whitespace-nowrap px-5 py-4">
                      Date
                    </th>

                    <th className="whitespace-nowrap px-5 py-4">
                      Organizer
                    </th>

                    <th className="whitespace-nowrap px-5 py-4">
                      Points
                    </th>

                    <th className="whitespace-nowrap px-5 py-4">
                      Review Status
                    </th>

                    <th className="whitespace-nowrap px-5 py-4">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {activities.map((activity) => {
                    const activityId = activity._id;

                    const isPending =
                      (activity.reviewStatus || "Pending").toLowerCase() ===
                      "pending";

                    const isProcessing =
                      processingId === activityId;

                    return (
                      <tr
                        key={activityId || activity.id}
                        className="hover:bg-gray-50"
                      >
                        {/* Activity */}
                        <td className="min-w-48 px-5 py-4">
                          <p className="font-semibold text-gray-800">
                            {activity.title}
                          </p>

                          {activity.description && (
                            <p className="mt-1 max-w-xs text-sm text-gray-500">
                              {activity.description}
                            </p>
                          )}
                        </td>

                        {/* Student information */}
                        <td className="min-w-48 px-5 py-4">
                          <p className="font-medium text-gray-800">
                            {activity.student?.name ||
                              "Unknown student"}
                          </p>

                          <p className="mt-1 text-sm text-gray-500">
                            {activity.student?.email || "No email"}
                          </p>

                          {activity.student?.studentId && (
                            <p className="mt-1 text-xs text-gray-400">
                              ID: {activity.student.studentId}
                            </p>
                          )}
                        </td>

                        {/* Category */}
                        <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                          {activity.category || "—"}
                        </td>

                        {/* Date */}
                        <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                          {activity.date
                            ? new Date(
                                activity.date
                              ).toLocaleDateString()
                            : "—"}
                        </td>

                        {/* Organizer */}
                        <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                          {activity.organizer || "—"}
                        </td>

                        {/* Points */}
                        <td className="whitespace-nowrap px-5 py-4">
                          {isPending ? (
                            <label className="flex items-center gap-2">
                              <Award
                                size={16}
                                className="text-amber-500"
                              />

                              <input
                                type="number"
                                min="0"
                                step="1"
                                value={
                                  pointsByActivity[activityId] ?? "0"
                                }
                                onChange={(event) => {
                                  setPointsByActivity((previous) => ({
                                    ...previous,
                                    [activityId]: event.target.value,
                                  }));
                                }}
                                disabled={isProcessing}
                                aria-label={`Points for ${activity.title}`}
                                className="w-20 rounded-lg border border-gray-300 px-2 py-1.5 text-sm outline-none focus:border-indigo-500"
                              />
                            </label>
                          ) : (
                            <span className="font-semibold text-gray-700">
                              {activity.points ?? 0}
                            </span>
                          )}
                        </td>

                        {/* Review status */}
                        <td className="whitespace-nowrap px-5 py-4">
                          <ReviewBadge
                            status={
                              activity.reviewStatus || "Pending"
                            }
                          />
                        </td>

                        {/* Review actions */}
                        <td className="px-5 py-4">
                          {isPending ? (
                            <div className="flex flex-col gap-2">
                              <button
                                onClick={() =>
                                  handleReview(
                                    activity,
                                    "Approved"
                                  )
                                }
                                disabled={isProcessing}
                                className="flex items-center justify-center gap-1 rounded-lg bg-green-600 px-3 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <Check size={16} />

                                {isProcessing
                                  ? "Saving..."
                                  : "Approve"}
                              </button>

                              <button
                                onClick={() =>
                                  handleReview(
                                    activity,
                                    "Rejected"
                                  )
                                }
                                disabled={isProcessing}
                                className="flex items-center justify-center gap-1 rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <X size={16} />
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="text-sm text-gray-400">
                              Reviewed
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Footer */}
        <p className="flex items-center justify-center gap-2 pb-4 text-sm text-gray-400">
          <UserRound size={16} />
          Student Activity Platform
        </p>
      </main>
    </div>
  );
}

// Reusable statistics card.
function StatCard({ title, value, icon, color }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">
            {title}
          </p>

          <p className="mt-2 text-3xl font-bold text-gray-800">
            {value ?? 0}
          </p>
        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

// Reusable review status badge.
function ReviewBadge({ status }) {
  const normalizedStatus = status.toLowerCase();

  const styles = {
    pending: "bg-amber-100 text-amber-700",
    approved: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
  };

  const className =
    styles[normalizedStatus] ||
    "bg-gray-100 text-gray-700";

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${className}`}
    >
      {status}
    </span>
  );
}

export default FacultyDashboard;