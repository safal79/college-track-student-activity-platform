import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ClipboardCheck,
  CheckCircle2,
  XCircle,
  Clock3,
  LogOut,
  RefreshCw,
  AlertCircle,
  UserRound,
  Check,
  X,
  Award,
  Search,
  Users,
  Menu,
  GraduationCap,
  CalendarDays,
  ChevronRight,
  Filter,
  Bell,
  Activity,
} from "lucide-react";

import api from "../../services/api";

const STATUS_OPTIONS = ["All", "Pending", "Approved", "Rejected"];

function FacultyDashboard() {
  const navigate = useNavigate();

  const [activities, setActivities] = useState([]);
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
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const user = useMemo(() => {
    try {
      return JSON.parse(
        localStorage.getItem("collegeTrackUser") || "{}"
      );
    } catch {
      return {};
    }
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await api.get("/faculty/dashboard");

      if (response.data?.success && response.data?.data) {
        setDashboardStats(response.data.data);
      }
    } catch (err) {
      console.error("Faculty dashboard statistics error:", err);
    }
  };

  const fetchActivities = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/faculty/activities");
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

  useEffect(() => {
    fetchActivities();
    fetchDashboardStats();
  }, []);

  const handleRefresh = async () => {
    setActionError("");
    setSuccessMessage("");

    await Promise.all([
      fetchActivities(),
      fetchDashboardStats(),
    ]);
  };

  const handleLogout = () => {
    localStorage.removeItem("collegeTrackToken");
    localStorage.removeItem("collegeTrackUser");
    navigate("/login", { replace: true });
  };

  const handleReview = async (activity, reviewStatus) => {
    const activityId = activity._id;

    if (!activityId) {
      setActionError("This activity does not have a valid ID.");
      return;
    }

    let points = 0;

    if (reviewStatus === "Approved") {
      points = Number(pointsByActivity[activityId] ?? "0");

      if (!Number.isInteger(points) || points < 0) {
        setActionError(
          "Points must be a non-negative whole number."
        );
        return;
      }
    }

    const confirmed = window.confirm(
      `Are you sure you want to ${reviewStatus.toLowerCase()} "${activity.title}"?`
    );

    if (!confirmed) return;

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
          response.data?.message || "The review action failed."
        );
      }

      setSuccessMessage(
        response.data.message ||
          `Activity ${reviewStatus.toLowerCase()} successfully.`
      );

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

  const filteredActivities = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return activities.filter((activity) => {
      const status = activity.reviewStatus || "Pending";

      const matchesStatus =
        selectedStatus === "All" ||
        status.toLowerCase() === selectedStatus.toLowerCase();

      const searchableText = [
        activity.title,
        activity.description,
        activity.category,
        activity.organizer,
        activity.student?.name,
        activity.student?.email,
        activity.student?.studentId,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return matchesStatus && (!query || searchableText.includes(query));
    });
  }, [activities, searchTerm, selectedStatus]);

  const pendingCount = activities.filter(
    (activity) =>
      (activity.reviewStatus || "Pending").toLowerCase() === "pending"
  ).length;

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-800">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
            <GraduationCap size={25} />
          </div>
          <div>
            <p className="text-lg font-extrabold tracking-tight text-slate-900">
              College Track
            </p>
            <p className="text-xs font-medium text-slate-400">
              Student Activity Platform
            </p>
          </div>
        </div>

        <div className="px-4 pt-8">
          <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
            Workspace
          </p>

          <nav className="space-y-1">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="flex w-full items-center gap-3 rounded-xl bg-indigo-50 px-4 py-3 text-left font-semibold text-indigo-700"
            >
              <LayoutDashboard size={19} />
              Dashboard
              <ChevronRight size={16} className="ml-auto" />
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedStatus("Pending");
                setSidebarOpen(false);
              }}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left font-medium text-slate-600 transition hover:bg-slate-50"
            >
              <ClipboardCheck size={19} />
              Pending Reviews
              {pendingCount > 0 && (
                <span className="ml-auto rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-700">
                  {pendingCount}
                </span>
              )}
            </button>
          </nav>
        </div>

        <div className="mt-auto border-t border-slate-100 p-4">
          <div className="mb-3 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
              {(user.name || "F").charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-800">
                {user.name || "Faculty Member"}
              </p>
              <p className="truncate text-xs text-slate-500">
                {user.email || "Faculty"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="min-h-screen lg:pl-72">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="text-sm font-semibold text-slate-500">
                Faculty Workspace
              </p>
              <p className="hidden text-xs text-slate-400 sm:block">
                Manage student activity submissions
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 sm:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              System online
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading || processingId !== null}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-50 sm:px-4"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              type="button"
              aria-label="Notifications"
              className="relative rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 shadow-sm hover:bg-slate-50"
            >
              <Bell size={18} />
              {pendingCount > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
              )}
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-7xl space-y-8 p-4 sm:p-8">
          {/* Welcome banner */}
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-600 p-6 text-white shadow-xl shadow-indigo-200/50 sm:p-9">
            <div className="relative z-10 max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-indigo-50">
                <Activity size={14} />
                Faculty overview
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Welcome back, {user.name || "Faculty"}!
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-indigo-100 sm:text-base">
                Review student achievements, approve activities, and help
                students keep their academic records up to date.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSelectedStatus("Pending");
                  document
                    .getElementById("activity-review")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 shadow-lg transition hover:bg-indigo-50"
              >
                Review pending activities
                <ChevronRight size={17} />
              </button>
            </div>

            <div className="pointer-events-none absolute -right-12 -top-20 h-72 w-72 rounded-full border-[35px] border-white/10" />
            <div className="pointer-events-none absolute -bottom-32 right-20 h-72 w-72 rounded-full border-[50px] border-white/10" />
            <div className="pointer-events-none absolute right-16 top-12 hidden text-white/10 sm:block">
              <GraduationCap size={150} strokeWidth={1} />
            </div>
          </section>

          {/* Statistics */}
          <section>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Dashboard overview
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Current student activity statistics
                </p>
              </div>
              <span className="hidden text-xs font-medium text-slate-400 sm:block">
                Live data
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <StatCard
                title="Total students"
                value={dashboardStats.totalStudents}
                icon={<Users size={21} />}
                accent="blue"
                description="Registered students"
              />
              <StatCard
                title="Total activities"
                value={dashboardStats.totalActivities}
                icon={<ClipboardCheck size={21} />}
                accent="indigo"
                description="Submitted activities"
              />
              <StatCard
                title="Pending review"
                value={dashboardStats.pendingActivities}
                icon={<Clock3 size={21} />}
                accent="amber"
                description="Awaiting your decision"
              />
              <StatCard
                title="Approved activities"
                value={dashboardStats.approvedActivities}
                icon={<CheckCircle2 size={21} />}
                accent="emerald"
                description="Successfully approved"
              />
              <StatCard
                title="Rejected activities"
                value={dashboardStats.rejectedActivities}
                icon={<XCircle size={21} />}
                accent="rose"
                description="Not approved"
              />
              <StatCard
                title="Pending certificates"
                value={dashboardStats.pendingCertificates}
                icon={<Award size={21} />}
                accent="violet"
                description="Awaiting verification"
              />
            </div>
          </section>

          {/* Activity review */}
          <section
            id="activity-review"
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <div className="border-b border-slate-100 p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Student activity submissions
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Review, approve, or reject submitted activities.
                  </p>
                </div>

                <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600">
                  {filteredActivities.length} of {activities.length} records
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-3 lg:flex-row">
                <div className="relative flex-1">
                  <Search
                    size={18}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="Search by activity, student, email, or category..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Filter size={17} className="shrink-0 text-slate-400" />
                  <select
                    value={selectedStatus}
                    onChange={(event) => setSelectedStatus(event.target.value)}
                    aria-label="Filter by review status"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 outline-none focus:border-indigo-400 sm:w-44"
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status === "All" ? "All statuses" : status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Alerts */}
            {error && (
              <AlertBox
                type="error"
                message={error}
                title="Unable to load activities"
              />
            )}

            {actionError && (
              <AlertBox type="error" message={actionError} />
            )}

            {successMessage && (
              <AlertBox type="success" message={successMessage} />
            )}

            {/* Table */}
            {loading ? (
              <div className="flex flex-col items-center justify-center gap-3 p-16 text-slate-500">
                <RefreshCw size={28} className="animate-spin text-indigo-500" />
                <p className="text-sm font-medium">Loading student activities...</p>
              </div>
            ) : error ? (
              <div className="p-12 text-center text-sm text-slate-500">
                Check your connection and select Refresh to try again.
              </div>
            ) : filteredActivities.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-14 text-center">
                <div className="rounded-2xl bg-slate-100 p-4 text-slate-400">
                  <ClipboardCheck size={30} />
                </div>
                <h3 className="mt-4 font-bold text-slate-800">
                  No matching activities
                </h3>
                <p className="mt-1 max-w-sm text-sm text-slate-500">
                  Try changing your search or selecting a different review status.
                </p>
                {(searchTerm || selectedStatus !== "All") && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm("");
                      setSelectedStatus("All");
                    }}
                    className="mt-4 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="whitespace-nowrap px-5 py-4">Activity</th>
                      <th className="whitespace-nowrap px-5 py-4">Student</th>
                      <th className="whitespace-nowrap px-5 py-4">Category</th>
                      <th className="whitespace-nowrap px-5 py-4">Date</th>
                      <th className="whitespace-nowrap px-5 py-4">Points</th>
                      <th className="whitespace-nowrap px-5 py-4">Status</th>
                      <th className="whitespace-nowrap px-5 py-4">Review</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredActivities.map((activity) => {
                      const activityId = activity._id;
                      const isPending =
                        (activity.reviewStatus || "Pending").toLowerCase() ===
                        "pending";
                      const isProcessing = processingId === activityId;

                      return (
                        <tr
                          key={activityId || activity.id}
                          className="transition hover:bg-slate-50/80"
                        >
                          <td className="min-w-56 px-5 py-5">
                            <p className="font-semibold text-slate-800">
                              {activity.title || "Untitled activity"}
                            </p>
                            {activity.description && (
                              <p className="mt-1 line-clamp-2 max-w-xs text-xs leading-5 text-slate-500">
                                {activity.description}
                              </p>
                            )}
                            {activity.organizer && (
                              <p className="mt-2 text-xs text-slate-400">
                                Organizer: {activity.organizer}
                              </p>
                            )}
                          </td>

                          <td className="min-w-52 px-5 py-5">
                            <div className="flex items-center gap-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-sm font-bold text-indigo-600">
                                {(activity.student?.name || "S")
                                  .charAt(0)
                                  .toUpperCase()}
                              </div>
                              <div>
                                <p className="font-semibold text-slate-800">
                                  {activity.student?.name || "Unknown student"}
                                </p>
                                <p className="mt-0.5 text-xs text-slate-500">
                                  {activity.student?.email || "No email"}
                                </p>
                                {activity.student?.studentId && (
                                  <p className="mt-1 text-xs text-slate-400">
                                    ID: {activity.student.studentId}
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>

                          <td className="whitespace-nowrap px-5 py-5">
                            <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-600">
                              {activity.category || "Uncategorized"}
                            </span>
                          </td>

                          <td className="whitespace-nowrap px-5 py-5 text-sm text-slate-500">
                            <span className="inline-flex items-center gap-2">
                              <CalendarDays size={15} />
                              {activity.date
                                ? new Date(activity.date).toLocaleDateString()
                                : "—"}
                            </span>
                          </td>

                          <td className="whitespace-nowrap px-5 py-5">
                            {isPending ? (
                              <label className="flex items-center gap-2">
                                <Award size={16} className="text-amber-500" />
                                <input
                                  type="number"
                                  min="0"
                                  step="1"
                                  value={pointsByActivity[activityId] ?? "0"}
                                  onChange={(event) =>
                                    setPointsByActivity((previous) => ({
                                      ...previous,
                                      [activityId]: event.target.value,
                                    }))
                                  }
                                  disabled={isProcessing}
                                  aria-label={`Points for ${activity.title}`}
                                  className="w-20 rounded-lg border border-slate-200 px-2 py-2 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50"
                                />
                              </label>
                            ) : (
                              <span className="font-bold text-slate-700">
                                {activity.points ?? 0}
                              </span>
                            )}
                          </td>

                          <td className="whitespace-nowrap px-5 py-5">
                            <ReviewBadge
                              status={activity.reviewStatus || "Pending"}
                            />
                          </td>

                          <td className="min-w-32 px-5 py-5">
                            {isPending ? (
                              <div className="flex flex-col gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleReview(activity, "Approved")
                                  }
                                  disabled={isProcessing}
                                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                                >
                                  <Check size={15} />
                                  {isProcessing ? "Saving..." : "Approve"}
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleReview(activity, "Rejected")
                                  }
                                  disabled={isProcessing}
                                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                                >
                                  <X size={15} />
                                  Reject
                                </button>
                              </div>
                            ) : (
                              <span className="text-xs font-medium text-slate-400">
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

          <footer className="flex flex-col items-center justify-between gap-2 pb-4 text-xs text-slate-400 sm:flex-row">
            <p>College Track · Faculty Workspace</p>
            <p>Student Activity Platform</p>
          </footer>
        </main>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, accent, description }) {
  const accentStyles = {
    blue: "bg-blue-50 text-blue-600",
    indigo: "bg-indigo-50 text-indigo-600",
    amber: "bg-amber-50 text-amber-600",
    emerald: "bg-emerald-50 text-emerald-600",
    rose: "bg-rose-50 text-rose-600",
    violet: "bg-violet-50 text-violet-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-500">{title}</p>
          <p className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
            {value ?? 0}
          </p>
          <p className="mt-2 text-xs text-slate-400">{description}</p>
        </div>
        <div className={`rounded-xl p-3 ${accentStyles[accent]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

function ReviewBadge({ status }) {
  const normalizedStatus = status.toLowerCase();

  const styles = {
    pending: "bg-amber-50 text-amber-700 ring-amber-200",
    approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    rejected: "bg-rose-50 text-rose-700 ring-rose-200",
  };

  const className =
    styles[normalizedStatus] ||
    "bg-slate-100 text-slate-600 ring-slate-200";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ring-1 ring-inset ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

function AlertBox({ type, title, message }) {
  const isSuccess = type === "success";

  return (
    <div
      role={isSuccess ? "status" : "alert"}
      className={`mx-5 mt-5 flex items-start gap-3 rounded-xl p-4 text-sm ${
        isSuccess
          ? "bg-emerald-50 text-emerald-700"
          : "bg-rose-50 text-rose-700"
      }`}
    >
      {isSuccess ? (
        <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
      ) : (
        <AlertCircle size={18} className="mt-0.5 shrink-0" />
      )}
      <div>
        {title && <p className="font-bold">{title}</p>}
        <p>{message}</p>
      </div>
    </div>
  );
}

export default FacultyDashboard;