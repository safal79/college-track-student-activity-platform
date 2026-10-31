import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

import {
  GraduationCap,
  LayoutDashboard,
  BookOpen,
  Trophy,
  FileCheck,
  ChartNoAxesCombined,
  UserRound,
  Settings,
  LogOut,
  Bell,
  Search,
  Menu,
  X,
  Plus,
  ArrowUpRight,
  Clock3,
  CheckCircle2,
  CircleAlert,
  CalendarDays,
  ChevronRight,
  Activity,
  ShieldCheck,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

const PROFILE_KEY = "collegeTrackProfile";
const USER_KEY = "collegeTrackUser";

const navigation = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "My Activities", icon: BookOpen },
  { label: "Achievements", icon: Trophy },
  { label: "Certificates", icon: FileCheck },
  { label: "Reports", icon: ChartNoAxesCombined },
  { label: "My Profile", icon: UserRound },
  { label: "Settings", icon: Settings },
];

const CATEGORIES = [
  "Technical",
  "Sports",
  "Cultural",
  "Academic",
  "Workshop",
  "Volunteering",
  "Other",
];

const EMPTY_ACTIVITY = {
  title: "",
  category: "Workshop",
  date: "",
  organizer: "",
};

function createId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeActivity(activity, index = 0) {
  const validActivityStatuses = [
    "Completed",
    "Upcoming",
    "In Progress",
  ];

  const validReviewStatuses = [
    "Pending",
    "Approved",
    "Rejected",
  ];

  let status = activity.status || "Upcoming";
  let reviewStatus = activity.reviewStatus;

  if (["Approved", "Verified"].includes(status)) {
    status = "Completed";
    reviewStatus = reviewStatus || "Approved";
  } else if (["Pending", "Rejected"].includes(status)) {
    status = "Completed";
    reviewStatus = reviewStatus || status;
  }

  if (!validActivityStatuses.includes(status)) {
    status = "Upcoming";
  }

  if (!validReviewStatuses.includes(reviewStatus)) {
    reviewStatus = "Pending";
  }

  return {
    ...activity,
    id: String(
      activity.id ??
        activity._id ??
        `activity-${index}-${createId()}`
    ),
    title: activity.title || "Untitled Activity",
    category: activity.category || "Other",
    date: activity.date || "",
    organizer: activity.organizer || "",
    description: activity.description || "",
    status,
    reviewStatus,
    points: Math.max(0, Number(activity.points) || 0),
  };
}

function normalizeCertificate(certificate, index = 0) {
  return {
    ...certificate,
    id: String(
      certificate.id ??
        certificate._id ??
        `certificate-${index}-${createId()}`
    ),
    title: certificate.title || "Untitled Certificate",
    issuer:
      certificate.issuingOrganization ||
      certificate.issuer ||
      "Not specified",
    status: certificate.status || "Pending",
    issueDate: certificate.issueDate || "",
    certificateUrl: certificate.certificateUrl || "",
  };
}

function readProfile() {
  try {
    const savedUser = localStorage.getItem(USER_KEY);
    const savedProfile = localStorage.getItem(PROFILE_KEY);

    const user = savedUser ? JSON.parse(savedUser) || {} : {};
    const profile = savedProfile
      ? JSON.parse(savedProfile) || {}
      : {};

    return {
      ...profile,
      ...user,
      name:
        user.name ||
        user.fullName ||
        profile.fullName ||
        profile.name ||
        profile.studentName ||
        profile.full_name ||
        "Student User",
      fullName:
        user.name ||
        user.fullName ||
        profile.fullName ||
        profile.name ||
        profile.studentName ||
        profile.full_name ||
        "",
      email: user.email || profile.email || "",
      department: user.department || profile.department || "",
      semester: user.semester ?? profile.semester ?? "",
      studentId: user.studentId || profile.studentId || "",
    };
  } catch (error) {
    console.error("Unable to read student profile:", error);
    return {};
  }
}

function normalizeServerProfile(user, localProfile = {}) {
  const serverName =
    user.name ||
    user.fullName ||
    user.studentName ||
    user.full_name ||
    "";

  return {
    ...localProfile,
    ...user,
    name: serverName || "Student User",
    fullName: serverName,
    email: user.email || "",
    department: user.department || "",
    semester: user.semester ?? "",
    studentId: user.studentId || "",
    course:
      user.course ||
      user.program ||
      user.degree ||
      user.department ||
      "",
  };
}

function formatDate(dateString) {
  if (!dateString) return "No date";

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString);

  if (match) {
    const [, year, month, day] = match;

    return new Date(
      Number(year),
      Number(month) - 1,
      Number(day)
    ).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  const parsed = new Date(dateString);

  if (Number.isNaN(parsed.getTime())) {
    return dateString;
  }

  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getStudentName(profile) {
  return (
    profile.fullName ||
    profile.name ||
    profile.studentName ||
    profile.full_name ||
    "Student User"
  );
}

function getStudentCourse(profile) {
  return (
    profile.course ||
    profile.program ||
    profile.degree ||
    profile.department ||
    "B.Tech Information Technology"
  );
}

function getInitials(name) {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "SU"
  );
}

function getMonthlyActivityData(activities) {
  const currentYear = new Date().getFullYear();

  const monthlyCounts = Array.from({ length: 12 }, (_, index) => ({
    month: new Date(currentYear, index, 1).toLocaleDateString(
      "en-US",
      { month: "short" }
    ),
    activities: 0,
  }));

  activities.forEach((activity) => {
    if (!activity.date) return;

    const date = new Date(activity.date);

    if (
      Number.isNaN(date.getTime()) ||
      date.getFullYear() !== currentYear
    ) {
      return;
    }

    monthlyCounts[date.getMonth()].activities += 1;
  });

  return monthlyCounts;
}

export default function StudentDashboard() {
  const navigate = useNavigate();

  const [activePage, setActivePage] = useState("Dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [activities, setActivities] = useState([]);
  const [activitiesLoading, setActivitiesLoading] = useState(true);
  const [activitiesError, setActivitiesError] = useState("");

  const [certificates, setCertificates] = useState([]);
  const [certificatesLoading, setCertificatesLoading] = useState(true);
  const [certificatesError, setCertificatesError] = useState("");

  const [profile, setProfile] = useState(readProfile);

  const [showActivityForm, setShowActivityForm] = useState(false);
  const [savingActivity, setSavingActivity] = useState(false);
  const [notice, setNotice] = useState("");
  const [newActivity, setNewActivity] = useState(EMPTY_ACTIVITY);

  const studentName = getStudentName(profile);
  const studentCourse = getStudentCourse(profile);
  const studentInitials = getInitials(studentName);

  // Always refresh the dashboard profile from the authenticated backend.
  useEffect(() => {
    let isMounted = true;

    async function fetchStudentProfile() {
      try {
        const response = await api.get("/students/profile");
        const user = response.data?.user;

        if (!user || typeof user !== "object") {
          throw new Error(
            "The server did not return the student profile."
          );
        }

        let localProfile = {};

        try {
          localProfile =
            JSON.parse(localStorage.getItem(PROFILE_KEY) || "{}") ||
            {};
        } catch {
          localProfile = {};
        }

        const updatedProfile = normalizeServerProfile(
          user,
          localProfile
        );

        if (!isMounted) return;

        setProfile(updatedProfile);

        // Sync the current authenticated user's data to the user cache.
        localStorage.setItem(
          USER_KEY,
          JSON.stringify({
            ...user,
            name: updatedProfile.name,
            email: updatedProfile.email,
            department: updatedProfile.department,
            semester: updatedProfile.semester,
            studentId: updatedProfile.studentId,
            course: updatedProfile.course,
          })
        );
      } catch (error) {
        console.error("Unable to load student profile:", error);

        if (isMounted) {
          setNotice(
            error.response?.data?.message ||
              "Unable to refresh your profile. Showing saved profile information."
          );
        }
      }
    }

    fetchStudentProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function fetchActivities() {
      try {
        setActivitiesLoading(true);
        setActivitiesError("");

        const response = await api.get("/activities");
        const records = response.data?.activities;

        if (!Array.isArray(records)) {
          throw new Error(
            "The server returned an unexpected activities response."
          );
        }

        if (isMounted) {
          setActivities(records.map(normalizeActivity));
        }
      } catch (error) {
        console.error("Unable to load activities:", error);

        if (isMounted) {
          setActivitiesError(
            error.response?.data?.message ||
              error.message ||
              "Unable to load activities. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setActivitiesLoading(false);
        }
      }
    }

    fetchActivities();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function fetchCertificates() {
      try {
        setCertificatesLoading(true);
        setCertificatesError("");

        const response = await api.get("/certificates");
        const records =
          response.data?.certificates ||
          response.data?.data ||
          [];

        if (!Array.isArray(records)) {
          throw new Error(
            "The server returned an unexpected certificates response."
          );
        }

        if (isMounted) {
          setCertificates(records.map(normalizeCertificate));
        }
      } catch (error) {
        console.error("Unable to load certificates:", error);

        if (isMounted) {
          setCertificatesError(
            error.response?.data?.message ||
              error.message ||
              "Unable to load certificates."
          );
        }
      } finally {
        if (isMounted) {
          setCertificatesLoading(false);
        }
      }
    }

    fetchCertificates();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    function handleStorageChange(event) {
      if (event.key === PROFILE_KEY || event.key === USER_KEY) {
        setProfile(readProfile());
      }
    }

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  useEffect(() => {
    if (!notice) return undefined;

    const timer = setTimeout(() => setNotice(""), 3500);

    return () => clearTimeout(timer);
  }, [notice]);

  const completed = activities.filter(
    (activity) => activity.status === "Completed"
  ).length;

  const upcoming = activities.filter(
    (activity) => activity.status === "Upcoming"
  ).length;

  const pendingReview = activities.filter(
    (activity) => activity.reviewStatus === "Pending"
  ).length;

  const approvedActivities = activities.filter(
    (activity) => activity.reviewStatus === "Approved"
  ).length;

  const approvedPoints = activities.reduce(
    (total, activity) =>
      activity.reviewStatus === "Approved"
        ? total + (Number(activity.points) || 0)
        : total,
    0
  );

  const verifiedCertificates = certificates.filter(
    (certificate) => certificate.status === "Verified"
  ).length;

  const monthlyActivityData = useMemo(
    () => getMonthlyActivityData(activities),
    [activities]
  );

  const filteredActivities = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return activities
      .filter((activity) => {
        const searchableText = [
          activity.title,
          activity.category,
          activity.status,
          activity.reviewStatus,
          activity.organizer,
          activity.description,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return searchableText.includes(query);
      })
      .sort((a, b) => {
        const dateA = a.date ? new Date(a.date).getTime() : 0;
        const dateB = b.date ? new Date(b.date).getTime() : 0;

        return dateB - dateA;
      });
  }, [activities, searchTerm]);

  function handleLogout() {
    localStorage.removeItem("collegeTrackToken");
    localStorage.removeItem(USER_KEY);
    navigate("/login", { replace: true });
  }

  function handleNavigation(label) {
    setActivePage(label);
    setMobileMenuOpen(false);

    if (label === "My Activities") {
      navigate("/activities");
      return;
    }

    if (label === "Certificates") {
      navigate("/certificates");
      return;
    }

    if (label === "My Profile") {
      navigate("/student-profile");
      return;
    }

    if (label === "Settings") {
      setNotice("Settings will be available in a later module.");
      return;
    }

    if (label === "Dashboard") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const sectionIds = {
      Achievements: "achievements-section",
      Reports: "reports-section",
    };

    document
      .getElementById(sectionIds[label])
      ?.scrollIntoView({ behavior: "smooth" });
  }

  async function handleAddActivity(event) {
    event.preventDefault();

    const title = newActivity.title.trim();
    const organizer = newActivity.organizer.trim();

    if (!title || !newActivity.date || !organizer) {
      setNotice("Please enter the activity title, organizer, and date.");
      return;
    }

    const payload = {
      title,
      category: newActivity.category,
      date: newActivity.date,
      organizer,
      description: "",
      status: "Upcoming",
    };

    try {
      setSavingActivity(true);
      setActivitiesError("");

      const response = await api.post("/activities", payload);
      const savedActivity = response.data?.activity;

      if (!savedActivity) {
        throw new Error(
          "The server did not return the saved activity."
        );
      }

      const normalized = normalizeActivity(savedActivity);

      setActivities((previous) => [
        normalized,
        ...previous.filter((item) => item.id !== normalized.id),
      ]);

      setNewActivity({ ...EMPTY_ACTIVITY });
      setShowActivityForm(false);
      setActivePage("Dashboard");
      setNotice(
        response.data?.message ||
          "Activity submitted successfully. It is awaiting review."
      );
    } catch (error) {
      console.error("Unable to save activity:", error);

      setNotice(
        error.response?.data?.message ||
          error.message ||
          "Unable to save this activity. Please try again."
      );
    } finally {
      setSavingActivity(false);
    }
  }

  async function handleRetryActivities() {
    try {
      setActivitiesLoading(true);
      setActivitiesError("");

      const response = await api.get("/activities");
      const records = response.data?.activities;

      if (!Array.isArray(records)) {
        throw new Error(
          "The server returned an unexpected activities response."
        );
      }

      setActivities(records.map(normalizeActivity));
    } catch (error) {
      console.error("Unable to reload activities:", error);

      setActivitiesError(
        error.response?.data?.message ||
          error.message ||
          "Unable to load activities. Please try again."
      );
    } finally {
      setActivitiesLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-300 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
            <GraduationCap size={28} />
          </div>

          <div>
            <h1 className="text-xl font-extrabold">
              College<span className="text-blue-600">Track</span>
            </h1>
            <p className="text-xs text-slate-500">Student Portal</p>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="ml-auto lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={22} />
          </button>
        </div>

        <div className="px-4 py-6">
          <p className="mb-4 px-3 text-xs font-bold uppercase tracking-widest text-slate-400">
            Workspace
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.label;

              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleNavigation(item.label)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${
                    isActive
                      ? "bg-blue-600 text-white shadow-md shadow-blue-100"
                      : "text-slate-600 hover:bg-slate-100 hover:text-blue-600"
                  }`}
                >
                  <Icon size={19} />
                  <span>{item.label}</span>

                  {item.label === "My Activities" && (
                    <span
                      className={`ml-auto rounded-md px-2 py-0.5 text-xs ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {activities.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-4">
          <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 p-4 text-white">
            <div className="flex items-center gap-2">
              <Trophy size={21} />
              <span className="text-sm font-bold">Keep growing!</span>
            </div>

            <p className="mt-3 text-xs leading-5 text-blue-100">
              Every activity adds value to your student journey.
            </p>

            <button
              type="button"
              onClick={() => setShowActivityForm(true)}
              className="mt-4 w-full rounded-lg bg-white py-2.5 text-sm font-bold text-blue-700 hover:bg-blue-50"
            >
              Add an Activity
            </button>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-4 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:ml-64">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg border border-slate-200 p-2 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="text-xs text-slate-500">
                Student Portal / {activePage}
              </p>
              <h2 className="mt-1 text-lg font-bold sm:text-xl">
                {activePage}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 md:flex">
              <Search size={18} className="text-slate-400" />
              <input
                type="search"
                placeholder="Search activities..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                className="w-40 bg-transparent text-sm outline-none lg:w-52"
              />
            </div>

            <button
              type="button"
              onClick={() =>
                setNotice(
                  `${upcoming} upcoming activit${
                    upcoming === 1 ? "y" : "ies"
                  } and ${pendingReview} pending review.`
                )
              }
              aria-label="View notifications"
              className="relative rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50"
            >
              <Bell size={20} />

              {upcoming + pendingReview > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                  {upcoming + pendingReview}
                </span>
              )}
            </button>

            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="max-w-44 truncate text-sm font-bold">
                  {studentName}
                </p>
                <p className="max-w-52 truncate text-xs text-slate-500">
                  {studentCourse}
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 font-bold text-blue-700">
                {studentInitials}
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1600px] space-y-8 p-4 sm:p-8">
          {notice && (
            <div
              role="status"
              className="flex items-center justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800"
            >
              <span>{notice}</span>

              <button
                type="button"
                onClick={() => setNotice("")}
                aria-label="Dismiss notification"
              >
                <X size={18} />
              </button>
            </div>
          )}

          <section className="flex flex-col justify-between gap-5 rounded-2xl bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 p-6 text-white shadow-lg shadow-blue-100 sm:flex-row sm:items-center sm:p-8">
            <div>
              <p className="text-sm font-medium text-blue-100">
                Your student activity overview
              </p>

              <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                Welcome back, {studentName}! 👋
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100">
                Track your participation, review your achievements, and keep
                your college activity record up to date.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowActivityForm(true)}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 font-bold text-blue-700 shadow-sm transition hover:bg-blue-50"
            >
              <Plus size={19} />
              Add New Activity
            </button>
          </section>

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Activities"
              value={activities.length}
              subtitle="All recorded activities"
              icon={Activity}
              color="blue"
            />

            <StatCard
              title="Completed Activities"
              value={completed}
              subtitle="Activities completed"
              icon={CheckCircle2}
              color="green"
            />

            <StatCard
              title="Upcoming Activities"
              value={upcoming}
              subtitle="Activities planned"
              icon={CalendarDays}
              color="amber"
            />

            <StatCard
              title="Approved Points"
              value={approvedPoints}
              subtitle={`${approvedActivities} approved activity records`}
              icon={Trophy}
              color="purple"
            />
          </section>

          <section
            id="reports-section"
            className="grid scroll-mt-24 gap-6 xl:grid-cols-3"
          >
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 xl:col-span-2">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold">
                    Activity Participation
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Monthly activity totals for {new Date().getFullYear()}
                  </p>
                </div>

                <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
                  Live activity data
                </span>
              </div>

              <div className="mt-6 h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={monthlyActivityData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#e2e8f0"
                    />

                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 12, fill: "#64748b" }}
                      axisLine={false}
                      tickLine={false}
                    />

                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 12, fill: "#64748b" }}
                      axisLine={false}
                      tickLine={false}
                    />

                    <Tooltip
                      cursor={{ fill: "#eff6ff" }}
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid #e2e8f0",
                      }}
                    />

                    <Bar
                      dataKey="activities"
                      name="Activities"
                      fill="#2563eb"
                      radius={[5, 5, 0, 0]}
                      maxBarSize={30}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div
              id="achievements-section"
              className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
            >
              <h3 className="text-lg font-bold">Achievement Summary</h3>

              <p className="mt-1 text-sm text-slate-500">
                Based on your activity records
              </p>

              <div className="mt-6 flex items-center gap-4 rounded-xl bg-amber-50 p-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                  <Trophy size={26} />
                </div>

                <div>
                  <p className="text-2xl font-extrabold text-slate-900">
                    {approvedActivities}
                  </p>

                  <p className="text-xs text-slate-600">
                    Approved activities
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-5">
                {["Workshop", "Technical", "Sports", "Academic"].map(
                  (category) => {
                    const count = activities.filter(
                      (activity) => activity.category === category
                    ).length;

                    const percentage =
                      activities.length > 0
                        ? Math.round((count / activities.length) * 100)
                        : 0;

                    return (
                      <ProgressRow
                        key={category}
                        label={category}
                        value={percentage}
                        color="bg-blue-600"
                      />
                    );
                  }
                )}
              </div>

              <div className="mt-6 rounded-xl border border-amber-100 bg-amber-50 p-4">
                <div className="flex items-center gap-2 text-amber-800">
                  <Clock3 size={18} />

                  <span className="text-sm font-bold">
                    {pendingReview} awaiting review
                  </span>
                </div>

                <p className="mt-1 text-xs leading-5 text-amber-700">
                  Your submitted activities are awaiting an administrative
                  decision.
                </p>
              </div>
            </div>
          </section>

          <section
            id="activities-section"
            className="scroll-mt-24 overflow-hidden rounded-2xl border border-slate-200 bg-white"
          >
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">
              <div>
                <h3 className="text-lg font-bold">Recent Activities</h3>

                <p className="mt-1 text-sm text-slate-500">
                  Your shared activity records and review progress.
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate("/activities")}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
              >
                Manage Activities
                <ChevronRight size={17} />
              </button>
            </div>

            <div className="border-b border-slate-100 p-4 md:hidden">
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5">
                <Search size={18} className="text-slate-400" />

                <input
                  type="search"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search activities..."
                  className="w-full text-sm outline-none"
                />
              </div>
            </div>

            {activitiesError && (
              <div className="m-4 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
                <p>{activitiesError}</p>

                <button
                  type="button"
                  onClick={handleRetryActivities}
                  disabled={activitiesLoading}
                  className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {activitiesLoading ? "Loading..." : "Retry"}
                </button>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-4 font-semibold">Activity</th>
                    <th className="px-6 py-4 font-semibold">Category</th>
                    <th className="px-6 py-4 font-semibold">Date</th>
                    <th className="px-6 py-4 font-semibold">Activity Status</th>
                    <th className="px-6 py-4 font-semibold">Review Status</th>
                    <th className="px-6 py-4 font-semibold">Points</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {activitiesLoading && activities.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-6 py-12 text-center text-sm text-slate-500"
                      >
                        Loading activities from the server...
                      </td>
                    </tr>
                  )}

                  {!activitiesLoading &&
                    !activitiesError &&
                    filteredActivities.slice(0, 8).map((activity) => (
                      <tr
                        key={activity.id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                              <BookOpen size={19} />
                            </div>

                            <span className="text-sm font-semibold text-slate-800">
                              {activity.title}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-600">
                          {activity.category}
                        </td>

                        <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                          {formatDate(activity.date)}
                        </td>

                        <td className="px-6 py-4">
                          <ActivityStatusBadge status={activity.status} />
                        </td>

                        <td className="px-6 py-4">
                          <ReviewStatusBadge status={activity.reviewStatus} />
                        </td>

                        <td className="px-6 py-4 text-sm font-semibold text-slate-700">
                          {activity.reviewStatus === "Approved"
                            ? activity.points
                            : 0}
                        </td>
                      </tr>
                    ))}

                  {!activitiesLoading &&
                    !activitiesError &&
                    filteredActivities.length === 0 && (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-6 py-12 text-center text-sm text-slate-500"
                        >
                          {searchTerm.trim()
                            ? "No matching activities found."
                            : "No activities yet. Use Add New Activity to create your first record."}
                        </td>
                      </tr>
                    )}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4">
              <p className="text-xs text-slate-500">
                Showing {Math.min(filteredActivities.length, 8)} of{" "}
                {filteredActivities.length} matching record(s)
              </p>

              <button
                type="button"
                onClick={() => navigate("/activities")}
                className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                View all
                <ChevronRight size={17} />
              </button>
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <div
              id="certificates-section"
              className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold">Certificates</h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Manage your supporting documents
                  </p>
                </div>

                <div className="rounded-xl bg-green-50 p-3 text-green-600">
                  <FileCheck size={24} />
                </div>
              </div>

              {certificatesError && (
                <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {certificatesError}
                </p>
              )}

              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-2xl font-extrabold text-slate-900">
                    {certificatesLoading ? "…" : certificates.length}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Total certificates
                  </p>
                </div>

                <div className="rounded-xl bg-green-50 p-4">
                  <p className="text-2xl font-extrabold text-green-700">
                    {certificatesLoading ? "…" : verifiedCertificates}
                  </p>

                  <p className="mt-1 text-xs text-green-700">
                    Verified certificates
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate("/certificates")}
                className="mt-5 w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Manage Certificates
              </button>
            </div>

            <div
              id="profile-section"
              className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold">Student Profile</h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Your academic information
                  </p>
                </div>

                <UserRound size={24} className="text-blue-600" />
              </div>

              <div className="mt-6 flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-xl font-extrabold text-blue-700">
                  {studentInitials}
                </div>

                <div className="min-w-0">
                  <h4 className="truncate text-lg font-bold">
                    {studentName}
                  </h4>

                  <p className="mt-1 text-sm text-slate-500">
                    {studentCourse}
                  </p>

                  <span className="mt-2 inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    Student
                  </span>
                </div>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-5">
                <p className="text-sm leading-6 text-slate-500">
                  Update your personal and academic details in Student
                  Profile.
                </p>

                <button
                  type="button"
                  onClick={() => navigate("/student-profile")}
                  className="mt-4 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Edit Profile
                </button>
              </div>
            </div>
          </section>

          <footer className="flex flex-col gap-2 border-t border-slate-200 py-5 text-center text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:text-left">
            <p>
              © {new Date().getFullYear()} CollegeTrack. Student Activity
              Platform.
            </p>

            <p className="flex items-center justify-center gap-2">
              <CalendarDays size={15} />
              Centralized Student Records
            </p>
          </footer>
        </main>
      </div>

      {showActivityForm && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !savingActivity) {
              setShowActivityForm(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="activity-form-title"
            className="my-6 w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="activity-form-title" className="text-xl font-bold">
                  Add New Activity
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Add an activity to your shared student record.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowActivityForm(false)}
                disabled={savingActivity}
                aria-label="Close form"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleAddActivity} className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="dashboard-activity-title"
                  className="mb-2 block text-sm font-semibold"
                >
                  Activity Title *
                </label>

                <input
                  id="dashboard-activity-title"
                  type="text"
                  required
                  maxLength={120}
                  value={newActivity.title}
                  onChange={(event) =>
                    setNewActivity((previous) => ({
                      ...previous,
                      title: event.target.value,
                    }))
                  }
                  placeholder="Enter activity name"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="dashboard-activity-category"
                  className="mb-2 block text-sm font-semibold"
                >
                  Category
                </label>

                <select
                  id="dashboard-activity-category"
                  value={newActivity.category}
                  onChange={(event) =>
                    setNewActivity((previous) => ({
                      ...previous,
                      category: event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                >
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="dashboard-activity-organizer"
                  className="mb-2 block text-sm font-semibold"
                >
                  Organizer *
                </label>

                <input
                  id="dashboard-activity-organizer"
                  type="text"
                  required
                  maxLength={120}
                  value={newActivity.organizer}
                  onChange={(event) =>
                    setNewActivity((previous) => ({
                      ...previous,
                      organizer: event.target.value,
                    }))
                  }
                  placeholder="College, department, or organization"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="dashboard-activity-date"
                  className="mb-2 block text-sm font-semibold"
                >
                  Activity Date *
                </label>

                <input
                  id="dashboard-activity-date"
                  type="date"
                  required
                  value={newActivity.date}
                  onChange={(event) =>
                    setNewActivity((previous) => ({
                      ...previous,
                      date: event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div className="rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                New activities are submitted with Pending review status.
                Approved points are counted only after approval.
              </div>

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setShowActivityForm(false)}
                  disabled={savingActivity}
                  className="flex-1 rounded-xl border border-slate-300 px-4 py-3 font-semibold hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={savingActivity}
                  className="flex-1 rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingActivity ? "Saving..." : "Save Activity"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, subtitle, icon: Icon, color }) {
  const colorClasses = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    amber: "bg-amber-50 text-amber-600",
    purple: "bg-purple-50 text-purple-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>

          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {value}
          </p>
        </div>

        <div
          className={`rounded-xl p-3 ${
            colorClasses[color] || colorClasses.blue
          }`}
        >
          <Icon size={24} />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
        <ArrowUpRight size={15} className="text-green-600" />
        {subtitle}
      </div>
    </div>
  );
}

function ProgressRow({ label, value, color }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="font-medium text-slate-700">{label}</span>
        <span className="text-xs text-slate-500">{value}%</span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

function ActivityStatusBadge({ status }) {
  const styles = {
    Completed: "bg-green-50 text-green-700",
    Upcoming: "bg-amber-50 text-amber-700",
    "In Progress": "bg-blue-50 text-blue-700",
  };

  const icons = {
    Completed: CheckCircle2,
    Upcoming: Clock3,
    "In Progress": CircleAlert,
  };

  const Icon = icons[status] || CircleAlert;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
        styles[status] || "bg-slate-100 text-slate-600"
      }`}
    >
      <Icon size={13} />
      {status || "Unknown"}
    </span>
  );
}

function ReviewStatusBadge({ status }) {
  const styles = {
    Pending: "bg-amber-50 text-amber-700",
    Approved: "bg-green-50 text-green-700",
    Rejected: "bg-red-50 text-red-700",
  };

  const icons = {
    Pending: Clock3,
    Approved: ShieldCheck,
    Rejected: CircleAlert,
  };

  const Icon = icons[status] || Clock3;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
        styles[status] || "bg-slate-100 text-slate-600"
      }`}
    >
      <Icon size={13} />
      {status || "Pending"}
    </span>
  );
}