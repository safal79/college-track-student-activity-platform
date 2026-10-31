import {
  GraduationCap,
  BookOpen,
  Trophy,
  FileCheck,
  Users,
  ArrowRight,
  Menu,
  X,
  ShieldCheck,
  ChartColumnIncreasing,
  Sparkles,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";

import { useState } from "react";
import { Link } from "react-router-dom";

const features = [
  {
    icon: BookOpen,
    title: "Academic Records",
    description:
      "Maintain a centralized record of academic achievements, participation, and student progress.",
    color: "blue",
  },
  {
    icon: Users,
    title: "Activity Management",
    description:
      "Record workshops, sports, cultural events, competitions, and extracurricular activities.",
    color: "purple",
  },
  {
    icon: Trophy,
    title: "Student Achievements",
    description:
      "Showcase awards, accomplishments, and milestones throughout your college journey.",
    color: "amber",
  },
  {
    icon: FileCheck,
    title: "Verified Certificates",
    description:
      "Organize supporting certificates and track faculty verification of submitted records.",
    color: "green",
  },
  {
    icon: ShieldCheck,
    title: "Reliable Verification",
    description:
      "Help faculty review student submissions and maintain trustworthy activity records.",
    color: "rose",
  },
  {
    icon: ChartColumnIncreasing,
    title: "Reports & Analytics",
    description:
      "Generate structured reports to understand student participation and achievements.",
    color: "indigo",
  },
];

const activities = [
  {
    title: "National Hackathon",
    category: "Technical",
    date: "12 Sep 2026",
    status: "Verified",
    icon: Sparkles,
  },
  {
    title: "Blood Donation Camp",
    category: "Social Service",
    date: "08 Sep 2026",
    status: "Pending",
    icon: Users,
  },
  {
    title: "College Fest",
    category: "Cultural",
    date: "02 Sep 2026",
    status: "Verified",
    icon: Trophy,
  },
];

function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen overflow-hidden bg-white text-slate-900">
      {/* ================= NAVBAR ================= */}
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Link
            to="/"
            className="flex items-center gap-2.5"
            aria-label="CollegeTrack home"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-200">
              <GraduationCap size={29} />
            </div>

            <div>
              <span className="text-xl font-extrabold tracking-tight">
                College<span className="text-blue-600">Track</span>
              </span>
              <p className="text-[10px] font-medium uppercase tracking-widest text-slate-500">
                Student Activity Platform
              </p>
            </div>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <a
              href="#home"
              className="text-sm font-medium text-slate-700 transition hover:text-blue-600"
            >
              Home
            </a>
            <a
              href="#about"
              className="text-sm font-medium text-slate-700 transition hover:text-blue-600"
            >
              About
            </a>
            <a
              href="#features"
              className="text-sm font-medium text-slate-700 transition hover:text-blue-600"
            >
              Features
            </a>
            <a
              href="#contact"
              className="text-sm font-medium text-slate-700 transition hover:text-blue-600"
            >
              Contact
            </a>
          </div>

          <div className="hidden items-center gap-3 sm:flex">
            <Link
              to="/login"
              className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-600 hover:text-blue-600"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-200 transition hover:bg-blue-700"
            >
              Get Started
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg border border-slate-200 p-2 md:hidden"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </nav>

        {menuOpen && (
          <div className="border-t border-slate-200 bg-white px-5 py-5 md:hidden">
            <div className="mx-auto flex max-w-7xl flex-col gap-4">
              <a
                href="#home"
                onClick={() => setMenuOpen(false)}
                className="py-1 text-sm font-medium"
              >
                Home
              </a>
              <a
                href="#about"
                onClick={() => setMenuOpen(false)}
                className="py-1 text-sm font-medium"
              >
                About
              </a>
              <a
                href="#features"
                onClick={() => setMenuOpen(false)}
                className="py-1 text-sm font-medium"
              >
                Features
              </a>
              <a
                href="#contact"
                onClick={() => setMenuOpen(false)}
                className="py-1 text-sm font-medium"
              >
                Contact
              </a>

              <Link
                to="/login"
                className="rounded-lg border border-blue-600 py-3 text-center font-semibold text-blue-600"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="rounded-lg bg-blue-600 py-3 text-center font-semibold text-white"
              >
                Create Account
              </Link>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* ================= HERO SECTION ================= */}
        <section
          id="home"
          className="relative bg-gradient-to-br from-blue-50 via-white to-indigo-50"
        >
          <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-200/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-0 h-72 w-72 rounded-full bg-indigo-200/30 blur-3xl" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-2 lg:gap-12 lg:py-24">
            {/* Hero text */}
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-green-500" />
                <span className="text-xs font-semibold text-slate-700 sm:text-sm">
                  One platform. Every achievement.
                </span>
              </div>

              <h1 className="mt-7 text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                Track.
                <br />
                <span className="text-blue-600">Achieve.</span>
                <br />
                Grow.
              </h1>

              <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
                A centralized digital platform to record, manage, verify,
                and celebrate student academic and extracurricular
                achievements in higher education institutions.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-4 font-bold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-0.5 hover:bg-blue-700"
                >
                  Get Started
                  <ArrowRight size={19} />
                </Link>

                <a
                  href="#about"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-7 py-4 font-bold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50"
                >
                  Explore Platform
                  <ChevronRight size={19} />
                </a>
              </div>

              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-600">
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-green-600" />
                  Centralized Records
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-green-600" />
                  Faculty Verification
                </span>
              </div>

              <div className="mt-10 flex items-center gap-4 border-t border-slate-200 pt-7">
                <div className="flex -space-x-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-blue-100 text-xs font-bold text-blue-700">
                    S
                  </div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-purple-100 text-xs font-bold text-purple-700">
                    F
                  </div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-amber-100 text-xs font-bold text-amber-700">
                    A
                  </div>
                </div>

                <div>
                  <p className="text-sm font-bold text-slate-800">
                    Designed for campus communities
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Students, faculty, and administrators
                  </p>
                </div>
              </div>
            </div>

            {/* Dashboard preview */}
            <div className="relative mx-auto w-full max-w-xl">
              <div className="absolute -right-4 -top-5 h-24 w-24 rounded-3xl bg-blue-200/60 blur-xl" />
              <div className="absolute -bottom-5 -left-4 h-24 w-24 rounded-3xl bg-purple-200/60 blur-xl" />

              <div className="relative rounded-3xl border border-slate-200 bg-white p-4 shadow-2xl shadow-blue-100 sm:p-6">
                {/* Dashboard heading */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
                      <GraduationCap size={26} />
                    </div>
                    <div>
                      <h2 className="font-bold text-slate-900">
                        Student Dashboard
                      </h2>
                      <p className="text-xs text-slate-500">
                        Your achievement overview
                      </p>
                    </div>
                  </div>

                  <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                    Demo Preview
                  </span>
                </div>

                {/* Stats */}
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <StatCard
                    icon={BookOpen}
                    label="Activities"
                    value="12"
                    color="blue"
                  />
                  <StatCard
                    icon={Trophy}
                    label="Awards"
                    value="05"
                    color="amber"
                  />
                  <StatCard
                    icon={FileCheck}
                    label="Verified"
                    value="10"
                    color="green"
                  />
                  <StatCard
                    icon={Users}
                    label="Pending"
                    value="02"
                    color="purple"
                  />
                </div>

                {/* Activity list */}
                <div className="mt-7">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-slate-800">
                      Recent Activities
                    </h3>
                    <span className="text-xs font-semibold text-blue-600">
                      Sample data
                    </span>
                  </div>

                  <div className="mt-3 space-y-3">
                    {activities.map((activity) => {
                      const Icon = activity.icon;

                      return (
                        <div
                          key={activity.title}
                          className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:bg-slate-50"
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <Icon size={20} />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-slate-800">
                              {activity.title}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {activity.category} · {activity.date}
                            </p>
                          </div>

                          <span
                            className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                              activity.status === "Verified"
                                ? "bg-green-50 text-green-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {activity.status}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Progress */}
                <div className="mt-6 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 p-5 text-white">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-blue-100">
                        Keep building your journey
                      </p>
                      <p className="mt-1 text-lg font-bold">
                        Every activity counts!
                      </p>
                    </div>

                    <div className="rounded-xl bg-white/15 p-3">
                      <Trophy size={27} />
                    </div>
                  </div>

                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/20">
                    <div className="h-full w-3/4 rounded-full bg-white" />
                  </div>

                  <p className="mt-2 text-xs text-blue-100">
                    Illustrative progress indicator
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= TRUST STRIP ================= */}
        <section className="border-y border-slate-100 bg-white">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-5 px-5 py-8 sm:px-8 md:grid-cols-4">
            <TrustItem
              icon={BookOpen}
              title="Academic Records"
              subtitle="Organized information"
            />
            <TrustItem
              icon={Trophy}
              title="Achievements"
              subtitle="Celebrate progress"
            />
            <TrustItem
              icon={ShieldCheck}
              title="Verification"
              subtitle="Faculty review"
            />
            <TrustItem
              icon={ChartColumnIncreasing}
              title="Reporting"
              subtitle="Clear summaries"
            />
          </div>
        </section>

        {/* ================= ABOUT ================= */}
        <section id="about" className="scroll-mt-24 px-5 py-20 sm:px-8 lg:py-24">
          <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
            <div>
              <span className="text-sm font-bold uppercase tracking-widest text-blue-600">
                About CollegeTrack
              </span>

              <h2 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
                Beyond marks, capture the
                <span className="text-blue-600"> complete student journey.</span>
              </h2>

              <p className="mt-6 leading-8 text-slate-600">
                Higher education is about more than classroom learning.
                Students participate in workshops, competitions, social
                service, sports, technical events, and cultural programs.
                CollegeTrack provides a single platform to maintain these
                records in a structured and accessible format.
              </p>

              <p className="mt-4 leading-8 text-slate-600">
                The proposed platform helps reduce scattered records,
                simplifies faculty verification, and supports institutions
                in preparing comprehensive student activity reports.
              </p>

              <div className="mt-7 space-y-4">
                {[
                  "One organized student activity record",
                  "Structured submission and verification workflow",
                  "Convenient achievement reporting",
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <CheckCircle2
                      size={21}
                      className="mt-0.5 shrink-0 text-green-600"
                    />
                    <span className="text-sm font-medium text-slate-700">
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-50 p-6 sm:p-9">
              <div className="rounded-2xl bg-white p-6 shadow-lg shadow-blue-100">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white">
                    <GraduationCap size={32} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">One Central Platform</h3>
                    <p className="mt-1 text-sm text-slate-500">
                      A structured student activity record
                    </p>
                  </div>
                </div>

                <div className="mt-7 space-y-3">
                  {[
                    {
                      label: "Academic participation",
                      icon: BookOpen,
                    },
                    {
                      label: "Extracurricular activities",
                      icon: Users,
                    },
                    {
                      label: "Awards and achievements",
                      icon: Trophy,
                    },
                    {
                      label: "Certificates and verification",
                      icon: FileCheck,
                    },
                  ].map((item) => {
                    const Icon = item.icon;

                    return (
                      <div
                        key={item.label}
                        className="flex items-center gap-3 rounded-xl border border-slate-100 p-4"
                      >
                        <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                          <Icon size={20} />
                        </div>
                        <span className="text-sm font-semibold text-slate-700">
                          {item.label}
                        </span>
                        <CheckCircle2
                          size={18}
                          className="ml-auto text-green-600"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= FEATURES ================= */}
        <section
          id="features"
          className="scroll-mt-24 bg-slate-50 px-5 py-20 sm:px-8 lg:py-24"
        >
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center">
              <span className="text-sm font-bold uppercase tracking-widest text-blue-600">
                Platform Features
              </span>

              <h2 className="mt-4 text-3xl font-extrabold sm:text-4xl">
                Everything important, in one place
              </h2>

              <p className="mt-5 leading-7 text-slate-600">
                A proposed digital solution for students, faculty, and
                administrators to organize activity records and achievements.
              </p>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => {
                const Icon = feature.icon;

                const colorClasses = {
                  blue: "bg-blue-100 text-blue-600",
                  purple: "bg-purple-100 text-purple-600",
                  amber: "bg-amber-100 text-amber-600",
                  green: "bg-green-100 text-green-600",
                  rose: "bg-rose-100 text-rose-600",
                  indigo: "bg-indigo-100 text-indigo-600",
                };

                return (
                  <article
                    key={feature.title}
                    className="group rounded-2xl border border-slate-200 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-100/50"
                  >
                    <div
                      className={`inline-flex rounded-2xl p-4 ${colorClasses[feature.color]}`}
                    >
                      <Icon size={27} />
                    </div>

                    <h3 className="mt-6 text-xl font-bold">
                      {feature.title}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-slate-600">
                      {feature.description}
                    </p>

                    <div className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-blue-600">
                      Platform capability
                      <ArrowRight
                        size={16}
                        className="transition group-hover:translate-x-1"
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================= HOW IT WORKS ================= */}
        <section className="px-5 py-20 sm:px-8 lg:py-24">
          <div className="mx-auto max-w-7xl">
            <div className="text-center">
              <span className="text-sm font-bold uppercase tracking-widest text-blue-600">
                How It Works
              </span>
              <h2 className="mt-4 text-3xl font-extrabold sm:text-4xl">
                A simple path from activity to achievement
              </h2>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {[
                {
                  number: "01",
                  title: "Record",
                  description:
                    "Students submit activity details and supporting evidence.",
                  icon: BookOpen,
                },
                {
                  number: "02",
                  title: "Verify",
                  description:
                    "Authorized faculty members review submissions and documents.",
                  icon: ShieldCheck,
                },
                {
                  number: "03",
                  title: "Report",
                  description:
                    "Approved records can contribute to student summaries and reports.",
                  icon: ChartColumnIncreasing,
                },
              ].map((step) => {
                const Icon = step.icon;

                return (
                  <article
                    key={step.number}
                    className="rounded-2xl border border-slate-200 p-7 sm:p-8"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-4xl font-black text-blue-100">
                        {step.number}
                      </span>
                      <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                        <Icon size={26} />
                      </div>
                    </div>

                    <h3 className="mt-6 text-xl font-bold">{step.title}</h3>

                    <p className="mt-3 leading-7 text-slate-600">
                      {step.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================= CTA ================= */}
        <section id="contact" className="scroll-mt-24 px-5 pb-20 sm:px-8 lg:pb-24">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 px-6 py-14 text-center text-white sm:px-12 sm:py-16">
            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-indigo-300/20 blur-3xl" />

            <div className="relative mx-auto max-w-3xl">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
                <GraduationCap size={32} />
              </div>

              <h2 className="mt-6 text-3xl font-extrabold sm:text-4xl">
                Every student has a story worth recording.
              </h2>

              <p className="mx-auto mt-5 max-w-2xl leading-8 text-blue-100">
                Bring academic participation, extracurricular activities,
                and verified achievements together through a centralized
                student activity platform.
              </p>

              <Link
                to="/register"
                className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-7 py-4 font-bold text-blue-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50"
              >
                Get Started
                <ArrowRight size={19} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* ================= FOOTER ================= */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-8 sm:px-8 md:flex-row md:items-center md:justify-between">
          <Link to="/" className="flex items-center gap-2">
            <GraduationCap size={29} className="text-blue-600" />
            <span className="text-lg font-extrabold">
              College<span className="text-blue-600">Track</span>
            </span>
          </Link>

          <p className="text-sm text-slate-500">
            Centralized Digital Platform for Student Activity Records in HEIs
          </p>

          <p className="text-sm text-slate-500">
            © {new Date().getFullYear()} CollegeTrack
          </p>
        </div>
      </footer>
    </div>
  );
}

/* ================= REUSABLE COMPONENTS ================= */

function StatCard({ icon: Icon, label, value, color }) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    green: "bg-green-50 text-green-600",
    purple: "bg-purple-50 text-purple-600",
  };

  return (
    <div className="rounded-xl border border-slate-100 bg-white p-3">
      <div
        className={`inline-flex rounded-lg p-2 ${colors[color] || colors.blue}`}
      >
        <Icon size={19} />
      </div>

      <p className="mt-3 text-xl font-extrabold text-slate-900">{value}</p>
      <p className="mt-1 text-[11px] font-medium text-slate-500">{label}</p>
    </div>
  );
}

function TrustItem({ icon: Icon, title, subtitle }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
        <Icon size={23} />
      </div>

      <div>
        <p className="text-sm font-bold text-slate-800">{title}</p>
        <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
      </div>
    </div>
  );
}

export default Home;