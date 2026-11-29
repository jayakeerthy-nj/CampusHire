import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  Globe,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  Trophy,
  Users,
} from "lucide-react";
import api, { getErrorMessage } from "../lib/api";
import useApi from "../lib/useApi";
import useDebounced from "../lib/useDebounced";
import { useToast } from "../context/ToastContext";
import {
  Avatar,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  PageHeader,
  SearchInput,
  Select,
  Skeleton,
} from "../components/ui";
import CompanyFormModal from "../components/companies/CompanyFormModal";

const RECRUITMENT_TONE = {
  "Actively Hiring": "emerald",
  Paused: "amber",
  Completed: "slate",
};

export default function Companies() {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const debounced = useDebounced(search);
  const [status, setStatus] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [meta, setMeta] = useState({ recruitmentStatuses: [] });

  const { data: companies, loading, error, refetch } = useApi(
    () =>
      api.get("/companies", {
        params: { q: debounced || undefined, status: status || undefined, per_page: 100 },
      }),
    [debounced, status]
  );

  useEffect(() => {
    api
      .get("/meta")
      .then((response) => setMeta({ recruitmentStatuses: response.data.data.recruitment_statuses }))
      .catch(() => {});
  }, []);

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await api.delete(`/companies/${deleting.id}`);
      toast({ title: "Company removed", message: `${deleting.name} and its job posts were deleted.` });
      setDeleting(null);
      refetch();
    } catch (err) {
      toast({ type: "error", title: "Could not delete company", message: getErrorMessage(err) });
    } finally {
      setDeleteLoading(false);
    }
  };

  const openEdit = (company) => {
    setEditing(company);
    setFormOpen(true);
  };

  const totals = (companies || []).reduce(
    (accumulator, company) => ({
      jobs: accumulator.jobs + (company.job_count || 0),
      open: accumulator.open + (company.open_job_count || 0),
      placements: accumulator.placements + (company.placement_count || 0),
    }),
    { jobs: 0, open: 0, placements: 0 }
  );

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Company management"
        title="Recruiting partners"
        description="Manage company profiles, recruiter access and campus hiring activity."
        actions={
          <Button
            icon={Plus}
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            Add company
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-2.5">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search companies or industries…"
          className="min-w-[260px] flex-1"
        />
        <Select
          options={meta.recruitmentStatuses}
          placeholder="All hiring statuses"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="w-full sm:w-auto"
        />
        <div className="ml-auto flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-100 px-4 py-2 text-[11.5px] text-slate-500 shadow-sm">
          <span><strong className="text-slate-800">{companies?.length ?? 0}</strong> companies</span>
          <span className="h-3 w-px bg-slate-200" />
          <span><strong className="text-slate-800">{totals.open}</strong> open roles</span>
          <span className="h-3 w-px bg-slate-200" />
          <span><strong className="text-slate-800">{totals.placements}</strong> offers</span>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-60 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : companies?.length === 0 ? (
        <Card>
          <EmptyState
            icon={Building2}
            title="No companies found"
            description="Add your first recruiting partner to start posting opportunities."
            action={
              <Button
                size="sm"
                icon={Plus}
                onClick={() => {
                  setEditing(null);
                  setFormOpen(true);
                }}
              >
                Add company
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {companies.map((company) => (
            <Card key={company.id} className="flex flex-col" padded={false}>
              <div className="flex items-start gap-3 p-5 pb-4">
                <Avatar name={company.name} size="md" square />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="truncate font-display text-[14.5px] font-bold text-slate-900">
                      {company.name}
                    </h3>
                    <Badge tone={RECRUITMENT_TONE[company.recruitment_status] || "neutral"} dot>
                      {company.recruitment_status}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-[11.5px] font-medium text-brand-600">{company.industry}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                    {company.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={11} /> {company.location}
                      </span>
                    )}
                    {company.website && (
                      <a
                        href={company.website}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-brand-600 hover:text-brand-700"
                      >
                        <Globe size={11} /> Website
                      </a>
                    )}
                  </div>
                </div>
              </div>

              <p className="line-clamp-2 px-5 text-[12px] leading-relaxed text-slate-500">
                {company.description || "No company description provided yet."}
              </p>

              <div className="mt-4 grid grid-cols-3 divide-x divide-slate-100 border-y border-slate-100 bg-slate-50/60">
                {[
                  { icon: BriefcaseBusiness, label: "Roles", value: company.job_count ?? 0 },
                  { icon: Users, label: "Open", value: company.open_job_count ?? 0 },
                  { icon: Trophy, label: "Offers", value: company.placement_count ?? 0 },
                ].map((stat) => (
                  <div key={stat.label} className="flex flex-col items-center gap-0.5 py-2.5">
                    <span className="font-display text-sm font-bold text-slate-900">{stat.value}</span>
                    <span className="flex items-center gap-1 text-[10px] font-medium text-slate-400">
                      <stat.icon size={10} /> {stat.label}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between gap-2 px-5 py-3.5">
                <Link
                  to={`/jobs?company=${company.id}`}
                  className="inline-flex items-center gap-1 text-[12px] font-semibold text-brand-600 hover:text-brand-700"
                >
                  View openings <ArrowRight size={13} />
                </Link>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEdit(company)}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-sky-500/10 hover:text-sky-300"
                    title="Edit company"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => setDeleting(company)}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-300"
                    title="Delete company"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <CompanyFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        company={editing}
        meta={meta}
        onSaved={refetch}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={deleteLoading}
        title="Delete company?"
        description={
          deleting
            ? `Deleting ${deleting.name} also removes its job posts, applications and placement records.`
            : undefined
        }
        confirmLabel="Delete company"
      />
    </div>
  );
}
