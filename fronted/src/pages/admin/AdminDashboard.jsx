import { useMemo, useState, useEffect, useCallback } from "react";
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

const EMPTY_STATISTICS = {
  totalStudents: 0,
  totalFaculty: 0,
  totalActivities: 0,
  pendingActivities: 0,
  approvedActivities: 0,
  rejectedActivities: 0,
  totalCertificates: 0,
  pendingCertificates: 0,
  verifiedCertificates: 0,
  rejectedCertificates: 0,
};

const EMPTY_STUDENT_FORM = {
  name: "",
  phone: "",
  department: "",
  course: "",
  semester: "",
  college: "",
  enrollmentYear: "",
  address: "",
};

function getStudentDetails(student) {
  return student && typeof student === "object" ? student : {};
}

function formatDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value).slice(0, 10);
  }

  return date.toISOString().slice(0, 10);
}

function normalizeActivity(activity, index = 0) {
  const student = getStudentDetails(activity.student);

  const validReviewStatuses = ["Pending", "Approved", "Rejected"];

  const reviewStatus = validReviewStatuses.includes(
    activity.reviewStatus
  )
    ? activity.reviewStatus
    : "Pending";

  const validLifecycleStatuses = [
    "Upcoming",
    "In Progress",
    "Completed",
  ];

  const status = validLifecycleStatuses.includes(activity.status)
    ? activity.status
    : "Completed";

  return {
    ...activity,
    id: String(activity._id || activity.id || `activity-${index}`),
    student: student.name || activity.studentName || "Unknown student",
    rollNo: student.studentId || activity.rollNo || "Not provided",
    email: student.email || "",
    department: student.department || "",
    semester: student.semester ?? "",
    title: activity.title || "Untitled activity",
    category: activity.category || "Other",
    date: formatDate(activity.date),
    organizer: activity.organizer || "",
    description: activity.description || "",
    status,
    reviewStatus,
    points: Number(activity.points || 0),
  };
}

function normalizeStudent(student, index = 0) {
  return {
    ...student,
    id: String(student._id || student.id || `student-${index}`),
    name: student.name || "Unnamed student",
    rollNo: student.studentId || "Not provided",
    department: student.department || "Not provided",
    year: student.semester
      ? `Semester ${student.semester}`
      : "Not provided",
    email: student.email || "",
    status: student.status || "Active",
  };
}

function normalizeCertificate(certificate, index = 0) {
  const student = getStudentDetails(certificate.student);

  const validStatuses = ["Pending", "Verified", "Rejected"];

  return {
    ...certificate,
    id: String(
      certificate._id || certificate.id || `certificate-${index}`
    ),
    student: student.name || certificate.studentName || "Unknown student",
    rollNo: student.studentId || "Not provided",
    email: student.email || "",
    department: student.department || "",
    title: certificate.title || "Untitled certificate",
    issuer:
      certificate.issuingOrganization ||
      certificate.issuer ||
      "Not provided",
    issueDate: formatDate(certificate.issueDate),
    date: formatDate(certificate.issueDate),
    description: certificate.description || "",
    certificateUrl: certificate.certificateUrl || "",
    verificationUrl: certificate.certificateUrl || "",
    status: validStatuses.includes(certificate.status)
      ? certificate.status
      : "Pending",
  };
}

function getErrorMessage(error, fallback) {
  if (error.response?.status === 401) {
    return "Your session has expired or you are not logged in. Please log in again.";
  }

  if (error.response?.status === 403) {
    return "Access denied. Please log in using an administrator account.";
  }

  if (error.response?.data?.message) {
    return error.response.data.message;
  }

  if (!error.response) {
    return "Cannot connect to the backend. Check that the backend server is running on port 5000.";
  }

  return fallback;
}

function StatCard({ title, value, subtitle, icon: Icon, color }) {
  const colorClasses = {
    blue: "bg-blue-50 text-blue-600",
    violet: "bg-violet-50 text-violet-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </h3>
          <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
        </div>

        <div
          className={`rounded-xl p-3 ${
            colorClasses[color] || colorClasses.blue
          }`}
        >
          <Icon size={23} />
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Pending: "bg-amber-50 text-amber-700 ring-amber-200",
    Approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    Rejected: "bg-red-50 text-red-700 ring-red-200",
    Verified: "bg-blue-50 text-blue-700 ring-blue-200",
    Active: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    Completed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    Upcoming: "bg-blue-50 text-blue-700 ring-blue-200",
    "In Progress": "bg-violet-50 text-violet-700 ring-violet-200",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
        styles[status] || "bg-slate-100 text-slate-600 ring-slate-200"
      }`}
    >
      {status || "Pending"}
    </span>
  );
}

function EmptyState({ message }) {
  return (
    <div className="px-5 py-12 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <ClipboardList size={23} />
      </div>
      <p className="mt-3 text-sm font-medium text-slate-600">{message}</p>
    </div>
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
      <span className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </span>
      <input
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
      />
    </label>
  );
}

export default function AdminDashboard() {
  const [activePage, setActivePage] = useState("Overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activityFilter, setActivityFilter] = useState("All");
  const [certificateFilter, setCertificateFilter] = useState("All");
  const [selectedItem, setSelectedItem] = useState(null);
  const [notice, setNotice] = useState("");

  const [activities, setActivities] = useState([]);
  const [students, setStudents] = useState([]);
  const [certificates, setCertificates] = useState([]);

  const [statistics, setStatistics] = useState(EMPTY_STATISTICS);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  const [editingStudent, setEditingStudent] = useState(null);
  const [studentForm, setStudentForm] = useState(EMPTY_STUDENT_FORM);
  const [studentFormError, setStudentFormError] = useState("");

  const showNotice = useCallback((message) => {
    setNotice(message);
  }, []);

  useEffect(() => {
    if (!notice) return undefined;

    const timer = window.setTimeout(() => setNotice(""), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setLoadError("");

    try {
      const [
        dashboardResponse,
        activitiesResponse,
        studentsResponse,
        certificatesResponse,
      ] = await Promise.all([
        api.get("/admin/dashboard"),
        api.get("/admin/activities"),
        api.get("/students"),
        api.get("/admin/certificates"),
      ]);

      const dashboardData = dashboardResponse.data || {};
      const activitiesData = activitiesResponse.data || {};
      const studentsData = studentsResponse.data || {};
      const certificatesData = certificatesResponse.data || {};

      if (dashboardData.success === false) {
        throw new Error(
          dashboardData.message || "Unable to load dashboard statistics."
        );
      }

      if (activitiesData.success === false) {
        throw new Error(
          activitiesData.message || "Unable to load activities."
        );
      }

      if (studentsData.success === false) {
        throw new Error(
          studentsData.message || "Unable to load students."
        );
      }

      if (certificatesData.success === false) {
        throw new Error(
          certificatesData.message || "Unable to load certificates."
        );
      }

      setStatistics({
        ...EMPTY_STATISTICS,
        ...(dashboardData.statistics || {}),
      });

      setActivities(
        (activitiesData.activities || []).map(normalizeActivity)
      );

      setStudents(
        (studentsData.students || []).map(normalizeStudent)
      );

      setCertificates(
        (certificatesData.certificates || []).map(normalizeCertificate)
      );
    } catch (error) {
      console.error("Admin dashboard loading error:", error);

      setLoadError(
        error.message && !error.response
          ? error.message
          : getErrorMessage(error, "Unable to load dashboard data.")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const pendingActivities = useMemo(
    () => activities.filter((item) => item.reviewStatus === "Pending"),
    [activities]
  );

  const pendingCertificates = useMemo(
    () => certificates.filter((item) => item.status === "Pending"),
    [certificates]
  );

  const filteredStudents = useMemo(() => {
    const query = search.toLowerCase().trim();

    return students.filter((student) =>
      [
        student.name,
        student.rollNo,
        student.department,
        student.year,
        student.email,
      ].some((value) =>
        String(value || "").toLowerCase().includes(query)
      )
    );
  }, [students, search]);

  const filteredActivities = useMemo(() => {
    const query = search.toLowerCase().trim();

    return activities.filter((activity) => {
      const matchesSearch = [
        activity.student,
        activity.rollNo,
        activity.title,
        activity.category,
        activity.organizer,
      ].some((value) =>
        String(value || "").toLowerCase().includes(query)
      );

      const matchesStatus =
        activityFilter === "All" ||
        activity.reviewStatus === activityFilter;

      return matchesSearch && matchesStatus;
    });
  }, [activities, search, activityFilter]);

  const filteredCertificates = useMemo(() => {
    const query = search.toLowerCase().trim();

    return certificates.filter((certificate) => {
      const matchesSearch = [
        certificate.student,
        certificate.rollNo,
        certificate.title,
        certificate.issuer,
      ].some((value) =>
        String(value || "").toLowerCase().includes(query)
      );

      const matchesStatus =
        certificateFilter === "All" ||
        certificate.status === certificateFilter;

      return matchesSearch && matchesStatus;
    });
  }, [certificates, search, certificateFilter]);

  async function updateActivityReview(id, reviewStatus) {
    if (actionLoading) return;

    setActionLoading(`activity-${id}`);
    setLoadError("");

    try {
      const response = await api.patch(
        `/admin/activities/${id}/review`,
        { reviewStatus }
      );

      const updatedActivity = normalizeActivity(
        response.data.activity || {
          ...activities.find((item) => item.id === String(id)),
          reviewStatus,
        }
      );

      setActivities((current) =>
        current.map((activity) =>
          activity.id === String(id) ? updatedActivity : activity
        )
      );

      setSelectedItem(null);

      showNotice(
        response.data.message ||
          `Activity ${reviewStatus.toLowerCase()} successfully.`
      );

      try {
        const dashboardResponse = await api.get("/admin/dashboard");
        setStatistics({
          ...EMPTY_STATISTICS,
          ...(dashboardResponse.data.statistics || {}),
        });
      } catch (refreshError) {
        console.error("Unable to refresh dashboard statistics:", refreshError);
      }
    } catch (error) {
      console.error("Activity review error:", error);
      showNotice(
        getErrorMessage(error, "Unable to update activity review.")
      );
    } finally {
      setActionLoading("");
    }
  }

  async function updateCertificateStatus(id, status) {
    if (actionLoading) return;

    setActionLoading(`certificate-${id}`);
    setLoadError("");

    try {
      const response = await api.patch(
        `/admin/certificates/${id}/review`,
        { status }
      );

      const returnedCertificate = response.data.certificate;

      setCertificates((current) =>
        current.map((certificate) => {
          if (certificate.id !== String(id)) return certificate;

          return normalizeCertificate(
            returnedCertificate || { ...certificate, status }
          );
        })
      );

      setSelectedItem(null);

      showNotice(
        response.data.message ||
          `Certificate ${status.toLowerCase()} successfully.`
      );

      try {
        const dashboardResponse = await api.get("/admin/dashboard");
        setStatistics({
          ...EMPTY_STATISTICS,
          ...(dashboardResponse.data.statistics || {}),
        });
      } catch (refreshError) {
        console.error("Unable to refresh dashboard statistics:", refreshError);
      }
    } catch (error) {
      console.error("Certificate review error:", error);
      showNotice(
        getErrorMessage(error, "Unable to update certificate review.")
      );
    } finally {
      setActionLoading("");
    }
  }

  function openStudentEditor(student) {
    setEditingStudent(student);
    setStudentForm({
      name: student.name === "Unnamed student" ? "" : student.name,
      phone: student.phone || "",
      department: student.department === "Not provided" ? "" : student.department,
      course: student.course || "",
      semester: student.semester ? String(student.semester) : "",
      college: student.college || "",
      enrollmentYear: student.enrollmentYear
        ? String(student.enrollmentYear)
        : "",
      address: student.address || "",
    });
    setStudentFormError("");
    setSelectedItem(null);
  }

  function closeStudentEditor() {
    if (actionLoading === "student-save") return;
    setEditingStudent(null);
    setStudentForm(EMPTY_STUDENT_FORM);
    setStudentFormError("");
  }

  function handleStudentFormChange(event) {
    const { name, value } = event.target;
    setStudentForm((current) => ({ ...current, [name]: value }));
  }

  async function saveStudentProfile(event) {
    event.preventDefault();

    if (!editingStudent || actionLoading) return;

    setActionLoading("student-save");
    setStudentFormError("");

    try {
      const payload = {
        name: studentForm.name.trim(),
        phone: studentForm.phone.trim(),
        department: studentForm.department.trim(),
        course: studentForm.course.trim(),
        semester: Number(studentForm.semester),
        college: studentForm.college.trim(),
        enrollmentYear: studentForm.enrollmentYear
          ? Number(studentForm.enrollmentYear)
          : "",
        address: studentForm.address.trim(),
      };

      const response = await api.put(
        `/students/${editingStudent.id}`,
        payload
      );

      const updatedStudent =
        response.data.student || response.data.user;

      if (!updatedStudent) {
        throw new Error("The server did not return the updated student.");
      }

      const normalizedStudent = normalizeStudent(updatedStudent);

      setStudents((current) =>
        current.map((student) =>
          student.id === editingStudent.id
            ? normalizedStudent
            : student
        )
      );

      setEditingStudent(null);
      setStudentForm(EMPTY_STUDENT_FORM);
      showNotice(
        response.data.message || "Student profile updated successfully."
      );
    } catch (error) {
      console.error("Student profile update error:", error);
      setStudentFormError(
        getErrorMessage(error, "Unable to update student profile.")
      );
    } finally {
      setActionLoading("");
    }
  }

  function changePage(page) {
    setActivePage(page);
    setSearch("");
    setSidebarOpen(false);
  }

  function openDetails(item, type) {
    setSelectedItem({ ...item, recordType: type });
  }

  function renderActivityTable(items) {
    if (!items.length) {
      return <EmptyState message="No activities found." />;
    }

    return (
      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-4 font-semibold">Student</th>
              <th className="px-5 py-4 font-semibold">Activity</th>
              <th className="px-5 py-4 font-semibold">Category</th>
              <th className="px-5 py-4 font-semibold">Date</th>
              <th className="px-5 py-4 font-semibold">Activity status</th>
              <th className="px-5 py-4 font-semibold">Review</th>
              <th className="px-5 py-4 font-semibold">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {items.map((activity) => {
              const busy = actionLoading === `activity-${activity.id}`;

              return (
                <tr key={activity.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-800">
                      {activity.student}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {activity.rollNo}
                    </p>
                  </td>

                  <td className="px-5 py-4 font-medium text-slate-700">
                    {activity.title}
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {activity.category}
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {activity.date || "—"}
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge status={activity.status} />
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge status={activity.reviewStatus} />
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openDetails(activity, "activity")}
                        title="View details"
                        className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                      >
                        <Eye size={16} />
                      </button>

                      {activity.reviewStatus === "Pending" && (
                        <>
                          <button
                            disabled={Boolean(actionLoading)}
                            onClick={() =>
                              updateActivityReview(activity.id, "Approved")
                            }
                            title="Approve activity"
                            className="rounded-lg border border-emerald-200 p-2 text-emerald-700 hover:bg-emerald-50 disabled:cursor-wait disabled:opacity-50"
                          >
                            {busy ? (
                              <RefreshCw size={16} className="animate-spin" />
                            ) : (
                              <Check size={16} />
                            )}
                          </button>

                          <button
                            disabled={Boolean(actionLoading)}
                            onClick={() =>
                              updateActivityReview(activity.id, "Rejected")
                            }
                            title="Reject activity"
                            className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50 disabled:cursor-wait disabled:opacity-50"
                          >
                            <XCircle size={16} />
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
    );
  }

  function renderCertificateTable(items) {
    if (!items.length) {
      return <EmptyState message="No certificates found." />;
    }

    return (
      <div className="overflow-x-auto">
        <table className="w-full min-w-[650px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-4 font-semibold">Student</th>
              <th className="px-5 py-4 font-semibold">Certificate</th>
              <th className="px-5 py-4 font-semibold">Issuer</th>
              <th className="px-5 py-4 font-semibold">Status</th>
              <th className="px-5 py-4 font-semibold">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {items.map((certificate) => {
              const busy =
                actionLoading === `certificate-${certificate.id}`;

              return (
                <tr key={certificate.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4 font-semibold text-slate-800">
                    {certificate.student}
                  </td>

                  <td className="px-5 py-4 text-slate-700">
                    {certificate.title}
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {certificate.issuer || "—"}
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge status={certificate.status} />
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          openDetails(certificate, "certificate")
                        }
                        title="View certificate details"
                        className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                      >
                        <Eye size={16} />
                      </button>

                      {certificate.status === "Pending" && (
                        <>
                          <button
                            disabled={Boolean(actionLoading)}
                            onClick={() =>
                              updateCertificateStatus(
                                certificate.id,
                                "Verified"
                              )
                            }
                            title="Verify certificate"
                            className="rounded-lg border border-emerald-200 p-2 text-emerald-700 hover:bg-emerald-50 disabled:cursor-wait disabled:opacity-50"
                          >
                            {busy ? (
                              <RefreshCw size={16} className="animate-spin" />
                            ) : (
                              <Check size={16} />
                            )}
                          </button>

                          <button
                            disabled={Boolean(actionLoading)}
                            onClick={() =>
                              updateCertificateStatus(
                                certificate.id,
                                "Rejected"
                              )
                            }
                            title="Reject certificate"
                            className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50 disabled:cursor-wait disabled:opacity-50"
                          >
                            <XCircle size={16} />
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
    );
  }

  function renderStudentsTable(items) {
    if (!items.length) {
      return <EmptyState message="No students found." />;
    }

    return (
      <div className="overflow-x-auto">
        <table className="w-full min-w-[750px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-4 font-semibold">Student</th>
              <th className="px-5 py-4 font-semibold">Roll number</th>
              <th className="px-5 py-4 font-semibold">Department</th>
              <th className="px-5 py-4 font-semibold">Semester</th>
              <th className="px-5 py-4 font-semibold">Status</th>
              <th className="px-5 py-4 font-semibold">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {items.map((student) => (
              <tr key={student.id} className="hover:bg-slate-50/70">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                      {student.name?.charAt(0) || "S"}
                    </div>

                    <div>
                      <p className="font-semibold text-slate-800">
                        {student.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {student.email}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-5 py-4 text-slate-600">{student.rollNo}</td>
                <td className="px-5 py-4 text-slate-600">
                  {student.department}
                </td>
                <td className="px-5 py-4 text-slate-600">{student.year}</td>

                <td className="px-5 py-4">
                  <StatusBadge status={student.status} />
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openDetails(student, "student")}
                      className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                      title="View student details"
                    >
                      <Eye size={16} />
                    </button>

                    <button
                      onClick={() => openStudentEditor(student)}
                      className="rounded-lg border border-indigo-200 p-2 text-indigo-600 hover:bg-indigo-50"
                      title="Edit student profile"
                    >
                      <Pencil size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  function renderOverview() {
    const totalStudents = statistics.totalStudents;
    const totalActivities = statistics.totalActivities;
    const totalCertificates = statistics.totalCertificates;

    const pendingCount =
      statistics.pendingActivities + statistics.pendingCertificates;

    const categoryCounts = activities.reduce((counts, activity) => {
      const category = activity.category || "Other";
      counts[category] = (counts[category] || 0) + 1;
      return counts;
    }, {});

    const maxCategoryCount = Math.max(
      1,
      ...Object.values(categoryCounts)
    );

    return (
      <>
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Students"
            value={totalStudents}
            subtitle="Registered student records"
            icon={Users}
            color="blue"
          />
          <StatCard
            title="Total Activities"
            value={totalActivities}
            subtitle="Database activity records"
            icon={ClipboardList}
            color="violet"
          />
          <StatCard
            title="Certificates"
            value={totalCertificates}
            subtitle="Database certificate records"
            icon={Award}
            color="emerald"
          />
          <StatCard
            title="Pending Reviews"
            value={pendingCount}
            subtitle="Activities and certificates"
            icon={Clock}
            color="amber"
          />
        </section>

        <section className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Recent Activity Submissions
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Review the latest student activities.
                </p>
              </div>
              <button
                onClick={() => changePage("Activities")}
                className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold text-indigo-600 hover:bg-indigo-50"
              >
                View all
              </button>
            </div>
            {renderActivityTable(activities.slice(0, 4))}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5">
              <h2 className="text-lg font-bold text-slate-900">
                Activity Categories
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Submitted activities by category.
              </p>
            </div>

            {Object.keys(categoryCounts).length === 0 ? (
              <EmptyState message="No activity categories yet." />
            ) : (
              <div className="space-y-5">
                {Object.entries(categoryCounts).map(([category, count]) => (
                  <div key={category}>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <span className="text-sm font-medium text-slate-700">
                        {category}
                      </span>
                      <span className="text-sm font-bold text-slate-900">
                        {count}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-indigo-500"
                        style={{
                          width: `${(count / maxCategoryCount) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-7 rounded-xl bg-indigo-50 p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-white p-2 text-indigo-600">
                  <TrendingUp size={20} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-indigo-900">
                    Activity overview
                  </p>
                  <p className="mt-1 text-xs text-indigo-700">
                    {statistics.approvedActivities} approved activities recorded.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                  <Clock size={21} />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900">
                    Pending Activities
                  </h2>
                  <p className="text-sm text-slate-500">
                    Awaiting administrator review
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-700">
                {pendingActivities.length}
              </span>
            </div>

            {pendingActivities.length === 0 ? (
              <EmptyState message="All activities have been reviewed." />
            ) : (
              <div className="space-y-3">
                {pendingActivities.slice(0, 3).map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {activity.title}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {activity.student}
                      </p>
                    </div>
                    <button
                      onClick={() => changePage("Activities")}
                      className="shrink-0 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                    >
                      Review
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                  <FileCheck size={21} />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900">
                    Pending Certificates
                  </h2>
                  <p className="text-sm text-slate-500">
                    Certificates requiring verification
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-bold text-blue-700">
                {pendingCertificates.length}
              </span>
            </div>

            {pendingCertificates.length === 0 ? (
              <EmptyState message="All certificates have been reviewed." />
            ) : (
              <div className="space-y-3">
                {pendingCertificates.slice(0, 3).map((certificate) => (
                  <div
                    key={certificate.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {certificate.title}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {certificate.student}
                      </p>
                    </div>
                    <button
                      onClick={() => changePage("Certificates")}
                      className="shrink-0 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                    >
                      Review
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </>
    );
  }

  function renderPageContent() {
    if (activePage === "Overview") {
      return renderOverview();
    }

    if (activePage === "Students") {
      return (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-5">
            <h2 className="text-lg font-bold text-slate-900">
              Student Directory
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              View and edit registered student records.
            </p>
          </div>
          {renderStudentsTable(filteredStudents)}
        </section>
      );
    }

    if (activePage === "Activities") {
      return (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Activity Management
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Approve or reject student activity submissions.
              </p>
            </div>
            <select
              value={activityFilter}
              onChange={(event) => setActivityFilter(event.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
            >
              <option value="All">All review statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
          {renderActivityTable(filteredActivities)}
        </section>
      );
    }

    return (
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Certificate Verification
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Review and verify submitted certificates.
            </p>
          </div>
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
        </div>
        {renderCertificateTable(filteredCertificates)}
      </section>
    );
  }

  const pageDescriptions = {
    Overview: "Monitor student records, activities, and certificates.",
    Students: "Manage and review student information.",
    Activities: "Review and manage student activity submissions.",
    Certificates: "Verify student certificates and achievements.",
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {sidebarOpen && (
        <button
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-slate-950 text-white transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-500 p-2.5">
              <GraduationCap size={25} />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">
                CollegeTrack
              </h1>
              <p className="text-xs text-slate-400">Admin workspace</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-slate-400 hover:bg-white/10 lg:hidden"
            aria-label="Close menu"
          >
            <X size={21} />
          </button>
        </div>

        <div className="px-4 pt-7">
          <p className="px-3 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            Main menu
          </p>
          <nav className="mt-3 space-y-1">
            {navigation.map(({ name, icon: Icon }) => {
              const active = activePage === name;
              return (
                <button
                  key={name}
                  onClick={() => changePage(name)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${
                    active
                      ? "bg-indigo-600 text-white shadow-lg shadow-indigo-950/30"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon size={19} />
                  <span>{name}</span>
                  {name === "Activities" && pendingActivities.length > 0 && (
                    <span className="ml-auto rounded-full bg-amber-400 px-2 py-0.5 text-xs font-bold text-slate-950">
                      {pendingActivities.length}
                    </span>
                  )}
                  {name === "Certificates" &&
                    pendingCertificates.length > 0 && (
                      <span className="ml-auto rounded-full bg-amber-400 px-2 py-0.5 text-xs font-bold text-slate-950">
                        {pendingCertificates.length}
                      </span>
                    )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-4">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-indigo-500/20 p-2.5 text-indigo-300">
                <ShieldCheck size={22} />
              </div>
              <div>
                <p className="text-sm font-semibold">Administrator</p>
                <p className="mt-1 text-xs text-slate-400">
                  CollegeTrack portal
                </p>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 text-xs text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Dashboard active
            </div>
          </div>

          <button
            onClick={() =>
              showNotice(
                "Please use your application's logout option to end your session."
              )
            }
            className="mt-3 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-white"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-72">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="flex h-20 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
                aria-label="Open menu"
              >
                <Menu size={21} />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="truncate text-xl font-bold text-slate-900 sm:text-2xl">
                    {activePage}
                  </h2>
                  <span className="hidden rounded-md bg-indigo-50 px-2 py-1 text-xs font-semibold text-indigo-700 sm:inline-flex">
                    ADMIN
                  </span>
                </div>
                <p className="mt-1 hidden text-sm text-slate-500 sm:block">
                  {pageDescriptions[activePage]}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 md:flex">
                <CalendarDays size={17} className="text-slate-500" />
                <span className="text-sm font-medium text-slate-600">
                  {new Date().toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
              <button
                onClick={() => changePage("Activities")}
                className="relative rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-50"
                title="Review pending submissions"
              >
                <Bell size={19} />
                {pendingActivities.length + pendingCertificates.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                    {pendingActivities.length + pendingCertificates.length}
                  </span>
                )}
              </button>
              <div className="hidden h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700 sm:flex">
                AD
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {notice && (
            <div
              role="status"
              className="mb-5 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700"
            >
              <CheckCircle size={18} />
              {notice}
            </div>
          )}

          {activePage !== "Overview" && (
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500">
                Search and manage database records below.
              </p>
              <div className="relative w-full sm:max-w-sm">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={`Search ${activePage.toLowerCase()}...`}
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>
            </div>
          )}

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <RefreshCw
                size={28}
                className="mx-auto animate-spin text-indigo-600"
              />
              <p className="mt-4 text-sm font-medium text-slate-600">
                Loading dashboard data from MongoDB...
              </p>
            </div>
          ) : loadError ? (
            <div
              role="alert"
              className="rounded-2xl border border-red-200 bg-red-50 p-6"
            >
              <h3 className="font-semibold text-red-800">
                Unable to load admin dashboard
              </h3>
              <p className="mt-2 text-sm text-red-700">{loadError}</p>
              <button
                onClick={loadDashboard}
                className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Retry
              </button>
            </div>
          ) : (
            renderPageContent()
          )}

          <footer className="mt-8 flex flex-col gap-2 border-t border-slate-200 pt-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {new Date().getFullYear()} CollegeTrack. Student activity
              management system.
            </p>
            <p className="flex items-center gap-1.5">
              <Activity size={14} />
              Connected to backend
            </p>
          </footer>
        </main>
      </div>

      {selectedItem && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedItem(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="details-title"
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                  {selectedItem.recordType} details
                </p>
                <h2
                  id="details-title"
                  className="mt-2 text-xl font-bold text-slate-900"
                >
                  {selectedItem.title || selectedItem.name || "Record details"}
                </h2>
              </div>
              <button
                onClick={() => setSelectedItem(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-6 max-h-[50vh] space-y-4 overflow-y-auto">
              {Object.entries(selectedItem)
                .filter(
                  ([key]) =>
                    ![
                      "recordType",
                      "id",
                      "_id",
                      "__v",
                      "verificationUrl",
                      "certificateUrl",
                      "student",
                    ].includes(key) &&
                    typeof selectedItem[key] !== "object"
                )
                .map(([key, value]) => (
                  <div
                    key={key}
                    className="flex flex-col gap-1 border-b border-slate-100 pb-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
                  >
                    <span className="text-sm capitalize text-slate-500">
                      {key.replace(/([A-Z])/g, " $1")}
                    </span>
                    <span className="break-words text-sm font-medium text-slate-800 sm:max-w-[60%] sm:text-right">
                      {String(value ?? "—")}
                    </span>
                  </div>
                ))}
            </div>

            {selectedItem.recordType === "student" && (
              <div className="mt-4 rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase text-slate-500">
                  Email
                </p>
                <p className="mt-1 break-words text-sm text-slate-800">
                  {selectedItem.email || "Not provided"}
                </p>
              </div>
            )}

            {selectedItem.recordType === "certificate" &&
              selectedItem.verificationUrl && (
                <a
                  href={selectedItem.verificationUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-block break-all text-sm font-semibold text-indigo-600 hover:underline"
                >
                  Open certificate
                </a>
              )}

            {selectedItem.recordType === "activity" &&
              selectedItem.reviewStatus === "Pending" && (
                <div className="mt-6 flex flex-wrap justify-end gap-3">
                  <button
                    disabled={Boolean(actionLoading)}
                    onClick={() =>
                      updateActivityReview(selectedItem.id, "Rejected")
                    }
                    className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    Reject
                  </button>
                  <button
                    disabled={Boolean(actionLoading)}
                    onClick={() =>
                      updateActivityReview(selectedItem.id, "Approved")
                    }
                    className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                  >
                    Approve activity
                  </button>
                </div>
              )}

            {selectedItem.recordType === "certificate" &&
              selectedItem.status === "Pending" && (
                <div className="mt-6 flex flex-wrap justify-end gap-3">
                  <button
                    disabled={Boolean(actionLoading)}
                    onClick={() =>
                      updateCertificateStatus(selectedItem.id, "Rejected")
                    }
                    className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    Reject
                  </button>
                  <button
                    disabled={Boolean(actionLoading)}
                    onClick={() =>
                      updateCertificateStatus(selectedItem.id, "Verified")
                    }
                    className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                  >
                    Verify certificate
                  </button>
                </div>
              )}

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setSelectedItem(null)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {editingStudent && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeStudentEditor();
            }
          }}
        >
          <form
            onSubmit={saveStudentProfile}
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-student-title"
            className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-slate-100 p-6">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                  <UserRound size={22} />
                </div>
                <div>
                  <h2
                    id="edit-student-title"
                    className="text-xl font-bold text-slate-900"
                  >
                    Edit Student Profile
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Update information for {editingStudent.name}.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeStudentEditor}
                disabled={actionLoading === "student-save"}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
                aria-label="Close edit form"
              >
                <X size={20} />
              </button>
            </div>

            <div className="max-h-[65vh] overflow-y-auto p-6">
              <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">
                    Email (read-only)
                  </span>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-500">
                    {editingStudent.email || "Not provided"}
                  </div>
                </div>

                <div>
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">
                    Student ID (read-only)
                  </span>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-500">
                    {editingStudent.rollNo || "Not provided"}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                  required
                />
                <StudentFormField
                  label="Course"
                  name="course"
                  value={studentForm.course}
                  onChange={handleStudentFormChange}
                />

                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">
                    Semester
                  </span>
                  <select
                    name="semester"
                    value={studentForm.semester}
                    onChange={handleStudentFormChange}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                  >
                    <option value="">Select semester</option>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((semester) => (
                      <option key={semester} value={semester}>
                        Semester {semester}
                      </option>
                    ))}
                  </select>
                </label>

                <StudentFormField
                  label="College / University"
                  name="college"
                  value={studentForm.college}
                  onChange={handleStudentFormChange}
                />
                <StudentFormField
                  label="Enrollment year"
                  name="enrollmentYear"
                  value={studentForm.enrollmentYear}
                  onChange={handleStudentFormChange}
                  type="number"
                  placeholder="e.g. 2023"
                />
                <div className="sm:col-span-2">
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-slate-700">
                      Address
                    </span>
                    <textarea
                      name="address"
                      value={studentForm.address}
                      onChange={handleStudentFormChange}
                      rows={3}
                      className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                    />
                  </label>
                </div>
              </div>

              {studentFormError && (
                <div
                  role="alert"
                  className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {studentFormError}
                </div>
              )}
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeStudentEditor}
                disabled={actionLoading === "student-save"}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionLoading === "student-save"}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-60"
              >
                {actionLoading === "student-save" ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    Save changes
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}