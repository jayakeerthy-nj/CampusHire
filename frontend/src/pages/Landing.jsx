import { useEffect, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  Mail,
  Search,
} from "lucide-react";
import HeroScene, { SceneBoundary } from "../components/landing/HeroScene";
import { MonoText } from "../components/ui/MonoText";
import api from "../lib/api";
import { formatDate } from "../lib/format";
import { MOCK_OVERVIEW } from "../lib/mockData";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
};

const TIMELINE_STEPS = [
  {
    step: "Intro & verification",
    meta: "Day 1 · 15 minutes",
    desc: "The profile, your academic goals and the salary expectation, so nothing is a surprise later.",
    contact: "With Placement Cell",
    avatars: ["https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&q=80"],
  },
  {
    step: "Deterministic eligibility check",
    meta: "Day 2 · Automated",
    desc: "Pure rules engine checks CGPA, backlogs, branch, and graduation year against role criteria. No puzzles.",
    contact: "Evaluated by engine",
    avatars: ["https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&q=80"],
  },
  {
    step: "Interviews with recruiters",
    meta: "Days 4–10 · 3 rounds",
    desc: "Pair with future teammates on a real problem from their engineering backlog. Transparent recruiter notes.",
    contact: "With Kenji and Mei, engineering leads",
    avatars: [
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=80&q=80",
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80",
    ],
  },
  {
    step: "Trial day with the team & offer",
    meta: "Day 12 · Official offer",
    desc: "Selected candidates receive formal published record with company, role, package, and verified offer letter.",
    contact: "Signed by Placement Director",
    avatars: ["https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=80&q=80"],
  },
];

export default function Landing() {
  const [overview, setOverview] = useState(MOCK_OVERVIEW);
  const [filter, setFilter] = useState("All");
  const [locationFilter, setLocationFilter] = useState("All");
  const [expandedRole, setExpandedRole] = useState(1); // First role expanded by default as in Image 2

  useEffect(() => {
    let active = true;
    api
      .get("/public/overview")
      .then((response) => {
        if (!active || !response?.data?.data) return;
        setOverview(response.data.data);
      })
      .catch(() => {
        // Fallback already pre-set to MOCK_OVERVIEW
      });
    return () => {
      active = false;
    };
  }, []);

  const stats = overview?.stats || MOCK_OVERVIEW.stats;
  const roles = overview?.roles?.length ? overview.roles : MOCK_OVERVIEW.roles;

  const filters = useMemo(() => {
    const counts = {};
    roles.forEach((role) => {
      if (role.job_type) counts[role.job_type] = (counts[role.job_type] || 0) + 1;
    });
    return [
      { key: "All", label: `All ${roles.length}` },
      ...Object.entries(counts).map(([type, count]) => ({
        key: type,
        label: `${type} ${count}`,
      })),
    ];
  }, [roles]);

  const locations = useMemo(() => {
    const set = new Set();
    roles.forEach((role) => {
      if (role.location) set.add(role.location);
    });
    return Array.from(set).sort();
  }, [roles]);

  const visibleRoles = useMemo(() => {
    return roles.filter((role) => {
      const matchCat =
        filter === "All" ||
        role.job_type?.toLowerCase() === filter.toLowerCase();
      const matchLoc =
        locationFilter === "All" ||
        role.location?.toLowerCase().includes(locationFilter.toLowerCase());
      return matchCat && matchLoc;
    });
  }, [roles, filter, locationFilter]);

  return (
    <div className="min-h-screen bg-[#050507] text-slate-300 selection:bg-brand-500/25 selection:text-white">
      {/* Top Banner */}
      <div className="border-b border-white/5 bg-[#0a0a0e] px-4 py-2 text-center text-[12px] sm:text-[13px] text-[#a3a9b8]">
        <div className="mx-auto flex max-w-[1360px] items-center justify-center gap-2">
          <span>
            Campus placement drive 2026–27 · {stats.students_placed} students placed across{" "}
            {stats.live_roles} open campus roles
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-white">
            2026–27
          </span>
        </div>
      </div>

      {/* Navigation Header (Image 2 style) */}
      <header className="sticky top-0 z-40 border-b border-white/5 bg-[#050507]/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500">
              <GraduationCap size={18} strokeWidth={2.2} className="text-[#050507]" aria-hidden="true" />
            </span>
            <span className="font-display text-[16px] font-bold tracking-tight text-white">
              CampusHire
            </span>
          </Link>

          <nav className="hidden items-center gap-7 text-[14px] font-medium text-[#a3a9b8] md:flex">
            <a href="#roles" className="transition-colors hover:text-white">
              Open roles
            </a>
            <a href="#process" className="transition-colors hover:text-white">
              Hiring process
            </a>
            <a href="#tpo" className="transition-colors hover:text-white">
              Placement cell
            </a>
            <Link to="/login" className="transition-colors hover:text-white">
              Verification portal
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <a
              href="#roles"
              className="hidden lg:flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[12px] text-[#a3a9b8] transition hover:border-white/20 hover:text-white"
            >
              <Search size={13} />
              <span>Browse roles</span>
            </a>
            <Link
              to="/login"
              className="text-[14px] font-medium text-white/80 transition-colors hover:text-white px-2 py-1"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="inline-flex h-9 items-center justify-center rounded-full bg-white px-5 text-[13.5px] font-semibold text-[#050507] transition hover:bg-white/90 active:scale-[0.98]"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section with 3D Rolling Particle Waves (Image 1 style) */}
      <section className="relative flex min-h-[calc(100vh-4rem)] flex-col justify-between overflow-hidden bg-[#050507]">
        {/* 3D Particle Wave Canvas */}
        <div className="absolute inset-0 z-0">
          <SceneBoundary>
            <Canvas
              camera={{ position: [0, 2.6, 8.2], fov: 52 }}
              dpr={[1, 1.5]}
              gl={{ antialias: true, alpha: true }}
            >
              <HeroScene />
            </Canvas>
          </SceneBoundary>
        </div>

        {/* Ambient Dark Horizon Gradients */}
        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#050507] via-transparent to-transparent" />
        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-[#050507]/90 via-[#050507]/40 to-transparent" />

        {/* Hero Editorial Content (Image 1 style) */}
        <div className="relative z-20 mx-auto flex w-full max-w-[1360px] flex-1 flex-col justify-center px-4 pt-20 pb-28 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            animate="show"
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}
            className="max-w-2xl"
          >
            <motion.h1
              variants={fadeUp}
              className="font-display text-[52px] font-bold leading-[1.02] tracking-tight text-white sm:text-[72px] lg:text-[88px]"
            >
              Placements are <span className="text-brand-500">firing.</span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="mt-6 max-w-lg text-[16px] leading-relaxed text-[#d4d4d8] sm:text-[18px]"
            >
              {stats.live_roles} open campus opportunities and {stats.offers_signed} offers signed. Deterministic eligibility with 100% verified offer records.
            </motion.p>

            <motion.div
              variants={fadeUp}
              className="mt-9 flex flex-wrap items-center gap-5"
            >
              <Link
                to="/register"
                className="inline-flex h-12 items-center justify-center rounded-full bg-white px-7 text-[15px] font-semibold text-[#050507] transition hover:bg-white/90 active:scale-[0.98]"
              >
                Get started
              </Link>
              <a
                href="#roles"
                className="inline-flex items-center gap-1.5 text-[15px] font-medium text-white/80 transition hover:text-white"
              >
                Explore open roles <ArrowRight size={15} aria-hidden="true" />
              </a>
            </motion.div>
          </motion.div>
        </div>

        {/* Season Statistics Strip */}
        <div className="relative z-20 border-t border-white/5 bg-[#050507]/80 backdrop-blur-md">
          <div className="mx-auto grid max-w-[1360px] grid-cols-2 divide-x divide-white/5 sm:grid-cols-4">
            <div className="px-6 py-4">
              <MonoText className="text-[28px] font-semibold text-white">
                {stats.students_placed}
              </MonoText>
              <p className="mt-1 text-[11.5px] font-medium text-[#a3a9b8]">Students placed</p>
            </div>
            <div className="px-6 py-4">
              <MonoText className="text-[28px] font-semibold text-white">
                {stats.offers_signed}
              </MonoText>
              <p className="mt-1 text-[11.5px] font-medium text-[#a3a9b8]">Offers signed</p>
            </div>
            <div className="px-6 py-4">
              <MonoText className="text-[28px] font-semibold text-white">
                {stats.live_roles}
              </MonoText>
              <p className="mt-1 text-[11.5px] font-medium text-[#a3a9b8]">Live roles</p>
            </div>
            <div className="px-6 py-4">
              <MonoText className="text-[28px] font-semibold text-brand-400">
                {stats.applications}
              </MonoText>
              <p className="mt-1 text-[11.5px] font-medium text-[#a3a9b8]">Applications evaluated</p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Open Roles with Interactive Accordion Cards (Image 2 style) */}
      <section id="roles" className="border-t border-white/5 bg-[#050507] py-20 sm:py-24">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-[32px] font-bold tracking-tight text-white sm:text-[44px]">
              Build the teams campus recruiters dream of.
            </h2>
            <p className="mt-3 text-[15px] sm:text-[16px] text-[#a3a9b8]">
              {roles.length} live {roles.length === 1 ? "role" : "roles"} across engineering, product, and systems. Transparent packages and clear eligibility criteria.
            </p>
          </div>

          {/* Filter Pills & Location Dropdown */}
          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {filters.map((category) => {
                const active = filter === category.key;
                return (
                  <button
                    key={category.key}
                    type="button"
                    onClick={() => setFilter(category.key)}
                    className={`rounded-full px-4 py-2 text-[12.5px] font-medium transition ${
                      active
                        ? "bg-[#222226] text-white ring-1 ring-white/20"
                        : "bg-[#121214] text-[#a3a9b8] hover:bg-[#1a1a1e] hover:text-white"
                    }`}
                  >
                    {category.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <select
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="rounded-full border border-white/10 bg-[#121214] px-4 py-2 text-[12.5px] font-medium text-[#d4d4d8] outline-none hover:border-white/20"
              >
                <option value="All">All locations</option>
                {locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Accordion List Cards (Image 2 style) */}
          <div className="mt-6 space-y-3">
            {visibleRoles.map((role) => {
              const isExpanded = expandedRole === role.id;
              return (
                <div
                  key={role.id}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-[#121214] transition hover:border-white/20"
                >
                  {/* Collapsed Header Bar */}
                  <button
                    type="button"
                    onClick={() => setExpandedRole(isExpanded ? null : role.id)}
                    className="flex w-full items-center justify-between p-5 text-left sm:px-7 sm:py-6"
                  >
                    <div className="flex flex-1 flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
                      <h3 className="font-display text-[16px] sm:text-[17px] font-semibold text-white">
                        {role.title}
                      </h3>
                      <span className="text-[13px] text-[#a3a9b8]">
                        {role.company} · {role.job_type}
                      </span>
                    </div>

                    <div className="flex items-center gap-6 sm:gap-10">
                      <span className="hidden sm:inline-block text-[13px] text-[#a3a9b8]">
                        {role.location}
                      </span>
                      <MonoText className="text-[15px] sm:text-[16px] font-semibold text-white">
                        ₹{role.package_lpa} LPA
                      </MonoText>
                      <span className="text-[#a3a9b8]">
                        {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                      </span>
                    </div>
                  </button>

                  {/* Expanded Accordion Body */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                        className="border-t border-white/5 bg-[#0e0e11] px-5 py-6 sm:px-7"
                      >
                        <p className="max-w-3xl text-[14px] sm:text-[15px] leading-relaxed text-[#d4d4d8]">
                          {role.description}
                        </p>

                        <div className="mt-5 flex flex-wrap items-center gap-2">
                          <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11.5px] font-medium text-white/90">
                            Min CGPA: {role.min_cgpa}
                          </span>
                          <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11.5px] font-medium text-white/90">
                            Max backlogs: {role.max_backlogs}
                          </span>
                          <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11.5px] font-medium text-white/90">
                            Work mode: {role.work_mode || "Hybrid"}
                          </span>
                        </div>

                        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/5 pt-5">
                          <Link
                            to="/register"
                            className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-5 text-[13.5px] font-semibold text-[#050507] transition hover:bg-white/90 active:scale-[0.98]"
                          >
                            Apply for this role <ArrowRight size={14} />
                          </Link>
                          <span className="text-[12px] text-[#a3a9b8]">
                            {role.posted_at ? `Posted ${formatDate(role.posted_at)} · ` : ""}
                            Closes {formatDate(role.deadline)} · {role.openings} openings
                          </span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 3: Four Steps & Recruiter Contact Card (Image 3 style) */}
      <section id="process" className="border-t border-white/5 bg-[#050507] py-20 sm:py-24">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-[32px] font-bold tracking-tight text-white sm:text-[44px]">
              Four steps, and an answer on the record.
            </h2>
            <p className="mt-3 text-[15px] sm:text-[16px] text-[#a3a9b8]">
              You meet the people you would work with, with deterministic eligibility and zero spreadsheet chaos.
            </p>
          </div>

          <div className="mt-14 grid gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Timeline Steps (Image 3 left side) */}
            <div className="lg:col-span-7">
              <ol className="relative space-y-9">
                <span
                  aria-hidden="true"
                  className="absolute bottom-6 left-[7px] top-3 w-px bg-white/10"
                />
                {TIMELINE_STEPS.map((step) => (
                  <li key={step.step} className="relative flex gap-5">
                    <span className="relative z-10 mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-white ring-4 ring-[#050507]" />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-baseline gap-3">
                        <h3 className="font-display text-[17px] font-semibold text-white">
                          {step.step}
                        </h3>
                        <span className="text-[12.5px] font-medium text-[#a3a9b8]">
                          {step.meta}
                        </span>
                      </div>
                      <p className="mt-2 text-[14px] leading-relaxed text-[#d4d4d8]">
                        {step.desc}
                      </p>
                      <div className="mt-3 flex items-center gap-2">
                        <div className="flex -space-x-1.5 overflow-hidden">
                          {step.avatars.map((src, i) => (
                            <img
                              key={i}
                              src={src}
                              alt=""
                              className="inline-block h-5 w-5 rounded-full ring-2 ring-[#050507] object-cover"
                            />
                          ))}
                        </div>
                        <span className="text-[12px] text-[#a3a9b8]">{step.contact}</span>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            {/* Framed Contact Card (Image 3 right side) */}
            <div id="tpo" className="lg:col-span-5">
              <div className="rounded-2xl border border-white/10 bg-[#121214] p-6 sm:p-7 shadow-2xl">
                {/* Photo matching Image 3 */}
                <div className="overflow-hidden rounded-xl bg-slate-800">
                  <img
                    src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=700&q=85"
                    alt="Dr. Priya Raman"
                    className="h-64 w-full object-cover object-top"
                  />
                </div>

                <div className="mt-6">
                  <h3 className="font-display text-[20px] font-semibold text-white">
                    Dr. Priya Raman
                  </h3>
                  <p className="mt-0.5 text-[12.5px] font-medium text-[#a3a9b8]">
                    Head of Training &amp; Placements, your point of contact
                  </p>

                  <p className="mt-4 text-[13.5px] leading-relaxed text-[#d4d4d8]">
                    &ldquo;I review every placement record myself and guarantee deterministic criteria are met. Zero backroom negotiations, 100% transparent outcomes.&rdquo;
                  </p>

                  <div className="mt-6">
                    <a
                      href="mailto:tpo@campushire.edu"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/10 bg-[#18181c] py-3 text-[13px] font-medium text-white transition hover:bg-white/10"
                    >
                      <Mail size={14} className="text-[#a3a9b8]" />
                      <span>tpo@campushire.edu</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-10">
        <div className="mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-4 px-4 text-[12.5px] text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-brand-500">
              <GraduationCap size={14} strokeWidth={2.2} className="text-[#050507]" aria-hidden="true" />
            </span>
            <span className="font-medium text-slate-300">CampusHire · Placement Workspace</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#roles" className="transition-colors hover:text-white">
              Open roles
            </a>
            <Link to="/login" className="transition-colors hover:text-white">
              Sign in
            </Link>
            <Link to="/register" className="transition-colors hover:text-white">
              Create account
            </Link>
            <span>Academic Season 2026–27</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
