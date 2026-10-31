import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Search,
  Filter,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  ClipboardList,
  Trophy,
  RefreshCw,
  BookOpen,
  Eye,
  ShieldCheck,
  Clock3,
  MapPin,
  UserRound,
  Tag,
  ChevronDown,
  LoaderCircle,
} from "lucide-react";

// Adjust this import if your api.js is located elsewhere.
import api from "../../services/api";

const CATEGORIES = [
  "Technical",
  "Sports",
  "Cultural",
  "Academic",
  "Workshop",
  "Volunteering",
  "Other",
];

const STATUSES = ["Upcoming", "In Progress", "Completed"];

const REVIEW_STATUSES = ["Pending", "Approved", "Rejected"];

const EMPTY_FORM = {
  title: "",
  category: "Workshop",
  organizer: "",
  description: "",
  startDate: "",
  status: "Upcoming",
};

const CATEGORY_STYLES = {
  Technical: "bg-blue-50 text-blue-700 ring-blue-200",
  Sports: "bg-orange-50 text-orange-700 ring-orange-200",
  Cultural: "bg-pink-50 text-pink-700 ring-pink-200",
  Academic: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  Workshop: "bg-purple-50 text-purple-700 ring-purple-200",
  Volunteering: "bg-green-50 text-green-700 ring-green-200",
  Other: "bg-slate-100 text-slate-700 ring-slate-200",
};

const STATUS_STYLES = {
  Upcoming: "bg-blue-50 text-blue-700 ring-blue-200",
  "In Progress": "bg-amber-50 text-amber-700 ring-amber-200",
  Completed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

const REVIEW_STYLES = {
  Pending: "bg-amber-50 text-amber-700 ring-amber-200",
  Approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Rejected: "bg-red-50 text-red-700 ring-red-200",
};

/**
 * Convert an API activity into the shape used by this component.
 *
 * Backend:
 *   _id, title, category, date, organizer, description,
 *   status, reviewStatus, points, student
 *
 * Frontend:
 *   id, title, category, startDate, organizer, description,
 *   status, reviewStatus, points
 */
function normalizeActivity(activity) {
  const rawDate = activity.date || activity.startDate;

  let startDate = "";

  if (rawDate) {
    const parsedDate = new Date(rawDate);

    if (!Number.isNaN(parsedDate.getTime())) {
      // Use local calendar date to avoid displaying the previous day
      // when a stored date is converted between time zones.
      const year = parsedDate.getFullYear();
      const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
      const day = String(parsedDate.getDate()).padStart(2, "0");

      startDate = `${year}-${month}-${day}`;
    }
  }

  return {
    id: String(activity._id || activity.id || ""),
    title: activity.title || "",
    category: activity.category || "Other",
    organizer: activity.organizer || "",
    description: activity.description || "",
    startDate,
    status: activity.status || "Upcoming",
    reviewStatus: activity.reviewStatus || "Pending",
    points: Number(activity.points) || 0,
    createdAt: activity.createdAt || null,
    updatedAt: activity.updatedAt || null,
  };
}

function formatDate(dateValue) {
  if (!dateValue) return "Not specified";

  const date = new Date(`${dateValue}T00:00:00`);

  if (Number.isNaN(date.getTime())) return "Not specified";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getErrorMessage(error, fallback) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    fallback
  );
}

function Badge({ children, className = "" }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
        className || "bg-slate-100 text-slate-700 ring-slate-200"
      }`}
    >
      {children}
    </span>
  );
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconClass = "bg-indigo-50 text-indigo-600",
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>

          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </p>

          <p className="mt-2 text-xs text-slate-500">{description}</p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconClass}`}
        >
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function FieldLabel({ children, required = false }) {
  return (
    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
      {children}

      {required && <span className="ml-1 text-red-500">*</span>}
    </label>
  );
}

function ActivityManagement() {
  const navigate = useNavigate();

  const [activities, setActivities] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [reviewFilter, setReviewFilter] = useState("All");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");

  const [selectedActivity, setSelectedActivity] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // ------------------------------------------------------------
  // GET ACTIVITIES FROM BACKEND
  // GET /api/activities
  // ------------------------------------------------------------

  const fetchActivities = useCallback(async (showRefresh = false) => {
    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await api.get("/activities");

      const returnedActivities = response.data?.activities;

      if (!Array.isArray(returnedActivities)) {
        throw new Error(
          "The server returned an unexpected activities response."
        );
      }

      setActivities(returnedActivities.map(normalizeActivity));
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Unable to load activities. Please try again."
        )
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  // ------------------------------------------------------------
  // FILTER ACTIVITIES
  // ------------------------------------------------------------

  const filteredActivities = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return activities.filter((activity) => {
      const matchesSearch =
        !query ||
        activity.title.toLowerCase().includes(query) ||
        activity.category.toLowerCase().includes(query) ||
        activity.organizer.toLowerCase().includes(query) ||
        activity.description.toLowerCase().includes(query);

      const matchesCategory =
        categoryFilter === "All" ||
        activity.category === categoryFilter;

      const matchesStatus =
        statusFilter === "All" ||
        activity.status === statusFilter;

      const matchesReview =
        reviewFilter === "All" ||
        activity.reviewStatus === reviewFilter;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatus &&
        matchesReview
      );
    });
  }, [
    activities,
    searchTerm,
    categoryFilter,
    statusFilter,
    reviewFilter,
  ]);

  // ------------------------------------------------------------
  // STATISTICS
  // ------------------------------------------------------------

  const stats = useMemo(() => {
    const total = activities.length;

    const pending = activities.filter(
      (activity) => activity.reviewStatus === "Pending"
    ).length;

    const approved = activities.filter(
      (activity) => activity.reviewStatus === "Approved"
    ).length;

    const completed = activities.filter(
      (activity) => activity.status === "Completed"
    ).length;

    const totalPoints = activities
      .filter((activity) => activity.reviewStatus === "Approved")
      .reduce(
        (sum, activity) => sum + (Number(activity.points) || 0),
        0
      );

    return {
      total,
      pending,
      approved,
      completed,
      totalPoints,
    };
  }, [activities]);

  // ------------------------------------------------------------
  // OPEN CREATE FORM
  // ------------------------------------------------------------

  function openCreateForm() {
    setEditingActivity(null);
    setForm({ ...EMPTY_FORM });
    setFormError("");
    setError("");
    setSuccess("");
    setIsFormOpen(true);
  }

  // ------------------------------------------------------------
  // OPEN EDIT FORM
  // ------------------------------------------------------------

  function openEditForm(activity) {
    if (activity.reviewStatus !== "Pending") {
      setError(
        "Only activities with Pending review status can be edited."
      );
      return;
    }

    setEditingActivity(activity);

    setForm({
      title: activity.title,
      category: activity.category,
      organizer: activity.organizer,
      description: activity.description,
      startDate: activity.startDate,
      status: activity.status,
    });

    setFormError("");
    setError("");
    setSuccess("");
    setIsFormOpen(true);
  }

  // ------------------------------------------------------------
  // CLOSE FORM
  // ------------------------------------------------------------

  function closeForm() {
    if (submitting) return;

    setIsFormOpen(false);
    setEditingActivity(null);
    setForm({ ...EMPTY_FORM });
    setFormError("");
  }

  // ------------------------------------------------------------
  // HANDLE FORM CHANGES
  // ------------------------------------------------------------

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (formError) setFormError("");
  }

  // ------------------------------------------------------------
  // VALIDATE FORM
  // ------------------------------------------------------------

  function validateForm() {
    if (!form.title.trim()) {
      return "Please enter an activity title.";
    }

    if (!CATEGORIES.includes(form.category)) {
      return "Please select a valid activity category.";
    }

    if (!form.startDate) {
      return "Please select the activity date.";
    }

    if (!form.organizer.trim()) {
      return "Please enter the organizer name.";
    }

    if (!STATUSES.includes(form.status)) {
      return "Please select a valid activity status.";
    }

    const selectedDate = new Date(`${form.startDate}T00:00:00`);

    if (Number.isNaN(selectedDate.getTime())) {
      return "Please select a valid activity date.";
    }

    return "";
  }

  // ------------------------------------------------------------
  // CREATE OR UPDATE ACTIVITY
  //
  // POST /api/activities
  // PUT  /api/activities/:id
  // ------------------------------------------------------------

  async function handleSubmit(event) {
    event.preventDefault();

    setFormError("");
    setError("");
    setSuccess("");

    const validationMessage = validateForm();

    if (validationMessage) {
      setFormError(validationMessage);
      return;
    }

    const payload = {
      title: form.title.trim(),
      category: form.category,
      date: form.startDate,
      organizer: form.organizer.trim(),
      description: form.description.trim(),
      status: form.status,
    };

    setSubmitting(true);

    try {
      let response;

      if (editingActivity) {
        response = await api.put(
          `/activities/${editingActivity.id}`,
          payload
        );
      } else {
        response = await api.post("/activities", payload);
      }

      const returnedActivity = response.data?.activity;

      if (!returnedActivity) {
        throw new Error(
          "The server did not return the saved activity."
        );
      }

      const normalized = normalizeActivity(returnedActivity);

      if (editingActivity) {
        setActivities((previous) =>
          previous.map((activity) =>
            activity.id === normalized.id ? normalized : activity
          )
        );

        setSuccess("Activity updated successfully.");
      } else {
        setActivities((previous) => [
          normalized,
          ...previous,
        ]);

        setSuccess(
          "Activity submitted successfully. It is awaiting review."
        );
      }

      setIsFormOpen(false);
      setEditingActivity(null);
      setForm({ ...EMPTY_FORM });
      setFormError("");
    } catch (err) {
      setFormError(
        getErrorMessage(
          err,
          editingActivity
            ? "Unable to update activity."
            : "Unable to create activity."
        )
      );
    } finally {
      setSubmitting(false);
    }
  }

  // ------------------------------------------------------------
  // DELETE ACTIVITY
  //
  // DELETE /api/activities/:id
  // ------------------------------------------------------------

  async function confirmDelete() {
    if (!deleteTarget) return;

    if (deleteTarget.reviewStatus !== "Pending") {
      setError(
        "Only activities with Pending review status can be deleted."
      );
      setDeleteTarget(null);
      return;
    }

    setError("");
    setSuccess("");

    try {
      await api.delete(`/activities/${deleteTarget.id}`);

      setActivities((previous) =>
        previous.filter(
          (activity) => activity.id !== deleteTarget.id
        )
      );

      if (selectedActivity?.id === deleteTarget.id) {
        setSelectedActivity(null);
      }

      setSuccess("Activity deleted successfully.");
      setDeleteTarget(null);
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Unable to delete activity. Please try again."
        )
      );

      setDeleteTarget(null);
    }
  }

  // ------------------------------------------------------------
  // CLEAR FILTERS
  // ------------------------------------------------------------

  function clearFilters() {
    setSearchTerm("");
    setCategoryFilter("All");
    setStatusFilter("All");
    setReviewFilter("All");
  }

  const hasActiveFilters =
    searchTerm.trim() !== "" ||
    categoryFilter !== "All" ||
    statusFilter !== "All" ||
    reviewFilter !== "All";

  // ------------------------------------------------------------
  // RENDER
  // ------------------------------------------------------------

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-100"
                aria-label="Go back"
              >
                <ArrowLeft size={19} />
              </button>

              <div>
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
                    <ClipboardList size={21} />
                  </div>

                  <div>
                    <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                      Activity Management
                    </h1>

                    <p className="mt-0.5 text-sm text-slate-500">
                      Manage and track your college activities.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fetchActivities(true)}
                disabled={refreshing || loading}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={refreshing ? "animate-spin" : ""}
                />
                <span className="hidden sm:inline">Refresh</span>
              </button>

              <button
                type="button"
                onClick={openCreateForm}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                <Plus size={17} />
                Add Activity
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
        {/* Notifications */}
        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            <CircleAlert size={19} className="mt-0.5 shrink-0" />

            <div className="flex-1">{error}</div>

            <button
              type="button"
              onClick={() => setError("")}
              className="rounded-lg p-1 hover:bg-red-100"
              aria-label="Dismiss error"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
          >
            <CheckCircle2
              size={19}
              className="mt-0.5 shrink-0"
            />

            <div className="flex-1">{success}</div>

            <button
              type="button"
              onClick={() => setSuccess("")}
              className="rounded-lg p-1 hover:bg-emerald-100"
              aria-label="Dismiss success message"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Statistics */}
        <section className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Activities"
            value={stats.total}
            description="Activities submitted"
            icon={ClipboardList}
            iconClass="bg-indigo-50 text-indigo-600"
          />

          <StatCard
            title="Awaiting Review"
            value={stats.pending}
            description="Waiting for faculty review"
            icon={Clock3}
            iconClass="bg-amber-50 text-amber-600"
          />

          <StatCard
            title="Approved Activities"
            value={stats.approved}
            description="Approved by the reviewer"
            icon={CheckCircle2}
            iconClass="bg-emerald-50 text-emerald-600"
          />

          <StatCard
            title="Earned Points"
            value={stats.totalPoints}
            description="Points from approved activities"
            icon={Trophy}
            iconClass="bg-purple-50 text-purple-600"
          />
        </section>

        {/* Filters */}
        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <Filter size={18} className="text-slate-500" />

            <h2 className="font-semibold text-slate-900">
              Search and filters
            </h2>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="ml-auto text-sm font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Clear filters
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(event.target.value)
                }
                placeholder="Search activities..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="relative">
              <select
                value={categoryFilter}
                onChange={(event) =>
                  setCategoryFilter(event.target.value)
                }
                className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 py-2.5 pr-9 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="All">All categories</option>

                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>

            <div className="relative">
              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
                className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 py-2.5 pr-9 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="All">All activity statuses</option>

                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>

            <div className="relative">
              <select
                value={reviewFilter}
                onChange={(event) =>
                  setReviewFilter(event.target.value)
                }
                className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 py-2.5 pr-9 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="All">All review statuses</option>

                {REVIEW_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>
          </div>

          <p className="mt-3 text-xs text-slate-500">
            Showing {filteredActivities.length} of {activities.length}{" "}
            activities.
          </p>
        </section>

        {/* Activity table */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
            <div>
              <h2 className="font-bold text-slate-900">
                Your Activities
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Activities saved in your CollegeTrack account.
              </p>
            </div>

            <Badge className="bg-indigo-50 text-indigo-700 ring-indigo-200">
              {filteredActivities.length} records
            </Badge>
          </div>

          {loading ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3 px-5 py-12">
              <LoaderCircle
                size={32}
                className="animate-spin text-indigo-600"
              />

              <p className="text-sm font-medium text-slate-600">
                Loading activities from the server...
              </p>
            </div>
          ) : filteredActivities.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-5 py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <BookOpen size={28} />
              </div>

              <h3 className="mt-4 text-lg font-bold text-slate-900">
                {activities.length === 0
                  ? "No activities yet"
                  : "No matching activities"}
              </h3>

              <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                {activities.length === 0
                  ? "Create your first activity to start building your student activity record."
                  : "Try changing your search term or filters to find an activity."}
              </p>

              {activities.length === 0 ? (
                <button
                  type="button"
                  onClick={openCreateForm}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  <Plus size={17} />
                  Add your first activity
                </button>
              ) : (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full min-w-[900px] text-left">
                  <thead className="bg-slate-50">
                    <tr className="border-b border-slate-200">
                      <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Activity
                      </th>

                      <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Category
                      </th>

                      <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Date
                      </th>

                      <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Status
                      </th>

                      <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Review
                      </th>

                      <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Points
                      </th>

                      <th className="px-5 py-3.5 text-right text-xs font-bold uppercase tracking-wider text-slate-500">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredActivities.map((activity) => {
                      const isPending =
                        activity.reviewStatus === "Pending";

                      return (
                        <tr
                          key={activity.id}
                          className="transition hover:bg-slate-50/80"
                        >
                          <td className="px-5 py-4">
                            <div className="max-w-xs">
                              <p className="truncate font-semibold text-slate-900">
                                {activity.title}
                              </p>

                              <p className="mt-1 truncate text-xs text-slate-500">
                                Organizer: {activity.organizer}
                              </p>
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <Badge
                              className={
                                CATEGORY_STYLES[activity.category]
                              }
                            >
                              {activity.category}
                            </Badge>
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2 text-sm text-slate-600">
                              <CalendarDays
                                size={15}
                                className="text-slate-400"
                              />

                              {formatDate(activity.startDate)}
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <Badge
                              className={
                                STATUS_STYLES[activity.status] ||
                                "bg-slate-100 text-slate-700 ring-slate-200"
                              }
                            >
                              {activity.status}
                            </Badge>
                          </td>

                          <td className="px-5 py-4">
                            <Badge
                              className={
                                REVIEW_STYLES[activity.reviewStatus]
                              }
                            >
                              {activity.reviewStatus}
                            </Badge>
                          </td>

                          <td className="px-5 py-4">
                            <div className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                              <Trophy
                                size={15}
                                className="text-amber-500"
                              />

                              {activity.points}
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedActivity(activity)
                                }
                                title="View activity"
                                aria-label="View activity"
                                className="rounded-lg p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
                              >
                                <Eye size={17} />
                              </button>

                              {isPending && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      openEditForm(activity)
                                    }
                                    title="Edit activity"
                                    aria-label="Edit activity"
                                    className="rounded-lg p-2 text-slate-500 transition hover:bg-amber-50 hover:text-amber-600"
                                  >
                                    <Pencil size={17} />
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      setDeleteTarget(activity)
                                    }
                                    title="Delete activity"
                                    aria-label="Delete activity"
                                    className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                                  >
                                    <Trash2 size={17} />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile and tablet cards */}
              <div className="grid grid-cols-1 gap-0 divide-y divide-slate-100 lg:hidden">
                {filteredActivities.map((activity) => {
                  const isPending =
                    activity.reviewStatus === "Pending";

                  return (
                    <article
                      key={activity.id}
                      className="p-4 sm:p-5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <h3 className="break-words font-bold text-slate-900">
                            {activity.title}
                          </h3>

                          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                            <UserRound size={14} />

                            <span className="truncate">
                              {activity.organizer}
                            </span>
                          </p>
                        </div>

                        <Badge
                          className={
                            REVIEW_STYLES[activity.reviewStatus]
                          }
                        >
                          {activity.reviewStatus}
                        </Badge>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <Badge
                          className={
                            CATEGORY_STYLES[activity.category]
                          }
                        >
                          {activity.category}
                        </Badge>

                        <Badge
                          className={
                            STATUS_STYLES[activity.status] ||
                            "bg-slate-100 text-slate-700 ring-slate-200"
                          }
                        >
                          {activity.status}
                        </Badge>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays size={15} />
                          {formatDate(activity.startDate)}
                        </span>

                        <span className="inline-flex items-center gap-1.5">
                          <Trophy
                            size={15}
                            className="text-amber-500"
                          />
                          {activity.points} points
                        </span>
                      </div>

                      <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedActivity(activity)
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Eye size={15} />
                          View
                        </button>

                        {isPending && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditForm(activity)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-amber-50 hover:text-amber-700"
                            >
                              <Pencil size={15} />
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() => setDeleteTarget(activity)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                            >
                              <Trash2 size={15} />
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </section>

        {/* Backend information */}
        <div className="mt-5 flex items-start gap-2 rounded-xl border border-slate-200 bg-white p-4 text-xs leading-5 text-slate-500">
          <ShieldCheck
            size={17}
            className="mt-0.5 shrink-0 text-emerald-600"
          />

          <p>
            Activities are loaded from the CollegeTrack backend. Review
            status and points are read-only here. Activities that have
            already been reviewed cannot be edited or deleted through
            this student interface.
          </p>
        </div>
      </main>

      {/* =========================================================
          CREATE / EDIT MODAL
      ========================================================= */}
      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {editingActivity
                    ? "Edit Activity"
                    : "Add New Activity"}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {editingActivity
                    ? "Update your pending activity details."
                    : "Enter the details of your college activity."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={submitting}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="space-y-5 px-5 py-5 sm:px-6">
                {formError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                  >
                    <CircleAlert
                      size={17}
                      className="mt-0.5 shrink-0"
                    />

                    <span>{formError}</span>
                  </div>
                )}

                <div>
                  <FieldLabel required>Activity title</FieldLabel>

                  <input
                    type="text"
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    maxLength={150}
                    placeholder="e.g. National Coding Hackathon"
                    required
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <FieldLabel required>Category</FieldLabel>

                    <select
                      name="category"
                      value={form.category}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                    >
                      {CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <FieldLabel required>Activity date</FieldLabel>

                    <input
                      type="date"
                      name="startDate"
                      value={form.startDate}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>
                </div>

                <div>
                  <FieldLabel required>Organizer</FieldLabel>

                  <input
                    type="text"
                    name="organizer"
                    value={form.organizer}
                    onChange={handleChange}
                    maxLength={150}
                    placeholder="e.g. Department of Information Technology"
                    required
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <FieldLabel>Activity description</FieldLabel>

                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={4}
                    maxLength={3000}
                    placeholder="Describe your participation, what you learned, or the purpose of this activity..."
                    className="w-full resize-y rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                  />

                  <p className="mt-1 text-right text-xs text-slate-400">
                    {form.description.length}/3000
                  </p>
                </div>

                <div>
                  <FieldLabel required>Activity status</FieldLabel>

                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>

                  <p className="mt-1.5 text-xs leading-5 text-slate-500">
                    Activity status describes the activity's progress.
                    Faculty review status and points are managed
                    separately.
                  </p>
                </div>

                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5">
                  <div className="flex items-start gap-2">
                    <Clock3
                      size={17}
                      className="mt-0.5 shrink-0 text-amber-700"
                    />

                    <div>
                      <p className="text-sm font-semibold text-amber-900">
                        Review status: Pending
                      </p>

                      <p className="mt-1 text-xs leading-5 text-amber-800">
                        New activities are submitted for review. Points
                        are assigned separately by the authorized
                        reviewer.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-200 bg-slate-50 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={submitting}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <LoaderCircle
                        size={17}
                        className="animate-spin"
                      />

                      Saving...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={17} />

                      {editingActivity
                        ? "Save Changes"
                        : "Submit Activity"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================
          ACTIVITY DETAILS MODAL
      ========================================================= */}
      {selectedActivity && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedActivity(null);
            }
          }}
        >
          <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <ClipboardList size={22} />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Activity Details
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    View your saved activity information.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedActivity(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 px-5 py-5 sm:px-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Activity title
                </p>

                <h3 className="mt-1 break-words text-lg font-bold text-slate-900">
                  {selectedActivity.title}
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Category
                  </p>

                  <Badge
                    className={
                      CATEGORY_STYLES[selectedActivity.category]
                    }
                  >
                    <Tag size={12} className="mr-1.5" />

                    {selectedActivity.category}
                  </Badge>
                </div>

                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Activity status
                  </p>

                  <Badge
                    className={
                      STATUS_STYLES[selectedActivity.status] ||
                      "bg-slate-100 text-slate-700 ring-slate-200"
                    }
                  >
                    {selectedActivity.status}
                  </Badge>
                </div>

                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Activity date
                  </p>

                  <p className="flex items-center gap-2 text-sm font-medium text-slate-700">
                    <CalendarDays
                      size={16}
                      className="text-slate-400"
                    />

                    {formatDate(selectedActivity.startDate)}
                  </p>
                </div>

                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Organizer
                  </p>

                  <p className="flex items-center gap-2 break-words text-sm font-medium text-slate-700">
                    <UserRound
                      size={16}
                      className="shrink-0 text-slate-400"
                    />

                    {selectedActivity.organizer}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-semibold text-slate-500">
                    Review status
                  </p>

                  <div className="mt-2">
                    <Badge
                      className={
                        REVIEW_STYLES[selectedActivity.reviewStatus]
                      }
                    >
                      {selectedActivity.reviewStatus}
                    </Badge>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-semibold text-slate-500">
                    Awarded points
                  </p>

                  <p className="mt-2 flex items-center gap-2 text-xl font-bold text-slate-900">
                    <Trophy
                      size={19}
                      className="text-amber-500"
                    />

                    {selectedActivity.points}
                  </p>
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Description
                </p>

                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                    {selectedActivity.description ||
                      "No description provided."}
                  </p>
                </div>
              </div>

              {selectedActivity.reviewStatus === "Pending" && (
                <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-5 text-amber-800">
                  <Clock3
                    size={17}
                    className="mt-0.5 shrink-0"
                  />

                  <p>
                    This activity is awaiting review. You can edit or
                    delete it until it has been reviewed.
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 bg-slate-50 px-5 py-4 sm:px-6">
              <button
                type="button"
                onClick={() => setSelectedActivity(null)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Close
              </button>

              {selectedActivity.reviewStatus === "Pending" && (
                <button
                  type="button"
                  onClick={() => {
                    const activity = selectedActivity;
                    setSelectedActivity(null);
                    openEditForm(activity);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  <Pencil size={16} />
                  Edit Activity
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          DELETE CONFIRMATION MODAL
      ========================================================= */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <Trash2 size={23} />
              </div>

              <h2 className="mt-4 text-xl font-bold text-slate-900">
                Delete Activity?
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Are you sure you want to delete{" "}
                <span className="font-semibold text-slate-800">
                  {deleteTarget.title}
                </span>
                ? This action cannot be undone.
              </p>

              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                Only activities awaiting review can be deleted.
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDelete}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                <Trash2 size={16} />
                Delete Activity
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ActivityManagement;