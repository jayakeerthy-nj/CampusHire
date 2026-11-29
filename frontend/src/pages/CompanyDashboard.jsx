import { Link, useNavigate } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  CalendarClock,
  ClipboardList,
  MapPin,
  Plus,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import api from "../lib/api";
import useApi from "../lib/useApi";
import { useAuth } from "../context/AuthContext";
import { formatDate, formatPackage } from "../lib/format";
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  ErrorState,
  JobStatusBadge,
  PageHeader,
  Skeleton,
  StatCard,
  StatusBadge,
  TableWrap,
  Td,
  Th,
} from "../components/ui";
import { STATUS_COLORS, tooltipStyle } from "../components/charts/ChartTheme";

export default function CompanyDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, loading, error, refetch } = useApi(() => api.get("/analytics/company"));
  const company = user?.profile;

  if (loading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-14 w-96" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-32 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    );
  }
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!data?.stats) return <ErrorState error={{ message: "Dashboard data is unavailable." }} onRetry={refetch} />;

  const stats = data.stats;
  const companyProfile = company || data.company || {};
  const funnel = data.funnel || [];
  const applications = data.recent_applications || data.recent_applicants || [];
  const jobs = data.jobs || [];
  const funnelData = funnel.filter((item) => item.count > 0);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Recruiter workspace"
        title={`Hiring at ${companyProfile?.name || "your company"}`}
        description="Manage campus opportunities, review applicants and track your offer pipeline."
        actions={
          <>
            <Link to="/applications">
              <Button variant="secondary" icon={ClipboardList}>
                Review applicants
              </Button>
            </Link>
            <Button icon={Plus} onClick={() => navigate("/jobs?create=1")}>
              Post opportunity
            </Button>
          </>
        }
      />

      <div className="grid gap-5 xl:grid-cols-12">
        <Card className="relative overflow-hidden xl:col-span-8" padded={false}>
          <div className="relative z-10 flex flex-wrap items-start justify-between gap-5 p-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                {companyProfile?.recruitment_status || "Actively Hiring"}
              </span>
              <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-white">
                {companyProfile?.name}
              </h2>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <Building2 size={13} /> {companyProfile?.industry}
                </span>
                {companyProfile?.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin size={13} /> {companyProfile.location}
                  </span>
                )}
              </p>
            </div>
            <Link
              to="/company-profile"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100/10 px-3.5 py-2 text-[12px] font-semibold text-white backdrop-blur transition hover:bg-slate-100/20"
            >
              Company profile <ArrowUpRight size={14} />
            </Link>
          </div>
          <div className="relative z-10 grid grid-cols-2 gap-px border-t border-slate-100/10 bg-slate-100/5 sm:grid-cols-4">
            {[
              { label: "Open roles", value: stats.open_jobs },
              { label: "Applications", value: stats.total_applications },
              { label: "Interviews", value: stats.interviews },
              { label: "Offers", value: stats.offers },
            ].map((item) => (
              <div key={item.label} className="px-5 py-3.5">
                <p className="font-display text-lg font-bold text-white">{item.value}</p>
                <p className="text-[10.5px] font-medium text-slate-400">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="xl:col-span-4">
          <CardHeader title="Campus snapshot" description="Your recruitment performance" />
          <div className="mt-4 space-y-3.5">
            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-3">
              <span className="inline-flex items-center gap-2 text-[12px] font-medium text-slate-600">
                <BriefcaseBusiness size={15} className="text-brand-600" /> Total opportunities
              </span>
              <span className="font-display text-base font-bold text-slate-900">{stats.total_jobs}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-3">
              <span className="inline-flex items-center gap-2 text-[12px] font-medium text-slate-600">
                <UserCheck size={15} className="text-emerald-600" /> Shortlisted
              </span>
              <span className="font-display text-base font-bold text-slate-900">{stats.shortlisted}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-3">
              <span className="inline-flex items-center gap-2 text-[12px] font-medium text-slate-600">
                <TrendingUp size={15} className="text-amber-600" /> Avg package offered
              </span>
              <span className="font-display text-base font-bold text-slate-900">
                {formatPackage(stats.average_package)}
              </span>
            </div>
            <div className="rounded-xl border border-brand-500/25 bg-brand-500/10 p-3.5">
              <p className="flex items-center gap-1.5 text-[12px] font-semibold text-brand-300">
                <CalendarClock size={14} /> Keep your pipeline moving
              </p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-slate-400">
                Update candidate statuses after each round so the placement cell can publish
                accurate results.
              </p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Open opportunities"
          value={stats.open_jobs}
          helper={`${stats.total_jobs} total posted`}
          icon={BriefcaseBusiness}
        />
        <StatCard
          label="Total applicants"
          value={stats.total_applications}
          helper="Across every role"
          icon={Users}
        />
        <StatCard
          label="In interview"
          value={stats.interviews}
          helper="Candidates in active rounds"
          icon={CalendarClock}
        />
        <StatCard
          label="Offers extended"
          value={stats.offers}
          helper={stats.offers ? "Selected candidates published" : "No selections yet"}
          icon={UserCheck}
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-12">
        <Card className="xl:col-span-7" padded={false}>
          <div className="px-5 pt-5">
            <CardHeader
              title="Recruitment funnel"
              description="Candidate distribution across stages"
            />
          </div>
          {funnelData.length === 0 ? (
            <EmptyState
              title="Your funnel is empty"
              description="Applications will appear here as students apply to your opportunities."
            />
          ) : (
            <div className="h-[280px] px-2 pb-3 pt-5">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={funnelData} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="4 4" stroke="rgba(255,255,255,0.08)" vertical={false} />
                  <XAxis
                    dataKey="status"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 10.5, fill: "#94a3b8" }}
                    interval={0}
                    dy={6}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11, fill: "#94a3b8" }}
                    width={26}
                  />
                  <Tooltip {...tooltipStyle} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
                  <Bar dataKey="count" name="Candidates" radius={[6, 6, 0, 0]} maxBarSize={46}>
                    {funnelData.map((entry) => (
                      <Cell key={entry.status} fill={STATUS_COLORS[entry.status] || "#94a3b8"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card className="xl:col-span-5" padded={false}>
          <div className="flex items-center justify-between px-5 pt-5">
            <CardHeader title="Your opportunities" description="Active campus roles" />
            <Link
              to="/jobs"
              className="text-[12px] font-semibold text-brand-600 hover:text-brand-700"
            >
              Manage
            </Link>
          </div>
          {jobs.length === 0 ? (
            <EmptyState
              icon={BriefcaseBusiness}
              title="No opportunities yet"
              description="Post your first campus role to start receiving applications."
              action={<Button size="sm" onClick={() => navigate("/jobs?create=1")} icon={Plus}>Post opportunity</Button>}
            />
          ) : (
            <div className="mt-3 divide-y divide-slate-100">
              {jobs.slice(0, 4).map((job) => (
                <Link
                  key={job.id}
                  to={`/jobs?job=${job.id}`}
                  className="group block px-5 py-3.5 transition hover:bg-slate-50/70"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-slate-800 group-hover:text-brand-700">
                        {job.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {job.location} · {formatPackage(job.package_lpa)} · {job.openings} openings
                      </p>
                    </div>
                    <JobStatusBadge status={job.status} />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <Users size={12} /> {job.application_count} applicants
                    </span>
                    <span>Closes {formatDate(job.deadline)}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card padded={false}>
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5">
          <CardHeader title="Recent applicants" description="Candidates who applied to your roles" />
          <Link
            to="/applications"
            className="inline-flex items-center gap-1 text-[12px] font-semibold text-brand-600 hover:text-brand-700"
          >
            Open pipeline <ArrowRight size={13} />
          </Link>
        </div>
        {applications.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No applicants yet"
            description="Once students apply, their profiles and resumes will be available here."
          />
        ) : (
          <div className="mt-4">
            <TableWrap>
              <thead>
                <tr>
                  <Th>Candidate</Th>
                  <Th>Role</Th>
                  <Th>CGPA</Th>
                  <Th>Applied</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(applications || []).map((application) => {
                  const studentName =
                    application.student?.name || application.student_name || "Applicant";
                  const department =
                    application.student?.department || application.department || "";
                  const jobTitle =
                    application.job?.title || application.role_title || "Campus Role";
                  const cgpa = application.student?.cgpa ?? application.cgpa;

                  return (
                    <tr key={application.id} className="transition hover:bg-slate-50/70">
                      <Td>
                        <div className="flex items-center gap-2.5">
                          <Avatar name={studentName} size="xs" />
                          <div>
                            <p className="text-[12.5px] font-semibold text-slate-800">
                              {studentName}
                            </p>
                            {department && (
                              <p className="text-[11px] text-slate-500">
                                {department}
                              </p>
                            )}
                          </div>
                        </div>
                      </Td>
                      <Td className="text-[12.5px]">{jobTitle}</Td>
                      <Td>
                        <Badge tone="neutral">
                          {typeof cgpa === "number" ? cgpa.toFixed(2) : (cgpa ?? "—")}
                        </Badge>
                      </Td>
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
    </div>
  );
}
