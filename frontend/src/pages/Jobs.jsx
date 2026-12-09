import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  BriefcaseBusiness,
  CalendarClock,
  IndianRupee,
  MapPin,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import api, { getErrorMessage } from "../lib/api";
import useApi from "../lib/useApi";
import useDebounced from "../lib/useDebounced";
import { useToast } from "../context/ToastContext";
import { useAuth } from "../context/AuthContext";
import { formatDate, formatPackage, relativeDeadline } from "../lib/format";
import {
  Avatar,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EligibilityBadge,
  EmptyState,
  ErrorState,
  JobStatusBadge,
  PageHeader,
  SearchInput,
  Select,
  Skeleton,
  StatusBadge,
} from "../components/ui";
import JobFormModal from "../components/jobs/JobFormModal";
import JobDetailsModal from "../components/jobs/JobDetailsModal";

export default function Jobs() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const debounced = useDebounced(search);
  const [status, setStatus] = useState("");
  const [jobType, setJobType] = useState("");
  const [workMode, setWorkMode] = useState("");
  const [companyId, setCompanyId] = useState(searchParams.get("company") || "");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [detailId, setDetailId] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [meta, setMeta] = useState({});
  const [companies, setCompanies] = useState([]);
  const isManager = user?.role === "admin" || user?.role === "company";

  const { data: jobs, loading, error, refetch } = useApi(
    () =>
      api.get("/jobs", {
        params: {
          q: debounced || undefined,
          status: status || undefined,
          job_type: jobType || undefined,
          work_mode: workMode || undefined,
          company_id: companyId || undefined,
          per_page: 100,
        },
      }),
    [debounced, status, jobType, workMode, companyId]
  );

  useEffect(() => {
    api
      .get("/meta")
      .then((response) =>
        setMeta({
          departments: response.data.data.departments,
          years: response.data.data.graduation_years,
          jobTypes: response.data.data.job_types,
          workModes: response.data.data.work_modes,
          jobStatuses: response.data.data.job_statuses,
        })
      )
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (user?.role === "admin") {
      api
        .get("/companies", { params: { per_page: 100 } })
        .then((response) => setCompanies(response.data.data))
        .catch(() => {});
    }
  }, [user?.role]);

  useEffect(() => {
    const openCreate = searchParams.get("create") === "1";
    const openJob = searchParams.get("job");
    if (openCreate) {
      setEditing(null);
      setFormOpen(true);
    }
    if (openJob) setDetailId(Number(openJob));
    if (openCreate || openJob) {
      const next = new URLSearchParams(searchParams);
      next.delete("create");
      next.delete("job");
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await api.delete(`/jobs/${deleting.id}`);
      toast({ title: "Opportunity deleted", message: `${deleting.title} has been removed.` });
      setDeleting(null);
      refetch();
    } catch (err) {
      toast({ type: "error", title: "Could not delete", message: getErrorMessage(err) });
    } finally {
      setDeleteLoading(false);
    }
  };

  const clearFilters = () => {
    setSearch("");
    setStatus("");
    setJobType("");
    setWorkMode("");
    setCompanyId("");
  };
  const hasFilters = search || status || jobType || workMode || companyId;
  const openCount = (jobs || []).filter((job) => job.status === "Open").length;
  const totalOpenings = (jobs || []).reduce((total, job) => total + job.openings, 0);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={isManager ? "Opportunity management" : "Discover opportunities"}
        title={isManager ? "Job opportunities" : "Roles open on campus"}
        description={
          isManager
            ? "Publish roles, define eligibility rules and monitor the applicant pipeline."
            : "Explore roles matched to your profile. Eligibility is checked automatically against every criteria."
        }
        actions={
          isManager ? (
            <Button icon={Plus} onClick={openCreate}>
              Post opportunity
            </Button>
          ) : (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-[12px] font-medium text-emerald-300">
              <ShieldCheck size={15} />
              Eligibility is evaluated live
            </div>
          )
        }
      />

      <Card padded={false} className="p-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search role, company or location…"
            className="min-w-[240px] flex-1"
          />
          <Select
            options={meta.jobTypes || ["Full-time", "Internship"]}
            placeholder="All types"
            value={jobType}
            onChange={(event) => setJobType(event.target.value)}
            className="w-full sm:w-auto"
          />
          <Select
            options={meta.workModes || ["On-campus", "Hybrid", "Remote"]}
            placeholder="All work modes"
            value={workMode}
            onChange={(event) => setWorkMode(event.target.value)}
            className="w-full sm:w-auto"
          />
          {isManager && (
            <Select
              options={meta.jobStatuses || ["Open", "Closed", "Draft"]}
              placeholder="All statuses"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="w-full sm:w-auto"
            />
          )}
          {companyId && user?.role === "admin" && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setCompanyId("");
                const next = new URLSearchParams(searchParams);
                next.delete("company");
                setSearchParams(next, { replace: true });
              }}
            >
              Clear company filter
            </Button>
          )}
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              Clear all
            </Button>
          )}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3 text-[11.5px] text-slate-500">
          <span><strong className="text-slate-800">{jobs?.length ?? 0}</strong> roles</span>
          <span className="h-3 w-px bg-slate-200" />
          <span><strong className="text-emerald-600">{openCount}</strong> open</span>
          <span className="h-3 w-px bg-slate-200" />
          <span><strong className="text-slate-800">{totalOpenings}</strong> total openings</span>
        </div>
      </Card>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-[290px] rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : jobs?.length === 0 ? (
        <Card>
          <EmptyState
            icon={BriefcaseBusiness}
            title="No opportunities found"
            description={
              isManager
                ? "Post a new opportunity or adjust the filters to find existing roles."
                : "Try clearing filters. New opportunities are added throughout the season."
            }
            action={
              isManager ? (
                <Button size="sm" icon={Plus} onClick={openCreate}>
                  Post opportunity
                </Button>
              ) : hasFilters ? (
                <Button size="sm" variant="secondary" onClick={clearFilters}>
                  Clear filters
                </Button>
              ) : null
            }
          />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {jobs.map((job) => {
            const eligibilityResult = job.eligibility_result;
            return (
              <Card
                key={job.id}
                className="group flex cursor-pointer flex-col transition hover:-translate-y-0.5 hover:border-brand-500/40 hover:shadow-lift"
                padded={false}
                onClick={() => setDetailId(job.id)}
              >
                <div className="flex items-start gap-3 p-4 pb-3">
                  <Avatar name={job.company?.name} size="md" square />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-[11.5px] font-semibold text-brand-400">
                        {job.company?.name}
                      </p>
                      <JobStatusBadge status={job.status} />
                    </div>
                    <h3 className="mt-0.5 line-clamp-1 font-display text-[15px] font-bold text-slate-900 group-hover:text-brand-300">
                      {job.title}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <Badge tone="neutral">{job.job_type}</Badge>
                      <Badge tone="sky">{job.work_mode}</Badge>
                    </div>
                  </div>
                </div>

                <p className="line-clamp-2 px-4 text-[12px] leading-relaxed text-slate-500">
                  {job.description}
                </p>

                <div className="mt-3 grid grid-cols-2 gap-2 px-4">
                  <span className="inline-flex items-center gap-1.5 text-[11.5px] text-slate-600">
                    <IndianRupee size={12} className="text-slate-400" />
                    {formatPackage(job.package_lpa)}
                  </span>
                  <span className="inline-flex items-center gap-1.5 truncate text-[11.5px] text-slate-600">
                    <MapPin size={12} className="shrink-0 text-slate-400" />
                    {job.location}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11.5px] text-slate-600">
                    <Users size={12} className="text-slate-400" />
                    {job.openings} openings
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11.5px] text-slate-600">
                    <CalendarClock size={12} className="text-slate-400" />
                    {relativeDeadline(job.deadline)}
                  </span>
                </div>

                {user?.role === "student" && eligibilityResult && (
                  <div className="mt-3 px-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <EligibilityBadge eligible={eligibilityResult.eligible} compact />
                      {job.my_application && <StatusBadge status={job.my_application.status} />}
                    </div>
                    {!eligibilityResult.eligible && eligibilityResult.reasons?.[0] && (
                      <p className="mt-1.5 line-clamp-1 text-[10.5px] text-rose-600">
                        {eligibilityResult.reasons[0]}
                      </p>
                    )}
                  </div>
                )}

                {isManager && (
                  <div className="mt-3 px-4">
                    <div className="flex flex-wrap items-center gap-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[10.5px] text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Users size={11} /> {job.application_count ?? 0} applicants
                      </span>
                      <span className="text-slate-300">·</span>
                      <span>Min CGPA {Number(job.eligibility?.min_cgpa ?? 0).toFixed(1)}</span>
                      <span className="text-slate-300">·</span>
                      <span>≤ {job.eligibility?.max_backlogs ?? 0} backlogs</span>
                    </div>
                  </div>
                )}

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 px-4 py-3">
                  <span className="text-[10.5px] text-slate-400">
                    Apply by {formatDate(job.deadline)}
                  </span>
                  {isManager ? (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={(event) => {
                          event.stopPropagation();
                          setEditing(job);
                          setFormOpen(true);
                        }}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-sky-500/10 hover:text-sky-300"
                        title="Edit opportunity"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={(event) => {
                          event.stopPropagation();
                          setDeleting(job);
                        }}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-300"
                        title="Delete opportunity"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ) : (
                    <span className="text-[11.5px] font-semibold text-brand-600 group-hover:text-brand-700">
                      View details →
                    </span>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <JobFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        job={editing}
        companies={companies}
        meta={meta}
        onSaved={refetch}
      />
      <JobDetailsModal
        jobId={detailId}
        onClose={() => setDetailId(null)}
        role={user?.role}
        onChanged={refetch}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={deleteLoading}
        title="Delete opportunity?"
        description={
          deleting
            ? `Deleting ${deleting.title} also removes its applications and any placement record linked to it.`
            : undefined
        }
        confirmLabel="Delete opportunity"
      />
    </div>
  );
}
