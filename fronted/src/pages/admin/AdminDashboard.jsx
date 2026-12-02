import {
  useMemo,
  useState,
  useEffect,
  useCallback,
} from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  Award,
  CheckCircle,
  Clock,
  Search,
  Bell,
  Menu,
  X,
  TrendingUp,
  CalendarDays,
  Eye,
  Check,
  XCircle,
  GraduationCap,
  ShieldCheck,
  Activity,
  FileCheck,
  LogOut,
  RefreshCw,
  Pencil,
  Save,
  UserRound,
} from "lucide-react";
import api from "../../services/api";

const navigation = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Students", icon: Users },
  { name: "Activities", icon: ClipboardList },
  { name: "Certificates", icon: Award },
];

const getId = (item) => item?._id || item?.id;

const getStudentName = (item) =>
  item?.student?.name ||
  item?.studentName ||
  item?.name ||
  "Unknown student";

const getActivityCategory = (item) =>
  item?.category || item?.activityCategory || "Uncategorized";

const getActivityStatus = (item) =>
  item?.reviewStatus || item?.status || "Pending";

const getCertificateStatus = (item) =>
  item?.status || item?.verificationStatus || "Pending";

function StatCard({ title, value, subtitle, icon: Icon, color = "blue" }) {
  const colorClasses = {
    blue: "bg-blue-50 text-blue-600",
    violet: "bg-violet-50 text-violet-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-3 text-3xl font-bold text-slate-900">{value}</p>
          <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
        </div>
        <div className={`rounded-xl p-3 ${colorClasses[color] || colorClasses.blue}`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="py-10 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <ClipboardList size={22} />
      </div>
      <p className="mt-3 text-sm text-slate-500">{message}</p>
    </div>
  );
}

function StatusBadge({ status }) {
  const normalized = String(status || "Pending").toLowerCase();

  const styles =
    normalized === "approved" || normalized === "verified"
      ? "bg-emerald-50 text-emerald-700"
      : normalized === "rejected"
        ? "bg-red-50 text-red-700"
        : "bg-amber-50 text-amber-700";

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${styles}`}>
      {status || "Pending"}
    </span>
  );
}

function StudentFormField({
  label,
  name,
  value,
  onChange,
  type = "text",
  required = false,
  placeholder = "",
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      <input
        name={name}
        type={type}
        value={value ?? ""}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
      />
    </label>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [activePage, setActivePage] = useState("Overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");

  const [students, setStudents] = useState([]);
  const [activities, setActivities] = useState([]);
  const [certificates, setCertificates] = useState([]);

  const [activityFilter, setActivityFilter] = useState("All");
  const [activityCategoryFilter, setActivityCategoryFilter] = useState("All");
  const [certificateFilter, setCertificateFilter] = useState("All");

  const [selectedItem, setSelectedItem] = useState(null);
  const [editingStudent, setEditingStudent] = useState(null);
  const [studentForm, setStudentForm] = useState({});
  const [studentFormError, setStudentFormError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  const changePage = (page) => {
    setActivePage(page);
    setSidebarOpen(false);
    setSearch("");

    if (page !== "Activities") {
      setActivityCategoryFilter("All");
      setActivityFilter("All");
    }

    if (page !== "Certificates") {
      setCertificateFilter("All");
    }
  };

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setLoadError("");

    try {
      const [studentsResponse, activitiesResponse, certificatesResponse] =
        await Promise.all([
          api.get("/students"),
          api.get("/activities"),
          api.get("/certificates"),
        ]);

      const studentsData =
        studentsResponse.data?.students ??
        studentsResponse.data ??
        [];

      const activitiesData =
        activitiesResponse.data?.activities ??
        activitiesResponse.data ??
        [];

      const certificatesData =
        certificatesResponse.data?.certificates ??
        certificatesResponse.data ??
        [];

      setStudents(Array.isArray(studentsData) ? studentsData : []);
      setActivities(Array.isArray(activitiesData) ? activitiesData : []);
      setCertificates(Array.isArray(certificatesData) ? certificatesData : []);
    } catch (error) {
      setLoadError(
        error?.response?.data?.message ||
          error?.message ||
          "Could not load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(""), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  const activityCategories = useMemo(() => {
    return [
      ...new Set(
        activities
          .map(getActivityCategory)
          .filter(Boolean)
      ),
    ].sort((a, b) => a.localeCompare(b));
  }, [activities]);

  const pendingActivities = useMemo(
    () => activities.filter((item) => getActivityStatus(item) === "Pending"),
    [activities]
  );

  const pendingCertificates = useMemo(
    () =>
      certificates.filter(
        (item) => getCertificateStatus(item) === "Pending"
      ),
    [certificates]
  );

  const statistics = useMemo(
    () => ({
      totalStudents: students.length,
      totalActivities: activities.length,
      totalCertificates: certificates.length,
      pendingActivities: pendingActivities.length,
      pendingCertificates: pendingCertificates.length,
      approvedActivities: activities.filter(
        (item) => getActivityStatus(item) === "Approved"
      ).length,
    }),
    [students, activities, certificates, pendingActivities, pendingCertificates]
  );

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();

    return students.filter((student) => {
      if (!query) return true;

      return [
        student.name,
        student.email,
        student.rollNo,
        student.department,
        student.course,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query));
    });
  }, [students, search]);

  const filteredActivities = useMemo(() => {
    const query = search.trim().toLowerCase();

    return activities.filter((item) => {
      const matchesStatus =
        activityFilter === "All" ||
        getActivityStatus(item) === activityFilter;

      const matchesCategory =
        activityCategoryFilter === "All" ||
        getActivityCategory(item) === activityCategoryFilter;

      const matchesSearch =
        !query ||
        [
          item.title,
          item.description,
          item.category,
          getStudentName(item),
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query));

      return matchesStatus && matchesCategory && matchesSearch;
    });
  }, [activities, activityFilter, activityCategoryFilter, search]);

  const filteredCertificates = useMemo(() => {
    const query = search.trim().toLowerCase();

    return certificates.filter((item) => {
      const matchesStatus =
        certificateFilter === "All" ||
        getCertificateStatus(item) === certificateFilter;

      const matchesSearch =
        !query ||
        [
          item.title,
          item.name,
          item.issuer,
          getStudentName(item),
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query));

      return matchesStatus && matchesSearch;
    });
  }, [certificates, certificateFilter, search]);

  const openCategory = (category) => {
    setActivityCategoryFilter(category);
    setActivityFilter("All");
    setActivePage("Activities");
    setSidebarOpen(false);
    setSearch("");
  };

  const openDetails = (item, recordType) => {
    setSelectedItem({
      ...item,
      id: getId(item),
      recordType,
    });
  };

  const updateActivityReview = async (id, reviewStatus) => {
    setActionLoading(`activity-${id}`);

    try {
      await api.patch(`/activities/${id}/review`, { reviewStatus });

      setActivities((current) =>
        current.map((item) =>
          getId(item) === id
            ? { ...item, reviewStatus, status: reviewStatus }
            : item
        )
      );

      setSelectedItem(null);
      setNotice(`Activity ${reviewStatus.toLowerCase()} successfully.`);
    } catch (error) {
      setNotice(
        error?.response?.data?.message ||
          "Could not update activity review status."
      );
    } finally {
      setActionLoading("");
    }
  };

  const updateCertificateStatus = async (id, status) => {
    setActionLoading(`certificate-${id}`);

    try {
      await api.patch(`/certificates/${id}/status`, { status });

      setCertificates((current) =>
        current.map((item) =>
          getId(item) === id
            ? { ...item, status, verificationStatus: status }
            : item
        )
      );

      setSelectedItem(null);
      setNotice(`Certificate ${status.toLowerCase()} successfully.`);
    } catch (error) {
      setNotice(
        error?.response?.data?.message ||
          "Could not update certificate status."
      );
    } finally {
      setActionLoading("");
    }
  };

  const openStudentEditor = (student) => {
    setEditingStudent(student);
    setStudentForm({
      name: student.name || "",
      phone: student.phone || "",
      department: student.department || "",
      course: student.course || "",
      semester: student.semester || "",
      college: student.college || "",
      enrollmentYear: student.enrollmentYear || "",
      address: student.address || "",
    });
    setStudentFormError("");
  };

  const closeStudentEditor = () => {
    setEditingStudent(null);
    setStudentForm({});
    setStudentFormError("");
  };

  const handleStudentFormChange = (event) => {
    const { name, value } = event.target;
    setStudentForm((current) => ({ ...current, [name]: value }));
  };

  const saveStudentProfile = async (event) => {
    event.preventDefault();
    if (!editingStudent) return;

    setActionLoading("student-save");
    setStudentFormError("");

    try {
      const id = getId(editingStudent);
      const response = await api.put(`/students/${id}`, studentForm);
      const updatedStudent = response.data?.student || {
        ...editingStudent,
        ...studentForm,
      };

      setStudents((current) =>
        current.map((student) =>
          getId(student) === id ? updatedStudent : student
        )
      );

      closeStudentEditor();
      setNotice("Student profile updated successfully.");
    } catch (error) {
      setStudentFormError(
        error?.response?.data?.message ||
          "Could not save student profile."
      );
    } finally {
      setActionLoading("");
    }
  };

  const logout = () => {
    localStorage.removeItem("collegeTrackToken");
    localStorage.removeItem("collegeTrackUser");
    navigate("/login", { replace: true });
  };
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-slate-100 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <GraduationCap size={23} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">CollegeTrack</h1>
              <p className="text-xs text-slate-500">Admin Portal</p>
            </div>
          </div>
          <button
            type="button"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-5">
          <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>

          {navigation.map(({ name, icon: Icon }) => (
            <button
              key={name}
              type="button"
              onClick={() => changePage(name)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${
                activePage === name
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon size={19} />
              <span>{name}</span>

              {name === "Activities" && statistics.pendingActivities > 0 && (
                <span className="ml-auto rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">
                  {statistics.pendingActivities}
                </span>
              )}

              {name === "Certificates" &&
                statistics.pendingCertificates > 0 && (
                  <span className="ml-auto rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">
                    {statistics.pendingCertificates}
                  </span>
                )}
            </button>
          ))}
        </nav>

        <div className="border-t border-slate-100 p-4">
          <div className="mb-3 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
              <ShieldCheck size={18} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-800">
                Administrator
              </p>
              <p className="text-xs text-slate-500">CollegeTrack</p>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="min-h-screen lg:pl-64">
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={21} />
            </button>

            <div>
              <h2 className="text-lg font-bold text-slate-900">{activePage}</h2>
              <p className="hidden text-xs text-slate-500 sm:block">
                Manage student activities and achievements
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative hidden sm:block">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={`Search ${activePage.toLowerCase()}...`}
                className="w-56 rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                if (statistics.pendingActivities > 0) {
                  changePage("Activities");
                  setActivityFilter("Pending");
                  setActivityCategoryFilter("All");
                } else if (statistics.pendingCertificates > 0) {
                  changePage("Certificates");
                  setCertificateFilter("Pending");
                } else {
                  changePage("Activities");
                }
              }}
              className="relative rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50"
              aria-label="Notifications"
              title="Review pending items"
            >
              <Bell size={19} />
              {(statistics.pendingActivities + statistics.pendingCertificates) >
                0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                  {statistics.pendingActivities +
                    statistics.pendingCertificates}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={loadDashboard}
              disabled={loading}
              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              aria-label="Refresh dashboard"
              title="Refresh"
            >
              <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
          {/* Mobile search */}
          <div className="relative sm:hidden">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={`Search ${activePage.toLowerCase()}...`}
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          {notice && (
            <div
              role="status"
              className="flex items-center justify-between rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm text-indigo-800"
            >
              <span>{notice}</span>
              <button
                type="button"
                onClick={() => setNotice("")}
                aria-label="Dismiss message"
              >
                <X size={17} />
              </button>
            </div>
          )}

          {loadError && (
            <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
              <span>{loadError}</span>
              <button
                type="button"
                onClick={loadDashboard}
                className="font-semibold underline"
              >
                Try again
              </button>
            </div>
          )}

          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <div className="flex items-center gap-3 text-sm text-slate-500">
                <RefreshCw size={20} className="animate-spin" />
                Loading dashboard...
              </div>
            </div>
          ) : (
            <>
              {activePage === "Overview" && (
                <section className="space-y-6">
                  {/* Welcome banner */}
                  <div className="overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 p-6 text-white shadow-sm sm:p-8">
                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                      <div>
                        <p className="text-sm font-medium text-indigo-100">
                          CollegeTrack Administration
                        </p>
                        <h3 className="mt-2 text-2xl font-bold sm:text-3xl">
                          Welcome back, Administrator!
                        </h3>
                        <p className="mt-2 max-w-xl text-sm text-indigo-100">
                          Track student achievements, review submissions, and
                          keep campus activity records up to date.
                        </p>
                      </div>
                      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15">
                        <GraduationCap size={34} />
                      </div>
                    </div>
                  </div>

                  {/* Statistics */}
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                      title="Total Students"
                      value={statistics.totalStudents}
                      subtitle="Registered students"
                      icon={Users}
                      color="blue"
                    />
                    <StatCard
                      title="Activities"
                      value={statistics.totalActivities}
                      subtitle="Submitted activities"
                      icon={Activity}
                      color="violet"
                    />
                    <StatCard
                      title="Certificates"
                      value={statistics.totalCertificates}
                      subtitle="Uploaded certificates"
                      icon={Award}
                      color="emerald"
                    />
                    <StatCard
                      title="Pending Reviews"
                      value={
                        statistics.pendingActivities +
                        statistics.pendingCertificates
                      }
                      subtitle="Awaiting administrator review"
                      icon={Clock}
                      color="amber"
                    />
                  </div>

                  {/* Category summaries */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-slate-900">
                          Activity Categories
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                          Select a category to review its activities.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openCategory("All")}
                        className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                      >
                        View all
                      </button>
                    </div>

                    {activityCategories.length === 0 ? (
                      <EmptyState message="No activity categories available yet." />
                    ) : (
                      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        {activityCategories.map((category) => {
                          const count = activities.filter(
                            (item) => getActivityCategory(item) === category
                          ).length;
                          const pendingCount = activities.filter(
                            (item) =>
                              getActivityCategory(item) === category &&
                              getActivityStatus(item) === "Pending"
                          ).length;

                          return (
                            <button
                              key={category}
                              type="button"
                              onClick={() => openCategory(category)}
                              className="rounded-xl border border-slate-200 p-4 text-left transition hover:border-indigo-300 hover:bg-indigo-50/50"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                  <Activity size={20} />
                                </div>
                                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                                  {count}
                                </span>
                              </div>
                              <h4 className="mt-3 font-semibold text-slate-900">
                                {category}
                              </h4>
                              <p className="mt-1 text-xs text-slate-500">
                                {pendingCount} pending review
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Recent activity */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                    <div className="mb-4 flex items-center justify-between">
                      <div>
                        <h3 className="font-bold text-slate-900">
                          Recent Activities
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                          Latest student submissions
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => changePage("Activities")}
                        className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                      >
                        View all
                      </button>
                    </div>

                    {activities.length === 0 ? (
                      <EmptyState message="No activities submitted yet." />
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[600px] text-left text-sm">
                          <thead>
                            <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                              <th className="pb-3 font-semibold">Activity</th>
                              <th className="pb-3 font-semibold">Student</th>
                              <th className="pb-3 font-semibold">Category</th>
                              <th className="pb-3 font-semibold">Status</th>
                              <th className="pb-3 text-right font-semibold">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {activities.slice(0, 5).map((item) => (
                              <tr key={getId(item)}>
                                <td className="py-3.5 pr-3 font-medium text-slate-800">
                                  {item.title || item.name || "Untitled activity"}
                                </td>
                                <td className="py-3.5 pr-3 text-slate-600">
                                  {getStudentName(item)}
                                </td>
                                <td className="py-3.5 pr-3 text-slate-600">
                                  {getActivityCategory(item)}
                                </td>
                                <td className="py-3.5 pr-3">
                                  <StatusBadge status={getActivityStatus(item)} />
                                </td>
                                <td className="py-3.5 text-right">
                                  <button
                                    type="button"
                                    onClick={() => openDetails(item, "activity")}
                                    className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-50"
                                    aria-label="View activity"
                                  >
                                    <Eye size={17} />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </section>
              )}
              {/* Students page */}
              {activePage === "Students" && (
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-slate-900">Students</h3>
                      <p className="mt-1 text-sm text-slate-500">
                        Manage registered student profiles.
                      </p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                      {filteredStudents.length} students
                    </span>
                  </div>

                  {filteredStudents.length === 0 ? (
                    <EmptyState message="No students found." />
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[650px] text-left text-sm">
                        <thead>
                          <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                            <th className="pb-3 font-semibold">Student</th>
                            <th className="pb-3 font-semibold">Roll No.</th>
                            <th className="pb-3 font-semibold">Department</th>
                            <th className="pb-3 font-semibold">Course</th>
                            <th className="pb-3 text-right font-semibold">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredStudents.map((student) => (
                            <tr key={getId(student)}>
                              <td className="py-4 pr-3">
                                <div className="flex items-center gap-3">
                                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                                    <UserRound size={17} />
                                  </div>
                                  <div>
                                    <p className="font-semibold text-slate-800">
                                      {student.name || "Unnamed student"}
                                    </p>
                                    <p className="text-xs text-slate-500">
                                      {student.email || "No email"}
                                    </p>
                                  </div>
                                </div>
                              </td>
                              <td className="py-4 pr-3 text-slate-600">
                                {student.rollNo || student.rollNumber || "—"}
                              </td>
                              <td className="py-4 pr-3 text-slate-600">
                                {student.department || "—"}
                              </td>
                              <td className="py-4 pr-3 text-slate-600">
                                {student.course || "—"}
                              </td>
                              <td className="py-4 text-right">
                                <button
                                  type="button"
                                  onClick={() => openStudentEditor(student)}
                                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                                >
                                  <Pencil size={14} />
                                  Edit
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              )}

              {/* Activities page */}
              {activePage === "Activities" && (
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-slate-900">Activities</h3>
                      <p className="mt-1 text-sm text-slate-500">
                        Review and manage student activity submissions.
                      </p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                      {filteredActivities.length} activities
                    </span>
                  </div>

                  <div className="mb-5 flex flex-wrap gap-3">
                    <label className="flex items-center gap-2 text-sm">
                      <span className="font-medium text-slate-500">Status:</span>
                      <select
                        value={activityFilter}
                        onChange={(event) => setActivityFilter(event.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                      >
                        <option value="All">All statuses</option>
                        <option value="Pending">Pending</option>
                        <option value="Approved">Approved</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </label>

                    <label className="flex items-center gap-2 text-sm">
                      <span className="font-medium text-slate-500">Category:</span>
                      <select
                        value={activityCategoryFilter}
                        onChange={(event) =>
                          setActivityCategoryFilter(event.target.value)
                        }
                        className="max-w-[220px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                      >
                        <option value="All">All categories</option>
                        {activityCategories.map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                      </select>
                    </label>

                    {(activityFilter !== "All" ||
                      activityCategoryFilter !== "All") && (
                      <button
                        type="button"
                        onClick={() => {
                          setActivityFilter("All");
                          setActivityCategoryFilter("All");
                        }}
                        className="rounded-lg px-3 py-2 text-sm font-semibold text-indigo-600 hover:bg-indigo-50"
                      >
                        Clear filters
                      </button>
                    )}
                  </div>

                  {filteredActivities.length === 0 ? (
                    <EmptyState message="No activities match your filters." />
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[750px] text-left text-sm">
                        <thead>
                          <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                            <th className="pb-3 font-semibold">Activity</th>
                            <th className="pb-3 font-semibold">Student</th>
                            <th className="pb-3 font-semibold">Category</th>
                            <th className="pb-3 font-semibold">Date</th>
                            <th className="pb-3 font-semibold">Status</th>
                            <th className="pb-3 text-right font-semibold">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredActivities.map((item) => (
                            <tr key={getId(item)}>
                              <td className="py-4 pr-3">
                                <p className="font-semibold text-slate-800">
                                  {item.title || item.name || "Untitled activity"}
                                </p>
                                <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                                  {item.description || "No description"}
                                </p>
                              </td>
                              <td className="py-4 pr-3 text-slate-600">
                                {getStudentName(item)}
                              </td>
                              <td className="py-4 pr-3 text-slate-600">
                                {getActivityCategory(item)}
                              </td>
                              <td className="py-4 pr-3 text-slate-600">
                                {item.date
                                  ? new Date(item.date).toLocaleDateString()
                                  : "—"}
                              </td>
                              <td className="py-4 pr-3">
                                <StatusBadge status={getActivityStatus(item)} />
                              </td>
                              <td className="py-4 text-right">
                                <button
                                  type="button"
                                  onClick={() => openDetails(item, "activity")}
                                  className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-50"
                                  aria-label="View activity details"
                                >
                                  <Eye size={17} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              )}

              {/* Certificates page */}
              {activePage === "Certificates" && (
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-slate-900">Certificates</h3>
                      <p className="mt-1 text-sm text-slate-500">
                        Verify student certificates and achievements.
                      </p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                      {filteredCertificates.length} certificates
                    </span>
                  </div>

                  <div className="mb-5 flex flex-wrap items-center gap-3">
                    <label className="flex items-center gap-2 text-sm">
                      <span className="font-medium text-slate-500">Status:</span>
                      <select
                        value={certificateFilter}
                        onChange={(event) => setCertificateFilter(event.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                      >
                        <option value="All">All statuses</option>
                        <option value="Pending">Pending</option>
                        <option value="Verified">Verified</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </label>

                    {certificateFilter !== "All" && (
                      <button
                        type="button"
                        onClick={() => setCertificateFilter("All")}
                        className="rounded-lg px-3 py-2 text-sm font-semibold text-indigo-600 hover:bg-indigo-50"
                      >
                        Clear filter
                      </button>
                    )}
                  </div>

                  {filteredCertificates.length === 0 ? (
                    <EmptyState message="No certificates match your filters." />
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[700px] text-left text-sm">
                        <thead>
                          <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                            <th className="pb-3 font-semibold">Certificate</th>
                            <th className="pb-3 font-semibold">Student</th>
                            <th className="pb-3 font-semibold">Issuer</th>
                            <th className="pb-3 font-semibold">Status</th>
                            <th className="pb-3 text-right font-semibold">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredCertificates.map((item) => (
                            <tr key={getId(item)}>
                              <td className="py-4 pr-3 font-semibold text-slate-800">
                                {item.title || item.name || "Certificate"}
                              </td>
                              <td className="py-4 pr-3 text-slate-600">
                                {getStudentName(item)}
                              </td>
                              <td className="py-4 pr-3 text-slate-600">
                                {item.issuer || item.issuedBy || "—"}
                              </td>
                              <td className="py-4 pr-3">
                                <StatusBadge status={getCertificateStatus(item)} />
                              </td>
                              <td className="py-4 text-right">
                                <button
                                  type="button"
                                  onClick={() => openDetails(item, "certificate")}
                                  className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-50"
                                  aria-label="View certificate details"
                                >
                                  <Eye size={17} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
  {/* Activity / Certificate Details Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => setSelectedItem(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="details-modal-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-100 p-5 sm:p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                  {selectedItem.recordType === "activity"
                    ? "Activity submission"
                    : "Certificate submission"}
                </p>
                <h3
                  id="details-modal-title"
                  className="mt-1 text-xl font-bold text-slate-900"
                >
                  {selectedItem.title ||
                    selectedItem.name ||
                    "Submission details"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <StatusBadge
                  status={
                    selectedItem.recordType === "activity"
                      ? getActivityStatus(selectedItem)
                      : getCertificateStatus(selectedItem)
                  }
                />
                <p className="text-sm text-slate-500">
                  Student:{" "}
                  <span className="font-semibold text-slate-800">
                    {getStudentName(selectedItem)}
                  </span>
                </p>
              </div>

              {selectedItem.description && (
                <div>
                  <h4 className="mb-1 text-sm font-semibold text-slate-700">
                    Description
                  </h4>
                  <p className="whitespace-pre-wrap text-sm leading-6 text-slate-600">
                    {selectedItem.description}
                  </p>
                </div>
              )}

              <div className="grid gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
                {selectedItem.recordType === "activity" ? (
                  <>
                    <div>
                      <p className="text-xs text-slate-500">Category</p>
                      <p className="mt-1 text-sm font-medium text-slate-800">
                        {getActivityCategory(selectedItem)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Date</p>
                      <p className="mt-1 text-sm font-medium text-slate-800">
                        {selectedItem.date
                          ? new Date(selectedItem.date).toLocaleDateString()
                          : "—"}
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <p className="text-xs text-slate-500">Issuer</p>
                      <p className="mt-1 text-sm font-medium text-slate-800">
                        {selectedItem.issuer ||
                          selectedItem.issuedBy ||
                          "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Issue date</p>
                      <p className="mt-1 text-sm font-medium text-slate-800">
                        {selectedItem.issueDate
                          ? new Date(
                              selectedItem.issueDate
                            ).toLocaleDateString()
                          : "—"}
                      </p>
                    </div>
                  </>
                )}
              </div>

              {(selectedItem.certificateUrl ||
                selectedItem.fileUrl ||
                selectedItem.documentUrl) && (
                <a
                  href={
                    selectedItem.certificateUrl ||
                    selectedItem.fileUrl ||
                    selectedItem.documentUrl
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 px-4 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
                >
                  <FileCheck size={17} />
                  Open uploaded document
                </a>
              )}

              {selectedItem.recordType === "activity" &&
                getActivityStatus(selectedItem) === "Pending" && (
                  <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
                    <button
                      type="button"
                      disabled={actionLoading === `activity-${getId(selectedItem)}`}
                      onClick={() =>
                        updateActivityReview(getId(selectedItem), "Rejected")
                      }
                      className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                    >
                      <XCircle size={17} />
                      Reject
                    </button>
                    <button
                      type="button"
                      disabled={actionLoading === `activity-${getId(selectedItem)}`}
                      onClick={() =>
                        updateActivityReview(getId(selectedItem), "Approved")
                      }
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <Check size={17} />
                      Approve
                    </button>
                  </div>
                )}

              {selectedItem.recordType === "certificate" &&
                getCertificateStatus(selectedItem) === "Pending" && (
                  <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
                    <button
                      type="button"
                      disabled={
                        actionLoading === `certificate-${getId(selectedItem)}`
                      }
                      onClick={() =>
                        updateCertificateStatus(getId(selectedItem), "Rejected")
                      }
                      className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                    >
                      <XCircle size={17} />
                      Reject
                    </button>
                    <button
                      type="button"
                      disabled={
                        actionLoading === `certificate-${getId(selectedItem)}`
                      }
                      onClick={() =>
                        updateCertificateStatus(getId(selectedItem), "Verified")
                      }
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <Check size={17} />
                      Verify
                    </button>
                  </div>
                )}
            </div>
          </div>
        </div>
      )}

      {/* Edit Student Modal */}
      {editingStudent && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4"
          onClick={closeStudentEditor}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-student-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 p-5 sm:p-6">
              <div>
                <h3
                  id="edit-student-title"
                  className="text-xl font-bold text-slate-900"
                >
                  Edit Student Profile
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Update student information.
                </p>
              </div>
              <button
                type="button"
                onClick={closeStudentEditor}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close edit form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveStudentProfile} className="space-y-5 p-5 sm:p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <StudentFormField
                  label="Full name"
                  name="name"
                  value={studentForm.name}
                  onChange={handleStudentFormChange}
                  required
                />
                <StudentFormField
                  label="Phone"
                  name="phone"
                  value={studentForm.phone}
                  onChange={handleStudentFormChange}
                  type="tel"
                />
                <StudentFormField
                  label="Department"
                  name="department"
                  value={studentForm.department}
                  onChange={handleStudentFormChange}
                />
                <StudentFormField
                  label="Course"
                  name="course"
                  value={studentForm.course}
                  onChange={handleStudentFormChange}
                />
                <StudentFormField
                  label="Semester"
                  name="semester"
                  value={studentForm.semester}
                  onChange={handleStudentFormChange}
                />
                <StudentFormField
                  label="College"
                  name="college"
                  value={studentForm.college}
                  onChange={handleStudentFormChange}
                />
                <StudentFormField
                  label="Enrollment year"
                  name="enrollmentYear"
                  value={studentForm.enrollmentYear}
                  onChange={handleStudentFormChange}
                />
                <StudentFormField
                  label="Address"
                  name="address"
                  value={studentForm.address}
                  onChange={handleStudentFormChange}
                />
              </div>

              {studentFormError && (
                <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                  {studentFormError}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={closeStudentEditor}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading === "student-save"}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  <Save size={17} />
                  {actionLoading === "student-save" ? "Saving..." : "Save changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    // </div>
  // );
}