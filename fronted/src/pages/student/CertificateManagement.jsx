import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Award,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Save,
  CalendarDays,
  Building2,
  ExternalLink,
  FileCheck,
  ShieldCheck,
  ArrowLeft,
  Filter,
  Link as LinkIcon,
  CheckCircle,
  AlertCircle,
  Clock,
  XCircle,
} from "lucide-react";
import api from "../../services/api";

const categories = [
  "Technical",
  "Academic",
  "Workshop",
  "Internship",
  "Sports",
  "Cultural",
  "Research",
  "Other",
];

const emptyCertificate = {
  title: "",
  issuer: "",
  category: "Technical",
  issueDate: "",
  credentialId: "",
  verificationUrl: "",
  description: "",
};

function normalizeCertificate(certificate) {
  return {
    ...certificate,
    id: certificate._id,
    issuer: certificate.issuingOrganization || "",
    verificationUrl: certificate.certificateUrl || "",
    issueDate: certificate.issueDate
      ? String(certificate.issueDate).slice(0, 10)
      : "",
    category: certificate.category || "Other",
    credentialId: certificate.credentialId || "",
    status: ["Pending", "Verified", "Rejected"].includes(
      certificate.status
    )
      ? certificate.status
      : "Pending",
    student:
      certificate.student?.name ||
      certificate.studentName ||
      "Current Student",
  };
}

function formatDate(value) {
  if (!value) return "Not specified";

  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function isValidVerificationUrl(value) {
  if (!value.trim()) return true;

  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function getStatusClasses(status) {
  switch (status) {
    case "Verified":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "Rejected":
      return "bg-red-50 text-red-700 border-red-200";
    default:
      return "bg-amber-50 text-amber-700 border-amber-200";
  }
}

function StatusIcon({ status, size = 15 }) {
  if (status === "Verified") return <ShieldCheck size={size} />;
  if (status === "Rejected") return <XCircle size={size} />;
  return <Clock size={size} />;
}

function SummaryCard({
  title,
  value,
  icon: Icon,
  description,
  styleClass,
}) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className={`rounded-xl p-3 ${styleClass}`}>
        <Icon size={26} />
      </div>
      <div>
        <p className="text-sm text-slate-500">{title}</p>
        <p className="mt-1 text-2xl font-bold text-slate-900">
          {value}
        </p>
        <p className="mt-1 text-xs text-slate-400">{description}</p>
      </div>
    </div>
  );
}

export default function CertificateManagement() {
  const navigate = useNavigate();

  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyCertificate);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState("success");

  useEffect(() => {
    let isMounted = true;

    async function loadCertificates() {
      try {
        setLoading(true);

        const response = await api.get("/certificates");
        const records = response.data.certificates || [];

        if (isMounted) {
          setCertificates(records.map(normalizeCertificate));
        }
      } catch (error) {
        if (isMounted) {
          notify(
            error.response?.data?.message ||
              "Unable to load certificates. Please try again.",
            "error"
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadCertificates();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!notice) return undefined;

    const timer = window.setTimeout(() => setNotice(""), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function notify(message, type = "success") {
    setNotice(message);
    setNoticeType(type);
  }

  const filteredCertificates = useMemo(() => {
    const query = search.trim().toLowerCase();

    return certificates.filter((certificate) => {
      const searchableValues = [
        certificate.title,
        certificate.issuer,
        certificate.credentialId,
        certificate.description,
        certificate.student,
      ];

      const matchesSearch = searchableValues.some((value) =>
        String(value || "").toLowerCase().includes(query)
      );

      const matchesCategory =
        categoryFilter === "All" ||
        certificate.category === categoryFilter;

      const matchesStatus =
        statusFilter === "All" ||
        certificate.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [certificates, search, categoryFilter, statusFilter]);

  const verifiedCount = certificates.filter(
    (certificate) => certificate.status === "Verified"
  ).length;

  const pendingCount = certificates.filter(
    (certificate) => certificate.status === "Pending"
  ).length;

  function openAddForm() {
    setEditingId(null);
    setForm({ ...emptyCertificate });
    setShowForm(true);
  }

  function openEditForm(certificate) {
    if (certificate.status !== "Pending") {
      notify(
        "Only pending certificates can be edited.",
        "error"
      );
      return;
    }

    setEditingId(certificate.id);
    setForm({
      title: certificate.title || "",
      issuer: certificate.issuer || "",
      category: certificate.category || "Technical",
      issueDate: certificate.issueDate || "",
      credentialId: certificate.credentialId || "",
      verificationUrl: certificate.verificationUrl || "",
      description: certificate.description || "",
    });
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm({ ...emptyCertificate });
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const cleaned = {
      title: form.title.trim(),
      issuer: form.issuer.trim(),
      category: form.category,
      issueDate: form.issueDate,
      credentialId: form.credentialId.trim(),
      verificationUrl: form.verificationUrl.trim(),
      description: form.description.trim(),
    };

    if (!cleaned.title || !cleaned.issuer || !cleaned.issueDate) {
      notify(
        "Please fill in the title, issuer, and issue date.",
        "error"
      );
      return;
    }

    if (!isValidVerificationUrl(cleaned.verificationUrl)) {
      notify(
        "Enter a valid HTTP or HTTPS verification link.",
        "error"
      );
      return;
    }

    const payload = {
      title: cleaned.title,
      issuingOrganization: cleaned.issuer,
      issueDate: cleaned.issueDate,
      description: cleaned.description,
      certificateUrl: cleaned.verificationUrl,
    };

    try {
      setSaving(true);

      if (editingId !== null) {
        const response = await api.put(
          `/certificates/${editingId}`,
          payload
        );

        const updated = normalizeCertificate(response.data.certificate);

        setCertificates((previous) =>
          previous.map((certificate) =>
            certificate.id === editingId ? updated : certificate
          )
        );

        notify("Certificate updated successfully.");
      } else {
        const response = await api.post("/certificates", payload);
        const created = normalizeCertificate(response.data.certificate);

        setCertificates((previous) => [created, ...previous]);

        notify(
          "Certificate added. It is awaiting admin verification."
        );
      }

      closeForm();
    } catch (error) {
      notify(
        error.response?.data?.message ||
          "Unable to save certificate. Please try again.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    const certificate = certificates.find(
      (item) => item.id === id
    );

    if (certificate?.status !== "Pending") {
      notify(
        "Only pending certificates can be deleted.",
        "error"
      );
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this certificate record?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/certificates/${id}`);

      setCertificates((previous) =>
        previous.filter((certificate) => certificate.id !== id)
      );

      notify("Certificate record deleted.");
    } catch (error) {
      notify(
        error.response?.data?.message ||
          "Unable to delete certificate. Please try again.",
        "error"
      );
    }
  }

  function clearFilters() {
    setSearch("");
    setCategoryFilter("All");
    setStatusFilter("All");
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="mb-2 inline-flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-800"
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </button>

            <h1 className="text-2xl font-bold text-slate-900">
              Certificate Management
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Organize your academic credentials and achievements.
            </p>
          </div>

          <button
            onClick={openAddForm}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-medium text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Plus size={19} />
            Add Certificate
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8">
        {notice && (
          <div
            role="status"
            className={`mb-6 flex items-center gap-3 rounded-xl border p-4 ${
              noticeType === "error"
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-emerald-200 bg-emerald-50 text-emerald-700"
            }`}
          >
            {noticeType === "error" ? (
              <AlertCircle size={20} />
            ) : (
              <CheckCircle size={20} />
            )}
            {notice}
          </div>
        )}

        <section className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            title="Total Certificates"
            value={certificates.length}
            icon={Award}
            description="All recorded credentials"
            styleClass="bg-indigo-100 text-indigo-600"
          />
          <SummaryCard
            title="Verified"
            value={verifiedCount}
            icon={ShieldCheck}
            description="Approved by the administrator"
            styleClass="bg-emerald-100 text-emerald-600"
          />
          <SummaryCard
            title="Pending Review"
            value={pendingCount}
            icon={Clock}
            description="Awaiting admin decision"
            styleClass="bg-amber-100 text-amber-600"
          />
          <SummaryCard
            title="Categories"
            value={
              new Set(
                certificates.map((item) => item.category)
              ).size
            }
            icon={FileCheck}
            description="Different achievement types"
            styleClass="bg-sky-100 text-sky-600"
          />
        </section>

        <section className="mb-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2 font-semibold">
            <Filter size={18} />
            Search Certificates
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="relative">
              <Search
                size={19}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search title, issuer, ID..."
                aria-label="Search certificates"
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              aria-label="Filter certificates by category"
              className="rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-400"
            >
              <option value="All">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter by verification status"
              className="rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-400"
            >
              <option value="All">All Verification Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Verified">Verified</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          <button
            onClick={clearFilters}
            className="mt-4 text-sm font-medium text-indigo-600 hover:underline"
          >
            Clear filters
          </button>
        </section>

        <section>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-slate-900">
              My Certificates
            </h2>
            <span className="text-sm text-slate-500">
              {filteredCertificates.length} record
              {filteredCertificates.length === 1 ? "" : "s"}
            </span>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center text-slate-500">
              Loading certificates...
            </div>
          ) : filteredCertificates.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <Award
                size={42}
                className="mx-auto mb-4 text-slate-300"
              />
              <h3 className="text-lg font-semibold">
                No certificates found
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Add a certificate or change your search filters.
              </p>
              <button
                onClick={openAddForm}
                className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-white hover:bg-indigo-700"
              >
                Add Your First Certificate
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {filteredCertificates.map((certificate) => (
                <article
                  key={certificate.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <Award size={25} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="break-words text-lg font-bold text-slate-900">
                        {certificate.title}
                      </h3>

                      <span className="mt-2 inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                        {certificate.category}
                      </span>

                      <div className="mt-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${getStatusClasses(
                            certificate.status
                          )}`}
                        >
                          <StatusIcon status={certificate.status} />
                          {certificate.status}
                        </span>
                      </div>

                      <div className="mt-5 space-y-3 text-sm text-slate-600">
                        <div className="flex items-start gap-2">
                          <Building2
                            size={17}
                            className="mt-0.5 shrink-0 text-slate-400"
                          />
                          <span className="break-words">
                            {certificate.issuer}
                          </span>
                        </div>

                        <div className="flex items-start gap-2">
                          <CalendarDays
                            size={17}
                            className="mt-0.5 shrink-0 text-slate-400"
                          />
                          <span>
                            Issued {formatDate(certificate.issueDate)}
                          </span>
                        </div>

                        {certificate.credentialId && (
                          <div className="flex items-start gap-2">
                            <FileCheck
                              size={17}
                              className="mt-0.5 shrink-0 text-slate-400"
                            />
                            <span className="break-all">
                              ID: {certificate.credentialId}
                            </span>
                          </div>
                        )}

                        {certificate.student && (
                          <div className="text-xs text-slate-400">
                            Student: {certificate.student}
                          </div>
                        )}
                      </div>

                      {certificate.description && (
                        <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                          {certificate.description}
                        </p>
                      )}

                      {certificate.verificationUrl && (
                        <a
                          href={certificate.verificationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:underline"
                        >
                          <LinkIcon size={16} />
                          Verify Certificate
                          <ExternalLink size={14} />
                        </a>
                      )}

                      <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                        {certificate.status === "Pending" && (
                          <>
                            <button
                              onClick={() => openEditForm(certificate)}
                              aria-label={`Edit ${certificate.title}`}
                              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium hover:bg-slate-50"
                            >
                              <Pencil size={15} />
                              Edit
                            </button>

                            <button
                              onClick={() => handleDelete(certificate.id)}
                              aria-label={`Delete ${certificate.title}`}
                              className="inline-flex items-center gap-2 rounded-lg border border-red-100 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                            >
                              <Trash2 size={15} />
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="mt-12 border-t border-slate-200 py-6 text-center text-sm text-slate-400">
          CollegeTrack · Centralized Student Activity Records
        </footer>
      </main>

      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="certificate-form-title"
            className="my-6 w-full max-w-2xl rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h2
                  id="certificate-form-title"
                  className="text-xl font-bold text-slate-900"
                >
                  {editingId !== null
                    ? "Edit Certificate"
                    : "Add New Certificate"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the certificate details below.
                </p>
              </div>

              <button
                onClick={closeForm}
                aria-label="Close form"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              <div>
                <label
                  htmlFor="certificate-title"
                  className="mb-2 block text-sm font-medium"
                >
                  Certificate Title *
                </label>
                <input
                  id="certificate-title"
                  name="title"
                  required
                  maxLength={150}
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Java Programming Certification"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label
                  htmlFor="certificate-issuer"
                  className="mb-2 block text-sm font-medium"
                >
                  Issuing Organization *
                </label>
                <input
                  id="certificate-issuer"
                  name="issuer"
                  required
                  maxLength={150}
                  value={form.issuer}
                  onChange={handleChange}
                  placeholder="Organization or institution name"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="certificate-category"
                    className="mb-2 block text-sm font-medium"
                  >
                    Category *
                  </label>
                  <select
                    id="certificate-category"
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-400"
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="certificate-date"
                    className="mb-2 block text-sm font-medium"
                  >
                    Issue Date *
                  </label>
                  <input
                    id="certificate-date"
                    name="issueDate"
                    type="date"
                    required
                    value={form.issueDate}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-400"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="certificate-credential-id"
                  className="mb-2 block text-sm font-medium"
                >
                  Credential ID
                </label>
                <input
                  id="certificate-credential-id"
                  name="credentialId"
                  maxLength={100}
                  value={form.credentialId}
                  onChange={handleChange}
                  placeholder="Optional certificate ID"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-400"
                />
              </div>

              <div>
                <label
                  htmlFor="certificate-verification-url"
                  className="mb-2 block text-sm font-medium"
                >
                  Verification URL
                </label>
                <div className="relative">
                  <LinkIcon
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="certificate-verification-url"
                    name="verificationUrl"
                    type="url"
                    value={form.verificationUrl}
                    onChange={handleChange}
                    placeholder="https://example.com/verify"
                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 outline-none focus:border-indigo-400"
                  />
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Enter the official verification link if available.
                </p>
              </div>

              <div>
                <label
                  htmlFor="certificate-description"
                  className="mb-2 block text-sm font-medium"
                >
                  Description
                </label>
                <textarea
                  id="certificate-description"
                  name="description"
                  rows={3}
                  maxLength={1000}
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe the achievement or skills demonstrated..."
                  className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-400"
                />
                <p className="mt-1 text-right text-xs text-slate-400">
                  {form.description.length}/1000
                </p>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-5 py-3 font-medium hover:bg-slate-50 disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  <Save size={17} />
                  {saving
                    ? "Saving..."
                    : editingId !== null
                    ? "Save Changes"
                    : "Add Certificate"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}