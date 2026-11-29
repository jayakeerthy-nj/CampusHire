import { Link, useNavigate } from "react-router-dom";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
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
  ClipboardList,
  Plus,
  TrendingUp,
  Trophy,
  UserPlus,
} from "lucide-react";
import api from "../lib/api";
import useApi from "../lib/useApi";
import { formatDate, formatPackage } from "../lib/format";
import {
  Button,
  Card,
  CardHeader,
  EmptyState,
  ErrorState,
  PageHeader,
  StatCard,
  StatusBadge,
  Avatar,
  ProgressBar,
  TableSkeleton,
  TableWrap,
  Td,
  Th,
  Skeleton,
} from "../components/ui";
import { CHART_COLORS, STATUS_COLORS, tooltipStyle } from "../components/charts/ChartTheme";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { data, loading, error, refetch } = useApi(() => api.get("/analytics/admin"));

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-14 w-80" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-32 rounded-2xl" />
          ))}
        </div>
        <div className="grid gap-5 xl:grid-cols-12">
          <Skeleton className="h-80 rounded-2xl xl:col-span-8" />
          <Skeleton className="h-80 rounded-2xl xl:col-span-4" />
        </div>
      </div>
    );
  }
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!data?.stats) return <ErrorState error={{ message: "Dashboard data is unavailable." }} onRetry={refetch} />;

  const stats = data.stats;
  const statusData = (data.applications_by_status || []).filter((item) => item.count > 0);
  const totalApplications = statusData.reduce((total, item) => total + item.count, 0);
  const maxDepartment = Math.max(...(data.department_placements || []).map((d) => d.total), 1);
  const topRecruiters = data.top_recruiters || [];
  const recentApplications = data.recent_applications || [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Placement overview"
        title="Placement season at a glance"
        description="Monitor student readiness, recruiting activity and offer outcomes across every department."
        actions={
          <>
            <Button
              variant="secondary"
              icon={UserPlus}
              onClick={() => navigate("/students?create=1")}
            >
              Add student
            </Button>
            <Button icon={Plus} onClick={() => navigate("/jobs?create=1")}>
              Post opportunity
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Students placed"
          value={`${stats.placed_students}/${stats.total_students}`}
          helper={`${stats.placement_rate}% of registered students have an offer`}
          icon={Trophy}
          footer={
            <div className="mt-3">
              <ProgressBar
                value={stats.placement_rate}
                tone="bg-emerald-500"
                height="h-1.5"
              />
            </div>
          }
        />
        <StatCard
          label="Active opportunities"
          value={stats.active_jobs}
          helper={`${stats.total_companies} recruiting partners on campus`}
          icon={BriefcaseBusiness}
        />
        <StatCard
          label="Applications"
          value={stats.total_applications}
          helper="Across all companies and roles"
          icon={ClipboardList}
        />
        <StatCard
          label="Average package"
          value={formatPackage(stats.average_package)}
          helper={`Highest offer ${formatPackage(stats.highest_package)}`}
          icon={TrendingUp}
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-12">
        <Card className="xl:col-span-8" padded={false}>
          <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5">
            <CardHeader
              title="Placement activity"
              description="Offers recorded over the last eight months"
            />
            <div className="flex items-center gap-4 text-[11px] font-medium text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: CHART_COLORS.blue }} />
                Offers
              </span>
            </div>
          </div>
          <div className="h-[260px] w-full px-2 pb-4 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.monthly_placements || []} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="offers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={CHART_COLORS.blue} stopOpacity={0.25} />
                    <stop offset="100%" stopColor={CHART_COLORS.blue} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" stroke="rgba(255,255,255,0.08)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: "#94a3b8" }}
                  dy={8}
                />
                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: "#94a3b8" }}
                  width={28}
                />
                <Tooltip {...tooltipStyle} cursor={{ stroke: "#4b4b57", strokeDasharray: "4 4" }} />
                <Area
                  type="monotone"
                  dataKey="count"
                  name="Offers"
                  stroke={CHART_COLORS.blue}
                  strokeWidth={2.5}
                  fill="url(#offers)"
                  dot={{ r: 3, fill: "#fff", stroke: CHART_COLORS.blue, strokeWidth: 2 }}
                  activeDot={{ r: 5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="xl:col-span-4">
          <CardHeader title="Applications by stage" description="Live recruitment pipeline" />
          {statusData.length === 0 ? (
            <EmptyState title="No applications yet" description="Applications will appear here once students start applying." />
          ) : (
            <>
              <div className="relative mx-auto mt-3 h-[190px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      dataKey="count"
                      nameKey="status"
                      innerRadius={58}
                      outerRadius={82}
                      paddingAngle={3}
                      strokeWidth={0}
                    >
                      {statusData.map((entry) => (
                        <Cell key={entry.status} fill={STATUS_COLORS[entry.status] || "#94a3b8"} />
                      ))}
                    </Pie>
                    <Tooltip {...tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display text-2xl font-bold text-slate-900">{totalApplications}</span>
                  <span className="text-[10.5px] font-medium text-slate-400">
                    Total
                  </span>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
                {data.applications_by_status.map((item) => (
                  <div key={item.status} className="flex items-center justify-between gap-2 text-[11.5px]">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: STATUS_COLORS[item.status] || "#94a3b8" }}
                      />
                      {item.status}
                    </span>
                    <span className="font-semibold text-slate-800">{item.count}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-12">
        <Card className="xl:col-span-7">
          <CardHeader
            title="Department performance"
            description="Placement coverage by branch"
            action={
              <Link
                to="/reports"
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-brand-600 hover:text-brand-700"
              >
                Full report <ArrowUpRight size={13} />
              </Link>
            }
          />
          <div className="mt-5 space-y-4">
            {data.department_placements.map((department) => (
              <div key={department.department}>
                <div className="mb-1.5 flex items-center justify-between gap-3">
                  <span className="text-[12.5px] font-medium text-slate-700">
                    {department.department}
                  </span>
                  <span className="text-[11.5px] text-slate-500">
                    <span className="font-semibold text-slate-800">{department.placed}</span> /{" "}
                    {department.total} placed
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded bg-white/10">
                    <div
                      className="h-full rounded bg-brand-500 transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      style={{ width: `${(department.placed / maxDepartment) * 100}%` }}
                    />
                  </div>
                  <span className="w-10 text-right font-mono text-[11px] font-medium text-slate-300">
                    {department.rate}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="xl:col-span-5" padded={false}>
          <div className="px-5 pt-5">
            <CardHeader
              title="Top recruiters"
              description="Companies with the most accepted offers"
              action={
                <Link
                  to="/companies"
                  className="inline-flex items-center gap-1 text-[12px] font-semibold text-brand-600 hover:text-brand-700"
                >
                  View all <ArrowRight size={13} />
                </Link>
              }
            />
          </div>
          <div className="mt-3 divide-y divide-slate-100">
            {topRecruiters.map((company, index) => {
              const companyName = company.name || company.company || "Recruiting Partner";
              const industry = company.industry || "Campus Partner";
              const offersCount = company.offers ?? company.hires ?? 0;
              return (
                <div key={company.id || index} className="flex items-center gap-3 px-5 py-3">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${index === 0
                      ? "border border-amber-500/30 bg-amber-500/15 text-amber-300"
                      : "bg-slate-100 text-slate-500"
                      }`}
                  >
                    {index + 1}
                  </span>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy-700">
                    <Building2 size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-semibold text-slate-800">{companyName}</p>
                    <p className="truncate text-[11px] text-slate-500">{industry}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[12.5px] font-semibold text-slate-800">{offersCount} offers</p>
                    <p className="text-[10.5px] text-slate-500">{formatPackage(company.avg_package)} avg</p>
                  </div>
                </div>
              );
            })}
            {topRecruiters.length === 0 && (
              <EmptyState title="No offers recorded" description="Publish placement results to see recruiter rankings." />
            )}
          </div>
        </Card>
      </div>

      <Card padded={false}>
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5">
          <CardHeader title="Recent applications" description="Latest student submissions across companies" />
          <Link
            to="/applications"
            className="inline-flex items-center gap-1 text-[12px] font-semibold text-brand-600 hover:text-brand-700"
          >
            View pipeline <ArrowRight size={13} />
          </Link>
        </div>
        {loading ? (
          <TableSkeleton />
        ) : (
          <div className="mt-4">
            <TableWrap>
              <thead>
                <tr>
                  <Th>Student</Th>
                  <Th>Company & role</Th>
                  <Th>Applied</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentApplications.map((application) => {
                  const studentName =
                    application.student?.name || application.student_name || "Applicant";
                  const department =
                    application.student?.department || application.department || "";
                  const enrollment =
                    application.student?.enrollment_no || application.enrollment_no || "";
                  const studentSubtext = [department, enrollment].filter(Boolean).join(" · ");
                  const jobTitle =
                    application.job?.title || application.role_title || "Campus Role";
                  const companyName =
                    (typeof application.company === "object"
                      ? application.company?.name
                      : application.company) || "";

                  return (
                    <tr key={application.id} className="transition hover:bg-slate-50/70">
                      <Td>
                        <div className="flex items-center gap-2.5">
                          <Avatar name={studentName} size="xs" />
                          <div>
                            <p className="text-[12.5px] font-semibold text-slate-800">
                              {studentName}
                            </p>
                            {studentSubtext && (
                              <p className="text-[11px] text-slate-500">
                                {studentSubtext}
                              </p>
                            )}
                          </div>
                        </div>
                      </Td>
                      <Td>
                        <p className="text-[12.5px] font-medium text-slate-800">{jobTitle}</p>
                        {companyName && (
                          <p className="text-[11px] text-slate-500">{companyName}</p>
                        )}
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
