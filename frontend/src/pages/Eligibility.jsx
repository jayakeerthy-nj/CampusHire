import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  CheckCircle2,
  Download,
  Info,
  ShieldCheck,
  ShieldX,
  Sparkles,
  XCircle,
} from "lucide-react";
import api from "../lib/api";
import useApi from "../lib/useApi";
import useDebounced from "../lib/useDebounced";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { downloadCsv } from "../lib/download";
import { formatDate, formatPackage } from "../lib/format";
import {
  Avatar,
  Badge,
  Button,
  Card,
  EligibilityBadge,
  EmptyState,
  ErrorState,
  LoadingBlock,
  PageHeader,
  SearchInput,
  Select,
  StatCard,
  TableSkeleton,
  TableWrap,
  Tabs,
  Td,
  Th,
} from "../components/ui";

export default function Eligibility() {
  const { user } = useAuth();
  if (user?.role === "student") return <StudentEligibility />;
  return <ReviewerEligibility />;
}

/* ------------------------------------------------------------------ */
/* Student view: live eligibility across every open opportunity        */
/* ------------------------------------------------------------------ */
function StudentEligibility() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const { data: jobs, loading, error, refetch } = useApi(() =>
    api.get("/jobs", { params: { per_page: 100 } })
  );

  if (loading) return <LoadingBlock label="Evaluating opportunities…" />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const evaluated = (jobs || []).map((job) => ({
    ...job,
    result: job.eligibility_result,
  }));
  const eligible = evaluated.filter((job) => job.result?.eligible);
  const filtered = evaluated.filter((job) => {
    if (filter === "eligible" && !job.result?.eligible) return false;
    if (filter === "ineligible" && job.result?.eligible) return false;
    if (search) {
      const term = search.toLowerCase();
      return (
        job.title.toLowerCase().includes(term) ||
        job.company?.name?.toLowerCase().includes(term)
      );
    }
    return true;
  });

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Eligibility engine"
        title="See exactly where you qualify"
        description="Every open role is evaluated against your live academic profile, with the specific reason whenever a criterion is not met."
        actions={
          <div className="flex items-center gap-2 rounded-xl border border-brand-500/30 bg-brand-500/10 px-3.5 py-2 text-[12px] font-medium text-brand-300">
            <Sparkles size={14} />
            {eligible.length} of {evaluated.length} roles matched
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Eligible roles"
          value={eligible.length}
          helper="You can apply to these now"
          icon={CheckCircle2}
        />
        <StatCard
          label="Not eligible"
          value={evaluated.length - eligible.length}
          helper="Reasons are shown per requirement"
          icon={ShieldX}
        />
        <StatCard
          label="Open opportunities"
          value={evaluated.filter((job) => job.is_open).length}
          helper="Accepting applications today"
          icon={ShieldCheck}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search by role or company…"
          className="min-w-[240px] flex-1"
        />
        <Tabs
          value={filter}
          onChange={setFilter}
          tabs={[
            { value: "all", label: "All roles", count: evaluated.length },
            { value: "eligible", label: "Eligible", count: eligible.length },
            {
              value: "ineligible",
              label: "Not eligible",
              count: evaluated.length - eligible.length,
            },
          ]}
        />
      </div>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={Info}
            title="No roles match this view"
            description="Try a different filter, or update your academic profile to improve your matches."
            action={
              <Link to="/profile">
                <Button size="sm" variant="secondary">
                  Update profile
                </Button>
              </Link>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filtered.map((job) => {
            const criteria = job.eligibility || {};
            const result = job.result || { eligible: false, checks: [], reasons: [] };
            return (
              <Card key={job.id} className="flex flex-col" padded={false}>
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-4">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-brand-600">{job.company?.name}</p>
                    <Link
                      to={`/jobs?job=${job.id}`}
                      className="mt-0.5 block truncate font-display text-[15px] font-bold text-slate-900 hover:text-brand-700"
                    >
                      {job.title}
                    </Link>
                    <p className="mt-0.5 text-[11.5px] text-slate-500">
                      {job.location} · {formatPackage(job.package_lpa)} · Apply by{" "}
                      {formatDate(job.deadline)}
                    </p>
                  </div>
                  <EligibilityBadge eligible={result.eligible} />
                </div>

                <div className="grid gap-x-4 gap-y-2 p-4 sm:grid-cols-2">
                  <p className="text-[11.5px] text-slate-500">
                    Minimum CGPA{" "}
                    <span className="font-semibold text-slate-800">
                      {Number(criteria.min_cgpa ?? 0).toFixed(2)}
                    </span>
                  </p>
                  <p className="text-[11.5px] text-slate-500">
                    Max backlogs{" "}
                    <span className="font-semibold text-slate-800">{criteria.max_backlogs ?? 0}</span>
                  </p>
                  <p className="text-[11.5px] text-slate-500">
                    Batch{" "}
                    <span className="font-semibold text-slate-800">
                      {criteria.graduation_year || "Any"}
                    </span>
                  </p>
                  <p className="truncate text-[11.5px] text-slate-500">
                    Branches{" "}
                    <span className="font-semibold text-slate-800">
                      {criteria.allowed_branches?.length
                        ? criteria.allowed_branches.length === 1
                          ? criteria.allowed_branches[0]
                          : `${criteria.allowed_branches.length} eligible`
                        : "All"}
                    </span>
                  </p>
                </div>

                <div className="px-4 pb-4">
                  {result.eligible ? (
                    <div className="flex items-start gap-2 rounded-lg bg-emerald-500/10 px-3 py-2.5 text-[11.5px] text-emerald-300">
                      <CheckCircle2 size={14} className="mt-0.5 shrink-0" />
                      You meet all {result.checks?.length ?? 0} requirements for this role.
                    </div>
                  ) : (
                    <div className="rounded-lg bg-rose-500/10 px-3 py-2.5">
                      <p className="flex items-center gap-1.5 text-[11.5px] font-semibold text-rose-300">
                        <XCircle size={13} /> Why you&apos;re not eligible
                      </p>
                      <ul className="mt-1 space-y-0.5">
                        {result.reasons?.map((reason) => (
                          <li key={reason} className="text-[11px] leading-snug text-rose-400">
                            • {reason}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-slate-100 px-4 py-3">
                  <span className="text-[11px] text-slate-400">{job.job_type} · {job.openings} openings</span>
                  <Link to={`/jobs?job=${job.id}`} className="text-[12px] font-semibold text-brand-600 hover:text-brand-700">
                    {result.eligible ? "Apply now →" : "View role →"}
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Admin / company view: evaluate the whole cohort against one role    */
/* ------------------------------------------------------------------ */
function ReviewerEligibility() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedJobId, setSelectedJobId] = useState(searchParams.get("job") || "");
  const [search, setSearch] = useState("");
  const debounced = useDebounced(search);
  const [filter, setFilter] = useState("all");

  const { data: jobs, loading: jobsLoading } = useApi(() =>
    api.get("/jobs", { params: { per_page: 100 } })
  );

  useEffect(() => {
    if (!selectedJobId && jobs?.length) {
      const preferred =
        jobs.find((job) => job.status === "Open") || jobs[0];
      setSelectedJobId(String(preferred.id));
    }
  }, [jobs, selectedJobId]);

  useEffect(() => {
    if (selectedJobId) {
      const next = new URLSearchParams(searchParams);
      next.set("job", selectedJobId);
      setSearchParams(next, { replace: true });
    }
  }, [selectedJobId]); // eslint-disable-line react-hooks/exhaustive-deps

  const {
    data: results,
    loading,
    error,
    refetch,
  } = useApi(
    () =>
      api
        .get(`/jobs/${selectedJobId}/eligible-students`)
        .then((response) => ({ data: response.data.data, meta: response.data.meta })),
    [selectedJobId],
    { skip: !selectedJobId }
  );

  const filtered = useMemo(() => {
    if (!results) return [];
    return results.filter((row) => {
      if (filter === "eligible" && !row.eligibility.eligible) return false;
      if (filter === "ineligible" && row.eligibility.eligible) return false;
      if (!debounced) return true;
      const term = debounced.toLowerCase();
      return (
        row.student.name.toLowerCase().includes(term) ||
        row.student.enrollment_no.toLowerCase().includes(term) ||
        row.student.department.toLowerCase().includes(term)
      );
    });
  }, [results, filter, debounced]);

  const selectedJob = jobs?.find((job) => String(job.id) === String(selectedJobId));
  const eligibleCount = results?.filter((row) => row.eligibility.eligible).length || 0;
  const notEligibleCount = (results?.length || 0) - eligibleCount;

  const exportCsv = () => {
    if (!filtered.length) return;
    downloadCsv(
      `eligibility_${selectedJob?.title?.replace(/\s+/g, "_").toLowerCase() || "report"}.csv`,
      filtered.map((row) => ({
        Student: row.student.name,
        Enrollment: row.student.enrollment_no,
        Department: row.student.department,
        CGPA: row.student.cgpa,
        Backlogs: row.student.backlogs,
        "Graduation Year": row.student.graduation_year,
        Eligible: row.eligibility.eligible ? "Yes" : "No",
        Reasons: row.eligibility.reasons.join(" | "),
        Applied: row.has_applied ? "Yes" : "No",
      }))
    );
    toast({ title: "Eligibility report exported", message: "CSV downloaded successfully." });
  };

  if (jobsLoading) return <LoadingBlock label="Loading opportunities…" />;

  if (!jobs?.length) {
    return (
      <div className="space-y-5">
        <PageHeader
          eyebrow="Eligibility engine"
          title="Cohort eligibility review"
          description="Evaluate every student against a role's criteria and see exact rejection reasons."
        />
        <Card>
          <EmptyState
            icon={ShieldCheck}
            title="No opportunities to evaluate"
            description="Create a job posting first, then return here to review the eligible cohort."
            action={
              <Link to="/jobs?create=1">
                <Button size="sm">Post opportunity</Button>
              </Link>
            }
          />
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Eligibility engine"
        title="Cohort eligibility review"
        description="Evaluate every student against a role's criteria, see exact rejection reasons and export the shortlist."
        actions={
          <Button
            variant="secondary"
            icon={Download}
            onClick={exportCsv}
            disabled={!filtered.length}
          >
            Export CSV
          </Button>
        }
      />

      <Card>
        <div className="flex flex-wrap items-end gap-3">
          <Select
            id="job-selector"
            label="Evaluate against opportunity"
            options={(jobs || []).map((job) => ({
              value: String(job.id),
              label: `${job.title} · ${job.company?.name}`,
            }))}
            value={selectedJobId}
            onChange={(event) => setSelectedJobId(event.target.value)}
            className="min-w-[320px] flex-1"
          />
          {selectedJob && (
            <div className="flex flex-wrap items-center gap-2 pb-1">
              <Badge tone="brand">Min CGPA {Number(selectedJob.eligibility?.min_cgpa ?? 0).toFixed(2)}</Badge>
              <Badge tone="neutral">≤ {selectedJob.eligibility?.max_backlogs ?? 0} backlogs</Badge>
              <Badge tone="neutral">
                {selectedJob.eligibility?.graduation_year || "Any batch"}
              </Badge>
              <Badge tone="sky">
                {selectedJob.eligibility?.allowed_branches?.length
                  ? `${selectedJob.eligibility.allowed_branches.length} branches`
                  : "All branches"}
              </Badge>
            </div>
          )}
        </div>
        {selectedJob?.eligibility?.additional_requirements && (
          <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-[11.5px] leading-relaxed text-slate-500">
            <span className="font-semibold text-slate-600">Additional requirement: </span>
            {selectedJob.eligibility.additional_requirements}
          </p>
        )}
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Students evaluated"
          value={results?.length ?? 0}
          helper="Across every department"
          icon={ShieldCheck}
        />
        <StatCard
          label="Eligible"
          value={eligibleCount}
          helper={`${((eligibleCount / (results?.length || 1)) * 100).toFixed(0)}% of the cohort`}
          icon={CheckCircle2}
        />
        <StatCard
          label="Not eligible"
          value={notEligibleCount}
          helper="Exact reasons available per student"
          icon={ShieldX}
        />
      </div>

      <Card padded={false}>
        <div className="flex flex-wrap items-center gap-2.5 border-b border-slate-100 p-4">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search students…"
            className="min-w-[230px] flex-1"
          />
          <Tabs
            value={filter}
            onChange={setFilter}
            tabs={[
              { value: "all", label: "All", count: results?.length || 0 },
              { value: "eligible", label: "Eligible", count: eligibleCount },
              { value: "ineligible", label: "Not eligible", count: notEligibleCount },
            ]}
          />
        </div>

        {loading ? (
          <TableSkeleton rows={6} cols={6} />
        ) : error ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No students in this view"
            description="Try another filter or clear the search."
          />
        ) : (
          <TableWrap>
            <thead>
              <tr>
                <Th>Student</Th>
                <Th>Branch & batch</Th>
                <Th>CGPA</Th>
                <Th>Backlogs</Th>
                <Th>Result</Th>
                <Th>Evaluation detail</Th>
                <Th>Applied</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((row) => (
                <tr key={row.student.id} className="align-top transition hover:bg-slate-50/70">
                  <Td>
                    <div className="flex items-center gap-2.5">
                      <Avatar name={row.student.name} size="xs" />
                      <div>
                        <p className="text-[12.5px] font-semibold text-slate-800">
                          {row.student.name}
                        </p>
                        <p className="text-[10.5px] text-slate-500">
                          {row.student.enrollment_no}
                        </p>
                      </div>
                    </div>
                  </Td>
                  <Td>
                    <p className="max-w-[160px] truncate text-[12px] text-slate-600">
                      {row.student.department}
                    </p>
                    <p className="text-[10.5px] text-slate-400">Batch {row.student.graduation_year}</p>
                  </Td>
                  <Td>
                    <span className="font-semibold text-slate-800">
                      {Number(row.student.cgpa).toFixed(2)}
                    </span>
                  </Td>
                  <Td>
                    <span
                      className={
                        row.student.backlogs > (selectedJob?.eligibility?.max_backlogs ?? 0)
                          ? "font-semibold text-rose-400"
                          : "text-slate-400"
                      }
                    >
                      {row.student.backlogs}
                    </span>
                  </Td>
                  <Td>
                    <EligibilityBadge eligible={row.eligibility.eligible} compact />
                  </Td>
                  <Td className="whitespace-normal">
                    {row.eligibility.eligible ? (
                      <p className="max-w-[280px] text-[11px] leading-relaxed text-emerald-400">
                        Meets all {row.eligibility.checks.length} criteria.
                      </p>
                    ) : (
                      <ul className="max-w-[320px] space-y-0.5">
                        {row.eligibility.reasons.map((reason) => (
                          <li key={reason} className="flex items-start gap-1 text-[11px] leading-snug text-rose-400">
                            <XCircle size={11} className="mt-0.5 shrink-0" />
                            {reason}
                          </li>
                        ))}
                      </ul>
                    )}
                  </Td>
                  <Td>
                    {row.has_applied ? (
                      <Badge tone="emerald">Applied</Badge>
                    ) : (
                      <Badge tone="slate">Not applied</Badge>
                    )}
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-[11px] text-slate-500">
          <span>Evaluated live against the selected role.</span>
          <span>Signed in as {user?.role === "admin" ? "placement officer" : "recruiter"}</span>
        </div>
      </Card>
    </div>
  );
}
