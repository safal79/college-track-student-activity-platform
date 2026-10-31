import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Award,
  RefreshCw,
  CheckCircle,
  XCircle,
  Clock,
  ExternalLink,
  UserRound,
  CalendarDays,
  Building2,
  AlertCircle,
} from "lucide-react";

import api from "../../services/api";

function CertificateReview() {
  const navigate = useNavigate();

  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState(null);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [filter, setFilter] = useState("All");

  // Fetch all student certificate submissions
  const fetchCertificates = async (showRefresh = false) => {
    try {
      setError("");

      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await api.get("/faculty/certificates");

      // The existing backend returns { success, count, certificates }
      const data = response.data.certificates;

      setCertificates(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Fetch certificates error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load certificates. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCertificates();
  }, []);

  // Approve or reject a certificate
  const handleReview = async (certificate, status) => {
    const action = status === "Verified" ? "approve" : "reject";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} "${certificate.title}"?`
    );

    if (!confirmed) return;

    try {
      setProcessingId(certificate._id);
      setError("");
      setSuccessMessage("");

      await api.patch(
        `/faculty/certificates/${certificate._id}/review`,
        { status }
      );

      setSuccessMessage(
        `Certificate "${certificate.title}" ${
          status === "Verified" ? "approved" : "rejected"
        } successfully.`
      );

      // Reload data from MongoDB to show the saved status
      await fetchCertificates(true);
    } catch (err) {
      console.error("Certificate review error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to update the certificate status."
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("collegeTrackToken");
    localStorage.removeItem("collegeTrackUser");
    navigate("/login");
  };

  // Filter certificates by review status
  const filteredCertificates =
    filter === "All"
      ? certificates
      : certificates.filter(
          (certificate) => certificate.status === filter
        );

  const pendingCount = certificates.filter(
    (certificate) => certificate.status === "Pending"
  ).length;

  const verifiedCount = certificates.filter(
    (certificate) => certificate.status === "Verified"
  ).length;

  const rejectedCount = certificates.filter(
    (certificate) => certificate.status === "Rejected"
  ).length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-100 p-3">
              <Award className="h-7 w-7 text-indigo-600" />
            </div>

            <div>
              <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
                Certificate Review
              </h1>
              <p className="text-sm text-gray-500">
                Review and verify student certificates
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => navigate("/faculty-dashboard")}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
            >
              <ArrowLeft size={17} />
              Dashboard
            </button>

            <button
              onClick={() => fetchCertificates(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                size={17}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              onClick={handleLogout}
              className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Alerts */}
        {error && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="mb-6 rounded-lg border border-green-200 bg-green-50 p-4 text-green-800"
          >
            {successMessage}
          </div>
        )}

        {/* Statistics */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Certificates"
            value={certificates.length}
            icon={<Award />}
            color="indigo"
          />

          <StatCard
            title="Pending Review"
            value={pendingCount}
            icon={<Clock />}
            color="amber"
          />

          <StatCard
            title="Verified"
            value={verifiedCount}
            icon={<CheckCircle />}
            color="green"
          />

          <StatCard
            title="Rejected"
            value={rejectedCount}
            icon={<XCircle />}
            color="red"
          />
        </section>

        {/* Certificate list */}
        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-gray-200 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Student Submissions
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Review submitted certificates and update their status.
              </p>
            </div>

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              aria-label="Filter certificates by status"
            >
              <option value="All">All Certificates</option>
              <option value="Pending">Pending</option>
              <option value="Verified">Verified</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <RefreshCw className="mb-3 h-8 w-8 animate-spin text-indigo-600" />
              <p className="text-sm text-gray-500">
                Loading certificates...
              </p>
            </div>
          ) : filteredCertificates.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
              <Award className="mb-3 h-12 w-12 text-gray-300" />

              <h3 className="text-lg font-semibold text-gray-800">
                No certificates found
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                {certificates.length === 0
                  ? "Student certificate submissions will appear here."
                  : `There are no ${filter.toLowerCase()} certificates.`}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Certificate</th>
                    <th className="px-5 py-4">Student</th>
                    <th className="px-5 py-4">Issue Date</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredCertificates.map((certificate) => {
                    const isPending =
                      certificate.status === "Pending";

                    const isProcessing =
                      processingId === certificate._id;

                    return (
                      <tr
                        key={certificate._id}
                        className="align-top hover:bg-gray-50"
                      >
                        {/* Certificate details */}
                        <td className="px-5 py-5">
                          <div className="flex items-start gap-3">
                            <div className="rounded-lg bg-indigo-50 p-2">
                              <Award className="h-5 w-5 text-indigo-600" />
                            </div>

                            <div className="max-w-xs">
                              <p className="font-semibold text-gray-900">
                                {certificate.title}
                              </p>

                              <p className="mt-1 flex items-center gap-1 text-gray-500">
                                <Building2 size={14} />
                                {certificate.issuingOrganization}
                              </p>

                              {certificate.description && (
                                <p className="mt-2 whitespace-normal text-xs leading-5 text-gray-500">
                                  {certificate.description}
                                </p>
                              )}

                              {certificate.certificateUrl && (
                                <a
                                  href={certificate.certificateUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="mt-2 inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-800"
                                >
                                  View Certificate
                                  <ExternalLink size={13} />
                                </a>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Student details */}
                        <td className="px-5 py-5">
                          {certificate.student ? (
                            <div className="flex items-start gap-2">
                              <UserRound className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />

                              <div>
                                <p className="font-medium text-gray-900">
                                  {certificate.student.name || "Unnamed Student"}
                                </p>

                                <p className="mt-1 text-xs text-gray-500">
                                  {certificate.student.email || "No email"}
                                </p>

                                {certificate.student.studentId && (
                                  <p className="mt-1 text-xs text-gray-500">
                                    ID: {certificate.student.studentId}
                                  </p>
                                )}

                                {certificate.student.department && (
                                  <p className="mt-1 text-xs text-gray-500">
                                    {certificate.student.department}
                                  </p>
                                )}
                              </div>
                            </div>
                          ) : (
                            <span className="text-gray-400">
                              Student details unavailable
                            </span>
                          )}
                        </td>

                        {/* Issue date */}
                        <td className="px-5 py-5">
                          <div className="flex items-center gap-2 text-gray-600">
                            <CalendarDays
                              size={15}
                              className="shrink-0"
                            />

                            {certificate.issueDate
                              ? new Date(
                                  certificate.issueDate
                                ).toLocaleDateString()
                              : "Not provided"}
                          </div>
                        </td>

                        {/* Status */}
                        <td className="px-5 py-5">
                          <StatusBadge status={certificate.status} />
                        </td>

                        {/* Actions */}
                        <td className="px-5 py-5">
                          {isPending ? (
                            <div className="flex flex-col gap-2">
                              <button
                                onClick={() =>
                                  handleReview(certificate, "Verified")
                                }
                                disabled={isProcessing}
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <CheckCircle size={15} />

                                {isProcessing
                                  ? "Processing..."
                                  : "Approve"}
                              </button>

                              <button
                                onClick={() =>
                                  handleReview(certificate, "Rejected")
                                }
                                disabled={isProcessing}
                                className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <XCircle size={15} />
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs font-medium text-gray-400">
                              Already reviewed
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

          <div className="border-t border-gray-200 bg-gray-50 px-5 py-3 text-xs text-gray-500">
            Showing {filteredCertificates.length} of {certificates.length} certificates
          </div>
        </section>
      </main>
    </div>
  );
}

// Statistics card
function StatCard({ title, value, icon, color }) {
  const colorClasses = {
    indigo: "bg-indigo-50 text-indigo-600",
    amber: "bg-amber-50 text-amber-600",
    green: "bg-green-50 text-green-600",
    red: "bg-red-50 text-red-600",
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            {value}
          </p>
        </div>

        <div className={`rounded-xl p-3 ${colorClasses[color]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

// Certificate status badge
function StatusBadge({ status }) {
  const styles = {
    Pending: "bg-amber-100 text-amber-800",
    Verified: "bg-green-100 text-green-800",
    Rejected: "bg-red-100 text-red-800",
  };

  const badgeStyle =
    styles[status] || "bg-gray-100 text-gray-700";

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${badgeStyle}`}
    >
      {status || "Unknown"}
    </span>
  );
}

export default CertificateReview;