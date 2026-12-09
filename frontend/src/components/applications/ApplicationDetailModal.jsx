import { useEffect, useState } from "react";
import { Download, GraduationCap, Mail, MessageSquareQuote } from "lucide-react";
import api, { getErrorMessage } from "../../lib/api";
import { downloadFile } from "../../lib/download";
import { useToast } from "../../context/ToastContext";
import { formatDate, formatDateTime, formatPackage } from "../../lib/format";
import { Avatar, Badge, Button, Modal, Select, StatusBadge, Textarea } from "../ui";
import { APPLICATION_TONES } from "../../lib/constants";

export default function ApplicationDetailModal({
  application,
  role,
  open,
  onClose,
  onUpdated,
  onWithdraw,
}) {
  const { toast } = useToast();
  const [status, setStatus] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const manager = role === "admin" || role === "company";

  useEffect(() => {
    if (!application) return;
    setStatus(application.status);
    setNote(application.recruiter_note || "");
  }, [application]);

  if (!application) return null;
  const student = application.student;
  const withdrawable = role === "student" && ["Applied", "Under Review"].includes(application.status);

  const save = async () => {
    setSaving(true);
    try {
      const response = await api.patch(`/applications/${application.id}/status`, {
        status,
        recruiter_note: note || undefined,
      });
      const placement = response.data.data.placement;
      toast({
        title: "Application updated",
        message: placement
          ? `Candidate marked selected. A placement record was published at ${formatPackage(placement.package_lpa)}.`
          : `Status changed to ${status}.`,
      });
      onUpdated?.();
      onClose();
    } catch (err) {
      toast({ type: "error", title: "Update failed", message: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const downloadResume = async () => {
    setDownloading(true);
    try {
      await downloadFile(
        `/students/${student.id}/resume`,
        `${student.enrollment_no}_resume.pdf`
      );
    } catch (err) {
      toast({ type: "error", title: "Resume unavailable", message: getErrorMessage(err) });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Application detail"
      description={`${application.job?.title} · ${application.company?.name}`}
      size="lg"
      footer={
        manager ? (
          <>
            <Button variant="secondary" onClick={onClose} disabled={saving}>
              Close
            </Button>
            <Button onClick={save} loading={saving}>
              Save status
            </Button>
          </>
        ) : (
          <>
            {withdrawable && (
              <Button variant="danger" onClick={() => onWithdraw(application)}>
                Withdraw
              </Button>
            )}
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
          </>
        )
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4">
          <div className="flex items-center gap-3">
            <Avatar name={student?.name} size="md" />
            <div>
              <p className="text-[14px] font-bold text-slate-900">{student?.name}</p>
              <p className="text-[11.5px] text-slate-500">
                {student?.enrollment_no} · {student?.department} · Batch {student?.graduation_year}
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
                <Mail size={11} /> {student?.email}
              </p>
            </div>
          </div>
          <StatusBadge status={application.status} />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "CGPA", value: Number(student?.cgpa ?? 0).toFixed(2) },
            { label: "Backlogs", value: student?.backlogs },
            {
              label: "Package",
              value: formatPackage(application.job?.package_lpa),
            },
            { label: "Applied", value: formatDate(application.applied_at) },
          ].map((item) => (
            <div key={item.label} className="rounded-xl border border-slate-200 p-3">
              <p className="text-[10px] font-semibold text-slate-400">
                {item.label}
              </p>
              <p className="mt-1 truncate text-[13px] font-semibold text-slate-800">{item.value}</p>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-slate-200 p-4">
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
            <GraduationCap size={13} /> Candidate snapshot
          </p>
          <p className="mt-2 text-[12.5px] leading-relaxed text-slate-600">
            {student?.name} is a {student?.department} student from the {student?.graduation_year}{" "}
            batch with a CGPA of {Number(student?.cgpa ?? 0).toFixed(2)} and{" "}
            {student?.backlogs} active backlog(s).
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Badge tone="brand">{student?.department}</Badge>
            <Badge tone={student?.backlogs > 0 ? "rose" : "emerald"}>
              {student?.backlogs} backlogs
            </Badge>
            {student?.has_resume && <Badge tone="sky">Resume available</Badge>}
            <Button
              variant="secondary"
              size="sm"
              icon={Download}
              loading={downloading}
              disabled={!student?.has_resume}
              onClick={downloadResume}
              className="ml-auto"
            >
              Resume
            </Button>
          </div>
        </div>

        {application.cover_note && (
          <div className="rounded-xl border border-slate-200 p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
              <MessageSquareQuote size={13} /> Student note
            </p>
            <p className="mt-2 text-[12.5px] leading-relaxed text-slate-600">{application.cover_note}</p>
          </div>
        )}

        {manager ? (
          <div className="rounded-xl border border-brand-500/25 bg-brand-500/10 p-4">
            <p className="text-[12px] font-bold text-slate-800">Update recruitment progress</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Select
                id="application_status"
                label="Application status"
                options={Object.keys(APPLICATION_TONES)}
                value={status}
                onChange={(event) => setStatus(event.target.value)}
              />
              <div className="flex items-end pb-2 text-[11px] text-slate-500">
                Last updated {formatDateTime(application.status_updated_at)}
              </div>
            </div>
            <Textarea
              id="recruiter_note"
              label="Recruiter note"
              rows={2}
              placeholder="Feedback visible to the placement cell…"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              className="mt-3"
            />
            <p className="mt-2 text-[10.5px] text-slate-500">
              Marking a candidate as <strong>Selected</strong> automatically publishes a placement
              result using the role&apos;s package, which can be edited from Placement Results.
            </p>
          </div>
        ) : (
          application.recruiter_note && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
              <p className="text-[11px] font-bold text-amber-300">
                Recruiter feedback
              </p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-amber-200">
                {application.recruiter_note}
              </p>
            </div>
          )
        )}

        <p className="text-[10.5px] text-slate-400">
          Application #{application.id} · submitted {formatDateTime(application.applied_at)}
        </p>
      </div>
    </Modal>
  );
}
