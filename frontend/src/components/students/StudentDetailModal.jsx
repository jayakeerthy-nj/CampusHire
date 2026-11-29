import { useState } from "react";
import {
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  Mail,
  Phone,
  Trophy,
} from "lucide-react";
import { downloadFile } from "../../lib/download";
import { useToast } from "../../context/ToastContext";
import { formatDate, formatPackage } from "../../lib/format";
import { Avatar, Badge, Button, Modal } from "../ui";

export default function StudentDetailModal({ open, onClose, student, onEdit }) {
  const { toast } = useToast();
  const [downloading, setDownloading] = useState(false);
  if (!student) return null;

  const handleResume = async () => {
    setDownloading(true);
    try {
      await downloadFile(
        `/students/${student.id}/resume`,
        student.resume_filename || `${student.enrollment_no}_resume.pdf`
      );
    } catch (error) {
      toast({ type: "error", title: "Resume unavailable", message: error.message });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Student profile"
      description="Academic record and placement status"
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          {onEdit && <Button onClick={() => onEdit(student)}>Edit record</Button>}
        </>
      }
    >
      <div className="flex flex-wrap items-start gap-4 rounded-2xl bg-slate-50 p-4">
        <Avatar name={student.name} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-lg font-bold text-slate-900">{student.name}</h3>
            {student.is_placed ? (
              <Badge tone="emerald">Placed</Badge>
            ) : (
              <Badge tone="amber">Seeking placement</Badge>
            )}
          </div>
          <p className="mt-0.5 text-[12.5px] text-slate-500">
            {student.department} · Batch of {student.graduation_year}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Mail size={13} /> {student.email}
            </span>
            {student.phone && (
              <span className="inline-flex items-center gap-1.5">
                <Phone size={13} /> {student.phone}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <GraduationCap size={13} /> {student.enrollment_no}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "CGPA", value: Number(student.cgpa).toFixed(2) },
          { label: "Backlogs", value: student.backlogs },
          { label: "Applications", value: student.application_count ?? "—" },
          { label: "Profile", value: `${student.profile_completion ?? "—"}%` },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-slate-200 p-3">
            <p className="text-[10.5px] font-semibold text-slate-400">
              {item.label}
            </p>
            <p className="mt-1 font-display text-lg font-bold text-slate-900">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 p-4">
          <p className="text-[11px] font-bold text-slate-500">Skills</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {(student.skills || []).length ? (
              student.skills.map((skill) => (
                <Badge key={skill} tone="brand">
                  {skill}
                </Badge>
              ))
            ) : (
              <p className="text-[12px] text-slate-400">No skills added yet.</p>
            )}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 p-4">
          <p className="text-[11px] font-bold text-slate-500">Resume</p>
          {student.has_resume ? (
            <div className="mt-2 flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/15 text-rose-300">
                  <FileText size={15} />
                </span>
                <p className="truncate text-[12px] font-medium text-slate-700">
                  {student.resume_filename}
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                icon={Download}
                loading={downloading}
                onClick={handleResume}
              >
                Download
              </Button>
            </div>
          ) : (
            <p className="mt-2 text-[12px] text-slate-400">No resume uploaded.</p>
          )}
          <p className="mt-2 text-[10.5px] text-slate-400">
            {student.resume_uploaded_at
              ? `Uploaded ${formatDate(student.resume_uploaded_at)}`
              : "Ask the student to upload a PDF, DOC or DOCX file."}
          </p>
        </div>
      </div>

      {student.bio && (
        <div className="mt-3 rounded-xl border border-slate-200 p-4">
          <p className="text-[11px] font-bold text-slate-500">About</p>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-600">{student.bio}</p>
        </div>
      )}

      {student.placement ? (
        <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-white">
            <Trophy size={18} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[12.5px] font-semibold text-slate-900">
              {student.placement.role_title} · {student.placement.company?.name}
            </p>
            <p className="text-[11.5px] text-slate-500">
              {formatPackage(student.placement.package_lpa)} · Offer {formatDate(student.placement.offer_date)}
            </p>
          </div>
        </div>
      ) : null}

      {student.linkedin_url && (
        <a
          href={student.linkedin_url}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-semibold text-brand-600 hover:text-brand-700"
        >
          View LinkedIn profile <ExternalLink size={13} />
        </a>
      )}
    </Modal>
  );
}
