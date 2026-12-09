import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  FileText,
  Trophy,
  Video,
} from "lucide-react";
import api from "../lib/api";
import useApi from "../lib/useApi";
import { formatDate, formatPackage, relativeDeadline } from "../lib/format";
import {
  Badge,
  Button,
  Card,
  CardHeader,
  EligibilityBadge,
  EmptyState,
  ErrorState,
  PageHeader,
  ProgressBar,
  Skeleton,
  StatCard,
  StatusBadge,
  TableWrap,
  Td,
  Th,
} from "../components/ui";

export default function StudentDashboard() {
  const { data, loading, error, refetch } = useApi(() =>
    Promise.all([
      api.get("/analytics/student"),
      api.get("/students/me").catch(() => ({ data: { data: null } })),
    ]).then(([overview, profile]) => ({
      data: {
        ...overview.data.data,
        ...(profile.data?.data ? { profile: profile.data.data } : {}),
      },
    }))
  );

  if (loading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-44 rounded-2xl" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-28 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    );
  }
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!data?.stats) return <ErrorState error={{ message: "Dashboard data is unavailable." }} onRetry={refetch} />;

  const stats = data.stats;
  const profile = data.profile || data.student || {};
  const placement = data.placement || null;
  const recommendedJobs = data.recommended_jobs || [];
  const applications = data.recent_applications || [];
  const applicationsByStatus = data.applications_by_status || [];
  const profileCompletion = profile.profile_completion ?? profile.profile_completeness ?? 0;
  const profileChecks = [
    { label: "Academic details", done: Boolean(profile.department && profile.cgpa > 0) },
    { label: "Resume uploaded", done: Boolean(profile.has_resume || profile.resume_url) },
    { label: "Skills added", done: profile.skills?.length > 0 },
    { label: "Contact details", done: Boolean(profile.phone) },
    { label: "Short bio", done: Boolean(profile.bio) },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Your placement season"
        title="Your placement journey"
        description="Track applications, discover roles you're eligible for, and keep your profile nomination-ready."
        actions={
          <Link to="/jobs">
            <Button icon={BriefcaseBusiness} iconRight={ArrowRight}>
              Browse opportunities
            </Button>
          </Link>
        }
      />

      {placement && (
        <div className="relative overflow-hidden rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/15 via-[#11141c] to-[#11141c] p-5 shadow-card">
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/30">
              <Trophy size={22} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold text-emerald-300">
                Offer confirmed
              </p>
              <h2 className="mt-0.5 font-display text-lg font-bold text-slate-900">
                {placement.role_title} at {placement.company?.name}
              </h2>
              <p className="mt-0.5 text-[12.5px] text-slate-400">
                {formatPackage(placement.package_lpa)} · {placement.location || "Location shared by recruiter"} · Offer date{" "}
                {formatDate(placement.offer_date)}
              </p>
            </div>
            <Link
              to="/placements"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-[12.5px] font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
            >
              View result <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Eligible opportunities"
          value={stats.eligible_jobs ?? stats.eligible_jobs_count ?? 0}
          helper={`${stats.open_jobs ?? recommendedJobs.length} open roles on campus`}
          icon={CheckCircle2}
        />
        <StatCard
          label="Applications"
          value={stats.applications ?? stats.applied_count ?? applications.length}
          helper={`${stats.in_progress ?? 0} still in progress`}
          icon={ClipboardList}
        />
        <StatCard
          label="Interviews & shortlists"
          value={stats.interviews ?? stats.interviews_count ?? 0}
          helper="Active conversations with recruiters"
          icon={Video}
        />
        <StatCard
          label="Offers"
          value={stats.offers ?? stats.offers_count ?? 0}
          helper={(stats.offers ?? stats.offers_count) ? "Congratulations on the offer!" : "Your first offer is ahead"}
          icon={Trophy}
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-12">
        <Card className="xl:col-span-8" padded={false}>
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5">
            <CardHeader
              title="Recommended for you"
              description="Open roles matched to your academic profile"
            />
            <Link
              to="/jobs"
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-brand-600 hover:text-brand-700"
            >
              All opportunities <ArrowRight size={13} />
            </Link>
          </div>
          {recommendedJobs.length === 0 ? (
            <EmptyState
              icon={BriefcaseBusiness}
              title="No eligible roles right now"
              description="New opportunities are posted regularly. Check the eligibility page to see exactly what's missing."
              action={
                <Link to="/eligibility">
                  <Button size="sm" variant="secondary">
                    Check eligibility
                  </Button>
                </Link>
              }
            />
          ) : (
            <div className="mt-4 space-y-3 px-5 pb-5">
              {recommendedJobs.slice(0, 3).map((job) => (
                <Link
                  key={job.id}
                  to={`/jobs?job=${job.id}`}
                  className="group flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-3.5 transition hover:border-brand-500/40 hover:bg-white/[0.05]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-700">
                    <Building2 size={18} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-[13.5px] font-semibold text-slate-900">{job.title}</p>
                      <Badge tone="brand">{job.job_type}</Badge>
                    </div>
                    <p className="mt-0.5 truncate text-[11.5px] text-slate-500">
                      {typeof job.company === "object" ? job.company?.name : job.company} · {job.location} · {formatPackage(job.package_lpa)}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="hidden text-right sm:block">
                      <p className="text-[11px] font-medium text-slate-500">{relativeDeadline(job.deadline)}</p>
                      <p className="text-[10.5px] text-slate-400">Apply by {formatDate(job.deadline)}</p>
                    </div>
                    <EligibilityBadge eligible={job.eligibility_result ? job.eligibility_result.eligible : true} />
                    <ArrowRight
                      size={15}
                      className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-brand-400"
                    />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card className="xl:col-span-4">
          <CardHeader title="Profile strength" description="Complete profiles get noticed faster" />
          <div className="mt-4 flex items-center gap-4">
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
              <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
                <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
                <circle
                  cx="40"
                  cy="40"
                  r="34"
                  fill="none"
                  stroke="#f0a030"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${(profileCompletion / 100) * 213.6} 213.6`}
                />
              </svg>
              <span className="absolute font-display text-lg font-bold text-slate-900">
                {profileCompletion}%
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-[12.5px] font-semibold text-slate-800">
                {profileCompletion >= 80 ? "Nomination ready" : "A few steps to go"}
              </p>
              <p className="mt-0.5 text-[11.5px] leading-relaxed text-slate-500">
                {profile.has_resume
                  ? "Your resume is visible to recruiters reviewing applications."
                  : "Upload a resume so recruiters can assess your application."}
              </p>
            </div>
          </div>
          <div className="mt-4 space-y-2">
            {profileChecks.map((check) => (
              <div key={check.label} className="flex items-center gap-2 text-[12px]">
                <CheckCircle2
                  size={14}
                  className={check.done ? "text-emerald-400" : "text-slate-600"}
                />
                <span className={check.done ? "text-slate-300" : "text-slate-500"}>{check.label}</span>
              </div>
            ))}
          </div>
          <Link to="/profile" className="mt-4 block">
            <Button variant="secondary" size="sm" className="w-full" icon={FileText}>
              Update profile
            </Button>
          </Link>
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-12">
        <Card className="xl:col-span-8" padded={false}>
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5">
            <CardHeader title="Recent applications" description="Your latest submissions and their progress" />
            <Link
              to="/applications"
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-brand-600 hover:text-brand-700"
            >
              Track all <ArrowRight size={13} />
            </Link>
          </div>
          {applications.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="No applications yet"
              description="Browse eligible opportunities and submit your first application."
              action={
                <Link to="/jobs">
                  <Button size="sm">Find opportunities</Button>
                </Link>
              }
            />
          ) : (
            <div className="mt-4">
              <TableWrap>
                <thead>
                  <tr>
                    <Th>Role</Th>
                    <Th>Company</Th>
                    <Th>Applied</Th>
                    <Th>Status</Th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applications.map((application) => {
                    const jobTitle = application.job?.title || application.role_title || "Campus Role";
                    const packageLpa = application.job?.package_lpa ?? application.package_lpa;
                    const location = application.job?.location || application.location;
                    const subtext = [packageLpa ? formatPackage(packageLpa) : null, location]
                      .filter(Boolean)
                      .join(" · ");
                    const companyName =
                      (typeof application.company === "object"
                        ? application.company?.name
                        : application.company) || "Recruiter";

                    return (
                      <tr key={application.id} className="transition hover:bg-slate-50/70">
                        <Td>
                          <p className="text-[12.5px] font-semibold text-slate-800">{jobTitle}</p>
                          {subtext && (
                            <p className="text-[11px] text-slate-500">
                              {subtext}
                            </p>
                          )}
                        </Td>
                        <Td className="text-[12.5px]">{companyName}</Td>
                        <Td className="text-[12px]">{formatDate(application.applied_at || application.applied_date)}</Td>
                        <Td>
                          <StatusBadge status={application.status} />
                        </Td>
                      </tr>
                    );
                  })}
                </tbody>
              </TableWrap>
            </div>
          )}
        </Card>

        <Card className="xl:col-span-4">
          <CardHeader title="Application mix" description="Where you stand this season" />
          <div className="mt-4 space-y-3">
            {applicationsByStatus.map((item) => {
              const total = applications.length || 1;
              return (
                <div key={item.status}>
                  <div className="mb-1 flex items-center justify-between text-[11.5px]">
                    <span className="font-medium text-slate-600">{item.status}</span>
                    <span className="font-semibold text-slate-800">{item.count}</span>
                  </div>
                  <ProgressBar
                    value={(item.count / total) * 100}
                    tone={
                      item.status === "Selected"
                        ? "bg-emerald-500"
                        : item.status === "Rejected"
                        ? "bg-rose-400"
                        : "bg-brand-500"
                    }
                    height="h-1.5"
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            <div className="flex items-center gap-2 text-[12px] font-semibold text-slate-700">
              <CalendarClock size={15} className="text-brand-600" />
              Keep deadlines in view
            </div>
            <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500">
              Applications close automatically at 11:59 PM on the listed deadline. Check each
              role&apos;s eligibility reasons before applying.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
