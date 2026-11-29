import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../../lib/api";
import { useToast } from "../../context/ToastContext";
import { toInputDateTime } from "../../lib/format";
import { Button, Checkbox, Input, Modal, Select, Textarea } from "../ui";

const EMPTY = {
  title: "",
  company_id: "",
  job_type: "Full-time",
  work_mode: "On-campus",
  location: "",
  package_lpa: "",
  openings: "1",
  deadline: "",
  status: "Open",
  description: "",
  responsibilities: "",
  min_cgpa: "0",
  max_backlogs: "0",
  allowed_branches: [],
  graduation_year: "",
  requires_resume: false,
  additional_requirements: "",
};

export default function JobFormModal({ open, onClose, job, companies = [], meta, onSaved }) {
  const { toast } = useToast();
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const editing = Boolean(job);

  useEffect(() => {
    if (!open) return;
    setError("");
    const eligibility = job?.eligibility || {};
    setForm({
      ...EMPTY,
      title: job?.title || "",
      company_id: job?.company_id ? String(job.company_id) : "",
      job_type: job?.job_type || "Full-time",
      work_mode: job?.work_mode || "On-campus",
      location: job?.location || "",
      package_lpa: job ? String(job.package_lpa) : "",
      openings: job ? String(job.openings) : "1",
      deadline: job?.deadline ? toInputDateTime(job.deadline) : "",
      status: job?.status || "Open",
      description: job?.description || "",
      responsibilities: (job?.responsibilities || []).join("\n"),
      min_cgpa: String(eligibility.min_cgpa ?? 0),
      max_backlogs: String(eligibility.max_backlogs ?? 0),
      allowed_branches: eligibility.allowed_branches || [],
      graduation_year: eligibility.graduation_year ? String(eligibility.graduation_year) : "",
      requires_resume: Boolean(eligibility.requires_resume),
      additional_requirements: eligibility.additional_requirements || "",
    });
  }, [open, job]);

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const toggleBranch = (branch) => {
    setForm((current) => ({
      ...current,
      allowed_branches: current.allowed_branches.includes(branch)
        ? current.allowed_branches.filter((item) => item !== branch)
        : [...current.allowed_branches, branch],
    }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const payload = {
        title: form.title.trim(),
        job_type: form.job_type,
        work_mode: form.work_mode,
        location: form.location.trim(),
        package_lpa: Number(form.package_lpa),
        openings: Number(form.openings),
        deadline: form.deadline ? new Date(form.deadline).toISOString() : null,
        status: form.status,
        description: form.description.trim(),
        responsibilities: form.responsibilities
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
        eligibility: {
          min_cgpa: Number(form.min_cgpa || 0),
          max_backlogs: Number(form.max_backlogs || 0),
          allowed_branches: form.allowed_branches,
          graduation_year: form.graduation_year ? Number(form.graduation_year) : null,
          requires_resume: form.requires_resume,
          additional_requirements: form.additional_requirements || null,
        },
      };
      if (!editing && form.company_id) payload.company_id = Number(form.company_id);

      if (editing) {
        await api.put(`/jobs/${job.id}`, payload);
        toast({ title: "Opportunity updated", message: `${payload.title} has been saved.` });
      } else {
        await api.post("/jobs", payload);
        toast({
          title: "Opportunity published",
          message: `${payload.title} is now visible to eligible students.`,
        });
      }
      onSaved?.();
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? "Edit opportunity" : "Post a new opportunity"}
      description="Define the role and the eligibility rules students must meet to apply."
      size="xl"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={submit} loading={loading}>
            {editing ? "Save changes" : "Publish opportunity"}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-6">
        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-[13px] font-medium text-rose-300">
            {error}
          </div>
        )}

        <section>
          <h3 className="mb-3 text-[11px] font-bold text-slate-500">
            Role details
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {!editing && companies.length > 0 && (
              <Select
                id="job_company"
                label="Hiring company"
                placeholder="Select company"
                options={companies.map((company) => ({
                  value: String(company.id),
                  label: company.name,
                }))}
                value={form.company_id}
                onChange={update("company_id")}
                required
                className="sm:col-span-2"
              />
            )}
            <Input
              id="job_title"
              label="Role title"
              placeholder="Software Engineer"
              value={form.title}
              onChange={update("title")}
              required
              className="sm:col-span-2"
            />
            <Select
              id="job_type"
              label="Opportunity type"
              options={meta?.jobTypes || ["Full-time", "Internship"]}
              value={form.job_type}
              onChange={update("job_type")}
            />
            <Select
              id="work_mode"
              label="Work mode"
              options={meta?.workModes || ["On-campus", "Hybrid", "Remote"]}
              value={form.work_mode}
              onChange={update("work_mode")}
            />
            <Input
              id="job_location"
              label="Location"
              placeholder="Bengaluru, Karnataka"
              value={form.location}
              onChange={update("location")}
              required
            />
            <Input
              id="job_package"
              label="Package (LPA)"
              type="number"
              step="0.1"
              min="0"
              max="200"
              value={form.package_lpa}
              onChange={update("package_lpa")}
              required
            />
            <Input
              id="job_openings"
              label="Openings"
              type="number"
              min="1"
              value={form.openings}
              onChange={update("openings")}
              required
            />
            <Input
              id="job_deadline"
              label="Application deadline"
              type="datetime-local"
              value={form.deadline}
              onChange={update("deadline")}
              required
            />
            <Select
              id="job_status"
              label="Posting status"
              options={meta?.jobStatuses || ["Open", "Closed", "Draft"]}
              value={form.status}
              onChange={update("status")}
            />
            <Textarea
              id="job_description"
              label="Role description"
              rows={4}
              placeholder="What will the candidate work on? What makes this role exciting?"
              value={form.description}
              onChange={update("description")}
              required
              className="sm:col-span-2"
            />
            <Textarea
              id="job_responsibilities"
              label="Responsibilities"
              hint="One responsibility per line."
              rows={4}
              placeholder={"Design and ship APIs\nWrite maintainable tests"}
              value={form.responsibilities}
              onChange={update("responsibilities")}
              className="sm:col-span-2"
            />
          </div>
        </section>

        <section className="rounded-2xl border border-brand-500/25 bg-brand-500/10 p-4">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-500 text-[11px] font-bold text-[#07080d]">
              1
            </span>
            <div>
              <h3 className="text-[13px] font-bold text-slate-900">Eligibility criteria</h3>
              <p className="text-[11.5px] text-slate-400">
                Students are evaluated automatically and see exact reasons when they don&apos;t qualify.
              </p>
            </div>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Input
              id="min_cgpa"
              label="Minimum CGPA"
              type="number"
              step="0.01"
              min="0"
              max="10"
              value={form.min_cgpa}
              onChange={update("min_cgpa")}
            />
            <Input
              id="max_backlogs"
              label="Maximum active backlogs"
              type="number"
              min="0"
              max="50"
              value={form.max_backlogs}
              onChange={update("max_backlogs")}
            />
            <Select
              id="graduation_year"
              label="Graduation year"
              placeholder="Any graduation year"
              options={(meta?.years || [2026]).map((year) => ({
                value: String(year),
                label: `Batch of ${year}`,
              }))}
              value={form.graduation_year}
              onChange={update("graduation_year")}
            />
            <div>
              <p className="field-label">Eligible branches</p>
              <p className="-mt-1 mb-2 text-[11px] text-slate-500">
                Leave all unchecked to open the role to every branch.
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(meta?.departments || []).map((branch) => {
                  const active = form.allowed_branches.includes(branch);
                  return (
                    <button
                      type="button"
                      key={branch}
                      onClick={() => toggleBranch(branch)}
                      className={`rounded-full border px-2.5 py-1 text-[10.5px] font-semibold transition ${
                        active
                          ? "border-brand-500 bg-brand-500 text-[#07080d]"
                          : "border-white/10 bg-[#1a1e28] text-slate-400 hover:border-brand-500/40 hover:text-brand-300"
                      }`}
                    >
                      {branch}
                    </button>
                  );
                })}
              </div>
            </div>
            <Checkbox
              id="requires_resume"
              label="Require a resume upload"
              description="Students without a resume will be marked ineligible."
              checked={form.requires_resume}
              onChange={(event) =>
                setForm((current) => ({ ...current, requires_resume: event.target.checked }))
              }
              className="sm:col-span-2"
            />
            <Textarea
              id="additional_requirements"
              label="Additional requirements (shown to students)"
              rows={2}
              placeholder="Strong data structures fundamentals. Portfolio preferred."
              value={form.additional_requirements}
              onChange={update("additional_requirements")}
              className="sm:col-span-2"
            />
          </div>
        </section>
      </form>
    </Modal>
  );
}
